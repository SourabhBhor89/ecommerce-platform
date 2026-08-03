import { HttpParams } from '@angular/common/http';
import { PaginationParams } from '../../models/api-response.model';

export function buildHttpParams(
  params: Record<string, string | number | boolean | undefined | null>
): HttpParams {
  let httpParams = new HttpParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      httpParams = httpParams.set(key, String(value));
    }
  });
  return httpParams;
}

export function buildPaginationParams(
  params: PaginationParams = {}
): HttpParams {
  return buildHttpParams({
    page: params.page ?? 0,
    size: params.size ?? 10,
    sortBy: params.sortBy ?? 'createdAt',
    direction: params.direction ?? 'desc',
  });
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
}

export function trackById<T extends { id: number }>(_: number, item: T): number {
  return item.id;
}

export function trackByProductId(_: number, item: { productId: number }): number {
  return item.productId;
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function getErrorMessage(error: unknown, fallback = 'An unexpected error occurred'): string {
  if (!error || typeof error !== 'object') {
    return fallback;
  }

  const err = error as {
    error?: { message?: string; errors?: string[] };
    message?: string;
    status?: number;
  };

  if (err.error?.errors?.length) {
    return err.error.errors.join(', ');
  }

  if (err.error?.message) {
    return err.error.message;
  }

  if (err.message) {
    return err.message;
  }

  if (err.status === 0) {
    return 'Network error. Please check your connection.';
  }

  return fallback;
}
