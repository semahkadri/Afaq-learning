import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

interface ForumThread {
  id: string;
  title: string;
  author_name: string;
  author_avatar: string | null;
  course_name: string | null;
  reply_count: number;
  last_activity: string;
  created_at: string;
}

interface CourseFilter {
  id: string;
  title: string;
}

@Component({
  selector: 'app-forum',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TranslateModule],
  template: `
    <div class="container mx-auto px-4 py-8" dir="rtl">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white">{{ 'FORUM.TITLE' | translate }}</h1>
          <p class="text-gray-500 dark:text-gray-400 mt-1">{{ 'FORUM.SUBTITLE' | translate }}</p>
        </div>
        <button
          (click)="showForm.set(!showForm())"
          class="bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-700 transition flex items-center gap-2">
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.5v15m7.5-7.5h-15"/>
          </svg>
          {{ 'FORUM.NEW_THREAD' | translate }}
        </button>
      </div>

      <!-- New Thread Form -->
      @if (showForm()) {
        <div class="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm dark:shadow-slate-900/30 p-6 mb-6">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">{{ 'FORUM.CREATE_THREAD' | translate }}</h2>
          <form (ngSubmit)="createThread()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'FORUM.THREAD_TITLE' | translate }}</label>
              <input
                type="text"
                [(ngModel)]="newThread.title"
                name="title"
                required
                [placeholder]="'FORUM.THREAD_TITLE_PLACEHOLDER' | translate"
                class="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'FORUM.CONTENT' | translate }}</label>
              <textarea
                [(ngModel)]="newThread.body"
                name="body"
                required
                rows="4"
                [placeholder]="'FORUM.CONTENT_PLACEHOLDER' | translate"
                class="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
              ></textarea>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'FORUM.COURSE_OPTIONAL' | translate }}</label>
              <select
                [(ngModel)]="newThread.course_id"
                name="course_id"
                class="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
              >
                <option value="">{{ 'FORUM.NO_COURSE' | translate }}</option>
                @for (course of courseFilters(); track course.id) {
                  <option [value]="course.id">{{ course.title }}</option>
                }
              </select>
            </div>
            <div class="flex gap-3">
              <button type="submit" [disabled]="submitting()"
                class="bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-700 transition disabled:opacity-50 flex items-center gap-2">
                @if (submitting()) {
                  <div class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                }
                {{ 'FORUM.PUBLISH' | translate }}
              </button>
              <button type="button" (click)="showForm.set(false)"
                class="px-5 py-2.5 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition">
                {{ 'FORUM.CANCEL' | translate }}
              </button>
            </div>
          </form>
        </div>
      }

      <!-- Course Filter -->
      <div class="flex items-center gap-3 mb-6">
        <label class="text-sm text-gray-500 dark:text-gray-400">{{ 'FORUM.FILTER_BY_COURSE' | translate }}</label>
        <select
          [(ngModel)]="selectedCourse"
          (ngModelChange)="filterThreads()"
          class="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
        >
          <option value="">{{ 'FORUM.ALL_THREADS' | translate }}</option>
          @for (course of courseFilters(); track course.id) {
            <option [value]="course.id">{{ course.title }}</option>
          }
        </select>
      </div>

      <!-- Loading -->
      @if (loading()) {
        <div class="flex justify-center py-20">
          <div class="animate-spin rounded-full h-10 w-10 border-4 border-emerald-500 border-t-transparent"></div>
        </div>
      }

      <!-- Empty State -->
      @if (!loading() && filteredThreads().length === 0) {
        <div class="text-center py-20 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700">
          <svg class="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155"/>
          </svg>
          <h3 class="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">{{ 'FORUM.NO_THREADS' | translate }}</h3>
          <p class="text-gray-500 dark:text-gray-400 mb-6">{{ 'FORUM.BE_FIRST' | translate }}</p>
          <button (click)="showForm.set(true)"
            class="inline-block bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 transition">
            {{ 'FORUM.CREATE_THREAD' | translate }}
          </button>
        </div>
      }

      <!-- Thread List -->
      @if (!loading() && filteredThreads().length > 0) {
        <div class="space-y-3">
          @for (thread of filteredThreads(); track thread.id) {
            <a [routerLink]="['/community/forum', thread.id]"
              class="block bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm dark:shadow-slate-900/30 p-5 hover:shadow-md hover:border-emerald-100 dark:hover:border-emerald-800 transition">
              <div class="flex items-start gap-4">
                <div class="w-10 h-10 bg-gray-200 dark:bg-slate-700 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  @if (thread.author_avatar) {
                    <img [src]="thread.author_avatar" class="w-10 h-10 rounded-full object-cover" />
                  } @else {
                    <span class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ thread.author_name.charAt(0) }}</span>
                  }
                </div>
                <div class="flex-1 min-w-0">
                  <h3 class="font-semibold text-gray-900 dark:text-white mb-1">{{ thread.title }}</h3>
                  <div class="flex items-center gap-4 text-xs text-gray-400">
                    <span>{{ thread.author_name }}</span>
                    @if (thread.course_name) {
                      <span class="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded">{{ thread.course_name }}</span>
                    }
                    <span>{{ thread.created_at | date:'shortDate' }}</span>
                  </div>
                </div>
                <div class="text-center shrink-0">
                  <div class="flex items-center gap-1 text-gray-400">
                    <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"/>
                    </svg>
                    <span class="text-sm">{{ thread.reply_count }}</span>
                  </div>
                  <p class="text-xs text-gray-300 dark:text-gray-500 mt-1">{{ thread.last_activity | date:'shortDate' }}</p>
                </div>
              </div>
            </a>
          }
        </div>
      }
    </div>
  `,
})
export class ForumComponent implements OnInit {
  threads = signal<ForumThread[]>([]);
  filteredThreads = signal<ForumThread[]>([]);
  courseFilters = signal<CourseFilter[]>([]);
  loading = signal(true);
  showForm = signal(false);
  submitting = signal(false);
  selectedCourse = '';

  newThread = { title: '', body: '', course_id: '' };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get<ForumThread[]>('forum/threads/').subscribe({
      next: (data) => {
        this.threads.set(data);
        this.filteredThreads.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    this.api.get<CourseFilter[]>('forum/courses/').subscribe({
      next: (data) => this.courseFilters.set(data),
      error: () => {},
    });
  }

  filterThreads(): void {
    if (!this.selectedCourse) {
      this.filteredThreads.set(this.threads());
    } else {
      this.filteredThreads.set(
        this.threads().filter(t => t.course_name !== null)
      );
    }
  }

  createThread(): void {
    if (!this.newThread.title.trim() || !this.newThread.body.trim()) return;

    this.submitting.set(true);
    const payload: Record<string, string> = {
      title: this.newThread.title,
      body: this.newThread.body,
    };
    if (this.newThread.course_id) {
      payload['course_id'] = this.newThread.course_id;
    }

    this.api.post<ForumThread>('forum/threads/', payload).subscribe({
      next: (thread) => {
        this.threads.update(list => [thread, ...list]);
        this.filteredThreads.update(list => [thread, ...list]);
        this.newThread = { title: '', body: '', course_id: '' };
        this.showForm.set(false);
        this.submitting.set(false);
      },
      error: () => this.submitting.set(false),
    });
  }
}
