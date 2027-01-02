// The builder of the chain: the chain's stage, the gate, the rings of work
// items that wait for each other, the hold of a
// build on the work it is built after, the chain's run, and the hold on the
// usage limit.
// The root (`daemon.ts#Daemon`) calls it at the place its parts take in the
// order of construction.
import type { Wiring } from "./daemon-parts";
import { ChainStageSubject } from "./daemon-chain-stage";
import { ChainRunSubject } from "./daemon-chain-run";
import { PrerequisitesSubject } from "./daemon-prerequisites";
import { RingsSubject } from "./daemon-rings";
import { WaitWordSubject } from "./daemon-wait-word";
import { UsageHoldSubject } from "./daemon-usage-hold";
import { GateSubject } from "./daemon-gate";
import { IgnoredReads } from "./ignored-reads";

/** Builds the chain's parts, in the order the root built them. */
export function wireChain(root: Wiring): void {
  const { options, parts } = root;
  parts.ignored = new IgnoredReads(options, { closes: root.closes, isClosed: root.isClosed });
  parts.chainStage = new ChainStageSubject(options, {
    store: parts.store,
    chainStaged: root.chainStaged,
    closes: root.closes,
    isClosed: root.isClosed,
    workflowOf: root.workflowOf,
    roleSessions: parts.roleSessions,
    word: parts.word,
    pullRequest: parts.pullRequest,
    workItems: parts.workItems,
    chainStart: parts.chainStart,
    commitBounds: root.commitBounds,
    accounts: parts.accounts,
    accountsSubject: parts.accountsSubject,
    machine: parts.machine,
    ignored: parts.ignored,
  });
  parts.gate = new GateSubject(options, {
    store: parts.store,
    ledger: parts.ledger,
    isClosed: root.isClosed,
    machine: parts.machine,
    pullRequest: parts.pullRequest,
    workItems: parts.workItems,
    chainStart: parts.chainStart,
    record: parts.record,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    placeOf: (item, directory) => parts.chainStage.placeOf(item, directory),
    turnOf: (item) => parts.chainStage.turnOf(item),
    ignored: parts.ignored,
  });
  parts.rings = new RingsSubject({ store: parts.store, branches: root.branches, recordsRead: root.recordsRead, branchFollow: parts.branchFollow, moved: (repositoryId) => parts.prerequisites.readAgain(repositoryId) });
  parts.prerequisites = new PrerequisitesSubject(options, { store: parts.store, recordsRead: root.recordsRead, ringItems: (reads) => parts.rings.items(reads), chains: root.chains, isClosed: root.isClosed, queueChange: root.queueChange, chainSet: (workItemId, chain) => parts.chainStart.chainSet(workItemId, chain), startResting: (workItemId) => parts.chainStart.startResting(workItemId), storeRefusal: (workItemId, start, refused) => void parts.chainStart.storeRefusal(workItemId, start, refused), scheduleWatch: () => parts.pullRequest.scheduleWatch(), fetches: parts.fetches, cli: async (folder) => parts.pullRequest.githubCli(await parts.pullRequest.commandEnvironment(), folder, "read the issue") });
  parts.chainRun = new ChainRunSubject(options, {
    store: parts.store,
    ledger: parts.ledger,
    chains: root.chains,
    chainStaged: root.chainStaged,
    idleWaits: root.idleWaits,
    closes: root.closes,
    isClosed: root.isClosed,
    workItems: parts.workItems,
    route: parts.route,
    record: parts.record,
    word: parts.word,
    machine: parts.machine,
    reads: parts.reads,
    pullRequest: parts.pullRequest,
    chainStart: parts.chainStart,
    decided: (workItemId, decision) => parts.record.decided(workItemId, decision),
    checkIdle: () => parts.clientsSubject.checkIdle(),
    commitBounds: root.commitBounds,
    chainStage: parts.chainStage,
    cutFiles: parts.cutStageFiles,
    releases: parts.releases,
    prerequisites: parts.prerequisites,
    runGate: (held, directory, standing, round, base, check, run) => parts.gate.runGate(held, directory, standing, round, base, check, run),
  });
  parts.usageHold = new UsageHoldSubject(options, { store: parts.store, accounts: parts.accounts, machine: parts.machine, chains: root.chains, isClosed: root.isClosed, queueChange: root.queueChange, chainSet: (workItemId, chain) => parts.chainStart.chainSet(workItemId, chain), startResting: (workItemId) => parts.chainStart.startResting(workItemId), storeRefusal: (workItemId, start, refused) => void parts.chainStart.storeRefusal(workItemId, start, refused), chainStage: parts.chainStage, send: (socket, message) => parts.clientsSubject.send(socket, message) });
  parts.waitWord = new WaitWordSubject(options, {
    store: parts.store,
    chains: root.chains,
    whyNoRun: (workItemId) => parts.workItems.whyNoRun(workItemId),
    whatRuns: (item) => parts.workItems.whatRuns(item),
    inWorktree: (worktree, act) => parts.word.inWorktree(worktree, act),
    commitBounds: root.commitBounds,
    queueChange: root.queueChange,
    chainSet: (workItemId, chain) => parts.chainStart.chainSet(workItemId, chain),
    readAgain: (repositoryId) => parts.prerequisites.readAgain(repositoryId),
    readBranchNow: (workItemId) => parts.reads.readBranchNow(workItemId),
    send: (socket, message) => parts.clientsSubject.send(socket, message),
  });
}
