import { Component, input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <div
      class="flex items-center justify-center"
      [class.p-4]="size() === 'sm'"
      [class.p-8]="size() === 'md'"
      [class.p-16]="size() === 'lg'"
      [class.min-h-screen]="fullScreen()"
      role="status"
      [attr.aria-label]="displayLabel"
    >
      <div class="relative">
        <!-- Outer ring -->
        <div
          class="rounded-full border-4 border-gray-200 dark:border-slate-700 animate-spin"
          [class.w-6]="size() === 'sm'"
          [class.h-6]="size() === 'sm'"
          [class.w-12]="size() === 'md'"
          [class.h-12]="size() === 'md'"
          [class.w-20]="size() === 'lg'"
          [class.h-20]="size() === 'lg'"
          [ngStyle]="{ 'border-top-color': color() }"
        ></div>

        <!-- Inner ring (lg only) -->
        @if (size() === 'lg') {
          <div
            class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-4 border-gray-200 dark:border-slate-700 animate-spin"
            style="animation-direction: reverse; animation-duration: 0.8s; border-top-color: #10b981;"
          ></div>
        }
      </div>

      @if (showText()) {
        <span
          class="text-gray-600 dark:text-gray-400 animate-pulse"
          [class.text-sm]="size() === 'sm'"
          [class.text-base]="size() === 'md'"
          [class.text-lg]="size() === 'lg'"
          [class.ms-2]="size() === 'sm'"
          [class.ms-3]="size() === 'md'"
          [class.ms-4]="size() === 'lg'"
        >
          {{ displayLabel }}
        </span>
      }
    </div>
  `,
})
export class LoadingSpinnerComponent {
  private translate = inject(TranslateService);
  size = input<'sm' | 'md' | 'lg'>('md');
  color = input<string>('#2563eb');
  fullScreen = input<boolean>(false);
  showText = input<boolean>(true);
  label = input<string>('');

  get displayLabel(): string {
    return this.label() || this.translate.instant('UI.LOADING');
  }
}
