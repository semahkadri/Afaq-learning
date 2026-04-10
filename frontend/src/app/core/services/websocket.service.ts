import { Injectable } from '@angular/core';
import { Observable, Subject, timer } from 'rxjs';
import { retryWhen, delay } from 'rxjs/operators';
import { environment } from '@env/environment';
import { AuthService } from '@core/auth/auth.service';

@Injectable({ providedIn: 'root' })
export class WebSocketService {
  private sockets = new Map<string, WebSocket>();

  constructor(private authService: AuthService) {}

  connect(channel: string): Observable<any> {
    const subject = new Subject<any>();
    const token = this.authService.getAccessToken();
    const url = `${environment.wsUrl}/${channel}/?token=${token}`;

    const ws = new WebSocket(url);

    ws.onopen = () => {
      console.log(`WebSocket connected: ${channel}`);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        subject.next(data);
      } catch {
        subject.next(event.data);
      }
    };

    ws.onerror = (error) => {
      console.error(`WebSocket error on ${channel}:`, error);
      subject.error(error);
    };

    ws.onclose = () => {
      console.log(`WebSocket closed: ${channel}`);
      this.sockets.delete(channel);
      subject.complete();
    };

    this.sockets.set(channel, ws);
    return subject.asObservable();
  }

  send(channel: string, data: any): void {
    const ws = this.sockets.get(channel);
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
    }
  }

  disconnect(channel: string): void {
    const ws = this.sockets.get(channel);
    if (ws) {
      ws.close();
      this.sockets.delete(channel);
    }
  }

  disconnectAll(): void {
    this.sockets.forEach((ws) => ws.close());
    this.sockets.clear();
  }
}
