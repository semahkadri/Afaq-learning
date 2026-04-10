import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <div dir="rtl">
      <!-- Hero -->
      <section class="bg-gradient-to-bl from-emerald-700 to-teal-800 text-white py-20">
        <div class="container mx-auto px-4 text-center">
          <h1 class="text-4xl md:text-5xl font-bold mb-4">{{ 'ABOUT.HERO_TITLE' | translate }}</h1>
          <p class="text-lg text-emerald-100 max-w-2xl mx-auto">
            {{ 'ABOUT.HERO_SUBTITLE' | translate }}
          </p>
        </div>
      </section>

      <!-- Mission & Vision -->
      <section class="py-16 bg-white dark:bg-slate-800">
        <div class="container mx-auto px-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
            <!-- Mission -->
            <div class="text-center md:text-right">
              <div class="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center mx-auto md:mx-0 mb-4">
                <svg class="h-7 w-7 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"/>
                </svg>
              </div>
              <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-3">{{ 'ABOUT.MISSION_TITLE' | translate }}</h2>
              <p class="text-gray-600 dark:text-gray-400 leading-relaxed">
                {{ 'ABOUT.MISSION_DESC' | translate }}
              </p>
            </div>
            <!-- Vision -->
            <div class="text-center md:text-right">
              <div class="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto md:mx-0 mb-4">
                <svg class="h-7 w-7 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
              </div>
              <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-3">{{ 'ABOUT.VISION_TITLE' | translate }}</h2>
              <p class="text-gray-600 dark:text-gray-400 leading-relaxed">
                {{ 'ABOUT.VISION_DESC' | translate }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Stats -->
      <section class="py-16 bg-gray-50 dark:bg-slate-900">
        <div class="container mx-auto px-4">
          <h2 class="text-2xl font-bold text-gray-900 dark:text-white text-center mb-12">{{ 'ABOUT.STATS_TITLE' | translate }}</h2>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            @for (stat of stats; track stat.label) {
              <div class="bg-white dark:bg-slate-800 rounded-xl p-6 text-center shadow-sm dark:shadow-slate-900/30 border border-gray-100 dark:border-slate-700">
                <p class="text-3xl md:text-4xl font-bold text-emerald-600 dark:text-emerald-400 mb-1">{{ stat.value }}</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">{{ stat.label | translate }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Team -->
      <section class="py-16 bg-white dark:bg-slate-800">
        <div class="container mx-auto px-4">
          <div class="text-center mb-12">
            <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-3">{{ 'ABOUT.TEAM_TITLE' | translate }}</h2>
            <p class="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">{{ 'ABOUT.TEAM_SUBTITLE' | translate }}</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            @for (member of team; track member.name) {
              <div class="bg-gray-50 dark:bg-slate-900 rounded-xl p-6 text-center hover:shadow-md transition">
                <div class="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span class="text-2xl font-bold text-white">{{ member.name.charAt(0) }}</span>
                </div>
                <h3 class="font-semibold text-gray-900 dark:text-white mb-1">{{ member.name }}</h3>
                <p class="text-sm text-emerald-600 dark:text-emerald-400">{{ member.role }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Values -->
      <section class="py-16 bg-gray-50 dark:bg-slate-900">
        <div class="container mx-auto px-4">
          <h2 class="text-2xl font-bold text-gray-900 dark:text-white text-center mb-12">{{ 'ABOUT.VALUES_TITLE' | translate }}</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            @for (value of values; track value.title) {
              <div class="text-center">
                <div class="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span class="text-2xl">{{ value.icon }}</span>
                </div>
                <h3 class="font-semibold text-gray-900 dark:text-white mb-2">{{ value.title | translate }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{{ value.description | translate }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="py-16 bg-gradient-to-bl from-emerald-700 to-teal-800 text-white">
        <div class="container mx-auto px-4 text-center">
          <h2 class="text-2xl md:text-3xl font-bold mb-4">{{ 'ABOUT.CTA_TITLE' | translate }}</h2>
          <p class="text-emerald-100 mb-8 max-w-xl mx-auto">{{ 'ABOUT.CTA_SUBTITLE' | translate }}</p>
          <div class="flex gap-4 justify-center">
            <a routerLink="/auth/register" class="bg-white text-emerald-700 px-8 py-3 rounded-lg font-medium hover:bg-emerald-50 transition">
              {{ 'ABOUT.CTA_REGISTER' | translate }}
            </a>
            <a routerLink="/contact" class="border border-white/30 text-white px-8 py-3 rounded-lg font-medium hover:bg-white/10 transition">
              {{ 'ABOUT.CTA_CONTACT' | translate }}
            </a>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class AboutComponent {
  stats = [
    { value: '+500', label: 'ABOUT.STAT_INSTRUCTORS' },
    { value: '+10,000', label: 'ABOUT.STAT_STUDENTS' },
    { value: '+300', label: 'ABOUT.STAT_COURSES' },
    { value: '+50,000', label: 'ABOUT.STAT_CERTIFICATES' },
  ];

  team = [
    { name: 'أحمد بن علي', role: 'المؤسس والرئيس التنفيذي' },
    { name: 'فاطمة الزهراء', role: 'مديرة المحتوى التعليمي' },
    { name: 'محمد الهادي', role: 'المدير التقني' },
    { name: 'سارة بن يوسف', role: 'مديرة التسويق' },
  ];

  values = [
    { icon: '\u{1F393}', title: 'ABOUT.VALUE_QUALITY_TITLE', description: 'ABOUT.VALUE_QUALITY_DESC' },
    { icon: '\u{1F91D}', title: 'ABOUT.VALUE_INCLUSIVITY_TITLE', description: 'ABOUT.VALUE_INCLUSIVITY_DESC' },
    { icon: '\u{1F4A1}', title: 'ABOUT.VALUE_INNOVATION_TITLE', description: 'ABOUT.VALUE_INNOVATION_DESC' },
  ];
}
