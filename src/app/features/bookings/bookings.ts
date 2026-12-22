
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';

import {
  BookingService,
  BookingResponse
} from '../../core/services/booking';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './bookings.html',
  styleUrl: './bookings.css'
})
export class Bookings implements OnInit {

  bookings: BookingResponse[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private bookingService: BookingService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.loading = true;
    this.errorMessage = '';

    this.bookingService.getMyBookings().subscribe({

      next: (response: BookingResponse[]) => {
        this.bookings = response;
        this.loading = false;
        this.cdr.detectChanges();

        console.log('My bookings:', response);
      },

      error: (error: any) => {
        console.error('Unable to load bookings:', error);

        this.errorMessage =
          'Unable to load your bookings. Please try again.';

        this.loading = false;
        this.cdr.detectChanges();
      }

    });
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
viewTicket(bookingId: number): void {
  if (!bookingId || bookingId <= 0) {
    return;
  }

  this.router.navigate(['/digital-ticket', bookingId]);
}
}
