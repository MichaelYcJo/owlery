// What the merge the person gave Owlery waits for where the daemon knows it
// without a read of GitHub (*Scope* item 2 of #2016, #996): the work item's
// chain, the commit of the person's change of its route, and whatever keeps
// anything from starting in the work item. The watch asks no merge while one
// of these stands (`daemon-pull-request.ts#PullRequestSubject.mergeRead`), and
// the lists say the first two in place of the sentence the watch stored
// (`waitShown`), since the watch reads no pull request while the chain runs
// and either can begin between two reads. A commit that Owlery owes the work
// item, and that git refuses, is said here as the person's hold, whichever
// commit it is (`RefusedCommit`). The sentences of a merge the read cannot
// judge stand here too, since the branch, its records or the route the person
// chose are not where Owlery reads them.
import type { PullRequest, RecordHold } from "../shared/protocol-github";
import { OPEN_PULL_REQUEST } from "./chain/pull-request";
import { COMMIT_LAPSES, waitingWords } from "./chain/says";
import { type WatchedItem, mergeChosen } from "./pull-request-watch";
import { THREADS } from "./record-at-commit";

/** What a merge given to Owlery waits for: the chain that runs, the commit of a change of the route, or, as a sentence, why nothing starts in the work item (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`). */
export type MergeWait = "chain" | "route" | { nothingStarts: string };

/** What the merge of a work item waits for now, or null where nothing here holds it: the chain first, since the commit of a change of the route waits for it too. */
export function mergeWait(now: { chainRuns: boolean; routeChange: boolean; whyNoRun: string | null }): MergeWait | null {
  if (now.chainRuns) return "chain";
  if (now.whyNoRun !== null) return { nothingStarts: now.whyNoRun };
  return now.routeChange ? "route" : null;
}

/** Why the watch asked no merge that was owed on every other condition, as the sentence it stores, which stays true until its next read. */
export function askedNoneSays(why: MergeWait | "busy" | "moved"): string {
  const since = why === "chain" ? "the work item's chain ran" : why === "route" ? "your change of the work item's route waited for its commit" : why === "busy" ? "something was under way in the worktree, such as a commit" : why === "moved" ? "the branch's head moved while Owlery judged the merge" : null;
  return since === null ? `Owlery asked for no merge at its last read of the pull request, since nothing starts in the work item: ${(why as { nothingStarts: string }).nothingStarts.replace(/\.+$/u, "")}. It judges the merge again at each read.` : `Owlery asked for no merge at its last read of the pull request, since ${since}. It judges the merge again at its next read.`;
}

/** Why Owlery does not merge a pull request the person gave it the merge of where the clone holds no branch of the work item's name, and whose the merge is meanwhile. How the work item has its branch again is the sentence of the work item itself (`renamed-branch.ts#branchGoneSays`), which knows what git's log tells of it. */
export function branchGoneSays(branch: string | null): string {
  return `The clone holds no branch ${branch ?? "of the work item"}, where Owlery reads the work it merges, so it does not merge the pull request. Owlery judges the merge again once the work item has its branch again, and until then merging the pull request on GitHub is left to you.`;
}

/** Why Owlery does not merge a pull request the person gave it the merge of where the branch's last commit holds no directory whose `routing.md` names the branch, or more than one, `naming` being the ones it holds, and what ends that. */
export function headUnplacedSays(branch: string, naming: readonly string[]): string {
  if (naming.length > 0) return `The branch's last commit holds ${String(naming.length)} directories that name the branch ${branch} in their routing.md, ${naming.join(", ")}, so Owlery cannot tell which holds this work item's records and does not merge the pull request. Take the branch out of the routing.md of the others in a commit on the branch, and Owlery judges the merge again.`;
  return `The branch's last commit holds no directory of the work item's records, since no routing.md under ${THREADS} names the branch ${branch} there, so Owlery reads neither its route nor its inspection and does not merge the pull request. Bring the directory back, or the name of the branch into its routing.md, in a commit on the branch, and Owlery judges the merge again.`;
}

/** Why Owlery does not merge a pull request the person gave it the merge of where the routing at the branch's last commit gives that merge to another party, `rows` being its rows, or null where they do not read, and what ends that. */
export function routedElsewhereSays(rows: { merge: string; destination: string } | null): string {
  const holds = rows === null ? "does not read as a routing" : rows.destination === OPEN_PULL_REQUEST ? `answers Merge with "${rows.merge}"` : `answers Destination with "${rows.destination}"`;
  return `You gave Owlery the merge of this work item, and the routing.md the branch's last commit holds ${holds}, so Owlery does not merge the pull request. Choose the route again with "Route…" in the work item's menu, and Owlery writes it into that file, or merge the pull request yourself.`;
}

/** The sentence the lists carry while the work item's chain runs. */
export const CHAIN_WAIT_SAYS = "Owlery's merge of the pull request waits for the work item's chain, which runs now. Owlery judges the merge once the chain has ended or stopped.";

/** The sentence the lists carry while the person's change of the route waits for its commit and no try of that commit has failed, or a session holds it, which ends by itself. */
export const ROUTE_WAIT_SAYS = "Owlery's merge of the pull request waits for the commit of your change of the work item's route. Owlery makes that commit itself, and then judges the merge.";

/** A commit that Owlery owes the work item, that the merge waits for, and whose last try was refused: `of` tells it from another such commit and holds nothing that differs at each try, `what` names it inside a sentence, `why` is git's or Owlery's reason as the lists carry it (`WordOwed.why`), and `lapses` stands where a word of the person's is in no commit, this one's or another that waits beside it, which a merge on GitHub would go out without: true where the sentence says that the refused commit takes the cleared inspection from the head (`chain/says.ts#waitingWords`), and false where the commit leaves it standing, or is one of the branch's name or of the route, whose sentence says nothing of the inspection (`chain/says.ts#COMMIT_LAPSES`). */
export interface RefusedCommit {
  of: string;
  what: string;
  why: string;
  lapses?: boolean;
}

/** The refused commit of the person's change of the route to `route`, `word` being whether a mark of a step or a reversal of theirs waits for a commit too. */
export const routeCommit = (route: string, why: string, word: boolean): RefusedCommit => ({ of: `route ${route}`, what: "your change of the work item's route", why, ...(word ? { lapses: false } : {}) });

/**
 * The refused commit of what `daemon-word.ts` commits, or null where the merge
 * waits for nothing of it: of the branch's new name, `renamed`, without which
 * the head holds no inspection of the work item, and which leaves out no word
 * of the person's that waits beside it (`RefusedCommit.lapses`); or of the
 * person's words that the merge waits for the commit of (`counted`, as
 * `daemon-word.ts#WordSubject.refusedOf` counts them) and that wait for one
 * still (`words`), by the first of them. The merge waits for no commit of an answer to a question.
 */
export function wordsRefused(why: string, renamed: string | null, words: { reversed: readonly number[]; taken: readonly number[] }, counted: RecordHold | undefined): RefusedCommit | null {
  if (renamed !== null) return { of: `branch ${renamed}`, what: `the branch's new name ${renamed} in its routing.md`, why, ...(words.reversed.length + words.taken.length === 0 ? {} : { lapses: false }) };
  const [reversed, marked] = [words.reversed.length === 0 ? 0 : (counted?.reversed ?? 0), words.taken.length === 0 ? 0 : (counted?.marked ?? 0)];
  const waits = waitingWords({ reversed, marked });
  return waits === null ? null : { of: reversed > 0 ? `decision ${String(words.reversed[0])}` : `step ${String(words.taken[0])}`, ...waits, why };
}

/** The sentence the lists carry of such a commit, and what ends that. Where a word of the person's is in no commit, it offers no merge on GitHub, which would go out without that word, and `lapses` adds what the refused commit costs. */
export function commitRefusedSays({ what, why, lapses }: Omit<RefusedCommit, "of">): string {
  return `Owlery's merge of the pull request waits for the commit of ${what}, which was not made: ${why.replace(/\.+$/u, "")}. Put that right and Owlery, which tries the commit again by itself, judges the merge once it stands${lapses === undefined ? ", or merge the pull request on GitHub yourself." : lapses ? `. ${COMMIT_LAPSES}` : "."}`;
}

/** The sentence the lists carry where the store holds none, as between the chain's pull request stage and the read after it, or once the person ended the hold on the work item's record. */
export const NEXT_READ_SAYS = "Owlery judges the merge of the pull request at its next read.";

/**
 * A work item's pull request as the lists carry it, `shown` being the one the
 * store holds (`heavy-reads.ts#holdShown`): where the person gave Owlery the
 * merge of an open one and the work item's chain runs, or the change of its
 * route waits for its commit, it says that wait in `held` in place of the
 * stored sentence, and leaves `personHold` out, since the wait ends by itself
 * and the read after it judges the merge anew. The store keeps both. Where
 * the last try of a commit the merge waits for was refused, `refused`, the
 * hold is the person's, `commit`, with the reason, and a hold of the person's
 * that the store holds goes before it: any, where a commit of their words or
 * of the branch's new name was refused, since the merge was judged beside
 * that, and under a change of the route `folder` and `branch` alone, where no
 * commit is tried, since that change takes the place of what the rest was
 * judged by. Where the store holds no sentence and no failed read either, it
 * says that the next read judges the merge.
 */
export function waitShown(shown: PullRequest | null, item: WatchedItem & { chain: { state: string } | null; routeChange: unknown }, refused: RefusedCommit | null): PullRequest | null {
  if (shown?.state !== "open" || item.archivedAt !== null || !mergeChosen(item)) return shown;
  // The stored state turns with the lists that carry it, as the daemon's own set of the chains that run does not.
  const wait = mergeWait({ chainRuns: item.chain?.state === "running", routeChange: item.routeChange !== null, whyNoRun: null });
  const { personHold, unreadSince: _, ...rest } = shown;
  if (wait === "chain") return { ...rest, held: CHAIN_WAIT_SAYS };
  const before = wait === "route" ? personHold === "folder" || personHold === "branch" : personHold !== undefined;
  if (before) return shown;
  if (refused !== null) return { ...rest, held: commitRefusedSays(refused), personHold: "commit", refusedCommit: refused.of, heldForPerson: true };
  if (wait === "route") return { ...rest, held: ROUTE_WAIT_SAYS };
  return shown.held == null && shown.failure === null && shown.rewriteFailure === undefined ? { ...shown, held: NEXT_READ_SAYS } : shown;
}
