
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../core/services/auth';

type Theme = 'dark' | 'light';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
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
  userEmail: string | null = null;

  currentTheme: Theme = 'dark';

  private authSubscription?: Subscription;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTheme();

    this.authSubscription = this.authService.authState$.subscribe(
      authData => {
        this.isLoggedIn = !!authData;
        this.userEmail = authData?.email ?? null;
      }
    );
  }

  ngOnDestroy(): void {
    this.authSubscription?.unsubscribe();
  }

  loadTheme(): void {
    const savedTheme = localStorage.getItem('cinebook-theme');

    this.currentTheme = savedTheme === 'light' ? 'light' : 'dark';

    this.applyTheme();
  }

  toggleTheme(): void {
    this.currentTheme =
      this.currentTheme === 'dark' ? 'light' : 'dark';

    this.applyTheme();

    localStorage.setItem('cinebook-theme', this.currentTheme);
  }

  private applyTheme(): void {
    document.documentElement.setAttribute(
      'data-theme',
      this.currentTheme
    );
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  changeCity(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedCity = target.value;
  }
}
