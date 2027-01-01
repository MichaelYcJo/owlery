// The board: the work items of a milestone the person picks, one lane each,
// with the release's own steps last (#1004, `frame/design.md` of #724, H7).
// What it lists and what each lane holds is ./view/board's. This module asks
// the daemon for the open milestones of each repository and for the issues
// of the one picked, at each opening of the board and at each pick, and for
// the path of each lane's work item, and draws what comes. The arrows between
// the lanes are ./board-arrows's to draw, and the record of an archived work
// item's step is ./board-record's to open.
//
// The window asks for two paths at a time, the lanes from the top, and for
// one again where a list names another head of its branch (./view/path,
// `pathKey`), so a change of one work item reads and draws its lane alone. It
// holds the paths only while the board is in front: once the person leaves it
// every path goes, and no path still to be asked for is asked. The milestone
// picked and its issues stay while the window is open, so the lanes stand at
// once as the person comes back.
//
// A lane is one line of a fixed height whose steps scroll sideways, so a
// lane that is read never moves another. What the person points at, or has
// the keyboard on, stays where it is over every drawing (./board-scroll), and
// no drawing comes between a press and its release (./draws).
import type { ServerMessage } from "../shared/protocol";
import type { Milestone, MilestoneReading } from "../shared/protocol-release";
import type { WorkItem } from "../shared/protocol-work-item";
import { drawArrows } from "./board-arrows";
import { openRecords } from "./board-record";
import { HeldScroll, type Stays } from "./board-scroll";
import { keepKeyboard } from "./keyboard";
import { nodeClass, nodeFace } from "./path-node";
import { pickStep } from "./sheet";
import { asksAgain, byId, entries, held, type HoldAtAsk, holdAtAsk, item, part, request, send, stateIcon } from "./shared";
import { boardCount, boardLanes, boardRepositories, type Lane, type LaneNode, listsSay, milestoneGroups, milestoneValue, newestReading, type Picked, pickSays, workItemsOf } from "./view/board";
import { hasBack } from "./view/inspection";
import { stageDiskSays } from "./view/machine";
import { asksPath, besideOf, PATH_NAME, pathKey, type PathRead } from "./view/path";
import type { Asked } from "./view/release";

/** How many paths, and how many lists of milestones, the window asks for at a time. */
const ASKED_AT_ONCE = 2;

const screen = byId("board-screen");
const menu = byId<HTMLSelectElement>("board-milestone");
const count = byId("board-count");
const box = byId("board-scroll");
const content = byId("board-content");
const notes = byId("board-notes");
const list = byId("board-lanes");
const scroll = new HeldScroll(box, content, false);
let openView: (workItemId: number) => void = () => {};

let inFront = false;
let picked: Picked | null = null;
/** The open milestones of each repository, as the daemon last answered. */
const milestones = new Map<number, Asked<Milestone>>();
/** The repositories whose milestones are still to be asked for, and those asked, by their requests. */
let listsDue: number[] = [];
const listsAsked = new Map<number, number>();
/** The issues of the milestone picked, the ask for them under way, and why the last one was refused. */
let reading: MilestoneReading | null = null;
let readingAsked: number | null = null;
let refusal: string | null = null;
/** The asks for issues that the board waits for no more, as another milestone was picked or the board was opened again. A refusal of one is said nowhere. */
const readingsLeft = new Set<number>();
/** What the daemon answered of each lane's path, and what it was asked at. Empty while the board is not in front. */
const paths = new Map<number, { key: string; hold: HoldAtAsk; read: PathRead }>();
/** The paths under way. One the board no longer waits for, as after it was left, still counts until its answer comes. */
const pathsAsked = new Map<number, { workItemId: number; key: string; hold: HoldAtAsk; turn: number }>();
/** Which pick of a milestone an ask for a path belongs to. */
let turn = 0;
/** Where the board's scroll stood as the person left it. */
let stood = 0;

/** A lane on the page: its element, the scroll of its steps, its nodes by the addresses of their buttons, and the text of what it last drew. */
interface Drawn {
  element: HTMLElement;
  head: HTMLElement;
  steps: HTMLElement;
  inside: HTMLElement;
  under: HTMLElement;
  scroll: HeldScroll;
  nodes: Map<string, LaneNode>;
  saidHead: string;
  saidSteps: string;
}
const lanes = new Map<string, Drawn>();
let drawing = false;

/** The whole line of the node, or of the words at a lane's end, with the keyboard, over what follows it. It takes the class of the strip's card, by which a double press on it acts on nothing under it (./path-strip). */
const whole = part("path-whole", "");
whole.setAttribute("aria-hidden", "true");
whole.hidden = true;
content.append(whole);

/** Shows the whole line of what has the keyboard's ring in a lane's steps, which is its name to a screen reader, or hides the card where nothing there has it. */
function showWhole(): void {
  const on = document.activeElement?.closest<HTMLElement>(".path-node > .press, .lane-note") ?? null;
  const says = on !== null && list.contains(on) && on.matches(":focus-visible") ? on.getAttribute("aria-label") : null;
  whole.hidden = says === null;
  if (on === null || says === null) return;
  whole.textContent = says;
  whole.style.top = `${String(on.getBoundingClientRect().bottom - content.getBoundingClientRect().top)}px`;
  if (!drawing) whole.scrollIntoView({ block: "nearest" });
}

/** Opens what a node leads to. A step opens in the inspection sheet of its work item's view, where that view has one, and one of an archived work item in a dialog over the board. */
function press(node: LaneNode, address: string): void {
  const { opens } = node;
  if (opens === null) return;
  if ("url" in opens) {
    void window.owlery.openLink(opens.url);
    return;
  }
  if ("records" in opens) {
    const archived = held.archived.find(({ id }) => id === opens.records);
    if (archived !== undefined) openRecords(archived, node, () => backTo(`work ${String(archived.id)}`, address, node));
    return;
  }
  const workItem = held.workItems.find(({ id }) => id === opens.view);
  if (workItem === undefined) return;
  openView(workItem.id);
  if (opens.step !== null && hasBack(workItem)) pickStep(workItem.id, opens.step, node.keyword, `path ${String(workItem.id)} ${node.id}`);
}

/** The title of a lane: a button that opens the work item's view, or the issue on GitHub, and plain words for an archived work item and for the release. */
function titleOf(lane: Lane): HTMLElement {
  const open = lane.kind === "issue" ? () => void window.owlery.openLink(lane.url) : lane.kind === "work" && !lane.archived ? () => openView(lane.workItemId) : null;
  const title = document.createElement(open === null ? "span" : "button");
  title.className = "lane-title";
  title.textContent = lane.title;
  title.title = lane.title;
  if (title instanceof HTMLButtonElement && open !== null) {
    title.type = "button";
    title.dataset.keyboard = `board-lane ${lane.key}`;
    title.addEventListener("click", open);
  }
  return title;
}

/** What stands at the left of a lane: its state's mark, its title, and under it its issue and that it is archived. */
function headOf(lane: Lane): HTMLElement[] {
  const number = lane.kind === "release" || lane.issue === null ? [] : [part("issue", lane.issue)];
  const facts = [...number, ...(lane.kind === "work" && lane.archived ? ["Archived"] : []), ...(lane.kind === "release" ? [] : lane.words)];
  const words = part("lane-words", "");
  words.append(titleOf(lane));
  if (facts.length > 0) {
    const line = part("lane-facts", "");
    line.append(...facts.flatMap((fact, at) => (at === 0 ? [fact] : [" · ", fact])));
    line.title = line.textContent ?? "";
    words.append(line);
  }
  const mark = lane.kind === "work" && !lane.archived ? stateIcon(lane.state) : part("lane-no-mark", "");
  return [mark, words];
}

/** What a lane says after its steps, with its whole sentence, which a person who uses the keyboard reads in the card: Tab stops there, and the arrows, which go between controls, do not. */
function noteOf(className: string, address: string, { says, whole: all }: { says: string; whole: string }): HTMLElement {
  const note = part(`lane-note ${className}`, says);
  note.tabIndex = 0;
  note.dataset.keyboard = address;
  note.title = all;
  note.setAttribute("role", "note");
  note.setAttribute("aria-label", all);
  return note;
}

/** What the scrolled part of a lane holds: the sentence in place of its steps, its steps, how many records did not read, how many orders of its plan no arrow stands for, and how many work items wait for it. */
function stepsOf(lane: Lane, nodes: Map<string, LaneNode>): HTMLElement[] {
  const made: HTMLElement[] = [];
  if (lane.kind !== "release" && lane.says !== null) {
    const says = part("lane-says", lane.says);
    says.title = lane.says;
    made.push(says);
  }
  if (lane.kind !== "issue" && lane.nodes.length > 0) {
    const steps = document.createElement("ol");
    steps.className = "path-nodes";
    steps.setAttribute("aria-label", lane.kind === "release" ? "The release's own steps, in their order" : PATH_NAME);
    for (const node of lane.nodes) {
      const face = nodeFace(node, node.opens !== null);
      const address = `board ${lane.key} ${node.id}`;
      face.dataset.keyboard = address;
      nodes.set(address, node);
      if (node.opens !== null) face.addEventListener("click", () => press(node, address));
      steps.append(item(nodeClass(node), face));
    }
    made.push(steps);
  }
  if (lane.kind === "work" && lane.unread !== null) {
    const unread = part("path-unread", lane.unread.says);
    unread.title = lane.unread.paths.join("\n");
    made.push(unread);
  }
  if (lane.kind === "work" && lane.ordersNotRead !== null) made.push(noteOf("lane-orders", `board-orders ${lane.key}`, lane.ordersNotRead));
  if (lane.kind !== "release" && lane.waited !== null) made.push(noteOf(`lane-waited${lane.waited.stopped ? " stopped" : ""}`, `board-waited ${lane.key}`, lane.waited));
  return made;
}

/** The element of `place` that the pointer rests on, or else the one that has the keyboard, by the selector given. */
function personIn(place: Element, selector: string): HTMLElement | null {
  const pointed = [...place.querySelectorAll(":hover")].at(-1)?.closest<HTMLElement>(selector) ?? null;
  if (pointed !== null && place.contains(pointed)) return pointed;
  const on = place.contains(document.activeElement) ? (document.activeElement?.closest<HTMLElement>(selector) ?? null) : null;
  return on !== null && place.contains(on) ? on : null;
}

/** The first child of `place`, along the axis, that stands in sight of `within`. */
function firstInSight(place: Element, within: Element, side: "right" | "bottom", edge: "left" | "top"): HTMLElement | null {
  const from = within.getBoundingClientRect()[edge];
  return ([...place.children] as HTMLElement[]).find((each) => each.getBoundingClientRect()[side] > from + 1) ?? null;
}

const facesOf = (drawn: Drawn): HTMLElement[] => [...drawn.inside.querySelectorAll<HTMLElement>(".path-node > :is(.press, .face)")];

/** What stays over a drawing of a lane's steps: the one the person points at or has the keyboard on, by its address, or the group that took it in, and the first in sight where the lane follows no end. */
function stepStays(drawn: Drawn, now: Map<string, LaneNode>): Stays | null {
  const steps = drawn.inside.querySelector(".path-nodes");
  const at = personIn(drawn.steps, ".path-node")?.firstElementChild ?? (drawn.scroll.following || steps === null ? null : firstInSight(steps, drawn.steps, "right", "left")?.firstElementChild);
  if (!(at instanceof HTMLElement)) return null;
  const address = at.dataset.keyboard ?? "";
  const was = drawn.nodes.get(address);
  return { element: at, again: () => faceOf(drawn, address, was, now) };
}

/** What stands in a lane for the node `was`, which had the address given: the node itself, or the group that took it in, or null. A group went into another with its first step. */
function faceOf(drawn: Drawn, address: string, was: LaneNode | undefined, now: Map<string, LaneNode>): HTMLElement | null {
  const first = was?.group?.inside[0] ?? was;
  const group = [...now].find(([, { group: each }]) => first !== undefined && each?.inside.some(({ id }) => id === first.id))?.[0];
  const faces = facesOf(drawn);
  return faces.find((face) => face.dataset.keyboard === address) ?? faces.find((face) => face.dataset.keyboard === group) ?? null;
}

/** Gives the keyboard back to a lane once the record of its node `was` is closed: to what stands for the node now, or else to the lane's first control, or to the menu where the lane holds none or went. */
function backTo(key: string, address: string, was: LaneNode): void {
  const drawn = lanes.get(key);
  const to = drawn === undefined ? null : (faceOf(drawn, address, was, drawn.nodes) ?? drawn.element.querySelector("button"));
  (to ?? menu).focus({ preventScroll: true });
}

/** Makes the element of a lane, with nothing in it. */
function laneElement(key: string): Drawn {
  const [head, steps, inside, under] = [part("lane-head", ""), part("lane-steps", ""), part("lane-inside", ""), part("lane-under", "")];
  steps.append(inside);
  const element = item("lane", head, steps, under);
  element.dataset.lane = key;
  return { element, head, steps, inside, under, scroll: new HeldScroll(steps, inside, true), nodes: new Map(), saidHead: "", saidSteps: "" };
}

/** Draws a lane where it says something else than it did, its title and its steps each alone. */
function drawLane(drawn: Drawn, lane: Lane): void {
  const head = JSON.stringify([lane.kind, lane.title, lane.kind === "release" ? null : [lane.issue, lane.words], lane.kind === "work" ? [lane.archived, lane.state] : null]);
  if (drawn.saidHead !== head) {
    drawn.saidHead = head;
    keepKeyboard(drawn.head, () => drawn.head.replaceChildren(...headOf(lane)), () => drawn.steps.querySelector("button"));
  }
  const steps = JSON.stringify([lane.says, lane.kind === "issue" ? null : lane.nodes, lane.kind === "work" ? [lane.unread, lane.ordersNotRead] : null, lane.kind === "release" ? null : lane.waited]);
  if (drawn.saidSteps === steps) return;
  drawn.saidSteps = steps;
  const nodes = new Map<string, LaneNode>();
  const made = stepsOf(lane, nodes);
  const address = document.activeElement instanceof HTMLElement ? (document.activeElement.dataset.keyboard ?? "") : "";
  const taken = (): HTMLElement | null => faceOf(drawn, address, drawn.nodes.get(address), nodes) ?? drawn.element.querySelector("button");
  drawn.scroll.change(() => keepKeyboard(drawn.steps, () => drawn.inside.replaceChildren(...made), taken), stepStays(drawn, nodes));
  drawn.nodes = nodes;
  drawn.under.textContent = lane.kind === "release" ? (lane.says ?? "") : "";
  drawn.under.hidden = drawn.under.textContent === "";
}

/** Puts the elements given in `place`, and moves none that stands in its place already, since a move takes the keyboard off it. */
function puts(place: HTMLElement, elements: readonly HTMLElement[]): void {
  const stay = new Set<Element>(elements);
  for (const child of [...place.children]) if (!stay.has(child)) child.remove();
  elements.forEach((element, at) => {
    if (place.children[at] !== element) place.insertBefore(element, place.children[at] ?? null);
  });
}

/** Draws the menu of milestones where it lists something else than it did. */
function drawMenu(): void {
  const groups = milestoneGroups(held.repositories, milestones, picked);
  const said = JSON.stringify([groups, picked === null]);
  // A menu the person chooses in keeps its entries, and the next drawing gives it the new ones.
  if (menu.dataset.said !== said && !menu.matches(":open")) {
    menu.dataset.said = said;
    const options = groups.map(({ repository, entries: each }) => {
      const group = document.createElement("optgroup");
      group.label = repository;
      group.append(...each.map(({ value, label }) => new Option(label, value)));
      return group;
    });
    menu.replaceChildren(...(picked === null ? [new Option("Pick a milestone", "")] : []), ...options);
  }
  const value = picked === null ? "" : milestoneValue(picked);
  if (menu.value !== value) menu.value = value;
}

/** What the board says over its lanes: of the milestone picked, with the button that reads it again after a refusal, or that none is picked, and then of the lists in the menu. */
function notesNow(read: MilestoneReading | null): { says: string | null; again: boolean; lists: string[] } {
  const lists = listsSay(held.repositories, milestones);
  if (picked === null) return { says: pickSays(held.repositories, milestones), again: false, lists };
  if (refusal !== null) return { says: `The issues of this milestone could not be read: ${refusal.replace(/[.]?$/u, ".")}`, again: true, lists };
  if (read === null) return { says: "Asking GitHub for the issues of this milestone…", again: false, lists };
  return { says: read.cut ? "GitHub may hold more issues of this milestone than the board shows." : null, again: false, lists };
}

function drawNotes(read: MilestoneReading | null): void {
  const now = notesNow(read);
  const busy = readingAsked !== null;
  const said = JSON.stringify([now, busy]);
  if (notes.dataset.said === said) return;
  notes.dataset.said = said;
  const made: HTMLElement[] = now.says === null ? [] : [part("board-note", now.says)];
  if (now.again) {
    const again = document.createElement("button");
    again.type = "button";
    again.className = "quiet";
    again.textContent = busy ? "Reading…" : "Read again";
    again.setAttribute("aria-disabled", String(busy));
    again.dataset.keyboard = "board-read-again";
    again.addEventListener("click", () => {
      if (readingAsked !== null) return;
      askReading();
      draw();
    });
    made.push(again);
  }
  made.push(...now.lists.map((says) => part("board-note", says)));
  keepKeyboard(notes, () => notes.replaceChildren(...made), () => menu);
}

/** What holds the board's place over a drawing of its lanes: the lane the person points at or has the keyboard in, and else the first in sight of a board that is scrolled. One that went gives its place to the one that stands there now, as an issue does to the work item made from it. */
function laneStays(): Stays | null {
  const at = personIn(list, ".lane") ?? (box.scrollTop === 0 ? null : firstInSight(list, box, "bottom", "top"));
  if (at === null) return null;
  const key = at.dataset.lane ?? "";
  const place = [...list.children].indexOf(at);
  return { element: at, again: () => lanes.get(key)?.element ?? list.children[Math.min(place, list.children.length - 1)] ?? null };
}

/** The issues of the milestone picked: the newest reading the board came by, which it keeps, since the lists carry one only while the release is open. */
function readNow(): MilestoneReading | null {
  if (picked !== null) reading = newestReading(reading, picked, held.releases);
  return reading;
}

/** Draws the board as the lists, the milestone's issues and the paths now stand. A lane, and each part of it, changes only where it says something else. */
function draw(): void {
  if (!inFront) return;
  const listed = picked === null ? undefined : milestones.get(picked.repoId);
  const title = listed?.state === "listed" ? listed.entries.find(({ number }) => number === picked?.number)?.title : undefined;
  if (picked !== null && title !== undefined) picked = { ...picked, title };
  const read = readNow();
  const states = new Map(entries().map(({ workItem, line }) => [workItem.id, line.state]));
  const now = Date.now();
  // Before the milestone's issues are known, a lane would stand for an issue that has a work item, and the next answer would move every one.
  const shown =
    picked === null || (read === null && refusal === null)
      ? []
      : boardLanes(
          picked,
          read,
          held,
          (workItem) => ({ state: states.get(workItem.id) ?? null, read: paths.get(workItem.id)?.read, beside: besideOf(workItem, held, now) }),
          ({ id, repositoryId }) => stageDiskSays({ repositoryId, releaseId: id }, held.machine, held.headless),
        );
  drawMenu();
  count.textContent = shown.length === 0 ? "" : boardCount(shown);
  drawing = true;
  const on = list.contains(document.activeElement) ? [...list.children].findIndex((each) => each.contains(document.activeElement)) : -1;
  scroll.change(() => {
    drawNotes(read);
    for (const key of [...lanes.keys()]) if (!shown.some((lane) => lane.key === key)) lanes.delete(key);
    for (const { key } of shown) if (!lanes.has(key)) lanes.set(key, laneElement(key));
    keepKeyboard(
      list,
      () => puts(list, shown.flatMap(({ key }) => lanes.get(key)?.element ?? [])),
      () => list.children[Math.min(on, list.children.length - 1)]?.querySelector("button") ?? menu,
    );
    for (const lane of shown) {
      const drawn = lanes.get(lane.key);
      if (drawn !== undefined) drawLane(drawn, lane);
    }
  }, laneStays());
  drawArrows(shown.map((lane) => ({ key: lane.key, arrows: lane.kind === "release" ? [] : lane.arrows })));
  showWhole();
  drawing = false;
}

/** Asks for the lists of milestones still due, two at a time. */
function askLists(): void {
  while (inFront && listsAsked.size < ASKED_AT_ONCE) {
    const repository = held.repositories.find(({ id }) => id === listsDue[0]);
    if (listsDue.shift() === undefined) return;
    if (repository === undefined) continue;
    const requestId = request();
    listsAsked.set(requestId, repository.id);
    send({ type: "listMilestones", requestId, repo: repository.folder, for: "board" });
  }
}

/** Waits no more for the issues asked for last. */
function leaveReading(): void {
  if (readingAsked !== null) readingsLeft.add(readingAsked);
  readingAsked = null;
}

/** Asks for the issues of the milestone picked. */
function askReading(): void {
  if (picked === null) return;
  leaveReading();
  readingAsked = request();
  send({ type: "readMilestone", requestId: readingAsked, repo: picked.repo, milestone: picked.number });
}

/** Asks for the path of each lane that holds none for the head the lists name now, from the top, two at a time. */
function askPaths(): void {
  if (!inFront || picked === null) return;
  const read = readNow();
  const members = read === null && refusal === null ? [] : workItemsOf(picked, read, held);
  for (const id of [...paths.keys()]) if (!members.some((workItem) => workItem.id === id)) paths.delete(id);
  for (const workItem of members) {
    if (pathsAsked.size >= ASKED_AT_ONCE) return;
    if (asksPath(workItem)) askPath(workItem);
  }
}

function askPath(workItem: WorkItem): void {
  const { id } = workItem;
  const underWay = [...pathsAsked.values()].find((asked) => asked.workItemId === id && asked.turn === turn);
  if (underWay !== undefined) {
    // What holds the work item can change while the read is under way, which a refusal then asks again for.
    asksAgain(id, underWay.hold, false);
    return;
  }
  const key = pathKey(workItem);
  const known = paths.get(id);
  if (known?.key === key && !asksAgain(id, known.hold, "refusal" in known.read)) return;
  const requestId = request();
  pathsAsked.set(requestId, { workItemId: id, key, hold: holdAtAsk(id), turn });
  send({ type: "readBoardPath", requestId, workItemId: id });
}

/** Takes an answer to one of the board's asks for a path, which is let go where the board is not in front or the person picked another milestone since. */
function tookPath(requestId: number, read: PathRead): boolean {
  const asked = pathsAsked.get(requestId);
  if (asked === undefined) return false;
  pathsAsked.delete(requestId);
  if (inFront && asked.turn === turn) paths.set(asked.workItemId, { key: asked.key, hold: asked.hold, read });
  askPaths();
  draw();
  return true;
}

/** Takes the daemon's `path` where a lane asked for it, and answers whether one did. */
export function takeBoardPath({ requestId, path }: Extract<ServerMessage, { type: "path" }>): boolean {
  return tookPath(requestId, { path });
}

/** Takes the daemon's `milestones` where the board asked for them, and answers whether it did. */
export function takeBoardMilestones({ requestId, milestones: listed, cut }: Extract<ServerMessage, { type: "milestones" }>): boolean {
  return tookList(requestId, { state: "listed", entries: listed, cut });
}

function tookList(requestId: number, answer: Asked<Milestone>): boolean {
  const repository = listsAsked.get(requestId);
  if (repository === undefined) return false;
  listsAsked.delete(requestId);
  milestones.set(repository, answer);
  askLists();
  draw();
  return true;
}

/** Takes the issues of the milestone picked. An answer the board waits for no more is let go. */
export function takeMilestoneRead({ requestId, issues }: Extract<ServerMessage, { type: "milestoneRead" }>): void {
  readingsLeft.delete(requestId);
  if (requestId !== readingAsked) return;
  readingAsked = null;
  refusal = null;
  // One read before the reading the lists brought meanwhile is the older of the two.
  if (reading === null || issues.readAt >= reading.readAt) reading = issues;
  askPaths();
  draw();
}

/** Takes a refusal of one of the board's asks, in the window's words, and answers whether it was one. */
export function takeBoardRefusal(requestId: number, says: string): boolean {
  if (readingsLeft.delete(requestId)) return true;
  if (requestId === readingAsked) {
    readingAsked = null;
    refusal = says;
    askPaths();
    draw();
    return true;
  }
  return tookList(requestId, { state: "refused", says }) || tookPath(requestId, { refusal: says });
}

/** Draws the board as it opens, with the keyboard on the lane of `left`, the work item whose view the person came from, or else on its menu, and asks anew for the milestones and for the issues of the one picked. */
export function showBoard(left: number | undefined): void {
  // A board that is in front already stays at its height.
  const at = inFront ? scroll.stood : stood;
  inFront = true;
  leaveRemoved();
  listsDue = boardRepositories(held.repositories).map(({ id }) => id).filter((id) => ![...listsAsked.values()].includes(id));
  askLists();
  askReading();
  askPaths();
  draw();
  scroll.back(at);
  (lanes.get(`work ${String(left)}`)?.head.querySelector("button") ?? menu).focus();
}

/** Draws the board in front again as the lists change under it, and asks for what they say is new: the milestones of a repository that comes to the sidebar, added or shown again, whose earlier list went as it was hidden. */
export function redrawBoard(): void {
  leaveRemoved();
  const shown = boardRepositories(held.repositories);
  for (const id of [...milestones.keys()]) if (!shown.some((each) => each.id === id)) milestones.delete(id);
  for (const { id } of shown) if (!milestones.has(id) && !listsDue.includes(id) && ![...listsAsked.values()].includes(id)) listsDue.push(id);
  askLists();
  askPaths();
  draw();
}

/** Lets go of every path, of the lanes and of what was still to be asked, as another screen comes in front. */
export function leaveBoard(): void {
  if (!inFront) return;
  stood = scroll.stood;
  inFront = false;
  listsDue = [];
  paths.clear();
  lanes.clear();
  list.replaceChildren();
}

/** Turns to another milestone, or to none, and lets go of what the board held of the one before. */
function turnTo(next: Picked | null): void {
  picked = next;
  turn += 1;
  paths.clear();
  lanes.clear();
  list.replaceChildren();
  reading = null;
  refusal = null;
  leaveReading();
}

/** Lets go of a picked milestone whose repository the person removed from Owlery. One that is hidden keeps it. */
function leaveRemoved(): void {
  if (picked !== null && !held.repositories.some(({ id }) => id === picked?.repoId)) turnTo(null);
}

/** Turns to the milestone the person picked in the menu. */
function pick(): void {
  const chosen = milestoneGroups(held.repositories, milestones, picked).flatMap(({ entries: each }) => each).find(({ value }) => value === menu.value)?.picked;
  if (chosen === undefined || (picked !== null && milestoneValue(chosen) === milestoneValue(picked))) return;
  turnTo(chosen);
  askReading();
  askPaths();
  draw();
  scroll.back(0);
}

/** Moves the keyboard over the lanes: up and down to the next lane's first control, and along a lane to the next. Tab goes through every control, as anywhere, and through the words at a lane's end, from which the arrow back leads to the lane's last control. */
function onKey(event: KeyboardEvent): void {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const on = event.target instanceof HTMLElement ? event.target : null;
  const lane = on?.closest<HTMLElement>(".lane");
  if (on === null || lane == null) return;
  const controls = (of: Element): HTMLElement[] => [...of.querySelectorAll<HTMLElement>("button")];
  const along = controls(lane);
  const at = on.matches(".lane-note") ? along.length : along.indexOf(on);
  const next = {
    ArrowDown: () => [...list.children].slice([...list.children].indexOf(lane) + 1).flatMap((each) => controls(each).slice(0, 1))[0],
    ArrowUp: () => [...list.children].slice(0, [...list.children].indexOf(lane)).flatMap((each) => controls(each).slice(0, 1)).at(-1),
    ArrowRight: () => along[at + 1],
    ArrowLeft: () => along[at - 1],
  }[event.key];
  const to = next?.();
  // Where no control follows, the key is the page's, which scrolls the lane or the board, so a lane with no control is read to its first step too.
  if (to === undefined) return;
  event.preventDefault();
  to.focus();
}

/** Whether the press under way, or the last one, began on a lane. The presses of one double press are one press here. */
let onLane = false;
document.addEventListener("mousedown", ({ detail, target }) => {
  if (detail < 2) onLane = target instanceof Element && list.contains(target);
}, true);
// The first press of a double press can put a work item's view in front, and the second would then act on whatever stands there under the pointer.
document.addEventListener("click", (event) => {
  if (!onLane || event.detail < 2 || (event.target instanceof Node && list.contains(event.target))) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}, true);

export function initBoard(given: { openView: (workItemId: number) => void }): void {
  openView = given.openView;
  menu.addEventListener("change", pick);
  list.addEventListener("keydown", onKey);
  list.addEventListener("focusin", showWhole);
  list.addEventListener("focusout", () => (whole.hidden = true));
  // A narrower or wider window leaves each lane at the end it follows, and can hide steps of it or show them all.
  new ResizeObserver(() => {
    for (const drawn of lanes.values()) drawn.scroll.rested();
  }).observe(screen);
}
