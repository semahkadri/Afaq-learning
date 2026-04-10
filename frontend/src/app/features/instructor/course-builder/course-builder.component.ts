import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '@core/services/api.service';

interface InstructorCourse {
  id: string;
  title: string;
  slug: string;
  status: 'draft' | 'review' | 'published' | 'rejected';
  students_count: number;
  rating: number;
  thumbnail: string | null;
  created_at: string;
  updated_at: string;
}

@Component({
  selector: 'app-course-builder',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container mx-auto px-4 py-8" dir="rtl">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">دوراتي التعليمية</h1>
          <p class="text-gray-500 mt-1">إدارة وإنشاء الدورات التعليمية</p>
        </div>
        <a routerLink="/instructor/courses/new"
          class="bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-700 transition flex items-center gap-2">
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.5v15m7.5-7.5h-15"/>
          </svg>
          إنشاء دورة جديدة
        </a>
      </div>

      <!-- Loading -->
      @if (loading()) {
        <div class="flex justify-center py-20">
          <div class="animate-spin rounded-full h-10 w-10 border-4 border-emerald-500 border-t-transparent"></div>
        </div>
      }

      <!-- Empty State -->
      @if (!loading() && courses().length === 0) {
        <div class="text-center py-20 bg-white rounded-xl border border-gray-100">
          <svg class="mx-auto h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"/>
          </svg>
          <h3 class="text-lg font-medium text-gray-700 mb-2">لم تنشئ أي دورة بعد</h3>
          <p class="text-gray-500 mb-6">ابدأ بإنشاء دورتك التعليمية الأولى وشارك معرفتك</p>
          <a routerLink="/instructor/courses/new"
            class="inline-block bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 transition">
            إنشاء دورة جديدة
          </a>
        </div>
      }

      <!-- Courses Table -->
      @if (!loading() && courses().length > 0) {
        <div class="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th class="text-right text-xs font-medium text-gray-500 py-3 px-5">الدورة</th>
                  <th class="text-center text-xs font-medium text-gray-500 py-3 px-3">الحالة</th>
                  <th class="text-center text-xs font-medium text-gray-500 py-3 px-3">الطلاب</th>
                  <th class="text-center text-xs font-medium text-gray-500 py-3 px-3">التقييم</th>
                  <th class="text-center text-xs font-medium text-gray-500 py-3 px-3">آخر تحديث</th>
                  <th class="text-center text-xs font-medium text-gray-500 py-3 px-5">الإجراءات</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50">
                @for (course of courses(); track course.id) {
                  <tr class="hover:bg-gray-50 transition">
                    <td class="py-4 px-5">
                      <div class="flex items-center gap-3">
                        <img
                          [src]="course.thumbnail || '/assets/images/course-placeholder.jpg'"
                          class="w-12 h-12 rounded-lg object-cover shrink-0"
                          [alt]="course.title"
                        />
                        <span class="font-medium text-gray-900 text-sm line-clamp-1">{{ course.title }}</span>
                      </div>
                    </td>
                    <td class="py-4 px-3 text-center">
                      <span class="inline-block px-2.5 py-1 rounded-full text-xs font-medium"
                        [class]="getStatusClass(course.status)">
                        {{ getStatusLabel(course.status) }}
                      </span>
                    </td>
                    <td class="py-4 px-3 text-center text-sm text-gray-600">{{ course.students_count }}</td>
                    <td class="py-4 px-3 text-center">
                      <div class="flex items-center justify-center gap-1">
                        <svg class="h-4 w-4 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005z"/>
                        </svg>
                        <span class="text-sm text-gray-600">{{ course.rating | number:'1.1-1' }}</span>
                      </div>
                    </td>
                    <td class="py-4 px-3 text-center text-xs text-gray-400">{{ course.updated_at | date:'shortDate' }}</td>
                    <td class="py-4 px-5 text-center">
                      <div class="flex items-center justify-center gap-2">
                        <a [routerLink]="['/instructor/courses', course.id, 'edit']"
                          class="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition" title="تعديل">
                          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"/>
                          </svg>
                        </a>
                        @if (course.status === 'draft') {
                          <button
                            (click)="submitForReview(course)"
                            class="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition" title="إرسال للمراجعة">
                            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"/>
                            </svg>
                          </button>
                        }
                        @if (course.status === 'rejected') {
                          <button
                            (click)="submitForReview(course)"
                            class="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition" title="إعادة الإرسال">
                            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182"/>
                            </svg>
                          </button>
                        }
                        <button
                          (click)="deleteCourse(course)"
                          class="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition" title="حذف">
                          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
})
export class CourseBuilderComponent implements OnInit {
  courses = signal<InstructorCourse[]>([]);
  loading = signal(true);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  private loadCourses(): void {
    this.api.get<InstructorCourse[]>('instructor/courses/').subscribe({
      next: (data) => {
        this.courses.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      draft: 'bg-gray-100 text-gray-600',
      review: 'bg-yellow-100 text-yellow-700',
      published: 'bg-emerald-100 text-emerald-700',
      rejected: 'bg-red-100 text-red-700',
    };
    return map[status] || 'bg-gray-100 text-gray-600';
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      draft: 'مسودة',
      review: 'قيد المراجعة',
      published: 'منشورة',
      rejected: 'مرفوضة',
    };
    return map[status] || status;
  }

  submitForReview(course: InstructorCourse): void {
    this.api.patch(`instructor/courses/${course.id}/`, { status: 'review' }).subscribe({
      next: () => {
        this.courses.update(list =>
          list.map(c => c.id === course.id ? { ...c, status: 'review' as const } : c)
        );
      },
    });
  }

  deleteCourse(course: InstructorCourse): void {
    if (!confirm(`هل أنت متأكد من حذف الدورة "${course.title}"؟`)) return;
    this.api.delete(`instructor/courses/${course.id}/`).subscribe({
      next: () => {
        this.courses.update(list => list.filter(c => c.id !== course.id));
      },
    });
  }
}
