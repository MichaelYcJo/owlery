// The strip that draws a work item's path under the four places of its
// approval line, in a view and in a list's preview: its element, the read of
// the path it asks the daemon for, and what the person opened in it. What it
// holds is ./view/path's.
//
// The path is read again as the work goes on. A list that names another head
// asks for it anew (./view/path, `pathKey`), and until the answer comes the
// steps stand as they were drawn and a press on one opens the step it
// shows. One read of a strip is under way at a time, so a person who runs
// through a list with the keyboard asks for the path they stop at and for no
// other between. The element is made once and stays in the page while the
// parts around it are drawn anew (`PathStrip.show`), and what stands in it
// changes only where what it says does, so the keyboard and the words under
// the pointer stay. A strip keeps the path it last drew of a work item, and
// what the person opened in it, for when they come back: the strip then
// stands with the view or the preview, and nothing below it moves as an
// answer brings the same path. What an answer or a list changes of the strip
// and of the approval line over it, while one work item stands on the screen,
// is drawn with its column held (./column-place). Where the lists
// name no head, as for an archived work item, nothing tells that the branch
// moved or went, so a path that was kept is asked for again as the person
// comes back.
//
// What stands after the last step, who has the work now and what it waits for,
// is read at each drawing from the lists and from the path the strip holds
// (../shared/path-live) and asks the daemon for nothing, so it changes with
// each list while the path stays.
import type { ServerMessage } from "../shared/protocol";
import type { PathPhase, PathStep } from "../shared/protocol-path";
import type { WorkItem } from "../shared/protocol-work-item";
import { columnOpened } from "./column-place";
import { keepKeyboard } from "./keyboard";
import { asksAgain, held as lists, type HoldAtAsk, holdAtAsk, iconOf, item, part, request, send } from "./shared";
import { NOT_ANSWERED_SAYS } from "./view/connection";
import { asksPath, besideOf, keepLast, PATH_NAME, type PathChoice, pathKey, type PathRead, pathShown, type StripNode, type StripShown } from "./view/path";

/** What a press on a step hands on: the step, the words of its node, and the address of the node, which the keyboard comes back to. */
export type StepPress = (step: PathStep, keyword: string, address: string) => void;

/** How a strip is drawn in a view: what a press on a step does, or null where the view has no inspection sheet to open. A preview gives none, and its nodes are marks. */
export interface InView {
  press: StepPress | null;
  /** Opens the view of another work item, which this one waits for. */
  open: (workItemId: number) => void;
}

export interface PathStrip {
  element: HTMLElement;
  /**
   * Draws a work item's parts (./shared, `detail`) in `place`, with the strip
   * last in the section of its approval line, and asks for the path where it is
   * not the one held. `partsOf` makes the parts by the phases of the plan that
   * the strip holds. Where the strip stands in `place` already, it and that
   * section stay, and only what is around it is put anew. Parts with no
   * approval line hold no strip. The keyboard goes back to its control
   * (./keyboard).
   */
  show: (workItem: WorkItem, place: HTMLElement, partsOf: (phases: readonly PathPhase[] | null) => readonly HTMLElement[], view?: InView) => void;
  /** Draws no work item, as when a view is left. The strip draws the path again as it stood where the person comes back. */
  drop: () => void;
}

/** The nodes, or null while nothing is known of the path. */
type Taken = (requestId: number, read: PathRead | null) => boolean;

/** What takes the answer to a read, one for each strip of the window. */
const takers: Taken[] = [];

const FEWEST: PathChoice = { every: false, turned: new Set() };

/** An answer, with what it was asked at. Its read is null where the daemon knows no path. */
interface Held {
  key: string;
  hold: HoldAtAsk;
  read: PathRead | null;
}

/** Puts `before` and `after` around the child of `holder` that stays, in place of every other child. */
function around(holder: HTMLElement, stays: HTMLElement, before: readonly HTMLElement[], after: readonly HTMLElement[]): void {
  for (const child of [...holder.children]) if (child !== stays) child.remove();
  stays.before(...before);
  stays.after(...after);
}

/** Takes the keyboard off an element of `place` that a drawing puts anew. The engine lays the page out as the element with the keyboard leaves it, and would then hold the column's place in a page with half its parts. So the keyboard leaves first. */
function keyboardLeaves(place: HTMLElement, strip: HTMLElement): void {
  const on = document.activeElement;
  if (on instanceof HTMLElement && place.contains(on) && !strip.contains(on)) on.blur();
}

/**
 * Draws the approval line over the strip anew, as `approval` holds it
 * (./shared, `approvalSection`), and nothing else of the page. The column
 * holds the place of what the person reads by an element that stays
 * (./column-place), so the parts under the line are not put anew with it.
 */
function drawApproval(approval: HTMLElement | null, strip: HTMLElement): void {
  const stood = strip.parentElement;
  if (approval === null || stood === null) return;
  keepKeyboard(stood, () => {
    keyboardLeaves(stood, strip);
    around(stood, strip, [...approval.children] as HTMLElement[], []);
  });
}

/** Whether the press under way, or the last one, began on the card with a step's whole line. The presses of one double press are one press here. */
let onCard = false;
document.addEventListener("mousedown", ({ detail, target }) => {
  if (detail < 2) onCard = target instanceof Element && target.closest(".path-whole") !== null;
}, true);
// The first press puts the card away, so the second one of a double press would act on a button the person had not seen yet.
document.addEventListener("click", (event) => {
  if (!onCard || event.detail < 2) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}, true);

/** Makes a strip, which the window holds from its load on. `holding` makes a change of the strip and of the approval line over it that an answer or a list brings, with its column held where the person reads it, and is told whether the answer the opening of the work item waits for is still to come or is the one that came. `counted` gives the section of the approval line (./shared, `approvalSection`) by the phases of the plan, which that line counts, or null where it is not drawn. */
export function pathStrip(holding: (strip: HTMLElement, opening: boolean, change: () => void) => void, counted: (phases: readonly PathPhase[] | null) => HTMLElement | null): PathStrip {
  const element = document.createElement("div");
  element.className = "path-strip";
  element.hidden = true;
  let workItem: WorkItem | null = null;
  let view: InView | null = null;
  let choice = FEWEST;
  /** The read under way. It outlives a change of the work item, and the next one waits for its answer. */
  let asked: { requestId: number; workItemId: number; key: string; hold: HoldAtAsk } | null = null;
  /** Whether an answer that the opening of the work item shown waits for is still to come. */
  let opening = false;
  /** The last answer for the work item shown. */
  let held: Held | null = null;
  /** What the strip keeps of the work items it drew, by their ids, the one looked at last behind the others. */
  const kept = new Map<number, { held: Held; choice: PathChoice }>();
  let drawn = "";
  /** The nodes on the screen by their addresses, those in a group among them. */
  let nodes = new Map<string, StripNode>();
  let drawing = false;

  /** The whole line of the node that has the keyboard, for a person who sees no words under a pointer. It lies over what follows and moves nothing. */
  const whole = part("path-whole", "");
  whole.setAttribute("aria-hidden", "true");
  whole.hidden = true;

  /** Keeps what is known of the work item. A refusal is not kept, so the path is asked for again where the person comes back. */
  function keep(): void {
    if (workItem === null) return;
    if (held === null || held.read === null || "refusal" in held.read) kept.delete(workItem.id);
    else keepLast(kept, workItem.id, { held, choice });
  }

  const addressOf = (node: StripNode): string => `path ${String(workItem?.id)} ${node.id}`;

  /** Shows the whole line of the node with the keyboard's ring under it, or hides it where no node has that ring. */
  function showWhole(): void {
    const on = document.activeElement?.closest<HTMLElement>(".path-node > .press") ?? null;
    const node = on !== null && element.contains(on) && on.matches(":focus-visible") ? nodes.get(on.dataset.keyboard ?? "") : undefined;
    whole.hidden = node === undefined;
    if (on === null || node === undefined) return;
    whole.textContent = node.whole;
    whole.style.top = `${String(on.getBoundingClientRect().bottom - element.getBoundingClientRect().top)}px`;
    // The person moved the keyboard here, so the line may come into sight. A drawing that gives the keyboard back scrolls nothing.
    if (!drawing) whole.scrollIntoView({ block: "nearest" });
  }
  element.addEventListener("focusin", showWhole);
  element.addEventListener("focusout", () => (whole.hidden = true));

  function pressed(node: StripNode): void {
    if (node.to !== null) {
      // The main process opens an `http` or `https` address alone, and none in an app started in the background.
      if ("url" in node.to) void window.owlery.openLink(node.to.url);
      else view?.open(node.to.workItemId);
      return;
    }
    if (node.group === null) {
      const [step] = node.steps;
      if (step !== undefined) view?.press?.(step, node.keyword, addressOf(node));
      return;
    }
    const turned = new Set(choice.turned);
    if (!turned.delete(node.id)) turned.add(node.id);
    choice = { ...choice, turned };
    keep();
    draw();
  }

  /** One node: its mark, its keyword and its note, or the answer of a question on the joint after it. A step opens its record, a group its steps, and a node of what happens now the place it leads to, in a view alone. */
  function nodeElement(node: StripNode): HTMLElement {
    const presses = view !== null && (node.group !== null || node.to !== null || (node.steps.length > 0 && view.press !== null));
    const face = document.createElement(presses ? "button" : "span");
    const says = part("path-says", "");
    says.append(part("keyword", node.keyword), ...(node.note === null ? [] : [" ", part("note", node.note)]), ...(node.answer === null ? [] : [" ", part("answer", node.answer)]));
    // A lapsed inspection draws the mark of a wait for the person, as the line of a work item does.
    face.append(iconOf(node.mark === "lapsed" ? "waiting" : node.mark, null), says);
    face.setAttribute("aria-label", node.whole);
    face.title = node.whole;
    const address = addressOf(node);
    nodes.set(address, node);
    if (face instanceof HTMLButtonElement) {
      face.type = "button";
      face.className = "press";
      face.dataset.keyboard = address;
      if (node.group !== null) face.setAttribute("aria-expanded", String(node.group.open));
      face.addEventListener("click", () => pressed(node));
    } else {
      face.className = "face";
      face.setAttribute("role", "img");
    }
    const open = view !== null && node.group?.open === true;
    const list = item(`path-node ${node.mark}${node.mark === "question" && node.answer === null ? " unanswered" : ""}${open ? " open" : ""}`, face);
    if (open && node.group !== null) list.append(nodeList(node.group.inside, node.keyword, node.group.ordered));
    return list;
  }

  function nodeList(inside: readonly StripNode[], name: string, ordered: boolean): HTMLElement {
    const list = document.createElement(ordered ? "ol" : "ul");
    list.className = ordered ? "path-nodes" : "path-nodes unordered";
    list.setAttribute("aria-label", name);
    list.append(...inside.map(nodeElement));
    return list;
  }

  function parts(shown: StripShown): HTMLElement[] {
    const made: HTMLElement[] = [];
    if (shown.nodes.length > 0) made.push(nodeList(shown.nodes, PATH_NAME, true));
    if (shown.button !== null && view !== null) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiet path-every";
      button.textContent = shown.button;
      button.dataset.keyboard = `path-every ${String(workItem?.id)}`;
      button.addEventListener("click", () => {
        choice = { every: !choice.every, turned: new Set() };
        keep();
        draw();
      });
      made.push(button);
    }
    if (shown.says !== null) made.push(part("path-instead", shown.says));
    if (shown.unread !== null) {
      const unread = part("path-unread", shown.unread.says);
      unread.title = shown.unread.paths.join("\n");
      unread.append(part("unseen", ` ${shown.unread.paths.join(", ")}`));
      made.push(unread);
    }
    return made;
  }

  function phases(): readonly PathPhase[] | null {
    return held?.read && "path" in held.read ? (held.read.path?.phases ?? null) : null;
  }

  /** Draws what is known of the path and what happens now, where that says something else than what stands. */
  function draw(): void {
    const shown = workItem === null || held === null || held.read === null ? null : pathShown(workItem, held.read, choice, besideOf(workItem, lists, Date.now()));
    const now = shown === null ? "" : JSON.stringify([workItem?.id, shown, view !== null, view?.press != null]);
    if (now === drawn) return;
    drawn = now;
    drawing = true;
    const before = nodes;
    nodes = new Map();
    const made = shown === null ? [] : parts(shown);
    const last = document.activeElement?.closest<HTMLElement>("[data-keyboard]")?.dataset.keyboard ?? "";
    // The step that had the keyboard may stand in a group now.
    const inGroup = (): HTMLElement | null => {
      const name = before.get(last)?.id;
      const [address] = [...nodes].find(([, { group }]) => group?.inside.some(({ id }) => id === name)) ?? [];
      return address === undefined ? null : element.querySelector<HTMLElement>(`[data-keyboard="${CSS.escape(address)}"]`);
    };
    keepKeyboard(element, () => {
      element.replaceChildren(...made, whole);
      element.hidden = made.length === 0;
    }, inGroup);
    showWhole();
    drawing = false;
  }

  /** Asks for the path where none is held for the head the lists name now, once the read under way has ended. */
  function ask(): void {
    if (workItem === null || !asksPath(workItem)) return;
    const { id } = workItem;
    if (asked !== null) {
      // What holds the work item can change while the read is under way, which a refusal then asks again for.
      if (asked.workItemId === id) asksAgain(id, asked.hold, false);
      return;
    }
    const key = pathKey(workItem);
    if (held?.key === key && !asksAgain(id, held.hold, held.read !== null && "refusal" in held.read)) return;
    asked = { requestId: request(), workItemId: id, key, hold: holdAtAsk(id) };
    send({ type: "readPath", requestId: asked.requestId, workItemId: id });
  }

  takers.push((requestId, read) => {
    if (asked?.requestId !== requestId) return false;
    const { workItemId, key, hold } = asked;
    const first = opening;
    asked = null;
    // An answer for a head the branch has left is still the newest known of this work item, and the next one is asked for.
    const before = JSON.stringify(phases());
    if (workItem?.id === workItemId) {
      held = { key, hold, read };
      keep();
    }
    ask();
    // With no read under way the opening waits for nothing more, also where the answer was another work item's and this one's path is the newest already.
    if (asked === null) opening = false;
    holding(element, first, () => {
      draw();
      if (JSON.stringify(phases()) !== before) drawApproval(counted(phases()), element);
    });
    return true;
  });

  return {
    element,
    show(shown, place, partsOf, inView) {
      const another = workItem?.id !== shown.id;
      workItem = shown;
      view = inView ?? null;
      if (another) {
        ({ held, choice } = kept.get(shown.id) ?? { held: null, choice: FEWEST });
        // No list gives an empty key, so the kept path stands and `ask` reads it again.
        if (held !== null && shown.branchHead === undefined) held = { ...held, key: "" };
        keep();
        columnOpened();
      }
      ask();
      if (another) opening = asked !== null;
      const parts = partsOf(phases());
      const approval = parts.find((each) => each.classList.contains("approval"));
      const stood = element.parentElement;
      keepKeyboard(place, () => {
        if (approval === undefined || stood === null || stood.parentElement !== place) {
          draw();
          approval?.append(element);
          place.replaceChildren(...parts);
          return;
        }
        const at = parts.indexOf(approval);
        const change = (): void => {
          draw();
          drawApproval(approval, element);
        };
        // A list changes what happens now, and what the approval line says, while the person reads. The place of what they read is measured before the parts around the section are put anew.
        if (another) change();
        else holding(element, opening, change);
        keyboardLeaves(place, element);
        around(place, stood, parts.slice(0, at), parts.slice(at + 1));
      });
    },
    drop() {
      workItem = null;
      held = null;
      choice = FEWEST;
      draw();
    },
  };
}

const taken = (requestId: number, read: PathRead | null): boolean => takers.some((take) => take(requestId, read));

/** Takes the daemon's `path`. An answer no strip waits for is let go. */
export function takePath({ requestId, path }: Extract<ServerMessage, { type: "path" }>): void {
  taken(requestId, { path });
}

/** Takes a refusal of a strip's read, which the strip says in place of the path, and answers whether it was one. A daemon of an earlier build, which knows no such request, gives a work item no strip and no error. */
export function takePathRefusal(requestId: number, { message, unknown }: { message: string; unknown?: true }): boolean {
  return taken(requestId, unknown === true || message === NOT_ANSWERED_SAYS ? null : { refusal: message });
}
