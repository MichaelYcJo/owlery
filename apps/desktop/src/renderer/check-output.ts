// The read of a failed check's output for a work item's pull request section
// (`frame/design.md` H2 and P10 of #70): a press of "Show output" on a failed
// check's row sends the daemon a `readCheckOutput`, and its `checkOutput`, or
// its refusal, is held as what the window last read, which
// ./view/facts, `pullRequestFacts`, places under the row of the event it was
// read of. ./column draws the rows and their buttons, and passes the draw this
// module calls once an answer is held.
import type { ServerMessage } from "../shared/protocol";
import { request, send } from "./shared";
import type { CheckOutputRead } from "./view/facts";

// The request a press of "Show output" is waiting on, with the event whose row was pressed: the work item, the check's name, the head it failed at and its `since`, which tells it from a later event of the same check at the same head.
let asked: { requestId: number; workItemId: number; name: string; head: string; since: number } | undefined;
// What the window last read of a failed check's output, or the daemon's refusal of the read.
let read: CheckOutputRead | null = null;
// Draws the view's pull request section again, which ./column passes in.
let redraw: () => void = () => {};

/** Takes the draw of the view's pull request section, which an answer calls once it is held. */
export function initCheckOutput(draw: () => void): void {
  redraw = draw;
}

/** What the window last read of a failed check's output, or the daemon's refusal of the read, or null where it read none. */
export function checkOutputRead(): CheckOutputRead | null {
  return read;
}

/** Asks the daemon for the text it keeps of the failed check `name` of the work item's pull request, whose row was pressed at the event of the head `head` and the `since` `since`. A later press replaces the request an earlier one waits on. */
export function askCheckOutput(workItemId: number, name: string, head: string, since: number): void {
  asked = { requestId: request(), workItemId, name, head, since };
  send({ type: "readCheckOutput", requestId: asked.requestId, workItemId, name });
}

/**
 * Takes the daemon's `checkOutput`, and answers whether it answered the
 * press the window waits on: the text, with whether the daemon cut its
 * start, is held for the work item, the check, the head and the `since` of
 * the event the daemon answered, and the section is drawn again. An answer
 * of a daemon of an earlier build carries no `since`, and its text is held
 * for the event whose row was pressed. An answer to a press a later
 * one replaced is let go.
 */
export function takeCheckOutput(message: Extract<ServerMessage, { type: "checkOutput" }>): boolean {
  if (message.requestId !== asked?.requestId) return false;
  const { since } = asked;
  asked = undefined;
  read = { workItemId: message.workItemId, name: message.name, head: message.head, since: message.since ?? since, text: message.text, cut: message.cut };
  redraw();
  return true;
}

/**
 * Takes the daemon's refusal `said` of the request `requestId`, and answers
 * whether it refused the press the window waits on: the refusal is held for
 * the event whose row was pressed, in place of any text held, and the
 * section is drawn again.
 */
export function takeCheckOutputRefusal(requestId: number, said: string): boolean {
  if (requestId !== asked?.requestId) return false;
  const { workItemId, name, head, since } = asked;
  asked = undefined;
  read = { workItemId, name, head, since, refusal: said };
  redraw();
  return true;
}
