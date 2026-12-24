// The dialog of a repository's records place: the plan of what a setup
// would write, which it asks the daemon for with the broad gate command the
// person types or the daemon proposes, and the setup it sends with the stamp
// of the plan it shows. What it says is ./view/records's `recordsDialog`. An
// answer to the plan is taken through the window's hold (./press), so a press
// in the dialog acts on what the person saw under it.
import { byId, request, send } from "./shared";
import { recordsDialog, type RecordsPlanned } from "./view/records";
import { recordsOf } from "./view/repository";
import { type Asking, repositoryOf, waiting, opened, ask, PLAN_WAIT_MS } from "./dialog";
import { namedLines } from "./dialog-lists";
import type { DrawHold } from "./press";

export const recordsPlaceDialog = byId<HTMLDialogElement>("records-dialog");
const recordsGate = byId<HTMLInputElement>("records-gate");
const RECORDS: Asking = { dialog: recordsPlaceDialog, error: byId("records-error"), button: byId<HTMLButtonElement>("records-submit") };
// The repository the dialog of the records place is open on, and the broad gate command the person typed or the daemon proposed, which the field shows while a setup would write a `config.json`.
let recordsRepository: number | undefined;
let recordsCommand = "";
// Whether the person typed in the field since the dialog opened: a command the daemon proposes fills only a field nobody typed in.
let recordsTyped = false;
// The dialog's latest plan: its request and the command it was asked for, what the daemon answered, or null until it answers, and the command that answer is of. The plan the files were last drawn from is kept, so a key in the field redraws none of them.
let recordsPlanRequest: number | undefined;
let recordsAskedFor = "";
let recordsPlan: RecordsPlanned | null = null;
let recordsPlannedFor: string | null = null;
let recordsDrawn: RecordsPlanned | null | undefined;
let recordsPlanTimer: ReturnType<typeof setTimeout> | undefined;
let hold: DrawHold;

/**
 * Draws the dialog of the records place, from the daemon's lists as they are
 * now and from the plan the daemon answered with, in the words of ./view/records's
 * `recordsDialog`: what is out of scope, that it reads until its first plan is
 * there, the versions of a move, the commit, each file with its text, the work items whose records the
 * daemon's readers refuse or did not read, the field of the broad gate command, how an
 * administrator makes the inspection check required, and the buttons. It closes
 * the dialog where the window's lists no longer hold the repository.
 */
export function showRecords(): void {
  const repository = repositoryOf(recordsRepository);
  if (!repository) {
    if (recordsPlaceDialog.open) recordsPlaceDialog.close();
    return;
  }
  const words = recordsDialog(repository, recordsPlan, recordsCommand, recordsPlannedFor);
  const say = (id: string, text: string): void => {
    byId(id).textContent = text;
    byId(id).hidden = text === "";
  };
  byId("records-head").textContent = words.head;
  byId("records-scope").textContent = words.scope;
  say("records-reading", words.reading);
  say("records-move", words.move);
  say("records-commit", words.commit);
  say("records-blocked", words.blocked);
  byId("records-holds").hidden = words.holds.length === 0;
  byId("records-holds").querySelector("ul")?.replaceWith(namedLines(words.holds, true));
  if (recordsDrawn !== recordsPlan) {
    recordsDrawn = recordsPlan;
    byId("records-files").replaceChildren(
      ...words.files.map((file) => {
        const part = document.createElement(file.text === null ? "p" : "section");
        if (file.text === null) {
          part.className = "says";
          part.textContent = file.says;
          return part;
        }
        const path = document.createElement("span");
        path.className = "path";
        path.textContent = file.path;
        const text = document.createElement("pre");
        text.textContent = file.text;
        // A file a move writes over the committed one says so between its path and its text.
        const says = file.says === "" ? [] : [Object.assign(document.createElement("p"), { className: "says", textContent: file.says })];
        part.append(path, ...says, text);
        return part;
      }),
    );
    const unread = byId("records-unread");
    unread.hidden = words.unread === null;
    say("records-unread-head", words.unread?.head ?? "");
    byId("records-unread-list").replaceChildren(
      ...(words.unread?.items ?? []).map(({ name, why }) => {
        const item = document.createElement("li");
        item.append(Object.assign(document.createElement("span"), { className: "name", textContent: name }), Object.assign(document.createElement("span"), { className: "why", textContent: why }));
        return item;
      }),
    );
    byId("records-unread-list").hidden = (words.unread?.items.length ?? 0) === 0;
    say("records-unread-says", words.unread?.says ?? "");
  }
  byId("records-gate-label").hidden = !words.gate.shown;
  byId("records-gate-name").textContent = words.gate.label;
  recordsGate.disabled = !words.gate.enabled;
  // The field keeps what the person types, and shows the key's own value where the file stands.
  if (recordsGate.value !== words.gate.value) recordsGate.value = words.gate.value;
  say("records-gate-says", words.gate.shown ? words.gate.says : "");
  say("records-required", words.required);
  RECORDS.button.hidden = !words.submit.shown;
  RECORDS.button.textContent = words.submit.label;
  RECORDS.button.disabled = !words.submit.enabled || waiting(RECORDS);
  byId("records-cancel").textContent = words.cancel;
}

/** Asks the daemon what a setup of the dialog's repository would write, with the command the dialog holds. Until it answers, the plan the dialog shows is of another command, and its button is off. */
export function askRecordsPlan(): void {
  const id = recordsRepository;
  if (id === undefined) return;
  recordsPlanRequest = request();
  recordsAskedFor = recordsCommand;
  send({ type: "planRecords", requestId: recordsPlanRequest, id, broadGate: recordsCommand });
}

/**
 * Takes the daemon's answer to the plan the dialog of the records place
 * waits on: a plan, which the dialog then shows, or a refusal. While a press
 * is held the dialog keeps the plan it shows, and takes the answer after the
 * click, unless the dialog closed or asked another plan by then. A command the
 * daemon proposes fills the field where the person typed none, and the plan
 * is asked again for it. It answers whether the plan was the dialog's.
 */
export function takeRecordsPlan(requestId: number, answered: RecordsPlanned): boolean {
  if (requestId !== recordsPlanRequest) return false;
  hold.draw(() => {
    if (requestId !== recordsPlanRequest || !recordsPlaceDialog.open) return;
    recordsPlanRequest = undefined;
    recordsPlan = answered;
    recordsPlannedFor = recordsAskedFor;
    if (!("error" in answered) && answered.proposedBroadGate !== null && !recordsTyped && recordsCommand === "") {
      recordsCommand = answered.proposedBroadGate;
      askRecordsPlan();
    }
    showRecords();
  });
  return true;
}

/** Opens the dialog of the records place on a repository, with the keyboard on the button that writes nothing, and asks the daemon for the plan. A repository of a daemon of an earlier build has no such dialog. */
export function openRecords(repositoryId: number): void {
  const repository = repositoryOf(repositoryId);
  if (!repository || recordsOf(repository) === null || !opened(RECORDS)) return;
  recordsRepository = repositoryId;
  recordsCommand = "";
  recordsTyped = false;
  recordsPlan = null;
  recordsPlannedFor = null;
  recordsDrawn = undefined;
  askRecordsPlan();
  showRecords();
  byId("records-cancel").focus();
}

/** Sends the setup the dialog holds, with the stamp of the plan it shows, so the daemon writes what the person read and nothing else. */
function setUpRecordsPlace(): void {
  const repository = repositoryOf(recordsRepository);
  const plan = recordsPlan;
  if (!repository || plan === null || "error" in plan || !recordsDialog(repository, plan, recordsCommand, recordsPlannedFor).submit.enabled) return;
  const command = recordsCommand;
  ask(RECORDS, (requestId) => ({ type: "setUpRecords", requestId, id: repository.id, broadGate: command, stamp: plan.stamp }));
}

/** Wires the field and the buttons of the dialog of the records place, with the window's hold. */
export function initRecords(draws: DrawHold): void {
  hold = draws;
  byId("records-cancel").addEventListener("click", () => recordsPlaceDialog.close());
  recordsGate.addEventListener("input", () => {
    recordsCommand = recordsGate.value;
    recordsTyped = true;
    showRecords();
    // Keys closer together than the wait ask once, after the last of them, as the form's plan does.
    clearTimeout(recordsPlanTimer);
    recordsPlanTimer = setTimeout(askRecordsPlan, PLAN_WAIT_MS);
  });
  recordsPlaceDialog.addEventListener("close", () => {
    if (recordsPlaceDialog.open) return;
    clearTimeout(recordsPlanTimer);
    recordsRepository = undefined;
    recordsPlanRequest = undefined;
  });
  byId<HTMLFormElement>("records-form").addEventListener("submit", (event) => {
    event.preventDefault();
    setUpRecordsPlace();
  });
}
