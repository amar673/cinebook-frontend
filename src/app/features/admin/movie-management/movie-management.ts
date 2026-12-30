import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  Movie,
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

  getEmptyForm(): MovieRequest {
    return {
      title: '',
      description: '',
      language: '',
      genre: '',
      durationMinutes: 0,
      releaseDate: '',
      certification: '',
      posterUrl: '',
      bannerImageUrl: ''
    };
  }

  loadMovies(): void {
    this.loading = true;

    this.movieService.getAllMovies().subscribe({
      next: response => {
        this.movies = response || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        console.error('Movie loading error:', error);
        this.errorMessage = 'Unable to load movies.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openAddForm(): void {
    this.movieForm = this.getEmptyForm();
    this.isEditing = false;
    this.editingMovieId = null;
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  editMovie(movie: Movie): void {
    this.movieForm = {
      title: movie.title,
      description: movie.description,
      language: movie.language,
      genre: movie.genre,
      durationMinutes: movie.durationMinutes,
      releaseDate: movie.releaseDate,
      certification: movie.certification,
      posterUrl: movie.posterUrl ?? '',
      bannerImageUrl: movie.bannerImageUrl ?? ''
    };

    this.isEditing = true;
    this.editingMovieId = movie.id;
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  removeBanner(): void {
    this.movieForm.bannerImageUrl = '';
    this.successMessage = 'Banner URL cleared. Save the movie to remove its banner.';
  }

  saveMovie(): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.movieForm.bannerImageUrl =
      this.movieForm.bannerImageUrl?.trim() || '';

    if (this.isEditing && this.editingMovieId !== null) {
      this.movieService.updateMovie(
        this.editingMovieId,
        this.movieForm
      ).subscribe({
        next: () => {
          this.successMessage = 'Movie updated successfully.';
          this.showForm = false;
          this.loadMovies();
        },
        error: error => {
          console.error(error);
          this.errorMessage =
            'Unable to update movie. Check the entered details.';
        }
      });
    } else {
      this.movieService.createMovie(this.movieForm).subscribe({
        next: () => {
          this.successMessage = 'Movie added successfully.';
          this.showForm = false;
          this.loadMovies();
        },
        error: error => {
          console.error(error);
          this.errorMessage =
            'Unable to add movie. Check the entered details.';
        }
      });
    }
  }

  deleteMovie(id: number): void {
    if (!confirm('Are you sure you want to delete this movie?')) {
      return;
    }

    this.movieService.deleteMovie(id).subscribe({
      next: () => {
        this.successMessage = 'Movie deleted successfully.';
        this.loadMovies();
      },
      error: error => {
        console.error(error);
        this.errorMessage = 'Unable to delete movie.';
      }
    });
  }

  cancelForm(): void {
    this.showForm = false;
    this.movieForm = this.getEmptyForm();
    this.errorMessage = '';
  }
}
