// What a person is told where a merge they gave Owlery is left to them
// (`protocol-github.ts#PullRequest.personHold`, #1641's M11 and M12, H1 of
// #2016): the words their work item's line says, and the one notification
// that says them too, which also tells of a request for changes that a bot
// wrote, since nothing else tells of that one. Both read the daemon's lists
// alone, so whichever process holds two lists of the daemon can run them.
// Like every module of this folder, it draws nothing.
import { changesSays } from "./changes-requested";
import type { Decision } from "./protocol-decisions";
import type { PersonHold, PullRequest } from "./protocol-github";
import { heavyUnread, refusedLines } from "./heavy-decision";
import { holdingStep } from "./finding-step";
import type { WorkItem } from "./protocol-work-item";
import { pullRequestOf } from "./work-item-reads";

/** What stands between the hold that the last read to come through left and the sentence of a later read that failed (`daemon/pull-request-watch.ts#withFailedRead`). */
export const LAST_READ_FAILED = " Owlery's last read of what the merge needs failed, so this is from the read before it: ";

/** The hold's own sentence, without that of a later read that failed, which says nothing of the hold. */
export const heldBefore = (held: string): string => held.split(LAST_READ_FAILED, 1)[0] ?? held;

/** Whether the person reversed the decision and nothing has answered that. */
const isReversed = ({ state }: Pick<Decision, "state">): boolean => state === "reversed";

/** What a hold of the person's says and how it is told: the line's words; whether it stands whatever the head is, so a push tells nobody again; and what tells two holds of the kind apart, for a kind that can hold for more than one thing. */
interface Told {
  says: string;
  standing: boolean;
  apart?: (workItem: WorkItem, held: string | null) => string | number | null;
}

/**
 * Each hold of the person's this build knows. For a merge GitHub did not make,
 * the sentence, which says why, tells two apart, so a second call that GitHub
 * refuses for another reason is another. For one that waits for a read it is
 * the first heavy decision unread, by its id, so a decision made after the
 * person read the earlier ones is another, and one that joins an unread one is
 * not; for one that waits for a step it is the first step left, and for one on
 * a reversal no fix pass answered the first decision that stands reversed, the
 * same way. For one that waits for the record to be mended it is the reason of the
 * first line that was not read, since a line's number moves with every block
 * above it, and the hold's sentence where the worktree's record has no such
 * line, as where the branch's head alone holds what holds it. For a check the
 * merge needs it is the sentence too, which names the check or the workflow
 * and says how it stands. For an hour of failed reads it is the hour, by its
 * first failed read. For a commit that was refused it is which commit that is,
 * by what it holds first, and not the reason, since a hook's words can hold a
 * time or a count that each try gives anew. For a bring-up whose start was
 * refused it is when the work item's chain last took its state, since a start
 * that goes through ends the hold and gives the chain another, and nothing
 * less does: so one such hold is told once, whatever the head, the base's tip
 * and the reason do meanwhile, and the next after a start is told again.
 */
const HOLDS: Readonly<Record<PersonHold, Told>> = {
  call: { says: "GitHub did not merge the pull request", standing: false, apart: (_, held) => (held === null ? null : heldBefore(held)) },
  base: { says: "The merge of the base is yours", standing: false },
  read: { says: "A heavy decision waits for your read before the merge", standing: false, apart: ({ decisions }) => decisions.find(heavyUnread)?.id ?? null },
  record: { says: "The merge waits for you to put the work item's records right", standing: false, apart: ({ unread }, held) => refusedLines(unread)[0]?.why ?? (held === null ? null : heldBefore(held)) },
  reversal: { says: "No fix pass answered your reversal, so the merge waits for you", standing: true, apart: ({ decisions }) => decisions.find(isReversed)?.id ?? null },
  step: { says: "A step left for you holds the merge", standing: true, apart: ({ steps }) => steps?.find(holdingStep)?.id ?? null },
  into: { says: "Owlery does not merge into the pull request's base", standing: true },
  draft: { says: "The pull request is a draft, so its merge waits for you", standing: true },
  local: { says: "Owlery cannot follow the pull request's base on GitHub", standing: true },
  method: { says: "GitHub allows no merge method on the base", standing: true },
  folder: { says: "The work item's worktree is gone, so the merge is yours", standing: true },
  branch: { says: "The work item's branch is gone, so the merge is yours", standing: true },
  head: { says: "The pull request is not at the branch's commit", standing: false },
  several: { says: "The branch has more than one open pull request", standing: true },
  check: { says: "A check the merge needs waits for you", standing: false, apart: (_, held) => (held === null ? null : heldBefore(held)) },
  body: { says: "Owlery cannot write the inspection into the pull request's body", standing: true },
  start: { says: "Bringing the branch up to its base waits for you", standing: true, apart: ({ chain }) => chain?.since ?? null },
  queue: { says: "GitHub's merge queue let the pull request go", standing: false },
  commit: { says: "A commit the merge waits for was refused", standing: true, apart: ({ pullRequest }) => pullRequest?.refusedCommit ?? null },
  route: { says: "The route takes no inspection, so the merge is yours", standing: true },
  unread: { says: "For an hour Owlery could not read what the merge needs", standing: true, apart: ({ pullRequest }) => pullRequest?.unreadSince ?? null },
};

/** Whether a value is a hold of the person's this build knows, which a store or a daemon of a later build may not give. */
export function isPersonHold(value: unknown): value is PersonHold {
  return typeof value === "string" && Object.hasOwn(HOLDS, value);
}

/** What a line says of the merge left to the person, which its notification says too, or null where the pull request leaves none, or one for a reason only a daemon of a later build knows. */
export function mergeLeftSays(pullRequest: PullRequest | null): string | null {
  const hold = pullRequest?.state === "open" ? pullRequest.personHold : undefined;
  return isPersonHold(hold) ? HOLDS[hold].says : null;
}

/** The newest request for changes a bot wrote among the requests that hold the merge (`PullRequest.changesHold`), by GitHub's id of the review, or null where the pull request's events hold none, as before their first read. A person's is told as writing (`notices.ts#pullRequestNotifications`). */
function botRequest({ state, changesHold = [], comments = [] }: PullRequest): number | null {
  if (state !== "open") return null;
  const ids = comments.flatMap(({ kind, bot, review, author, id }) => (kind === "review" && bot && review === "changes-requested" && changesHold.includes(author) ? [id] : []));
  return ids.length === 0 ? null : Math.max(...ids);
}

/** A hold a person is told of: what it says; `key`, which tells it from another, whenever it is found; and `kind`, which lists one after the other hold for as long as it only goes on. */
interface Refusal {
  says: string;
  key: string;
  kind: string;
}

/**
 * The hold a person is told of that stands on the work item's merge, or null
 * where none does: the hold left to them (`mergeLeftSays`), or the request for
 * changes of a bot that holds it (`botRequest`). A hold is told apart by the
 * pull request's address, its head, but for a hold that stands whatever the
 * head is, its kind and what tells two of the kind apart (`HOLDS`).
 */
function refusalOf(workItem: WorkItem | undefined): Refusal | null {
  const pullRequest = workItem === undefined ? null : pullRequestOf(workItem);
  if (workItem === undefined || pullRequest === null) return null;
  const { url, head, personHold, held, changesHold } = pullRequest;
  const asked = botRequest(pullRequest);
  if (asked !== null) {
    const key = JSON.stringify([url, null, "changes", asked]);
    return { says: changesSays(changesHold ?? []), key, kind: key };
  }
  const says = mergeLeftSays(pullRequest);
  if (says === null || personHold === undefined) return null;
  const { standing, apart } = HOLDS[personHold];
  const at = [url, standing ? null : head, personHold];
  return { says, key: JSON.stringify([...at, apart?.(workItem, held ?? null) ?? null]), kind: JSON.stringify(at) };
}

/** The decisions, the steps and the lines not read of a work item that tell its hold apart from another (`HOLDS`), for a caller that keeps no more of its record between two lists (`notices.ts#keptLists`), so the hold reads as the same one from what it kept. */
export function tellsApart({ decisions, steps, unread }: Pick<WorkItem, "decisions" | "steps" | "unread">): Pick<WorkItem, "decisions" | "steps" | "unread"> {
  return { decisions: [...decisions.filter(heavyUnread).slice(0, 1), ...decisions.filter(isReversed).slice(0, 1)], steps: (steps ?? []).filter(holdingStep).slice(0, 1), unread: refusedLines(unread).slice(0, 1) };
}

/**
 * The notifications for the merges left to the person since the lists were
 * `before`: one for each of `workItems` whose merge a hold they are told of
 * stands on now (`refusalOf`), and that `before`, the work items and the
 * archived ones those lists held, did not hold already. It is titled with the
 * work item's title and says its line's words.
 * None is given for a hold `told` holds, which has been told: a read that
 * finds a check running again, or a release that closes, takes the hold away
 * and a later read sets it again, and that is no second refusal. None is
 * given for a work item whose notifications are muted, nor for `inFront`,
 * the work item whose view is in front of a focused window. An archived work
 * item is not among `workItems`, so none is given for one.
 *
 * `told` is the last hold found for each work item, by its id, which the
 * caller keeps across the lists: the call notes each it finds, a muted work
 * item's, the one in front's and one `before` holds among them. The daemon
 * keeps each across its own starts too, once it was told
 * (`daemon/daemon-notices.ts`), so whatever a hold is judged by, one that a
 * daemon loses at its start and finds again is known by the same key.
 */
export function mergeLeftNotifications(before: readonly WorkItem[], workItems: readonly WorkItem[], inFront: number | undefined, told: Map<number, string>): { workItemId: number; title: string; body: string }[] {
  return workItems.flatMap((workItem) => {
    const stood = refusalOf(before.find(({ id }) => id === workItem.id));
    if (stood !== null) told.set(workItem.id, stood.key);
    const refusal = refusalOf(workItem);
    if (refusal === null) return [];
    const known = told.get(workItem.id) === refusal.key || stood?.kind === refusal.kind;
    told.set(workItem.id, refusal.key);
    return known || workItem.muted || workItem.id === inFront ? [] : [{ workItemId: workItem.id, title: workItem.title, body: refusal.says }];
  });
}
