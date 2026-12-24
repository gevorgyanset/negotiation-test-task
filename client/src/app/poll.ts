import { Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  Observable,
  catchError,
  exhaustMap,
  interval,
  map,
  of,
  scan,
  startWith,
  switchMap,
  timeout,
} from 'rxjs';

const POLL_INTERVAL_MS = 5_000;
const REQUEST_TIMEOUT_MS = 10_000;

export interface PollState<T> {
  /** The last successful response. It is kept when a later request fails. */
  data: T | undefined;
  /** True until the first response arrives for the current params. */
  loading: boolean;
  /** True when the latest request failed. */
  error: boolean;
}

type Result<T> = { ok: true; data: T } | { ok: false };

/**
 * Calls `request` now and then every few seconds, and returns the state as a signal.
 * When `params` changes, polling starts again from the loading state.
 * Must be called in an injection context, for example in a field initializer.
 */
export function poll<P, T>(
  params: Signal<P>,
  request: (params: P) => Observable<T>,
): Signal<PollState<T>> {
  const initial: PollState<T> = { data: undefined, loading: true, error: false };

  const state$ = toObservable(params).pipe(
    switchMap((value) =>
      interval(POLL_INTERVAL_MS).pipe(
        startWith(0), // The first request goes out right away.
        // Skips a tick while the previous request is still running.
        exhaustMap(() =>
          request(value).pipe(
            timeout(REQUEST_TIMEOUT_MS),
            map((data): Result<T> => ({ ok: true, data })),
            // Catching here keeps the polling alive after a failed request.
            catchError(() => of<Result<T>>({ ok: false })),
          ),
        ),
        scan(
          (state, result): PollState<T> =>
            result.ok
              ? { data: result.data, loading: false, error: false }
              : { data: state.data, loading: false, error: true },
          initial,
        ),
        startWith(initial),
      ),
    ),
  );

  return toSignal(state$, { initialValue: initial });
}
