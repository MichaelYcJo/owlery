// The builder of the clients: the table of the handlers, the notices of what
// happens while no window is connected, then the clients' connection. The root
// (`daemon.ts#Daemon`) calls it after every other builder, since the table and
// the connection take most parts as values.
import { Acts } from "./acts";
import type { Wiring } from "./daemon-parts";
import { handlerTable } from "./daemon-handlers";
import { ClientsSubject } from "./daemon-clients";
import { NoticesSubject } from "./daemon-notices";
import { RingsSubject } from "./daemon-rings";
import { runNotifier } from "./notifier";
import { storeNoticeOf } from "./state-file";

/** Builds the table of the handlers, the notices and the clients' connection, in the order the root built them. */
export function wireClients(root: Wiring): void {
  const { options, parts } = root;
  // The clients' connection hands each message to the table, so the table is built first, and reaches the connection's own handlers through arrows.
  parts.handlers = handlerTable({ machine: parts.machine, accounts: parts.accountsSubject, panes: parts.panes, resume: parts.resume, conversations: parts.conversations, roleSessions: parts.roleSessions, word: parts.word, route: parts.route, budgets: parts.budgets, repositories: parts.repositories, adoptions: parts.adoptions, settle: parts.settle, carry: parts.carry, sharedGitHub: parts.sharedGitHub, workItems: parts.workItems, archive: parts.archive, creation: parts.creation, releases: parts.releases, releaseProposal: parts.releaseProposal, releaseNumber: parts.releaseNumber, gate: parts.gate, openPullRequest: parts.openPullRequest, chainStart: parts.chainStart, usageHold: parts.usageHold, waitWord: parts.waitWord, reads: parts.reads, board: parts.board, ledgerExport: parts.ledgerExport, diffs: parts.diffs, mergePullRequest: parts.mergePullRequest, publishDraft: parts.publishDraft, pullRequest: { readCheckOutput: (socket, message) => parts.clientsSubject.send(socket, parts.pullRequest.answerCheckOutput(message)), readPullRequestComments: (socket, message) => parts.clientsSubject.send(socket, parts.pullRequest.answerComments(message)), setAsidePullRequestComments: (socket, message) => parts.clientsSubject.send(socket, parts.pullRequest.setAsideComments(message)) }, lineComments: parts.lineComments, handGit: parts.handGit, unsavedEdits: parts.unsavedEdits, workflowDrafts: parts.workflowDrafts, clients: { looked: () => parts.clientsSubject.looked(), decisionsRead: (message) => parts.clientsSubject.decisionsRead(message), readLists: (socket, message) => parts.clientsSubject.readLists(socket, message), send: (socket, message) => parts.clientsSubject.send(socket, message) } });
  parts.notices = new NoticesSubject(options, { windowStands: () => parts.clientsSubject.windowStands(), run: runNotifier, log: (line) => console.log(line), mergesTold: () => parts.store.workItems().flatMap(({ item }) => (item.mergeTold === undefined ? [] : [[item.id, item.mergeTold] as const])), keepTold: (id, hold) => parts.store.toldMerge(id, hold), ringsTold: () => parts.store.workItems().flatMap(({ item }) => (item.ringTold === undefined ? [] : [[item.id, item.ringTold] as const])), keepRing: (id, ring) => parts.store.toldRing(id, ring) });
  parts.clientsSubject = new ClientsSubject(options, {
    store: parts.store,
    clients: root.clients,
    sessions: root.sessions,
    paneAgents: parts.paneAgents,
    headless: root.headless,
    chains: root.chains,
    idleWaits: root.idleWaits,
    lastLook: parts.lastLook,
    heavyReads: parts.heavyReads,
    recordsRead: root.recordsRead,
    pullRequestDue: root.pullRequestDue,
    turnWaits: root.turnWaits,
    handlers: parts.handlers,
    isClosed: root.isClosed,
    accountsSubject: parts.accountsSubject,
    machine: parts.machine,
    route: parts.route,
    budgets: parts.budgets,
    expectedSpend: parts.expectedSpend,
    repositories: parts.repositories,
    workItems: parts.workItems,
    heldTold: parts.heldTold,
    reads: parts.reads,
    pullRequest: parts.pullRequest,
    prerequisites: parts.prerequisites,
    acts: new Acts({ changes: root.changesUnderWay, worktrees: () => root.wordCommits.underWay(), numberWords: () => parts.releaseNumber?.wording(), watch: () => parts.pullRequest.watching, releaseCloses: () => parts.releaseClose.underWay() }),
    resume: parts.resume,
    drafts: parts.drafts,
    failingCases: parts.failingCases,
    releaseMilestones: parts.releaseMilestones,
    // Each store read its file as an earlier builder built it, and what became of the file does not change after. The status line says the repositories first and the accounts second, and after the unsaved edits' files the edits that wait for a list of repositories that was not read.
    storeNotice: storeNoticeOf([
      parts.store.setAside(),
      parts.accounts.setAside(),
      parts.releases.releases.setAside(),
      parts.comments.setAside(),
      parts.resume.setAside(),
      ...parts.unsavedEdits.setAside(),
      parts.unsavedEdits.waiting(),
      parts.budgets.store.setAside(),
      parts.machine.setAsides().limits,
      parts.stageModels.setAside(),
      parts.stageRanges.setAside(),
      parts.machine.setAsides().keepAwake,
      parts.ready.setAside(),
      parts.lastLook.setAside(),
      parts.heavyReads.setAside(),
      parts.times.setAside(),
      parts.machine.setAsides().memory,
    ]),
    releases: parts.releases,
    releaseClose: parts.releaseClose,
    notices: parts.notices,
    rings: new RingsSubject({ store: parts.store, branches: root.branches, recordsRead: root.recordsRead, branchFollow: parts.branchFollow }),
  });
}
