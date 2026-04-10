import { Component, input, output, computed, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-rating-stars',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <div
      class="flex items-center gap-0.5"
      [class.cursor-pointer]="!readonly()"
      [class.cursor-default]="readonly()"
      [attr.role]="readonly() ? 'img' : 'slider'"
      [attr.aria-label]="('COURSES.RATING' | translate) + ': ' + rating() + ' / 5'"
      [attr.aria-valuenow]="rating()"
      [attr.aria-valuemin]="0"
      [attr.aria-valuemax]="5"
      (mouseleave)="onMouseLeave()"
    >
      @for (star of stars(); track star.index) {
        <button
          type="button"
          [disabled]="readonly()"
          class="focus:outline-none transition-transform duration-150"
          [class.hover:scale-110]="!readonly()"
          [class.active:scale-95]="!readonly()"
          (mouseenter)="onStarHover(star.index)"
          (click)="onStarClick(star.index)"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            [class.w-4]="size() === 'sm'"
            [class.h-4]="size() === 'sm'"
            [class.w-6]="size() === 'md'"
            [class.h-6]="size() === 'md'"
            [class.w-8]="size() === 'lg'"
            [class.h-8]="size() === 'lg'"
          >
            <defs>
              <linearGradient [attr.id]="'star-grad-' + uniqueId + '-' + star.index">
                <stop
                  [attr.offset]="star.fillPercent + '%'"
                  class="text-amber-400"
                  stop-color="currentColor"
                />
                <stop
                  [attr.offset]="star.fillPercent + '%'"
                  class="text-gray-300 dark:text-gray-600"
                  stop-color="currentColor"
                />
              </linearGradient>
            </defs>
            <path
              d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
              [attr.fill]="'url(#star-grad-' + uniqueId + '-' + star.index + ')'"
              stroke="none"
            />
          </svg>
        </button>
      }

      @if (showValue()) {
        <span
          class="font-semibold text-gray-700 dark:text-gray-300"
          [class.text-xs]="size() === 'sm'"
          [class.text-sm]="size() === 'md'"
          [class.text-base]="size() === 'lg'"
          [class.ms-1]="size() === 'sm'"
          [class.ms-1.5]="size() === 'md'"
          [class.ms-2]="size() === 'lg'"
        >
          {{ displayRating().toFixed(1) }}
        </span>
      }

      @if (showCount() && reviewCount() > 0) {
        <span
          class="text-gray-500 dark:text-gray-400"
          [class.text-xs]="size() === 'sm'"
          [class.text-sm]="size() === 'md'"
          [class.text-base]="size() === 'lg'"
          [class.ms-0.5]="true"
        >
          ({{ reviewCount() | number }})
        </span>
      }
    </div>
  `,
})
export class RatingStarsComponent {
  private translate = inject(TranslateService);
  rating = input<number>(0);
  readonly = input<boolean>(true);
  size = input<'sm' | 'md' | 'lg'>('md');
  showValue = input<boolean>(false);
  showCount = input<boolean>(false);
  reviewCount = input<number>(0);

  ratingChange = output<number>();

  uniqueId = Math.random().toString(36).substring(2, 8);
  hoveredStar = signal<number | null>(null);

  displayRating = computed(() => {
    const hovered = this.hoveredStar();
    return hovered !== null ? hovered : this.rating();
  });

  stars = computed(() => {
    const currentRating = this.displayRating();
    return Array.from({ length: 5 }, (_, i) => {
      const index = i + 1;
      let fillPercent: number;

      if (currentRating >= index) {
        fillPercent = 100;
      } else if (currentRating > index - 1) {
        fillPercent = Math.round((currentRating - (index - 1)) * 100);
      } else {
        fillPercent = 0;
      }

      return { index, fillPercent };
    });
  });

  onStarHover(starIndex: number): void {
    if (!this.readonly()) {
      this.hoveredStar.set(starIndex);
    }
  }

  onMouseLeave(): void {
    this.hoveredStar.set(null);
  }

  onStarClick(starIndex: number): void {
    if (!this.readonly()) {
      this.ratingChange.emit(starIndex);
    }
  }
}
