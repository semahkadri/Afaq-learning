import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8" dir="rtl">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">{{ 'ADMIN.ANALYTICS.TITLE' | translate }}</h1>

      <!-- Period Filter -->
      <div class="flex gap-2 mb-6">
        @for (p of periods; track p.value) {
          <button (click)="loadAnalytics(p.value)"
                  class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
                  [class.bg-blue-600]="selectedPeriod() === p.value"
                  [class.text-white]="selectedPeriod() === p.value"
                  [class.bg-gray-100]="selectedPeriod() !== p.value"
                  [class.dark:bg-slate-700]="selectedPeriod() !== p.value"
                  [class.text-gray-600]="selectedPeriod() !== p.value"
                  [class.dark:text-gray-300]="selectedPeriod() !== p.value">
            {{ p.label }}
          </button>
        }
      </div>

      <!-- Revenue Analytics -->
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">{{ 'ADMIN.ANALYTICS.REVENUE_ANALYSIS' | translate }}</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
            <p class="text-sm text-green-600 dark:text-green-400 mb-1">{{ 'ADMIN.ANALYTICS.TOTAL_REVENUE' | translate }}</p>
            <p class="text-2xl font-bold text-green-700 dark:text-green-300">{{ revenueData()?.total_revenue || 0 | number:'1.2-2' }} {{ 'COMMON.CURRENCY' | translate }}</p>
          </div>
          @for (method of revenueData()?.by_payment_method || []; track method.payment_method) {
            <div class="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <p class="text-sm text-blue-600 dark:text-blue-400 mb-1">{{ method.payment_method }}</p>
              <p class="text-2xl font-bold text-blue-700 dark:text-blue-300">{{ method.total | number:'1.2-2' }} {{ 'COMMON.CURRENCY' | translate }}</p>
              <p class="text-xs text-blue-400 dark:text-blue-500">{{ method.count }} {{ 'ADMIN.ANALYTICS.TRANSACTION' | translate }}</p>
            </div>
          }
        </div>
      </div>

      <!-- User Analytics -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">{{ 'ADMIN.ANALYTICS.USERS_BY_ROLE' | translate }}</h2>
          @for (role of userData()?.by_role || []; track role.role) {
            <div class="flex items-center justify-between py-3 border-b border-gray-50 dark:border-slate-700 last:border-0">
              <span class="text-sm text-gray-600 dark:text-gray-400">{{ getRoleLabel(role.role) }}</span>
              <span class="text-lg font-bold text-gray-900 dark:text-white">{{ role.count }}</span>
            </div>
          }
          <div class="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700 flex items-center justify-between">
            <span class="text-sm font-medium text-gray-900 dark:text-white">{{ 'COMMON.TOTAL' | translate }}</span>
            <span class="text-xl font-bold text-blue-600 dark:text-blue-400">{{ userData()?.total_active || 0 }}</span>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">{{ 'ADMIN.ANALYTICS.REGISTRATION_TREND' | translate }}</h2>
          <div class="space-y-2 max-h-64 overflow-y-auto">
            @for (day of userData()?.registration_trend || []; track day.date) {
              <div class="flex items-center gap-3">
                <span class="text-xs text-gray-400 dark:text-gray-500 w-20 flex-shrink-0">{{ day.date }}</span>
                <div class="flex-1 bg-gray-100 dark:bg-slate-700 rounded-full h-4 overflow-hidden">
                  <div class="bg-blue-500 h-full rounded-full transition-all"
                       [style.width.%]="getBarWidth(day.count)">
                  </div>
                </div>
                <span class="text-xs font-medium text-gray-600 dark:text-gray-400 w-8 text-left">{{ day.count }}</span>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AdminAnalyticsComponent implements OnInit {
  selectedPeriod = signal(30);
  revenueData = signal<any>(null);
  userData = signal<any>(null);
  maxRegistrations = 0;

  periods = [
    { value: 7, label: '7 أيام' },
    { value: 30, label: '30 يوم' },
    { value: 90, label: '90 يوم' },
    { value: 365, label: 'سنة' },
  ];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadAnalytics(30);
  }

  loadAnalytics(days: number): void {
    this.selectedPeriod.set(days);
    this.api.get<any>('admin/analytics/revenue/', { period: String(days) }).subscribe({
      next: (data) => this.revenueData.set(data),
    });
    this.api.get<any>('admin/analytics/users/').subscribe({
      next: (data) => {
        this.userData.set(data);
        this.maxRegistrations = Math.max(...(data.registration_trend || []).map((d: any) => d.count), 1);
      },
    });
  }

  getRoleLabel(role: string): string {
    const labels: Record<string, string> = {
      student: 'طالب', instructor: 'مدرس', parent: 'ولي أمر',
      institution: 'مؤسسة', admin: 'مشرف',
    };
    return labels[role] || role;
  }

  getBarWidth(count: number): number {
    return this.maxRegistrations > 0 ? (count / this.maxRegistrations) * 100 : 0;
  }
}
