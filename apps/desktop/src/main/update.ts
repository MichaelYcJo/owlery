// The update's course: what the app looks for, what it holds of a newer
// release for the status line, and what it answers the person's ask, from
// what the source reports. It looks at the app's start, every six hours while
// the app runs, and when the person chooses "Check for Updates…", one look at
// a time. A build that cannot update itself asks the source nothing. The
// source, the timer and the window's telling are passed in, and the module
// imports nothing of Electron, as ./daemon-control does, so the cases run
// without the app. The source itself is ./update-source.
import type { UpdateAnswer, UpdateState } from "../shared/ipc";

/** What one look at the newest published release found: a newer version, none newer, a newest release that holds no file an app updates from, or a failure and why. */
export type Look = { kind: "newer"; version: string } | { kind: "notNewer" } | { kind: "noFiles" } | { kind: "failed"; reason: string };

/** What the course asks GitHub through. A look never rejects: a failure is a `failed` look. */
export interface UpdateSource {
  look(): Promise<Look>;
}

/** How long the app waits between two looks while it runs: six hours, since a release comes every one to three days. */
export const LOOK_EVERY_MS = 6 * 60 * 60 * 1000;

/** What the course is made of. */
export interface UpdateActs {
  /** Whether this build can update itself (./update-source, `updatesItself`). Where it cannot, the source is never called. */
  updates: boolean;
  source: UpdateSource;
  /** The running app's version, which the answer that it is up to date names. */
  version: string;
  /** Runs `run` every `ms`. */
  every(ms: number, run: () => void): void;
  /** Tells the window what the course holds, at each change. */
  tell(state: UpdateState): void;
}

/** What the main process calls. */
export interface UpdateCourse {
  /** Looks now and then every `LOOK_EVERY_MS`. A build that cannot update itself looks never. */
  start(): void;
  /** What the course holds now, which the window asks at each load. */
  state(): UpdateState;
  /** The person's ask: the answer of a look, the look under way where one runs. */
  ask(): Promise<UpdateAnswer>;
}

/**
 * The course. A look that finds a newer version holds it, and the status line
 * says it. A look that finds none newer, or a newest release with no file an
 * app updates from, holds nothing, so a notice of a release that was made a
 * draft again, or that a newer release built ad hoc followed, goes. A failed
 * look changes nothing and says nothing by itself: the next interval looks
 * again, and the person's ask says the reason. A look asked while one runs,
 * by the timer or by the person, is that look, so one request runs.
 */
export function updateCourse(acts: UpdateActs): UpdateCourse {
  let held: UpdateState = acts.updates ? { kind: "none" } : { kind: "cannot" };
  let running: Promise<Look> | null = null;
  const hold = (next: UpdateState): void => {
    if (JSON.stringify(next) === JSON.stringify(held)) return;
    held = next;
    acts.tell(next);
  };
  const take = (found: Look): void => {
    if (found.kind === "newer") hold({ kind: "available", version: found.version });
    else if (found.kind !== "failed") hold({ kind: "none" });
  };
  const look = (): Promise<Look> => {
    running ??= acts.source.look().then((found) => {
      running = null;
      take(found);
      return found;
    });
    return running;
  };
  return {
    start() {
      if (!acts.updates) return;
      void look();
      acts.every(LOOK_EVERY_MS, () => void look());
    },
    state: () => held,
    async ask() {
      if (!acts.updates) return { kind: "cannot" };
      const found = await look();
      if (found.kind === "newer") return { kind: "available", version: found.version };
      if (found.kind === "notNewer") return { kind: "upToDate", version: acts.version };
      if (found.kind === "noFiles") return { kind: "notInstallable" };
      return { kind: "failed", reason: found.reason };
    },
  };
}
