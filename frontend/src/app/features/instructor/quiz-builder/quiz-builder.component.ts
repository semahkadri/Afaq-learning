import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'app-quiz-builder',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TranslateModule],
  template: `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8" dir="rtl">
      <div class="flex items-center justify-between mb-8">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white">{{ 'INSTRUCTOR.QUIZZES.TITLE' | translate }}</h1>
        <button (click)="showCreateForm.set(true)"
                class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors">
          + {{ 'INSTRUCTOR.QUIZZES.CREATE_NEW' | translate }}
        </button>
      </div>

      @if (showCreateForm()) {
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6 mb-8">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">{{ 'INSTRUCTOR.QUIZZES.NEW_QUIZ' | translate }}</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'INSTRUCTOR.QUIZZES.QUIZ_TITLE' | translate }}</label>
              <input type="text" [(ngModel)]="newQuiz.title" class="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" [placeholder]="'INSTRUCTOR.QUIZZES.QUIZ_TITLE_PLACEHOLDER' | translate" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'INSTRUCTOR.QUIZZES.TYPE' | translate }}</label>
              <select [(ngModel)]="newQuiz.quiz_type" class="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="practice">{{ 'INSTRUCTOR.QUIZZES.TYPE_PRACTICE' | translate }}</option>
                <option value="graded">{{ 'INSTRUCTOR.QUIZZES.TYPE_GRADED' | translate }}</option>
                <option value="exam">{{ 'INSTRUCTOR.QUIZZES.TYPE_EXAM' | translate }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'INSTRUCTOR.QUIZZES.COURSE' | translate }}</label>
              <select [(ngModel)]="newQuiz.course_id" class="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
                @for (course of courses(); track course.id) {
                  <option [value]="course.id">{{ course.title }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'INSTRUCTOR.QUIZZES.DURATION' | translate }}</label>
              <input type="number" [(ngModel)]="newQuiz.time_limit" class="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" [placeholder]="'INSTRUCTOR.QUIZZES.NO_TIME_LIMIT' | translate" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'INSTRUCTOR.QUIZZES.PASSING_SCORE' | translate }}</label>
              <input type="number" [(ngModel)]="newQuiz.passing_score" class="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="60" />
            </div>
          </div>
          <div class="flex gap-3 mt-6">
            <button (click)="createQuiz()" class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-xl transition-colors">
              {{ 'COMMON.CREATE' | translate }}
            </button>
            <button (click)="showCreateForm.set(false)" class="bg-gray-200 dark:bg-slate-600 hover:bg-gray-300 dark:hover:bg-slate-500 text-gray-700 dark:text-gray-200 font-semibold py-2 px-6 rounded-xl transition-colors">
              {{ 'COMMON.CANCEL' | translate }}
            </button>
          </div>
        </div>
      }

      <!-- Quizzes List -->
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700">
        <div class="px-6 py-4 border-b border-gray-100 dark:border-slate-700">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">{{ 'INSTRUCTOR.QUIZZES.MY_QUIZZES' | translate }}</h2>
        </div>
        @if (quizzes().length === 0) {
          <div class="p-12 text-center">
            <p class="text-gray-400 dark:text-gray-500 text-lg mb-2">{{ 'INSTRUCTOR.QUIZZES.EMPTY_TITLE' | translate }}</p>
            <p class="text-gray-300 dark:text-gray-600 text-sm">{{ 'INSTRUCTOR.QUIZZES.EMPTY_SUBTITLE' | translate }}</p>
          </div>
        } @else {
          <div class="divide-y divide-gray-100 dark:divide-slate-700">
            @for (quiz of quizzes(); track quiz.id) {
              <div class="px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                <div>
                  <h3 class="font-semibold text-gray-900 dark:text-white">{{ quiz.title }}</h3>
                  <p class="text-sm text-gray-500 dark:text-gray-400">
                    {{ quiz.quiz_type === 'practice' ? ('INSTRUCTOR.QUIZZES.TYPE_PRACTICE' | translate) : quiz.quiz_type === 'graded' ? ('INSTRUCTOR.QUIZZES.TYPE_GRADED' | translate) : ('INSTRUCTOR.QUIZZES.TYPE_EXAM' | translate) }}
                    &middot; {{ quiz.questions_count || 0 }} {{ 'INSTRUCTOR.QUIZZES.QUESTION' | translate }}
                    @if (quiz.time_limit) { &middot; {{ quiz.time_limit }} {{ 'INSTRUCTOR.QUIZZES.MINUTES' | translate }} }
                  </p>
                </div>
                <div class="flex items-center gap-2">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        [class.bg-green-100]="quiz.is_active"
                        [class.dark:bg-green-900\/30]="quiz.is_active"
                        [class.text-green-800]="quiz.is_active"
                        [class.dark:text-green-400]="quiz.is_active"
                        [class.bg-gray-100]="!quiz.is_active"
                        [class.dark:bg-slate-700]="!quiz.is_active"
                        [class.text-gray-600]="!quiz.is_active"
                        [class.dark:text-gray-400]="!quiz.is_active">
                    {{ quiz.is_active ? ('COMMON.ACTIVE' | translate) : ('COMMON.INACTIVE' | translate) }}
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
