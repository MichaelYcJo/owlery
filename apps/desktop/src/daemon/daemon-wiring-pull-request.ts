// The builder of the pull request: the watch and the merge Owlery makes, with
// the bring-up of a branch to its base that a merge held on the tip asks,
// what a cut stage left, which each merge Owlery asks tells first, and the
// questions nothing ruled on before a merge, which are told once it is made,
// with the listing of the order of the merges into the base it adds to the
// pull request's hold, each release's close, which merges through the watch's turns, with
// the number a release takes at its close where the options turn it on, the
// person's press of "Merge", and the press that opens a pull request.
// The root (`daemon.ts#Daemon`) calls it at the place its parts take in the
// order of construction.
import type { Wiring } from "./daemon-parts";
import { CutStageFilesSubject } from "./cut-stage-files";
import { UnruledQuestionsSubject } from "./unruled-questions";
import { BringUpSubject } from "./daemon-bring-up";
import { MergeLeavesSubject } from "./daemon-merge-leaves";
import { handsMergeAt } from "./daemon-merge-pass";
import { PullRequestSubject } from "./daemon-pull-request";
import { ReleaseCloseSubject } from "./daemon-release-close";
import { ReleaseNumberSubject } from "./daemon-release-number";
import { mergeHold } from "./release-hold";
import { MergePullRequestSubject } from "./daemon-merge-pull-request";
import { OpenPullRequestSubject } from "./daemon-open-pull-request";

/** Builds the pull request's parts, in the order the root built them. */
export function wirePullRequest(root: Wiring): void {
  const { options, parts } = root;
  const mergeLeaves = new MergeLeavesSubject({ workItems: () => parts.store.workItems(), reading: (id) => root.branches.get(id), inspectionOf: (item, head) => parts.reads.inspectionOf(item, head) });
  parts.bringUp = new BringUpSubject({
    fetches: parts.fetches,
    start: (workItemId, base) => parts.chainStart.startBringUp(workItemId, base),
    refused: (workItemId) => parts.chainStart.bringUpRefused(workItemId),
    workItem: (workItemId) => parts.store.workItem(workItemId)?.item,
    hands: async (workItemId, head) => {
      const item = parts.store.workItem(workItemId)?.item;
      return item !== undefined && handsMergeAt(item, head, (worktree, directory, at) => parts.chainStage.skeletonAt(worktree, directory, at));
    },
    listing: (folder, base, commit) => mergeLeaves.says(folder, base, commit),
    storeHeld: (workItemId, pullRequest) => {
      parts.store.setWorkItem(workItemId, { pullRequest });
      parts.clientsSubject.broadcastInbox();
    },
    checksLimitMs: options.checksLimitMs,
    restMs: options.prRestPollMs,
  });
  parts.cutStageFiles = new CutStageFilesSubject(options, { store: parts.store, chains: root.chains, workItems: parts.workItems, word: parts.word, record: parts.record, sessions: parts.cutSessions, commitBounds: root.commitBounds, isClosed: root.isClosed, broadcastInbox: () => parts.clientsSubject.broadcastInbox() });
  parts.unruled = new UnruledQuestionsSubject(options, { store: parts.store, branches: root.branches, cutFiles: parts.cutStageFiles, word: parts.word, isClosed: root.isClosed, broadcastInbox: () => parts.clientsSubject.broadcastInbox() });
  parts.pullRequest = new PullRequestSubject(options, {
    store: parts.store,
    ledger: parts.ledger,
    heavyReads: parts.heavyReads,
    recordsRead: root.recordsRead,
    record: parts.record,
    chains: root.chains,
    waitedFor: () => new Set([...parts.prerequisites.waitedFor(), ...parts.releaseClose.waitedFor()]),
    placeOf: (held) => parts.record.placeOf(held),
    branches: root.branches,
    pullRequestDue: root.pullRequestDue,
    turnWaits: root.turnWaits,
    pullRequestAsksNow: () => parts.clientsSubject.pullRequestAsks,
    ending: root.ending,
    isClosed: root.isClosed,
    workItems: parts.workItems,
    writes: parts.writes,
    ignored: { said: (of, earlier) => parts.ignored.said(of, earlier) },
    word: parts.word,
    cutFiles: parts.cutStageFiles,
    repositories: parts.repositories,
    releaseHold: (repositoryId, base) => mergeHold(parts.releases.releases.releases(), { repositoryId, base, closes: options.releaseClose === true }),
    holdEnds: (repositoryId, base) => parts.releaseClose.holdEnds(repositoryId, base),
    readBranchAnew: (workItemId) => parts.reads.readBranchNow(workItemId, true),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(), broadcast: (message) => parts.clientsSubject.broadcast(message),
    chainSet: (workItemId, chain) => parts.chainStart.chainSet(workItemId, chain),
    inspectionOf: (item, head, place) => parts.reads.inspectionOf(item, head, place),
    inspectionRead: (item, head, place) => parts.reads.inspectionRead(item, head, place),
    bringUp: parts.bringUp,
    headOf: (held) => parts.branchFollow.headOf(held),
    reviewedAt: (item, head, place) => parts.reads.reviewedAt(item, head, place),
  });
  parts.releaseNumber =
    options.releaseNumber === true
      ? new ReleaseNumberSubject(options, { store: parts.store, releases: parts.releases.releases, commandEnvironment: () => parts.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => parts.pullRequest.githubCli(env, folder, does), roleSessions: parts.roleSessions, broadcastInbox: () => parts.clientsSubject.broadcastInbox(), send: (socket, message) => parts.clientsSubject.send(socket, message), reread: (releaseId) => parts.releaseClose.reread(releaseId) })
      : null;
  parts.releaseClose = new ReleaseCloseSubject(options, { store: parts.store, releases: parts.releases.releases, commandEnvironment: () => parts.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => parts.pullRequest.githubCli(env, folder, does), mergeTurns: parts.pullRequest.mergeTurns, personMergesOf: (folder) => parts.repositories.personMergesOf(folder), holdEnded: (repositoryId, branch) => parts.pullRequest.readBase(repositoryId, branch), broadcastInbox: () => parts.clientsSubject.broadcastInbox(), roleSessions: parts.roleSessions, removals: parts.releaseRemovals, numbers: parts.releaseNumber, issueWithoutFolder: (held) => parts.record.issueWithoutFolder(held) });
  parts.mergePullRequest = new MergePullRequestSubject(options, { store: parts.store, chains: root.chains, branches: root.branches, workItems: parts.workItems, writes: parts.writes, inspectionOf: (item, head) => parts.reads.inspectionOf(item, head), commandEnvironment: () => parts.pullRequest.commandEnvironment(), githubCli: (env, worktree, does) => parts.pullRequest.githubCli(env, worktree, does), send: (socket, message) => parts.clientsSubject.send(socket, message), broadcastInbox: () => parts.clientsSubject.broadcastInbox(), mergeTurns: parts.pullRequest.mergeTurns, runs: parts.pullRequest.runs, cutFiles: parts.cutStageFiles, inFreeWorktree: (worktree, act) => parts.word.inFreeWorktree(worktree, act) });
  parts.openPullRequest = new OpenPullRequestSubject(options, { store: parts.store, ledger: parts.ledger, chains: root.chains, branches: root.branches, pullRequestDue: root.pullRequestDue, ending: root.ending, isClosed: root.isClosed, workItems: parts.workItems, writes: parts.writes, pullRequest: parts.pullRequest, inspectionOf: (item, head) => parts.reads.inspectionOf(item, head), inWorktree: (worktree, act) => parts.word.inWorktree(worktree, act), tryWord: (held) => parts.word.tryWord(held), cutFiles: parts.cutStageFiles, send: (socket, message) => parts.clientsSubject.send(socket, message), broadcastInbox: () => parts.clientsSubject.broadcastInbox() });
}
