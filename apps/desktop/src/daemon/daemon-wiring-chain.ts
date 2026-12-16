// The builder of the chain: the chain's stage, the gate, the hold of a
// build on the work it is built after, and the chain's run.
// The root (`daemon.ts#Daemon`) calls it at the place its parts take in the
// order of construction.
import type { Wiring } from "./daemon-parts";
import { ChainStageSubject } from "./daemon-chain-stage";
import { ChainRunSubject } from "./daemon-chain-run";
import { PrerequisitesSubject } from "./daemon-prerequisites";
import { GateSubject } from "./daemon-gate";

/** Builds the chain's parts, in the order the root built them. */
export function wireChain(root: Wiring): void {
  const { options, parts } = root;
  parts.chainStage = new ChainStageSubject(options, {
    store: parts.store,
    chainStaged: root.chainStaged,
    closes: root.closes,
    ending: root.ending,
    isClosed: root.isClosed,
    workflowOf: root.workflowOf,
    roleSessions: parts.roleSessions,
    word: parts.word,
    pullRequest: parts.pullRequest,
    chainStart: parts.chainStart,
    commitBounds: root.commitBounds,
  });
  parts.gate = new GateSubject(options, {
    store: parts.store,
    ledger: parts.ledger,
    isClosed: root.isClosed,
    machine: parts.machine,
    pullRequest: parts.pullRequest,
    workItems: parts.workItems,
    chainStart: parts.chainStart,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    placeOf: (item, directory) => parts.chainStage.placeOf(item, directory),
    turnOf: (item) => parts.chainStage.turnOf(item),
  });
  parts.prerequisites = new PrerequisitesSubject(options, { store: parts.store, recordsRead: root.recordsRead, chains: root.chains, isClosed: root.isClosed, queueChange: root.queueChange, chainSet: (workItemId, chain) => parts.chainStart.chainSet(workItemId, chain), startBuiltAfter: (workItemId) => parts.chainStart.startBuiltAfter(workItemId), fetches: parts.fetches });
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
    releases: parts.releases,
    prerequisites: parts.prerequisites,
    runGate: (held, directory, standing, round, base, check, run) => parts.gate.runGate(held, directory, standing, round, base, check, run),
  });
}
