import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

interface LiveSession {
  id: string;
  title: string;
  instructor_name: string;
  course_title: string;
  scheduled_at: string;
  duration_minutes: number;
  participants_count: number;
  max_participants: number;
  status: 'scheduled' | 'live' | 'ended';
}

@Component({
  selector: 'app-session-list',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <div class="container mx-auto max-w-4xl px-4 py-8" dir="rtl">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-6">{{ 'LIVE.UPCOMING_TITLE' | translate }}</h1>

      @if (loading()) {
        <div class="text-center py-16">
          <div class="inline-block w-8 h-8 border-4 border-blue-200 dark:border-blue-800 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin"></div>
        </div>
      } @else if (sessions().length === 0) {
        <div class="text-center py-20 bg-white dark:bg-slate-800 rounded-xl shadow-sm dark:shadow-slate-900/30 border border-gray-200 dark:border-slate-700">
          <svg class="mx-auto w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
          </svg>
          <h2 class="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">{{ 'LIVE.NO_SESSIONS' | translate }}</h2>
          <p class="text-gray-500 dark:text-gray-400 text-sm">{{ 'LIVE.NO_SESSIONS_DESC' | translate }}</p>
        </div>
      } @else {
        <div class="grid gap-4">
          @for (session of sessions(); track session.id) {
            <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm dark:shadow-slate-900/30 border border-gray-200 dark:border-slate-700 p-5 hover:shadow-md transition">
              <div class="flex items-start justify-between gap-4">
                <div class="flex-1">
                  <div class="flex items-center gap-2 mb-2">
                    @if (session.status === 'live') {
                      <span class="flex items-center gap-1.5 px-2.5 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full text-xs font-semibold">
                        <span class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                        {{ 'LIVE.LIVE_NOW' | translate }}
                      </span>
                    } @else {
                      <span class="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-medium">{{ 'LIVE.SCHEDULED' | translate }}</span>
                    }
                  </div>
                  <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-1">{{ session.title }}</h3>
                  <p class="text-sm text-blue-600 dark:text-blue-400 mb-3">{{ session.course_title }}</p>
                  <div class="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <span class="flex items-center gap-1.5">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                      </svg>
                      {{ session.instructor_name }}
                    </span>
                    <span class="flex items-center gap-1.5">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                      </svg>
                      {{ session.scheduled_at | date:'yyyy/MM/dd - HH:mm' }}
                    </span>
                    <span class="flex items-center gap-1.5">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
                      </svg>
                      {{ session.participants_count }} / {{ session.max_participants }}
                    </span>
                    <span class="flex items-center gap-1.5">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                      {{ session.duration_minutes }} {{ 'LIVE.MINUTES' | translate }}
                    </span>
                  </div>
                </div>
                <div class="shrink-0">
                  @if (session.status === 'live') {
                    <a [routerLink]="['/live', session.id]"
                      class="inline-block px-5 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition">
                      {{ 'LIVE.JOIN_NOW' | translate }}
                    </a>
                  } @else {
                    <button (click)="addToCalendar(session)"
                      class="px-5 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition">
                      {{ 'LIVE.ADD_TO_CALENDAR' | translate }}
                    </button>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class SessionListComponent implements OnInit {
  sessions = signal<LiveSession[]>([]);
  loading = signal(true);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get<LiveSession[]>('live-sessions/upcoming/').subscribe({
      next: (res) => {
        this.sessions.set(Array.isArray(res) ? res : (res as any).results || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  addToCalendar(session: LiveSession): void {
    const start = new Date(session.scheduled_at);
    const end = new Date(start.getTime() + session.duration_minutes * 60000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(session.title)}&dates=${fmt(start)}/${fmt(end)}&details=${encodeURIComponent(session.course_title + ' - ' + session.instructor_name)}`;
    window.open(url, '_blank');
  }
}
