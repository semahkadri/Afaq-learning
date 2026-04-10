import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '@core/services/api.service';

interface Certificate {
  id: string;
  certificate_number: string;
  course_name: string;
  course_thumbnail: string | null;
  issued_at: string;
  pdf_url: string;
  verify_url: string;
}

@Component({
  selector: 'app-certificates',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container mx-auto px-4 py-8" dir="rtl">
      <h1 class="text-3xl font-bold text-gray-900 mb-2">شهاداتي</h1>
      <p class="text-gray-500 mb-8">جميع الشهادات التي حصلت عليها بعد إتمام الدورات</p>

      <!-- Loading -->
      @if (loading()) {
        <div class="flex justify-center py-20">
          <div class="animate-spin rounded-full h-10 w-10 border-4 border-emerald-500 border-t-transparent"></div>
        </div>
      }

      <!-- Empty State -->
      @if (!loading() && certificates().length === 0) {
        <div class="text-center py-20">
          <svg class="mx-auto h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M9 12.75L11.25 15 15 9.75M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"/>
          </svg>
          <h3 class="text-lg font-medium text-gray-700 mb-2">لا توجد شهادات بعد</h3>
          <p class="text-gray-500 mb-6">أكمل دورة للحصول على شهادة إتمام معتمدة</p>
          <a routerLink="/student/courses" class="inline-block bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 transition">
            عرض دوراتي
          </a>
        </div>
      }

      <!-- Certificates Grid -->
      @if (!loading() && certificates().length > 0) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (cert of certificates(); track cert.id) {
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              <!-- Certificate Header -->
              <div class="bg-gradient-to-l from-emerald-600 to-teal-600 p-6 text-white text-center">
                <svg class="mx-auto h-12 w-12 mb-2 opacity-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                    d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.636 50.636 0 00-2.658-.813A59.906 59.906 0 0112 3.493a59.903 59.903 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342"/>
                </svg>
                <h3 class="font-bold text-sm">شهادة إتمام</h3>
              </div>

              <div class="p-5">
                <h3 class="font-semibold text-gray-900 mb-2 line-clamp-2">{{ cert.course_name }}</h3>

                <div class="space-y-2 text-sm text-gray-500 mb-4">
                  <div class="flex justify-between">
                    <span>تاريخ الإصدار</span>
                    <span class="text-gray-700">{{ cert.issued_at | date:'mediumDate' }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span>رقم الشهادة</span>
                    <span class="text-gray-700 font-mono text-xs">{{ cert.certificate_number }}</span>
                  </div>
                </div>

                <!-- Actions -->
                <div class="flex gap-2">
                  <a
                    [href]="cert.pdf_url"
                    target="_blank"
                    class="flex-1 flex items-center justify-center gap-1 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
                  >
                    <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                    </svg>
                    تحميل PDF
                  </a>
                  <button
                    (click)="shareToLinkedIn(cert)"
                    class="flex-1 flex items-center justify-center gap-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                  >
                    <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                    مشاركة
                  </button>
                </div>

                <a
                  [href]="cert.verify_url"
                  target="_blank"
                  class="block text-center text-xs text-gray-400 hover:text-emerald-600 mt-3 transition"
                >
                  التحقق من صحة الشهادة
                </a>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class CertificatesComponent implements OnInit {
  certificates = signal<Certificate[]>([]);
  loading = signal(true);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get<Certificate[]>('certificates/').subscribe({
      next: (data) => {
        this.certificates.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  shareToLinkedIn(cert: Certificate): void {
    const url = encodeURIComponent(cert.verify_url);
    const title = encodeURIComponent(`حصلت على شهادة إتمام دورة: ${cert.course_name}`);
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${url}&title=${title}`,
      '_blank',
      'width=600,height=400'
    );
  }
}
