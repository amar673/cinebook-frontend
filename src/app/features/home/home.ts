
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { MovieService, Movie } from '../../core/services/movie';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {

  searchText = '';
  movies: Movie[] = [];
  loading = false;
  errorMessage = '';

constructor(
  private movieService: MovieService,
  private cdr: ChangeDetectorRef,
  private router: Router
) {}

  ngOnInit(): void {
    this.loadMovies();
  }

  loadMovies(): void {
    this.loading = true;
    this.errorMessage = '';

    this.movieService.getAllMovies().subscribe({
next: (response) => {
  console.log('Movies received:', response);

  this.movies = response;
  this.loading = false;

  this.cdr.detectChanges();

  console.log('Movies assigned:', this.movies);
  console.log('Movie count:', this.movies.length);
},
      error: (error) => {
        console.error('Unable to load movies:', error);
        this.errorMessage = 'Unable to load movies. Please try again.';
        this.loading = false;
      }
    });
  }

  get filteredMovies(): Movie[] {
    const search = this.searchText.toLowerCase().trim();

    if (!search) {
      return this.movies;
    }

    return this.movies.filter(movie =>
      movie.title.toLowerCase().includes(search) ||
      movie.genre.toLowerCase().includes(search) ||
      movie.language.toLowerCase().includes(search)
    );
  }

  updateSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchText = target.value;
  }

bookTicket(movie: Movie): void {
  this.router.navigate(['/movies', movie.id]);
}
}
