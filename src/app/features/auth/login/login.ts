
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Router,
  RouterLink,
  ActivatedRoute
} from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../../core/services/auth';
import { getApiErrorMessage } from '../../../core/utils/api-error';
import { NotificationService } from '../../../core/services/notification';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  email = '';
  password = '';

  errorMessage = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private notification: NotificationService
  ) {}

  login(): void {

    this.errorMessage = '';

    const email = this.email.trim();

    if (!email || !this.password) {
      this.errorMessage = 'Please enter your email and password.';
      this.notification.warning(this.errorMessage);
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      this.errorMessage = 'Please enter a valid email address.';
      this.notification.warning(this.errorMessage);
      return;
    }

    this.isLoading = true;

    this.authService.login({
      email,
      password: this.password
    }).subscribe({

      next: () => {

        this.isLoading = false;

        this.notification.success('Login successful. Welcome to CineBook!');

        const role = this.authService.getRole();

        const requestedUrl =
          this.route.snapshot.queryParamMap.get('returnUrl');

        const safeReturnUrl =
          requestedUrl &&
          requestedUrl.startsWith('/') &&
          !requestedUrl.startsWith('//')
            ? requestedUrl
            : '/';

        if (role === 'ADMIN') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigateByUrl(safeReturnUrl);
        }
      },

      error: (error) => {

        this.isLoading = false;

        this.errorMessage = getApiErrorMessage(
          error,
          'Login failed. Please check your credentials and try again.'
        );

        this.notification.error(this.errorMessage);
      }
    });
  }
}
