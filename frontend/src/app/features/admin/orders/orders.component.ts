import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@core/services/api.service';

interface Order {
  id: string;
  order_number: string;
  user_name: string;
  user_email: string;
  total: number;
  status: 'pending' | 'completed' | 'refunded' | 'failed';
  payment_method: string;
  created_at: string;
}

interface PaginatedResponse {
  count: number;
  results: Order[];
}

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mx-auto px-4 py-8" dir="rtl">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">إدارة الطلبات</h1>

      <!-- Filters -->
      <div class="flex flex-col sm:flex-row gap-4 mb-6">
        <div class="flex-1">
          <input type="text" [ngModel]="search()" (ngModelChange)="search.set($event); loadOrders()"
            placeholder="ابحث برقم الطلب أو اسم المستخدم..."
            class="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
        </div>
        <select [ngModel]="statusFilter()" (ngModelChange)="statusFilter.set($event); loadOrders()"
          class="rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
          <option value="">جميع الحالات</option>
          <option value="pending">قيد الانتظار</option>
          <option value="completed">مكتمل</option>
          <option value="refunded">مسترجع</option>
          <option value="failed">فاشل</option>
        </select>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 text-gray-600">
            <tr>
              <th class="px-4 py-3 text-right font-medium">رقم الطلب</th>
              <th class="px-4 py-3 text-right font-medium">المستخدم</th>
              <th class="px-4 py-3 text-right font-medium">المبلغ</th>
              <th class="px-4 py-3 text-right font-medium">الحالة</th>
              <th class="px-4 py-3 text-right font-medium">طريقة الدفع</th>
              <th class="px-4 py-3 text-right font-medium">التاريخ</th>
              <th class="px-4 py-3 text-right font-medium">إجراءات</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            @for (order of orders(); track order.id) {
              <tr class="hover:bg-gray-50 transition">
                <td class="px-4 py-3 font-mono text-gray-900 font-medium">#{{ order.order_number }}</td>
                <td class="px-4 py-3">
                  <div>
                    <p class="text-gray-900 font-medium">{{ order.user_name }}</p>
                    <p class="text-gray-500 text-xs">{{ order.user_email }}</p>
                  </div>
                </td>
                <td class="px-4 py-3 font-semibold text-gray-900">{{ order.total | number:'1.2-2' }} د.ت</td>
                <td class="px-4 py-3">
                  <span class="px-2.5 py-1 rounded-full text-xs font-medium"
                    [ngClass]="{
                      'bg-yellow-100 text-yellow-700': order.status === 'pending',
                      'bg-green-100 text-green-700': order.status === 'completed',
                      'bg-blue-100 text-blue-700': order.status === 'refunded',
                      'bg-red-100 text-red-700': order.status === 'failed'
                    }">{{ statusLabel(order.status) }}</span>
                </td>
                <td class="px-4 py-3 text-gray-600">{{ paymentLabel(order.payment_method) }}</td>
                <td class="px-4 py-3 text-gray-600">{{ order.created_at | date:'yyyy/MM/dd HH:mm' }}</td>
                <td class="px-4 py-3">
                  @if (order.status === 'completed') {
                    <button (click)="refund(order)"
                      class="px-3 py-1.5 rounded-lg text-xs font-medium bg-orange-50 text-orange-600 hover:bg-orange-100 transition">
                      استرجاع
                    </button>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex items-center justify-between mt-6">
        <span class="text-sm text-gray-600">إجمالي: {{ totalCount() }} طلب</span>
        <div class="flex gap-2">
          <button (click)="changePage(currentPage() - 1)" [disabled]="currentPage() <= 1"
            class="px-4 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">السابق</button>
          <span class="px-4 py-2 text-sm text-gray-700">{{ currentPage() }} / {{ totalPages() }}</span>
          <button (click)="changePage(currentPage() + 1)" [disabled]="currentPage() >= totalPages()"
            class="px-4 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">التالي</button>
        </div>
      </div>
    </div>
  `,
})
export class AdminOrdersComponent implements OnInit {
  orders = signal<Order[]>([]);
  search = signal('');
  statusFilter = signal('');
  currentPage = signal(1);
  totalCount = signal(0);
  pageSize = 10;
  totalPages = computed(() => Math.max(1, Math.ceil(this.totalCount() / this.pageSize)));

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    const params: Record<string, string> = {
      page: this.currentPage().toString(),
      page_size: this.pageSize.toString(),
    };
    if (this.search()) params['search'] = this.search();
    if (this.statusFilter()) params['status'] = this.statusFilter();

    this.api.get<PaginatedResponse>('admin/orders/', params).subscribe({
      next: (res) => { this.orders.set(res.results); this.totalCount.set(res.count); },
    });
  }

  refund(order: Order): void {
    if (!confirm('هل أنت متأكد من استرجاع هذا الطلب؟')) return;
    this.api.post(`admin/orders/${order.id}/refund/`, {}).subscribe({
      next: () => { order.status = 'refunded'; },
    });
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadOrders();
    }
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = { pending: 'قيد الانتظار', completed: 'مكتمل', refunded: 'مسترجع', failed: 'فاشل' };
    return map[status] || status;
  }

  paymentLabel(method: string): string {
    const map: Record<string, string> = { card: 'بطاقة بنكية', flouci: 'فلوسي', d17: 'D17', cash: 'نقدي' };
    return map[method] || method;
  }
}
