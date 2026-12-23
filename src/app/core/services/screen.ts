import { environment } from '../../../environments/environment';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Screen {
  id: number;
  name: string;
  screenType: string;
  seatingCapacity: number;
  theatreId: number;
  theatreName: string;
}

@Injectable({
  providedIn: 'root'
})
export class ScreenService {

  private readonly apiUrl = `${environment.apiUrl}/api/v1/screens`;

  constructor(private http: HttpClient) {}

  getAllScreens(): Observable<Screen[]> {
    return this.http.get<Screen[]>(this.apiUrl);
  }
}
