// What of a text a person was shown, told from what stood in sight at each
// look at the window, and which heavy decisions that reading leaves the
// window to say. ../decisions-in-sight makes the looks. Like every module of
// this folder, it draws nothing.
import { heavyUnread } from "../../shared/heavy-decision";
import type { Look } from "../../shared/protocol";
import type { Decision, HeavyRead } from "../../shared/protocol-decisions";
import type { WorkItem } from "../../shared/protocol-work-item";
import { mergedWorkItem } from "../../shared/work-item-reads";
import { decisionsOf } from "./decisions";

/** A part of a text's height, in pixels from the text's top. */
export interface Span {
  top: number;
  bottom: number;
}

/** How long a line stands in sight before it counts as shown, in milliseconds: a view the person only passes through on the way to another shows its text for less. */
export const SHOWN_MS = 1_000;
/** How long after one look the next comes, in milliseconds. */
export const LOOK_MS = 250;
/** How far apart two looks may stand and still tell of one stay, in milliseconds. */
const GAP_MS = 2 * LOOK_MS + 100;
/** What a line's edge may miss of the text's edge, in pixels, since a screen rounds. */
const EDGE = 1;

/** The parts two lists of spans both hold. Each list is in order and holds no two that overlap. */
function both(one: readonly Span[], other: readonly Span[]): Span[] {
  return one.flatMap((a) => other.map((b) => ({ top: Math.max(a.top, b.top), bottom: Math.min(a.bottom, b.bottom) })).filter(({ top, bottom }) => bottom > top));
}

/** The spans in order, those that touch as one. */
function joined(spans: readonly Span[]): Span[] {
  const out: Span[] = [];
  for (const span of [...spans].sort((a, b) => a.top - b.top)) {
    const last = out.at(-1);
    if (last !== undefined && span.top <= last.bottom + EDGE) last.bottom = Math.max(last.bottom, span.bottom);
    else out.push({ ...span });
  }
  return out;
}

/**
 * What was shown of each text the window is asked about, by the text's name.
 * A part counts as shown once it stood in sight at every look over
 * `SHOWN_MS`, and a text is read once each part of its height was shown, so
 * one taller than the view is read as the person scrolls through it. A look
 * that comes later than `GAP_MS` after the last begins the stay anew, and so
 * does `away`. A text that stands at another height, as after the window
 * changed its width, is shown from nothing. The name holds the text itself, so
 * a text drawn anew goes on where the old drawing stood, and one with other words does not.
 */
export class Shown {
  private readonly texts = new Map<string, { height: number; looks: { at: number; spans: readonly Span[] }[]; shown: Span[] }>();

  /** Takes one look at a text: its height and the parts of it in sight. Answers whether the text is read. */
  look(now: number, name: string, height: number, spans: readonly Span[]): boolean {
    let text = this.texts.get(name);
    if (text === undefined || Math.abs(text.height - height) > EDGE) this.texts.set(name, (text = { height, looks: [], shown: [] }));
    const last = text.looks.at(-1);
    if (last !== undefined && now - last.at > GAP_MS) text.looks = [];
    text.looks.push({ at: now, spans });
    // The stay is told by the looks since the last one that is `SHOWN_MS` old.
    while (text.looks[1] !== undefined && now - text.looks[1].at >= SHOWN_MS) text.looks.shift();
    const [first, ...later] = text.looks;
    if (first === undefined || now - first.at < SHOWN_MS) return false;
    text.shown = joined([...text.shown, ...later.reduce<readonly Span[]>((stood, { spans: next }) => both(stood, next), first.spans)]);
    const [whole] = text.shown;
    return whole !== undefined && whole.top <= EDGE && whole.bottom >= height - EDGE;
  }

  /** The person's look left the window or the view: no part in sight now goes on standing. What was shown stays shown. */
  away(): void {
    for (const text of this.texts.values()) text.looks = [];
  }

  /** Forgets every text, as another work item's view comes in front. */
  clear(): void {
    this.texts.clear();
  }
}

/** A heavy decision this window showed the person, with its work item. */
export interface ShownRead extends HeavyRead {
  workItemId: number;
}

/** Whether two reads are of one decision with the same words. */
export const sameRead = (one: ShownRead, other: ShownRead): boolean => one.workItemId === other.workItemId && one.id === other.id && one.says === other.says && one.heavy === other.heavy;

/** The heavy decisions of a work item that stand unread, in the order the view draws them, the last of the record first. */
export function unreadHeavy(workItem: WorkItem): (Decision & { heavy: string })[] {
  return [...decisionsOf(workItem)].reverse().filter((decision): decision is Decision & { heavy: string } => heavyUnread(decision));
}

/**
 * What of the window's reads the daemon has still to be told, from its lists:
 * `kept`, each read the window goes on holding, and `sent`, those of them the
 * daemon marks unread, which the window sends. The daemon drops a report that
 * comes before it read the work item's record, and a report on a connection
 * that closed is lost, so a read is held until a list says the decision is
 * read, no longer stands as made or holds other words, or no longer holds the
 * work item. A decision the lists do not hold yet is held and not sent. One a
 * daemon of an earlier build sends carries no mark, so it is held for
 * `withholdsLook` and not sent, since that daemon takes no report.
 */
export function readsOwed(reads: readonly ShownRead[], workItems: readonly WorkItem[]): { kept: ShownRead[]; sent: ShownRead[] } {
  const kept: ShownRead[] = [];
  const sent: ShownRead[] = [];
  for (const read of reads) {
    const workItem = workItems.find(({ id }) => id === read.workItemId);
    if (workItem === undefined) continue;
    const decision = decisionsOf(workItem).find(({ id }) => id === read.id);
    if (decision !== undefined && !(heavyUnread(decision) && decision.says === read.says && decision.heavy === read.heavy)) continue;
    kept.push(read);
    if (decision?.read === false) sent.push(read);
  }
  return { kept, sent };
}

/**
 * Whether the window keeps from the daemon that the person looked. A daemon
 * of an earlier build takes each heavy decision the look lists as read, and
 * may then make a merge on one nobody read. Such a daemon is told by a heavy
 * decision with no mark (`Decision.read`), so the look is kept back while an
 * unmerged work item holds one that neither the look of the hello nor this
 * window's view showed. Nothing is kept back from a daemon that sends the mark.
 */
export function withholdsLook(workItems: readonly WorkItem[], look: Look | null, reads: readonly ShownRead[]): boolean {
  return workItems.some((workItem) => {
    if (mergedWorkItem(workItem)) return false;
    const looked = look?.workItems.find(({ id }) => id === workItem.id);
    const listed = new Set(looked === undefined ? [] : decisionsOf(looked).map(({ id }) => id));
    return unreadHeavy(workItem).some((decision) => decision.read === undefined && !listed.has(decision.id) && !reads.some((read) => sameRead(read, { ...decision, workItemId: workItem.id })));
  });
}
