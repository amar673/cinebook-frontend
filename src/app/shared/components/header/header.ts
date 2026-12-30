
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header implements OnInit, OnDestroy {

  selectedCity = 'Hyderabad';

  cities = [
    'Hyderabad',
    'Bengaluru',
    'Chennai',
    'Mumbai',
    'Delhi'
  ];

  isLoggedIn = false;
  isAdmin = false;
  userEmail: string | null = null;

  isMobileMenuOpen = false;
  isDarkTheme = true;

  private readonly themeStorageKey = 'cinebook_theme';
  private authSubscription?: Subscription;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {

    const savedTheme =
      localStorage.getItem(this.themeStorageKey);

    this.isDarkTheme = savedTheme !== 'light';

    this.applyTheme();

    this.authSubscription = this.authService.authState$.subscribe(
      authData => {
        this.isLoggedIn = !!authData;
        this.userEmail = authData?.email ?? null;
        this.isAdmin = authData?.role === 'ADMIN';
      }
    );
  }

  ngOnDestroy(): void {
    this.authSubscription?.unsubscribe();
  }

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;

    this.applyTheme();

    localStorage.setItem(
      this.themeStorageKey,
      this.isDarkTheme ? 'dark' : 'light'
    );
  }

  private applyTheme(): void {
    document.documentElement.setAttribute(
      'data-theme',
      this.isDarkTheme ? 'dark' : 'light'
    );
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

  logout(): void {
    this.closeMobileMenu();
    this.authService.logout();
    this.router.navigate(['/']);
  }

  changeCity(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedCity = target.value;
  }
}
