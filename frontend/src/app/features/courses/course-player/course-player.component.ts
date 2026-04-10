import { Component, OnInit, signal, computed, Input, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

interface Lesson {
  id: string;
  title: string;
  type: 'video' | 'exercise' | 'quiz' | 'document' | 'live';
  duration_minutes: number;
  is_completed: boolean;
  content_url: string;
  content_html?: string;
  order: number;
}

interface Chapter {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

interface CourseProgress {
  id: string;
  title: string;
  slug: string;
  chapters: Chapter[];
  progress_percentage: number;
  total_lessons: number;
  completed_lessons: number;
}

interface Note {
  id: string;
  content: string;
  timestamp: number;
  created_at: string;
}

interface QAItem {
  id: string;
  user: { first_name: string; last_name: string; avatar: string };
  question: string;
  answers_count: number;
  created_at: string;
}

@Component({
  selector: 'app-course-player',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, TranslateModule],
  template: `
    <div class="h-screen flex flex-col bg-gray-900 text-white overflow-hidden">
      <!-- Top Progress Bar -->
      <div class="h-1 bg-gray-700 w-full">
        <div class="h-full bg-green-500 transition-all duration-500"
             [style.width.%]="courseData()?.progress_percentage || 0"></div>
      </div>

      <!-- Header -->
      <header class="bg-gray-800 px-4 py-3 flex items-center justify-between border-b border-gray-700 flex-shrink-0">
        <div class="flex items-center gap-4">
          <a [routerLink]="['/courses', slug]"
             class="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
            </svg>
            <span class="text-sm hidden sm:inline">{{ 'COURSES.RETURN_TO_COURSE' | translate }}</span>
          </a>
          <div class="h-6 w-px bg-gray-600 hidden sm:block"></div>
          <h1 class="text-sm font-medium truncate max-w-md">{{ courseData()?.title }}</h1>
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm text-gray-400">
            {{ courseData()?.completed_lessons || 0 }}/{{ courseData()?.total_lessons || 0 }} {{ 'COURSES.COMPLETED_OF_TOTAL' | translate }}
          </span>
          <div class="w-32 bg-gray-700 rounded-full h-2 hidden sm:block">
            <div class="bg-green-500 rounded-full h-2 transition-all"
                 [style.width.%]="courseData()?.progress_percentage || 0"></div>
          </div>
        </div>
      </header>

      <!-- Main Content Area -->
      <div class="flex-1 flex overflow-hidden">
        <!-- Sidebar: Curriculum -->
        <aside class="w-80 bg-gray-800 border-l border-gray-700 overflow-y-auto flex-shrink-0 hidden lg:block"
               [class.hidden]="!showSidebar()"
               [class.lg:block]="showSidebar()">
          <div class="p-4">
            <h2 class="font-bold text-lg mb-4">{{ 'COURSES.COURSE_CURRICULUM' | translate }}</h2>
            @for (chapter of courseData()?.chapters || []; track chapter.id; let ci = $index) {
              <div class="mb-2">
                <button (click)="toggleSidebarChapter(ci)"
                        class="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-700 transition-colors text-right">
                  <div class="flex items-center gap-2">
                    <svg class="w-4 h-4 text-gray-400 transition-transform"
                         [class.rotate-180]="openSidebarChapter() === ci"
                         fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                    <span class="font-medium text-sm">{{ chapter.title }}</span>
                  </div>
                  <span class="text-xs text-gray-500">
                    {{ getCompletedCount(chapter) }}/{{ chapter.lessons.length }}
                  </span>
                </button>
                @if (openSidebarChapter() === ci) {
                  <div class="mr-4 space-y-1 mt-1">
                    @for (lesson of chapter.lessons; track lesson.id) {
                      <button (click)="selectLesson(lesson, ci)"
                              class="w-full flex items-center gap-3 p-2.5 rounded-lg text-right transition-colors text-sm"
                              [class]="currentLesson()?.id === lesson.id
                                ? 'bg-blue-600/20 text-blue-400'
                                : 'hover:bg-gray-700 text-gray-300'">
                        @if (lesson.is_completed) {
                          <svg class="w-5 h-5 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                          </svg>
                        } @else {
                          <span class="w-5 h-5 rounded-full border-2 border-gray-500 flex-shrink-0"
                                [class.border-blue-400]="currentLesson()?.id === lesson.id"></span>
                        }
                        <span class="flex-1 truncate">{{ lesson.title }}</span>
                        <span class="text-xs text-gray-500">{{ lesson.duration_minutes }}{{ 'COURSES.MINUTES_SUFFIX' | translate }}</span>
                      </button>
                    }
                  </div>
                }
              </div>
            }
          </div>
        </aside>

        <!-- Center: Content Area -->
        <div class="flex-1 flex flex-col overflow-hidden">
          <!-- Video / Content -->
          <div class="flex-1 bg-black flex items-center justify-center relative">
            @if (currentLesson()?.type === 'video') {
              <video #videoPlayer
                     [src]="currentLesson()?.content_url"
                     class="w-full h-full object-contain"
                     controls
                     (ended)="onVideoEnded()"
                     (timeupdate)="onTimeUpdate($event)">
              </video>
            } @else if (currentLesson()?.type === 'document' || currentLesson()?.type === 'exercise') {
              <div class="w-full h-full overflow-y-auto p-8 bg-white dark:bg-slate-800 text-gray-900 dark:text-white">
                <div class="max-w-3xl mx-auto prose prose-lg dark:prose-invert" [innerHTML]="currentLesson()?.content_html || ''"></div>
              </div>
            } @else if (currentLesson()?.type === 'quiz') {
              <div class="w-full h-full flex items-center justify-center">
                <div class="text-center">
                  <div class="text-6xl mb-4">📋</div>
                  <h2 class="text-2xl font-bold mb-2">{{ currentLesson()?.title }}</h2>
                  <p class="text-gray-400 mb-6">{{ 'COURSES.TEST_KNOWLEDGE' | translate }}</p>
                  <button class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl transition-colors">
                    {{ 'COURSES.START_QUIZ' | translate }}
                  </button>
                </div>
              </div>
            } @else {
              <div class="text-center text-gray-400">
                <div class="text-6xl mb-4">📖</div>
                <p>{{ 'COURSES.SELECT_LESSON' | translate }}</p>
              </div>
            }
          </div>

          <!-- Navigation & Tabs -->
          <div class="bg-gray-800 border-t border-gray-700 flex-shrink-0">
            <!-- Lesson Navigation -->
            <div class="flex items-center justify-between px-4 py-3 border-b border-gray-700">
              <button (click)="previousLesson()"
                      [disabled]="!hasPrevious()"
                      class="flex items-center gap-2 text-sm px-4 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                </svg>
                {{ 'COURSES.PREVIOUS_LESSON' | translate }}
              </button>

              <div class="flex items-center gap-3">
                <button (click)="showSidebar.set(!showSidebar())"
                        class="lg:hidden p-2 rounded-lg hover:bg-gray-700 transition-colors">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
                  </svg>
                </button>
                <span class="text-sm text-gray-400">{{ currentLesson()?.title }}</span>
              </div>

              <button (click)="nextLesson()"
                      [disabled]="!hasNext()"
                      class="flex items-center gap-2 text-sm px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                {{ 'COURSES.NEXT_LESSON' | translate }}
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
                </svg>
              </button>
            </div>

            <!-- Tabs -->
            <div class="flex border-b border-gray-700">
              <button (click)="activeTab.set('notes')"
                      class="px-6 py-3 text-sm font-medium transition-colors"
                      [class]="activeTab() === 'notes' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400 hover:text-white'">
                {{ 'COURSES.MY_NOTES' | translate }}
              </button>
              <button (click)="activeTab.set('qa')"
                      class="px-6 py-3 text-sm font-medium transition-colors"
                      [class]="activeTab() === 'qa' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400 hover:text-white'">
                {{ 'COURSES.QA' | translate }}
              </button>
            </div>

            <!-- Tab Content -->
            <div class="h-48 overflow-y-auto p-4">
              @if (activeTab() === 'notes') {
                <div class="space-y-3">
                  <div class="flex gap-3">
                    <input type="text"
                           [(ngModel)]="newNote"
                           (keyup.enter)="addNote()"
                           class="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-blue-500"
                           [placeholder]="'COURSES.ADD_NOTE_PLACEHOLDER' | translate">
                    <button (click)="addNote()"
                            class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                      {{ 'COURSES.ADD_BTN' | translate }}
                    </button>
                  </div>
                  @for (note of notes(); track note.id) {
                    <div class="bg-gray-700 rounded-lg p-3">
                      <div class="flex items-center justify-between mb-1">
                        <span class="text-xs text-blue-400">{{ formatTimestamp(note.timestamp) }}</span>
                        <button (click)="deleteNote(note.id)" class="text-gray-500 hover:text-red-400">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                          </svg>
                        </button>
                      </div>
                      <p class="text-sm text-gray-300">{{ note.content }}</p>
                    </div>
                  }
                  @if (notes().length === 0) {
                    <p class="text-center text-gray-500 text-sm py-4">{{ 'COURSES.NO_NOTES' | translate }}</p>
                  }
                </div>
              } @else {
                <div class="space-y-3">
                  <div class="flex gap-3">
                    <input type="text"
                           [(ngModel)]="newQuestion"
                           (keyup.enter)="askQuestion()"
                           class="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-blue-500"
                           [placeholder]="'COURSES.ASK_PLACEHOLDER' | translate">
                    <button (click)="askQuestion()"
                            class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                      {{ 'COURSES.SEND_BTN' | translate }}
                    </button>
                  </div>
                  @for (qa of qaItems(); track qa.id) {
                    <div class="bg-gray-700 rounded-lg p-3">
                      <div class="flex items-center gap-2 mb-2">
                        <img [src]="qa.user.avatar || 'assets/images/default-avatar.png'"
                             class="w-6 h-6 rounded-full" [alt]="qa.user.first_name">
                        <span class="text-sm font-medium">{{ qa.user.first_name }}</span>
                        <span class="text-xs text-gray-500">{{ qa.created_at | date:'short' }}</span>
                      </div>
                      <p class="text-sm text-gray-300">{{ qa.question }}</p>
                      <span class="text-xs text-blue-400 mt-1 inline-block">{{ qa.answers_count }} {{ 'COURSES.ANSWERS_COUNT' | translate }}</span>
                    </div>
                  }
                  @if (qaItems().length === 0) {
                    <p class="text-center text-gray-500 text-sm py-4">{{ 'COURSES.NO_QUESTIONS' | translate }}</p>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class CoursePlayerComponent implements OnInit {
  @Input() slug = '';
  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;

  courseData = signal<CourseProgress | null>(null);
  currentLesson = signal<Lesson | null>(null);
  currentChapterIndex = signal(0);
  currentLessonIndex = signal(0);
  notes = signal<Note[]>([]);
  qaItems = signal<QAItem[]>([]);
  activeTab = signal<'notes' | 'qa'>('notes');
  showSidebar = signal(true);
  openSidebarChapter = signal<number | null>(0);
  videoCurrentTime = 0;

  newNote = '';
  newQuestion = '';

  allLessons = computed(() => {
    const chapters = this.courseData()?.chapters || [];
    return chapters.flatMap((ch) => ch.lessons);
  });

  constructor(
    private api: ApiService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadCourseProgress();
  }

  loadCourseProgress(): void {
    this.api.get<CourseProgress>(`courses/${this.slug}/progress/`).subscribe({
      next: (data) => {
        this.courseData.set(data);
        const firstIncomplete = this.findFirstIncomplete(data);
        if (firstIncomplete) {
          this.currentLesson.set(firstIncomplete.lesson);
          this.currentChapterIndex.set(firstIncomplete.chapterIndex);
          this.openSidebarChapter.set(firstIncomplete.chapterIndex);
        } else if (data.chapters.length > 0 && data.chapters[0].lessons.length > 0) {
          this.currentLesson.set(data.chapters[0].lessons[0]);
        }
        this.loadNotes();
        this.loadQA();
      },
      error: () => this.router.navigate(['/courses', this.slug]),
    });
  }

  findFirstIncomplete(data: CourseProgress): { lesson: Lesson; chapterIndex: number } | null {
    for (let ci = 0; ci < data.chapters.length; ci++) {
      for (const lesson of data.chapters[ci].lessons) {
        if (!lesson.is_completed) {
          return { lesson, chapterIndex: ci };
        }
      }
    }
    return null;
  }

  selectLesson(lesson: Lesson, chapterIndex: number): void {
    this.currentLesson.set(lesson);
    this.currentChapterIndex.set(chapterIndex);
    this.loadNotes();
    this.loadQA();
  }

  toggleSidebarChapter(index: number): void {
    this.openSidebarChapter.update((c) => (c === index ? null : index));
  }

  getCompletedCount(chapter: Chapter): number {
    return chapter.lessons.filter((l) => l.is_completed).length;
  }

  hasPrevious(): boolean {
    const all = this.allLessons();
    const current = this.currentLesson();
    if (!current) return false;
    const idx = all.findIndex((l) => l.id === current.id);
    return idx > 0;
  }

  hasNext(): boolean {
    const all = this.allLessons();
    const current = this.currentLesson();
    if (!current) return false;
    const idx = all.findIndex((l) => l.id === current.id);
    return idx < all.length - 1;
  }

  previousLesson(): void {
    const all = this.allLessons();
    const current = this.currentLesson();
    if (!current) return;
    const idx = all.findIndex((l) => l.id === current.id);
    if (idx > 0) {
      this.navigateToLesson(all[idx - 1]);
    }
  }

  nextLesson(): void {
    const all = this.allLessons();
    const current = this.currentLesson();
    if (!current) return;
    const idx = all.findIndex((l) => l.id === current.id);
    if (idx < all.length - 1) {
      this.navigateToLesson(all[idx + 1]);
    }
  }

  private navigateToLesson(lesson: Lesson): void {
    const data = this.courseData();
    if (!data) return;
    for (let ci = 0; ci < data.chapters.length; ci++) {
      const li = data.chapters[ci].lessons.findIndex((l) => l.id === lesson.id);
      if (li !== -1) {
        this.selectLesson(lesson, ci);
        this.openSidebarChapter.set(ci);
        break;
      }
    }
  }

  onVideoEnded(): void {
    this.markComplete();
  }

  onTimeUpdate(event: Event): void {
    const video = event.target as HTMLVideoElement;
    this.videoCurrentTime = Math.floor(video.currentTime);
  }

  markComplete(): void {
    const lesson = this.currentLesson();
    if (!lesson || lesson.is_completed) return;

    this.api.post(`lessons/${lesson.id}/complete/`).subscribe({
      next: () => {
        lesson.is_completed = true;
        this.currentLesson.set({ ...lesson });
        const data = this.courseData();
        if (data) {
          data.completed_lessons++;
          data.progress_percentage = Math.round((data.completed_lessons / data.total_lessons) * 100);
          this.courseData.set({ ...data });
        }
      },
      error: () => {},
    });
  }

  loadNotes(): void {
    const lesson = this.currentLesson();
    if (!lesson) return;
    this.api.get<Note[]>(`lessons/${lesson.id}/notes/`).subscribe({
      next: (notes) => this.notes.set(notes),
      error: () => this.notes.set([]),
    });
  }

  addNote(): void {
    if (!this.newNote.trim() || !this.currentLesson()) return;
    this.api.post<Note>(`lessons/${this.currentLesson()!.id}/notes/`, {
      content: this.newNote,
      timestamp: this.videoCurrentTime,
    }).subscribe({
      next: (note) => {
        this.notes.update((notes) => [note, ...notes]);
        this.newNote = '';
      },
      error: () => {},
    });
  }

  deleteNote(noteId: string): void {
    this.api.delete(`notes/${noteId}/`).subscribe({
      next: () => this.notes.update((notes) => notes.filter((n) => n.id !== noteId)),
      error: () => {},
    });
  }

  loadQA(): void {
    const lesson = this.currentLesson();
    if (!lesson) return;
    this.api.get<{ results: QAItem[] }>(`lessons/${lesson.id}/questions/`).subscribe({
      next: (res) => this.qaItems.set(res.results || []),
      error: () => this.qaItems.set([]),
    });
  }

  askQuestion(): void {
    if (!this.newQuestion.trim() || !this.currentLesson()) return;
    this.api.post<QAItem>(`lessons/${this.currentLesson()!.id}/questions/`, {
      question: this.newQuestion,
    }).subscribe({
      next: (qa) => {
        this.qaItems.update((items) => [qa, ...items]);
        this.newQuestion = '';
      },
      error: () => {},
    });
  }

  formatTimestamp(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
}
