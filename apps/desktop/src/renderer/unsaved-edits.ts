// The window's keeping of each work item's unsaved edit at the daemon, so the
// text outlives the page (`frame/design.md` of #1205, H2): the hand-over of an
// edit's whole text, sent by ./file-edit while the person types with one
// hand-over of a work item on its way at a time and the latest text sent once
// the daemon answered it; the daemon's answer and refusal of each, said in
// the file's head through what the hand-over was given; the letting go of an
// edit the person saved, undid or discarded, whose mark on the tab "Files"
// leaves at that act; and the read of the edit the daemon kept, which ./files-view
// takes back after a load. A daemon that does not know a hand-over is sent
// none again, and the edit stays in the page alone (U11). An end the person
// asks for in the window waits for the daemon's answers to every hand-over
// first (`handedOver`, U10). What it decides without the page is
// ./view/unsaved-edits.
import type { ServerMessage } from "../shared/protocol";
import type { UnsavedEdit } from "../shared/protocol-unsaved-edits";
import { request, send } from "./shared";
import { handOverDoes, handOverRefusalSays } from "./view/unsaved-edits";

/** What a hand-over tells the edit it was made for: that the daemon kept it, or the sentence of why not. */
export interface HandOverSaid {
  kept(): void;
  refused(says: string): void;
}

/** A hand-over: the request, the work item, the edit and what it tells. */
interface HandOver {
  requestId: number;
  workItemId: number;
  edit: UnsavedEdit;
  said: HandOverSaid;
}

// The hand-over of each work item on its way, and the latest edit of each that waits for its answer.
const onItsWay = new Map<number, HandOver>();
const waiting = new Map<number, Omit<HandOver, "requestId">>();
// The edit the daemon last answered kept, or gave back, for each work item; none after it let one go.
const kept = new Map<number, UnsavedEdit>();
// The work item of each letting go on its way.
const drops = new Map<number, number>();
// What takes the answer of each read of a kept edit.
const reads = new Map<number, (answer: UnsavedEdit | null | { refusal: string }) => void>();
// Whether the daemon answered a hand-over as a request it does not know.
let unknown = false;
// What waits for the daemon's answers to every hand-over of the window, before an end the person asked for (U10).
const settles: (() => void)[] = [];

/** Settles each wait for the daemon's answers where no hand-over is on its way or waits for one. A daemon that does not know a hand-over is sent none, so none is on its way to it. */
function settleWhereAnswered(): void {
  if (onItsWay.size > 0 || waiting.size > 0) return;
  for (const settle of settles.splice(0)) settle();
}

/** Settles once the daemon answered every hand-over of the window, the one on its way and the one that waits for it of each work item, whether it kept it, refused it or does not know it (U10). A daemon that answers nothing leaves it unsettled, and the end's own wait goes on past it (./view/unsaved-edits, `beforeEnd`). */
export function handedOver(): Promise<void> {
  return new Promise((settle) => {
    settles.push(settle);
    settleWhereAnswered();
  });
}

/** Sends a hand-over. */
function sendHandOver(handOver: Omit<HandOver, "requestId">): void {
  const requestId = request();
  onItsWay.set(handOver.workItemId, { ...handOver, requestId });
  send({ type: "keepUnsavedEdit", requestId, workItemId: handOver.workItemId, ...handOver.edit });
}

/** Hands the work item's edit to the daemon: at once where no hand-over of the work item is on its way and the daemon does not keep that edit already, and otherwise once the one on its way is answered, in place of an edit that waited before it (U8). */
export function handOver(workItemId: number, edit: UnsavedEdit, said: HandOverSaid): void {
  const does = handOverDoes(edit, { unknown, onItsWay: onItsWay.has(workItemId), kept: kept.get(workItemId) ?? null });
  if (does === "wait") waiting.set(workItemId, { workItemId, edit, said });
  else if (does === "send") sendHandOver({ workItemId, edit, said });
}

/** Follows the daemon's answer to a hand-over of the work item: sends the edit that waited for it, where one did, and settles each wait for the daemon's answers where no hand-over of the window is left on its way or waiting (U8, U10). */
function afterAnswer(workItemId: number): void {
  const next = waiting.get(workItemId);
  waiting.delete(workItemId);
  if (next !== undefined) handOver(workItemId, next.edit, next.said);
  settleWhereAnswered();
}

/** Lets the work item's edit go at the daemon, as the person saved it, undid it or discarded it: an edit that waited goes unsent, and the tab "Files" takes no mark from the daemon's lists until the daemon answered (U7). */
export function letGo(workItemId: number): void {
  waiting.delete(workItemId);
  kept.delete(workItemId);
  if (unknown) return;
  const requestId = request();
  drops.set(requestId, workItemId);
  send({ type: "dropUnsavedEdit", requestId, workItemId });
}

/** Whether a letting go of the work item's edit is on its way. */
export function lettingGo(workItemId: number): boolean {
  return [...drops.values()].includes(workItemId);
}

/** Asks the daemon for the edit it keeps for the work item, which `take` is given: the edit, null where it keeps none, or the sentence of a refusal. */
export function readKept(workItemId: number, take: (answer: UnsavedEdit | null | { refusal: string }) => void): void {
  const requestId = request();
  reads.set(requestId, take);
  send({ type: "readUnsavedEdit", requestId, workItemId });
}

/** Takes the daemon's `unsavedEditKept`, and answers whether it answered a hand-over of this window, which then tells its edit and sends the edit that waited. */
export function takeUnsavedEditKept(message: Extract<ServerMessage, { type: "unsavedEditKept" }>): boolean {
  const answered = onItsWay.get(message.workItemId);
  if (answered?.requestId !== message.requestId) return false;
  onItsWay.delete(message.workItemId);
  // A letting go sent after the hand-over reaches the daemon after it, so while one is on its way the daemon keeps no edit.
  if (!lettingGo(message.workItemId)) kept.set(message.workItemId, answered.edit);
  answered.said.kept();
  afterAnswer(message.workItemId);
  return true;
}

/** Takes the daemon's `unsavedEditDropped`, and answers whether it answered a letting go of this window. The lists before it name no edit of the work item. */
export function takeUnsavedEditDropped(message: Extract<ServerMessage, { type: "unsavedEditDropped" }>): boolean {
  return drops.delete(message.requestId);
}

/** Takes the daemon's `unsavedEdit`, and answers whether it answered a read of this window, whose taker it gives the edit. */
export function takeUnsavedEdit(message: Extract<ServerMessage, { type: "unsavedEdit" }>): boolean {
  const take = reads.get(message.requestId);
  if (take === undefined) return false;
  reads.delete(message.requestId);
  if (message.edit !== null) kept.set(message.workItemId, message.edit);
  take(message.edit);
  return true;
}

/** Takes the daemon's refusal of a request, and answers whether it was a hand-over, a letting go or a read of this window. A refused hand-over tells its edit the daemon's sentence and sends the edit that waited, and one the daemon does not know stops every hand-over and tells nothing (U11, U12). */
export function takeUnsavedEditRefusal(requestId: number, refusal: { message: string; unknown?: true }): boolean {
  if (drops.delete(requestId)) return true;
  const take = reads.get(requestId);
  if (take !== undefined) {
    reads.delete(requestId);
    take({ refusal: refusal.message });
    return true;
  }
  const refused = [...onItsWay.values()].find((each) => each.requestId === requestId);
  if (refused === undefined) return false;
  onItsWay.delete(refused.workItemId);
  const says = handOverRefusalSays(refusal);
  if (says === null) {
    unknown = true;
    waiting.clear();
  } else refused.said.refused(says);
  afterAnswer(refused.workItemId);
  return true;
}
