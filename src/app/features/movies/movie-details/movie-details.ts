
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MovieService, Movie } from '../../../core/services/movie';

@Component({
  selector: 'app-movie-details',
  standalone: true,
  imports: [],
  templateUrl: './movie-details.html',
  styleUrl: './movie-details.css'
})
export class MovieDetails implements OnInit {

  movie: Movie | null = null;
  loading = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private movieService: MovieService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    const movieId = Number(this.route.snapshot.paramMap.get('id'));

    if (!movieId || isNaN(movieId)) {
      this.errorMessage = 'Invalid movie ID.';
      return;
    }

    this.loadMovie(movieId);
  }

  loadMovie(movieId: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.movieService.getMovieById(movieId).subscribe({
      next: (response) => {
        console.log('Movie details received:', response);
        this.movie = response;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Unable to load movie:', error);
        this.errorMessage = 'Unable to load movie details.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  selectTheatre(): void {
    if (this.movie) {
      this.router.navigate(['/movies', this.movie.id, 'theatres']);
    }
  }
}
