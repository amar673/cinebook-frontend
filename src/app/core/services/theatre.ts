import { environment } from '../../../environments/environment';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Theatre {
  id: number;
  name: string;
  address: string;
  totalScreens: number;
  facilities: string;
  cityId: number;
  cityName: string;
}

export interface TheatreRequest {
  name: string;
  address: string;
  totalScreens: number;
  facilities: string;
  cityId: number;
}

@Injectable({
  providedIn: 'root'
})
export class TheatreService {

  private readonly apiUrl = `${environment.apiUrl}/api/v1/theatres`;

  constructor(private http: HttpClient) {}

  getAllTheatres(): Observable<Theatre[]> {
    return this.http.get<Theatre[]>(this.apiUrl);
  }

  getTheatreById(id: number): Observable<Theatre> {
    return this.http.get<Theatre>(`${this.apiUrl}/${id}`);
  }

  createTheatre(request: TheatreRequest): Observable<Theatre> {
    return this.http.post<Theatre>(this.apiUrl, request);
  }

  updateTheatre(id: number, request: TheatreRequest): Observable<Theatre> {
    return this.http.put<Theatre>(`${this.apiUrl}/${id}`, request);
  }

  deleteTheatre(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
