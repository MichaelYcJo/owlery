// What became of a merge a person gave Owlery, once its call of `gh pr merge`
// has ended (#1641's `frame/design.md` M1 to M4 and M7): a read of the pull
// request after the call says it, whatever `gh` answered, since a call that
// passed its time limit may have merged the pull request and one that ended
// well may have left it open, as where a merge queue takes it. The watch's
// merge (`daemon-pull-request.ts#PullRequestSubject`) and the merges of a
// release's close (`release-merge.ts#delegatedMerge`) both take the judgment
// here and its sentences. The judgment calls nothing but the read it is given,
// stores nothing and reads no clock.
import type { PersonHold, PullRequest } from "../shared/protocol-github";
import type { Viewed } from "./github";
import type { RequiredCheck } from "./merge-method";

/** How one call of `gh pr merge` ended, with what the judgment of it reads: the head it named, the base it merges into, the status checks the base's rules require as the merge's turn read them, and why it did not end well, or null where it ended with 0. */
export interface MergeCall {
  head: string;
  base: string;
  required: readonly RequiredCheck[];
  failed: string | null;
}

/** The hold of a call no read has found merged, whether it waits for the person (`PullRequest.personHold`), and `took` only where GitHub took the merge, so each later read asks whether GitHub still has it in hand (`merge-queue.ts`). */
export interface OpenAfter {
  held: string;
  personHold?: Extract<PersonHold, "call" | "queue">;
  took?: true;
}

/** What a read after a call found: the pull request merged or closed, as that read gave it; still open, with its hold; or nothing, with the hold that says so, where the read failed. */
export type MergeBecame = { is: "merged"; after: Viewed } | { is: "closed"; after: Viewed } | ({ is: "open" } & OpenAfter) | ({ is: "unread" } & OpenAfter);

/** What the hold of a work item's merge that GitHub did not make ends with: when Owlery asks again, and the person's own way before that. */
export const WATCH_ASKS_AGAIN = `Owlery asks again once the head or the checks change, and "Merge" in the work item's view asks at once.`;

/** What the hold of a release's merge that GitHub did not make ends with: the close asks again by itself, since a release's row holds no "Merge". */
export const CLOSE_ASKS_AGAIN = "Owlery asks again at each read of the release's close.";

/** What the hold of a work item's merge that waits for the end of another ends with (`merge-turns.ts#unreadSays`): the person's own way, which that wait does not hold. */
export const PRESS_ASKS = `"Merge" in the work item's view asks at once.`;

/** The hold of a merge GitHub took and holds the pull request open for, which is no wait for the person. */
export const TOOK_SAYS = "GitHub took Owlery's merge and holds the pull request open, as where a merge queue merges it later, so Owlery asks no second merge at this head and these checks.";

/** The hold of a merge GitHub took and let go, a work item's or a release's, which is the person's. It names no "Merge" of the work item's view, since that press takes a merge GitHub only queues for one it made. */
export const LET_GO_SAYS = "GitHub took Owlery's merge, and the pull request is open now in no merge queue and not set to merge by itself, so the merge is left to you. Put it back in the queue or merge it on GitHub. Owlery asks again by itself only once the head or the checks change.";

/** What the hold of a merge Owlery asked for says while no read since tells what became of it, in that read's sentence and in the one after an hour of failed reads. */
export const UNKNOWN_SAYS = "Owlery does not know whether GitHub merged the pull request";

/** What the hour of failed reads says of such a merge where the pull request itself was read, and open, and another read failed. */
export const ASKED_OPEN_SAYS = "Owlery asked GitHub to merge the pull request, which its last read found still open";

/** Whether a stored hold, or the reason of a read that failed, follows a merge Owlery asked for that GitHub may have made since: one GitHub took, one no read tells the end of, or one found open within an hour of failed reads. */
export const askedBefore = (held: string): boolean => held.startsWith(TOOK_SAYS) || held.includes(UNKNOWN_SAYS) || held.includes(ASKED_OPEN_SAYS);

/** The first line of a thrown value, with no full stop at its end. */
export const failedLine = (error: unknown): string => (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");

/** The head and the checks a merge is asked at, as a key: the watch asks a merge that left the pull request open again only once they change, and a release's close asks none again at them after GitHub took one. */
export const asksAt = (head: string, viewed: Pick<PullRequest, "list" | "listCount">): string => JSON.stringify([head, viewed.list, viewed.listCount]);

/** That key of a pull request the store holds, whose merge GitHub took: GitHub's own list, without the workflow runs that stand in the stored one (`run-checks.ts`). A merge is asked only where every check GitHub lists passed, so each check there that runs or failed is such a run. */
export function askedAt({ head, list, listCount }: Pick<PullRequest, "head" | "list" | "listCount">): string {
  const own = list.filter(({ state }) => state !== "pending" && state !== "failed");
  return asksAt(head, { list: own, listCount: listCount - (list.length - own.length) });
}

/** Names in backticks, one after the other. */
const named = (checks: readonly RequiredCheck[]): string => [...new Set(checks.map(({ context }) => `\`${context}\``))].join(", ");

/**
 * What the reads show of the checks the base's rules require, as one sentence,
 * or null where they show nothing: each required check that the pull request's
 * checks at the call's head hold no passed, skipped or neutral run of; and
 * where none is missing so, each that a rule counts from one app alone, since
 * the read of the checks does not say which app a run came from. That one
 * stands beside any refusal, one for another reason among them, so it claims
 * no more than that it may be a reason. `after` is a read at the call's own
 * head, as a read at another shows nothing of the call's, and a list that GitHub's count
 * passes may leave a passed run out, so a check it does not hold is not
 * called missing.
 */
function requiredSays({ base, required }: MergeCall, after: Pick<Viewed, "list" | "listCount">): string | null {
  if (required.length === 0) return null;
  const lets = new Set(after.list.filter(({ state }) => state === "passed" || state === "skipped" || state === "neutral").map(({ name }) => name));
  const missing = required.filter(({ context }) => !lets.has(context));
  if (missing.length > 0) return after.listCount > after.list.length ? null : `The rules on ${base} require ${named(missing)}, of which GitHub lists no passed run at the head.`;
  const ofApp = required.filter(({ app }) => app !== null);
  return ofApp.length === 0 ? null : `The rules on ${base} count ${named(ofApp)} from one GitHub App alone, and Owlery's read does not say which app a run came from, so that may be a reason.`;
}

/** The hold of a pull request that a read after the call reads open (M2, M3 and M7): where the call ended with 0, that GitHub took it, which is no wait for the person while GitHub has it in hand; and otherwise `gh`'s line, what the reads show of the required checks, and `again`, when it is asked again. Where that read shows another head than the call named, GitHub refused a head that is no longer there, which the next read judges by itself: the hold says so in place of `again`, and is no wait for the person. */
export function openAfter(call: MergeCall, after: Pick<Viewed, "head" | "list" | "listCount">, again: string): OpenAfter {
  if (call.failed === null) return { held: TOOK_SAYS, took: true };
  const failed = `Owlery's merge did not go through: ${call.failed}.`;
  if (after.head !== call.head) return { held: `${failed} The pull request's head is no longer the one Owlery asked to merge, and Owlery judges the one it has now at its next read.` };
  return { held: [failed, requiredSays(call, after), again].filter((each) => each !== null).join(" "), personHold: "call" };
}

/** What became of the call, from the read of the pull request after it, which `read` makes. A read that throws gives the sentence that Owlery does not know. */
export async function mergeBecame(read: () => Promise<Viewed>, call: MergeCall, again: string): Promise<MergeBecame> {
  let after: Viewed;
  try {
    after = await read();
  } catch (error) {
    return { is: "unread", held: `${UNKNOWN_SAYS}, since its read after the merge failed, and reads it again: ${failedLine(error)}.` };
  }
  return after.state === "open" ? { is: "open", ...openAfter(call, after, again) } : after.state === "merged" ? { is: "merged", after } : { is: "closed", after };
}

/** One call kept of a pull request that declares no work item: the head and the checks it was asked at, whether it ended with 0, the sentence of its unread end, or null once a read of the pull request has answered, and whether the last read of the queue that answered found the merge let go. */
interface KeptCall {
  asks: string;
  took: boolean;
  unread: string | null;
  letGo?: boolean;
}

/** The last call of each merge of a release's close, by the pull request's address, in memory alone, so a pull request GitHub took a merge of is asked no second one at the same head and checks, whether GitHub still has it in hand or let it go, and an end no read has given is said until one does. The watch keeps its own by the work item (`pull-request-watch.ts#MergeAsk`). */
export class MergeCalls {
  private readonly calls = new Map<string, KeptCall>();

  /** Keeps a call whose read after found the pull request open, or did not answer (`unread`). */
  keep(url: string, call: KeptCall): void {
    this.calls.set(url, call);
  }

  /** Notes that a read of the pull request answered. */
  answered(url: string): void {
    const call = this.calls.get(url);
    if (call !== undefined) call.unread = null;
  }

  /** The sentence of a call whose end no read has given, or null. */
  unread(url: string | undefined): string | null {
    return url === undefined ? null : (this.calls.get(url)?.unread ?? null);
  }

  /** Whether GitHub may have merged the pull request, or may merge it yet, on a call of Owlery's: no read has said what became of the call, or GitHub took it and no read found it let go. */
  mayMerge(url: string): boolean {
    const call = this.calls.get(url);
    return call !== undefined && (call.unread !== null || (call.took && call.letGo !== true));
  }

  /** Whether GitHub took a merge of the pull request at the head and the checks `asks` names (`asksAt`). */
  took(url: string, asks: string): boolean {
    const call = this.calls.get(url);
    return call?.took === true && call.asks === asks;
  }

  /** Takes what a read of the queue said of a merge GitHub took (`merge-queue.ts#QueueRead`), and gives whether GitHub let it go: as the last read that answered found it, where this one did not. */
  letGo(url: string, read: "holds" | "let-go" | "unread"): boolean {
    const call = this.calls.get(url);
    if (call !== undefined && read !== "unread") call.letGo = read === "let-go";
    return call?.letGo === true;
  }
}
