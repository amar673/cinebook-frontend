
import {
  Component,
  DestroyRef
} from '@angular/core';

import {
  Router,
  RouterOutlet,
  NavigationEnd
} from '@angular/router';

import {
  filter,
  interval,
  fromEvent,
  merge,
  EMPTY,
  exhaustMap,
  startWith,
  catchError
} from 'rxjs';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Header } from './shared/components/header/header';
import { NotificationComponent } from './shared/components/header/notification/notification';

import { AuthService } from './core/services/auth';
import { NotificationService } from './core/services/notification';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    Header,
    NotificationComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  isAdminRoute = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private notification: NotificationService,
    destroyRef: DestroyRef
  ) {

    this.isAdminRoute =
      this.router.url.startsWith('/admin');

    const savedTheme =
      localStorage.getItem('cinebook_theme');

    document.documentElement.setAttribute(
      'data-theme',
      savedTheme === 'light' ? 'light' : 'dark'
    );

    // Check local JWT expiry immediately.
    this.checkAuthentication();

    // Continue checking local expiry every 3 seconds.
    interval(3000)
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe(() => {
        this.checkAuthentication();
      });

    // Backend validates the actual JWT signature.
    // Runs immediately, then every 30 seconds.
    merge(
      interval(30000).pipe(startWith(0)),

      // Validate when the browser tab becomes active.
      fromEvent(document, 'visibilitychange').pipe(
        filter(() => document.visibilityState === 'visible')
      ),

      // Validate after authentication changes in another tab.
      fromEvent<StorageEvent>(window, 'storage').pipe(
        filter(event =>
          event.key === 'cinebook_auth' ||
          event.key === null
        )
      )
    )
      .pipe(
        exhaustMap(() => {

          // Check local expiry before making a backend request.
          this.checkAuthentication();

          // No token means no validation request is needed.
          if (!this.authService.getToken()) {
            return EMPTY;
          }

          // Backend verifies JWT signature and validity.
          // The existing HTTP interceptor handles 401 responses.
          return this.authService.validateSession().pipe(
            catchError(() => EMPTY)
          );
        }),
        takeUntilDestroyed(destroyRef)
      )
      .subscribe();

    // Existing route tracking.
    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd =>
            event instanceof NavigationEnd
        ),
        takeUntilDestroyed(destroyRef)
      )
      .subscribe(event => {
        this.isAdminRoute =
          event.urlAfterRedirects.startsWith('/admin');
      });
  }

  private checkAuthentication(): void {

    const expired =
      this.authService.checkSessionExpiry();

    if (expired) {

      this.notification.warning(
        'Your session has expired. Please log in again.'
      );

      if (!this.router.url.startsWith('/login')) {
        const returnUrl = this.router.url;

        this.router.navigate(['/login'], {
          queryParams: { returnUrl }
        });
      }

      return;
    }

    this.authService.syncAuthState();
  }
}
