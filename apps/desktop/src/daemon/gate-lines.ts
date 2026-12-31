// What a gate record says beside its blocks (`inspection-records.ts#readGate`):
// the runs its lines tell of, for the path of a work item (`work-path.ts`).
//
// Five forms are read, each whole or not at all, and no word of them is
// guessed at:
//
// - the line a repository's broad gate leaves of each of its runs, in the
//   form `scripts/gate-record.mjs` of this repository writes and reads back;
// - the sentence the daemon's chain writes above a run that ran once more,
//   alone (`chain/says.ts#earlierRunSays`);
// - the line of the test files a run skipped whole, in the forms of
//   `scripts/gate-skipped.mjs`, which says nothing of a failure;
// - the two paragraphs the daemon's chain writes above a block beside that
//   sentence, which tell of no run a block or a record of its own does not
//   tell of: the processes a run left (`gate-leftovers.ts#leftParagraph`),
//   and a failure whose pass rejected it (`gate-stage.ts#rejectedNoteSays`);
// - the paragraph of where a check ran, which Owlery writes above the block of
//   each run (`gate-where.ts#whereTold`): whether it names files git ignores
//   that changed, and whether it names stages that were not read.
//
// Any other line a person can read is words in no form. It is said to be
// there and never what it may mean: a sentence that says that nothing failed
// holds the word "failed" too. A case hands this reader what the scripts and
// the chain write (`test/gate-lines.test.ts`), so a form that changes on one
// side alone fails it.
//
// It reads no file and no git.
import { whereTold } from "./gate-where";
import type { Run } from "./inspection-records";
import { gfmLines, walk } from "./markdown-walk";

/** A run a record's lines tell of: the commit as the line names it, how it ended once what had failed ran again, whether anything ran again, and in how many test files it failed, at first where it passed in the end, and null where no line says. */
interface ToldRun {
  commit: string;
  failed: boolean;
  reran: boolean;
  failedIn: number | null;
  /** The chain's sentence says that the run below it is this one's second, whatever that run's own line says. */
  goesOn: boolean;
}

/** A run of the record: of a block, with what the lines above it tell of the run, or of the lines alone, which is one that failed. `notes` says that words in no form stand above the block, `ignoredChanged` that the paragraph of where it ran names files git ignores that changed, and `ignoredUnread` that it names stages that were not read. */
export type GateRun = { block: Run; rerun: boolean; failedIn: number | null; notes: boolean; ignoredChanged: boolean; ignoredUnread: boolean } | { block: null; commit: string; failedIn: number | null };

/** What a gate record tells: its runs in the file's order, and whether words stand below its last block that are in no form, or that name something of a run no block records. */
export interface GateTold {
  runs: GateRun[];
  wordsBelow: boolean;
}

/** Paths in backticks, separated by a comma and a space. */
const PATHS = "`[^`]+`(?:, `[^`]+`)*";

/** The line of a run as `scripts/gate-record.mjs#lineOf` writes it: its commit, whether it ran the files that had failed again, and its result. */
const RUN_LINE = new RegExp(
  "^The gate at ([0-9a-f]{12}) ran (?:the typecheck and )?(?:no test file|1 test file|[1-9][0-9]* test files|every test file) " +
    "(?:for the change since (?:its last run|\\S+) at [0-9a-f]{12}|with no base to read a change from|(again, since the run before failed)): " +
    `((?:passed|failed in ${PATHS})(?:, and the gate failed in ${PATHS}, which the work item's change holds)?)\\.` +
    "(?: The 1-minute load was [0-9]+\\.[0-9]{2} when the run started and [0-9]+\\.[0-9]{2} when it ended, on [1-9][0-9]* cores\\.| The machine's load was not read\\.)?$",
  "u",
);

/** The sentence of an earlier run as `chain/says.ts#earlierRunSays` writes it, with its commit. */
const EARLIER_RUN = /^An earlier run on ([0-9a-f]{40}|[0-9a-f]{64}) ended with (?:exit code -?[0-9]+|the signal \S+) while the machine was over its load \(.+, [0-9]+ other heavy commands?\); .+\. The run below ran alone\.$/u;

/** The line of the files a run skipped whole, in the three forms of `scripts/gate-skipped.mjs#skippedLine`. */
const SKIPPED_LINE = /^The run at [0-9a-f]{12} (?:skipped no test file whole\.|left no record of the files it skipped whole: .+\.|skipped (?:1 test file|[1-9][0-9]* test files) whole, so what each reaches stays unrun by this run: `.+)$/u;

/** The paragraphs of the daemon's chain that tell of no other run, as the head of this file names them. */
const CHAIN_WORDS =
  /^(?:Once its command had ended, (?:the run below|the earlier run) left (?:1 process|[1-9][0-9]* processes) running: .+|Once its command had ended, the processes (?:the run below|the earlier run) left were not read: .+|The fix pass of failure [1-9][0-9]* of this check, `[^`]+`, rejected that failure: it made no change of the work for it\. The run below passed on a tree that record still holds)\.$/u;

const pathsIn = (text: string): Set<string> => new Set([...text.matchAll(/`([^`]+)`/gu)].map(([, path]) => path ?? ""));

/** Whether two names of a commit, each whole or shortened, name one. */
const sameCommit = (one: string, other: string): boolean => one.startsWith(other) || other.startsWith(one);

/** The run a line tells of, with whether its line says that the files that had failed ran again, or null for a line of neither form. */
function toldIn(line: string): (ToldRun & { again: boolean }) | null {
  const earlier = EARLIER_RUN.exec(line)?.[1];
  if (earlier !== undefined) return { commit: earlier, failed: true, reran: true, failedIn: null, goesOn: true, again: false };
  const [, commit = "", again, result = ""] = RUN_LINE.exec(line) ?? [];
  if (commit === "") return null;
  const files = pathsIn(result).size;
  return { commit, failed: files > 0, reran: again !== undefined, failedIn: files === 0 ? null : files, goesOn: false, again: again !== undefined };
}

/** The two runs as the one run of the gate they are: it ended as the second did, and where that one passed it says where the first had failed. */
const joined = (first: ToldRun, second: ToldRun): ToldRun => ({ ...second, reran: true, failedIn: second.failed ? second.failedIn : first.failedIn });

/**
 * What the text of a gate record tells, with `blocks` its runs as
 * `readGate` gives them, in the file's order.
 *
 * A line and the next one at its commit that says that the files ran again
 * are one run. The last run told above a block of the broad gate, since the
 * broad gate's block before, is the block's own where it stands at the
 * block's commit and ended as the block says. Every other told run that
 * failed is a run of its own, and one that passed is none, since only a
 * block says that the whole gate passed.
 */
export function readGateLines(text: string, blocks: readonly Run[]): GateTold {
  const lines = gfmLines(text);
  const { kinds } = walk(lines);
  const runs: (GateRun | ToldRun)[] = [];
  /** The last run told since the last block of the broad gate, which stands in `runs` too. */
  let last: ToldRun | null = null;
  let words = false;
  let ignored = { changed: false, unread: false };
  const rest = [...blocks];
  for (let at = 0; at < lines.length; at += 1) {
    const [block] = rest;
    if (block !== undefined && at + 1 >= block.line) {
      rest.shift();
      const own = last !== null && block.check === null && sameCommit(last.commit, block.commit) && (!last.failed || last.goesOn || block.failedAtBase !== null) ? last : null;
      if (own !== null) runs.splice(runs.indexOf(own), 1);
      const passed = block.failedAtBase === null;
      runs.push({ block, rerun: passed && own?.reran === true, failedIn: passed ? (own?.failedIn ?? null) : pathsIn(block.failedAtBase ?? "").size, notes: words, ignoredChanged: ignored.changed, ignoredUnread: ignored.unread });
      if (block.check === null) last = null;
      words = false;
      ignored = { changed: false, unread: false };
      at = block.end - 1;
      continue;
    }
    const line = lines[at] ?? "";
    // The heading names the record.
    if (line.trim() === "" || (kinds[at] === "live" && line.startsWith("# "))) continue;
    const where = kinds[at] === "live" ? whereTold(line) : null;
    if (where !== null) {
      ignored = { changed: ignored.changed || where.changed, unread: ignored.unread || where.unread };
      continue;
    }
    const told = kinds[at] === "live" ? toldIn(line) : null;
    if (told === null) {
      // What stands in a fence is no line the gate or the chain writes, and the fence itself is words.
      words ||= !SKIPPED_LINE.test(line) && !CHAIN_WORDS.test(line);
      continue;
    }
    const { again, ...run } = told;
    if (last !== null && (again || last.goesOn) && sameCommit(last.commit, run.commit)) {
      const one = joined(last, run);
      runs.splice(runs.indexOf(last), 1, one);
      last = one;
    } else runs.push((last = run));
  }
  return { runs: runs.flatMap((run): GateRun[] => ("block" in run ? [run] : run.failed ? [{ block: null, commit: run.commit, failedIn: run.failedIn }] : [])), wordsBelow: words || ignored.changed || ignored.unread };
}
