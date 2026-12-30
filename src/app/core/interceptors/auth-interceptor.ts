
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const token = authService.getToken();

  console.log('API Request:', req.method, req.url);
  console.log('Token available:', !!token);

  if (!token) {
    console.warn('No authentication token found');
    return next(req);
  }

  const authRequest = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  console.log('Authorization header attached:', true);

  return next(authRequest);
};
