
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  fullName = '';
  email = '';
  phoneNumber = '';
  password = '';

  errorMessage = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

register(): void {

  console.log('1. Register button clicked');

  this.errorMessage = '';

  if (!this.fullName || !this.email ||
      !this.phoneNumber || !this.password) {

    console.log('2. Form validation failed');

    this.errorMessage = 'Please fill in all fields.';
    return;
  }

  console.log('2. Form validation passed');

  this.isLoading = true;

  console.log('3. Sending registration request');

  this.authService.register({
    fullName: this.fullName.trim(),
    email: this.email.trim(),
    phoneNumber: this.phoneNumber.trim(),
    password: this.password
  }).subscribe({

    next: (response) => {

      console.log('4. Registration successful');

      this.isLoading = false;
      this.router.navigate(['/']);
    },

    error: (error) => {

      console.error('4. Registration failed:', error);

      this.isLoading = false;

      this.errorMessage =
        error.error?.message ||
        'Registration failed. Please try again.';
    }

  });
}
}
