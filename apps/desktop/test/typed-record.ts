// The record of a typed run a person makes into an editor (#1230): the
// editors' typed run (`editor-typed.test.ts`) and the typed run of the
// window's editor (`korean-file-edit.test.ts`). The record is one file,
// `record.json`, in a folder of its own under the system's temporary folder,
// written whole again after each item ends, as the editors' run's typing
// ends, and once more as the case ends, so every way the run can end after an
// item leaves each item ended before it on the disk: a failure after the
// typing, an error inside an item, and a person's Ctrl-C, which ends the
// process from the launch's handler before any `finally` runs. Its cases
// stand in `typed-record.test.ts`.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { versions } from "./korean-pane";

/** A typed run's record as the run goes: the file's path, the result of each item ended so far in the order typed, what the run kept as its typing ended, `null` until then and in a run that keeps nothing then, and the acts that write the file. */
export interface TypedRecord<R, E = never> {
  readonly path: string;
  readonly results: readonly R[];
  readonly typingEnd: E | null;
  /** Adds an item's result and writes the file whole again. */
  took(result: R): void;
  /** Writes what the run kept as its typing ended. */
  typingEnded(end: E): void;
  /** Writes how the case ended: `"passed"`, or the message of the error it failed with. */
  ended(how: string): void;
}

/**
 * Makes the record's folder, named `prefix` and the random part `mkdtemp`
 * gives, under `folder`, the system's temporary folder unless a case names
 * another, and writes the file at once: `opening`, the day and the versions,
 * then `results`, none yet, `typingEnd`, `null` until the typing ends, and
 * `ended`, `null` until the case ends. Both typed runs write the same
 * fields, and the window editor's run, which keeps nothing as its typing
 * ends, leaves `typingEnd` at `null`.
 */
export function typedRecord<R, E = never>(prefix: string, opening: ReturnType<typeof versions>, folder: string = tmpdir()): TypedRecord<R, E> {
  const path = join(mkdtempSync(join(folder, prefix)), "record.json");
  const results: R[] = [];
  let typingEnd: E | null = null;
  let ended: string | null = null;
  const write = (): void => writeFileSync(path, `${JSON.stringify({ ...opening, results, typingEnd, ended }, null, 2)}\n`);
  write();
  return {
    path,
    results,
    get typingEnd() {
      return typingEnd;
    },
    took(result) {
      results.push(result);
      write();
    },
    typingEnded(end) {
      typingEnd = end;
      write();
    },
    ended(how) {
      ended = how;
      write();
    },
  };
}

/** Runs a typed run's case and writes in `record` how it ended: `"passed"` where `body` returned, and otherwise the message of what it threw, which it throws again. */
export async function keeping(record: TypedRecord<unknown, unknown>, body: () => Promise<void>): Promise<void> {
  try {
    await body();
  } catch (error) {
    record.ended(error instanceof Error ? error.message : String(error));
    throw error;
  }
  record.ended("passed");
}
