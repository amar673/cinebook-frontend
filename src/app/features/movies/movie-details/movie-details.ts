import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Movie, MovieCredit, MovieService } from '../../../core/services/movie';

@Component({
  selector: 'app-movie-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './movie-details.html',
  styleUrl: './movie-details.css'
})
export class MovieDetails implements OnInit {

  movie: Movie | null = null;
  loading = false;
  errorMessage = '';

  posterImageFailed = false;
  bannerImageFailed = false;
get isUpcoming(): boolean {
  if (!this.movie?.releaseDate) {
    return false;
  }

  const releaseDate = this.movie.releaseDate.substring(0, 10);

  const today = new Date();
  const todayString =
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  return releaseDate > todayString;
}
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private movieService: MovieService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const movieId = Number(this.route.snapshot.paramMap.get('id'));

    if (!movieId || isNaN(movieId)) {
      this.errorMessage = 'Invalid movie selected.';
      return;
    }

    this.loadMovie(movieId);
  }

  loadMovie(movieId: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.movieService.getMovieById(movieId).subscribe({
      next: (response) => {
        this.movie = response;
        this.posterImageFailed = false;
        this.bannerImageFailed = false;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Movie details loading failed:', error);
        this.errorMessage =
          'Unable to load movie details. Please try again.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get isUpcoming(): boolean {
    if (!this.movie?.releaseDate) return false;

    const releaseDate = new Date(this.movie.releaseDate + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return releaseDate > today;
  }

  get castMembers(): MovieCredit[] {
    return (this.movie?.castAndCrew ?? []).filter(
      person => person.role?.toLowerCase().includes('actor') ||
                person.role?.toLowerCase().includes('cast')
    );
  }

  get crewMembers(): MovieCredit[] {
    return (this.movie?.castAndCrew ?? []).filter(
      person => !(
        person.role?.toLowerCase().includes('actor') ||
        person.role?.toLowerCase().includes('cast')
      )
    );
  }

  onPosterError(): void {
    this.posterImageFailed = true;
  }

  onBannerError(): void {
    this.bannerImageFailed = true;
  }

  get formattedReleaseDate(): string {
    if (!this.movie?.releaseDate) {
      return 'Release date unavailable';
    }

    const parts = this.movie.releaseDate.split('-');

    if (parts.length !== 3) {
      return this.movie.releaseDate;
    }

    const date = new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2])
    );

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  get formattedDuration(): string {
    if (!this.movie?.durationMinutes) {
      return 'Duration unavailable';
    }

    const hours = Math.floor(this.movie.durationMinutes / 60);
    const minutes = this.movie.durationMinutes % 60;

    if (hours === 0) {
      return `${minutes} min`;
    }

    return minutes > 0
      ? `${hours}h ${minutes}m`
      : `${hours}h`;
  }

  bookTickets(): void {
    if (!this.movie?.id || this.isUpcoming) {
      return;
    }

    this.router.navigateByUrl(`/movies/${this.movie.id}/theatres`);
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  retry(): void {
    const movieId = Number(this.route.snapshot.paramMap.get('id'));

    if (movieId) {
      this.loadMovie(movieId);
    }
  }
}
