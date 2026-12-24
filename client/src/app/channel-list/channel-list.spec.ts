import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ChatApi, Channel } from '../api';
import { Clock } from '../clock';
import { ChannelList } from './channel-list';

const NOW = Date.parse('2026-01-01T12:00:00Z');

describe('ChannelList', () => {
  it('hides the preview of an expired latest message, without asking the server again', async () => {
    const channel: Channel = {
      id: 1,
      name: 'General',
      unreadCount: 1,
      latestMessage: {
        id: 7,
        type: 'text',
        content: 'Expires soon',
        createdAt: new Date(NOW - 60_000).toISOString(),
        expiresAt: new Date(NOW + 30_000).toISOString(),
      },
    };
    const getChannels = vi.fn(() => of([channel]));
    const now = signal(NOW);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ChatApi, useValue: { getChannels } },
        { provide: Clock, useValue: { now } },
      ],
    });
    const fixture = TestBed.createComponent(ChannelList);
    fixture.componentRef.setInput('userId', 1);
    await fixture.whenStable();
    const text = () => fixture.nativeElement.textContent as string;
    expect(text()).toContain('Expires soon');

    now.set(NOW + 31_000);
    await fixture.whenStable();

    expect(text()).not.toContain('Expires soon');
    expect(text()).toContain('No active messages');
    expect(getChannels).toHaveBeenCalledTimes(1);
  });
});
