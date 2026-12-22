
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  AdminBookingService,
  AdminBooking
} from '../../../core/services/admin-booking';

@Component({
  selector: 'app-booking-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking-management.html',
  styleUrl: './booking-management.css'
})
export class BookingManagement implements OnInit {

  bookings: AdminBooking[] = [];
  filteredBookings: AdminBooking[] = [];

  selectedBooking: AdminBooking | null = null;

  searchText = '';
  isLoading = false;
  errorMessage = '';

  constructor(
    private bookingService: AdminBookingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.bookingService.getAllBookings().subscribe({
      next: (response) => {
        this.bookings = response;
        this.filteredBookings = response;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading bookings:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load bookings.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  searchBookings(): void {
    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      this.filteredBookings = this.bookings;
      return;
    }

    this.filteredBookings = this.bookings.filter(booking =>
      booking.customerEmail.toLowerCase().includes(search) ||
      booking.movieTitle.toLowerCase().includes(search) ||
      booking.theatreName.toLowerCase().includes(search) ||
      booking.status.toLowerCase().includes(search) ||
      booking.bookingId.toString().includes(search)
    );
  }

  viewBooking(booking: AdminBooking): void {
    this.selectedBooking = booking;
  }

  closeDetails(): void {
    this.selectedBooking = null;
  }

  get totalBookings(): number {
    return this.bookings.length;
  }

  get confirmedBookings(): number {
    return this.bookings.filter(
      booking => booking.status === 'CONFIRMED'
    ).length;
  }

  get cancelledBookings(): number {
    return this.bookings.filter(
      booking => booking.status === 'CANCELLED'
    ).length;
  }

  getStatusClass(status: string): string {
    switch (status.toUpperCase()) {
      case 'CONFIRMED':
        return 'confirmed';
      case 'CANCELLED':
        return 'cancelled';
      case 'PENDING':
        return 'pending';
      default:
        return 'other';
    }
  }
}
