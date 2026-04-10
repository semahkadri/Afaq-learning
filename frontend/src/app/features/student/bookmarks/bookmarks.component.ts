import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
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
  imports: [CommonModule],
  template: `
    <div class="container mx-auto max-w-4xl px-4 py-8" dir="rtl">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">المحفوظات</h1>

      @if (loading()) {
        <div class="text-center py-16">
          <div class="inline-block w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p class="text-gray-500 mt-3 text-sm">جاري التحميل...</p>
        </div>
      } @else if (bookmarks().length === 0) {
        <div class="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-200">
          <svg class="mx-auto w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
          </svg>
          <h2 class="text-lg font-semibold text-gray-700 mb-2">لا توجد محفوظات بعد</h2>
          <p class="text-gray-500 text-sm">عند حفظ درس أثناء المشاهدة، سيظهر هنا للعودة إليه لاحقا.</p>
        </div>
      } @else {
        <div class="grid gap-4">
          @for (bookmark of bookmarks(); track bookmark.id) {
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition group">
              <div class="flex items-start justify-between gap-4">
                <div class="flex-1 min-w-0">
                  <h3 class="font-semibold text-gray-900 mb-1 truncate">{{ bookmark.lesson_title }}</h3>
                  <p class="text-sm text-blue-600 mb-2">{{ bookmark.course_name }}</p>
                  <div class="flex items-center gap-4 text-xs text-gray-500">
                    <span class="flex items-center gap-1">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                      {{ formatTime(bookmark.timestamp) }}
                    </span>
                    <span>{{ bookmark.created_at | date:'yyyy/MM/dd' }}</span>
                  </div>
                  @if (bookmark.note) {
                    <p class="mt-2 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2 line-clamp-2">{{ bookmark.note }}</p>
                  }
                </div>
                <button (click)="remove(bookmark)"
                  class="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100">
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
