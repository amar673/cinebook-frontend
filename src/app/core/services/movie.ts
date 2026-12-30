
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MovieCredit {
  name: string;
  role: string;
  characterName?: string;
  photoUrl?: string;
}

export interface Movie {
  id: number;
  title: string;
  description: string;
  language: string;
  genre: string;
  durationMinutes: number;
  releaseDate: string;
  certification: string;
  posterUrl?: string;
  bannerImageUrl?: string;
  castAndCrew?: MovieCredit[];
}

export interface MovieRequest {
  title: string;
  description: string;
  language: string;
  genre: string;
  durationMinutes: number;
  releaseDate: string;
  certification: string;
  posterUrl?: string;
  bannerImageUrl?: string;
  castAndCrew?: MovieCredit[];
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

  createMovie(movie: MovieRequest): Observable<Movie> {
    return this.http.post<Movie>(this.apiUrl, movie);
  }

  updateMovie(id: number, movie: MovieRequest): Observable<Movie> {
    return this.http.put<Movie>(`${this.apiUrl}/${id}`, movie);
  }

  deleteMovie(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
