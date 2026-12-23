import { environment } from '../../../environments/environment';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, BehaviorSubject } from 'rxjs';

export interface RegisterRequest {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  email: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl = `${environment.apiUrl}/api/v1/auth`;
  private readonly storageKey = 'cinebook_auth';

  private authStateSubject = new BehaviorSubject<AuthResponse | null>(
    this.getAuthData()
  );

  authState$ = this.authStateSubject.asObservable();

  constructor(private http: HttpClient) {}

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/register`,
      request
    ).pipe(
      tap(response => this.saveAuthData(response))
    );
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      request
    ).pipe(
      tap(response => this.saveAuthData(response))
    );
  }

  private saveAuthData(response: AuthResponse): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(response)
    );

    this.authStateSubject.next(response);
  }

  getToken(): string | null {
    return this.getAuthData()?.token ?? null;
  }

  getAuthData(): AuthResponse | null {
    const storedData = localStorage.getItem(this.storageKey);

    if (!storedData) {
      return null;
    }

    try {
      return JSON.parse(storedData) as AuthResponse;
    } catch {
      localStorage.removeItem(this.storageKey);
      return null;
    }
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getRole(): string | null {
    return this.getAuthData()?.role ?? null;
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    this.authStateSubject.next(null);
  }
}
