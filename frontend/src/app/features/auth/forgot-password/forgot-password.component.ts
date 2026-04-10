import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4" dir="rtl">
      <div class="w-full max-w-md">
        <!-- Card -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <!-- Header -->
          <div class="text-center mb-8">
            <div class="mx-auto w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
              <svg class="h-7 w-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/>
              </svg>
            </div>
            <h1 class="text-2xl font-bold text-gray-900 mb-2">استعادة كلمة المرور</h1>
            <p class="text-gray-500 text-sm">أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة تعيين كلمة المرور</p>
          </div>

          <!-- Success Message -->
          @if (submitted()) {
            <div class="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6">
              <div class="flex items-start gap-3">
                <svg class="h-5 w-5 text-emerald-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <p class="text-sm text-emerald-700">
                  إذا كان هناك حساب مرتبط بهذا البريد الإلكتروني، فقد تم إرسال رابط إعادة تعيين كلمة المرور. يرجى التحقق من بريدك الوارد.
                </p>
              </div>
            </div>
          }

          <!-- Error Message -->
          @if (error()) {
            <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p class="text-sm text-red-700">{{ error() }}</p>
            </div>
          }

          <!-- Form -->
          @if (!submitted()) {
            <form (ngSubmit)="onSubmit()" class="space-y-5">
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
                <input
                  id="email"
                  type="email"
                  [(ngModel)]="email"
                  name="email"
                  required
                  placeholder="example@email.com"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                  [class.border-red-400]="emailTouched() && !isValidEmail()"
                  (blur)="emailTouched.set(true)"
                  dir="ltr"
                />
                @if (emailTouched() && !isValidEmail()) {
                  <p class="mt-1 text-xs text-red-500">يرجى إدخال بريد إلكتروني صالح</p>
                }
              </div>

              <button
                type="submit"
                [disabled]="loading() || !isValidEmail()"
                class="w-full py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                @if (loading()) {
                  <div class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                }
                إرسال رابط الاستعادة
              </button>
            </form>
          }

          <!-- Back to Login -->
          <div class="mt-6 text-center">
            <a routerLink="/auth/login" class="text-sm text-emerald-600 hover:text-emerald-700 font-medium transition">
              العودة إلى تسجيل الدخول
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ForgotPasswordComponent {
  email = '';
  loading = signal(false);
  submitted = signal(false);
  error = signal('');
  emailTouched = signal(false);

  constructor(private api: ApiService) {}

  isValidEmail(): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email);
  }

  onSubmit(): void {
    if (!this.isValidEmail()) return;

    this.loading.set(true);
    this.error.set('');

    this.api.post('auth/password/reset/', { email: this.email }).subscribe({
      next: () => {
        this.loading.set(false);
        this.submitted.set(true);
      },
      error: () => {
        this.loading.set(false);
        // Always show success to prevent email enumeration
        this.submitted.set(true);
      },
    });
  }
}
