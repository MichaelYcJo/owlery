// The "Issue" field of the "New work item" form: the list of the
// repository's open issues the daemon reads through the person's `gh`, which
// the field asks for once it has the focus, once for each opening of the
// form, the words typed that filter it, a number or an issue's address read
// on its own, and the pick, which fills the name. What the field says and
// which rows it shows are ./view's (`issueRows`, `issueSays`, `issueKey`); this
// module draws them and sends the requests.
import type { ServerMessage, WorkItem } from "../shared/protocol";
import { byId, part, request, send } from "./shared";
import { type IssueList, type IssueRead, type IssueRow, issueActive, issueKey, issueListFoot, issueListHead, issueRefusal, issueRowHead, issueRows, issueSays, issueToRead } from "./view";

/** How long the field waits after a key before it reads the number typed, so a number typed digit by digit is read once. */
const READ_WAIT_MS = 300;

/** What the field asks of the form around it. */
export interface IssueFieldWorld {
  /** The repository field's text, whose repository the issues are listed of. */
  repo(): string;
  /** Whether the repository the form names lacks the records place, which the creation from an issue needs. */
  recordsLacking(): boolean;
  /** The work items the window holds, whose issues the list names. */
  carriers(): readonly WorkItem[];
  /** Takes the pick, or null where the pick was cleared. */
  picked(row: IssueRow | null): void;
}

export interface IssueField {
  /** Forgets the list, the reads and the pick, at each opening of the form and at each change of its repository field. An answer to a request asked before is shown nowhere. */
  reset(): void;
  /** Turns the field off, under "Register the repository only", and on again. */
  disable(off: boolean): void;
  /** The issue picked, or null. */
  picked(): IssueRow | null;
  /** Takes the daemon's answer to a list or a read the field asked, and answers whether the message was one. */
  take(message: ServerMessage): boolean;
  /** Takes the refusal of a list or a read the field asked, and answers whether it was one. */
  refused(refusal: { requestId?: number; message: string; unknown?: true }): boolean;
  /** Draws the field again, as after the form's repository or its records place changed. */
  draw(): void;
}

export function issueField(world: IssueFieldWorld): IssueField {
  const field = byId<HTMLInputElement>("work-item-issue");
  const clear = byId<HTMLButtonElement>("work-item-issue-clear");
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
  let typed = "";
  let open = false;
  let active: number | null = null;
  let chosen: IssueRow | null = null;
  let readTimer: ReturnType<typeof setTimeout> | undefined;

  const rows = (): IssueRow[] => issueRows(listed, typed, reads, world.carriers());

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

  /** Asks the daemon to read the number typed, where `issueToRead` names one. */
  function askRead(): void {
    clearTimeout(readTimer);
    readTimer = undefined;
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

  function choose(row: IssueRow): void {
    chosen = row;
    open = false;
    field.value = `#${String(row.number)} ${row.title}`;
    field.readOnly = true;
    clear.hidden = false;
    world.picked(row);
    draw();
  }

  function rowElement(row: IssueRow, at: number): HTMLElement {
    const item = document.createElement("li");
    item.id = `work-item-issue-${String(row.number)}`;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", String(at === active));
    const facts = part("facts", "");
    facts.append(...(row.facts === "" ? [] : [part("labels", row.facts)]), ...(row.closed ? [part("closed", "closed")] : []), ...(row.carriedBy === null ? [] : [part("carried", `Work item ${row.carriedBy} carries it`)]));
    item.append(part("number", `#${String(row.number)}`), part("title", row.title), facts);
    // The press keeps the keyboard in the field, so the list stays open until the pick closes it.
    item.addEventListener("mousedown", (event) => event.preventDefault());
    item.addEventListener("click", () => choose(row));
    return item;
  }

  function draw(): void {
    const shown = rows();
    if (active !== null && active >= shown.length) active = shown.length === 0 ? null : shown.length - 1;
    const listOpen = open && chosen === null && !field.disabled;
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
    foot.textContent = issueListFoot(listed, typed);
    // A list with nothing in it stands nowhere: what the field says stands under the field.
    listPlace.hidden = !listOpen || (shown.length === 0 && head.textContent === "" && foot.textContent === "");
    field.setAttribute("aria-expanded", String(!listPlace.hidden));
    const activeRow = active === null ? undefined : shown[active];
    if (activeRow === undefined) field.removeAttribute("aria-activedescendant");
    else {
      field.setAttribute("aria-activedescendant", `work-item-issue-${String(activeRow.number)}`);
      document.getElementById(`work-item-issue-${String(activeRow.number)}`)?.scrollIntoView({ block: "nearest" });
    }
    const said = field.disabled ? { text: "", again: false } : issueSays(listed, typed, reads, shown, chosen, world.recordsLacking());
    says.textContent = said.text;
    again.hidden = !said.again;
  }

  field.addEventListener("focus", () => {
    if (chosen !== null || field.disabled) return;
    open = true;
    if (listed.state === "unasked") askList();
    draw();
  });
  field.addEventListener("blur", () => {
    open = false;
    draw();
  });
  field.addEventListener("input", () => {
    if (chosen !== null) return;
    typed = field.value;
    open = true;
    active = issueActive(typed, rows().length);
    clearTimeout(readTimer);
    readTimer = setTimeout(askRead, READ_WAIT_MS);
    draw();
  });
  field.addEventListener("keydown", (event) => {
    if (chosen !== null || event.isComposing) return;
    const shown = rows();
    const act = issueKey(event.key, open, shown.length, active);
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
      if (row !== undefined) choose(row);
      return;
    }
    draw();
  });
  clear.addEventListener("click", () => {
    chosen = null;
    typed = "";
    field.value = "";
    field.readOnly = false;
    clear.hidden = true;
    active = null;
    world.picked(null);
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
      clearTimeout(readTimer);
      readTimer = undefined;
      typed = "";
      open = document.activeElement === field;
      active = null;
      chosen = null;
      field.value = "";
      field.readOnly = false;
      clear.hidden = true;
      if (open) askList();
      draw();
    },
    disable(off) {
      field.disabled = off;
      clear.disabled = off;
      if (off) open = false;
      draw();
    },
    picked: () => chosen,
    take(message) {
      if (message.type === "issues") {
        if (message.requestId !== listRequest) return true;
        listRequest = undefined;
        listed = { state: "listed", issues: message.issues, assigned: message.assigned, cut: message.cut };
        active = issueActive(typed, rows().length);
        askRead();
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
      const number = reading.get(requestId);
      if (number === undefined) return true;
      reading.delete(requestId);
      reads.set(number, { state: "refused", says: issueRefusal(refusal).says });
      draw();
      return true;
    },
    draw,
  };
}
