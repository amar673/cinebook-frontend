
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationItem {
  id: number;
  type: NotificationType;
  message: string;
  duration: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private notificationsSubject =
    new BehaviorSubject<NotificationItem[]>([]);

  readonly notifications$: Observable<NotificationItem[]> =
    this.notificationsSubject.asObservable();

  private nextId = 1;

  success(message: string, duration = 4000): void {
    this.show('success', message, duration);
  }

  error(message: string, duration = 5000): void {
    this.show('error', message, duration);
  }

  warning(message: string, duration = 5000): void {
    this.show('warning', message, duration);
  }

  info(message: string, duration = 4000): void {
    this.show('info', message, duration);
  }

  dismiss(id: number): void {
    const updated = this.notificationsSubject.value.filter(
      item => item.id !== id
    );

    this.notificationsSubject.next(updated);
  }

  clearAll(): void {
    this.notificationsSubject.next([]);
  }

  private show(
    type: NotificationType,
    message: string,
    duration: number
  ): void {
    const notification: NotificationItem = {
      id: this.nextId++,
      type,
      message,
      duration
    };

    this.notificationsSubject.next([
      ...this.notificationsSubject.value,
      notification
    ]);

    if (duration > 0) {
      setTimeout(() => this.dismiss(notification.id), duration);
    }
  }
}
