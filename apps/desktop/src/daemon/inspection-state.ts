// The inspection a work item's branch holds at its head commit: `cleared`,
// `lapsed` or none, read from git and the committed records alone. The caller
// gives one thing beside the head, the place of the work item's directory
// (`record-source.ts`): its worktree, or the repository's folder where the
// worktree's folder is gone. A caller that gives none has it read in the
// worktree (`record-source.ts#worktreePlace`). Every record under that directory
// is then read as the head commit holds it: the inspection here, and the
// round records, `decisions.md`, `trail/gate.md` and the inspection again
// through `chain/standing.ts#standingOf`. No stored chain, no pane's output and
// no session's event is read, so an edit, a file git ignores and a record
// written and not committed decide nothing. The same reading says what the
// readers refuse of those records (`refusedAt`), which the plan that moves a
// repository's check names, and what the routing at the head says of the
// work item's route and of who plans and who builds it (`routeAt`), and
// which workflow and which inspector module the head chooses
// (`workflowNamedAt`), which the daemon sends with the work item.
//
// Whether an inspection holds is the own answer of the order of the
// skeleton the work item's workflow names at the head
// (`chain/skeletons.ts#stepUnder`), with the workflow read as the daemon's
// parts read it (`workflow-choice.ts#WorkflowReader`): it holds where that
// order owes nothing more at the head. This module holds no rule of its own on what may follow an inspection, and stores nothing; the daemon
// reads it again each time a branch's head moves, when its base gains a
// commit the branch already held, when the watch's read for a merge finds it
// otherwise (`daemon-pull-request.ts`), and when it starts.
import { join, relative } from "node:path";
import type { Inspection, Recorded } from "../shared/protocol-chain";
import type { WorkItemRoute } from "../shared/protocol-route";
import type { SkeletonName } from "../shared/protocol-skeletons";
import type { WorkItem, WorkItemRoles, WorkItemWorkflow } from "../shared/protocol-work-item";
import { lastVerdict } from "./chain-records";
import { routeChoiceOf } from "./chain/routing";
import { ChainStop, ROUTE_OWED_SAYS, stageName } from "./chain/says";
import { roundBase, standingOf } from "./chain/standing";
import { type Standing, type Step, closingRecord, confirmationsOwed, unconfirmedBy } from "./chain/step";
import { skeletonOf, stepUnder } from "./chain/skeletons";
import { OWL_CHAIN, type Workflow, WorkflowRefusal } from "./workflow";
import { type WorkflowReader, workflowChoiceAt, workflowReader } from "./workflow-choice";
import { jsonOrNull, workflowFileOf } from "./workflow-repository";
import { type LapsedPath, commitNamed, fileAt, holdsCommit } from "./commit-reads";
import { ROUTING_FILE, workItemDirectory } from "./decision-record";
import { INSPECTION_FILE, readBaseWord } from "./inspection-records";
import { moduleNamedIn } from "./inspector-repository";
import { lapsesSince } from "./left-steps";
import { type RecordPlace, worktreePlace } from "./record-source";
import { routeRows, routedModelsOf } from "./routing-declaration";

/** The reader of a caller that gives none: no workflow for any work item, so each runs the Owl Chain's skeleton, as under a daemon given no role bundle (`workflow-choice.ts#workflowReader`). */
const NO_BUNDLE: WorkflowReader = workflowReader(undefined);

/** The step the skeleton of the work item's workflow, read at `head` by `workflowOf`, owes on `standing` (`chain/skeletons.ts#stepUnder`). It throws a `ChainStop` with the sentence of a choice or a workflow that does not read, and the skeleton's own, so either reads as records that do not read. */
async function stepAt(workflowOf: WorkflowReader, worktree: string, directory: string, head: string, standing: Standing): Promise<Step> {
  try {
    return stepUnder(skeletonOf(await workflowOf(worktree, directory, head)), standing);
  } catch (error) {
    if (error instanceof WorkflowRefusal) throw new ChainStop(error.message);
    throw error;
  }
}

/**
 * The workflow the work item at `directory` of the worktree chooses at the
 * commit `head`, by its name, and the inspector module that workflow names
 * there (`WorkItem.workflow`), read from the choice and the workflow's file
 * alone, so a file the loaders refuse is named too. A `directory` that is
 * null holds no routing, and the key of `config.json` alone chooses. Null
 * where the choice does not read. It throws what git throws.
 */
export async function workflowNamedAt(worktree: string, directory: string | null, head: string): Promise<WorkItemWorkflow | null> {
  let name: string;
  try {
    ({ name } = await workflowChoiceAt(worktree, directory, head));
  } catch (error) {
    if (error instanceof WorkflowRefusal) return null;
    throw error;
  }
  if (name === OWL_CHAIN) return { name, inspector: OWL_CHAIN };
  const text = await fileAt(worktree, head, workflowFileOf(name));
  const named = (jsonOrNull(text ?? "") as { inspector?: unknown } | null)?.inspector;
  return { name, inspector: named === OWL_CHAIN ? OWL_CHAIN : moduleNamedIn(text) };
}

/** The skeleton of the work item's workflow read at `head`, null where the choice or the file does not read (`WorkItem.skeleton`), and the names of the workflow and its module, from the same read where the workflow reads and from `workflowNamedAt` where it does not or the reader gives none. */
async function workflowAtHead(workflowOf: WorkflowReader, worktree: string, directory: string, head: string): Promise<{ skeleton: SkeletonName | null; workflow: WorkItemWorkflow | null }> {
  let read: Workflow | null;
  try {
    read = await workflowOf(worktree, directory, head);
  } catch (error) {
    if (error instanceof WorkflowRefusal) return { skeleton: null, workflow: await workflowNamedAt(worktree, directory, head) };
    throw error;
  }
  return { skeleton: skeletonOf(read), workflow: read === null ? await workflowNamedAt(worktree, directory, head) : { name: read.workflow, inspector: read.inspector } };
}

/** A commit as a sentence shows it: its first seven characters. */
function shown(commit: string): string {
  return commit.slice(0, 7);
}

/** A lapsed inspection of the commit, and why, whole: the daemon cuts the sentence where it sends it. */
function lapsed(commit: string, why: string): Inspection {
  return { state: "lapsed", commit, why };
}

/** The sentence of a lapsed inspection at a path or a merge (`commit-reads.ts#pathsSinceCleared`): whether the head's content there moved, by a commit or by a merge's resolution, which it names, or the base's and the head does not hold it, or which merge's resolution cannot be read, and why, or which check the base came to name whose steps the branch may have changed there. */
function lapsedSays(lapse: LapsedPath, commit: string): string {
  if (lapse.on === "unread") return `The resolution of merge \`${shown(lapse.merge)}\` after the cleared commit \`${shown(commit)}\` cannot be read: ${lapse.why}.`;
  if (lapse.on === "resolution") return `The resolution of merge \`${shown(lapse.merge)}\` changed \`${lapse.path}\` after the cleared commit \`${shown(commit)}\`.`;
  if (lapse.on === "runner") return `A merge of the base after the cleared commit \`${shown(commit)}\` brought \`${lapse.check}\` as the check that runs the suite, and the branch changes \`${lapse.path}\`, which that check may run from.`;
  if (lapse.on === "head") return `\`${lapse.path}\` changed after the cleared commit \`${shown(commit)}\`.`;
  return `The base's \`${lapse.path}\` changed after the cleared commit \`${shown(commit)}\` forked from it, and the head does not hold the base's content there.`;
}

/** The sentence of a lapsed inspection where no path but a closing record lapsed it: which step the order owes. */
function owedSays(step: Exclude<Step, { is: "cleared" }>, commit: string): string {
  const after = `after the cleared commit \`${shown(commit)}\``;
  if (step.is === "ruling") return `The orchestrator's ruling on a stage's question is owed ${after}.`;
  if (step.is === "parked") return `The work item waits for the answers to its open questions ${after}.`;
  if (step.is === "route") return ROUTE_OWED_SAYS;
  if (step.is === "frame") return `The frame is owed ${after}.`;
  if (step.is === "framed") return `The build of the frame is owed ${after}.`;
  if (step.is === "build") return `${stageName("build", step.phase)} is owed ${after}.`;
  if (step.is === "unplanned") return `A plan for the crafter to build to is owed ${after}.`;
  if (step.is === "reviewed") return `The work item's route takes no inspection, so the order owes none ${after}.`;
  if (step.is === "comments") return `The pass of the person's line comments, batch ${String(step.batch)}, is owed ${after}.`;
  return `${stageName(step.is, step.round)} is owed ${after}.`;
}

/** The sentence of a lapsed inspection whose cleared verdict confirms no close of a finding the last fix pass owes a confirmation: the verifying round is owed, which answers it. */
function unconfirmedSays(round: number, unconfirmed: readonly string[], commit: string): string {
  return `The verdict that cleared \`${shown(commit)}\` holds no \`confirms:\` line for ${unconfirmed.map((name) => `\`${name}\``).join(", ")}, so ${stageName("round", round)}, the verifying round, is owed.`;
}

/** The newest verdict of the inspection the commit `head` holds in the work item's directory, a path under `worktree` (`chain-records.ts#lastVerdict`), or null where it holds none there or the reader refuses a line of it. No edit of the worktree's file moves it. */
export async function verdictAt(worktree: string, directory: string, head: string): Promise<Recorded["verdict"]> {
  const text = await fileAt(worktree, head, join(relative(worktree, directory), INSPECTION_FILE));
  return text === null ? null : lastVerdict(text);
}

/**
 * The inspection the commit `head` holds for the work item's directory, a path
 * under `worktree`, the folder of the clone git is run in, read by the first of these that
 * holds:
 *
 * - The head holds no `inspection.md` in the directory, the reader refuses a
 *   line of it or finds no verdict block, or the newest block reads
 *   `withheld` or `undecided`: no inspection, null.
 * - The repository holds no commit of the name the inspection gives, or the head
 *   does not hold it: lapsed, and the sentence says which.
 * - A record the head holds does not read (`standingOf` throws a
 *   `ChainStop`), the work item's choice of a workflow or its workflow does
 *   not read, or the workflow's skeleton refuses the routing (`stepAt`):
 *   lapsed, and the sentence says what the reader refuses.
 * - The order of the skeleton owes nothing at the head (`stepAt` answers
 *   `cleared`): cleared.
 * - Otherwise lapsed, and the sentence names the first merge whose
 *   resolution cannot be read or path that is no closing record at which
 *   the inspection lapsed by the head, read against the base the order
 *   reads (`Standing.sinceCleared`), or, where none did, the
 *   step the order owes: the ruling on a stage's question, the gate, after a merge of the base whose
 *   resolution git made or where the base stopped naming the check that ran
 *   the suite in its place, or the verifying round, where the verdict confirms
 *   no close of a finding a small last fix pass owes a confirmation
 *   (`chain/step.ts#unconfirmedBy`), naming those findings.
 *
 * `base` is what round 1's target would name for the work item (`roundBase`),
 * a commit where the line does not take the base branch's name. `stored` is
 * the bases the work item stores, among which git finds that branch, and whose
 * `Test runner` the order reads (`chain/standing.ts#standingOf`),
 * and `workflowOf` reads the work item's workflow (`NO_BUNDLE` where none is
 * given). It throws what git throws other than through a `ChainStop`.
 */
export async function inspectionAt(worktree: string, directory: string, head: string, base: string, stored: readonly (string | null)[], workflowOf: WorkflowReader = NO_BUNDLE): Promise<Inspection | null> {
  const verdict = await verdictAt(worktree, directory, head);
  if (verdict === null || verdict.is !== "cleared") return null;
  const whole = await commitNamed(worktree, verdict.commit);
  if (whole === null) return lapsed(verdict.commit, `The repository holds no cleared commit \`${shown(verdict.commit)}\`.`);
  if (!(await holdsCommit(worktree, head, whole))) return lapsed(whole, `The branch no longer holds the cleared commit \`${shown(whole)}\`.`);
  let step: Step;
  let read: string;
  let since: LapsedPath[];
  let unconfirmed: string[] = [];
  try {
    const standing = await standingOf(worktree, directory, head, base, "head", stored);
    step = await stepAt(workflowOf, worktree, directory, head, standing);
    read = standing.directory;
    since = standing.sinceCleared ?? (await lapsesSince(worktree, whole, head, standing.base, read, readBaseWord(standing.verdicts.at(-1)?.base ?? "").commit, standing.baseHead));
    const last = standing.rounds.at(-1);
    if (step.is === "round" && last !== undefined) unconfirmed = unconfirmedBy(standing, confirmationsOwed(last, standing.recordsOnly));
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    return lapsed(whole, `The records at the head do not read: ${error.message.replace(/\.+$/u, "")}.`);
  }
  if (step.is === "cleared") return { state: "cleared", commit: whole, why: null };
  const at = since.find(({ path }) => path === null || !closingRecord(path, read));
  if (at === undefined && step.is === "round" && unconfirmed.length > 0) return lapsed(whole, unconfirmedSays(step.round, unconfirmed, whole));
  return lapsed(whole, at === undefined ? owedSays(step, whole) : lapsedSays(at, whole));
}

/**
 * The inspection the commit `head` of a work item's branch holds: `inspectionAt` on the
 * directory `place` names, read in its folder, and null where `place` is null.
 * Without a `place` it is the one in the worktree, which is null
 * where the worktree holds no directory whose `routing.md` names the branch or two, and for a work item
 * with no branch yet, whose directory no routing names. `workflowOf` is
 * `inspectionAt`'s.
 */
export async function workItemInspection(item: Pick<WorkItem, "worktree" | "branch" | "baseBranch" | "baseCommit">, head: string, workflowOf: WorkflowReader = NO_BUNDLE, place: RecordPlace | null = worktreePlace(item)): Promise<Inspection | null> {
  if (place === null) return null;
  return inspectionAt(place.folder, place.directory, head, roundBase(item.baseBranch, item.baseCommit, head), [item.baseBranch, item.baseCommit], workflowOf);
}

/**
 * What the routing the commit `head` of a work item's branch holds says of
 * its route, in the directory `workItemInspection` reads, given as `place` there: `route`, the
 * route the window shows (`WorkItem.route`), as the whole Owl Chain, the
 * inspection alone, the review alone or direct
 * (`chain/routing.ts#routeChoiceOf`), with the destination its rows give
 * and, where its `route` block leaves the route to the orchestrator, `left`,
 * and where its `Models` row names a stage, `models`
 * (`routing-declaration.ts#routedModelsOf`), `reviewed`, the head itself
 * where the route takes no inspection and the order of the work item's
 * skeleton owes the step `reviewed` there (`stepUnder`, on the skeleton of the
 * workflow read by `workflowOf`, `NO_BUNDLE` where none is given), and
 * `roles`, who plans and who builds as its `Planning` and `Implementation`
 * rows answer (`WorkItem.roles`), from the same read of the file, and
 * `skeleton`, the name of the skeleton of the workflow the work item runs at
 * the head (`WorkItem.skeleton`), null as well where the choice of the
 * workflow or its file does not read, and `workflow`, the names of that
 * workflow and of its inspector module (`WorkItem.workflow`), read by the
 * key of `config.json` alone where the head holds no routing. `route`, `reviewed` and `roles` are
 * null where no place is given or found, where the head holds no routing there that declares a work item,
 * and `reviewed` is null where the records at the head do not read
 * (`standingOf` or `stepUnder` throws a `ChainStop`), which the inspection says
 * where one stands. The workflow is read once at each head, and the order only
 * where the routing answers `Inspection` `none`. It throws what git throws other than through a
 * `ChainStop`.
 */
export async function routeAt(item: Pick<WorkItem, "worktree" | "branch" | "baseBranch" | "baseCommit">, head: string, workflowOf: WorkflowReader = NO_BUNDLE, place: RecordPlace | null = worktreePlace(item)): Promise<{ route: WorkItemRoute | null; reviewed: string | null; roles: WorkItemRoles | null; skeleton: SkeletonName | null; workflow: WorkItemWorkflow | null }> {
  const text = place === null ? "" : ((await fileAt(place.folder, head, join(relative(place.folder, place.directory), ROUTING_FILE))) ?? "");
  const rows = place === null ? null : routeRows(text);
  if (place === null || rows === null) return { route: null, reviewed: null, roles: null, skeleton: null, workflow: await workflowNamedAt(place?.folder ?? item.worktree, place?.directory ?? null, head) };
  const { route, destination } = routeChoiceOf(rows);
  const models = routedModelsOf(text);
  const shown: WorkItemRoute = { route, destination, ...(rows.left === null ? {} : { left: rows.left }), ...(models === null ? {} : { models }) };
  const roles: WorkItemRoles = { planning: rows.planning, implementation: rows.implementation };
  const { skeleton, workflow } = await workflowAtHead(workflowOf, place.folder, place.directory, head);
  if (rows.inspection !== "none") return { route: shown, reviewed: null, roles, skeleton, workflow };
  // A choice or a workflow file that does not read owes no step, as `stepAt` reads a refusal, so `reviewed` is null, as for records that do not read.
  if (skeleton === null) return { route: shown, reviewed: null, roles, skeleton, workflow };
  try {
    const step = stepUnder(skeleton, await standingOf(place.folder, place.directory, head, roundBase(item.baseBranch, item.baseCommit, head), "head", [item.baseBranch, item.baseCommit]));
    return { route: shown, reviewed: step.is === "reviewed" ? head : null, roles, skeleton, workflow };
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    return { route: shown, reviewed: null, roles, skeleton, workflow };
  }
}

/**
 * What the readers refuse of a work item's records as the commit `head` of
 * its branch holds them, in the directory found in its worktree
 * (`decision-record.ts#workItemDirectory`): the sentence
 * of the `ChainStop` that `standingOf` throws, and null where it throws
 * none and where the worktree holds no directory the routing of the branch
 * names. The readers are those of the round records, the broad gate's run
 * and the inspection, which cases hold to the pull request check's answers,
 * and none of the check's other arms, and, where the routing names a
 * crafter and the head holds no round record, the reader of the plan's phases (`plan-record.ts#readPhases`). It throws what git throws other than
 * through a `ChainStop`.
 */
export async function refusedAt(item: Pick<WorkItem, "worktree" | "branch" | "baseBranch" | "baseCommit">, head: string): Promise<string | null> {
  const directory = workItemDirectory(item.worktree, item.branch);
  if (directory === null) return null;
  try {
    await standingOf(item.worktree, directory, head, roundBase(item.baseBranch, item.baseCommit, head), "head", [item.baseBranch, item.baseCommit]);
    return null;
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    return error.message;
  }
}
