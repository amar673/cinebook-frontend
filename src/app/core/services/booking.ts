import { environment } from '../../../environments/environment';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BookingRequest {
  showId: number;
  showSeatIds: number[];
}

export interface BookingResponse {
  bookingId: number;
  showId: number;
posterUrl: string | null;
  movieTitle: string;
  theatreName: string;
  screenName: string;

  showDate: string;
  startTime: string;
  endTime: string;

  seatNumbers: string[];
  totalAmount: number;
  status: string;
  bookingTime: string;
}

@Injectable({
  providedIn: 'root'
})
export class BookingService {

  private readonly apiUrl = `${environment.apiUrl}/api/v1/bookings`;

  constructor(private http: HttpClient) {}

  createBooking(request: BookingRequest): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(this.apiUrl, request);
  }

  getBookingById(bookingId: number): Observable<BookingResponse> {
    return this.http.get<BookingResponse>(`${this.apiUrl}/${bookingId}`);
  }

  getMyBookings(): Observable<BookingResponse[]> {
    return this.http.get<BookingResponse[]>(this.apiUrl);
  }
}
