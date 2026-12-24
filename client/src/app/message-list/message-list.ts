import { DatePipe } from '@angular/common';
import { Component, inject, input, numberAttribute } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ChatApi } from '../api';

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

  protected readonly messages = rxResource({
    params: () => this.channelId(),
    stream: ({ params }) => this.api.getMessages(params),
    defaultValue: [],
  });
}
