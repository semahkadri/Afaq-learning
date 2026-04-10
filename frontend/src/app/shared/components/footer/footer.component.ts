import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <footer class="bg-gray-900 dark:bg-slate-950 text-gray-300 pt-16 pb-8" dir="rtl">
      <div class="container mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Top Section -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12 border-b border-gray-800 dark:border-slate-700">
          <!-- Brand -->
          <div class="sm:col-span-2 lg:col-span-1">
            <a routerLink="/" class="inline-flex items-center gap-2 mb-5">
              <div class="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center">
                <span class="text-white font-bold text-lg">آ</span>
              </div>
              <span class="text-xl font-bold text-white">
                <span class="text-teal-400">AFAQ</span>
              </span>
            </a>
            <p class="text-sm text-gray-400 leading-relaxed mb-6 max-w-xs">
              {{ 'FOOTER.ABOUT_DESCRIPTION' | translate }}
            </p>

            <!-- Social Media Icons -->
            <div class="flex items-center gap-3">
              <a
                href="https://facebook.com/afaq"
                target="_blank"
                rel="noopener noreferrer"
                class="w-10 h-10 rounded-full bg-gray-800 dark:bg-slate-800 hover:bg-teal-600 flex items-center justify-center transition-colors duration-200"
                aria-label="Facebook"
              >
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a
                href="https://youtube.com/afaq"
                target="_blank"
                rel="noopener noreferrer"
                class="w-10 h-10 rounded-full bg-gray-800 dark:bg-slate-800 hover:bg-red-600 flex items-center justify-center transition-colors duration-200"
                aria-label="YouTube"
              >
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
              <a
                href="https://instagram.com/afaq"
                target="_blank"
                rel="noopener noreferrer"
                class="w-10 h-10 rounded-full bg-gray-800 dark:bg-slate-800 hover:bg-pink-600 flex items-center justify-center transition-colors duration-200"
                aria-label="Instagram"
              >
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                </svg>
              </a>
              <a
                href="https://linkedin.com/company/afaq"
                target="_blank"
                rel="noopener noreferrer"
                class="w-10 h-10 rounded-full bg-gray-800 dark:bg-slate-800 hover:bg-teal-700 flex items-center justify-center transition-colors duration-200"
                aria-label="LinkedIn"
              >
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </a>
            </div>
          </div>

          <!-- Quick Links -->
          <div>
            <h3 class="text-white font-semibold text-base mb-5">{{ 'FOOTER.QUICK_LINKS' | translate }}</h3>
            <ul class="space-y-3">
              <li>
                <a routerLink="/about" class="text-sm text-gray-400 hover:text-teal-400 transition-colors duration-200">
                  {{ 'FOOTER.ABOUT_US' | translate }}
                </a>
              </li>
              <li>
                <a routerLink="/courses" class="text-sm text-gray-400 hover:text-teal-400 transition-colors duration-200">
                  {{ 'NAV.COURSES' | translate }}
                </a>
              </li>
              <li>
                <a routerLink="/blog" class="text-sm text-gray-400 hover:text-teal-400 transition-colors duration-200">
                  {{ 'NAV.BLOG' | translate }}
                </a>
              </li>
              <li>
                <a routerLink="/contact" class="text-sm text-gray-400 hover:text-teal-400 transition-colors duration-200">
                  {{ 'FOOTER.CONTACT_US' | translate }}
                </a>
              </li>
              <li>
                <a routerLink="/faq" class="text-sm text-gray-400 hover:text-teal-400 transition-colors duration-200">
                  {{ 'NAV.FAQ' | translate }}
                </a>
              </li>
            </ul>
          </div>

          <!-- Legal -->
          <div>
            <h3 class="text-white font-semibold text-base mb-5">{{ 'FOOTER.LEGAL' | translate }}</h3>
            <ul class="space-y-3">
              <li>
                <a routerLink="/privacy" class="text-sm text-gray-400 hover:text-teal-400 transition-colors duration-200">
                  {{ 'FOOTER.PRIVACY' | translate }}
                </a>
              </li>
              <li>
                <a routerLink="/terms" class="text-sm text-gray-400 hover:text-teal-400 transition-colors duration-200">
                  {{ 'FOOTER.TERMS' | translate }}
                </a>
              </li>
              <li>
                <a routerLink="/refund-policy" class="text-sm text-gray-400 hover:text-teal-400 transition-colors duration-200">
                  {{ 'FOOTER.REFUND_POLICY' | translate }}
                </a>
              </li>
              <li>
                <a routerLink="/cookies" class="text-sm text-gray-400 hover:text-teal-400 transition-colors duration-200">
                  {{ 'FOOTER.COOKIES' | translate }}
                </a>
              </li>
            </ul>
          </div>

          <!-- App Downloads -->
          <div>
            <h3 class="text-white font-semibold text-base mb-5">{{ 'FOOTER.DOWNLOAD_APP' | translate }}</h3>
            <div class="space-y-3">
              <!-- Google Play -->
              <a
                href="https://play.google.com/store/apps/details?id=tn.afaq.app"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center gap-3 bg-gray-800 dark:bg-slate-800 hover:bg-gray-700 dark:hover:bg-slate-700 rounded-xl px-4 py-3 transition-colors duration-200"
              >
                <svg class="w-7 h-7 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-1.4l2.834 1.64a1 1 0 010 1.726l-2.834 1.64-2.56-2.56 2.56-2.446zM5.864 2.658L16.8 9.291l-2.302 2.302-8.634-8.935z"/>
                </svg>
                <div>
                  <span class="block text-[10px] text-gray-400 leading-tight">{{ 'FOOTER.AVAILABLE_ON' | translate }}</span>
                  <span class="block text-sm font-semibold text-white leading-tight">Google Play</span>
                </div>
              </a>

              <!-- AppGallery -->
              <a
                href="https://appgallery.huawei.com/app/afaq"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center gap-3 bg-gray-800 dark:bg-slate-800 hover:bg-gray-700 dark:hover:bg-slate-700 rounded-xl px-4 py-3 transition-colors duration-200"
              >
                <svg class="w-7 h-7 flex-shrink-0 text-red-500" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8zm-1-13H9v6h2V7zm4 0h-2v6h2V7zm-2 8H9v2h4v-2z"/>
                </svg>
                <div>
                  <span class="block text-[10px] text-gray-400 leading-tight">{{ 'FOOTER.EXPLORE_ON' | translate }}</span>
                  <span class="block text-sm font-semibold text-white leading-tight">AppGallery</span>
                </div>
              </a>
            </div>
          </div>
        </div>

        <!-- Newsletter -->
        <div class="py-8 border-b border-gray-800 dark:border-slate-700">
          <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 class="text-white font-semibold text-base mb-1">{{ 'FOOTER.NEWSLETTER' | translate }}</h4>
              <p class="text-sm text-gray-400">{{ 'FOOTER.NEWSLETTER_DESC' | translate }}</p>
            </div>
            <div class="flex w-full sm:w-auto">
              <input
                type="email"
                [placeholder]="'FOOTER.NEWSLETTER_PLACEHOLDER' | translate"
                class="flex-1 sm:w-64 px-4 py-2.5 bg-gray-800 dark:bg-slate-800 border border-gray-700 dark:border-slate-600 rounded-s-xl text-white placeholder-gray-500 dark:placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
              <button
                type="button"
                class="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-e-xl transition-colors duration-200 whitespace-nowrap"
              >
                {{ 'FOOTER.SUBSCRIBE' | translate }}
              </button>
            </div>
          </div>
        </div>

        <!-- Bottom Bar -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8">
          <p class="text-sm text-gray-500">
            &copy; {{ currentYear }} {{ 'APP.NAME' | translate }}. {{ 'APP.COPYRIGHT' | translate }}.
          </p>
          <div class="flex items-center gap-1 text-sm text-gray-500">
            <span>{{ 'FOOTER.MADE_WITH' | translate }}</span>
            <svg class="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
            <span>{{ 'FOOTER.IN_TUNISIA' | translate }}</span>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
