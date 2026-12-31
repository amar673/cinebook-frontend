
import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth';
import { NotificationService } from '../services/notification';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const notification = inject(NotificationService);
  const router = inject(Router);

  const isAuthRequest =
    req.url.includes('/api/v1/auth/login') ||
    req.url.includes('/api/v1/auth/register');

  const token = authService.getToken();

  const authRequest = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;

  return next(authRequest).pipe(

    catchError((error: HttpErrorResponse) => {

      if (
        error.status === 401 &&
        !isAuthRequest &&
        !!token
      ) {

        const returnUrl = router.url;

        // Process expiry only once, even if several requests fail.
        const firstExpiry = authService.expireSession();

        if (firstExpiry) {

          notification.warning(
            'Your session has expired. Please log in again.'
          );

          if (!router.url.startsWith('/login')) {
            router.navigate(['/login'], {
              queryParams: { returnUrl }
            });
          }
        }
      }

      return throwError(() => error);
    })
  );
};
