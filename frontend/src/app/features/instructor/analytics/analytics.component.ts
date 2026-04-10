import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '@core/services/api.service';

interface CoursePerformance {
  id: string;
  title: string;
  enrollments: number;
  completion_rate: number;
  avg_rating: number;
  revenue: number;
}

interface AnalyticsSummary {
  total_students: number;
  total_revenue: number;
  total_courses: number;
  avg_completion_rate: number;
  avg_rating: number;
  monthly_revenue: number;
  new_students_this_month: number;
  active_students: number;
}

@Component({
  selector: 'app-instructor-analytics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mx-auto max-w-6xl px-4 py-8" dir="rtl">
      <h1 class="text-2xl font-bold text-gray-900 mb-8">لوحة الإحصائيات</h1>

      <!-- Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm text-gray-500">إجمالي الطلاب</span>
            <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
            </div>
          </div>
          <p class="text-2xl font-bold text-gray-900">{{ summary()?.total_students || 0 }}</p>
          <p class="text-xs text-green-600 mt-1">+{{ summary()?.new_students_this_month || 0 }} هذا الشهر</p>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm text-gray-500">إجمالي الإيرادات</span>
            <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
          </div>
          <p class="text-2xl font-bold text-gray-900">{{ summary()?.total_revenue || 0 | number:'1.0-0' }} د.ت</p>
          <p class="text-xs text-green-600 mt-1">{{ summary()?.monthly_revenue || 0 | number:'1.0-0' }} د.ت هذا الشهر</p>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm text-gray-500">معدل الإكمال</span>
            <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
              </svg>
            </div>
          </div>
          <p class="text-2xl font-bold text-gray-900">{{ summary()?.avg_completion_rate || 0 | number:'1.0-0' }}%</p>
          <p class="text-xs text-gray-500 mt-1">{{ summary()?.active_students || 0 }} طالب نشط</p>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm text-gray-500">متوسط التقييم</span>
            <div class="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
              </svg>
            </div>
          </div>
          <p class="text-2xl font-bold text-gray-900">{{ summary()?.avg_rating || 0 | number:'1.1-1' }}</p>
          <p class="text-xs text-gray-500 mt-1">من 5.0</p>
        </div>
      </div>

      <!-- Course Performance -->
      <section class="bg-white rounded-xl shadow-sm border border-gray-200">
        <div class="p-5 border-b border-gray-200">
          <h2 class="text-lg font-semibold text-gray-900">أداء الدورات</h2>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 text-gray-600">
              <tr>
                <th class="px-5 py-3 text-right font-medium">الدورة</th>
                <th class="px-5 py-3 text-right font-medium">المسجلون</th>
                <th class="px-5 py-3 text-right font-medium">معدل الإكمال</th>
                <th class="px-5 py-3 text-right font-medium">التقييم</th>
                <th class="px-5 py-3 text-right font-medium">الإيرادات</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              @for (course of courses(); track course.id) {
                <tr class="hover:bg-gray-50 transition">
                  <td class="px-5 py-4 font-medium text-gray-900">{{ course.title }}</td>
                  <td class="px-5 py-4 text-gray-600">{{ course.enrollments }}</td>
                  <td class="px-5 py-4">
                    <div class="flex items-center gap-2">
                      <div class="flex-1 h-2 bg-gray-200 rounded-full max-w-[120px]">
                        <div class="h-2 rounded-full transition-all"
                          [ngClass]="{
                            'bg-green-500': course.completion_rate >= 70,
                            'bg-yellow-500': course.completion_rate >= 40 && course.completion_rate < 70,
                            'bg-red-500': course.completion_rate < 40
                          }"
                          [style.width.%]="course.completion_rate"></div>
                      </div>
                      <span class="text-gray-600 text-xs">{{ course.completion_rate | number:'1.0-0' }}%</span>
                    </div>
                  </td>
                  <td class="px-5 py-4">
                    <div class="flex items-center gap-1">
                      <svg class="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                      </svg>
                      <span class="text-gray-600">{{ course.avg_rating | number:'1.1-1' }}</span>
                    </div>
                  </td>
                  <td class="px-5 py-4 font-semibold text-gray-900">{{ course.revenue | number:'1.0-0' }} د.ت</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
})
export class InstructorAnalyticsComponent implements OnInit {
  summary = signal<AnalyticsSummary | null>(null);
  courses = signal<CoursePerformance[]>([]);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get<AnalyticsSummary>('instructor/analytics/summary/').subscribe({
      next: (data) => this.summary.set(data),
    });
    this.api.get<CoursePerformance[]>('instructor/analytics/courses/').subscribe({
      next: (res) => this.courses.set(Array.isArray(res) ? res : (res as any).results || []),
    });
  }
}
