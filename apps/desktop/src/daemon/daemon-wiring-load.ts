// The builder of what the daemon loads from its run folder, and of the parts
// that settle the store as they are built: the store, the accounts, the
// ledger, the outcomes, the chain's start, the last look, the heavy decisions read, the fetches of the
// bases, the stages' models and ranges, the person's budgets, the expected
// spend, and the line comments' store. The root (`daemon.ts#Daemon`) calls it before every other
// builder, since later constructions read the store as these leave it.
import type { Wiring } from "./daemon-parts";
import { StageModelsStore } from "./stage-models";
import { StageRangesStore } from "./stage-ranges";
import { BudgetsSubject } from "./daemon-budgets";
import { ExpectedSpendSubject } from "./daemon-expected-spend";
import { HeavyReads } from "./heavy-reads";
import { LastLook } from "./last-look";
import { AccountStore } from "./accounts";
import { AccountsSubject } from "./daemon-accounts";
import type { Session } from "./daemon-panes";
import { LineCommentStore } from "./line-comments";
import { CutSessionRecords } from "./cut-session-records";
import { ChainStartSubject } from "./daemon-chain-start";
import { Ledger } from "./ledger";
import { ModelOutcomes } from "./model-outcomes";
import { loadsStood } from "./planted-gitlinks-kept";
import { RepositoryStore } from "./repositories";
import { BaseFetches } from "./worktree-bases";

/** Builds the store, the parts that settle it as they are built, and what the daemon loads from its run folder, in the order the root built them. */
export function wireLoad(root: Wiring): void {
  const { options, parts } = root;
  parts.store = new RepositoryStore(options.runDir, options.now);
  // Before any git of this daemon asks whether a stage planted a repository in a worktree.
  loadsStood(options.runDir, parts.store.workItems().map(({ item }) => item));
  parts.accounts = new AccountStore(options.runDir, options.now);
  parts.accountsSubject = new AccountsSubject<Session>(options, {
    store: parts.store,
    accounts: parts.accounts,
    sessions: root.sessions,
    headless: root.headless,
    clients: root.clients,
    isClosed: root.isClosed,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    broadcast: (message) => parts.clientsSubject.broadcast(message),
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    startSession: (socket, pane, cwd, workItemId, continueLatest, own, commandOf, signsIn) => parts.panes.startSession(socket, pane, cwd, workItemId, continueLatest, own, commandOf, signsIn),
    closePane: (session) => parts.panes.closePane(session),
  });
  // The chain's start reads and writes the ledger, so the ledger is built first. Its constructor reads nothing.
  parts.ledger = new Ledger(options.runDir);
  parts.outcomes = new ModelOutcomes(options.runDir);
  // The chain's start, as it is built, gives each work item whose chain is stored `stopped` before its batch a request of its own, at the place of the daemon's start where the root gave it.
  parts.cutSessions = new CutSessionRecords(options, parts.store);
  parts.chainStart = new ChainStartSubject(options, {
    store: parts.store,
    ledger: parts.ledger,
    chains: root.chains,
    words: root.words,
    wordCommits: root.wordCommits,
    isClosed: root.isClosed,
    workItems: { whyNoRun: (workItemId) => parts.workItems.whyNoRun(workItemId), paneAgentWorks: (workItemId) => parts.workItems.paneAgentWorks(workItemId), works: (workItemId) => parts.workItems.works(workItemId), workItemOf: (held) => parts.workItems.workItemOf(held), paneStageOf: (item) => parts.workItems.paneStageOf(item) },
    accountsSubject: parts.accountsSubject,
    heldWithoutFolder: (held) => parts.record.heldWithoutFolder(held),
    readsRecord: (held) => {
      parts.record.readRecord(held);
      parts.record.flushTimes();
    },
    broadcastInbox: () => parts.clientsSubject.broadcastInbox(),
    send: (socket, message) => parts.clientsSubject.send(socket, message),
    queueChange: root.queueChange,
    runChain: (workItemId, byPerson, alone, takes) => parts.chainRun.runChain(workItemId, byPerson, alone, takes),
    cutSessions: parts.cutSessions,
    forgetsStart: (workItemId) => parts.bringUp.forgetsStart(workItemId),
    chainBase: (item, directory, head, reads) => parts.chainRun.chainBase(item, directory, head, reads),
  });
  parts.lastLook = new LastLook(options.runDir, options.now);
  parts.heavyReads = new HeavyReads(options.runDir, options.now);
  parts.fetches = new BaseFetches({ waitMs: options.baseFetchMs, freshMs: options.baseFreshMs, now: options.now, fetched: (repo) => void parts.ready.refresh(repo) });
  parts.stageModels = new StageModelsStore(options.runDir, options.now);
  parts.stageRanges = new StageRangesStore(options.runDir, options.now);
  parts.budgets = new BudgetsSubject(options, { send: (socket, message) => parts.clientsSubject.send(socket, message), broadcast: (message) => parts.clientsSubject.broadcast(message), broadcastInbox: () => parts.clientsSubject.broadcastInbox() });
  parts.expectedSpend = new ExpectedSpendSubject(options, { ledger: parts.ledger, outcomes: parts.outcomes, accounts: parts.accounts, accountsSubject: parts.accountsSubject, budgets: () => parts.budgets.store.get() });
  parts.comments = new LineCommentStore(options.runDir, options.now);
}
