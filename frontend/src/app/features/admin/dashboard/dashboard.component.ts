import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

interface AdminKPIs {
  total_users: number;
  total_revenue: number;
  total_enrollments: number;
  total_courses: number;
  users_change: number;
  revenue_change: number;
  enrollments_change: number;
  courses_change: number;
}

interface TopCourse {
  id: string;
  title: string;
  slug: string;
  instructor_name: string;
  enrollment_count: number;
  revenue: number;
  rating: number;
}

interface RecentUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  created_at: string;
  avatar: string | null;
}

interface ChartDataPoint {
  date: string;
  value: number;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <div class="bg-gray-50 dark:bg-slate-900 min-h-screen py-8">
      <div class="container mx-auto px-4">
        <!-- Page Header -->
        <div class="flex items-center justify-between mb-8">
          <div>
            <h1 class="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">{{ 'ADMIN.DASHBOARD.TITLE' | translate }}</h1>
            <p class="text-gray-500 dark:text-gray-400 mt-1">{{ 'ADMIN.DASHBOARD.SUBTITLE' | translate }}</p>
          </div>
          <div class="flex items-center gap-3">
            <select (change)="onPeriodChange($event)"
                    class="px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-blue-500">
              <option value="7">{{ 'ADMIN.DASHBOARD.LAST_7_DAYS' | translate }}</option>
              <option value="30" selected>{{ 'ADMIN.DASHBOARD.LAST_30_DAYS' | translate }}</option>
              <option value="90">{{ 'ADMIN.DASHBOARD.LAST_90_DAYS' | translate }}</option>
            </select>
          </div>
        </div>

        <!-- KPI Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          @for (kpi of kpiCards(); track kpi.title) {
            <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm dark:shadow-slate-900/30 hover:shadow-md transition-shadow">
              <div class="flex items-center justify-between mb-4">
                <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" [class]="kpi.bgColor">
                  {{ kpi.icon }}
                </div>
                <span class="text-sm font-medium px-2.5 py-1 rounded-full"
                      [class]="kpi.change >= 0 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'">
                  {{ kpi.change >= 0 ? '+' : '' }}{{ kpi.change }}%
                </span>
              </div>
              <div class="text-2xl font-bold text-gray-900 dark:text-white mb-1">{{ kpi.value }}</div>
              <div class="text-sm text-gray-500 dark:text-gray-400">{{ kpi.title }}</div>
            </div>
          }
        </div>

        <!-- Charts Row -->
        <div class="grid lg:grid-cols-2 gap-8 mb-8">
          <!-- Revenue Chart -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm dark:shadow-slate-900/30">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-lg font-bold text-gray-900 dark:text-white">{{ 'ADMIN.DASHBOARD.REVENUE' | translate }}</h2>
              <span class="text-sm text-gray-500 dark:text-gray-400">{{ 'ADMIN.DASHBOARD.LAST_30_DAYS' | translate }}</span>
            </div>
            <div class="h-64 flex items-end gap-1">
              @for (point of revenueData(); track point.date) {
                <div class="flex-1 flex flex-col items-center group relative">
                  <div class="absolute -top-8 bg-gray-800 dark:bg-slate-600 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {{ point.value }} {{ 'COMMON.CURRENCY' | translate }}
                  </div>
                  <div class="w-full bg-blue-600 rounded-t-sm hover:bg-blue-700 transition-colors cursor-pointer"
                       [style.height.%]="getBarHeight(point.value, maxRevenue())"></div>
                </div>
              }
            </div>
            <div class="flex justify-between mt-2 text-xs text-gray-400 dark:text-gray-500">
              <span>{{ revenueData()[0]?.date | date:'d/M' }}</span>
              <span>{{ revenueData()[revenueData().length - 1]?.date | date:'d/M' }}</span>
            </div>
          </div>

          <!-- Enrollments Chart -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm dark:shadow-slate-900/30">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-lg font-bold text-gray-900 dark:text-white">{{ 'ADMIN.DASHBOARD.ENROLLMENTS' | translate }}</h2>
              <span class="text-sm text-gray-500 dark:text-gray-400">{{ 'ADMIN.DASHBOARD.LAST_30_DAYS' | translate }}</span>
            </div>
            <div class="h-64 flex items-end gap-1">
              @for (point of enrollmentData(); track point.date) {
                <div class="flex-1 flex flex-col items-center group relative">
                  <div class="absolute -top-8 bg-gray-800 dark:bg-slate-600 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    {{ point.value }}
                  </div>
                  <div class="w-full bg-green-500 rounded-t-sm hover:bg-green-600 transition-colors cursor-pointer"
                       [style.height.%]="getBarHeight(point.value, maxEnrollments())"></div>
                </div>
              }
            </div>
            <div class="flex justify-between mt-2 text-xs text-gray-400 dark:text-gray-500">
              <span>{{ enrollmentData()[0]?.date | date:'d/M' }}</span>
              <span>{{ enrollmentData()[enrollmentData().length - 1]?.date | date:'d/M' }}</span>
            </div>
          </div>
        </div>

        <!-- Tables Row -->
        <div class="grid lg:grid-cols-2 gap-8">
          <!-- Top Courses -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 overflow-hidden">
            <div class="flex items-center justify-between p-6 pb-4">
              <h2 class="text-lg font-bold text-gray-900 dark:text-white">{{ 'ADMIN.DASHBOARD.TOP_COURSES' | translate }}</h2>
              <a routerLink="/admin/courses" class="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium">{{ 'COMMON.VIEW_ALL' | translate }}</a>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b border-gray-100 dark:border-slate-700">
                    <th class="text-right text-sm font-medium text-gray-500 dark:text-gray-400 p-4">{{ 'ADMIN.DASHBOARD.TABLE.COURSE' | translate }}</th>
                    <th class="text-right text-sm font-medium text-gray-500 dark:text-gray-400 p-4">{{ 'ADMIN.DASHBOARD.TABLE.ENROLLMENTS' | translate }}</th>
                    <th class="text-right text-sm font-medium text-gray-500 dark:text-gray-400 p-4">{{ 'ADMIN.DASHBOARD.TABLE.REVENUE' | translate }}</th>
                    <th class="text-right text-sm font-medium text-gray-500 dark:text-gray-400 p-4">{{ 'ADMIN.DASHBOARD.TABLE.RATING' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  @for (course of topCourses(); track course.id) {
                    <tr class="border-b border-gray-50 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                      <td class="p-4">
                        <div>
                          <div class="font-medium text-gray-900 dark:text-white text-sm truncate max-w-[200px]">{{ course.title }}</div>
                          <div class="text-xs text-gray-500 dark:text-gray-400">{{ course.instructor_name }}</div>
                        </div>
                      </td>
                      <td class="p-4 text-sm text-gray-700 dark:text-gray-300">{{ course.enrollment_count }}</td>
                      <td class="p-4 text-sm font-medium text-gray-900 dark:text-white">{{ course.revenue }} {{ 'COMMON.CURRENCY' | translate }}</td>
                      <td class="p-4">
                        <div class="flex items-center gap-1">
                          <svg class="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                          </svg>
                          <span class="text-sm text-gray-700 dark:text-gray-300">{{ course.rating }}</span>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Recent Registrations -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 overflow-hidden">
            <div class="flex items-center justify-between p-6 pb-4">
              <h2 class="text-lg font-bold text-gray-900 dark:text-white">{{ 'ADMIN.DASHBOARD.RECENT_USERS' | translate }}</h2>
              <a routerLink="/admin/users" class="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium">{{ 'COMMON.VIEW_ALL' | translate }}</a>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b border-gray-100 dark:border-slate-700">
                    <th class="text-right text-sm font-medium text-gray-500 dark:text-gray-400 p-4">{{ 'ADMIN.DASHBOARD.TABLE.USER' | translate }}</th>
                    <th class="text-right text-sm font-medium text-gray-500 dark:text-gray-400 p-4">{{ 'ADMIN.DASHBOARD.TABLE.ROLE' | translate }}</th>
                    <th class="text-right text-sm font-medium text-gray-500 dark:text-gray-400 p-4">{{ 'ADMIN.DASHBOARD.TABLE.DATE' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  @for (user of recentUsers(); track user.id) {
                    <tr class="border-b border-gray-50 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                      <td class="p-4">
                        <div class="flex items-center gap-3">
                          <img [src]="user.avatar || 'assets/images/default-avatar.png'"
                               class="w-9 h-9 rounded-full object-cover" [alt]="user.first_name">
                          <div>
                            <div class="font-medium text-gray-900 dark:text-white text-sm">{{ user.first_name }} {{ user.last_name }}</div>
                            <div class="text-xs text-gray-500 dark:text-gray-400">{{ user.email }}</div>
                          </div>
                        </div>
                      </td>
                      <td class="p-4">
                        <span class="text-xs font-medium px-2.5 py-1 rounded-full"
                              [class]="getRoleBadgeClass(user.role)">
                          {{ getRoleLabel(user.role) }}
                        </span>
                      </td>
                      <td class="p-4 text-sm text-gray-500 dark:text-gray-400">{{ user.created_at | date:'mediumDate' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AdminDashboardComponent implements OnInit {
  kpis = signal<AdminKPIs | null>(null);
  topCourses = signal<TopCourse[]>([]);
  recentUsers = signal<RecentUser[]>([]);
  revenueData = signal<ChartDataPoint[]>([]);
  enrollmentData = signal<ChartDataPoint[]>([]);
  period = signal(30);

  maxRevenue = signal(0);
  maxEnrollments = signal(0);

  kpiCards = signal<Array<{
    title: string;
    value: string;
    change: number;
    icon: string;
    bgColor: string;
  }>>([]);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.api.get<AdminKPIs>('admin/analytics/kpis/', { period: this.period().toString() }).subscribe({
      next: (kpis) => {
        this.kpis.set(kpis);
        this.kpiCards.set([
          {
            title: 'إجمالي المستخدمين',
            value: this.formatNumber(kpis.total_users),
            change: kpis.users_change,
            icon: '👥',
            bgColor: 'bg-blue-100 dark:bg-blue-900/30',
          },
          {
            title: 'الإيرادات (د.ت)',
            value: this.formatNumber(kpis.total_revenue),
            change: kpis.revenue_change,
            icon: '💰',
            bgColor: 'bg-green-100 dark:bg-green-900/30',
          },
          {
            title: 'التسجيلات',
            value: this.formatNumber(kpis.total_enrollments),
            change: kpis.enrollments_change,
            icon: '📊',
            bgColor: 'bg-purple-100 dark:bg-purple-900/30',
          },
          {
            title: 'الدورات',
            value: this.formatNumber(kpis.total_courses),
            change: kpis.courses_change,
            icon: '📚',
            bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
          },
        ]);
      },
      error: () => {},
    });

    this.api.get<ChartDataPoint[]>('admin/analytics/revenue/', { period: this.period().toString() }).subscribe({
      next: (data) => {
        this.revenueData.set(data);
        this.maxRevenue.set(Math.max(...data.map((d) => d.value), 1));
      },
      error: () => {},
    });

    this.api.get<ChartDataPoint[]>('admin/analytics/enrollments/', { period: this.period().toString() }).subscribe({
      next: (data) => {
        this.enrollmentData.set(data);
        this.maxEnrollments.set(Math.max(...data.map((d) => d.value), 1));
      },
      error: () => {},
    });

    this.api.get<{ results: TopCourse[] }>('admin/analytics/top-courses/', { page_size: '5' }).subscribe({
      next: (res) => this.topCourses.set(res.results || []),
      error: () => {},
    });

    this.api.get<{ results: RecentUser[] }>('admin/users/', { ordering: '-created_at', page_size: '5' }).subscribe({
      next: (res) => this.recentUsers.set(res.results || []),
      error: () => {},
    });
  }

  onPeriodChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.period.set(parseInt(value, 10));
    this.loadDashboard();
  }

  getBarHeight(value: number, max: number): number {
    if (max === 0) return 0;
    return Math.max((value / max) * 100, 2);
  }

  formatNumber(num: number): string {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  }

  getRoleLabel(role: string): string {
    const labels: Record<string, string> = {
      student: 'طالب',
      instructor: 'أستاذ',
      parent: 'ولي أمر',
      admin: 'مشرف',
    };
    return labels[role] || role;
  }

  getRoleBadgeClass(role: string): string {
    const classes: Record<string, string> = {
      student: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
      instructor: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
      parent: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
      admin: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
    };
    return classes[role] || 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300';
  }
}
