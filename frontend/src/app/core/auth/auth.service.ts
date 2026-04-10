import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap, BehaviorSubject } from 'rxjs';
import { ApiService } from '@core/services/api.service';

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'student' | 'instructor' | 'parent' | 'institution' | 'admin';
  avatar: string | null;
  is_verified: boolean;
  language_pref: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password1: string;
  password2: string;
  first_name: string;
  last_name: string;
  role: string;
  phone?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser = signal<User | null>(null);
  private isAuthenticated = signal<boolean>(false);

  user = this.currentUser.asReadonly();
  authenticated = this.isAuthenticated.asReadonly();
  isAdmin = computed(() => this.currentUser()?.role === 'admin');
  isInstructor = computed(() => this.currentUser()?.role === 'instructor');
  isStudent = computed(() => this.currentUser()?.role === 'student');

  constructor(
    private api: ApiService,
    private router: Router,
  ) {
    this.loadUserFromStorage();
  }

  login(credentials: LoginRequest): Observable<AuthTokens> {
    return this.api.post<AuthTokens>('auth/login/', credentials).pipe(
      tap((tokens) => {
        this.storeTokens(tokens);
        this.isAuthenticated.set(true);
        this.loadProfile();
      }),
    );
  }

  register(data: RegisterRequest): Observable<AuthTokens> {
    return this.api.post<AuthTokens>('auth/register/', data).pipe(
      tap((tokens) => {
        if (tokens.access) {
          this.storeTokens(tokens);
          this.isAuthenticated.set(true);
          this.loadProfile();
        }
      }),
    );
  }

  logout(): void {
    const refresh = localStorage.getItem('refresh_token');
    if (refresh) {
      this.api.post('auth/logout/', { refresh }).subscribe({ error: () => {} });
    }
    this.clearAuth();
    this.router.navigate(['/']);
  }

  refreshToken(): Observable<AuthTokens> {
    const refresh = localStorage.getItem('refresh_token');
    return this.api.post<AuthTokens>('auth/token/refresh/', { refresh }).pipe(
      tap((tokens) => this.storeTokens(tokens)),
    );
  }

  loadProfile(): void {
    this.api.get<User>('users/me/').subscribe({
      next: (user) => {
        this.currentUser.set(user);
        localStorage.setItem('user', JSON.stringify(user));
      },
      error: () => this.clearAuth(),
    });
  }

  getAccessToken(): string | null {
    return localStorage.getItem('access_token');
  }

  private storeTokens(tokens: AuthTokens): void {
    localStorage.setItem('access_token', tokens.access);
    if (tokens.refresh) {
      localStorage.setItem('refresh_token', tokens.refresh);
    }
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem('access_token');
    const userStr = localStorage.getItem('user');
    if (token && userStr) {
      try {
        this.currentUser.set(JSON.parse(userStr));
        this.isAuthenticated.set(true);
      } catch {
        this.clearAuth();
      }
    }
  }

  private clearAuth(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
  }
}
