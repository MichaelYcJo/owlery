// Why a work item's chain cannot start, and why a person's press of the
// control that starts it is refused, decided from what the chain's
// start (`daemon-chain-start.ts#ChainStartSubject`) reads. Each function takes
// each read of the store, the files and git as a function it calls at the
// point and in the order the subject read it before the decisions stood here,
// so a start refused at a check takes no such read that follows that check,
// and a start taken takes each read once. The adapter, whose declared
// features the refusal reads, is handed as a value, which reads no file.
// None of them writes, commits, starts a chain or sends a message: the
// subject keeps the queue of changes, the waits for a person's word and its
// commit, the write of the chain and the start of its run, and their order.
import { basename, relative } from "node:path";
import type { Offered } from "../shared/new-inspection";
import type { ChainStage } from "../shared/protocol-chain";
import type { RoleAdapter } from "./adapters/adapter";
import { BASE_NAMED_IN_A_PANE, BASE_RECORDED, type ChainBase } from "./chain/standing";
import { DAEMON_ENDED } from "./chain/store";
import { unruledQuestions } from "./chain/stage-rulings";
import { failureAlone } from "./chain/taken-back";
import { inFolder } from "./chain/step";
import type { BaseReads } from "./commit-reads";
import { NO_BRANCH_FOR_CHAIN } from "./daemon-chain-branch";
import { ROLE_FEATURES } from "./daemon-role-sessions";
import type { DecisionRecord } from "./decision-record-text";
import type { StoredRoute } from "./repositories";
import { recordsLeft, unplacedSays } from "./session-left";
import type { NoCommit, Stands } from "./worktree-stands";

/** Why no chain runs for a work item whose person chose the direct route, in the "New work item" form, in a Claude Code pane or in the work item's view, where no directory of the records names its branch. */
export const DIRECT_NO_CHAIN = "The work item's route makes no AICD records, so no chain runs for it.";

/** Why a press of "New inspection", "First inspection" or "Continue chain" is refused for a work item whose person chose the direct route and whose branch no directory of the records names: the route keeps no records an inspection could stand in, and "Route…" in the view declares them. */
export const DIRECT_NO_INSPECTION = "The work item's route makes no AICD records, so it takes no inspection. Choose a route that makes them in \"Route…\" first, which declares the work item's records.";

/** Why no chain starts for a work item whose record holds an open question of its batch. */
export const BATCH_WAITS = "The work item waits for the answers of its batch, on the question screen.";

/** Why no chain starts for a work item whose record holds an open question outside its batch. */
export const QUESTIONS_WAIT = "The work item waits for the answers to its open questions. Answer them first.";

/**
 * What ends a refusal of a chain's start, which each place that refuses one
 * decides, and which no reader tells from the sentence. `person`: no stage,
 * later read or act of Owlery ends it, so only an act of the person does,
 * though a session they set to work may do it for them. `itself`: it ends
 * with what the sentence names, as a chain, a session or a pane's agent at
 * work, a merge Owlery takes back or a pull request that merged. `read`: git
 * or a file gave no answer, so nothing was judged and a later read judges it
 * (`read-failures.ts`). A merge of the base whose start is refused calls the
 * person by it (`daemon-bring-up.ts#BringUpSubject.onTip`). What a chain's
 * open questions and a stage or an agent of a pane refuse is `itself` though
 * the person may have to end it, since the work item's line asks for the
 * answer, and nothing tells a stage or an agent that was left from one at work.
 */
export type RefusalEnds = "person" | "itself" | "read";

/** A refusal of a chain's start that is no wait for answers: the sentence a window shows, and what ends it. */
export interface StartRefusal {
  says: string;
  ends: RefusalEnds;
}

/** What a start that something else than a wait refuses throws (`daemon-chain-start.ts#ChainStartSubject.beginChain`), with the refusal's sentence as its message. */
export class StartRefused extends Error {
  constructor(readonly refusal: StartRefusal) {
    super(refusal.says);
  }
}

/**
 * A refusal of a chain's start that is a wait, which the answers end: what
 * the start waits for, and the sentence a window shows. `request`: another
 * work item of the request holds an open question of its batch or no batch yet
 * (`StartReads.batchHeld`). `questions`: the work item's own record holds an
 * open question (`BATCH_WAITS`, `QUESTIONS_WAIT`). A reader tells a wait from
 * any other refusal by this value, and not by the sentence.
 */
export interface StartWait {
  waits: "request" | "questions";
  says: string;
}

/** Why no chain starts for a work item while an agent that a pane's session of it started has not ended: the session's own turn can have ended meanwhile, so the sentence names the agent, and the close of the pane, which ends the refusal where the agent's end never comes. */
export function paneAgentWorksSays(workItemId: number): string {
  return `An agent that the session in a pane of work item ${String(workItemId)} started still works, and a round reads a tree nothing is changing. The work item's chain can start once that agent has ended. Closing the pane ends the agent.`;
}

/** What a start that a wait refuses throws (`daemon-chain-start.ts#ChainStartSubject.beginChain`), with the wait's sentence as its message. */
export class StartWaits extends Error {
  constructor(readonly wait: StartWait) {
    super(wait.says);
  }
}

/** What a start throws that is refused because a chain of the work item already runs (`daemon-chain-start.ts#ChainStartSubject.beginChain`), with the refusal's sentence as its message: nothing is stored for it (`chain-restart.ts#refusalStored`), also where that run ended before the refusal is read. */
export class ChainRuns extends Error {}

/** What ends the refusal a start threw: as the refusal says (`StartRefusal`); `itself` for a chain that runs, and for a wait, whose answers the work item's line asks for in a row of its own; and `read` for any other error, which a read of git, of a file or of the store threw. */
export function refusalEnds(thrown: unknown): RefusalEnds {
  if (thrown instanceof StartRefused) return thrown.refusal.ends;
  return thrown instanceof StartWaits || thrown instanceof ChainRuns ? "itself" : "read";
}

/** A work item as the refusal of its chain's start reads it, each member as `repositories.ts#StoredWorkItem` holds it. */
export interface RefusedItem {
  worktree: string;
  branch: string | null;
  baseBranch: string | null;
  route: Pick<StoredRoute, "route"> | null;
  pullRequest: { number: number; state: string } | null;
  chain: { stages: readonly Pick<ChainStage, "kind" | "state" | "round" | "failure" | "reached" | "recordsLeft">[] } | null;
}

/** A work item with its repository, as the refusal of its chain's start reads it. */
export interface RefusedHeld {
  item: RefusedItem;
  repository: { folder: string };
}

/** What the refusal of a chain's start reads, each where `whyNoStart` asks for it, so a read follows every check before it as it did in the subject. */
export interface StartReads<H extends RefusedHeld> {
  /** The work item of the id, with its repository, or undefined where the daemon keeps none (`repositories.ts#RepositoryStore.workItem`). */
  workItem: (id: number) => H | undefined;
  /** Whether a chain of the work item is running (`ChainStartUses.chains`). */
  running: (id: number) => boolean;
  /** Whether an agent that a pane's session of the work item started has not ended (`daemon-work-items.ts#WorkItemsSubject.paneAgentWorks`). */
  paneAgentWorks: (id: number) => boolean;
  /** Whether a session of the work item, or such an agent, is working (`daemon-work-items.ts#WorkItemsSubject.works`). */
  works: (id: number) => boolean;
  /** Every directory of the worktree's records that names the branch (`decision-record.ts#workItemDirectories`). */
  directories: (worktree: string, branch: string | null) => string[];
  /** Where the worktree stands, with the commit of the base's name given (`worktree-stands.ts#standsAt`). */
  stands: (worktree: string, base: string | undefined) => Promise<Stands | null>;
  /** Why the worktree cannot take a commit on the branch, from where it stands (`worktree-stands.ts#noCommitFrom`). */
  whyNoCommit: (worktree: string, branch: string, stands: Stands | null) => Promise<NoCommit | null>;
  /** Why the worktree's records stand in the earlier form, or null (`records-migration.ts#earlierRecordsSays`). */
  earlierRecords: (worktree: string, branch: string) => string | null;
  /** The worktree's records root, or null where it holds none (`records-place.ts#rootOf`). */
  root: (worktree: string) => string | null;
  /** The command the `Broad gate` key of the records root's `config.json` names (`records-place.ts#readRecordsPlace`). */
  broadGate: (worktree: string) => string | null | undefined;
  /** Each path of the worktree that holds a change no commit holds, those inside its submodules among them (`commit-reads.ts#uncommittedPaths`). */
  uncommitted: (worktree: string) => Promise<string[]>;
  /** What the refusal over such a path adds where it stands inside a submodule (`submodule-loose.ts#insideSays`). */
  insideSays: (worktree: string, path: string) => Promise<string>;
  /** The worktree's head, read on its own (`commit-reads.ts#worktreeHead`). */
  head: (worktree: string) => Promise<string>;
  /** Why no chain starts over a record of the work item in its directory that the head does not hold as it stands, among the paths `uncommitted` gave, or null (`loose-records.ts#whyNoStartOver`). */
  looseRecord: (held: H, directory: string, head: string, paths: readonly string[]) => Promise<string | null>;
  /** The reads of the chain's base at the head (`daemon-chain-start.ts#baseReads`). */
  baseReads: (held: H, stands: Stands | null) => BaseReads;
  /** The base round 1's record names, at the head (`chain/standing.ts#recordedBase`). */
  recordedBase: (worktree: string, directory: string, head: string) => Promise<string | null>;
  /** The base the chain reads its branch against at the head (`daemon-chain-run.ts#ChainRunSubject.chainBase`). */
  chainBase: (held: H, directory: string | null, head: string, reads: BaseReads) => Promise<ChainBase>;
  /** Why the branch has no base to be read against (`chain/standing.ts#whyNoBase`). */
  whyNoBase: (reads: BaseReads, head: string, base: ChainBase, how: string) => Promise<string | null>;
  /** Why the branch took another work item's commit its base does not hold (`chain/standing.ts#whyTookUnmerged`). */
  whyTookUnmerged: (worktree: string, head: string, base: ChainBase, own: string | null) => Promise<string | null>;
  /** How many commits the branch holds after the base's commit, or null where git could not count them (`branch-since-base.ts#newCommits`). */
  newCommits: (repo: string, branch: string, baseCommit: string) => Promise<number | null>;
  /** The adapter the daemon starts role sessions through. */
  adapter: Pick<RoleAdapter, "name" | "features">;
  /** The work item's record in its directory, as its worktree holds it, or null where none stands; it throws where the record stands and cannot be read (`repository-file.ts#repositoryFileText`, `decision-record-text.ts#readDecisionRecord`). */
  record: (directory: string) => Pick<DecisionRecord, "noBatch" | "questions" | "stageQuestions" | "decisions" | "steps"> | null;
  /** Whether the plan in the work item's directory, as its worktree holds it, reads and holds the phase open (`plan-record.ts#readPhases`). */
  phaseOpen: (directory: string, phase: number) => boolean;
  /** Why a start of the work item waits for its request, or null (`daemon-chain-start.ts#ChainStartSubject.batchHeld`). */
  batchHeld: (id: number) => string | null;
  /** Why no word is written over a record that the worktree holds as the chain's last stage committed it, or null where it holds none so (`session-left.ts#overCommitted`). */
  overCommitted: (held: H) => Promise<string | null>;
}

/**
 * Why a chain cannot start for a work item something can run in
 * (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), as a sentence a window
 * shows as it is with what ends the refusal (`StartRefusal`), or as a
 * `StartWait` with that sentence where the reason is
 * a wait, or null where it can. The first of these that holds is
 * the reason: a chain of the work item is running; an agent that a pane's
 * session of it started has not ended (`paneAgentWorksSays`); a session of
 * it is working; its pull request merged, which leaves no step of its route to run;
 * the person chose the direct route for it, in the "New work item"
 * form, in a Claude Code pane or in the work item's view, and no directory
 * of its worktree's records names its branch (`DIRECT_NO_CHAIN`), since a
 * routing that names the branch stands over the person's answer; the work
 * item has no branch yet (`daemon-chain-branch.ts#NO_BRANCH_FOR_CHAIN`); the
 * worktree cannot take a commit (`worktree-stands.ts#noCommitFrom`); its
 * records stand in the earlier form, a root of it in place of the records
 * root, the work item's own directory under one, or records of that form in
 * its directory under the records root
 * (`records-migration.ts#earlierRecordsSays`), which the sentence names
 * `migrate` for; it holds no records root; the `Broad gate` key of its
 * `config.json` holds no command, so no gate could pass and a round would be
 * spent for nothing; two directories of its records name the branch; it
 * holds a change no commit holds, or an untracked file, outside the work
 * item's directory, and anywhere where the work item has no directory yet,
 * unless the newest stage of its stored chain is a build stage that did not
 * finish, one that finished with its phase open and a question of it that has
 * no ruling, since it asked and left no phase record, a ruling during the build, a stage of kind `ruling` and round 0,
 * which follows a build that asked, or a fix pass the daemon's end cut
 * (`chain/store.ts#DAEMON_ENDED`), a clause that names a copy after it or
 * none (`chain/taken-back.ts#failureAlone`), or that ended at the usage limit
 * (`ChainStage.reached`): the next build of the phase, or the next
 * fix pass, is given what it left as its draft, and any other finished build
 * stage is refused, one that asked and closed its phase among them: its
 * record was committed over a clean tree, so the change is a person's, and
 * the round after the last phase starts on a clean tree; a record in the work
 * item's directory that a stage writes whole stands as the head does not hold
 * it, and neither Owlery's own stage nor its own judgment left it there for
 * the next run to take up (`StartReads.looseRecord`), since that stage would write over it; the
 * branch left the base its chain reads it against
 * (`chain/standing.ts#whyNoBase`), which is the base round 1's record names
 * where one stands and the work item's stored base otherwise; the branch
 * took another work item's commit that base does not hold
 * (`chain/standing.ts#whyTookUnmerged`); the chain has no base commit; git
 * could not count the commits its branch holds after it, or its branch holds
 * none; the adapter cannot launch a role; the work item holds its batch, and
 * its record holds an open question of that batch (`BATCH_WAITS`), or
 * another work item of its request holds an open question of its own batch
 * or holds no batch yet (`StartReads.batchHeld`); or its record holds an
 * open question that parks it (`QUESTIONS_WAIT`). None of these waits on a
 * question is asked where the start has the records to look at first
 * (`session-left.ts#recordsLeft`, `StartReads.overCommitted`): no answer is
 * taken before it has, and the question can be the text of the last stage's
 * session. The run then reads the record itself once it has looked, and
 * parks or rests on what still waits (`chain-turn.ts#stepAct`). A work item that holds no batch yet is held
 * by none of the batch's sentences, so the judgment of its route and its
 * frame, whose commits write its batch
 * (`stages-before-build.ts#recordRouteJudgment`, `#recordFrame`), run while
 * the rest of its request waits. It throws where the record stands and
 * cannot be read. Each read handed as a function is taken only where every
 * check before it passed, and the head is read on its own only where the
 * read of where the worktree stands gave none.
 */
export async function whyNoStart<H extends RefusedHeld>(workItemId: number, reads: StartReads<H>): Promise<StartRefusal | StartWait | null> {
  const persons = (says: string): StartRefusal => ({ says, ends: "person" });
  const passes = (says: string): StartRefusal => ({ says, ends: "itself" });
  const held = reads.workItem(workItemId);
  if (!held) return passes(`no work item ${String(workItemId)}`);
  const { worktree, branch } = held.item;
  if (reads.running(workItemId)) return passes(`The chain of work item ${String(workItemId)} is already running.`);
  if (reads.paneAgentWorks(workItemId)) return passes(paneAgentWorksSays(workItemId));
  if (reads.works(workItemId)) return passes(`A session of work item ${String(workItemId)} is working, and a round reads a tree nothing is changing. Its chain can start once the session has finished.`);
  const { pullRequest } = held.item;
  if (pullRequest?.state === "merged") return passes(`The work item's pull request #${String(pullRequest.number)} merged, so no step of its route is left to run.`);
  // A routing that names the branch stands over the person's answer, as the person's step in by an edit of `routing.md`.
  if (held.item.route?.route === "direct" && reads.directories(worktree, branch).length === 0) return persons(DIRECT_NO_CHAIN);
  if (branch === null) return persons(NO_BRANCH_FOR_CHAIN);
  const stands = await reads.stands(worktree, held.item.baseBranch ?? undefined);
  const why = await reads.whyNoCommit(worktree, branch, stands);
  if (why !== null) return { says: `Owlery cannot commit a record in the worktree now: ${why.why}.`, ends: why.unread === true ? "read" : "person" };
  const earlier = reads.earlierRecords(worktree, branch);
  if (earlier !== null) return persons(earlier);
  const root = reads.root(worktree);
  if (root === null) return persons("The worktree holds no place for work records, so a round's record has nowhere to stand. Set up the records in the repository, and bring them onto this branch.");
  if ((reads.broadGate(worktree) ?? "").trim() === "") return persons(`${root}/config.json of the worktree names no command under "Broad gate", so no broad gate can run on this branch and no inspection can be given. Name the repository's check there, and commit it.`);
  const directories = reads.directories(worktree, branch);
  if (directories.length > 1) return persons(`Two directories of the worktree's records name the branch ${branch}: ${directories.map((directory) => relative(worktree, directory)).join(" and ")}. Owlery cannot tell which is the work item's.`);
  const [directory] = directories;
  const newest = held.item.chain?.stages.at(-1);
  // Asked before the reads of the branch below, which take a work item with no directory for a new one and its commits for another's.
  if (directory === undefined && newest !== undefined && recordsLeft(held.item)) return persons(`${unplacedSays(branch, newest)}.`);
  const inside = directory === undefined ? null : relative(worktree, directory);
  const uncommitted = await reads.uncommitted(worktree);
  const loose = uncommitted.filter((path) => inside === null || !inFolder(path, inside));
  // A build stage that failed left its draft, and so did a build that asked, whose ruling during the build, round 0, is then the newest stage, and a fix pass the daemon's end cut or the usage limit ended: the next build of the phase, or the next fix pass, is given those files, and the start goes on from them.
  const drafted = newest !== undefined && ((newest.kind === "build" && newest.state !== "finished") || (newest.kind === "ruling" && newest.round === 0) || (newest.kind === "fix-pass" && (failureAlone(newest.failure) === DAEMON_ENDED || newest.reached === "usage")));
  // Nothing here tells a build's draft from a file the person changed after it, so the next build's prompt says that either may have left a path and that it undoes none it cannot tell is a stage's (`chain/prompts.ts#draftLines`).
  // A build that asked and left no phase record left its draft as well, and its ruling, which the order owes first, is not listed yet where the daemon ended or a hold came before it.
  const asked = (): boolean => {
    if (directory === undefined || newest?.kind !== "build" || !reads.phaseOpen(directory, newest.round)) return false;
    const { stageQuestions, decisions, steps, questions } = reads.record(directory) ?? { stageQuestions: [], decisions: [], steps: [], questions: [] };
    return unruledQuestions({ stageQuestions, decisions, steps, questions }).some(({ at }) => at.stage === "build" && at.number === newest.round);
  };
  if (loose.length > 0 && !drafted && !asked()) return persons(`The worktree holds a change no commit holds, at ${loose[0] ?? ""}${loose.length > 1 ? ` and ${String(loose.length - 1)} more` : ""}. A round reads a committed tree: commit the change or remove it first.${await reads.insideSays(worktree, loose[0] ?? "")}`);
  const head = stands?.head ?? (await reads.head(worktree));
  const over = directory === undefined ? null : await reads.looseRecord(held, directory, head, uncommitted);
  if (over !== null) return persons(over);
  const baseReads = reads.baseReads(held, stands);
  const recorded = directory === undefined ? null : await reads.recordedBase(worktree, directory, head);
  const base = await reads.chainBase(held, directory ?? null, head, baseReads);
  const left = await reads.whyNoBase(baseReads, head, base, recorded === null ? BASE_NAMED_IN_A_PANE : BASE_RECORDED);
  if (left !== null) return persons(left);
  const took = await reads.whyTookUnmerged(worktree, head, base, directory === undefined ? null : basename(directory));
  if (took !== null) return persons(took);
  if (base.commit === null) return persons("The work item records no commit its branch was cut at, so a round has no base to read the branch against.");
  const ahead = await reads.newCommits(held.repository.folder, branch, base.commit);
  if (ahead === null) return { says: "Git could not count the commits the branch holds after its base.", ends: "read" };
  if (ahead === 0) return persons("The branch holds no commit after its base, so a round has nothing to read.");
  const lacks = ROLE_FEATURES.filter((feature) => !reads.adapter.features.includes(feature));
  if (lacks.length > 0) return persons(`the ${reads.adapter.name} adapter cannot launch a role: it does not declare ${lacks.join(" and ")}`);
  if (recordsLeft(held.item) || (await reads.overCommitted(held)) !== null) return null;
  const record = directory === undefined ? null : reads.record(directory);
  // Only a work item that holds its batch waits for its request: one that holds none yet runs the step that writes it.
  if (record !== null && (record.noBatch !== null || record.questions.some((question) => question.asked === "batch"))) {
    if (record.questions.some((question) => question.asked === "batch" && question.state.is === "open")) return { waits: "questions", says: BATCH_WAITS };
    const requestWaits = reads.batchHeld(workItemId);
    if (requestWaits !== null) return { waits: "request", says: requestWaits };
  }
  if (record !== null && record.questions.some((question) => question.state.is === "open")) return { waits: "questions", says: QUESTIONS_WAIT };
  return null;
}

/** What the refusal of a press of the control that starts the chain reads, each where `pressOffered` asks for it. */
export interface PressReads<H extends RefusedHeld> {
  /** What the work item offers, as the lists carry it at the press's turn (`shared/new-inspection.ts#inspectionOffer` of `daemon-work-items.ts#WorkItemsSubject.workItemOf`). */
  offer: (held: H) => Offered;
  /** Every directory of the worktree's records that names the branch (`decision-record.ts#workItemDirectories`). */
  directories: (worktree: string, branch: string | null) => string[];
  /** The stage a pane's session runs in the work item, or null (`daemon-work-items.ts#WorkItemsSubject.paneStageOf`). */
  paneStage: (held: H) => object | null;
}

/** Why a press is refused while a stage of a pane's chain stands in the work item (`WorkItem.paneStage`), which the reads of a start do not see: both chains would run the branch's next step. A stage that a live pane's session left stands until that pane closes, so the sentence names that too. */
export const PANE_STAGE_RUNS = "A pane of the work item runs a stage of the chain, so Owlery starts no second chain beside it. Press again once that stage has ended. If the pane's session left the stage, close the pane first.";

/**
 * What a press of the control that starts the chain of a work item the
 * daemon keeps and something can run in starts, or the sentence it is
 * refused with: where the work item offers nothing as the lists carry it,
 * the offer's own sentence, so a second press after a first that started the
 * chain is refused because the chain runs; for a work item on the direct
 * route whose branch no directory of its records names, `DIRECT_NO_INSPECTION`;
 * and while a pane's session runs a stage there, `PANE_STAGE_RUNS`.
 * The directories are read only for a work item on the direct route that
 * offers a start of its chain. A press it takes can still be refused by the start
 * (`whyNoStart`).
 */
export function pressOffered<H extends RefusedHeld>(held: H, reads: PressReads<H>): Offered {
  const offer = reads.offer(held);
  if ("refused" in offer) return offer;
  if (held.item.route?.route === "direct" && reads.directories(held.item.worktree, held.item.branch).length === 0) return { refused: DIRECT_NO_INSPECTION };
  if (reads.paneStage(held) !== null) return { refused: PANE_STAGE_RUNS };
  return offer;
}
