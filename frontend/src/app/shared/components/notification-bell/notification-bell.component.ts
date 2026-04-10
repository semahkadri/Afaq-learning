import { Component, inject, signal, ElementRef, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { fromEvent, Subscription } from 'rxjs';
import { NotificationService, Notification } from '@core/services/notification.service';
import { TimeAgoPipe } from '@shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule, TimeAgoPipe],
  template: `
    <div class="relative" #bellContainer>
      <!-- Bell Button -->
      <button
        type="button"
        class="relative p-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full transition-all duration-200"
        (click)="toggleDropdown()"
        [attr.aria-label]="'NOTIFICATIONS.TITLE' | translate"
        [attr.aria-expanded]="isOpen()"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
        </svg>

        <!-- Unread Badge -->
        @if (notificationService.unreadCount() > 0) {
          <span
            class="absolute -top-0.5 -end-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-900 animate-pulse"
          >
            {{ notificationService.unreadCount() > 99 ? '99+' : notificationService.unreadCount() }}
          </span>
        }
      </button>

      <!-- Dropdown -->
      @if (isOpen()) {
        <div
          class="absolute top-full end-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-xl shadow-xl dark:shadow-slate-900/30 border border-gray-200 dark:border-slate-600 z-50 overflow-hidden"
          role="dialog"
          [attr.aria-label]="'NOTIFICATIONS.TITLE' | translate"
        >
          <!-- Header -->
          <div class="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-700">
            <h3 class="text-base font-semibold text-gray-900 dark:text-white">{{ 'NOTIFICATIONS.TITLE' | translate }}</h3>
            @if (notificationService.unreadCount() > 0) {
              <button
                type="button"
                class="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium transition-colors"
                (click)="markAllRead()"
              >
                {{ 'NOTIFICATIONS.MARK_ALL_READ' | translate }}
              </button>
            }
          </div>

          <!-- Notification List -->
          <div class="max-h-96 overflow-y-auto">
            @if (notificationService.notifications().length === 0) {
              <div class="flex flex-col items-center justify-center py-12 px-4">
                <svg class="w-16 h-16 text-gray-300 dark:text-gray-600 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                </svg>
                <p class="text-sm text-gray-500 dark:text-gray-400">{{ 'NOTIFICATIONS.NO_NOTIFICATIONS' | translate }}</p>
              </div>
            } @else {
              @for (notification of notificationService.notifications(); track notification.id) {
                <button
                  type="button"
                  class="flex items-start gap-3 w-full px-4 py-3 text-start transition-colors duration-150 hover:bg-gray-50 dark:hover:bg-slate-700/50"
                  [class.bg-blue-50]="!notification.is_read"
                  [class.dark:bg-blue-900/10]="!notification.is_read"
                  (click)="onNotificationClick(notification)"
                >
                  <!-- Icon -->
                  <div
                    class="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center mt-0.5"
                    [ngClass]="getIconBg(notification.type)"
                  >
                    <svg class="w-5 h-5" [ngClass]="getIconColor(notification.type)" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      @switch (notification.type) {
                        @case ('course') {
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
                        }
                        @case ('certificate') {
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
                        }
                        @case ('message') {
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                        }
                        @case ('live') {
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                        }
                        @default {
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                        }
                      }
                    </svg>
                  </div>

                  <!-- Content -->
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-900 dark:text-white">
                      {{ notification.title }}
                    </p>
                    <p class="text-xs text-gray-600 dark:text-gray-400 mt-0.5 line-clamp-2">
                      {{ notification.message }}
                    </p>
                    <p class="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                      {{ notification.created_at | timeAgo }}
                    </p>
                  </div>

                  <!-- Unread dot -->
                  @if (!notification.is_read) {
                    <div class="flex-shrink-0 w-2.5 h-2.5 bg-blue-500 rounded-full mt-2"></div>
                  }
                </button>
              }
            }
          </div>

          <!-- Footer -->
          @if (notificationService.notifications().length > 0) {
            <div class="border-t border-gray-100 dark:border-slate-700">
              <a
                routerLink="/notifications"
                class="flex items-center justify-center py-3 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors"
                (click)="closeDropdown()"
              >
                {{ 'BUTTONS.VIEW_ALL' | translate }}
              </a>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class NotificationBellComponent implements OnInit, OnDestroy {
  @ViewChild('bellContainer') bellContainer!: ElementRef;

  notificationService = inject(NotificationService);

  isOpen = signal<boolean>(false);
  private clickSub: Subscription | null = null;

  ngOnInit(): void {
    this.clickSub = fromEvent<MouseEvent>(document, 'click').subscribe((event) => {
      if (this.bellContainer && !this.bellContainer.nativeElement.contains(event.target)) {
        this.closeDropdown();
      }
    });
  }

  ngOnDestroy(): void {
    this.clickSub?.unsubscribe();
  }

  toggleDropdown(): void {
    this.isOpen.update((v) => !v);
  }

  closeDropdown(): void {
    this.isOpen.set(false);
  }

  markAllRead(): void {
    this.notificationService.markAllAsRead();
  }

  onNotificationClick(notification: Notification): void {
    if (!notification.is_read) {
      this.notificationService.markAsRead([notification.id]);
    }
    this.closeDropdown();
  }

  getIconBg(type: string): string {
    const map: Record<string, string> = {
      course: 'bg-blue-100 dark:bg-blue-900/40',
      certificate: 'bg-green-100 dark:bg-green-900/40',
      message: 'bg-purple-100 dark:bg-purple-900/40',
      live: 'bg-red-100 dark:bg-red-900/40',
    };
    return map[type] || 'bg-gray-100 dark:bg-slate-700';
  }

  getIconColor(type: string): string {
    const map: Record<string, string> = {
      course: 'text-blue-600 dark:text-blue-400',
      certificate: 'text-green-600 dark:text-green-400',
      message: 'text-purple-600 dark:text-purple-400',
      live: 'text-red-600 dark:text-red-400',
    };
    return map[type] || 'text-gray-600 dark:text-gray-400';
  }
}
