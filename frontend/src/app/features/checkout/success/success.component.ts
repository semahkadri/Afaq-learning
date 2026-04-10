import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '@core/services/api.service';

interface OrderDetails {
  id: string;
  order_number: string;
  course_title: string;
  amount: number;
  currency: string;
  paid_at: string;
}

@Component({
  selector: 'app-checkout-success',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4" dir="rtl">
      <div class="w-full max-w-lg">
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">

          <!-- Checkmark Animation -->
          <div class="mb-6">
            <div class="mx-auto w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center animate-bounce-once">
              <svg class="h-10 w-10 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.5"
                  d="M4.5 12.75l6 6 9-13.5"
                  class="animate-draw-check"
                />
              </svg>
            </div>
          </div>

          <h1 class="text-2xl font-bold text-gray-900 mb-2">تم الدفع بنجاح!</h1>
          <p class="text-gray-500 mb-8">شكرا لك! تم تأكيد عملية الدفع بنجاح ويمكنك الآن البدء في التعلم</p>

          <!-- Order Details -->
          @if (loading()) {
            <div class="flex justify-center py-6">
              <div class="animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent"></div>
            </div>
          }

          @if (!loading() && order()) {
            <div class="bg-gray-50 rounded-xl p-6 mb-8 text-right">
              <h3 class="text-sm font-semibold text-gray-700 mb-4">تفاصيل الطلب</h3>
              <div class="space-y-3">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-500">رقم الطلب</span>
                  <span class="font-mono text-gray-900">{{ order()!.order_number }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-500">الدورة</span>
                  <span class="text-gray-900 font-medium">{{ order()!.course_title }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-500">المبلغ المدفوع</span>
                  <span class="text-gray-900 font-bold">{{ order()!.amount | number:'1.2-2' }} {{ order()!.currency || 'د.ت' }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-500">تاريخ الدفع</span>
                  <span class="text-gray-900">{{ order()!.paid_at | date:'medium' }}</span>
                </div>
              </div>
            </div>
          }

          @if (!loading() && !order()) {
            <div class="bg-emerald-50 rounded-xl p-6 mb-8">
              <p class="text-sm text-emerald-700">تم تأكيد الدفع. ستجد الدورة في قائمة دوراتك.</p>
            </div>
          }

          <!-- Actions -->
          <div class="space-y-3">
            <a
              routerLink="/student/courses"
              class="block w-full py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition text-center"
            >
              الذهاب إلى دوراتي
            </a>
            <a
              routerLink="/courses"
              class="block w-full py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition text-center"
            >
              تصفح المزيد من الدورات
            </a>
          </div>

          <!-- Confirmation Note -->
          <p class="text-xs text-gray-400 mt-6">
            تم إرسال تأكيد الدفع إلى بريدك الإلكتروني. إذا لم تجده، تحقق من مجلد البريد غير المرغوب فيه.
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes draw-check {
      0% { stroke-dashoffset: 40; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes bounce-once {
      0% { transform: scale(0.5); opacity: 0; }
      50% { transform: scale(1.1); }
      100% { transform: scale(1); opacity: 1; }
    }
    .animate-draw-check {
      stroke-dasharray: 40;
      stroke-dashoffset: 40;
      animation: draw-check 0.6s ease-out 0.3s forwards;
    }
    .animate-bounce-once {
      animation: bounce-once 0.5s ease-out forwards;
    }
  `],
})
export class CheckoutSuccessComponent implements OnInit {
  order = signal<OrderDetails | null>(null);
  loading = signal(true);

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
  ) {}

  ngOnInit(): void {
    const orderId = this.route.snapshot.queryParams['order_id'] || this.route.snapshot.queryParams['session_id'];

    if (orderId) {
      this.api.get<OrderDetails>(`orders/${orderId}/`).subscribe({
        next: (data) => {
          this.order.set(data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
    } else {
      this.loading.set(false);
    }
  }
}
