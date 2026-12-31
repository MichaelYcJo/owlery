// The waits of the suite, in every layer: one wait for a state, its twin
// whose running out is a result and not a failure, and one wait
// that measures time on purpose, with the bound for a state, the polls'
// interval and the case limit of every layer. A wait on a state ends when
// the state comes, so a slow run waits longer and a fast run no longer than
// it needs (`docs/testing.md` *Waits*). It rests after each read by how long
// the read held the thread, which a daemon the case starts in its own process
// runs on too (`REST_RATIO`). The bound is one for every layer: on
// the hosted runner a file takes about twice the owner's Mac's time, and
// before issue #977 the daemon's client gave up after 5 s and the chain's
// after 20 s, so a wait could give up with time left to its case (#627,
// #642). The case limit of every layer is twice the bound, so a wait that
// runs out names what it read before Vitest ends the case. The bound and the
// case limit stand in `apps/desktop/scripts/state-bound.mjs`, which the
// configuration reads, and this module gives them on. A wait reads nothing
// more once Vitest has ended the case that made it (`running-case.ts`). Each
// call of a wait for a state is recorded for the run's record of times
// (`recorded-times.ts`), and stands on its case's mark while it waits, so a
// case Vitest ends at its limit names it (issue #1141). The times the record
// and the mark hold are read on `performance` of `node:perf_hooks`, which a
// case's fake timers do not replace, and a wait's deadline on `Date`, which a
// case moves to hold a wait at its bound (`trail/rounds/round-2.md` of issue
// #1141, finding 2). The cases that call
// the waits stand in `apps/desktop/test/waits-calls.test.ts`, and those of
// the limit in a run of each layer in `apps/desktop/test/waits.test.ts`.
import { performance } from "node:perf_hooks";
import { type AwaitedWait, runningCase } from "./case-mark";
import { siteOf, waitBegun } from "./recorded-times";
import { STATE_MS } from "../scripts/state-bound.mjs";

export { CASE_LIMIT_RATIO, CASE_MS, STATE_MS } from "../scripts/state-bound.mjs";

/** The least time a wait for a state lets pass between two reads of a state the case's own process holds, in milliseconds. */
export const POLL_MS = 20;

/** How long a wait for a state lets pass between two reads of the built app's page, in milliseconds: each read is a call to another process, whose main thread a slowed run slows six times. */
export const PAGE_POLL_MS = 100;

/** How many times as long as a read held the thread a wait rests after it, where that is longer than its interval. A read that starts a git and waits for it keeps the thread from a daemon the case runs in its own process for that long, so a wait that read again after 20 ms slowed what it waited for; at 4 its reads take about a fifth of the thread at most (#2221). */
export const REST_RATIO = 4;

/** How a wait for a state waits: its bound where it is longer than `STATE_MS`, its interval, what it read last for its message, the message itself where the caller words it, and what a read right before it held. */
export type Wait<T> = {
  /** The bound, in milliseconds; `STATE_MS` where none is given. */
  ms?: number;
  /** The least time between two reads, in milliseconds; `POLL_MS` where none is given. */
  poll?: number;
  /** What the message names as the last value read, where the find's own value, which stays undefined until the state comes, says nothing. */
  read?: () => unknown;
  /** The whole message of a wait that ran out, where the caller words it, given the find's last value. */
  fails?: (last: T | undefined) => string | Promise<string>;
  /** How long a read the caller made right before the call held the thread (`holding`), in milliseconds. The wait then rests for that read before its first own, so a caller that waits again and again for one state rests between two waits too. */
  heldMs?: number | undefined;
};

/** What `read` gives, and for how many milliseconds of the process's own clock it held the thread: until it gave its value, or its promise where it is async, since what it awaits leaves the thread to others. */
export function holding<T>(read: () => T): { given: T; heldMs: number } {
  const from = performance.now();
  const given = read();
  return { given, heldMs: performance.now() - from };
}

/**
 * The last value `read` gives, as a message names it: its JSON, cut to its
 * last 3000 characters; or why it could not be read, where `read` throws or
 * its value has no JSON, so naming a wait never puts another error in place
 * of the one it names (`trail/rounds/round-1.md` of issue #1141, finding 3).
 */
function shown(read: () => unknown): string {
  try {
    const value = read();
    if (value === undefined) return "undefined";
    const text = JSON.stringify(value) ?? String(value);
    return text.length > 3000 ? `…${text.slice(-3000)}` : text;
  } catch (error) {
    return `not readable: ${error instanceof Error ? error.message : String(error)}`;
  }
}

/**
 * Waits until `find` gives a value other than undefined, and gives it. It
 * reads `find` at once and then again after each rest. A rest is `poll`, or,
 * where that is longer, `REST_RATIO` times as long as the last read held the
 * thread, and that longer rest ends at the bound at the latest. Where the value has not
 * come within `ms` it fails with a message that names `what` it waited for
 * and the last value it read: `read`'s where the caller gives one, and
 * otherwise `find`'s. Where the case whose body made the call has ended, at
 * its limit or otherwise, it reads nothing more and never settles, so the
 * ended body stops there and acts no more under the cases after it.
 */
export async function until<T>(find: () => T | undefined | Promise<T | undefined>, what: string, options: Wait<T> = {}): Promise<T> {
  const { ms = STATE_MS, poll = POLL_MS, read, fails } = options;
  const found = await polled(find, { kind: "until", site: siteOf(new Error()), boundMs: options.ms ?? null, what, read, heldMs: options.heldMs }, ms, poll);
  if (found.came) return found.value;
  throw new Error(fails === undefined ? `timed out after ${ms} ms waiting for ${what}; the last value read was ${shown(() => (read === undefined ? found.value : read()))}` : await fails(found.value));
}

/**
 * Waits as `until` waits, and where the value has not come within `ms` gives
 * undefined in place of failing: for a wait whose running out is a result,
 * such as a stop's grace for a process before it kills it, or a read that
 * answers with what there is.
 */
export async function within<T>(find: () => T | undefined | Promise<T | undefined>, options: Pick<Wait<T>, "ms" | "poll"> = {}): Promise<T | undefined> {
  const { ms = STATE_MS, poll = POLL_MS } = options;
  return (await polled(find, { kind: "within", site: siteOf(new Error()), boundMs: options.ms ?? null, what: null }, ms, poll)).value;
}

/** A call of a wait, as its record and its case's mark name it: its kind, its site, the bound it named or null for `STATE_MS`, what it waits for where it names it, what its message names as the last value read, and how long a read right before it held the thread. */
type Call<T> = { kind: AwaitedWait["kind"]; site: string; boundMs: number | null; what: string | null; read?: (() => unknown) | undefined; heldMs?: number | undefined };

/**
 * The loop of `until` and `within`: the find's value once it gives one, or
 * its last value once `ms` have passed, and no answer ever once the case
 * whose body made the call has ended. It reads the case's mark at its call,
 * stands on it while it waits, and records the call as it ends; a call its
 * ended case leaves stands on the mark and in the record as pending.
 */
async function polled<T>(find: () => T | undefined | Promise<T | undefined>, call: Call<T>, ms: number, poll: number): Promise<{ came: true; value: T } | { came: false; value: T | undefined }> {
  const made = runningCase();
  const began = Date.now();
  const since = performance.now();
  const recorded = waitBegun(call.kind, call.site, call.boundMs);
  // A find gives undefined while it waits, so what a pending call read last is its `read`'s value, or undefined.
  const awaited: AwaitedWait = { kind: call.kind, site: call.site, what: call.what, since, last: () => call.read?.() };
  made?.awaiting.add(awaited);
  const deadline = began + ms;
  // A rest longer than the interval ends at the bound, so the read there is still taken and the wait fails no later than one read past it.
  const rested = (heldMs: number, now: number): Promise<void> => {
    const rest = Math.ceil(heldMs * REST_RATIO);
    return new Promise((resolve) => setTimeout(resolve, rest > poll ? Math.min(rest, deadline - now) : poll));
  };
  try {
    if (call.heldMs !== undefined) await rested(call.heldMs, began);
    for (;;) {
      if (made?.ended === true) return new Promise(() => undefined);
      const { given, heldMs } = holding(find);
      const last = await given;
      if (last !== undefined) {
        recorded.came(Math.round(performance.now() - since));
        made?.awaiting.delete(awaited);
        return { came: true, value: last };
      }
      const now = Date.now();
      if (now >= deadline) {
        recorded.ranOut();
        made?.awaiting.delete(awaited);
        return { came: false, value: last };
      }
      await rested(heldMs, now);
    }
  } catch (error) {
    recorded.threw();
    made?.awaiting.delete(awaited);
    throw error;
  }
}

/**
 * A wait that measures time on purpose: it lets `ms` pass, for the reason
 * `why` gives, which a case reads at the call. Its fact is a span of time,
 * such as a timer the case asserts did not fire, and not a state, which
 * `until` waits for.
 */
export function pause(ms: number, why: string): Promise<void> {
  if (why.trim() === "") throw new Error(`a wait of ${ms} ms that measures time on purpose names no reason`);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * The lines the failure of a case Vitest ended at its limit adds after
 * Vitest's message, naming each wait of `awaited`, the waits the case's mark
 * still held, at `now`: its kind, its site, what it waited for where it
 * names it, how long it had waited and the last value it read; or saying
 * that none was pending.
 */
export function awaitedLines(awaited: readonly AwaitedWait[], now: number): string {
  if (awaited.length === 0) return "\nThe case awaited no wait of waits.ts when Vitest ended it.";
  const named = awaited.map(({ kind, site, what, since, last }) => `\n${kind} at ${site}${what === null ? "" : `, waiting for ${what}`}, for ${String(Math.round(now - since))} ms; the last value read was ${shown(last)}`);
  return `\nThe case still awaited these waits of waits.ts when Vitest ended it:${named.join("")}`;
}

/** The source of `find`, its whitespace collapsed and cut to 300 characters, which names what a client's wait waited for where its caller gives no words. */
export function described(find: (...args: never[]) => unknown): string {
  const text = String(find).replace(/\s+/gu, " ").trim();
  return `\`${text.length > 300 ? `${text.slice(0, 300)}…` : text}\``;
}
