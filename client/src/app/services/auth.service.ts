import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { API_BASE_URL } from '../config';
import { User } from '../types';

interface AuthResponse {
  token: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'smartwnnr_token';
  private readonly userKey = 'smartwnnr_user';
  private readonly userSubject = new BehaviorSubject<User | null>(this.loadUser());

  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {}

  get token(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  get user(): User | null {
    return this.userSubject.value;
  }

  isAuthenticated(): boolean {
    const token = this.token;
    if (!token) return false;

    const payload = this.decodeToken(token);
    if (payload?.exp && Date.now() >= payload.exp * 1000) {
      this.logout();
      return false;
    }

    return true;
  }

  login(email: string, password: string) {
    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/api/auth/login`, { email, password })
      .pipe(tap((response) => this.setSession(response.token, response.user)));
  }

  register(name: string, email: string, password: string) {
    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/api/auth/register`, { name, email, password })
      .pipe(tap((response) => this.setSession(response.token, response.user)));
  }

  setSession(token: string, user: User) {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.userSubject.next(user);
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.userSubject.next(null);
  }

  private loadUser(): User | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch (error) {
      return null;
    }
  }

  private decodeToken(token: string): { exp?: number } | null {
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      let padded = payload.replace(/-/g, '+').replace(/_/g, '/');
      const pad = padded.length % 4;
      if (pad) {
        padded += '='.repeat(4 - pad);
      }
      return JSON.parse(atob(padded));
    } catch (error) {
      return null;
    }
  }
}
