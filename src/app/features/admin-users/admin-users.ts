import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import {
  AdminUser,
  AdminUserService
} from '../../services/admin-user';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css'
})
export class AdminUsers implements OnInit {

  users: AdminUser[] = [];
  searchKeyword = '';

  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private adminUserService: AdminUserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('ADMIN USERS COMPONENT INITIALIZED');
    this.loadUsers();
  }

  get activeUserCount(): number {
    return this.users.filter(user => user.active).length;
  }

  get inactiveUserCount(): number {
    return this.users.filter(user => !user.active).length;
  }

  loadUsers(): void {
    console.log('LOAD USERS CALLED');

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.adminUserService.getAllUsers()
      .pipe(
finalize(() => {
  this.loading = false;
  this.cdr.detectChanges();

  console.log('LOADING FINISHED');
  console.log('Final users:', this.users.length);
})
      )
      .subscribe({
        next: (response: AdminUser[]) => {
          console.log('SUCCESS RESPONSE:', response);

          this.users = [...response];

          this.cdr.detectChanges();

          console.log('STATE AFTER UPDATE:', this.loading, this.users.length);
        },

        error: (error) => {
          console.error('LOAD USERS ERROR:', error);

          this.errorMessage =
            error.error?.message ||
            'Unable to load users. Please try again.';
        }
      });
  }

  searchUsers(): void {
    const keyword = this.searchKeyword.trim();

    if (!keyword) {
      this.loadUsers();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.adminUserService.searchUsers(keyword)
      .pipe(
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe({
        next: (response: AdminUser[]) => {
          this.users = [...response];
        },

        error: (error) => {
          console.error('SEARCH ERROR:', error);

          this.errorMessage = 'User search failed.';
        }
      });
  }

  toggleUserStatus(user: AdminUser): void {
    this.errorMessage = '';
    this.successMessage = '';

    const request = user.active
      ? this.adminUserService.deactivateUser(user.userId)
      : this.adminUserService.activateUser(user.userId);

    request.subscribe({
      next: (updatedUser: AdminUser) => {

        const index = this.users.findIndex(
          item => item.userId === updatedUser.userId
        );

        if (index !== -1) {
          this.users[index] = updatedUser;
          this.users = [...this.users];
        }

        this.successMessage = updatedUser.active
          ? 'User account activated successfully.'
          : 'User account deactivated successfully.';
      },

      error: (error) => {
        console.error('STATUS UPDATE ERROR:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to update user account status.';
      }
    });
  }
}
