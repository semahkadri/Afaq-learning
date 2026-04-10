import { Component, OnInit, signal, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from '@core/services/api.service';
import { AuthService } from '@core/auth/auth.service';

interface Conversation {
  id: string;
  participant_name: string;
  participant_avatar: string | null;
  last_message: string;
  last_message_at: string;
  unread_count: number;
}

interface Message {
  id: string;
  sender_id: string;
  sender_name: string;
  content: string;
  sent_at: string;
}

@Component({
  selector: 'app-messaging',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <div class="h-[calc(100vh-4rem)] flex bg-gray-100 dark:bg-slate-900" dir="rtl">
      <!-- Conversations sidebar -->
      <aside class="w-80 bg-white dark:bg-slate-800 border-l border-gray-200 dark:border-slate-700 flex flex-col shrink-0">
        <div class="p-4 border-b border-gray-200 dark:border-slate-700">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">{{ 'MESSAGING.TITLE' | translate }}</h2>
            <button (click)="showNewConv.set(true)"
              class="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition" [title]="'MESSAGING.NEW_CONVERSATION' | translate">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
              </svg>
            </button>
          </div>
          @if (showNewConv()) {
            <div class="flex gap-2">
              <input type="text" [(ngModel)]="newConvEmail" [placeholder]="'MESSAGING.EMAIL_PLACEHOLDER' | translate"
                class="flex-1 rounded-lg border border-gray-300 dark:border-slate-600 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white" />
              <button (click)="createConversation()"
                class="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition">{{ 'MESSAGING.CREATE' | translate }}</button>
            </div>
          }
        </div>
        <div class="flex-1 overflow-y-auto">
          @for (conv of conversations(); track conv.id) {
            <button (click)="selectConversation(conv)"
              class="w-full text-right p-4 border-b border-gray-100 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition"
              [ngClass]="{'bg-blue-50 dark:bg-blue-900/20': selectedConv()?.id === conv.id}">
              <div class="flex items-center gap-3">
                <img [src]="conv.participant_avatar || 'assets/default-avatar.png'" [alt]="conv.participant_name"
                  class="w-10 h-10 rounded-full object-cover bg-gray-200 dark:bg-slate-600 shrink-0" />
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between mb-1">
                    <span class="font-semibold text-gray-900 dark:text-white text-sm truncate">{{ conv.participant_name }}</span>
                    <span class="text-xs text-gray-400 shrink-0">{{ conv.last_message_at | date:'HH:mm' }}</span>
                  </div>
                  <p class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ conv.last_message }}</p>
                </div>
                @if (conv.unread_count > 0) {
                  <span class="w-5 h-5 bg-blue-600 text-white rounded-full text-xs flex items-center justify-center shrink-0">{{ conv.unread_count }}</span>
                }
              </div>
            </button>
          }
        </div>
      </aside>

      <!-- Messages area -->
      <div class="flex-1 flex flex-col">
        @if (selectedConv()) {
          <!-- Header -->
          <div class="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-5 py-3 flex items-center gap-3">
            <img [src]="selectedConv()!.participant_avatar || 'assets/default-avatar.png'"
              class="w-9 h-9 rounded-full object-cover bg-gray-200 dark:bg-slate-600" />
            <span class="font-semibold text-gray-900 dark:text-white">{{ selectedConv()!.participant_name }}</span>
          </div>

          <!-- Messages list -->
          <div #messagesContainer class="flex-1 overflow-y-auto p-5 space-y-3">
            @for (msg of messages(); track msg.id) {
              <div class="flex" [ngClass]="msg.sender_id === currentUserId ? 'justify-start' : 'justify-end'">
                <div class="max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm"
                  [ngClass]="msg.sender_id === currentUserId
                    ? 'bg-blue-600 text-white rounded-br-sm'
                    : 'bg-white dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-200 dark:border-slate-600 rounded-bl-sm shadow-sm dark:shadow-slate-900/30'">
                  <p>{{ msg.content }}</p>
                  <span class="block text-[10px] mt-1"
                    [ngClass]="msg.sender_id === currentUserId ? 'text-blue-200' : 'text-gray-400'">{{ msg.sent_at | date:'HH:mm' }}</span>
                </div>
              </div>
            }
          </div>

          <!-- Input -->
          <div class="border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
            <div class="flex gap-2">
              <input type="text" [(ngModel)]="newMessage" (keydown.enter)="sendMessage()"
                [placeholder]="'MESSAGING.TYPE_MESSAGE' | translate"
                class="flex-1 rounded-lg border border-gray-300 dark:border-slate-600 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white" />
              <button (click)="sendMessage()" [disabled]="!newMessage.trim()"
                class="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition">{{ 'MESSAGING.SEND' | translate }}</button>
            </div>
          </div>
        } @else {
          <div class="flex-1 flex items-center justify-center text-center">
            <div>
              <svg class="mx-auto w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
              </svg>
              <p class="text-gray-500 dark:text-gray-400">{{ 'MESSAGING.SELECT_CONVERSATION' | translate }}</p>
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class MessagingComponent implements OnInit {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;

  conversations = signal<Conversation[]>([]);
  selectedConv = signal<Conversation | null>(null);
  messages = signal<Message[]>([]);
  showNewConv = signal(false);
  newConvEmail = '';
  newMessage = '';
  currentUserId = '';

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit(): void {
    this.currentUserId = this.auth.user()?.id || '';
    this.loadConversations();
  }

  loadConversations(): void {
    this.api.get<Conversation[]>('conversations/').subscribe({
      next: (res) => this.conversations.set(Array.isArray(res) ? res : (res as any).results || []),
    });
  }

  selectConversation(conv: Conversation): void {
    this.selectedConv.set(conv);
    conv.unread_count = 0;
    this.api.get<Message[]>(`conversations/${conv.id}/messages/`).subscribe({
      next: (msgs) => {
        this.messages.set(Array.isArray(msgs) ? msgs : (msgs as any).results || []);
        this.scrollToBottom();
      },
    });
  }

  sendMessage(): void {
    const content = this.newMessage.trim();
    if (!content || !this.selectedConv()) return;
    this.api.post<Message>(`conversations/${this.selectedConv()!.id}/messages/`, { content }).subscribe({
      next: (msg) => {
        this.messages.update(list => [...list, msg]);
        this.newMessage = '';
        this.scrollToBottom();
        this.selectedConv()!.last_message = content;
      },
    });
  }

  createConversation(): void {
    if (!this.newConvEmail.trim()) return;
    this.api.post<Conversation>('conversations/', { participant_email: this.newConvEmail.trim() }).subscribe({
      next: (conv) => {
        this.conversations.update(list => [conv, ...list]);
        this.selectConversation(conv);
        this.showNewConv.set(false);
        this.newConvEmail = '';
      },
    });
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      if (this.messagesContainer?.nativeElement) {
        this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
      }
    }, 50);
  }
}
