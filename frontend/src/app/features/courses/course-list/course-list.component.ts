import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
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
  category: { id: string; name: string };
  level: string;
  is_free: boolean;
  duration_hours: number;
  lessons_count: number;
}

interface Category {
  id: string;
  name: string;
  courses_count: number;
}

interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, TranslateModule],
  template: `
    <div class="bg-gray-50 dark:bg-slate-900 min-h-screen">
      <!-- Page Header -->
      <section class="bg-gradient-to-l from-blue-900 to-blue-800 py-12">
        <div class="container mx-auto px-4">
          <h1 class="text-3xl md:text-4xl font-bold text-white mb-4">{{ 'COURSES.ALL_COURSES' | translate }}</h1>
          <p class="text-blue-200 text-lg">{{ 'COURSES.DISCOVER_COURSES' | translate }}</p>

          <!-- Search Bar -->
          <div class="mt-8 max-w-2xl">
            <div class="relative">
              <input type="text"
                     [ngModel]="searchQuery()"
                     (ngModelChange)="onSearch($event)"
                     class="w-full px-5 py-4 pr-12 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:ring-4 focus:ring-blue-300/50 bg-white dark:bg-slate-800"
                     [placeholder]="'COURSES.SEARCH_PLACEHOLDER' | translate">
              <svg class="w-6 h-6 text-gray-400 dark:text-gray-500 absolute top-1/2 -translate-y-1/2 right-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </div>
          </div>
        </div>
      </section>

      <div class="container mx-auto px-4 py-8">
        <div class="flex flex-col lg:flex-row gap-8">
          <!-- Sidebar Filters -->
          <aside class="lg:w-72 flex-shrink-0">
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 p-6 sticky top-4 space-y-6">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-gray-900 dark:text-white text-lg">{{ 'COURSES.FILTERS' | translate }}</h3>
                <button (click)="resetFilters()" class="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                  {{ 'COURSES.RESET_FILTERS' | translate }}
                </button>
              </div>

              <!-- Category Filter -->
              <div>
                <h4 class="font-medium text-gray-900 dark:text-white mb-3">{{ 'COURSES.CATEGORY' | translate }}</h4>
                <div class="space-y-2 max-h-48 overflow-y-auto">
                  @for (cat of categories(); track cat.id) {
                    <label class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700 p-1.5 rounded-lg">
                      <input type="radio" name="category"
                             [value]="cat.id"
                             [checked]="selectedCategory() === cat.id"
                             (change)="selectedCategory.set(cat.id); loadCourses()"
                             class="w-4 h-4 text-blue-600">
                      <span class="text-sm text-gray-700 dark:text-gray-300 flex-1">{{ cat.name }}</span>
                      <span class="text-xs text-gray-400 dark:text-gray-500">({{ cat.courses_count }})</span>
                    </label>
                  }
                </div>
              </div>

              <!-- Level Filter -->
              <div>
                <h4 class="font-medium text-gray-900 dark:text-white mb-3">{{ 'COURSES.LEVEL' | translate }}</h4>
                <div class="space-y-2">
                  @for (lvl of levelOptions; track lvl.value) {
                    <label class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700 p-1.5 rounded-lg">
                      <input type="radio" name="level"
                             [value]="lvl.value"
                             [checked]="selectedLevel() === lvl.value"
                             (change)="selectedLevel.set(lvl.value); loadCourses()"
                             class="w-4 h-4 text-blue-600">
                      <span class="text-sm text-gray-700 dark:text-gray-300">{{ lvl.label }}</span>
                    </label>
                  }
                </div>
              </div>

              <!-- Price Filter -->
              <div>
                <h4 class="font-medium text-gray-900 dark:text-white mb-3">{{ 'COURSES.PRICE' | translate }}</h4>
                <div class="space-y-2">
                  @for (opt of priceOptions; track opt.value) {
                    <label class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700 p-1.5 rounded-lg">
                      <input type="radio" name="price"
                             [value]="opt.value"
                             [checked]="selectedPrice() === opt.value"
                             (change)="selectedPrice.set(opt.value); loadCourses()"
                             class="w-4 h-4 text-blue-600">
                      <span class="text-sm text-gray-700 dark:text-gray-300">{{ opt.label }}</span>
                    </label>
                  }
                </div>
              </div>

              <!-- Rating Filter -->
              <div>
                <h4 class="font-medium text-gray-900 dark:text-white mb-3">{{ 'COURSES.RATING' | translate }}</h4>
                <div class="space-y-2">
                  @for (r of [4, 3, 2, 1]; track r) {
                    <label class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700 p-1.5 rounded-lg"
                           (click)="selectedRating.set(r); loadCourses()">
                      <input type="radio" name="rating"
                             [checked]="selectedRating() === r"
                             class="w-4 h-4 text-blue-600">
                      <div class="flex items-center gap-1">
                        @for (s of [1,2,3,4,5]; track s) {
                          <svg class="w-4 h-4" [class]="s <= r ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                          </svg>
                        }
                        <span class="text-xs text-gray-500 dark:text-gray-400 mr-1">{{ 'COURSES.RATING_AND_UP' | translate }}</span>
                      </div>
                    </label>
                  }
                </div>
              </div>
            </div>
          </aside>

          <!-- Main Content -->
          <main class="flex-1">
            <!-- Sort & View Controls -->
            <div class="flex items-center justify-between mb-6 bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm dark:shadow-slate-900/30">
              <div class="text-sm text-gray-500 dark:text-gray-400">
                {{ 'COURSES.SHOWING_RESULTS' | translate }}
              </div>
              <div class="flex items-center gap-4">
                <select [ngModel]="sortBy()"
                        (ngModelChange)="sortBy.set($event); loadCourses()"
                        class="px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500">
                  @for (opt of sortOptions; track opt.value) {
                    <option [value]="opt.value">{{ opt.label }}</option>
                  }
                </select>
                <div class="flex border border-gray-200 dark:border-slate-600 rounded-lg overflow-hidden">
                  <button (click)="viewMode.set('grid')"
                          class="p-2"
                          [class]="viewMode() === 'grid' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-700 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-600'">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
                    </svg>
                  </button>
                  <button (click)="viewMode.set('list')"
                          class="p-2"
                          [class]="viewMode() === 'list' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-700 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-600'">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Loading State -->
            @if (loading()) {
              <div class="grid gap-6" [class]="viewMode() === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'">
                @for (i of [1,2,3,4,5,6]; track i) {
                  <div class="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm dark:shadow-slate-900/30 animate-pulse">
                    <div class="h-44 bg-gray-200 dark:bg-slate-700"></div>
                    <div class="p-5 space-y-3">
                      <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-2/3"></div>
                      <div class="h-3 bg-gray-200 dark:bg-slate-700 rounded w-1/2"></div>
                      <div class="h-3 bg-gray-200 dark:bg-slate-700 rounded w-1/3"></div>
                    </div>
                  </div>
                }
              </div>
            } @else if (courses().length === 0) {
              <div class="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl">
                <div class="text-6xl mb-4">🔍</div>
                <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">{{ 'COURSES.NO_RESULTS' | translate }}</h3>
                <p class="text-gray-500 dark:text-gray-400 mb-6">{{ 'COURSES.NO_RESULTS_DESC' | translate }}</p>
                <button (click)="resetFilters()" class="bg-blue-800 dark:bg-blue-700 text-white px-6 py-2 rounded-xl hover:bg-blue-900 dark:hover:bg-blue-600 transition-colors">
                  {{ 'COURSES.RESET_FILTERS' | translate }}
                </button>
              </div>
            } @else {
              <!-- Course Grid -->
              <div class="grid gap-6" [class]="viewMode() === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'">
                @for (course of courses(); track course.id) {
                  <a [routerLink]="['/courses', course.slug]"
                     class="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm dark:shadow-slate-900/30 hover:shadow-lg transition-all duration-300 group"
                     [class]="viewMode() === 'list' ? 'flex flex-row' : 'flex flex-col'">
                    <div class="relative overflow-hidden"
                         [class]="viewMode() === 'list' ? 'w-64 flex-shrink-0' : 'h-44'">
                      <img [src]="course.thumbnail" [alt]="course.title"
                           class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                      @if (course.is_free) {
                        <span class="absolute top-3 left-3 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">{{ 'COURSES.FREE' | translate }}</span>
                      }
                      @if (course.original_price && course.original_price > course.price) {
                        <span class="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                          -{{ getDiscount(course) }}%
                        </span>
                      }
                    </div>
                    <div class="p-5 flex-1 flex flex-col">
                      <span class="text-xs text-blue-600 dark:text-blue-400 font-semibold mb-1">{{ course.category?.name }}</span>
                      <h3 class="font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {{ course.title }}
                      </h3>
                      <div class="flex items-center gap-2 mb-2">
                        <img [src]="course.instructor.avatar || 'assets/images/default-avatar.png'"
                             class="w-5 h-5 rounded-full object-cover" [alt]="course.instructor.first_name">
                        <span class="text-sm text-gray-500 dark:text-gray-400">{{ course.instructor.first_name }} {{ course.instructor.last_name }}</span>
                      </div>
                      <div class="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-3">
                        <span class="flex items-center gap-1">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                          </svg>
                          {{ course.duration_hours }} {{ 'COURSES.HOURS_SUFFIX' | translate }}
                        </span>
                        <span class="flex items-center gap-1">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                          </svg>
                          {{ course.lessons_count }} {{ 'COURSES.LESSONS_SUFFIX' | translate }}
                        </span>
                      </div>
                      <div class="flex items-center justify-between mt-auto pt-3 border-t border-gray-100 dark:border-slate-700">
                        <div class="flex items-center gap-1">
                          <svg class="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                          </svg>
                          <span class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ course.rating }}</span>
                          <span class="text-xs text-gray-400 dark:text-gray-500">({{ course.enrollment_count }})</span>
                        </div>
                        <div>
                          @if (course.is_free) {
                            <span class="text-lg font-bold text-green-600 dark:text-green-400">{{ 'COURSES.FREE' | translate }}</span>
                          } @else {
                            <span class="text-lg font-bold text-blue-800 dark:text-blue-400">{{ course.price }} {{ 'COURSES.CURRENCY_TND' | translate }}</span>
                            @if (course.original_price && course.original_price > course.price) {
                              <span class="text-sm text-gray-400 dark:text-gray-500 line-through mr-2">{{ course.original_price }} {{ 'COURSES.CURRENCY_TND' | translate }}</span>
                            }
                          }
                        </div>
                      </div>
                    </div>
                  </a>
                }
              </div>

              <!-- Pagination -->
              @if (totalPages() > 1) {
                <div class="flex items-center justify-center gap-2 mt-10">
                  <button (click)="goToPage(currentPage() - 1)"
                          [disabled]="currentPage() === 1"
                          class="px-4 py-2 rounded-lg border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed">
                    {{ 'COURSES.PREVIOUS_PAGE' | translate }}
                  </button>
                  @for (page of visiblePages(); track page) {
                    <button (click)="goToPage(page)"
                            class="w-10 h-10 rounded-lg font-medium transition-colors"
                            [class]="page === currentPage()
                              ? 'bg-blue-800 dark:bg-blue-700 text-white'
                              : 'border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700'">
                      {{ page }}
                    </button>
                  }
                  <button (click)="goToPage(currentPage() + 1)"
                          [disabled]="currentPage() === totalPages()"
                          class="px-4 py-2 rounded-lg border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed">
                    {{ 'COURSES.NEXT_PAGE' | translate }}
                  </button>
                </div>
              }
            }
          </main>
        </div>
      </div>
    </div>
  `,
})
export class CourseListComponent implements OnInit {
  courses = signal<Course[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  totalCount = signal(0);
  currentPage = signal(1);
  pageSize = 12;

  searchQuery = signal('');
  selectedCategory = signal('');
  selectedLevel = signal('');
  selectedPrice = signal('');
  selectedRating = signal(0);
  sortBy = signal('-created_at');
  viewMode = signal<'grid' | 'list'>('grid');

  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  totalPages = computed(() => Math.ceil(this.totalCount() / this.pageSize));

  visiblePages = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];
    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  });

  levelOptions = [
    { value: '', label: 'الكل' },
    { value: 'beginner', label: 'مبتدئ' },
    { value: 'intermediate', label: 'متوسط' },
    { value: 'advanced', label: 'متقدم' },
  ];

  priceOptions = [
    { value: '', label: 'الكل' },
    { value: 'free', label: 'مجاني' },
    { value: 'paid', label: 'مدفوع' },
    { value: '0-50', label: 'أقل من 50 د.ت' },
    { value: '50-100', label: '50 - 100 د.ت' },
    { value: '100+', label: 'أكثر من 100 د.ت' },
  ];

  sortOptions = [
    { value: '-created_at', label: 'الأحدث' },
    { value: '-enrollment_count', label: 'الأكثر شعبية' },
    { value: '-rating', label: 'الأعلى تقييماً' },
    { value: 'price', label: 'السعر: الأقل' },
    { value: '-price', label: 'السعر: الأعلى' },
  ];

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.route.queryParams.subscribe((params) => {
      if (params['search']) this.searchQuery.set(params['search']);
      if (params['category']) this.selectedCategory.set(params['category']);
      this.loadCourses();
    });
  }

  loadCategories(): void {
    this.api.get<Category[]>('categories/').subscribe({
      next: (cats) => this.categories.set(cats),
      error: () => {},
    });
  }

  loadCourses(): void {
    this.loading.set(true);
    const params: Record<string, string> = {
      page: this.currentPage().toString(),
      page_size: this.pageSize.toString(),
      ordering: this.sortBy(),
    };

    if (this.searchQuery()) params['search'] = this.searchQuery();
    if (this.selectedCategory()) params['category'] = this.selectedCategory();
    if (this.selectedLevel()) params['level'] = this.selectedLevel();
    if (this.selectedRating()) params['rating_min'] = this.selectedRating().toString();

    if (this.selectedPrice() === 'free') params['is_free'] = 'true';
    else if (this.selectedPrice() === 'paid') params['is_free'] = 'false';
    else if (this.selectedPrice() === '0-50') { params['price_max'] = '50'; }
    else if (this.selectedPrice() === '50-100') { params['price_min'] = '50'; params['price_max'] = '100'; }
    else if (this.selectedPrice() === '100+') { params['price_min'] = '100'; }

    this.api.get<PaginatedResponse<Course>>('courses/', params).subscribe({
      next: (res) => {
        this.courses.set(res.results);
        this.totalCount.set(res.count);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch(query: string): void {
    this.searchQuery.set(query);
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.currentPage.set(1);
      this.loadCourses();
    }, 400);
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.selectedCategory.set('');
    this.selectedLevel.set('');
    this.selectedPrice.set('');
    this.selectedRating.set(0);
    this.sortBy.set('-created_at');
    this.currentPage.set(1);
    this.loadCourses();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage.set(page);
    this.loadCourses();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getDiscount(course: Course): number {
    if (!course.original_price || course.original_price <= course.price) return 0;
    return Math.round(((course.original_price - course.price) / course.original_price) * 100);
  }
}
