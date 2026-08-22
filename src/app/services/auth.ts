import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap, catchError, of } from 'rxjs';
import { Api } from './api';

export interface CurrentUser {
  userId: number;
  email: string;
  fullName: string;
  phone: string;
  isAdmin: boolean;
}

interface AuthResponse {
  success: boolean;
  message: string;
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  isAdmin: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private currentUserSubject = new BehaviorSubject<CurrentUser | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private api: Api) {}

  get currentUser(): CurrentUser | null {
    return this.currentUserSubject.value;
  }

  get isLoggedIn(): boolean {
    return this.currentUserSubject.value !== null;
  }

  get isAdmin(): boolean {
    return this.currentUserSubject.value?.isAdmin ?? false;
  }

  register(data: { fullName: string; email: string; phone: string; password: string }): Observable<AuthResponse> {
    return this.api.post<AuthResponse>('/auth/register', data);
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.api.post<AuthResponse>('/auth/login', { email, password }).pipe(
      tap(res => {
        if (res.success) {
          this.currentUserSubject.next({
            userId: res.userId,
            email: res.email,
            fullName: res.fullName,
            phone: res.phone,
            isAdmin: res.isAdmin
          });
        }
      })
    );
  }

  logout(): Observable<any> {
    return this.api.post('/auth/logout', {}).pipe(
      tap(() => this.currentUserSubject.next(null))
    );
  }

  // Called once when the app starts, to restore session from the cookie
  restoreSession(): Observable<CurrentUser | null> {
    return this.api.get<any>('/auth/me').pipe(
      tap(res => {
        this.currentUserSubject.next({
          userId: res.userId,
          email: res.email,
          fullName: res.fullName,
          phone: res.phone,
          isAdmin: res.isAdmin
        });
      }),
      catchError(() => {
        this.currentUserSubject.next(null);
        return of(null);
      })
    );
  }
}