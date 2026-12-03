// The lower bound a case puts on a span that the product's timers measure.

/**
 * The least span, in milliseconds, that a case can measure with `Date.now()`
 * across a chain of timers of these times, each set when the one before it
 * fired: their sum less one millisecond for each timer. Node counts a timer in
 * whole milliseconds of its event loop's clock, so a timer can fire up to 1 ms
 * before its time in real time, and a clock read at both ends of the span
 * does not make it up. On 2026-11-29, 60 of 3000 chains of two 2 ms timers
 * measured 3 ms by `Date.now()`, and 100 of them under 4 ms by
 * `performance.now()` (issue #443). A case whose lower bound is a sum of the
 * product's timers takes it from here, one argument for each timer, so a
 * timer that fires its millisecond early passes and a wait the product skips
 * still fails.
 */
export function leastSpan(...times: readonly number[]): number {
  return times.reduce((sum, ms) => sum + ms - 1, 0);
}
