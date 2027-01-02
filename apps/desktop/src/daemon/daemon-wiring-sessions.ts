// The builder of the machine and the sessions: the agents the panes' sessions
// started, the machine, the ready
// worktrees, the times of the records' blocks, the bounds of the panes'
// turns, the panes, the status lines, the resume with the pane records it is
// built with, the conversations, the role sessions and the worktrees of the
// orchestrator's judgments for a repository.
// The root (`daemon.ts#Daemon`) calls it at the place its parts take in the
// order of construction.
import type { Wiring } from "./daemon-parts";
import { MachineSubject } from "./daemon-machine";
import { PanesSubject } from "./daemon-panes";
import { StatusLinesSubject } from "./daemon-status-lines";
import { ResumeSubject } from "./daemon-resume";
import { ConversationsSubject } from "./daemon-conversations";
import { PaneAgents } from "./pane-agents";
import { PaneRecords } from "./pane-records";
import { RoleSessionsSubject } from "./daemon-role-sessions";
import { JudgmentWorktrees } from "./judgment-worktree";
import { PortClaims } from "./port-claims";
import { ReadyKeeper } from "./ready-worktree";
import { TurnBounds } from "./turn-bounds";
import { worktreesRoot } from "./worktrees";
import { snapshotFolder, snapshotWorktree } from "./worktree-snapshot";
import { RecordTimes } from "./record-times";

/** Builds the machine and the sessions, in the order the root built them. */
export function wireSessions(root: Wiring): void {
  const { options, parts } = root;
  parts.paneAgents = new PaneAgents();
  parts.machine = new MachineSubject(options, {
    store: parts.store,
    sessions: root.sessions,
    paneAgents: parts.paneAgents,
    headless: root.headless,
    chains: root.chains,
    ending: root.ending,
    isClosed: root.isClosed,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcast: (message) => parts.clientsSubject.broadcast(message),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    queueNow: () => parts.roleSessions.queueNow(),
    drainQueue: () => parts.roleSessions.drainQueue(),
    lookForLeftFolders: () => void parts.roleSessions.scratchFolders.look(),
    sessionList: () => parts.clientsSubject.sessionList(),
    headlessList: () => parts.clientsSubject.headlessList(),
    worktreeNamed: (folder) => parts.workItems.worktreeNamed(folder),
    readyWorktrees: () => parts.ready.readyWorktrees(),
    leftWorktrees: () => parts.ready.leftWorktrees(),
  });
  parts.portClaims = new PortClaims(options, { stored: () => [...parts.store.workItems().map(({ item }) => item.ports), ...parts.ready.readyPorts()] });
  parts.ready = new ReadyKeeper(options, { store: parts.store, portClaims: parts.portClaims, turnGiver: () => parts.machine.turnGiver(), planDisk: (repo) => parts.machine.planDisk(repo), measureFolder: (folder, keep) => parts.machine.measureFolder(folder, keep), worktreesCounted: () => parts.machine.worktreesCounted(), chosenBase: (repo) => parts.repositories.chosenBase(repo), ending: root.ending, queueChange: root.queueChange, broadcastInbox: () => parts.clientsSubject.broadcastInbox() });
  parts.times = new RecordTimes(options.runDir, options.now);
  parts.turns = new TurnBounds({ snapshot: (worktree, ended) => snapshotWorktree(worktree, snapshotFolder(options.runDir), ended), boundMs: options.snapshotBoundMs, nameOf: (id) => parts.panes.paneName(id), now: options.now });
  parts.panes = new PanesSubject(options, {
    store: parts.store,
    accounts: parts.accounts,
    sessions: root.sessions,
    paneAgents: parts.paneAgents,
    clients: root.clients,
    recordsRead: root.recordsRead,
    accountsSubject: parts.accountsSubject,
    machine: parts.machine,
    isClosed: root.isClosed,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcast: (message) => parts.clientsSubject.broadcast(message),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    sendOutput: (id, data) => parts.clientsSubject.sendOutput(id, data),
    checkIdle: () => parts.clientsSubject.checkIdle(),
    whyNoRun: (workItemId) => parts.workItems.whyNoRun(workItemId),
    queueChange: root.queueChange,
    dropStageOf: (paneId) => parts.workItems.dropStageOf(paneId),
    turns: parts.turns,
    resume: { note: (session, endedAt) => parts.resume.note(session, endedAt), forget: (session) => parts.resume.forget(session), firstEvent: (session) => parts.resume.firstEvent(session) },
    statusLines: { ended: (paneId) => parts.statusLines.ended(paneId) },
  });
  parts.statusLines = new StatusLinesSubject({ sessions: root.sessions, accounts: parts.accounts, broadcastAccounts: () => parts.accountsSubject.broadcastAccounts(), paneLimit: (paneId, value) => parts.workItems.paneLimit(paneId, value), now: options.now });
  parts.resume = new ResumeSubject(options, {
    records: new PaneRecords(options.runDir, options.now),
    store: parts.store,
    accounts: parts.accounts,
    sessions: root.sessions,
    archiving: root.archiving,
    deleting: root.deleting,
    removing: root.removing,
    paneAgents: parts.paneAgents,
    accountsSubject: parts.accountsSubject,
    panes: parts.panes,
    isClosed: root.isClosed,
    whyNoRun: (workItemId) => parts.workItems.whyNoRun(workItemId),
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
  });
  parts.conversations = new ConversationsSubject(options, {
    store: parts.store,
    accounts: parts.accounts,
    ledger: parts.ledger,
    sessions: root.sessions,
    accountsSubject: parts.accountsSubject,
    panes: parts.panes,
    resume: parts.resume,
    isClosed: root.isClosed,
    whyNoRun: (workItemId) => parts.workItems.whyNoRun(workItemId),
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
  });
  parts.roleSessions = new RoleSessionsSubject(options, {
    store: parts.store,
    accounts: parts.accounts,
    headless: root.headless,
    ledger: parts.ledger,
    stageModels: parts.stageModels,
    stageRanges: parts.stageRanges,
    budgets: parts.budgets.store,
    idleWaits: root.idleWaits,
    accountsSubject: parts.accountsSubject,
    machine: parts.machine,
    resume: parts.resume,
    isClosed: root.isClosed,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcast: (message) => parts.clientsSubject.broadcast(message),
    checkIdle: () => parts.clientsSubject.checkIdle(),
    whyNoRun: (workItemId) => parts.workItems.whyNoRun(workItemId),
    workflowOf: root.workflowOf,
  });
  parts.judgments = new JudgmentWorktrees({ repositories: () => parts.store.repositories(), roleSessions: parts.roleSessions, worktreesRoot: options.worktreesRoot ?? worktreesRoot(process.env) });
}
