// What the window's parts share: the daemon's lists as the window holds them,
// the window's own state, the connection to the daemon, and the pieces every
// part draws with. Each part, a module of its own, draws what the functions
// of the modules of ./view/ return.
import type { InstalledApp, UpdateState } from "../shared/ipc";
import type { ClientMessage, Look, ServerMessage } from "../shared/protocol";
import type { AgentState, AskedQuestion, HeadlessInfo, PaneKindInfo, SessionInfo } from "../shared/protocol-sessions";
import type { HeavyRan, KeepAwake, Machine } from "../shared/protocol-machine";
import type { ListedRelease } from "../shared/protocol-release";
import type { Repository } from "../shared/protocol-repository";
import type { Inspection } from "../shared/protocol-chain";
import type { LineIs, WorkItem } from "../shared/protocol-work-item";
import type { StageModels } from "../shared/stage-models";
import { STAGE_COLUMNS, type Back, type EarlierPart, type FindingLine, type RoundPart, type StageLine, modelText } from "../shared/inspection-sheet";
import { type HeldAccounts } from "./view/accounts";
import { APPROVAL_HEAD, approvalPlaces, approvalRoute, placeStarted, placeWords } from "./view/approval-line";
import { answerWaits } from "./view/connection";
import { decisionLines, DECISIONS_HEAD, routeOwedSays, stepLines, STEPS_HEAD, unreadLines, wordOwedSays } from "./view/decisions";
import { type CommitLine, commitLines, fileLines, type HeadlessMark, RUN_SETUP_SAYS, setupSection } from "./view/facts";
import { codeParts, litBy, markedBy, RECORD_HIDES, RECORD_READING, RECORD_SHOWS, recordCutSays, stageFacts, untakenSays } from "./view/inspection";
import { inspectionShown } from "./view/inspection-words";
import { tookUnmerged } from "../shared/line-state";
import { choiceNote, lineMarks, stateHeading, stateSays, stateWithAge, workItemEntries, type Entry } from "./view/line";
import { BELL_CHOICE, filterChoices, matchWorkItems, type StateFilter } from "./view/lists";
import { type Role } from "./view/stages";
import { changesOf, type Change, type ChangedSet } from "./view/summary";
import { OPEN_FILE } from "./view/files";
import { SETUP_HEAD } from "./view/words";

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
  /** What the daemon said, in the last `ready`, of a `repositories.json` it could not read at its start and where it kept the file, or null where it said nothing: the status line says it after the window's own notice and the daemon's, and before the agent's (./view/connection, `statusNotice`). */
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
  /** What each heavy command of each repository took, as the daemon last answered the Machine dialog's `readHeavyRuns`, or none before it answered (./view/machine, `heavyRanRows`). */
  heavyRan: [] as HeavyRan[],
  /** The work items the summary lists, worked out at `ready` from that look and the lists of the load, and held until the next load: the ids of the ones that changed since the look, and the ones `ready` carried without an inspection reading, which join where their inspection was then given or lapsed since the look (./view/summary, `changedSet` and `changedSetAfter`). What each says is worked out again from the lists the window holds (`changes`). */
  changed: { ids: [], unread: [] } as ChangedSet,
  /** The cleared commit of the last way back's end the window found for each work item, by its id, so a way back's end is told once (./view/notifications, `pullRequestNotifications`). It is kept nowhere else, so a load starts with none. */
  wayBacksTold: new Map<number, string>(),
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

/** The nodes of a text of the inspection sheet's form: its words as text, and each run between backticks in a `code` element with no backtick shown (./view/inspection, `codeParts`). */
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
 * The inspection's place for a work item's inspection (./view/inspection-words, `inspectionShown`): on a line
 * the small mark, which a commit's row also carries before the mark of the
 * verdict the inspection names (`commitTail`), and in the preview and at the
 * foot of a view's right column the inspection's own drawing. `data-inspection` says which form the page's
 * style draws: pressed blank into the ground before an inspection, the inspection lit
 * where it holds at the branch's head, the inspection parted in two where a
 * later commit lapsed it, and nothing where the work item holds no
 * inspection and `untaken` gives the words of its route, which takes none
 * (./view/inspection, `untakenSays`). The place says its words to a pointer and to a
 * screen reader.
 */
export function markPlace(where: "line" | "preview" | "view", inspection: Inspection | null | undefined, untaken: string | null): HTMLElement {
  const place = document.createElement("span");
  place.className = where === "line" ? "mark" : where === "preview" ? "mark drawn" : "mark drawn large";
  place.setAttribute("role", "img");
  drawMark(place, inspection, untaken);
  return place;
}

/** Draws an inspection's place again for another inspection, as the preview and the view's foot do for each work item they show. */
export function drawMark(place: HTMLElement, inspection: Inspection | null | undefined, untaken: string | null): void {
  const shown = inspectionShown(inspection, untaken);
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

/** The states a mark is drawn for: an agent's three, a work item with no agent, and a headless session's failure. */
type MarkedState = AgentState | HeadlessMark | "no-agent";

/** The parts of a state's mark: a line, a filled part, and for work the faint track and the part that turns. The page's style gives each the shape the theme in use holds for the state, so no shape stands here. */
const MARK_PARTS = ["line", "fill", "track", "turn"] as const;

/**
 * A state's icon, which says the state in its shape and its colour and, to a
 * pointer and a screen reader, in `words`. A failed headless session has an
 * icon of its own.
 */
function iconOf(state: MarkedState, words: string): HTMLElement {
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
    if (mark.inspection) element.append(markPlace("line", workItem.inspection, null));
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

function listOf(lines: readonly HTMLElement[]): HTMLElement {
  const list = document.createElement("ul");
  list.append(...lines);
  return list;
}

/** A row's parts in one button, of the class `open`, whose press calls `open`: by pointer, and by keyboard as any button. `says` is its tooltip. */
function opener(says: string, open: () => void, parts: readonly HTMLElement[]): HTMLElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "open";
  button.title = says;
  button.append(...parts);
  button.addEventListener("click", open);
  return button;
}

/** "Open file", a button and not the main button, whose press calls `open`: it opens a file of a work item in the Files tab (./files-view). `says` is its tooltip. The pointer's press leaves the person's selection where it stands, since a file of the Changes tab opens at the line it starts at, and the button still takes the keyboard by Tab. */
export function openFileButton(says: string, open: () => void): HTMLElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet";
  button.textContent = OPEN_FILE;
  button.title = says;
  button.addEventListener("mousedown", (event) => event.preventDefault());
  button.addEventListener("click", open);
  return button;
}

function item(className: string, ...parts: HTMLElement[]): HTMLElement {
  const element = document.createElement("li");
  element.className = className;
  element.append(...parts);
  return element;
}

/**
 * The approval line's section, or null for a work item that carries no
 * record of its chain and for one on the direct route: the route's words
 * after the heading where the work item carries a route, and the places in
 * order (./view/approval-line, `approvalPlaces`), each its mark, which says the place's
 * whole words, the role's name and a note under the name. A rule after
 * each name but the last place's joins it to the next place, where the
 * theme draws one, and the inspector's place holds the inspection's place
 * there. Under the places stands each place's line of text, plain text and
 * never markup, in the colour of a failure for a place that failed. Where
 * `pick` is given, as a view gives it, each place that has started
 * (./view/approval-line, `placeStarted`) holds its mark, its name and its note in a
 * button whose words are the mark's, whose press hands `pick` the place's
 * role, and the place of the `picked` role is drawn picked. A place not
 * started stays a mark, as does every place where `pick` is not given.
 */
function approvalSection(entry: Entry, pick: ((role: Role) => void) | undefined, picked: Role | null): HTMLElement | null {
  const places = approvalPlaces(entry.workItem);
  if (places === null) return null;
  const now = Date.now();
  const line = document.createElement("ol");
  line.className = "places";
  line.append(
    ...places.map((place, index) => {
      const after = place.role === "inspector" ? [markPlace("line", entry.workItem.inspection, untakenSays(entry.workItem))] : index < places.length - 1 ? [part("join", "")] : [];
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
 * Above the decisions stands the sentence of a word of the person's that no
 * commit holds yet, while the work item owes one, in the colour of a
 * failure where its commit failed.
 * Under the decisions stands a line for each line of the work item's record
 * that the daemon did not read, and the section is drawn for those lines
 * alone where the record gave no decision. The first `gained` commits carry
 * the dot of a commit the branch gained since the person last looked. A
 * view gives every one of `acts`, and a preview none. Where `reverse` is
 * given, each decision that stands offers "Reverse", whose press hands
 * `reverse` the decision's id. Where `take` is given, each step left offers
 * "Mark taken", whose press hands `take` the step's id, and a step taken
 * reads "Taken" in either place. Where `runSetup` is given, the setup offers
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
export function detail(entry: Entry, gained: number, { reverse, take, runSetup, pick, picked, openCommit, openFile, openInFiles }: { reverse?: (decisionId: number) => void; take?: (stepId: number) => void; runSetup?: (command: string | null) => void; pick?: (role: Role) => void; picked?: Role | null; openCommit?: (hash: string) => void; openFile?: (path: string) => void; openInFiles?: (path: string) => void } = {}): HTMLElement[] {
  const parts: HTMLElement[] = [];
  const says = stateSays(entry.session, held.paneKinds);
  // The agent's words are plain text, never markup. Where the agent waits for the person the card says so by its class, and the theme gives that card its edge.
  if (says) parts.push(section(says.waiting ? "says waiting" : "says", heading(says.head), ...(says.questions.length > 0 ? says.questions.map(askedPart) : [part("said", says.text)])));
  const approval = approvalSection(entry, pick, picked ?? null);
  if (approval) parts.push(approval);
  // The sentence of the commit the branch took from another work item's unmerged work, whole: the line cuts it at its width, and its second half says how to take that work. It is the daemon's words, plain text, never markup.
  const took = tookUnmerged(entry.workItem);
  if (took) parts.push(part("took", took.says));
  const steps = stepLines(entry.workItem);
  if (steps.length > 0) {
    const lines = steps.map((line) => {
      const head = row(part("does", line.does));
      if (line.taken) head.append(part("taken", "Taken"));
      else if (take) {
        const button = document.createElement("button");
        button.className = "quiet";
        button.textContent = "Mark taken";
        button.title = "Mark this step as taken";
        button.addEventListener("click", () => take(line.id));
        head.append(button);
      }
      // What the step asks, how and why are the orchestrator's words, plain text, never markup.
      const element = item(line.taken ? "step taken" : "step", head, part("how", line.how), part("grounds", line.grounds));
      element.dataset.step = String(line.id);
      return element;
    });
    parts.push(section("steps", heading(STEPS_HEAD), listOf(lines)));
  }
  // The sentence of a word of the person's that no commit holds stands above the decisions, and stands where the record gave no decision too, as for an answer alone. Git's reason in it is plain text, never markup.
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
      if (reverse && line.reversed === null) {
        const button = document.createElement("button");
        button.className = "quiet";
        button.textContent = "Reverse";
        button.title = "Reverse this decision, with a message";
        button.addEventListener("click", () => reverse(line.id));
        head.append(button);
      }
      // What was decided, its grounds and a person's message are plain text, never markup.
      // A heavy decision says why it is costly to undo under what was decided, and stands first in the list.
      const element = item(line.reversed ? "decision reversed" : line.heavy ? "decision heavy" : "decision", head, part("what", line.says), ...(line.heavy ? [part("heavy", line.heavy)] : []), part("grounds", line.grounds));
      if (line.reversed) element.append(part("reversal", line.reversed.head), part("message", line.reversed.message));
      return element;
    });
    // The reader's reason is plain text, never markup.
    parts.push(section("decisions", heading(DECISIONS_HEAD), ...(lines.length > 0 ? [listOf(lines)] : []), ...unread.map((text) => part("unread", text))));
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
      return item("commit", ...(openCommit ? [opener(`Show commit ${line.hash} in the Changes tab`, () => openCommit(line.hash), parts)] : parts));
    });
    parts.push(section("commits", heading("Commits"), ...(lines.length > 0 ? [listOf(lines)] : []), ...(commits.foot ? [part("hint foot", commits.foot)] : [])));
  }
  const files = fileLines(entry.workItem);
  if (files) {
    const lines = files.lines.map((line) => {
      const parts = [part("path", line.path), counts(line.counts)];
      return item("file", ...(openFile ? [opener(`Show ${line.path} in the Changes tab, in the branch's changes`, () => openFile(line.path), parts)] : parts), ...(openInFiles ? [openFileButton(`Open ${line.path} in the Files tab`, () => openInFiles(line.path))] : []));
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
      const command = entry.workItem.setup?.command ?? null;
      button.addEventListener("click", () => runSetup(command));
      head.append(button);
    }
    // The paths, the reasons and the daemon's sentence are plain text, never markup.
    const copied = setup.copied.map((path) => item("copied", part("path", path)));
    const failed = setup.failed.map(({ path, why }) => item("not-copied", part("path", path), part("why", why)));
    parts.push(section("setup", head, part("setup-says", setup.says), ...(setup.command ? [part("setup-command", `Command: ${setup.command}`)] : []), ...(copied.length > 0 ? [listOf(copied)] : []), ...(setup.more ? [part("hint foot", setup.more)] : []), ...(failed.length > 0 ? [listOf(failed)] : [])));
  }
  return parts;
}

/** A record's text as the sheet shows it under a stage's line: its path, and the text with whether the daemon cut it, or the daemon's refusal, or neither while the answer is awaited. */
export interface RecordShown {
  path: string;
  text: string | null;
  cut: boolean;
  refusal: string | null;
}

/**
 * What a work item's view draws its sheet with beyond the back: the role
 * whose stages are marked, the sentence of a picked role with no stage on
 * the sheet, the records shown under a line, or nothing where its record is
 * hidden, and the act a press of a line's "Show the record" calls.
 */
export interface SheetActs {
  picked: Role | null;
  noStage: string | null;
  shown: (line: StageLine) => readonly RecordShown[] | undefined;
  show: (line: StageLine) => void;
  /** Opens the place at `place`, from 0, of the finding of that number of round `round` in the Changes tab. */
  openPlace: (round: number, finding: number, place: number) => void;
}

/** A stage line's key in the sheet: its kind and its round, which name the records it left. */
export function stageKey(line: StageLine): string {
  return `${line.kind} ${String(line.round)}`;
}

/**
 * One stage's line of the back: its name, its model, how it ended, its time, its
 * tokens, its cache and its cost, each in a cell under `STAGE_COLUMNS`, and
 * under them, spanning them, its second row: the line's facts as sentences
 * (./view/inspection, `stageFacts`), "Show the record" where the line names a record,
 * and each record's text the person asked for, under its path where the line
 * names more than one, whole and plain, never markup. A line of the picked
 * role's kinds is marked.
 */
function stageLine(line: StageLine, acts: SheetActs | undefined): HTMLElement {
  const cost = part("cost", "");
  if (line.cost === "none") cost.append("No cost reported");
  else if (line.cost !== null) cost.append(line.cost.amount, ...(line.cost.converted ? [" ", part("converted", "converted")] : []));
  const element = item(
    acts !== undefined && markedBy(line.kind, acts.picked) ? "stage marked" : "stage",
    part("name", line.name),
    part("model", modelText(line.model)),
    part(line.failed ? "ended failed" : "ended", line.ended ?? ""),
    part("time", line.time ?? ""),
    part("tokens", line.tokens === null ? "" : `${line.tokens.input} / ${line.tokens.output}`),
    part("cache", line.tokens === null ? "" : `${line.tokens.cacheRead} / ${line.tokens.cacheWritten}`),
    cost,
  );
  element.dataset.line = stageKey(line);
  const facts = stageFacts(line);
  const offers = acts !== undefined && line.record.length > 0;
  if (facts.length === 0 && !offers) return element;
  const second = document.createElement("div");
  second.className = "second";
  if (facts.length > 0) second.append(withCode("facts", facts.join(" ")));
  if (offers) {
    const shown = acts.shown(line);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiet show";
    button.textContent = shown === undefined ? RECORD_SHOWS : RECORD_HIDES;
    button.title = shown === undefined ? "Show the record this stage left, as the branch's head commit holds it" : "Hide the record this stage left";
    button.setAttribute("aria-expanded", String(shown !== undefined));
    button.addEventListener("click", () => acts.show(line));
    second.append(button);
    for (const record of shown ?? []) {
      if (line.record.length > 1) second.append(withCode("record-path", `\`${record.path}\``, "p"));
      if (record.refusal !== null) second.append(withCode("record-refused", record.refusal, "p"));
      else if (record.text === null) second.append(part("record-reading", RECORD_READING));
      else {
        // The record's text is plain text, never markup, whole, with its line breaks kept by the style.
        second.append(part("record-text", record.text));
        if (record.cut) second.append(part("record-cut", recordCutSays(record.text)));
      }
    }
  }
  element.append(second);
  return element;
}

/** A list of stages' lines under the words of their columns, or nothing where there is no stage. Every list of the back sets its cells in the same columns. */
function stageLines(lines: readonly StageLine[], acts: SheetActs | undefined): HTMLElement[] {
  if (lines.length === 0) return [];
  const list = listOf([item("columns", ...STAGE_COLUMNS.map((words) => part("caption", words))), ...lines.map((line) => stageLine(line, acts))]);
  list.className = "stages";
  return [list];
}

/** One finding's line of a round: its number, its symptom and its close on the first row, its severity and its places under them, and the earlier finding or round it names. An open finding's close is drawn as one. Where `open` is given, as a view gives it, each place is a button whose press hands `open` the place's index. */
function findingLine(line: FindingLine, open?: (place: number) => void): HTMLElement {
  const places = part("places", "");
  line.places.forEach((place, at) => {
    const shown = document.createElement("code");
    shown.textContent = place;
    places.append(open ? opener(`Open ${place} in the Changes tab`, () => open(at), [shown]) : shown, " ");
  });
  return item("finding", part("number", `${String(line.number)}.`), withCode("says", line.says), withCode(line.open ? "close open" : "close", line.close), row(part("severity", line.severity), places), ...(line.names === null ? [] : [part("names", line.names)]));
}

/** One round's part of the back: its title with the commit it read, its findings or the sentence of a round with none, the lines of its record not read, and the stages that ran for it. The part is marked where the proofer is picked, since its title and its findings are the round's record. */
function roundPart(round: RoundPart, acts: SheetActs | undefined): HTMLElement {
  const element = document.createElement("section");
  element.className = acts?.picked === "proofer" ? "round marked" : "round";
  element.append(withCode("caption", round.title, "h3"));
  if (round.findings.length > 0) {
    const list = document.createElement("ol");
    list.className = "findings";
    list.append(...round.findings.map((finding) => findingLine(finding, acts ? (place) => acts.openPlace(round.round, finding.number, place) : undefined)));
    element.append(list);
  }
  if (round.says !== null) element.append(withCode("round-says", round.says, "p"));
  if (round.unread !== null) element.append(withCode("unread", round.unread, "p"));
  element.append(...stageLines(round.stages, acts));
  return element;
}

/** The earlier inspections as rows of a list of records, the oldest first, or nothing where none stands: each its run with its commit, the commit that lapsed it with its subject and the words of a commit made outside the chain, what its way back cost, and under it each event that came back on that way back, with the crafter's answer after a rejected one. */
function earlierList(earlier: readonly EarlierPart[]): HTMLElement[] {
  if (earlier.length === 0) return [];
  const list = document.createElement("ol");
  list.className = "earlier";
  list.append(...earlier.map(({ run, lapsedBy, cost, cameBack }) => {
    const lapse = lapsedBy === null ? [] : [withCode("lapse", lapsedBy.says, "p")];
    if (lapsedBy !== null) lapse[0]?.append(" ", withCode("subject", lapsedBy.subject), ...(lapsedBy.outside === null ? [] : [" ", part("made-outside", lapsedBy.outside)]));
    const came = document.createElement("ul");
    came.className = "came-back";
    came.append(...cameBack.map(({ says, answer }) => item("came-back-event", withCode("event-says", says, "p"), ...(answer === null ? [] : [withCode("answer", answer, "p")]))));
    return item("earlier-run", withCode("run", run, "p"), ...lapse, ...(cost === null ? [] : [withCode("cost", cost, "p")]), ...(cameBack.length === 0 ? [] : [came]));
  }));
  return [list];
}

/**
 * The inspection sheet as the window draws it in the back's place
 * (../shared/inspection-sheet, `Back`), from its top: the large inspection, drawn from
 * the work item's `inspection` as the lists carry it, or the words of its route
 * where `untaken` gives them (./view/inspection, `untakenSays`), with the words of its state,
 * a lapsed inspection's sentence and the commit that lapsed it; the earlier
 * inspections; the inspection's record;
 * the head's sentences; each round's part; the stages after the rounds; the
 * sums; the line of the sessions outside the chain; the sentence on a
 * converted cost; the refused calls; and the lines not read. Where `back` is
 * a sentence, as before the answers come and where one was refused, the
 * place holds that sentence alone. Every text is plain, never markup. A
 * view's `acts` mark the picked role's stages, put the sentence of a
 * picked role with no stage first, give each line that names a record its
 * "Show the record", and make each place of a finding a button that opens
 * it in the Changes tab.
 */
export function backParts(back: Back | string, inspection: Inspection | null | undefined, untaken: string | null, acts?: SheetActs): HTMLElement[] {
  if (typeof back === "string") return [part("back-waits", back)];
  const shown = inspectionShown(inspection, untaken);
  const words = part("words", "");
  words.append(withCode("head", shown.words, "h2"), ...(shown.why === "" ? [] : [withCode("why", shown.why, "p")]));
  if (back.lapsedBy !== null) {
    const lapsed = withCode("lapsed-by", back.lapsedBy.says, "p");
    lapsed.append(" ", withCode("subject", back.lapsedBy.subject));
    words.append(lapsed);
  }
  const head = document.createElement("header");
  head.className = "back-head";
  head.append(markPlace("view", inspection, untaken), words);
  const parts: HTMLElement[] = [...(acts?.noStage ? [withCode("no-stage", acts.noStage, "p")] : []), head, ...earlierList(back.earlier)];
  if (back.record.length > 0) {
    const record = document.createElement("dl");
    record.className = "back-record";
    for (const { label, value } of back.record) record.append(withCode("", label, "dt"), withCode("", value, "dd"));
    parts.push(record);
  }
  const says = document.createElement("div");
  says.className = "back-says";
  says.append(...back.head.map((sentence) => withCode("", sentence, "p")));
  parts.push(says);
  if (back.before.length > 0 || back.rounds.length > 0 || back.after.length > 0) {
    const chain = document.createElement("div");
    chain.className = "back-chain";
    if (back.before.length > 0) {
      const before = document.createElement("section");
      before.className = "before";
      before.append(...stageLines(back.before, acts));
      chain.append(before);
    }
    chain.append(...back.rounds.map((round) => roundPart(round, acts)));
    if (back.after.length > 0) {
      const after = document.createElement("section");
      after.className = "after";
      after.append(...stageLines(back.after, acts));
      chain.append(after);
    }
    parts.push(chain);
  }
  const foot = [...back.sums.map((sentence) => withCode("sum", sentence, "p")), ...(back.outside === null ? [] : [withCode("outside", back.outside, "p")]), ...(back.converted === null ? [] : [withCode("converted-says", back.converted, "p")]), ...back.refused.map((line) => withCode("refused", line, "p")), ...back.unread.map((line) => withCode("unread", line, "p"))];
  if (foot.length > 0) {
    const element = document.createElement("div");
    element.className = "back-foot";
    element.append(...foot);
    parts.push(element);
  }
  return parts;
}
