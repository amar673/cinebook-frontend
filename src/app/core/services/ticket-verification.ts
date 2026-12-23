import { environment } from '../../../environments/environment';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TicketVerificationResponse {
  bookingId: number;
  valid: boolean;
  message: string;
  movieTitle: string | null;
  theatreName: string | null;
  screenName: string | null;
  showDate: string | null;
  showTime: string | null;
  seatNumbers: string | null;
}

export interface TicketCheckInResponse {
  bookingId: number;
  valid: boolean;
  checkedIn: boolean;
  message: string;
  movieTitle: string | null;
  theatreName: string | null;
  screenName: string | null;
  showDate: string | null;
  showTime: string | null;
  seatNumbers: string | null;
  checkedInAt: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class TicketVerificationService {

  private readonly apiUrl = `${environment.apiUrl}/api/v1/tickets`;

  constructor(private http: HttpClient) {}

  verifyTicket(bookingId: number): Observable<TicketVerificationResponse> {
    return this.http.get<TicketVerificationResponse>(
      `${this.apiUrl}/verify/${bookingId}`
    );
  }

  checkInTicket(bookingId: number): Observable<TicketCheckInResponse> {
    return this.http.post<TicketCheckInResponse>(
      `${this.apiUrl}/check-in/${bookingId}`,
      {}
    );
  }
}
