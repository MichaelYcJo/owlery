// The words of what came back from a work item's pull request on its way
// back (#72, `frame/design.md` H4, W6 to W8 and W11), from the values the
// daemon sends (`WorkItem.cameBack`): who or what came back, where the way
// back stands, whether a lapse is the one the person's hand made, and whether
// the way back ended between two lists. A line (`line.ts#lineText`), a
// notification (`notifications.ts`) and the summary (`summary.ts`) say them.
// The author of a comment event is named here too, since a comment is what
// came back. Like every module of this folder, it draws nothing.
import type { CameBackEvent } from "../../shared/protocol-back-records";
import type { CameBack, LineWhy, WorkItem } from "../../shared/protocol-work-item";
import { INSPECTION_LAPSED } from "./inspection-words";

/** The author of a comment event as the window names it: the login, or "A deleted account" where GitHub gives none. */
export function writerOf(author: string | null): string {
  return author ?? "A deleted account";
}

/** What a line says of a way back whose inspection cleared again, where its line comes from a cleared inspection. */
export const CLEARED_AGAIN = "Cleared again";

/** What a line says of a way back whose chain runs and whose newest stage ended, before the next starts. */
export const BETWEEN_STAGES = "Between stages";

/** What a line says of a way back whose new head was pushed and whose pull request's checks run on it. */
export const CHECKS_ON_NEW_HEAD = "Checks running on the new head";

/** What a line says of a way back whose inspection lapsed and whose batch waits for its pass, as where a pane's chain is owed it. */
export const BATCH_WAITS = `${INSPECTION_LAPSED}, the batch waits for its pass`;

/** One event of what came back by its name: "Check" and the check's name, or the author and "'s comment", at the start of a sentence, and with "check" and "a deleted account" in lower case inside one. */
function eventNamed(event: CameBackEvent, opens: boolean): string {
  if (event.kind === "check") return `${opens ? "Check" : "check"} ${event.name ?? ""}`;
  const writer = event.name === null && !opens ? "a deleted account" : writerOf(event.name);
  return `${writer}'s comment`;
}

/** What came back: the first event by its name, "came back", and how many more came, as in "Check records came back (and 2 more)". `opens` is false where the words stand inside a sentence. */
export function cameBackSays(cameBack: CameBack, opens = true): string {
  const [first] = cameBack.events;
  const more = cameBack.events.length - 1;
  return `${first === undefined ? "" : eventNamed(first, opens)} came back${more > 0 ? ` (and ${String(more)} more)` : ""}`;
}

/** The text of a line's second row on a way back: what came back (`cameBackSays`), then where the way stands in the words its row gives, as in "Check records came back · Proofer, round 2". */
export function wayBackLine(cameBack: CameBack, stands: string): string {
  return `${cameBackSays(cameBack)} · ${stands}`;
}

/** Whether the work item's inspection lapsed on a way back the person's hand started: it lapsed and what came back stands with no cleared commit (#72, W7). No notification is raised for such a lapse, and the summary does not count it as a lapse. */
export function handMadeLapse(workItem: Pick<WorkItem, "inspection" | "cameBack">): boolean {
  // A null or absent `cameBack` gives `undefined` here, so only what came back with no cleared commit reads as the hand's lapse.
  return workItem.inspection?.state === "lapsed" && workItem.cameBack?.cleared === null;
}

/** The rows of the rule of a line's state that a way back ends on: its inspection cleared, whether or not its merge waits for a release that closes, and an open pull request whose checks passed (`line-state.ts#lineState`, rows 20 to 22). */
const ENDS_ON: readonly string[] = ["release", "cleared", "pull-request"] satisfies LineWhy[];

/** Whether a work item's way back ends in it: what came back names a cleared commit and the row of its line is one `ENDS_ON` names. */
function ended(workItem: Pick<WorkItem, "cameBack">, why: string | null): boolean {
  return typeof workItem.cameBack?.cleared === "string" && why !== null && ENDS_ON.includes(why);
}

/**
 * Whether a work item's way back ended between two lists of the window: it
 * ends in `workItem`, whose line comes from the row `why`, and did not in
 * `before`, the same work item in the earlier lists with the row `beforeWhy`,
 * or ended there at another cleared commit. None where the earlier lists did
 * not hold the work item, or held it with no reading of its branch, as at
 * the window's start or the daemon's, since nothing then says when it ended
 * (#72, W7).
 */
export function wayBackEnds(before: Pick<WorkItem, "cameBack" | "inspection"> | undefined, beforeWhy: string | null, workItem: Pick<WorkItem, "cameBack">, why: string | null): boolean {
  if (before === undefined || before.inspection === undefined || !ended(workItem, why)) return false;
  return !ended(before, beforeWhy) || before.cameBack?.cleared !== workItem.cameBack?.cleared;
}

/** What the notification of a way back's end says: that the inspection cleared again, and what came back, as in "Inspection cleared again after check records came back (and 1 more)". */
export function clearedAgainSays(cameBack: CameBack): string {
  return `Inspection cleared again after ${cameBackSays(cameBack, false)}`;
}
