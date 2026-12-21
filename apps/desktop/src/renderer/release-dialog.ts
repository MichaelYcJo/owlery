// The dialog "Open a release" of a repository (issue #919, `frame/design.md`
// *Scope* items 2 and 3): what it asks the daemon for when it opens, the
// repository's open milestones, and the open issues of each milestone the
// person shows; the plan of the version the person types, asked once the
// typing pauses; the press that opens the release, and the one that continues
// an opening that stopped, which first asks the plan of the release's version
// and then sends the setup command that plan shows, each answered by the
// release's `releaseOpened`, which closes the dialog, or by a refusal it
// shows; the answer again on who merges a release whose kept answer asks
// it (#1107); and, on a closed release whose build waits as a draft, the
// presses that open the draft on GitHub (#1261) and that open the dialog
// publishing it (./publish-draft, #1259); and the press that asks the daemon
// for its proposal of the release's number and the order of its issues, or
// withdraws that ask, whose answer fills the fields for the person to change
// (#1677). On an open release whose milestone the daemon follows (#1238,
// `frame/design.md` S1, S2 and W1 to W4), it draws the milestone's issues in
// the release's row, asks the plan of the release's version once for the
// setup a hand-over runs, and sends the press of "Hand over", whose `done` the
// window hands it (`takeHandOverDone`) and whose refusal it shows above the
// dialog's foot. What it says and sends is ./view/release's and
// ./view/release-proposal's; this module draws it and sends the requests.
import type { ServerMessage } from "../shared/protocol";
import type { ReleaseProposal } from "../shared/protocol-release-proposal";
import type { DestinationChoice } from "../shared/protocol-route";
import { DRAFT_OPENS } from "./view/drafts";
import { PUBLISH_OPENS, publishTargetOf } from "./view/publish-draft";
import { openPublishDraft } from "./publish-draft";
import { byId, held, request, send, withCode } from "./shared";
import { type Asking, ask, answered, opened, PLAN_WAIT_MS, repositoryOf, waiting } from "./dialog";
import { type ReleaseDialog, type ReleaseIssues, type ReleaseMerger, type ReleaseRoute, HAND_OVER, OPENED, RELEASE_ROUTES, destinationOf, destinationOptions, earlier, handOverSays, issueRows, listSays, mergerOptions, milestoneOptions, openingOf, planOf, planSays, refusedList, releaseIssues, releaseRows, RELEASE_DRAFT_OPENS, takeOnOf, toggled, versionMoveOf } from "./view/release";
import { askedIssues, asked, connectionClosed, picksChanged, pickLine, proposalFailed, proposalSays, proposalTaken, proposePress, withdrawn } from "./view/release-proposal";

export const releaseDialogElement = byId<HTMLDialogElement>("release-dialog");
const versionField = byId<HTMLInputElement>("release-version");
const milestoneMenu = byId<HTMLSelectElement>("release-milestone");
const moveMenu = byId<HTMLSelectElement>("release-version-move");
const orderField = byId<HTMLTextAreaElement>("release-order");
const routeMenu = byId<HTMLSelectElement>("release-route");
const destinationMenu = byId<HTMLSelectElement>("release-destination");
const mergerMenu = byId<HTMLSelectElement>("release-merger");
const proposeButton = byId<HTMLButtonElement>("release-propose");
const RELEASE: Asking = { dialog: releaseDialogElement, error: byId("release-error"), button: byId<HTMLButtonElement>("release-submit") };

// The repository the dialog is open on, what it holds, and the request each answer it waits on carries. An answer to an earlier request, or to one of a dialog that closed since, is let go.
let repositoryId: number | undefined;
let dialog: ReleaseDialog = OPENED;
let milestonesRequest: number | undefined;
const issuesRequests = new Map<number, number>();
let planRequest: number | undefined;
let planTimer: ReturnType<typeof setTimeout> | undefined;
// The presses of "Open the release" and "Continue" the daemon has not answered.
const presses = new Set<number>();
// The request of the plan whose setup a hand-over runs, asked once an opening of the dialog draws a "Hand over", and the press of "Hand over" the daemon has not answered, which holds every "Hand over" off meanwhile (#1238, W1 and W2).
let setupRequest: number | undefined;
let handing: number | undefined;
// The requests whose answers the dialog lets go without a word: each ask it withdrew, which the daemon answers with the sentence of its withdrawal, or with the proposal where the answer crossed the withdrawal, and each withdrawal, which it answers with `done`, or with an `error` where the ask had ended.
const letGo = new Set<number>();

/** The folder of the repository the dialog is open on, or nothing where the window's lists no longer hold it. */
const folder = (): string | undefined => repositoryOf(repositoryId)?.folder;

/** Fills a menu with its options, and holds the value given where it offers it. */
function fill(menu: HTMLSelectElement, options: readonly { value: string; label: string }[], value: string): void {
  const now = options.map(({ value: of, label }) => `${of}\n${label}`).join("\n");
  // A menu whose options did not change is left as it is, so an open menu stays open under a redraw.
  if (menu.dataset.options !== now) {
    menu.replaceChildren(...options.map(({ value: of, label }) => new Option(label, of)));
    menu.dataset.options = now;
  }
  if (options.some((option) => option.value === value)) menu.value = value;
}

/** Says a sentence in a place of the dialog, and hides the place where it is empty. */
function say(id: string, text: string): void {
  const place = byId(id);
  place.textContent = text;
  place.hidden = text === "";
}

/**
 * Draws the dialog from what it holds, in the words of ./view/release: the
 * repository's releases with "Continue" on each that stopped, and its plan
 * once asked, what the daemon said of a `releases.json` it could not read,
 * the milestones and the issues of the one shown, the picks in their order,
 * the plan, and the answers. It closes the dialog where the window's lists
 * no longer hold the repository.
 */
export function showRelease(): void {
  const repository = repositoryOf(repositoryId);
  if (!repository) {
    if (releaseDialogElement.open) releaseDialogElement.close();
    return;
  }
  // A plan says what the release takes as the remote and GitHub stood when the daemon read them. Where a release the daemon keeps appeared or moved since the last draw, by a press of this dialog, by another window's or by a daemon that ended, the plan held is dropped and asked again, and an answer still on its way is let go (`askPlan`), so neither a row's "Continue with this setup" nor the press of the dialog runs a plan read before the move. What the daemon read of an open release's milestone, and the failure of its latest read (#1238, H1), change at each read and move no release, so they are left out of the comparison and a read drops no plan.
  const releases = JSON.stringify(held.releases.map(({ milestoneIssues: _reading, milestoneFailure: _failure, ...release }) => release));
  if (releases !== dialog.releases) {
    dialog = { ...dialog, releases, plan: null };
    askPlan();
  }
  byId("release-head").textContent = `Open a release of ${repository.name}`;
  say("release-notice", held.releasesNotice ?? "");
  const rows = releaseRows(held.releases, repository.folder, dialog, repository.drafts);
  byId("release-releases").hidden = rows.length === 0;
  byId("release-releases").replaceChildren(
    ...rows.map((row) => {
      const item = document.createElement("li");
      // The release's sentence draws each run between backticks in the fixed-width face, with no backtick shown, as the window draws the daemon's other sentences (./shared, `withCode`). What the continue takes and runs follows it as plain text, where the dialog holds the release's version, typed or put there by the first press of its "Continue", so a backtick of the setup command it runs shows as the command holds it.
      const sentence = withCode("sentence", row.says);
      if (row.planned !== "") sentence.append(` ${row.planned}`);
      item.append(sentence);
      if (row.continues) {
        const button = Object.assign(document.createElement("button"), { type: "button", className: "quiet", textContent: row.sends ? "Continue with this setup" : "Continue" });
        button.disabled = waiting(RELEASE);
        button.addEventListener("click", () => {
          const plan = planOf(dialog);
          if (row.sends && plan !== null && !("error" in plan)) {
            // The continue runs the setup command the row showed, as the press that opens a release runs the one the plan showed (`daemon-panes.ts#shownCommand`).
            ask(RELEASE, (requestId) => (presses.add(requestId), { type: "continueRelease", requestId, release: row.id, setupCommand: plan.setupCommand }));
          } else {
            // The first press asks the plan of the release's version, where the dialog holds another version's or one the daemon refused, so the row shows the setup before a press runs it.
            versionField.value = row.version;
            dialog = { ...dialog, version: row.version };
            askPlan();
          }
          showRelease();
        });
        item.append(button);
      }
      // A closed release whose build waits as a draft on GitHub offers two presses: one opens the draft's page in the browser and publishes nothing (#1261), and "Publish…" closes this dialog and opens the one that publishes the draft, as the inbox's row of the draft does (#1259).
      if (row.draft !== null) {
        const address = row.draft;
        const button = Object.assign(document.createElement("button"), { type: "button", className: "quiet", textContent: RELEASE_DRAFT_OPENS, title: DRAFT_OPENS });
        button.addEventListener("click", () => void window.owlery.openLink(address));
        item.append(button);
        const target = publishTargetOf(repository, address);
        if (target !== null) {
          const publish = Object.assign(document.createElement("button"), { type: "button", className: "quiet", textContent: PUBLISH_OPENS });
          publish.addEventListener("click", () => {
            releaseDialogElement.close();
            openPublishDraft(target);
          });
          item.append(publish);
        }
      }
      // A release whose kept answer gave Owlery its merge under words that do not grant it offers the two answers again, each sent with its words; the lists the daemon sends then carry the answer, and the window tells a refusal as it tells any other.
      item.classList.toggle("asks", row.asks.length > 0);
      for (const { value, label } of row.asks) {
        const button = Object.assign(document.createElement("button"), { type: "button", className: "quiet", textContent: label });
        button.addEventListener("click", () => {
          send({ type: "answerReleaseMerge", requestId: request(), release: row.id, releaseMerge: value, words: label });
        });
        item.append(button);
      }
      // An open release whose milestone the daemon read names its issues under its sentence (#1238). Where a line offers "Hand over", the plan of the release's version is asked once at this opening, for the setup a hand-over runs, which the row shows before a press sends (W1).
      const release = held.releases.find((kept) => kept.id === row.id);
      const issues = release === undefined ? null : releaseIssues(release, held.releases, [...held.workItems, ...held.archived]);
      if (issues !== null) {
        if (setupRequest === undefined && issues.lines.some((line) => line.handsOver)) askSetup(row.version);
        drawIssues(item, row, issues);
      }
      return item;
    }),
  );
  fill(milestoneMenu, milestoneOptions(dialog.milestones), String(dialog.shown ?? ""));
  milestoneMenu.disabled = dialog.milestones.state !== "listed" || dialog.milestones.entries.length === 0;
  say("release-milestones-says", listSays(dialog.milestones, { none: "The repository holds no open milestone.", cut: "The menu holds the first 100 open milestones. More may stand on GitHub." }));
  const shownIssues = dialog.shown === null ? undefined : dialog.issues.get(dialog.shown);
  say("release-issues-says", dialog.shown === null ? "" : listSays(shownIssues, { none: "The milestone holds no open issue.", cut: "The list holds the milestone's first 100 open issues. More may stand on GitHub." }));
  byId("release-issues").replaceChildren(
    ...issueRows(dialog).map(({ number, title, picked }) => {
      const box = Object.assign(document.createElement("input"), { type: "checkbox", checked: picked });
      box.addEventListener("change", () => {
        // Picking an issue or letting one go withdraws an ask that runs, whose answer would name other issues than the dialog holds.
        const change = picksChanged(dialog, toggled(dialog.picks, { number, title }));
        dialog = change.dialog;
        if (change.withdraws !== null) sendWithdrawal(change.withdraws);
        showRelease();
      });
      const label = document.createElement("label");
      label.className = "check";
      label.append(box, `#${String(number)} ${title}`);
      const item = document.createElement("li");
      item.append(label);
      return item;
    }),
  );
  byId("release-picks").replaceChildren(
    ...dialog.picks.map((pick, index) => {
      const item = document.createElement("li");
      const named = Object.assign(document.createElement("div"), { className: "pick" });
      named.append(Object.assign(document.createElement("span"), { textContent: `#${String(pick.number)} ${pick.title}` }));
      // Under the title, the issue's track and its line of grounds where the proposal shown names it.
      const line = pickLine(dialog, pick.number);
      if (line !== "") named.append(Object.assign(document.createElement("p"), { className: "grounds", textContent: line }));
      item.append(named);
      if (index > 0) {
        const up = Object.assign(document.createElement("button"), { type: "button", className: "quiet", textContent: "Earlier" });
        up.addEventListener("click", () => {
          dialog = { ...dialog, picks: earlier(dialog.picks, index) };
          showRelease();
        });
        item.append(up);
      }
      return item;
    }),
  );
  say("release-picks-says", dialog.picks.length === 0 ? "Pick the release's issues in the order they run." : "");
  const press = proposePress(dialog);
  proposeButton.textContent = press.label;
  proposeButton.disabled = press.off;
  // The sentence under the press stands in the form of a field's hint, and an ask that failed in the form of a refusal, in the same place.
  const { says, refusal } = proposalSays(dialog);
  say("release-proposal-says", refusal ? "" : says);
  say("release-proposal-refusal", refusal ? says : "");
  const move = versionMoveOf(dialog.picks, dialog.versionMove);
  fill(moveMenu, dialog.picks.map(({ number, title }) => ({ value: String(number), label: `#${String(number)} ${title}` })), String(move ?? ""));
  moveMenu.disabled = dialog.picks.length === 0;
  say("release-plan", planSays(dialog));
  fill(routeMenu, RELEASE_ROUTES, dialog.route);
  fill(destinationMenu, destinationOptions(dialog), destinationOf(dialog));
  fill(mergerMenu, mergerOptions(dialog), dialog.releaseMerge);
  if (!waiting(RELEASE)) RELEASE.button.disabled = false;
}

/**
 * Draws in an open release's row what it names of its milestone's issues
 * (#1238, S1, S2, W1 and W4): a line for each open issue, with "Hand over" at
 * its end where no work item of the release was made from it, which sends
 * nothing until the plan of the setup answered with no refusal and while
 * another press of it waits on the daemon, then the row's sentences, and,
 * where a line offers "Hand over", what a hand-over's work item runs.
 */
function drawIssues(item: HTMLLIElement, row: { id: number; version: string }, issues: ReleaseIssues): void {
  item.classList.add("issues");
  if (issues.lines.length > 0) {
    const list = document.createElement("ul");
    list.setAttribute("aria-label", `Open issues of the milestone of release ${row.version}`);
    list.append(
      ...issues.lines.map((line) => {
        const entry = document.createElement("li");
        entry.append(Object.assign(document.createElement("span"), { textContent: line.says }));
        if (line.handsOver) {
          const button = Object.assign(document.createElement("button"), { type: "button", className: "quiet", textContent: HAND_OVER });
          button.disabled = handing !== undefined || takeOnOf(dialog, row.id, line.number) === null;
          button.addEventListener("click", () => handOver(row.id, line.number));
          entry.append(button);
        }
        return entry;
      }),
    );
    item.append(list);
  }
  const offers = issues.lines.some((line) => line.handsOver);
  for (const sentence of [...issues.says, ...(offers ? [handOverSays(dialog.setup)] : [])]) item.append(Object.assign(document.createElement("p"), { className: "field-hint", textContent: sentence }));
}

/** Asks the daemon for the plan of a release's version, for the setup each work item of a hand-over runs (W1). The setup is the repository's whichever version the plan reads, so the dialog asks once at an opening. */
function askSetup(version: string): void {
  const repo = folder();
  if (repo === undefined) return;
  setupRequest = request();
  send({ type: "planRelease", requestId: setupRequest, repo, version });
}

/** Sends the press of "Hand over" for one issue of the release of that id, with the setup command the row showed, where the dialog holds that setup and no other press of it waits on the daemon (W1, W2). Its `done` is `takeHandOverDone`'s, and its refusal `takeReleaseRefusal`'s. */
function handOver(release: number, issue: number): void {
  const message = takeOnOf(dialog, release, issue);
  if (message === null || handing !== undefined) return;
  handing = request();
  RELEASE.error.textContent = "";
  send({ type: "takeOnIssues", requestId: handing, ...message });
  showRelease();
}

/** Takes the daemon's `done` where it answers the press of "Hand over": the lists that came before it hold the issue's work item, so the row, drawn again, offers no "Hand over" for it, and the others send again (W3). It answers whether the `done` was the press's. */
export function takeHandOverDone(requestId: number): boolean {
  if (handing === undefined || requestId !== handing) return false;
  handing = undefined;
  if (releaseDialogElement.open) showRelease();
  return true;
}

/** Opens the dialog on a repository: it asks the daemon for the repository's open milestones, with every field empty and the answers on their first choices. */
export function openRelease(id: number): void {
  const repository = repositoryOf(id);
  if (!repository || !opened(RELEASE)) return;
  repositoryId = id;
  dialog = OPENED;
  issuesRequests.clear();
  planRequest = undefined;
  presses.clear();
  setupRequest = undefined;
  handing = undefined;
  versionField.value = "";
  orderField.value = "";
  milestonesRequest = request();
  send({ type: "listMilestones", requestId: milestonesRequest, repo: repository.folder });
  showRelease();
  versionField.focus();
}

/** Sends the withdrawal of the ask of `asked`, and lets go of the answers of both. */
function sendWithdrawal(asked: number): void {
  const requestId = request();
  letGo.add(asked);
  letGo.add(requestId);
  send({ type: "withdrawProposal", requestId, asked });
}

/** Withdraws the dialog's ask that runs, where one runs: at the press that withdraws it and at the dialog's close (A3). */
function withdrawAsk(): void {
  const running = dialog.proposal.asking;
  if (running === null) return;
  dialog = withdrawn(dialog);
  sendWithdrawal(running);
}

/** Takes the daemon's proposal, which fills the version, the picks' order, the issue that moves the version and the order's text, and asks the plan of the proposed version as of a typed one (A4). An answer to no ask that runs is taken and changes nothing (A8). */
function takeProposal(message: ReleaseProposal): boolean {
  if (letGo.delete(message.requestId)) return true;
  const taken = proposalTaken(dialog, message);
  if (taken === null) return false;
  dialog = taken;
  versionField.value = dialog.version;
  orderField.value = dialog.order;
  askPlan();
  showRelease();
  return true;
}

/** Ends the dialog's ask that runs where the window's connection to the daemon closed: the dialog says that the proposal did not arrive (A7). */
export function releaseConnectionClosed(): void {
  dialog = connectionClosed(dialog);
  if (releaseDialogElement.open) showRelease();
}

/** Shows the milestone of that number, and asks for its open issues where the dialog has not asked at this opening. */
function showMilestone(number: number): void {
  const repo = folder();
  dialog = { ...dialog, shown: number };
  if (repo !== undefined && !dialog.issues.has(number)) {
    const requestId = request();
    issuesRequests.set(requestId, number);
    dialog = { ...dialog, issues: new Map([...dialog.issues, [number, { state: "asked" }]]) };
    send({ type: "listMilestoneIssues", requestId, repo, milestone: number });
  }
  showRelease();
}

/** Asks the daemon for the plan of the version typed, once the typing pauses. The request's id is taken at the call, so an answer to an earlier request still on its way is let go from then on. */
function askPlan(): void {
  clearTimeout(planTimer);
  const requestId = request();
  planRequest = requestId;
  planTimer = setTimeout(() => {
    const repo = folder();
    const version = versionField.value.trim();
    if (repo === undefined || version === "") return;
    send({ type: "planRelease", requestId, repo, version });
  }, PLAN_WAIT_MS);
}

/** Takes the daemon's answer to one of the dialog's lists or its plan, to its ask for a proposal, or to a press of it, and answers whether the message was one. */
export function takeRelease(message: ServerMessage): boolean {
  if (message.type === "milestones" && message.requestId === milestonesRequest) {
    dialog = { ...dialog, milestones: { state: "listed", entries: message.milestones, cut: message.cut } };
    const [first] = message.milestones;
    if (first !== undefined) showMilestone(first.number);
    else showRelease();
    return true;
  }
  if (message.type === "milestoneIssues" && issuesRequests.has(message.requestId)) {
    const number = issuesRequests.get(message.requestId) ?? message.milestone;
    issuesRequests.delete(message.requestId);
    dialog = { ...dialog, issues: new Map([...dialog.issues, [number, { state: "listed", entries: message.issues, cut: message.cut }]]) };
    showRelease();
    return true;
  }
  if (message.type === "releasePlan" && message.requestId === planRequest) {
    dialog = { ...dialog, plan: { version: message.version, answer: message } };
    showRelease();
    return true;
  }
  if (message.type === "releasePlan" && message.requestId === setupRequest) {
    dialog = { ...dialog, setup: message };
    showRelease();
    return true;
  }
  if (message.type === "releaseProposal") return takeProposal(message);
  if (message.type === "releaseOpened" && presses.delete(message.requestId)) {
    // The release reads open, and the inbox lists its work items: the dialog closes.
    answered(message.requestId, null);
    return true;
  }
  return false;
}

/** Takes the refusal of one of the dialog's lists, its plan or its ask for a proposal, said in its place, or of an ask it withdrew or a withdrawal, said nowhere, and answers whether it was one. A refused press is the dialog's error's to show (./dialog, `answered`). */
export function takeReleaseRefusal(refusal: { requestId?: number; message: string; unknown?: true }): boolean {
  const { requestId } = refusal;
  if (requestId === undefined) return false;
  if (requestId === milestonesRequest) {
    dialog = { ...dialog, milestones: refusedList(refusal) };
    showRelease();
    return true;
  }
  const number = issuesRequests.get(requestId);
  if (number !== undefined) {
    issuesRequests.delete(requestId);
    dialog = { ...dialog, issues: new Map([...dialog.issues, [number, refusedList(refusal)]]) };
    showRelease();
    return true;
  }
  if (requestId === planRequest) {
    dialog = { ...dialog, plan: { version: versionField.value.trim(), answer: { error: refusedList(refusal).says } } };
    showRelease();
    return true;
  }
  if (requestId === setupRequest) {
    dialog = { ...dialog, setup: { error: refusedList(refusal).says } };
    showRelease();
    return true;
  }
  // A refused press of "Hand over" is shown where the dialog shows a refused opening, above its foot, with the window's own sentence where the daemon does not know the press (W3).
  if (handing !== undefined && requestId === handing) {
    handing = undefined;
    RELEASE.error.textContent = refusedList(refusal).says;
    if (releaseDialogElement.open) showRelease();
    return true;
  }
  // The refusal of an ask the dialog withdrew, or of a withdrawal, is said nowhere; the refusal of the ask that runs is said under the press (A6).
  if (letGo.delete(requestId)) return true;
  const failed = proposalFailed(dialog, refusal);
  if (failed !== null) {
    dialog = failed;
    showRelease();
    return true;
  }
  presses.delete(requestId);
  return false;
}

/** Wires the dialog's fields and buttons. */
export function initRelease(): void {
  byId("release-cancel").addEventListener("click", () => releaseDialogElement.close());
  // Whatever closes the dialog, "Cancel", the Escape key, a release that opened or a repository the window no longer lists, withdraws its ask that runs (A3).
  releaseDialogElement.addEventListener("close", withdrawAsk);
  // The press asks the daemon for a proposal of the picked issues, and while the ask runs withdraws it. It sends nothing through ./dialog's `ask`, so every other control, the press that opens the release among them, works while the session runs (A2).
  proposeButton.addEventListener("click", () => {
    const repo = folder();
    const issues = askedIssues(dialog);
    if (dialog.proposal.asking !== null) withdrawAsk();
    else if (repo !== undefined && issues !== null) {
      const requestId = request();
      dialog = asked(dialog, requestId);
      send({ type: "proposeRelease", requestId, repo, issues });
    }
    showRelease();
  });
  milestoneMenu.addEventListener("change", () => showMilestone(Number(milestoneMenu.value)));
  versionField.addEventListener("input", () => {
    dialog = { ...dialog, version: versionField.value };
    showRelease();
    askPlan();
  });
  orderField.addEventListener("input", () => {
    dialog = { ...dialog, order: orderField.value };
  });
  moveMenu.addEventListener("change", () => {
    dialog = { ...dialog, versionMove: Number(moveMenu.value) };
  });
  routeMenu.addEventListener("change", () => {
    dialog = { ...dialog, route: routeMenu.value as ReleaseRoute };
    showRelease();
  });
  destinationMenu.addEventListener("change", () => {
    dialog = { ...dialog, destination: destinationMenu.value as DestinationChoice };
  });
  mergerMenu.addEventListener("change", () => {
    dialog = { ...dialog, releaseMerge: mergerMenu.value as ReleaseMerger };
  });
  byId<HTMLFormElement>("release-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const repo = folder();
    if (repo === undefined) return;
    const opening = openingOf(dialog, repo);
    if ("refusal" in opening) {
      RELEASE.error.textContent = opening.refusal;
      return;
    }
    ask(RELEASE, (requestId) => (presses.add(requestId), { type: "openRelease", requestId, ...opening }));
    showRelease();
  });
}
