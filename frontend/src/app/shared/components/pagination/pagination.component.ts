import { Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    @if (totalPages() > 1) {
      <nav
        class="flex items-center justify-center gap-1 sm:gap-2 py-4"
        role="navigation"
        [attr.aria-label]="'UI.PAGINATION_NAV' | translate"
        dir="ltr"
      >
        <!-- Previous Button -->
        <button
          type="button"
          class="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 transition-all duration-200 hover:bg-blue-50 hover:border-blue-300 dark:hover:bg-blue-900/30 dark:hover:border-blue-600 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-gray-300"
          [disabled]="currentPage() === 1"
          (click)="goToPage(currentPage() - 1)"
          [attr.aria-label]="'UI.PREV_PAGE' | translate"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>

        <!-- Page Numbers -->
        @for (page of visiblePages(); track page) {
          @if (page === -1) {
            <span class="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 text-gray-500 dark:text-gray-400 select-none">
              ...
            </span>
          } @else {
            <button
              type="button"
              class="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg text-sm font-medium transition-all duration-200"
              [class]="page === currentPage()
                ? 'bg-blue-600 text-white shadow-md shadow-blue-200 dark:shadow-blue-900/50'
                : 'border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-blue-50 hover:border-blue-300 dark:hover:bg-blue-900/30 dark:hover:border-blue-600'"
              [attr.aria-current]="page === currentPage() ? 'page' : null"
              [attr.aria-label]="('UI.PAGE' | translate) + ' ' + page"
              (click)="goToPage(page)"
            >
              {{ page }}
            </button>
          }
        }

        <!-- Next Button -->
        <button
          type="button"
          class="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 transition-all duration-200 hover:bg-blue-50 hover:border-blue-300 dark:hover:bg-blue-900/30 dark:hover:border-blue-600 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-gray-300"
          [disabled]="currentPage() === totalPages()"
          (click)="goToPage(currentPage() + 1)"
          [attr.aria-label]="'UI.NEXT_PAGE' | translate"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </button>
      </nav>
    }
  `,
})
export class PaginationComponent {
  currentPage = input.required<number>();
  totalItems = input.required<number>();
  pageSize = input<number>(12);
  maxVisiblePages = input<number>(5);

  pageChange = output<number>();

  totalPages = computed(() => Math.max(1, Math.ceil(this.totalItems() / this.pageSize())));

  visiblePages = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const maxVisible = this.maxVisiblePages();

    if (total <= maxVisible + 2) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages: number[] = [];
    const halfVisible = Math.floor(maxVisible / 2);

    let start = Math.max(2, current - halfVisible);
    let end = Math.min(total - 1, current + halfVisible);

    if (current <= halfVisible + 1) {
      end = Math.min(total - 1, maxVisible);
    }
    if (current >= total - halfVisible) {
      start = Math.max(2, total - maxVisible + 1);
    }

    pages.push(1);

    if (start > 2) {
      pages.push(-1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (end < total - 1) {
      pages.push(-1);
    }

    pages.push(total);

    return pages;
  });

  goToPage(page: number): void {
    const total = this.totalPages();
    if (page >= 1 && page <= total && page !== this.currentPage()) {
      this.pageChange.emit(page);
    }
  }
}
