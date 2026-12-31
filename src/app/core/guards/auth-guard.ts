
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth';
import { NotificationService } from '../services/notification';

export const authGuard: CanActivateFn = (_route, state) => {

  const authService = inject(AuthService);
  const router = inject(Router);
  const notification = inject(NotificationService);

  if (authService.isLoggedIn()) {
    return true;
  }

  const expired = authService.consumeSessionExpired();

  notification.warning(
    expired
      ? 'Your session has expired. Please log in again.'
      : 'Please log in to continue.'
  );

  return router.createUrlTree(['/login'], {
    queryParams: {
      returnUrl: state.url
    }
  });
};
