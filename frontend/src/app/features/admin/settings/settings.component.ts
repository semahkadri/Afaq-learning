import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@core/services/api.service';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8" dir="rtl">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">إعدادات المنصة</h1>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Settings Navigation -->
        <div class="lg:col-span-1">
          <nav class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            @for (section of sections; track section.id) {
              <button (click)="activeSection.set(section.id)"
                      class="w-full flex items-center gap-3 px-6 py-4 text-right transition-colors border-b border-gray-50 last:border-0"
                      [class.bg-blue-50]="activeSection() === section.id"
                      [class.text-blue-600]="activeSection() === section.id"
                      [class.text-gray-700]="activeSection() !== section.id"
                      [class.hover:bg-gray-50]="activeSection() !== section.id">
                <span class="text-xl">{{ section.icon }}</span>
                <span class="font-medium text-sm">{{ section.label }}</span>
              </button>
            }
          </nav>
        </div>

        <!-- Settings Content -->
        <div class="lg:col-span-2">
          @if (activeSection() === 'general') {
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 class="text-lg font-semibold text-gray-900 mb-6">الإعدادات العامة</h2>
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">اسم المنصة</label>
                  <input type="text" [(ngModel)]="platformName" class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">وصف المنصة</label>
                  <textarea [(ngModel)]="platformDesc" rows="3" class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"></textarea>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني للدعم</label>
                  <input type="email" [(ngModel)]="supportEmail" class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
                <button (click)="saveSettings()" class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors">
                  حفظ التغييرات
                </button>
              </div>
            </div>
          }

          @if (activeSection() === 'payment') {
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 class="text-lg font-semibold text-gray-900 mb-6">إعدادات الدفع</h2>
              <div class="space-y-6">
                @for (gateway of paymentGateways; track gateway.id) {
                  <div class="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div>
                      <h3 class="font-semibold text-gray-900">{{ gateway.name }}</h3>
                      <p class="text-sm text-gray-500">{{ gateway.description }}</p>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" [checked]="gateway.enabled" class="sr-only peer" (change)="gateway.enabled = !gateway.enabled">
                      <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full"></div>
                    </label>
                  </div>
                }
              </div>
            </div>
          }

          @if (activeSection() === 'email') {
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 class="text-lg font-semibold text-gray-900 mb-6">إعدادات البريد الإلكتروني</h2>
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">SMTP Host</label>
                  <input type="text" value="smtp.gmail.com" class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">البريد المرسل</label>
                  <input type="email" value="noreply@afaq.tn" class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
                <button class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors">
                  حفظ
                </button>
              </div>
            </div>
          }

          @if (activeSection() === 'maintenance') {
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 class="text-lg font-semibold text-gray-900 mb-6">الصيانة</h2>
              <div class="p-4 bg-red-50 border border-red-200 rounded-xl">
                <h3 class="font-semibold text-red-800 mb-2">وضع الصيانة</h3>
                <p class="text-sm text-red-600 mb-4">عند تفعيل وضع الصيانة، لن يتمكن المستخدمون من الوصول إلى المنصة.</p>
                <button class="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm">
                  تفعيل وضع الصيانة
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
