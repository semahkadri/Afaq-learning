import { Directive, ElementRef, OnInit, OnDestroy, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

const RTL_LANGUAGES = ['ar', 'he', 'fa', 'ur'];

@Directive({
  selector: '[appRtl]',
  standalone: true,
})
export class RtlDirective implements OnInit, OnDestroy {
  private el = inject(ElementRef);
  private translate = inject(TranslateService);
  private subscription: Subscription | null = null;

  ngOnInit(): void {
    this.applyDirection(this.translate.currentLang || this.translate.defaultLang);

    this.subscription = this.translate.onLangChange.subscribe((event) => {
      this.applyDirection(event.lang);
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  private applyDirection(lang: string): void {
    const isRtl = RTL_LANGUAGES.includes(lang);
    const element = this.el.nativeElement as HTMLElement;

    element.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
    element.style.direction = isRtl ? 'rtl' : 'ltr';
    element.style.textAlign = isRtl ? 'right' : 'left';
  }
}
