import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

interface Enrollment {
  id: string;
  course: {
    id: string;
    title: string;
    thumbnail: string | null;
    slug: string;
  };
  progress: number;
  completed: boolean;
  last_accessed: string;
  enrolled_at: string;
}

@Component({
  selector: 'app-my-courses',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <div class="container mx-auto px-4 py-8" dir="rtl">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-6">{{ 'DASHBOARD.MY_COURSES_TITLE' | translate }}</h1>

      <!-- Tabs -->
      <div class="flex gap-4 mb-8 border-b border-gray-200 dark:border-slate-600">
        @for (tab of tabs; track tab.key) {
          <button
            (click)="activeTab.set(tab.key)"
            class="pb-3 px-1 text-sm font-medium transition-colors"
            [class]="activeTab() === tab.key
              ? 'border-b-2 border-emerald-600 dark:border-emerald-400 text-emerald-600 dark:text-emerald-400'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'"
          >
            {{ tab.label }}
            <span class="mr-1 text-xs bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-full px-2 py-0.5">
              {{ tab.key === 'all' ? enrollments().length
                : tab.key === 'in_progress' ? inProgress().length
                : completedList().length }}
            </span>
          </button>
        }
      </div>

      <!-- Loading -->
      @if (loading()) {
        <div class="flex justify-center py-20">
          <div class="animate-spin rounded-full h-10 w-10 border-4 border-emerald-500 border-t-transparent"></div>
        </div>
      }

      <!-- Empty State -->
      @if (!loading() && filteredEnrollments().length === 0) {
        <div class="text-center py-20">
          <svg class="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"/>
          </svg>
          <h3 class="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">{{ 'DASHBOARD.NO_COURSES_YET' | translate }}</h3>
          <p class="text-gray-500 dark:text-gray-400 mb-6">{{ 'DASHBOARD.START_JOURNEY' | translate }}</p>
          <a routerLink="/courses" class="inline-block bg-emerald-600 dark:bg-emerald-700 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 dark:hover:bg-emerald-600 transition">
            {{ 'DASHBOARD.BROWSE_COURSES' | translate }}
          </a>
        </div>
      }

      <!-- Course Grid -->
      @if (!loading() && filteredEnrollments().length > 0) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (enrollment of filteredEnrollments(); track enrollment.id) {
            <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 overflow-hidden hover:shadow-md transition-shadow">
              <div class="relative">
                <img
                  [src]="enrollment.course.thumbnail || '/assets/images/course-placeholder.jpg'"
                  [alt]="enrollment.course.title"
                  class="w-full h-44 object-cover"
                />
                @if (enrollment.completed) {
                  <span class="absolute top-3 left-3 bg-emerald-500 text-white text-xs px-2 py-1 rounded-full">
                    {{ 'DASHBOARD.COMPLETED_BADGE' | translate }}
                  </span>
                }
              </div>
              <div class="p-4">
                <h3 class="font-semibold text-gray-900 dark:text-white mb-3 line-clamp-2">{{ enrollment.course.title }}</h3>

                <!-- Progress Bar -->
                <div class="mb-3">
                  <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                    <span>{{ 'DASHBOARD.PROGRESS_LABEL' | translate }}</span>
                    <span>{{ enrollment.progress }}%</span>
                  </div>
                  <div class="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
                    <div
                      class="h-2 rounded-full transition-all"
                      [class]="enrollment.progress === 100 ? 'bg-emerald-500' : 'bg-blue-500'"
                      [style.width.%]="enrollment.progress"
                    ></div>
                  </div>
                </div>

                <p class="text-xs text-gray-400 dark:text-gray-500 mb-4">
                  {{ 'DASHBOARD.LAST_VISIT' | translate }}: {{ enrollment.last_accessed | date:'longDate' }}
                </p>

                <a
                  [routerLink]="['/courses', enrollment.course.slug, 'learn']"
                  class="block text-center w-full py-2 rounded-lg text-sm font-medium transition"
                  [class]="enrollment.completed
                    ? 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                    : 'bg-emerald-600 dark:bg-emerald-700 text-white hover:bg-emerald-700 dark:hover:bg-emerald-600'"
                >
                  {{ enrollment.completed ? ('COURSES.REVIEW_COURSE' | translate) : ('DASHBOARD.CONTINUE_LEARNING_BTN' | translate) }}
                </a>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class MyCoursesComponent implements OnInit {
  enrollments = signal<Enrollment[]>([]);
  loading = signal(true);
  activeTab = signal<'all' | 'in_progress' | 'completed'>('all');

  tabs = [
    { key: 'all' as const, label: 'الكل' },
    { key: 'in_progress' as const, label: 'قيد التعلم' },
    { key: 'completed' as const, label: 'مكتملة' },
  ];

  inProgress = computed(() => this.enrollments().filter(e => !e.completed));
  completedList = computed(() => this.enrollments().filter(e => e.completed));
  filteredEnrollments = computed(() => {
    const tab = this.activeTab();
    if (tab === 'in_progress') return this.inProgress();
    if (tab === 'completed') return this.completedList();
    return this.enrollments();
  });

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get<Enrollment[]>('enrollments/').subscribe({
      next: (data) => {
        this.enrollments.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
