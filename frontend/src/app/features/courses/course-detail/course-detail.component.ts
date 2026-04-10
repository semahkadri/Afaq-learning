import { Component, OnInit, signal, computed, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';
import { AuthService } from '@core/auth/auth.service';

interface Lesson {
  id: string;
  title: string;
  type: 'video' | 'exercise' | 'quiz' | 'document' | 'live';
  duration_minutes: number;
  is_preview: boolean;
  order: number;
}

interface Chapter {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

interface Review {
  id: string;
  user: { first_name: string; last_name: string; avatar: string };
  rating: number;
  comment: string;
  created_at: string;
}

interface CourseDetail {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnail: string;
  promo_video: string | null;
  instructor: {
    id: string;
    first_name: string;
    last_name: string;
    avatar: string;
    bio: string;
    courses_count: number;
    students_count: number;
    rating: number;
  };
  price: number;
  original_price?: number;
  rating: number;
  ratings_count: number;
  enrollment_count: number;
  category: { id: string; name: string };
  level: string;
  language: string;
  objectives: string[];
  requirements: string[];
  chapters: Chapter[];
  is_enrolled: boolean;
  duration_hours: number;
  lessons_count: number;
  updated_at: string;
}

interface RatingBreakdown {
  five: number;
  four: number;
  three: number;
  two: number;
  one: number;
}

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    @if (loading()) {
      <div class="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center">
        <div class="animate-spin w-12 h-12 border-4 border-blue-800 dark:border-blue-400 border-t-transparent rounded-full"></div>
      </div>
    } @else if (course()) {
      <!-- Course Header -->
      <section class="bg-gradient-to-l from-gray-900 to-gray-800 py-12">
        <div class="container mx-auto px-4">
          <div class="grid lg:grid-cols-3 gap-8">
            <div class="lg:col-span-2 text-white">
              <div class="flex items-center gap-2 mb-4">
                <a routerLink="/courses" class="text-gray-400 hover:text-white text-sm">{{ 'NAV.COURSES' | translate }}</a>
                <span class="text-gray-500">/</span>
                <span class="text-blue-400 text-sm">{{ course()!.category.name }}</span>
              </div>
              <h1 class="text-3xl md:text-4xl font-bold mb-4">{{ course()!.title }}</h1>
              <p class="text-gray-300 text-lg mb-6 leading-relaxed line-clamp-3">{{ course()!.description }}</p>

              <div class="flex flex-wrap items-center gap-4 mb-6">
                <div class="flex items-center gap-1">
                  <span class="text-yellow-400 font-bold">{{ course()!.rating }}</span>
                  <div class="flex">
                    @for (s of [1,2,3,4,5]; track s) {
                      <svg class="w-4 h-4" [class]="s <= course()!.rating ? 'text-yellow-400' : 'text-gray-500'" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                      </svg>
                    }
                  </div>
                  <span class="text-gray-400 text-sm">({{ course()!.ratings_count }} {{ 'COURSES.REVIEWS' | translate }})</span>
                </div>
                <span class="text-gray-400">|</span>
                <span class="text-gray-300">{{ course()!.enrollment_count }} {{ 'COURSES.STUDENTS' | translate }}</span>
                <span class="text-gray-400">|</span>
                <span class="text-gray-300">{{ course()!.duration_hours }} {{ 'COURSES.HOURS_SUFFIX' | translate }}</span>
                <span class="text-gray-400">|</span>
                <span class="text-gray-300">{{ getLevelLabel(course()!.level) }}</span>
              </div>

              <div class="flex items-center gap-3">
                <img [src]="course()!.instructor.avatar || 'assets/images/default-avatar.png'"
                     class="w-10 h-10 rounded-full object-cover" [alt]="course()!.instructor.first_name">
                <div>
                  <span class="text-gray-400 text-sm">{{ 'COURSES.THE_INSTRUCTOR' | translate }}</span>
                  <div class="text-white font-medium">
                    {{ course()!.instructor.first_name }} {{ course()!.instructor.last_name }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="container mx-auto px-4 py-8">
        <div class="grid lg:grid-cols-3 gap-8">
          <!-- Main Content -->
          <div class="lg:col-span-2 space-y-8">
            <!-- Objectives -->
            @if (course()!.objectives.length > 0) {
              <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 p-8">
                <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6">{{ 'COURSES.WHAT_YOU_LEARN' | translate }}</h2>
                <div class="grid md:grid-cols-2 gap-3">
                  @for (obj of course()!.objectives; track obj) {
                    <div class="flex items-start gap-3">
                      <svg class="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                      </svg>
                      <span class="text-gray-700 dark:text-gray-300">{{ obj }}</span>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- Description -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 p-8">
              <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-4">{{ 'COURSES.COURSE_DESCRIPTION' | translate }}</h2>
              <div class="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line"
                   [class.line-clamp-6]="!showFullDescription()">
                {{ course()!.description }}
              </div>
              <button (click)="showFullDescription.set(!showFullDescription())"
                      class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium mt-3">
                {{ showFullDescription() ? ('BUTTONS.SHOW_LESS' | translate) : ('BUTTONS.SHOW_MORE' | translate) }}
              </button>
            </div>

            <!-- Curriculum -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 p-8">
              <div class="flex items-center justify-between mb-6">
                <h2 class="text-xl font-bold text-gray-900 dark:text-white">{{ 'COURSES.COURSE_CONTENT' | translate }}</h2>
                <div class="text-sm text-gray-500 dark:text-gray-400">
                  {{ course()!.chapters.length }} {{ 'COURSES.SECTION' | translate }} - {{ course()!.lessons_count }} {{ 'COURSES.LESSON' | translate }}
                </div>
              </div>
              <div class="space-y-3">
                @for (chapter of course()!.chapters; track chapter.id; let ci = $index) {
                  <div class="border border-gray-200 dark:border-slate-600 rounded-xl overflow-hidden">
                    <button (click)="toggleChapter(ci)"
                            class="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700 hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors text-right">
                      <div class="flex items-center gap-3">
                        <svg class="w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform"
                             [class.rotate-180]="openChapter() === ci"
                             fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                        </svg>
                        <span class="font-bold text-gray-900 dark:text-white">{{ chapter.title }}</span>
                      </div>
                      <span class="text-sm text-gray-500 dark:text-gray-400">{{ chapter.lessons.length }} {{ 'COURSES.LESSONS' | translate }}</span>
                    </button>
                    @if (openChapter() === ci) {
                      <div class="divide-y divide-gray-100 dark:divide-slate-700">
                        @for (lesson of chapter.lessons; track lesson.id) {
                          <div class="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-slate-700">
                            <div class="flex items-center gap-3">
                              <span class="text-lg">{{ getLessonIcon(lesson.type) }}</span>
                              <span class="text-gray-700 dark:text-gray-300" [class.text-blue-600]="lesson.is_preview" [class.dark:text-blue-400]="lesson.is_preview">
                                {{ lesson.title }}
                              </span>
                              @if (lesson.is_preview) {
                                <span class="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-full">{{ 'COURSES.PREVIEW' | translate }}</span>
                              }
                            </div>
                            <span class="text-sm text-gray-500 dark:text-gray-400">{{ lesson.duration_minutes }} {{ 'COURSES.MINUTES_SUFFIX' | translate }}</span>
                          </div>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            </div>

            <!-- Requirements -->
            @if (course()!.requirements.length > 0) {
              <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 p-8">
                <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-4">{{ 'COURSES.REQUIREMENTS' | translate }}</h2>
                <ul class="space-y-2">
                  @for (req of course()!.requirements; track req) {
                    <li class="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                      <svg class="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clip-rule="evenodd"/>
                      </svg>
                      {{ req }}
                    </li>
                  }
                </ul>
              </div>
            }

            <!-- Instructor -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 p-8">
              <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6">{{ 'COURSES.THE_INSTRUCTOR' | translate }}</h2>
              <div class="flex items-start gap-6">
                <img [src]="course()!.instructor.avatar || 'assets/images/default-avatar.png'"
                     class="w-24 h-24 rounded-2xl object-cover flex-shrink-0"
                     [alt]="course()!.instructor.first_name">
                <div>
                  <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-1">
                    {{ course()!.instructor.first_name }} {{ course()!.instructor.last_name }}
                  </h3>
                  <p class="text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">{{ course()!.instructor.bio }}</p>
                  <div class="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                    <span class="flex items-center gap-1">
                      <svg class="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                      </svg>
                      {{ course()!.instructor.rating }} {{ 'COURSES.REVIEWS' | translate }}
                    </span>
                    <span>{{ course()!.instructor.courses_count }} {{ 'COURSES.LESSON' | translate }}</span>
                    <span>{{ course()!.instructor.students_count }} {{ 'COURSES.STUDENTS' | translate }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Reviews -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 p-8">
              <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6">{{ 'COURSES.RATINGS_REVIEWS' | translate }}</h2>

              <!-- Rating Breakdown -->
              <div class="flex items-center gap-8 mb-8 pb-8 border-b border-gray-100 dark:border-slate-700">
                <div class="text-center">
                  <div class="text-5xl font-bold text-gray-900 dark:text-white">{{ course()!.rating }}</div>
                  <div class="flex justify-center mt-2">
                    @for (s of [1,2,3,4,5]; track s) {
                      <svg class="w-5 h-5" [class]="s <= course()!.rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                      </svg>
                    }
                  </div>
                  <div class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ course()!.ratings_count }} {{ 'COURSES.REVIEWS' | translate }}</div>
                </div>
                <div class="flex-1 space-y-2">
                  @for (bar of ratingBars; track bar.stars) {
                    <div class="flex items-center gap-3">
                      <span class="text-sm text-gray-600 dark:text-gray-400 w-16">{{ bar.stars }} {{ 'COURSES.STARS' | translate }}</span>
                      <div class="flex-1 bg-gray-200 dark:bg-slate-700 rounded-full h-2.5">
                        <div class="bg-yellow-400 rounded-full h-2.5 transition-all" [style.width.%]="bar.percentage"></div>
                      </div>
                      <span class="text-sm text-gray-500 dark:text-gray-400 w-10">{{ bar.percentage }}%</span>
                    </div>
                  }
                </div>
              </div>

              <!-- Review List -->
              <div class="space-y-6">
                @for (review of reviews(); track review.id) {
                  <div class="pb-6 border-b border-gray-100 dark:border-slate-700 last:border-0">
                    <div class="flex items-center gap-3 mb-3">
                      <img [src]="review.user.avatar || 'assets/images/default-avatar.png'"
                           class="w-10 h-10 rounded-full object-cover" [alt]="review.user.first_name">
                      <div>
                        <div class="font-medium text-gray-900 dark:text-white">{{ review.user.first_name }} {{ review.user.last_name }}</div>
                        <div class="flex items-center gap-2">
                          <div class="flex">
                            @for (s of [1,2,3,4,5]; track s) {
                              <svg class="w-3 h-3" [class]="s <= review.rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                              </svg>
                            }
                          </div>
                          <span class="text-xs text-gray-400 dark:text-gray-500">{{ review.created_at | date:'mediumDate' }}</span>
                        </div>
                      </div>
                    </div>
                    <p class="text-gray-700 dark:text-gray-300 leading-relaxed">{{ review.comment }}</p>
                  </div>
                }
              </div>
            </div>

            <!-- Related Courses -->
            @if (relatedCourses().length > 0) {
              <div>
                <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6">{{ 'COURSES.SIMILAR_COURSES' | translate }}</h2>
                <div class="grid md:grid-cols-3 gap-6">
                  @for (rc of relatedCourses(); track rc.id) {
                    <a [routerLink]="['/courses', rc.slug]"
                       class="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm dark:shadow-slate-900/30 hover:shadow-lg transition-all group">
                      <div class="h-36 overflow-hidden">
                        <img [src]="rc.thumbnail" [alt]="rc.title"
                             class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
                      </div>
                      <div class="p-4">
                        <h3 class="font-bold text-gray-900 dark:text-white line-clamp-2 text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400">{{ rc.title }}</h3>
                        <div class="flex items-center justify-between mt-3">
                          <div class="flex items-center gap-1">
                            <svg class="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                            </svg>
                            <span class="text-sm text-gray-700 dark:text-gray-300">{{ rc.rating }}</span>
                          </div>
                          <span class="font-bold text-blue-800 dark:text-blue-400">{{ rc.price === 0 ? ('COURSES.FREE' | translate) : rc.price + ' ' + ('COURSES.CURRENCY_TND' | translate) }}</span>
                        </div>
                      </div>
                    </a>
                  }
                </div>
              </div>
            }
          </div>

          <!-- Sticky Sidebar -->
          <div class="lg:col-span-1">
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg dark:shadow-slate-900/30 p-6 sticky top-4">
              <!-- Promo Video / Thumbnail -->
              <div class="relative rounded-xl overflow-hidden mb-6 cursor-pointer group">
                <img [src]="course()!.thumbnail" [alt]="course()!.title" class="w-full h-48 object-cover">
                @if (course()!.promo_video) {
                  <div class="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/50 transition-colors">
                    <div class="w-16 h-16 bg-white/90 dark:bg-white/80 rounded-full flex items-center justify-center">
                      <svg class="w-8 h-8 text-blue-800 dark:text-blue-600 mr-[-2px]" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/>
                      </svg>
                    </div>
                  </div>
                }
              </div>

              <!-- Price -->
              <div class="flex items-center gap-3 mb-6">
                @if (course()!.price === 0) {
                  <span class="text-3xl font-bold text-green-600 dark:text-green-400">{{ 'COURSES.FREE' | translate }}</span>
                } @else {
                  <span class="text-3xl font-bold text-gray-900 dark:text-white">{{ course()!.price }} {{ 'COURSES.CURRENCY_TND' | translate }}</span>
                  @if (course()!.original_price && course()!.original_price! > course()!.price) {
                    <span class="text-lg text-gray-400 dark:text-gray-500 line-through">{{ course()!.original_price }} {{ 'COURSES.CURRENCY_TND' | translate }}</span>
                    <span class="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-sm font-bold px-3 py-1 rounded-full">
                      -{{ getDiscount() }}%
                    </span>
                  }
                }
              </div>

              <!-- CTA Buttons -->
              @if (course()!.is_enrolled) {
                <a [routerLink]="['/courses', course()!.slug, 'learn']"
                   class="block w-full bg-green-600 dark:bg-green-700 hover:bg-green-700 dark:hover:bg-green-600 text-white font-bold py-4 px-6 rounded-xl text-center transition-colors mb-3">
                  {{ 'COURSES.CONTINUE_LEARNING' | translate }}
                </a>
              } @else {
                <button (click)="enrollCourse()"
                        [disabled]="enrolling()"
                        class="w-full bg-blue-800 hover:bg-blue-900 dark:bg-blue-700 dark:hover:bg-blue-600 disabled:bg-blue-400 dark:disabled:bg-blue-800 text-white font-bold py-4 px-6 rounded-xl transition-colors mb-3 flex items-center justify-center gap-2">
                  @if (enrolling()) {
                    <svg class="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                    </svg>
                  }
                  {{ course()!.price === 0 ? ('COURSES.ENROLL_FREE' | translate) : ('COURSES.BUY_NOW' | translate) }}
                </button>
                @if (course()!.price > 0) {
                  <button (click)="addToCart()"
                          class="w-full border-2 border-blue-800 dark:border-blue-500 text-blue-800 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 font-bold py-3 px-6 rounded-xl transition-colors">
                    {{ 'COURSES.ADD_TO_CART' | translate }}
                  </button>
                }
              }

              <!-- Course Info -->
              <div class="mt-6 space-y-4 text-sm">
                <div class="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                  <span class="text-gray-500 dark:text-gray-400">{{ 'COURSES.LEVEL_LABEL' | translate }}</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ getLevelLabel(course()!.level) }}</span>
                </div>
                <div class="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                  <span class="text-gray-500 dark:text-gray-400">{{ 'COURSES.DURATION_LABEL' | translate }}</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ course()!.duration_hours }} {{ 'COURSES.HOURS_SUFFIX' | translate }}</span>
                </div>
                <div class="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                  <span class="text-gray-500 dark:text-gray-400">{{ 'COURSES.LESSONS' | translate }}</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ course()!.lessons_count }} {{ 'COURSES.LESSON' | translate }}</span>
                </div>
                <div class="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                  <span class="text-gray-500 dark:text-gray-400">{{ 'COURSES.STUDENTS_LABEL' | translate }}</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ course()!.enrollment_count }}</span>
                </div>
                <div class="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                  <span class="text-gray-500 dark:text-gray-400">{{ 'COURSES.LANGUAGE_LABEL' | translate }}</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ course()!.language === 'ar' ? ('COURSES.ARABIC' | translate) : ('COURSES.FRENCH' | translate) }}</span>
                </div>
                <div class="flex items-center justify-between py-2">
                  <span class="text-gray-500 dark:text-gray-400">{{ 'COURSES.LAST_UPDATE_LABEL' | translate }}</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ course()!.updated_at | date:'mediumDate' }}</span>
                </div>
              </div>

              <!-- Share -->
              <div class="mt-6 pt-6 border-t border-gray-100 dark:border-slate-700">
                <h4 class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">{{ 'COURSES.SHARE_COURSE' | translate }}</h4>
                <div class="flex items-center gap-3">
                  <button (click)="share('facebook')" class="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center hover:opacity-90 transition-opacity">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  </button>
                  <button (click)="share('twitter')" class="w-10 h-10 rounded-lg bg-black text-white flex items-center justify-center hover:opacity-90 transition-opacity">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                  </button>
                  <button (click)="share('whatsapp')" class="w-10 h-10 rounded-lg bg-green-500 text-white flex items-center justify-center hover:opacity-90 transition-opacity">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  </button>
                  <button (click)="copyLink()" class="w-10 h-10 rounded-lg bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-400 flex items-center justify-center hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class CourseDetailComponent implements OnInit {
  @Input() slug = '';

  course = signal<CourseDetail | null>(null);
  reviews = signal<Review[]>([]);
  relatedCourses = signal<any[]>([]);
  loading = signal(true);
  enrolling = signal(false);
  showFullDescription = signal(false);
  openChapter = signal<number | null>(0);

  ratingBars = [
    { stars: 5, percentage: 65 },
    { stars: 4, percentage: 20 },
    { stars: 3, percentage: 10 },
    { stars: 2, percentage: 3 },
    { stars: 1, percentage: 2 },
  ];

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadCourse();
  }

  loadCourse(): void {
    this.api.get<CourseDetail>(`courses/${this.slug}/`).subscribe({
      next: (course) => {
        this.course.set(course);
        this.loading.set(false);
        this.loadReviews();
        this.loadRelated(course.category.id);
      },
      error: () => {
        this.loading.set(false);
        this.router.navigate(['/courses']);
      },
    });
  }

  loadReviews(): void {
    this.api.get<{ results: Review[] }>(`courses/${this.slug}/reviews/`).subscribe({
      next: (res) => this.reviews.set(res.results || []),
      error: () => {},
    });
  }

  loadRelated(categoryId: string): void {
    this.api.get<{ results: any[] }>('courses/', { category: categoryId, page_size: '3' }).subscribe({
      next: (res) => {
        const filtered = (res.results || []).filter((c) => c.slug !== this.slug);
        this.relatedCourses.set(filtered.slice(0, 3));
      },
      error: () => {},
    });
  }

  enrollCourse(): void {
    if (!this.authService.authenticated()) {
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: `/courses/${this.slug}` } });
      return;
    }

    const course = this.course();
    if (!course) return;

    if (course.price === 0) {
      this.enrolling.set(true);
      this.api.post(`courses/${this.slug}/enroll/`).subscribe({
        next: () => {
          this.enrolling.set(false);
          this.router.navigate(['/courses', this.slug, 'learn']);
        },
        error: () => this.enrolling.set(false),
      });
    } else {
      this.router.navigate(['/checkout/payment'], { queryParams: { course: this.slug } });
    }
  }

  addToCart(): void {
    this.api.post('cart/add/', { course_id: this.course()?.id }).subscribe({
      next: () => {},
      error: () => {},
    });
  }

  toggleChapter(index: number): void {
    this.openChapter.update((current) => (current === index ? null : index));
  }

  getLevelLabel(level: string): string {
    const labels: Record<string, string> = {
      beginner: 'مبتدئ',
      intermediate: 'متوسط',
      advanced: 'متقدم',
    };
    return labels[level] || level;
  }

  getLessonIcon(type: string): string {
    const icons: Record<string, string> = {
      video: '🎬',
      exercise: '📝',
      quiz: '📋',
      document: '📄',
      live: '🔴',
    };
    return icons[type] || '📄';
  }

  getDiscount(): number {
    const course = this.course();
    if (!course?.original_price || course.original_price <= course.price) return 0;
    return Math.round(((course.original_price - course.price) / course.original_price) * 100);
  }

  share(platform: string): void {
    const url = window.location.href;
    const title = this.course()?.title || '';
    let shareUrl = '';
    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`;
        break;
    }
    if (shareUrl) window.open(shareUrl, '_blank', 'width=600,height=400');
  }

  copyLink(): void {
    navigator.clipboard.writeText(window.location.href);
  }
}
