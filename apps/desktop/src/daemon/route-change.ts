// The person's change of a work item's route, decided from what the route's
// subject (`daemon-route.ts#RouteSubject`) reads: whether a change in the work
// item's view is taken, what the commit of a stored change does at its turn,
// whether a pane's answer is kept, and what a change waits for as the lists
// carry it. Each function takes what the subject read, and each read it takes
// later as a function it calls at the point and in the order the subject read
// it before the decisions stood here. None of them writes, commits, starts a
// command or sends a message: the subject keeps each of those acts, and their
// order.
import { basename, join, relative } from "node:path";
import type { WordOwed } from "../shared/protocol-work-item";
import { ROUTE_OPTIONS, type RouteChoice, isRouteChoice } from "../shared/protocol-route";
import { type RouteAnswer, changedInView, dayOf, viewSaid, viewWords } from "./chain/routing";
import { OPEN_PULL_REQUEST } from "./chain/pull-request";
import { ROUTE_CHANGE_SUBJECT, ROUTING_TRAILER } from "./chain/record-names";
import { NO_BRANCH_TO_WRITE } from "./daemon-word";
import { cutText } from "./daemon-text";
import { ROUTING_FILE } from "./decision-record";
import { type RoutingStands, notOwnSays } from "./own-routing";
import type { BatchRecord } from "./request-hold";
import type { RouteChange, StoredRoute } from "./repositories";
import { type RouteRows, declaredBranch, routeRows, withBranch } from "./routing-declaration";
import { folderGoneSays } from "./word-taken";
import { type WhatRuns, owedWaits, tryHeld } from "./word-tries";

/** A work item as the change of its route reads it, each member as `repositories.ts#StoredWorkItem` holds it. */
export interface RoutedItem {
  id: number;
  archivedAt: number | null;
  branch: string | null;
  worktree: string;
  pullRequest: { state: string; number: number } | null;
  route: StoredRoute | null;
  routeChange: RouteChange | null;
}

/**
 * Whether two readings of a routing hold the same route, as the work item's
 * view tells a change that changes nothing: the same `Review`, `Inspection`
 * and `Destination` rows, the same `Merge` row where the run opens the pull
 * request, and either no `route` block in both or, in both, a block that
 * waits for the orchestrator's judgment. A judged block is never the same
 * as the one a change to a route left to the orchestrator writes, which
 * asks the judgment again. A routing that does not read holds no route.
 */
export function sameRoute(before: RouteRows | null, after: RouteRows | null): boolean {
  if (before === null || after === null) return false;
  const left = (rows: RouteRows): "none" | "unjudged" | "judged" => (rows.left === null ? "none" : rows.left.judged === null ? "unjudged" : "judged");
  return before.review === after.review && before.inspection === after.inspection && before.destination === after.destination && (before.destination !== OPEN_PULL_REQUEST || before.merge === after.merge) && left(before) !== "judged" && left(before) === left(after);
}

/** Why the writer of a route's rows refused the person's change of a work item's route in its view (`chain/routing.ts#changedInView`), for the work item's directory in its worktree, with the writer's reason. */
export function cannotTakeSays(worktree: string, directory: string, error: unknown): string {
  return `${relative(worktree, directory)}/${ROUTING_FILE} cannot take the change: ${(error instanceof Error ? error.message : String(error)).replace(/[.\s]+$/u, "")}.`;
}

/** A work item with its repository, as `changeTaken` reads it. */
export interface ChangedHeld {
  item: RoutedItem;
  repository: { folder: string };
}

/** What the person's change of a work item's route in its view reads, each where `changeTaken` asks for it, so a read follows every check before it as it did in the subject. */
export interface ChangeReads<H extends ChangedHeld> {
  /** The work item of the id, with its repository, or undefined where the daemon keeps none (`repositories.ts#RepositoryStore.workItem`). */
  workItem: (id: number) => H | undefined;
  /** Whether the work item's folder is gone with no archive's store that gives its records (`daemon-record.ts#RecordSubject.goneByHand`). */
  goneByHand: (held: H) => boolean;
  /** Whether the repository whose main checkout is the folder is on the Owl Chain (`records-place.ts#onOwlChain`). */
  onOwlChain: (folder: string) => boolean;
  /** Every directory of the worktree's records that names the branch (`decision-record.ts#workItemDirectories`). */
  directories: (worktree: string, branch: string) => string[];
  /** The one directory of the worktree's records that names the branch, or null (`decision-record.ts#workItemDirectory`). */
  directory: (worktree: string, branch: string) => string | null;
  /** The questions of the work item's record, or null where it holds none (`daemon-route.ts#RouteUses.batchItemOf`). */
  record: (held: H) => BatchRecord | null;
  /** The text of a file of the worktree, or null where none stands (`repository-file.ts#repositoryFileText`). */
  fileText: (file: string) => string | null;
  /** The daemon's clock. */
  now: () => number;
}

/** The person's change of the route, taken with the work item and the grounds it stores, or refused with the sentence the client is sent. */
export type ChangeTaken<H> = { refused: string } | { held: H; route: RouteChoice; said: string };

/**
 * Whether the person's change of a work item's route in its view
 * (`ClientMessage` `changeRoute`) is taken: the work item, the choice and
 * the grounds, kept trimmed and cut at the length the lists carry, where it
 * is. It refuses with the first of these that holds: a message of another
 * shape or a choice that names no route (`isRouteChoice`); grounds that are
 * empty once their ends are trimmed; a work item the daemon does not keep;
 * an archived one; one with no branch yet (`NO_BRANCH_TO_WRITE`); one whose
 * folder is gone by hand (`word-taken.ts#folderGoneSays`); one whose
 * repository is not on the Owl Chain; one whose stored pull request merged;
 * the direct route where a directory of the worktree's records names the
 * branch; two directories of them that name the branch, named as
 * `daemon-chain-start.ts#ChainStartSubject.whyNoChain` names them, since
 * neither is the change's to write; a record that holds an open question of
 * the batch that sets the route, which the person answers in the batch; a
 * routing in the worktree the writer refuses
 * (`chain/routing.ts#changedInView`), with the writer's reason; and a choice
 * that changes nothing, which is one whose rows, `route` block and
 * destination the routing holds already where a directory stands, with the
 * merge granted in the stored route where the choice is the merge and not
 * granted where it is not, since the merge reads the stored answer alone,
 * and the stored route where no directory stands. While an earlier change
 * waits for its commit, the routing holds a route the person has left
 * already, so a choice it holds is taken as the later word, as where the
 * person takes the earlier change back. A merge into a base the
 * repository's settings refuse is no refusal of this function: the subject
 * reads it from git once the change is taken
 * (`daemon-repositories.ts#RepositoriesSubject.mergeBase`).
 */
export function changeTaken<H extends ChangedHeld>(message: { workItemId: unknown; route: unknown; grounds: unknown }, reads: ChangeReads<H>): ChangeTaken<H> {
  const { workItemId, route, grounds } = message;
  if (typeof workItemId !== "number" || !isRouteChoice(route)) return { refused: `${JSON.stringify(route)} names no route of a work item, so the route was not changed.` };
  const said = typeof grounds === "string" ? cutText(grounds.trim()) : "";
  if (said === "") return { refused: "Say why the route changes." };
  const held = reads.workItem(workItemId);
  if (!held) return { refused: `no work item ${String(workItemId)}` };
  const { item, repository } = held;
  if (item.archivedAt !== null) return { refused: `Work item ${String(item.id)} is archived. Restore it to change its route.` };
  if (item.branch === null) return { refused: NO_BRANCH_TO_WRITE };
  if (reads.goneByHand(held)) return { refused: folderGoneSays(item.worktree) };
  if (!reads.onOwlChain(repository.folder)) return { refused: "The repository is not on the Owl Chain, so the work item has no route to change." };
  if (item.pullRequest?.state === "merged") return { refused: `The work item's pull request #${String(item.pullRequest.number)} merged, so no step of its route is left to run.` };
  const named = reads.directories(item.worktree, item.branch);
  const [standing] = named;
  if (route.route === "direct" && standing !== undefined) return { refused: `The work item's records stand in ${relative(item.worktree, standing)}, and the direct route makes none, so Owlery does not change it to the direct route.` };
  if (named.length > 1) return { refused: `Two directories of the worktree's records name the branch ${item.branch}: ${named.map((each) => relative(item.worktree, each)).join(" and ")}. Owlery cannot tell which is the work item's, so it does not change its route.` };
  const directory = reads.directory(item.worktree, item.branch);
  const record = reads.record(held);
  if ((record?.questions ?? []).some((question) => question.sets === "route" && question.asked === "batch" && question.state.is === "open")) return { refused: "The work item's batch asks its route. Answer it there." };
  const already = route.route === "direct" || route.destination === null ? `The work item's route is already "${ROUTE_OPTIONS.find(({ value }) => value === route.route)?.label ?? route.route}".` : `The work item's route is already ${viewWords({ route: route.route, destination: route.destination })}.`;
  if (directory !== null && route.route !== "direct" && route.destination !== null) {
    const choice = { route: route.route, destination: route.destination };
    const text = reads.fileText(join(directory, ROUTING_FILE)) ?? "";
    let written: string;
    try {
      written = changedInView(text, choice, said, dayOf(reads.now()));
    } catch (error) {
      return { refused: cannotTakeSays(item.worktree, directory, error) };
    }
    // The merge reads the stored answer alone, so a choice that grants or withdraws it changes something where the routing's rows say the same.
    if (item.routeChange === null && sameRoute(routeRows(text), routeRows(written)) && (item.route?.destination === "merge") === (route.destination === "merge")) return { refused: already };
  } else if (item.route !== null && item.route.route === route.route && item.route.destination === route.destination) {
    return { refused: already };
  }
  return { held, route, said };
}

/** What the commit's turn reads before git says where the worktree stands, each where `commitTurn` asks for it. */
export interface TurnReads<H extends { item: RoutedItem }> {
  /** The work item as the store holds it at the turn, or undefined where it holds none. */
  held: H | undefined;
  /** Whether the daemon's close began (`daemon-route.ts#RouteUses.ending`). */
  closing: () => boolean;
  /** Why nothing starts in the work item now, or null where something can (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`). */
  whyNoRun: () => string | null;
  /** What runs in the work item, `chain` saying whether its chain runs, whichever turn asks (`word-tries.ts#WhatRuns`). */
  runs: (item: H["item"]) => WhatRuns;
}

/**
 * What the commit's turn does before git says where the worktree stands:
 * `owed-none` where no change is owed, whose failed tries are forgotten;
 * `left`, with the change kept, where the daemon's close began, where nothing
 * starts in the work item, and where it has no branch or no route, which
 * `changeTaken` never stores; `dropped`, at the change's clock, where its pull
 * request merged, which a change stored before the merge meets, since no
 * step of the route is left to run; `held` where what runs holds it
 * (`word-tries.ts#tryHeld`), the work item's chain only where the turn is not
 * the chain's own; and `due` otherwise, with the work item, its branch, its
 * route and the change.
 */
export type CommitTurn<H> = { is: "owed-none" } | { is: "left" } | { is: "dropped"; at: number } | { is: "held" } | { is: "due"; held: H; branch: string; route: StoredRoute; change: RouteChange };

/** What the commit's turn does before git says where the worktree stands (`CommitTurn`), where `inChain` says the work item's chain asks it at the top of its turn. */
export function commitTurn<H extends { item: RoutedItem }>(reads: TurnReads<H>, inChain: boolean): CommitTurn<H> {
  const { held } = reads;
  const change = held?.item.routeChange ?? null;
  if (!held || change === null) return { is: "owed-none" };
  if (reads.closing() || reads.whyNoRun() !== null) return { is: "left" };
  const { item } = held;
  if (item.pullRequest?.state === "merged") return { is: "dropped", at: change.at };
  const { branch, route } = item;
  if (branch === null || route === null) return { is: "left" };
  const runs = reads.runs(item);
  if (tryHeld("route", { ...runs, chain: !inChain && runs.chain })) return { is: "held" };
  return { is: "due", held, branch, route, change };
}

/** What the commit's plan reads in the worktree, after git said where it stands, each where `commitPlan` asks for it. */
export interface PlanReads {
  /** The text of a file of the worktree, or null where none stands; it may throw, as `repository-file.ts#repositoryFileText` does. */
  fileText: (file: string) => string | null;
  /** Every directory of the worktree's records that names the work item's branch (`decision-record.ts#workItemDirectories`). */
  directories: () => string[];
}

/**
 * What the commit of a change that is due writes: `failed`, with the
 * reason its try fails with, where git gave a reason the worktree takes no
 * commit (`worktree-stands.ts#whyNoCommit`), where the worktree's routing
 * holds a change Owlery did not write (`own-routing.ts#RoutingStands`), or
 * another text than git was asked about, where the writer refuses the
 * routing as the worktree holds it, and where two directories of the
 * worktree's records name the branch, which a directory written after the
 * change was stored makes; `write` where a directory names the branch:
 * `routing.md` written through `chain/routing.ts#changedInView` from the file
 * as the worktree holds it, so a change of it by Owlery that no commit holds,
 * as a branch's new name, stays under the change, with the text it held
 * before, or over what the person's earlier answers wrote there, where the
 * whole file was taken back (`routing-again.ts#answersAgain`), or as it
 * stands where it holds the change already, as after a
 * failed commit during which the file was edited (`takenBack`) and an edit
 * taken out since, and committed alone with the
 * subject `ROUTE_CHANGE_SUBJECT` and the trailer `AICD-Routing:` that names
 * the directory; `declare` where no directory names the branch and the route
 * makes records: the directory declared with the new answer, said given in
 * the work item's view on the change's day, and its grounds
 * (`stages-before-build.ts#declaredDirectory`); and `none` for the direct
 * route, which makes no records.
 */
export type CommitPlan =
  | { is: "failed"; said: string }
  | { is: "write"; file: string; before: string | null; text: string; path: string; subject: string; trailer: string }
  | { is: "declare"; answer: RouteAnswer; grounds: string }
  | { is: "none" };

/** What the commit of a change that is due writes (`CommitPlan`), from the work item's directory as the turn read it before git, git's reason, or null, what its `routing.md` holds beside the head's, what answers wrote there and somebody took back, or null, and what the worktree holds once git has answered. */
export function commitPlan(due: { worktree: string; branch: string; route: RouteChoice }, change: RouteChange, directory: string | null, why: string | null, stands: RoutingStands, again: string | null, reads: PlanReads): CommitPlan {
  if (why !== null) return { is: "failed", said: why };
  const { worktree, branch, route } = due;
  // The direct route makes no records, so a change to it writes nothing.
  if (route.route === "direct" || route.destination === null) return { is: "none" };
  const choice = { route: route.route, destination: route.destination };
  if (directory !== null) {
    const file = join(directory, ROUTING_FILE);
    let before: string | null;
    let text: string;
    try {
      before = reads.fileText(file);
      if (stands.is === "other" || (stands.is !== "none" && stands.text !== before)) return { is: "failed", said: notOwnSays(worktree, directory) };
      const held = again ?? before ?? "";
      text = changedInView(held, choice, change.grounds, dayOf(change.at));
      // The writer adds its line at each write, so a file that holds the change with its line is not given a second one.
      if (sameRoute(routeRows(held), routeRows(text)) && held.split(/\r?\n/u).includes(viewSaid(choice, change.grounds, dayOf(change.at)))) text = held;
    } catch (error) {
      return { is: "failed", said: cannotTakeSays(worktree, directory, error) };
    }
    return { is: "write", file, before, text, path: relative(worktree, file), subject: ROUTE_CHANGE_SUBJECT, trailer: `${ROUTING_TRAILER}: ${basename(directory)}` };
  }
  // Two directories that name the branch are no missing directory, and nothing of theirs is the declaration's to take back.
  if (reads.directories().length > 0) return { is: "failed", said: `two directories of the worktree's records name the branch ${branch}` };
  return { is: "declare", answer: { ...choice, answered: dayOf(change.at), in: "view" }, grounds: change.grounds };
}

/**
 * What a record's file is written with where the commit of a change of the
 * route failed, or of a person's word on a wait (`daemon-wait-word.ts`), so
 * that the change alone leaves it, from the text before the change, the text
 * the change wrote and the text the file holds now: the text before, where
 * the file is what the change wrote but for two things. One is the branch a
 * `routing.md` names, which a rename can have changed, and the text before
 * then names it too. The other is its white space, which a program
 * that formats the file before the commit fails changes: lines wrapped or joined,
 * blank lines and line ends, with every word as it was. It is null, for a
 * file left as it stands, where it was edited otherwise, is gone or cannot be
 * read.
 */
export function takenBack(before: string, written: string, now: string | null): string | null {
  if (now === null) return null;
  const branch = declaredBranch(now);
  // A plan declares no branch, and nor does a routing whose row a program broke across lines.
  const named = (text: string): string => (branch === null || declaredBranch(written) === null ? text : withBranch(text, branch));
  const words = (text: string): string => text.trim().split(/\s+/u).join(" ");
  return words(named(written)) === words(now) ? named(before) : null;
}

/** Why a pane's answer is not kept where the store refuses its choice, or where the choice names no route of a work item. */
export function noRouteKeptSays(choice: unknown): string {
  return `${JSON.stringify(choice)} names no route of a work item, so no route is kept.`;
}

/** Whether the person's answer in a Claude Code pane is kept as the work item's route, given the route the store holds: refused where it names no route, where it is the merge, which only Owlery's window grants, and where a route stands; the choice to store otherwise. */
export function paneAnswerTaken(stored: StoredRoute | null, answer: { route: unknown; destination: unknown }): { refused: string } | { choice: RouteChoice } {
  const choice = { route: answer.route, destination: answer.destination };
  if (!isRouteChoice(choice)) return { refused: noRouteKeptSays(choice) };
  if (choice.destination === "merge") return { refused: "Owlery merges a pull request only where the person chose it in Owlery's window, so a pane keeps no merge." };
  if (stored !== null) return { refused: `The work item's route stands: "${ROUTE_OPTIONS.find(({ value }) => value === stored.route)?.label ?? stored.route}". The person changes it with "Route…" in the work item's menu.` };
  return { choice };
}

/**
 * What the commit of the person's change of the work item's route in its
 * view waits for, as the lists carry it (`WorkItem.routeOwed`): a session
 * where a stage of its chain runs, a session of it, or an agent it started, works, a pane's stage
 * stands or the worktree's broad gate runs or waits for its turn; the reason
 * the last try of the change was refused with, which the store keeps with the
 * change (`RouteChange.refused`), where one was; and null before the first try
 * has failed, as `word-tries.ts#owedWaits` gives it for a change of the route,
 * and null where no change is owed and where it is archived. What runs is
 * read only where a change is owed.
 */
export function routeOwed(item: Pick<RoutedItem, "archivedAt" | "routeChange">, runs: () => WhatRuns): WordOwed | null {
  if (item.archivedAt !== null || item.routeChange === null) return null;
  const { refused } = item.routeChange;
  return owedWaits("route", runs(), refused === undefined ? undefined : { why: refused });
}

/** What runs in a work item beside the session of a pane that asks for the commit of a change of the route, as `daemon-work-items.ts#WorkItemsSubject.runsBeside` reads it: `works` and `paneStage` leave that session and the stage its pane told out, and `own` says whether an agent that session started has not ended, which `works` counts too. */
export type RunsBeside = WhatRuns & { own: boolean };

/**
 * What holds the commit of a change of the route that a pane's session asked
 * for (`daemon-route.ts#RouteSubject.routeCommits`), in whole sentences for
 * that session, each of which says what ends it where that is the session's
 * to do: why nothing starts in the work item, what runs in it
 * (`RunsBeside`), what the chain's last stage left in the records, or why
 * the last try of the commit failed, null where none did. It asks in the
 * order `word-tries.ts#owedWaits` does.
 */
export function heldSays(gone: string | null, runs: RunsBeside, refused: string | null): string {
  const closed = (says: string): string => `${says.replace(/[.\s]+$/u, "")}.`;
  if (gone !== null) return `Nothing runs in the work item now: ${closed(gone)}`;
  if (runs.chain) return "Owlery itself runs a stage of the work item's chain, outside your session.";
  if (runs.own) return "An agent that your session started has not ended. Wait until it has, and record its answer first where it is a stage's.";
  if (runs.works) return "Another session of the work item, or an agent it started, is working.";
  if (runs.paneStage !== null) return runs.paneStage.kind === "gate" ? "The worktree's broad gate is running or waits for its turn." : "Another pane of the work item runs a stage of its chain.";
  if (runs.recordsLeft === true) return "The last stage of the chain that Owlery runs itself left the work item's records unfinished, and Owlery puts them right first, once the person starts that chain again in Owlery.";
  return refused === null ? "Owlery could not commit it, and tries again by itself." : `The commit failed: ${closed(refused)}`;
}
