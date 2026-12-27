// The wait of a work item's chain for its request or for the work its build
// is built after, apart from the page that draws it: whether the place at a
// view's foot stands and what it says, and what the dialog of "Start
// without…" lists, says and sends. The rows the dialog draws are the rows
// whose issues it sends, and a list the daemon sends while it stands open
// changes them (`withoutRows`), so the person never sends an issue they did
// not read. The daemon words the chain's sentence and what the wait says of
// each issue, so the window shows them as they are, but for the issues in the
// sentence, which it leaves to the list under it, and the work item's line,
// whose words name the issues alone (`buildWaitsSays`). Like every module of
// this folder, it draws nothing.
import { type Chain, type WaitedIssue, WAITS_FOR_WORK } from "../../shared/protocol-chain";
import type { WorkItem } from "../../shared/protocol-work-item";
import { chainOf, endingMerge } from "../../shared/work-item-reads";

/** The words of the place's buttons and of the dialog's main button. */
export const START_WITHOUT = "Start without…";
export const STOP = "Stop";
export const START = "Start";

/** What the place's buttons say to a pointer. */
export const START_WITHOUT_TITLE = "Start the build without some of the work it waits for";
export const STOP_TITLE = "Stop the chain, so the end of this wait starts nothing";

/** The dialog's heading. */
export const WITHOUT_HEAD = "Start the build without this work?";

/** What the dialog says where the chain no longer rests on the wait while it stands open, as where that work merged or another window took the word. The grounds the person typed stay in the field. */
export const WAIT_OVER_SAYS = "The chain no longer waits for this work, so nothing is left to start without.";

/** What the place shows of a chain that waits: its sentence, and the issues its build waits for, none where it waits for its request, whose hold takes no start without. */
export interface WaitPlace {
  says: string;
  issues: readonly WaitedIssue[];
}

/** Issues as a sentence names them, as in "#7, #8 and #9". */
function issuesNamed(issues: readonly number[]): string {
  const named = issues.map((issue) => `#${String(issue)}`);
  return named.length < 2 ? named.join("") : `${named.slice(0, -1).join(", ")} and ${named.at(-1) ?? ""}`;
}

/** What the line of a work item says while its chain rests on the work its build is built after: "Build waits for" and the issues, those whose wait is the person's (`WaitedIssue.person`) first and each part in the list's order, or the chain's sentence where it holds no list, as one an earlier build stored holds none until the daemon writes it. */
export function buildWaitsSays({ says, waitsFor = [] }: Pick<Chain, "says" | "waitsFor">): string {
  if (waitsFor.length === 0) return says;
  const persons = (person: boolean): number[] => waitsFor.filter((each) => (each.person === true) === person).map(({ issue }) => issue);
  return `Build waits for ${issuesNamed([...persons(true), ...persons(false)])}`;
}

/** The chain's sentence over the list of its issues: without what it says of each after `WAITS_FOR_WORK`, which the list's rows say. What the sentence says before those words, as of a ring of plans, stays, and a sentence that does not hold them stays whole. */
function overList(says: string): string {
  const at = says.indexOf(`${WAITS_FOR_WORK}: `);
  return at === -1 ? says : `${says.slice(0, at)}${WAITS_FOR_WORK}.`;
}

/**
 * The place at a view's foot while the work item's chain rests on its
 * request's hold (`Chain.waits` `request`) or on the work its build is built
 * after (`prerequisites`), with that wait's list (`Chain.waitsFor`), which the
 * sentence then does not repeat (`overList`). Null for
 * every other chain, for a work item with none, for one whose pull request
 * merged, which leaves nothing to wait for and nothing to stop
 * (`work-item-reads.ts#endingMerge`), and for a wait for other work
 * with no list, as a daemon of an earlier build sends it: the view then shows
 * the chain's sentence under the inspection's words (`facts.ts#chainSays`).
 */
export function waitPlace(workItem: WorkItem): WaitPlace | null {
  const chain = chainOf(workItem);
  if (chain?.state !== "rested" || endingMerge(workItem) !== null) return null;
  if (chain.waits === "request") return { says: chain.says, issues: [] };
  return chain.waits === "prerequisites" && chain.waitsFor !== undefined ? { says: overList(chain.says), issues: chain.waitsFor } : null;
}

/** The window's last press of "Stop" on a work item: the request it waits on, or null once the daemon answered, the refusal, and when the chain it was pressed on came to its rest (`Chain.since`). */
export interface StopPress {
  requestId: number | null;
  refusal: string;
  since: Chain["since"];
}

/** What the place draws: the wait, or null where the chain waits no more and a refusal alone stands, whether "Stop" is off, and the refusal of the last press. */
export interface WaitShown {
  place: WaitPlace | null;
  stopping: boolean;
  refusal: string;
}

/**
 * What the place draws for a work item given its last press of "Stop", or
 * null where it is not drawn. A refusal says why nothing was stopped, and the
 * chain has mostly left its wait by then, so it stands with no wait and no
 * button over it. It is of the rest it was pressed on: a chain that rests on
 * a wait again since shows none.
 */
export function waitShown(workItem: WorkItem, press: StopPress | null): WaitShown | null {
  const place = waitPlace(workItem);
  const own = press !== null && (place === null || press.since === chainOf(workItem)?.since) ? press : null;
  if (place === null && (own === null || own.refusal === "")) return null;
  return { place, stopping: own !== null && own.requestId !== null, refusal: own?.refusal ?? "" };
}

/** A row of the dialog's list: an issue, what the wait says of it, and whether the person starts the build without it. */
export interface WithoutRow extends WaitedIssue {
  checked: boolean;
}

/** The dialog's rows for the issues the build waits for now, in their order. At the dialog's opening each stands checked. After that a row keeps its check, a row whose issue the build no longer waits for goes, and an issue that joined the list stands unchecked, since the person has not chosen it. */
export function withoutRows(issues: readonly WaitedIssue[], before: readonly WithoutRow[] | null): WithoutRow[] {
  return issues.map(({ issue, says }) => ({ issue, says, checked: before === null || before.some((row) => row.issue === issue && row.checked) }));
}

/** What the dialog of "Start without…" stands on: its rows, the issues that left the list since it opened, and whether the chain no longer rests on the wait. */
export interface WithoutState {
  rows: WithoutRow[];
  passed: number[];
  over: boolean;
}

/** The dialog's state for the work item as the lists hold it now, or null for no opening where its chain rests on no wait for other work with a list. An open dialog whose wait ended keeps its rows, which its sentence is of. */
export function withoutState(workItem: WorkItem | undefined, before: WithoutState | null): WithoutState | null {
  const issues = workItem === undefined ? [] : (waitPlace(workItem)?.issues ?? []);
  if (issues.length === 0) return before === null ? null : { ...before, over: true };
  const rows = withoutRows(issues, before?.rows ?? null);
  const left = (before === null ? [] : [...before.passed, ...before.rows.map(({ issue }) => issue)]).filter((issue) => !rows.some((row) => row.issue === issue));
  return { rows, passed: [...new Set(left)], over: false };
}

/** What the dialog says of what changed since it opened: that the wait ended, or each issue the build no longer waits for, and nothing where the list only stands or grew. */
export function withoutSays({ passed, over }: WithoutState): string {
  if (over) return WAIT_OVER_SAYS;
  if (passed.length === 0) return "";
  return `The build no longer waits for ${issuesNamed(passed)}.`;
}

/** The issues a press of "Start" sends: those of the checked rows, in their order. */
export function withoutIssues({ rows }: WithoutState): number[] {
  return rows.filter(({ checked }) => checked).map(({ issue }) => issue);
}

/** Whether "Start" is on: while the chain waits, a row is checked, and the grounds hold more than spaces. The daemon refuses the rest. */
export function withoutReady(state: WithoutState, grounds: string): boolean {
  return !state.over && withoutIssues(state).length > 0 && grounds.trim() !== "";
}
