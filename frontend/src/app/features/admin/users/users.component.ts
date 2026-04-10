import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@core/services/api.service';

interface AdminUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  avatar: string | null;
  is_active: boolean;
  date_joined: string;
}

interface PaginatedResponse {
  count: number;
  results: AdminUser[];
}

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mx-auto px-4 py-8" dir="rtl">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">إدارة المستخدمين</h1>

      <!-- Filters -->
      <div class="flex flex-col sm:flex-row gap-4 mb-6">
        <div class="flex-1">
          <input type="text" [ngModel]="search()" (ngModelChange)="search.set($event); loadUsers()"
            placeholder="ابحث بالاسم أو البريد..."
            class="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
        </div>
        <select [ngModel]="roleFilter()" (ngModelChange)="roleFilter.set($event); loadUsers()"
          class="rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
          <option value="">جميع الأدوار</option>
          <option value="student">طالب</option>
          <option value="instructor">أستاذ</option>
          <option value="parent">ولي أمر</option>
          <option value="admin">مشرف</option>
        </select>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 text-gray-600">
            <tr>
              <th class="px-4 py-3 text-right font-medium">المستخدم</th>
              <th class="px-4 py-3 text-right font-medium">البريد</th>
              <th class="px-4 py-3 text-right font-medium">الدور</th>
              <th class="px-4 py-3 text-right font-medium">الحالة</th>
              <th class="px-4 py-3 text-right font-medium">تاريخ الانضمام</th>
              <th class="px-4 py-3 text-right font-medium">إجراءات</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            @for (user of users(); track user.id) {
              <tr class="hover:bg-gray-50 transition">
                <td class="px-4 py-3">
                  <div class="flex items-center gap-3">
                    <img [src]="user.avatar || 'assets/default-avatar.png'" [alt]="user.first_name"
                      class="w-9 h-9 rounded-full object-cover bg-gray-200" />
                    <span class="font-medium text-gray-900">{{ user.first_name }} {{ user.last_name }}</span>
                  </div>
                </td>
                <td class="px-4 py-3 text-gray-600">{{ user.email }}</td>
                <td class="px-4 py-3">
                  <span class="px-2.5 py-1 rounded-full text-xs font-medium"
                    [ngClass]="{
                      'bg-blue-100 text-blue-700': user.role === 'student',
                      'bg-purple-100 text-purple-700': user.role === 'instructor',
                      'bg-amber-100 text-amber-700': user.role === 'parent',
                      'bg-red-100 text-red-700': user.role === 'admin'
                    }">{{ roleLabel(user.role) }}</span>
                </td>
                <td class="px-4 py-3">
                  <span class="px-2.5 py-1 rounded-full text-xs font-medium"
                    [ngClass]="user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
                    {{ user.is_active ? 'نشط' : 'محظور' }}
                  </span>
                </td>
                <td class="px-4 py-3 text-gray-600">{{ user.date_joined | date:'yyyy/MM/dd' }}</td>
                <td class="px-4 py-3">
                  <button (click)="toggleBan(user)"
                    class="px-3 py-1.5 rounded-lg text-xs font-medium transition"
                    [ngClass]="user.is_active
                      ? 'bg-red-50 text-red-600 hover:bg-red-100'
                      : 'bg-green-50 text-green-600 hover:bg-green-100'">
                    {{ user.is_active ? 'حظر' : 'تفعيل' }}
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex items-center justify-between mt-6">
        <span class="text-sm text-gray-600">إجمالي: {{ totalCount() }} مستخدم</span>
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
export class AdminUsersComponent implements OnInit {
  users = signal<AdminUser[]>([]);
  search = signal('');
  roleFilter = signal('');
  currentPage = signal(1);
  totalCount = signal(0);
  pageSize = 10;
  totalPages = computed(() => Math.max(1, Math.ceil(this.totalCount() / this.pageSize)));

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    const params: Record<string, string> = {
      page: this.currentPage().toString(),
      page_size: this.pageSize.toString(),
    };
    if (this.search()) params['search'] = this.search();
    if (this.roleFilter()) params['role'] = this.roleFilter();

    this.api.get<PaginatedResponse>('admin/users/', params).subscribe({
      next: (res) => { this.users.set(res.results); this.totalCount.set(res.count); },
    });
  }

  toggleBan(user: AdminUser): void {
    const action = user.is_active ? 'ban' : 'activate';
    this.api.patch(`admin/users/${user.id}/${action}/`, {}).subscribe({
      next: () => { user.is_active = !user.is_active; },
    });
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadUsers();
    }
  }

  roleLabel(role: string): string {
    const map: Record<string, string> = { student: 'طالب', instructor: 'أستاذ', parent: 'ولي أمر', admin: 'مشرف', institution: 'مؤسسة' };
    return map[role] || role;
  }
}
