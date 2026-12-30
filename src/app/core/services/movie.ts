import { environment } from '../../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Movie {
  id: number;
  title: string;
  description: string;
  language: string;
  genre: string;
  durationMinutes: number;
  releaseDate: string;
  certification: string;
  posterUrl: string | null;
  bannerImageUrl: string | null;
}

export interface MovieRequest {
  title: string;
  description: string;
  language: string;
  genre: string;
  durationMinutes: number;
  releaseDate: string;
  certification: string;
  posterUrl?: string | null;
  bannerImageUrl?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class MovieService {

  private readonly apiUrl = `${environment.apiUrl}/api/v1/movies`;

  constructor(private http: HttpClient) {}

  getAllMovies(): Observable<Movie[]> {
    return this.http.get<Movie[]>(this.apiUrl);
  }

  getMovieById(id: number): Observable<Movie> {
    return this.http.get<Movie>(`${this.apiUrl}/${id}`);
  }

  createMovie(request: MovieRequest): Observable<Movie> {
    return this.http.post<Movie>(this.apiUrl, request);
  }

  updateMovie(id: number, request: MovieRequest): Observable<Movie> {
    return this.http.put<Movie>(`${this.apiUrl}/${id}`, request);
  }

  deleteMovie(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
