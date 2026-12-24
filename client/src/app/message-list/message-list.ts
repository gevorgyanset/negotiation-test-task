import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { ChatApi } from '../api';
import { Clock } from '../clock';
import { poll } from '../poll';

@Component({
  selector: 'app-message-list',
  imports: [DatePipe],
  templateUrl: './message-list.html',
  styleUrl: './message-list.css',
})
export class MessageList {
  /** Bound from the :channelId route parameter. */
  readonly channelId = input.required({ transform: numberAttribute });

  private readonly api = inject(ChatApi);
  private readonly clock = inject(Clock);

  protected readonly state = poll(this.channelId, (id) => this.api.getMessages(id));

  /** Hides expired messages on the client, so it works even when the server is down. */
  protected readonly messages = computed(() => {
    const now = this.clock.now();
    return (this.state().data ?? []).filter((message) => Date.parse(message.expiresAt) > now);
  });

  protected readonly brokenImageIds = signal<ReadonlySet<number>>(new Set());

  protected onImageError(messageId: number): void {
    this.brokenImageIds.update((ids) => new Set(ids).add(messageId));
  }
}
