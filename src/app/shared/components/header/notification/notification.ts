
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  NotificationService,
  NotificationItem
} from '../../../../core/services/notification';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification.html',
  styleUrl: './notification.css'
})
export class NotificationComponent {

  private readonly notificationService = inject(NotificationService);

  readonly notifications$ = this.notificationService.notifications$;

  dismiss(id: number): void {
    this.notificationService.dismiss(id);
  }

  trackById(_: number, item: NotificationItem): number {
    return item.id;
  }
}
