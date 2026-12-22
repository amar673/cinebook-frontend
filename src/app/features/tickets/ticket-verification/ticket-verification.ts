
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserMultiFormatReader } from '@zxing/browser';

import {
  TicketVerificationService,
  TicketVerificationResponse,
  TicketCheckInResponse
} from '../../../core/services/ticket-verification';

@Component({
  selector: 'app-ticket-verification',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './ticket-verification.html',
  styleUrl: './ticket-verification.css'
})
export class TicketVerification {

  bookingId: number | null = null;

  result: TicketVerificationResponse | null = null;
  checkInResult: TicketCheckInResponse | null = null;

  loading = false;
  checkingIn = false;
  scanning = false;
  errorMessage = '';

  private codeReader = new BrowserMultiFormatReader();
  private controls: any = null;

  constructor(
    private ticketVerificationService: TicketVerificationService,
    private cdr: ChangeDetectorRef
  ) {}

  verifyTicket(): void {

    this.result = null;
    this.checkInResult = null;
    this.errorMessage = '';

    if (
      this.bookingId === null ||
      !Number.isInteger(this.bookingId) ||
      this.bookingId <= 0
    ) {
      this.errorMessage = 'Please enter a valid booking ID.';
      return;
    }

    this.loading = true;

    this.ticketVerificationService.verifyTicket(this.bookingId)
      .subscribe({

        next: (response: TicketVerificationResponse) => {
          this.result = response;
          this.loading = false;
          this.cdr.detectChanges();
        },

        error: (error: any) => {
          console.error('Verification failed:', error);

          this.errorMessage = error.status === 403
            ? 'Only ADMIN users can verify tickets.'
            : 'Unable to verify ticket. Please try again.';

          this.loading = false;
          this.cdr.detectChanges();
        }

      });
  }

  checkInTicket(): void {

    if (!this.bookingId || !this.result?.valid) {
      this.errorMessage = 'Please verify a valid ticket first.';
      return;
    }

    this.checkInResult = null;
    this.errorMessage = '';
    this.checkingIn = true;

    this.ticketVerificationService.checkInTicket(this.bookingId)
      .subscribe({

        next: (response: TicketCheckInResponse) => {
          this.checkInResult = response;
          this.checkingIn = false;
          this.cdr.detectChanges();
        },

        error: (error: any) => {
          console.error('Check-in failed:', error);

          this.errorMessage = error.status === 403
            ? 'Only ADMIN users can check in tickets.'
            : 'Unable to check in ticket. Please try again.';

          this.checkingIn = false;
          this.cdr.detectChanges();
        }

      });
  }

  async startScanner(): Promise<void> {

    this.errorMessage = '';
    this.result = null;
    this.checkInResult = null;

    try {
      this.scanning = true;
      this.cdr.detectChanges();

      const videoElement =
        document.getElementById('qr-video') as HTMLVideoElement;

      if (!videoElement) {
        throw new Error('Camera preview is unavailable.');
      }

      this.controls = await this.codeReader.decodeFromVideoDevice(
        undefined,
        videoElement,
        (result, error, controls) => {

          if (result) {

            const qrText = result.getText();

            console.log('QR scanned:', qrText);

            const match = qrText.match(/^CINEBOOK-BOOKING-(\d+)$/);

            if (match) {
              this.bookingId = Number(match[1]);
              this.stopScanner();
              this.verifyTicket();
            } else {
              this.errorMessage = 'Invalid CineBook QR code.';
              this.cdr.detectChanges();
            }

          }

        }
      );

    } catch (error) {

      console.error('Camera error:', error);

      this.scanning = false;
      this.errorMessage =
        'Unable to access camera. Check browser camera permission.';

      this.cdr.detectChanges();
    }
  }

  stopScanner(): void {

    this.controls?.stop();
    this.controls = null;

    this.scanning = false;
    this.cdr.detectChanges();
  }

  resetVerification(): void {

    this.stopScanner();

    this.bookingId = null;
    this.result = null;
    this.checkInResult = null;
    this.errorMessage = '';
  }
}
