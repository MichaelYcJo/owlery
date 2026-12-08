// The checks of a work item's creation, decided from the message alone: what
// a creation's message asks, or its first refusal; the naming a plan's message
// gives; the whole folder a creation, a plan, a read of issues and the fetch
// of a base name; and the sentence of a worktree that holds no records place.
// The creation's subject (`daemon-creation.ts#CreationSubject`) calls each
// where it checked before they stood here: a creation's inside its turn of the
// queue of changes and before the base a merge goes into is read, and the
// records place's after the worktree and its branch are made, inside the step
// whose failure undoes them. Each function throws its refusal as an error
// whose message is the sentence the client is sent, and none reads git, `gh`,
// a file or the store.
import { isAbsolute } from "node:path";
import { type RouteChoice, isRouteChoice } from "../shared/protocol-route";
import type { Worktree } from "./worktrees";

/**
 * The folder a request names, where it is a whole path from /. Any other
 * value, a folder that is not absolute and the empty one among them, is
 * refused: git would answer for it from the folder the daemon itself runs
 * in. The path's text alone is read, as a POSIX path.
 */
export function wholeFolder(folder: unknown): string {
  if (typeof folder !== "string" || !isAbsolute(folder)) throw new Error(`the repository folder has to be a whole path from /, and ${JSON.stringify(folder)} is not`);
  return folder;
}

/**
 * Refuses the fields that name a work item, in a creation and in a plan, where
 * they are not the protocol's: the repository folder and the title, then the
 * folder as `wholeFolder` reads it, then a name where one is sent. An empty
 * title is one of the protocol's.
 */
export function checkNaming(message: { repo: unknown; title: unknown; name?: unknown }): void {
  if (typeof message.repo !== "string" || typeof message.title !== "string") throw new Error("a work item needs a repository folder and a title");
  wholeFolder(message.repo);
  if (message.name !== undefined && typeof message.name !== "string") throw new Error("a work item's name, where one is sent, is a string");
}

/** Refuses a repository folder that is no whole path from /, as `checkNaming` does, for a creation that hands its issues over, which reads no title and no name. */
function checkFolder(repo: unknown): void {
  if (typeof repo !== "string") throw new Error("a work item needs a repository folder");
  wholeFolder(repo);
}

/**
 * The issues a creation names, in the order the person picked them, and none
 * where it names none. It refuses a value that is no list, a number that is
 * no whole number from 1, and an issue named twice.
 */
function issuesNamed(issues: unknown): number[] {
  if (issues === undefined) return [];
  if (!Array.isArray(issues)) throw new Error(`a work item starts from issues named by their numbers, and ${JSON.stringify(issues)} names none`);
  const numbers: number[] = [];
  for (const number of issues as unknown[]) {
    if (!(typeof number === "number" && Number.isSafeInteger(number) && number > 0)) throw new Error(`a work item starts from an issue by its number, and ${JSON.stringify(number)} is none`);
    if (numbers.includes(number)) throw new Error(`issue #${String(number)} is named twice, so no work item was created`);
    numbers.push(number);
  }
  return numbers;
}

/**
 * Whether a creation of one issue hands it over, with no pane, as a creation
 * of two issues or more does: true where `handOver` says so, false where it
 * says nothing. It refuses any other value, and a hand-over of `numbers` that
 * names no issue.
 */
function handsOverAsked(handOver: unknown, numbers: readonly number[]): boolean {
  if (handOver === undefined) return false;
  if (handOver !== true) throw new Error(`a creation hands its issues over with true, and ${JSON.stringify(handOver)} is not it, so no work item was created`);
  if (numbers.length === 0) throw new Error("a hand-over hands over the issues a creation names, and this one names none, so no work item was created");
  return true;
}

/** The fields of a client's `createWorkItem` the checks read, each as the client sent it. */
export interface CreationMessage {
  repo: unknown;
  title: unknown;
  name?: unknown;
  base?: unknown;
  branch?: unknown;
  route?: unknown;
  issues?: unknown;
  handOver?: unknown;
}

/** What a creation's message asks once its checks passed: the issues it names, whether it hands them over, and the route the person chose, or null where it names none. */
export interface CreationAsked {
  numbers: number[];
  handing: boolean;
  route: RouteChoice | null;
}

/**
 * What a creation's message asks, or its first refusal, in this order: the
 * issues it names; whether it hands them over, which two or more do and one
 * does where the message says so; the folder alone where it hands them over,
 * since its work items take their names and branches from their issues, and
 * otherwise the naming (`checkNaming`); a base that is no text, which would
 * never reach git; a branch to check out that is no text, where it does not
 * hand them over; a route that names none of a work item's; and the direct
 * route for a creation that names an issue, which keeps the issue's record in
 * the records the direct route does not write (docs/iadd.md, "A work item's
 * route").
 */
export function creationAsked(message: CreationMessage): CreationAsked {
  const numbers = issuesNamed(message.issues);
  const several = numbers.length > 1;
  const handing = handsOverAsked(message.handOver, numbers) || several;
  if (handing) checkFolder(message.repo);
  else checkNaming(message);
  if (message.base !== undefined && typeof message.base !== "string") throw new Error(`a work item starts from a branch's name, and ${JSON.stringify(message.base)} is none`);
  if (!handing && message.branch !== undefined && typeof message.branch !== "string") throw new Error(`a work item checks out a branch by its name, and ${JSON.stringify(message.branch)} is none`);
  const route = message.route === undefined ? null : message.route;
  if (route !== null && !isRouteChoice(route)) throw new Error(`${JSON.stringify(route)} names no route of a work item, so no work item was created.`);
  if (numbers.length > 0 && route?.route === "direct") throw new Error(`the direct route makes no records, and a work item made from an issue keeps the issue's record in them, so no work item was created. Choose another route, or clear the ${several ? "issues" : "issue"}.`);
  return { numbers, handing, route };
}

/**
 * Why a creation from an issue is refused where its worktree holds no records
 * root, which the issue's record is written in: the sentence names the branch
 * the person picked, otherwise the base the worktree starts from, otherwise
 * the commit it starts from where the repository had no base.
 */
export function noRecordsPlaceSays(place: Pick<Worktree, "branch" | "baseBranch">): string {
  const [holder, on] = place.branch !== null ? [`the branch ${place.branch}`, place.branch] : place.baseBranch !== null ? [`the base ${place.baseBranch}`, place.baseBranch] : ["the commit the work item starts from", "that commit"];
  return `${holder} holds no records place, and a work item made from an issue keeps the issue's record there: the records place has to stand on ${on} first`;
}
