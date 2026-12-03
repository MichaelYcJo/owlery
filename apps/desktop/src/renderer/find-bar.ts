// The find bar over a pane's screen: its opening and its close, its search
// of the screen's terminal from the newest output to the oldest, its count
// and its steps through the matches. What it searches for and what its
// count says are ./view/pane.
import { type ISearchOptions, SearchAddon } from "@xterm/addon-search";
import { Terminal } from "@xterm/xterm";
import { byId } from "./shared";
import { FIND_LIMIT, findCount, findQuery } from "./view/pane";
import { type Screen, look, screenOf, front } from "./screens";

// The screen the find bar searches, while the bar is open, and the selection its last search made in that screen's terminal.
export let findScreen: Screen | undefined;
let findSelected: ReturnType<Terminal["getSelectionPosition"]>;
export const findBar = byId("find-bar");
const findField = byId<HTMLInputElement>("find-field");
const findCase = byId<HTMLButtonElement>("find-case");
const findRegex = byId<HTMLButtonElement>("find-regex");
const findCountElement = byId("find-count");
const findNextButton = byId<HTMLButtonElement>("find-next");
const findPreviousButton = byId<HTMLButtonElement>("find-previous");

/**
 * The search add-on of a screen's terminal, loaded at the screen's first
 * find. It counts one match past `FIND_LIMIT` (./view/pane), so the bar can say
 * that more matched, and each count it gives reaches the bar while the bar
 * searches that screen.
 */
function searchOf(screen: Screen): SearchAddon {
  if (screen.search) return screen.search;
  const search = new SearchAddon({ highlightLimit: FIND_LIMIT + 1 });
  search.onDidChangeResults((results) => {
    screen.results = results;
    if (findScreen !== screen) return;
    findCountElement.textContent = findCount(results);
    findNextButton.disabled = findPreviousButton.disabled = results.resultCount === 0;
  });
  screen.term.loadAddon(search);
  screen.search = search;
  return search;
}

/** The search options of what the bar's field holds: every match is outlined in the terminal's ink and the match in front in its strong ink, as the theme in use has them. The add-on asks for the colours of an overview ruler as well, which no terminal here draws, and they are the same inks. */
function findOptions(query: { caseSensitive: boolean; regex: boolean }): ISearchOptions {
  const ink = look("--terminal-ink");
  const strong = look("--terminal-strong");
  return { caseSensitive: query.caseSensitive, regex: query.regex, decorations: { matchBorder: ink, matchOverviewRuler: ink, activeMatchBorder: strong, activeMatchColorOverviewRuler: strong } };
}

/** Whether the terminal's selection is the one the bar's last search made. */
function selectedByFind(term: Terminal): boolean {
  const now = term.getSelectionPosition();
  return now !== undefined && JSON.stringify(now) === JSON.stringify(findSelected);
}

/**
 * Searches the terminal of the bar's screen for what the bar holds (./view/pane,
 * `findQuery`), from the newest output to the oldest: `fresh` from the end
 * of the output, as where the field or a choice changed, so the match in
 * front is the newest one, `older` to the next older match, which is what
 * "Next match" goes to, and `newer` back toward the newest. Each wraps. The
 * match in front is the terminal's selection, scrolled into view. Where the
 * field is empty, or holds a pattern that is no regular expression, the
 * marks and the selection go, and the count's place says the refusal or
 * nothing.
 */
function find(step: "fresh" | "older" | "newer"): void {
  const screen = findScreen;
  if (!screen) return;
  const query = findQuery({ text: findField.value, matchCase: findCase.getAttribute("aria-pressed") === "true", regex: findRegex.getAttribute("aria-pressed") === "true" });
  const search = searchOf(screen);
  // A fresh search drops the add-on's last term as well: the add-on keeps the options it is handed before it compares them with the last ones, so a choice changed over the same text would not mark the matches again.
  if (step === "fresh" || query === null || "refusal" in query) {
    screen.term.clearSelection();
    search.clearDecorations();
  }
  if (query === null || "refusal" in query) {
    findSelected = undefined;
    findCountElement.textContent = query === null ? "" : query.refusal;
    findNextButton.disabled = findPreviousButton.disabled = true;
    return;
  }
  // The add-on's own next is toward the end of the output, which is this bar's previous.
  if (step === "newer") search.findNext(query.term, findOptions(query));
  else search.findPrevious(query.term, findOptions(query));
  // The add-on counts its matches again only where the term or a choice changed, or 200 ms after the pane last printed. So a step is counted from the list it made before the pane's last lines: the match in front may be outside that list, and the matches printed since are left out of the count and carry no mark. After each step under the limit the match in front, the one the terminal holds selected, is searched for again with the term dropped, which finds that same match and counts and marks every match afresh in the same task, so the page never draws a stale count.
  if (step !== "fresh" && (screen.results?.resultCount ?? 0) <= FIND_LIMIT) {
    search.clearDecorations();
    search.findPrevious(query.term, findOptions(query));
  }
  findSelected = screen.term.getSelectionPosition();
}

/**
 * Opens the find bar over the screen of a pane, the pane in front where
 * none is given, and puts the keyboard in the bar's field with what it
 * holds selected. A bar open over another pane closes there first, and its
 * marks go with it.
 */
export function openFind(screen = screenOf(front)): void {
  if (!screen) return;
  if (findScreen !== screen) {
    closeFind(false);
    findScreen = screen;
    screen.element.append(findBar);
    findBar.hidden = false;
  }
  findField.focus();
  findField.select();
}

/**
 * Closes the find bar: the marks of its search go, and so does the
 * selection its last search made, where the terminal still holds that one,
 * and the field's text is not kept. The pane's terminal takes the keyboard
 * back, unless `giveKeyboard` is false, as where the pane leaves the stage.
 */
export function closeFind(giveKeyboard = true): void {
  const screen = findScreen;
  if (!screen) return;
  findScreen = undefined;
  screen.search?.clearDecorations();
  if (selectedByFind(screen.term)) screen.term.clearSelection();
  findSelected = undefined;
  findBar.hidden = true;
  findField.value = "";
  findCountElement.textContent = "";
  findNextButton.disabled = findPreviousButton.disabled = true;
  if (giveKeyboard) screen.term.focus();
}

/** Goes to the next older match, `older`, or back toward the newest, where the find bar is open, as ⌘G and ⇧⌘G do wherever the keyboard is in the view. */
export function stepFind(older: boolean): void {
  find(older ? "older" : "newer");
}

/** Whether the find bar is open. */
export function finding(): boolean {
  return findScreen !== undefined;
}

/** Whether a pane of the view on screen is in front, over whose screen ⌘F opens the find bar. */
export function findable(): boolean {
  return screenOf(front) !== undefined;
}

/** Wires the find bar's field, its two choices, its buttons and its presses. */
export function initFindBar(): void {
  // The find bar searches as it is typed in. In its field Enter is "Next match", Shift+Enter "Previous match" and Escape closes it, except while a composition is under way. A press on its buttons leaves the keyboard in the field.
  findField.addEventListener("input", () => find("fresh"));
  findField.addEventListener("keydown", (event) => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape") closeFind();
    else if (event.key === "Enter") find(event.shiftKey ? "newer" : "older");
    else return;
    event.preventDefault();
  });
  for (const choice of [findCase, findRegex])
    choice.addEventListener("click", () => {
      choice.setAttribute("aria-pressed", String(choice.getAttribute("aria-pressed") !== "true"));
      find("fresh");
    });
  findNextButton.addEventListener("click", () => find("older"));
  findPreviousButton.addEventListener("click", () => find("newer"));
  byId("find-close").addEventListener("click", () => closeFind());
  findBar.addEventListener("mousedown", (event) => {
    if (event.target !== findField) event.preventDefault();
  });
  // A press of the right button on the bar opens neither the pane's menu nor the system's.
  findBar.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });
}
