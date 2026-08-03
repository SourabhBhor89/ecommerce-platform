import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { PUBLIC_AUTH_PATHS } from '../constants/app.constants';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const isPublic = PUBLIC_AUTH_PATHS.some((path) => req.url.includes(path));

  if (isPublic) {
    return next(req);
  }

  const token = authService.getAccessToken();
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error) => {
      if (error.status !== 401 || isPublic) {
        return throwError(() => error);
      }

      return authService.refreshToken().pipe(
        switchMap((tokenResponse) => {
          if (!tokenResponse) {
            return throwError(() => error);
          }
          const retryReq = req.clone({
            setHeaders: { Authorization: `Bearer ${tokenResponse.accessToken}` },
          });
          return next(retryReq);
        }),
        catchError((refreshError) => throwError(() => refreshError))
      );
    })
  );
};
