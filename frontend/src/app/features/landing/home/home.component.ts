import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

interface Course {
  id: string;
  title: string;
  slug: string;
  thumbnail: string;
  instructor: { first_name: string; last_name: string; avatar: string };
  price: number;
  original_price?: number;
  rating: number;
  enrollment_count: number;
  category: { name: string };
  level: string;
}

interface Testimonial {
  id: string;
  name: string;
  role: string;
  avatar: string;
  content: string;
  rating: number;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <!-- Hero Section -->
    <section class="relative bg-gradient-to-bl from-teal-900 via-teal-800 to-emerald-900 overflow-hidden">
      <div class="absolute inset-0 opacity-10">
        <div class="absolute top-20 right-20 w-72 h-72 bg-amber-400 rounded-full blur-3xl"></div>
        <div class="absolute bottom-20 left-20 w-96 h-96 bg-teal-400 rounded-full blur-3xl"></div>
      </div>
      <div class="container mx-auto px-4 py-20 lg:py-32 relative z-10">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div class="text-center lg:text-right">
            <span class="inline-block bg-amber-400/20 text-amber-300 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              {{ 'HOME.HERO_BADGE' | translate }}
            </span>
            <h1 class="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              {{ 'HOME.HERO_TITLE' | translate }}
            </h1>
            <p class="text-xl text-teal-100 mb-8 leading-relaxed">
              {{ 'HOME.HERO_SUBTITLE' | translate }}
            </p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a routerLink="/courses"
                class="bg-amber-400 hover:bg-amber-500 text-gray-900 dark:text-gray-900 font-bold py-4 px-8 rounded-xl text-lg transition-all duration-300 transform hover:scale-105 shadow-lg dark:shadow-slate-900/30">
                {{ 'HOME.HERO_CTA' | translate }}
              </a>
              <a routerLink="/auth/register"
                class="bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-8 rounded-xl text-lg transition-all duration-300 border border-white/30">
                {{ 'HOME.HERO_REGISTER' | translate }}
              </a>
            </div>
          </div>
          <div class="hidden lg:flex justify-center">
            <div class="relative w-full max-w-lg">
              <div class="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <div class="space-y-4">
                  <div class="flex items-center gap-4 bg-white/10 rounded-xl p-4">
                    <div class="w-12 h-12 bg-amber-400 rounded-lg flex items-center justify-center text-2xl">📹</div>
                    <div>
                      <div class="text-white font-semibold">{{ 'HOME.VIDEO_LESSONS' | translate }}</div>
                      <div class="text-teal-200 text-sm">{{ 'HOME.VIDEO_COUNT' | translate }}</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-4 bg-white/10 rounded-xl p-4">
                    <div class="w-12 h-12 bg-green-400 rounded-lg flex items-center justify-center text-2xl">📝</div>
                    <div>
                      <div class="text-white font-semibold">{{ 'HOME.INTERACTIVE_EXERCISES' | translate }}</div>
                      <div class="text-teal-200 text-sm">{{ 'HOME.TEST_KNOWLEDGE' | translate }}</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-4 bg-white/10 rounded-xl p-4">
                    <div class="w-12 h-12 bg-purple-400 rounded-lg flex items-center justify-center text-2xl">🎓</div>
                    <div>
                      <div class="text-white font-semibold">{{ 'HOME.CERTIFIED' | translate }}</div>
                      <div class="text-teal-200 text-sm">{{ 'HOME.GET_CERTIFICATE' | translate }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats Section -->
    <section class="bg-white dark:bg-slate-800 py-16 -mt-8 relative z-20">
      <div class="container mx-auto px-4">
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-xl dark:shadow-slate-900/30 p-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          @for (stat of stats; track stat.label) {
            <div class="text-center">
              <div class="text-3xl md:text-4xl font-bold text-teal-800 dark:text-teal-400 mb-2">{{ stat.value }}</div>
              <div class="text-gray-500 dark:text-gray-400 font-medium">{{ stat.label | translate }}</div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Featured Courses -->
    <section class="bg-gray-50 dark:bg-slate-900 py-20">
      <div class="container mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">{{ 'HOME.FEATURED_COURSES' | translate }}</h2>
          <p class="text-gray-600 dark:text-gray-400 text-lg">{{ 'HOME.FEATURED_COURSES_DESC' | translate }}</p>
        </div>

        @if (loadingCourses()) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            @for (i of [1,2,3,4]; track i) {
              <div class="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-md dark:shadow-slate-900/30 animate-pulse">
                <div class="h-48 bg-gray-200 dark:bg-slate-700"></div>
                <div class="p-5 space-y-3">
                  <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/3"></div>
                  <div class="h-5 bg-gray-200 dark:bg-slate-700 rounded w-3/4"></div>
                  <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/2"></div>
                  <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/4"></div>
                </div>
              </div>
            }
          </div>
        } @else {
          <div class="relative">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              @for (course of visibleCourses(); track course.id) {
                <a [routerLink]="['/courses', course.slug]"
                   class="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-md dark:shadow-slate-900/30 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
                  <div class="relative h-48 overflow-hidden">
                    <img [src]="course.thumbnail" [alt]="course.title"
                         class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                    @if (course.original_price && course.original_price > course.price) {
                      <span class="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                        {{ 'HOME.DISCOUNT' | translate }} {{ getDiscount(course) }}%
                      </span>
                    }
                    <span class="absolute top-3 right-3 bg-teal-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                      {{ course.category?.name }}
                    </span>
                  </div>
                  <div class="p-5">
                    <h3 class="font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                      {{ course.title }}
                    </h3>
                    <div class="flex items-center gap-2 mb-3">
                      <img [src]="course.instructor.avatar || 'assets/images/default-avatar.png'"
                           class="w-6 h-6 rounded-full object-cover"
                           [alt]="course.instructor.first_name">
                      <span class="text-sm text-gray-500 dark:text-gray-400">
                        {{ course.instructor.first_name }} {{ course.instructor.last_name }}
                      </span>
                    </div>
                    <div class="flex items-center gap-1 mb-3">
                      <div class="flex">
                        @for (star of [1,2,3,4,5]; track star) {
                          <svg class="w-4 h-4" [class]="star <= course.rating ? 'text-amber-400' : 'text-gray-300 dark:text-gray-600'" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                          </svg>
                        }
                      </div>
                      <span class="text-sm text-gray-500 dark:text-gray-400">({{ course.enrollment_count }})</span>
                    </div>
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <span class="text-xl font-bold text-teal-800 dark:text-teal-400">{{ course.price }} {{ 'COURSES.CURRENCY_TND' | translate }}</span>
                        @if (course.original_price && course.original_price > course.price) {
                          <span class="text-sm text-gray-400 dark:text-gray-500 line-through">{{ course.original_price }} {{ 'COURSES.CURRENCY_TND' | translate }}</span>
                        }
                      </div>
                      @if (course.price === 0) {
                        <span class="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold px-3 py-1 rounded-full">{{ 'HOME.FREE_BADGE' | translate }}</span>
                      }
                    </div>
                  </div>
                </a>
              }
            </div>
            @if (featuredCourses().length > 4) {
              <div class="flex justify-center mt-8 gap-3">
                <button (click)="prevCourses()"
                        class="w-10 h-10 rounded-full bg-white dark:bg-slate-800 shadow-md dark:shadow-slate-900/30 flex items-center justify-center hover:bg-teal-50 dark:hover:bg-slate-700 transition-colors">
                  <svg class="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
                <button (click)="nextCourses()"
                        class="w-10 h-10 rounded-full bg-white dark:bg-slate-800 shadow-md dark:shadow-slate-900/30 flex items-center justify-center hover:bg-teal-50 dark:hover:bg-slate-700 transition-colors">
                  <svg class="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
                  </svg>
                </button>
              </div>
            }
          </div>
        }

        <div class="text-center mt-10">
          <a routerLink="/courses"
             class="inline-block bg-teal-800 hover:bg-teal-900 dark:bg-teal-700 dark:hover:bg-teal-600 text-white font-bold py-3 px-8 rounded-xl transition-all duration-300">
            {{ 'HOME.VIEW_ALL_COURSES' | translate }}
          </a>
        </div>
      </div>
    </section>

    <!-- Content Types -->
    <section class="bg-white dark:bg-slate-800 py-20">
      <div class="container mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">{{ 'HOME.CONTENT_TYPES' | translate }}</h2>
          <p class="text-gray-600 dark:text-gray-400 text-lg">{{ 'HOME.CONTENT_TYPES_DESC' | translate }}</p>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          @for (type of contentTypes; track type.title) {
            <div class="text-center p-6 rounded-2xl hover:bg-teal-50 dark:hover:bg-slate-700 transition-colors group cursor-pointer border border-gray-100 dark:border-slate-700 hover:border-teal-200 dark:hover:border-teal-600">
              <div class="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center text-3xl transition-transform group-hover:scale-110"
                   [class]="type.bgColor">
                {{ type.icon }}
              </div>
              <h3 class="font-bold text-gray-900 dark:text-white mb-1">{{ type.title }}</h3>
              <p class="text-sm text-gray-500 dark:text-gray-400">{{ type.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Subscription Plans -->
    <section class="bg-gradient-to-b from-gray-50 to-white dark:from-slate-900 dark:to-slate-800 py-20">
      <div class="container mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">{{ 'HOME.SUBSCRIPTION_PLANS' | translate }}</h2>
          <p class="text-gray-600 dark:text-gray-400 text-lg">{{ 'HOME.SUBSCRIPTION_PLANS_DESC' | translate }}</p>
        </div>
        <div class="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          @for (plan of plans; track plan.name) {
            <div class="relative rounded-2xl p-8 transition-all duration-300 hover:-translate-y-2"
                 [class]="plan.featured ? 'bg-teal-800 text-white shadow-2xl scale-105' : 'bg-white dark:bg-slate-800 text-gray-900 dark:text-white shadow-lg dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700'">
              @if (plan.featured) {
                <span class="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-400 text-gray-900 text-sm font-bold px-6 py-1.5 rounded-full">
                  {{ 'HOME.MOST_POPULAR' | translate }}
                </span>
              }
              <div class="text-center mb-8">
                <h3 class="text-xl font-bold mb-2">{{ plan.name }}</h3>
                <div class="flex items-baseline justify-center gap-1">
                  <span class="text-4xl font-bold">{{ plan.price }}</span>
                  <span class="text-lg" [class]="plan.featured ? 'text-teal-200' : 'text-gray-500 dark:text-gray-400'">{{ 'HOME.CURRENCY_MONTH' | translate }}</span>
                </div>
              </div>
              <ul class="space-y-4 mb-8">
                @for (feature of plan.features; track feature) {
                  <li class="flex items-center gap-3">
                    <svg class="w-5 h-5 flex-shrink-0" [class]="plan.featured ? 'text-amber-400' : 'text-green-500'" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                    </svg>
                    <span>{{ feature }}</span>
                  </li>
                }
              </ul>
              <button class="w-full py-3 px-6 rounded-xl font-bold transition-all duration-300"
                      [class]="plan.featured
                        ? 'bg-amber-400 hover:bg-amber-500 text-gray-900'
                        : 'bg-teal-800 hover:bg-teal-900 dark:bg-teal-700 dark:hover:bg-teal-600 text-white'">
                {{ 'HOME.START_NOW' | translate }}
              </button>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section class="bg-white dark:bg-slate-800 py-20">
      <div class="container mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">{{ 'HOME.TESTIMONIALS' | translate }}</h2>
          <p class="text-gray-600 dark:text-gray-400 text-lg">{{ 'HOME.TESTIMONIALS_DESC' | translate }}</p>
        </div>
        <div class="grid md:grid-cols-3 gap-8">
          @for (t of testimonials; track t.id) {
            <div class="bg-gray-50 dark:bg-slate-900 rounded-2xl p-8 hover:shadow-lg dark:hover:shadow-slate-900/30 transition-all duration-300">
              <div class="flex items-center gap-1 mb-4">
                @for (star of [1,2,3,4,5]; track star) {
                  <svg class="w-5 h-5" [class]="star <= t.rating ? 'text-amber-400' : 'text-gray-300 dark:text-gray-600'" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                  </svg>
                }
              </div>
              <p class="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">{{ t.content }}</p>
              <div class="flex items-center gap-4">
                <img [src]="t.avatar" [alt]="t.name" class="w-12 h-12 rounded-full object-cover">
                <div>
                  <div class="font-bold text-gray-900 dark:text-white">{{ t.name }}</div>
                  <div class="text-sm text-gray-500 dark:text-gray-400">{{ t.role }}</div>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="bg-gray-50 dark:bg-slate-900 py-20">
      <div class="container mx-auto px-4 max-w-3xl">
        <div class="text-center mb-12">
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">{{ 'HOME.FAQ_TITLE' | translate }}</h2>
          <p class="text-gray-600 dark:text-gray-400 text-lg">{{ 'HOME.FAQ_DESC' | translate }}</p>
        </div>
        <div class="space-y-4">
          @for (faq of faqs; track faq.question; let i = $index) {
            <div class="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm dark:shadow-slate-900/30">
              <button (click)="toggleFaq(i)"
                      class="w-full flex items-center justify-between p-6 text-right hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                <span class="font-bold text-gray-900 dark:text-white text-lg">{{ faq.question }}</span>
                <svg class="w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform duration-300"
                     [class.rotate-180]="openFaqIndex() === i"
                     fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                </svg>
              </button>
              @if (openFaqIndex() === i) {
                <div class="px-6 pb-6 text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-slate-700 pt-4">
                  {{ faq.answer }}
                </div>
              }
            </div>
          }
        </div>
      </div>
    </section>

    <!-- App Download -->
    <section class="bg-gradient-to-bl from-teal-900 via-teal-800 to-emerald-900 py-20">
      <div class="container mx-auto px-4">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div class="text-center lg:text-right">
            <h2 class="text-3xl md:text-4xl font-bold text-white mb-6">{{ 'HOME.DOWNLOAD_APP' | translate }}</h2>
            <p class="text-teal-200 text-lg mb-8 leading-relaxed">
              {{ 'HOME.DOWNLOAD_APP_DESC' | translate }}
            </p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a href="#" class="inline-flex items-center gap-3 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl border border-white/30 transition-all duration-300">
                <svg class="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                </svg>
                <div class="text-right">
                  <div class="text-xs text-teal-200">{{ 'HOME.DOWNLOAD_FROM' | translate }}</div>
                  <div class="font-bold">App Store</div>
                </div>
              </a>
              <a href="#" class="inline-flex items-center gap-3 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl border border-white/30 transition-all duration-300">
                <svg class="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.199l2.302 2.302c.659.41.659 1.384 0 1.793l-2.302 2.302L15.395 12l2.303-2.492zM5.864 2.658L16.8 8.99l-2.302 2.302L5.864 2.658z"/>
                </svg>
                <div class="text-right">
                  <div class="text-xs text-teal-200">{{ 'HOME.DOWNLOAD_FROM' | translate }}</div>
                  <div class="font-bold">Google Play</div>
                </div>
              </a>
            </div>
          </div>
          <div class="hidden lg:flex justify-center">
            <div class="w-64 h-[500px] bg-white/10 rounded-[3rem] border-4 border-white/20 p-4 backdrop-blur-sm">
              <div class="w-full h-full bg-white/5 rounded-[2.5rem] flex items-center justify-center">
                <span class="text-6xl">📱</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class HomeComponent implements OnInit {
  featuredCourses = signal<Course[]>([]);
  loadingCourses = signal(true);
  carouselIndex = signal(0);
  openFaqIndex = signal<number | null>(null);

  visibleCourses = computed(() => {
    const courses = this.featuredCourses();
    const idx = this.carouselIndex();
    if (courses.length <= 4) return courses;
    return courses.slice(idx, idx + 4);
  });

  stats = [
    { value: '+500', label: 'HOME.STAT_INSTRUCTORS' },
    { value: '+10,000', label: 'HOME.STAT_STUDENTS' },
    { value: '+5,000', label: 'HOME.STAT_LESSONS' },
    { value: '+200', label: 'HOME.STAT_COURSES' },
  ];

  contentTypes = [
    { icon: '🎬', title: 'فيديوهات', desc: 'دروس مسجلة', bgColor: 'bg-red-100 dark:bg-red-900/30' },
    { icon: '📝', title: 'تمارين', desc: 'تفاعلية', bgColor: 'bg-teal-100 dark:bg-teal-900/30' },
    { icon: '📖', title: 'مجلات', desc: 'علمية وتربوية', bgColor: 'bg-green-100 dark:bg-green-900/30' },
    { icon: '🔴', title: 'جلسات مباشرة', desc: 'مع الأساتذة', bgColor: 'bg-purple-100 dark:bg-purple-900/30' },
    { icon: '💬', title: 'منتدى', desc: 'نقاش وتبادل', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30' },
    { icon: '📋', title: 'امتحانات', desc: 'تقييم شامل', bgColor: 'bg-orange-100 dark:bg-orange-900/30' },
  ];

  plans = [
    {
      name: 'مجاني',
      price: '0',
      featured: false,
      features: [
        'الوصول لـ 10 دروس مجانية',
        'المنتدى التعليمي',
        'تمارين أساسية',
        'محتوى محدود',
      ],
    },
    {
      name: 'بريميوم',
      price: '29',
      featured: true,
      features: [
        'جميع الدورات والدروس',
        'تمارين غير محدودة',
        'جلسات مباشرة',
        'شهادات معتمدة',
        'دعم أولوي',
      ],
    },
    {
      name: 'مؤسسات',
      price: '99',
      featured: false,
      features: [
        'كل مزايا بريميوم',
        'لوحة تحكم المؤسسة',
        'تقارير متقدمة',
        'دعم مخصص 24/7',
        'API مخصص',
      ],
    },
  ];

  testimonials: Testimonial[] = [
    {
      id: '1',
      name: 'أحمد بن سالم',
      role: 'طالب باكالوريا',
      avatar: 'assets/images/testimonials/1.jpg',
      content: 'بفضل آفاق تحصلت على معدل ممتاز في الباكالوريا. الدروس واضحة والأساتذة ممتازين.',
      rating: 5,
    },
    {
      id: '2',
      name: 'فاطمة الزهراء',
      role: 'أستاذة رياضيات',
      avatar: 'assets/images/testimonials/2.jpg',
      content: 'المنصة ساعدتني في الوصول إلى آلاف الطلاب. أدوات إنشاء المحتوى سهلة وفعالة.',
      rating: 5,
    },
    {
      id: '3',
      name: 'محمد العربي',
      role: 'ولي أمر',
      avatar: 'assets/images/testimonials/3.jpg',
      content: 'أتابع تقدم أبنائي بسهولة. المنصة آمنة والمحتوى يتوافق مع المنهج التونسي.',
      rating: 4,
    },
  ];

  faqs = [
    {
      question: 'هل المنصة مجانية؟',
      answer: 'نعم، يمكنك التسجيل مجاناً والوصول إلى محتوى تعليمي محدود. للوصول الكامل، يمكنك الاشتراك في خطة بريميوم بسعر 29 د.ت شهرياً.',
    },
    {
      question: 'هل المحتوى يتوافق مع المنهج التونسي؟',
      answer: 'بالتأكيد! جميع دروسنا مُعدّة من قبل أساتذة تونسيين معتمدين وتتوافق بالكامل مع المنهج الرسمي لوزارة التربية.',
    },
    {
      question: 'كيف أتواصل مع الأساتذة؟',
      answer: 'يمكنك التواصل مع الأساتذة عبر منتدى الدورة، الرسائل المباشرة، أو حضور الجلسات المباشرة المجدولة.',
    },
    {
      question: 'هل أحصل على شهادة؟',
      answer: 'نعم، عند إتمام أي دورة بنجاح، تحصل على شهادة رقمية معتمدة يمكنك مشاركتها على ملفك الشخصي أو LinkedIn.',
    },
    {
      question: 'ما هي وسائل الدفع المتاحة؟',
      answer: 'نقبل الدفع عبر البطاقات البنكية، Flouci، Konnect، والتحويل البنكي المباشر.',
    },
  ];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadFeaturedCourses();
  }

  loadFeaturedCourses(): void {
    this.api.get<{ results: Course[] }>('courses/', { featured: 'true', page_size: '8' }).subscribe({
      next: (res) => {
        this.featuredCourses.set(res.results || []);
        this.loadingCourses.set(false);
      },
      error: () => this.loadingCourses.set(false),
    });
  }

  getDiscount(course: Course): number {
    if (!course.original_price || course.original_price <= course.price) return 0;
    return Math.round(((course.original_price - course.price) / course.original_price) * 100);
  }

  nextCourses(): void {
    const max = Math.max(0, this.featuredCourses().length - 4);
    this.carouselIndex.update((i) => Math.min(i + 1, max));
  }

  prevCourses(): void {
    this.carouselIndex.update((i) => Math.max(i - 1, 0));
  }

  toggleFaq(index: number): void {
    this.openFaqIndex.update((current) => (current === index ? null : index));
  }
}
