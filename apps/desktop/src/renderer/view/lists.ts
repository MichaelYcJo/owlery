// The lists, apart from the page that draws them: the sidebar's tree of
// repositories and the ones it hides, the pinned work items first, the
// archived work items and the history's lines, the filter and the search
// with the places a search marks, what a list says where it has no line, and
// the keys of a list and of every screen. Like every module of this folder,
// it draws nothing.
import type { Repository } from "../../shared/protocol-repository";
import type { PaneKindInfo, SessionInfo } from "../../shared/protocol-sessions";
import type { LineIs, WorkItem } from "../../shared/protocol-work-item";
import { DECISIONS_HEAD, decisionsOf } from "./decisions";
import { stateHeading } from "../../shared/words";
import { type Entry, type InboxLine, STATES_BY_URGENCY, workItemEntries } from "./line";
import { recordsOf } from "./repository";
import { reversible } from "../../shared/returned-step";
import { mergedWorkItem } from "../../shared/work-item-reads";
import { repoNameOf } from "./work-item";

/**
 * The entries with the pinned work items before the others. The pinned keep
 * their order among themselves, and so do the others. A list puts it over
 * the entries of one of its parts: a repository's in the sidebar, a state's
 * group in the inbox, which `inboxGroups` cuts from entries in this order,
 * and the whole of the history.
 */
export function pinnedFirst<E extends { workItem: WorkItem }>(entries: readonly E[]): E[] {
  return [...entries.filter((entry) => entry.workItem.pinned), ...entries.filter((entry) => !entry.workItem.pinned)];
}
export interface SidebarRepository {
  id: number;
  /** The repository's folder, which tells two repositories of one name apart. */
  repo: string;
  name: string;
  /** The one character the sidebar shows before the name, or null where a person set none. */
  icon: string | null;
  /** How many work items are listed under it, in its groups and out of them: those the search and the filter leave. */
  count: number;
  /** Its work items that stand in no group of its own, each with the places of its title that match what is typed. */
  entries: (Entry & { marks: [number, number][] })[];
  /** Its groups, in the order they were made, each with the work items that stand in it. */
  groups: { id: number; name: string; entries: SidebarRepository["entries"] }[];
  /** The version of Owlery whose pull request check the repository's workflow fetches, where the daemon read it older than its own, or null. The row then holds the button `checkButton` names. */
  olderCheck: string | null;
  /** The folder of the root in the earlier form the daemon read in the repository's main checkout, or null. The row then holds the button `earlierButton` names. */
  earlier: string | null;
}

/**
 * The sidebar's repositories: each repository the daemon keeps that is not
 * hidden, in the daemon's order, with the work items that name it by its id
 * and that the search and the filter leave. Its ungrouped work items come
 * first, and then each of its groups with its own, in the order the groups
 * were made, a group with no work item among them. In each of those lists
 * the pinned ones stand first, and each part is in the order given. A work
 * item whose group its repository does not hold is among the ungrouped. A
 * repository with no work item is listed. While a search is typed or a
 * state is chosen, a repository none of whose work items is left is not,
 * and neither is a group none of whose work items is left. The window makes
 * up no repository: a work item whose repository the daemon did not send is
 * under none. Each carries the version of its older check and its root in
 * the earlier form as the daemon sent them, and null where the daemon sent
 * none: the window compares no versions and reads no folder itself.
 */
export function sidebarTree(repositories: readonly Repository[], workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[], query = "", state: StateFilter = "all"): SidebarRepository[] {
  const left = matchWorkItems(workItemEntries(workItems, sessions, paneKinds), query, state);
  const narrowing = query !== "" || state !== "all";
  return repositories
    .filter((repository) => !repository.hidden)
    .map((repository) => {
      const own = left.filter((entry) => entry.workItem.repoId === repository.id);
      const listed = (entries: typeof own) => pinnedFirst(entries).map((entry) => ({ ...entry, marks: markRanges(entry.line.title, query) }));
      const groups = repository.groups.map(({ id, name }) => ({ id, name, entries: listed(own.filter((entry) => entry.workItem.groupId === id)) })).filter((group) => !narrowing || group.entries.length > 0);
      const entries = listed(own.filter((entry) => !repository.groups.some((group) => group.id === entry.workItem.groupId)));
      return { id: repository.id, repo: repository.folder, name: repository.name, icon: repository.icon, count: own.length, entries, groups, olderCheck: recordsOf(repository)?.olderCheck ?? null, earlier: recordsOf(repository)?.earlier ?? null };
    })
    .filter((repository) => !narrowing || repository.count > 0);
}

/** The repositories the sidebar does not list, in the daemon's order, and what the button under the sidebar's repositories says of them: how many they are, or nothing where none is hidden. */
export function hiddenRepositories(repositories: readonly Repository[]): { says: string; hidden: Repository[] } {
  const hidden = repositories.filter((repository) => repository.hidden);
  return { says: hidden.length === 0 ? "" : hidden.length === 1 ? "1 hidden repository" : `${hidden.length} hidden repositories`, hidden };
}

/** A repository's archived work items as its archived screen lists them: the one archived last first, and two archived at one time in the order given. */
export function archivedIn(repositoryId: number, archived: readonly WorkItem[]): WorkItem[] {
  return archived.filter((workItem) => workItem.repoId === repositoryId).sort((a, b) => (b.archivedAt ?? 0) - (a.archivedAt ?? 0));
}

/** The head of the screen that lists a repository's archived work items. */
export function archivedHead(repositoryName: string): string {
  return `Archived in ${repositoryName}`;
}

/**
 * The history screen's lines: the work items whose line is finished or
 * cleared, the pinned ones first, and among the pinned and among the others the one that
 * finished last first. Two that finished at one time keep the order given,
 * and one whose time the daemon did not send stands last.
 */
export function historyLines<E extends { workItem: WorkItem; line: InboxLine; session: SessionInfo | undefined }>(entries: readonly E[]): E[] {
  const since = (entry: E) => entry.session?.stateSince ?? Number.NEGATIVE_INFINITY;
  return pinnedFirst(entries.filter((entry) => entry.line.state === "finished" || entry.line.state === "cleared").sort((a, b) => (since(a) === since(b) ? 0 : since(b) > since(a) ? 1 : -1)));
}

/**
 * The places in `text` where what is typed stands, in any case of letters:
 * each a start and an end, in order, and none over another. Nothing where
 * nothing is typed.
 */
export function markRanges(text: string, query: string): [number, number][] {
  const ranges: [number, number][] = [];
  if (query === "") return ranges;
  const typed = query.toLowerCase();
  for (let at = 0; at + query.length <= text.length; ) {
    if (text.slice(at, at + query.length).toLowerCase() === typed) {
      ranges.push([at, at + query.length]);
      at += query.length;
    } else {
      at += 1;
    }
  }
  return ranges;
}

/** What the filter shows: every state, one state of a line, the work items with no state, the two states that draw the signal together, as the bell's press chooses them, or the work items with a decision made without asking that the person may still act on. */
export type StateFilter = "all" | LineIs | "none" | "signal" | "decided";

/** The filter's choice the bell's press makes, which no option of the filter offers: the lines that need the person and those whose inspection lapsed, the two groups the bell counts. */
export const BELL_CHOICE: { value: StateFilter; label: string } = { value: "signal", label: `${stateHeading("waiting")} and ${stateHeading("lapsed")}` };

/** The filter's choices: "All", the heading of each of the inbox's groups, in their order, and last the head the decisions are listed under. */
export function filterChoices(): { value: StateFilter; label: string }[] {
  return [{ value: "all", label: "All" }, ...[...STATES_BY_URGENCY, null].map((state) => ({ value: state ?? ("none" as const), label: stateHeading(state) })), { value: "decided", label: DECISIONS_HEAD }];
}

/** The label of a choice of the filter, as `filterChoices` names it, or as `BELL_CHOICE` does for the bell's. */
function filterLabel(state: StateFilter): string {
  return [...filterChoices(), BELL_CHOICE].find((choice) => choice.value === state)?.label ?? state;
}

/**
 * The sidebar's filter as its control marks it: on while a state other than
 * All is chosen or a search is typed, and saying to a pointer the state it
 * shows and what is typed.
 */
export function filterMark(query: string, state: StateFilter): { on: boolean; says: string } {
  const says = `Showing: ${filterLabel(state)}`;
  return { on: query !== "" || state !== "all", says: query === "" ? says : `${says}, matching "${query}"` };
}

/**
 * The work items a search and a filter leave, in the order given: those
 * whose title, branch or repository's name holds what is typed, and whose
 * line is in the state chosen, or in either state the bell's choice holds
 * (`BELL_CHOICE`). Where the decisions are chosen, the filter
 * leaves the work items that hold a decision whose state is `decided`,
 * `returned` or `reversed`, whatever their lines' states: one the person may
 * reverse, or a reversal no fix pass has answered. A work item whose pull request merged
 * is not among them.
 */
export function matchWorkItems<E extends { workItem: WorkItem; line: InboxLine }>(entries: readonly E[], query: string, state: StateFilter): E[] {
  return entries.filter(({ workItem, line }) => {
    if (state === "decided") {
      if (mergedWorkItem(workItem) || !decisionsOf(workItem).some(({ state }) => reversible(state) || state === "reversed")) return false;
    } else if (state === "signal") {
      if (line.state !== "waiting" && line.state !== "lapsed") return false;
    } else if (state !== "all" && (line.state ?? "none") !== state) return false;
    return query === "" || [workItem.title, ...(workItem.branch === null ? [] : [workItem.branch]), repoNameOf(workItem)].some((text) => markRanges(text, query).length > 0);
  });
}

/** How many work items a search leaves, of how many, as the search field says it. */
export function matchCount(matched: number, total: number): string {
  return `${matched} of ${total}`;
}

/** The same in words, as the head of a list says it. */
export function matchSentence(matched: number, total: number, query: string): string {
  return `${matchCount(matched, total)} ${total === 1 ? "work item matches" : "work items match"} "${query}" in title, branch or repository`;
}

/**
 * What a list says in place of its lines, `total` being the screen's work
 * items and `shown` the ones a search and a filter leave: nothing where it
 * has a line.
 */
export function emptyList(screen: "inbox" | "history" | "archived", total: number, shown: number): string {
  if (shown > 0) return "";
  if (total > 0) return "No work item matches.";
  return { inbox: "No work items yet.", history: "Nothing has finished yet.", archived: "No work item of this repository is archived." }[screen];
}

/** The button under the sentence of the empty sidebar, which chooses All in the filter and empties the search field. */
export const SHOW_EVERY_WORK_ITEM = "Show every work item";

/**
 * What the sidebar says in place of its repositories, `listed` being how
 * many it lists: what narrows it, and how many repositories the daemon keeps
 * that are not hidden. Nothing where nothing narrows it, where it lists a
 * repository, and where every repository is hidden, which the button of the
 * hidden repositories says.
 */
export function emptySidebar(repositories: readonly Repository[], listed: number, query: string, state: StateFilter): string {
  const kept = repositories.filter((repository) => !repository.hidden).length;
  if ((query === "" && state === "all") || listed > 0 || kept === 0) return "";
  const what = query === "" ? `No work item stands under "${filterLabel(state)}"` : state === "all" ? `No work item matches "${query}"` : `No work item under "${filterLabel(state)}" matches "${query}"`;
  return `${what}, ${kept === 1 ? "so the sidebar does not list its repository" : `so the sidebar lists none of its ${kept} repositories`}.`;
}

/** The keys a list says under its preview: the two that move through it, the one that opens the selected line's menu, and the one that opens the "New work item" form, with the Control key where the keyboard has no Command key. */
export function keyHints(screen: "inbox" | "history" | "archived", mac: boolean): string[] {
  return [`J K move through the ${screen === "archived" ? "archived work items" : screen}`, ...(screen === "inbox" ? ["\u21e7J \u21e7K move to the next and the previous state"] : []), "M opens the menu", `${mac ? "\u2318N" : "Ctrl N"} opens a new work item`];
}

/**
 * The work item whose line is selected, `ids` being the work items in the
 * order their lines are displayed: the one that was `selected` while it is
 * listed, and otherwise the first line's. Nothing where the inbox has no line.
 */
export function selectedLine(ids: readonly number[], selected: number | undefined): number | undefined {
  return selected !== undefined && ids.includes(selected) ? selected : ids[0];
}

/** The work item selected after a key moved the selection one line, which stops at each end of the list. */
export function moveSelection(ids: readonly number[], selected: number | undefined, key: "next" | "previous"): number | undefined {
  const from = selectedLine(ids, selected);
  if (from === undefined) return undefined;
  const at = ids.indexOf(from) + (key === "next" ? 1 : -1);
  return ids[Math.min(Math.max(at, 0), ids.length - 1)];
}

/**
 * The work item selected after a key moved the selection to the first line
 * of the next group of lines, or of the previous one, `groups` being the
 * work items of each group in the order their lines are displayed. From the
 * last group the next stays where it is, and from the first the previous
 * does; a list of one group is one group.
 */
export function moveGroup(groups: readonly (readonly number[])[], selected: number | undefined, key: "nextGroup" | "previousGroup"): number | undefined {
  const from = selectedLine(groups.flat(), selected);
  if (from === undefined) return undefined;
  const at = groups.findIndex((group) => group.includes(from)) + (key === "nextGroup" ? 1 : -1);
  return at < 0 || at >= groups.length ? from : groups[at]?.[0];
}

/**
 * What a key does on a screen that holds a list, the inbox screen, the
 * history screen or the archived screen, or null where the window leaves it
 * alone. What `open` does there is the window's to say. J and K are read
 * by their place on the keyboard, so they act under any input source, and
 * with the Shift key held they move to the next and the previous group of
 * lines, the inbox's states. No key is read while a screen the window does
 * not name as one is in front, a dialog is open, a menu is open (a
 * repository's, a work item's or a pane's), the focus is in a field or a
 * modifier key other than Shift is held, nor Enter with Shift. Enter on a
 * control is that control's own press.
 */
export function inboxKey(
  key: { code: string; modified: boolean; shift?: boolean },
  where: { inboxInFront: boolean; dialogOpen: boolean; menuOpen: boolean; inField: boolean; onControl: boolean },
): "next" | "previous" | "nextGroup" | "previousGroup" | "open" | null {
  if (!where.inboxInFront || where.dialogOpen || where.menuOpen || where.inField || key.modified) return null;
  if (key.shift) return key.code === "KeyJ" ? "nextGroup" : key.code === "KeyK" ? "previousGroup" : null;
  if (key.code === "KeyJ") return "next";
  if (key.code === "KeyK") return "previous";
  if (key.code === "Enter" && !where.onControl) return "open";
  return null;
}

/**
 * What a key pressed with the Command key does on every screen, or null
 * where the window leaves it alone: K puts the focus in the search field,
 * N opens the "New work item" form, and W closes the pane in front. The
 * Control key stands for the Command key where the keyboard has none. On a
 * Mac keyboard alone, F opens the find bar over the pane in front where a
 * pane is in front, `paneInFront`, and G goes to the next match while the
 * bar is open, `finding`, and to the previous one with the Shift key as
 * well. Control+F and Control+G stay the shell's on another keyboard. The
 * key is read by its place on the keyboard, and not while a dialog is open,
 * a menu is open or another modifier key is held as well, the Shift key of
 * G apart. The application menu binds none of these keys, since a menu
 * takes its key before the page sees it (src/main/menu.ts).
 */
export function commandKey(
  key: { code: string; meta: boolean; ctrl: boolean; alt: boolean; shift: boolean },
  where: { mac: boolean; dialogOpen: boolean; menuOpen: boolean; paneInFront: boolean; finding: boolean },
): "search" | "new" | "closePane" | "find" | "findNext" | "findPrevious" | null {
  const command = where.mac ? key.meta && !key.ctrl : key.ctrl && !key.meta;
  if (!command || key.alt || where.dialogOpen || where.menuOpen) return null;
  if (where.mac && where.finding && key.code === "KeyG") return key.shift ? "findPrevious" : "findNext";
  if (key.shift) return null;
  if (key.code === "KeyK") return "search";
  if (key.code === "KeyN") return "new";
  if (where.mac && where.paneInFront && key.code === "KeyF") return "find";
  return key.code === "KeyW" ? "closePane" : null;
}
