import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ChatApi, Message } from '../api';
import { Clock } from '../clock';
import { MessageList } from './message-list';

const NOW = Date.parse('2026-01-01T12:00:00Z');

function textMessage(id: number, content: string, expiresInMs: number): Message {
  return {
    id,
    type: 'text',
    content,
    createdAt: new Date(NOW - 60_000).toISOString(),
    expiresAt: new Date(NOW + expiresInMs).toISOString(),
  };
}

async function setup(getMessages: ChatApi['getMessages']) {
  const now = signal(NOW);
  TestBed.configureTestingModule({
    providers: [
      { provide: ChatApi, useValue: { getMessages } },
      { provide: Clock, useValue: { now } },
    ],
  });
  const fixture = TestBed.createComponent(MessageList);
  fixture.componentRef.setInput('channelId', 1);
  await fixture.whenStable();
  return { fixture, now, text: () => fixture.nativeElement.textContent as string };
}

describe('MessageList', () => {
  it('hides a message when it expires, without asking the server again', async () => {
    const getMessages = vi.fn(() =>
      of([textMessage(1, 'Expires soon', 30_000), textMessage(2, 'Stays', 3_600_000)]),
    );
    const { fixture, now, text } = await setup(getMessages);
    expect(text()).toContain('Expires soon');
    expect(text()).toContain('Stays');

    now.set(NOW + 31_000);
    await fixture.whenStable();

    expect(text()).not.toContain('Expires soon');
    expect(text()).toContain('Stays');
    expect(getMessages).toHaveBeenCalledTimes(1);
  });

  it('shows the empty state', async () => {
    const { text } = await setup(() => of([]));
    expect(text()).toContain('No messages in this channel.');
  });

  it('shows the error state when the first request fails', async () => {
    const { text } = await setup(() => throwError(() => new Error('Server is down')));
    expect(text()).toContain('Could not load messages.');
  });

  it('shows text as plain text, not as HTML', async () => {
    const { fixture } = await setup(() => of([textMessage(1, '<b>bold</b>', 60_000)]));
    const paragraph: HTMLElement = fixture.nativeElement.querySelector('.text');
    expect(paragraph.textContent).toBe('<b>bold</b>');
    expect(paragraph.querySelector('b')).toBeNull();
  });
});
