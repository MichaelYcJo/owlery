// The approval line, apart from the page that draws it: the roles each
// route runs, how far each role came and the words of its place, a skip for
// a role the route does not run, and the words of the route on the line's
// head. Like every module of this folder, it draws nothing.
import type { Recorded } from "../../shared/protocol-chain";
import type { PathPhase } from "../../shared/protocol-path";
import { JUDGED_LABEL, ROUTE_OPTIONS, type RouteName } from "../../shared/protocol-route";
import { isSkeletonName, skeletonRuns } from "../../shared/protocol-skeletons";
import type { WorkItem } from "../../shared/protocol-work-item";
import { APART_NOTE, inspectionApartSays } from "../../shared/inspection-apart";
import { INSPECTION_LAPSED } from "../../shared/words";
import { inspectionShown } from "./inspection-words";
import { type ApprovalPlace, type Role, ROLES, STAGES } from "./stages";
import { ageOf, asSentence, counted, shortCommit } from "./words";
import { chainOf, mergedWorkItem, parkedWith, runningStage } from "../../shared/work-item-reads";

/** The heading of the approval line's section in the preview and in a view's right column. */
export const APPROVAL_HEAD = "Approval line";

/** The roles whose stages each route runs, in the line's order (`docs/aicd.md` *A work item's route*): the places in the route, where every other place of the line is skipped until something says of it (`approvalPlaces`). No route holds the framer: whether a frame stage runs is the routing's `Planning` row's to say, which no route names, and `approvalPlaces` puts the framer's place in the route where that row names the framer (`WorkItem.roles`). The direct route holds the crafter's place, which a routing's direct draws, the one the orchestrator judged and the one whose block the person removed alike, since its records stand; the direct route the person chooses makes no records and draws no line. The two are told apart by the destination: a route read from a routing carries the one its rows give (`daemon/chain/routing.ts#routeChoiceOf`), and the direct route the person chose is the stored answer, which takes none (`shared/protocol-route.ts#isRouteChoice`). A route added to `RouteName` without its row here does not compile. */
export const ROUTE_PLACES: Record<RouteName, readonly Role[]> = {
  whole: ["crafter", "proofer", "inspector"],
  left: ["crafter", "proofer", "inspector"],
  inspection: ["crafter", "inspector"],
  review: ["crafter", "proofer"],
  direct: ["crafter"],
};

/** Whether the orchestrator judged a work item's route: its `left` holds a judgment. */
function judgedRoute(workItem: WorkItem): boolean {
  return (workItem.route?.left?.judged ?? null) !== null;
}

/** Each role as a person reads its name: with one capital. */
const ROLE_NAME: Record<Role, string> = { framer: "Framer", crafter: "Crafter", proofer: "Proofer", inspector: "Inspector" };

/** A place's state and words, before its name and its line of text are added. */
type Reached = Pick<ApprovalPlace, "state" | "note" | "label" | "since"> & { text: string | null };

const NOT_STARTED: Reached = { state: "no-agent", note: "Not started", label: "Not started", since: null, text: null };

/** The crafter's place where Owlery has not read whether a build stands: no "Not started", which nobody read, and no place that has started. */
const NOT_READ: Reached = { state: "no-agent", note: "Not read", label: "Not read", since: null, text: null };

/** A place whose role's newest stage ended at its account's usage limit, which is no failure of the role: it waits, as the chain does for the limit's reset. */
const USAGE_LIMIT: Pick<ApprovalPlace, "state" | "note" | "label"> = { state: "waiting", note: "Usage limit", label: "Ended at the usage limit" };

/** The crafter's place not started where the routing's `Implementation` row names the session: the person's session builds the work, and no crafter of the daemon's starts. It has not started, as `NOT_STARTED` has not. */
const YOUR_SESSION: Reached = { state: "no-agent", note: "Your session", label: "Your session builds the work", since: null, text: null };

/** A place out of the route that nothing says of: its role's stages are not the route's, so it is not waiting to start, and it takes the mark of a skip, which no other state draws (`docs/design.md` *The themes*). */
const SKIPPED: Reached = { state: "skipped", note: "Skipped", label: "Skipped", since: null, text: null };

/** The phases of a plan that are to be built: those it does not put off to other work. */
const toBuild = (phases: readonly PathPhase[] | null): readonly PathPhase[] => (phases ?? []).filter(({ state }) => state !== "deferred");

/** How many phases of the plan are built, in words, "1 of 3 phases" or "3 phases" where each is, and how many are left, or null where none reads built. */
function phasesBuilt(phases: readonly PathPhase[] | null): { says: string; left: number } | null {
  const all = toBuild(phases);
  const built = all.filter(({ state }) => state === "built").length;
  if (built === 0) return null;
  return { says: `${built < all.length ? `${String(built)} of ` : ""}${counted(all.length, "phase", "phases")}`, left: all.length - built };
}

/** What follows the number of a phase at work, " of 3", or nothing where no plan is known or its phases to build are not numbered from 1 on, where the number would not say how far the build came. */
function ofPhases(phase: number, phases: readonly PathPhase[] | null): string {
  const all = toBuild(phases);
  return all.some(({ number }) => number === phase) && all.every(({ number }) => number <= all.length) ? ` of ${String(all.length)}` : "";
}

/**
 * How far the crafter came. The place has started where the branch's head
 * holds a build by the reading the chain's order stands on (`WorkItem.built`).
 * That reading can give none of work the base took, and none for an archived
 * work item, whose branch the daemon has not read, so the place has started
 * wherever a phase of its plan reads built, and too
 * where two of three hold: the base holds the head or took commits that count
 * (`WorkItem.buildTaken`), the head holds commits of
 * the branch's own that change more than its records (`WorkItem.buildCommits`),
 * and a round, a gate's run, a verdict or a merged pull request is known. Its
 * words are how many phases of the plan are built (`phasesBuilt`), and it has
 * not finished while one is left and no pull request merged. Where no phase of
 * a plan reads built, as where no plan names phases, the words are the count
 * of those commits, and "Built" where it has none to tell, and it has not
 * finished while the plan a named crafter builds to has a phase left
 * (`WorkItem.buildOwed`) and no pull request merged. It is not read (`NOT_READ`) where git could not say whether a
 * build stands, or could not count the commits where the count decides. A
 * branch the daemon has not read carries no `built`: the place then says
 * "Built" where one of the four above is known, and is not read otherwise. A
 * daemon from before that field sends none either, and the count it sends says
 * the place, or every commit's (`WorkItem.newCommits`) where it sends none. One
 * that sends `built` and no `buildTaken` is read as one whose base took nothing.
 */
function buildReached(workItem: WorkItem, recorded: Recorded, phases: readonly PathPhase[] | null): Reached {
  const { built } = workItem;
  const merged = mergedWorkItem(workItem);
  const of = phasesBuilt(phases);
  if (of !== null) return of.left > 0 && !merged ? { state: "no-agent", note: of.says, label: `${of.says}, not finished`, since: null, text: null } : { state: "finished", note: of.says, label: of.says, since: null, text: null };
  const commits = workItem.buildCommits ?? (built === undefined ? workItem.newCommits : null);
  const counts = commits !== null && commits > 0;
  const taken = workItem.aheadOfBase === 0 || workItem.buildTaken === true;
  const known = recorded.rounds > 0 || recorded.gate !== null || recorded.verdict !== null || merged;
  const started = built === undefined ? counts || (commits === null && known) : built === true || [taken, counts, known].filter(Boolean).length > 1;
  if (!started) {
    const unread = built === undefined ? commits === null : built === null || (commits === null && (taken || known));
    return unread ? NOT_READ : NOT_STARTED;
  }
  const words = counts ? counted(commits, "commit", "commits") : null;
  if (workItem.buildOwed === true && workItem.roles?.implementation === "crafter" && !merged) return { state: "no-agent", note: words ?? "Not finished", label: `${words ?? "Built"}, not finished`, since: null, text: null };
  return { state: "finished", note: words ?? "Built", label: words ?? "Built", since: null, text: null };
}

/** How far a role came by what the work item's records say (`Recorded`, which says where the daemon reads each); for the crafter by the phases of the plan that are built, and by what the branch's head holds where no plan names phases (`buildReached`); and for the inspector by the inspection the branch's head holds before the verdict the records give. */
function byRecords(role: Role, workItem: WorkItem, recorded: Recorded, phases: readonly PathPhase[] | null): Reached {
  switch (role) {
    case "framer":
      return recorded.framed ? { state: "finished", note: "Framed", label: "Framed", since: null, text: null } : NOT_STARTED;
    case "crafter":
      return buildReached(workItem, recorded, phases);
    case "proofer": {
      if (recorded.rounds < 1) return NOT_STARTED;
      const note = counted(recorded.rounds, "round", "rounds");
      return { state: "finished", note, label: note, since: null, text: null };
    }
    case "inspector": {
      // Whether an inspection holds is the inspection the branch's head holds, and a verdict that clears in the worktree alone is no verdict.
      const inspection = workItem.inspection ?? null;
      // GitHub's check failed at the head the daemon reads cleared: the place waits, since the person looks into which answer is wrong.
      const apart = inspectionApartSays(workItem);
      if (apart !== null) return { state: "waiting", note: APART_NOTE, label: inspectionShown(inspection, null, true).words, since: null, text: apart };
      if (inspection !== null) return { ...(inspection.state === "lapsed" ? { state: "waiting", note: INSPECTION_LAPSED } : { state: "finished", note: "Cleared" }), label: inspectionShown(inspection).words, since: null, text: inspection.why };
      const verdict = recorded.verdict;
      if (verdict === null || verdict.is === "cleared") return recorded.gate === null ? NOT_STARTED : { state: "no-agent", note: "Gate passed", label: `Gate passed at ${shortCommit(recorded.gate)}`, since: null, text: null };
      const { state, note } = ({ withheld: { state: "failed", note: "Withheld" }, undecided: { state: "waiting", note: "Undecided" } } as const)[verdict.is];
      return { state, note, label: `${note} at ${shortCommit(verdict.commit)}`, since: null, text: verdict.says };
    }
  }
}

/**
 * How far a role came by the newest stage of the work item's chain, where
 * that stage is in the state `state`, or null where it says nothing of the
 * role: it is of another role's kind or of the orchestrator's, it is in
 * the other state or finished, or no chain ran. The role's place works
 * where the chain runs the stage, with the stage's start as the time its
 * age counts from, a phase at work beside how many `phases` the plan has
 * (`ofPhases`), and failed where the stage failed, with the stage's
 * failure as a sentence for its text. A broad gate that failed is no
 * failure of the inspector: its place then waits, and reads "Gate failed".
 * Nor is a stage that ended at its account's usage limit
 * (`ChainStage.reached`) a failure of its role: its place waits, and reads
 * "Usage limit" (`USAGE_LIMIT`), with the stage's clause, which names the
 * account and when its limit resets, as the sentence under the line.
 */
function byChain(role: Role, workItem: WorkItem, state: "working" | "failed", phases: readonly PathPhase[] | null): Reached | null {
  const newest = chainOf(workItem)?.stages.at(-1);
  const marks = newest === undefined ? null : STAGES[newest.kind].marks;
  if (newest === undefined || marks === null || marks.role !== role) return null;
  if (state === "failed" && newest.state === "failed") return { ...(newest.reached === "usage" ? USAGE_LIMIT : (marks.failed ?? { state: "failed", note: "Failed", label: `${marks.label(newest.round)} failed` })), since: null, text: newest.failure === null ? null : asSentence(newest.failure) };
  const of = newest.kind === "build" ? ofPhases(newest.round, phases) : "";
  if (state === "working" && runningStage(workItem) === newest) return { state: "working", note: `${marks.note(newest.round)}${of}`, label: `${marks.label(newest.round)}${of}`, since: newest.startedAt, text: null };
  return null;
}

/**
 * How far a role came by the stage a pane's session runs through the chain
 * command (`WorkItem.paneStage`), or null where the work item carries none,
 * the stage is of another role, or the daemon's chain runs a stage. The
 * role's place works, with the note and the words of the stage's kind and
 * the time the daemon was first told of it, or its broad gate asked for its
 * turn, as the time its age counts from. The daemon's own broad gate asks
 * for its turn as a pane's does, so while the daemon's chain runs a stage,
 * that stage says the place and the pane's stage says none.
 */
function byPane(role: Role, workItem: WorkItem): Reached | null {
  const stage = workItem.paneStage ?? null;
  const marks = stage === null ? null : STAGES[stage.kind].marks;
  if (stage === null || marks === null || marks.role !== role || runningStage(workItem) !== null) return null;
  return { state: "working", note: marks.note(stage.round), label: marks.label(stage.round), since: stage.since, text: null };
}

/**
 * The places of a work item's approval line, in the order framer, crafter,
 * proofer and inspector, or null for a work item that carries no
 * `recorded`, one a daemon of an earlier build sent or one of the look, and
 * for a work item on the direct route the person chose, which makes no
 * records, which carries no destination. A routing's direct, the one the
 * orchestrator judged and the one whose block the person removed alike,
 * keeps its records and has the crafter's place in its route (`ROUTE_PLACES`).
 * Every line holds the four places. A work item that carries no route, as
 * one made before routes were offered or in a repository not on the Owl
 * Chain, has the places of the whole Owl Chain's roles in its route, the
 * crafter's, the proofer's and the inspector's. A work item whose `route`
 * names one has the place of each role whose stages the route runs in its
 * route (`ROUTE_PLACES`). A role whose stages the skeleton of the work
 * item's workflow does not run (`WorkItem.skeleton`,
 * `protocol-skeletons.ts#skeletonRuns`) has its place out of the route:
 * under `inspection-alone`, which runs no review round, that is the
 * proofer, whatever route the routing names and where it carries none. A
 * work item that carries no skeleton, as one of a daemon of an earlier
 * build, has the places of its route alone in its route. Where the routing
 * at the branch's head names the framer in its `Planning` row
 * (`WorkItem.roles`), the framer's place is in the route too, since its
 * chain runs a frame stage before the build; under any other answer of that
 * row, the session's among them, and under none, it is out of the route. A
 * place out of the route is skipped (`SKIPPED`) where nothing says of it,
 * which is where the records' "Not started" (`NOT_STARTED`) would stand, so
 * a finished line holds no place that waits to start; every other state
 * below stands as it does in the route, so a frame, an inspection, a gate's
 * run, a question or a stage of a role out of the route says the place.
 * Where the routing names
 * the session in its `Implementation` row, the crafter's place the records
 * leave not started says "Your session" (`YOUR_SESSION`), since the
 * person's session builds the work, and it has not started either. A null
 * row, null roles and none say nothing. Where the daemon has not read whether
 * a build stands, that place says "Not read" (`NOT_READ`) in place of both. A place's state is the
 * first of these that holds. It waits where an open
 * question of the work item names its role, exactly, as the asker, with
 * that question's text under the line. It works where the work item's chain
 * runs a stage of its role, and where the daemon's chain runs no stage and
 * the work item's `paneStage`, the stage a pane's session runs through the
 * chain command, is of its role. It failed where the chain's newest stage
 * is of its role and failed, with the stage's failure under the line, and
 * waits, with "Usage limit", where that stage ended at its account's usage
 * limit, with the clause that names the account and the reset under it. The
 * broad gate and the inspection are the inspector's place's: it works while either
 * runs, and waits, with "Gate failed", where the newest stage is a broad
 * gate that failed. Otherwise the records say how far it came, and for the
 * inspector the inspection the branch's head holds: finished where it holds,
 * but waiting, with "Check failed" and the check's sentence under the line,
 * where GitHub's check `inspection` failed at that head of an open pull request
 * (`inspection-apart.ts#inspectionApart`), and waiting, with "Inspection lapsed" and the inspection's sentence under the line, where
 * it lapsed. `phases` holds the phases of the plan as the work item's path gives
 * them (`WorkPath.phases`), which the crafter's place counts, or null where no
 * path of it is known, and whether a line stands never hangs on them. It reads
 * these two alone, so no pane's agent state, no hook and no session changes it.
 */
export function approvalPlaces(workItem: WorkItem, phases: readonly PathPhase[] | null = null): ApprovalPlace[] | null {
  const recorded = workItem.recorded;
  const route = workItem.route?.route ?? null;
  if (recorded === undefined || (route === "direct" && workItem.route?.destination === null)) return null;
  const roles = workItem.roles ?? null;
  const skeleton = isSkeletonName(workItem.skeleton) ? workItem.skeleton : null;
  const inRoute: readonly Role[] = [...(roles?.planning === "framer" ? (["framer"] as const) : []), ...ROUTE_PLACES[route ?? "whole"]].filter((role) => skeleton === null || skeletonRuns(skeleton, role));
  const open = parkedWith(workItem) ?? [];
  return ROLES.map((role) => {
    const asked = open.find(({ by }) => by === role);
    const reached: Reached = asked ? { state: "waiting", note: "Needs you", label: "Needs you", since: asked.since, text: asked.asks } : (byChain(role, workItem, "working", phases) ?? byPane(role, workItem) ?? byChain(role, workItem, "failed", phases) ?? byRecords(role, workItem, recorded, phases));
    const name = ROLE_NAME[role];
    const { text, ...shown } = reached !== NOT_STARTED ? reached : !inRoute.includes(role) ? SKIPPED : role === "crafter" && roles?.implementation === "the session" ? YOUR_SESSION : reached;
    return { role, name, ...shown, under: text === null ? null : `${name}: ${text}` };
  });
}

/** The words of a work item's route on the head of its approval line: a route the orchestrator judged, and a routing's direct whose block the person removed, by its judged words (`JUDGED_LABEL`), and every other as the form's "Route" field names the route (`ROUTE_OPTIONS`), or null where the work item carries no route and for the direct route the person chose, which carries no destination and draws no line. */
export function approvalRoute(workItem: WorkItem): string | null {
  const route = workItem.route?.route;
  if (route === "direct") return workItem.route?.destination === null ? null : JUDGED_LABEL.direct;
  if (route !== undefined && route !== "left" && judgedRoute(workItem)) return JUDGED_LABEL[route];
  return ROUTE_OPTIONS.find((option) => option.value === route)?.label ?? null;
}

/** Whether a place has started, which every state but the records' "Not started" (`NOT_STARTED`), the crafter's "Your session" (`YOUR_SESSION`) and "Not read" (`NOT_READ`) and a skip (`SKIPPED`) says: in a work item's view such a place is a button. */
export function placeStarted(place: ApprovalPlace): boolean {
  return place.note !== NOT_STARTED.note && place.note !== YOUR_SESSION.note && place.note !== NOT_READ.note && place.note !== SKIPPED.note;
}

/** What a place's mark says to a pointer and to a screen reader: the role's name, a colon, and its words, with the age where it has one, as in "Proofer: Needs you, 12 min". */
export function placeWords(place: ApprovalPlace, now: number): string {
  const age = ageOf(place.since, now);
  return `${place.name}: ${place.label}${age ? `, ${age}` : ""}`;
}
