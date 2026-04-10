import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8" dir="rtl">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">{{ 'ADMIN.SETTINGS.TITLE' | translate }}</h1>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Settings Navigation -->
        <div class="lg:col-span-1">
          <nav class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 overflow-hidden">
            @for (section of sections; track section.id) {
              <button (click)="activeSection.set(section.id)"
                      class="w-full flex items-center gap-3 px-6 py-4 text-right transition-colors border-b border-gray-50 dark:border-slate-700 last:border-0"
                      [class.bg-blue-50]="activeSection() === section.id"
                      [class.dark:bg-blue-900\/20]="activeSection() === section.id"
                      [class.text-blue-600]="activeSection() === section.id"
                      [class.dark:text-blue-400]="activeSection() === section.id"
                      [class.text-gray-700]="activeSection() !== section.id"
                      [class.dark:text-gray-300]="activeSection() !== section.id"
                      [class.hover:bg-gray-50]="activeSection() !== section.id"
                      [class.dark:hover:bg-slate-700]="activeSection() !== section.id">
                <span class="text-xl">{{ section.icon }}</span>
                <span class="font-medium text-sm">{{ section.label }}</span>
              </button>
            }
          </nav>
        </div>

        <!-- Settings Content -->
        <div class="lg:col-span-2">
          @if (activeSection() === 'general') {
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6">
              <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">{{ 'ADMIN.SETTINGS.GENERAL' | translate }}</h2>
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'ADMIN.SETTINGS.PLATFORM_NAME' | translate }}</label>
                  <input type="text" [(ngModel)]="platformName" class="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'ADMIN.SETTINGS.PLATFORM_DESC' | translate }}</label>
                  <textarea [(ngModel)]="platformDesc" rows="3" class="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"></textarea>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'ADMIN.SETTINGS.SUPPORT_EMAIL' | translate }}</label>
                  <input type="email" [(ngModel)]="supportEmail" class="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
                <button (click)="saveSettings()" class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors">
                  {{ 'SETTINGS.SAVE_CHANGES' | translate }}
                </button>
              </div>
            </div>
          }

          @if (activeSection() === 'payment') {
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6">
              <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">{{ 'ADMIN.SETTINGS.PAYMENT' | translate }}</h2>
              <div class="space-y-6">
                @for (gateway of paymentGateways; track gateway.id) {
                  <div class="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-900 rounded-xl">
                    <div>
                      <h3 class="font-semibold text-gray-900 dark:text-white">{{ gateway.name }}</h3>
                      <p class="text-sm text-gray-500 dark:text-gray-400">{{ gateway.description }}</p>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" [checked]="gateway.enabled" class="sr-only peer" (change)="gateway.enabled = !gateway.enabled">
                      <div class="w-11 h-6 bg-gray-200 dark:bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full"></div>
                    </label>
                  </div>
                }
              </div>
            </div>
          }

          @if (activeSection() === 'email') {
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6">
              <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">{{ 'ADMIN.SETTINGS.EMAIL' | translate }}</h2>
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SMTP Host</label>
                  <input type="text" value="smtp.gmail.com" class="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'ADMIN.SETTINGS.SENDER_EMAIL' | translate }}</label>
                  <input type="email" value="noreply@afaq.tn" class="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
                <button class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors">
                  {{ 'COMMON.SAVE' | translate }}
                </button>
              </div>
            </div>
          }

          @if (activeSection() === 'maintenance') {
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6">
              <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">{{ 'ADMIN.SETTINGS.MAINTENANCE' | translate }}</h2>
              <div class="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                <h3 class="font-semibold text-red-800 dark:text-red-400 mb-2">{{ 'ADMIN.SETTINGS.MAINTENANCE_MODE' | translate }}</h3>
                <p class="text-sm text-red-600 dark:text-red-400 mb-4">{{ 'ADMIN.SETTINGS.MAINTENANCE_DESC' | translate }}</p>
                <button class="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm">
                  {{ 'ADMIN.SETTINGS.ENABLE_MAINTENANCE' | translate }}
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class AdminSettingsComponent implements OnInit {
  activeSection = signal('general');
  platformName = 'AFAQ';
  platformDesc = 'المنصة التعليمية الرائدة في تونس';
  supportEmail = 'support@afaq.tn';

  sections = [
    { id: 'general', label: 'عام', icon: '⚙️' },
    { id: 'payment', label: 'الدفع', icon: '💳' },
    { id: 'email', label: 'البريد', icon: '📧' },
    { id: 'maintenance', label: 'الصيانة', icon: '🔧' },
  ];

  paymentGateways = [
    { id: 'stripe', name: 'Stripe', description: 'بطاقات بنكية دولية', enabled: true },
    { id: 'flouci', name: 'Flouci', description: 'دفع محلي تونسي', enabled: true },
    { id: 'konnect', name: 'Konnect', description: 'بطاقات بنكية و e-Dinar', enabled: true },
    { id: 'bank', name: 'تحويل بنكي', description: 'تحويل مصرفي مباشر', enabled: false },
  ];

  constructor(private api: ApiService) {}

  ngOnInit(): void {}

  saveSettings(): void {
    // Save settings via API
  }
}
