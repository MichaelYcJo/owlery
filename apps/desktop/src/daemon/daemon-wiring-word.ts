// The builder of the record and the person's word: the record, the route
// and the word.
// The root (`daemon.ts#Daemon`) calls it at the place its parts take in the
// order of construction.
import type { Wiring } from "./daemon-parts";
import { bundleWorkflow } from "./workflow-choice";
import { RecordSubject } from "./daemon-record";
import { WordSubject } from "./daemon-word";
import { RouteSubject } from "./daemon-route";

/** Builds the record, the route and the person's word, in the order the root built them. */
export function wireWord(root: Wiring): void {
  const { options, parts } = root;
  parts.record = new RecordSubject(options, {
    pullRequestDue: root.pullRequestDue,
    store: parts.store,
    recordsRead: root.recordsRead,
    times: parts.times,
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    // The archive stands before the first record is read: its read of the stores at the daemon's start has the archived work items' records read.
    storedRecord: (workItemId) => parts.archive.storedRecordOf(workItemId),
    unruled: { shown: (held, record, files, undecided) => parts.unruled.shown(held, record, files, undecided), shownWithoutFiles: (held) => parts.unruled.shownWithoutFiles(held) },
  });
  parts.route = new RouteSubject(options, {
    store: parts.store,
    stageModels: parts.stageModels,
    stageRanges: parts.stageRanges,
    ledger: parts.ledger,
    outcomes: parts.outcomes,
    routeTries: root.routeTries,
    routeHeld: root.routeHeld,
    routeRunning: root.routeRunning,
    chains: root.chains,
    branches: root.branches,
    ending: root.ending,
    isClosed: root.isClosed,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcast: (message) => parts.clientsSubject.broadcast(message),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    queueChange: root.queueChange,
    resumeChain: (workItemId, from) => parts.chainStart.resumeChain(workItemId, from),
    readBranchNow: (workItemId) => parts.reads.readBranchNow(workItemId),
    whyNoRun: (workItemId) => parts.workItems.whyNoRun(workItemId),
    works: (workItemId) => parts.workItems.works(workItemId),
    paneStageOf: (item) => parts.workItems.paneStageOf(item),
    runsBeside: (item, pane) => parts.workItems.runsBeside(item, pane),
    batchItemOf: (held) => parts.chainStart.batchItemOf(held),
    goneByHand: (held) => parts.record.goneByHand(held),
    mergeBase: (repo, asked, naming) => parts.repositories.mergeBase(repo, asked, naming),
    commitBounds: root.commitBounds,
    workflowNow: () => bundleWorkflow(options.bundleDir),
    workflowOf: root.workflowOf,
    armWordPass: () => parts.word.armWordPass(),
    inWorktree: (worktree, act) => parts.word.inWorktree(worktree, act),
    nameWritten: (held) => parts.word.nameWritten(held),
    answersAgain: (id, worktree, directory, stands) => parts.word.answersAgain(id, worktree, directory, stands),
  });
  parts.word = new WordSubject(options, {
    store: parts.store,
    words: root.words,
    wordCommits: root.wordCommits,
    routeTries: root.routeTries,
    routeHeld: root.routeHeld,
    routeRunning: root.routeRunning,
    chains: root.chains,
    branches: root.branches,
    ending: root.ending,
    isClosed: root.isClosed,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    queueChange: root.queueChange,
    resumeChain: (workItemId, from) => parts.chainStart.resumeChain(workItemId, from),
    marksCommitted: (workItemId) => parts.pullRequest.marksCommitted(workItemId),
    readBranchNow: (workItemId) => parts.reads.readBranchNow(workItemId),
    startRequest: (request) => parts.chainStart.startRequest(request),
    whyNoRun: (workItemId) => parts.workItems.whyNoRun(workItemId),
    works: (workItemId) => parts.workItems.works(workItemId),
    paneStageOf: (item) => parts.workItems.paneStageOf(item),
    batchItemOf: (held) => parts.chainStart.batchItemOf(held),
    commitBounds: root.commitBounds,
    folderRemoved: (workItemId) => parts.archive.folderRemovedOf(workItemId) !== null,
    // An archive that removes the folder has listed what its store keeps, or is about to, so a restore might not hold the word. One that keeps the folder would lose none, and is not told apart: it runs no longer than the work item's sessions take to end (`daemon-panes.ts#END_WAIT_MS`). The sentence asks for the restore wherever the work item ends up archived: a word on one whose folder was removed needs it, and so does an answer to a batch on one whose folder was kept, since a batch leaves archived work items out (`shared/batch.ts#requestBatch`). A reversal, an answer to a park and a step on one whose folder was kept are taken without it too. It names the work item alone, and asks for what was not written, since a batch cut between two of its writes keeps the answers written before and takes none of them a second time.
    archivingSays: (workItemId) => (root.archiving.has(workItemId) ? "Nothing was written into the work item, since it is being archived. Once the archive has ended, restore the work item if it is archived, then send again what was not written." : null),
    goneByHand: (held) => parts.record.goneByHand(held),
    owed: (workItemId, text) => parts.unruled.owed(workItemId, text),
    readRecord: (held) => parts.record.readRecord(held),
    flushTimes: () => parts.record.flushTimes(),
    routeOwedOf: (item) => parts.route.routeOwedOf(item),
    reroutingOf: (directory, label, day) => parts.route.reroutingOf(directory, label, day),
    modelsAnsweredOf: (worktree, directory, before, answered) => parts.route.modelsAnsweredOf(worktree, directory, before, answered),
    routingTextOf: (held) => parts.route.routingTextOf(held),
    tryRoute: (held) => parts.route.tryRoute(held),
  });
}
