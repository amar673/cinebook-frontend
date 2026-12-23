
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BookingService,
  BookingResponse
} from '../../../core/services/booking';

@Component({
  selector: 'app-booking-confirmation',
  standalone: true,
  imports: [],
  templateUrl: './booking-confirmation.html',
  styleUrl: './booking-confirmation.css'
})
export class BookingConfirmation implements OnInit {

  booking: BookingResponse | null = null;
  bookingId = 0;
  loading = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookingService: BookingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.bookingId = Number(
      this.route.snapshot.paramMap.get('bookingId')
    );

    const navigationBooking =
      this.router.getCurrentNavigation()?.extras.state?.['booking'];

    const savedBooking = history.state?.booking;

    if (navigationBooking || savedBooking) {
      this.booking = navigationBooking || savedBooking;
      return;
    }

    if (!this.bookingId || this.bookingId <= 0) {
      this.errorMessage = 'Invalid booking ID.';
      return;
    }

    this.loadBooking();
  }

  loadBooking(): void {
    this.loading = true;
    this.errorMessage = '';

    this.bookingService.getBookingById(this.bookingId).subscribe({
      next: (response: BookingResponse) => {
        this.booking = response;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Unable to load booking:', error);
        this.errorMessage =
          error.error?.message ||
          'Unable to load booking details. Please try again.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  proceedToPayment(): void {
    if (!this.booking) {
      return;
    }

    if (this.booking.status === 'CONFIRMED') {
      this.router.navigate([
        '/digital-ticket',
        this.booking.bookingId
      ]);
      return;
    }

    this.router.navigate([
      '/payment',
      this.booking.bookingId
    ]);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }

  goToBookings(): void {
    this.router.navigate(['/my-bookings']);
  }
}
