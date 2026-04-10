import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8" dir="rtl">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">سلة المشتريات</h1>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Cart Items -->
        <div class="lg:col-span-2">
          @if (items().length === 0) {
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
              <div class="text-6xl mb-4">🛒</div>
              <h2 class="text-xl font-semibold text-gray-900 mb-2">سلتك فارغة</h2>
              <p class="text-gray-500 mb-6">تصفح الدورات واختر ما يناسبك</p>
              <a routerLink="/courses" class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors inline-block">
                تصفح الدورات
              </a>
            </div>
          } @else {
            <div class="space-y-4">
              @for (item of items(); track item.id) {
                <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex gap-4">
                  <div class="w-32 h-20 bg-gray-200 rounded-xl flex-shrink-0 overflow-hidden">
                    @if (item.thumbnail) {
                      <img [src]="item.thumbnail" [alt]="item.title" class="w-full h-full object-cover" />
                    }
                  </div>
                  <div class="flex-1">
                    <h3 class="font-semibold text-gray-900">{{ item.title }}</h3>
                    <p class="text-sm text-gray-500">{{ item.instructor }}</p>
                  </div>
                  <div class="text-left flex flex-col items-end justify-between">
                    <span class="text-lg font-bold text-blue-600">{{ item.price }} د.ت</span>
                    <button (click)="removeItem(item.id)" class="text-red-500 hover:text-red-700 text-sm transition-colors">
                      حذف
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <!-- Order Summary -->
        @if (items().length > 0) {
          <div class="lg:col-span-1">
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h2 class="text-lg font-semibold text-gray-900 mb-4">ملخص الطلب</h2>

              <!-- Coupon -->
              <div class="flex gap-2 mb-4">
                <input type="text" [(ngModel)]="couponCode" placeholder="كود الخصم"
                       class="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                <button (click)="applyCoupon()" class="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-900 transition-colors">
                  تطبيق
                </button>
              </div>

              <div class="space-y-3 py-4 border-t border-gray-100">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-500">المجموع الفرعي</span>
                  <span class="text-gray-900">{{ subtotal() }} د.ت</span>
                </div>
                @if (discount() > 0) {
                  <div class="flex justify-between text-sm">
                    <span class="text-green-600">الخصم</span>
                    <span class="text-green-600">-{{ discount() }} د.ت</span>
                  </div>
                }
              </div>

              <div class="flex justify-between items-center py-4 border-t border-gray-200">
                <span class="text-lg font-bold text-gray-900">الإجمالي</span>
                <span class="text-2xl font-bold text-blue-600">{{ total() }} د.ت</span>
              </div>

              <a routerLink="/checkout/payment"
                 class="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-colors mt-4">
                إتمام الشراء
              </a>
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class CartComponent {
  items = signal<any[]>([]);
  couponCode = '';
  discount = signal(0);

  subtotal(): number {
    return this.items().reduce((sum, item) => sum + (item.price || 0), 0);
  }

  total(): number {
    return Math.max(0, this.subtotal() - this.discount());
  }

  removeItem(id: string): void {
    this.items.update((list) => list.filter((item) => item.id !== id));
  }

  applyCoupon(): void {
    // Apply coupon via API
  }
}
