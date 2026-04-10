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
    <main class="min-h-screen">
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
    this.translate.setDefaultLang('ar');
    this.translate.use('ar');
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
  }

  ngOnInit(): void {
    if (this.authService.authenticated()) {
      this.authService.loadProfile();
      this.notificationService.initialize();
    }
  }
}
