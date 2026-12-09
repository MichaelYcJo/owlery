// What a test file's process records for the run's record of times, which
// the reporter `apps/desktop/scripts/case-times.mjs` writes where
// `OWLERY_CASE_TIMES` names a file (issue #1141): each call of a wait of
// `waits.ts`, joined by its site, its kind and the bound it named, each run
// of a hook, which the setup file `hook-times.ts` times, and each reading a
// case names. A wait made in a case, in a hook or by a module as it
// loads is recorded alike. The setup file `running-case.ts` hands this
// record to the reporter on the test file's meta at the file's first hook,
// and the reporter reads it once the run has ended, so a wait the run left
// pending stands in it as pending. Each test file runs in a process of its
// own, so the record is the file's. The module loads nothing of Vitest, as
// `case-mark.ts` loads nothing, since a module a global setup loads imports
// `waits.ts` and with it this module. The cases stand in
// `apps/desktop/test/waits-calls.test.ts`.
import { relative } from "node:path";
import { runningCase } from "./case-mark";

/** The calls of a wait made at one site, of one kind, under one bound: how many, the longest a state took to come, how many ran out, and how many neither came nor ran out. */
export type WaitRecord = {
  site: string;
  kind: "until" | "within";
  /** The bound the calls named, in milliseconds, or null where they took `STATE_MS`. */
  boundMs: number | null;
  calls: number;
  longestMs: number | null;
  ranOut: number;
  pending: number;
};

/** A run of a hook: the full name of the suite or case it ran for and of the suite that holds it, each null for the file, its kind, its place among that suite's hooks of its kind, its time from its call to its settle or its cut, null where it has not settled, and how it ended. */
export type HookRecord = {
  of: string | null;
  at: string | null;
  kind: "beforeAll" | "afterAll" | "beforeEach" | "afterEach";
  order: number;
  ms: number | null;
  state: "passed" | "failed" | "cut";
};

/** A number a case read and names, such as a loop's time, with the case's full name. */
export type Reading = { name: string | null; what: string; value: number };

/** A test file's process's record. */
export type Recorded = { waits: WaitRecord[]; hooks: HookRecord[]; readings: Reading[] };

/** What a call of a wait tells its record once it ends: its state came after `ms`, it ran out, or its find threw. */
export type WaitCall = { came(ms: number): void; ranOut(): void; threw(): void };

/** The key on `globalThis` of the record, so every copy of this module a process loads keeps one record. */
const STORE = Symbol.for("owlery.recordedTimes");

/** This process's record. */
export const recorded = ((globalThis as Record<symbol, unknown>)[STORE] ??= { waits: [], hooks: [], readings: [] }) as Recorded;

/** The folder a site's path is named from: the run's root, which the launcher and a fixture run start vitest in, as the reporter names a test file from it. */
const ROOT = process.cwd();

/**
 * The site of the call that made `made`, an error a wait made at its own
 * start: the path of the caller's source from the run's root and its line,
 * read from the stack's frame under the wait's own, or `unknown` where that
 * frame names no file.
 */
export function siteOf(made: Error): string {
  const frame = made.stack?.split("\n")[2] ?? "";
  const found = /(?:\(|\s)(?:file:\/\/)?(\/[^():]+):(\d+):\d+\)?$/u.exec(frame);
  return found === null ? "unknown" : `${relative(ROOT, found[1] as string)}:${found[2] as string}`;
}

/** Records the start of a call of a wait of `kind` at `site` under `boundMs`, and gives what the call tells once it ends. */
export function waitBegun(kind: WaitRecord["kind"], site: string, boundMs: number | null): WaitCall {
  let record = recorded.waits.find((each) => each.site === site && each.kind === kind && each.boundMs === boundMs);
  if (record === undefined) {
    record = { site, kind, boundMs, calls: 0, longestMs: null, ranOut: 0, pending: 0 };
    recorded.waits.push(record);
  }
  const held = record;
  held.calls += 1;
  held.pending += 1;
  return {
    came(ms) {
      held.pending -= 1;
      held.longestMs = Math.max(held.longestMs ?? 0, ms);
    },
    ranOut() {
      held.pending -= 1;
      held.ranOut += 1;
    },
    threw() {
      held.pending -= 1;
    },
  };
}

/** Records a number the case that runs read, under the words `what`, with the case's full name, or null where no case's body made the call. */
export function recordReading(what: string, value: number): void {
  recorded.readings.push({ name: runningCase()?.name ?? null, what, value });
}
