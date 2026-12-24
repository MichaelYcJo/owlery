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
import { commitNamed, fileAt, holdsCommit } from "./commit-reads";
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
