// How the daemon keeps the Mac from idle sleep while an agent works, and its
// display awake while a heavy command runs: when it wants the Mac awake, the
// choice it keeps in its run directory, the child process that holds the
// block, and the wake of the display. Nothing here knows the `Daemon` class, which
// is given the holder as an option so that its cases start no process.
import { spawn } from "node:child_process";
import { DEFAULT_KEEP_AWAKE, KEEP_AWAKE_CHOICES, isKeepAwakeChoice } from "../shared/keep-awake";
import type { KeepAwakeChoice } from "../shared/protocol-machine";
import type { HeadlessInfo, SessionInfo } from "../shared/protocol-sessions";
import type { PaneAgents } from "./pane-agents";
import { type AsideWords, type SetAside, StateFile, type Taken, asideSays } from "./state-file";

const FILE = "keep-awake.json";

/** The program that holds the block. It ships with macOS. */
const CAFFEINATE = "/usr/bin/caffeinate";

/**
 * The choice a client's `setKeepAwake` changes the daemon's to: the choice it
 * sends, where the daemon can hold the Mac awake (`canHold`), the choice is
 * one of the three and it is not the one that stands (`standing`); none
 * otherwise, and the daemon then writes nothing and tells no client.
 */
export function keepAwakeTaken(canHold: boolean, choice: unknown, standing: KeepAwakeChoice): KeepAwakeChoice | null {
  return canHold && isKeepAwakeChoice(choice) && choice !== standing ? choice : null;
}

/**
 * Whether the daemon wants the Mac awake: never under `never`, always under
 * `always`, and under `working` while a pane works, its session or an agent
 * that session started (`pane-agents.ts#PaneAgents.paneWorks`), a headless
 * session has the state `working`, a work item's chain is running, or a
 * heavy command holds a turn on the machine: between two stages of a chain
 * no session works, and the Mac is held awake across them.
 */
export function wantsAwake(choice: KeepAwakeChoice, sessions: readonly SessionInfo[], paneAgents: Pick<PaneAgents, "paneWorks">, headless: readonly HeadlessInfo[], chainRuns = false, heavyRuns = false): boolean {
  if (choice === "never") return false;
  if (choice === "always") return true;
  return chainRuns || heavyRuns || sessions.some((session) => paneAgents.paneWorks(session)) || headless.some((session) => session.state === "working");
}

/** What the store says of a `keep-awake.json` it could not read (`state-file.ts#asideSays`), the choice it started with in the words the window offers it in. */
const WORDS: AsideWords = { what: "your choice of when to keep the Mac awake", did: `started with "${KEEP_AWAKE_CHOICES.find(({ value }) => value === DEFAULT_KEEP_AWAKE)?.label ?? DEFAULT_KEEP_AWAKE}"`, lost: "no change to that choice" };

/** The store's reading of its file: the choice, or the file as unread where it holds none of the three. */
function choiceRead(json: unknown): Taken<KeepAwakeChoice> {
  const choice = (json as { choice?: unknown } | null)?.choice;
  return isKeepAwakeChoice(choice) ? { taken: choice, unread: false } : { taken: null, unread: true };
}

/**
 * The daemon's choice of when to keep the Mac awake. Like the last look it is
 * the daemon's state: it lives in `keep-awake.json` in the run directory, as
 * `{"choice":"<value>"}`, readable by the user alone, and is read at start, so
 * the choice outlives the daemon. A file that holds none of the three choices
 * is read as the choice of a daemon nobody has told one, and is kept aside at
 * the store's start or, where it cannot be moved, never written over
 * (`state-file.ts#StateFile`); `setAside()` answers what became of it. Given
 * no run directory, the choice is kept in memory alone.
 */
export class KeepAwakeStore {
  private choice: KeepAwakeChoice;
  private readonly file: StateFile;

  constructor(runDir: string | undefined, now: () => number = Date.now) {
    this.file = new StateFile(runDir, FILE);
    this.choice = this.file.start(choiceRead, (refused) => asideSays(WORDS, refused), now) ?? DEFAULT_KEEP_AWAKE;
  }

  /** What became of a file the store could not read at its start, or null where it read its file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  get(): KeepAwakeChoice {
    return this.choice;
  }

  /** Replaces the choice. It is held before it is written, so a write that throws leaves the daemon with the choice in memory. */
  set(choice: KeepAwakeChoice): void {
    this.choice = choice;
    this.file.write(JSON.stringify({ choice }));
  }
}

/**
 * A way to hold the Mac awake, and its display too where `display` says so.
 * A call starts a hold and `release` ends it. `lost` is called once where
 * the hold ends and `release` was not called.
 */
export type HoldAwake = (lost: () => void, display: boolean) => { release(): void };

/** A way to turn the display on where it is off. */
export type WakeDisplay = () => void;

/**
 * The holder that keeps the Mac from idle sleep while the process of that id
 * runs: each hold is one child process, `caffeinate -i -w <pid>`, or
 * `caffeinate -d -i -w <pid>` where the display is held too, started with no
 * shell and no input or output. `-i` alone leaves the display free to sleep,
 * `-d` keeps it awake, neither keeps a closed lid from putting the Mac to
 * sleep, and `-w` ends the child when the watched process ends, however it
 * ends. A child that could not start is a hold lost, so a Mac without the
 * program holds nothing and throws nothing.
 */
export function holdAwakeFor(pid: number, program = CAFFEINATE): HoldAwake {
  return (lost, display) => {
    let over = false;
    // A child that could not start reports an error and no exit, and one that started and ended reports an exit.
    const ended = (): void => {
      if (over) return;
      over = true;
      lost();
    };
    const child = spawn(program, [...(display ? ["-d"] : []), "-i", "-w", String(pid)], { stdio: "ignore" });
    child.once("error", ended);
    child.once("exit", ended);
    return {
      release: () => {
        if (over) return;
        over = true;
        child.kill();
      },
    };
  };
}

/**
 * The wake of the display: each call starts one child, `caffeinate -u -t 5`,
 * with no shell and no input or output, which turns a display that is off on
 * and holds it for 5 seconds, and which the daemon does not wait on. A child
 * that could not start wakes nothing and throws nothing.
 */
export function wakeDisplayFor(program = CAFFEINATE): WakeDisplay {
  return () => {
    const child = spawn(program, ["-u", "-t", "5"], { stdio: "ignore" });
    child.once("error", () => undefined);
    child.unref();
  };
}
