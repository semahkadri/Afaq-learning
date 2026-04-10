import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'app-quiz-builder',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8" dir="rtl">
      <div class="flex items-center justify-between mb-8">
        <h1 class="text-3xl font-bold text-gray-900">إدارة الاختبارات</h1>
        <button (click)="showCreateForm.set(true)"
                class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors">
          + إنشاء اختبار جديد
        </button>
      </div>

      @if (showCreateForm()) {
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">اختبار جديد</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">العنوان</label>
              <input type="text" [(ngModel)]="newQuiz.title" class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="عنوان الاختبار" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">النوع</label>
              <select [(ngModel)]="newQuiz.quiz_type" class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="practice">تدريبي</option>
                <option value="graded">بدرجة</option>
                <option value="exam">امتحان</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">الدورة</label>
              <select [(ngModel)]="newQuiz.course_id" class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none">
                @for (course of courses(); track course.id) {
                  <option [value]="course.id">{{ course.title }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">المدة (دقائق)</label>
              <input type="number" [(ngModel)]="newQuiz.time_limit" class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="بدون حد زمني" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">نسبة النجاح (%)</label>
              <input type="number" [(ngModel)]="newQuiz.passing_score" class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="60" />
            </div>
          </div>
          <div class="flex gap-3 mt-6">
            <button (click)="createQuiz()" class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-xl transition-colors">
              إنشاء
            </button>
            <button (click)="showCreateForm.set(false)" class="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2 px-6 rounded-xl transition-colors">
              إلغاء
            </button>
          </div>
        </div>
      }

      <!-- Quizzes List -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div class="px-6 py-4 border-b border-gray-100">
          <h2 class="text-lg font-semibold text-gray-900">اختباراتي</h2>
        </div>
        @if (quizzes().length === 0) {
          <div class="p-12 text-center">
            <p class="text-gray-400 text-lg mb-2">لا توجد اختبارات بعد</p>
            <p class="text-gray-300 text-sm">أنشئ اختبارك الأول لبدء تقييم طلابك</p>
          </div>
        } @else {
          <div class="divide-y divide-gray-100">
            @for (quiz of quizzes(); track quiz.id) {
              <div class="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div>
                  <h3 class="font-semibold text-gray-900">{{ quiz.title }}</h3>
                  <p class="text-sm text-gray-500">
                    {{ quiz.quiz_type === 'practice' ? 'تدريبي' : quiz.quiz_type === 'graded' ? 'بدرجة' : 'امتحان' }}
                    &middot; {{ quiz.questions_count || 0 }} سؤال
                    @if (quiz.time_limit) { &middot; {{ quiz.time_limit }} دقيقة }
                  </p>
                </div>
                <div class="flex items-center gap-2">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        [class.bg-green-100]="quiz.is_active"
                        [class.text-green-800]="quiz.is_active"
                        [class.bg-gray-100]="!quiz.is_active"
                        [class.text-gray-600]="!quiz.is_active">
                    {{ quiz.is_active ? 'نشط' : 'معطل' }}
                  </span>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class QuizBuilderComponent implements OnInit {
  quizzes = signal<any[]>([]);
  courses = signal<any[]>([]);
  showCreateForm = signal(false);
  newQuiz = { title: '', quiz_type: 'practice', course_id: '', time_limit: null as number | null, passing_score: 60 };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get<any>('instructor/quizzes/').subscribe({
      next: (data) => this.quizzes.set(data.results || data),
    });
    this.api.get<any>('instructor/courses/').subscribe({
      next: (data) => this.courses.set(data.results || data),
    });
  }

  createQuiz(): void {
    this.api.post<any>('instructor/quizzes/', this.newQuiz).subscribe({
      next: (quiz) => {
        this.quizzes.update((list) => [quiz, ...list]);
        this.showCreateForm.set(false);
        this.newQuiz = { title: '', quiz_type: 'practice', course_id: '', time_limit: null, passing_score: 60 };
      },
    });
  }
}
