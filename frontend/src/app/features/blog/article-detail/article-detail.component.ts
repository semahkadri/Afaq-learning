import { Component, OnInit, signal, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';
import { AuthService } from '@core/auth/auth.service';

interface ArticleDetail {
  id: string;
  title: string;
  slug: string;
  content: string;
  thumbnail: string;
  author: {
    id: string;
    first_name: string;
    last_name: string;
    avatar: string;
    bio: string;
  };
  category: { id: string; name: string };
  tags: string[];
  reading_time: number;
  published_at: string;
  views_count: number;
}

interface Comment {
  id: string;
  user: { first_name: string; last_name: string; avatar: string };
  content: string;
  created_at: string;
}

interface RelatedArticle {
  id: string;
  title: string;
  slug: string;
  thumbnail: string;
  reading_time: number;
  published_at: string;
}

@Component({
  selector: 'app-article-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, TranslateModule],
  template: `
    @if (loading()) {
      <div class="min-h-screen bg-white dark:bg-slate-800 flex items-center justify-center">
        <div class="animate-spin w-12 h-12 border-4 border-blue-800 border-t-transparent rounded-full"></div>
      </div>
    } @else if (article()) {
      <!-- Article Header -->
      <section class="bg-white dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700">
        <div class="container mx-auto px-4 py-12 max-w-4xl">
          <div class="mb-6">
            <a routerLink="/blog" class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm font-medium flex items-center gap-1 inline-flex">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
              {{ 'ARTICLE.BACK_TO_BLOG' | translate }}
            </a>
          </div>
          <span class="inline-block text-sm text-blue-600 dark:text-blue-400 font-semibold bg-blue-50 dark:bg-blue-900/30 px-4 py-1.5 rounded-full mb-4">
            {{ article()!.category.name }}
          </span>
          <h1 class="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            {{ article()!.title }}
          </h1>
          <div class="flex items-center gap-6 flex-wrap">
            <div class="flex items-center gap-3">
              <img [src]="article()!.author.avatar || 'assets/images/default-avatar.png'"
                   class="w-12 h-12 rounded-full object-cover" [alt]="article()!.author.first_name">
              <div>
                <div class="font-medium text-gray-900 dark:text-white">
                  {{ article()!.author.first_name }} {{ article()!.author.last_name }}
                </div>
                <div class="text-sm text-gray-500 dark:text-gray-400">{{ article()!.published_at | date:'fullDate' }}</div>
              </div>
            </div>
            <div class="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <span class="flex items-center gap-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {{ article()!.reading_time }} {{ 'ARTICLE.MINUTES_READ' | translate }}
              </span>
              <span class="flex items-center gap-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                </svg>
                {{ article()!.views_count }} {{ 'ARTICLE.VIEWS' | translate }}
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- Featured Image -->
      <div class="container mx-auto px-4 max-w-4xl -mb-8">
        <div class="rounded-2xl overflow-hidden shadow-lg dark:shadow-slate-900/30 -mt-0">
          <img [src]="article()!.thumbnail" [alt]="article()!.title"
               class="w-full h-64 md:h-96 object-cover">
        </div>
      </div>

      <!-- Article Content -->
      <article class="bg-white dark:bg-slate-800 py-16">
        <div class="container mx-auto px-4 max-w-3xl">
          <div class="prose prose-lg prose-blue dark:prose-invert max-w-none text-gray-800 dark:text-gray-200 leading-relaxed"
               [innerHTML]="article()!.content"></div>

          <!-- Tags -->
          @if (article()!.tags.length > 0) {
            <div class="flex flex-wrap gap-2 mt-10 pt-8 border-t border-gray-100 dark:border-slate-700">
              @for (tag of article()!.tags; track tag) {
                <span class="bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 text-sm px-4 py-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-slate-600 cursor-pointer">
                  #{{ tag }}
                </span>
              }
            </div>
          }

          <!-- Share -->
          <div class="flex items-center justify-between mt-8 pt-8 border-t border-gray-100 dark:border-slate-700">
            <span class="text-gray-500 dark:text-gray-400 font-medium">{{ 'ARTICLE.SHARE' | translate }}</span>
            <div class="flex items-center gap-3">
              <button (click)="share('facebook')" class="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center hover:opacity-90">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </button>
              <button (click)="share('twitter')" class="w-10 h-10 rounded-lg bg-black text-white flex items-center justify-center hover:opacity-90">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </button>
              <button (click)="share('whatsapp')" class="w-10 h-10 rounded-lg bg-green-500 text-white flex items-center justify-center hover:opacity-90">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              </button>
              <button (click)="copyLink()" class="w-10 h-10 rounded-lg bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-400 flex items-center justify-center hover:bg-gray-300 dark:hover:bg-slate-600">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/></svg>
              </button>
            </div>
          </div>

          <!-- Author Bio -->
          <div class="bg-gray-50 dark:bg-slate-900 rounded-2xl p-8 mt-10">
            <div class="flex items-start gap-6">
              <img [src]="article()!.author.avatar || 'assets/images/default-avatar.png'"
                   class="w-20 h-20 rounded-2xl object-cover flex-shrink-0" [alt]="article()!.author.first_name">
              <div>
                <h3 class="font-bold text-gray-900 dark:text-white text-lg mb-1">
                  {{ article()!.author.first_name }} {{ article()!.author.last_name }}
                </h3>
                <p class="text-gray-600 dark:text-gray-400 leading-relaxed">{{ article()!.author.bio }}</p>
              </div>
            </div>
          </div>

          <!-- Comments -->
          <div class="mt-12">
            <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6">
              {{ 'ARTICLE.COMMENTS' | translate }} ({{ comments().length }})
            </h2>

            <!-- Add Comment -->
            @if (authService.authenticated()) {
              <div class="flex gap-4 mb-8">
                <img [src]="authService.user()?.avatar || 'assets/images/default-avatar.png'"
                     class="w-10 h-10 rounded-full object-cover flex-shrink-0">
                <div class="flex-1">
                  <textarea [(ngModel)]="newComment"
                            rows="3"
                            class="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                            [placeholder]="'ARTICLE.ADD_COMMENT' | translate"></textarea>
                  <button (click)="submitComment()"
                          [disabled]="!newComment.trim() || submittingComment()"
                          class="mt-2 bg-blue-800 hover:bg-blue-900 disabled:bg-blue-400 text-white font-medium py-2 px-6 rounded-xl text-sm transition-colors">
                    {{ 'ARTICLE.POST_COMMENT' | translate }}
                  </button>
                </div>
              </div>
            } @else {
              <div class="bg-gray-50 dark:bg-slate-900 rounded-xl p-6 text-center mb-8">
                <p class="text-gray-600 dark:text-gray-400 mb-3">{{ 'ARTICLE.LOGIN_TO_COMMENT' | translate }}</p>
                <a routerLink="/auth/login" class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium">{{ 'ARTICLE.LOGIN' | translate }}</a>
              </div>
            }

            <!-- Comments List -->
            <div class="space-y-6">
              @for (comment of comments(); track comment.id) {
                <div class="flex gap-4">
                  <img [src]="comment.user.avatar || 'assets/images/default-avatar.png'"
                       class="w-10 h-10 rounded-full object-cover flex-shrink-0" [alt]="comment.user.first_name">
                  <div class="flex-1">
                    <div class="flex items-center gap-2 mb-1">
                      <span class="font-medium text-gray-900 dark:text-white text-sm">
                        {{ comment.user.first_name }} {{ comment.user.last_name }}
                      </span>
                      <span class="text-xs text-gray-400">{{ comment.created_at | date:'medium' }}</span>
                    </div>
                    <p class="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{{ comment.content }}</p>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Related Articles -->
          @if (relatedArticles().length > 0) {
            <div class="mt-16 pt-10 border-t border-gray-100 dark:border-slate-700">
              <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6">{{ 'ARTICLE.RELATED' | translate }}</h2>
              <div class="grid md:grid-cols-3 gap-6">
                @for (ra of relatedArticles(); track ra.id) {
                  <a [routerLink]="['/blog', ra.slug]"
                     class="bg-gray-50 dark:bg-slate-900 rounded-xl overflow-hidden hover:shadow-md transition-all group">
                    <div class="h-40 overflow-hidden">
                      <img [src]="ra.thumbnail" [alt]="ra.title"
                           class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
                    </div>
                    <div class="p-4">
                      <h3 class="font-bold text-gray-900 dark:text-white text-sm line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {{ ra.title }}
                      </h3>
                      <div class="text-xs text-gray-400 mt-2">
                        {{ ra.published_at | date:'mediumDate' }} - {{ ra.reading_time }} {{ 'ARTICLE.MINUTES' | translate }}
                      </div>
                    </div>
                  </a>
                }
              </div>
            </div>
          }
        </div>
      </article>
    }
  `,
})
export class ArticleDetailComponent implements OnInit {
  @Input() slug = '';

  article = signal<ArticleDetail | null>(null);
  comments = signal<Comment[]>([]);
  relatedArticles = signal<RelatedArticle[]>([]);
  loading = signal(true);
  submittingComment = signal(false);
  newComment = '';

  constructor(
    private api: ApiService,
    public authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadArticle();
  }

  loadArticle(): void {
    this.api.get<ArticleDetail>(`blog/articles/${this.slug}/`).subscribe({
      next: (article) => {
        this.article.set(article);
        this.loading.set(false);
        this.loadComments();
        this.loadRelated(article.category.id);
      },
      error: () => {
        this.loading.set(false);
        this.router.navigate(['/blog']);
      },
    });
  }

  loadComments(): void {
    this.api.get<{ results: Comment[] }>(`blog/articles/${this.slug}/comments/`).subscribe({
      next: (res) => this.comments.set(res.results || []),
      error: () => {},
    });
  }

  loadRelated(categoryId: string): void {
    this.api.get<{ results: RelatedArticle[] }>('blog/articles/', { category: categoryId, page_size: '3' }).subscribe({
      next: (res) => {
        const filtered = (res.results || []).filter((a) => a.slug !== this.slug);
        this.relatedArticles.set(filtered.slice(0, 3));
      },
      error: () => {},
    });
  }

  submitComment(): void {
    if (!this.newComment.trim()) return;
    this.submittingComment.set(true);
    this.api.post<Comment>(`blog/articles/${this.slug}/comments/`, { content: this.newComment }).subscribe({
      next: (comment) => {
        this.comments.update((c) => [comment, ...c]);
        this.newComment = '';
        this.submittingComment.set(false);
      },
      error: () => this.submittingComment.set(false),
    });
  }

  share(platform: string): void {
    const url = window.location.href;
    const title = this.article()?.title || '';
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
