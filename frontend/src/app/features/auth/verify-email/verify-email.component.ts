import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center py-12 px-4" dir="rtl">
      <div class="w-full max-w-md">
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-8 text-center">

          <!-- Loading -->
          @if (loading()) {
            <div class="py-8">
              <div class="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent mx-auto mb-4"></div>
              <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">{{ 'AUTH.VERIFYING' | translate }}</h2>
              <p class="text-sm text-gray-500 dark:text-gray-400">{{ 'AUTH.VERIFYING_DESC' | translate }}</p>
            </div>
          }

          <!-- Success -->
          @if (!loading() && success()) {
            <div class="py-8">
              <div class="mx-auto w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-4">
                <svg class="h-8 w-8 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.5 12.75l6 6 9-13.5"/>
                </svg>
              </div>
              <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-2">{{ 'AUTH.EMAIL_CONFIRMED' | translate }}</h2>
              <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">
                {{ 'AUTH.EMAIL_CONFIRMED_DESC' | translate }}
              </p>
              <a
                routerLink="/auth/login"
                class="inline-block bg-emerald-600 dark:bg-emerald-700 text-white px-8 py-3 rounded-lg font-medium hover:bg-emerald-700 dark:hover:bg-emerald-600 transition"
              >
                {{ 'AUTH.LOGIN' | translate }}
              </a>
            </div>
          }

          <!-- Failure -->
          @if (!loading() && !success() && error()) {
            <div class="py-8">
              <div class="mx-auto w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
                <svg class="h-8 w-8 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </div>
              <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-2">{{ 'AUTH.VERIFICATION_FAILED' | translate }}</h2>
              <p class="text-sm text-gray-500 dark:text-gray-400 mb-2">{{ error() }}</p>
              <p class="text-sm text-gray-400 dark:text-gray-500 mb-6">
                {{ 'AUTH.LINK_EXPIRED_DESC' | translate }}
              </p>
              <div class="flex flex-col gap-3">
                <button
                  (click)="resendVerification()"
                  [disabled]="resending()"
                  class="w-full py-3 bg-emerald-600 dark:bg-emerald-700 text-white rounded-lg font-medium hover:bg-emerald-700 dark:hover:bg-emerald-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  @if (resending()) {
                    <div class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  }
                  {{ 'AUTH.RESEND_LINK' | translate }}
                </button>
                <a
                  routerLink="/auth/login"
                  class="w-full py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition text-center"
                >
                  {{ 'AUTH.BACK_TO_LOGIN' | translate }}
                </a>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class VerifyEmailComponent implements OnInit {
  loading = signal(true);
  success = signal(false);
  error = signal('');
  resending = signal(false);

  private uid = '';
  private token = '';

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.uid = params['uid'] || '';
      this.token = params['token'] || '';

      if (!this.uid || !this.token) {
        this.loading.set(false);
        this.error.set('رابط التحقق غير صالح. تأكد من استخدام الرابط الكامل المرسل إلى بريدك الإلكتروني.');
        return;
      }

      this.verifyEmail();
    });
  }

  private verifyEmail(): void {
    this.api.get('auth/verify-email/', { uid: this.uid, token: this.token }).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.detail || 'حدث خطأ أثناء التحقق من البريد الإلكتروني.');
      },
    });
  }

  resendVerification(): void {
    this.resending.set(true);
    this.api.post('auth/verify-email/resend/', { uid: this.uid }).subscribe({
      next: () => {
        this.resending.set(false);
        this.error.set('');
        this.success.set(true);
      },
      error: () => {
        this.resending.set(false);
      },
    });
  }
}
