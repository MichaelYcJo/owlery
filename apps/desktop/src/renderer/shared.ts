// What the window's parts share: the daemon's lists as the window holds them,
// the window's own state, the connection to the daemon, and the pieces every
// part draws with. Each part, a module of its own, draws what the functions
// of the modules of ./view/ return.
import type { InstalledApp, UpdateState } from "../shared/ipc";
import type { ClientMessage, Look, ServerMessage } from "../shared/protocol";
import type { AgentState, AskedQuestion, HeadlessInfo, PaneKindInfo, SessionInfo } from "../shared/protocol-sessions";
import type { HeavyRan, KeepAwake, Machine } from "../shared/protocol-machine";
import type { PathPhase } from "../shared/protocol-path";
import type { ListedRelease } from "../shared/protocol-release";
import type { Repository } from "../shared/protocol-repository";
import type { LineIs, WorkItem } from "../shared/protocol-work-item";
import type { Budgets } from "../shared/budgets";
import type { StageModels } from "../shared/stage-models";
import { type HeldAccounts } from "./view/accounts";
import { APPROVAL_HEAD, approvalPlaces, approvalRoute, placeStarted, placeWords } from "./view/approval-line";
import { answerWaits } from "./view/connection";
import { branchOwedSays, decisionLines, DECISIONS_HEAD, routeOwedSays, type StepLine, stepLines, STEPS_HEAD, takenAfterMergeSays, unreadLines, wordOwedSays } from "./view/decisions";
import { COPY_ISSUE } from "./view/failing-cases";
import { COPY_FINDING_SAYS, findingIssue, KEPT_HEAD, KEPT_HIDES, KEPT_SHOWS, keptLines } from "./view/kept-findings";
import type { ProposedIssue } from "./failing-case-issue";
import { CARRY_OPENS, offersSettle } from "./view/settle";
import { type CommitLine, commitLines, fileLines, type HeadlessMark, RUN_SETUP_SAYS, setupSection } from "./view/facts";
import { codeParts, litBy, placeShown } from "./view/inspection";
import { type InspectionShown, inspectionShown } from "./view/inspection-words";
import { tookUnmerged } from "../shared/line-state";
import { choiceNote, lineMarks, stateSays, stateWithAge, workItemEntries, type Entry } from "./view/line";
import { BELL_CHOICE, filterChoices, matchWorkItems, type StateFilter } from "./view/lists";
import type { PathMark } from "./view/path";
import { type Role } from "./view/stages";
import { changesOf, type Change, type ChangedSet } from "./view/summary";
import { OPEN_FILE } from "./view/files";
import { SETUP_HEAD, stateHeading } from "../shared/words";

export const held = {
  /** True from the daemon's `ready` on. No screen is shown before it. */
  ready: false,
  /** The kinds of pane the daemon offers, as `ready` listed them: the buttons, the form's choice and the tab labels come from here. */
  paneKinds: [] as PaneKindInfo[],
  /** The sessions and the work items as the daemon last listed them, at `ready` and at each `inbox`, and what this window started or created since. */
  sessions: [] as SessionInfo[],
  workItems: [] as WorkItem[],
  /** The repositories the daemon keeps, the hidden among them, and the archived work items, as the daemon last listed them. Both are empty against a daemon of a build before the repositories, which `daemonNotice` then names as one of another build. */
  repositories: [] as Repository[],
  archived: [] as WorkItem[],
  /** The editors and the terminals the main process found installed, asked for once at load. A menu offers to open a folder in each. */
  apps: [] as InstalledApp[],
  /** What the main process holds of a newer release, asked at load and told at each change since: the status line names an available version after what it says (./update). */
  update: { kind: "none" } as UpdateState,
  /** What the status line says of the daemon in place of its state, or nothing: that the daemon is of another build, as the main process answered when this page asked for the daemon (./view/connection, `daemonNotice`). A notice of the window's own stands before it. */
  daemonNotice: "",
  /** What the daemon said, in the last `ready`, of the files it could not read at its start and where it kept each, and of the unsaved edits that wait for a list of repositories it could not read, or null where it said nothing: the status line says it after the window's own notice and the daemon's, and before the agent's (./view/connection, `statusNotice`). */
  storeNotice: null as string | null,
  /** The releases the daemon keeps, as the last `ready` or `inbox` listed them, and none against a daemon of an earlier build, which lists none (#919). The dialog "Open a release" lists a repository's. */
  releases: [] as ListedRelease[],
  /** What the daemon said, in the last `ready`, of a `releases.json` it could not read at its start, or null where it said nothing: the dialog "Open a release" says it. */
  releasesNotice: null as string | null,
  /** What the daemon's adapter said a person should know of its agent, as `ready` and each `agentNotice` since said it, or null where it said nothing: the status line says it after the window's own notice, the daemon's and the store's (./view/connection, `statusNotice`). */
  agentNotice: null as string | null,
  /** The headless sessions as the daemon listed them at `ready`, each replaced whole at every `headless` since, and taken out at the `headlessDropped` that names it. */
  headless: [] as HeadlessInfo[],
  /** The look the daemon held when this window said hello, or null where no person looked before. The window keeps none of its own. */
  lastLook: null as Look | null,
  /** The accounts the daemon keeps and the default one, as `ready` and each `accounts` since said them, or null against a daemon of an earlier build, which sends none: the window then shows no account control and no account's name (./view/accounts, `heldAccounts`). */
  accounts: null as HeldAccounts | null,
  /** When the daemon keeps the Mac awake and whether it does now, as `ready` and each `keepAwake` since said it, or null against a daemon that sends none: one of an earlier build, or one that can hold nothing. */
  keepAwake: null as KeepAwake | null,
  /** What the daemon read of the machine and the caps it keeps there, as `ready` and each `machine` since said them, or null against a daemon that sends none: one of an earlier build, or one given no reader. The Machine button is then hidden (./view/machine, `machineDialog`). */
  machine: null as Machine | null,
  /** The stages with the person's default model of each and its workflow's model, as `ready` and each `stageModels` since said them, or null against a daemon of an earlier build, which sends none: the Settings dialog then draws no row of a stage (./app-settings). */
  stageModels: null as StageModels | null,
  /** The person's budgets of each stage and of each work item, as `ready` and each `budgets` since said them, or null against a daemon of an earlier build, which sends none. */
  budgets: null as Budgets | null,
  /** What each heavy command of each repository took, as the daemon last answered the Machine dialog's `readHeavyRuns`, or none before it answered (./view/machine, `heavyRanRows`). */
  heavyRan: [] as HeavyRan[],
  /** The work items the summary lists, worked out at `ready` from that look and the lists of the load, and held until the next load: the ids of the ones that changed since the look, and the ones `ready` carried without an inspection reading, which join where their inspection was then given or lapsed since the look (./view/summary, `changedSet` and `changedSetAfter`). What each says is worked out again from the lists the window holds (`changes`). */
  changed: { ids: [], unread: [] } as ChangedSet,
  /** The cleared commit of the last way back's end told for each work item, by its id, so a way back's end is told once (../shared/notices, `pullRequestNotifications`): each that `ready` names as told already, and each the window found since. */
  wayBacksTold: new Map<number, string>(),
  /** The last merge left to the person found for each work item, by its id, so one refusal is told once (../shared/merge-left, `mergeLeftNotifications`): each that `ready` names as told already, and each the window found since. */
  mergesLeftTold: new Map<number, string>(),
  /** The last stop found of each release's close, by the release's id, so one stop is told once (../shared/release-stops, `releaseStopNotifications`): each that `ready` names as told already, and each the window found since. */
  releaseStopsTold: new Map<number, string>(),
  /** The work item whose view is on screen, or nothing while another screen is. It is kept nowhere else, so a reload opens on the summary or on the inbox. */
  viewing: undefined as number | undefined,
  /** The repository whose archived work items the archived screen lists: the one it was last opened on, or nothing before it was opened. */
  archivedOf: undefined as number | undefined,
  /** What is typed in the search field and the state the filter shows. Both narrow the sidebar's work items and the list in front, and neither is kept across a load. */
  query: "",
  filter: "all" as StateFilter,
};

let socket: WebSocket | undefined;
let nextRequest = 1;

/** Takes the connection to the daemon, once it is made. */
export function connectedBy(ws: WebSocket): void {
  socket = ws;
}

export function connected(): boolean {
  return socket?.readyState === WebSocket.OPEN;
}

/** What the window does with a request whose wait ended with no answer: ./renderer hands the refusal to its `onMessage`, as the daemon's own. */
let unanswered: (error: Extract<ServerMessage, { type: "error" }>) => void = () => undefined;

/** Takes what the window does with a request a daemon of an earlier build has not answered (`waits`). */
export function whenUnanswered(take: typeof unanswered): void {
  unanswered = take;
}

/** The waits on the daemon's answers (./view/connection, `answerWaits`): `send` tells them of each request, and ./renderer of the daemon's `ready` and of each message the daemon sends. */
export const waits = answerWaits({
  after(ms, run) {
    const timer = setTimeout(run, ms);
    return () => clearTimeout(timer);
  },
  refuse: (error) => unanswered(error),
});

export function send(message: ClientMessage): void {
  if (!socket) return;
  socket.send(JSON.stringify(message));
  waits.sent(message);
}

/** The id of the window's next request to the daemon. */
export function request(): number {
  return nextRequest++;
}

/** The daemon's reason that the work item is held, as its lists now give it: null where nothing holds it, and undefined where the lists hold no such work item or come from a daemon of an earlier build, which sends none. */
function handHeldNow(workItemId: number): string | null | undefined {
  return held.workItems.find((item) => item.id === workItemId)?.handHeld;
}

/** What held a work item as a read of it was asked, and whether that has changed since (`asksAgain`). */
export interface HoldAtAsk {
  handHeld: string | null | undefined;
  moved: boolean;
}

/** What holds the work item now, for a read of it that is asked now. */
export function holdAtAsk(workItemId: number): HoldAtAsk {
  return { handHeld: handHeldNow(workItemId), moved: false };
}

/**
 * Whether a read of a work item is to be asked again without the person,
 * where `refused` says that its last ask was refused: once what holds the
 * work item has changed since that ask, as where the worktree's folder went
 * or came back (#1225, #2087). A part of a work item's view that keeps a
 * refusal of such a read asks here each time it draws, and so at each list. A
 * change seen while the ask was on its way is noted in `at`, so a refusal that
 * arrives once the reason is back where it was is asked for again too. A new
 * ask takes a new note, so at most one follows each refusal here, and what was
 * read stands as it is.
 */
export function asksAgain(workItemId: number, at: HoldAtAsk, refused: boolean): boolean {
  if (at.handHeld !== handHeldNow(workItemId)) at.moved = true;
  return refused && at.moved;
}

export function byId<E extends HTMLElement = HTMLElement>(id: string): E {
  return document.getElementById(id) as E;
}

/** Every work item with its line, as the daemon's lists now give it. */
export function entries(): Entry[] {
  return workItemEntries(held.workItems, held.sessions, held.paneKinds);
}

/** The work items the search and the filter leave. */
export function narrowed(): Entry[] {
  return matchWorkItems(entries(), held.query, held.filter);
}

/** The changes the summary draws now: each work item of the changed set, as the lists the window holds give it, against the look of the hello (./view/summary, `changesOf`). None where no look is recorded. */
export function changes(): Change[] {
  return held.lastLook ? changesOf(held.lastLook, held.changed.ids, held.workItems, held.sessions, held.paneKinds) : [];
}

/** Whether a work item changed since the person last looked: the changed set names it, and its title is then drawn in the strong ink. Nothing is marked where no look is recorded. */
export function changedSince(workItemId: number): boolean {
  return held.lastLook !== null && held.changed.ids.includes(workItemId);
}

export function part(className: string, text: string): HTMLElement {
  const element = document.createElement("span");
  element.className = className;
  element.textContent = text;
  return element;
}

export function row(...parts: HTMLElement[]): HTMLElement {
  const element = document.createElement("span");
  element.className = "row";
  element.append(...parts);
  return element;
}

/** A text of the inspection sheet, its code in the fixed-width face (./view/inspection, `codeParts`). Each part is plain text, never markup. */
export function withCode(className: string, text: string, tag = "span"): HTMLElement {
  const element = document.createElement(tag);
  element.className = className;
  element.append(...codeNodes(text));
  return element;
}

/** The nodes of a text of the inspection sheet's form: its words as text, and each code span, of a fence of one backtick or more, in a `code` element without its fence (./view/inspection, `codeParts`). */
export function codeNodes(text: string): (string | HTMLElement)[] {
  return codeParts(text).map(({ text: said, code }) => {
    if (!code) return said;
    const shown = document.createElement("code");
    shown.textContent = said;
    return shown;
  });
}

/** A text with the places given marked: the letters that match what is typed in the search field. */
export function marked(className: string, text: string, ranges: readonly (readonly [number, number])[]): HTMLElement {
  const element = part(className, "");
  let at = 0;
  for (const [start, end] of ranges) {
    const mark = document.createElement("mark");
    mark.textContent = text.slice(start, end);
    element.append(text.slice(at, start), mark);
    at = end;
  }
  element.append(text.slice(at));
  return element;
}

/** A work item's title, in the strong ink where the work item changed since the person last looked. */
export function titleClass(workItemId: number): string {
  return changedSince(workItemId) ? "title changed" : "title";
}

/**
 * The inspection's place as `shown` gives it, a work item's (./view/inspection, `placeShown`) or an inspection's alone (./view/inspection-words, `inspectionShown`): on a line
 * the small mark, which a commit's row also carries before the mark of the
 * verdict the inspection names (`commitTail`), and in the preview and at the
 * foot of a view's right column the inspection's own drawing. `data-inspection` says which form the page's
 * style draws: pressed blank into the ground before an inspection, the inspection lit
 * where it holds at the branch's head, the inspection parted in two where it
 * lapsed, and nothing where the work item holds no
 * inspection and its route takes none (`untaken`). The place says its words to a pointer and to a
 * screen reader.
 */
export function markPlace(where: "line" | "preview" | "view", shown: InspectionShown): HTMLElement {
  const place = document.createElement("span");
  place.className = where === "line" ? "mark" : where === "preview" ? "mark drawn" : "mark drawn large";
  place.setAttribute("role", "img");
  drawMark(place, shown);
  return place;
}

/** Draws an inspection's place again as `shown` gives it, as the preview and the view's foot do for each work item they show. */
export function drawMark(place: HTMLElement, shown: InspectionShown): void {
  place.dataset.inspection = shown.state;
  place.setAttribute("aria-label", shown.words);
  place.title = shown.words;
}

/** The options of a filter's control: each of `filterChoices`, and the bell's choice, hidden, which no person picks from the list and which the control shows while the bell's press has chosen it. */
export function filterOptions(): HTMLOptionElement[] {
  const bell = new Option(BELL_CHOICE.label, BELL_CHOICE.value);
  bell.hidden = true;
  return [...filterChoices().map(({ value, label }) => new Option(label, value)), bell];
}

/** The class that gives a state its colour and its mark the theme's shapes. "Inspection lapsed" draws the mark of a work item that needs the person, and "Cleared" the finished mark; the inspection's place, parted or lit, tells each from the state whose mark it shares. */
export function stateClass(state: LineIs | null): AgentState | "no-agent" {
  return state === null ? "no-agent" : state === "lapsed" ? "waiting" : state === "cleared" ? "finished" : state;
}

const SVG = "http://www.w3.org/2000/svg";

/** A line icon of the page, 16 units square, from the shapes given: each a path's data, or a circle as its centre and its radius. */
export function icon(shapes: readonly (string | { circle: [number, number, number] })[]): SVGElement {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("aria-hidden", "true");
  for (const shape of shapes) {
    if (typeof shape !== "string") {
      const circle = document.createElementNS(SVG, "circle");
      circle.setAttribute("cx", String(shape.circle[0]));
      circle.setAttribute("cy", String(shape.circle[1]));
      circle.setAttribute("r", String(shape.circle[2]));
      svg.append(circle);
    } else {
      const path = document.createElementNS(SVG, "path");
      path.setAttribute("d", shape);
      svg.append(path);
    }
  }
  return svg;
}

/** The mark of a repository's fold, which the style turns where the repository is folded. */
export const CHEVRON = ["M4.5 6.5L8 10l3.5-3.5"] as const;
/** The mark of the button that makes a new work item, as the head of the repositories draws it. */
export const PLUS = ["M8 3.5v9M3.5 8h9"] as const;
/** The mark of the button that opens a menu: three dots in a row. */
export const DOTS = [{ circle: [3.5, 8, 0.5] }, { circle: [8, 8, 0.5] }, { circle: [12.5, 8, 0.5] }] as const satisfies Parameters<typeof icon>[0];

/** The marks of a work item's line: a pin, and a bell struck through for muted notifications. */
const MARK_SHAPES = {
  pinned: ["M6 2.5h4l-.5 3.7 2 2.3h-7l2-2.3z", "M8 8.5v5"],
  muted: ["M4.6 11V7.4a3.4 3.4 0 0 1 6.8 0V11l1 1.3H3.6z", "M2.8 2.8l10.4 10.4"],
} as const;

/** The marks a work item's line carries after its title, as `lineMarks` gives them: each an icon that says its words to a pointer and to a screen reader. */
export function lineMarkIcons(workItem: WorkItem): HTMLElement[] {
  return lineMarks(workItem).map(({ mark, words }) => {
    const element = part(`line-mark ${mark}`, "");
    element.append(icon(MARK_SHAPES[mark]));
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", words);
    element.title = words;
    return element;
  });
}

/** The states a mark is drawn for: an agent's three, a work item with no agent, a headless session's failure, a place of the approval line its route skips, and the three shapes of a work item's path. */
type MarkedState = AgentState | HeadlessMark | "no-agent" | "skipped" | PathMark;

/** The parts of a state's mark: a line, a filled part, and for work the faint track and the part that turns. The page's style gives each the shape the theme in use holds for the state, so no shape stands here. */
const MARK_PARTS = ["line", "fill", "track", "turn"] as const;

/**
 * A state's icon, which says the state in its shape and its colour and, to a
 * pointer and a screen reader, in `words`. A failed headless session has an
 * icon of its own. A mark whose words stand beside it is given null, and is
 * hidden from a screen reader.
 */
export function iconOf(state: MarkedState, words: string | null): HTMLElement {
  const element = part(`state-icon state ${state}`, "");
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("aria-hidden", "true");
  for (const name of MARK_PARTS) {
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("class", name);
    svg.append(path);
  }
  element.append(svg);
  if (words === null) {
    element.setAttribute("aria-hidden", "true");
    return element;
  }
  element.setAttribute("role", "img");
  element.setAttribute("aria-label", words);
  element.title = words;
  return element;
}

/**
 * The icon of a work item's state, named in the words of its heading. On a
 * line of a list `changed` says that the work item changed since the person
 * last looked, and the icon's words, which a line's name holds, say so too.
 */
export function stateIcon(state: LineIs | null, changed = false): HTMLElement {
  return iconOf(stateClass(state), changed ? `${stateHeading(state)}, changed since you were last here` : stateHeading(state));
}

/** The icon of a headless session's line, `mark` being its state, or `no-agent` while it waits for the machine, named by `words`, the line's words for it. */
export function headlessIcon(mark: HeadlessMark, words: string): HTMLElement {
  return iconOf(mark, words);
}

/** Draws a state in words where the preview and a view's right column say it: its icon, then the state with its age. */
export function showState(element: HTMLElement, state: LineIs | null, since: number | null | undefined): void {
  element.className = `state-words state ${stateClass(state)}`;
  element.replaceChildren(stateIcon(state), stateWithAge(state, since, Date.now()));
}

/** The lines a commit or a file added and removed, each in its own colour: the two parts of what `lineCounts` gives. */
function counts(text: string): HTMLElement {
  const element = part("counts", "");
  const [added, removed] = text.split(" ");
  if (added !== undefined && removed !== undefined) element.append(part("added", added), part("removed", removed));
  return element;
}

/**
 * What stands after a commit's subject: the marks the records at the
 * branch's head name of it, then its lines. Each mark is its words, and says
 * its whole words to a pointer and to a screen reader; a verdict's mark that
 * the work item's inspection names carries the inspection's place, lit or
 * parted, before its words. A mark whose commit a stage of the picked role
 * named is lit (./view/inspection, `litBy`).
 */
function commitTail(line: CommitLine, workItem: WorkItem, picked: Role | null): HTMLElement {
  const tail = part("tail", "");
  for (const mark of line.marks) {
    const element = part(`commit-mark ${mark.by}${litBy(mark.by, picked) ? " lit" : ""}`, "");
    if (mark.inspection) element.append(markPlace("line", inspectionShown(workItem.inspection)));
    element.append(mark.words);
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", mark.says);
    element.title = mark.says;
    tail.append(element);
  }
  tail.append(counts(line.counts));
  return tail;
}

function section(className: string, heading: HTMLElement, ...parts: HTMLElement[]): HTMLElement {
  const element = document.createElement("section");
  element.className = className;
  element.append(heading, ...parts);
  return element;
}

function heading(text: string, ...parts: HTMLElement[]): HTMLElement {
  const element = document.createElement("h3");
  element.className = "caption";
  element.append(text, ...parts);
  return element;
}

export function listOf(lines: readonly HTMLElement[]): HTMLElement {
  const list = document.createElement("ul");
  list.append(...lines);
  return list;
}

/** A row's parts in one button, of the class `open`, whose press calls `open`: by pointer, and by keyboard as any button. `says` is its tooltip, and `address` names it to the draws of its place (./keyboard). */
export function opener(says: string, address: string, open: () => void, parts: readonly HTMLElement[]): HTMLElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "open";
  button.dataset.keyboard = address;
  button.title = says;
  button.append(...parts);
  button.addEventListener("click", open);
  return button;
}

/** "Open file", a button and not the main button, whose press calls `open`: it opens a file of a work item in the Files tab (./files-view). `says` is its tooltip. The pointer's press leaves the person's selection where it stands, since a file of the Changes tab opens at the line it starts at, and the button still takes the keyboard by Tab. `address`, where one is given, names it to the draws of its place (./keyboard). */
export function openFileButton(says: string, open: () => void, address?: string): HTMLElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet";
  button.textContent = OPEN_FILE;
  if (address !== undefined) button.dataset.keyboard = address;
  button.title = says;
  button.addEventListener("mousedown", (event) => event.preventDefault());
  button.addEventListener("click", open);
  return button;
}

export function item(className: string, ...parts: HTMLElement[]): HTMLElement {
  const element = document.createElement("li");
  element.className = className;
  element.append(...parts);
  return element;
}

/**
 * The approval line's section, or null for a work item that carries no
 * record of its chain and for one on the direct route: the route's words
 * after the heading where the work item carries a route, and the four places in
 * order (./view/approval-line, `approvalPlaces`), the crafter's by `phases`, those of the plan the path of the work item holds, or null where none is known, a place its route skips among them, each its mark, which says the place's
 * whole words, the role's name and a note under the name. A rule after
 * each name but the last place's joins it to the next place, where the
 * theme draws one, and the inspector's place holds the inspection's place
 * there. Under the places stands each place's line of text, plain text and
 * never markup, in the colour of a failure for a place that failed. Where
 * `pick` is given, as a view gives it, each place that has started
 * (./view/approval-line, `placeStarted`) holds its mark, its name and its note in a
 * button whose words are the mark's, whose press hands `pick` the place's
 * role, and the place of the `picked` role is drawn picked. A place not
 * started and a place skipped each stay a mark, as does every place where
 * `pick` is not given.
 */
function approvalSection(entry: Entry, phases: readonly PathPhase[] | null, pick: ((role: Role) => void) | undefined, picked: Role | null): HTMLElement | null {
  const places = approvalPlaces(entry.workItem, phases);
  if (places === null) return null;
  const now = Date.now();
  const line = document.createElement("ol");
  line.className = "places";
  line.append(
    ...places.map((place, index) => {
      const after = place.role === "inspector" ? [markPlace("line", placeShown(entry.workItem))] : index < places.length - 1 ? [part("join", "")] : [];
      const words = placeWords(place, now);
      const head = row(iconOf(place.state, words), part("name", place.name), ...after);
      const note = part("note", place.note);
      if (pick === undefined || !placeStarted(place)) {
        const element = item(`place ${place.state}`, head, note);
        element.dataset.role = place.role;
        return element;
      }
      const button = document.createElement("button");
      button.type = "button";
      button.className = "press";
      button.setAttribute("aria-label", words);
      button.title = `Show the ${place.role}'s stages on the inspection sheet`;
      if (place.role === picked) button.setAttribute("aria-current", "true");
      button.dataset.keyboard = `stages ${String(entry.workItem.id)} ${place.role}`;
      button.append(head, note);
      button.addEventListener("click", () => pick(place.role));
      const element = item(place.role === picked ? `place ${place.state} picked` : `place ${place.state}`, button);
      element.dataset.role = place.role;
      return element;
    }),
  );
  const under = places.flatMap((place) => (place.under === null ? [] : [part(place.state === "failed" ? "under failed" : "under", place.under)]));
  const route = approvalRoute(entry.workItem);
  return section("approval", heading(APPROVAL_HEAD, ...(route === null ? [] : [part("route", route)])), line, ...under);
}

/**
 * A question an agent asks in its pane, as the card of what it says lists
 * it: the question, its choices as a numbered list in the agent's order,
 * each with what it leads to, and under a question that takes more than one
 * choice the words that say so. No choice is a button, since the person
 * answers in the pane.
 */
function askedPart(question: AskedQuestion): HTMLElement {
  const element = document.createElement("div");
  element.className = "asked";
  const note = choiceNote(question);
  // The question and its choices are the agent's words, plain text, never markup.
  element.append(part("asks", question.asks));
  if (question.options.length > 0) {
    const choices = document.createElement("ol");
    choices.className = "choices";
    choices.append(...question.options.map(({ label, implies }) => item("choice", part("label", label), part("implies", implies))));
    element.append(choices);
  }
  if (note) element.append(part("hint", note));
  return element;
}

/** The row of a step left for the person, or of a kept finding: what it asks or what happens, "Mark taken" where `take` is given and it is left, how and its grounds, by that press the sentence of a mark no settle reads (./view/decisions, `takenAfterMergeSays`), and, where `copyIssue` is given and the step holds one finding met outside the work item, "Copy issue", whose press hands it the issue (./view/kept-findings). */
function stepElement(workItem: WorkItem, line: StepLine, take: ((stepId: number) => void) | undefined, copyIssue: ((issue: ProposedIssue) => void) | undefined): HTMLElement {
  const head = row(part("does", line.does));
  if (line.taken) head.append(part("taken", "Taken"));
  else if (take) {
    const button = document.createElement("button");
    button.className = "quiet";
    button.textContent = "Mark taken";
    button.title = "Mark this step as taken";
    button.dataset.keyboard = `take ${String(workItem.id)} ${String(line.id)}`;
    button.addEventListener("click", () => take(line.id));
    head.append(button);
  }
  // What the step asks, how and why are the words of the role that left it, plain text, never markup.
  const element = item(line.taken ? "step taken" : "step", head, part("how", line.how), part("grounds", line.grounds));
  const merged = take === undefined ? "" : takenAfterMergeSays(workItem, line.id, offersSettle(held.repositories.find(({ id }) => id === workItem.repoId)));
  if (merged !== "") element.append(part("merged", merged));
  element.dataset.step = String(line.id);
  const step = workItem.steps?.find(({ id }) => id === line.id);
  const issue = copyIssue === undefined || step === undefined ? null : findingIssue(step, workItem.branch, [workItem.worktree, held.repositories.find(({ id }) => id === workItem.repoId)?.folder ?? ""]);
  if (copyIssue !== undefined && issue !== null) {
    const button = Object.assign(document.createElement("button"), { type: "button", className: "quiet copy-issue", textContent: COPY_ISSUE, title: COPY_FINDING_SAYS });
    button.dataset.keyboard = `copy-finding ${String(workItem.id)} ${String(line.id)}`;
    // Each row's press reads the same, so a screen reader hears which finding it copies.
    button.setAttribute("aria-label", `${COPY_ISSUE} of step ${String(line.id)}`);
    button.addEventListener("click", () => copyIssue(issue));
    element.append(button);
  }
  return element;
}

/**
 * What the preview and a view's right column say of a work item alike: what
 * its agent says, the questions it asks with their choices in place of its
 * text, its approval line, the steps left for the person, the decisions
 * made for it in place of asking, its commits, its changed files and its
 * setup, each left out where the daemon sent none.
 * After the approval line and before the steps stands the whole sentence of
 * the commit the branch took from another work item's unmerged work, which
 * says how to take that work, in the colour of a failure, while the line
 * waits for it (`tookUnmerged`).
 * Above the decisions stands the sentence of a word of the person's, or of
 * the branch's new name, that no commit holds yet, while the work item owes one, in the colour of a
 * failure where its commit failed.
 * Under the decisions stands a line for each line of the work item's record
 * that the daemon did not read, and the section is drawn for those lines
 * alone where the record gave no decision. The first `gained` commits carry
 * the dot of a commit the branch gained since the person last looked. A
 * view gives every one of `acts`, and a preview `phases` alone, the phases
 * of the plan as the path under the approval line holds them, or null, which the
 * crafter's place counts. Where `reverse` is
 * given, each decision that stands as made, or whose reversal was not carried
 * out, offers "Reverse", whose press hands
 * `reverse` the decision's id. Where `carry` is given, each reversal the
 * daemon lists as late offers "Carry to an issue…" under the sentence of who
 * reads it, whose press hands `carry` the decision's id and the work item's
 * directory. Where `take` is given, each step left offers
 * "Mark taken", whose press hands `take` the step's id, and a step taken
 * reads "Taken" in either place. Where `copyIssue` is given, a step that holds
 * one finding met outside the work item offers "Copy issue", whose press hands
 * `copyIssue` the issue. Where `kept` is given, which a view does and a preview
 * does not, the kept findings stand after the decisions under a head of their
 * own with their count and the press that opens the list and closes it, which
 * `kept` holds. Where `runSetup` is given, the setup offers
 * "Run setup again" while it does not run, whose press calls `runSetup`
 * with the command the section names, whole, the one the daemon may then
 * run. Where `pick` is given, each place of the approval line that has
 * started is a button whose press hands `pick` its role, and `picked` is
 * the role whose place is drawn picked and whose stages' marks of the
 * commits are lit. Where `openCommit` is given, each commit's row is a
 * button whose press hands it the commit, and where `openFile` is given,
 * each changed file's row is a button whose press hands it the file's path.
 * Where `openInFiles` is given, each changed file's row holds "Open file"
 * after that button, whose press hands it the file's path.
 */
export function detail(entry: Entry, gained: number, { phases, reverse, carry, take, copyIssue, kept, runSetup, pick, picked, openCommit, openFile, openInFiles }: { phases?: readonly PathPhase[] | null; reverse?: (decisionId: number) => void; carry?: (decisionId: number, directory: string) => void; take?: (stepId: number) => void; copyIssue?: (issue: ProposedIssue) => void; kept?: { open: boolean; toggle: () => void }; runSetup?: (command: string | null) => void; pick?: (role: Role) => void; picked?: Role | null; openCommit?: (hash: string) => void; openFile?: (path: string) => void; openInFiles?: (path: string) => void } = {}): HTMLElement[] {
  const parts: HTMLElement[] = [];
  const says = stateSays(entry.session, held.paneKinds);
  // The agent's words are plain text, never markup. Where the agent waits for the person the card says so by its class, and the theme gives that card its edge.
  if (says) parts.push(section(says.waiting ? "says waiting" : "says", heading(says.head), ...(says.questions.length > 0 ? says.questions.map(askedPart) : [part("said", says.text)])));
  const approval = approvalSection(entry, phases ?? null, pick, picked ?? null);
  if (approval) parts.push(approval);
  // The sentence of the commit the branch took from another work item's unmerged work, whole: the line cuts it at its width, and its second half says how to take that work. It is the daemon's words, plain text, never markup.
  const took = tookUnmerged(entry.workItem);
  if (took) parts.push(part("took", took.says));
  const steps = stepLines(entry.workItem);
  if (steps.length > 0) parts.push(section("steps", heading(STEPS_HEAD), listOf(steps.map((line) => stepElement(entry.workItem, line, take, copyIssue)))));
  // The sentence of a branch that is gone, or that git did not finish making, stands above those of the commits, since no word is committed before the branch stands. Its command is drawn in the fixed-width face, and git's words in it are text, never markup.
  const unmade = branchOwedSays(entry.workItem);
  if (unmade !== null) parts.push(withCode("word-owed branch-owed failed", unmade));
  // The sentence of a word of the person's, or of the branch's new name, that no commit holds stands above the decisions, and stands where the record gave no decision too, as for an answer alone. Git's reason in it is plain text, never markup.
  const owed = wordOwedSays(entry.workItem);
  if (owed) parts.push(part(owed.failed ? "word-owed failed" : "word-owed", owed.text));
  // The person's change of the route that no commit holds stands beside it, in the same form. Its reason is plain text, never markup.
  const rerouted = routeOwedSays(entry.workItem);
  if (rerouted) parts.push(part(rerouted.failed ? "word-owed route-owed failed" : "word-owed route-owed", rerouted.text));
  const decisions = decisionLines(entry.workItem, Date.now());
  const unread = unreadLines(entry.workItem);
  if (decisions.length > 0 || unread.length > 0) {
    const lines = decisions.map((line) => {
      const head = row(part("kind", line.kind), part("by", line.by), part("age", line.age));
      if (reverse && line.reversible) {
        const button = document.createElement("button");
        button.className = "quiet";
        button.textContent = "Reverse";
        button.title = "Reverse this decision, with a message";
        button.dataset.keyboard = `reverse ${String(entry.workItem.id)} ${String(line.id)}`;
        button.addEventListener("click", () => reverse(line.id));
        head.append(button);
      }
      // What was decided, its grounds and a person's message are plain text, never markup.
      // A heavy decision says why it is costly to undo under what was decided, and stands first in the list.
      const element = item(line.reversed?.stands === false ? "decision reversed" : line.heavy ? "decision heavy" : "decision", head, part("what", line.says), ...(line.heavy ? [part("heavy", line.heavy)] : []), part("grounds", line.grounds), ...(line.read ? [part("read", line.read)] : []));
      // The view finds the decision by it, to tell when the person was shown it (./decisions-in-sight).
      if (line.heavy) element.dataset.heavy = String(line.id);
      if (line.reversed) element.append(part("reversal", line.reversed.head), part("message", line.reversed.message), ...(line.reversed.says ? [part("answered", line.reversed.says)] : []));
      const late = line.late;
      if (late) element.append(part("late", late.says));
      if (late && carry) {
        const button = Object.assign(document.createElement("button"), { type: "button", className: "quiet", textContent: CARRY_OPENS });
        button.dataset.decision = String(line.id);
        button.dataset.keyboard = `carry ${late.directory} ${String(line.id)}`;
        // Each row's press reads the same, so a screen reader hears which decision it carries.
        button.setAttribute("aria-label", `${CARRY_OPENS} decision ${String(line.id)}`);
        button.addEventListener("click", () => carry(line.id, late.directory));
        element.append(button);
      }
      return element;
    });
    // The reader's reason is plain text, never markup.
    parts.push(section("decisions", heading(DECISIONS_HEAD), ...(lines.length > 0 ? [listOf(lines)] : []), ...unread.map((text) => part("unread", text))));
  }
  // The kept findings stand after the decisions, so the list pushes none of them, open or closed.
  const keeps = kept === undefined ? [] : keptLines(entry.workItem);
  if (kept !== undefined && keeps.length > 0) {
    const button = Object.assign(document.createElement("button"), { type: "button", className: "quiet", textContent: kept.open ? "Hide" : "Show", title: kept.open ? KEPT_HIDES : KEPT_SHOWS });
    button.setAttribute("aria-expanded", String(kept.open));
    button.setAttribute("aria-label", `${kept.open ? "Hide" : "Show"} ${KEPT_HEAD.toLowerCase()}`);
    button.dataset.keyboard = `kept ${String(entry.workItem.id)}`;
    button.addEventListener("click", kept.toggle);
    parts.push(section("kept", heading(KEPT_HEAD, part("sum", String(keeps.length)), button), ...(kept.open ? [listOf(keeps.map((line) => stepElement(entry.workItem, line, take, copyIssue)))] : [])));
  }
  const commits = commitLines(entry.workItem, gained, Date.now());
  if (commits) {
    const lines = commits.lines.map((line) => {
      const mark = part(line.gained ? "gained new" : "gained", "");
      if (line.gained) {
        mark.setAttribute("role", "img");
        mark.setAttribute("aria-label", "New since you were last here");
        mark.title = "New since you were last here";
      }
      const parts = [mark, part("hash", line.hash), part("subject", line.subject), commitTail(line, entry.workItem, picked ?? null), part("age", line.age)];
      return item("commit", ...(openCommit ? [opener(`Show commit ${line.hash} in the Changes tab`, `commit ${String(entry.workItem.id)} ${line.hash}`, () => openCommit(line.hash), parts)] : parts));
    });
    parts.push(section("commits", heading("Commits"), ...(lines.length > 0 ? [listOf(lines)] : []), ...(commits.foot ? [part("hint foot", commits.foot)] : [])));
  }
  const files = fileLines(entry.workItem);
  if (files) {
    const lines = files.lines.map((line) => {
      const parts = [part("path", line.path), counts(line.counts)];
      return item("file", ...(openFile ? [opener(`Show ${line.path} in the Changes tab, in the branch's changes`, `changes ${String(entry.workItem.id)} ${line.path}`, () => openFile(line.path), parts)] : parts), ...(openInFiles ? [openFileButton(`Open ${line.path} in the Files tab`, () => openInFiles(line.path), `open-file ${String(entry.workItem.id)} ${line.path}`)] : []));
    });
    parts.push(section("files", heading("Changes", part("sum", files.sum)), ...(lines.length > 0 ? [listOf(lines)] : []), ...(files.foot ? [part("hint foot", files.foot)] : [])));
  }
  const setup = setupSection(entry.workItem, Date.now());
  if (setup) {
    const head = heading(SETUP_HEAD);
    if (runSetup && setup.runAgain) {
      const button = document.createElement("button");
      button.className = "quiet";
      button.textContent = "Run setup again";
      button.title = RUN_SETUP_SAYS;
      button.dataset.keyboard = `run-setup ${String(entry.workItem.id)}`;
      const command = entry.workItem.setup?.command ?? null;
      button.addEventListener("click", () => runSetup(command));
      head.append(button);
    }
    // The paths, the reasons, the person's lines and the daemon's sentence are plain text, never markup.
    const copied = setup.copied.map((path) => item("copied", part("path", path)));
    const failed = setup.failed.map(({ path, why }) => item("not-copied", part("path", path), part("why", why)));
    parts.push(section("setup", head, part("setup-says", setup.says), ...(setup.command ? [part("setup-command", `Command: ${setup.command}`)] : []), ...(setup.keptNothing ? [part("setup-says kept-nothing", setup.keptNothing)] : []), ...(copied.length > 0 ? [listOf(copied)] : []), ...(setup.more ? [part("hint foot", setup.more)] : []), ...(failed.length > 0 ? [listOf(failed)] : [])));
  }
  return parts;
}
