// The end of one read of the daemon's that is no git of `bounded-git.ts`, and
// that a folder which does not answer can hold: the reading of the hooks'
// names before a git (`git-hooks.ts`) and a read of a commit's records
// (`record-at-commit.ts`). It ends at its limit, at its caller's signal, or
// with the reads of the daemon's close, for which it names itself in
// `under-way.ts`. What the read started ends with the signal given here, and
// what it waits for and cannot end, such as a file's bytes, it gives up then.
import { begins, endedLate, LATE_GIT_MS, readsEnded } from "./under-way";

/** What ended a read: its limit, its caller's signal or the daemon's close. */
export type EndedBy = "limit" | "signal" | "close";

/** A read's end: the signal that fires at it, what ended it, null where nothing has, and the call the read makes once when it is over. */
export interface ReadBound {
  signal: AbortSignal;
  by: () => EndedBy | null;
  over: () => void;
}

/**
 * Begins the time of the read `name`: it ends after `limitMs`, with no limit
 * where none is given, where `ended` fires, and where the daemon's close ends
 * the reads. One that begins after that has `LATE_GIT_MS`, as a git of
 * `bounded-git.ts#begin` has. The stop's kill ends it as the close does, since
 * what the signal ends is sent SIGKILL.
 */
export function boundRead(name: string, { limitMs = Infinity, ended }: { limitMs?: number; ended?: AbortSignal } = {}): ReadBound {
  const cut = new AbortController();
  let by: EndedBy | null = null;
  const end = (why: EndedBy): void => {
    by ??= why;
    cut.abort();
  };
  const closed = (): void => end("close");
  const onEnded = (): void => end("signal");
  let timer: NodeJS.Timeout | undefined;
  if (readsEnded() && limitMs > LATE_GIT_MS) timer = setTimeout(() => (endedLate(name), closed()), LATE_GIT_MS);
  else if (Number.isFinite(limitMs)) timer = setTimeout(() => end("limit"), Math.max(0, limitMs));
  const done = begins({ name, deletes: () => false, end: closed, kill: closed });
  if (ended?.aborted === true) onEnded();
  else ended?.addEventListener("abort", onEnded, { once: true });
  const over = (): void => {
    clearTimeout(timer);
    ended?.removeEventListener("abort", onEnded);
    done();
  };
  return { signal: cut.signal, by: () => by, over };
}
