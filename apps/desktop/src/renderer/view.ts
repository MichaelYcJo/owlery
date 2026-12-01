// What the window says and sends, apart from the page that shows it, so the
// cases can read it without a browser. The kinds of pane, with their labels,
// are the daemon's list from `ready`: nothing here names one.
import { PANES_WITHOUT_CAP, planWarning, SCROLLBACK_WITHOUT_DAEMON } from "../shared/machine";
import { BASE_FETCH_MS, type BaseFetch, type Machine, type PaneKind, type PaneKindInfo, type RouteChoice, type RouteName, type DestinationChoice, DEFAULT_BRANCH_PATTERN, mergesInto, PERSON_MERGES_DEFAULT, type ListedIssue, type SessionInfo, TAB_COLOURS, type TabColour, type WorkItem, type WorkItemRoute, ROUTE_OPTIONS, DESTINATION_LABELS } from "../shared/protocol";
import { NOT_ANSWERED_SAYS } from "./view/connection";
import { type MenuEntry, type MenuItem, type MenuRowItem } from "./view/menus";
import { type PlanAnswered } from "./view/plan";
import { ageOf } from "./view/words";

/** The word that names each colour of a tab, in its menu's row, in its tooltip and to a screen reader. */
export const COLOUR_WORDS: Readonly<Record<TabColour, string>> = { green: "Green", blue: "Blue", pink: "Pink" };
/** The word of the row's swatch that takes a tab's colour off. */
export const NO_COLOUR = "No colour";

/** What a pane's tab says to a pointer that rests on it and to a screen reader: its label, followed by its colour's word where it has a colour, as "Shell 2, Blue". */
export function tabSays(label: string, colour: TabColour | null): string {
  return colour === null ? label : `${label}, ${COLOUR_WORDS[colour]}`;
}

/** What the "Setup" section of the preview and a view says of a work item's setup. */
export interface SetupSection {
  /** How the command ended, or that it runs and for how long. */
  says: string;
  /** The command the setup's record holds, without the white space at its ends, which "Run setup again" carries, or nothing where it names none. */
  command: string;
  /** The paths copied from the main checkout, as the daemon listed them. */
  copied: string[];
  /** How many more paths were copied than are listed, as "and 5 more", or nothing. */
  more: string;
  /** The paths that were not copied, each with why. */
  failed: { path: string; why: string }[];
  /** Whether the view offers "Run setup again": while no setup pane's process is alive, which is while the setup does not run. */
  runAgain: boolean;
}

/**
 * The "Setup" section of a work item, or nothing where its repository named
 * no setup or a daemon of an earlier build sent none. Its sentence is the
 * daemon's own where the daemon said why the setup failed, and otherwise
 * says how long the command has run, that no command was named, or the code
 * the command ended with. It names the command the record holds, the one a
 * run again carries.
 */
export function setupSection(workItem: WorkItem, now: number): SetupSection | null {
  const setup = workItem.setup ?? null;
  if (setup === null) return null;
  const running = setup.state === "running";
  const ended = setup.command === null ? "No command runs: .worktreesetup names none." : setup.exitCode === null ? "The command ended." : `The command ended with code ${setup.exitCode}.`;
  const says = running ? `The command has run for ${ageOf(setup.startedAt, now)}.` : (setup.failure ?? ended);
  const more = setup.copiedCount - setup.copied.length;
  return { says, command: setup.command?.trim() ?? "", copied: [...setup.copied], more: more > 0 ? `and ${more} more` : "", failed: setup.failedCopies.map(({ path, why }) => ({ path, why })), runAgain: !running };
}

/** The tooltip of "Run setup again", which runs the command the section names and no other. */
export const RUN_SETUP_SAYS = "Copy what is missing from the main checkout and run the command this section names in a new pane. Where .worktreesetup holds another command now, none runs, and the section names the new one.";

/** The first kind of pane that reports its agent's state: the one the "New work item" form starts on. */
export function agentKind(paneKinds: readonly PaneKindInfo[]): PaneKind | undefined {
  return paneKinds.find((offered) => offered.reportsState)?.kind;
}

/** One choice of the pane bar of a work item's view: the button's text, its tooltip where it has one, and what its press starts. */
export interface PaneChoice {
  kind: PaneKind;
  text: string;
  hint: string | null;
  continueLatest: boolean;
}

/**
 * The choices of a work item's pane bar, in the daemon's order of kinds: each
 * kind's own, and after it, for a kind that declares `continues`, the choice
 * that starts a pane of it on the latest conversation of the worktree. A
 * daemon of an earlier build sends no `continues`, and its kinds get one
 * choice each.
 */
export function paneChoices(paneKinds: readonly PaneKindInfo[]): PaneChoice[] {
  return paneKinds.flatMap(({ kind, label, continues }) => {
    const own: PaneChoice = { kind, text: `+ ${label}`, hint: null, continueLatest: false };
    return continues === true ? [own, { kind, text: `+ ${label} (continue)`, hint: "Start on the latest conversation of this worktree", continueLatest: true }] : [own];
  });
}
/** The most matches the find bar counts. The search add-on is let count one more, so the bar tells 1,000 matches from more (./work-item-view, `searchOf`). */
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
 * since is counted again before the page draws (./work-item-view, `find`),
 * so the bar does not show these words for it.
 */
export function findCount(results: { resultIndex: number; resultCount: number }): string {
  if (results.resultCount === 0) return "No match";
  if (results.resultCount > FIND_LIMIT || results.resultIndex < 0) return `More than ${FIND_LIMIT.toLocaleString("en-US")} matches`;
  return `${(results.resultCount - results.resultIndex).toLocaleString("en-US")} of ${results.resultCount.toLocaleString("en-US")}`;
}

/**
 * Whether a pane's close asks the person first: its session is working, so
 * the close would end an agent in the middle of a turn. A session works
 * where its process runs and its state is `working`. A kind that reports no
 * state never asks, and the function reads no kind (docs/architecture.md,
 * "Rules that keep it portable").
 */
export function closeAsks(session: SessionInfo): boolean {
  return session.alive && session.state === "working";
}

/**
 * What the dialog that asks before a close of panes says: a sentence that
 * names each pane of the close whose session is working, `working` being
 * their tabs' labels in the tabs' order, one at least, and says how many
 * panes the close ends, `count`, and the words of the button that closes
 * them. A close of one pane says what the dialog said before a close took
 * several.
 */
export function closeSays(working: readonly string[], count: number): { says: string; confirm: string } {
  const named = working.length > 1 ? `${working.slice(0, -1).join(", ")} and ${working.at(-1)} are` : `${working[0]} is`;
  const closing = count === 1 ? "the pane" : `${count} panes`;
  return { says: `${named} working. Closing ${closing} ends ${working.length > 1 ? "their sessions" : "its session"}.`, confirm: count === 1 ? "Close pane" : `Close ${count} panes` };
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

/** What a pointer over the "+" button at the sidebar's top is told: it creates a work item, and its form is where a repository is registered alone. */
export const NEW_WORK_ITEM_SAYS = "Create a work item: a new worktree in a repository, on a branch picked in the form or made later. The form can also register a repository alone.";
/** What a pointer over the form's choice "Register the repository only" is told. */
export const REGISTER_ONLY_SAYS = "Add the repository to the sidebar without creating a work item, a branch or a worktree.";

/** The two icon buttons of a repository's row: the name of each, which a screen reader is told, and what a pointer over it is told that a press does. */
export function rowButtons(repositoryName: string): Record<"add" | "menu", { name: string; says: string }> {
  return {
    add: { name: `New work item in ${repositoryName}`, says: `Create a work item in ${repositoryName}: a new worktree.` },
    menu: { name: `Menu of ${repositoryName}`, says: `Open the menu of ${repositoryName}: its settings, its icon, hiding it and removing it.` },
  };
}

/**
 * The menu of a pane's tab, `session` being its pane and `tabs` the panes of
 * its work item in the tabs' order (`paneTabs`), in its order: "Rename…",
 * which opens the dialog that names the pane; the row of colours, Green,
 * Blue, Pink and No colour, which checks the tab's colour, or No colour
 * where it has none; and, under a rule, "Close Pane"; "Close Other Panes",
 * which closes every other pane of the work item, exited ones among them,
 * where the work item has another tab; and "Close Panes to the Right", which
 * closes every pane whose tab stands after this one, where one does.
 * "Rename…" and the row stand only where the session carries a `name`
 * field, null or a name: a daemon of an earlier build sends none, keeps no
 * name and no colour, and would answer no request to set one. An item that
 * would close nothing is left out, since the form of a menu draws no item
 * disabled. Each close item closes its panes through one close, which asks once
 * where any of them is working (./work-item-view, `closePanes`).
 */
export function tabMenu(session: SessionInfo, tabs: readonly SessionInfo[]): MenuEntry[] {
  const others = tabs.filter((tab) => tab.id !== session.id).map((tab) => tab.id);
  const at = tabs.findIndex((tab) => tab.id === session.id);
  const right = at === -1 ? [] : tabs.slice(at + 1).map((tab) => tab.id);
  const marks = session.name !== undefined;
  const close = (label: string, description: string, ids: number[], divides = false): MenuItem[] => (ids.length === 0 ? [] : [{ label, description, action: { do: "closePanes", ids }, divides }]);
  const held = session.colour ?? null;
  const swatch = (colour: TabColour | null, label: string, description: string): MenuRowItem => ({ label, description, action: { do: "colourPane", id: session.id, colour }, colour, checked: colour === held });
  const named: MenuEntry[] = marks
    ? [
        { label: "Rename…", description: "Give this pane's tab a name of its own, which the window names the pane by everywhere.", action: { do: "renamePane", id: session.id }, divides: false },
        {
          label: "Colour",
          description: "Mark this pane's tab with a colour, which its tooltip names.",
          row: [
            ...TAB_COLOURS.map((colour) => swatch(colour, COLOUR_WORDS[colour], `${COLOUR_WORDS[colour]} draws a ${colour} bar along the bottom of this pane's tab.`)),
            swatch(null, NO_COLOUR, `${NO_COLOUR} takes the colour's bar off this pane's tab.`),
          ],
          divides: false,
        },
      ]
    : [];
  return [
    ...named,
    ...close("Close Pane", "End this pane's process and close its tab. Where its session is working, a dialog asks first.", [session.id], marks),
    ...close("Close Other Panes", "End every other pane of the work item and close their tabs. Where a session among them is working, a dialog asks first.", others),
    ...close("Close Panes to the Right", "End the panes whose tabs stand after this one and close their tabs. Where a session among them is working, a dialog asks first.", right),
  ];
}

/**
 * The pane in front when a view shows `tabs`: the one that was `last` in
 * front in that view where it is still a tab, and otherwise the live pane
 * with the highest id, or the tab with the highest id where none is alive.
 * Nothing where there is no tab.
 */
export function paneInFront(tabs: readonly SessionInfo[], last: number | undefined): number | undefined {
  if (tabs.some((tab) => tab.id === last)) return last;
  const recent = [...tabs].sort((a, b) => b.id - a.id);
  return (recent.find((tab) => tab.alive) ?? recent[0])?.id;
}

/** The most panes a work item's view shows side by side: the cap a person set on panes, the proposal where none is set, and `PANES_WITHOUT_CAP` where the daemon keeps no cap. */
export function paneCap(machine: Machine | null): number {
  return machine === null ? PANES_WITHOUT_CAP : (machine.panes.set ?? machine.panes.proposed);
}

/** The lines of history a pane's terminal holds: the scrollback a person set, its proposal where none is set, and `SCROLLBACK_WITHOUT_DAEMON` where the daemon sends no scrollback, as one of an earlier build or one given no reader of the machine. */
export function paneScrollback(machine: Machine | null): number {
  return machine?.scrollback === undefined ? SCROLLBACK_WITHOUT_DAEMON : (machine.scrollback.set ?? machine.scrollback.proposed);
}

/** The title of "Side by side", which names the cap on the panes it shows. */
export function sideBySideTitle(cap: number): string {
  return cap === 1 ? "Show one of this work item's panes at a time" : `Show up to ${String(cap)} of this work item's panes at once`;
}

/**
 * Where each of `count` tiles stands where "Side by side" lays the stage out:
 * in the tabs' order, row by row, in two columns for 2 to 4 tiles, three for
 * 5 to 9 and four for 10 to 16, the last tile spanning what is left of its
 * row. One tile, or none, is no grid, and has one column.
 */
export function stageGrid(count: number): { columns: number; tiles: { row: number; column: number; span: number }[] } {
  const columns = count <= 1 ? 1 : count <= 4 ? 2 : count <= 9 ? 3 : 4;
  const tiles = Array.from({ length: count }, (_, place) => ({ row: Math.floor(place / columns) + 1, column: (place % columns) + 1, span: place === count - 1 ? columns - (place % columns) : 1 }));
  return { columns, tiles };
}

/**
 * The panes on the stage of a view that shows `tabs`, in the tabs' order,
 * and the one of them in front, which has the keyboard. `recent` is the panes
 * that were in front in that view, the most recent first. The view's stage
 * order is the panes of `recent` that are still tabs, in that order, and
 * then the tabs that are not in `recent`, which were never in front, the
 * highest id first. The pane in front is `paneInFront`'s for the first of
 * `recent`. Where "Side by side" is not pressed, it is alone on the stage.
 * Where it is pressed, the stage holds up to `most` panes, the cap on panes
 * side by side (`paneCap`): the one in
 * front, then the panes of the stage order. A pressed tab is the first of
 * `recent`, so it takes the place of the shown pane last in the stage order.
 * A closed pane that `recentKept` left first takes no place: the stage holds
 * the first `most` panes of the stage order, and the pane in front is
 * `paneInFront`'s among them. Where fewer than `most` of the tabs
 * were in front, tabs never in front are among them, and one of those can
 * be the pane in front.
 */
export function stageOf(tabs: readonly SessionInfo[], recent: readonly number[], sideBySide: boolean, most: number): { front: number | undefined; shown: number[] } {
  const ids = tabs.map((tab) => tab.id);
  const never = ids.filter((id) => !recent.includes(id)).sort((a, b) => b - a);
  // A set keeps each pane at the first place it is named.
  const byRecency = [...new Set([...recent.filter((id) => ids.includes(id)), ...never])];
  const closedFirst = sideBySide && recent.length > 0 && !ids.includes(recent[0] as number);
  const candidates = closedFirst ? tabs.filter((tab) => byRecency.slice(0, most).includes(tab.id)) : tabs;
  const front = paneInFront(candidates, recent[0]);
  if (front === undefined) return { front, shown: [] };
  if (!sideBySide) return { front, shown: [front] };
  const top = [...new Set([front, ...byRecency])].slice(0, most);
  return { front, shown: ids.filter((id) => top.includes(id)) };
}

/**
 * The panes that were in front in a view, the most recent first, once the
 * daemon lists only `listed`. A pane it no longer lists leaves, except the
 * first one: that one stays as the pane last in front, so `paneInFront`
 * finds it is no tab and gives the live pane with the highest id, which
 * `stageOf` takes from the first panes of its stage order, as many as the cap,
 * where "Side by side" is pressed, tabs never in front among them where
 * fewer of the tabs were in front, or the one of those panes with the
 * highest id where none of them runs. Were it taken out, the pane in front
 * before it would come in front, an exited one included.
 */
export function recentKept(recent: readonly number[], listed: ReadonlySet<number>): number[] {
  return recent.filter((pane, place) => place === 0 || listed.has(pane));
}

/** Whether the window tells a pane's process the size of the pane's screen: only where the daemon lists the pane with its process running. The pseudo-terminal of a process that exited is closed, and a daemon built before it ignored such a size failed on it. */
export function tellsSize(sessions: readonly SessionInfo[], pane: number): boolean {
  return sessions.some((session) => session.id === pane && session.alive);
}

/** A screen of the pool, by its place there, and a pane. */
export interface ScreenAndPane {
  screen: number;
  pane: number;
}

/**
 * What the pool of terminal screens does when the stage shows `stage`,
 * `holds` being the pane each screen holds now, or nothing for a free one. A
 * pane that stays on the stage keeps its screen. The screen of a pane that
 * left is given back, `back`. A pane that comes on takes the first free
 * screen, one given back here among them, and only where none is free a new
 * one, whose place is one past the pool's end, `taken`. `holds` is the pool
 * after both.
 */
export function screenMoves(holds: readonly (number | undefined)[], stage: readonly number[]): { holds: (number | undefined)[]; back: ScreenAndPane[]; taken: ScreenAndPane[] } {
  const after = holds.map((pane) => (pane !== undefined && stage.includes(pane) ? pane : undefined));
  const back = holds.flatMap((pane, screen) => (pane !== undefined && after[screen] === undefined ? [{ screen, pane }] : []));
  const taken: ScreenAndPane[] = [];
  for (const pane of stage) {
    if (after.includes(pane)) continue;
    const free = after.indexOf(undefined);
    const screen = free === -1 ? after.length : free;
    after[screen] = pane;
    taken.push({ screen, pane });
  }
  return { holds: after, back, taken };
}

/**
 * What the window does with a `replay` or an `output` of a pane, `awaited`
 * being the replays it asked for with an `attach` and has not received: the
 * count after the message, and whether the message is written into the
 * pane's screen. The last replay asked for is written and no other, since it
 * holds what the earlier ones held. Output before it is dropped, since the
 * replay holds that too.
 */
export function replayStep(awaited: number, kind: "replay" | "output"): { awaited: number; write: boolean } {
  if (kind === "output") return { awaited, write: awaited === 0 };
  return { awaited: Math.max(0, awaited - 1), write: awaited === 1 };
}

/** What a screen's turns need of its terminal: a piece it is handed is drawn later, in the order the pieces were handed, and `drawn` runs once the terminal has drawn that piece. */
export interface TerminalWrites {
  write(data: string, drawn?: () => void): void;
}

/** Whose a terminal screen is: the pane on it, and the pane that what its terminal hands the window goes to. */
export interface ScreenTurns {
  /** The pane on the screen, or nothing while the screen is free. */
  readonly pane: number | undefined;
  /** Puts `pane` on the screen. Where `drawnBefore` holds, the window drew the pane before, and nothing is sent in this turn until the terminal has drawn a piece written in it with `answered` false, which is the pane's replay. */
  take(pane: number, drawnBefore?: boolean): void;
  /** Takes the screen back from the pane on it, and empties the terminal after what it has still to draw. */
  giveBack(): void;
  /** Hands the terminal what the pane on the screen printed. Where `answered` is false, nothing is sent until the terminal has drawn it, and once it is drawn a pane that came back is sent what it is sent again. */
  write(data: string, answered: boolean): void;
  /** The pane that what the terminal hands the window now goes to, or nothing where it is sent to nobody. */
  receiver(): number | undefined;
}

/**
 * The turns of the panes on one terminal screen, kept in the order of the
 * terminal's writes. A terminal hands the window what a person types and
 * what it answers a program's question with through one path. A person's
 * keys arrive at once. An answer arrives when the terminal draws the
 * question, which can be after the screen passed to another pane. So nothing
 * is sent until the terminal has drawn everything it was handed before the
 * pane on the screen took it, and what a person types in that span is not
 * sent either. Nothing is sent while the terminal draws a piece written
 * with `answered` false, and nothing from a free screen.
 *
 * A pane the window drew before and that takes the screen again is sent
 * nothing from its take until the terminal has drawn its replay. The screen
 * was emptied when the pane before it left, so until then the terminal
 * holds none of the modes the pane's program set, such as pastes in
 * brackets, and would encode a paste or a key without them. What a person
 * types or pastes in that span is dropped. A pane the window draws for the
 * first time is sent what it is sent before its replay: the terminal's
 * answers to that replay's questions must reach its program, and they leave
 * by the same path as a person's keys.
 */
export function screenTurns(term: TerminalWrites): ScreenTurns {
  let pane: number | undefined;
  // The turns the screen has had, and the turn whose output the terminal has reached.
  let turn = 0;
  let reached = 0;
  // The pieces the terminal is drawing whose answers are not sent.
  let muted = 0;
  // Whether the pane on the screen came back, and the terminal has not yet drawn the replay written in this turn.
  let unreplayed = false;
  return {
    get pane() {
      return pane;
    },
    take(next, drawnBefore = false) {
      pane = next;
      turn += 1;
      unreplayed = drawnBefore;
      const taken = turn;
      // An empty piece is drawn in its place among the others, so its callback runs once the terminal has drawn everything handed to it before this turn.
      term.write("", () => {
        reached = taken;
      });
    },
    giveBack() {
      pane = undefined;
      // The reset is handed to the terminal as output is, so what it has still to draw of the pane that leaves is drawn before the reset and not into the next pane's screen.
      term.write("\u001bc");
    },
    write(data, answered) {
      if (answered) {
        term.write(data);
        return;
      }
      muted += 1;
      const written = turn;
      term.write(data, () => {
        muted -= 1;
        // A replay written in an earlier turn says nothing of the modes of the pane on the screen now.
        if (written === turn) unreplayed = false;
      });
    },
    receiver: () => (reached === turn && muted === 0 && !unreplayed ? pane : undefined),
  };
}

/**
 * What the "New work item" form sends of its fields, in a creation and in a
 * plan, or why it sends nothing. `name` is the name the window generated for
 * this opening of the form, and the title may be empty: the daemon then names
 * the work item by `name`. `base` is the menu's choice, and null where the
 * menu holds none or the request is a plan. `branch` is the branch picked to
 * check out (`branchMenu`), and null where none is picked or the request is
 * a plan: the daemon then makes the worktree with no branch. `issues` are
 * the numbers of the issues picked in the "Issue" field, in the order picked,
 * and none where none is picked or the request is a plan. An empty folder
 * is refused here, in the form's own words. The daemon refuses every folder
 * that is not absolute, since it would run git with one in the daemon's own
 * folder.
 */
export function workItemFields(repo: string, title: string, name: string, base: string | null, branch: string | null, issues: readonly number[] = []): { repo: string; title: string; name: string; base?: string; branch?: string; issues?: number[] } | { error: string } {
  const fields = { repo: repo.trim(), title: title.trim(), name, ...(base === null ? {} : { base }), ...(branch === null ? {} : { branch }), ...(issues.length === 0 ? {} : { issues: [...issues] }) };
  if (!fields.repo) return { error: "Choose the repository folder." };
  return fields;
}

/** The folder the form registers a repository by, where "Register the repository only" is chosen: the repository field's text without the spaces around it. An empty one is refused here, in the words a creation's is. */
export function registerFields(repo: string): { folder: string } | { error: string } {
  const folder = repo.trim();
  return folder ? { folder } : { error: "Choose the repository folder." };
}

/**
 * What the "New work item" form holds of its latest plan: the daemon's
 * answer, and `repo`, the repository field's text the plan was asked for,
 * without the spaces around it.
 */
export type FormPlan = { repo: string } & PlanAnswered;

/**
 * Which of the form's plans a message from the daemon answers, by its request
 * id: the `latest` one, which the form shows, an `earlier` one, which it does
 * not, or none, `other`. `asked` holds the ids of the plans not yet answered.
 */
export function planAnswer(latest: number | undefined, asked: ReadonlySet<number>, requestId: number): "latest" | "earlier" | "other" {
  if (!asked.has(requestId)) return "other";
  return requestId === latest ? "latest" : "earlier";
}

/** The plan the form holds, where it was asked for the text the repository field holds now. */
function planOf(plan: FormPlan | null, repo: string): FormPlan | null {
  return plan !== null && plan.repo === repo.trim() ? plan : null;
}

/** A part of the words in the form's place of the branch: a branch's name, `fact`, which the form sets in `--font-fact`, or words around one. */
export interface PlanPart {
  text: string;
  fact: boolean;
}

/**
 * The local branch a creation checks out for a remote's branch the form
 * offers, such as `release` for `origin/release`: the name after the
 * remote's, which the plan does not name apart, so the first slash is read
 * as the end of it.
 */
function localOf(remoteBranch: string): string {
  return remoteBranch.slice(remoteBranch.indexOf("/") + 1);
}

/**
 * What the place of the branch says of a creation (`planLine`), where the
 * plan names the branches worktrees hold, given the branch picked in the
 * form's "Branch" menu, or "" for none: that the first commit or a rename
 * makes the branch the plan names, or, where `issue` says an issue is
 * picked, that the creation makes it with the issue's record; that a local
 * branch is checked out, and
 * that a remote's branch is checked out as a local branch of its name that
 * tracks it, or as the local branch of that name where one stands, as the
 * daemon does (../shared/protocol, `createWorkItem`).
 */
function branchParts(plan: { branch: string; localBases: string[] }, picked: string, issue: boolean): PlanPart[] {
  const words = (text: string): PlanPart => ({ text, fact: false });
  const name = (text: string): PlanPart => ({ text, fact: true });
  if (picked === "") return issue ? [words("Makes "), name(plan.branch), words(" with the issue's record.")] : [words("No branch yet. The first commit or a rename makes "), name(plan.branch), words(".")];
  if (plan.localBases.includes(picked)) return [words("Checks out "), name(picked), words(".")];
  const local = localOf(picked);
  if (plan.localBases.includes(local)) return [words("Checks out "), name(local), words(".")];
  return [words("Checks out "), name(local), words(", tracking "), name(picked), words(".")];
}

/**
 * What the form shows under the name: what the creation does of the branch,
 * as `branchParts` says it for `picked`, the branch the "Branch" menu holds
 * or "" for none, and for `issues`, how many issues are picked; the folder the work item will get, and the setup its
 * repository names, before the person creates it: the copy where
 * `.worktreeinclude` stands, and the command `.worktreesetup` holds; and the
 * warning of the room the worktrees would take, one for each issue picked
 * and one where none is, where the daemon sent its disk
 * (`shared/machine.ts#planWarning`). With two issues or more picked, each
 * work item takes a branch and a folder of its issue's title, so the place
 * names neither, and holds the setup and the warning alone. Where the plan names no held
 * branches, as a daemon of an earlier build's, which cuts the plan's branch
 * at the creation, the place shows that branch's name alone. Where the
 * daemon refused the plan, `failed`, its message stands in the branch's
 * place. Nothing where the form holds no answer for the repository field's
 * text.
 */
export function planLine(plan: FormPlan | null, repo: string, picked: string, issues = 0): { branch: PlanPart[]; worktree: string; setup: string; warning: string; failed: boolean } {
  const shown = planOf(plan, repo);
  if (shown === null) return { branch: [], worktree: "", setup: "", warning: "", failed: false };
  if ("error" in shown) return { branch: [{ text: shown.error, fact: false }], worktree: "", setup: "", warning: "", failed: true };
  const setup = [shown.includes ? "Copies the ignored files .worktreeinclude names from the main checkout." : null, shown.setupCommand === null ? null : `Then runs: ${shown.setupCommand.trim()}`].filter((sentence) => sentence !== null).join(" ");
  const warning = shown.disk === null ? "" : planWarning(shown.disk, Math.max(issues, 1));
  if (issues > 1) return { branch: [], worktree: "", setup, warning, failed: false };
  const branch = shown.held === null ? [{ text: shown.branch, fact: true }] : branchParts(shown, picked, issues > 0);
  return { branch, worktree: shown.worktree, setup, warning, failed: false };
}

/** A branch the person picked in the form's "Branch" menu, and the repository field's text it was picked under. */
export interface BranchChoice {
  repo: string;
  branch: string;
}

/** An option of the form's "Branch" menu: the branch, the words it shows, and whether it cannot be picked, as a branch a worktree has checked out. */
export interface BranchOption {
  value: string;
  label: string;
  disabled: boolean;
}

/**
 * The form's "Branch" menu, under "Starts from": whether it is `shown`, the
 * `local` branches and the `remote` ones, each as an option, and the `value`
 * picked, "" for "No branch yet", which stands first and is chosen when the
 * form opens. A branch a worktree has checked out, the main checkout among
 * them, cannot be picked, and its label ends in that worktree's folder; so
 * does a remote's branch whose local branch of its name is held, which the
 * daemon would check out. The value is the person's choice while the
 * repository field's text is the one it was made under and the menu offers
 * it, and otherwise "". The menu is hidden where the plan names no held
 * branches, as a daemon of an earlier build's, which picks no branch, and
 * holds nothing where the form holds no answer for the field's text or the
 * daemon refused the plan.
 */
export function branchMenu(plan: FormPlan | null, choice: BranchChoice | null, repo: string): { shown: boolean; local: BranchOption[]; remote: BranchOption[]; value: string } {
  const shown = planOf(plan, repo);
  if (shown === null || "error" in shown) return { shown: true, local: [], remote: [], value: "" };
  if (shown.held === null) return { shown: false, local: [], remote: [], value: "" };
  const held = shown.held;
  const option = (value: string, local: string): BranchOption => {
    const holder = held.find(({ branch }) => branch === local);
    return holder === undefined ? { value, label: value, disabled: false } : { value, label: `${value}, checked out in ${holder.folder}`, disabled: true };
  };
  const local = shown.localBases.map((branch) => option(branch, branch));
  const remote = shown.remoteBases.map((branch) => option(branch, localOf(branch)));
  const kept = choice !== null && choice.repo === shown.repo && [...local, ...remote].some((offered) => offered.value === choice.branch && !offered.disabled) ? choice.branch : "";
  return { shown: true, local, remote, value: kept };
}

/** An issue as a read of one gives it (../shared/protocol, `readIssue`): what a list gives, and its state. */
export type ReadIssue = ListedIssue & { state: "open" | "closed" };

/** What the "Issue" field of the form holds of its list of the repository's open issues, at one opening: not asked yet, asked, the issues the daemon listed, the newest with whether it cut them and the ones assigned to the person, or the sentence of its refusal, with whether a list asked again could answer otherwise, which it cannot where the daemon is of a build that lists no issues. */
export type IssueList = { state: "unasked" } | { state: "listing" } | { state: "listed"; issues: ListedIssue[]; assigned: ListedIssue[]; cut: boolean } | { state: "refused"; says: string; again: boolean };

/** What the field holds of the read of one issue by its number: asked, the issue read, or the sentence of its refusal. */
export type IssueRead = { state: "reading" } | { state: "read"; issue: ReadIssue } | { state: "refused"; says: string };

/** What the field holds of the search of GitHub for one words typed, at one opening of the form, kept by the words: asked, the issues the search found in `gh`'s order with whether they are as many as the daemon asks for, or the sentence of its refusal. */
export type IssueSearch = { state: "searching" } | { state: "found"; issues: ListedIssue[]; cut: boolean } | { state: "refused"; says: string };

/** No search asked at an opening. */
const NO_SEARCHES: ReadonlyMap<string, IssueSearch> = new Map();

/** The group a row of the field's list stands in: the issues assigned to the person, the newest, which a read of a number joins, and the issues GitHub's search found that neither holds. */
export type IssueGroup = "assigned" | "newest" | "found";

/** A row of the field's list: the issue's number, its title and its address, its labels and its assignees' logins in one text, the name of the work item the window holds that carries the issue, or null, whether the issue is closed, which only a read reaches, and the group it stands in. */
export interface IssueRow {
  number: number;
  title: string;
  url: string;
  facts: string;
  carriedBy: string | null;
  closed: boolean;
  group: IssueGroup;
}

/** What the field says where the daemon is of a build that lists no issues: its refusal says it does not know the request, or the window's wait ended the request unanswered (`answerWaits`). */
export const ISSUES_OLDER_SAYS = `Owlery's background process is from another build and lists no issues. Choose "Restart Daemon…" from the menu to replace it.`;

/** What the field says, after the words typed match no listed issue, where the daemon is of a build that searches no issues: its refusal of a search says it does not know the request, or the window's wait ended it. */
export const SEARCH_OLDER_SAYS = `Owlery's background process is from another build and searches no issues. Choose "Restart Daemon…" from the menu to replace it.`;

/** What the field says where the repository the form names lacks the records place, which the creation from an issue writes the issue's record into. */
export const ISSUE_NEEDS_RECORDS = `A work item picked from an issue needs the records place, which this repository does not hold yet. "Records and check…" in its menu sets it up.`;

/** The sentence a refusal of a list, a search or a read of issues is shown with, and whether it says the daemon is of an earlier build, which does not know the request. */
export function issueRefusal(refusal: { message: string; unknown?: true }): { says: string; older: boolean } {
  const older = refusal.unknown === true || refusal.message === NOT_ANSWERED_SAYS;
  return { says: older ? ISSUES_OLDER_SAYS : refusal.message, older };
}

/** The repository, as `owner/name`, and the number an issue's address on GitHub names, or null for a text that is no issue's address, such as a pull request's. */
export function issueAddress(text: string): { repo: string; number: number } | null {
  const found = /^https?:\/\/[^/\s]+\/([^/\s]+\/[^/\s]+)\/issues\/([0-9]+)\/?(?:[?#]\S*)?$/u.exec(text.trim());
  if (!found) return null;
  const number = Number(found[2]);
  return Number.isSafeInteger(number) && number >= 1 ? { repo: found[1] ?? "", number } : null;
}

/** The issue a text typed in the field names by its number: `7` or `#7`, with no repository, or an issue's address, with the repository it names. Null where the text names none, so its words filter the list. */
export function typedIssue(text: string): { number: number; repo: string | null } | null {
  const typed = /^#?([0-9]+)$/u.exec(text.trim());
  if (!typed) return issueAddress(text);
  const number = Number(typed[1]);
  return Number.isSafeInteger(number) && number >= 1 ? { number, repo: null } : null;
}

/** Whether an issue's address names the repository `repo`, as GitHub names one, whatever the case of its letters. */
function ofRepository(url: string, repo: string): boolean {
  return issueAddress(url)?.repo.toLowerCase() === repo.toLowerCase();
}

/** A row of the list for an issue, in its group, with the work item of `carriers` that carries the issue's address. */
function issueRow(issue: ListedIssue, closed: boolean, carriers: readonly Pick<WorkItem, "title" | "issue">[], group: IssueGroup = "newest"): IssueRow {
  const facts = [issue.labels.join(", "), issue.assignees.join(", ")].filter((part) => part !== "").join(" · ");
  return { number: issue.number, title: issue.title, url: issue.url, facts, carriedBy: carriers.find((carrier) => carrier.issue?.url === issue.url)?.title ?? null, closed, group };
}

/** The listed issues in the order the list shows them, each once: the ones assigned to the person first, in the daemon's order, then the newest that are not among them. */
function listedIssues(list: IssueList): { issue: ListedIssue; group: "assigned" | "newest" }[] {
  if (list.state !== "listed") return [];
  const mine = new Set(list.assigned.map((issue) => issue.url));
  return [...list.assigned.map((issue) => ({ issue, group: "assigned" as const })), ...list.issues.filter((issue) => !mine.has(issue.url)).map((issue) => ({ issue, group: "newest" as const }))];
}

/** The words the field searches for the text typed: the text with the spaces around and between its words cut to one, or "" for none. */
function searchWords(typed: string): string {
  return typed.trim().split(/\s+/u).join(" ");
}

/** The search kept for the words of the text typed, where the text names no issue by its number or its address and holds words. */
function typedSearch(typed: string, searches: ReadonlyMap<string, IssueSearch>): { words: string; search: IssueSearch | undefined } | null {
  const words = searchWords(typed);
  return words === "" || typedIssue(typed) !== null ? null : { words, search: searches.get(words) };
}

/**
 * The rows of the field's list for the text typed in it, the issues
 * assigned to the person first, then the newest, then the issues GitHub's
 * search found for the words typed, each issue once. A typed number or
 * address names one issue: the listed one of that number, or else the one
 * the read of that number gave, which may be closed, and none where the
 * address names another repository than the issue's own. Otherwise every
 * word typed filters the listed issues by the number, the title, a label or
 * an assignee's login, whatever the case of its letters, and after them
 * stands each issue the search of `searches` for those words found that no
 * row before it holds by its address and whose address names the repository
 * the listed issues name, in `gh`'s order. Each row names the
 * work item of `carriers`, the work items the window holds, that carries the
 * issue's address, and the issue can still be picked.
 */
export function issueRows(list: IssueList, typed: string, reads: ReadonlyMap<number, IssueRead>, carriers: readonly Pick<WorkItem, "title" | "issue">[], searches: ReadonlyMap<string, IssueSearch> = NO_SEARCHES): IssueRow[] {
  const listed = listedIssues(list);
  const asked = typedIssue(typed);
  if (asked !== null) {
    const fits = (url: string): boolean => asked.repo === null || ofRepository(url, asked.repo);
    const held = listed.find(({ issue }) => issue.number === asked.number && fits(issue.url));
    if (held) return [issueRow(held.issue, false, carriers, held.group)];
    const read = reads.get(asked.number);
    return read?.state === "read" && fits(read.issue.url) ? [issueRow(read.issue, read.issue.state === "closed", carriers)] : [];
  }
  const words = typed.trim().toLowerCase().split(/\s+/u).filter((word) => word !== "");
  const rows = listed.filter(({ issue }) => words.every((word) => [`#${String(issue.number)}`, issue.title, ...issue.labels, ...issue.assignees].some((text) => text.toLowerCase().includes(word)))).map(({ issue, group }) => issueRow(issue, false, carriers, group));
  const search = typedSearch(typed, searches)?.search;
  const repo = listedRepository(list);
  if (search?.state !== "found" || repo === null) return rows;
  const shown = new Set(rows.map((row) => row.url));
  // gh joins its own `repo:` to the words, and words such as `x ) OR ( y` reach past it, so a found issue stands only where its address names the repository the listed issues name, as a typed address must.
  return [...rows, ...search.issues.filter((issue) => !shown.has(issue.url) && ofRepository(issue.url, repo)).map((issue) => issueRow(issue, false, carriers, "found"))];
}

/** The words that stand above the first row of each group of the list. */
const ISSUE_GROUP_HEADS: Record<IssueGroup, string> = { assigned: "Assigned to you", newest: "Newest open issues", found: "Found on GitHub" };

/** The words that stand above a row of the list: its group's words above the first row of the group, "Assigned to you", "Newest open issues" or "Found on GitHub", and nothing above any row where every row is of the newest. */
export function issueRowHead(rows: readonly IssueRow[], at: number): string {
  const row = rows[at];
  if (row === undefined || rows[at - 1]?.group === row.group) return "";
  return row.group === "newest" && rows.every((each) => each.group === "newest") ? "" : ISSUE_GROUP_HEADS[row.group];
}

/** The repository the listed issues' addresses name, where the list holds one. */
function listedRepository(list: IssueList): string | null {
  const first = listedIssues(list)[0]?.issue;
  return first === undefined ? null : (issueAddress(first.url)?.repo ?? null);
}

/** The words the field asks the daemon to search for the text typed, cut as `searchWords` cuts them: where the list is read, the text names no issue by its number or its address, the daemon has not refused a search as a request it does not know (`unknown`), and the field has not asked for those words at this opening, or the search it asked was refused, so words typed again are searched again. Null otherwise. */
export function issueToSearch(list: IssueList, typed: string, searches: ReadonlyMap<string, IssueSearch>, unknown: boolean): string | null {
  if (list.state !== "listed" || unknown) return null;
  const asked = typedSearch(typed, searches);
  return asked === null || (asked.search !== undefined && asked.search.state !== "refused") ? null : asked.words;
}

/** The number the field asks the daemon to read for the text typed: a typed number or address that no listed issue holds and that the field has not asked for at this opening, and not an address of another repository than the one the listed issues name. Null otherwise. */
export function issueToRead(list: IssueList, typed: string, reads: ReadonlyMap<number, IssueRead>): number | null {
  const asked = typedIssue(typed);
  if (asked === null || reads.has(asked.number)) return null;
  if (list.state !== "listed") return asked.number;
  const listedRepo = listedRepository(list);
  if (asked.repo !== null && listedRepo !== null && listedRepo.toLowerCase() !== asked.repo.toLowerCase()) return null;
  return listedIssues(list).some(({ issue }) => issue.number === asked.number) ? null : asked.number;
}

/** The head of the list: the repository the listed issues' addresses name, where the list holds one. */
export function issueListHead(list: IssueList): string {
  const repo = listedRepository(list);
  return repo === null ? "" : `Open issues of ${repo}`;
}

/** What stands under the list's last row: for the words typed, that the search of GitHub for them is under way, or that it found as many issues as the daemon asks for; and with nothing typed, where the daemon cut the newest open issues, how many of them the list holds and that words search them all, or a number reaches another. */
export function issueListFoot(list: IssueList, typed: string, searches: ReadonlyMap<string, IssueSearch> = NO_SEARCHES): string {
  const asked = typedSearch(typed, searches);
  if (asked?.search?.state === "searching") return `Searching GitHub for "${asked.words}"…`;
  if (asked?.search?.state === "found" && asked.search.cut) return `The first ${String(asked.search.issues.length)} issues GitHub's search found. Type more words for fewer.`;
  return list.state === "listed" && list.cut && typed.trim() === "" ? `The ${String(list.issues.length)} newest open issues. Type words to search them all, or a number.` : "";
}

/**
 * What the field says under itself, and whether it offers "List again":
 * first, of each issue `picked` that is closed, that it is closed; then why the list
 * could not be read, with "List again" where the refusal says another list
 * could answer otherwise; that it lists; for a typed number or address, that
 * it is read, why the read was refused, as for a pull request's number, or
 * that the address is of another repository than the issues the daemon
 * reads; that the repository has no open issue; and, for words typed that
 * no row answers, why the search of `searches` for them was refused, that no
 * open issue matches them once the search found none, or, where the daemon
 * refused a search as a request it does not know (`unknown`), that no
 * listed issue matches them and that the daemon searches no issues. Where
 * `recordsLacking` says the repository lacks the records place, that
 * sentence follows.
 */
export function issueSays(list: IssueList, typed: string, reads: ReadonlyMap<number, IssueRead>, rows: readonly IssueRow[], picked: readonly IssueRow[], recordsLacking: boolean, searches: ReadonlyMap<string, IssueSearch> = NO_SEARCHES, unknown = false): { text: string; again: boolean } {
  const closed = picked.flatMap((row) => (row.closed ? [`#${String(row.number)} is closed.`] : []));
  const said = (first: string, again = false) => ({ text: [...closed, first, recordsLacking ? ISSUE_NEEDS_RECORDS : ""].filter((part) => part !== "").join(" "), again });
  if (list.state === "refused") return said(list.says, list.again);
  if (list.state === "listing") return said("Listing the open issues…");
  const asked = typedIssue(typed);
  if (asked !== null) {
    if (rows.length > 0) return said("");
    const read = reads.get(asked.number);
    if (read?.state === "reading") return said(`Reading #${String(asked.number)}…`);
    if (read?.state === "refused") return said(read.says);
    const of = (read?.state === "read" ? issueAddress(read.issue.url)?.repo : undefined) ?? listedRepository(list);
    return said(asked.repo !== null && of !== null && of.toLowerCase() !== asked.repo.toLowerCase() ? `${typed.trim()} is an issue of ${asked.repo}, and the issues read here are of ${of}.` : "");
  }
  if (list.state !== "listed") return said("");
  if (typed.trim() === "") return said(listedIssues(list).length === 0 ? "The repository has no open issue. Type the number of a closed one." : "");
  const search = typedSearch(typed, searches);
  if (rows.length > 0 || search === null) return said("");
  if (unknown) return said(`No listed issue matches "${search.words}". Type a number for another. ${SEARCH_OLDER_SAYS}`);
  if (search.search?.state === "refused") return said(search.search.says);
  return said(search.search?.state === "found" ? `No open issue matches "${search.words}". Type a number for another.` : "");
}

/** What a key in the "Issue" field does (`issueKey`): open the list, move its highlight to a row or to none, pick a row in place of the pick, add a row to the pick, or close the list. */
export type IssueKeyAct = { act: "open" } | { act: "move"; to: number | null } | { act: "pick"; at: number } | { act: "add"; at: number } | { act: "close" };

/** What a key in the field does: where the list is closed, ↓ opens it, and every other key is the dialog's, so Return presses "Create" and Escape closes the form. While it is open, ↓ and ↑ move the highlight among `count` rows from `active`, the highlighted row or null for none, Return picks the highlighted row in place of the pick, ⌘Return (`command`) adds it to the pick, and either closes the list where no row is highlighted, and Escape closes the list. Null for a key the field leaves to the dialog. */
export function issueKey(key: string, open: boolean, count: number, active: number | null, command = false): IssueKeyAct | null {
  if (!open) return key === "ArrowDown" ? { act: "open" } : null;
  if (key === "ArrowDown") return { act: "move", to: count === 0 ? null : active === null ? 0 : Math.min(active + 1, count - 1) };
  if (key === "ArrowUp") return { act: "move", to: count === 0 ? null : active === null ? count - 1 : Math.max(active - 1, 0) };
  if (key === "Enter") return active !== null && active < count ? { act: command ? "add" : "pick", at: active } : { act: "close" };
  if (key === "Escape") return { act: "close" };
  return null;
}

/** The issues picked once the person picked `row`: `row` alone in place of the pick, or, where `add` says ⌘ was held, the pick with `row` after it, which an issue already picked does not join twice. */
export function issuePick(picked: readonly IssueRow[], row: IssueRow, add: boolean): IssueRow[] {
  if (!add) return [row];
  return picked.some(({ number }) => number === row.number) ? [...picked] : [...picked, row];
}

/** The option of the form's "Open" that hands one issue over with no pane, its value, which names no kind of pane, its words, and the hint under the field while it is chosen. */
export const HAND_OVER_OPTION = { value: "nothing", label: "Nothing: Owlery builds it", hint: "Owlery designs, builds and reviews the work while you are away, and asks its questions once." } as const;

/**
 * What the "New work item" form shows for `count` issues picked, with `open`
 * the value "Open" holds and `route` the route "Route" holds, null where the
 * field does not stand: with two or more, `several`, under which "Open" is
 * hidden; with exactly one, on any route but direct, which the daemon refuses
 * an issue on, `offers`, under which "Open" offers `HAND_OVER_OPTION`; and
 * `handsOver` with two or more, or with one where "Open" holds that option,
 * under which "Name" and "Branch" are hidden, since each work item takes its
 * issue's title and a branch Owlery makes from it and the creation opens no
 * pane. It also gives the words of the form's main button.
 */
export function pickedForm(count: number, open: string | null = null, route: RouteName | null = null): { several: boolean; offers: boolean; handsOver: boolean; create: string } {
  if (count > 1) return { several: true, offers: false, handsOver: true, create: `Create ${String(count)} work items` };
  const offers = count === 1 && route !== "direct";
  return { several: false, offers, handsOver: offers && open === HAND_OVER_OPTION.value, create: "Create" };
}

/** The row highlighted once the text typed changed: the first, where something is typed and a row matches, so Return picks it, and none for an empty field, where ↓ highlights the first. */
export function issueActive(typed: string, count: number): number | null {
  return typed.trim() !== "" && count > 0 ? 0 : null;
}

/** What the form says where Create is pressed before it shows the plan of the repository field's text. */
export const PLAN_AWAITED = "Wait until the form shows what this folder's work item gets, its setup among it.";

/**
 * The setup command the form shows for the repository field's text, whole,
 * which a creation carries so the daemon runs no other: the plan's, or none
 * where the daemon refused the plan. Nothing while the form holds no answer
 * for the field's text, as after a key in it and before the plan answers,
 * and the form then creates nothing.
 */
export function shownSetup(plan: FormPlan | null, repo: string): { setupCommand: string | null } | null {
  const shown = planOf(plan, repo);
  if (shown === null) return null;
  return { setupCommand: "error" in shown ? null : shown.setupCommand };
}

/** A base a person chose in the form's menu, and the repository field's text it was chosen under. */
export interface BaseChoice {
  repo: string;
  base: string;
}

/**
 * The form's menu of the branches a work item can start from: the default
 * base `first`, then the `local` branches and the `remote` ones without it,
 * and the `value` chosen. The value is the person's choice while the
 * repository field's text is the one it was made under and the plan lists it,
 * and otherwise the default base, or the first base listed where the
 * repository has none. The menu holds nothing, and its value is null, where
 * the form holds no answer for the repository field's text or the answer
 * lists no base.
 */
export function baseMenu(plan: FormPlan | null, choice: BaseChoice | null, repo: string): { first: string | null; local: string[]; remote: string[]; value: string | null } {
  const shown = planOf(plan, repo);
  if (shown === null || "error" in shown) return { first: null, local: [], remote: [], value: null };
  const first = shown.defaultBase;
  const local = shown.localBases.filter((base) => base !== first);
  const remote = shown.remoteBases.filter((base) => base !== first);
  const listed = [...(first === null ? [] : [first]), ...local, ...remote];
  const kept = choice !== null && choice.repo === shown.repo && listed.includes(choice.base) ? choice.base : null;
  return { first, local, remote, value: kept ?? listed[0] ?? null };
}

/**
 * What the "New work item" form holds of the fetch of one base it asked the
 * daemon for: `awaited` until an answer comes, then what a `baseFetched`
 * carries, or the error the daemon refused the request with.
 */
export type BaseAnswer = "awaited" | BaseFetch | { error: string };

/** How long, in milliseconds, the form says that it fetches a base with no answer: the daemon's own limit for a fetch and two seconds more. A daemon of a build before the fetch never answers, and against it `answerWaits` ends the request first, after `ANSWER_WAIT_MS`. */
export const BASE_ANSWER_MS = BASE_FETCH_MS + 2_000;

/** The name the form keeps the fetch of a base under: the repository field's text without the spaces around it, and the base. No branch's name holds a line break. */
export function baseKey(repo: string, base: string): string {
  return `${repo.trim()}\n${base}`;
}

/**
 * Whether the form asks the daemon to fetch `base`, the value its menu
 * holds: where the plan it holds for the repository field's text lists the
 * base among the remotes' branches and not among the local ones, which the
 * daemon reads first, and `asked`, the keys of the bases asked for since the
 * form opened, does not hold it. Never under `only`, the choice "Register
 * the repository only", which starts no work item.
 */
export function asksFetch(plan: FormPlan | null, base: string | null, repo: string, only: boolean, asked: { has(key: string): boolean }): boolean {
  const shown = planOf(plan, repo);
  if (only || base === null || shown === null || "error" in shown) return false;
  return shown.remoteBases.includes(base) && !shown.localBases.includes(base) && !asked.has(baseKey(repo, base));
}

/** What the form's "Route" and "When it is done" fields show and send (`routeFields`). */
export interface RouteFields {
  /** Whether the two fields stand: not where the form registers a repository alone, not before the plan of the repository field's text answers, and not where the plan says the repository is not on the owl chain. */
  shown: boolean;
  route: RouteName;
  routeHint: string;
  /** Whether "When it is done" stands: not for the direct route. */
  destinationShown: boolean;
  destinations: { value: DestinationChoice; label: string }[];
  destination: DestinationChoice | null;
  destinationHint: string;
}

/**
 * The form's "Route" and "When it is done", from the route and the
 * destination the fields hold and the base the menu holds (`baseMenu`).
 * "When it is done" offers "Open the pull request", which it holds when the
 * form opens, "Stop at the branch", and "Merge into <base>" where the base,
 * without a remote's name, is not the default branch and matches none of the
 * patterns of the branches the person merges (`shared/protocol.ts#mergesInto`),
 * the base named without the remote's name, as GitHub names the branch the
 * pull request merges into. The merge's hint names the default branch first
 * among the branches the person merges, whatever the patterns hold. Under the
 * review alone it offers "Stop at the branch" alone, and
 * under the direct route it does not stand. A destination the field no
 * longer offers gives way to the first one offered.
 */
export function routeFields(plan: FormPlan | null, repo: string, only: boolean, route: RouteName, destination: DestinationChoice | null, base: string | null): RouteFields {
  const shown = planOf(plan, repo);
  const answered = shown !== null && !("error" in shown) ? shown : null;
  const routeHint = ROUTE_OPTIONS.find((option) => option.value === route)?.hint ?? "";
  const remote = answered !== null && base !== null && answered.remoteBases.includes(base) && !answered.localBases.includes(base);
  const into = base === null ? null : remote ? localOf(base) : base;
  const merges = answered !== null && base !== null && mergesInto(base, remote, answered.personMerges, answered.defaultBranch);
  const destinations: RouteFields["destinations"] =
    route === "direct" ? [] : route === "review" ? [{ value: "stop", label: DESTINATION_LABELS.stop }] : [{ value: "pull-request", label: DESTINATION_LABELS["pull-request"] }, { value: "stop", label: DESTINATION_LABELS.stop }, ...(merges ? [{ value: "merge" as const, label: `Merge into ${into ?? ""}` }] : [])];
  const chosen = destinations.find((offered) => offered.value === destination)?.value ?? destinations[0]?.value ?? null;
  const hints: Record<DestinationChoice, string> = {
    "pull-request": "Owlery opens the pull request once the inspection is cleared.",
    stop: "The branch stays where the chain leaves it.",
    merge: `Owlery merges the pull request into ${into ?? ""} once its inspection is cleared at its head and every check has passed. It never merges into a branch you merge: ${[DEFAULT_BRANCH_PATTERN, ...(answered?.personMerges ?? PERSON_MERGES_DEFAULT).filter((pattern) => pattern !== DEFAULT_BRANCH_PATTERN)].map((pattern) => (pattern === DEFAULT_BRANCH_PATTERN ? (answered?.defaultBranch ?? "the default branch") : pattern)).join(", ")}.`,
  };
  return { shown: !only && answered !== null && answered.owl, route, routeHint, destinationShown: route !== "direct", destinations, destination: chosen, destinationHint: chosen === null ? "" : hints[chosen] };
}

/** What a creation sends of the two fields: the route and the destination where they stand, and nothing where they do not, so the work item stores no route. */
export function routeOf(fields: RouteFields): RouteChoice | undefined {
  return fields.shown ? { route: fields.route, destination: fields.route === "direct" ? null : fields.destination } : undefined;
}

/** What the route dialog of a work item says in place of its fields where the plan of the work item's repository says the repository is not on the Owl Chain. */
export const ROUTE_NOT_ON_CHAIN = "This repository is not on the Owl Chain, so its work items have no route.";

/** What the route dialog adds to the hint of "Direct, no records": a pane opened before the change names the old route to its session, which its start reads before the daemon's store. */
export const DIRECT_PANES_SAYS = "Panes opened before the change carry the Owl Chain until you close them.";

/**
 * The route and the destination the route dialog of a work item opens on:
 * "Whole Owl Chain" with "Open the pull request" for a routing's direct
 * that carries a destination, and so keeps its records, which the dialog's
 * "Route" does not offer, whether the orchestrator judged it or the
 * routing was written so, and for a work item that carries no route;
 * otherwise "Leave it to the orchestrator" where the route was left to the
 * orchestrator (`WorkItemRoute.left`), judged or not; and otherwise the
 * work item's route and destination. A destination "When it is done" does
 * not offer gives way to the first one it offers (`routeFields`).
 */
export function routeOpening(route: WorkItemRoute | null | undefined): { route: RouteName; destination: DestinationChoice } {
  if (!route || (route.route === "direct" && route.destination !== null)) return { route: "whole", destination: "pull-request" };
  const destination = route.destination ?? "pull-request";
  return { route: route.left != null ? "left" : route.route, destination };
}

/** What the route dialog of a work item shows (`routeDialog`): the form's two fields, and the sentence that stands in their place. */
export interface RouteDialog extends RouteFields {
  /** `ROUTE_NOT_ON_CHAIN` where the plan says the repository is not on the Owl Chain, and nothing otherwise. */
  says: string;
}

/**
 * The route dialog of a work item: the form's "Route" and "When it is done"
 * (`routeFields`) for the work item's repository, `repo`, from the plan the
 * dialog asked for it, and for the work item's stored base, with the
 * dialog's choices of the route and the destination. Under "Direct, no
 * records" the route's hint ends with `DIRECT_PANES_SAYS`. Where the plan
 * says the repository is not on the Owl Chain the dialog holds no field and
 * says so, and before the plan answers, and where it was refused, it holds
 * no field and says nothing.
 */
export function routeDialog(plan: FormPlan | null, repo: string, route: RouteName, destination: DestinationChoice | null, base: string | null): RouteDialog {
  const fields = routeFields(plan, repo, false, route, destination, base);
  const shown = planOf(plan, repo);
  const offChain = shown !== null && !("error" in shown) && !shown.owl;
  return { ...fields, routeHint: route === "direct" ? `${fields.routeHint} ${DIRECT_PANES_SAYS}` : fields.routeHint, says: offChain ? ROUTE_NOT_ON_CHAIN : "" };
}

/**
 * What the form says under its menu "Starts from" of `base`, the menu's
 * value, from what it holds of that base's fetch: that the branch is being
 * fetched, the commit the remote's branch is at, or why it could not be
 * fetched, the commit it starts at and how long the clone has held that
 * commit, which is not how long ago the clone last fetched. A refusal is said
 * in its own words. Nothing for a local base, for a base no fetch was asked
 * of or answered for, and with no base in the menu.
 */
export function baseSays(base: string | null, answer: BaseAnswer | null | undefined, now: number): string {
  if (base === null || answer == null) return "";
  if (answer === "awaited") return `Fetching ${base}…`;
  if ("error" in answer) return answer.error;
  const commit = answer.commit.slice(0, 7);
  if (answer.fetch === "fetched") return `Fetched: ${base} is at ${commit}.`;
  if (answer.fetch === "none") return "";
  const held = answer.since === null ? "" : `, which the clone has held for ${ageOf(answer.since, now)}`;
  return `${base} could not be fetched (${String(answer.failure)}). It starts as last fetched, at ${commit}${held}.`;
}

/** What the window's status line says once a creation is answered whose base's fetch was answered after the person pressed Create: `baseSays`'s sentence of a branch that could not be fetched, and nothing of any other answer. */
export function lateSays(base: string, answer: BaseAnswer | null, now: number): string {
  return answer !== null && answer !== "awaited" && "fetch" in answer && answer.fetch === "kept" ? baseSays(base, answer, now) : "";
}

/** What the form holds of a base's fetch once `BASE_ANSWER_MS` has passed since it asked: nothing where no answer came, and the answer where one did. */
export function unanswered(answer: BaseAnswer | null): BaseAnswer | null {
  return answer === "awaited" ? null : answer;
}
