import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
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
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <div class="container mx-auto px-4 py-8" dir="rtl">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ 'ADMIN.COUPONS.TITLE' | translate }}</h1>
        <button (click)="showModal.set(true)"
          class="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">
          + {{ 'ADMIN.COUPONS.CREATE' | translate }}
        </button>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto bg-white dark:bg-slate-800 rounded-xl shadow-sm dark:shadow-slate-900/30 border border-gray-200 dark:border-slate-700">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 dark:bg-slate-900 text-gray-600 dark:text-gray-400">
            <tr>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COUPONS.TABLE.CODE' | translate }}</th>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COUPONS.TABLE.TYPE' | translate }}</th>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COUPONS.TABLE.VALUE' | translate }}</th>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COUPONS.TABLE.USAGE' | translate }}</th>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COUPONS.TABLE.VALIDITY' | translate }}</th>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COUPONS.TABLE.STATUS' | translate }}</th>
              <th class="px-4 py-3 text-right font-medium">{{ 'ADMIN.COUPONS.TABLE.ACTIONS' | translate }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-slate-700">
            @for (coupon of coupons(); track coupon.id) {
              <tr class="hover:bg-gray-50 dark:hover:bg-slate-700 transition">
                <td class="px-4 py-3 font-mono font-semibold text-blue-600 dark:text-blue-400">{{ coupon.code }}</td>
                <td class="px-4 py-3">
                  <span class="px-2.5 py-1 rounded-full text-xs font-medium"
                    [ngClass]="coupon.type === 'percentage' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'">
                    {{ coupon.type === 'percentage' ? ('ADMIN.COUPONS.PERCENTAGE' | translate) : ('ADMIN.COUPONS.FIXED' | translate) }}
                  </span>
                </td>
                <td class="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                  {{ coupon.type === 'percentage' ? coupon.value + '%' : coupon.value + ' ' + ('COMMON.CURRENCY' | translate) }}
                </td>
                <td class="px-4 py-3 text-gray-600 dark:text-gray-400">
                  <span class="font-medium">{{ coupon.used_count }}</span> / {{ coupon.max_uses }}
                </td>
                <td class="px-4 py-3 text-gray-600 dark:text-gray-400 text-xs">
                  <div>{{ 'ADMIN.COUPONS.FROM' | translate }}: {{ coupon.valid_from | date:'yyyy/MM/dd' }}</div>
                  <div>{{ 'ADMIN.COUPONS.TO' | translate }}: {{ coupon.valid_to | date:'yyyy/MM/dd' }}</div>
                </td>
                <td class="px-4 py-3">
                  <span class="px-2.5 py-1 rounded-full text-xs font-medium"
                    [ngClass]="coupon.is_active ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'">
                    {{ coupon.is_active ? ('ADMIN.COUPONS.ENABLED' | translate) : ('ADMIN.COUPONS.DISABLED' | translate) }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <button (click)="toggleActive(coupon)"
                    class="px-3 py-1.5 rounded-lg text-xs font-medium transition"
                    [ngClass]="coupon.is_active
                      ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30'
                      : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30'">
                    {{ coupon.is_active ? ('ADMIN.COUPONS.DISABLE' | translate) : ('ADMIN.COUPONS.ENABLE' | translate) }}
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Create Modal -->
      @if (showModal()) {
        <div class="fixed inset-0 bg-black/40 dark:bg-black/60 z-50 flex items-center justify-center p-4" (click)="showModal.set(false)">
          <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-xl dark:shadow-slate-900/50 w-full max-w-md p-6" dir="rtl" (click)="$event.stopPropagation()">
            <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-5">{{ 'ADMIN.COUPONS.CREATE_NEW' | translate }}</h2>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'ADMIN.COUPONS.TABLE.CODE' | translate }}</label>
                <input type="text" [(ngModel)]="newCoupon.code" placeholder="SUMMER25"
                  class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'ADMIN.COUPONS.TABLE.TYPE' | translate }}</label>
                  <select [(ngModel)]="newCoupon.type"
                    class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
                    <option value="percentage">{{ 'ADMIN.COUPONS.PERCENTAGE' | translate }}</option>
                    <option value="fixed">{{ 'ADMIN.COUPONS.FIXED' | translate }}</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'ADMIN.COUPONS.TABLE.VALUE' | translate }}</label>
                  <input type="number" [(ngModel)]="newCoupon.value"
                    class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'ADMIN.COUPONS.MAX_USES' | translate }}</label>
                <input type="number" [(ngModel)]="newCoupon.max_uses"
                  class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'ADMIN.COUPONS.FROM' | translate }}</label>
                  <input type="date" [(ngModel)]="newCoupon.valid_from"
                    class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ 'ADMIN.COUPONS.TO' | translate }}</label>
                  <input type="date" [(ngModel)]="newCoupon.valid_to"
                    class="w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                </div>
              </div>
              <div class="flex gap-3 pt-2">
                <button (click)="createCoupon()"
                  class="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">{{ 'COMMON.CREATE' | translate }}</button>
                <button (click)="showModal.set(false)"
                  class="flex-1 px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition">{{ 'COMMON.CANCEL' | translate }}</button>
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
