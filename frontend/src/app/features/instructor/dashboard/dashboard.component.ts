import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

interface DashboardStats {
  total_courses: number;
  total_students: number;
  average_rating: number;
  total_revenue: number;
}

interface RecentEnrollment {
  id: string;
  student_name: string;
  student_avatar: string | null;
  course_title: string;
  enrolled_at: string;
}

interface InstructorCourse {
  id: string;
  title: string;
  students_count: number;
  rating: number;
  status: string;
}

@Component({
  selector: 'app-instructor-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <div class="container mx-auto px-4 py-8" dir="rtl">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white">{{ 'INSTRUCTOR.DASHBOARD.TITLE' | translate }}</h1>
          <p class="text-gray-500 dark:text-gray-400 mt-1">{{ 'INSTRUCTOR.DASHBOARD.SUBTITLE' | translate }}</p>
        </div>
        <a routerLink="/instructor/courses/new"
          class="bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-700 transition flex items-center gap-2">
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.5v15m7.5-7.5h-15"/>
          </svg>
          {{ 'INSTRUCTOR.DASHBOARD.CREATE_COURSE' | translate }}
        </a>
      </div>

      <!-- Loading -->
      @if (loading()) {
        <div class="flex justify-center py-20">
          <div class="animate-spin rounded-full h-10 w-10 border-4 border-emerald-500 border-t-transparent"></div>
        </div>
      }

      @if (!loading()) {
        <!-- Stats Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div class="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm dark:shadow-slate-900/30 p-5">
            <div class="flex items-center justify-between mb-3">
              <span class="text-sm text-gray-500 dark:text-gray-400">{{ 'INSTRUCTOR.DASHBOARD.TOTAL_COURSES' | translate }}</span>
              <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <svg class="h-5 w-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"/>
                </svg>
              </div>
            </div>
            <p class="text-3xl font-bold text-gray-900 dark:text-white">{{ stats().total_courses }}</p>
          </div>

          <div class="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm dark:shadow-slate-900/30 p-5">
            <div class="flex items-center justify-between mb-3">
              <span class="text-sm text-gray-500 dark:text-gray-400">{{ 'INSTRUCTOR.DASHBOARD.TOTAL_STUDENTS' | translate }}</span>
              <div class="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
                <svg class="h-5 w-5 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/>
                </svg>
              </div>
            </div>
            <p class="text-3xl font-bold text-gray-900 dark:text-white">{{ stats().total_students }}</p>
          </div>

          <div class="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm dark:shadow-slate-900/30 p-5">
            <div class="flex items-center justify-between mb-3">
              <span class="text-sm text-gray-500 dark:text-gray-400">{{ 'INSTRUCTOR.DASHBOARD.AVG_RATING' | translate }}</span>
              <div class="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                <svg class="h-5 w-5 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005z"/>
                </svg>
              </div>
            </div>
            <p class="text-3xl font-bold text-gray-900 dark:text-white">{{ stats().average_rating | number:'1.1-1' }}</p>
          </div>

          <div class="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm dark:shadow-slate-900/30 p-5">
            <div class="flex items-center justify-between mb-3">
              <span class="text-sm text-gray-500 dark:text-gray-400">{{ 'INSTRUCTOR.DASHBOARD.TOTAL_REVENUE' | translate }}</span>
              <div class="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <svg class="h-5 w-5 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
            </div>
            <p class="text-3xl font-bold text-gray-900 dark:text-white">{{ stats().total_revenue | number:'1.0-0' }} {{ 'COMMON.CURRENCY' | translate }}</p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Recent Enrollments -->
          <div class="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm dark:shadow-slate-900/30">
            <div class="p-5 border-b border-gray-100 dark:border-slate-700">
              <h2 class="text-lg font-semibold text-gray-900 dark:text-white">{{ 'INSTRUCTOR.DASHBOARD.RECENT_ENROLLMENTS' | translate }}</h2>
            </div>
            @if (recentEnrollments().length === 0) {
              <div class="p-8 text-center text-gray-400 dark:text-gray-500 text-sm">{{ 'INSTRUCTOR.DASHBOARD.NO_ENROLLMENTS' | translate }}</div>
            } @else {
              <div class="divide-y divide-gray-50 dark:divide-slate-700">
                @for (enrollment of recentEnrollments(); track enrollment.id) {
                  <div class="p-4 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-700 transition">
                    <div class="w-10 h-10 bg-gray-200 dark:bg-slate-600 rounded-full flex items-center justify-center shrink-0">
                      @if (enrollment.student_avatar) {
                        <img [src]="enrollment.student_avatar" class="w-10 h-10 rounded-full object-cover" />
                      } @else {
                        <span class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ enrollment.student_name.charAt(0) }}</span>
                      }
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-medium text-gray-900 dark:text-white truncate">{{ enrollment.student_name }}</p>
                      <p class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ 'INSTRUCTOR.DASHBOARD.ENROLLED_IN' | translate }}: {{ enrollment.course_title }}</p>
                    </div>
                    <span class="text-xs text-gray-400 dark:text-gray-500 shrink-0">{{ enrollment.enrolled_at | date:'shortDate' }}</span>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Quick Links -->
          <div class="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm dark:shadow-slate-900/30 p-5">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">{{ 'INSTRUCTOR.DASHBOARD.QUICK_LINKS' | translate }}</h2>
            <div class="space-y-3">
              <a routerLink="/instructor/courses/new"
                class="flex items-center gap-3 p-3 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition group">
                <div class="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center group-hover:bg-emerald-200 dark:group-hover:bg-emerald-900/50 transition">
                  <svg class="h-5 w-5 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.5v15m7.5-7.5h-15"/>
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900 dark:text-white">{{ 'INSTRUCTOR.DASHBOARD.CREATE_COURSE' | translate }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400">{{ 'INSTRUCTOR.DASHBOARD.ADD_CONTENT' | translate }}</p>
                </div>
              </a>
              <a routerLink="/instructor/courses"
                class="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition group">
                <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50 transition">
                  <svg class="h-5 w-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zm0 9.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zm0 9.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"/>
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900 dark:text-white">{{ 'INSTRUCTOR.DASHBOARD.MANAGE_COURSES' | translate }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400">{{ 'INSTRUCTOR.DASHBOARD.EDIT_COURSES' | translate }}</p>
                </div>
              </a>
              <a routerLink="/instructor/analytics"
                class="flex items-center gap-3 p-3 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition group">
                <div class="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 transition">
                  <svg class="h-5 w-5 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"/>
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900 dark:text-white">{{ 'INSTRUCTOR.DASHBOARD.VIEW_ANALYTICS' | translate }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400">{{ 'INSTRUCTOR.DASHBOARD.DETAILED_STATS' | translate }}</p>
                </div>
              </a>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class InstructorDashboardComponent implements OnInit {
  loading = signal(true);
  stats = signal<DashboardStats>({ total_courses: 0, total_students: 0, average_rating: 0, total_revenue: 0 });
  recentEnrollments = signal<RecentEnrollment[]>([]);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  private loadDashboard(): void {
    this.api.get<InstructorCourse[]>('instructor/courses/').subscribe({
      next: (courses) => {
        const totalStudents = courses.reduce((sum, c) => sum + (c.students_count || 0), 0);
        const ratings = courses.filter(c => c.rating > 0);
        const avgRating = ratings.length > 0 ? ratings.reduce((sum, c) => sum + c.rating, 0) / ratings.length : 0;

        this.stats.set({
          total_courses: courses.length,
          total_students: totalStudents,
          average_rating: avgRating,
          total_revenue: 0,
        });

        this.api.get<{ total_revenue: number }>('instructor/analytics/revenue/').subscribe({
          next: (rev) => this.stats.update(s => ({ ...s, total_revenue: rev.total_revenue })),
          error: () => {},
        });

        this.api.get<RecentEnrollment[]>('instructor/analytics/recent-enrollments/').subscribe({
          next: (enrollments) => this.recentEnrollments.set(enrollments),
          error: () => {},
        });

        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
