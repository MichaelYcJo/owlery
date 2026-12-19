// Which cases fail on this machine across branches (H2 of #1587), from the
// values of the suite's kept records (`kept-runs.ts`). A run counts where its
// record says the broad gate ran it, on a branch, and that it failed. A case
// is each failed case of a counted run's test files, by its file and its full
// name, and each test file with errors outside every case, by its file with
// no name. A case stands where counted runs failed it on two branches or
// more; runs of one branch at several commits count once. The module reads
// no file, no git and no clock, so the folder's order and the time of the
// read change nothing it gives.
import type { FailingCase } from "../shared/protocol-repository";
import type { KeptRun } from "./kept-runs";

/** How many branches' gate runs must have failed a case before it stands. */
export const BRANCHES_TO_STAND = 2;

/** A counted run's failure of one case: the run and the messages of that failure. */
interface Failure {
  run: KeptRun & { branch: string };
  errors: string[];
}

/** Whether a run counts: the broad gate ran it, on a branch, and it failed. */
const counts = (run: KeptRun): run is KeptRun & { branch: string } => run.gate && run.reason === "failed" && typeof run.branch === "string";

/** The order of two failures, the newer first; of two that started at once, by branch, then by commit, so the folder's order changes nothing. */
function newerFirst(a: Failure, b: Failure): number {
  if (a.run.started !== b.run.started) return b.run.started - a.run.started;
  if (a.run.branch !== b.run.branch) return a.run.branch < b.run.branch ? -1 : 1;
  const [x, y] = [a.run.head ?? "", b.run.head ?? ""];
  return x < y ? -1 : x > y ? 1 : 0;
}

/** The first line of a message, with each occurrence of `home` written `~`. */
function lineOf(message: string, home: string): string {
  const line = message.split("\n")[0] ?? "";
  return home === "" ? line : line.split(home).join("~");
}

/** The key a case's name is ordered by: the failure outside every case before every name. */
const nameOrder = (name: string | null): string => (name === null ? "0" : `1${name}`);

/** The key a case is known by: its file and its name, or its file alone for a failure outside every case. */
const keyOf = (file: string, name: string | null): string => JSON.stringify([file, name]);

/**
 * The cases the counted runs of `runs` failed on two branches or more, as
 * H2 of #1587 states them, with the daemon's home folder `home` written `~`
 * in each message: the newest failure first, then by file, then by name with
 * the failure outside every case first.
 */
export function failingCasesOf(runs: readonly KeptRun[], home: string): FailingCase[] {
  const failures = new Map<string, { file: string; name: string | null; all: Failure[] }>();
  const note = (file: string, name: string | null, failure: Failure): void => {
    const key = keyOf(file, name);
    const held = failures.get(key) ?? { file, name, all: [] };
    held.all.push(failure);
    failures.set(key, held);
  };
  for (const run of runs) {
    if (!counts(run)) continue;
    for (const file of run.files) {
      if (file.errors.length > 0) note(file.file, null, { run, errors: file.errors });
      for (const failed of file.cases) note(file.file, failed.name, { run, errors: failed.errors });
    }
  }
  const cases: FailingCase[] = [];
  for (const { file, name, all } of failures.values()) {
    const sorted = [...all].sort(newerFirst);
    const branches: FailingCase["branches"] = [];
    for (const { run } of sorted) if (!branches.some((held) => held.branch === run.branch)) branches.push({ branch: run.branch, head: run.head, startedAt: run.started });
    if (branches.length < BRANCHES_TO_STAND) continue;
    const first = sorted[0]?.errors[0];
    cases.push({ file, name, branches, message: first === undefined ? null : lineOf(first, home) });
  }
  return cases.sort((a, b) => {
    const [x, y] = [a.branches[0]?.startedAt ?? 0, b.branches[0]?.startedAt ?? 0];
    if (x !== y) return y - x;
    if (a.file !== b.file) return a.file < b.file ? -1 : 1;
    const [p, q] = [nameOrder(a.name), nameOrder(b.name)];
    return p < q ? -1 : p > q ? 1 : 0;
  });
}
