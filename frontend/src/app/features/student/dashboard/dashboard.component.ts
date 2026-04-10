import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';
import { AuthService } from '@core/auth/auth.service';

interface DashboardStats {
  enrolled_courses: number;
  completed_courses: number;
  in_progress_courses: number;
  total_xp: number;
  streak_days: number;
}

interface EnrolledCourse {
  id: string;
  course: {
    title: string;
    slug: string;
    thumbnail: string;
    instructor: { first_name: string; last_name: string };
  };
  progress_percentage: number;
  last_accessed: string;
  next_lesson: { title: string; type: string } | null;
}

interface LiveSession {
  id: string;
  title: string;
  instructor: { first_name: string; last_name: string; avatar: string };
  scheduled_at: string;
  duration_minutes: number;
  course_title: string;
}

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <div class="bg-gray-50 min-h-screen py-8">
      <div class="container mx-auto px-4">
        <!-- Welcome Section -->
        <div class="bg-gradient-to-l from-blue-800 to-blue-900 rounded-2xl p-8 mb-8 text-white">
          <div class="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 class="text-2xl md:text-3xl font-bold mb-2">
                مرحباً، {{ authService.user()?.first_name }} 👋
              </h1>
              <p class="text-blue-200">واصل التعلّم وحقق أهدافك اليوم!</p>
            </div>
            <div class="flex items-center gap-3 bg-white/10 rounded-xl px-5 py-3 backdrop-blur-sm">
              <div class="text-3xl">🔥</div>
              <div>
                <div class="text-2xl font-bold">{{ stats()?.streak_days || 0 }}</div>
                <div class="text-sm text-blue-200">يوم متواصل</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Stats Cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <div class="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-2xl">📚</div>
              <div>
                <div class="text-2xl font-bold text-gray-900">{{ stats()?.enrolled_courses || 0 }}</div>
                <div class="text-sm text-gray-500">دورة مسجلة</div>
              </div>
            </div>
          </div>
          <div class="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl">✅</div>
              <div>
                <div class="text-2xl font-bold text-gray-900">{{ stats()?.completed_courses || 0 }}</div>
                <div class="text-sm text-gray-500">مكتملة</div>
              </div>
            </div>
          </div>
          <div class="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center text-2xl">⏳</div>
              <div>
                <div class="text-2xl font-bold text-gray-900">{{ stats()?.in_progress_courses || 0 }}</div>
                <div class="text-sm text-gray-500">قيد التقدم</div>
              </div>
            </div>
          </div>
          <div class="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-2xl">⭐</div>
              <div>
                <div class="text-2xl font-bold text-gray-900">{{ stats()?.total_xp || 0 }}</div>
                <div class="text-sm text-gray-500">نقطة خبرة</div>
              </div>
            </div>
          </div>
        </div>

        <div class="grid lg:grid-cols-3 gap-8">
          <!-- Continue Learning -->
          <div class="lg:col-span-2">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-bold text-gray-900">واصل التعلم</h2>
              <a routerLink="/student/my-courses" class="text-blue-600 hover:text-blue-800 text-sm font-medium">
                عرض الكل
              </a>
            </div>

            @if (loadingCourses()) {
              <div class="space-y-4">
                @for (i of [1,2,3]; track i) {
                  <div class="bg-white rounded-2xl p-4 shadow-sm animate-pulse">
                    <div class="flex gap-4">
                      <div class="w-32 h-24 bg-gray-200 rounded-xl"></div>
                      <div class="flex-1 space-y-3">
                        <div class="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div class="h-3 bg-gray-200 rounded w-1/2"></div>
                        <div class="h-2 bg-gray-200 rounded w-full"></div>
                      </div>
                    </div>
                  </div>
                }
              </div>
            } @else if (enrolledCourses().length === 0) {
              <div class="bg-white rounded-2xl p-12 shadow-sm text-center">
                <div class="text-6xl mb-4">📖</div>
                <h3 class="text-xl font-bold text-gray-900 mb-2">لم تسجل في أي دورة بعد</h3>
                <p class="text-gray-500 mb-6">ابدأ رحلة التعلم الآن!</p>
                <a routerLink="/courses"
                   class="inline-block bg-blue-800 hover:bg-blue-900 text-white font-bold py-3 px-8 rounded-xl transition-colors">
                  تصفح الدورات
                </a>
              </div>
            } @else {
              <div class="space-y-4">
                @for (ec of enrolledCourses(); track ec.id) {
                  <a [routerLink]="['/courses', ec.course.slug, 'learn']"
                     class="block bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all group">
                    <div class="flex gap-4">
                      <div class="w-32 h-24 rounded-xl overflow-hidden flex-shrink-0">
                        <img [src]="ec.course.thumbnail" [alt]="ec.course.title"
                             class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
                      </div>
                      <div class="flex-1 min-w-0">
                        <h3 class="font-bold text-gray-900 mb-1 truncate group-hover:text-blue-600 transition-colors">
                          {{ ec.course.title }}
                        </h3>
                        <p class="text-sm text-gray-500 mb-3">
                          {{ ec.course.instructor.first_name }} {{ ec.course.instructor.last_name }}
                        </p>
                        <div class="flex items-center gap-3">
                          <div class="flex-1 bg-gray-200 rounded-full h-2">
                            <div class="bg-blue-600 rounded-full h-2 transition-all"
                                 [style.width.%]="ec.progress_percentage"></div>
                          </div>
                          <span class="text-sm font-medium text-gray-700">{{ ec.progress_percentage }}%</span>
                        </div>
                        @if (ec.next_lesson) {
                          <p class="text-xs text-gray-400 mt-2">
                            الدرس التالي: {{ ec.next_lesson.title }}
                          </p>
                        }
                      </div>
                    </div>
                  </a>
                }
              </div>
            }

            <!-- Activity Chart Placeholder -->
            <div class="mt-8">
              <h2 class="text-xl font-bold text-gray-900 mb-6">نشاط التعلم</h2>
              <div class="bg-white rounded-2xl p-6 shadow-sm">
                <div class="flex items-center justify-between mb-4">
                  <span class="text-sm text-gray-500">آخر 7 أيام</span>
                  <div class="flex gap-4 text-sm">
                    <span class="flex items-center gap-1">
                      <span class="w-3 h-3 bg-blue-600 rounded-full"></span> دقائق التعلم
                    </span>
                    <span class="flex items-center gap-1">
                      <span class="w-3 h-3 bg-green-500 rounded-full"></span> دروس مكتملة
                    </span>
                  </div>
                </div>
                <div class="flex items-end justify-between gap-2 h-40">
                  @for (day of weeklyActivity; track day.label) {
                    <div class="flex-1 flex flex-col items-center gap-1">
                      <div class="w-full bg-blue-100 rounded-t-lg relative" [style.height.px]="day.minutes * 1.5">
                        <div class="absolute inset-0 bg-blue-600 rounded-t-lg opacity-80"></div>
                      </div>
                      <span class="text-xs text-gray-500">{{ day.label }}</span>
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="space-y-8">
            <!-- Upcoming Live Sessions -->
            <div>
              <h2 class="text-xl font-bold text-gray-900 mb-6">جلسات مباشرة قادمة</h2>
              @if (liveSessions().length === 0) {
                <div class="bg-white rounded-2xl p-6 shadow-sm text-center">
                  <div class="text-4xl mb-2">📅</div>
                  <p class="text-gray-500 text-sm">لا توجد جلسات قادمة</p>
                </div>
              } @else {
                <div class="space-y-4">
                  @for (session of liveSessions(); track session.id) {
                    <div class="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                      <div class="flex items-start gap-3">
                        <div class="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-lg flex-shrink-0">🔴</div>
                        <div class="flex-1 min-w-0">
                          <h3 class="font-bold text-gray-900 text-sm truncate">{{ session.title }}</h3>
                          <p class="text-xs text-gray-500 mt-1">{{ session.course_title }}</p>
                          <div class="flex items-center gap-2 mt-2">
                            <img [src]="session.instructor.avatar || 'assets/images/default-avatar.png'"
                                 class="w-5 h-5 rounded-full" [alt]="session.instructor.first_name">
                            <span class="text-xs text-gray-500">
                              {{ session.instructor.first_name }} {{ session.instructor.last_name }}
                            </span>
                          </div>
                          <div class="flex items-center gap-3 mt-2 text-xs text-gray-500">
                            <span>{{ session.scheduled_at | date:'short' }}</span>
                            <span>{{ session.duration_minutes }} دقيقة</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>

            <!-- Quick Links -->
            <div class="bg-white rounded-2xl p-6 shadow-sm">
              <h3 class="font-bold text-gray-900 mb-4">روابط سريعة</h3>
              <div class="space-y-3">
                <a routerLink="/student/certificates" class="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div class="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">🏆</div>
                  <span class="text-sm font-medium text-gray-700">شهاداتي</span>
                </a>
                <a routerLink="/student/bookmarks" class="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">🔖</div>
                  <span class="text-sm font-medium text-gray-700">المحفوظات</span>
                </a>
                <a routerLink="/forum" class="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">💬</div>
                  <span class="text-sm font-medium text-gray-700">المنتدى</span>
                </a>
                <a routerLink="/student/settings" class="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div class="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">⚙️</div>
                  <span class="text-sm font-medium text-gray-700">الإعدادات</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class StudentDashboardComponent implements OnInit {
  stats = signal<DashboardStats | null>(null);
  enrolledCourses = signal<EnrolledCourse[]>([]);
  liveSessions = signal<LiveSession[]>([]);
  loadingCourses = signal(true);

  weeklyActivity = [
    { label: 'سبت', minutes: 45 },
    { label: 'أحد', minutes: 60 },
    { label: 'إثن', minutes: 30 },
    { label: 'ثلا', minutes: 90 },
    { label: 'أرب', minutes: 20 },
    { label: 'خمي', minutes: 75 },
    { label: 'جمع', minutes: 50 },
  ];

  constructor(
    private api: ApiService,
    public authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadEnrolledCourses();
    this.loadLiveSessions();
  }

  loadStats(): void {
    this.api.get<DashboardStats>('student/dashboard/stats/').subscribe({
      next: (stats) => this.stats.set(stats),
      error: () => {},
    });
  }

  loadEnrolledCourses(): void {
    this.api.get<{ results: EnrolledCourse[] }>('student/enrollments/', { ordering: '-last_accessed', page_size: '5' }).subscribe({
      next: (res) => {
        this.enrolledCourses.set(res.results || []);
        this.loadingCourses.set(false);
      },
      error: () => this.loadingCourses.set(false),
    });
  }

  loadLiveSessions(): void {
    this.api.get<{ results: LiveSession[] }>('live-sessions/', { upcoming: 'true', page_size: '3' }).subscribe({
      next: (res) => this.liveSessions.set(res.results || []),
      error: () => {},
    });
  }
}
