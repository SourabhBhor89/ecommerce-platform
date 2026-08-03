import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize, retry, throwError, timer } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';
import { NotificationService } from '../services/notification.service';
import { getErrorMessage } from '../../shared/utils/http.util';
import { PUBLIC_AUTH_PATHS } from '../constants/app.constants';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoadingService);
  const skipLoading = req.headers.has('X-Skip-Loading');

  if (!skipLoading) {
    loadingService.show();
  }

  return next(req).pipe(
    finalize(() => {
      if (!skipLoading) {
        loadingService.hide();
      }
    })
  );
};

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificationService = inject(NotificationService);
  const isPublic = PUBLIC_AUTH_PATHS.some((path) => req.url.includes(path));

  return next(req).pipe(
    retry({
      count: 2,
      delay: (error, retryCount) => {
        if (error.status === 0 || error.status >= 500) {
          return timer(retryCount * 1000);
        }
        throw error;
      },
    }),
    catchError((error) => {
      if (error.status === 401 && !isPublic) {
        return throwError(() => error);
      }

      const message = getErrorMessage(error);
      if (error.status === 403) {
        notificationService.error(message || 'Access denied');
      } else if (error.status === 404) {
        notificationService.error(message || 'Resource not found');
      } else if (error.status === 409) {
        notificationService.error(message || 'Conflict occurred');
      } else if (error.status >= 500) {
        notificationService.error(message || 'Server error. Please try again later.');
      } else if (error.status === 0) {
        notificationService.error('Network error. Please check your connection.');
      } else if (error.status !== 401) {
        notificationService.error(message);
      }

      return throwError(() => error);
    })
  );
};
