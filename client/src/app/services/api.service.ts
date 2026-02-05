import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { API_BASE_URL } from '../config';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient, private auth: AuthService, private router: Router) {}

  private buildHeaders() {
    const token = this.auth.token;
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : undefined;
  }

  get<T>(path: string) {
    return this.http
      .get<T>(`${API_BASE_URL}${path}`, { headers: this.buildHeaders() })
      .pipe(catchError((error) => this.handleError(error)));
  }

  post<T>(path: string, body: unknown) {
    return this.http
      .post<T>(`${API_BASE_URL}${path}`, body, { headers: this.buildHeaders() })
      .pipe(catchError((error) => this.handleError(error)));
  }

  patch<T>(path: string, body: unknown) {
    return this.http
      .patch<T>(`${API_BASE_URL}${path}`, body, { headers: this.buildHeaders() })
      .pipe(catchError((error) => this.handleError(error)));
  }

  delete<T>(path: string) {
    return this.http
      .delete<T>(`${API_BASE_URL}${path}`, { headers: this.buildHeaders() })
      .pipe(catchError((error) => this.handleError(error)));
  }

  private handleError(error: HttpErrorResponse) {
    if (error.status === 401 || error.status === 403) {
      this.auth.logout();
      this.router.navigate(['/login']);
    }
    return throwError(() => error);
  }
}
