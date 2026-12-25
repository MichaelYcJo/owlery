// What a person is told where a merge they gave Owlery is left to them
// (`protocol-github.ts#PullRequest.personHold`, #1641's M11 and M12): the
// words their work item's line says, and the one notification that says them
// too. Both read the daemon's lists alone, so whichever process holds two
// lists of the daemon can run them. Like every module of this folder, it
// draws nothing.
import type { PersonHold, PullRequest } from "./protocol-github";
import type { WorkItem } from "./protocol-work-item";
import { pullRequestOf } from "./work-item-reads";

const SAYS: Readonly<Record<PersonHold, string>> = { call: "GitHub did not merge the pull request", base: "The merge of the base is yours" };

/** What a line says of the merge left to the person, which its notification says too, or null where the pull request leaves none, or one for a reason only a daemon of a later build knows. */
export function mergeLeftSays(pullRequest: PullRequest | null): string | null {
  const hold = pullRequest?.state === "open" ? pullRequest.personHold : undefined;
  return hold !== undefined && Object.hasOwn(SAYS, hold) ? SAYS[hold] : null;
}

/** Which refusal left the merge to the person, as text, or null where the pull request leaves none: the pull request's address, its head and the hold, and for a merge GitHub did not make also the sentence, which says why, so a second call at one head that GitHub refuses for another reason is another refusal. */
function refusalOf(pullRequest: PullRequest | null): string | null {
  if (pullRequest === null || mergeLeftSays(pullRequest) === null) return null;
  const { url, head, personHold, held } = pullRequest;
  return JSON.stringify([url, head, personHold, personHold === "call" ? (held ?? null) : null]);
}

/**
 * The notifications for the merges left to the person since the lists were
 * `before`: one for each of `workItems` whose pull request leaves its merge
 * to the person now, and that `before`, the work items and the archived ones
 * those lists held, did not hold with the same `personHold` at the same
 * head. It is titled with the work item's title and says its line's words
 * (`mergeLeftSays`).
 * None is given for a refusal `told` holds, which has been told: a read that
 * finds a check running again, or a release that closes, takes the hold away
 * and a later read sets it again, and that is no second refusal. None is
 * given for a work item whose notifications are muted, nor for `inFront`,
 * the work item whose view is in front of a focused window. An archived work
 * item is not among `workItems`, so none is given for one.
 *
 * `told` is the last refusal found for each work item, by its id, which the
 * caller keeps across the lists: the call notes each it finds, a muted work
 * item's, the one in front's and one `before` holds among them.
 */
export function mergeLeftNotifications(before: readonly WorkItem[], workItems: readonly WorkItem[], inFront: number | undefined, told: Map<number, string>): { workItemId: number; title: string; body: string }[] {
  return workItems.flatMap((workItem) => {
    const earlier = before.find(({ id }) => id === workItem.id);
    const was = earlier ? pullRequestOf(earlier) : null;
    const stood = refusalOf(was);
    if (stood !== null) told.set(workItem.id, stood);
    const pullRequest = pullRequestOf(workItem);
    const body = mergeLeftSays(pullRequest);
    const refusal = refusalOf(pullRequest);
    if (body === null || refusal === null) return [];
    const known = told.get(workItem.id) === refusal || (stood !== null && was?.personHold === pullRequest?.personHold && was?.head === pullRequest?.head);
    told.set(workItem.id, refusal);
    return known || workItem.muted || workItem.id === inFront ? [] : [{ workItemId: workItem.id, title: workItem.title, body }];
  });
}
