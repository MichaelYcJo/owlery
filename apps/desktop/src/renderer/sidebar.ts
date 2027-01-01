// The sidebar, which stands at the left of every screen: the search field,
// the screens it opens, the repositories the daemon keeps with their
// work items, the button that says how many repositories are hidden, and
// the status line at its foot.
import type { WorkItem } from "../shared/protocol-work-item";
import { keepKeyboard } from "./keyboard";
import { REFRESH_SAYS, REFRESHING_SAYS } from "./refresh";
import { byId, changedSince, changes, CHEVRON, DOTS, entries, filterOptions, held, icon, lineMarkIcons, marked, markPlace, narrowed, part, PLUS, stateIcon, titleClass } from "./shared";
import { daemonStatus, noticeWithout, statusNotice } from "./view/connection";
import { NEW_WORK_ITEM_SAYS, rowButtons } from "./view/form";
import { inspectionShown } from "./view/inspection-words";
import { BELL_CHOICE, emptySidebar, filterMark, hiddenRepositories, matchCount, SHOW_EVERY_WORK_ITEM, sidebarTree, type StateFilter } from "./view/lists";
import { questionsCount } from "./view/questions";
import { checkButton, earlierButton } from "./view/records";
import { bellSays, summaryCount } from "./view/summary";
import { ageOf } from "./view/words";

/** The screen in front, or null before the daemon's `ready`. The sidebar's navigation opens those of `NAV_SCREENS`, and marks none while a work item's view or a repository's archived work items are in front. */
export type Front = NavScreen | "archived" | "view" | null;

/** The screens the sidebar's navigation opens, from its top. */
const NAV_SCREENS = ["inbox", "questions", "board", "summary", "history"] as const;
export type NavScreen = (typeof NAV_SCREENS)[number];

export interface SidebarActions {
  openScreen(screen: NavScreen): void;
  openView(workItemId: number): void;
  /** Opens the "New work item" form, with `folder` as its repository where one is given. It does not open before the daemon's `ready`. */
  openForm(folder?: string): void;
  /** Opens a repository's menu under the button of its row that was pressed. */
  openRepositoryMenu(repositoryId: number, from: HTMLElement): void;
  /** Opens the dialog of the records place for a repository, from the button of its older check. */
  openRecords(repositoryId: number): void;
  /** Opens the dialog that lists the hidden repositories. */
  openHidden(): void;
  /** Takes what the search field holds, as it is typed. */
  search(query: string): void;
  filter(state: StateFilter): void;
  /** Has the daemon read the work items again and send the lists back, at a press of the refresh button. It sends nothing before the daemon's `ready`, nor while an answer is on its way (./refresh). */
  refresh(): void;
  /** Returns the keyboard to the list, after Escape emptied the search field. */
  leaveSearch(): void;
  /** Chooses All in the filter and takes the emptied search, and draws the sidebar and the list in front at once. */
  showEvery(): void;
  /** The notice of a newer release the status line ends in, or null where there is none (./update). */
  updateNotice(): HTMLElement | null;
}

const searchField = byId<HTMLInputElement>("search-field");
const searchCount = byId("search-count");
const searchKey = byId("search-key");
const navOf = { inbox: byId("nav-inbox"), questions: byId("nav-questions"), board: byId("nav-board"), summary: byId("nav-summary"), history: byId("nav-history") };
const inboxCount = byId("nav-inbox-count");
const questionsWaiting = byId("nav-questions-count");
const summaryNew = byId("nav-summary-count");
const bell = byId<HTMLButtonElement>("bell");
const bellCount = byId("bell-count");
const refreshButton = byId<HTMLButtonElement>("refresh-lists");
const filterControl = byId("sidebar-filter-control");
const filter = byId<HTMLSelectElement>("sidebar-filter");
const repositories = byId("repositories");
const status = byId("status");
// The repositories a person folded, by their ids. None is folded at load, and the fold is kept nowhere.
const folded = new Set<number>();
// What the status line has to tell in place of the daemon's state: that the window is reconnecting, a request the daemon refused, or what git left of one it carried out.
let notice = "";
let front: Front = null;
let actions: SidebarActions;

export function initSidebar(given: SidebarActions, mac: boolean): void {
  actions = given;
  searchKey.textContent = mac ? "⌘K" : "Ctrl K";
  for (const screen of NAV_SCREENS) navOf[screen].addEventListener("click", () => actions.openScreen(screen));
  searchField.addEventListener("input", () => actions.search(searchField.value));
  searchField.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    searchField.value = "";
    actions.search("");
    actions.leaveSearch();
  });
  filter.replaceChildren(...filterOptions());
  filter.addEventListener("change", () => actions.filter(filter.value as StateFilter));
  bell.addEventListener("click", () => actions.filter(BELL_CHOICE.value));
  refreshButton.addEventListener("click", () => actions.refresh());
  showRefresh(false);
  // The "+" button of the sidebar's top makes a work item, and its form is where a repository is registered alone.
  byId("new-work-item").title = NEW_WORK_ITEM_SAYS;
  byId("new-work-item").addEventListener("click", () => actions.openForm());
  showStatus();
}

/** Puts the keyboard in the search field, with what it holds selected. */
export function focusSearch(): void {
  searchField.focus();
  searchField.select();
}

/** Draws the refresh button at rest, or working while its answer is on its way: its arrows then turn, and it says so to a pointer and to a screen reader. */
export function showRefresh(working: boolean): void {
  const says = working ? REFRESHING_SAYS : REFRESH_SAYS;
  refreshButton.title = says;
  refreshButton.setAttribute("aria-label", says);
  if (working) refreshButton.setAttribute("aria-busy", "true");
  else refreshButton.removeAttribute("aria-busy");
}

/** Says `text` in the status line, or the daemon's state again where it is empty. */
export function tell(text: string): void {
  notice = text;
  showStatus();
}

/** Takes `text` back from the status line, where the line still says it, and leaves any other notice. */
export function untell(text: string): void {
  tell(noticeWithout(notice, text));
}

/**
 * Draws the status line: the window's own notice first, then what there is
 * to say of the daemon, then what the daemon said of the files it could not
 * read at its start, then what the daemon said of its agent, then the daemon's
 * state, once the daemon said it. Where the main process holds a newer
 * release, the line ends in the notice that names it, which the update's
 * part of the window draws (./update) and the actions hand over, and keeps
 * the keyboard where it had it.
 */
export function showStatus(): void {
  const said = statusNotice(notice, held.daemonNotice, held.storeNotice, held.agentNotice);
  keepKeyboard(status, () => {
    status.textContent = said || (held.ready ? daemonStatus(held.sessions, held.paneKinds, held.keepAwake?.held ?? false, held.machine) : "");
    status.classList.toggle("notice", said !== "");
    const update = actions.updateNotice();
    if (update !== null) status.append(update);
  });
}

/** A button of a repository's row that shows an icon alone: a screen reader is told its name, and a pointer that rests on it what a press does. */
function rowButton(className: string, { name, says }: { name: string; says: string }, shapes: Parameters<typeof icon>[0]): HTMLButtonElement {
  const button = document.createElement("button");
  button.className = `icon-button ${className}`;
  button.title = says;
  button.setAttribute("aria-label", name);
  button.append(icon(shapes));
  return button;
}

/** The button of a repository's row that names its older check by the version, and opens the dialog of the records place, which shows the commit that moves the check. */
function olderCheckButton(repositoryId: number, repositoryName: string, version: string): HTMLButtonElement {
  const { label, says } = checkButton(repositoryName, version);
  const button = document.createElement("button");
  button.className = "icon-button repository-check";
  button.textContent = label;
  button.title = says;
  button.setAttribute("aria-label", says);
  button.dataset.keyboard = `older-check ${String(repositoryId)}`;
  button.addEventListener("click", () => actions.openRecords(repositoryId));
  return button;
}

/** The button of a repository's row that says its records stand in the earlier form, and opens the dialog of the records place, which shows the commit that moves them. */
function earlierRecordsButton(repositoryId: number, repositoryName: string, root: string): HTMLButtonElement {
  const { label, says } = earlierButton(repositoryName, root);
  const button = document.createElement("button");
  button.className = "icon-button repository-check";
  button.textContent = label;
  button.title = says;
  button.setAttribute("aria-label", says);
  button.dataset.keyboard = `earlier-records ${String(repositoryId)}`;
  button.addEventListener("click", () => actions.openRecords(repositoryId));
  return button;
}

function workItemElement(workItem: WorkItem, title: string, marks: readonly (readonly [number, number])[], state: Parameters<typeof stateIcon>[0], since: number | null | undefined): HTMLElement {
  const workItemId = workItem.id;
  const button = document.createElement("button");
  button.className = "side-item";
  button.dataset.workItem = String(workItemId);
  button.dataset.keyboard = `work-item ${String(workItemId)}`;
  // The sidebar marks the work item whose view is on screen.
  if (workItemId === held.viewing) button.setAttribute("aria-current", "page");
  // The letters of the title that match what is typed in the search field are marked, as a line of the list marks them. A pin and a mute each put a mark after the title. A cleared and a lapsed line end in the inspection's place, drawn as on a line, which tells them from a finished and a waiting one that share their mark.
  const place = state === "cleared" || state === "lapsed" ? [markPlace("line", inspectionShown(workItem.inspection))] : [];
  button.append(stateIcon(state, changedSince(workItemId)), marked(titleClass(workItemId), title, marks), ...lineMarkIcons(workItem), part("age", ageOf(since, Date.now())), ...place);
  button.addEventListener("click", () => {
    if (workItemId !== held.viewing) actions.openView(workItemId);
  });
  const item = document.createElement("li");
  item.append(button);
  return item;
}

/**
 * Draws the sidebar: which screen is in front, the counts, the filter, and
 * each repository `sidebarTree` lists, with its work items under it: the
 * ungrouped ones, and then each of its groups under a heading of the
 * group's name with how many work items stand in it, the pinned ones first
 * in each list. A repository's row holds the button that folds it,
 * with the repository's icon before its name where it has one, a button
 * with the word "Check" and the version where its pull request check is of
 * an older Owlery than the app, which opens the dialog of the records
 * place, a "+" button that opens the "New work item" form on its folder,
 * and a "…" button that opens its menu. Where a search or a filter leaves
 * no repository, a sentence says so in their place, with a button that
 * shows every work item again (./view/lists, `emptySidebar`). Under the
 * repositories a button says how many are hidden, where any is, and opens
 * their list. The filter's control is on while a search or a filter
 * narrows the sidebar (./view/lists, `filterMark`). The search field is the
 * person's: a draw leaves it as it is, and the press of the button that
 * shows every work item empties it. A row or a button that has the keyboard
 * has it again in the new drawing, where that still holds it (./keyboard).
 */
export function showSidebar(inFront: Front = front): void {
  front = inFront;
  for (const screen of NAV_SCREENS) {
    if (screen === front) navOf[screen].setAttribute("aria-current", "page");
    else navOf[screen].removeAttribute("aria-current");
  }
  const all = entries();
  const left = narrowed();
  inboxCount.textContent = held.ready ? String(all.length) : "";
  // The ready requests that hold an open question of their batch, which the question screen lists.
  questionsWaiting.textContent = questionsCount(held.workItems);
  // The lines the summary draws now, so a work item of the changed set that the lists no longer hold is not counted.
  summaryNew.textContent = summaryCount(changes().length);
  // The bell counts the two states that draw the signal: the lines that need the person and those whose inspection lapsed.
  const waiting = all.filter(({ line }) => line.state === "waiting").length;
  const lapsed = all.filter(({ line }) => line.state === "lapsed").length;
  bellCount.textContent = waiting + lapsed > 0 ? String(waiting + lapsed) : "";
  bell.classList.toggle("ringing", waiting + lapsed > 0);
  bell.title = bellSays(waiting, lapsed);
  bell.setAttribute("aria-label", bell.title);
  filter.value = held.filter;
  const mark = filterMark(held.query, held.filter);
  filterControl.title = mark.says;
  filterControl.classList.toggle("on", mark.on);
  searchCount.textContent = held.query === "" ? "" : matchCount(left.length, all.length);
  const tree = sidebarTree(held.repositories, held.workItems, held.sessions, held.paneKinds, held.query, held.filter);
  keepKeyboard(repositories, () => drawRepositories(tree));
  showStatus();
}

/** Draws the repositories of `tree`, the sentence that stands where there is none, and the button of the hidden ones. */
function drawRepositories(tree: ReturnType<typeof sidebarTree>): void {
  repositories.replaceChildren(
    ...tree.map((repository) => {
      const isFolded = folded.has(repository.id);
      const section = document.createElement("section");
      section.className = "repository";
      section.dataset.repository = String(repository.id);
      const head = document.createElement("button");
      head.className = "side-item fold";
      // Two repositories of one name are told apart by their folders.
      head.title = repository.repo;
      head.dataset.repo = repository.repo;
      head.dataset.keyboard = `repository ${String(repository.id)}`;
      head.setAttribute("aria-expanded", String(!isFolded));
      head.append(icon(CHEVRON), ...(repository.icon === null ? [] : [part("repository-icon", repository.icon)]), part("word", repository.name), part("count", String(repository.count)));
      head.addEventListener("click", () => {
        if (!folded.delete(repository.id)) folded.add(repository.id);
        showSidebar();
        repositories.querySelector<HTMLElement>(`button[data-repo="${CSS.escape(repository.repo)}"]`)?.focus();
      });
      const buttons = rowButtons(repository.name);
      const add = rowButton("repository-add", buttons.add, PLUS);
      add.dataset.keyboard = `new-work-item ${String(repository.id)}`;
      add.addEventListener("click", () => actions.openForm(repository.repo));
      const menu = rowButton("repository-menu", buttons.menu, DOTS);
      menu.dataset.keyboard = `repository-menu ${String(repository.id)}`;
      menu.setAttribute("aria-haspopup", "menu");
      menu.addEventListener("click", () => actions.openRepositoryMenu(repository.id, menu));
      const row = document.createElement("div");
      row.className = "repository-row";
      row.append(head, ...(repository.earlier === null ? [] : [earlierRecordsButton(repository.id, repository.name, repository.earlier)]), ...(repository.olderCheck === null ? [] : [olderCheckButton(repository.id, repository.name, repository.olderCheck)]), add, menu);
      const listOf = (entries: typeof repository.entries): HTMLUListElement => {
        const list = document.createElement("ul");
        list.hidden = isFolded;
        list.append(...entries.map(({ workItem, line, marks }) => workItemElement(workItem, line.title, marks, line.state, line.since)));
        return list;
      };
      // The ungrouped work items first, then each group's under a heading of its name.
      section.append(
        row,
        listOf(repository.entries),
        ...repository.groups.flatMap((group) => {
          const heading = document.createElement("h3");
          heading.className = "group-head";
          heading.hidden = isFolded;
          heading.append(part("word", group.name), part("count", String(group.entries.length)));
          const list = listOf(group.entries);
          list.dataset.group = String(group.id);
          return [heading, list];
        }),
      );
      return section;
    }),
  );
  const empty = emptySidebar(held.repositories, tree.length, held.query, held.filter);
  if (empty !== "") {
    const sentence = document.createElement("p");
    sentence.id = "sidebar-empty";
    sentence.textContent = empty;
    const every = document.createElement("button");
    every.id = "show-every";
    every.dataset.keyboard = "show-every";
    every.className = "quiet";
    every.textContent = SHOW_EVERY_WORK_ITEM;
    every.addEventListener("click", () => {
      searchField.value = "";
      actions.showEvery();
      // The button leaves the page with the draw, so the keyboard goes to the first thing the press brought back.
      repositories.querySelector<HTMLElement>("button.fold")?.focus();
    });
    repositories.append(sentence, every);
  }
  const { says } = hiddenRepositories(held.repositories);
  if (says !== "") {
    const hidden = document.createElement("button");
    hidden.id = "hidden-repositories";
    hidden.dataset.keyboard = "hidden-repositories";
    hidden.className = "side-item";
    hidden.append(part("word", says));
    hidden.addEventListener("click", () => actions.openHidden());
    repositories.append(hidden);
  }
}
