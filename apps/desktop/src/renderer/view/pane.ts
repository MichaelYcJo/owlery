// A pane of a work item's view, apart from the page that draws it: the find
// bar, the close that asks first, what a drop or a paste hands the pane's
// program, the keys the window reads, the pane's menu, and the links of its
// lines with their card, and what a pane whose process ended offers. Like
// every module of this folder, it draws nothing.
import type { PaneKindInfo, ResumeRefusal, SessionInfo } from "../../shared/protocol-sessions";
import type { WorkItem } from "../../shared/protocol-work-item";
import { paneAtWork } from "../../shared/pane-at-work";

/** The most matches the find bar counts. The search add-on is let count one more, so the bar tells 1,000 matches from more (../find-bar, `searchOf`). */
export const FIND_LIMIT = 1000;

/** What the find bar holds: the field's text, and whether "Match case" and "Regular expression" are on. */
export interface FindBar {
  text: string;
  matchCase: boolean;
  regex: boolean;
}

/**
 * What the find bar searches for: the field's text, matched in its case
 * only where "Match case" is on, and read as a regular expression only
 * where "Regular expression" is on. Where the field is empty nothing is
 * searched, and the answer is null. A regular expression is read with the
 * flags the search add-on reads it with, and one that does not read is
 * refused with the sentence the bar shows in its count's place, since the
 * add-on would throw on it.
 */
export function findQuery(bar: FindBar): { term: string; caseSensitive: boolean; regex: boolean } | { refusal: string } | null {
  if (bar.text === "") return null;
  if (bar.regex) {
    try {
      new RegExp(bar.text, bar.matchCase ? "g" : "gi");
    } catch {
      return { refusal: "Not a regular expression" };
    }
  }
  return { term: bar.text, caseSensitive: bar.matchCase, regex: bar.regex };
}

/**
 * The words of the find bar's count, from what the search add-on says of
 * its results: how many it found, which it orders from the oldest line, and
 * the index among them of the match in front. The bar counts from the
 * newest match, the one nearest the end of the output, which is 1: "3 of
 * 17". Where it found none it says "No match". The add-on counts one past
 * `FIND_LIMIT` at most, and names no match in front where that match is not
 * among those it counted, past the limit or printed since it last counted.
 * Past the limit the bar says "More than 1,000 matches". A match printed
 * since is counted again before the page draws (../find-bar, `find`),
 * so the bar does not show these words for it.
 */
export function findCount(results: { resultIndex: number; resultCount: number }): string {
  if (results.resultCount === 0) return "No match";
  if (results.resultCount > FIND_LIMIT || results.resultIndex < 0) return `More than ${FIND_LIMIT.toLocaleString("en-US")} matches`;
  return `${(results.resultCount - results.resultIndex).toLocaleString("en-US")} of ${results.resultCount.toLocaleString("en-US")}`;
}

/** What a pane says in place of its resume where the daemon offers none, by why. */
const REFUSED: Record<ResumeRefusal, string> = {
  "folder-gone": "The work item's folder is gone, so the conversation is not resumed here.",
  "branch-gone": "The work item's branch is gone, so the conversation is not resumed here.",
  "conversation-gone": "The agent no longer keeps this conversation, so it cannot be resumed.",
  archived: "The work item is archived. Restore it to resume the conversation.",
};

/**
 * What the screen of a pane whose process ended shows over it (#61): the
 * sentence it says and whether it holds the control that resumes the pane,
 * from what the daemon offers (`SessionInfo.resume`). Work that was under
 * way at the pane's end, its session's turn or an agent the session
 * started, is said to be cut, and a gone place is named in the control's
 * stead. Null, and nothing shown, for a pane whose process runs,
 * one the daemon offers nothing on, and one whose kind declares no
 * `resumes`, as every kind of a daemon of an earlier build.
 */
export function paneOffer(session: SessionInfo, paneKinds: readonly PaneKindInfo[]): { says: string; resumes: boolean } | null {
  const offer = session.resume ?? null;
  if (session.alive || offer === null || paneKinds.find((kind) => kind.kind === session.kind)?.resumes !== true) return null;
  if (!offer.can) return { says: REFUSED[offer.why], resumes: false };
  return { says: offer.cut ? "The pane's process ended with work under way. Its conversation can go on in this pane; the work that was cut does not start again by itself." : "The pane's process ended. Its conversation can go on in this pane.", resumes: true };
}

/**
 * Whether a pane's close asks the person first: the pane is at work
 * (../../shared/pane-at-work, `paneAtWork`), so the close would cut its
 * session's turn or an agent the session started. A kind that reports no
 * state never asks, and the function reads no kind (docs/architecture.md,
 * "Rules that keep it portable").
 */
export function closeAsks(session: SessionInfo): boolean {
  return paneAtWork(session);
}

/**
 * Whether what a person is told of a pane at work is an agent its session
 * started, and not the session: the pane is at work, and its state is not
 * `working`. The state is `waiting` while such an agent asks the person, also
 * where the session's own turn runs beside it, which the lists do not say.
 */
export function agentLeft(session: SessionInfo): boolean {
  return paneAtWork(session) && session.state !== "working";
}

/** A list of labels in a sentence, as "A", "A and B" and "A, B and C". */
function listedIn(labels: readonly string[]): string {
  return labels.length > 1 ? `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}` : (labels[0] ?? "");
}

/**
 * What the dialog that asks before a close of panes says: a sentence that
 * names each pane of the close whose session is working, one that names each
 * whose session started an agent that still works (`agentLeft`), and what
 * the close ends, and the words of the button that closes them. `atWork`
 * is the panes at work with their tabs' labels, in the tabs' order, and
 * `count` how many panes the close ends. Where the work of each ended while
 * the dialog was open, it says that instead.
 */
export function closeSays(atWork: readonly { label: string; agent: boolean }[], count: number): { says: string; confirm: string } {
  const sessions = atWork.filter(({ agent }) => !agent).map(({ label }) => label);
  const agents = atWork.filter(({ agent }) => agent).map(({ label }) => label);
  const confirm = count === 1 ? "Close pane" : `Close ${count} panes`;
  const closing = count === 1 ? "Closing the pane" : `Closing ${count} panes`;
  if (atWork.length === 0) return { says: count === 1 ? "The pane is no longer at work. Closing it ends its session." : `None of the ${count} panes is at work any more. Closing them ends their sessions.`, confirm };
  const named = [
    ...(sessions.length === 0 ? [] : [`${listedIn(sessions)} ${sessions.length > 1 ? "are" : "is"} working.`]),
    ...(agents.length === 0 ? [] : [agents.length > 1 ? `Agents that ${listedIn(agents)} started are still working.` : `An agent that ${listedIn(agents)} started is still working.`]),
  ];
  const that = agents.length > 1 ? "those agents" : "that agent";
  const ends = agents.length === 0 ? (sessions.length > 1 ? "their sessions" : "its session") : sessions.length === 0 ? that : `their sessions and ${that}`;
  return { says: `${named.join(" ")} ${closing} ends ${ends}.`, confirm };
}

/**
 * The text a pane is handed for the files dropped on it, `paths` being each
 * file's path in the order of the drop, empty for a file that is on no
 * disk. Each path is written as a shell reads one word: a backslash stands
 * before every ASCII character that is not a letter, a digit or one of
 * `/ . _ - + = : , @ %`, and a character outside ASCII is written as it is.
 * The paths are joined by one space, and one space follows the last, so the
 * person types on after it. A file with no path is left out, and so is a
 * path that holds a control character, which a terminal would read as a
 * key. Where no path is left the text is empty.
 */
export function droppedText(paths: readonly string[]): string {
  return paths
    .filter((path) => path !== "" && !/[\u0000-\u001f\u007f]/.test(path))
    .map((path) => `${path.replace(/[ -~]/g, (character) => (/[A-Za-z0-9/._\-+=:,@%]/.test(character) ? character : `\\${character}`))} `)
    .join("");
}

/** What a paste into a pane hands the pane's program: the text of the paths of files, the paste's own text, which the terminal pastes itself, or the path of the image the main process writes from the clipboard. */
export type PasteAct = { kind: "paths"; text: string } | { kind: "text" } | { kind: "image" } | null;

/**
 * What a paste into a pane hands the pane's program, from what the paste
 * holds: `paths`, the path of each file it holds, empty for a file that is
 * on no disk, whether it holds text, and whether it holds an image. Files
 * that are on a disk, as after a copy in Finder, are handed as their paths,
 * written as dropped files' paths are (`droppedText`). Otherwise a paste
 * that holds text is the terminal's own, though an image stands beside the
 * text. Otherwise an image is handed as the path of a file the main process
 * writes from it (src/main/clipboard.ts), so the CLI of any agent reads it
 * as a file. A paste that holds none of the three hands nothing.
 */
export function pasteAct(held: { paths: readonly string[]; text: boolean; image: boolean }): PasteAct {
  const text = droppedText(held.paths);
  if (text !== "") return { kind: "paths", text };
  if (held.text) return { kind: "text" };
  return held.image ? { kind: "image" } : null;
}

/** What a key of a pane that the window reads does: it sends a line feed, or one of the three bytes a shell reads as an editing key. */
export type PaneKeyAct = "lineFeed" | "lineStart" | "lineEnd" | "deleteToLineStart";

/** The byte the pane's process is handed for each: a line feed, and Control+A, Control+E and Control+U. A shell reads the first two as the line's start and its end. bash reads Control+U as a deletion of what stands before the cursor, and zsh as a deletion of the whole line. */
export const PANE_KEY_BYTES: Record<PaneKeyAct, string> = { lineFeed: "\n", lineStart: "\u0001", lineEnd: "\u0005", deleteToLineStart: "\u0015" };

/**
 * What a key pressed in a pane does in place of what the terminal would
 * send for it, or null where the terminal reads the key itself. Enter with
 * the Shift key and no other modifier is the key that sends a line feed,
 * which a program such as Claude Code reads as a line break where Enter
 * submits. On a Mac keyboard, `mac`, three keys with the Command key and no
 * other modifier are the editing keys of macOS: the left arrow goes to the
 * line's start, the right arrow to its end, and Backspace sends Control+U,
 * which deletes what stands before the cursor in bash and the whole line in
 * zsh. On a keyboard without the Command key the three stay the
 * terminal's. During a composition every key is the terminal's: the event
 * says so, or its key code is 229, the code of a key the input source took.
 * The application menu binds none of these keys (src/main/menu.ts).
 */
export function paneKey(key: { key: string; shift: boolean; ctrl: boolean; alt: boolean; meta: boolean; isComposing: boolean; keyCode: number }, mac: boolean): PaneKeyAct | null {
  if (key.isComposing || key.keyCode === 229) return null;
  if (key.key === "Enter") return key.shift && !key.ctrl && !key.alt && !key.meta ? "lineFeed" : null;
  if (!mac || !key.meta || key.shift || key.ctrl || key.alt) return null;
  if (key.key === "ArrowLeft") return "lineStart";
  if (key.key === "ArrowRight") return "lineEnd";
  return key.key === "Backspace" ? "deleteToLineStart" : null;
}

/** What an item of a pane's menu does. */
export type PaneMenuAct = "copy" | "paste" | "selectAll" | "find" | "clear" | "reset" | "account" | "close";

/** An item of a pane's menu: its words, the keys that do the same, empty where no key of the window does, what it does, and whether it can be pressed. */
export interface PaneMenuItem {
  text: string;
  keys: string;
  act: PaneMenuAct;
  enabled: boolean;
}

/**
 * The items of a pane's menu, in their order, with null where a rule stands
 * between two groups. On a Mac keyboard "Copy", "Paste", "Find…" and
 * "Close Pane" show the keys that do the same, and no other item shows one,
 * since no key of the window does what it does. On another keyboard no item
 * shows a key, and "Find…" is the one way to the find bar (`commandKey`).
 * "Copy" can be pressed only where the terminal holds a `selection`.
 * "Change Account…" stands before "Close Pane" only where the pane's account
 * can be changed (`paneAccountChange`), and shows no key.
 */
export function paneMenu(mac: boolean, selection: boolean, changesAccount = false): (PaneMenuItem | null)[] {
  const item = (text: string, act: PaneMenuAct, keys = "", enabled = true): PaneMenuItem => ({ text, keys: mac ? keys : "", act, enabled });
  return [item("Copy", "copy", "\u2318C", selection), item("Paste", "paste", "\u2318V"), item("Select All", "selectAll"), item("Find\u2026", "find", "\u2318F"), null, item("Clear Screen", "clear"), item("Reset Terminal", "reset"), null, ...(changesAccount ? [item("Change Account\u2026", "account")] : []), item("Close Pane", "close", "\u2318W")];
}

/** A text of a pane's line that may name a path, with where it stands in the line's text: from `start` to before `end`, and the line and the column the pane printed after it, where it printed them. */
export interface PathCandidate {
  text: string;
  start: number;
  end: number;
  line?: number;
  column?: number;
}

/**
 * The texts of a line a pane printed that may each name a path, for the
 * main process to say what stands there (src/main/paths.ts). A candidate is
 * a run of characters between spaces that holds a slash and not `://`, the
 * mark of an address, which the link add-on finds. Around it are cut the
 * quotes and the brackets a sentence puts there, the punctuation that
 * closes one, and a line number with its column, written as `:12` or
 * `:12:5`, which the candidate keeps beside its text and outside the range
 * it stands at. A run that names nothing but its slashes, dots and tildes is no
 * candidate: `//` opens a comment on every other line of a program, and
 * would read as the root folder. A bare name is none either, since `docs`
 * is a word of a sentence and a folder of most worktrees.
 */
export function pathCandidates(line: string): PathCandidate[] {
  const found: PathCandidate[] = [];
  for (const run of line.matchAll(/\S+/g)) {
    if (run[0].includes("://")) continue;
    let start = /^["'`([{<]*/.exec(run[0])?.[0].length ?? 0;
    let text = run[0].slice(start);
    // A path that ends in the folder above keeps its dots.
    while (/["'`)\]}>.,;:!?]$/.test(text) && !/\/\.\.?$/.test(text)) text = text.slice(0, -1);
    const place = /:(\d+)(?::(\d+))?$/.exec(text);
    if (place) text = text.slice(0, place.index);
    if (!text.includes("/") || /^[/.~]*$/.test(text)) continue;
    start += run.index;
    found.push({ text, start, end: start + text.length, ...(place ? { line: Number(place[1]), ...(place[2] === undefined ? {} : { column: Number(place[2]) }) } : {}) });
  }
  return found;
}

/** What a link of a pane leads to: an address of the web, the worktree of another work item the window lists, a file, with the line and the column the pane printed after its path, or any other path a folder stands at. */
export type LinkTarget = { kind: "web"; address: string } | { kind: "workItem"; path: string; workItemId: number } | { kind: "file"; path: string; line?: number; column?: number } | { kind: "path"; path: string };

/** What a person does with a link: open its address in the browser, put its work item's view in front, open its file in the editor, show its path in Finder, or copy the address or the path. */
export type LinkAct = "browser" | "workItem" | "editor" | "finder" | "copy";

/** Who opens a file a pane printed: the editor the person chose, Finder, which shows it in its folder, or nobody yet, where a click asks the person for an editor. */
export type FileOpener = { editor: string } | "finder" | "ask";

/**
 * Who opens a file a pane printed, from the editor the main process keeps
 * as the person's choice, `chosen`, and the editors of its list the Mac
 * holds, `installed` (src/main/openers.ts). The chosen editor opens it where
 * the Mac holds it, and Finder shows it where the person chose Finder or
 * the chosen editor is gone. Where no choice was made a click asks, on a Mac
 * that holds an editor of the list, and Finder shows the file on one that
 * holds none, as it shows a folder.
 */
export function fileOpener(editor: { chosen: string | null; installed: readonly string[] }): FileOpener {
  if (editor.chosen === null) return editor.installed.length > 0 ? "ask" : "finder";
  return editor.chosen !== "finder" && editor.installed.includes(editor.chosen) ? { editor: editor.chosen } : "finder";
}

/** The target of a link the terminal found as an address: a web address, as the URL's parser writes it, where it is an `http` or `https` one, and none otherwise. The main process opens no other address (src/main/links.ts). */
export function webTarget(address: string): LinkTarget | null {
  if (!URL.canParse(address)) return null;
  const url = new URL(address);
  return url.protocol === "http:" || url.protocol === "https:" ? { kind: "web", address: url.href } : null;
}

/**
 * The target of a path the main process found a file or a folder at, whole.
 * Where `file` is given a file stands there, and the target is that file
 * with the line and the column it holds. A folder is the worktree of a work
 * item the window lists, where it is one, and another path otherwise. The
 * worktree of the work item whose view is on screen, `viewing`, is another
 * path, since a click that opened the view already on screen would do
 * nothing.
 */
export function pathTarget(path: string, workItems: readonly WorkItem[], viewing: number | undefined, file?: { line?: number; column?: number }): LinkTarget {
  if (file) return { kind: "file", path, ...(file.line === undefined ? {} : { line: file.line }), ...(file.column === undefined ? {} : { column: file.column }) };
  const workItem = workItems.find((listed) => listed.worktree === path && listed.id !== viewing);
  return workItem ? { kind: "workItem", path, workItemId: workItem.id } : { kind: "path", path };
}

/** A row of a link's card: its words, what it does, and the click that does the same: one with the key held, one with the key and the Shift key held, or none. */
type LinkRow = { text: string; act: LinkAct; click: "key" | "shiftKey" | null };

// What a person can do with a link of each kind of target but a file, in the order the card's rows stand in. `linkRows` gives a file's.
const LINK_ROWS: Record<Exclude<LinkTarget["kind"], "file">, readonly LinkRow[]> = {
  web: [
    { text: "Open in browser", act: "browser", click: "key" },
    { text: "Copy link", act: "copy", click: null },
  ],
  workItem: [
    { text: "Open work item", act: "workItem", click: "key" },
    { text: "Open in Finder", act: "finder", click: "shiftKey" },
  ],
  path: [
    { text: "Show in Finder", act: "finder", click: "key" },
    { text: "Copy path", act: "copy", click: null },
  ],
};

/** The rows of a link's card for a kind of target, and for a file the rows its opener gives: a path's where Finder shows it, and otherwise the editor's row on the click with the key and Finder's on the click with the Shift key as well. `linkClick` and `linkCard` both read them, so a row never names a click that does something else. */
function linkRows(kind: LinkTarget["kind"], opener: FileOpener): readonly LinkRow[] {
  if (kind !== "file") return LINK_ROWS[kind];
  if (opener === "finder") return LINK_ROWS.path;
  return [
    { text: opener === "ask" ? "Open in an editor\u2026" : `Open in ${opener.editor}`, act: "editor", click: "key" },
    { text: "Show in Finder", act: "finder", click: "shiftKey" },
    { text: "Copy path", act: "copy", click: null },
  ];
}

/**
 * What a click on a link in a pane does, from the kind of its target and
 * the keys held, or null where the click stays the terminal's, which
 * selects text with it. The key is the Command key, and the Control key
 * where the keyboard has none: on a Mac the Control key with a click is the
 * secondary click. With the Shift key held as well the click does what the
 * target's rows give that click, and what the click with the key alone does
 * where they give it nothing. A file's rows are its opener's (`linkRows`),
 * and a file whose opener is not given is shown in Finder, as a path is.
 */
export function linkClick(kind: LinkTarget["kind"], click: { meta: boolean; ctrl: boolean; shift: boolean }, mac: boolean, opener: FileOpener = "finder"): LinkAct | null {
  if (!(mac ? click.meta : click.ctrl)) return null;
  const rows = linkRows(kind, opener);
  const row = (click.shift ? rows.find((listed) => listed.click === "shiftKey") : undefined) ?? rows.find((listed) => listed.click === "key");
  return row ? row.act : null;
}

/** A link's card: the whole target on its first line, and a row for each thing a person can do with it, with the keys that do it, empty where no click does. */
export interface LinkCard {
  title: string;
  rows: { text: string; keys: string; act: LinkAct }[];
}

/** How long, in milliseconds, the pointer rests on a link before its card shows, and how long the card stays once the pointer is on neither the link nor the card, which is the time the pointer has to go from one to the other. */
export const CARD_SHOW_MS = 300;
export const CARD_LEAVE_MS = 200;

/** The card of a link: its target whole, the address or the path, and its rows, each with the click that does what it names, as `linkClick` answers that click on a keyboard that is a Mac's or is not, for a file with the same `opener`. A row that copies names no click. */
export function linkCard(target: LinkTarget, mac: boolean, opener: FileOpener = "finder"): LinkCard {
  const keys = { key: mac ? "\u2318 Click" : "Ctrl Click", shiftKey: mac ? "\u21e7 \u2318 Click" : "Shift Ctrl Click" };
  return {
    title: target.kind === "web" ? target.address : target.path,
    rows: linkRows(target.kind, opener).map(({ text, act, click }) => ({ text, keys: click === null ? "" : keys[click], act })),
  };
}

/**
 * Whether a link's card stays at a key pressed in the pane, from the key
 * event's `key`. It stays at a modifier key pressed by itself, the Command,
 * Shift, Control or Option key: the card's rows name clicks made with those
 * keys held, so a person who reads one holds the key and then clicks. Any
 * other key takes the card away, with or without a modifier key held.
 */
export function cardStaysAt(key: string): boolean {
  return key === "Meta" || key === "Shift" || key === "Control" || key === "Alt";
}
