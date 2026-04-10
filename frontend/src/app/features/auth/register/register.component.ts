import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '@core/auth/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, TranslateModule],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center py-12 px-4">
      <div class="w-full max-w-lg">
        <!-- Logo & Title -->
        <div class="text-center mb-8">
          <a routerLink="/" class="inline-block mb-6">
            <span class="text-3xl font-bold text-blue-800 dark:text-blue-400">Edu<span class="text-yellow-500">TN</span></span>
          </a>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">{{ 'AUTH.CREATE_ACCOUNT' | translate }}</h1>
          <p class="text-gray-500 dark:text-gray-400">{{ 'AUTH.JOIN_COMMUNITY' | translate }}</p>
        </div>

        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg dark:shadow-slate-900/30 p-8">
          <!-- Step 1: Role Selection -->
          @if (step() === 1) {
            <div>
              <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-6 text-center">{{ 'AUTH.SELECT_ROLE' | translate }}</h2>
              <div class="grid gap-4">
                @for (role of roles; track role.value) {
                  <button (click)="selectRole(role.value)"
                          class="flex items-center gap-4 p-5 rounded-xl border-2 transition-all duration-200 text-right"
                          [class]="selectedRole() === role.value
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-gray-200 dark:border-slate-600 hover:border-blue-300 dark:hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-slate-700'">
                    <div class="w-14 h-14 rounded-xl flex items-center justify-center text-3xl flex-shrink-0"
                         [class]="role.bgColor">
                      {{ role.icon }}
                    </div>
                    <div>
                      <div class="font-bold text-gray-900 dark:text-white">{{ role.label }}</div>
                      <div class="text-sm text-gray-500 dark:text-gray-400">{{ role.desc }}</div>
                    </div>
                    @if (selectedRole() === role.value) {
                      <svg class="w-6 h-6 text-blue-600 dark:text-blue-400 mr-auto flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                      </svg>
                    }
                  </button>
                }
              </div>
              <button (click)="goToStep2()"
                      [disabled]="!selectedRole()"
                      class="w-full mt-6 bg-blue-800 hover:bg-blue-900 dark:bg-blue-700 dark:hover:bg-blue-600 disabled:bg-gray-300 dark:disabled:bg-slate-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300">
                {{ 'AUTH.CONTINUE_BTN' | translate }}
              </button>
            </div>
          }

          <!-- Step 2: Registration Form -->
          @if (step() === 2) {
            <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-5">
              <button type="button" (click)="step.set(1)"
                      class="flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm font-medium mb-4">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                </svg>
                {{ 'BUTTONS.BACK' | translate }}
              </button>

              @if (errorMessage()) {
                <div class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl text-sm">
                  {{ errorMessage() }}
                </div>
              }

              <!-- Name Fields -->
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ 'AUTH.FIRST_NAME' | translate }}</label>
                  <input type="text" formControlName="first_name"
                         class="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                         [class.border-red-400]="registerForm.get('first_name')?.invalid && registerForm.get('first_name')?.touched"
                         [placeholder]="'AUTH.FIRST_NAME' | translate">
                  @if (registerForm.get('first_name')?.invalid && registerForm.get('first_name')?.touched) {
                    <p class="text-red-500 text-xs mt-1">{{ 'AUTH.NAME_REQUIRED' | translate }}</p>
                  }
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ 'AUTH.LAST_NAME' | translate }}</label>
                  <input type="text" formControlName="last_name"
                         class="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                         [class.border-red-400]="registerForm.get('last_name')?.invalid && registerForm.get('last_name')?.touched"
                         [placeholder]="'AUTH.LAST_NAME' | translate">
                  @if (registerForm.get('last_name')?.invalid && registerForm.get('last_name')?.touched) {
                    <p class="text-red-500 text-xs mt-1">{{ 'AUTH.LAST_NAME_REQUIRED' | translate }}</p>
                  }
                </div>
              </div>

              <!-- Email -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ 'AUTH.EMAIL' | translate }}</label>
                <input type="email" formControlName="email"
                       class="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                       [class.border-red-400]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched"
                       placeholder="example@email.com">
                @if (registerForm.get('email')?.invalid && registerForm.get('email')?.touched) {
                  <p class="text-red-500 text-xs mt-1">
                    @if (registerForm.get('email')?.errors?.['required']) { {{ 'AUTH.EMAIL_REQUIRED' | translate }} }
                    @else { {{ 'AUTH.EMAIL_INVALID' | translate }} }
                  </p>
                }
              </div>

              <!-- Phone -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ 'AUTH.PHONE' | translate }}</label>
                <input type="tel" formControlName="phone"
                       class="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                       placeholder="+216 XX XXX XXX" dir="ltr">
              </div>

              <!-- Level (for students) -->
              @if (selectedRole() === 'student') {
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ 'AUTH.STUDY_LEVEL' | translate }}</label>
                  <select formControlName="level"
                          class="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white">
                    <option value="">{{ 'AUTH.SELECT_LEVEL' | translate }}</option>
                    @for (level of levels; track level.value) {
                      <option [value]="level.value">{{ level.label }}</option>
                    }
                  </select>
                </div>
              }

              <!-- Password -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ 'AUTH.PASSWORD' | translate }}</label>
                <input type="password" formControlName="password1"
                       class="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                       [class.border-red-400]="registerForm.get('password1')?.invalid && registerForm.get('password1')?.touched"
                       [placeholder]="'AUTH.PASSWORD_MIN' | translate">
                @if (registerForm.get('password1')?.invalid && registerForm.get('password1')?.touched) {
                  <p class="text-red-500 text-xs mt-1">
                    @if (registerForm.get('password1')?.errors?.['required']) { {{ 'AUTH.PASSWORD_REQUIRED' | translate }} }
                    @else if (registerForm.get('password1')?.errors?.['minlength']) { {{ 'AUTH.PASSWORD_MIN_LENGTH' | translate }} }
                  </p>
                }
              </div>

              <!-- Confirm Password -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ 'AUTH.CONFIRM_PASSWORD' | translate }}</label>
                <input type="password" formControlName="password2"
                       class="w-full px-4 py-3 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                       [class.border-red-400]="registerForm.get('password2')?.invalid && registerForm.get('password2')?.touched"
                       placeholder="أعد كتابة كلمة المرور">
                @if (registerForm.get('password2')?.touched && registerForm.errors?.['mismatch']) {
                  <p class="text-red-500 text-xs mt-1">{{ 'ERRORS.PASSWORD_MISMATCH' | translate }}</p>
                }
              </div>

              <!-- Terms -->
              <div class="flex items-start gap-2">
                <input type="checkbox" formControlName="terms" id="terms"
                       class="w-4 h-4 text-blue-600 border-gray-300 dark:border-slate-600 rounded focus:ring-blue-500 mt-1">
                <label for="terms" class="text-sm text-gray-600 dark:text-gray-400">
                  {{ 'AUTH.TERMS_AGREE' | translate }}
                  <a href="#" class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium">{{ 'AUTH.TERMS_OF_SERVICE' | translate }}</a>
                  {{ 'AUTH.AND' | translate }}
                  <a href="#" class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium">{{ 'AUTH.PRIVACY_POLICY' | translate }}</a>
                </label>
              </div>
              @if (registerForm.get('terms')?.invalid && registerForm.get('terms')?.touched) {
                <p class="text-red-500 text-xs -mt-3">{{ 'AUTH.MUST_AGREE_TERMS' | translate }}</p>
              }

              <!-- Submit -->
              <button type="submit"
                      [disabled]="loading() || registerForm.invalid"
                      class="w-full bg-blue-800 hover:bg-blue-900 dark:bg-blue-700 dark:hover:bg-blue-600 disabled:bg-blue-400 dark:disabled:bg-blue-800 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2">
                @if (loading()) {
                  <svg class="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {{ 'AUTH.REGISTER_LOADING' | translate }}
                } @else {
                  {{ 'AUTH.REGISTER' | translate }}
                }
              </button>
            </form>
          }
        </div>

        <!-- Login Link -->
        <p class="text-center mt-6 text-gray-600 dark:text-gray-400">
          {{ 'AUTH.HAS_ACCOUNT' | translate }}
          <a routerLink="/auth/login" class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-bold">{{ 'AUTH.LOGIN_LINK' | translate }}</a>
        </p>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  step = signal(1);
  selectedRole = signal<string>('');
  loading = signal(false);
  errorMessage = signal('');
  registerForm: FormGroup;

  roles = [
    { value: 'student', label: 'طالب', desc: 'تعلّم واحصل على شهادات', icon: '🎓', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
    { value: 'instructor', label: 'أستاذ', desc: 'أنشئ دورات وعلّم', icon: '👨‍🏫', bgColor: 'bg-green-100 dark:bg-green-900/30' },
    { value: 'parent', label: 'ولي أمر', desc: 'تابع تقدم أبنائك', icon: '👨‍👧', bgColor: 'bg-purple-100 dark:bg-purple-900/30' },
  ];

  levels = [
    { value: '7', label: 'السنة السابعة أساسي' },
    { value: '8', label: 'السنة الثامنة أساسي' },
    { value: '9', label: 'السنة التاسعة أساسي' },
    { value: '1s', label: 'الأولى ثانوي' },
    { value: '2s', label: 'الثانية ثانوي' },
    { value: '3s', label: 'الثالثة ثانوي' },
    { value: 'bac', label: 'الباكالوريا' },
    { value: 'univ', label: 'جامعي' },
    { value: 'pro', label: 'تكوين مهني' },
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
  ) {
    this.registerForm = this.fb.group(
      {
        first_name: ['', [Validators.required]],
        last_name: ['', [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        phone: [''],
        level: [''],
        password1: ['', [Validators.required, Validators.minLength(8)]],
        password2: ['', [Validators.required]],
        terms: [false, [Validators.requiredTrue]],
      },
      { validators: this.passwordMatchValidator },
    );
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const pw1 = control.get('password1')?.value;
    const pw2 = control.get('password2')?.value;
    return pw1 && pw2 && pw1 !== pw2 ? { mismatch: true } : null;
  }

  selectRole(role: string): void {
    this.selectedRole.set(role);
  }

  goToStep2(): void {
    if (this.selectedRole()) {
      this.step.set(2);
    }
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const formValue = this.registerForm.value;
    const data = {
      first_name: formValue.first_name,
      last_name: formValue.last_name,
      email: formValue.email,
      password1: formValue.password1,
      password2: formValue.password2,
      role: this.selectedRole(),
      phone: formValue.phone || undefined,
    };

    this.authService.register(data).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/auth/verify-email'], {
          queryParams: { email: formValue.email },
        });
      },
      error: (err) => {
        this.loading.set(false);
        if (err.error?.email) {
          this.errorMessage.set('هذا البريد الإلكتروني مسجل بالفعل');
        } else if (err.error?.password1) {
          this.errorMessage.set(err.error.password1[0]);
        } else {
          this.errorMessage.set('حدث خطأ أثناء التسجيل. حاول مرة أخرى.');
        }
      },
    });
  }
}
