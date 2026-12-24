import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface Message {
  id: number;
  type: 'text' | 'image';
  /** Plain text, or an image as a Base64 data URL. */
  content: string;
  /** ISO 8601 date strings. */
  createdAt: string;
  expiresAt: string;
}

export interface Channel {
  id: number;
  name: string;
  latestMessage: Message | null;
  unreadCount: number;
}

@Injectable({ providedIn: 'root' })
export class ChatApi {
  private readonly http = inject(HttpClient);

  getChannels(userId: number): Observable<Channel[]> {
    return this.http.get<Channel[]>('/api/channels', { params: { userId } });
  }

  getMessages(channelId: number): Observable<Message[]> {
    return this.http.get<Message[]>(`/api/channels/${channelId}/messages`);
  }
}
