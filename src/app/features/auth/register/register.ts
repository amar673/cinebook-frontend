
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth';
import { NotificationService } from '../../../core/services/notification';
import { getApiErrorMessage } from '../../../core/utils/api-error';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notification = inject(NotificationService);

  fullName = '';
  email = '';
  phoneNumber = '';
  password = '';

  errorMessage = '';
  isLoading = false;

  register(): void {
    this.errorMessage = '';

    const fullName = this.fullName.trim();
    const email = this.email.trim();
    const phoneNumber = this.phoneNumber.trim();

    if (!fullName || !email || !phoneNumber || !this.password) {
      this.errorMessage = 'Please fill in all fields.';
      this.notification.warning(this.errorMessage);
      return;
    }

    if (fullName.length < 2) {
      this.errorMessage = 'Please enter your full name.';
      this.notification.warning(this.errorMessage);
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      this.errorMessage = 'Please enter a valid email address.';
      this.notification.warning(this.errorMessage);
      return;
    }

    const digits = phoneNumber.replace(/[\s()-]/g, '');
    const phonePattern = /^(?:\+91|91)?[6-9]\d{9}$/;

    if (!phonePattern.test(digits)) {
      this.errorMessage = 'Please enter a valid 10-digit mobile number.';
      this.notification.warning(this.errorMessage);
      return;
    }

    if (this.password.length < 8) {
      this.errorMessage = 'Password must contain at least 8 characters.';
      this.notification.warning(this.errorMessage);
      return;
    }

    this.isLoading = true;

    this.authService.register({
      fullName,
      email,
      phoneNumber,
      password: this.password
    }).subscribe({
      next: () => {
        this.isLoading = false;

        this.notification.success(
          'Your CineBook account has been created successfully!'
        );

        this.router.navigate(['/']);
      },
      error: (error) => {
        this.isLoading = false;

        this.errorMessage = getApiErrorMessage(
          error,
          'Registration failed. Please check your details and try again.'
        );

        this.notification.error(this.errorMessage);
      }
    });
  }
}
