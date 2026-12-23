
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard {

  dashboardCards = [
    {
      title: 'Manage Movies',
      description: 'Add, update and manage movies.',
      icon: '🎬',
      route: '/admin/movies'
    },
    {
      title: 'Manage Theatres',
      description: 'Manage theatres and screens.',
      icon: '🏢',
      route: '/admin/theatres'
    },
    {
      title: 'Manage Shows',
      description: 'Create and manage movie shows.',
      icon: '📅',
      route: '/admin/shows'
    },
    {
      title: 'Manage Bookings',
      description: 'View and manage customer bookings.',
      icon: '🎟️',
      route: '/admin/bookings'
    },
    {
      title: 'Ticket Verification',
      description: 'Verify customer tickets and check-ins.',
      icon: '📱',
      route: '/admin/ticket-verification'
    },
    {
      title: 'Manage Users',
      description: 'View users and manage account status.',
      icon: '👥',
      route: '/admin/users'
    }
  ];

}
