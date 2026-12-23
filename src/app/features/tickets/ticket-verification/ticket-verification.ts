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
  uploading = false;
  errorMessage = '';

  private codeReader = new BrowserMultiFormatReader();
  private controls: any = null;

  constructor(
    private ticketVerificationService: TicketVerificationService,
    private cdr: ChangeDetectorRef
  ) {}

  // OPTION 1: MANUAL BOOKING ID VERIFICATION
  verifyTicket(): void {
    this.result = null;
    this.checkInResult = null;
    this.errorMessage = '';

    if (
      this.bookingId === null ||
      !Number.isInteger(this.bookingId) ||
      this.bookingId <= 0
    ) {
      this.errorMessage = 'Please enter a valid Ticket ID.';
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

  // OPTION 2: CAMERA QR SCANNER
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
        (qrResult) => {
          if (qrResult) {
            const qrText = qrResult.getText();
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

  // OPTION 3: UPLOAD QR IMAGE
  async handleQrUpload(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    this.errorMessage = '';
    this.result = null;
    this.checkInResult = null;

    if (!file.type.startsWith('image/')) {
      this.errorMessage = 'Please select a valid QR image.';
      input.value = '';
      return;
    }

    this.uploading = true;

    try {
      const imageUrl = URL.createObjectURL(file);
      const image = new Image();

      image.src = imageUrl;

      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(
          new Error('Unable to load the selected image.')
        );
      });

      const qrResult =
        await this.codeReader.decodeFromImageElement(image);

      URL.revokeObjectURL(imageUrl);

      const qrText = qrResult.getText();
      const match = qrText.match(/^CINEBOOK-BOOKING-(\d+)$/);

      if (!match) {
        throw new Error('Invalid CineBook QR code.');
      }

      this.bookingId = Number(match[1]);
      this.uploading = false;
      input.value = '';

      this.verifyTicket();

    } catch (error) {
      console.error('QR upload error:', error);
      this.errorMessage =
        error instanceof Error
          ? error.message
          : 'Unable to read the uploaded QR code.';

      this.uploading = false;
      input.value = '';
      this.cdr.detectChanges();
    }
  }

  // CHECK IN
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

  resetVerification(): void {
    this.stopScanner();
    this.bookingId = null;
    this.result = null;
    this.checkInResult = null;
    this.errorMessage = '';
    this.uploading = false;
  }
}
