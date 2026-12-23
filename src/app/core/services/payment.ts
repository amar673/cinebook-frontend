import { environment } from '../../../environments/environment';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PaymentRequest {
  bookingId: number;
  paymentMethod: string;
  simulateSuccess: boolean;
}

export interface PaymentResponse {
  paymentId: number;
  bookingId: number;
  amount: number;
  status: string;
  paymentMethod: string;
  transactionReference: string;
  paymentTime: string;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/payments`;

  constructor(private http: HttpClient) {}

  processPayment(
    request: PaymentRequest
  ): Observable<PaymentResponse> {

    return this.http.post<PaymentResponse>(
      this.apiUrl,
      request
    );

  }

  getPaymentById(
    paymentId: number
  ): Observable<PaymentResponse> {

    return this.http.get<PaymentResponse>(
      `${this.apiUrl}/${paymentId}`
    );

  }

  getPaymentByBookingId(
    bookingId: number
  ): Observable<PaymentResponse> {

    return this.http.get<PaymentResponse>(
      `${this.apiUrl}/booking/${bookingId}`
    );

  }

}
