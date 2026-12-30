
import {
  Component,
  DestroyRef
} from '@angular/core';

import {
  Router,
  RouterOutlet,
  NavigationEnd
} from '@angular/router';

import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Header } from './shared/components/header/header';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    Header
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  isAdminRoute = false;

  constructor(
    private router: Router,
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

}
