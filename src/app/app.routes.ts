
import { Routes } from '@angular/router';

import { TicketVerification } from './features/tickets/ticket-verification/ticket-verification';
import { adminGuard } from './core/guards/admin-guard';
import { authGuard } from './core/guards/auth-guard';
import { BookingConfirmation } from './features/bookings/booking-confirmation/booking-confirmation';
import { Home } from './features/home/home';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { MovieDetails } from './features/movies/movie-details/movie-details';
import { Payment } from './features/payments/payment/payment';
import { TheatreList } from './features/theatres/theatre-list/theatre-list';
import { ShowList } from './features/shows/show-list/show-list';
import { PaymentResult } from './features/payments/payment-result/payment-result';
import { SeatSelection } from './features/seats/seat-selection/seat-selection';
import { DigitalTicket } from './features/bookings/digital-ticket/digital-ticket';

import { AdminLayout } from './features/admin/admin-layout/admin-layout';
import { AdminDashboard } from './features/admin/admin-dashboard/admin-dashboard';
import { MovieManagement } from './features/admin/movie-management/movie-management';
import { TheatreManagement } from './features/admin/theatre-management/theatre-management';
import { ShowManagement } from './features/admin/show-management/show-management';
import { BookingManagement } from './features/admin/booking-management/booking-management';
import { AdminUsers } from './features/admin-users/admin-users';

export const routes: Routes = [

  { path: '', component: Home },

  { path: 'login', component: Login },

  { path: 'register', component: Register },

  {
    path: 'digital-ticket/:bookingId',
    component: DigitalTicket,
    canActivate: [authGuard]
  },

  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [adminGuard],
    children: [
      { path: '', component: AdminDashboard },
      { path: 'movies', component: MovieManagement },
      { path: 'theatres', component: TheatreManagement },
      { path: 'shows', component: ShowManagement },
      { path: 'bookings', component: BookingManagement },
      { path: 'ticket-verification', component: TicketVerification },
      { path: 'users', component: AdminUsers }
    ]
  },

  { path: 'movies/:id', component: MovieDetails },

  { path: 'movies/:id/theatres', component: TheatreList },

  { path: 'movies/:id/theatres/:theatreId/shows', component: ShowList },

  {
    path: 'payment/:bookingId',
    component: Payment,
    canActivate: [authGuard]
  },

  {
    path: 'movies/:id/theatres/:theatreId/shows/:showId/seats',
    component: SeatSelection
  },

  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/profile/profile').then(m => m.Profile)
  },

  {
    path: 'payment-result/:paymentId',
    component: PaymentResult,
    canActivate: [authGuard]
  },

  {
    path: 'my-bookings',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/bookings/bookings').then(m => m.Bookings)
  },

  {
    path: 'booking-confirmation/:bookingId',
    component: BookingConfirmation,
    canActivate: [authGuard]
  },

  { path: '**', redirectTo: '' }

];
