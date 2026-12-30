import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { TheatreService, Theatre } from '../../../core/services/theatre';
import { MovieService, Movie } from '../../../core/services/movie';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-theatre-list',
  standalone: true,
  imports: [],
  templateUrl: './theatre-list.html',
  styleUrl: './theatre-list.css'
})
export class TheatreList implements OnInit {

  theatres: Theatre[] = [];
  movie: Movie | null = null;

  loading = false;
  movieLoading = false;
  errorMessage = '';
  posterImageFailed = false;

  constructor(
    private theatreService: TheatreService,
    private movieService: MovieService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const movieId = Number(this.route.snapshot.paramMap.get('id'));

    if (movieId && !isNaN(movieId)) {
      this.loadMovie(movieId);
    }

    this.loadTheatres();
  }

  loadMovie(movieId: number): void {
    this.movieLoading = true;

    this.movieService.getMovieById(movieId).subscribe({
      next: (response) => {
        this.movie = response;
        this.posterImageFailed = false;
        this.movieLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Unable to load selected movie:', error);
        this.movieLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onPosterError(): void {
    this.posterImageFailed = true;
    this.cdr.detectChanges();
  }

  selectTheatre(theatre: Theatre): void {
    const movieId = Number(this.route.snapshot.paramMap.get('id'));

    this.router.navigate([
      '/movies',
      movieId,
      'theatres',
      theatre.id,
      'shows'
    ]);
  }

  loadTheatres(): void {
    this.loading = true;
    this.errorMessage = '';

    this.theatreService.getAllTheatres().subscribe({
      next: (response) => {
        this.theatres = response;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Unable to load theatres:', error);
        this.errorMessage = 'Unable to load theatres. Please try again.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
