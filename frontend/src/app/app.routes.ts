import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from '@core/guards/auth.guard';

export const routes: Routes = [
  // Public / Landing
  {
    path: '',
    loadComponent: () =>
      import('@features/landing/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'about',
    loadComponent: () =>
      import('@features/landing/about/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('@features/landing/contact/contact.component').then((m) => m.ContactComponent),
  },

  // Auth
  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('@features/auth/login/login.component').then((m) => m.LoginComponent),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('@features/auth/register/register.component').then((m) => m.RegisterComponent),
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('@features/auth/forgot-password/forgot-password.component').then(
            (m) => m.ForgotPasswordComponent,
          ),
      },
      {
        path: 'verify-email',
        loadComponent: () =>
          import('@features/auth/verify-email/verify-email.component').then(
            (m) => m.VerifyEmailComponent,
          ),
      },
    ],
  },

  // Courses (Public)
  {
    path: 'courses',
    loadComponent: () =>
      import('@features/courses/course-list/course-list.component').then(
        (m) => m.CourseListComponent,
      ),
  },
  {
    path: 'courses/:slug',
    loadComponent: () =>
      import('@features/courses/course-detail/course-detail.component').then(
        (m) => m.CourseDetailComponent,
      ),
  },
  {
    path: 'courses/:slug/learn',
    canActivate: [authGuard],
    loadComponent: () =>
      import('@features/courses/course-player/course-player.component').then(
        (m) => m.CoursePlayerComponent,
      ),
  },

  // Student Dashboard
  {
    path: 'student',
    canActivate: [authGuard, roleGuard(['student'])],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('@features/student/dashboard/dashboard.component').then(
            (m) => m.StudentDashboardComponent,
          ),
      },
      {
        path: 'my-courses',
        loadComponent: () =>
          import('@features/student/my-courses/my-courses.component').then(
            (m) => m.MyCoursesComponent,
          ),
      },
      {
        path: 'certificates',
        loadComponent: () =>
          import('@features/student/certificates/certificates.component').then(
            (m) => m.CertificatesComponent,
          ),
      },
      {
        path: 'bookmarks',
        loadComponent: () =>
          import('@features/student/bookmarks/bookmarks.component').then(
            (m) => m.BookmarksComponent,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('@features/student/settings/settings.component').then(
            (m) => m.StudentSettingsComponent,
          ),
      },
    ],
  },

  // Instructor Dashboard
  {
    path: 'instructor',
    canActivate: [authGuard, roleGuard(['instructor'])],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('@features/instructor/dashboard/dashboard.component').then(
            (m) => m.InstructorDashboardComponent,
          ),
      },
      {
        path: 'courses',
        loadComponent: () =>
          import('@features/instructor/course-builder/course-builder.component').then(
            (m) => m.CourseBuilderComponent,
          ),
      },
      {
        path: 'analytics',
        loadComponent: () =>
          import('@features/instructor/analytics/analytics.component').then(
            (m) => m.InstructorAnalyticsComponent,
          ),
      },
      {
        path: 'revenue',
        loadComponent: () =>
          import('@features/instructor/revenue/revenue.component').then(
            (m) => m.RevenueComponent,
          ),
      },
    ],
  },

  // Admin Panel
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['admin'])],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('@features/admin/dashboard/dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('@features/admin/users/users.component').then((m) => m.AdminUsersComponent),
      },
      {
        path: 'courses',
        loadComponent: () =>
          import('@features/admin/courses/courses.component').then(
            (m) => m.AdminCoursesComponent,
          ),
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('@features/admin/orders/orders.component').then(
            (m) => m.AdminOrdersComponent,
          ),
      },
      {
        path: 'analytics',
        loadComponent: () =>
          import('@features/admin/analytics/analytics.component').then(
            (m) => m.AdminAnalyticsComponent,
          ),
      },
      {
        path: 'coupons',
        loadComponent: () =>
          import('@features/admin/coupons/coupons.component').then(
            (m) => m.AdminCouponsComponent,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('@features/admin/settings/settings.component').then(
            (m) => m.AdminSettingsComponent,
          ),
      },
    ],
  },

  // Blog
  {
    path: 'blog',
    loadComponent: () =>
      import('@features/blog/article-list/article-list.component').then(
        (m) => m.ArticleListComponent,
      ),
  },
  {
    path: 'blog/:slug',
    loadComponent: () =>
      import('@features/blog/article-detail/article-detail.component').then(
        (m) => m.ArticleDetailComponent,
      ),
  },

  // Community
  {
    path: 'forum',
    canActivate: [authGuard],
    loadComponent: () =>
      import('@features/community/forum/forum.component').then((m) => m.ForumComponent),
  },
  {
    path: 'messages',
    canActivate: [authGuard],
    loadComponent: () =>
      import('@features/community/messaging/messaging.component').then(
        (m) => m.MessagingComponent,
      ),
  },

  // Checkout
  {
    path: 'checkout',
    canActivate: [authGuard],
    children: [
      {
        path: 'payment',
        loadComponent: () =>
          import('@features/checkout/payment/payment.component').then(
            (m) => m.PaymentComponent,
          ),
      },
      {
        path: 'success',
        loadComponent: () =>
          import('@features/checkout/success/success.component').then(
            (m) => m.CheckoutSuccessComponent,
          ),
      },
    ],
  },

  // Live Sessions
  {
    path: 'live',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@features/live/session-list/session-list.component').then(
            (m) => m.SessionListComponent,
          ),
      },
      {
        path: ':roomId',
        loadComponent: () =>
          import('@features/live/session-room/session-room.component').then(
            (m) => m.SessionRoomComponent,
          ),
      },
    ],
  },

  // Redirect /dashboard based on role
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('@features/student/dashboard/dashboard.component').then(
        (m) => m.StudentDashboardComponent,
      ),
  },

  // 404
  { path: '**', redirectTo: '' },
];
