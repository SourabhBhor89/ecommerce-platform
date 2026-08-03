import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, map, of, tap, throwError } from 'rxjs';
import { ApiResponse } from '../../models/api-response.model';
import {
  AuthUser,
  LoginRequest,
  RefreshTokenRequest,
  RegisterRequest,
  TokenResponse,
  UserRole,
} from '../../models/auth.model';
import { AUTH_STORAGE_KEY } from '../constants/app.constants';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  private readonly authState = signal<AuthUser | null>(this.loadStoredAuth());
  private refreshInProgress = false;

  readonly user = computed(() => this.authState());
  readonly isAuthenticated = computed(() => !!this.authState());
  readonly userRole = computed(() => this.authState()?.role ?? null);
  readonly userId = computed(() => this.authState()?.userId ?? null);
  readonly isAdmin = computed(() => this.authState()?.role === 'ROLE_ADMIN');
  readonly isCustomer = computed(() => this.authState()?.role === 'ROLE_CUSTOMER');

  login(request: LoginRequest, rememberMe = true): Observable<TokenResponse> {
    return this.api
      .post<ApiResponse<TokenResponse>>('/api/v1/auth/login', request)
      .pipe(
        map((response) => response.data!),
        tap((token) => this.setSession(token, rememberMe))
      );
  }

  register(request: RegisterRequest, rememberMe = true): Observable<TokenResponse> {
    return this.api
      .post<ApiResponse<TokenResponse>>('/api/v1/auth/register', request)
      .pipe(
        map((response) => response.data!),
        tap((token) => this.setSession(token, rememberMe))
      );
  }

  refreshToken(): Observable<TokenResponse | null> {
    const current = this.authState();
    if (!current?.refreshToken || this.refreshInProgress) {
      return of(null);
    }

    this.refreshInProgress = true;
    const body: RefreshTokenRequest = { refreshToken: current.refreshToken };

    return this.api
      .post<ApiResponse<TokenResponse>>('/api/v1/auth/refresh', body)
      .pipe(
        map((response) => response.data!),
        tap((token) => {
          this.setSession(token, this.isRemembered());
          this.refreshInProgress = false;
        }),
        catchError(() => {
          this.refreshInProgress = false;
          this.logout(false);
          return throwError(() => new Error('Session expired'));
        })
      );
  }

  logout(callApi = true): Observable<void> {
    const token = this.authState()?.accessToken;
    this.clearSession();

    if (callApi && token) {
      return this.api
        .post<ApiResponse<null>>('/api/v1/auth/logout', {})
        .pipe(
          map(() => undefined),
          catchError(() => of(undefined)),
          tap(() => this.router.navigate(['/auth/login']))
        );
    }

    this.router.navigate(['/auth/login']);
    return of(undefined);
  }

  getAccessToken(): string | null {
    return this.authState()?.accessToken ?? null;
  }

  hasRole(roles: UserRole[]): boolean {
    const role = this.userRole();
    return !!role && roles.includes(role);
  }

  isTokenExpiringSoon(): boolean {
    const expiresAt = this.authState()?.expiresAt;
    if (!expiresAt) {
      return true;
    }
    return Date.now() >= expiresAt - 60_000;
  }

  autoLogin(): boolean {
    const stored = this.loadStoredAuth();
    if (!stored) {
      return false;
    }
    if (stored.expiresAt <= Date.now()) {
      this.clearSession();
      return false;
    }
    this.authState.set(stored);
    return true;
  }

  private setSession(token: TokenResponse, rememberMe: boolean): void {
    const authUser: AuthUser = {
      userId: token.userId,
      email: token.email,
      role: token.role,
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      expiresAt: Date.now() + token.expiresIn,
    };

    this.authState.set(authUser);
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ ...authUser, rememberMe }));
    if (!rememberMe) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }

  private clearSession(): void {
    this.authState.set(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
  }

  private loadStoredAuth(): AuthUser | null {
    const raw =
      localStorage.getItem(AUTH_STORAGE_KEY) ??
      sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      const parsed = JSON.parse(raw) as AuthUser & { rememberMe?: boolean };
      if (parsed.expiresAt <= Date.now()) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  private isRemembered(): boolean {
    return !!localStorage.getItem(AUTH_STORAGE_KEY);
  }
}
