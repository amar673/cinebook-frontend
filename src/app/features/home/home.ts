
import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MovieService, Movie } from '../../core/services/movie';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit, OnDestroy {

  searchText = '';
  movies: Movie[] = [];
  loading = false;
  errorMessage = '';

  bannerMovies: Movie[] = [];
  activeBannerIndex = 0;

activeMobileBookId: number | null = null;

toggleMobileBookButton(movieId: number): void {
  this.activeMobileBookId =
    this.activeMobileBookId === movieId ? null : movieId;
}

  private bannerTimer: ReturnType<typeof setInterval> | null = null;
  private bannerPaused = false;

  bannerMotion = false;
  bannerMotionDirection: 'next' | 'prev' = 'next';
  private motionTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private movieService: MovieService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadMovies();
  }

  ngOnDestroy(): void {
    this.stopBannerTimer();

    if (this.motionTimer !== null) {
      clearTimeout(this.motionTimer);
    }
  }

  loadMovies(): void {
    this.loading = true;
    this.errorMessage = '';

    this.movieService.getAllMovies().subscribe({
      next: (response: Movie[]) => {
        this.movies = response || [];

        // Only released movies can appear in the main banner.
        this.bannerMovies = this.nowShowingMovies.filter(
          movie => !!movie.bannerImageUrl?.trim()
        );

        this.activeBannerIndex = 0;
        this.startBannerTimer();

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: unknown) => {
        console.error('Unable to load movies:', error);
        this.errorMessage = 'Unable to load movies. Please try again.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Today's date in local YYYY-MM-DD format.
  private getTodayDate(): string {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Handles both YYYY-MM-DD and ISO date-time values.
  private getReleaseDateValue(movie: Movie): string {
    if (!movie.releaseDate) {
      return '';
    }

    return String(movie.releaseDate).substring(0, 10);
  }

  // Future release dates are Upcoming Movies.
  private isUpcomingMovie(movie: Movie): boolean {
    const releaseDate = this.getReleaseDateValue(movie);

    if (!releaseDate) {
      return false;
    }

    return releaseDate > this.getTodayDate();
  }

  // Movies released today or earlier.
  get nowShowingMovies(): Movie[] {
    return this.movies.filter(movie => !this.isUpcomingMovie(movie));
  }

  // Movies with future release dates.
  get upcomingMovies(): Movie[] {
    return this.movies
      .filter(movie => this.isUpcomingMovie(movie))
      .sort((a, b) =>
        this.getReleaseDateValue(a).localeCompare(
          this.getReleaseDateValue(b)
        )
      );
  }

  // Display release dates without timezone shifting.
  formatReleaseDate(movie: Movie): string {
    const releaseDate = this.getReleaseDateValue(movie);

    if (!releaseDate) {
      return 'Date not announced';
    }

    const parts = releaseDate.split('-');

    if (parts.length !== 3) {
      return releaseDate;
    }

    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);

    const date = new Date(year, month - 1, day);

    if (Number.isNaN(date.getTime())) {
      return releaseDate;
    }

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  get activeBanner(): Movie | null {
    if (!this.bannerMovies.length) {
      return null;
    }

    return this.bannerMovies[this.activeBannerIndex] || null;
  }

  get filteredMovies(): Movie[] {
    const search = this.searchText.toLowerCase().trim();

    if (!search) {
      return this.nowShowingMovies;
    }

    return this.nowShowingMovies.filter(movie =>
      movie.title.toLowerCase().includes(search) ||
      movie.genre.toLowerCase().includes(search) ||
      movie.language.toLowerCase().includes(search)
    );
  }

  updateSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchText = target.value;
  }

  onPosterError(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.style.display = 'none';
  }

  bookTicket(movie: Movie): void {
    this.router.navigate(['/movies', movie.id]);
  }

  exploreMovies(): void {
    document.getElementById('movies')?.scrollIntoView({
      behavior: 'smooth'
    });
  }

  nextBanner(): void {
    if (this.bannerMovies.length < 2) {
      return;
    }

    this.activeBannerIndex =
      (this.activeBannerIndex + 1) % this.bannerMovies.length;

    this.triggerBannerMotion('next');
    this.resetBannerTimer();
  }

  previousBanner(): void {
    if (this.bannerMovies.length < 2) {
      return;
    }

    this.activeBannerIndex =
      (this.activeBannerIndex - 1 + this.bannerMovies.length) %
      this.bannerMovies.length;

    this.triggerBannerMotion('prev');
    this.resetBannerTimer();
  }

  selectBanner(index: number): void {
    if (
      index < 0 ||
      index >= this.bannerMovies.length ||
      index === this.activeBannerIndex
    ) {
      return;
    }

    const direction =
      index > this.activeBannerIndex ? 'next' : 'prev';

    this.activeBannerIndex = index;

    this.triggerBannerMotion(direction);
    this.resetBannerTimer();
  }

  pauseBanner(): void {
    this.bannerPaused = true;
    this.stopBannerTimer();
  }

  resumeBanner(): void {
    this.bannerPaused = false;
    this.startBannerTimer();
  }

  private startBannerTimer(): void {
    this.stopBannerTimer();

    if (this.bannerMovies.length < 2 || this.bannerPaused) {
      return;
    }

    this.bannerTimer = setInterval(() => {
      this.nextBanner();
    }, 3000);
  }

  private stopBannerTimer(): void {
    if (this.bannerTimer !== null) {
      clearInterval(this.bannerTimer);
      this.bannerTimer = null;
    }
  }

  private resetBannerTimer(): void {
    this.startBannerTimer();
  }

  private triggerBannerMotion(direction: 'next' | 'prev'): void {
    this.bannerMotion = false;
    this.bannerMotionDirection = direction;

    if (this.motionTimer !== null) {
      clearTimeout(this.motionTimer);
    }

    this.cdr.detectChanges();

    this.motionTimer = setTimeout(() => {
      this.bannerMotion = true;
      this.cdr.detectChanges();
    }, 30);
  }

  scrollCarousel(section: string, direction: number): void {
    const carousel = document.getElementById(section);

    carousel?.scrollBy({
      left: direction * 650,
      behavior: 'smooth'
    });
  }
}
