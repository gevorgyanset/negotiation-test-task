import { Component, computed, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ChatApi } from '../api';
import { Clock } from '../clock';
import { poll } from '../poll';

@Component({
  selector: 'app-channel-list',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './channel-list.html',
  styleUrl: './channel-list.css',
})
export class ChannelList {
  readonly userId = input.required<number>();

  private readonly api = inject(ChatApi);
  private readonly clock = inject(Clock);

  protected readonly state = poll(this.userId, (userId) => this.api.getChannels(userId));

  /** Hides the preview of a latest message that has expired since the last response. */
  protected readonly channels = computed(() => {
    const now = this.clock.now();
    return (this.state().data ?? []).map((channel) =>
      channel.latestMessage && Date.parse(channel.latestMessage.expiresAt) <= now
        ? { ...channel, latestMessage: null }
        : channel,
    );
  });
}
