// A list of work items' lines beside the preview of the selected one: the
// inbox screen, the history screen over the work items whose agent
// finished, and the archived screen over the archived work items of one
// repository. Each is a copy of the page's `list-screen` template.
import { keepColumn } from "./column-place";
import { draftsPart } from "./drafts";
import { failingPart } from "./failing-cases";
import { keepKeyboard } from "./keyboard";
import { drawApproval, drawAround, pathStrip } from "./path-strip";
import { approvalSection, byId, changedSince, detail, drawMark, entries, filterOptions, held, lineMarkIcons, marked, part, markPlace, showState, stateIcon, titleClass } from "./shared";
import { lineAccount } from "./view/accounts";
import { decisionMark } from "./view/decisions";
import { draftGroup } from "./view/drafts";
import { failingGroup } from "./view/failing-cases";
import { expectedMark } from "./view/expected-spend";
import { ahead } from "./view/facts";
import { placeShown } from "./view/inspection";
import { inspectionShown } from "./view/inspection-words";
import { branchPlace, gainedSince, inboxGroups, inboxSummary, lineBadge, lineText, runFilesMark, setupMark, workItemEntries, type Entry } from "./view/line";
import { archivedHead, archivedIn, emptyList, historyLines, keyHints, markRanges, matchSentence, matchWorkItems, moveGroup, moveSelection, pinnedFirst, selectedLine, type StateFilter } from "./view/lists";
import { machineAhead } from "./view/machine";
import { ageOf, lastHere } from "./view/words";
import { issueMark, repoNameOf } from "./view/work-item";

export interface ListScreen {
  /** Draws the head, the lines the search and the filter leave, and the preview. */
  show(): void;
  /** Selects a work item's line where it is displayed, and the first line otherwise, and shows the selected one in the preview. */
  select(workItemId: number | undefined): void;
  /** Puts the keyboard on a work item's line, where it is displayed. */
  focusLine(workItemId: number | undefined): void;
  /** Moves the selection one line, as J and K do. */
  move(key: "next" | "previous" | "nextGroup" | "previousGroup"): void;
  selected(): number | undefined;
  /** The line of a work item, where it is displayed. */
  line(workItemId: number): HTMLElement | null;
}

export interface ListActions {
  openView(workItemId: number): void;
  /** Restores an archived work item, at the press of the archived screen's main button. */
  restore(workItemId: number): void;
  /** Takes the state chosen in the head's filter. */
  filter(state: StateFilter): void;
}

export function listScreen(name: "inbox" | "history" | "archived", actions: ListActions, mac: boolean): ListScreen {
  const root = byId(`${name}-screen`);
  root.append(byId<HTMLTemplateElement>("list-screen").content.cloneNode(true));
  // Each part takes the screen's name before its own as its id.
  for (const element of root.querySelectorAll<HTMLElement>("[data-part]")) element.id = `${name}-${element.dataset.part}`;
  const piece = <E extends HTMLElement = HTMLElement>(of: string) => byId<E>(`${name}-${of}`);
  const word = piece("word");
  const sentence = piece("summary");
  const lastLooked = piece("last-here");
  const match = piece("match");
  const filter = piece<HTMLSelectElement>("filter");
  const lines = piece("lines");
  const empty = piece("empty");
  const previewContent = piece("preview-content");
  const previewState = piece("preview-state");
  const previewTitle = piece("preview-title");
  const previewBranch = piece("preview-branch");
  const previewAhead = piece("preview-ahead");
  const previewRepo = piece("preview-repo");
  const previewDetail = piece("preview-detail");
  const previewMarkWords = piece("preview-mark-words");
  // The inspection's place is made once, and drawn again for each work item the preview shows.
  const previewMark = markPlace("preview", inspectionShown(null));
  // So is the strip of the path, whose nodes are marks here.
  const path = pathStrip(
    (strip, opening, change) => void keepColumn(previewDetail.parentElement!, strip, opening, change),
    () => {
      const entry = previewed();
      if (entry !== undefined) drawApproval(approvalSection(entry, path.phases()), path.element);
    },
  );
  // The work items in the order their lines are displayed, and the one whose line is selected: the preview shows it, and J, K and Enter act on it.
  let displayed: number[] = [];
  // The same work items in their groups, the inbox's states, which ⇧J and ⇧K move between; a screen with no groups is one.
  let displayedGroups: number[][] = [];
  let selected: number | undefined;
  // Whether a draw of the lines runs, whose give-back of the keyboard to a line is no act of the person's and selects nothing.
  let drawing = false;

  piece("preview-mark").replaceWith(previewMark);
  piece("preview-keys").replaceChildren(...keyHints(name, mac).map((keys) => part("key", keys)));
  filter.replaceChildren(...filterOptions());
  filter.addEventListener("change", () => actions.filter(filter.value as StateFilter));
  // An archive ends the work item's sessions, so the archived screen offers no choice among the states.
  filter.hidden = name === "archived";
  // An archived work item has no view to open: the main button of its preview restores it.
  if (name === "archived") piece("open-work-item").textContent = "Restore";
  piece("open-work-item").addEventListener("click", () => {
    if (selected === undefined) return;
    if (name === "archived") actions.restore(selected);
    else actions.openView(selected);
  });

  /** The screen's own work items, whatever is typed or chosen: every one on the inbox, the ones whose agent finished on the history, and on the archived screen the archived ones of the repository it was opened on, the one archived last first. */
  function own(): Entry[] {
    if (name === "inbox") return entries();
    if (name === "history") return historyLines(entries());
    return held.archivedOf === undefined ? [] : workItemEntries(archivedIn(held.archivedOf, held.archived), held.sessions, held.paneKinds);
  }

  /** The work item the preview shows, or undefined where the screen lists it no more. */
  const previewed = (): Entry | undefined => own().find(({ workItem }) => workItem.id === selected);

  function lineButton(workItemId: number): HTMLElement | null {
    return lines.querySelector<HTMLElement>(`button[data-work-item="${workItemId}"]`);
  }

  function showPreview(): void {
    const entry = previewed();
    previewContent.hidden = !entry;
    if (!entry) return;
    showState(previewState, entry.line.state, entry.line.since);
    previewTitle.textContent = entry.line.title;
    const branch = branchPlace(entry.line.branch);
    previewBranch.textContent = branch.text;
    previewBranch.classList.toggle("none", branch.none);
    previewAhead.textContent = ahead(entry.workItem).sentence;
    previewRepo.textContent = repoNameOf(entry.workItem);
    const place = placeShown(entry.workItem);
    drawMark(previewMark, place);
    previewMarkWords.textContent = place.words;
    // The commits the branch gained since the look carry a dot.
    path.show(entry.workItem);
    drawAround(previewDetail, detail(entry, gainedSince(entry.workItem, held.lastLook), { phases: path.phases() }), path.element);
  }

  /** The lines are not drawn again, so the keyboard keeps its place. */
  function select(workItemId: number | undefined): void {
    selected = selectedLine(displayed, workItemId);
    for (const button of lines.querySelectorAll<HTMLElement>("button[data-work-item]")) {
      const isSelected = button.dataset.workItem === String(selected);
      button.classList.toggle("selected", isSelected);
      if (isSelected) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    }
    showPreview();
  }

  /**
   * The issue's number after a line's title, for a work item picked from an
   * issue (./view/work-item, `issueMark`). Its press opens the issue on GitHub and
   * selects no line: the line's button takes neither the press nor the
   * keyboard, which stays where it was. The line's menu holds the same
   * opening for the keyboard.
   */
  function issuePart(workItem: Entry["workItem"]): HTMLElement[] {
    const mark = issueMark(workItem);
    if (mark === null) return [];
    const number = part("issue", mark.text);
    number.title = mark.says;
    number.addEventListener("mousedown", (event) => event.preventDefault());
    number.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      void window.owlery.openLink(mark.url);
    });
    return [number];
  }

  function lineElement({ workItem, line, session }: Entry): HTMLElement {
    const button = document.createElement("button");
    button.className = "line";
    button.title = workItem.worktree;
    button.dataset.workItem = String(workItem.id);
    button.dataset.keyboard = `work-item ${String(workItem.id)}`;
    const first = part("first", "");
    // The issue's number, then a pin and a mute, each stand after the title.
    // The account stands after the age where the work item's, or a running session's, is another than the one its repository gives.
    // On the archived screen, the line of a work item whose folder an archive removed ends in "Folder removed".
    const account = lineAccount(workItem, held.repositories.find((repository) => repository.id === workItem.repoId), held.sessions, held.headless, held.accounts);
    first.append(stateIcon(line.state, changedSince(workItem.id)), marked(titleClass(workItem.id), line.title, markRanges(line.title, held.query)), ...issuePart(workItem), ...lineMarkIcons(workItem), part("age", ageOf(line.since, Date.now())), ...(account === "" ? [] : [part("account", account)]), ...(name === "archived" && (workItem.folderRemoved ?? null) !== null ? [part("folder-removed", "Folder removed")] : []));
    // The second row's text is the branch while a search is typed, with the letters that match marked, and otherwise the words of the row of the rule that gave the line its state, where a session of it waits for the machine that wait after the rows that wait for the person.
    const said = lineText(workItem, line, session, held.query !== "", machineAhead(workItem, held.headless, held.machine));
    const second = part("second", "");
    // After the text, how many heavy decisions the person has not read, how many steps are left for them, how many other decisions made without asking they have not seen, the look not holding them, how many reversals wait for a stage, and where the commit of a word of the person's failed, that it is not committed, in short, with its whole words to a pointer; then, where the newest stage of its chain names a file that another program runs, "Wrote a file that runs", with each path to a pointer and a screen reader; then the setup's words while it runs and where it failed; then, where the daemon expects the work item to spend past a budget, "Likely over budget", with its whole words to a pointer and a screen reader.
    const mark = decisionMark(workItem, held.lastLook);
    const decided = part("decided", mark.text);
    if (mark.title !== "") decided.title = mark.title;
    // Words whose whole meaning goes to a pointer and a screen reader.
    const spoken = (name: string, { text, says }: { text: string; says: string }): HTMLElement => {
      const words = part(name, text);
      if (says === "") return words;
      words.setAttribute("role", "img");
      words.setAttribute("aria-label", says);
      words.title = says;
      return words;
    };
    second.append(
      // A work item with no branch says so in the sans, and nothing of those words is marked: the search does not match them.
      marked(said.says !== "branch" ? "says" : workItem.branch === null ? "says branch none" : "says branch", said.text, said.says === "branch" && workItem.branch !== null ? markRanges(said.text, held.query) : []),
      decided,
      spoken("runs", runFilesMark(workItem)),
      part(workItem.setup?.state === "failed" ? "setup failed" : "setup", setupMark(workItem)),
      spoken("expected", expectedMark(workItem)),
      part("badge", lineBadge(workItem, held.lastLook)),
      markPlace("line", placeShown(workItem)),
    );
    button.append(first, second);
    // A line of the archived screen opens no view: its press selects it.
    button.addEventListener("click", () => (name === "archived" ? select(workItem.id) : actions.openView(workItem.id)));
    // The keyboard's place on a line is the selection, so the preview shows the line a person tabbed to.
    button.addEventListener("focus", () => {
      if (!drawing && selected !== workItem.id) select(workItem.id);
    });
    const item = document.createElement("li");
    item.append(button);
    return item;
  }

  function listOf(shown: readonly Entry[]): HTMLElement {
    const list = document.createElement("ul");
    list.append(...shown.map(lineElement));
    return list;
  }

  /** Draws the screen and keeps the keyboard where it was in the lines. Where the line that had it is gone, the line selected in its place takes it, and where another control is gone, nothing does (./keyboard). */
  function show(): void {
    const onLine = lines.contains(document.activeElement) && document.activeElement?.closest("button.line") !== null;
    drawing = true;
    try {
      keepKeyboard(lines, draw, () => (onLine && selected !== undefined ? lineButton(selected) : null));
    } finally {
      drawing = false;
    }
  }

  function draw(): void {
    // The screen's own work items, and of them the ones the search and the filter leave. The filter leaves every archived one.
    const all = own();
    const shown = matchWorkItems(all, held.query, name === "archived" ? "all" : held.filter);
    filter.value = held.filter;
    const head = name === "inbox" ? "Inbox" : name === "history" ? "History" : archivedHead(held.repositories.find((repository) => repository.id === held.archivedOf)?.name ?? "");
    word.textContent = head;
    piece("list").setAttribute("aria-label", head);
    // The inbox's sentence counts every work item, whatever is typed or chosen.
    const said = name === "inbox" ? inboxSummary(all.map(({ line }) => line)) : "";
    sentence.textContent = said;
    sentence.hidden = said === "";
    const looked = name === "inbox" ? held.lastLook : null;
    lastLooked.textContent = looked ? lastHere(looked.at, Date.now()) : "";
    lastLooked.hidden = !looked;
    match.textContent = held.query === "" ? "" : matchSentence(shown.length, all.length, held.query);
    match.hidden = held.query === "";
    empty.textContent = emptyList(name, all.length, shown.length);
    empty.hidden = empty.textContent === "";
    if (name === "inbox") {
      // A pinned work item stands first in its state's group.
      const groups = inboxGroups(pinnedFirst(shown));
      // The cases that fail on this machine, then the draft releases, stand after the states' groups, outside the lines' keys, and only where nothing narrows the inbox.
      const failing = failingGroup(held.repositories, held.query, held.filter, Date.now());
      const drafts = draftGroup(held.repositories, held.query, held.filter, Date.now());
      lines.replaceChildren(
        ...groups.flatMap((group) => {
          const heading = document.createElement("h2");
          heading.className = "caption";
          heading.append(part("word", group.heading), part("count", String(group.entries.length)));
          return [heading, listOf(group.entries)];
        }),
        ...(failing === null ? [] : failingPart(failing)),
        ...(drafts === null ? [] : draftsPart(drafts)),
      );
      displayedGroups = groups.map((group) => group.entries.map(({ workItem }) => workItem.id));
      displayed = displayedGroups.flat();
    } else {
      // The history's lines stand in one list, the pinned ones first and then the one that finished last first, under no heading. So do the archived screen's, the one archived last first.
      lines.replaceChildren(...(shown.length > 0 ? [listOf(shown)] : []));
      displayed = shown.map(({ workItem }) => workItem.id);
      displayedGroups = [displayed];
    }
    select(selected);
  }

  return {
    show,
    select,
    focusLine(workItemId) {
      if (workItemId !== undefined) lineButton(workItemId)?.focus();
    },
    move(key) {
      const next = key === "next" || key === "previous" ? moveSelection(displayed, selected, key) : moveGroup(displayedGroups, selected, key);
      if (next === undefined) return;
      // Where the keyboard is on a line it moves with the selection, so Enter there opens the selected one.
      const onLine = document.activeElement instanceof HTMLElement && lines.contains(document.activeElement);
      select(next);
      const button = lineButton(next);
      if (onLine) button?.focus();
      button?.scrollIntoView({ block: "nearest" });
    },
    selected: () => selected,
    line: lineButton,
  };
}
