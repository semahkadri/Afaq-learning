import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@core/services/api.service';
import { AuthService } from '@core/auth/auth.service';

@Component({
  selector: 'app-student-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mx-auto max-w-3xl px-4 py-8" dir="rtl">
      <h1 class="text-2xl font-bold text-gray-900 mb-8">الإعدادات</h1>

      <!-- Profile Section -->
      <section class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-5">الملف الشخصي</h2>
        <div class="space-y-4">
          <div class="flex items-center gap-4 mb-4">
            <img [src]="profile().avatar || 'assets/default-avatar.png'" alt="الصورة الشخصية"
              class="w-16 h-16 rounded-full object-cover bg-gray-200" />
            <div>
              <label class="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium cursor-pointer hover:bg-blue-100 transition">
                تغيير الصورة
                <input type="file" accept="image/*" class="hidden" (change)="uploadAvatar($event)" />
              </label>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">الاسم الأول</label>
              <input type="text" [(ngModel)]="profile().first_name"
                class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">اسم العائلة</label>
              <input type="text" [(ngModel)]="profile().last_name"
                class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
            <input type="tel" [(ngModel)]="profile().phone" placeholder="+216"
              class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">نبذة عنّي</label>
            <textarea [(ngModel)]="profile().bio" rows="3" placeholder="اكتب نبذة قصيرة عنك..."
              class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"></textarea>
          </div>
          <button (click)="saveProfile()"
            class="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">
            {{ saving() ? 'جاري الحفظ...' : 'حفظ التغييرات' }}
          </button>
        </div>
      </section>

      <!-- Password Section -->
      <section class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-5">تغيير كلمة المرور</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">كلمة المرور الحالية</label>
            <input type="password" [(ngModel)]="passwords.current"
              class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">كلمة المرور الجديدة</label>
            <input type="password" [(ngModel)]="passwords.new_password"
              class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">تأكيد كلمة المرور</label>
            <input type="password" [(ngModel)]="passwords.confirm"
              class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
          </div>
          @if (passwordError()) {
            <p class="text-red-600 text-sm">{{ passwordError() }}</p>
          }
          <button (click)="changePassword()"
            class="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">تحديث كلمة المرور</button>
        </div>
      </section>

      <!-- Notification Preferences -->
      <section class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-5">إعدادات الإشعارات</h2>
        <div class="space-y-4">
          @for (pref of notificationPrefs; track pref.key) {
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-700">{{ pref.label }}</span>
              <button (click)="toggleNotif(pref)" role="switch" [attr.aria-checked]="pref.enabled"
                class="relative w-11 h-6 rounded-full transition-colors"
                [ngClass]="pref.enabled ? 'bg-blue-600' : 'bg-gray-300'">
                <span class="absolute top-0.5 rounded-full w-5 h-5 bg-white shadow transition-all"
                  [ngClass]="pref.enabled ? 'left-0.5' : 'left-[22px]'"></span>
              </button>
            </div>
          }
        </div>
      </section>

      <!-- Language -->
      <section class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-5">اللغة</h2>
        <select [(ngModel)]="selectedLang" (ngModelChange)="saveLang()"
          class="rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
          <option value="ar">العربية</option>
          <option value="fr">Français</option>
          <option value="en">English</option>
        </select>
      </section>

      <!-- Danger Zone -->
      <section class="bg-white rounded-xl shadow-sm border border-red-200 p-6">
        <h2 class="text-lg font-semibold text-red-600 mb-3">منطقة الخطر</h2>
        <p class="text-sm text-gray-600 mb-4">حذف الحساب نهائي ولا يمكن التراجع عنه. ستفقد جميع بياناتك ودوراتك.</p>
        <button (click)="deleteAccount()"
          class="px-6 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition">حذف الحساب</button>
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
