
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { Movie, MovieService } from '../../../core/services/movie';
import { Show, ShowService } from '../../../core/services/show';

@Component({
  selector: 'app-show-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './show-list.html',
  styleUrl: './show-list.css'
})
export class ShowList implements OnInit {

  movie: Movie | null = null;

  shows: Show[] = [];
  availableDates: string[] = [];

  selectedDate = '';

  movieId = 0;
  theatreId = 0;

  loading = true;
  errorMessage = '';

  posterImageFailed = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private movieService: MovieService,
    private showService: ShowService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.movieId = Number(this.route.snapshot.paramMap.get('id'));
    this.theatreId = Number(this.route.snapshot.paramMap.get('theatreId'));

    if (!this.movieId || !this.theatreId) {
      this.loading = false;
      this.errorMessage = 'Invalid movie or theatre selection.';
      return;
    }

    this.loadMovie();
    this.loadShows();
  }

  loadMovie(): void {
    this.movieService.getMovieById(this.movieId).subscribe({
      next: (movie) => {
        this.movie = movie;
        this.posterImageFailed = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Movie loading failed:', error);
      }
    });
  }

  loadShows(): void {
    this.loading = true;
    this.errorMessage = '';

    this.showService.getAllShows().subscribe({
      next: (response) => {
        this.shows = response
          .filter(show => show.movieId === this.movieId)
          .sort((a, b) => {
            const dateCompare = a.showDate.localeCompare(b.showDate);

            if (dateCompare !== 0) {
              return dateCompare;
            }

            return a.startTime.localeCompare(b.startTime);
          });

        this.availableDates = [
          ...new Set(this.shows.map(show => show.showDate))
        ];

        if (this.availableDates.length > 0) {
          this.selectedDate = this.availableDates[0];
        }

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Show loading failed:', error);
        this.errorMessage = 'Unable to load available showtimes.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredShows(): Show[] {
    return this.shows.filter(
      show => show.showDate === this.selectedDate
    );
  }

  selectDate(date: string): void {
    this.selectedDate = date;
  }

  formatDate(dateString: string): string {
    const parts = dateString.split('-');

    if (parts.length !== 3) {
      return dateString;
    }

    const date = new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2])
    );

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short'
    });
  }

  getDayName(dateString: string): string {
    const parts = dateString.split('-');

    if (parts.length !== 3) {
      return '';
    }

    const date = new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2])
    );

    return date.toLocaleDateString('en-IN', {
      weekday: 'short'
    });
  }

  formatTime(time: string): string {
    if (!time) {
      return '';
    }

    const parts = time.split(':');

    if (parts.length < 2) {
      return time;
    }

    const hours = Number(parts[0]);
    const minutes = Number(parts[1]);

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }

  selectShow(show: Show): void {
    this.router.navigate([
      '/movies',
      this.movieId,
      'theatres',
      this.theatreId,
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
      this.movieId,
      'theatres'
    ]);
  }

  retry(): void {
    this.loadShows();
  }
}
