import {
  Component,
  input,
  output,
  signal,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Plyr from 'plyr';

@Component({
  selector: 'app-video-player',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <div
      class="relative bg-black rounded-xl overflow-hidden group"
      (keydown)="onKeyDown($event)"
      tabindex="0"
      role="region"
      [attr.aria-label]="title()"
    >
      <!-- Video Element -->
      <video
        #videoElement
        [poster]="posterImage()"
        crossorigin="anonymous"
        playsinline
        class="w-full aspect-video"
      >
        <source [src]="videoUrl()" type="video/mp4" />
      </video>

      <!-- Custom Overlay Controls -->
      <div
        class="absolute inset-0 flex flex-col justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
      >
        <!-- Top Bar -->
        <div class="flex items-center justify-between p-4 bg-gradient-to-b from-black/60 to-transparent pointer-events-auto">
          <h3 class="text-white text-sm font-medium truncate max-w-[60%]">
            {{ title() }}
          </h3>
          <div class="flex items-center gap-2">
            <!-- Speed Control -->
            <div class="relative">
              <button
                type="button"
                class="px-2 py-1 text-xs font-medium text-white bg-white/20 hover:bg-white/30 rounded-md backdrop-blur-sm transition-colors"
                (click)="toggleSpeedMenu()"
              >
                {{ currentSpeed() }}x
              </button>
              @if (showSpeedMenu()) {
                <div class="absolute top-full end-0 mt-1 bg-gray-900/95 backdrop-blur-sm rounded-lg shadow-xl overflow-hidden z-10">
                  @for (speed of playbackSpeeds; track speed) {
                    <button
                      type="button"
                      class="block w-full px-4 py-1.5 text-xs text-white hover:bg-white/10 transition-colors whitespace-nowrap text-center"
                      [class.bg-blue-600]="speed === currentSpeed()"
                      (click)="setSpeed(speed)"
                    >
                      {{ speed }}x
                    </button>
                  }
                </div>
              }
            </div>

            <!-- Quality Selector -->
            @if (qualities().length > 0) {
              <div class="relative">
                <button
                  type="button"
                  class="px-2 py-1 text-xs font-medium text-white bg-white/20 hover:bg-white/30 rounded-md backdrop-blur-sm transition-colors"
                  (click)="toggleQualityMenu()"
                >
                  {{ currentQuality() }}
                </button>
                @if (showQualityMenu()) {
                  <div class="absolute top-full end-0 mt-1 bg-gray-900/95 backdrop-blur-sm rounded-lg shadow-xl overflow-hidden z-10">
                    @for (quality of qualities(); track quality) {
                      <button
                        type="button"
                        class="block w-full px-4 py-1.5 text-xs text-white hover:bg-white/10 transition-colors whitespace-nowrap text-center"
                        [class.bg-blue-600]="quality === currentQuality()"
                        (click)="setQuality(quality)"
                      >
                        {{ quality }}
                      </button>
                    }
                  </div>
                }
              </div>
            }
          </div>
        </div>

        <!-- Center Play Button (shown when paused) -->
        @if (!isPlaying()) {
          <div class="absolute inset-0 flex items-center justify-center pointer-events-auto">
            <button
              type="button"
              class="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center bg-blue-600/90 hover:bg-blue-600 text-white rounded-full shadow-xl backdrop-blur-sm transition-all duration-200 hover:scale-110"
              (click)="togglePlay()"
              [attr.aria-label]="'VIDEO.PLAY' | translate"
            >
              <svg class="w-8 h-8 sm:w-10 sm:h-10 ms-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </button>
          </div>
        }

        <!-- Bottom Bar -->
        <div class="p-4 bg-gradient-to-t from-black/60 to-transparent pointer-events-auto">
          <!-- Progress Bar -->
          <div
            class="relative w-full h-1 bg-white/30 rounded-full cursor-pointer group/progress mb-3"
            (click)="seekTo($event)"
            #progressBar
          >
            <!-- Buffered -->
            <div
              class="absolute top-0 start-0 h-full bg-white/30 rounded-full"
              [style.width.%]="bufferedPercent()"
            ></div>
            <!-- Progress -->
            <div
              class="absolute top-0 start-0 h-full bg-blue-500 rounded-full transition-all"
              [style.width.%]="progressPercent()"
            >
              <div
                class="absolute end-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-blue-500 rounded-full shadow-md opacity-0 group-hover/progress:opacity-100 transition-opacity"
              ></div>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <!-- Play/Pause -->
              <button
                type="button"
                class="text-white hover:text-blue-400 transition-colors"
                (click)="togglePlay()"
                [attr.aria-label]="isPlaying() ? ('VIDEO.PAUSE' | translate) : ('VIDEO.PLAY' | translate)"
              >
                @if (isPlaying()) {
                  <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                  </svg>
                } @else {
                  <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                }
              </button>

              <!-- Volume -->
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  class="text-white hover:text-blue-400 transition-colors"
                  (click)="toggleMute()"
                  [attr.aria-label]="isMuted() ? ('VIDEO.UNMUTE' | translate) : ('VIDEO.MUTE' | translate)"
                >
                  @if (isMuted() || volume() === 0) {
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0021 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 003.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
                    </svg>
                  } @else {
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                    </svg>
                  }
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  [value]="volume()"
                  (input)="onVolumeChange($event)"
                  class="w-16 h-1 accent-blue-500 cursor-pointer hidden sm:block"
                  [attr.aria-label]="'VIDEO.VOLUME' | translate"
                />
              </div>

              <!-- Time Display -->
              <span class="text-xs text-white/80 font-mono whitespace-nowrap" dir="ltr">
                {{ formatTime(currentTime()) }} / {{ formatTime(duration()) }}
              </span>
            </div>

            <div class="flex items-center gap-2">
              <!-- Fullscreen -->
              <button
                type="button"
                class="text-white hover:text-blue-400 transition-colors"
                (click)="toggleFullscreen()"
                [attr.aria-label]="'VIDEO.FULLSCREEN' | translate"
              >
                @if (isFullscreen()) {
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25"/>
                  </svg>
                } @else {
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15"/>
                  </svg>
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      input[type='range'] {
        -webkit-appearance: none;
        appearance: none;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 9999px;
      }
      input[type='range']::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: #3b82f6;
        cursor: pointer;
      }
    `,
  ],
})
export class VideoPlayerComponent implements AfterViewInit, OnDestroy, OnChanges {
  @ViewChild('videoElement') videoElementRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('progressBar') progressBarRef!: ElementRef<HTMLDivElement>;

  videoUrl = input.required<string>();
  posterImage = input<string>('');
  title = input<string>('');
  autoResume = input<boolean>(true);

  timeUpdate = output<number>();
  completed = output<void>();

  private platformId = inject(PLATFORM_ID);
  private translateService = inject(TranslateService);
  private player: Plyr | null = null;
  private videoEl: HTMLVideoElement | null = null;
  private completionThreshold = 0.95;
  private hasEmittedComplete = false;
  private storageKey = '';

  playbackSpeeds = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  isPlaying = signal<boolean>(false);
  isMuted = signal<boolean>(false);
  isFullscreen = signal<boolean>(false);
  volume = signal<number>(1);
  currentTime = signal<number>(0);
  duration = signal<number>(0);
  progressPercent = signal<number>(0);
  bufferedPercent = signal<number>(0);
  currentSpeed = signal<number>(1);
  currentQuality = signal<string>('auto');
  qualities = signal<string[]>([]);
  showSpeedMenu = signal<boolean>(false);
  showQualityMenu = signal<boolean>(false);

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.initPlayer();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['videoUrl'] && !changes['videoUrl'].firstChange && this.videoEl) {
      this.hasEmittedComplete = false;
      this.updateStorageKey();
      this.videoEl.src = this.videoUrl();
      this.videoEl.load();
      this.resumeFromLastPosition();
    }
  }

  ngOnDestroy(): void {
    this.savePosition();
    this.player?.destroy();
  }

  private initPlayer(): void {
    const videoEl = this.videoElementRef?.nativeElement;
    if (!videoEl) return;

    this.videoEl = videoEl;
    this.updateStorageKey();

    this.player = new Plyr(videoEl, {
      controls: [],
      clickToPlay: true,
      keyboard: { focused: false, global: false },
    });

    videoEl.addEventListener('play', () => this.isPlaying.set(true));
    videoEl.addEventListener('pause', () => this.isPlaying.set(false));
    videoEl.addEventListener('volumechange', () => {
      this.volume.set(videoEl.volume);
      this.isMuted.set(videoEl.muted);
    });
    videoEl.addEventListener('loadedmetadata', () => {
      this.duration.set(videoEl.duration);
      this.resumeFromLastPosition();
    });
    videoEl.addEventListener('timeupdate', () => {
      const time = videoEl.currentTime;
      const dur = videoEl.duration;
      this.currentTime.set(time);
      if (dur > 0) {
        this.progressPercent.set((time / dur) * 100);
      }
      this.timeUpdate.emit(time);
      this.checkCompletion(time, dur);
    });
    videoEl.addEventListener('progress', () => {
      if (videoEl.buffered.length > 0 && videoEl.duration > 0) {
        const buffered = videoEl.buffered.end(videoEl.buffered.length - 1);
        this.bufferedPercent.set((buffered / videoEl.duration) * 100);
      }
    });
    videoEl.addEventListener('ended', () => {
      this.isPlaying.set(false);
      if (!this.hasEmittedComplete) {
        this.hasEmittedComplete = true;
        this.completed.emit();
      }
      this.clearSavedPosition();
    });

    document.addEventListener('fullscreenchange', () => {
      this.isFullscreen.set(!!document.fullscreenElement);
    });
  }

  private updateStorageKey(): void {
    this.storageKey = `video_pos_${this.videoUrl().replace(/[^a-zA-Z0-9]/g, '_')}`;
  }

  private resumeFromLastPosition(): void {
    if (!this.autoResume() || !this.videoEl || !isPlatformBrowser(this.platformId)) return;

    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        const position = parseFloat(saved);
        if (position > 0 && position < this.videoEl.duration - 5) {
          this.videoEl.currentTime = position;
        }
      }
    } catch {
      // Storage access may fail
    }
  }

  private savePosition(): void {
    if (!this.videoEl || !isPlatformBrowser(this.platformId)) return;
    try {
      const time = this.videoEl.currentTime;
      if (time > 5) {
        localStorage.setItem(this.storageKey, time.toString());
      }
    } catch {
      // Storage access may fail
    }
  }

  private clearSavedPosition(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      localStorage.removeItem(this.storageKey);
    } catch {
      // Storage access may fail
    }
  }

  private checkCompletion(currentTime: number, duration: number): void {
    if (!this.hasEmittedComplete && duration > 0 && currentTime / duration >= this.completionThreshold) {
      this.hasEmittedComplete = true;
      this.completed.emit();
    }
  }

  togglePlay(): void {
    if (!this.videoEl) return;
    if (this.videoEl.paused) {
      this.videoEl.play();
    } else {
      this.videoEl.pause();
    }
  }

  toggleMute(): void {
    if (!this.videoEl) return;
    this.videoEl.muted = !this.videoEl.muted;
  }

  toggleFullscreen(): void {
    const container = this.videoElementRef?.nativeElement?.parentElement;
    if (!container) return;

    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      container.requestFullscreen();
    }
  }

  onVolumeChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const val = parseFloat(input.value);
    if (this.videoEl) {
      this.videoEl.volume = val;
      this.videoEl.muted = val === 0;
    }
  }

  seekTo(event: MouseEvent): void {
    if (!this.videoEl || !this.progressBarRef) return;
    const rect = this.progressBarRef.nativeElement.getBoundingClientRect();
    const isRtl = getComputedStyle(this.progressBarRef.nativeElement).direction === 'rtl';
    let ratio: number;

    if (isRtl) {
      ratio = (rect.right - event.clientX) / rect.width;
    } else {
      ratio = (event.clientX - rect.left) / rect.width;
    }

    ratio = Math.max(0, Math.min(1, ratio));
    this.videoEl.currentTime = ratio * this.videoEl.duration;
  }

  setSpeed(speed: number): void {
    if (this.videoEl) {
      this.videoEl.playbackRate = speed;
      this.currentSpeed.set(speed);
    }
    this.showSpeedMenu.set(false);
  }

  setQuality(quality: string): void {
    this.currentQuality.set(quality);
    this.showQualityMenu.set(false);
  }

  toggleSpeedMenu(): void {
    this.showSpeedMenu.update((v) => !v);
    this.showQualityMenu.set(false);
  }

  toggleQualityMenu(): void {
    this.showQualityMenu.update((v) => !v);
    this.showSpeedMenu.set(false);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (!this.videoEl) return;

    switch (event.key) {
      case ' ':
      case 'k':
        event.preventDefault();
        this.togglePlay();
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.videoEl.currentTime = Math.min(this.videoEl.duration, this.videoEl.currentTime + 10);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        this.videoEl.currentTime = Math.max(0, this.videoEl.currentTime - 10);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.videoEl.volume = Math.min(1, this.videoEl.volume + 0.1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.videoEl.volume = Math.max(0, this.videoEl.volume - 0.1);
        break;
      case 'f':
        event.preventDefault();
        this.toggleFullscreen();
        break;
      case 'm':
        event.preventDefault();
        this.toggleMute();
        break;
      case ',':
        event.preventDefault();
        this.videoEl.currentTime = Math.max(0, this.videoEl.currentTime - (1 / 30));
        break;
      case '.':
        event.preventDefault();
        this.videoEl.currentTime = Math.min(this.videoEl.duration, this.videoEl.currentTime + (1 / 30));
        break;
    }
  }

  formatTime(seconds: number): string {
    if (!seconds || isNaN(seconds)) return '0:00';

    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);

    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}
