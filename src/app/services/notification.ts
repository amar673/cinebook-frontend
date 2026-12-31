
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface AppNotification {
  id: number;
  type: NotificationType;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject =
    new BehaviorSubject<AppNotification[]>([]);

  notifications$ = this.notificationsSubject.asObservable();

  private nextId = 0;
  private timers = new Map<number, ReturnType<typeof setTimeout>>();

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error', 6000);
  }

  warning(message: string): void {
    this.show(message, 'warning', 5000);
  }

  info(message: string): void {
    this.show(message, 'info');
  }

  show(
    message: string,
    type: NotificationType = 'info',
    duration = 4000
  ): void {
    const id = ++this.nextId;

    const notification: AppNotification = {
      id,
      type,
      message
    };

    this.notificationsSubject.next([
      ...this.notificationsSubject.value,
      notification
    ]);

    const timer = setTimeout(() => {
      this.dismiss(id);
    }, duration);

    this.timers.set(id, timer);
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);

    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }

    this.notificationsSubject.next(
      this.notificationsSubject.value.filter(item => item.id !== id)
    );
  }
}
