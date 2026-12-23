// The "Issue" field of the "New work item" form: the list of the
// repository's open issues the daemon reads through the person's `gh`, the
// ones assigned to the person first, which the field asks for once it has
// the focus, once for each opening of the form, the words typed that filter
// it and that the daemon searches GitHub for once the typing pauses, a
// number or an issue's address read on its own, and the pick of one issue
// or several, each standing under the field with a button that takes it
// out, which fills the name where it holds one. What the field says and which rows it shows are ./view/issue-field's
// (`issueRows`, `issueSays`, `issueKey`, `issueToSearch`); this module draws
// them and sends the requests.
import type { ServerMessage } from "../shared/protocol";
import type { WorkItem } from "../shared/protocol-work-item";
import { byId, part, request, send } from "./shared";
import { keepKeyboard } from "./keyboard";
import { type IssueList, type IssueRead, type IssueRow, type IssueSearch, issueActive, issueKey, issueListFoot, issueListHead, issuePick, issueRefusal, issueRowHead, issueRows, issueSays, issueToRead, issueToSearch } from "./view/issue-field";

/** How long the field waits after a key before it reads the number typed or searches the words typed, so a number typed digit by digit is read once and words typed letter by letter are searched once. */
const READ_WAIT_MS = 300;

/** What the field asks of the form around it. */
export interface IssueFieldWorld {
  /** The repository field's text, whose repository the issues are listed of. */
  repo(): string;
  /** Whether the repository the form names lacks the records place, which the creation from an issue needs. */
  recordsLacking(): boolean;
  /** The work items the window holds, whose issues the list names. */
  carriers(): readonly WorkItem[];
  /** Takes the issues picked, in the order picked, and none where the pick was cleared. */
  picked(rows: readonly IssueRow[]): void;
}

export interface IssueField {
  /** Forgets the list, the reads, the searches and the pick, at each opening of the form and at each change of its repository field. An answer to a request asked before is shown nowhere. */
  reset(): void;
  /** Turns the field off, under "Register the repository only", and on again. */
  disable(off: boolean): void;
  /** The issues picked, in the order picked. */
  picked(): readonly IssueRow[];
  /** Draws the field again from what the window holds, once the daemon's lists change what it says: whether the repository lacks the records place, and which work item carries an issue. The list stays where the person scrolled it. */
  redraw(): void;
  /** Takes the daemon's answer to a list, a search or a read the field asked, and answers whether the message was one. */
  take(message: ServerMessage): boolean;
  /** Takes the refusal of a list, a search or a read the field asked, and answers whether it was one. */
  refused(refusal: { requestId?: number; message: string; unknown?: true }): boolean;
}

export function issueField(world: IssueFieldWorld): IssueField {
  const field = byId<HTMLInputElement>("work-item-issue");
  const clear = byId<HTMLButtonElement>("work-item-issue-clear");
  const picks = byId("work-item-issue-picks");
  const listPlace = byId("work-item-issue-list");
  const head = byId("work-item-issues-head");
  const list = byId("work-item-issues");
  const foot = byId("work-item-issues-foot");
  const says = byId("work-item-issue-says").querySelector<HTMLElement>(".says") ?? byId("work-item-issue-says");
  const again = byId<HTMLButtonElement>("work-item-issue-again");

  let listed: IssueList = { state: "unasked" };
  let listRequest: number | undefined;
  /** Every request the field sent, so a refusal of one asked before a reset is shown nowhere. */
  const asked = new Set<number>();
  const reads = new Map<number, IssueRead>();
  /** The number each read under way asks, by its request's id. */
  const reading = new Map<number, number>();
  /** Each search asked at this opening, by its words, and the words each search under way asks, by its request's id. */
  const searches = new Map<string, IssueSearch>();
  const searching = new Map<number, string>();
  /** Whether the daemon refused a search as a request it does not know, at this opening. */
  let searchUnknown = false;
  let typed = "";
  let open = false;
  let active: number | null = null;
  let chosen: IssueRow[] = [];
  /** The pause after a key, at whose end the field reads a number or searches words. */
  let typedTimer: ReturnType<typeof setTimeout> | undefined;

  const rows = (): IssueRow[] => issueRows(listed, typed, reads, world.carriers(), searches);

  function askList(): void {
    const repo = world.repo().trim();
    if (repo === "") {
      listed = { state: "refused", says: "Choose the repository folder.", again: false };
      return;
    }
    listRequest = request();
    asked.add(listRequest);
    listed = { state: "listing" };
    send({ type: "listIssues", requestId: listRequest, repo });
  }

  /** Asks what the text typed needs once the typing paused: the read of its number, or the search of its words. */
  function askTyped(): void {
    clearTimeout(typedTimer);
    typedTimer = undefined;
    askRead();
    askSearch();
  }

  /** Asks the daemon to search GitHub for the words typed, where `issueToSearch` names them. */
  function askSearch(): void {
    const words = issueToSearch(listed, typed, searches, searchUnknown);
    const repo = world.repo().trim();
    if (words === null || repo === "") return;
    const requestId = request();
    asked.add(requestId);
    searching.set(requestId, words);
    searches.set(words, { state: "searching" });
    send({ type: "searchIssues", requestId, repo, words });
    draw();
  }

  /** Asks the daemon to read the number typed, where `issueToRead` names one. */
  function askRead(): void {
    const number = issueToRead(listed, typed, reads);
    const repo = world.repo().trim();
    if (number === null || repo === "") return;
    const requestId = request();
    asked.add(requestId);
    reading.set(requestId, number);
    reads.set(number, { state: "reading" });
    send({ type: "readIssue", requestId, repo, number });
    draw();
  }

  /** Picks `row` in place of the pick, which closes the list and empties the field, or adds it to the pick where `add` says ⌘ was held, which keeps the list and the words typed. */
  function choose(row: IssueRow, add: boolean): void {
    chosen = issuePick(chosen, row, add);
    if (!add) {
      open = false;
      typed = "";
      field.value = "";
      active = null;
    }
    world.picked(chosen);
    draw();
  }

  function unpick(number: number): void {
    chosen = chosen.filter((row) => row.number !== number);
    world.picked(chosen);
    field.focus();
    draw();
  }

  function pickElement(row: IssueRow): HTMLElement {
    const item = document.createElement("li");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "quiet";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove #${String(row.number)}`);
    remove.disabled = field.disabled;
    remove.dataset.keyboard = `unpick ${String(row.number)}`;
    // The press keeps the keyboard where it was, so no blur redraws the button between its press and its release.
    remove.addEventListener("mousedown", (event) => event.preventDefault());
    remove.addEventListener("click", () => unpick(row.number));
    item.append(part("number", `#${String(row.number)}`), part("title", row.title), remove);
    return item;
  }

  function rowElement(row: IssueRow, at: number): HTMLElement {
    const item = document.createElement("li");
    item.id = `work-item-issue-${String(row.number)}`;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", String(at === active));
    const facts = part("facts", "");
    facts.append(...(row.facts === "" ? [] : [part("labels", row.facts)]), ...(row.closed ? [part("closed", "closed")] : []), ...(row.carriedBy === null ? [] : [part("carried", `Work item ${row.carriedBy} carries it`)]), ...(chosen.some(({ number }) => number === row.number) ? [part("picked", "Picked")] : []));
    item.append(part("number", `#${String(row.number)}`), part("title", row.title), facts);
    // The press keeps the keyboard in the field, so the list stays open until the pick closes it.
    item.addEventListener("mousedown", (event) => event.preventDefault());
    item.addEventListener("click", (event) => choose(row, event.metaKey));
    return item;
  }

  /** Draws the field from what it holds. `scroll` brings the highlighted row into the list's view, which a draw the field's own event asks for does, and a draw the daemon's lists ask for does not (`redraw`). */
  function draw(scroll = true): void {
    const shown = rows();
    if (active !== null && active >= shown.length) active = shown.length === 0 ? null : shown.length - 1;
    const listOpen = open && !field.disabled;
    keepKeyboard(picks, () => picks.replaceChildren(...chosen.map(pickElement)));
    picks.hidden = chosen.length === 0;
    clear.hidden = chosen.length === 0;
    head.textContent = issueListHead(listed);
    // A group's words stand above its first row, where the person has issues assigned to them, and are no option.
    list.replaceChildren(
      ...shown.flatMap((row, at) => {
        const words = issueRowHead(shown, at);
        if (words === "") return [rowElement(row, at)];
        const group = part("group", words);
        group.setAttribute("role", "presentation");
        const item = document.createElement("li");
        item.className = "group";
        item.setAttribute("role", "presentation");
        item.append(group);
        return [item, rowElement(row, at)];
      }),
    );
    foot.textContent = issueListFoot(listed, typed, searches);
    // A list with nothing in it stands nowhere: what the field says stands under the field.
    listPlace.hidden = !listOpen || (shown.length === 0 && head.textContent === "" && foot.textContent === "");
    field.setAttribute("aria-expanded", String(!listPlace.hidden));
    const activeRow = active === null ? undefined : shown[active];
    if (activeRow === undefined) field.removeAttribute("aria-activedescendant");
    else {
      field.setAttribute("aria-activedescendant", `work-item-issue-${String(activeRow.number)}`);
      if (scroll) document.getElementById(`work-item-issue-${String(activeRow.number)}`)?.scrollIntoView({ block: "nearest" });
    }
    const said = field.disabled ? { text: "", again: false } : issueSays(listed, typed, reads, shown, chosen, world.recordsLacking(), searches, searchUnknown);
    says.textContent = said.text;
    again.hidden = !said.again;
  }

  field.addEventListener("focus", () => {
    if (field.disabled) return;
    open = true;
    if (listed.state === "unasked") askList();
    draw();
  });
  field.addEventListener("blur", () => {
    open = false;
    draw();
  });
  field.addEventListener("input", () => {
    typed = field.value;
    open = true;
    active = issueActive(typed, rows().length);
    clearTimeout(typedTimer);
    typedTimer = setTimeout(askTyped, READ_WAIT_MS);
    draw();
  });
  field.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    const shown = rows();
    const act = issueKey(event.key, open, shown.length, active, event.metaKey);
    if (act === null) return;
    // The key is the field's, so neither the form's Return nor the dialog's Escape follows it.
    event.preventDefault();
    event.stopPropagation();
    if (act.act === "open") {
      open = true;
      if (listed.state === "unasked") askList();
    } else if (act.act === "move") active = act.to;
    else if (act.act === "close") open = false;
    else {
      const row = shown[act.at];
      if (row !== undefined) choose(row, act.act === "add");
      return;
    }
    draw();
  });
  clear.addEventListener("click", () => {
    chosen = [];
    typed = "";
    field.value = "";
    active = null;
    world.picked(chosen);
    field.focus();
    draw();
  });
  again.addEventListener("click", () => {
    askList();
    field.focus();
    draw();
  });

  return {
    reset() {
      listed = { state: "unasked" };
      listRequest = undefined;
      reads.clear();
      reading.clear();
      searches.clear();
      searching.clear();
      searchUnknown = false;
      clearTimeout(typedTimer);
      typedTimer = undefined;
      typed = "";
      open = document.activeElement === field;
      active = null;
      const had = chosen.length > 0;
      chosen = [];
      field.value = "";
      if (open) askList();
      // The form around the field follows the pick, so it hears that the pick is gone.
      if (had) world.picked(chosen);
      draw();
    },
    disable(off) {
      field.disabled = off;
      clear.disabled = off;
      if (off) open = false;
      draw();
    },
    picked: () => chosen,
    redraw: () => draw(false),
    take(message) {
      if (message.type === "issues") {
        if (message.requestId !== listRequest) return true;
        listRequest = undefined;
        listed = { state: "listed", issues: message.issues, assigned: message.assigned, cut: message.cut };
        active = issueActive(typed, rows().length);
        // A number typed before the list answered is read now. Words typed before it are searched at the end of the pause, or now where the pause has ended.
        askRead();
        if (typedTimer === undefined) askSearch();
        draw();
        return true;
      }
      if (message.type === "foundIssues") {
        const words = searching.get(message.requestId);
        if (words === undefined) return true;
        searching.delete(message.requestId);
        searches.set(words, { state: "found", issues: message.issues, cut: message.cut });
        // The found rows stand after the listed ones, so a row the person highlighted stays highlighted.
        active ??= issueActive(typed, rows().length);
        draw();
        return true;
      }
      if (message.type === "issue") {
        const number = reading.get(message.requestId);
        if (number === undefined) return true;
        reading.delete(message.requestId);
        reads.set(number, { state: "read", issue: message.issue });
        active = issueActive(typed, rows().length);
        draw();
        return true;
      }
      return false;
    },
    refused(refusal) {
      const { requestId } = refusal;
      if (requestId === undefined || !asked.delete(requestId)) return false;
      if (requestId === listRequest) {
        listRequest = undefined;
        const { says: text, older } = issueRefusal(refusal);
        listed = { state: "refused", says: text, again: !older };
        draw();
        return true;
      }
      const words = searching.get(requestId);
      if (words !== undefined) {
        searching.delete(requestId);
        const { says: text, older } = issueRefusal(refusal);
        // A daemon of an earlier build is asked no more search at this opening, and the words keep no refusal of their own.
        if (older) {
          searchUnknown = true;
          searches.delete(words);
        } else searches.set(words, { state: "refused", says: text });
        draw();
        return true;
      }
      const number = reading.get(requestId);
      if (number === undefined) return true;
      reading.delete(requestId);
      reads.set(number, { state: "refused", says: issueRefusal(refusal).says });
      draw();
      return true;
    },
  };
}
