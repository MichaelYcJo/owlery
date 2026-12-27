// Which of the daemon's messages wait for the end of a press in the window,
// and the one point that takes each of them to its handler. A message is an
// answer unless its kind stands in one of the two lists here, and the whole
// handling of an answer goes through the hold it is given (./draws,
// `answerDraws`), so a press held in the window while the answer arrives does
// what the person saw under it, and what the answer draws comes after the
// click. A kind added to the protocol waits with nothing written for it here.
// The handlers stand in ./renderer. The module touches no page when it is
// imported, so a test file of the layer `logic` imports it.
import type { ServerMessage } from "../shared/protocol";

/** A kind of message the daemon sends. */
type Kind = ServerMessage["type"];
/** What takes a message of a kind. */
type Take<K extends Kind> = (message: Extract<ServerMessage, { type: K }>) => void;

/** The kinds taken whole the moment they arrive, also during a press, each with why. Most of what such a message changes in the page is drawn through the window's hold on its lists (./draws, `draws`). Drawn at once, also under a press, are a terminal's output, the panes and the dialogs about a pane that an `inbox` closes, the sign-in's part of the Accounts dialog, the sidebar's entries of the accounts and the machine, and the page at `ready` (#2116). */
export const AT_ONCE = {
  ready: "It comes once at each load, to a page that holds nothing of the daemon's yet.",
  inbox: "Its notifications are raised at once, and what is asked of the lists meanwhile reads them as they are now.",
  accounts: "It is the daemon's list of the accounts, which what is drawn after the press names.",
  machine: "It is the daemon's reading of the machine, whose caps and queue what is drawn after the press names.",
  headless: "It is one session of the daemon's list of them, which what is drawn after the press names.",
  headlessDropped: "It takes a session off that list.",
  replay: "A terminal writes a pane's output as it comes, and holds no button a draw could take.",
  output: "A terminal writes a pane's output as it comes, and holds no button a draw could take.",
  exit: "The window does nothing for it.",
  agent: "The window does nothing for it.",
} as const satisfies { [K in Kind]?: string };

/** The kinds taken in two parts, each with what its first part does at once: it joins what the message carries to the window's lists, because an `inbox` that comes during the press can drop it again, and a joining after that `inbox` would bring it back. The rest waits as an answer does. */
export const IN_TWO_PARTS = {
  started: "The new session joins the sessions.",
  workItemCreated: "The new work item joins the work items, and its pane's session the sessions.",
} as const satisfies { [K in Kind]?: string };

/** The handler of each kind of message the daemon sends. A kind that several parts of the window read has one handler, which calls each part in a fixed order. */
export type Handlers = { [K in Kind]: K extends keyof typeof IN_TWO_PARTS ? { joins: Take<K>; takes: Take<K> } : Take<K> };

/**
 * What takes each message of the daemon as it arrives: `arrived` is told of
 * it at once, whatever its kind, so an answer that comes during a press ends
 * the window's wait on it (./view/connection, `answerWaits`), and its handler
 * runs at once or through `hold`, as the two lists above have its kind. A
 * kind this window's build has no handler for is let go: a daemon of a later
 * build can send one.
 */
export function intake(handlers: Handlers, hold: { draw(run: () => void): void }, arrived: (message: ServerMessage) => void): (message: ServerMessage) => void {
  return (message) => {
    arrived(message);
    if (!Object.hasOwn(handlers, message.type)) return;
    const handler = handlers[message.type] as Take<Kind> | { joins: Take<Kind>; takes: Take<Kind> };
    if (typeof handler !== "function") {
      handler.joins(message);
      hold.draw(() => handler.takes(message));
    } else if (Object.hasOwn(AT_ONCE, message.type)) handler(message);
    else hold.draw(() => handler(message));
  };
}
