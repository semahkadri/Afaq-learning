import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';
import { AuthService } from '@core/auth/auth.service';

@Component({
  selector: 'app-student-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <div class="container mx-auto max-w-3xl px-4 py-8" dir="rtl">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-8">{{ 'SETTINGS.TITLE' | translate }}</h1>

      <!-- Profile Section -->
      <section class="bg-white dark:bg-slate-800 rounded-xl shadow-sm dark:shadow-slate-900/30 border border-gray-200 dark:border-slate-700 p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-5">{{ 'SETTINGS.PROFILE' | translate }}</h2>
        <div class="space-y-4">
          <div class="flex items-center gap-4 mb-4">
            <img [src]="profile().avatar || 'assets/default-avatar.png'" alt="الصورة الشخصية"
              class="w-16 h-16 rounded-full object-cover bg-gray-200 dark:bg-slate-700" />
            <div>
              <label class="px-4 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-sm font-medium cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/50 transition">
                {{ 'SETTINGS.CHANGE_PHOTO' | translate }}
                <input type="file" accept="image/*" class="hidden" (change)="uploadAvatar($event)" />
              </label>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'SETTINGS.FIRST_NAME' | translate }}</label>
              <input type="text" [(ngModel)]="profile().first_name"
                class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'SETTINGS.LAST_NAME' | translate }}</label>
              <input type="text" [(ngModel)]="profile().last_name"
                class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'SETTINGS.PHONE' | translate }}</label>
            <input type="tel" [(ngModel)]="profile().phone" placeholder="+216"
              class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'SETTINGS.BIO' | translate }}</label>
            <textarea [(ngModel)]="profile().bio" rows="3" [placeholder]="'SETTINGS.BIO_PLACEHOLDER' | translate"
              class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"></textarea>
          </div>
          <button (click)="saveProfile()"
            class="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">
            {{ saving() ? ('SETTINGS.SAVING' | translate) : ('SETTINGS.SAVE_CHANGES' | translate) }}
          </button>
        </div>
      </section>

      <!-- Password Section -->
      <section class="bg-white dark:bg-slate-800 rounded-xl shadow-sm dark:shadow-slate-900/30 border border-gray-200 dark:border-slate-700 p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-5">{{ 'SETTINGS.CHANGE_PASSWORD' | translate }}</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'SETTINGS.CURRENT_PASSWORD' | translate }}</label>
            <input type="password" [(ngModel)]="passwords.current"
              class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'SETTINGS.NEW_PASSWORD' | translate }}</label>
            <input type="password" [(ngModel)]="passwords.new_password"
              class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'SETTINGS.CONFIRM_PASSWORD' | translate }}</label>
            <input type="password" [(ngModel)]="passwords.confirm"
              class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
          </div>
          @if (passwordError()) {
            <p class="text-red-600 dark:text-red-400 text-sm">{{ passwordError() }}</p>
          }
          <button (click)="changePassword()"
            class="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">{{ 'SETTINGS.UPDATE_PASSWORD' | translate }}</button>
        </div>
      </section>

      <!-- Notification Preferences -->
      <section class="bg-white dark:bg-slate-800 rounded-xl shadow-sm dark:shadow-slate-900/30 border border-gray-200 dark:border-slate-700 p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-5">{{ 'SETTINGS.NOTIFICATIONS' | translate }}</h2>
        <div class="space-y-4">
          @for (pref of notificationPrefs; track pref.key) {
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-700 dark:text-gray-300">{{ pref.label }}</span>
              <button (click)="toggleNotif(pref)" role="switch" [attr.aria-checked]="pref.enabled"
                class="relative w-11 h-6 rounded-full transition-colors"
                [ngClass]="pref.enabled ? 'bg-blue-600' : 'bg-gray-300 dark:bg-slate-600'">
                <span class="absolute top-0.5 rounded-full w-5 h-5 bg-white shadow transition-all"
                  [ngClass]="pref.enabled ? 'left-0.5' : 'left-[22px]'"></span>
              </button>
            </div>
          }
        </div>
      </section>

      <!-- Language -->
      <section class="bg-white dark:bg-slate-800 rounded-xl shadow-sm dark:shadow-slate-900/30 border border-gray-200 dark:border-slate-700 p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-5">{{ 'SETTINGS.LANGUAGE' | translate }}</h2>
        <select [(ngModel)]="selectedLang" (ngModelChange)="saveLang()"
          class="rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
          <option value="ar">العربية</option>
          <option value="fr">Français</option>
          <option value="en">English</option>
        </select>
      </section>

      <!-- Danger Zone -->
      <section class="bg-white dark:bg-slate-800 rounded-xl shadow-sm dark:shadow-slate-900/30 border border-red-200 dark:border-red-800 p-6">
        <h2 class="text-lg font-semibold text-red-600 dark:text-red-400 mb-3">{{ 'SETTINGS.DANGER_ZONE' | translate }}</h2>
        <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">{{ 'SETTINGS.DANGER_DESCRIPTION' | translate }}</p>
        <button (click)="deleteAccount()"
          class="px-6 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition">{{ 'SETTINGS.DELETE_ACCOUNT' | translate }}</button>
      </section>
    </div>
  `,
})
export class StudentSettingsComponent implements OnInit {
  profile = signal<any>({ first_name: '', last_name: '', phone: '', bio: '', avatar: null });
  saving = signal(false);
  passwordError = signal('');
  passwords = { current: '', new_password: '', confirm: '' };
  selectedLang = 'ar';

  notificationPrefs = [
    { key: 'email_new_course', label: 'إشعار بالدورات الجديدة', enabled: true },
    { key: 'email_promotions', label: 'العروض والتخفيضات', enabled: true },
    { key: 'push_messages', label: 'إشعارات الرسائل', enabled: true },
    { key: 'push_live_sessions', label: 'تذكير بالجلسات المباشرة', enabled: true },
  ];

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit(): void {
    this.api.get<any>('users/me/').subscribe({
      next: (user) => {
        this.profile.set(user);
        this.selectedLang = user.language_pref || 'ar';
      },
    });
    this.api.get<any>('users/me/notifications/').subscribe({
      next: (prefs) => {
        this.notificationPrefs.forEach(p => {
          if (prefs[p.key] !== undefined) p.enabled = prefs[p.key];
        });
      },
    });
  }

  saveProfile(): void {
    this.saving.set(true);
    const { first_name, last_name, phone, bio } = this.profile();
    this.api.patch('users/me/', { first_name, last_name, phone, bio }).subscribe({
      next: () => { this.saving.set(false); this.auth.loadProfile(); },
      error: () => this.saving.set(false),
    });
  }

  uploadAvatar(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    this.api.upload<any>('users/me/avatar/', fd).subscribe({
      next: (res) => this.profile.update(p => ({ ...p, avatar: res.avatar })),
    });
  }

  changePassword(): void {
    this.passwordError.set('');
    if (this.passwords.new_password !== this.passwords.confirm) {
      this.passwordError.set('كلمتا المرور غير متطابقتين');
      return;
    }
    if (this.passwords.new_password.length < 8) {
      this.passwordError.set('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
      return;
    }
    this.api.post('auth/password/change/', {
      old_password: this.passwords.current,
      new_password1: this.passwords.new_password,
      new_password2: this.passwords.confirm,
    }).subscribe({
      next: () => {
        this.passwords = { current: '', new_password: '', confirm: '' };
        this.passwordError.set('');
      },
      error: () => this.passwordError.set('كلمة المرور الحالية غير صحيحة'),
    });
  }

  toggleNotif(pref: { key: string; enabled: boolean }): void {
    pref.enabled = !pref.enabled;
    this.api.patch('users/me/notifications/', { [pref.key]: pref.enabled }).subscribe();
  }

  saveLang(): void {
    this.api.patch('users/me/', { language_pref: this.selectedLang }).subscribe();
  }

  deleteAccount(): void {
    if (!confirm('هل أنت متأكد من حذف حسابك نهائيا؟ لا يمكن التراجع عن هذا الإجراء.')) return;
    this.api.delete('users/me/').subscribe({
      next: () => this.auth.logout(),
    });
  }
}
