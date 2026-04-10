import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'app-revenue',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8" dir="rtl">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">الإيرادات</h1>

      <!-- Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p class="text-sm text-gray-500 mb-1">إجمالي الإيرادات</p>
          <p class="text-3xl font-bold text-green-600">{{ totalRevenue() | number:'1.2-2' }} د.ت</p>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p class="text-sm text-gray-500 mb-1">إيرادات هذا الشهر</p>
          <p class="text-3xl font-bold text-blue-600">{{ monthlyRevenue() | number:'1.2-2' }} د.ت</p>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p class="text-sm text-gray-500 mb-1">عدد المبيعات</p>
          <p class="text-3xl font-bold text-purple-600">{{ totalSales() }}</p>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p class="text-sm text-gray-500 mb-1">متوسط سعر البيع</p>
          <p class="text-3xl font-bold text-amber-600">{{ avgPrice() | number:'1.2-2' }} د.ت</p>
        </div>
      </div>

      <!-- Recent Transactions -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div class="px-6 py-4 border-b border-gray-100">
          <h2 class="text-lg font-semibold text-gray-900">آخر المعاملات</h2>
        </div>
        @if (transactions().length === 0) {
          <div class="p-12 text-center">
            <p class="text-gray-400 text-lg">لا توجد معاملات بعد</p>
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الطالب</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الدورة</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المبلغ</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">التاريخ</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحالة</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                @for (tx of transactions(); track tx.id) {
                  <tr class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 text-sm text-gray-900">{{ tx.student_name }}</td>
                    <td class="px-6 py-4 text-sm text-gray-600">{{ tx.course_title }}</td>
                    <td class="px-6 py-4 text-sm font-semibold text-green-600">{{ tx.amount }} د.ت</td>
                    <td class="px-6 py-4 text-sm text-gray-500">{{ tx.date }}</td>
                    <td class="px-6 py-4">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                            [class.bg-green-100]="tx.status === 'completed'"
                            [class.text-green-800]="tx.status === 'completed'"
                            [class.bg-yellow-100]="tx.status === 'pending'"
                            [class.text-yellow-800]="tx.status === 'pending'">
                        {{ tx.status === 'completed' ? 'مكتمل' : 'قيد الانتظار' }}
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
