import { Component, computed, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ChatApi } from '../api';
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

  protected readonly state = poll(this.userId, (userId) => this.api.getChannels(userId));
  protected readonly channels = computed(() => this.state().data ?? []);
}
