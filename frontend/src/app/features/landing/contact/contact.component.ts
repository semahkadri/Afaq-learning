import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <div dir="rtl">
      <!-- Hero -->
      <section class="bg-gradient-to-bl from-emerald-700 to-teal-800 text-white py-16">
        <div class="container mx-auto px-4 text-center">
          <h1 class="text-4xl font-bold mb-3">{{ 'CONTACT.HERO_TITLE' | translate }}</h1>
          <p class="text-emerald-100 max-w-xl mx-auto">{{ 'CONTACT.HERO_SUBTITLE' | translate }}</p>
        </div>
      </section>

      <section class="py-16 bg-gray-50 dark:bg-slate-900">
        <div class="container mx-auto px-4">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            <!-- Contact Form -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-8">
              <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6">{{ 'CONTACT.FORM_TITLE' | translate }}</h2>

              @if (success()) {
                <div class="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4 mb-6">
                  <div class="flex items-center gap-2">
                    <svg class="h-5 w-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <p class="text-sm text-emerald-700 dark:text-emerald-300">{{ 'CONTACT.SUCCESS_MSG' | translate }}</p>
                  </div>
                </div>
              }

              @if (error()) {
                <div class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
                  <p class="text-sm text-red-700 dark:text-red-300">{{ 'CONTACT.ERROR_MSG' | translate }}</p>
                </div>
              }

              <form (ngSubmit)="onSubmit()" class="space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'CONTACT.LABEL_NAME' | translate }}</label>
                    <input
                      type="text"
                      [(ngModel)]="form.name"
                      name="name"
                      required
                      [placeholder]="'CONTACT.PLACEHOLDER_NAME' | translate"
                      class="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'CONTACT.LABEL_EMAIL' | translate }}</label>
                    <input
                      type="email"
                      [(ngModel)]="form.email"
                      name="email"
                      required
                      placeholder="example@email.com"
                      class="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      dir="ltr"
                    />
                  </div>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'CONTACT.LABEL_SUBJECT' | translate }}</label>
                  <input
                    type="text"
                    [(ngModel)]="form.subject"
                    name="subject"
                    required
                    [placeholder]="'CONTACT.PLACEHOLDER_SUBJECT' | translate"
                    class="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'CONTACT.LABEL_MESSAGE' | translate }}</label>
                  <textarea
                    [(ngModel)]="form.message"
                    name="message"
                    required
                    rows="5"
                    [placeholder]="'CONTACT.PLACEHOLDER_MESSAGE' | translate"
                    class="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  [disabled]="loading()"
                  class="w-full py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  @if (loading()) {
                    <div class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  }
                  {{ 'CONTACT.SUBMIT_BTN' | translate }}
                </button>
              </form>
            </div>

            <!-- Contact Info -->
            <div class="space-y-6">
              <!-- Info Cards -->
              <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-8">
                <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6">{{ 'CONTACT.INFO_TITLE' | translate }}</h2>
                <div class="space-y-5">
                  <div class="flex items-start gap-4">
                    <div class="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center shrink-0">
                      <svg class="h-5 w-5 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"/>
                      </svg>
                    </div>
                    <div>
                      <p class="font-medium text-gray-900 dark:text-white text-sm">{{ 'CONTACT.INFO_EMAIL' | translate }}</p>
                      <a href="mailto:contact@afaq.tn" class="text-sm text-emerald-600 dark:text-emerald-400 hover:underline" dir="ltr">contact&#64;afaq.tn</a>
                    </div>
                  </div>
                  <div class="flex items-start gap-4">
                    <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center shrink-0">
                      <svg class="h-5 w-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"/>
                      </svg>
                    </div>
                    <div>
                      <p class="font-medium text-gray-900 dark:text-white text-sm">{{ 'CONTACT.INFO_PHONE' | translate }}</p>
                      <a href="tel:+21671000000" class="text-sm text-gray-600 dark:text-gray-400" dir="ltr">+216 71 000 000</a>
                    </div>
                  </div>
                  <div class="flex items-start gap-4">
                    <div class="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center shrink-0">
                      <svg class="h-5 w-5 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/>
                      </svg>
                    </div>
                    <div>
                      <p class="font-medium text-gray-900 dark:text-white text-sm">{{ 'CONTACT.INFO_ADDRESS' | translate }}</p>
                      <p class="text-sm text-gray-600 dark:text-gray-400">{{ 'CONTACT.ADDRESS_VALUE' | translate }}</p>
                    </div>
                  </div>
                </div>

                <!-- Social Media -->
                <div class="mt-8 pt-6 border-t border-gray-100 dark:border-slate-700">
                  <p class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">{{ 'CONTACT.FOLLOW_US' | translate }}</p>
                  <div class="flex gap-3">
                    <a href="https://facebook.com/afaq" target="_blank"
                      class="w-10 h-10 bg-gray-100 dark:bg-slate-700 rounded-lg flex items-center justify-center hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 text-gray-500 dark:text-gray-400 transition">
                      <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                      </svg>
                    </a>
                    <a href="https://twitter.com/afaq" target="_blank"
                      class="w-10 h-10 bg-gray-100 dark:bg-slate-700 rounded-lg flex items-center justify-center hover:bg-sky-100 dark:hover:bg-sky-900/30 hover:text-sky-500 dark:hover:text-sky-400 text-gray-500 dark:text-gray-400 transition">
                      <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                    </a>
                    <a href="https://instagram.com/afaq" target="_blank"
                      class="w-10 h-10 bg-gray-100 dark:bg-slate-700 rounded-lg flex items-center justify-center hover:bg-pink-100 dark:hover:bg-pink-900/30 hover:text-pink-500 dark:hover:text-pink-400 text-gray-500 dark:text-gray-400 transition">
                      <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                      </svg>
                    </a>
                    <a href="https://linkedin.com/company/afaq" target="_blank"
                      class="w-10 h-10 bg-gray-100 dark:bg-slate-700 rounded-lg flex items-center justify-center hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-400 text-gray-500 dark:text-gray-400 transition">
                      <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                    </a>
                  </div>
                </div>
              </div>

              <!-- Map Placeholder -->
              <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 overflow-hidden">
                <div class="bg-gray-200 dark:bg-slate-700 h-64 flex items-center justify-center">
                  <div class="text-center">
                    <svg class="h-10 w-10 text-gray-400 dark:text-gray-500 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z"/>
                    </svg>
                    <p class="text-sm text-gray-500 dark:text-gray-400">{{ 'CONTACT.MAP_LABEL' | translate }}</p>
                    <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">{{ 'CONTACT.MAP_STREET' | translate }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class ContactComponent {
  form = { name: '', email: '', subject: '', message: '' };
  loading = signal(false);
  success = signal(false);
  error = signal(false);

  constructor(private api: ApiService) {}

  onSubmit(): void {
    if (!this.form.name || !this.form.email || !this.form.subject || !this.form.message) return;

    this.loading.set(true);
    this.success.set(false);
    this.error.set(false);

    this.api.post('contact/', this.form).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
        this.form = { name: '', email: '', subject: '', message: '' };
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }
}
