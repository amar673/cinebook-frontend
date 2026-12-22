
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  ShowService,
  Show,
  ShowRequest
} from '../../../core/services/show';

import {
  MovieService,
  Movie
} from '../../../core/services/movie';

import {
  ScreenService,
  Screen
} from '../../../core/services/screen';

@Component({
  selector: 'app-show-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './show-management.html',
  styleUrl: './show-management.css'
})
export class ShowManagement implements OnInit {

  shows: Show[] = [];
  movies: Movie[] = [];
  screens: Screen[] = [];

  isEditing = false;
  editingShowId: number | null = null;
  isLoading = false;
  isSaving = false;

  successMessage = '';
  errorMessage = '';

  showForm: ShowRequest = this.getEmptyForm();

  constructor(
    private showService: ShowService,
    private movieService: MovieService,
    private screenService: ScreenService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadShows();
    this.loadMovies();
    this.loadScreens();
  }

  getEmptyForm(): ShowRequest {
    return {
      movieId: 0,
      screenId: 0,
      showDate: '',
      startTime: '',
      endTime: ''
    };
  }

  loadShows(): void {
    this.isLoading = true;

    this.showService.getAllShows().subscribe({
      next: (data) => {
        this.shows = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading shows:', error);
        this.errorMessage = 'Unable to load shows.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadMovies(): void {
    this.movieService.getAllMovies().subscribe({
      next: (data) => {
        this.movies = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading movies:', error);
        this.errorMessage = 'Unable to load movies.';
        this.cdr.detectChanges();
      }
    });
  }

  loadScreens(): void {
    this.screenService.getAllScreens().subscribe({
      next: (data) => {
        this.screens = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading screens:', error);
        this.errorMessage = 'Unable to load screens.';
        this.cdr.detectChanges();
      }
    });
  }

  submitShow(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.showForm.movieId ||
      !this.showForm.screenId ||
      !this.showForm.showDate ||
      !this.showForm.startTime ||
      !this.showForm.endTime
    ) {
      this.errorMessage = 'Please fill in all fields.';
      return;
    }

    if (this.showForm.endTime <= this.showForm.startTime) {
      this.errorMessage = 'End time must be after start time.';
      return;
    }

    this.isSaving = true;

    const request: ShowRequest = {
      ...this.showForm,
      startTime: this.showForm.startTime.length === 5
        ? this.showForm.startTime + ':00'
        : this.showForm.startTime,
      endTime: this.showForm.endTime.length === 5
        ? this.showForm.endTime + ':00'
        : this.showForm.endTime
    };

    if (this.isEditing && this.editingShowId !== null) {

      this.showService.updateShow(
        this.editingShowId,
        request
      ).subscribe({
        next: () => {
          this.successMessage = 'Show updated successfully.';
          this.finishSave();
        },
        error: (error) => {
          console.error('Error updating show:', error);
          this.errorMessage =
            error.error?.message || 'Unable to update show.';
          this.isSaving = false;
          this.cdr.detectChanges();
        }
      });

    } else {

      this.showService.createShow(request).subscribe({
        next: () => {
          this.successMessage = 'Show created successfully.';
          this.finishSave();
        },
        error: (error) => {
          console.error('Error creating show:', error);
          this.errorMessage =
            error.error?.message || 'Unable to create show.';
          this.isSaving = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  editShow(show: Show): void {
    this.isEditing = true;
    this.editingShowId = show.id;

    this.showForm = {
      movieId: show.movieId,
      screenId: show.screenId,
      showDate: show.showDate,
      startTime: show.startTime.substring(0, 5),
      endTime: show.endTime.substring(0, 5)
    };

    this.successMessage = '';
    this.errorMessage = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  deleteShow(show: Show): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete the show for "${show.movieTitle}"?`
    );

    if (!confirmed) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    this.showService.deleteShow(show.id).subscribe({
      next: () => {
        this.successMessage = 'Show deleted successfully.';
        this.loadShows();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error deleting show:', error);
        this.errorMessage =
          error.error?.message || 'Unable to delete show.';
        this.cdr.detectChanges();
      }
    });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  finishSave(): void {
    this.isSaving = false;
    this.resetForm();
    this.loadShows();
    this.cdr.detectChanges();
  }

  resetForm(): void {
    this.showForm = this.getEmptyForm();
    this.isEditing = false;
    this.editingShowId = null;
  }
}
