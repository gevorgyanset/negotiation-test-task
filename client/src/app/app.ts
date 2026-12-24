import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChannelList } from './channel-list/channel-list';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ChannelList],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  /** There is no login, so the user is picked from the IDs in the sample data. */
  protected readonly userIds = [1, 2, 3];
  protected readonly userId = signal(1);
}
