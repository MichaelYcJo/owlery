// The base a work item's branch takes once the work it is built after is in
// it (#917, `frame/design.md` Scope item 7), or once its merge waits only
// for the base's tip (#683): the fetch that brings the
// clone's ref of a remote's base up before the hold reads whether it holds a
// merge commit (`fetchForHold`), asked once for a read of the hold and only
// for a commit the base does not hold (`baseHoldsRead`), and the merge of the base, as the hold read
// it, into the work item's branch in one commit of its own, which a merge in
// conflict takes back, or leaves under way for the crafter's pass on it
// (`mergeBase`, #920), and the take-back of a merge so left that still
// stands at a later start of the chain (`takeBackHanded`). How a merge is
// taken back, and what is kept of it, is `merge-take-back.ts`'s. The hold's subject
// (`daemon-prerequisites.ts#PrerequisitesSubject`) asks for the fetch, and the
// chain's run (`daemon-chain-run.ts#ChainRunSubject.runChain`) for the merge,
// in the worktree's turn. Nothing here pushes.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ChainStop } from "./chain/says";
import { type CommitBounds, commitRunner, gitLimitMs } from "./bounded-git";
import { holdsCommit, worktreeHead } from "./commit-reads";
import { hookEnvironment } from "./git-hooks";
import { asConfigured, leftByPrograms } from "./git-programs";
import { unmergedPaths } from "./merge-sides";
import { gitBytes, type TakenBack, takeMergeBack, takenBackSays } from "./merge-take-back";
import { copySays } from "./taken-back-copies";
import type { BaseFetches } from "./worktree-bases";
import { gitIn } from "./worktree-git";
import { underWay, whyNoCommit } from "./worktree-stands";

/** The base a branch takes: its name, as the work item stores it, and the commit its ref held when the hold read it. */
export interface TakenBase {
  name: string;
  commit: string;
}

/**
 * Brings the clone's ref of a base up to its remote before the hold reads
 * whether it holds a merge commit: a remote's branch is asked of its remote
 * through the daemon's keeper of fetches, whatever an earlier fetch gave, and
 * a local branch, which Owlery does not move, asks nothing. `ref` is the ref
 * `worktree-bases.ts#baseRef` read the name as. Gives why the ref was not
 * brought up, git's reason where the fetch failed, or null where it was, or
 * where the base is a local branch.
 */
export async function fetchForHold(fetches: Pick<BaseFetches, "fetch">, repo: string, base: string, ref: string): Promise<string | null> {
  if (ref === `refs/heads/${base}`) return null;
  try {
    return (await fetches.fetch(repo, base, { reuse: false })).failure;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

/** One read of whether a base holds merge commits: `holds` asks git, and `fetchFailed` gives why the one fetch the read asked for failed, or null where it asked none or it did not fail. */
export interface BaseHoldsRead {
  holds: (commit: string) => Promise<boolean>;
  fetchFailed: () => Promise<string | null>;
}

/**
 * One read of whether the base, at the ref `ref` the name `base` is read as,
 * holds merge commits, for one read of the hold. A commit the ref holds is
 * answered with no fetch. For the first commit it does not hold, the base is
 * fetched (`fetchForHold`), and every later one of the read waits for that one
 * fetch, and each is asked again once it ended. False where git cannot say.
 */
export function baseHoldsRead(fetches: Pick<BaseFetches, "fetch">, repo: string, base: string, ref: string): BaseHoldsRead {
  let fetched: Promise<string | null> | undefined;
  const asked = (commit: string): Promise<boolean> => holdsCommit(repo, ref, commit).catch(() => false);
  return {
    holds: async (commit) => {
      if (await asked(commit)) return true;
      fetched ??= fetchForHold(fetches, repo, base, ref);
      await fetched;
      return asked(commit);
    },
    fetchFailed: () => fetched ?? Promise.resolve(null),
  };
}

/** The subject of the commit that merges the base into a work item's branch. */
function takenSubject(base: string, branch: string): string {
  return `Merge branch '${base}' into ${branch}`;
}

/** The sentence of a merge of the base that stopped in conflict, which `mergeBase` took back, or could not: `back` is null where no merge stood under way to take back. `programs` are the paths whose merge program did not merge them outside the worktree, where the daemon's git starts it (`git-programs.ts`), and where a next try meets the same conflict. */
function conflictSays(base: string, paths: readonly string[], back: TakenBack | null, programs: readonly string[]): string {
  const at = paths.map((path) => `\`${path}\``).join(", ");
  const apart = programs.length === 0 ? "" : `. The program that git's configuration names to merge ${programs.map((path) => `\`${path}\``).join(", ")} did not merge ${programs.length === 1 ? "it" : "them"} outside the worktree, where Owlery starts one: merge the base in a terminal to have it run in the worktree`;
  if (back !== null && (back.failed !== null || back.copies.length > 0)) return `Owlery's merge of \`${base}\` into the branch stopped in conflict at ${at}, and Owlery ${takenBackSays(back)}${back.failed === null ? "; a start of the chain tries the merge again" : ""}${apart}`;
  return `Owlery took back its merge of \`${base}\` into the branch, which stopped in conflict at ${at}, so the branch stands as it did before; a start of the chain tries the merge again${apart}`;
}

/**
 * What git says of a filter that cannot write a file the merge brings, asked
 * for one file of each filter, or null where each can and where git cannot be
 * asked, which the merge then says. Git fails at such a file in the middle of
 * its checkout and notes no merge as under way, so what it wrote before cannot
 * be taken back by the merge, and the file itself is gone. In a main checkout
 * git starts its filters as it is configured to, and nothing is asked.
 */
async function failingFilter(worktree: string, head: string, commit: string, bounds: CommitBounds): Promise<string | null> {
  // One file of each filter, by the name of its driver.
  const asks = new Map<string, string>();
  try {
    if ((await hookEnvironment(worktree, undefined, { limitMs: gitLimitMs(), ended: bounds.ended })) === undefined) return null;
    const changed = (await gitBytes(worktree, ["diff", "--raw", "-z", "--no-renames", "--diff-filter=AMT", `${head}...${commit}`])).toString("utf8").split("\0");
    // A filter converts a file alone, and no link and no submodule.
    const files = changed.flatMap((entry, at) => (at % 2 === 0 && /^:\d+ 100/u.test(entry) ? [`${changed[at + 1] ?? ""}\0`] : []));
    if (files.length === 0) return null;
    const said = (await gitBytes(worktree, ["check-attr", "-z", "--stdin", "filter"], files.join(""))).toString("utf8").split("\0");
    for (let at = 0; at + 2 < said.length; at += 3) if (!["unspecified", "set", "unset"].includes(said[at + 2] ?? "")) asks.set(said[at + 2] ?? "", said[at] ?? "");
  } catch {
    return null;
  }
  for (const path of asks.values()) {
    const asked = await commitRunner(bounds)(worktree, ["cat-file", "--filters", `${commit}:${path}`]);
    // The merge says itself that it was ended.
    if (bounds.ended?.aborted === true) return null;
    if (asked.ended !== null || asked.code !== 0) return asked.ended ?? asked.said;
  }
  return null;
}

/**
 * Merges the base, at the commit given, into the work item's branch in one
 * commit of its own, `--no-ff`, with `takenSubject` as its first paragraph
 * and the trailers as the lines of its second, in the worktree given, which
 * stands on that branch. Git runs with the person's identity and none
 * of the repository's hooks (`git-hooks.ts`), under `bounds`, as `bounded-git.ts#commitRunner`
 * states, and nothing is pushed. Before the merge it throws the reason
 * `worktree-stands.ts#whyNoCommit` gives, with nothing merged, and a
 * `ChainStop` where a filter cannot write a file the merge brings
 * (`failingFilter`). Where git stops
 * in conflict and `conflict` is `takes back`, the merge is taken back, with a
 * copy of what was written in it kept in `kept`, the work item's folder of
 * copies (`merge-take-back.ts#takeMergeBack`), and it throws a `ChainStop` with `conflictSays`, naming
 * the paths git left unmerged (`merge-sides.ts#unmergedPaths`); where
 * `conflict` is `leaves`, the merge stays under way with each path as git
 * marked it, for the crafter's pass on it (`merge-pass-stages.ts#mergeStage`),
 * and it gives the head before the merge, whole. Where git fails otherwise, a
 * merge under way is taken back the same way, as one a signing program
 * refused, and it throws one with git's words. Either sentence
 * names the copy where one stands, and says why where the merge could not be
 * taken back. A merge commit that stands once git ended, as one the bounds
 * ended between its commit and its exit, is given as made, and the merge git
 * still noted as under way beside it is forgotten with `git merge --quit`,
 * since `--abort` would take the commit back. It gives null for a merge made.
 */
export async function mergeBase(worktree: string, branch: string, base: TakenBase, trailers: readonly [string, ...string[]], bounds: CommitBounds = {}, conflict: "takes back" | "leaves" = "takes back", kept: string | null = null): Promise<string | null> {
  const why = await whyNoCommit(worktree, branch);
  if (why !== null) throw new Error(why);
  const before = await worktreeHead(worktree);
  const fails = await failingFilter(worktree, before, base.commit, bounds);
  if (fails !== null) throw new ChainStop(`Owlery did not merge \`${base.name}\` into the branch, since a filter of git's configuration cannot write a file the merge brings: ${asConfigured(fails)}`);
  const merged = await commitRunner(bounds)(worktree, ["merge", "--no-ff", "--no-edit", "-m", takenSubject(base.name, branch), "-m", trailers.join("\n"), base.commit]);
  if (merged.code === 0 && merged.ended === null) return null;
  const head = await worktreeHead(worktree);
  if (head !== before && (await holdsCommit(worktree, head, base.commit))) {
    // Git notes the merge as under way for a moment after the commit, so one ended there leaves that note beside the commit: it is forgotten, and the index and the files stay.
    if ((await underWay(worktree)) === "a merge") await gitIn(worktree, ["merge", "--quit"]);
    return null;
  }
  const unmerged = await unmergedPaths(worktree).catch((): string[] => []);
  if (unmerged.length > 0 && conflict === "leaves" && merged.ended === null && (await underWay(worktree)) === "a merge") return before;
  const back = (await underWay(worktree)) === "a merge" ? await takeMergeBack(worktree, kept) : null;
  if (unmerged.length > 0) throw new ChainStop(conflictSays(base.name, unmerged, back, leftByPrograms(merged.said).filter((path) => unmerged.includes(path))));
  const failed = `Owlery's merge of \`${base.name}\` into the branch failed: ${merged.ended ?? (merged.said || `git merge exited with ${String(merged.code)}`)}`;
  throw new ChainStop(back === null || (back.failed === null && back.copies.length === 0) ? failed : `${failed}; Owlery ${takenBackSays(back)}`);
}

/**
 * Whether the merge under way in the worktree is one `mergeBase` left in
 * conflict for the crafter's pass on it: git notes a merge as under way, and
 * the message git keeps for it opens with the paragraph `takenSubject` gives
 * for `base`, the base's name as the work item stores it, and `branch`, and
 * its second paragraph is the trailers given, a line each, as `mergeBase`
 * wrote them. A merge a person started under way writes no such message.
 * False where git cannot say.
 */
export async function handedUnderWay(worktree: string, branch: string, base: string, trailers: readonly string[]): Promise<boolean> {
  try {
    if ((await underWay(worktree)) !== "a merge") return false;
  } catch {
    return false;
  }
  const path = await gitIn(worktree, ["rev-parse", "--git-path", "MERGE_MSG"]);
  if (path.failed || path.printed.length !== 1) return false;
  let message: string;
  try {
    message = readFileSync(resolve(worktree, path.printed[0] ?? ""), "utf8");
  } catch {
    return false;
  }
  const [subject, trailed] = message.split(/\n\n/u);
  return subject === takenSubject(base, branch) && trailed?.replace(/\n+$/u, "") === trailers.join("\n");
}

/**
 * Takes back a merge `mergeBase` left under way in
 * the worktree for the crafter's pass on it, as `handedUnderWay` reads one,
 * which a daemon that ended during the pass leaves, and a take-back that
 * failed at the pass's end. A copy of what was written in it is kept first,
 * in `kept`, the work item's folder of copies
 * (`merge-take-back.ts#takeMergeBack`). A merge a person started
 * is never taken back. It gives how the take-back ended, or null where no such
 * merge stood.
 */
export async function takeBackHanded(worktree: string, branch: string, base: string, trailers: readonly string[], kept: string | null): Promise<TakenBack | null> {
  if (!(await handedUnderWay(worktree, branch, base, trailers))) return null;
  return takeMergeBack(worktree, kept);
}

/** The sentence a start is refused with after `takeBackHanded`: why the merge of `base` could not be taken back, or that it was, each with the copy that stands. */
export function handedBackSays(base: string, { failed, copies }: TakenBack): string {
  if (failed !== null) return `Owlery could not take back its merge of \`${base}\` left under way in the worktree: ${failed}${copySays(copies)}`;
  return `Owlery took back its merge of \`${base}\` left under way in the worktree${copySays(copies)}, and the chain can start again`;
}
