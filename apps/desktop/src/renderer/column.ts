// The right column of a work item's view, below its facts and its detail:
// the questions the work item is parked with, which it answers there, the
// questions of its batch, the hold on its account's usage limit
// (./usage-hold), the wait of its chain for its request or for other work
// (./wait), the list of the daemon's chain with the line of
// the check its chain ran last, the inspection's place with the sentence of the work
// item's chain and the control that starts the chain
// (./new-inspection), and its pull request with a failed check's output (./check-output), what others wrote on it (./pull-request-comments), the control that retries its stopped pull request stage (./pull-request-retry) and its merge button. What each says is a function of a
// module of ./view/. The column's facts and its detail above them are drawn
// by ./work-item-view, `showView`.
import type { HeadlessInfo } from "../shared/protocol-sessions";
import type { WorkItem } from "../shared/protocol-work-item";
import { keepKeyboard } from "./keyboard";
import { draws } from "./draws";
import { byId, drawMark, headlessIcon, held, part, request, row, markPlace, send } from "./shared";
import { chainList, chainSays, CHECK_OUTPUT_SHOWS, GATE_OUTPUT_SHOWS, type GateLine, type GateOutput, headlessKey, type HeadlessLine, PROMPT_HIDES, PROMPT_SHOWS, pullRequestFacts, type PullRequestFacts, withHeadless, withoutHeadless } from "./view/facts";
import { askCheckOutput, checkOutputRead, initCheckOutput } from "./check-output";
import { checkPickBox, initPullRequestComments, showPullRequestComments } from "./pull-request-comments";
import { type CheckPick, commentsFacts } from "./view/pull-request-comments";
import { initMerge, showMerge } from "./merge-pull-request";
import { untakenSays } from "./view/inspection";
import { showOpenPullRequest } from "./open-pull-request";
import { initPullRequestRetry, showPullRequestRetry } from "./pull-request-retry";
import { inspectionApartSays } from "../shared/inspection-apart";
import { inspectionShown } from "./view/inspection-words";
import { drawNewInspection, newInspectionControl } from "./new-inspection";
import { drawUsageHold, initUsageHold } from "./usage-hold";
import { drawWait, initWait } from "./wait";
import { stageAhead, stageDiskSays } from "./view/machine";
import { answerAfterMergeSays, answersFor, askedSection, batchSection } from "./view/questions";
import { offersSettle } from "./view/settle";
import { viewed, screenOf, front } from "./screens";

// The key of the section of questions as it is drawn (./view/questions, `askedSection`). The section is drawn again only where the key differs, so what a person chose and typed in it stays through the lists the daemon sends meanwhile.
let questionsDrawn: string | undefined;
// The key of the lines of the list of the daemon's chain as they are drawn (./view/facts, `headlessKey`). They are drawn again only where the key differs, so a button the keyboard is on stays through the lists the daemon sends meanwhile.
let chainDrawn: string | undefined;
// The request the section's answers are waiting on: "Send answers" stays off until the daemon answers.
let answersRequest: number | undefined;
// The address of the pull request the view shows, which a press of its row opens.
let pullRequestUrl: string | undefined;
// The key of the rows of the pull request section's checks as they are drawn: the work item and the rows' facts. They are drawn again only where the key differs.
let checksDrawn: string | undefined;
// What the window last read of a gate's output (./view/facts, `GateOutput`), which stands under the line of the run it was read of.
let gateRead: GateOutput | null = null;
// The request a press of "Show output" is waiting on, with the work item and the run whose line was pressed.
let gateRequest: { requestId: number; workItemId: number; startedAt: number } | undefined;
// The sessions whose whole prompt stands under their line, each by its key (./view/facts, `promptKey`).
const promptsOpened = new Set<string>();
// What a press of "Answer the questions" does: it opens the question screen at the request it names.
let openQuestions: (batch: number) => void = () => {};
// The request "Answer the questions" opens the question screen at, while the section holds the button.
let batchOpens: number | null = null;
const chainListElement = byId<HTMLUListElement>("view-chain");
const questionsSection = byId("questions");
const questionsHead = byId("questions-head");
const questionsAge = byId("questions-age");
const questionsList = byId("questions-list");
const questionsMerged = byId("questions-merged");
const questionsError = byId("questions-error");
const questionsSubmit = byId<HTMLButtonElement>("questions-submit");
const batchElement = byId("batch");
const batchHead = byId("batch-head");
const batchList = byId("batch-list");
const batchOpen = byId<HTMLButtonElement>("batch-open");
const inspectionHead = byId("view-inspection-head");
const inspectionWhy = byId("view-inspection-why");
// The inspection's place at the view's foot is made once, and drawn again for each work item the view shows.
const viewMark = markPlace("view", inspectionShown(null));
const inspectionSays = byId("inspection-says");
const pullRequestSection = byId("view-pull-request");
const pullRequestList = byId("pull-request-list");

/** The gate's line of the list of the daemon's chain, in the form of a headless session's line: the mark and the word of its state, the words "Broad gate", or the name of the check the run is of, with the command, "Stop" while the command runs, "Show output" where the daemon kept what it printed, the failure of a gate that failed, and what the window last read of this run's output. */
function gateItem(workItemId: number, line: GateLine): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "gate";
  const prompt = part("prompt", `${line.head} `);
  // The command is plain text, never markup.
  prompt.append(part("command", line.command));
  const head = row(headlessIcon(line.state, line.words), prompt, part(`state ${line.state}`, line.words));
  if (line.stop) {
    const stop = document.createElement("button");
    stop.className = "quiet";
    stop.textContent = "Stop";
    stop.title = `Stop the command of ${line.named}`;
    stop.dataset.answer = "gate:stop";
    // The run is named by its start, so "Stop" of the next check's run is another control.
    stop.dataset.keyboard = `stop-check ${String(workItemId)} ${String(line.startedAt)}`;
    stop.addEventListener("click", () => send({ type: "stopGate", requestId: request(), workItemId }));
    head.append(stop);
  }
  if (line.output) {
    const show = document.createElement("button");
    show.className = "quiet";
    show.textContent = GATE_OUTPUT_SHOWS;
    show.title = `Show what the command of ${line.named} printed`;
    show.dataset.answer = "gate:output";
    show.dataset.keyboard = `check-printed ${String(workItemId)} ${String(line.startedAt)}`;
    show.addEventListener("click", () => {
      gateRequest = { requestId: request(), workItemId, startedAt: line.startedAt };
      send({ type: "readGateOutput", requestId: gateRequest.requestId, workItemId });
    });
    head.append(show);
  }
  item.append(head, part("answer", line.text));
  if (line.printed) {
    if (line.printed.note) item.append(part("output-note", line.printed.note));
    // What the command printed is plain text, never markup, whole, with its line breaks kept by the style.
    item.append(part("error-output", line.printed.text));
  }
  return item;
}

/**
 * Takes what the daemon answered a press of "Show output" with, and answers
 * whether the request was that press's: the text stands under the line of
 * the run whose line was pressed, where the view still draws that run.
 */
export function takeGateOutput(requestId: number, output: { text: string; cut: boolean }): boolean {
  if (requestId !== gateRequest?.requestId) return false;
  gateRead = { workItemId: gateRequest.workItemId, startedAt: gateRequest.startedAt, ...output };
  gateRequest = undefined;
  showChainList();
  return true;
}

/** A headless session's line of the list of the daemon's chain: the mark and the word of its state, its name on one line, "Stop" while it works or waits, "Show prompt" or "Hide prompt", its whole prompt while the person has it open, its answer or its error, and what a failed session's process printed on its error stream. */
function sessionItem(line: HeadlessLine): HTMLLIElement {
  const item = document.createElement("li");
  const head = row(headlessIcon(line.mark, line.words), part("session-name", line.name), part(`state ${line.mark}`, line.words));
  if (line.stop) {
    const stop = document.createElement("button");
    stop.className = "quiet";
    stop.textContent = "Stop";
    stop.title = "Stop this session";
    stop.dataset.keyboard = `stop-session ${String(line.id)}`;
    stop.addEventListener("click", () => send({ type: "stopHeadless", requestId: request(), id: line.id }));
    head.append(stop);
  }
  const show = document.createElement("button");
  show.type = "button";
  show.className = "quiet";
  show.textContent = line.opened ? PROMPT_HIDES : PROMPT_SHOWS;
  show.title = line.opened ? "Hide what this session was asked" : "Show what this session was asked";
  show.setAttribute("aria-expanded", String(line.opened));
  show.dataset.keyboard = `session-prompt ${line.promptKey}`;
  show.addEventListener("click", () => {
    if (!promptsOpened.delete(line.promptKey)) promptsOpened.add(line.promptKey);
    showChainList();
  });
  head.append(show);
  item.append(head);
  // The prompt, the answer and the error output are plain text, never markup, and their line breaks are kept by the style.
  if (line.opened) item.append(part("whole-prompt", line.prompt));
  item.append(part("answer", line.text));
  if (line.errorOutput) item.append(part("error-output", line.errorOutput));
  return item;
}

/**
 * Draws the list of the daemon's chain at the view's foot, above the inspection's
 * place (./view/facts, `chainList`): the line of the check the work item's
 * chain ran last, first, and the work item's headless sessions, or no list where it
 * holds no line. The line of a session that works or waits offers
 * "Stop", which asks the daemon to stop it; the daemon answers
 * `done`, and the `headless` that follows carries the session as failed.
 * Every session's line shows its whole prompt at a press of "Show prompt"
 * and takes it away at the next.
 * The lines are drawn again only where the list's key is another (./view/facts,
 * `headlessKey`), so every `inbox` that changes nothing they show leaves
 * them, and the keyboard, as they are. Where they are drawn again while the
 * keyboard is on a button of a line, the same button takes it back, where it
 * is still drawn (./keyboard).
 */
export function showChainList(): void {
  const workItem = viewed();
  if (!workItem) return;
  const { gate, lines, drawn } = chainList(held.headless, workItem, gateRead, promptsOpened);
  const key = headlessKey(workItem.id, lines, gate);
  if (key === chainDrawn) return;
  chainDrawn = key;
  chainListElement.hidden = !drawn;
  const items = [
    ...(gate ? [gateItem(workItem.id, gate)] : []),
    ...lines.map(sessionItem),
  ];
  keepKeyboard(chainListElement, () => chainListElement.replaceChildren(...items));
}

/**
 * Draws the section that holds the questions the view's work item is parked
 * with: every question at once, each with who asks where the record says
 * it, its grounds, its options as radio buttons, what each implies, and a
 * field for another answer, the question's default chosen. A question that
 * names no option has the field alone. While the work item is parked the
 * section carries the class of what needs the person, and the theme gives
 * it that edge. After the answer the section lists each question with its
 * answer, until the look the window holds has each as answered. It is
 * hidden from then on, and for a work item that never was parked. The age
 * is said anew at each call. The questions are drawn again only where the
 * section's key is another, so a choice and a typed answer stay, with the
 * keyboard and a composition under way, through every `inbox` that arrives
 * meanwhile.
 */
export function showQuestions(workItem: WorkItem): void {
  const section = askedSection(workItem, Date.now(), held.lastLook);
  questionsSection.hidden = !section;
  if (!section) {
    questionsDrawn = undefined;
    questionsList.replaceChildren();
    return;
  }
  questionsSection.classList.toggle("waiting", section.parked);
  questionsHead.textContent = section.head;
  questionsAge.textContent = section.age;
  questionsMerged.textContent = answerAfterMergeSays(workItem, offersSettle(held.repositories.find(({ id }) => id === workItem.repoId)));
  if (section.key === questionsDrawn) return;
  questionsDrawn = section.key;
  answersRequest = undefined;
  questionsError.textContent = "";
  questionsSubmit.hidden = !section.parked;
  questionsSubmit.disabled = false;
  questionsList.replaceChildren(
    ...section.questions.map((question) => {
      // A question's text, an option and an answer are plain text, never markup.
      if (!section.parked) {
        const answered = document.createElement("div");
        answered.className = "question";
        answered.append(part("asks", question.asks), part("answer", question.answer ?? ""));
        return answered;
      }
      const field = document.createElement("fieldset");
      field.className = "question";
      field.dataset.question = String(question.id);
      const asks = document.createElement("legend");
      asks.className = "asks";
      asks.textContent = question.asks;
      const other = document.createElement("input");
      other.className = "other-answer";
      other.autocomplete = "off";
      other.setAttribute("aria-label", `Another answer to: ${question.asks}`);
      const choice = (value: string, checked: boolean, ...words: HTMLElement[]): HTMLElement => {
        const label = document.createElement("label");
        label.className = "option";
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = `question-${question.id}`;
        radio.value = value;
        radio.checked = checked;
        label.append(radio, ...words);
        return label;
      };
      // Who asks and why the question is the person's are plain text, never markup.
      field.append(asks, part("by", question.by), part("grounds", question.grounds), ...question.options.map((option, index) => choice(String(index), index === question.chosen, part("label", option.label), part("default", option.mark), part("implies", option.implies))));
      if (question.options.length > 0) {
        field.append(choice("other", false, part("label", "Another answer")));
        // Words typed as another answer choose it.
        other.addEventListener("input", () => {
          const radio = field.querySelector<HTMLInputElement>('input[type="radio"][value="other"]');
          if (radio) radio.checked = true;
        });
      }
      field.append(other);
      return field;
    }),
  );
}

/**
 * Draws the section that lists the questions of the batch of the view's
 * work item (./view/questions, `batchSection`): while one stands open, the open ones
 * without fields, with the edge of what needs the person and "Answer the
 * questions" where its request is ready, which opens the question screen at
 * that request; afterwards each question with its answer, until the look
 * the window holds has each as answered. It is hidden from then on, and for
 * a work item that holds no question of the batch.
 */
export function showBatch(workItem: WorkItem): void {
  const section = batchSection(workItem, held.workItems, held.lastLook);
  batchElement.hidden = !section;
  batchOpens = section?.opens ?? null;
  batchOpen.hidden = batchOpens === null;
  if (!section) {
    batchList.replaceChildren();
    return;
  }
  batchElement.classList.toggle("waiting", section.waiting);
  batchHead.textContent = section.head;
  // A question's text and an answer are plain text, never markup.
  batchList.replaceChildren(
    ...section.questions.map(({ asks, answer }) => {
      const line = document.createElement("div");
      line.className = "question";
      line.append(part("asks", asks), ...(answer === null ? [] : [part("answer", answer)]));
      return line;
    }),
  );
}

/**
 * Sends the answers of the section as "Send answers" asks: for each
 * question the option chosen or the words typed as another answer. The
 * daemon writes them into the work item's record, which ends the park where
 * no question of its batch stands open, and the `inbox` after its `done`
 * carries the questions as answered. It refuses an empty answer, and the
 * section shows its refusal.
 */
function sendAnswers(): void {
  const workItem = viewed();
  const section = workItem && askedSection(workItem, Date.now(), held.lastLook);
  // One request per answer: a second press before the daemon has answered would send the answers twice.
  if (!workItem || !section?.parked || answersRequest !== undefined) return;
  const fields = section.questions.map((question) => questionsList.querySelector<HTMLElement>(`[data-question="${question.id}"]`));
  const choices = fields.map((field) => {
    // A question that names no option has the field alone, whose words are its answer.
    if (!field?.querySelector('input[type="radio"]')) return "other";
    const chosen = field.querySelector<HTMLInputElement>('input[type="radio"]:checked');
    return chosen ? (chosen.value === "other" ? "other" : Number(chosen.value)) : null;
  });
  const typed = fields.map((field) => field?.querySelector<HTMLInputElement>("input.other-answer")?.value ?? "");
  answersRequest = request();
  questionsError.textContent = "";
  questionsSubmit.disabled = true;
  send({ type: "answerQuestions", requestId: answersRequest, workItemId: workItem.id, answers: answersFor(section.questions, choices, typed) });
}

/**
 * Draws the view's foot for the view's work item: the inspection's place and its
 * words for the inspection its branch's head holds, or the words of its route
 * where it holds none and the route takes none (./view/inspection-words,
 * `inspectionShown`; ./view/inspection, `untakenSays`), with the inspection's
 * sentence under its head where the inspection lapsed, or the sentence of
 * GitHub's check `inspection` that failed at the cleared head of the open
 * pull request (../shared/inspection-apart, `inspectionApartSays`), and the sentence of the
 * work item's chain (./view/facts, `chainSays`) under them, then, after
 * those words, "New inspection", "First inspection" or "Continue chain" where
 * the work item offers a start of its chain, with the refusal of its last press under it (./new-inspection),
 * and the hold on its account's usage limit above the list of the daemon's
 * chain, where its chain rests on that limit (./usage-hold), or the wait of
 * its chain for its request or for other work there (./wait).
 */
export function showInspection(workItem: WorkItem): void {
  const shown = inspectionShown(workItem.inspection, untakenSays(workItem));
  drawMark(viewMark, shown);
  inspectionHead.textContent = shown.words;
  // The daemon's sentence and GitHub's title are plain text, never markup. A cleared inspection leaves the line empty, and the check's sentence stands there where the two answers part.
  inspectionWhy.textContent = shown.why === "" ? (inspectionApartSays(workItem) ?? "") : shown.why;
  inspectionSays.textContent = chainSays(workItem, stageAhead(workItem, held.machine), stageDiskSays(workItem, held.machine));
  drawNewInspection(workItem);
  drawUsageHold(workItem.id);
  drawWait(workItem.id);
}

/**
 * A check's row of the view's pull request section: its mark, its name and
 * its state's word, on a button that opens the check where GitHub gave it an
 * address. A failed check's row ends with "Show output" where the daemon
 * keeps text of the failure, which asks the daemon for it
 * (./check-output, `askCheckOutput`), and under it stand the sentence of
 * its output (./view/facts, `CheckRowOutput`) and the text the window read,
 * whole and wrapped, with a sign in the place of what a person cannot see, as
 * in the check's name, and with the note of a cut start above it. A check that
 * failed at the head opens its row with the box that picks it for the hand
 * to the crafter (./pull-request-comments, `checkPickBox`), and a check
 * handed already ends it with the batch it was handed in, in place of the
 * box (`pick`). The row's controls name the check by its name and its address
 * on GitHub, since two workflows can each hold a check of one name.
 */
function checkItem(workItemId: number, { name, check: called, mark, words, link, output }: PullRequestFacts["rows"][number], pick: CheckPick | undefined): HTMLLIElement {
  const item = document.createElement("li");
  const named = JSON.stringify([workItemId, called, link]);
  const check = document.createElement(link === null ? "div" : "button");
  check.className = "row check";
  // A check's name is plain text, never markup.
  check.append(headlessIcon(mark, words), part("name", name), part(`words state ${mark}`, words));
  if (link !== null) {
    (check as HTMLButtonElement).type = "button";
    check.title = `Open the check ${name} on GitHub`;
    check.dataset.keyboard = `open-check ${named}`;
    check.addEventListener("click", () => void window.owlery.openLink(link));
  }
  item.append(check);
  if (pick !== undefined) {
    item.classList.add("failed-check");
    if (pick.pickable) {
      const box = checkPickBox(workItemId, pick);
      box.dataset.keyboard = `pick-check ${named}`;
      item.prepend(box);
    }
    else item.append(part("check-state", pick.state));
  }
  if (output === undefined) return item;
  item.classList.add("failed-check");
  if (output.offer) {
    const show = document.createElement("button");
    show.type = "button";
    show.className = "quiet";
    show.textContent = CHECK_OUTPUT_SHOWS;
    show.title = `Show what GitHub gave of the failure of ${name}`;
    show.dataset.keyboard = `check-output ${named}`;
    show.addEventListener("click", () => askCheckOutput(workItemId, called, output.head, output.since));
    item.append(show);
  }
  // The daemon's sentence, the note and the text are plain text, never markup, and the text's line breaks are kept by the style.
  if (output.says !== "") item.append(part("check-says", output.says));
  if (output.shown !== null) {
    if (output.shown.note !== "") item.append(part("output-note", output.shown.note));
    item.append(part("check-output", output.shown.text));
  }
  return item;
}

/**
 * Draws the view's work item's pull request under the inspection's place (./view/facts,
 * `pullRequestFacts`), the control that retries its stopped pull request
 * stage where the work item offers it (./pull-request-retry), and the control
 * that opens one where the press offers it (`./open-pull-request.ts`), or
 * hides the section where it has none of them: its number
 * and its state on a row that opens it, the result of its checks, a row for
 * each check (`checkItem`), which opens the check where GitHub gave it an
 * address and shows a failed check's output, how
 * many more checks GitHub listed, what logins other than the person's own
 * wrote on it (./pull-request-comments, `showPullRequestComments`), which is
 * drawn for a work item with no pull request too, so the part holds nothing
 * of the work item the view showed before, why
 * Owlery holds a merge it was delegated,
 * that the repository's push hook did not check this branch's files,
 * why the last read failed, and after them the control that retries the
 * stage, then, in the elements the two share, the control or the merge button (./merge-pull-request, `showMerge`). Each address
 * goes to the main process, which opens an `http` or `https` one alone, and
 * none in an app started in the background.
 */
export function showPullRequest(workItem: WorkItem): void {
  // The control that opens the pull request and the merge button stand in the same elements, the merge's where the pull request is open or merged and the control's where none is stored open or merged and no retry of the stopped pull request stage stands, which stands in an element of its own before them; the section shows while any of them does.
  const retried = showPullRequestRetry(workItem);
  const offered = showOpenPullRequest(workItem);
  const merging = showMerge(workItem);
  byId("pull-request-offer").hidden = !offered && !merging;
  const facts = pullRequestFacts(workItem, checkOutputRead());
  pullRequestSection.hidden = facts === null && !offered && !merging && !retried;
  pullRequestUrl = facts?.url;
  for (const part of [byId("pull-request-open"), byId("pull-request-checks")]) part.hidden = facts === null;
  if (facts === null) {
    for (const id of ["pull-request-more", "pull-request-held", "pull-request-push-hooks", "pull-request-failure", "pull-request-rewrite-failure"]) byId(id).textContent = "";
    pullRequestList.replaceChildren();
    checksDrawn = undefined;
    showPullRequestComments(workItem);
    return;
  }
  byId("pull-request-number").textContent = facts.head;
  byId("pull-request-state").textContent = facts.state;
  byId("pull-request-open").title = `Open ${facts.head} on GitHub`;
  byId("pull-request-checks").textContent = facts.checks;
  const picks = commentsFacts(workItem, null, 0)?.checks ?? [];
  const key = JSON.stringify([workItem.id, facts.rows, picks]);
  // The rows are drawn again only where they differ, so a selection in a failed check's output stays through every `inbox` that changes none of them.
  if (key !== checksDrawn) {
    checksDrawn = key;
    keepKeyboard(pullRequestList, () => pullRequestList.replaceChildren(...facts.rows.map((row) => checkItem(workItem.id, row, row.mark === "failed" ? picks.find((pick) => pick.check.name === row.check) : undefined))));
  }
  showPullRequestComments(workItem);
  byId("pull-request-more").textContent = facts.foot;
  byId("pull-request-held").textContent = facts.held;
  byId("pull-request-push-hooks").textContent = facts.pushHooks;
  byId("pull-request-failure").textContent = facts.failure;
  byId("pull-request-rewrite-failure").textContent = facts.rewriteFailure;
}

/**
 * Takes the daemon's answer to the section's request, `refusal` being its
 * refusal or null for `done`, and answers whether the request was the
 * section's. A refusal is shown in the section, with "Send answers" on
 * again. After `done` the keyboard goes back to the pane in front, since
 * the `inbox` that follows takes the section's controls away.
 */
export function takeAnswers(requestId: number, refusal: string | null): boolean {
  if (requestId !== answersRequest) return false;
  answersRequest = undefined;
  questionsSubmit.disabled = false;
  questionsError.textContent = refusal ?? "";
  if (refusal === null) screenOf(front)?.term.focus();
  return true;
}

/** Takes a headless session the daemon sent into the window's sessions, and draws the list of the daemon's chain, once a press held in the window ended (./draws). */
export function takeHeadless(headless: HeadlessInfo): void {
  held.headless = withHeadless(held.headless, headless);
  draws.draw(showChainList);
}

/** Takes a headless session the daemon took off its list, as its bound keeps the sessions that ended last, out of the window's sessions, and draws the list of the daemon's chain, once a press held in the window ended (./draws). */
export function dropHeadless(id: number): void {
  held.headless = withoutHeadless(held.headless, id);
  draws.draw(showChainList);
}

/** Takes the daemon's refusal of a request: where it was a press of "Show output", no answer is waited for. */
export function requestRefused(requestId: number): void {
  if (requestId === gateRequest?.requestId) gateRequest = undefined;
}

/** Takes the root's opening of the question screen, which "Answer the questions" asks for, puts the inspection's place at the view's foot with the control that starts the chain after its words, and wires the buttons of the hold on the usage limit and its dialog, of the wait of the chain and its dialog, of the pull request, its merge button and the retry of its stopped stage among them, of the questions and of the batch. */
export function initColumn(answerBatch: (batch: number) => void): void {
  openQuestions = answerBatch;
  byId("view-inspection-place").replaceWith(viewMark);
  byId("view-inspection").append(newInspectionControl());
  initUsageHold();
  initWait();
  byId("pull-request-open").addEventListener("click", () => {
    if (pullRequestUrl !== undefined) void window.owlery.openLink(pullRequestUrl);
  });
  initMerge();
  initPullRequestRetry();
  // An answer to a press of a failed check's "Show output" draws the section of the work item in view again, which places the text under the row of the event it was read of.
  initCheckOutput(() => {
    const workItem = viewed();
    if (workItem) showPullRequest(workItem);
  });
  // So does an answer to the read of what others wrote on the pull request, and to a press of its "Set aside".
  initPullRequestComments(() => {
    const workItem = viewed();
    if (workItem) showPullRequest(workItem);
  });
  byId<HTMLFormElement>("questions-form").addEventListener("submit", (event) => {
    event.preventDefault();
    sendAnswers();
  });
  batchOpen.addEventListener("click", () => {
    if (batchOpens !== null) openQuestions(batchOpens);
  });
}
