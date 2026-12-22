
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ShowService, Show } from '../../../core/services/show';

@Component({
  selector: 'app-show-list',
  standalone: true,
  imports: [],
  templateUrl: './show-list.html',
  styleUrl: './show-list.css'
})
export class ShowList implements OnInit {

  shows: Show[] = [];
  movieId = 0;
  theatreId = 0;

  loading = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private showService: ShowService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.movieId = Number(this.route.snapshot.paramMap.get('id'));
    this.theatreId = Number(this.route.snapshot.paramMap.get('theatreId'));

    this.loadShows();
  }

  loadShows(): void {

    this.loading = true;
    this.errorMessage = '';

    this.showService.getAllShows().subscribe({

      next: (response) => {

        this.shows = response.filter(
          show => show.movieId === this.movieId
        );

        this.loading = false;
        this.cdr.detectChanges();

        console.log('Available shows:', this.shows);
      },

      error: (error) => {

        console.error('Unable to load shows:', error);

        this.errorMessage = 'Unable to load shows. Please try again.';

        this.loading = false;
        this.cdr.detectChanges();
      }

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

}
