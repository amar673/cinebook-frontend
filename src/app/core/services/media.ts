import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface BannerUploadResponse {
  url: string;
  publicId: string;
}

@Injectable({
  providedIn: 'root'
})
export class MediaService {

  private readonly apiUrl = `${environment.apiUrl}/api/v1/admin/media`;

  constructor(private http: HttpClient) {}

  uploadBanner(file: File): Observable<BannerUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<BannerUploadResponse>(
      `${this.apiUrl}/banner`,
      formData
    );
  }
}
