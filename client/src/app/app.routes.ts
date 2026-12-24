import { Routes } from '@angular/router';
import { MessageList } from './message-list/message-list';

export const routes: Routes = [
  { path: 'channels/:channelId', component: MessageList },
  { path: '**', redirectTo: 'channels/1' },
];
