import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  thumbnail: string;
  author: { first_name: string; last_name: string; avatar: string };
  category: { id: string; name: string };
  tags: string[];
  reading_time: number;
  published_at: string;
  views_count: number;
}

interface BlogCategory {
  id: string;
  name: string;
  articles_count: number;
}

@Component({
  selector: 'app-article-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, TranslateModule],
  template: `
    <div class="bg-gray-50 dark:bg-slate-900 min-h-screen">
      <!-- Hero -->
      <section class="bg-gradient-to-l from-blue-900 to-blue-800 py-16">
        <div class="container mx-auto px-4 text-center">
          <h1 class="text-3xl md:text-4xl font-bold text-white mb-4">{{ 'BLOG.HERO_TITLE' | translate }}</h1>
          <p class="text-blue-200 text-lg mb-8">{{ 'BLOG.HERO_SUBTITLE' | translate }}</p>
          <div class="max-w-xl mx-auto">
            <input type="text"
                   [ngModel]="searchQuery()"
                   (ngModelChange)="onSearch($event)"
                   class="w-full px-5 py-4 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:ring-4 focus:ring-blue-300/50 bg-white dark:bg-slate-800"
                   [placeholder]="'BLOG.SEARCH_PLACEHOLDER' | translate">
          </div>
        </div>
      </section>

      <div class="container mx-auto px-4 py-12">
        <!-- Categories -->
        <div class="flex flex-wrap gap-3 mb-10">
          <button (click)="selectedCategory.set(''); loadArticles()"
                  class="px-5 py-2 rounded-full text-sm font-medium transition-colors"
                  [class]="!selectedCategory() ? 'bg-blue-800 text-white' : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 shadow-sm dark:shadow-slate-900/30'">
            {{ 'BLOG.ALL' | translate }}
          </button>
          @for (cat of categories(); track cat.id) {
            <button (click)="selectedCategory.set(cat.id); loadArticles()"
                    class="px-5 py-2 rounded-full text-sm font-medium transition-colors"
                    [class]="selectedCategory() === cat.id ? 'bg-blue-800 text-white' : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 shadow-sm dark:shadow-slate-900/30'">
              {{ cat.name }} ({{ cat.articles_count }})
            </button>
          }
        </div>

        <!-- Featured Article -->
        @if (featuredArticle() && !searchQuery() && !selectedCategory()) {
          <a [routerLink]="['/blog', featuredArticle()!.slug]"
             class="block bg-white dark:bg-slate-800 rounded-2xl shadow-sm dark:shadow-slate-900/30 overflow-hidden mb-12 group hover:shadow-lg transition-all">
            <div class="grid md:grid-cols-2 gap-0">
              <div class="h-64 md:h-auto overflow-hidden">
                <img [src]="featuredArticle()!.thumbnail" [alt]="featuredArticle()!.title"
                     class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
              </div>
              <div class="p-8 flex flex-col justify-center">
                <span class="text-sm text-blue-600 dark:text-blue-400 font-semibold mb-2">{{ featuredArticle()!.category.name }}</span>
                <h2 class="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {{ featuredArticle()!.title }}
                </h2>
                <p class="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed line-clamp-3">{{ featuredArticle()!.excerpt }}</p>
                <div class="flex items-center gap-4">
                  <img [src]="featuredArticle()!.author.avatar || 'assets/images/default-avatar.png'"
                       class="w-10 h-10 rounded-full object-cover" [alt]="featuredArticle()!.author.first_name">
                  <div>
                    <div class="font-medium text-gray-900 dark:text-white">
                      {{ featuredArticle()!.author.first_name }} {{ featuredArticle()!.author.last_name }}
                    </div>
                    <div class="text-sm text-gray-500 dark:text-gray-400">
                      {{ featuredArticle()!.published_at | date:'mediumDate' }} - {{ featuredArticle()!.reading_time }} {{ 'BLOG.MINUTES_READ' | translate }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </a>
        }

        <!-- Articles Grid -->
        @if (loading()) {
          <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            @for (i of [1,2,3,4,5,6]; track i) {
              <div class="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm dark:shadow-slate-900/30 animate-pulse">
                <div class="h-48 bg-gray-200 dark:bg-slate-700"></div>
                <div class="p-6 space-y-3">
                  <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/3"></div>
                  <div class="h-5 bg-gray-200 dark:bg-slate-700 rounded w-3/4"></div>
                  <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full"></div>
                  <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/2"></div>
                </div>
              </div>
            }
          </div>
        } @else if (articles().length === 0) {
          <div class="text-center py-20">
            <div class="text-6xl mb-4">📝</div>
            <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">{{ 'BLOG.NO_ARTICLES' | translate }}</h3>
            <p class="text-gray-500 dark:text-gray-400">{{ 'BLOG.TRY_OTHER_SEARCH' | translate }}</p>
          </div>
        } @else {
          <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            @for (article of articles(); track article.id) {
              <a [routerLink]="['/blog', article.slug]"
                 class="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm dark:shadow-slate-900/30 hover:shadow-lg transition-all group">
                <div class="h-48 overflow-hidden">
                  <img [src]="article.thumbnail" [alt]="article.title"
                       class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                </div>
                <div class="p-6">
                  <div class="flex items-center gap-3 mb-3">
                    <span class="text-xs text-blue-600 dark:text-blue-400 font-semibold bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full">
                      {{ article.category.name }}
                    </span>
                    <span class="text-xs text-gray-400">{{ article.reading_time }} {{ 'BLOG.MINUTES_READ' | translate }}</span>
                  </div>
                  <h3 class="font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {{ article.title }}
                  </h3>
                  <p class="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">{{ article.excerpt }}</p>
                  <div class="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-slate-700">
                    <img [src]="article.author.avatar || 'assets/images/default-avatar.png'"
                         class="w-8 h-8 rounded-full object-cover" [alt]="article.author.first_name">
                    <div class="flex-1">
                      <div class="text-sm font-medium text-gray-900 dark:text-white">
                        {{ article.author.first_name }} {{ article.author.last_name }}
                      </div>
                      <div class="text-xs text-gray-500 dark:text-gray-400">{{ article.published_at | date:'mediumDate' }}</div>
                    </div>
                    <span class="text-xs text-gray-400">{{ article.views_count }} {{ 'BLOG.VIEWS' | translate }}</span>
                  </div>
                </div>
              </a>
            }
          </div>

          <!-- Load More -->
          @if (hasMore()) {
            <div class="text-center mt-12">
              <button (click)="loadMore()"
                      [disabled]="loadingMore()"
                      class="bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 font-medium px-8 py-3 rounded-xl border border-gray-200 dark:border-slate-600 shadow-sm dark:shadow-slate-900/30 transition-colors">
                @if (loadingMore()) {
                  {{ 'BLOG.LOADING' | translate }}
                } @else {
                  {{ 'BLOG.LOAD_MORE' | translate }}
                }
              </button>
            </div>
          }
        }
      </div>
    </div>
  `,
})
export class ArticleListComponent implements OnInit {
  articles = signal<Article[]>([]);
  categories = signal<BlogCategory[]>([]);
  featuredArticle = signal<Article | null>(null);
  loading = signal(true);
  loadingMore = signal(false);
  searchQuery = signal('');
  selectedCategory = signal('');
  currentPage = signal(1);
  hasMore = signal(false);

  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadArticles();
  }

  loadCategories(): void {
    this.api.get<BlogCategory[]>('blog/categories/').subscribe({
      next: (cats) => this.categories.set(cats),
      error: () => {},
    });
  }

  loadArticles(): void {
    this.loading.set(true);
    this.currentPage.set(1);

    const params: Record<string, string> = { page: '1', page_size: '9' };
    if (this.searchQuery()) params['search'] = this.searchQuery();
    if (this.selectedCategory()) params['category'] = this.selectedCategory();

    this.api.get<{ results: Article[]; next: string | null }>('blog/articles/', params).subscribe({
      next: (res) => {
        this.articles.set(res.results || []);
        this.hasMore.set(!!res.next);
        if (!this.searchQuery() && !this.selectedCategory() && res.results.length > 0) {
          this.featuredArticle.set(res.results[0]);
          this.articles.set(res.results.slice(1));
        } else {
          this.featuredArticle.set(null);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  loadMore(): void {
    this.loadingMore.set(true);
    const nextPage = this.currentPage() + 1;

    const params: Record<string, string> = { page: nextPage.toString(), page_size: '9' };
    if (this.searchQuery()) params['search'] = this.searchQuery();
    if (this.selectedCategory()) params['category'] = this.selectedCategory();

    this.api.get<{ results: Article[]; next: string | null }>('blog/articles/', params).subscribe({
      next: (res) => {
        this.articles.update((existing) => [...existing, ...(res.results || [])]);
        this.hasMore.set(!!res.next);
        this.currentPage.set(nextPage);
        this.loadingMore.set(false);
      },
      error: () => this.loadingMore.set(false),
    });
  }

  onSearch(query: string): void {
    this.searchQuery.set(query);
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.loadArticles(), 400);
  }
}
