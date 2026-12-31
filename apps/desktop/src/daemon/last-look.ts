import type { Look } from "../shared/protocol";
import type { Inspection } from "../shared/protocol-chain";
import type { Decision, Question, Unread } from "../shared/protocol-decisions";
import type { AskedQuestion, SessionInfo } from "../shared/protocol-sessions";
import type { Changes, CommitInfo, FileChange, LineIs, LineState, LineWhy, WorkItem } from "../shared/protocol-work-item";
import { chainOf, isChain } from "./chain/store";
import { isPullRequest, pullRequestOf } from "./github";
import { type AsideWords, type SetAside, StateFile, asideSays } from "./state-file";
import { isWorktreeSetup, setupOf } from "./worktree-setup";

const FILE = "last-look.json";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isTextOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";
const isNumberOrNull = (value: unknown): value is number | null => value === null || typeof value === "number";

/** The fields of a session that came after the first look was written: `stateQuestions`, which came with the questions an agent asks. A look written by a build before it does not hold it, and it is read as `lookOf` reads an absent one. */
type SessionCameLater = "stateQuestions";
/** A session as a look's file holds one: every field of the protocol's, the ones that came later absent or of the protocol's type. */
type WrittenSession = Omit<SessionInfo, SessionCameLater> & Partial<Pick<SessionInfo, SessionCameLater>>;

function isAskedQuestion(value: unknown): value is AskedQuestion {
  return isRecord(value) && typeof value.asks === "string" && Array.isArray(value.options) && value.options.every(isOption) && typeof value.multiple === "boolean";
}

function isSession(value: unknown): value is WrittenSession {
  const session = value as Partial<SessionInfo> | null;
  return (
    typeof session === "object" &&
    session !== null &&
    typeof session.id === "number" &&
    typeof session.kind === "string" &&
    typeof session.alive === "boolean" &&
    (session.workItemId === null || typeof session.workItemId === "number") &&
    (session.state === null || session.state === "working" || session.state === "waiting" || session.state === "finished") &&
    isNumberOrNull(session.stateSince) &&
    isTextOrNull(session.stateText) &&
    isTextOrNull(session.stateTool) &&
    (session.stateQuestions === undefined || session.stateQuestions === null || (Array.isArray(session.stateQuestions) && session.stateQuestions.every(isAskedQuestion))) &&
    (session.agentWorks === undefined || session.agentWorks === true)
  );
}

function isCommit(value: unknown): value is CommitInfo {
  return isRecord(value) && typeof value.hash === "string" && typeof value.subject === "string" && typeof value.at === "number" && isNumberOrNull(value.added) && isNumberOrNull(value.removed);
}

function isFileChange(value: unknown): value is FileChange {
  return isRecord(value) && typeof value.path === "string" && isNumberOrNull(value.added) && isNumberOrNull(value.removed);
}

function isChanges(value: unknown): value is Changes {
  return isRecord(value) && typeof value.files === "number" && typeof value.added === "number" && typeof value.removed === "number" && Array.isArray(value.list) && value.list.every(isFileChange);
}

function isDecision(value: unknown): value is Decision {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    (value.kind === "route" || value.kind === "default" || value.kind === "scope" || value.kind === "answered" || value.kind === "chosen" || value.kind === "fold" || value.kind === "local") &&
    typeof value.says === "string" &&
    typeof value.grounds === "string" &&
    (value.heavy === undefined || isTextOrNull(value.heavy)) &&
    isTextOrNull(value.by) &&
    (value.state === "decided" || value.state === "reversed" || value.state === "applied" || value.state === "returned" || value.state === "carried") &&
    isTextOrNull(value.reversal) &&
    isTextOrNull(value.landed) &&
    isNumberOrNull(value.since)
  );
}

function isOption(value: unknown): value is Question["options"][number] {
  return isRecord(value) && typeof value.label === "string" && typeof value.implies === "string";
}

function isQuestion(value: unknown): value is Question {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.asks === "string" &&
    typeof value.grounds === "string" &&
    isTextOrNull(value.by) &&
    Array.isArray(value.options) &&
    value.options.every(isOption) &&
    isTextOrNull(value.default) &&
    isTextOrNull(value.answer) &&
    isNumberOrNull(value.since)
  );
}

function isUnread(value: unknown): value is Unread {
  return isRecord(value) && typeof value.line === "number" && typeof value.why === "string";
}

function isInspection(value: unknown): value is Inspection {
  return isRecord(value) && (value.state === "cleared" || value.state === "lapsed") && typeof value.commit === "string" && isTextOrNull(value.why);
}

/** Each value a line state's `is` and `why` take beside null (`protocol-work-item.ts#LineState`), as keys, so a value the protocol adds is one the type checker asks for here. */
const LINE_IS: Record<LineIs, true> = { waiting: true, lapsed: true, working: true, cleared: true, finished: true };
const LINE_WHY: Record<LineWhy, true> = { question: true, batch: true, request: true, stopped: true, took: true, pane: true, prerequisites: true, stage: true, between: true, usage: true, "pane-stage": true, framing: true, lapsed: true, wrote: true, changes: true, merge: true, checks: true, check: true, merged: true, closed: true, release: true, cleared: true, "pull-request": true, reviewed: true };

/** Whether a value is null or one of the keys given. */
const isKeyOrNull = (value: unknown, keys: object): boolean => value === null || (typeof value === "string" && Object.hasOwn(keys, value));

function isLineState(value: unknown): value is LineState {
  return isRecord(value) && isKeyOrNull(value.is, LINE_IS) && isKeyOrNull(value.why, LINE_WHY) && isNumberOrNull(value.since);
}

/** The fields of a work item that came after the first look was written: the ones that came with the repositories, `setup`, which came with the worktree's setup, and `decisions`, `questions` and `unread`, which came with the work item's record, `behindBase`, which came with the count behind the base, `chain`, which came with the chain, `pullRequest`, which came with the pull request stage, and `inspection`, which came with the inspection reading the look keeps. A look written by a build before one of them does not hold it, and each is read as `lookOf` reads an absent one. */
type CameLater = "repoId" | "pinned" | "muted" | "groupId" | "archivedAt" | "setup" | "decisions" | "questions" | "unread" | "behindBase" | "chain" | "pullRequest" | "inspection";
/** A work item as a look's file holds one: every field of the protocol's, the ones that came later absent or of the protocol's type. */
type WrittenWorkItem = Omit<WorkItem, CameLater> & Partial<Pick<WorkItem, CameLater>>;

function isWorkItem(value: unknown): value is WrittenWorkItem {
  const item = value as Partial<WorkItem> | null;
  return (
    typeof item === "object" &&
    item !== null &&
    typeof item.id === "number" &&
    typeof item.title === "string" &&
    typeof item.repo === "string" &&
    (typeof item.branch === "string" || item.branch === null) &&
    typeof item.worktree === "string" &&
    typeof item.createdAt === "number" &&
    typeof item.repoName === "string" &&
    isTextOrNull(item.baseCommit) &&
    isTextOrNull(item.baseBranch) &&
    isNumberOrNull(item.aheadOfBase) &&
    (item.behindBase === undefined || isNumberOrNull(item.behindBase)) &&
    isNumberOrNull(item.newCommits) &&
    (item.commits === null || (Array.isArray(item.commits) && item.commits.every(isCommit))) &&
    (item.changes === null || isChanges(item.changes)) &&
    (item.repoId === undefined || typeof item.repoId === "number") &&
    (item.pinned === undefined || typeof item.pinned === "boolean") &&
    (item.muted === undefined || typeof item.muted === "boolean") &&
    (item.groupId === undefined || isNumberOrNull(item.groupId)) &&
    (item.archivedAt === undefined || isNumberOrNull(item.archivedAt)) &&
    (item.setup === undefined || item.setup === null || isWorktreeSetup(item.setup)) &&
    (item.decisions === undefined || (Array.isArray(item.decisions) && item.decisions.every(isDecision))) &&
    (item.questions === undefined || (Array.isArray(item.questions) && item.questions.every(isQuestion))) &&
    (item.unread === undefined || (Array.isArray(item.unread) && item.unread.every(isUnread))) &&
    (item.chain === undefined || item.chain === null || isChain(item.chain)) &&
    (item.pullRequest === undefined || item.pullRequest === null || isPullRequest(item.pullRequest)) &&
    (item.inspection === undefined || item.inspection === null || isInspection(item.inspection)) &&
    (item.state === undefined || isLineState(item.state))
  );
}

function isLook(value: unknown): value is { at: number; sessions: WrittenSession[]; workItems: WrittenWorkItem[] } {
  const look = value as Partial<Look> | null;
  return typeof look === "object" && look !== null && typeof look.at === "number" && Array.isArray(look.sessions) && look.sessions.every(isSession) && Array.isArray(look.workItems) && look.workItems.every(isWorkItem);
}

/**
 * Only the fields of a look, each entry a copy, a session's questions with
 * their choices, and a work item's commits, its changes, its decisions, its
 * questions and what the reader did not read of its record among it: what
 * the lists or a file's entries carry beyond them, or become afterwards, is
 * not the look's. A session without a field that came later is read with no
 * question, and one without `agentWorks` is read without it, by its state
 * alone. A work item without a field that came later
 * gets that field's empty value: the id 0, which no repository bears, no
 * pin, no mute, no group, no archive, no setup, no decision, no question,
 * nothing unread, no permission request, no count behind the base, no chain and no pull request. A work item's inspection reading is kept as the
 * lists carried it: an inspection with its state, its cleared commit and its
 * sentence, a null as null, and an absent `inspection` left out, so a look
 * tells a head the daemon read and found no inspection at from one it had
 * not read. A work item's line state is kept as the lists carried it
 * (`line-state.ts#lineState`), and an absent `state`, as a build before it
 * wrote, is left out. The decisions and the questions a look holds, each under its work
 * item's id with its id and its state, are what the window had listed of the
 * work item's record as the person last looked. Which heavy decisions the
 * person read is another record (`heavy-reads.ts`).
 */
function lookOf(at: number, sessions: readonly WrittenSession[], workItems: readonly WrittenWorkItem[]): Look {
  return {
    at,
    sessions: sessions.map(({ id, kind, alive, workItemId, state, stateSince, stateText, stateTool, stateQuestions, agentWorks }) => ({
      id,
      kind,
      alive,
      workItemId,
      state,
      stateSince,
      stateText,
      stateTool,
      stateQuestions: stateQuestions ? stateQuestions.map(({ asks, options, multiple }) => ({ asks, options: options.map(({ label, implies }) => ({ label, implies })), multiple })) : null,
      ...(agentWorks === undefined ? {} : { agentWorks }),
    })),
    workItems: workItems.map(({ id, title, repoId, repo, repoName, branch, worktree, createdAt, baseCommit, baseBranch, aheadOfBase, behindBase, newCommits, commits, changes, pinned, muted, groupId, archivedAt, setup, decisions, questions, unread, chain, pullRequest, inspection, state }) => ({
      id,
      title,
      repoId: repoId ?? 0,
      repo,
      repoName,
      branch,
      worktree,
      createdAt,
      baseCommit,
      baseBranch,
      aheadOfBase,
      behindBase: behindBase ?? null,
      newCommits,
      commits: commits && commits.map(({ hash, subject, at, added, removed }) => ({ hash, subject, at, added, removed })),
      changes: changes && { files: changes.files, added: changes.added, removed: changes.removed, list: changes.list.map(({ path, added, removed }) => ({ path, added, removed })) },
      pinned: pinned ?? false,
      muted: muted ?? false,
      groupId: groupId ?? null,
      archivedAt: archivedAt ?? null,
      setup: setup ? setupOf(setup) : null,
      decisions: (decisions ?? []).map(({ id, kind, says, grounds, by, state, reversal, landed, since }) => ({ id, kind, says, grounds, by, state, reversal, landed, since })),
      questions: (questions ?? []).map(({ id, asks, grounds, by, options, default: taken, answer, since }) => ({ id, asks, grounds, by, options: options.map(({ label, implies }) => ({ label, implies })), default: taken, answer, since })),
      unread: (unread ?? []).map(({ line, why }) => ({ line, why })),
      chain: chain ? chainOf(chain) : null,
      pullRequest: pullRequest ? pullRequestOf(pullRequest) : null,
      ...(inspection === undefined ? {} : { inspection: inspection && { state: inspection.state, commit: inspection.commit, why: inspection.why } }),
      ...(state === undefined ? {} : { state: { is: state.is, why: state.why, since: state.since } }),
    })),
  };
}

/** What the store says of a `last-look.json` it could not read (`state-file.ts#asideSays`). */
const WORDS: AsideWords = { what: "its note of when you last looked", did: "started with none", lost: "no later look" };

/**
 * The daemon's record of when a person last looked: the time, and the
 * sessions and the work items as they were listed then. It is one record,
 * which a later look replaces. Like the repositories it is the daemon's
 * state: it lives in `last-look.json` in the run directory, readable by the
 * user alone, and is read at start, so the look outlives the daemon. A file
 * whose entries lack a field of the protocol's, as one a build before that
 * field wrote, is no look, but for the fields of a work item that came with
 * the repositories, for its setup, for its `decisions`, its `questions` and
 * its `unread`, and for a session's `stateQuestions`: a look without one
 * of them is read with it at its empty value. A work item without an `inspection`
 * or a `state` is read without it, and so is one a build before the rename to IADD
 * wrote, whose reading stands under its earlier key: that key is not read. A field a work item no longer carries, such as the
 * `permissions` a daemon before release 0.0.5 wrote, is not read, and the
 * look is read without it. A file that is no look is kept aside at the store's
 * start or, where it cannot be moved, never written over
 * (`state-file.ts#StateFile`), and `setAside()` answers what became of it.
 * Given no run directory, the look is kept in memory alone.
 */
export class LastLook {
  private look: Look | null;
  private readonly file: StateFile;

  constructor(runDir: string | undefined, now: () => number = Date.now) {
    this.file = new StateFile(runDir, FILE);
    this.look = this.file.start((json) => (isLook(json) ? { taken: lookOf(json.at, json.sessions, json.workItems), unread: false } : { taken: null, unread: true }), (refused) => asideSays(WORDS, refused), now);
  }

  /** What became of a file the store could not read at its start, or null where it read its file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** The look last recorded, or null where none ever was. */
  get(): Look | null {
    return this.look;
  }

  /** Replaces the look. It is held before it is written, so a write that throws leaves the daemon with the look in memory. */
  record(at: number, sessions: readonly SessionInfo[], workItems: readonly WorkItem[]): void {
    this.look = lookOf(at, sessions, workItems);
    // A daemon that starts meanwhile never reads a half-written file, and a write that fails removes its partial file.
    this.file.write(JSON.stringify(this.look));
  }
}
