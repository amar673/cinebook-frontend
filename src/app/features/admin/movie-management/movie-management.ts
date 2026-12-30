
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { finalize } from 'rxjs/operators';

import {
  Movie,
  MovieCredit,
  MovieRequest,
  MovieService
} from '../../../core/services/movie';

@Component({
  selector: 'app-movie-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './movie-management.html',
  styleUrl: './movie-management.css'
})
export class MovieManagement implements OnInit {

  movies: Movie[] = [];

  movieForm: MovieRequest = this.getEmptyForm();

  isEditing = false;
  editingMovieId: number | null = null;
  showForm = false;
  loading = false;

  errorMessage = '';
  successMessage = '';

  constructor(
    private movieService: MovieService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadMovies();
  }

  // EMPTY MOVIE FORM
  getEmptyForm(): MovieRequest {
    return {
      title: '',
      description: '',
      language: '',
      genre: '',
      durationMinutes: 0,
      releaseDate: '',
      certification: 'UA',
      posterUrl: '',
      bannerImageUrl: '',
      castAndCrew: []
    };
  }

  // LOAD ALL MOVIES
  loadMovies(): void {

    this.loading = true;
    this.errorMessage = '';

    this.movieService.getAllMovies()
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: (response) => {

          this.movies = response ?? [];

          this.cdr.detectChanges();

          console.log(
            'Movies loaded successfully:',
            this.movies.length
          );

        },

        error: (error) => {

          console.error('Movies loading failed:', error);

          this.movies = [];

          this.errorMessage =
            error?.error?.message ||
            'Unable to load movies. Please try again.';

          this.cdr.detectChanges();

        }

      });
  }

  // OPEN ADD MOVIE FORM
  openAddForm(): void {

    this.movieForm = this.getEmptyForm();

    this.isEditing = false;
    this.editingMovieId = null;

    this.showForm = true;

    this.errorMessage = '';
    this.successMessage = '';

  }

  // EDIT MOVIE
  editMovie(movie: Movie): void {

    this.movieForm = {

      title: movie.title ?? '',
      description: movie.description ?? '',
      language: movie.language ?? '',
      genre: movie.genre ?? '',
      durationMinutes: movie.durationMinutes ?? 0,
      releaseDate: movie.releaseDate ?? '',
      certification: movie.certification ?? 'UA',

      posterUrl: movie.posterUrl ?? '',
      bannerImageUrl: movie.bannerImageUrl ?? '',

      castAndCrew: (movie.castAndCrew ?? []).map(person => ({
        name: person.name ?? '',
        role: person.role ?? '',
        characterName: person.characterName ?? '',
        photoUrl: person.photoUrl ?? ''
      }))

    };

    this.isEditing = true;
    this.editingMovieId = movie.id;

    this.showForm = true;

    this.errorMessage = '';
    this.successMessage = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

  // ADD CAST OR CREW MEMBER
  addCredit(): void {

    if (!this.movieForm.castAndCrew) {
      this.movieForm.castAndCrew = [];
    }

    this.movieForm.castAndCrew.push({

      name: '',
      role: 'Actor',
      characterName: '',
      photoUrl: ''

    });

  }

  // REMOVE CAST OR CREW MEMBER
  removeCredit(index: number): void {

    this.movieForm.castAndCrew?.splice(index, 1);

  }

  // SAVE MOVIE
  saveMovie(): void {

    this.errorMessage = '';
    this.successMessage = '';

    const payload: MovieRequest = {

      ...this.movieForm,

      castAndCrew: (this.movieForm.castAndCrew ?? []).filter(
        person =>
          person.name.trim() &&
          person.role.trim()
      )

    };

    // VALIDATION
    if (!payload.title.trim()) {

      this.errorMessage = 'Movie title is required.';
      return;

    }

    if (!payload.description.trim()) {

      this.errorMessage = 'Movie description is required.';
      return;

    }

    if (!payload.language.trim() || !payload.genre.trim()) {

      this.errorMessage = 'Language and genre are required.';
      return;

    }

    if (
      !payload.durationMinutes ||
      payload.durationMinutes <= 0
    ) {

      this.errorMessage = 'Enter a valid movie duration.';
      return;

    }

    if (!payload.releaseDate) {

      this.errorMessage = 'Release date is required.';
      return;

    }

    this.loading = true;

    const request =
      this.isEditing && this.editingMovieId !== null
        ? this.movieService.updateMovie(
            this.editingMovieId,
            payload
          )
        : this.movieService.createMovie(payload);

    request
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: () => {

          this.successMessage = this.isEditing
            ? 'Movie updated successfully.'
            : 'Movie added successfully.';

          this.showForm = false;

          this.movieForm = this.getEmptyForm();

          this.isEditing = false;
          this.editingMovieId = null;

          this.loadMovies();

        },

        error: (error) => {

          console.error('Movie save failed:', error);

          this.errorMessage =
            error?.error?.message ||
            'Unable to save movie. Please try again.';

        }

      });

  }

  // DELETE MOVIE
  deleteMovie(movie: Movie): void {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${movie.title}"?`
    );

    if (!confirmed) {
      return;
    }

    this.loading = true;

    this.errorMessage = '';
    this.successMessage = '';

    this.movieService.deleteMovie(movie.id)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: () => {

          this.successMessage = 'Movie deleted successfully.';

          this.loadMovies();

        },

        error: (error) => {

          console.error('Movie deletion failed:', error);

          this.errorMessage =
            error?.error?.message ||
            'Unable to delete movie.';

        }

      });

  }

  // CANCEL FORM
  cancelForm(): void {

    this.showForm = false;

    this.movieForm = this.getEmptyForm();

    this.isEditing = false;
    this.editingMovieId = null;

    this.errorMessage = '';

  }

  // TRACK CAST AND CREW
  trackCredit(index: number, credit: MovieCredit): number {

    return index;

  }

}
