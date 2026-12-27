// The round records of an earlier part of a work item, as the base already
// holds them. A work item can merge in more than one pull request, and a
// squash or a rebase leaves the commits its round records name on the earlier
// part's branch alone. A later part, cut from the base after that merge, holds
// the records and none of those commits. The pull request check reads the
// record the base holds by the same rules, which
// `pr-check/lib/merged_rounds.py` states whole, and
// `test/pr-check-merged-parts.test.ts` asks both readers of each history it
// builds: a change of a rule here is a change there.
//
// The shared commit is the state the branch's head last shared with the base
// (`shared-state.ts`), never the base's tip. A record there counts only where
// the shared commits do not conflict at its path and the reader refuses
// nothing in it. Two commits are the same where the two records write them the
// same, so an id written shorter or longer is another commit.
//
// The chain's ceilings count the rounds and the `undecided` verdicts of the
// part under review alone (`chain/part-bounds.ts`), so the chain also asks how
// many of each an earlier part had (`earlierRound`, `earlierUndecided`). The
// check has no ceiling and asks neither. Both read the base at the commit a
// standing names (`Standing.baseHead`), and not at the shared commit.
import { join } from "node:path";
import { ROUNDS_FOLDER, roundFile } from "./chain/record-names";
import type { Standing } from "./chain/step";
import { commitNamed, fileAt, fileReadAt, filesAt, holdsCommit } from "./commit-reads";
import { INSPECTION_FILE, readInspection } from "./inspection-records";
import { type Finding, readRoundRecord } from "./round-record";
import { type SharedState, sharedState } from "./shared-state";

/** The two questions a reader of a head's round records asks of the base's, each asked of git only where the head does not hold the commit in question. */
export interface MergedRounds {
  /**
   * The commit from which the commits after the head's newest round are read,
   * for its record at `path`, from the repository's top, that names `target`:
   * `target` where the head holds it; else, where the shared commit's record
   * at that path names the same target, a commit the head and the base last
   * shared, so that what follows it is the branch's own; else `target`, or
   * null where the repository holds no such commit.
   */
  since(path: string, target: string): Promise<string | null>;
  /**
   * Whether a finding of the head's record at `path` is closed `fixed` by a
   * commit the head does not hold, and the shared commit's record closes the
   * finding of that number by the same commit, with the same places of the
   * finding and of its close in the same order.
   */
  closes(path: string, finding: Finding): Promise<boolean>;
}

/** Whether two lists name the same paths in the same order. */
const same = (one: readonly string[], other: readonly string[]): boolean => one.length === other.length && one.every((path, at) => path === other[at]);

/** The reader of the round records the commit `head` shares with the commit `base`, or with nothing where `base` is null. */
export function mergedRounds(worktree: string, head: string, base: string | null): MergedRounds {
  let read: Promise<SharedState> | null = null;
  const shared = (): Promise<SharedState> => (read ??= base === null ? Promise.resolve({ commits: [], state: null, conflicts: [] }) : sharedState(worktree, head, base));
  // A commit the repository does not hold makes git fail, and is one the head does not hold.
  const holds = (commit: string): Promise<boolean> => holdsCommit(worktree, head, commit).catch(() => false);
  const recordAt = async (path: string): Promise<{ text: string; target: string | null; findings: Finding[] } | null> => {
    const { state, conflicts } = await shared();
    const text = state === null || conflicts.includes(path) ? null : await fileAt(worktree, state, path);
    if (text === null) return null;
    const { target, findings, refusals } = readRoundRecord(text);
    return refusals.length > 0 ? null : { text, target: target?.commit ?? null, findings };
  };
  return {
    since: async (path, target) => {
      if (await holds(target)) return target;
      const record = await recordAt(path);
      if (record === null || record.target !== target) return (await commitNamed(worktree, target)) === null ? null : target;
      const { commits } = await shared();
      // Each shared commit leaves the same commits after it, so of several the one that holds the record is given: the other records of that part stand there too.
      for (const commit of commits.length > 1 ? commits : []) if ((await fileAt(worktree, commit, path)) === record.text) return commit;
      return commits[0] ?? null;
    },
    closes: async (path, finding) => {
      const commit = finding.close?.verdict === "fixed" ? finding.close.commit : null;
      if (commit === null || (await holds(commit))) return false;
      const held = (await recordAt(path))?.findings.find(({ number }) => number === finding.number);
      return held?.close?.verdict === "fixed" && held.close.commit === commit && same(held.located, finding.located) && same(held.close.located, finding.close?.located ?? []);
    },
  };
}

/**
 * The number of the last round an earlier part of the work item ran: the
 * highest of the round records of the standing that the base's commit
 * (`Standing.baseHead`) holds at the same path with the same target commit,
 * and 0 where it holds none of them or the base names no commit. It throws
 * git's words where git cannot read that commit, so a failed read is no
 * record the base lacks.
 */
export async function earlierRound(worktree: string, { baseHead, directory, rounds }: Pick<Standing, "baseHead" | "directory" | "rounds">): Promise<number> {
  if (baseHead === null || rounds.length === 0) return 0;
  const folder = join(directory, ROUNDS_FOLDER);
  const held = new Set(await filesAt(worktree, baseHead, folder));
  for (const { round, target } of rounds.toReversed()) {
    const path = join(folder, roundFile(round));
    if (held.has(path) && readRoundRecord((await fileReadAt(worktree, baseHead, path)) ?? "").target?.commit === target.commit) return round;
  }
  return 0;
}

/**
 * How many `undecided` verdicts of the standing's inspection an earlier part
 * of the work item was given: those among the verdicts the inspection opens
 * with that the base's commit holds in the same places, each with the same
 * target and the same word. 0 where the inspection holds no `undecided` or
 * the base names no commit. It throws git's words as `earlierRound` does.
 */
export async function earlierUndecided(worktree: string, { baseHead, directory, verdicts }: Pick<Standing, "baseHead" | "directory" | "verdicts">): Promise<number> {
  if (baseHead === null || !verdicts.some(({ is }) => is === "undecided")) return 0;
  const held = readInspection((await fileReadAt(worktree, baseHead, join(directory, INSPECTION_FILE))) ?? "").verdicts;
  const own = verdicts.findIndex(({ target, is }, at) => held[at]?.target !== target || held[at].is !== is);
  return verdicts.slice(0, own < 0 ? verdicts.length : own).filter(({ is }) => is === "undecided").length;
}
