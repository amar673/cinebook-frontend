
import QRCode from 'qrcode';
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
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
    this.qrCodeDataUrl = '';

    this.bookingService.getBookingById(this.bookingId).subscribe({
      next: async (response: BookingResponse) => {
        this.booking = response;
        this.loading = false;

        if (response.status === 'CONFIRMED') {
          await this.generateQRCode();
        }

        this.cdr.detectChanges();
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

  async generateQRCode(): Promise<void> {
    if (!this.booking || this.booking.status !== 'CONFIRMED') {
      return;
    }

    const ticketReference =
      `CINEBOOK-BOOKING-${this.booking.bookingId}`;

    try {
      this.qrCodeDataUrl = await QRCode.toDataURL(
        ticketReference,
        {
          width: 240,
          margin: 2,
          errorCorrectionLevel: 'M',
          color: {
            dark: '#0B1020',
            light: '#FFFFFF'
          }
        }
      );

      this.cdr.detectChanges();

    } catch (error) {
      console.error('QR code generation failed:', error);
      this.errorMessage = 'Unable to generate ticket QR code.';
      this.cdr.detectChanges();
    }
  }

  printTicket(): void {
    if (
      this.booking?.status === 'CONFIRMED' &&
      this.qrCodeDataUrl
    ) {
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
