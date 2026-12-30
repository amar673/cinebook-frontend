
import { Component, OnInit, inject } from '@angular/core';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { AuthService } from '../../../core/services/auth';
@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet
  ],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css'
})
export class AdminLayout implements OnInit {

  private authService = inject(AuthService);
  private router = inject(Router);

  sidebarOpen = false;

  selectedCity = 'Hyderabad';

  cities = [
    'Hyderabad',
    'Bengaluru',
    'Chennai',
    'Mumbai',
    'Delhi'
  ];

  isDarkTheme = true;

  private readonly themeStorageKey = 'cinebook_admin_theme';

  ngOnInit(): void {
    const savedTheme = localStorage.getItem(this.themeStorageKey);

    this.isDarkTheme = savedTheme !== 'light';

    this.applyAdminTheme();
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  changeCity(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedCity = select.value;
  }

  goHome(): void {
    this.router.navigate(['/']);
    this.sidebarOpen = false;
  }

  goToBookings(): void {
    this.router.navigate(['/my-bookings']);
    this.sidebarOpen = false;
  }

  toggleAdminTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;

    this.applyAdminTheme();

    localStorage.setItem(
      this.themeStorageKey,
      this.isDarkTheme ? 'dark' : 'light'
    );
  }

  private applyAdminTheme(): void {
    document.body.setAttribute(
      'data-admin-theme',
      this.isDarkTheme ? 'dark' : 'light'
    );
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
