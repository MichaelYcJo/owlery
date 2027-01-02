// The table of handlers: each kind of message a client sends after its hello,
// mapped to the one handler of the subject that answers it. The root
// (`daemon.ts#Daemon`) builds the table from its subjects once, and the
// clients' connection hands each message to `dispatch`
// (`daemon-clients.ts#ClientsSubject.accept`). The table's type names every
// kind but the hello, which the clients' connection answers before any
// message reaches the table, so a kind with no handler fails the typecheck.
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { AccountsSubject } from "./daemon-accounts";
import type { AdoptionsSubject } from "./daemon-adoptions";
import type { SettleSubject } from "./daemon-settle";
import type { CarrySubject } from "./daemon-carry";
import type { ArchiveSubject } from "./daemon-archive";
import type { BoardSubject } from "./daemon-board";
import type { BudgetsSubject } from "./daemon-budgets";
import type { ChainStartSubject } from "./daemon-chain-start";
import type { ClientsSubject } from "./daemon-clients";
import type { ConversationsSubject } from "./daemon-conversations";
import type { CreationSubject } from "./daemon-creation";
import type { DiffsSubject } from "./daemon-diffs";
import type { LedgerExportSubject } from "./daemon-ledger-export";
import type { GateSubject } from "./daemon-gate";
import type { LineCommentsSubject } from "./daemon-line-comments";
import type { HandGitSubject } from "./daemon-hand-git";
import type { UnsavedEditsSubject } from "./daemon-unsaved-edits";
import type { MachineSubject } from "./daemon-machine";
import type { MergePullRequestSubject } from "./daemon-merge-pull-request";
import type { OpenPullRequestSubject } from "./daemon-open-pull-request";
import type { PublishDraftSubject } from "./daemon-publish-draft";
import type { PullRequestSubject } from "./daemon-pull-request";
import type { PanesSubject } from "./daemon-panes";
import type { ResumeSubject } from "./daemon-resume";
import type { ReadsSubject } from "./daemon-reads";
import type { ReleasesSubject } from "./daemon-releases";
import type { ReleaseNumberSubject } from "./daemon-release-number";
import { wordRefusal } from "./release-number";
import type { ReleaseProposalSubject } from "./daemon-release-proposal";
import type { RepositoriesSubject } from "./daemon-repositories";
import type { RoleSessionsSubject } from "./daemon-role-sessions";
import type { SharedGitHubSubject } from "./daemon-shared-github";
import type { RouteSubject } from "./daemon-route";
import type { UsageHoldSubject } from "./daemon-usage-hold";
import type { WaitWordSubject } from "./daemon-wait-word";
import type { WordSubject } from "./daemon-word";
import type { WorkItemsSubject } from "./daemon-work-items";
import type { WorkflowDraftsSubject } from "./daemon-workflow-drafts";

/** A kind of message a client sends. */
export type MessageKind = ClientMessage["type"];

/** The handler of one kind: it is given the client's socket and the message, narrowed to its kind. */
export type Handler<K extends MessageKind> = (socket: WebSocket, message: Extract<ClientMessage, { type: K }>) => void;

/** How a client is sent a message. */
export type Send = (socket: WebSocket, message: ServerMessage) => void;

/** The table: the handler of each kind a client sends after its hello. */
export type Handlers = { readonly [K in Exclude<MessageKind, "hello">]: Handler<K> };

/** The subjects whose handlers the table holds, as the root built them. */
export interface Subjects {
  machine: MachineSubject;
  /** The accounts' handlers, whichever kind of pane the root keeps. */
  accounts: Pick<AccountsSubject, "addAccount" | "setDefaultAccount" | "renameAccount" | "removeAccount" | "signIn" | "refreshUsage" | "readSignIn">;
  panes: PanesSubject;
  resume: Pick<ResumeSubject, "resume">;
  conversations: Pick<ConversationsSubject, "conversations" | "bringIn">;
  roleSessions: RoleSessionsSubject;
  word: WordSubject;
  route: RouteSubject;
  budgets: Pick<BudgetsSubject, "setBudgets">;
  repositories: RepositoriesSubject;
  adoptions: AdoptionsSubject;
  settle: SettleSubject;
  carry: CarrySubject;
  sharedGitHub: SharedGitHubSubject;
  workItems: WorkItemsSubject;
  archive: ArchiveSubject;
  creation: CreationSubject;
  releases: ReleasesSubject;
  /** The proposal of a release: a window's ask and its withdrawal. */
  releaseProposal: Pick<ReleaseProposalSubject, "proposeRelease" | "withdrawProposal">;
  /** The person's word on a release's number (issue #1699), or null in a daemon whose options do not turn the number on, whose table refuses the word. */
  releaseNumber: Pick<ReleaseNumberSubject, "answerReleaseNumber"> | null;
  gate: GateSubject;
  openPullRequest: Pick<OpenPullRequestSubject, "openAtRequest">;
  /** The chain's start's handlers: the press of "New inspection", "First inspection" or "Continue chain", and the press of "Retry pull request". */
  chainStart: Pick<ChainStartSubject, "startInspection" | "startPullRequestStage">;
  /** The hold's turn on the usage limit's handler: the press of "Start now". */
  usageHold: Pick<UsageHoldSubject, "startPastHold">;
  /** The person's word on a wait's handlers: the start of a build without work it waits for, and the stop of a chain that waits. */
  waitWord: Pick<WaitWordSubject, "startWithout" | "stopWaiting">;
  reads: ReadsSubject;
  /** The turn of the paths a board draws. */
  board: BoardSubject;
  ledgerExport: Pick<LedgerExportSubject, "exportLedger">;
  diffs: DiffsSubject;
  mergePullRequest: Pick<MergePullRequestSubject, "mergePullRequest">;
  /** The press that publishes a draft release: the ask for its note and the publish. */
  publishDraft: Pick<PublishDraftSubject, "composeReleaseNote" | "publishDraftRelease">;
  /** The watch's handlers: the read of a failed check's output, the read of the texts of what others wrote on the pull request and the set aside of what they wrote, each of which the root sends the subject's answer to. */
  pullRequest: { readCheckOutput: Handler<"readCheckOutput">; readPullRequestComments: Handler<"readPullRequestComments">; setAsidePullRequestComments: Handler<"setAsidePullRequestComments"> };
  lineComments: LineCommentsSubject;
  handGit: HandGitSubject;
  unsavedEdits: UnsavedEditsSubject;
  workflowDrafts: Pick<WorkflowDraftsSubject, "readWorkflowDraft">;
  /** The clients' connection's handlers, which the root builds after the table, and its send of a message to one client. */
  clients: Pick<ClientsSubject, "looked" | "decisionsRead" | "readLists" | "send">;
}

/** The table of the subjects' handlers. */
export function handlerTable({ machine, accounts, panes, resume, conversations, roleSessions, word, route, budgets, repositories, adoptions, settle, carry, sharedGitHub, workItems, archive, creation, releases, releaseProposal, releaseNumber, gate, openPullRequest, chainStart, usageHold, waitWord, reads, board, ledgerExport, diffs, mergePullRequest, publishDraft, pullRequest, lineComments, handGit, unsavedEdits, workflowDrafts, clients }: Subjects): Handlers {
  return {
    setKeepAwake: (_socket, message) => machine.takeKeepAwake(message),
    setCaps: (socket, message) => machine.takeCaps(socket, message),
    readHeavyRuns: (socket) => machine.sendHeavyRuns(socket),
    readMachine: (socket) => machine.sendMachine(socket),
    addAccount: (socket, message) => void accounts.addAccount(socket, message),
    setDefaultAccount: (socket, message) => accounts.setDefaultAccount(socket, message),
    renameAccount: (socket, message) => accounts.renameAccount(socket, message),
    removeAccount: (socket, message) => void accounts.removeAccount(socket, message),
    signIn: (socket, message) => void accounts.signIn(socket, message),
    refreshUsage: (socket, message) => void accounts.refreshUsage(socket, message),
    readSignIn: (socket, message) => accounts.readSignIn(socket, message),
    start: (socket, message) => panes.start(socket, message),
    changeAccount: (socket, message) => void panes.changeAccount(socket, message),
    resume: (socket, message) => void resume.resume(socket, message),
    conversations: (socket, message) => void conversations.conversations(socket, message),
    bringIn: (socket, message) => void conversations.bringIn(socket, message),
    runSetup: (socket, message) => panes.runSetup(socket, message),
    attach: (socket, message) => panes.attach(socket, message),
    detach: (socket, message) => panes.detach(socket, message),
    forget: (_socket, message) => panes.forget(message),
    close: (_socket, message) => panes.close(message),
    setPane: (socket, message) => panes.setPane(socket, message),
    input: (_socket, message) => panes.input(message),
    resize: (_socket, message) => panes.resize(message),
    stopHeadless: (socket, message) => roleSessions.stopAtRequest(socket, message),
    readLedger: (socket, message) => roleSessions.readLedger(socket, message),
    exportLedger: (socket, message) => ledgerExport.exportLedger(socket, message),
    reverseDecision: (socket, message) => word.reverseDecision(socket, message),
    markStepTaken: (socket, message) => word.markStepTaken(socket, message),
    answerQuestions: (socket, message) => word.answerQuestions(socket, message),
    answerBatch: (socket, message) => word.answerBatchAtRequest(socket, message),
    changeRoute: (socket, message) => route.changeRouteAtRequest(socket, message),
    setStageModel: (socket, message) => route.setStageModel(socket, message),
    setBudgets: (socket, message) => budgets.setBudgets(socket, message),
    addRepository: (socket, message) => repositories.addRepository(socket, message),
    setRepository: (socket, message) => repositories.setRepository(socket, message),
    removeRepository: (socket, message) => repositories.removeRepository(socket, message),
    planRecords: (socket, message) => repositories.planRecords(socket, message),
    setUpRecords: (socket, message) => repositories.setUpRecords(socket, message),
    addGroup: (socket, message) => repositories.addGroup(socket, message),
    listSource: (socket, message) => adoptions.listSource(socket, message),
    readAdoptions: (socket, message) => adoptions.readAdoptions(socket, message),
    planAdoption: (socket, message) => adoptions.planAdoption(socket, message),
    adopt: (socket, message) => adoptions.adopt(socket, message),
    planSettle: (socket, message) => settle.planSettle(socket, message),
    settleRecords: (socket, message) => settle.settleRecords(socket, message),
    endSettleRow: (socket, message) => settle.endSettleRow(socket, message),
    draftCarry: (socket, message) => carry.draftCarry(socket, message),
    carryDecision: (socket, message) => carry.carryDecision(socket, message),
    searchShared: (socket, message) => sharedGitHub.searchShared(socket, message),
    countUsers: (socket, message) => sharedGitHub.countUsers(socket, message),
    readMark: (socket, message) => sharedGitHub.readMark(socket, message),
    setMark: (socket, message) => sharedGitHub.setMark(socket, message),
    createWorkItem: (socket, message) => creation.createWorkItem(socket, message),
    listIssues: (socket, message) => creation.listIssues(socket, message),
    readIssue: (socket, message) => creation.readIssue(socket, message),
    searchIssues: (socket, message) => creation.searchIssues(socket, message),
    planWorkItem: (socket, message) => creation.planWorkItem(socket, message),
    fetchBase: (socket, message) => creation.fetchBase(socket, message),
    listMilestones: (socket, message) => releases.listMilestones(socket, message),
    listMilestoneIssues: (socket, message) => releases.listMilestoneIssues(socket, message),
    readMilestone: (socket, message) => releases.readMilestone(socket, message),
    planRelease: (socket, message) => releases.planRelease(socket, message),
    openRelease: (socket, message) => releases.openRelease(socket, message),
    continueRelease: (socket, message) => releases.continueRelease(socket, message),
    answerReleaseMerge: (socket, message) => releases.answerReleaseMerge(socket, message),
    // A daemon whose options do not turn the number on refuses the word with the sentence `release-number.ts#wordRefusal` gives it, which names a release it keeps none of first (issue #1699's W6).
    answerReleaseNumber: (socket, message) => {
      if (releaseNumber !== null) return releaseNumber.answerReleaseNumber(socket, message);
      const { release: id } = message as { release?: unknown };
      const refused = wordRefusal({ release: typeof id === "number" ? releases.releases.release(id) : undefined, option: false, word: "", held: [] });
      if (refused !== null) clients.send(socket, { type: "error", requestId: message.requestId, message: refused });
    },
    takeOnIssues: (socket, message) => releases.takeOnIssues(socket, message),
    proposeRelease: (socket, message) => releaseProposal.proposeRelease(socket, message),
    withdrawProposal: (socket, message) => releaseProposal.withdrawProposal(socket, message),
    setWorkItem: (socket, message) => workItems.setWorkItem(socket, message),
    planRename: (socket, message) => workItems.planRename(socket, message),
    renameWorkItem: (socket, message) => workItems.renameWorkItem(socket, message),
    planArchive: (socket, message) => archive.planArchive(socket, message),
    archiveWorkItem: (socket, message) => archive.archiveWorkItem(socket, message),
    planRestore: (socket, message) => archive.planRestore(socket, message),
    restoreWorkItem: (socket, message) => archive.restoreWorkItem(socket, message),
    readLoss: (socket, message) => workItems.readLoss(socket, message),
    deleteWorkItem: (socket, message) => workItems.deleteWorkItem(socket, message),
    mergePullRequest: (socket, message) => mergePullRequest.mergePullRequest(socket, message),
    composeReleaseNote: (socket, message) => publishDraft.composeReleaseNote(socket, message),
    publishDraftRelease: (socket, message) => publishDraft.publishDraftRelease(socket, message),
    stopGate: (socket, message) => gate.stopAtRequest(socket, message),
    openPullRequest: (socket, message) => openPullRequest.openAtRequest(socket, message),
    readGateOutput: (socket, message) => gate.readGateOutput(socket, message),
    readCheckOutput: (socket, message) => pullRequest.readCheckOutput(socket, message),
    readPullRequestComments: (socket, message) => pullRequest.readPullRequestComments(socket, message),
    setAsidePullRequestComments: (socket, message) => pullRequest.setAsidePullRequestComments(socket, message),
    startInspection: (socket, message) => chainStart.startInspection(socket, message),
    startPullRequestStage: (socket, message) => chainStart.startPullRequestStage(socket, message),
    startPastHold: (socket, message) => usageHold.startPastHold(socket, message),
    startBuildWithout: (socket, message) => waitWord.startWithout(socket, message),
    stopWaiting: (socket, message) => waitWord.stopWaiting(socket, message),
    readBackRecords: (socket, message) => reads.readBackRecords(socket, message),
    readPath: (socket, message) => void reads.readPath(socket, message),
    readBoardPath: (socket, message) => board.readBoardPath(socket, message),
    readRecordFile: (socket, message) => reads.readRecordFile(socket, message),
    readDiffFiles: (socket, message) => diffs.readDiffFiles(socket, message),
    readDiffFile: (socket, message) => diffs.readDiffFile(socket, message),
    readFileAt: (socket, message) => diffs.readFileAt(socket, message),
    readFolder: (socket, message) => diffs.readFolder(socket, message),
    readWorktreeFile: (socket, message) => diffs.readWorktreeFile(socket, message),
    readLineComments: (socket, message) => lineComments.readLineComments(socket, message),
    addLineComment: (socket, message) => lineComments.addLineComment(socket, message),
    editLineComment: (socket, message) => lineComments.editLineComment(socket, message),
    removeLineComment: (socket, message) => lineComments.removeLineComment(socket, message),
    sendLineComments: (socket, message) => lineComments.sendLineComments(socket, message),
    handPullRequestComments: (socket, message) => lineComments.handPullRequestComments(socket, message),
    changeIndex: (socket, message) => handGit.changeIndex(socket, message),
    commitStaged: (socket, message) => handGit.commitStaged(socket, message),
    pushWorkItem: (socket, message) => handGit.pushWorkItem(socket, message),
    saveWorktreeFile: (socket, message) => handGit.saveWorktreeFile(socket, message),
    keepUnsavedEdit: (socket, message) => unsavedEdits.keepUnsavedEdit(socket, message),
    dropUnsavedEdit: (socket, message) => unsavedEdits.dropUnsavedEdit(socket, message),
    readUnsavedEdit: (socket, message) => unsavedEdits.readUnsavedEdit(socket, message),
    readWorkflowDraft: (socket, message) => workflowDrafts.readWorkflowDraft(socket, message),
    looked: () => clients.looked(),
    decisionsRead: (_socket, message) => clients.decisionsRead(message),
    readLists: (socket, message) => clients.readLists(socket, message),
  };
}

/**
 * Hands a client's message to the handler the table holds for its kind,
 * inside the socket's message event: it awaits nothing and catches nothing.
 * A message whose kind the table holds no handler of is refused as a kind
 * this daemon does not know (`refuseUnknown`). The table holds a kind only as
 * text and only among its own entries, so a kind that is no text, as a list
 * whose one item names a kind, a kind every object holds a property of, as
 * `constructor`, and a second hello are refused so, as the `switch` the
 * table replaced refused each in its `default` arm.
 */
export function dispatch(table: Handlers, socket: WebSocket, message: ClientMessage, send: Send): void {
  const { type } = message as { type?: unknown };
  const handler = typeof type === "string" && Object.hasOwn(table, type) ? (table[type as Exclude<MessageKind, "hello">] as ((socket: WebSocket, message: ClientMessage) => void) | undefined) : undefined;
  if (handler === undefined) refuseUnknown(socket, message, send);
  else handler(socket, message);
}

/** Answers a message of a kind the table holds no handler of. */
function refuseUnknown(socket: WebSocket, message: ClientMessage, send: Send): void {
  // A window of a later build sends requests this daemon does not know. It is refused at once, through the path every refusal takes, so nothing in the window waits for it, and `unknown` lets the window say that a restart of the daemon brings the request in. A message of such a type with no numeric `requestId` names nothing to answer, and is dropped.
  const { type, requestId } = message as { type?: unknown; requestId?: unknown };
  if (typeof requestId === "number") send(socket, { type: "error", requestId, unknown: true, message: `This daemon does not know the request "${String(type)}".` });
}
