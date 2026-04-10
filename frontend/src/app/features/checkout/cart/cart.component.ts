import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, TranslateModule],
  template: `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8" dir="rtl">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">{{ 'CART.TITLE' | translate }}</h1>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Cart Items -->
        <div class="lg:col-span-2">
          @if (items().length === 0) {
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-12 text-center">
              <div class="text-6xl mb-4">🛒</div>
              <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">{{ 'CART.EMPTY_TITLE' | translate }}</h2>
              <p class="text-gray-500 dark:text-gray-400 mb-6">{{ 'CART.EMPTY_SUBTITLE' | translate }}</p>
              <a routerLink="/courses" class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors inline-block">
                {{ 'CART.BROWSE_COURSES' | translate }}
              </a>
            </div>
          } @else {
            <div class="space-y-4">
              @for (item of items(); track item.id) {
                <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-4 flex gap-4">
                  <div class="w-32 h-20 bg-gray-200 dark:bg-slate-700 rounded-xl flex-shrink-0 overflow-hidden">
                    @if (item.thumbnail) {
                      <img [src]="item.thumbnail" [alt]="item.title" class="w-full h-full object-cover" />
                    }
                  </div>
                  <div class="flex-1">
                    <h3 class="font-semibold text-gray-900 dark:text-white">{{ item.title }}</h3>
                    <p class="text-sm text-gray-500 dark:text-gray-400">{{ item.instructor }}</p>
                  </div>
                  <div class="text-left flex flex-col items-end justify-between">
                    <span class="text-lg font-bold text-blue-600 dark:text-blue-400">{{ item.price }} {{ 'CART.CURRENCY' | translate }}</span>
                    <button (click)="removeItem(item.id)" class="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-sm transition-colors">
                      {{ 'CART.REMOVE' | translate }}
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
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700 p-6 sticky top-24">
              <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">{{ 'CART.ORDER_SUMMARY' | translate }}</h2>

              <!-- Coupon -->
              <div class="flex gap-2 mb-4">
                <input type="text" [(ngModel)]="couponCode" [placeholder]="'CART.COUPON_PLACEHOLDER' | translate"
                       class="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white" />
                <button (click)="applyCoupon()" class="bg-gray-800 dark:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-900 dark:hover:bg-slate-500 transition-colors">
                  {{ 'CART.APPLY' | translate }}
                </button>
              </div>

              <div class="space-y-3 py-4 border-t border-gray-100 dark:border-slate-700">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-500 dark:text-gray-400">{{ 'CART.SUBTOTAL' | translate }}</span>
                  <span class="text-gray-900 dark:text-white">{{ subtotal() }} {{ 'CART.CURRENCY' | translate }}</span>
                </div>
                @if (discount() > 0) {
                  <div class="flex justify-between text-sm">
                    <span class="text-green-600 dark:text-green-400">{{ 'CART.DISCOUNT' | translate }}</span>
                    <span class="text-green-600 dark:text-green-400">-{{ discount() }} {{ 'CART.CURRENCY' | translate }}</span>
                  </div>
                }
              </div>

              <div class="flex justify-between items-center py-4 border-t border-gray-200 dark:border-slate-600">
                <span class="text-lg font-bold text-gray-900 dark:text-white">{{ 'CART.TOTAL' | translate }}</span>
                <span class="text-2xl font-bold text-blue-600 dark:text-blue-400">{{ total() }} {{ 'CART.CURRENCY' | translate }}</span>
              </div>

              <a routerLink="/checkout/payment"
                 class="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-colors mt-4">
                {{ 'CART.CHECKOUT' | translate }}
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
