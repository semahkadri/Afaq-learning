import { Component, input, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RatingStarsComponent } from '@shared/components/rating-stars/rating-stars.component';
import { TruncatePipe } from '@shared/pipes/truncate.pipe';
import { DurationPipe } from '@shared/pipes/duration.pipe';

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  thumbnail: string;
  instructor: {
    id: string;
    first_name: string;
    last_name: string;
    avatar: string | null;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  level: 'beginner' | 'intermediate' | 'advanced';
  language: string;
  price: number;
  discount_price: number | null;
  is_free: boolean;
  rating: number;
  review_count: number;
  enrollment_count: number;
  duration_seconds: number;
  lesson_count: number;
  is_published: boolean;
  is_featured: boolean;
  is_new: boolean;
  tags: string[];
  progress?: number;
  is_enrolled?: boolean;
}

@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule, RatingStarsComponent, TruncatePipe, DurationPipe],
  template: `
    <a
      [routerLink]="['/courses', course().slug]"
      class="group block bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-600 overflow-hidden shadow-sm dark:shadow-slate-900/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      <!-- Thumbnail -->
      <div class="relative overflow-hidden aspect-video">
        <img
          [src]="course().thumbnail"
          [alt]="course().title"
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        <!-- Overlay gradient -->
        <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        <!-- Badges -->
        <div class="absolute top-3 start-3 flex flex-col gap-1.5">
          @if (course().is_free) {
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-500 text-white shadow-sm">
              {{ 'COURSES.FREE' | translate }}
            </span>
          }
          @if (course().is_featured) {
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500 text-white shadow-sm">
              {{ 'COURSES.FEATURED' | translate }}
            </span>
          }
          @if (course().is_new) {
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500 text-white shadow-sm">
              {{ 'COURSES.NEW' | translate }}
            </span>
          }
          @if (hasDiscount()) {
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500 text-white shadow-sm">
              -{{ discountPercent() }}%
            </span>
          }
        </div>

        <!-- Duration Badge -->
        <div class="absolute bottom-3 end-3">
          <span class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-black/70 text-white backdrop-blur-sm">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            {{ course().duration_seconds | duration }}
          </span>
        </div>

        <!-- Level Badge -->
        <div class="absolute bottom-3 start-3">
          <span
            class="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium backdrop-blur-sm"
            [ngClass]="levelBadgeClass()"
          >
            {{ levelLabel() }}
          </span>
        </div>
      </div>

      <!-- Content -->
      <div class="p-4">
        <!-- Category -->
        <div class="mb-2">
          <span class="text-xs font-medium text-blue-600 dark:text-blue-400">
            {{ course().category.name }}
          </span>
        </div>

        <!-- Title -->
        <h3 class="text-base font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
          {{ course().title }}
        </h3>

        <!-- Instructor -->
        <div class="flex items-center gap-2 mb-3">
          @if (course().instructor.avatar) {
            <img
              [src]="course().instructor.avatar"
              [alt]="instructorName()"
              class="w-6 h-6 rounded-full object-cover"
            />
          } @else {
            <div class="w-6 h-6 rounded-full bg-gray-200 dark:bg-slate-600 flex items-center justify-center">
              <span class="text-[10px] font-medium text-gray-600 dark:text-gray-300">
                {{ course().instructor.first_name.charAt(0) }}
              </span>
            </div>
          }
          <span class="text-sm text-gray-600 dark:text-gray-400 truncate">
            {{ instructorName() }}
          </span>
        </div>

        <!-- Rating & Enrollment -->
        <div class="flex items-center justify-between mb-3">
          <app-rating-stars
            [rating]="course().rating"
            [readonly]="true"
            size="sm"
            [showValue]="true"
            [showCount]="true"
            [reviewCount]="course().review_count"
          />
          <div class="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
            </svg>
            {{ course().enrollment_count | number }}
          </div>
        </div>

        <!-- Stats Row -->
        <div class="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-3">
          <span class="flex items-center gap-1">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
            </svg>
            {{ course().lesson_count }} {{ 'COURSES.LESSONS' | translate }}
          </span>
        </div>

        <!-- Progress Bar (if enrolled) -->
        @if (course().is_enrolled && course().progress != null) {
          <div class="mb-3">
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-xs font-medium text-gray-700 dark:text-gray-300">{{ 'COURSES.PROGRESS' | translate }}</span>
              <span class="text-xs font-bold text-blue-600 dark:text-blue-400">{{ course().progress }}%</span>
            </div>
            <div class="w-full h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                [style.width.%]="course().progress"
                [ngClass]="{
                  'bg-blue-500': course().progress! < 100,
                  'bg-green-500': course().progress! === 100
                }"
              ></div>
            </div>
          </div>
        }

        <!-- Price -->
        <div class="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-slate-700">
          @if (course().is_enrolled) {
            <span class="inline-flex items-center gap-1 text-sm font-semibold text-green-600 dark:text-green-400">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
              </svg>
              {{ 'COURSES.ENROLLED' | translate }}
            </span>
          } @else if (course().is_free) {
            <span class="text-lg font-bold text-green-600 dark:text-green-400">{{ 'COURSES.FREE' | translate }}</span>
          } @else {
            <div class="flex items-center gap-2">
              @if (hasDiscount()) {
                <span class="text-lg font-bold text-gray-900 dark:text-white">
                  {{ course().discount_price | number:'1.2-2' }} {{ 'COURSES.CURRENCY_TND' | translate }}
                </span>
                <span class="text-sm text-gray-400 line-through">
                  {{ course().price | number:'1.2-2' }} {{ 'COURSES.CURRENCY_TND' | translate }}
                </span>
              } @else {
                <span class="text-lg font-bold text-gray-900 dark:text-white">
                  {{ course().price | number:'1.2-2' }} {{ 'COURSES.CURRENCY_TND' | translate }}
                </span>
              }
            </div>
          }

          <!-- Quick action -->
          @if (!course().is_enrolled) {
            <span class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white dark:group-hover:bg-blue-500 transition-colors duration-300">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
              </svg>
            </span>
          }
        </div>
      </div>
    </a>
  `,
})
export class CourseCardComponent {
  private translate = inject(TranslateService);
  course = input.required<Course>();

  instructorName = computed(() => {
    const inst = this.course().instructor;
    return `${inst.first_name} ${inst.last_name}`;
  });

  hasDiscount = computed(() => {
    const c = this.course();
    return c.discount_price != null && c.discount_price < c.price && !c.is_free;
  });

  discountPercent = computed(() => {
    const c = this.course();
    if (!c.discount_price || c.discount_price >= c.price) return 0;
    return Math.round(((c.price - c.discount_price) / c.price) * 100);
  });

  levelLabel = computed(() => {
    const keys: Record<string, string> = {
      beginner: 'COURSES.LEVEL_BEGINNER',
      intermediate: 'COURSES.LEVEL_INTERMEDIATE',
      advanced: 'COURSES.LEVEL_ADVANCED',
    };
    const key = keys[this.course().level];
    return key ? this.translate.instant(key) : this.course().level;
  });

  levelBadgeClass = computed(() => {
    const classes: Record<string, string> = {
      beginner: 'bg-emerald-500/80 text-white',
      intermediate: 'bg-amber-500/80 text-white',
      advanced: 'bg-red-500/80 text-white',
    };
    return classes[this.course().level] || 'bg-gray-500/80 text-white';
  });
}
