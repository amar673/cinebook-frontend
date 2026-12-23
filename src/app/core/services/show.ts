import { environment } from '../../../environments/environment';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Show {
  id: number;
  movieId: number;
  movieTitle: string;
  screenId: number;
  screenName: string;
  showDate: string;
  startTime: string;
  endTime: string;
}

export interface ShowRequest {
  movieId: number;
  screenId: number;
  showDate: string;
  startTime: string;
  endTime: string;
}

@Injectable({
  providedIn: 'root'
})
export class ShowService {

  private readonly apiUrl = `${environment.apiUrl}/api/v1/shows`;

  constructor(private http: HttpClient) {}

  getAllShows(): Observable<Show[]> {
    return this.http.get<Show[]>(this.apiUrl);
  }

  getShowById(id: number): Observable<Show> {
    return this.http.get<Show>(`${this.apiUrl}/${id}`);
  }

  createShow(request: ShowRequest): Observable<Show> {
    return this.http.post<Show>(this.apiUrl, request);
  }

  updateShow(id: number, request: ShowRequest): Observable<Show> {
    return this.http.put<Show>(`${this.apiUrl}/${id}`, request);
  }

  deleteShow(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
