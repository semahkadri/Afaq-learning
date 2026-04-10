import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'app-instructor-students',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8" dir="rtl">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">{{ 'INSTRUCTOR.STUDENTS.TITLE' | translate }}</h1>

      <!-- Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6 text-center">
          <p class="text-3xl font-bold text-blue-600 dark:text-blue-400">{{ totalStudents() }}</p>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ 'INSTRUCTOR.STUDENTS.TOTAL' | translate }}</p>
        </div>
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6 text-center">
          <p class="text-3xl font-bold text-green-600 dark:text-green-400">{{ activeStudents() }}</p>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ 'INSTRUCTOR.STUDENTS.ACTIVE_THIS_MONTH' | translate }}</p>
        </div>
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6 text-center">
          <p class="text-3xl font-bold text-purple-600 dark:text-purple-400">{{ completionRate() }}%</p>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ 'INSTRUCTOR.STUDENTS.COMPLETION_RATE' | translate }}</p>
        </div>
      </div>

      <!-- Student List -->
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700">
        <div class="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">{{ 'INSTRUCTOR.STUDENTS.LIST' | translate }}</h2>
          <input type="text" [placeholder]="'INSTRUCTOR.STUDENTS.SEARCH' | translate" (input)="onSearch($event)"
                 class="px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-64" />
        </div>
        @if (students().length === 0) {
          <div class="p-12 text-center">
            <p class="text-gray-400 dark:text-gray-500 text-lg mb-2">{{ 'INSTRUCTOR.STUDENTS.EMPTY_TITLE' | translate }}</p>
            <p class="text-gray-300 dark:text-gray-600 text-sm">{{ 'INSTRUCTOR.STUDENTS.EMPTY_SUBTITLE' | translate }}</p>
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50 dark:bg-slate-900">
                <tr>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{{ 'INSTRUCTOR.STUDENTS.TABLE.STUDENT' | translate }}</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{{ 'INSTRUCTOR.STUDENTS.TABLE.COURSE' | translate }}</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{{ 'INSTRUCTOR.STUDENTS.TABLE.PROGRESS' | translate }}</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{{ 'INSTRUCTOR.STUDENTS.TABLE.ENROLLMENT_DATE' | translate }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-slate-700">
                @for (student of students(); track student.id) {
                  <tr class="hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                    <td class="px-6 py-4">
                      <div class="flex items-center gap-3">
                        <div class="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                          <span class="text-blue-600 dark:text-blue-400 text-sm font-semibold">{{ student.student_name?.charAt(0) || '?' }}</span>
                        </div>
                        <span class="text-sm font-medium text-gray-900 dark:text-white">{{ student.student_name }}</span>
                      </div>
                    </td>
                    <td class="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{{ student.course_title }}</td>
                    <td class="px-6 py-4">
                      <div class="flex items-center gap-2">
                        <div class="flex-1 bg-gray-200 dark:bg-slate-600 rounded-full h-2 w-24">
                          <div class="bg-blue-500 h-2 rounded-full" [style.width.%]="student.progress_pct"></div>
                        </div>
                        <span class="text-xs text-gray-500 dark:text-gray-400">{{ student.progress_pct | number:'1.0-0' }}%</span>
                      </div>
                    </td>
                    <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{{ student.enrolled_at | date:'mediumDate' }}</td>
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
