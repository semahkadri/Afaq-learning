import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

interface Bookmark {
  id: string;
  lesson_title: string;
  course_name: string;
  course_slug: string;
  timestamp: number;
  note: string;
  created_at: string;
}

@Component({
  selector: 'app-bookmarks',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <div class="container mx-auto max-w-4xl px-4 py-8" dir="rtl">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-6">{{ 'BOOKMARKS.TITLE' | translate }}</h1>

      @if (loading()) {
        <div class="text-center py-16">
          <div class="inline-block w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p class="text-gray-500 dark:text-gray-400 mt-3 text-sm">{{ 'COMMON.LOADING' | translate }}</p>
        </div>
      } @else if (bookmarks().length === 0) {
        <div class="text-center py-20 bg-white dark:bg-slate-800 rounded-xl shadow-sm dark:shadow-slate-900/30 border border-gray-200 dark:border-slate-700">
          <svg class="mx-auto w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
          </svg>
          <h2 class="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">{{ 'BOOKMARKS.EMPTY_TITLE' | translate }}</h2>
          <p class="text-gray-500 dark:text-gray-400 text-sm">{{ 'BOOKMARKS.EMPTY_SUBTITLE' | translate }}</p>
        </div>
      } @else {
        <div class="grid gap-4">
          @for (bookmark of bookmarks(); track bookmark.id) {
            <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm dark:shadow-slate-900/30 border border-gray-200 dark:border-slate-700 p-5 hover:shadow-md transition group">
              <div class="flex items-start justify-between gap-4">
                <div class="flex-1 min-w-0">
                  <h3 class="font-semibold text-gray-900 dark:text-white mb-1 truncate">{{ bookmark.lesson_title }}</h3>
                  <p class="text-sm text-blue-600 dark:text-blue-400 mb-2">{{ bookmark.course_name }}</p>
                  <div class="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                    <span class="flex items-center gap-1">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                      {{ formatTime(bookmark.timestamp) }}
                    </span>
                    <span>{{ bookmark.created_at | date:'yyyy/MM/dd' }}</span>
                  </div>
                  @if (bookmark.note) {
                    <p class="mt-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-slate-900 rounded-lg px-3 py-2 line-clamp-2">{{ bookmark.note }}</p>
                  }
                </div>
                <button (click)="remove(bookmark)"
                  class="p-2 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition opacity-0 group-hover:opacity-100">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                  </svg>
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class BookmarksComponent implements OnInit {
  bookmarks = signal<Bookmark[]>([]);
  loading = signal(true);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadBookmarks();
  }

  loadBookmarks(): void {
    this.loading.set(true);
    this.api.get<Bookmark[]>('bookmarks/').subscribe({
      next: (res) => {
        this.bookmarks.set(Array.isArray(res) ? res : (res as any).results || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  remove(bookmark: Bookmark): void {
    this.api.delete(`bookmarks/${bookmark.id}/`).subscribe({
      next: () => this.bookmarks.update(list => list.filter(b => b.id !== bookmark.id)),
    });
  }

  formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
}
