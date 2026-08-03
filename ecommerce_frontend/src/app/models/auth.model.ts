export type UserRole = 'ROLE_ADMIN' | 'ROLE_CUSTOMER';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  userId: number;
  email: string;
  role: UserRole;
}

export interface AuthUser {
  userId: number;
  email: string;
  role: UserRole;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}
