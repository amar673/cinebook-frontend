
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  Theatre,
  TheatreRequest,
  TheatreService
} from '../../../core/services/theatre';

@Component({
  selector: 'app-theatre-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './theatre-management.html',
  styleUrl: './theatre-management.css'
})
export class TheatreManagement implements OnInit {

  theatres: Theatre[] = [];

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  showForm = false;
  isEditMode = false;

  editingTheatreId: number | null = null;

  theatreForm: TheatreRequest = this.getEmptyForm();

  constructor(
    private theatreService: TheatreService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadTheatres();
  }

  getEmptyForm(): TheatreRequest {
    return {
      name: '',
      address: '',
      totalScreens: 1,
      facilities: '',
      cityId: 1
    };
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
        console.error('Theatre loading error:', error);
        this.errorMessage = 'Unable to load theatres.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openAddForm(): void {
    this.isEditMode = false;
    this.editingTheatreId = null;
    this.theatreForm = this.getEmptyForm();
    this.showForm = true;
    this.successMessage = '';
    this.errorMessage = '';
  }

  openEditForm(theatre: Theatre): void {
    this.isEditMode = true;
    this.editingTheatreId = theatre.id;

    this.theatreForm = {
      name: theatre.name,
      address: theatre.address,
      totalScreens: theatre.totalScreens,
      facilities: theatre.facilities,
      cityId: theatre.cityId
    };

    this.showForm = true;
    this.successMessage = '';
    this.errorMessage = '';
  }

  closeForm(): void {
    this.showForm = false;
    this.theatreForm = this.getEmptyForm();
    this.editingTheatreId = null;
  }

  saveTheatre(): void {
    if (
      !this.theatreForm.name.trim() ||
      !this.theatreForm.address.trim() ||
      !this.theatreForm.facilities.trim() ||
      this.theatreForm.totalScreens < 1 ||
      this.theatreForm.cityId < 1
    ) {
      this.errorMessage = 'Please enter valid theatre details.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request: TheatreRequest = {
      ...this.theatreForm,
      name: this.theatreForm.name.trim(),
      address: this.theatreForm.address.trim(),
      facilities: this.theatreForm.facilities.trim()
    };

    if (this.isEditMode && this.editingTheatreId !== null) {
      this.theatreService
        .updateTheatre(this.editingTheatreId, request)
        .subscribe({
          next: () => {
            this.successMessage = 'Theatre updated successfully.';
            this.saving = false;
            this.closeForm();
            this.loadTheatres();
          },
          error: (error) => {
            console.error('Theatre update error:', error);
            this.errorMessage = 'Unable to update theatre.';
            this.saving = false;
            this.cdr.detectChanges();
          }
        });
    } else {
      this.theatreService.createTheatre(request).subscribe({
        next: () => {
          this.successMessage = 'Theatre added successfully.';
          this.saving = false;
          this.closeForm();
          this.loadTheatres();
        },
        error: (error) => {
          console.error('Theatre creation error:', error);
          this.errorMessage = 'Unable to add theatre.';
          this.saving = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  deleteTheatre(theatre: Theatre): void {
    const confirmed = confirm(
      `Are you sure you want to delete ${theatre.name}?`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.theatreService.deleteTheatre(theatre.id).subscribe({
      next: () => {
        this.successMessage = 'Theatre deleted successfully.';
        this.loadTheatres();
      },
      error: (error) => {
        console.error('Theatre deletion error:', error);
        this.errorMessage = 'Unable to delete theatre.';
        this.cdr.detectChanges();
      }
    });
  }
}
