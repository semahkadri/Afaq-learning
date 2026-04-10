import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

interface CartItem {
  id: string;
  course: {
    id: string;
    title: string;
    slug: string;
    thumbnail: string;
    instructor: { first_name: string; last_name: string };
    price: number;
    original_price?: number;
  };
}

interface CouponResult {
  valid: boolean;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  code: string;
}

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, TranslateModule],
  template: `
    <div class="bg-gray-50 dark:bg-slate-900 min-h-screen py-8">
      <div class="container mx-auto px-4 max-w-5xl">
        <h1 class="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-8">{{ 'CHECKOUT.TITLE' | translate }}</h1>

        <div class="grid lg:grid-cols-3 gap-8">
          <!-- Payment Methods -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Order Items -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 p-6">
              <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-4">{{ 'CHECKOUT.ORDER_SUMMARY' | translate }}</h2>
              @if (loading()) {
                <div class="space-y-4">
                  @for (i of [1, 2]; track i) {
                    <div class="flex gap-4 animate-pulse">
                      <div class="w-20 h-16 bg-gray-200 dark:bg-slate-700 rounded-lg"></div>
                      <div class="flex-1 space-y-2">
                        <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-3/4"></div>
                        <div class="h-3 bg-gray-200 dark:bg-slate-700 rounded w-1/2"></div>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <div class="space-y-4">
                  @for (item of cartItems(); track item.id) {
                    <div class="flex items-center gap-4 pb-4 border-b border-gray-100 dark:border-slate-700 last:border-0 last:pb-0">
                      <img [src]="item.course.thumbnail" [alt]="item.course.title"
                           class="w-20 h-16 rounded-lg object-cover flex-shrink-0">
                      <div class="flex-1 min-w-0">
                        <h3 class="font-medium text-gray-900 dark:text-white text-sm truncate">{{ item.course.title }}</h3>
                        <p class="text-xs text-gray-500 dark:text-gray-400">
                          {{ item.course.instructor.first_name }} {{ item.course.instructor.last_name }}
                        </p>
                      </div>
                      <div class="text-left flex-shrink-0">
                        <div class="font-bold text-gray-900 dark:text-white">{{ item.course.price }} {{ 'COMMON.CURRENCY' | translate }}</div>
                        @if (item.course.original_price && item.course.original_price > item.course.price) {
                          <div class="text-xs text-gray-400 dark:text-gray-500 line-through">{{ item.course.original_price }} {{ 'COMMON.CURRENCY' | translate }}</div>
                        }
                      </div>
                    </div>
                  }
                </div>
              }
            </div>

            <!-- Payment Method Selection -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 p-6">
              <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-6">{{ 'CHECKOUT.PAYMENT_METHOD' | translate }}</h2>
              <div class="grid grid-cols-2 gap-4">
                @for (method of paymentMethods; track method.id) {
                  <button (click)="selectedMethod.set(method.id)"
                          class="flex items-center gap-3 p-4 border-2 rounded-xl transition-all"
                          [class]="selectedMethod() === method.id
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-gray-200 dark:border-slate-600 hover:border-blue-300 dark:hover:border-blue-500'">
                    <div class="w-10 h-10 rounded-lg flex items-center justify-center text-2xl"
                         [class]="method.bgColor">
                      {{ method.icon }}
                    </div>
                    <div class="text-right">
                      <div class="font-medium text-gray-900 dark:text-white text-sm">{{ method.name }}</div>
                      <div class="text-xs text-gray-500 dark:text-gray-400">{{ method.desc }}</div>
                    </div>
                  </button>
                }
              </div>

              <!-- Stripe Card Form -->
              @if (selectedMethod() === 'stripe') {
                <div class="mt-6 space-y-4 border-t border-gray-100 dark:border-slate-700 pt-6">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ 'CHECKOUT.CARD_NUMBER' | translate }}</label>
                    <input type="text" [(ngModel)]="cardNumber"
                           class="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                           placeholder="XXXX XXXX XXXX XXXX" dir="ltr" maxlength="19">
                  </div>
                  <div class="grid grid-cols-2 gap-4">
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ 'CHECKOUT.EXPIRY_DATE' | translate }}</label>
                      <input type="text" [(ngModel)]="cardExpiry"
                             class="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                             placeholder="MM/YY" dir="ltr" maxlength="5">
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">CVC</label>
                      <input type="text" [(ngModel)]="cardCvc"
                             class="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                             placeholder="XXX" dir="ltr" maxlength="4">
                    </div>
                  </div>
                </div>
              }

              <!-- Bank Transfer Info -->
              @if (selectedMethod() === 'bank') {
                <div class="mt-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 text-sm">
                  <h4 class="font-bold text-yellow-800 dark:text-yellow-400 mb-2">{{ 'CHECKOUT.BANK_TRANSFER_INFO' | translate }}</h4>
                  <div class="space-y-1 text-yellow-700 dark:text-yellow-400">
                    <p>{{ 'CHECKOUT.BANK_NAME' | translate }}: البنك الوطني الفلاحي (BNA)</p>
                    <p>RIB: XX XXX XXXXX XXXXXXXX XX</p>
                    <p>{{ 'CHECKOUT.BENEFICIARY' | translate }}: AFAQ SARL</p>
                  </div>
                  <p class="mt-3 text-yellow-600 dark:text-yellow-500 text-xs">
                    {{ 'CHECKOUT.BANK_RECEIPT_NOTE' | translate }}
                  </p>
                </div>
              }
            </div>
          </div>

          <!-- Order Summary Sidebar -->
          <div>
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 p-6 sticky top-4">
              <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-6">{{ 'CHECKOUT.PAYMENT_DETAILS' | translate }}</h2>

              <!-- Coupon -->
              <div class="mb-6">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ 'CHECKOUT.DISCOUNT_CODE' | translate }}</label>
                <div class="flex gap-2">
                  <input type="text" [(ngModel)]="couponCode"
                         class="flex-1 px-4 py-2.5 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                         [placeholder]="'CHECKOUT.ENTER_CODE' | translate" dir="ltr">
                  <button (click)="applyCoupon()"
                          [disabled]="!couponCode || applyingCoupon()"
                          class="px-4 py-2.5 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 disabled:opacity-50 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-xl transition-colors">
                    @if (applyingCoupon()) {
                      ...
                    } @else {
                      {{ 'CHECKOUT.APPLY' | translate }}
                    }
                  </button>
                </div>
                @if (couponError()) {
                  <p class="text-red-500 dark:text-red-400 text-xs mt-1">{{ couponError() }}</p>
                }
                @if (appliedCoupon()) {
                  <div class="flex items-center justify-between mt-2 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-lg">
                    <span class="text-green-700 dark:text-green-400 text-sm font-medium">{{ appliedCoupon()!.code }}</span>
                    <button (click)="removeCoupon()" class="text-red-500 dark:text-red-400 text-xs hover:text-red-700 dark:hover:text-red-300">{{ 'CHECKOUT.REMOVE' | translate }}</button>
                  </div>
                }
              </div>

              <!-- Price Breakdown -->
              <div class="space-y-3 border-t border-gray-100 dark:border-slate-700 pt-4">
                <div class="flex items-center justify-between text-sm">
                  <span class="text-gray-500 dark:text-gray-400">{{ 'CHECKOUT.SUBTOTAL' | translate }}</span>
                  <span class="text-gray-900 dark:text-white">{{ subtotal() }} {{ 'COMMON.CURRENCY' | translate }}</span>
                </div>
                @if (discountAmount() > 0) {
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-green-600 dark:text-green-400">{{ 'CHECKOUT.DISCOUNT' | translate }}</span>
                    <span class="text-green-600 dark:text-green-400">-{{ discountAmount() }} {{ 'COMMON.CURRENCY' | translate }}</span>
                  </div>
                }
                <div class="flex items-center justify-between text-sm">
                  <span class="text-gray-500 dark:text-gray-400">{{ 'CHECKOUT.FEES' | translate }}</span>
                  <span class="text-gray-900 dark:text-white">0 {{ 'COMMON.CURRENCY' | translate }}</span>
                </div>
                <div class="border-t border-gray-100 dark:border-slate-700 pt-3">
                  <div class="flex items-center justify-between">
                    <span class="font-bold text-gray-900 dark:text-white text-lg">{{ 'CHECKOUT.TOTAL' | translate }}</span>
                    <span class="font-bold text-blue-800 dark:text-blue-400 text-xl">{{ total() }} {{ 'COMMON.CURRENCY' | translate }}</span>
                  </div>
                </div>
              </div>

              <!-- Pay Button -->
              <button (click)="processPayment()"
                      [disabled]="processing() || !selectedMethod() || cartItems().length === 0"
                      class="w-full mt-6 bg-blue-800 hover:bg-blue-900 dark:bg-blue-700 dark:hover:bg-blue-600 disabled:bg-blue-400 dark:disabled:bg-blue-800 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2">
                @if (processing()) {
                  <svg class="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                  </svg>
                  {{ 'CHECKOUT.PROCESSING' | translate }}
                } @else {
                  {{ 'CHECKOUT.PAY' | translate }} {{ total() }} {{ 'COMMON.CURRENCY' | translate }}
                }
              </button>

              <!-- Security Note -->
              <div class="flex items-center gap-2 mt-4 text-xs text-gray-500 dark:text-gray-400 justify-center">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                </svg>
                <span>{{ 'CHECKOUT.SECURE_NOTE' | translate }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class PaymentComponent implements OnInit {
  cartItems = signal<CartItem[]>([]);
  loading = signal(true);
  processing = signal(false);
  applyingCoupon = signal(false);
  selectedMethod = signal<string>('');
  appliedCoupon = signal<CouponResult | null>(null);
  couponError = signal('');
  couponCode = '';
  cardNumber = '';
  cardExpiry = '';
  cardCvc = '';

  paymentMethods = [
    { id: 'stripe', name: 'بطاقة بنكية', desc: 'Visa / Mastercard', icon: '💳', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
    { id: 'flouci', name: 'Flouci', desc: 'محفظة إلكترونية', icon: '📱', bgColor: 'bg-purple-100 dark:bg-purple-900/30' },
    { id: 'konnect', name: 'Konnect', desc: 'دفع إلكتروني', icon: '🔗', bgColor: 'bg-green-100 dark:bg-green-900/30' },
    { id: 'bank', name: 'تحويل بنكي', desc: 'مباشر', icon: '🏦', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30' },
  ];

  subtotal = computed(() => {
    return this.cartItems().reduce((sum, item) => sum + item.course.price, 0);
  });

  discountAmount = computed(() => {
    const coupon = this.appliedCoupon();
    if (!coupon || !coupon.valid) return 0;
    if (coupon.discount_type === 'percentage') {
      return Math.round(this.subtotal() * coupon.discount_value / 100);
    }
    return coupon.discount_value;
  });

  total = computed(() => {
    return Math.max(0, this.subtotal() - this.discountAmount());
  });

  constructor(
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    const courseSlug = this.route.snapshot.queryParamMap.get('course');
    if (courseSlug) {
      this.api.get<CartItem>(`courses/${courseSlug}/checkout-item/`).subscribe({
        next: (item) => {
          this.cartItems.set([item]);
          this.loading.set(false);
        },
        error: () => this.loadCartItems(),
      });
    } else {
      this.loadCartItems();
    }
  }

  private loadCartItems(): void {
    this.api.get<{ items: CartItem[] }>('cart/').subscribe({
      next: (res) => {
        this.cartItems.set(res.items || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  applyCoupon(): void {
    if (!this.couponCode) return;
    this.applyingCoupon.set(true);
    this.couponError.set('');

    this.api.post<CouponResult>('coupons/validate/', { code: this.couponCode }).subscribe({
      next: (result) => {
        if (result.valid) {
          this.appliedCoupon.set(result);
          this.couponError.set('');
        } else {
          this.couponError.set('رمز الخصم غير صالح');
        }
        this.applyingCoupon.set(false);
      },
      error: () => {
        this.couponError.set('رمز الخصم غير صالح أو منتهي الصلاحية');
        this.applyingCoupon.set(false);
      },
    });
  }

  removeCoupon(): void {
    this.appliedCoupon.set(null);
    this.couponCode = '';
  }

  processPayment(): void {
    if (!this.selectedMethod() || this.cartItems().length === 0) return;

    this.processing.set(true);

    const payload: Record<string, unknown> = {
      payment_method: this.selectedMethod(),
      course_ids: this.cartItems().map((i) => i.course.id),
      coupon_code: this.appliedCoupon()?.code || undefined,
    };

    if (this.selectedMethod() === 'stripe') {
      payload['card'] = {
        number: this.cardNumber.replace(/\s/g, ''),
        exp: this.cardExpiry,
        cvc: this.cardCvc,
      };
    }

    this.api.post<{ redirect_url?: string; order_id: string }>('orders/create/', payload).subscribe({
      next: (res) => {
        this.processing.set(false);
        if (res.redirect_url) {
          window.location.href = res.redirect_url;
        } else {
          this.router.navigate(['/checkout/success'], { queryParams: { order: res.order_id } });
        }
      },
      error: () => {
        this.processing.set(false);
      },
    });
  }
}
