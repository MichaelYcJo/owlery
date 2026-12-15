// The update's course: what the app looks for, what it holds of a newer
// release for the status line, what it answers the person's ask, and the
// download the person asks for with the check of what arrived, from what the
// source and the trust module report. It looks at the app's start, every six
// hours while the app runs, and when the person chooses "Check for
// Updates…", one look at a time, and no look starts while a download or its
// check runs. A build that cannot update itself asks the source nothing. The
// source, the trust module, the timer and the window's telling are passed
// in, and the module imports nothing of Electron, as ./daemon-control does,
// so the cases run without the app. The source itself is ./update-source,
// and the trust module ./update-trust.
import type { UpdateAnswer, UpdateState } from "../shared/ipc";
import type { Trust } from "./update-trust";

/** What one look at the newest published release found: a newer version, none newer, a newest release that holds no file an app updates from, or a failure and why. */
export type Look = { kind: "newer"; version: string } | { kind: "notNewer" } | { kind: "noFiles" } | { kind: "failed"; reason: string };

/** What one download of the release the last look found ended in: the zip of the app it wrote, or a failure and why. */
export type Fetched = { kind: "downloaded"; file: string } | { kind: "failed"; reason: string };

/** What the course asks GitHub through. Neither call rejects: a failure is a `failed` answer. */
export interface UpdateSource {
  look(): Promise<Look>;
  /** Downloads the release the last look found newer, and calls `progress` with the percent of it that has arrived, from 0 to 100, as it arrives. */
  download(progress: (percent: number) => void): Promise<Fetched>;
}

/** How long the app waits between two looks while it runs: six hours, since a release comes every one to three days. */
export const LOOK_EVERY_MS = 6 * 60 * 60 * 1000;

/** What the course is made of. */
export interface UpdateActs {
  /** Whether this build can update itself (./update-source, `updatesItself`). Where it cannot, the source is never called. */
  updates: boolean;
  source: UpdateSource;
  /** Judges the downloaded zip of the app (./update-trust). It never rejects. */
  trust(file: string): Promise<Trust>;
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
  /** The person's ask: the answer of a look, the look under way where one runs, or what the course holds while a download or its check runs. */
  ask(): Promise<UpdateAnswer>;
  /** The person's word to download the version the course offers, which ends once the download and its check have ended. Where it offers none, or a download runs, it does nothing. */
  download(): Promise<void>;
}

/**
 * The course. A look that finds a newer version holds it, and the status line
 * says it. A look that finds none newer, or a newest release with no file an
 * app updates from, holds nothing, so a notice of a release that was made a
 * draft again, or that a newer release built ad hoc followed, goes. A failed
 * look changes nothing and says nothing by itself: the next interval looks
 * again, and the person's ask says the reason. A look asked while one runs,
 * by the timer or by the person, is that look, so one request runs. A look
 * that finds again the version whose download passed its check keeps it.
 *
 * The download runs on the person's word alone, once a look under way has
 * ended, and holds how far it is. The zip it wrote is judged before anything
 * else is done with it, and a failure of the download or of the judgment
 * holds why with the version, which the person can download again. Nothing
 * else changes at a failure: no file reaches Electron's updater, and a later
 * start, which holds nothing of this one, offers the version again.
 */
export function updateCourse(acts: UpdateActs): UpdateCourse {
  let held: UpdateState = acts.updates ? { kind: "none" } : { kind: "cannot" };
  let running: Promise<Look> | null = null;
  let fetching: Promise<void> | null = null;
  const hold = (next: UpdateState): void => {
    if (JSON.stringify(next) === JSON.stringify(held)) return;
    held = next;
    acts.tell(next);
  };
  const take = (found: Look): void => {
    if (found.kind === "newer") {
      if (held.kind !== "downloaded" || held.version !== found.version) hold({ kind: "available", version: found.version });
    } else if (found.kind !== "failed") hold({ kind: "none" });
  };
  const look = (): Promise<Look> => {
    running ??= acts.source.look().then((found) => {
      running = null;
      take(found);
      return found;
    });
    return running;
  };
  const fetch = async (version: string): Promise<void> => {
    hold({ kind: "downloading", version, percent: 0 });
    const fetched = await acts.source.download((percent) => hold({ kind: "downloading", version, percent: Math.min(100, Math.max(0, Math.floor(percent))) }));
    if (fetched.kind === "failed") {
      hold({ kind: "downloadFailed", version, reason: fetched.reason });
      return;
    }
    hold({ kind: "checking", version });
    const trust = await acts.trust(fetched.file);
    hold(trust.kind === "trusted" ? { kind: "downloaded", version } : { kind: "downloadFailed", version, reason: trust.reason });
  };
  return {
    start() {
      if (!acts.updates) return;
      void look();
      acts.every(LOOK_EVERY_MS, () => {
        if (fetching === null) void look();
      });
    },
    state: () => held,
    async ask() {
      if (!acts.updates) return { kind: "cannot" };
      if (held.kind === "downloading" || held.kind === "checking") return held;
      const found = await look();
      if (found.kind === "newer") return held.kind === "downloaded" && held.version === found.version ? held : { kind: "available", version: found.version };
      if (found.kind === "notNewer") return { kind: "upToDate", version: acts.version };
      if (found.kind === "noFiles") return { kind: "notInstallable" };
      return { kind: "failed", reason: found.reason };
    },
    async download() {
      if (running !== null) await running;
      // A download under way holds its own state, and a build that cannot update itself holds `cannot`, so each word but the first finds no version offered.
      if (held.kind !== "available" && held.kind !== "downloadFailed") return;
      fetching = fetch(held.version).finally(() => {
        fetching = null;
      });
      await fetching;
    },
  };
}
