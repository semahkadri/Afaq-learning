import { Component, inject, input, output, signal, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of, Subscription, fromEvent } from 'rxjs';
import { ApiService } from '@core/services/api.service';

interface SearchSuggestion {
  id: string;
  title: string;
  type: 'course' | 'instructor' | 'article';
  image?: string;
  slug?: string;
}

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <div class="relative w-full" #searchContainer>
      <!-- Search Input -->
      <div class="relative flex items-center">
        <div class="absolute start-3 flex items-center pointer-events-none">
          <svg
            class="w-5 h-5 text-gray-400 dark:text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
        </div>

        <input
          #searchInput
          type="text"
          [placeholder]="placeholder() || ('COURSES.SEARCH_PLACEHOLDER' | translate)"
          [(ngModel)]="query"
          (ngModelChange)="onQueryChange($event)"
          (focus)="onFocus()"
          (keydown.enter)="onSubmit()"
          (keydown.escape)="closeSuggestions()"
          (keydown.arrowDown)="navigateSuggestion(1)"
          (keydown.arrowUp)="navigateSuggestion(-1)"
          class="w-full py-2.5 ps-10 pe-10 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          [class.rounded-b-none]="showSuggestions() && suggestions().length > 0"
          role="combobox"
          [attr.aria-expanded]="showSuggestions() && suggestions().length > 0"
          aria-autocomplete="list"
          aria-controls="search-suggestions"
        />

        @if (query.length > 0) {
          <button
            type="button"
            class="absolute end-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            (click)="clearSearch()"
            [attr.aria-label]="'SEARCH.CLEAR' | translate"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        }
      </div>

      <!-- Loading indicator -->
      @if (isLoading()) {
        <div class="absolute end-10 top-1/2 -translate-y-1/2">
          <div class="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }

      <!-- Suggestions Dropdown -->
      @if (showSuggestions() && suggestions().length > 0) {
        <div
          id="search-suggestions"
          class="absolute z-50 w-full bg-white dark:bg-slate-800 border border-t-0 border-gray-200 dark:border-slate-700 rounded-b-xl shadow-lg dark:shadow-slate-900/30 max-h-80 overflow-y-auto"
          role="listbox"
        >
          @for (suggestion of suggestions(); track suggestion.id; let i = $index) {
            <button
              type="button"
              class="flex items-center gap-3 w-full px-4 py-3 text-start transition-colors duration-150"
              [class.bg-blue-50]="i === activeSuggestionIndex()"
              [class.dark:bg-blue-900/20]="i === activeSuggestionIndex()"
              [class.hover:bg-gray-50]="i !== activeSuggestionIndex()"
              [class.dark:hover:bg-slate-700]="i !== activeSuggestionIndex()"
              role="option"
              [attr.aria-selected]="i === activeSuggestionIndex()"
              (click)="selectSuggestion(suggestion)"
              (mouseenter)="activeSuggestionIndex.set(i)"
            >
              @if (suggestion.image) {
                <img
                  [src]="suggestion.image"
                  [alt]="suggestion.title"
                  class="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                />
              } @else {
                <div class="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  [class.bg-blue-100]="suggestion.type === 'course'"
                  [class.bg-green-100]="suggestion.type === 'instructor'"
                  [class.bg-purple-100]="suggestion.type === 'article'"
                  [class.dark:bg-blue-900/40]="suggestion.type === 'course'"
                  [class.dark:bg-green-900/40]="suggestion.type === 'instructor'"
                  [class.dark:bg-purple-900/40]="suggestion.type === 'article'"
                >
                  @switch (suggestion.type) {
                    @case ('course') {
                      <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
                      </svg>
                    }
                    @case ('instructor') {
                      <svg class="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                      </svg>
                    }
                    @case ('article') {
                      <svg class="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/>
                      </svg>
                    }
                  }
                </div>
              }

              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {{ suggestion.title }}
                </p>
                <p class="text-xs text-gray-500 dark:text-gray-400">
                  @switch (suggestion.type) {
                    @case ('course') { {{ 'SEARCH.TYPE_COURSE' | translate }} }
                    @case ('instructor') { {{ 'SEARCH.TYPE_INSTRUCTOR' | translate }} }
                    @case ('article') { {{ 'SEARCH.TYPE_ARTICLE' | translate }} }
                  }
                </p>
              </div>
            </button>
          }

          <!-- View All Results -->
          <button
            type="button"
            class="flex items-center justify-center w-full px-4 py-3 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 border-t border-gray-100 dark:border-slate-700 transition-colors"
            (click)="onSubmit()"
          >
            {{ 'SEARCH.VIEW_ALL_RESULTS' | translate }} "{{ query }}"
          </button>
        </div>
      }
    </div>
  `,
})
export class SearchBarComponent implements OnInit, OnDestroy {
  @ViewChild('searchContainer') searchContainer!: ElementRef;

  placeholder = input<string>('');

  searchSubmit = output<string>();

  private translateService = inject(TranslateService);
  private api = inject(ApiService);
  private router = inject(Router);
  private searchSubject = new Subject<string>();
  private subscriptions: Subscription[] = [];

  query = '';
  suggestions = signal<SearchSuggestion[]>([]);
  showSuggestions = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  activeSuggestionIndex = signal<number>(-1);

  ngOnInit(): void {
    const searchSub = this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) => {
          if (query.length < 2) {
            return of([]);
          }
          this.isLoading.set(true);
          return this.api.get<SearchSuggestion[]>('search/autocomplete/', { q: query });
        }),
      )
      .subscribe({
        next: (results) => {
          const items = Array.isArray(results) ? results : [];
          this.suggestions.set(items);
          this.isLoading.set(false);
          this.activeSuggestionIndex.set(-1);
        },
        error: () => {
          this.suggestions.set([]);
          this.isLoading.set(false);
        },
      });

    this.subscriptions.push(searchSub);

    const clickSub = fromEvent<MouseEvent>(document, 'click').subscribe((event) => {
      if (this.searchContainer && !this.searchContainer.nativeElement.contains(event.target)) {
        this.closeSuggestions();
      }
    });

    this.subscriptions.push(clickSub);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.searchSubject.complete();
  }

  onQueryChange(value: string): void {
    this.searchSubject.next(value);
    if (value.length >= 2) {
      this.showSuggestions.set(true);
    } else {
      this.closeSuggestions();
    }
  }

  onFocus(): void {
    if (this.query.length >= 2 && this.suggestions().length > 0) {
      this.showSuggestions.set(true);
    }
  }

  closeSuggestions(): void {
    this.showSuggestions.set(false);
    this.activeSuggestionIndex.set(-1);
  }

  clearSearch(): void {
    this.query = '';
    this.suggestions.set([]);
    this.closeSuggestions();
  }

  navigateSuggestion(direction: number): void {
    const items = this.suggestions();
    if (items.length === 0) return;

    const current = this.activeSuggestionIndex();
    let next = current + direction;

    if (next < 0) next = items.length - 1;
    if (next >= items.length) next = 0;

    this.activeSuggestionIndex.set(next);
  }

  selectSuggestion(suggestion: SearchSuggestion): void {
    this.closeSuggestions();
    this.query = suggestion.title;

    switch (suggestion.type) {
      case 'course':
        this.router.navigate(['/courses', suggestion.slug || suggestion.id]);
        break;
      case 'instructor':
        this.router.navigate(['/instructors', suggestion.id]);
        break;
      case 'article':
        this.router.navigate(['/blog', suggestion.slug || suggestion.id]);
        break;
    }
  }

  onSubmit(): void {
    const index = this.activeSuggestionIndex();
    const items = this.suggestions();

    if (index >= 0 && index < items.length) {
      this.selectSuggestion(items[index]);
    } else if (this.query.trim().length > 0) {
      this.closeSuggestions();
      this.searchSubmit.emit(this.query.trim());
      this.router.navigate(['/courses'], { queryParams: { q: this.query.trim() } });
    }
  }
}
