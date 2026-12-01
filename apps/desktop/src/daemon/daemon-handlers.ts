// The table of handlers: each kind of message a client sends after its hello,
// mapped to the one handler of the subject that answers it. The root
// (`daemon.ts#Daemon`) builds the table from its subjects once, and hands
// each message to `dispatch`. A kind whose subject has not left the root yet
// has no entry here, and falls to the root's `switch` (`daemon.ts#Daemon.handle`).
import type { WebSocket } from "ws";
import type { ClientMessage } from "../shared/protocol";
import type { AccountsSubject } from "./daemon-accounts";
import type { CreationSubject } from "./daemon-creation";
import type { GateSubject } from "./daemon-gate";
import type { MachineSubject } from "./daemon-machine";
import type { PanesSubject } from "./daemon-panes";
import type { RepositoriesSubject } from "./daemon-repositories";
import type { RoleSessionsSubject } from "./daemon-role-sessions";
import type { RouteSubject } from "./daemon-route";
import type { WordSubject } from "./daemon-word";
import type { WorkItemsSubject } from "./daemon-work-items";

/** A kind of message a client sends. */
export type MessageKind = ClientMessage["type"];

/** The handler of one kind: it is given the client's socket and the message, narrowed to its kind. */
export type Handler<K extends MessageKind> = (socket: WebSocket, message: Extract<ClientMessage, { type: K }>) => void;

/** What a message goes to where the table holds no handler of its kind. */
export type Otherwise = (socket: WebSocket, message: ClientMessage) => void;

/** The table: the handler of each kind a subject answers. */
export type Handlers = { readonly [K in MessageKind]?: Handler<K> };

/** The subjects whose handlers the table holds, as the root built them. */
export interface Subjects {
  machine: MachineSubject;
  /** The accounts' handlers, whichever kind of pane the root keeps. */
  accounts: Pick<AccountsSubject, "addAccount" | "setDefaultAccount" | "renameAccount" | "removeAccount" | "signIn" | "refreshUsage" | "readSignIn">;
  panes: PanesSubject;
  roleSessions: RoleSessionsSubject;
  word: WordSubject;
  route: RouteSubject;
  repositories: RepositoriesSubject;
  workItems: WorkItemsSubject;
  creation: CreationSubject;
  gate: GateSubject;
}

/** The table of the subjects' handlers. */
export function handlerTable({ machine, accounts, panes, roleSessions, word, route, repositories, workItems, creation, gate }: Subjects): Handlers {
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
    reverseDecision: (socket, message) => word.reverseDecision(socket, message),
    markStepTaken: (socket, message) => word.markStepTaken(socket, message),
    answerQuestions: (socket, message) => word.answerQuestions(socket, message),
    answerBatch: (socket, message) => word.answerBatchAtRequest(socket, message),
    changeRoute: (socket, message) => route.changeRouteAtRequest(socket, message),
    setStageModel: (socket, message) => route.setStageModel(socket, message),
    addRepository: (socket, message) => repositories.addRepository(socket, message),
    setRepository: (socket, message) => repositories.setRepository(socket, message),
    removeRepository: (socket, message) => repositories.removeRepository(socket, message),
    planRecords: (socket, message) => repositories.planRecords(socket, message),
    setUpRecords: (socket, message) => repositories.setUpRecords(socket, message),
    addGroup: (socket, message) => repositories.addGroup(socket, message),
    createWorkItem: (socket, message) => creation.createWorkItem(socket, message),
    listIssues: (socket, message) => creation.listIssues(socket, message),
    readIssue: (socket, message) => creation.readIssue(socket, message),
    searchIssues: (socket, message) => creation.searchIssues(socket, message),
    planWorkItem: (socket, message) => creation.planWorkItem(socket, message),
    fetchBase: (socket, message) => creation.fetchBase(socket, message),
    setWorkItem: (socket, message) => workItems.setWorkItem(socket, message),
    planRename: (socket, message) => workItems.planRename(socket, message),
    renameWorkItem: (socket, message) => workItems.renameWorkItem(socket, message),
    archiveWorkItem: (socket, message) => workItems.archiveWorkItem(socket, message),
    restoreWorkItem: (socket, message) => workItems.restoreWorkItem(socket, message),
    readLoss: (socket, message) => workItems.readLoss(socket, message),
    deleteWorkItem: (socket, message) => workItems.deleteWorkItem(socket, message),
    stopGate: (socket, message) => gate.stopAtRequest(socket, message),
    readGateOutput: (socket, message) => gate.readGateOutput(socket, message),
  };
}

/**
 * Hands a client's message to the handler the table holds for its kind,
 * inside the socket's message event: it awaits nothing and catches nothing.
 * A message whose kind the table holds no handler of goes to `otherwise`.
 * The table holds a kind only as text and only among its own entries, so a
 * kind that is no text, as a list whose one item names a kind, and a kind
 * every object holds a property of, as `constructor`, go to `otherwise`, as
 * the `switch` they reached before the table sent each to its `default` arm.
 */
export function dispatch(table: Handlers, socket: WebSocket, message: ClientMessage, otherwise: Otherwise): void {
  const { type } = message as { type?: unknown };
  const handler = typeof type === "string" && Object.hasOwn(table, type) ? (table[type as MessageKind] as Otherwise | undefined) : undefined;
  if (handler === undefined) otherwise(socket, message);
  else handler(socket, message);
}
