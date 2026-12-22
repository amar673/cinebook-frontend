import QRCode from 'qrcode';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BookingService,
  BookingResponse
} from '../../../core/services/booking';

@Component({
  selector: 'app-digital-ticket',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './digital-ticket.html',
  styleUrl: './digital-ticket.css'
})
export class DigitalTicket implements OnInit {

  bookingId = 0;
  qrCodeDataUrl = '';
  booking: BookingResponse | null = null;

  loading = false;

  errorMessage = '';
async generateQRCode(): Promise<void> {
  if (!this.booking || this.booking.status !== 'CONFIRMED') {
    return;
  }

  const ticketReference = `CINEBOOK-BOOKING-${this.booking.bookingId}`;

  try {
    this.qrCodeDataUrl = await QRCode.toDataURL(ticketReference, {
      width: 220,
      margin: 2,
      errorCorrectionLevel: 'M'
    });

    this.cdr.detectChanges();
  } catch (error) {
    console.error('QR code generation failed:', error);
  }
}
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

  if (response.status === 'CONFIRMED') {
    this.generateQRCode();
  }

  this.cdr.detectChanges();
  console.log('Digital ticket booking:', response);
},

      error: (error: any) => {

        console.error('Unable to load ticket:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to load your ticket. Please try again.';

        this.loading = false;

        this.cdr.detectChanges();
      }

    });
  }

  printTicket(): void {
    if (this.booking?.status === 'CONFIRMED') {
      window.print();
    }
  }

  goToBookings(): void {
    this.router.navigate(['/my-bookings']);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
