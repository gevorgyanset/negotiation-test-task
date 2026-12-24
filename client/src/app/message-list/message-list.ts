import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { ChatApi } from '../api';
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

  protected readonly state = poll(this.channelId, (id) => this.api.getMessages(id));
  protected readonly messages = computed(() => this.state().data ?? []);
}
