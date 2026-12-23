import { environment } from '../../../environments/environment';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AdminBooking {
  bookingId: number;
  userId: number;
  customerEmail: string;
  showId: number;
  movieTitle: string;
  theatreName: string;
  screenName: string;
  totalAmount: number;
  status: string;
  bookingTime: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminBookingService {

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/admin/bookings`;

  constructor(private http: HttpClient) {}

  getAllBookings(): Observable<AdminBooking[]> {
    return this.http.get<AdminBooking[]>(this.apiUrl);
  }

  getBookingById(id: number): Observable<AdminBooking> {
    return this.http.get<AdminBooking>(`${this.apiUrl}/${id}`);
  }
}
