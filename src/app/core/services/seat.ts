import { environment } from '../../../environments/environment';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ShowSeat {
  id: number;
  showId: number;
  seatId: number;
  seatNumber: string;
  seatRow: string;
  seatType: string;
  status: string;
  price: number;
}

@Injectable({
  providedIn: 'root'
})
export class SeatService {

  private readonly apiUrl = `${environment.apiUrl}/api/v1/show-seats`;

  constructor(private http: HttpClient) {}

  getSeatsByShowId(showId: number): Observable<ShowSeat[]> {
    return this.http.get<ShowSeat[]>(`${this.apiUrl}/show/${showId}`);
  }
}
