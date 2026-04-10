import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';
import { AuthService } from '@core/auth/auth.service';
import { NotificationService } from '@core/services/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  template: `
    <app-header />
    <main class="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-300">
      <router-outlet />
    </main>
    <app-footer />
  `,
})
export class AppComponent implements OnInit {
  constructor(
    private translate: TranslateService,
    private authService: AuthService,
    private notificationService: NotificationService,
  ) {
    // Initialize language
    const storedLang = (localStorage.getItem('lang') || localStorage.getItem('language')) as 'ar' | 'fr' | 'en' | null;
    const lang = storedLang || 'en';

    this.translate.addLangs(['ar', 'fr', 'en']);
    this.translate.setDefaultLang('en');
    this.translate.use(lang);

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    // Initialize dark mode
    const darkMode = localStorage.getItem('darkMode') === 'true';
    if (darkMode) {
      document.documentElement.classList.add('dark');
    }
  }

  ngOnInit(): void {
    if (this.authService.authenticated()) {
      this.authService.loadProfile();
      this.notificationService.initialize();
    }
  }
}
