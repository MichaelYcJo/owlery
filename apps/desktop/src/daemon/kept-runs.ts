// The reader of the records the suite's launcher keeps of its failed runs in
// a clone (#1587). The writer is the suite's own,
// `apps/desktop/scripts/kept-failures.mjs#keep`, which the daemon's bundle
// does not carry: both name the folder `owlery-run-failures` of the clone's
// shared git folder, and the record's form (H1 of #1587), as
// `docs/testing.md` *The runs of a work item* states them. A record is one
// JSON object in a file `<start>-<pid>.json` of that folder, written once,
// whole. The reader gives the values of each record that reads in that form,
// and passes over a file that does not parse, is not in the form, or is
// still being written. It never throws: a clone whose shared git folder git
// cannot name, and one that holds no such folder, give no run. Which cases
// the runs name as failing on the machine is `failing-cases.ts`'s.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { gitFolderOf } from "./commit-reads";

/** The folder of a clone's shared git folder that holds the suite's kept records. */
export const KEPT_FOLDER = "owlery-run-failures";

/** The name of a kept record: the run's start in milliseconds since the epoch and the launcher's process id. */
export const RECORD_NAME = /^\d+-\d+\.json$/;

/** A test file of a kept run that failed: its path from the repository's top, each message of its errors outside a case, and each failed case with its messages. */
export interface KeptFile {
  file: string;
  errors: string[];
  cases: { name: string; errors: string[] }[];
}

/** The values of one kept record the daemon reads. `gate` is false and `branch` null for a record of an earlier build, which holds neither field. */
export interface KeptRun {
  /** The run's start, in milliseconds since the epoch. */
  started: number;
  head: string | null;
  branch: string | null;
  gate: boolean;
  reason: string;
  files: KeptFile[];
}

/** The folder of the kept records of the clone `folder` stands in, or null where git cannot name its shared git folder. */
export async function keptFolderOf(folder: string): Promise<string | null> {
  try {
    return join(await gitFolderOf(folder), KEPT_FOLDER);
  } catch {
    return null;
  }
}

const isStrings = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");

/** The test file a record's `files` entry names, or null where it is not in the form. */
function fileOf(value: unknown): KeptFile | null {
  const entry = value as { file?: unknown; errors?: unknown; cases?: unknown } | null;
  if (typeof entry?.file !== "string" || !isStrings(entry.errors) || !Array.isArray(entry.cases)) return null;
  const cases: KeptFile["cases"] = [];
  for (const item of entry.cases as unknown[]) {
    const one = item as { name?: unknown; errors?: unknown } | null;
    if (typeof one?.name !== "string" || !isStrings(one.errors)) return null;
    cases.push({ name: one.name, errors: one.errors });
  }
  return { file: entry.file, errors: entry.errors, cases };
}

/** The values of a record's text, or null where it does not parse or is not in the form. A record of an earlier build holds neither `gate` nor `branch`, and reads as no gate's run on no branch. */
export function keptRunOf(text: string): KeptRun | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  // A value that is no object, such as null, a number or a list, holds none of the fields, and fails the test of `started` below.
  const record = Object(parsed) as Record<string, unknown>;
  const started = typeof record.started === "string" ? Date.parse(record.started) : Number.NaN;
  const { head, branch, gate, reason, files } = record;
  if (Number.isNaN(started) || (head !== null && typeof head !== "string") || typeof reason !== "string" || !Array.isArray(files)) return null;
  if (branch !== undefined && branch !== null && typeof branch !== "string") return null;
  if (gate !== undefined && typeof gate !== "boolean") return null;
  const read: KeptFile[] = [];
  for (const entry of files as unknown[]) {
    const file = fileOf(entry);
    if (file === null) return null;
    read.push(file);
  }
  return { started, head, branch: branch ?? null, gate: gate ?? false, reason, files: read };
}

/** The values of each record of the kept folder `kept` that reads in the form, in no order; none where the folder does not stand. It never throws. */
export async function readKeptRuns(kept: string): Promise<KeptRun[]> {
  let names: string[];
  try {
    names = (await readdir(kept)).filter((name) => RECORD_NAME.test(name));
  } catch {
    return [];
  }
  const runs = await Promise.all(
    names.map(async (name) => {
      let text: string;
      try {
        text = await readFile(join(kept, name), "utf8");
      } catch {
        // A record removed since the listing, or a folder of a record's name, is passed over.
        return null;
      }
      return keptRunOf(text);
    }),
  );
  return runs.filter((run): run is KeptRun => run !== null);
}
