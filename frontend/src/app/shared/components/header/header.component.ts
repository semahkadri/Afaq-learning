import { Component, inject, signal, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { fromEvent, Subscription } from 'rxjs';
import { AuthService } from '@core/auth/auth.service';
import { NotificationService } from '@core/services/notification.service';
import { NotificationBellComponent } from '@shared/components/notification-bell/notification-bell.component';
import { SearchBarComponent } from '@shared/components/search-bar/search-bar.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    TranslateModule,
    NotificationBellComponent,
    SearchBarComponent,
  ],
  template: `
    <header class="bg-white dark:bg-slate-800 shadow-sm dark:shadow-slate-900/30 sticky top-0 z-50 border-b border-gray-100 dark:border-slate-700">
      <div class="container mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16 lg:h-[72px]">

          <!-- Logo -->
          <a routerLink="/" class="flex items-center gap-2 flex-shrink-0">
            <div class="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center shadow-md shadow-teal-200 dark:shadow-teal-900/50">
              <span class="text-white font-bold text-xl">آ</span>
            </div>
            <span class="text-xl font-bold text-gray-900 dark:text-white hidden sm:block">
              <span class="text-teal-600 dark:text-teal-400">AFAQ</span>
            </span>
          </a>

          <!-- Desktop Navigation -->
          <nav class="hidden lg:flex items-center gap-1">
            <a
              routerLink="/"
              routerLinkActive="text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 font-semibold"
              [routerLinkActiveOptions]="{ exact: true }"
              class="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-all duration-200"
            >
              {{ 'NAV.HOME' | translate }}
            </a>
            <a
              routerLink="/courses"
              routerLinkActive="text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 font-semibold"
              class="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-all duration-200"
            >
              {{ 'NAV.COURSES' | translate }}
            </a>
            <a
              routerLink="/blog"
              routerLinkActive="text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 font-semibold"
              class="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-all duration-200"
            >
              {{ 'NAV.BLOG' | translate }}
            </a>
            <a
              routerLink="/live"
              routerLinkActive="text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 font-semibold"
              class="relative px-4 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-all duration-200"
            >
              {{ 'NAV.LIVE_SESSIONS' | translate }}
              <span class="absolute -top-1 -end-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            </a>
          </nav>

          <!-- Desktop Search Bar -->
          <div class="hidden lg:block flex-1 max-w-md mx-6">
            <app-search-bar />
          </div>

          <!-- Right Actions -->
          <div class="flex items-center gap-1 sm:gap-2">

            <!-- Search Toggle (Mobile) -->
            <button
              type="button"
              class="lg:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-all duration-200"
              (click)="toggleMobileSearch()"
              [attr.aria-label]="'BUTTONS.SEARCH' | translate"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </button>

            <!-- Language Switcher -->
            <div class="relative" #langContainer>
              <button
                type="button"
                class="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-all duration-200"
                (click)="toggleLangMenu()"
                [attr.aria-expanded]="langMenuOpen()"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/>
                </svg>
                {{ currentLangLabel() }}
              </button>

              @if (langMenuOpen()) {
                <div class="absolute top-full end-0 mt-1 w-36 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl shadow-lg dark:shadow-slate-900/30 overflow-hidden z-50">
                  @for (lang of languages; track lang.code) {
                    <button
                      type="button"
                      class="flex items-center gap-3 w-full px-4 py-2.5 text-sm transition-colors duration-150 text-start"
                      [class.bg-teal-50]="currentLang() === lang.code"
                      [class.dark:bg-teal-900/20]="currentLang() === lang.code"
                      [class.text-teal-600]="currentLang() === lang.code"
                      [class.dark:text-teal-400]="currentLang() === lang.code"
                      [class.text-gray-700]="currentLang() !== lang.code"
                      [class.dark:text-gray-300]="currentLang() !== lang.code"
                      [class.hover:bg-gray-50]="currentLang() !== lang.code"
                      [class.dark:hover:bg-slate-700]="currentLang() !== lang.code"
                      (click)="switchLanguage(lang.code)"
                    >
                      <span class="text-base">{{ lang.flag }}</span>
                      <span class="font-medium">{{ lang.label }}</span>
                    </button>
                  }
                </div>
              }
            </div>

            @if (auth.authenticated()) {
              <!-- Notification Bell -->
              <app-notification-bell />

              <!-- User Avatar Dropdown -->
              <div class="relative" #userMenuContainer>
                <button
                  type="button"
                  class="flex items-center gap-2 p-1 sm:p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-all duration-200"
                  (click)="toggleUserMenu()"
                  [attr.aria-expanded]="userMenuOpen()"
                >
                  @if (auth.user()?.avatar) {
                    <img
                      [src]="auth.user()!.avatar!"
                      [alt]="auth.user()!.first_name"
                      class="w-8 h-8 rounded-full object-cover ring-2 ring-teal-100 dark:ring-teal-900"
                    />
                  } @else {
                    <div class="w-8 h-8 bg-teal-100 dark:bg-teal-900/50 rounded-full flex items-center justify-center ring-2 ring-teal-50 dark:ring-teal-900/30">
                      <span class="text-teal-600 dark:text-teal-400 font-semibold text-sm">
                        {{ auth.user()?.first_name?.charAt(0) || '' }}
                      </span>
                    </div>
                  }
                  <span class="hidden md:block text-sm font-medium text-gray-700 dark:text-gray-300 max-w-[100px] truncate">
                    {{ auth.user()?.first_name }}
                  </span>
                  <svg class="hidden md:block w-4 h-4 text-gray-400 dark:text-gray-500 transition-transform duration-200" [class.rotate-180]="userMenuOpen()" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                  </svg>
                </button>

                @if (userMenuOpen()) {
                  <div class="absolute top-full end-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-xl shadow-xl dark:shadow-slate-900/30 border border-gray-200 dark:border-slate-600 py-2 z-50">
                    <!-- User Info Header -->
                    <div class="px-4 py-3 border-b border-gray-100 dark:border-slate-700">
                      <p class="text-sm font-semibold text-gray-900 dark:text-white">
                        {{ auth.user()?.first_name }} {{ auth.user()?.last_name }}
                      </p>
                      <p class="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                        {{ auth.user()?.email }}
                      </p>
                    </div>

                    <!-- Menu Items -->
                    <div class="py-1">
                      <a
                        routerLink="/dashboard"
                        (click)="closeUserMenu()"
                        class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                      >
                        <svg class="w-4.5 h-4.5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
                        </svg>
                        {{ 'NAV.DASHBOARD' | translate }}
                      </a>
                      <a
                        routerLink="/student/my-courses"
                        (click)="closeUserMenu()"
                        class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                      >
                        <svg class="w-4.5 h-4.5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
                        </svg>
                        {{ 'NAV.MY_COURSES' | translate }}
                      </a>
                      <a
                        routerLink="/student/certificates"
                        (click)="closeUserMenu()"
                        class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                      >
                        <svg class="w-4.5 h-4.5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
                        </svg>
                        {{ 'NAV.CERTIFICATES' | translate }}
                      </a>
                      <a
                        routerLink="/student/settings"
                        (click)="closeUserMenu()"
                        class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                      >
                        <svg class="w-4.5 h-4.5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                        </svg>
                        {{ 'NAV.SETTINGS' | translate }}
                      </a>
                    </div>

                    <!-- Logout -->
                    <div class="border-t border-gray-100 dark:border-slate-700 pt-1">
                      <button
                        type="button"
                        (click)="logout()"
                        class="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                        </svg>
                        {{ 'AUTH.LOGOUT' | translate }}
                      </button>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <!-- Login/Register Buttons -->
              <a
                routerLink="/auth/login"
                class="hidden sm:inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-slate-600 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-all duration-200"
              >
                {{ 'AUTH.LOGIN' | translate }}
              </a>
              <a
                routerLink="/auth/register"
                class="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-sm shadow-teal-200 dark:shadow-teal-900/40 transition-all duration-200"
              >
                {{ 'AUTH.REGISTER' | translate }}
              </a>
            }

            <!-- Mobile Hamburger Menu -->
            <button
              type="button"
              class="lg:hidden p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-all duration-200"
              (click)="toggleMobileMenu()"
              [attr.aria-expanded]="mobileMenuOpen()"
              [attr.aria-label]="'NAV.MAIN_MENU' | translate"
            >
              @if (mobileMenuOpen()) {
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              } @else {
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
                </svg>
              }
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile Search (collapsible) -->
      @if (mobileSearchOpen()) {
        <div class="lg:hidden border-t border-gray-100 dark:border-slate-700 px-4 py-3 bg-gray-50 dark:bg-slate-900/50">
          <app-search-bar />
        </div>
      }

      <!-- Mobile Menu -->
      @if (mobileMenuOpen()) {
        <div class="lg:hidden border-t border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg">
          <nav class="container mx-auto px-4 py-4 flex flex-col gap-1">
            <a
              routerLink="/"
              routerLinkActive="text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 font-semibold"
              [routerLinkActiveOptions]="{ exact: true }"
              class="flex items-center gap-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-xl font-medium transition-colors"
              (click)="closeMobileMenu()"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
              </svg>
              {{ 'NAV.HOME' | translate }}
            </a>
            <a
              routerLink="/courses"
              routerLinkActive="text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 font-semibold"
              class="flex items-center gap-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-xl font-medium transition-colors"
              (click)="closeMobileMenu()"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
              </svg>
              {{ 'NAV.COURSES' | translate }}
            </a>
            <a
              routerLink="/blog"
              routerLinkActive="text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 font-semibold"
              class="flex items-center gap-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-xl font-medium transition-colors"
              (click)="closeMobileMenu()"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/>
              </svg>
              {{ 'NAV.BLOG' | translate }}
            </a>
            <a
              routerLink="/live"
              routerLinkActive="text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 font-semibold"
              class="flex items-center gap-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-xl font-medium transition-colors"
              (click)="closeMobileMenu()"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
              </svg>
              {{ 'NAV.LIVE_SESSIONS' | translate }}
            </a>

            @if (!auth.authenticated()) {
              <div class="flex flex-col gap-2 pt-4 mt-2 border-t border-gray-100 dark:border-slate-700">
                <a
                  routerLink="/auth/login"
                  class="flex items-center justify-center px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-slate-600 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                  (click)="closeMobileMenu()"
                >
                  {{ 'AUTH.LOGIN' | translate }}
                </a>
                <a
                  routerLink="/auth/register"
                  class="flex items-center justify-center px-4 py-3 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-colors"
                  (click)="closeMobileMenu()"
                >
                  {{ 'AUTH.REGISTER' | translate }}
                </a>
              </div>
            }
          </nav>
        </div>
      }
    </header>
  `,
})
export class HeaderComponent implements OnInit, OnDestroy {
  @ViewChild('langContainer') langContainer!: ElementRef;
  @ViewChild('userMenuContainer') userMenuContainer!: ElementRef;

  auth = inject(AuthService);
  notifications = inject(NotificationService);
  private translate = inject(TranslateService);

  mobileMenuOpen = signal(false);
  mobileSearchOpen = signal(false);
  userMenuOpen = signal(false);
  langMenuOpen = signal(false);
  currentLang = signal<string>('ar');

  languages = [
    { code: 'ar', label: 'العربية', flag: '🇹🇳' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
  ];

  private subscriptions: Subscription[] = [];

  currentLangLabel = () => {
    const lang = this.languages.find((l) => l.code === this.currentLang());
    return lang?.code.toUpperCase() || 'AR';
  };

  ngOnInit(): void {
    this.currentLang.set(this.translate.currentLang || this.translate.defaultLang || 'ar');

    const langSub = this.translate.onLangChange.subscribe((event) => {
      this.currentLang.set(event.lang);
      this.updateDocumentDirection(event.lang);
    });
    this.subscriptions.push(langSub);

    const clickSub = fromEvent<MouseEvent>(document, 'click').subscribe((event) => {
      const target = event.target as HTMLElement;
      if (this.langContainer && !this.langContainer.nativeElement.contains(target)) {
        this.langMenuOpen.set(false);
      }
      if (this.userMenuContainer && !this.userMenuContainer.nativeElement.contains(target)) {
        this.userMenuOpen.set(false);
      }
    });
    this.subscriptions.push(clickSub);

    this.updateDocumentDirection(this.currentLang());
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  switchLanguage(langCode: string): void {
    this.translate.use(langCode);
    this.langMenuOpen.set(false);
    try {
      localStorage.setItem('lang', langCode);
    } catch {
      // Storage may be unavailable
    }
  }

  toggleLangMenu(): void {
    this.langMenuOpen.update((v) => !v);
    this.userMenuOpen.set(false);
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update((v) => !v);
    this.langMenuOpen.set(false);
  }

  closeUserMenu(): void {
    this.userMenuOpen.set(false);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
    if (this.mobileMenuOpen()) {
      this.mobileSearchOpen.set(false);
    }
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  toggleMobileSearch(): void {
    this.mobileSearchOpen.update((v) => !v);
    if (this.mobileSearchOpen()) {
      this.mobileMenuOpen.set(false);
    }
  }

  logout(): void {
    this.closeUserMenu();
    this.closeMobileMenu();
    this.auth.logout();
  }

  private updateDocumentDirection(lang: string): void {
    const isRtl = ['ar', 'he', 'fa', 'ur'].includes(lang);
    document.documentElement.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
  }
}
