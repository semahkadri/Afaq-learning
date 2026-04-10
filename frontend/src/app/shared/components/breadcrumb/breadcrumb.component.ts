import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, NavigationEnd, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { filter, Subscription } from 'rxjs';

export interface BreadcrumbItem {
  label: string;
  translationKey?: string;
  url: string;
}

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    @if (breadcrumbs().length > 0) {
      <nav
        class="flex items-center gap-2 py-3 px-4 text-sm overflow-x-auto"
        [attr.aria-label]="'BREADCRUMB.NAV' | translate"
      >
        <!-- Home -->
        <a
          routerLink="/"
          class="flex items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 whitespace-nowrap"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
          </svg>
          <span>{{ 'BREADCRUMB.HOME' | translate }}</span>
        </a>

        @for (crumb of breadcrumbs(); track crumb.url; let last = $last) {
          <!-- Separator -->
          <svg
            class="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0 rtl:rotate-180"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>

          @if (last) {
            <span
              class="font-medium text-gray-900 dark:text-white whitespace-nowrap"
              [attr.aria-current]="'page'"
            >
              {{ crumb.translationKey ? (crumb.translationKey | translate) : crumb.label }}
            </span>
          } @else {
            <a
              [routerLink]="crumb.url"
              class="text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 whitespace-nowrap"
            >
              {{ crumb.translationKey ? (crumb.translationKey | translate) : crumb.label }}
            </a>
          }
        }
      </nav>
    }
  `,
})
export class BreadcrumbComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private subscription: Subscription | null = null;

  breadcrumbs = signal<BreadcrumbItem[]>([]);

  ngOnInit(): void {
    this.buildBreadcrumbs();
    this.subscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.buildBreadcrumbs());
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  private buildBreadcrumbs(): void {
    const crumbs: BreadcrumbItem[] = [];
    let route: ActivatedRoute | null = this.activatedRoute.root;

    let url = '';
    while (route) {
      if (route.routeConfig && route.routeConfig.path) {
        const segments = route.routeConfig.path.split('/');
        for (const segment of segments) {
          if (segment.startsWith(':')) {
            const paramName = segment.substring(1);
            const paramValue = route.snapshot.params[paramName];
            if (paramValue) {
              url += `/${paramValue}`;
            }
          } else {
            url += `/${segment}`;
          }
        }

        const data = route.snapshot.data;
        if (data['breadcrumb']) {
          crumbs.push({
            label: data['breadcrumb'],
            translationKey: data['breadcrumbKey'],
            url,
          });
        } else if (route.routeConfig.path && !route.routeConfig.path.startsWith(':')) {
          const label = this.formatLabel(route.routeConfig.path.split('/').pop() || '');
          if (label) {
            crumbs.push({ label, url });
          }
        }
      }

      route = route.children.length > 0 ? route.children[0] : null;
    }

    this.breadcrumbs.set(crumbs);
  }

  private formatLabel(segment: string): string {
    return segment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }
}
