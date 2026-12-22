
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BookingResponse } from '../../../core/services/booking';

@Component({
  selector: 'app-booking-confirmation',
  standalone: true,
  imports: [],
  templateUrl: './booking-confirmation.html',
  styleUrl: './booking-confirmation.css'
})
export class BookingConfirmation implements OnInit {

  proceedToPayment(): void {

    if (!this.booking) {
      return;
    }

    this.router.navigate([
      '/payment',
      this.booking.bookingId
    ]);

  }

  booking: BookingResponse | null = null;

  bookingId = 0;

  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {

    this.bookingId = Number(
      this.route.snapshot.paramMap.get('bookingId')
    );

    const navigationBooking =
      this.router.getCurrentNavigation()?.extras.state?.['booking'];

    const savedBooking = history.state?.booking;

    this.booking = navigationBooking || savedBooking || null;

    if (!this.booking) {
      this.errorMessage =
        'Booking details are unavailable. Please open the booking again.';
      return;
    }

    console.log('Confirmation booking:', this.booking);

  }

  goHome(): void {
    this.router.navigate(['/']);
  }

}
