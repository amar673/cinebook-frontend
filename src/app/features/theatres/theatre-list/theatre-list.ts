
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject,
  afterNextRender
} from '@angular/core';

import { CommonModule, ViewportScroller } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';

import { TheatreService } from '../../../core/services/theatre';

import {
  MovieService,
  Movie
} from '../../../core/services/movie';

import { ShowService } from '../../../core/services/show';

import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-theatre-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './theatre-list.html',
  styleUrl: './theatre-list.css'
})
export class TheatreList implements OnInit {

  private http = inject(HttpClient);
  private viewportScroller = inject(ViewportScroller);

  movieId = 0;
  movie: Movie | null = null;

  theatres: any[] = [];
  shows: any[] = [];
  screens: any[] = [];

  availableDates: string[] = [];
  selectedDate = '';

  loading = true;
  movieLoading = true;

  errorMessage = '';
  posterImageFailed = false;

  constructor(
    private theatreService: TheatreService,
    private movieService: MovieService,
    private showService: ShowService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
    private router: Router
  ) {
    // Start this page at the top after its first render.
afterNextRender(() => {
    const bookingHeading = document.querySelector(
      'app-theatre-list .booking-heading'
    );

    bookingHeading?.scrollIntoView({
      behavior: 'instant',
      block: 'start'
    });
  });
}
  ngOnInit(): void {

    this.movieId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!this.movieId) {
      this.errorMessage = 'Invalid movie selection.';
      this.loading = false;
      this.movieLoading = false;
      return;
    }

    this.loadMovie();
    this.loadBookingData();
  }

  loadMovie(): void {

    this.movieService.getMovieById(this.movieId).subscribe({

      next: (response) => {
        this.movie = response;
        this.posterImageFailed = false;
        this.movieLoading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Movie loading failed:', error);
        this.movieLoading = false;
        this.cdr.detectChanges();
      }

    });
  }

  loadBookingData(): void {

    this.loading = true;
    this.errorMessage = '';

    forkJoin({

      theatres: this.theatreService.getAllTheatres(),

      shows: this.showService.getAllShows(),

      screens: this.http.get<any[]>(
        `${environment.apiUrl}/api/v1/screens`
      )

    }).subscribe({

      next: (data) => {

        this.theatres = data.theatres || [];
        this.screens = data.screens || [];

        // Match every show with its screen and theatre.
        this.shows = (data.shows || [])

          .filter((show: any) =>
            Number(show.movieId) === Number(this.movieId)
          )

          .map((show: any) => {

            const screen = this.screens.find(
              (item: any) =>
                Number(item.id) === Number(show.screenId)
            );

            return {
              ...show,
              theatreId: screen
                ? Number(screen.theatreId)
                : null,
              theatreName: screen?.theatreName || ''
            };

          })

          .filter((show: any) =>
            show.theatreId !== null
          );

        this.prepareAvailableDates();

        this.loading = false;

        console.log('Movie ID:', this.movieId);
        console.log('Screens loaded:', this.screens.length);
        console.log('Movie shows loaded:', this.shows.length);
        console.log('Available dates:', this.availableDates);

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error(
          'Booking data loading failed:',
          error
        );

        this.errorMessage =
          'Unable to load theatres and showtimes. Please try again.';

        this.loading = false;
        this.cdr.detectChanges();

      }

    });

  }

  prepareAvailableDates(): void {

    const dates = this.shows

      .map(show => show.showDate)

      .filter((date): date is string => !!date);

    this.availableDates = [
      ...new Set(dates)
    ].sort();

    if (
      !this.selectedDate ||
      !this.availableDates.includes(this.selectedDate)
    ) {

      this.selectedDate =
        this.availableDates[0] || '';

    }

  }

  selectDate(date: string): void {
    this.selectedDate = date;
  }

  getShowsForTheatre(theatreId: number): any[] {

    return this.shows

      .filter(show =>
        Number(show.theatreId) === Number(theatreId) &&
        show.showDate === this.selectedDate
      )

      .sort((a, b) =>
        String(a.startTime).localeCompare(
          String(b.startTime)
        )
      );

  }

  get totalShowsForSelectedDate(): number {

    return this.shows.filter(
      show =>
        show.showDate === this.selectedDate
    ).length;

  }

  get theatresWithShows(): any[] {

    return this.theatres.filter(
      theatre =>
        this.getShowsForTheatre(theatre.id).length > 0
    );

  }

  getDayName(dateString: string): string {

    const date = new Date(
      `${dateString}T00:00:00`
    );

    return date.toLocaleDateString('en-IN', {
      weekday: 'short'
    });

  }

  getDayNumber(dateString: string): string {

    const date = new Date(
      `${dateString}T00:00:00`
    );

    return date.toLocaleDateString('en-IN', {
      day: '2-digit'
    });

  }

  getMonthName(dateString: string): string {

    const date = new Date(
      `${dateString}T00:00:00`
    );

    return date.toLocaleDateString('en-IN', {
      month: 'short'
    });

  }

  formatDate(dateString: string): string {

    if (!dateString) {
      return '';
    }

    return new Date(
      `${dateString}T00:00:00`
    ).toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

  }

  formatTime(time: string): string {

    if (!time) {
      return '';
    }

    const [hours, minutes] = time
      .split(':')
      .map(Number);

    const date = new Date();

    date.setHours(
      hours,
      minutes || 0,
      0,
      0
    );

    return date.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });

  }

  selectShow(show: any, theatre: any): void {

    this.router.navigate([
      '/movies',
      this.movieId,
      'theatres',
      theatre.id,
      'shows',
      show.id,
      'seats'
    ]);

  }

  onPosterError(): void {
    this.posterImageFailed = true;
  }

  goBack(): void {

    this.router.navigate([
      '/movies',
      this.movieId
    ]);

  }

  retry(): void {
    this.loadBookingData();
  }

}
