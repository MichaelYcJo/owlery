// What the merge the person gave Owlery waits for where the daemon knows it
// without a read of GitHub (*Scope* item 2 of #2016, #996): the work item's
// chain, the commit of the person's change of its route, and whatever keeps
// anything from starting in the work item. The watch asks no merge while one
// of these stands (`daemon-pull-request.ts#PullRequestSubject.mergeRead`), and the lists say the first
// two in place of the sentence the watch stored (`waitShown`), since the watch
// reads no pull request while the chain runs and either can begin between two
// reads. The sentences of a merge the read cannot judge stand here too, since
// the branch, its records or the route the person chose are not where Owlery
// reads them.
import type { PullRequest } from "../shared/protocol-github";
import type { WordOwed } from "../shared/protocol-work-item";
import { OPEN_PULL_REQUEST } from "./chain/pull-request";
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

/** The sentence the lists carry where the last try of that commit was refused, `why` being git's or Owlery's reason as the lists carry it (`WorkItem.routeOwed`), and what ends that. */
export function routeRefusedSays(why: string): string {
  return `Owlery's merge of the pull request waits for the commit of your change of the work item's route, which was not made: ${why.replace(/\.+$/u, "")}. Put that right and Owlery, which tries the commit again by itself, judges the merge once it stands, or merge the pull request on GitHub yourself.`;
}

/** The sentence the lists carry where the store holds none, as between the chain's pull request stage and the read after it, or once the person ended the hold on the work item's record. */
export const NEXT_READ_SAYS = "Owlery judges the merge of the pull request at its next read.";

/**
 * A work item's pull request as the lists carry it, `shown` being the one the
 * store holds (`heavy-reads.ts#holdShown`): where the person gave Owlery the
 * merge of an open one and the work item's chain runs, or the change of its
 * route waits for its commit, it says that wait in `held` in place of the
 * stored sentence, and leaves `personHold` out, since the wait ends by itself
 * and the read after it judges the merge anew. The store keeps both. Two
 * states of such a change do not end by themselves. Where the worktree's
 * folder or the branch is gone, no commit is tried, and the stored hold that
 * says so stands. Where the last try was refused (`routeOwed`), the hold is
 * the person's, `route`, with the reason. Where the
 * store holds no sentence and no failed read either, it says that the next
 * read judges the merge.
 */
export function waitShown(shown: PullRequest | null, item: WatchedItem & { chain: { state: string } | null; routeChange: unknown }, routeOwed: WordOwed | null): PullRequest | null {
  if (shown?.state !== "open" || item.archivedAt !== null || !mergeChosen(item)) return shown;
  // The stored state turns with the lists that carry it, as the daemon's own set of the chains that run does not.
  const wait = mergeWait({ chainRuns: item.chain?.state === "running", routeChange: item.routeChange !== null, whyNoRun: null });
  if (wait === "route" && (shown.personHold === "folder" || shown.personHold === "branch")) return shown;
  if (wait === null) return shown.held == null && shown.failure === null && shown.rewriteFailure === undefined ? { ...shown, held: NEXT_READ_SAYS } : shown;
  const { personHold: _, unreadSince: __, ...rest } = shown;
  if (wait === "route" && routeOwed?.waits === "retry") return { ...rest, held: routeRefusedSays(routeOwed.why), personHold: "route", heldForPerson: true };
  return { ...rest, held: wait === "chain" ? CHAIN_WAIT_SAYS : ROUTE_WAIT_SAYS };
}
