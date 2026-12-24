import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { poll } from './poll';

describe('poll', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('keeps the last data when a request fails, and recovers on the next poll', () => {
    const responses: Observable<string>[] = [
      of('first'),
      throwError(() => new Error('Server is down')),
      of('third'),
    ];
    const state = TestBed.runInInjectionContext(() => poll(signal(1), () => responses.shift()!));

    expect(state()).toEqual({ data: undefined, loading: true, error: false });

    TestBed.tick(); // Runs the effect behind toObservable(), which starts polling.
    expect(state()).toEqual({ data: 'first', loading: false, error: false });

    vi.advanceTimersByTime(5_000);
    expect(state()).toEqual({ data: 'first', loading: false, error: true });

    vi.advanceTimersByTime(5_000);
    expect(state()).toEqual({ data: 'third', loading: false, error: false });
  });

  it('stops polling the old params when the params change', () => {
    const channelId = signal(1);
    const request = vi.fn((id: number) => of(`channel ${id}`));
    const state = TestBed.runInInjectionContext(() => poll(channelId, request));
    TestBed.tick();
    expect(state().data).toBe('channel 1');

    channelId.set(2);
    TestBed.tick();
    expect(state().data).toBe('channel 2');

    request.mockClear();
    vi.advanceTimersByTime(5_000);
    expect(request.mock.calls).toEqual([[2]]);
  });
});
