// The record of a typed run a person makes into an editor (#1230): the
// editors' typed run (`editor-typed.test.ts`) and the typed run of the
// window's editor (`korean-file-edit.test.ts`). The record is one file,
// `record.json`, in a folder of its own under the system's temporary folder,
// written whole again after each item ends and once more as the case ends, so
// every way the run can end after an item leaves each item ended before it on
// the disk: a failure after the typing, an error inside an item, and a
// person's Ctrl-C, which ends the process from the launch's handler before
// any `finally` runs. Its cases stand in `typed-record.test.ts`.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { versions } from "./korean-pane";

/** A typed run's record as the run goes: the file's path, the result of each item ended so far in the order typed, and the acts that write the file. */
export interface TypedRecord<R> {
  readonly path: string;
  readonly results: readonly R[];
  /** Adds an item's result and writes the file whole again. */
  took(result: R): void;
  /** Writes how the case ended: `"passed"`, or the message of the error it failed with. */
  ended(how: string): void;
}

/**
 * Makes the record's folder, named `prefix` and the random part `mkdtemp`
 * gives, under `folder`, the system's temporary folder unless a case names
 * another, and writes the file at once: `opening`, the day and the versions,
 * then `results`, none yet, and `ended`, `null` until the case ends.
 */
export function typedRecord<R>(prefix: string, opening: ReturnType<typeof versions>, folder: string = tmpdir()): TypedRecord<R> {
  const path = join(mkdtempSync(join(folder, prefix)), "record.json");
  const results: R[] = [];
  let ended: string | null = null;
  const write = (): void => writeFileSync(path, `${JSON.stringify({ ...opening, results, ended }, null, 2)}\n`);
  write();
  return {
    path,
    results,
    took(result) {
      results.push(result);
      write();
    },
    ended(how) {
      ended = how;
      write();
    },
  };
}

/** Runs a typed run's case and writes in `record` how it ended: `"passed"` where `body` returned, and otherwise the message of what it threw, which it throws again. */
export async function keeping(record: TypedRecord<unknown>, body: () => Promise<void>): Promise<void> {
  try {
    await body();
  } catch (error) {
    record.ended(error instanceof Error ? error.message : String(error));
    throw error;
  }
  record.ended("passed");
}
