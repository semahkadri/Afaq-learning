import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'app-instructor-students',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8" dir="rtl">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">طلابي</h1>

      <!-- Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
          <p class="text-3xl font-bold text-blue-600">{{ totalStudents() }}</p>
          <p class="text-sm text-gray-500 mt-1">إجمالي الطلاب</p>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
          <p class="text-3xl font-bold text-green-600">{{ activeStudents() }}</p>
          <p class="text-sm text-gray-500 mt-1">نشطون هذا الشهر</p>
        </div>
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
          <p class="text-3xl font-bold text-purple-600">{{ completionRate() }}%</p>
          <p class="text-sm text-gray-500 mt-1">معدل الإكمال</p>
        </div>
      </div>

      <!-- Student List -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">قائمة الطلاب</h2>
          <input type="text" placeholder="بحث عن طالب..." (input)="onSearch($event)"
                 class="px-4 py-2 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-64" />
        </div>
        @if (students().length === 0) {
          <div class="p-12 text-center">
            <p class="text-gray-400 text-lg mb-2">لا يوجد طلاب بعد</p>
            <p class="text-gray-300 text-sm">سيظهر الطلاب هنا عند تسجيلهم في دوراتك</p>
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الطالب</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الدورة</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">التقدم</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">تاريخ التسجيل</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                @for (student of students(); track student.id) {
                  <tr class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4">
                      <div class="flex items-center gap-3">
                        <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span class="text-blue-600 text-sm font-semibold">{{ student.student_name?.charAt(0) || '?' }}</span>
                        </div>
                        <span class="text-sm font-medium text-gray-900">{{ student.student_name }}</span>
                      </div>
                    </td>
                    <td class="px-6 py-4 text-sm text-gray-600">{{ student.course_title }}</td>
                    <td class="px-6 py-4">
                      <div class="flex items-center gap-2">
                        <div class="flex-1 bg-gray-200 rounded-full h-2 w-24">
                          <div class="bg-blue-500 h-2 rounded-full" [style.width.%]="student.progress_pct"></div>
                        </div>
                        <span class="text-xs text-gray-500">{{ student.progress_pct | number:'1.0-0' }}%</span>
                      </div>
                    </td>
                    <td class="px-6 py-4 text-sm text-gray-500">{{ student.enrolled_at | date:'mediumDate' }}</td>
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
export class InstructorStudentsComponent implements OnInit {
  students = signal<any[]>([]);
  totalStudents = signal(0);
  activeStudents = signal(0);
  completionRate = signal(0);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get<any>('instructor/courses/').subscribe({
      next: (data) => {
        const courses = data.results || data;
        this.totalStudents.set(courses.reduce((s: number, c: any) => s + (c.enrollment_count || 0), 0));
      },
    });
  }

  onSearch(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    // Filter students locally
  }
}
