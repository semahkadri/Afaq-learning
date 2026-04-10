import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'app-revenue',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8" dir="rtl">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">{{ 'INSTRUCTOR.REVENUE.TITLE' | translate }}</h1>

      <!-- Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6">
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">{{ 'INSTRUCTOR.REVENUE.TOTAL' | translate }}</p>
          <p class="text-3xl font-bold text-green-600 dark:text-green-400">{{ totalRevenue() | number:'1.2-2' }} {{ 'COMMON.CURRENCY' | translate }}</p>
        </div>
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6">
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">{{ 'INSTRUCTOR.REVENUE.MONTHLY' | translate }}</p>
          <p class="text-3xl font-bold text-blue-600 dark:text-blue-400">{{ monthlyRevenue() | number:'1.2-2' }} {{ 'COMMON.CURRENCY' | translate }}</p>
        </div>
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6">
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">{{ 'INSTRUCTOR.REVENUE.TOTAL_SALES' | translate }}</p>
          <p class="text-3xl font-bold text-purple-600 dark:text-purple-400">{{ totalSales() }}</p>
        </div>
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6">
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">{{ 'INSTRUCTOR.REVENUE.AVG_PRICE' | translate }}</p>
          <p class="text-3xl font-bold text-amber-600 dark:text-amber-400">{{ avgPrice() | number:'1.2-2' }} {{ 'COMMON.CURRENCY' | translate }}</p>
        </div>
      </div>

      <!-- Recent Transactions -->
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700">
        <div class="px-6 py-4 border-b border-gray-100 dark:border-slate-700">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">{{ 'INSTRUCTOR.REVENUE.RECENT_TRANSACTIONS' | translate }}</h2>
        </div>
        @if (transactions().length === 0) {
          <div class="p-12 text-center">
            <p class="text-gray-400 dark:text-gray-500 text-lg">{{ 'INSTRUCTOR.REVENUE.NO_TRANSACTIONS' | translate }}</p>
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50 dark:bg-slate-900">
                <tr>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{{ 'INSTRUCTOR.REVENUE.TABLE.STUDENT' | translate }}</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{{ 'INSTRUCTOR.REVENUE.TABLE.COURSE' | translate }}</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{{ 'INSTRUCTOR.REVENUE.TABLE.AMOUNT' | translate }}</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{{ 'INSTRUCTOR.REVENUE.TABLE.DATE' | translate }}</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{{ 'INSTRUCTOR.REVENUE.TABLE.STATUS' | translate }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-slate-700">
                @for (tx of transactions(); track tx.id) {
                  <tr class="hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                    <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">{{ tx.student_name }}</td>
                    <td class="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{{ tx.course_title }}</td>
                    <td class="px-6 py-4 text-sm font-semibold text-green-600 dark:text-green-400">{{ tx.amount }} {{ 'COMMON.CURRENCY' | translate }}</td>
                    <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{{ tx.date }}</td>
                    <td class="px-6 py-4">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                            [class.bg-green-100]="tx.status === 'completed'"
                            [class.dark:bg-green-900\/30]="tx.status === 'completed'"
                            [class.text-green-800]="tx.status === 'completed'"
                            [class.dark:text-green-400]="tx.status === 'completed'"
                            [class.bg-yellow-100]="tx.status === 'pending'"
                            [class.dark:bg-yellow-900\/30]="tx.status === 'pending'"
                            [class.text-yellow-800]="tx.status === 'pending'"
                            [class.dark:text-yellow-400]="tx.status === 'pending'">
                        {{ tx.status === 'completed' ? ('COMMON.COMPLETED' | translate) : ('COMMON.PENDING' | translate) }}
                      </span>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
})
export class RevenueComponent implements OnInit {
  totalRevenue = signal(0);
  monthlyRevenue = signal(0);
  totalSales = signal(0);
  avgPrice = signal(0);
  transactions = signal<any[]>([]);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get<any>('instructor/courses/').subscribe({
      next: (data) => {
        const courses = data.results || data;
        this.totalSales.set(courses.reduce((sum: number, c: any) => sum + (c.enrollment_count || 0), 0));
      },
    });
  }
}
