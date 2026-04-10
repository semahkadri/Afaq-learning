import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@core/services/api.service';

interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  used_count: number;
  max_uses: number;
  valid_from: string;
  valid_to: string;
  is_active: boolean;
}

@Component({
  selector: 'app-admin-coupons',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mx-auto px-4 py-8" dir="rtl">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-2xl font-bold text-gray-900">إدارة القسائم</h1>
        <button (click)="showModal.set(true)"
          class="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">
          + إنشاء قسيمة
        </button>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 text-gray-600">
            <tr>
              <th class="px-4 py-3 text-right font-medium">الكود</th>
              <th class="px-4 py-3 text-right font-medium">النوع</th>
              <th class="px-4 py-3 text-right font-medium">القيمة</th>
              <th class="px-4 py-3 text-right font-medium">الاستخدام</th>
              <th class="px-4 py-3 text-right font-medium">الصلاحية</th>
              <th class="px-4 py-3 text-right font-medium">الحالة</th>
              <th class="px-4 py-3 text-right font-medium">إجراءات</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            @for (coupon of coupons(); track coupon.id) {
              <tr class="hover:bg-gray-50 transition">
                <td class="px-4 py-3 font-mono font-semibold text-blue-600">{{ coupon.code }}</td>
                <td class="px-4 py-3">
                  <span class="px-2.5 py-1 rounded-full text-xs font-medium"
                    [ngClass]="coupon.type === 'percentage' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'">
                    {{ coupon.type === 'percentage' ? 'نسبة مئوية' : 'مبلغ ثابت' }}
                  </span>
                </td>
                <td class="px-4 py-3 font-semibold text-gray-900">
                  {{ coupon.type === 'percentage' ? coupon.value + '%' : coupon.value + ' د.ت' }}
                </td>
                <td class="px-4 py-3 text-gray-600">
                  <span class="font-medium">{{ coupon.used_count }}</span> / {{ coupon.max_uses }}
                </td>
                <td class="px-4 py-3 text-gray-600 text-xs">
                  <div>من: {{ coupon.valid_from | date:'yyyy/MM/dd' }}</div>
                  <div>إلى: {{ coupon.valid_to | date:'yyyy/MM/dd' }}</div>
                </td>
                <td class="px-4 py-3">
                  <span class="px-2.5 py-1 rounded-full text-xs font-medium"
                    [ngClass]="coupon.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
                    {{ coupon.is_active ? 'مفعّلة' : 'معطّلة' }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <button (click)="toggleActive(coupon)"
                    class="px-3 py-1.5 rounded-lg text-xs font-medium transition"
                    [ngClass]="coupon.is_active
                      ? 'bg-red-50 text-red-600 hover:bg-red-100'
                      : 'bg-green-50 text-green-600 hover:bg-green-100'">
                    {{ coupon.is_active ? 'تعطيل' : 'تفعيل' }}
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Create Modal -->
      @if (showModal()) {
        <div class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" (click)="showModal.set(false)">
          <div class="bg-white rounded-2xl shadow-xl w-full max-w-md p-6" dir="rtl" (click)="$event.stopPropagation()">
            <h2 class="text-lg font-bold text-gray-900 mb-5">إنشاء قسيمة جديدة</h2>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">الكود</label>
                <input type="text" [(ngModel)]="newCoupon.code" placeholder="مثال: SUMMER25"
                  class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">النوع</label>
                  <select [(ngModel)]="newCoupon.type"
                    class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
                    <option value="percentage">نسبة مئوية</option>
                    <option value="fixed">مبلغ ثابت</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">القيمة</label>
                  <input type="number" [(ngModel)]="newCoupon.value"
                    class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">الحد الأقصى للاستخدام</label>
                <input type="number" [(ngModel)]="newCoupon.max_uses"
                  class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">من تاريخ</label>
                  <input type="date" [(ngModel)]="newCoupon.valid_from"
                    class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">إلى تاريخ</label>
                  <input type="date" [(ngModel)]="newCoupon.valid_to"
                    class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                </div>
              </div>
              <div class="flex gap-3 pt-2">
                <button (click)="createCoupon()"
                  class="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">إنشاء</button>
                <button (click)="showModal.set(false)"
                  class="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition">إلغاء</button>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class AdminCouponsComponent implements OnInit {
  coupons = signal<Coupon[]>([]);
  showModal = signal(false);
  newCoupon = { code: '', type: 'percentage' as const, value: 0, max_uses: 100, valid_from: '', valid_to: '' };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadCoupons();
  }

  loadCoupons(): void {
    this.api.get<Coupon[]>('admin/coupons/').subscribe({
      next: (res) => this.coupons.set(Array.isArray(res) ? res : (res as any).results || []),
    });
  }

  toggleActive(coupon: Coupon): void {
    this.api.patch(`admin/coupons/${coupon.id}/`, { is_active: !coupon.is_active }).subscribe({
      next: () => { coupon.is_active = !coupon.is_active; },
    });
  }

  createCoupon(): void {
    this.api.post<Coupon>('admin/coupons/', this.newCoupon).subscribe({
      next: (created) => {
        this.coupons.update(list => [created, ...list]);
        this.showModal.set(false);
        this.newCoupon = { code: '', type: 'percentage', value: 0, max_uses: 100, valid_from: '', valid_to: '' };
      },
    });
  }
}
