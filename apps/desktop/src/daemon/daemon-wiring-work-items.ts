// The builder of the work items and the repositories: the work items, what the
// clients were told of what holds a person's hand act in them, the archive, the drafts, the press that publishes a draft, the failing cases, the repositories, the adoptions, the settle of a
// repository's records, the late reversals, the carry of a reversed decision or another row to an issue, the calls of GitHub of the shared workflows, the
// creation, the releases, the follow of each open release's milestone, the proposal of a release, the reads from outside
// and the ledger's export.
// The root (`daemon.ts#Daemon`) calls it at the place its parts take in the
// order of construction.
import type { Wiring } from "./daemon-parts";
import { RepositoriesSubject } from "./daemon-repositories";
import { AdoptionsSubject } from "./daemon-adoptions";
import { SettleSubject } from "./daemon-settle";
import { CarryPlaces } from "./carry-place";
import { CarrySubject } from "./daemon-carry";
import { LateReversalsSubject } from "./late-reversals";
import { SinceMergeSubject } from "./since-merge";
import { SharedGitHubSubject } from "./daemon-shared-github";
import { DraftsSubject } from "./daemon-drafts";
import { PublishDraftSubject } from "./daemon-publish-draft";
import { FailingCasesSubject } from "./daemon-failing-cases";
import { WorkItemsSubject } from "./daemon-work-items";
import { HeldTold } from "./held-told";
import { ArchiveSubject } from "./daemon-archive";
import { CreationSubject } from "./daemon-creation";
import { ReleasesSubject } from "./daemon-releases";
import { ReleaseMilestonesSubject } from "./daemon-release-milestones";
import { ReleaseProposalSubject } from "./daemon-release-proposal";
import { ReleaseRemovals } from "./release-removal";
import { AnsweredMeanwhile } from "./answered-meanwhile";
import { BranchFollowSubject } from "./daemon-branch-follow";
import { ReadsSubject } from "./daemon-reads";
import { BoardSubject } from "./daemon-board";
import { LedgerExportSubject } from "./daemon-ledger-export";
import { dropsStood } from "./planted-gitlinks-kept";
import { dropRunFiles } from "./run-files-kept";
import { dropsHead } from "./session-commits-kept";
import { dropKeptCommit } from "./stage-commit-kept";
import { dropCopies, keptTexts, setCopiesAside } from "./taken-back-copies";
import { WorkItemWrites } from "./work-item-writes";

/** Builds the work items and the repositories, in the order the root built them. */
export function wireWorkItems(root: Wiring): void {
  const { options, parts } = root;
  parts.lateReversals = new LateReversalsSubject({ recordsRead: root.recordsRead, placeOf: (held) => parts.record.placeOf(held) });
  parts.sinceMerge = new SinceMergeSubject(options.now ?? Date.now);
  parts.answered = new AnsweredMeanwhile();
  parts.releaseRemovals = new ReleaseRemovals((repositoryId) => parts.store.repository(repositoryId) !== undefined);
  parts.writes = new WorkItemWrites({ workItem: (id) => parts.store.workItem(id), whyNoRun: (id) => parts.workItems.whyNoRun(id), removals: parts.releaseRemovals });
  parts.workItems = new WorkItemsSubject(options, {
    answered: parts.answered,
    writes: parts.writes,
    store: parts.store,
    ledger: parts.ledger,
    sessions: root.sessions,
    paneAgents: parts.paneAgents,
    headless: root.headless,
    archiving: root.archiving,
    deleting: root.deleting,
    removing: root.removing,
    renaming: root.renaming,
    commitCounts: root.commitCounts,
    aheadCounts: root.aheadCounts,
    branches: root.branches,
    branchOwed: root.branchOwed,
    ending: root.ending,
    recordsRead: root.recordsRead,
    heavyReads: parts.heavyReads,
    times: parts.times,
    chains: root.chains,
    isClosed: root.isClosed,
    accountsSubject: parts.accountsSubject,
    machine: parts.machine,
    roleSessions: parts.roleSessions,
    record: parts.record,
    word: parts.word,
    route: parts.route,
    lateReversals: parts.lateReversals,
    sinceMerge: parts.sinceMerge,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    checkIdle: () => parts.clientsSubject.checkIdle(),
    queueChange: root.queueChange,
    readBranchNow: (workItemId) => parts.reads.readBranchNow(workItemId),
    dropKept: (workItemId) => (parts.gate.dropGateOutput(workItemId), parts.pullRequest.dropTexts(workItemId), dropKeptCommit(options.runDir, workItemId), dropRunFiles(options.runDir, workItemId), parts.ignored.drop(workItemId), parts.cutSessions.drop(workItemId), dropsStood(options.runDir, workItemId), dropsHead(options.runDir, workItemId), parts.unruled.drop(workItemId)),
    comments: parts.comments,
    unsavedEdits: { pathOf: (workItemId) => parts.unsavedEdits.pathOf(workItemId), letGo: (workItemIds) => parts.unsavedEdits.letGo(workItemIds) },
    stopGate: (workItemId, by, why) => parts.gate.stopGate(workItemId, by, why),
    dropPaneRecords: (ids) => parts.resume.dropWorkItems(ids),
    startRequest: (request) => parts.chainStart.startRequest(request),
    folderRemovedOf: (workItemId) => parts.archive.folderRemovedOf(workItemId),
    storedWorkOf: (workItemId) => parts.archive.storedWorkOf(workItemId),
    removeStoreOf: (workItemId) => parts.archive.removeStoreOf(workItemId),
    dropCopies: (workItemId) => dropCopies(options.runDir, workItemId),
    keptTexts: (workItemId) => keptTexts(options.runDir, workItemId),
    dropGoneBranch: (workItemId) => parts.branchFollow.drop(workItemId),
    goneBranchSays: (item) => parts.branchFollow.saysOf(item),
  });
  parts.heldTold = new HeldTold((held, folderStands) => parts.workItems.handHeldNow(held, folderStands));
  parts.archive = new ArchiveSubject(options, {
    answered: parts.answered,
    writes: parts.writes,
    store: parts.store,
    archiving: root.archiving,
    deleting: root.deleting,
    chains: root.chains,
    sessions: root.sessions,
    workItems: parts.workItems,
    panes: parts.panes,
    record: parts.record,
    branchesReadAtStart: () => parts.chainStart.branchesReadAtStart(),
    startRequest: (request) => parts.chainStart.startRequest(request),
    turns: parts.turns,
    word: parts.word,
    isClosed: root.isClosed,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    ending: root.ending,
    queueChange: root.queueChange,
    changeFirst: root.changeFirst,
    readBranchNow: (workItemId) => parts.reads.readBranchNow(workItemId),
    portClaims: parts.portClaims,
    letGoUnsavedEdit: (workItemId) => parts.unsavedEdits.letGo([workItemId]),
    dropGoneBranch: (workItemId) => parts.branchFollow.drop(workItemId),
  });
  parts.drafts = new DraftsSubject(options, { store: parts.store, clients: root.clients, commandEnvironment: () => parts.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => parts.pullRequest.githubCli(env, folder, does), broadcastInbox: () => parts.clientsSubject.broadcastInbox() });
  parts.publishDraft = new PublishDraftSubject({ store: parts.store, commandEnvironment: () => parts.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => parts.pullRequest.githubCli(env, folder, does), send: (socket, message) => parts.clientsSubject.send(socket, message), readDraftsNow: (repositoryId) => void parts.drafts.readNow(repositoryId) });
  parts.failingCases = new FailingCasesSubject(options, { store: parts.store, clients: root.clients, broadcastInbox: () => parts.clientsSubject.broadcastInbox() });
  parts.repositories = new RepositoriesSubject(options, {
    answered: parts.answered,
    writes: parts.writes,
    drafts: parts.drafts,
    failingCases: parts.failingCases,
    releaseProposal: { dropped: (repositoryId) => parts.releaseProposal.dropped(repositoryId) },
    releaseNumber: { dropped: (repositoryId) => parts.releaseNumber?.dropped(repositoryId) },
    releaseClose: { dropped: (repositoryId) => parts.releaseClose.dropped(repositoryId) },
    releaseRemovals: parts.releaseRemovals,
    store: parts.store,
    branches: root.branches,
    archiving: root.archiving,
    deleting: root.deleting,
    removing: root.removing,
    accountsSubject: parts.accountsSubject,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    checkIdle: () => parts.clientsSubject.checkIdle(),
    queueChange: root.queueChange,
    endSessions: (workItemIds, told, why, late) => parts.workItems.endSessions(workItemIds, told, why, late),
    dropWorkItems: (ids) => parts.workItems.dropWorkItems(ids),
    archivingSays: (id) => parts.workItems.archivingSays(id),
    runningTold: (workItemIds, told) => parts.workItems.runningTold(workItemIds, told),
    deleteAsked: (id, stamp, force, push) => parts.workItems.deleteAsked(id, stamp, force, push),
    deleteOne: (id, stamp, force, told, push) => parts.workItems.deleteOne(id, stamp, force, told, push),
    ready: parts.ready,
  });
  parts.adoptions = new AdoptionsSubject(options, { store: parts.store, reads: root.sources, send: (socket, message) => parts.clientsSubject.send(socket, message), queueChange: root.queueChange });
  parts.settle = new SettleSubject({ store: parts.store, send: (socket, message) => parts.clientsSubject.send(socket, message), queueChange: root.queueChange, commitBounds: root.commitBounds, askEnded: (repositoryId, directory, end) => parts.unruled.ended(repositoryId, directory, end) });
  const places = new CarryPlaces({ store: parts.store, lateReversals: parts.lateReversals, whyNoRun: (workItemId) => parts.workItems.whyNoRun(workItemId), whatRuns: (item) => parts.workItems.whatRuns(item), queueChange: root.queueChange, inWorktree: (worktree, act, stagesRecord) => parts.word.inWorktree(worktree, act, stagesRecord), record: parts.record, broadcastInbox: () => parts.clientsSubject.broadcastInbox() });
  parts.carry = new CarrySubject({ places, askEnded: (repositoryId, directory, end) => parts.unruled.ended(repositoryId, directory, end), send: (socket, message) => parts.clientsSubject.send(socket, message), isClosed: root.isClosed, commitBounds: root.commitBounds, commandEnvironment: () => parts.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => parts.pullRequest.githubCli(env, folder, does) });
  parts.sharedGitHub = new SharedGitHubSubject(options, { store: parts.store, reads: root.sources, send: (socket, message) => parts.clientsSubject.send(socket, message), commandEnvironment: () => parts.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => parts.pullRequest.githubCli(env, folder, does) });
  parts.creation = new CreationSubject(options, {
    store: parts.store,
    times: parts.times,
    commitCounts: root.commitCounts,
    aheadCounts: root.aheadCounts,
    branches: root.branches,
    fetches: parts.fetches,
    ending: root.ending,
    closes: root.closes,
    machine: parts.machine,
    panes: parts.panes,
    record: parts.record,
    portClaims: parts.portClaims,
    ready: parts.ready,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    queueChange: root.queueChange,
    readBranch: (held) => parts.reads.readBranch(held),
    dropKept: (workItemId) => (parts.gate.dropGateOutput(workItemId), parts.pullRequest.dropTexts(workItemId), dropKeptCommit(options.runDir, workItemId), dropRunFiles(options.runDir, workItemId), parts.ignored.drop(workItemId), parts.cutSessions.drop(workItemId), dropsStood(options.runDir, workItemId), dropsHead(options.runDir, workItemId), setCopiesAside(options.runDir, workItemId)),
    dropPaneRecords: (ids) => parts.resume.dropWorkItems(ids),
    commandEnvironment: () => parts.pullRequest.commandEnvironment(),
    githubCli: (env, worktree, does) => parts.pullRequest.githubCli(env, worktree, does),
    commitBounds: root.commitBounds,
    judgeRoute: (workItemId) => parts.chainStart.judgeRoute(workItemId),
    startHandedOver: (workItemId) => parts.chainStart.startHandedOver(workItemId),
    chosenBase: (repo) => parts.repositories.chosenBase(repo),
    mergeBase: (repo, asked, naming) => parts.repositories.mergeBase(repo, asked, naming),
    personMergesOf: (folder) => parts.repositories.personMergesOf(folder),
    readRecords: (repository) => parts.repositories.readRecords(repository),
    workItemOf: (held) => parts.workItems.workItemOf(held),
    takenPath: (folder) => parts.archive.holdsPath(folder),
    folderRemoved: (workItemId) => parts.archive.folderRemovedOf(workItemId) !== null,
  });
  parts.releases = new ReleasesSubject(options, { store: parts.store, send: (socket, message) => parts.clientsSubject.send(socket, message), broadcastInbox: () => parts.clientsSubject.broadcastInbox(), commandEnvironment: () => parts.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => parts.pullRequest.githubCli(env, folder, does), personMergesOf: (folder) => parts.repositories.personMergesOf(folder), handOverFrom: (socket, given) => parts.creation.handOverFrom(socket, given), stands: (repositoryId) => parts.releaseRemovals.stands(repositoryId), milestoneShown: (release) => parts.releaseMilestones.shown(release), issueWithoutFolder: (held) => parts.record.issueWithoutFolder(held), readMilestoneNow: (id) => void parts.releaseMilestones.readNow(id) });
  parts.releaseMilestones = new ReleaseMilestonesSubject(options, { store: parts.store, releases: () => parts.releases.releases.releases(), clients: root.clients, commandEnvironment: () => parts.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => parts.pullRequest.githubCli(env, folder, does), broadcastInbox: () => parts.clientsSubject.broadcastInbox() });
  parts.releaseProposal = new ReleaseProposalSubject({ store: parts.store, ledger: parts.ledger, releases: () => parts.releases.releases.releases(), commandEnvironment: () => parts.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => parts.pullRequest.githubCli(env, folder, does), judgments: parts.judgments, roleSessions: parts.roleSessions, send: (socket, message) => parts.clientsSubject.send(socket, message) });
  parts.branchFollow = new BranchFollowSubject({
    store: parts.store,
    isClosed: root.isClosed,
    workItems: parts.workItems,
    word: parts.word,
    folderRemovedOf: (workItemId) => parts.archive.folderRemovedOf(workItemId),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    queueChange: root.queueChange,
    readBranchNow: (workItemId) => parts.reads.readBranchNow(workItemId),
  });
  parts.reads = new ReadsSubject(options, {
    store: parts.store,
    clients: root.clients,
    renaming: root.renaming,
    commitCounts: root.commitCounts,
    aheadCounts: root.aheadCounts,
    branches: root.branches,
    branchOwed: root.branchOwed,
    ending: root.ending,
    branchReads: root.branchReads,
    ledger: parts.ledger,
    outcomes: parts.outcomes,
    isClosed: root.isClosed,
    record: parts.record,
    repositories: parts.repositories,
    word: parts.word,
    heldTold: parts.heldTold,
    branchFollow: parts.branchFollow,
    lateReversals: parts.lateReversals,
    sinceMerge: parts.sinceMerge,
    unruled: { tell: (held) => parts.unruled.tell(held) },
    startRequest: (request) => parts.chainStart.startRequest(request),
    readAgain: (repositoryId) => parts.prerequisites.readAgain(repositoryId),
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    queueChange: root.queueChange,
    workflowOf: root.workflowOf,
  });
  parts.board = new BoardSubject({ readPath: (socket, message) => parts.reads.readPath(socket, message) });
  parts.ledgerExport = new LedgerExportSubject({ store: parts.store, ledger: parts.ledger, isClosed: root.isClosed, send: (socket, message) => parts.clientsSubject.send(socket, message) });
}
