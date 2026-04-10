import { Component, OnInit, OnDestroy, signal, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '@core/services/api.service';
import { AuthService } from '@core/auth/auth.service';
import { environment } from '@env/environment';

interface ChatMessage {
  id: string;
  user_name: string;
  avatar: string | null;
  content: string;
  sent_at: string;
}

interface Participant {
  id: string;
  name: string;
  avatar: string | null;
  role: string;
}

interface SessionInfo {
  id: string;
  title: string;
  instructor_name: string;
  course_title: string;
  started_at: string;
}

@Component({
  selector: 'app-session-room',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="h-screen flex flex-col bg-gray-100" dir="rtl">
      <!-- Header -->
      <header class="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shrink-0">
        <div>
          <h1 class="text-lg font-bold text-gray-900">{{ sessionInfo()?.title }}</h1>
          <p class="text-sm text-gray-500">{{ sessionInfo()?.course_title }} - {{ sessionInfo()?.instructor_name }}</p>
        </div>
        <div class="flex items-center gap-3">
          <span class="flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-600 rounded-full text-xs font-semibold">
            <span class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            مباشر
          </span>
          <button (click)="showParticipants.set(!showParticipants())"
            class="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition">
            المشاركون ({{ participants().length }})
          </button>
          <button (click)="leaveSession()"
            class="px-4 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition">مغادرة</button>
        </div>
      </header>

      <!-- Body -->
      <div class="flex flex-1 overflow-hidden">
        <!-- Chat area -->
        <div class="flex-1 flex flex-col">
          <!-- Messages -->
          <div #chatContainer class="flex-1 overflow-y-auto p-4 space-y-3">
            @for (msg of messages(); track msg.id) {
              <div class="flex items-start gap-3">
                <img [src]="msg.avatar || 'assets/default-avatar.png'" [alt]="msg.user_name"
                  class="w-8 h-8 rounded-full object-cover bg-gray-200 shrink-0" />
                <div>
                  <div class="flex items-center gap-2 mb-0.5">
                    <span class="text-sm font-semibold text-gray-900">{{ msg.user_name }}</span>
                    <span class="text-xs text-gray-400">{{ msg.sent_at | date:'HH:mm' }}</span>
                  </div>
                  <p class="text-sm text-gray-700 bg-white rounded-lg px-3 py-2 shadow-sm border border-gray-100 max-w-md">{{ msg.content }}</p>
                </div>
              </div>
            }
          </div>

          <!-- Input -->
          <div class="border-t border-gray-200 bg-white p-3">
            <div class="flex gap-2">
              <input type="text" [(ngModel)]="newMessage" (keydown.enter)="sendMessage()"
                placeholder="اكتب رسالتك..."
                class="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
              <button (click)="sendMessage()" [disabled]="!newMessage.trim()"
                class="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition">إرسال</button>
            </div>
          </div>
        </div>

        <!-- Participants sidebar -->
        @if (showParticipants()) {
          <aside class="w-64 bg-white border-r border-gray-200 overflow-y-auto shrink-0">
            <div class="p-4">
              <h3 class="font-semibold text-gray-900 mb-3">المشاركون</h3>
              <div class="space-y-2">
                @for (p of participants(); track p.id) {
                  <div class="flex items-center gap-2.5 p-2 rounded-lg hover:bg-gray-50">
                    <img [src]="p.avatar || 'assets/default-avatar.png'" [alt]="p.name"
                      class="w-8 h-8 rounded-full object-cover bg-gray-200" />
                    <div>
                      <p class="text-sm font-medium text-gray-900">{{ p.name }}</p>
                      <p class="text-xs text-gray-500">{{ p.role === 'instructor' ? 'أستاذ' : 'طالب' }}</p>
                    </div>
                  </div>
                }
              </div>
            </div>
          </aside>
        }
      </div>
    </div>
  `,
})
export class SessionRoomComponent implements OnInit, OnDestroy {
  @ViewChild('chatContainer') chatContainer!: ElementRef;

  sessionInfo = signal<SessionInfo | null>(null);
  messages = signal<ChatMessage[]>([]);
  participants = signal<Participant[]>([]);
  showParticipants = signal(true);
  newMessage = '';

  private ws: WebSocket | null = null;
  private sessionId = '';

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.sessionId = this.route.snapshot.params['id'];
    this.api.get<SessionInfo>(`live-sessions/${this.sessionId}/`).subscribe({
      next: (info) => this.sessionInfo.set(info),
    });
    this.api.get<Participant[]>(`live-sessions/${this.sessionId}/participants/`).subscribe({
      next: (list) => this.participants.set(Array.isArray(list) ? list : []),
    });
    this.api.get<ChatMessage[]>(`live-sessions/${this.sessionId}/messages/`).subscribe({
      next: (msgs) => { this.messages.set(Array.isArray(msgs) ? msgs : []); this.scrollToBottom(); },
    });
    this.connectWebSocket();
  }

  ngOnDestroy(): void {
    this.ws?.close();
  }

  private connectWebSocket(): void {
    const wsBase = environment.apiUrl.replace(/^http/, 'ws');
    const token = this.auth.getAccessToken();
    this.ws = new WebSocket(`${wsBase}/ws/live-sessions/${this.sessionId}/?token=${token}`);

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'chat_message') {
        this.messages.update(list => [...list, data.message]);
        this.scrollToBottom();
      } else if (data.type === 'participant_joined') {
        this.participants.update(list => [...list, data.participant]);
      } else if (data.type === 'participant_left') {
        this.participants.update(list => list.filter(p => p.id !== data.participant_id));
      }
    };

    this.ws.onclose = () => {
      setTimeout(() => this.connectWebSocket(), 3000);
    };
  }

  sendMessage(): void {
    const content = this.newMessage.trim();
    if (!content || !this.ws) return;
    this.ws.send(JSON.stringify({ type: 'chat_message', content }));
    this.newMessage = '';
  }

  leaveSession(): void {
    this.ws?.close();
    this.router.navigate(['/live']);
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      if (this.chatContainer?.nativeElement) {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
      }
    }, 50);
  }
}
