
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

export interface SessionValidationResponse {
  status: string;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/auth`;

  private readonly sessionValidationUrl =
    `${environment.apiUrl}/api/v1/session/validate`;

  private readonly storageKey = 'cinebook_auth';

  private sessionExpired = false;

  private authStateSubject =
    new BehaviorSubject<AuthResponse | null>(
      this.readAuthData()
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

    this.sessionExpired = false;
    this.authStateSubject.next(response);
  }

  // Backend verifies the JWT signature and validity.
  validateSession(): Observable<SessionValidationResponse> {
    return this.http.get<SessionValidationResponse>(
      this.sessionValidationUrl
    );
  }

  // Check JWT expiry locally.
  checkSessionExpiry(): boolean {
    const auth = this.readAuthData();

    if (!auth?.token) {
      this.syncAuthState();
      return false;
    }

    if (this.isJwtExpired(auth.token)) {
      return this.expireSession();
    }

    this.syncAuthState();
    return false;
  }

  // Synchronise authentication state with localStorage.
  syncAuthState(): void {
    const storedAuth = this.readAuthData();
    const currentAuth = this.authStateSubject.value;

    if (
      currentAuth?.token !== storedAuth?.token ||
      currentAuth?.email !== storedAuth?.email ||
      currentAuth?.role !== storedAuth?.role
    ) {
      this.authStateSubject.next(storedAuth);
    }
  }

  private isJwtExpired(token: string): boolean {
    try {
      const parts = token.split('.');

      if (parts.length !== 3) {
        return false;
      }

      const payload = parts[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/');

      const paddedPayload = payload.padEnd(
        Math.ceil(payload.length / 4) * 4,
        '='
      );

      const decoded = JSON.parse(atob(paddedPayload));

      if (typeof decoded.exp !== 'number') {
        return false;
      }

      return decoded.exp * 1000 <= Date.now();

    } catch {
      return false;
    }
  }

  getToken(): string | null {
    return this.readAuthData()?.token ?? null;
  }

  getAuthData(): AuthResponse | null {
    return this.readAuthData();
  }

  private readAuthData(): AuthResponse | null {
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

  // Returns true only for the first expiry event.
  expireSession(): boolean {
    if (this.sessionExpired) {
      return false;
    }

    this.sessionExpired = true;
    this.clearAuthentication();

    return true;
  }

  consumeSessionExpired(): boolean {
    const expired = this.sessionExpired;
    this.sessionExpired = false;
    return expired;
  }

  logout(): void {
    this.sessionExpired = false;
    this.clearAuthentication();
  }

  private clearAuthentication(): void {
    localStorage.removeItem(this.storageKey);
    this.authStateSubject.next(null);
  }
}
