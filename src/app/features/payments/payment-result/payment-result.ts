import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  PaymentService,
  PaymentResponse
} from '../../../core/services/payment';

@Component({
  selector: 'app-payment-result',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './payment-result.html',
  styleUrl: './payment-result.css'
})
export class PaymentResult implements OnInit {

  payment: PaymentResponse | null = null;
  paymentId = 0;
  loading = false;
  errorMessage = '';
viewTicket(): void {
  if (!this.payment || this.payment.status !== 'SUCCESS') {
    return;
  }

  this.router.navigate([
    '/digital-ticket',
    this.payment.bookingId
  ]);
}
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private paymentService: PaymentService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.paymentId = Number(
      this.route.snapshot.paramMap.get('paymentId')
    );

    const navigationPayment =
      this.router.getCurrentNavigation()?.extras.state?.['payment'];

    const savedPayment = history.state?.payment;

    if (navigationPayment || savedPayment) {
      this.payment = navigationPayment || savedPayment;
    } else {
      this.loadPayment();
    }
  }

  loadPayment(): void {
    this.loading = true;

    this.paymentService.getPaymentById(this.paymentId).subscribe({
      next: (response: PaymentResponse) => {
        this.payment = response;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Unable to load payment:', error);
        this.errorMessage = 'Unable to load payment details.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  goToBookings(): void {
    this.router.navigate(['/my-bookings']);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
