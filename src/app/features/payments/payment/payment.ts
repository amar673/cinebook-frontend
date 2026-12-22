
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import {
  BookingService,
  BookingResponse
} from '../../../core/services/booking';

import {
  PaymentService,
  PaymentResponse
} from '../../../core/services/payment';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [],
  templateUrl: './payment.html',
  styleUrl: './payment.css'
})
export class Payment implements OnInit {

  bookingId = 0;

  booking: BookingResponse | null = null;

  selectedMethod = 'UPI';

  loading = false;

  paymentLoading = false;

  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookingService: BookingService,
    private paymentService: PaymentService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.bookingId = Number(
      this.route.snapshot.paramMap.get('bookingId')
    );

    this.loadBooking();

  }

  loadBooking(): void {

    this.loading = true;

    this.bookingService.getBookingById(this.bookingId).subscribe({

      next: (response: BookingResponse) => {

        this.booking = response;

        this.loading = false;

        this.cdr.detectChanges();

      },

      error: (error: any) => {

        console.error('Unable to load booking:', error);

        this.errorMessage =
          'Unable to load booking details. Please try again.';

        this.loading = false;

        this.cdr.detectChanges();

      }

    });

  }

  selectPaymentMethod(method: string): void {

    if (!this.paymentLoading) {
      this.selectedMethod = method;
    }

  }

  processPayment(): void {

    if (!this.booking || this.paymentLoading) {
      return;
    }

    this.paymentLoading = true;

    this.errorMessage = '';

    const request = {
      bookingId: this.bookingId,
      paymentMethod: this.selectedMethod,
      simulateSuccess: true
    };

    this.paymentService.processPayment(request).subscribe({

      next: (response: PaymentResponse) => {

        console.log('Payment response:', response);

        this.paymentLoading = false;

        this.router.navigate(
          ['/payment-result', response.paymentId],
          {
            state: {
              payment: response
            }
          }
        );

      },

      error: (error: any) => {

        console.error('Payment failed:', error);

        this.errorMessage =
          error.error?.message ||
          'Payment could not be processed. Please try again.';

        this.paymentLoading = false;

        this.cdr.detectChanges();

      }

    });

  }

  goBack(): void {

    this.router.navigate([
      '/booking-confirmation',
      this.bookingId
    ]);

  }

}
