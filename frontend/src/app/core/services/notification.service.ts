import { Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import { WebSocketService } from './websocket.service';

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  data: Record<string, any>;
  is_read: boolean;
  created_at: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  notifications = signal<Notification[]>([]);
  unreadCount = signal<number>(0);

  constructor(
    private api: ApiService,
    private wsService: WebSocketService,
  ) {}

  initialize(): void {
    this.loadNotifications();
    this.connectWebSocket();
  }

  loadNotifications(): void {
    this.api.get<any>('notifications/').subscribe({
      next: (response) => {
        const items = response.results || response;
        this.notifications.set(items);
        this.unreadCount.set(items.filter((n: Notification) => !n.is_read).length);
      },
    });
  }

  markAsRead(ids: string[]): void {
    this.api.post('notifications/mark-read/', { ids }).subscribe({
      next: () => {
        this.notifications.update((list) =>
          list.map((n) => (ids.includes(n.id) ? { ...n, is_read: true } : n)),
        );
        this.updateUnreadCount();
      },
    });
  }

  markAllAsRead(): void {
    this.api.post('notifications/mark-all-read/').subscribe({
      next: () => {
        this.notifications.update((list) => list.map((n) => ({ ...n, is_read: true })));
        this.unreadCount.set(0);
      },
    });
  }

  private connectWebSocket(): void {
    this.wsService.connect('notifications').subscribe({
      next: (event) => {
        if (event.type === 'notification') {
          this.notifications.update((list) => [event.notification, ...list]);
          this.unreadCount.update((count) => count + 1);
        }
      },
    });
  }

  private updateUnreadCount(): void {
    this.unreadCount.set(this.notifications().filter((n) => !n.is_read).length);
  }
}
