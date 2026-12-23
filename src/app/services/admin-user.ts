import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AdminUser {
  userId: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: string;
  active: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminUserService {

  private readonly apiUrl = `${environment.apiUrl}/api/v1/admin/users`;

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(this.apiUrl);
  }

  searchUsers(keyword: string): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(
      `${this.apiUrl}/search?keyword=${encodeURIComponent(keyword)}`
    );
  }

  getUserById(userId: number): Observable<AdminUser> {
    return this.http.get<AdminUser>(`${this.apiUrl}/${userId}`);
  }

  activateUser(userId: number): Observable<AdminUser> {
    return this.http.patch<AdminUser>(
      `${this.apiUrl}/${userId}/activate`, {}
    );
  }

  deactivateUser(userId: number): Observable<AdminUser> {
    return this.http.patch<AdminUser>(
      `${this.apiUrl}/${userId}/deactivate`, {}
    );
  }
}
