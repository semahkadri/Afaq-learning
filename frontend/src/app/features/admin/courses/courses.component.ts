import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

interface AdminCourse {
  id: string;
  title: string;
  instructor_name: string;
  status: 'draft' | 'review' | 'published' | 'archived';
  students_count: number;
  rating: number;
  price: number;
}

interface PaginatedResponse {
  count: number;
  results: AdminCourse[];
}

@Component({
  selector: 'app-admin-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <div class="container mx-auto px-4 py-8" dir="rtl">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-6">{{ 'ADMIN.COURSES.TITLE' | translate }}</h1>

      <!-- Filters -->
      <div class="flex flex-col sm:flex-row gap-4 mb-6">
        <div class="flex-1">
          <input type="text" [ngModel]="search()" (ngModelChange)="search.set($event); loadCourses()"
            [placeholder]="'ADMIN.COURSES.SEARCH_PLACEHOLDER' | translate"
            class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
        </div>
        <select [ngModel]="statusFilter()" (ngModelChange)="statusFilter.set($event); loadCourses()"
          class="rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
          <option value="">{{ 'ADMIN.COURSES.ALL_STATUSES' | translate }}</option>
          <option value="draft">{{ 'STATUS.DRAFT' | translate }}</option>
          <option value="review">{{ 'STATUS.REVIEW' | translate }}</option>
          <option value="published">{{ 'STATUS.PUBLISHED' | translate }}</option>
          <option value="archived">{{ 'STATUS.ARCHIVED' | translate }}</option>
        </select>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto bg-white dark:bg-slate-800 rounded-xl shadow-sm dark:shadow-slate-900/30 border border-gray-200 dark:border-slate-700">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 dark:bg-slate-900 text-gray-600 dark:text-gray-400">
            <tr>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COURSES.TABLE.TITLE' | translate }}</th>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COURSES.TABLE.INSTRUCTOR' | translate }}</th>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COURSES.TABLE.STATUS' | translate }}</th>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COURSES.TABLE.STUDENTS' | translate }}</th>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COURSES.TABLE.RATING' | translate }}</th>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COURSES.TABLE.PRICE' | translate }}</th>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COURSES.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-slate-700">
            @for (course of courses(); track course.id) {
              <tr class="hover:bg-gray-50 dark:hover:bg-slate-700 transition">
                <td class="px-4 py-3 font-medium text-gray-900 dark:text-white">{{ course.title }}</td>
                <td class="px-4 py-3 text-gray-600 dark:text-gray-400">{{ course.instructor_name }}</td>
                <td class="px-4 py-3">
                  <span class="px-2.5 py-1 rounded-full text-xs font-medium"
                    [ngClass]="{
                      'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300': course.status === 'draft',
                      'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400': course.status === 'review',
                      'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400': course.status === 'published',
                      'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300': course.status === 'archived'
                    }">{{ statusLabel(course.status) }}</span>
                </td>
                <td class="px-4 py-3 text-gray-600 dark:text-gray-400">{{ course.students_count }}</td>
                <td class="px-4 py-3 text-gray-600 dark:text-gray-400">
                  <div class="flex items-center gap-1">
                    <svg class="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                    <span>{{ course.rating | number:'1.1-1' }}</span>
                  </div>
                </td>
                <td class="px-4 py-3 text-gray-600 dark:text-gray-400">{{ course.price }} {{ 'COMMON.CURRENCY' | translate }}</td>
                <td class="px-4 py-3">
                  @if (course.status === 'review') {
                    <div class="flex gap-2">
                      <button (click)="updateStatus(course, 'published')"
                        class="px-3 py-1.5 rounded-lg text-xs font-medium bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 transition">{{ 'ADMIN.COURSES.APPROVE' | translate }}</button>
                      <button (click)="updateStatus(course, 'draft')"
                        class="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition">{{ 'ADMIN.COURSES.REJECT' | translate }}</button>
                    </div>
                  } @else {
                    <button (click)="updateStatus(course, course.status === 'published' ? 'archived' : 'published')"
                      class="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition">
                      {{ course.status === 'published' ? ('ADMIN.COURSES.ARCHIVE' | translate) : ('ADMIN.COURSES.PUBLISH' | translate) }}
                    </button>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex items-center justify-between mt-6">
        <span class="text-sm text-gray-600 dark:text-gray-400">{{ 'COMMON.TOTAL' | translate }}: {{ totalCount() }} {{ 'ADMIN.COURSES.COURSE_COUNT' | translate }}</span>
        <div class="flex gap-2">
          <button (click)="changePage(currentPage() - 1)" [disabled]="currentPage() <= 1"
            class="px-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed">{{ 'COMMON.PREVIOUS' | translate }}</button>
          <span class="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">{{ currentPage() }} / {{ totalPages() }}</span>
          <button (click)="changePage(currentPage() + 1)" [disabled]="currentPage() >= totalPages()"
            class="px-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed">{{ 'COMMON.NEXT' | translate }}</button>
        </div>
      </div>
    </div>
  `,
})
export class AdminCoursesComponent implements OnInit {
  courses = signal<AdminCourse[]>([]);
  search = signal('');
  statusFilter = signal('');
  currentPage = signal(1);
  totalCount = signal(0);
  pageSize = 10;
  totalPages = computed(() => Math.max(1, Math.ceil(this.totalCount() / this.pageSize)));

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    const params: Record<string, string> = {
      page: this.currentPage().toString(),
      page_size: this.pageSize.toString(),
    };
    if (this.search()) params['search'] = this.search();
    if (this.statusFilter()) params['status'] = this.statusFilter();

    this.api.get<PaginatedResponse>('admin/courses/', params).subscribe({
      next: (res) => { this.courses.set(res.results); this.totalCount.set(res.count); },
    });
  }

  updateStatus(course: AdminCourse, status: string): void {
    this.api.patch(`admin/courses/${course.id}/`, { status }).subscribe({
      next: () => { course.status = status as AdminCourse['status']; },
    });
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadCourses();
    }
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = { draft: 'مسودة', review: 'قيد المراجعة', published: 'منشورة', archived: 'مؤرشفة' };
    return map[status] || status;
  }
}
