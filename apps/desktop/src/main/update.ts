// The update's course: what the app looks for, what it holds of a newer
// release for the status line, what it answers the person's ask, the
// download the person asks for with the check of what arrived, and the
// restart into it on the person's second word, from what the source, the
// trust module and the daemon report. It looks at the app's start, every six
// hours while the app runs, and when the person chooses "Check for
// Updates…", one look at a time, and no look starts while a download, its
// check or the restart runs. A build that cannot update itself asks the
// source nothing. The source, the trust module, the reading of the daemon,
// the timer and the window's telling are passed in, and the module imports
// nothing of Electron, as ./daemon-control does, so the cases run without
// the app. It is handed no act that stops a daemon, so the restart signals
// none. The source itself is ./update-source, and the trust module
// ./update-trust.
import type { UpdateAnswer, UpdateRestart, UpdateState } from "../shared/ipc";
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
  /** Hands the downloaded release to Electron's updater, which quits the app, puts the newer app in its place and starts it. It answers only where the hand-over failed, with why: where it holds, the app quits first. It never rejects. */
  install(): Promise<string>;
}

/** The daemon the window attaches to, at the person's word to restart: whether its script stands inside the app's folder, which the install replaces, and whether it runs nothing. */
export interface DaemonAtInstall {
  inside: boolean;
  runsNothing: boolean;
}

/** How long the app waits between two looks while it runs: six hours, since a release comes every one to three days. */
export const LOOK_EVERY_MS = 6 * 60 * 60 * 1000;

/** What the course is made of. */
export interface UpdateActs {
  /** Whether this build can update itself (./update-source, `updatesItself`). Where it cannot, the source is never called. */
  updates: boolean;
  source: UpdateSource;
  /** Judges the downloaded zip of the app against the version the look found (./update-trust). It never rejects. */
  trust(file: string, version: string): Promise<Trust>;
  /** The daemon the window attaches to, or null where none answers. It never rejects. */
  daemon(): Promise<DaemonAtInstall | null>;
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
  /** The person's ask: the answer of a look, the look under way where one runs, or what the course holds while a download, its check or the restart runs. */
  ask(): Promise<UpdateAnswer>;
  /** The person's word to download the version the course offers, which ends once the download and its check have ended. Where it offers none, or a download runs, it does nothing. */
  download(): Promise<void>;
  /** The person's second word: restarts into the version whose download passed its check. It answers null where the course holds no such version, and why the app keeps running where it does not install. */
  restart(): Promise<UpdateRestart | null>;
}

/** Whether `state` is a download, its check or the restart under way, during which no look starts, since a look's answer would replace it. */
function busy(state: UpdateState): state is Extract<UpdateState, { kind: "downloading" | "checking" | "installing" }> {
  return state.kind === "downloading" || state.kind === "checking" || state.kind === "installing";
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
 *
 * The restart runs on the person's second word, once a look under way has
 * ended, and only from the version whose download passed its check, since
 * the library hands Electron's updater the zip it downloaded before the
 * check runs. Where the daemon the window attaches to runs something from
 * inside the app's folder, it does not install: that daemon's running
 * sessions could open no new pane once the folder is replaced. Otherwise it
 * hands the release over and signals no daemon, so the daemon and its
 * sessions keep running through the restart. A hand-over that failed holds
 * the version as downloaded again, and answers why.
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
    const fetched = await acts.source.download((percent) => hold({ kind: "downloading", version, percent: Math.floor(percent) }));
    if (fetched.kind === "failed") {
      hold({ kind: "downloadFailed", version, reason: fetched.reason });
      return;
    }
    hold({ kind: "checking", version });
    const trust = await acts.trust(fetched.file, version);
    hold(trust.kind === "trusted" ? { kind: "downloaded", version } : { kind: "downloadFailed", version, reason: trust.reason });
  };
  return {
    start() {
      if (!acts.updates) return;
      void look();
      acts.every(LOOK_EVERY_MS, () => {
        if (!busy(held)) void look();
      });
    },
    state: () => held,
    async ask() {
      if (!acts.updates) return { kind: "cannot" };
      if (busy(held)) return held;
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
      await fetch(held.version);
    },
    async restart() {
      if (running !== null) await running;
      if (held.kind !== "downloaded") return null;
      const { version } = held;
      // Held before the daemon is read, so no look starts and no second word restarts while it is read.
      hold({ kind: "installing", version });
      const daemon = await acts.daemon();
      if (daemon !== null && daemon.inside && !daemon.runsNothing) {
        hold({ kind: "downloaded", version });
        return { kind: "daemonAtWork", version };
      }
      const reason = await acts.source.install();
      hold({ kind: "downloaded", version });
      return { kind: "installFailed", version, reason };
    },
  };
}
