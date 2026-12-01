// What the window says and sends, apart from the page that shows it, so the
// cases can read it without a browser. The kinds of pane, with their labels,
// are the daemon's list from `ready`: nothing here names one.
import { KEEP_AWAKE_CHOICES } from "../shared/keep-awake";
import { agentsSays, CAP_NAMES, capRefusal, heavyRanSays, heavySays, PANES_WITHOUT_CAP, panesSays, planWarning, readingSays, SCROLLBACK_WITHOUT_DAEMON, scrollbackSays, worktreesSays } from "../shared/machine";
import { type Account, type AccountLimit, type AccountRefresh, accountFor, BASE_FETCH_MS, type BaseFetch, type Cap, type HeadlessInfo, type HeavyPlace, type HeavyRan, type KeepAwake, type KeepAwakeChoice, type Machine, type PaneKind, type PaneKindInfo, type PlanDisk, type RecordsPlan, type Repository, ROOT, type RouteChoice, type RouteName, type DestinationChoice, DEFAULT_BRANCH_PATTERN, mergesInto, PERSON_MERGES_DEFAULT, type ListedIssue, type SessionInfo, SYSTEM_DEFAULT_ID, TAB_COLOURS, type TabColour, type WorkItem, type WorkItemRoute, ROUTE_OPTIONS, DESTINATION_LABELS } from "../shared/protocol";
import { costWords } from "../shared/inspection-sheet";
import { NOT_ANSWERED_SAYS } from "./view/connection";
import { type MenuEntry, type MenuItem, type MenuRowItem } from "./view/menus";
import { sessionName } from "./view/removal";
import { recordsOf } from "./view/repository";
import { ageOf } from "./view/words";
import { chainOf } from "./view/work-item";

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
/** Whether a headless session runs for whoever would end it, or names the account it runs under: one that works, and one that waits for the machine, which starts once a place frees. */
function headlessRuns(session: HeadlessInfo): boolean {
  return session.state === "working" || session.state === "queued";
}

/** How many sessions go before the first of a work item's sessions that wait for the machine, in the daemon's queue, or null where none of them waits and against a daemon that keeps no cap. */
export function queuedAhead(workItemId: number, headless: readonly HeadlessInfo[], machine: Machine | null): number | null {
  const at = machine?.agents.queue.findIndex((id) => headless.some((info) => info.id === id && info.workItemId === workItemId)) ?? -1;
  return at < 0 ? null : at;
}

/**
 * How many go before a work item's wait for the machine, or null where none
 * of it waits: a session of it that waits for the cap on agents
 * (`queuedAhead`), and a heavy command of its worktree that waits for its
 * turn (`WorkItem.machineWait`). Where both wait, the one that began to wait
 * first is the line's, and a session the daemon gave no time of its wait is
 * taken as the first.
 */
export function machineAhead(workItem: WorkItem, headless: readonly HeadlessInfo[], machine: Machine | null): number | null {
  const session = queuedAhead(workItem.id, headless, machine);
  const heavy = workItem.machineWait ?? null;
  if (heavy === null) return session;
  if (session === null) return heavy.ahead;
  const first = machine?.agents.queue.find((id) => headless.some((info) => info.id === id && info.workItemId === workItem.id));
  const since = headless.find((info) => info.id === first)?.queuedAt ?? Number.NEGATIVE_INFINITY;
  return since <= heavy.since ? session : heavy.ahead;
}

/** Why a heavy command that waits stands where it does in the queue, in the words of the Machine dialog. */
const HEAVY_PLACE_SAYS: Record<HeavyPlace, string> = { gate: "one step from its inspection", review: "under review", build: "still being built", outside: "in no work item" };

/**
 * The heavy commands that run and wait, as the Machine dialog lists them
 * under the limit on heavy commands, in the queue's order: each by its work
 * item's title, or the last part of its folder where no work item the
 * window holds runs there, and on the line under it whether it runs or
 * waits, the command's name, the reason for the place of one that waits,
 * and how long it has run or waited. Nothing against a daemon that sent no
 * `machine`.
 */
export function heavyQueue(machine: Machine | null, workItems: readonly WorkItem[], now: number): { title: string; detail: string }[] {
  return (machine?.heavy.queue ?? []).map(({ workItemId, folder, name, place, state, since }) => {
    const title = workItems.find((workItem) => workItem.id === workItemId)?.title ?? folder.split("/").filter(Boolean).at(-1) ?? folder;
    const parts = [state === "running" ? "Running" : "Waiting", name, ...(state === "waiting" ? [HEAVY_PLACE_SAYS[place]] : []), ageOf(since, now)];
    return { title, detail: parts.join(" · ") };
  });
}

/** What each heavy command of each repository took, as the Machine dialog lists it: the repository's name and the command's, and on the line under them the runs, the longest, the most memory and the highest load. */
export function heavyRanRows(ran: readonly HeavyRan[]): { title: string; detail: string }[] {
  return ran.map((row) => ({ title: `${row.repoName} · ${row.name}`, detail: heavyRanSays(row, ageOf(0, row.longestMs)) }));
}

/** How many sessions go before the session of the stage a work item's running chain begins, in the daemon's queue, or null where that session does not wait for the machine, where the chain does not run, and against a daemon that keeps no cap. A session of the work item that no stage of its chain names counts for nothing here. */
export function stageAhead(workItem: WorkItem, machine: Machine | null): number | null {
  const chain = chainOf(workItem);
  const id = chain?.state === "running" ? chain.stages.at(-1)?.headlessId : undefined;
  const at = id === undefined || id === null ? -1 : (machine?.agents.queue.indexOf(id) ?? -1);
  return at < 0 ? null : at;
}

/** The sessions that wait for the machine, as the Machine dialog lists them under the agent row in the order they start: each by its work item's title and what it waits to run, by its stage's name (`sessionName`). A session the window holds no line of is listed by its number. */
export function machineQueue(machine: Machine | null, headless: readonly HeadlessInfo[], workItems: readonly WorkItem[]): { title: string; waits: string }[] {
  return (machine?.agents.queue ?? []).map((id) => {
    const info = headless.find((each) => each.id === id);
    const workItem = info ? workItems.find((item) => item.id === info.workItemId) : undefined;
    return { title: workItem?.title ?? "", waits: info ? sessionName(info, workItem) : `Session ${id}` };
  });
}

/**
 * What the control that chooses when the Mac is kept awake shows: the
 * daemon's choice, and the words that name it to a pointer. Nothing against
 * a daemon that sent no `keepAwake`, one of an earlier build or one that can
 * hold nothing, and the control is then hidden.
 */
export function keepAwakeControl(keepAwake: KeepAwake | null): { choice: KeepAwakeChoice; title: string } | null {
  if (!keepAwake) return null;
  return { choice: keepAwake.choice, title: `Keep awake: ${KEEP_AWAKE_CHOICES.find(({ value }) => value === keepAwake.choice)?.label ?? keepAwake.choice}` };
}

/** One cap's row of the Machine dialog: its name, the value its field shows, or null for an empty field, its proposal, or null where there is none, whether it follows its proposal, and the sentence that states the proposal. */
export interface CapRow {
  cap: Cap;
  label: string;
  value: number | null;
  proposed: number | null;
  isDefault: boolean;
  says: string;
}

/**
 * What the Machine dialog shows: what the daemon read of the machine, in one
 * sentence, and a row for each cap, whose field holds the value a person set or
 * else the proposal. The scrollback's row stands after the panes', and not
 * against a daemon of an earlier build, which sends no scrollback. Nothing
 * against a daemon that sent no `machine`, one of an earlier build or one
 * given no reader, and the Machine button is then hidden.
 */
export function machineDialog(machine: Machine | null): { reading: string; rows: CapRow[] } | null {
  if (!machine) return null;
  const { reading, agents, worktrees, panes, heavy, scrollback } = machine;
  const row = (cap: Cap, set: number | null, proposed: number | null, says: string): CapRow => ({ cap, label: CAP_NAMES[cap].label, value: set ?? proposed, proposed, isDefault: set === null, says });
  return {
    reading: readingSays(reading),
    rows: [
      row("agents", agents.set, agents.proposed, agentsSays(reading, agents)),
      row("worktrees", worktrees.set, worktrees.proposed, worktreesSays(reading, worktrees)),
      row("panes", panes.set, panes.proposed, panesSays(reading, panes.proposed)),
      ...(scrollback === undefined ? [] : [row("scrollback", scrollback.set, scrollback.proposed, scrollbackSays())]),
      row("heavyCommands", heavy.set, heavy.proposed, heavySays(heavy)),
    ],
  };
}

/**
 * What a Save of the Machine dialog sends, from its rows as they were drawn
 * and each field as the person left it: the text in the field, and whether
 * "Use the default" was pressed since. A row that already follows its
 * proposal sends nothing while its field still shows the proposal, so the
 * cap keeps following it. A row a person set returns to its proposal, as
 * null, where "Use the default" was pressed or its field emptied. A value
 * that is no whole number from 1, or over the row's most, the limit on heavy
 * commands over the machine's `cores`, is refused here in the daemon's own
 * sentence, and nothing is sent.
 */
export function capChanges(rows: readonly CapRow[], fields: Readonly<Record<Cap, { text: string; toDefault: boolean }>>, cores?: number): { caps: Partial<Record<Cap, number | null>> } | { refusal: string } {
  const caps: Partial<Record<Cap, number | null>> = {};
  for (const row of rows) {
    const field = fields[row.cap];
    const text = field.text.trim();
    if (field.toDefault || text === "") {
      if (!row.isDefault) caps[row.cap] = null;
      continue;
    }
    const value = /^\d+$/.test(text) ? Number(text) : text;
    const refusal = capRefusal(row.cap, value, cores);
    if (refusal !== null) return { refusal };
    if (value !== row.value) caps[row.cap] = value as number;
  }
  return { caps };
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

/** Whether a repository lacks a part of the records place a setup would write: its root or its check's workflow. A registration of such a repository opens the dialog of the records place. */
export function lacksRecords(repository: Repository): boolean {
  const records = recordsOf(repository);
  return records !== null && (records.root === null || records.check === null);
}

/**
 * The repository a registration of `folder` was answered for, given the
 * repositories the window held when the answer arrived and the ones it holds
 * now: the one the lists gained, and where they gained none, the repository
 * whose folder is the one typed. None otherwise: a folder inside a
 * repository names it only to the daemon, which may read another
 * repository there than the one the lists hold above it.
 */
export function registered(folder: string, before: readonly Repository[], now: readonly Repository[]): Repository | undefined {
  const gained = now.filter((repository) => !before.some((known) => known.id === repository.id));
  if (gained.length === 1) return gained[0];
  const typed = folder.replace(/\/+$/, "");
  return now.find((repository) => repository.folder === typed);
}

/** What the daemon answered a plan of the records place with: the plan, or the error it refused the plan with. */
export type RecordsPlanned = RecordsPlan | { error: string };

/** The words of the dialog of the records place, and the state of its field and of its buttons. */
export interface RecordsWords {
  head: string;
  /** What Owlery does in the repository and what is out of scope, said whatever the plan holds. */
  scope: string;
  /** Of a plan that moves the check: the version the workflow fetches the check at and the version the commit moves it to. Empty otherwise. */
  move: string;
  /** The branch and the subject of the commit a setup or a move makes, or empty where it makes none. */
  commit: string;
  /** Why the setup cannot run, or the daemon's refusal of the plan, or empty. */
  blocked: string;
  /** Each file of a plan that writes one: a file the setup writes with its whole text, and a file that stands with the sentence that it is kept. A move shows the workflow alone, with its whole text and the sentence that it is written over the committed file. */
  files: { path: string; text: string | null; says: string }[];
  /** Of a plan that moves the check: each work item whose records the daemon's readers refuse at its branch's head or did not read, by its title with its entry's sentence, under a head where any is named, and what those readers read, which leaves out the ones named as not read. Null for a plan that moves nothing. */
  unread: { head: string; items: { name: string; why: string }[]; says: string } | null;
  /** For a repository that holds every part: its root, its workflow and its broad gate command. */
  holds: string[];
  /** The field of the broad gate command: off where `config.json` stands, with the key's value. */
  gate: { shown: boolean; enabled: boolean; label: string; value: string; says: string };
  /** Of the workflow the plan names: how an administrator makes the inspection check required. Empty until a plan names one. */
  required: string;
  submit: { shown: boolean; enabled: boolean; label: string };
  cancel: string;
}

/** What the dialog of the records place says of the inspection check a workflow posts, by the workflow's path: it posts `inspection`, which an administrator makes required on GitHub. Nothing for no workflow. */
function requiredCheck(workflow: string | null): string {
  const unchanged = "Owlery changes no setting of the repository on GitHub.";
  if (workflow === null) return "";
  return `The workflow posts its verdict as the check \`inspection\` on each pull request's head commit. To hold a pull request until it is cleared, an administrator of the repository requires \`inspection\` on GitHub, in the repository's rules for the base branch, under the rule that requires status checks to pass. A pull request from a fork gets no \`inspection\` check, so a required one holds it until an administrator lets it through. ${unchanged}`;
}

/**
 * What the dialog of the records place says of a repository, given the plan
 * the daemon answered with, or null until it answers, the command the field
 * holds, and the command the plan was asked for. The scope's sentence
 * stands before anything is written, whatever the plan holds. A plan that
 * writes a file is shown whole, and the button that commits is on only
 * where the plan is of the command the field holds, is not blocked, and
 * writes no `config.json` with an empty command. A plan that writes none
 * and is not blocked is a repository that holds every part: the dialog
 * shows what it holds, and no button to commit. One that writes none and is
 * blocked is shown as a plan that writes a file is, with the refusal: the
 * repository has no folder for a root, git ignores where a work item's
 * records go below its root, something other than a folder stands there,
 * or its checkout does not hold a file of the place as its commit does.
 * Whichever the plan, the dialog says of the workflow it names, written or
 * kept, how an administrator makes the inspection check required on GitHub. A plan that moves
 * the check says the version the workflow fetches the check at and the one
 * the commit moves it to, shows the workflow alone with the text written
 * over the committed file, names each work item whose records the daemon's
 * readers refuse or did not read and what those readers read, hides the
 * field, and offers
 * "Move and commit", on where the plan is not blocked. A plan that moves
 * the records from a root in the earlier form says where they stand and
 * what the commit does with them, that an inspection cleared before the
 * move lapses at its commit, names each file that moves with the path
 * it moves to and whether it is rewritten, each file the commit removes and
 * the workflow it writes whole, says that a rule that requires the check
 * the removed workflow posted has to require `inspection`, hides the field, and offers "Move and
 * commit", on where the plan is not blocked.
 */
export function recordsDialog(repository: Repository, plan: RecordsPlanned | null, command: string, plannedFor: string | null): RecordsWords {
  const head = `Records and check: ${repository.name}`;
  const scope = "Owlery commits work records to this repository. A repository that cannot keep work records in its tree is out of scope for Owlery.";
  const label = "Broad gate command";
  const off = { shown: true, enabled: false, label: "Set up and commit" };
  const unplanned = { head, scope, move: "", commit: "", files: [], unread: null, holds: [], gate: { shown: false, enabled: false, label, value: "", says: "" }, required: "", cancel: "Not now" };
  if (plan === null) return { ...unplanned, blocked: "", submit: off };
  if ("error" in plan) return { ...unplanned, blocked: plan.error, submit: off };
  const held = recordsOf(repository);
  const config = plan.files.find((file) => file.path.endsWith("/config.json"));
  const required = requiredCheck(plan.files.find((file) => file.path.startsWith(".github/workflows/"))?.path ?? null);
  // The key's place and its value, as the daemon last read them.
  const kept = config === undefined ? "" : held?.broadGate == null ? `No \`Broad gate\` key in \`${config.path}\`.` : `Kept in \`${config.path}\`, under \`Broad gate\`.`;
  const migration = plan.migration ?? null;
  if (migration !== null) {
    const { from, moves, removes } = migration;
    const commit = plan.blocked === null && plan.branch !== null ? `This makes one commit on \`${plan.branch}\`: \`${plan.subject}\`. Nothing is pushed.` : "";
    return {
      ...unplanned,
      move: `The work records of this repository stand in \`${from}/\`, in the earlier form of the records, which Owlery reads no record of and runs no chain on. The commit moves each file to \`${ROOT}/\`, with its records rewritten in IADD's forms and every other line as it stands. It rewrites no earlier commit. An inspection cleared before the move lapses at the move's commit, since the move changes paths outside each work item's closing records, and a work item inspected on the move's commit is cleared. A repository whose rules require the check the removed workflow posted requires a check no workflow posts once this commit lands: an administrator requires \`inspection\` in its place.`,
      commit,
      blocked: plan.blocked ?? "",
      files: [
        ...moves.map((move) => ({ path: move.from, text: null, says: move.rewritten ? `\`${move.from}\` moves to \`${move.to}\`, rewritten in IADD's forms.` : `\`${move.from}\` moves to \`${move.to}\` as it stands.` })),
        ...removes.map((path) => ({ path, text: null, says: `The commit removes \`${path}\`.` })),
        ...plan.files.filter((file) => file.text !== null).map((file) => ({ ...file, says: "The commit writes this file whole." })),
      ],
      // Owlery's workflow stands once the move is committed, written by it or kept.
      required: requiredCheck(".github/workflows/owlery-inspection.yml"),
      submit: { shown: true, enabled: plan.blocked === null && plannedFor === command, label: "Move and commit" },
    };
  }
  if (plan.blocked === null && plan.files.every((file) => file.text === null)) {
    const [readme, , workflow] = plan.files;
    const gate = config === undefined || held?.broadGate == null ? kept : `Broad gate: \`${held.broadGate}\`, kept in \`${config.path}\` under \`Broad gate\``;
    return {
      ...unplanned,
      blocked: "",
      required,
      holds: [`Records: \`${readme?.path.replace(/README\.md$/, "") ?? ""}\``, `Check: \`${workflow?.path ?? ""}\``, gate],
      submit: { ...off, shown: false },
      cancel: "Close",
    };
  }
  const commit = plan.blocked === null && plan.branch !== null ? `This makes one commit on \`${plan.branch}\`: \`${plan.subject}\`. Nothing is pushed.` : "";
  const move = plan.move ?? null;
  if (move !== null) {
    // The one file a move writes is the workflow, over the committed one; the files it keeps are not shown.
    const moved = plan.files.filter((file) => file.text !== null);
    const named = (plan.unread ?? []).map(({ title, why }) => ({ name: title, why }));
    const readers = "with the readers that cases hold to the check's answers. It read none of the check's other arms.";
    const read = `Owlery read the round records, the broad gate's run and the inspection of each work item of this repository at its branch's head, ${readers}`;
    // An entry can be a work item that was not read, so where any is named the sentence leaves those out by their own words.
    const readBut = `Owlery read the round records, the broad gate's run and the inspection at its branch's head of each work item of this repository but those named here as not read, ${readers}`;
    return {
      ...unplanned,
      move: `\`${moved[0]?.path ?? ""}\` fetches the pull request check of Owlery ${move.from}, older than this app. The commit moves it to Owlery ${move.to}.`,
      commit,
      blocked: plan.blocked ?? "",
      files: moved.map((file) => ({ ...file, says: `The commit writes this text over the committed \`${file.path}\`, whole.` })),
      unread:
        named.length > 0
          ? { head: "Work items whose records Owlery's readers refuse or did not read", items: named, says: `${readBut} Once the check moves, it may refuse the pull requests of the work items named.` }
          : { head: "", items: [], says: `${read} They refuse no work item's records, and the moved check may still refuse a pull request through another arm.` },
      required,
      submit: { shown: true, enabled: plan.blocked === null && plannedFor === command, label: "Move and commit" },
    };
  }
  const writesConfig = config !== undefined && config.text !== null;
  const proposed = writesConfig && plan.proposedBroadGate !== null && command === plan.proposedBroadGate;
  return {
    head,
    scope,
    move: "",
    commit,
    blocked: plan.blocked ?? "",
    files: plan.files.map((file) => ({ ...file, says: file.text === null ? `\`${file.path}\` stands and is kept.` : "" })),
    unread: null,
    holds: [],
    gate: {
      shown: config !== undefined,
      enabled: writesConfig,
      label,
      value: writesConfig ? command : (held?.broadGate ?? ""),
      says: writesConfig ? `Kept in \`${config.path}\`, under \`Broad gate\`.${proposed ? " Owlery read this command from the repository's `package.json`: change it where the repository's whole check is another." : ""}` : kept,
    },
    required,
    submit: { ...off, enabled: plan.blocked === null && plannedFor === command && (!writesConfig || command.trim() !== "") },
    cancel: "Not now",
  };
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

/** The button a repository's row holds before its "+" where its main checkout holds a root in the earlier form, `root`, and no records root: its words, and what it says to a pointer and to a screen reader. A press opens the dialog of the records place, which shows the commit that moves the records. */
export function earlierButton(repositoryName: string, root: string): { label: string; says: string } {
  return { label: "Records in the earlier form", says: `The work records of ${repositoryName} stand in \`${root}/\`, in the earlier form of the records, which Owlery reads no record of and runs no chain on. Open to read the commit that moves them to IADD's forms.` };
}

/** The button a repository's row holds before its "+" where its pull request check is of an older Owlery than the app: its words, and what it says to a pointer and to a screen reader. A press opens the dialog of the records place, which shows the commit that moves the check. */
export function checkButton(repositoryName: string, version: string): { label: string; says: string } {
  return { label: `Check ${version}`, says: `The pull request check of ${repositoryName} is Owlery ${version}'s, older than this app. Open to read the commit that moves it.` };
}

/** What the daemon answered a rename's plan with: what a `renamePlan` carries, or the error it refused the plan with. */
export type RenamePlanned = { branch: string | null; blocked: string | null } | { error: string };

/**
 * The rename dialog's choice "Rename the branch too", given the plan the
 * dialog holds for the name typed, or null until the daemon has answered,
 * and whether the work item has a branch: whether the person can take the
 * choice, whether it stands taken and cannot be taken back (`makes`), and
 * what the dialog says under it. For a work item with a branch it says the
 * branch the rename gives, or why the branch keeps its name. For one with no
 * branch yet, the rename makes its branch (../shared/protocol, `renameWorkItem`), so
 * the choice stands taken where the plan names the branch it makes, and it
 * says why none can be made where the plan is blocked.
 */
export function renameChoice(plan: RenamePlanned | null, branched: boolean): { enabled: boolean; makes: boolean; says: string } {
  if (plan === null) return { enabled: false, makes: false, says: "" };
  if ("error" in plan) return { enabled: false, makes: false, says: plan.error };
  if (plan.blocked !== null || plan.branch === null) return { enabled: false, makes: false, says: plan.blocked ?? "" };
  if (!branched) return { enabled: false, makes: true, says: `The rename makes the branch ${plan.branch}.` };
  return { enabled: true, makes: false, says: `The branch becomes ${plan.branch}.` };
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

/** A local branch a worktree of the repository has checked out, and that worktree's folder, as a `workItemPlan` names it. */
export interface HeldBranch {
  branch: string;
  folder: string;
}

/** What the daemon answered a plan with: what a `workItemPlan` carries, its `disk` null where it sent none, its `held` null where it sent none, as a daemon of an earlier build, which cuts the plan's branch at the creation, and `owl`, `defaultBranch` and `personMerges` false, null and `PERSON_MERGES_DEFAULT` where it sent none; or the error it refused the plan with. */
export type PlanAnswered = { branch: string; worktree: string; localBases: string[]; remoteBases: string[]; held: HeldBranch[] | null; defaultBase: string | null; setupCommand: string | null; includes: boolean; disk: PlanDisk | null; owl: boolean; defaultBranch: string | null; personMerges: string[] } | { error: string };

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

/**
 * The settings dialog's menu of the bases a repository's new work items can
 * start from: the `local` branches and the `remote` ones, whole, as the plan
 * the dialog asked for lists them, and the `value` chosen, the base the
 * repository has, or an empty string for the first choice, the repository's
 * default branch. A base the repository has and the plan does not list
 * stands among the local ones, so the menu shows the choice the daemon
 * keeps. It stands alone until the daemon answers, and where it refuses.
 */
export function settingsBases(plan: PlanAnswered | null, chosen: string | null): { local: string[]; remote: string[]; value: string } {
  const listed = plan !== null && !("error" in plan) ? { local: plan.localBases, remote: plan.remoteBases } : { local: [], remote: [] };
  const known = chosen === null || listed.local.includes(chosen) || listed.remote.includes(chosen);
  return { local: known ? [...listed.local] : [...listed.local, chosen], remote: [...listed.remote], value: chosen ?? "" };
}

/**
 * What the settings dialog sends for a repository: the name where it is
 * another than the one a person gave, null for an empty one, and the base
 * where the menu's value is another than the repository's, null for the
 * first choice, and the account where the menu's value, an account's id, is another than the one
 * set on the repository, null for the first choice, which leaves it to the
 * default, and the patterns of the branches the person merges where the
 * field's patterns (`mergePatterns`) are other than the repository's, null
 * for an empty field, which leaves the default branch alone. A field that
 * did not change is left out, and an object with none is nothing to send.
 */
export function settingsFields(repository: Repository, name: string, base: string, account: string = String(repository.accountId ?? ""), merges: string = mergesText(repository)): { name?: string | null; defaultBase?: string | null; accountId?: number | null; personMerges?: string[] | null } {
  const named = name.trim() || null;
  const chosen = base || null;
  const set = account === "" ? null : Number(account);
  const patterns = mergePatterns(merges);
  return {
    ...(named === repository.customName ? {} : { name: named }),
    ...(chosen === repository.defaultBase ? {} : { defaultBase: chosen }),
    ...(set === (repository.accountId ?? null) ? {} : { accountId: set }),
    ...(JSON.stringify(patterns) === JSON.stringify(repository.personMerges ?? null) ? {} : { personMerges: patterns }),
  };
}

/** The patterns of the branches the person merges as the settings field holds them: separated by commas or white space, the blank ones and one written twice left out, and null where none is left. */
export function mergePatterns(text: string): string[] | null {
  const patterns = [...new Set(text.split(/[\s,]+/u).filter((pattern) => pattern !== ""))];
  return patterns.length === 0 ? null : patterns;
}

/** What the settings field of the branches the person merges holds when the dialog opens: the repository's patterns with a comma and a space between them, and nothing where it holds none, so the field's placeholder names the default. */
export function mergesText(repository: Pick<Repository, "personMerges">): string {
  return (repository.personMerges ?? []).join(", ");
}

/** What the settings dialog says under the field of the branches the person merges: that the default branch is never merged into whatever the patterns hold (`shared/protocol.ts#mergesInto`), naming the one the plan gave where it gave one, how a pattern is written, and that the daemon refuses a pattern with the rest of a ruleset's syntax (`shared/protocol.ts#unreadPattern`). */
export function mergesHint(defaultBranch: string | null): string {
  return `Owlery never merges a pull request into the default branch${defaultBranch === null ? "," : `, ${defaultBranch},`} nor into a branch these patterns match. Write them as a GitHub ruleset does, with commas between them: * matches within one part of a name, ** across /, and ${DEFAULT_BRANCH_PATTERN} names the default branch. Owlery refuses a pattern with any other part of a ruleset's syntax, such as ? or ~ALL.`;
}

/** The accounts a daemon keeps and the id of the default one, as the window holds them. */
export interface HeldAccounts {
  accounts: Account[];
  defaultId: number;
  /** Whether the daemon refreshes an account's usage; no where absent. */
  refreshesUsage?: boolean;
}

/** The accounts and the default a `ready` or an `accounts` message carries, with whether the daemon refreshes usage, or null for a daemon of an earlier build, which sends no accounts: the window then shows no account control and no account's name. */
export function heldAccounts(message: { accounts?: Account[]; defaultAccountId?: number; refreshesUsage?: boolean }): HeldAccounts | null {
  if (message.accounts === undefined || message.defaultAccountId === undefined) return null;
  return { accounts: [...message.accounts], defaultId: message.defaultAccountId, refreshesUsage: message.refreshesUsage === true };
}

/** Whether the window offers a choice of account: only where the daemon keeps an account beside System default, since with System default alone there is nothing to choose. */
export function offersAccounts(held: HeldAccounts | null): boolean {
  return held !== null && held.accounts.some((account) => account.id !== SYSTEM_DEFAULT_ID);
}

/** The name of the account of `id`, or nothing where the window holds no account of it. */
export function accountName(held: HeldAccounts, id: number): string {
  return held.accounts.find((account) => account.id === id)?.name ?? "";
}

/** The account a repository gives its work items: the one set on it, else the default. */
function repositoryAccount(repository: Repository | undefined, held: HeldAccounts): number {
  return repository?.accountId ?? held.defaultId;
}

/**
 * The name a line of the inbox shows of a work item's account: the work
 * item's own where it differs from the one its repository gives, else the
 * first live pane's, or headless session's that works or waits for the
 * machine, of the work item whose
 * account differs from it, and nothing where every one is the repository's,
 * or where the window holds no accounts.
 */
export function lineAccount(workItem: WorkItem, repository: Repository | undefined, sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[], held: HeldAccounts | null): string {
  if (held === null) return "";
  const given = repositoryAccount(repository, held);
  const differs = (id: number | null | undefined): id is number => id !== null && id !== undefined && id !== given;
  if (differs(workItem.accountId)) return accountName(held, workItem.accountId);
  const running = [
    ...sessions.filter((session) => session.alive && session.workItemId === workItem.id).map((session) => session.accountId),
    ...headless.filter((session) => headlessRuns(session) && session.workItemId === workItem.id).map((session) => session.accountId),
  ].find(differs);
  return running === undefined ? "" : accountName(held, running);
}

/** The name a work item's view shows of the account its sessions take where they name none of their own (`accountFor`): its own, else its repository's, else the default. Nothing where the window holds no accounts. */
export function viewAccount(workItem: WorkItem, repository: Repository | undefined, held: HeldAccounts | null): string {
  if (held === null) return "";
  return accountName(held, accountFor(null, workItem, { accountId: repositoryAccount(repository, held) }, held.defaultId));
}

/** The name a pane's tab shows of the pane's account: the account it was launched under where that differs from the one its work item gives, and nothing for a pane launched under none, under the work item's, or where the window holds no accounts. */
export function tabAccount(session: SessionInfo, workItem: WorkItem, repository: Repository | undefined, held: HeldAccounts | null): string {
  if (held === null || session.accountId === null || session.accountId === undefined) return "";
  const given = accountFor(null, workItem, { accountId: repositoryAccount(repository, held) }, held.defaultId);
  return session.accountId === given ? "" : accountName(held, session.accountId);
}

/**
 * One row of the Accounts dialog: the account's id and name, its folder in
 * words, whether it is the default, whether it keeps its name and is never
 * removed, as System default does, its sign-in in words, and whether it
 * offers "Sign in", as an account with a folder does. System default's
 * sign-in is the person's own terminal's, so its row says nothing of it.
 * Then its usage: one line for each limit value its sessions handed over,
 * its last refresh in words, and whether it offers "Refresh usage".
 */
export interface AccountRow {
  id: number;
  name: string;
  folder: string;
  isDefault: boolean;
  fixed: boolean;
  signIn: string | null;
  offersSignIn: boolean;
  usage: string[];
  refreshed: string | null;
  offersRefresh: boolean;
}

/** What the Accounts dialog says beside "Refresh usage", before the press. */
export const REFRESH_SAYS = "A refresh starts one short Claude Code session under the account, and uses a little of its limit.";

/** A limit's name as the agent names it, in words where Owlery knows the name, and as the agent wrote it otherwise. */
function windowWords(window: string | null): string {
  if (window === null) return "Usage limit";
  return { five_hour: "5-hour limit", seven_day: "Weekly limit", seven_day_opus: "Weekly Opus limit", seven_day_sonnet: "Weekly Sonnet limit" }[window] ?? window;
}

/** One limit value in words, `now` being the window's clock: its name, each value the agent gave and no other, and how long ago it arrived. */
function limitWords(limit: AccountLimit, now: number): string {
  const said = [
    ...(limit.status === null ? [] : [{ ok: "within the limit", near: "near the limit", reached: "the limit is reached" }[limit.status]]),
    ...(limit.used === null ? [] : [`${String(Math.round(limit.used * 100))}% used`]),
    ...(limit.resetsAt === null ? [] : [limit.resetsAt > now ? `resets in ${ageOf(now, limit.resetsAt)}` : "its reset time has passed"]),
  ];
  return `${windowWords(limit.window)}: ${said.length === 0 ? "Claude Code gave no value" : said.join(", ")}, as of ${ageOf(limit.at, now)} ago`;
}

/** An account's last refresh in words, `now` being the window's clock: that it runs, or how it ended, whether Claude Code handed over a value, and the cost its turn reported. Nothing where none ran. */
function refreshWords(refresh: AccountRefresh | null, now: number): string | null {
  if (refresh === null) return null;
  if (refresh.state === "running") return "Refreshing the usage\u2026";
  const cost = refresh.usage === null || refresh.usage.costUsd === null ? "It reported no cost." : `It cost ${costWords(refresh.usage.costUsd)}${refresh.usage.converted ? ", converted at API prices and not charged" : ""}.`;
  if (refresh.error !== null) return `The refresh ${ageOf(refresh.at, now)} ago failed: ${refresh.error} ${cost}`;
  return refresh.handed === 0 ? `The refresh ${ageOf(refresh.at, now)} ago ended, and Claude Code handed over no usage value. ${cost}` : `Refreshed ${ageOf(refresh.at, now)} ago. ${cost}`;
}

/** An account's sign-in in words, as the agent last gave it, `now` being the window's clock: whether a login stands, and the time until it ends where the agent named an end. Once that time is past the login may have ended, which the agent says when asked again. */
function signInWords(account: Account, now: number): string | null {
  if (account.folder === null) return null;
  if (account.signedIn === null) return "Sign-in not read yet";
  if (!account.signedIn) return "Not signed in";
  if (account.loginEndsAt === null) return "Signed in";
  return account.loginEndsAt > now ? `Signed in, the login ends in ${ageOf(now, account.loginEndsAt)}` : "Signed in, the login may have ended";
}

/**
 * The rows of the Accounts dialog, in the daemon's order, System default
 * first, `now` being the window's clock. "Refresh usage" stands where the
 * daemon refreshes usage, no refresh of the account runs, and none of the
 * `sessions` is a live pane under it nor any of `headless` a session under
 * it that works or waits for the machine, since a session hands over its
 * values itself once it runs.
 */
export function accountRows(held: HeldAccounts | null, now: number, sessions: readonly SessionInfo[] = [], headless: readonly HeadlessInfo[] = []): AccountRow[] {
  if (held === null) return [];
  const runs = (id: number): boolean => sessions.some((session) => session.alive && session.accountId === id) || headless.some((session) => headlessRuns(session) && session.accountId === id);
  return held.accounts.map((account) => ({
    id: account.id,
    name: account.name,
    folder: account.folder ?? "The folder your login shell gives Claude Code",
    isDefault: account.id === held.defaultId,
    fixed: account.id === SYSTEM_DEFAULT_ID,
    signIn: signInWords(account, now),
    offersSignIn: account.folder !== null,
    usage: account.limits.map((limit) => limitWords(limit, now)),
    refreshed: refreshWords(account.refresh, now),
    offersRefresh: held.refreshesUsage === true && account.refresh?.state !== "running" && !runs(account.id),
  }));
}

/**
 * What the Accounts dialog says before a removal of the account `id`: what
 * becomes of its folder, and each setting the removal clears, so the nearest
 * setting above takes over: a default that named it, each repository's, and
 * each work item's, the archived among them. Null for System default, which
 * is never removed, and for an id the window holds no account of.
 */
export function accountRemoval(held: HeldAccounts, id: number, repositories: readonly Repository[], workItems: readonly WorkItem[], archived: readonly WorkItem[]): { says: string; cleared: string[] } | null {
  const account = held.accounts.find((kept) => kept.id === id);
  if (account === undefined || account.folder === null) return null;
  const says = account.made ? `Remove "${account.name}"? Owlery signs its folder out with Claude Code and removes the folder.` : `Remove "${account.name}"? Its folder stays as it is: ${account.folder}`;
  return {
    says,
    cleared: [
      ...(held.defaultId === id ? ["The default goes back to System default."] : []),
      ...repositories.filter((repository) => repository.accountId === id).map((repository) => `The repository ${repository.name} goes back to the default.`),
      ...[...workItems, ...archived].filter((workItem) => workItem.accountId === id).map((workItem) => `The work item "${workItem.title}" goes back to its repository's account.`),
    ],
  };
}

/** The choices of a menu of accounts: a first one, of the value "", that leaves the account to the setting above, named `first` with the account `gives` it gives, then each account by its id, in the daemon's order. */
export function accountChoices(held: HeldAccounts, first: string, gives: number): { value: string; label: string }[] {
  return [{ value: "", label: `${first} (${accountName(held, gives)})` }, ...held.accounts.map((account) => ({ value: String(account.id), label: account.name }))];
}

/**
 * The menu of a button that opens a pane of `kind`, opened at a secondary
 * click: its first item opens the pane under the account `gives`, the one
 * the work item gives, named "The work item's" with that account's name, and an item for
 * each other account follows, in the daemon's order, below a rule. Each
 * opens that one pane under its account (`accountId`, null for the work
 * item's). None for a kind that takes no account, and none where no account
 * stands beside System default, as against a daemon of an earlier build.
 */
export function newPaneMenu(kind: PaneKindInfo | undefined, held: HeldAccounts | null, gives: number): MenuItem[] {
  if (held === null || !offersAccounts(held) || kind?.accounts !== true) return [];
  const others = held.accounts.filter((account) => account.id !== gives);
  return [
    { label: `The work item's (${accountName(held, gives)})`, description: "Open the pane under the account the work item gives", action: { do: "pane", accountId: null }, divides: false },
    ...others.map((account, index) => ({ label: account.name, description: `Open the pane under ${account.name}`, action: { do: "pane", accountId: account.id } as const, divides: index === 0 })),
  ];
}

/** The tooltip of a button that opens a pane: its own `hint`, and where the button has a menu of accounts (`newPaneMenu`), the sentence that says it is there. */
export function paneButtonTitle(hint: string | null, offersMenu: boolean): string {
  const menu = "Right-click to open it under another account";
  if (!offersMenu) return hint ?? "";
  return hint === null ? menu : `${hint}. ${menu}`;
}

/**
 * What the window offers before the account of a running pane changes, the
 * pane's `label` naming it: the heading, the sentence that says what the
 * change does, a turn under way cut among it, and each account the pane can
 * change to, in the daemon's order: each but its own whose conversations
 * (`Account.conversations`) are the pane's account's and not null. Nothing
 * for a pane whose kind resumes no conversation, as a shell's, or is launched
 * under no account, for a sign-in pane, a pane whose process ended, a pane of
 * a daemon of an earlier build, which names no account, and where no account
 * keeps the pane's conversations, System default alone among them.
 */
export function paneAccountChange(session: SessionInfo, label: string, paneKinds: readonly PaneKindInfo[], held: HeldAccounts | null): { heading: string; says: string; choices: { value: string; label: string }[] } | null {
  const kind = paneKinds.find((offered) => offered.kind === session.kind);
  if (held === null || !offersAccounts(held) || kind?.continues !== true || kind.accounts !== true) return null;
  // A sign-in pane is a shell, so its kind offers it nothing.
  if (!session.alive || session.accountId === null || session.accountId === undefined) return null;
  // Only an account that keeps the pane's conversations can resume it, and the daemon refuses every other.
  const kept = held.accounts.find((account) => account.id === session.accountId)?.conversations ?? null;
  const choices = kept === null ? [] : held.accounts.filter((account) => account.id !== session.accountId && account.conversations === kept);
  if (choices.length === 0) return null;
  return {
    heading: `Change the account of ${label}`,
    says: "Owlery ends the pane's process and resumes its conversation under the account you choose. A turn under way is cut.",
    choices: choices.map((account) => ({ value: String(account.id), label: account.name })),
  };
}
