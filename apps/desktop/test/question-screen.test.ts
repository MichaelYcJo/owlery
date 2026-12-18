// layer: app
// The question screen in the built app: the batch of the work items one
// creation handed over, answered by the keyboard alone. No message of the
// protocol hands over a request of several work items before phase 4 of
// #53, so the case writes the store and the records before the app starts,
// as `decisions-and-questions.test.ts` writes a park's. The daemon's run
// folder holds `repositories.json` with four work items of a temporary
// repository in two requests. The first request, Alpha and Beta, is ready:
// Alpha's record holds the route question and a framer's question of its
// batch, and Beta's two framer's questions. The second request is not ready:
// Gamma holds no batch yet, and Delta one framer's question. The second case
// writes Gamma's `batch: none` while the app runs, which makes the second
// request ready at the daemon's next read of the records. Each worktree
// holds its directory, uncommitted, with its routing and its record. The
// login shell is a script that names no CLI, and the case opens no pane.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { type DecisionRecord, readDecisionRecord, withBatchQuestion, withNoBatch } from "../src/daemon/decision-record-text";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { pause } from "./waits";
import { git, temporaryRepository } from "./repositories";
import { pressRefresh } from "./refresh-press";
import { standIn } from "./stand-ins";

const ROUTE = {
  asks: "Which route does this work item take?",
  grounds: "The issue changes one heading's words.",
  by: "orchestrator",
  sets: "route" as const,
  options: [
    { label: "Whole Owl Chain", implies: "Review rounds, the broad gate, and an inspection by an agent that built none of the work." },
    { label: "Inspection only", implies: "The broad gate and an inspection, with no review round." },
  ],
  default: "Whole Owl Chain",
};
/** A framer's question of the batch, as the frame's commit writes one for a row whose options are not named: one option, `Default`, which is the default. */
const framer = (asks: string, fallback: string) => ({ asks, grounds: `${asks} The issue does not say.`, by: "framer", options: [{ label: "Default", implies: fallback }], default: "Default" });
const DRAFT = framer("Does the screen keep a draft?", "No draft is kept.");
const DATES = framer("Which clock do the dates read?", "The clock of the machine.");
const LIMIT = framer("How many issues may one hand-over take?", "No limit.");
const ZONE = framer("Which time zone do the times of the screen take?", "The machine's.");
const TYPED = "둘 다 아니고, 하루만 보관";
const COMPOSED = "날짜는 한국 시간으로";

describe("the question screen in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;

  /** The directory of the work item whose worktree and branch are named `name`. */
  const directoryOf = (name: string): string => join(made.root, name, "agentory", "threads", `1-${name}`);
  /** The record of that work item as its file reads now. */
  const recordOf = (name: string): DecisionRecord => readDecisionRecord(readFileSync(join(directoryOf(name), RECORD_FILE), "utf8"));
  const text = (selector: string): Promise<string | null> => app.evaluate(`document.querySelector(${JSON.stringify(selector)})?.textContent ?? null`);
  const texts = (selector: string): Promise<string[]> => app.evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].map((element) => element.textContent)`);
  /** Where the keyboard is: the request, the work item and the question it stands in, and the control's kind and value, with whether a radio button is the one chosen. */
  const keyboardOn = (): Promise<{ request: string | null; workItem: string | null; question: string | null; on: string; value: string; checked: boolean }> =>
    app.evaluate(
      `(() => { const e = document.activeElement; return { request: e?.closest?.("section.request")?.dataset.request ?? null, workItem: e?.closest?.(".work-item")?.dataset.workItem ?? null, question: e?.closest?.("fieldset.question")?.dataset.question ?? null, on: e?.type === "radio" ? "radio" : e?.className || e?.tagName || "", value: e?.value ?? "", checked: e?.checked === true }; })()`,
    );
  /** The value of the option chosen in each question of the request's work item, in the screen's order, or null where none is chosen. */
  const chosen = (workItem: number): Promise<(string | null)[]> => app.evaluate(`[...document.querySelectorAll('#questions-screen .work-item[data-work-item="${String(workItem)}"] fieldset.question')].map((field) => field.querySelector('input[type="radio"]:checked')?.value ?? null)`);

  /** A key pressed and let go, with the modifiers given (4 is the Command key), once the question screen holds the keyboard. It types nothing. */
  async function press(code: string, virtualKey: number, modifiers = 0): Promise<void> {
    await app.key("#questions-screen", { code, key: code, windowsVirtualKeyCode: virtualKey, modifiers });
  }
  const enter = (modifiers = 0): Promise<void> => press("Enter", 13, modifiers);

  beforeAll(async () => {
    made = temporaryRepository();
    // The login shell names no CLI and a pane it would start ends at once.
    const shell = join(made.base, "shell");
    standIn(shell, "exit 0");
    const workItem = (id: number, title: string, name: string, request: number, record: string | null) => {
      const worktree = join(made.root, name);
      git(made.repo, "worktree", "add", "--quiet", "-b", `owlery/${name}`, worktree);
      // The work item's directory, uncommitted: the records root with its marker, the routing that names the branch, and the record.
      mkdirSync(directoryOf(name), { recursive: true });
      writeFileSync(join(worktree, "agentory", "README.md"), `${MARKER}\n`);
      writeFileSync(join(directoryOf(name), "routing.md"), routingText(`1-${name}`, `owlery/${name}`, "2026-11-29"));
      if (record !== null) writeFileSync(join(directoryOf(name), RECORD_FILE), record);
      return { id, title, branch: `owlery/${name}`, worktree, createdAt: Date.now() - 60 * 60_000, baseCommit: null, baseBranch: null, pinned: false, muted: false, groupId: null, archivedAt: null, request };
    };
    const workItems = [
      workItem(1, "Alpha", "alpha", 1, withBatchQuestion(withBatchQuestion("", ROUTE), DRAFT)),
      workItem(2, "Beta", "beta", 1, withBatchQuestion(withBatchQuestion("", DATES), LIMIT)),
      workItem(3, "Gamma", "gamma", 2, null),
      workItem(4, "Delta", "delta", 2, withBatchQuestion("", ZONE)),
    ];
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 60 * 60_000, groups: [], workItems };
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: made.root },
      {
        writeRun: (runDir) => writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 5, nextRepositoryId: 2, nextGroupId: 1, nextRequestId: 3, repositories: [repository] })),
      },
    );
    // The app starts in the background, and the page of a window without the system's focus moves no keyboard.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  // The cases share one app, so a dialog or a menu a failed case leaves open would keep every later case from opening one.
  afterEach(atRestAfterFailure(() => app));

  it("leads to the screen from the sidebar and the view, stands the keyboard on the first question's chosen option with every default chosen, moves a choice with the arrows and to the next question with Tab and with Return in a field, chooses \"Another answer\" at a word typed, offers no field to the route question, sends the request at ⌘Return, and drops it from the screen and the count once the records hold each answer (scenarios 7 and 8)", async () => {
    await app.click("#nav-inbox");
    await app.until(`document.querySelectorAll("#inbox-lines button[data-work-item]").length === 4`, "the four lines of the inbox");
    // The ready request's lines wait, each with its own count; the request still being framed says so.
    expect(await text(`#inbox-lines button[data-work-item="1"] .second .says`)).toBe("Waiting for answers (2 questions)");
    expect(await text(`#inbox-lines button[data-work-item="2"] .second .says`)).toBe("Waiting for answers (2 questions)");
    expect(await texts(`#inbox-lines button[data-work-item="3"] .second .says, #inbox-lines button[data-work-item="4"] .second .says`)).toEqual(["Its request is still being framed", "Its request is still being framed"]);
    expect(await text("#nav-questions-count")).toBe("1");
    // Alpha's view lists its batch without fields, and "Answer the questions" opens the screen at its request.
    await app.click(`#inbox-lines button[data-work-item="1"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "Alpha"`, "the view of Alpha");
    expect(await app.evaluate(`[document.getElementById("batch").hidden, document.getElementById("questions").hidden, document.getElementById("batch").classList.contains("waiting")]`)).toEqual([false, true, true]);
    expect(await text("#batch-head")).toBe("Waiting for your answers");
    expect(await texts("#batch-list .asks")).toEqual([ROUTE.asks, DRAFT.asks]);
    expect(await app.evaluate(`document.querySelectorAll("#batch input").length`)).toBe(0);
    await app.click("#batch-open");
    await app.until(`!document.getElementById("questions-screen").hidden`, "the question screen");
    expect(await app.evaluate(`document.getElementById("nav-questions").getAttribute("aria-current")`)).toBe("page");
    expect(await text("#questions-sentence")).toBe("4 questions for 2 work items");
    expect(await texts("#questions-screen section.request")).toHaveLength(1);
    expect(await texts("#questions-screen .work-item-title")).toEqual(["Alpha", "Beta"]);
    expect(await texts("#questions-screen fieldset.question legend")).toEqual([ROUTE.asks, DRAFT.asks, DATES.asks, LIMIT.asks]);
    // The route question takes an option alone; a framer's offers "Another answer" with its field.
    expect(await texts(`#questions-screen .work-item[data-work-item="1"] fieldset[data-question="1"] label.option .label`)).toEqual(["Whole Owl Chain", "Inspection only"]);
    expect(await app.evaluate(`document.querySelectorAll('#questions-screen .work-item[data-work-item="1"] fieldset[data-question="1"] input.other-answer').length`)).toBe(0);
    expect(await texts(`#questions-screen .work-item[data-work-item="1"] fieldset[data-question="2"] label.option .label`)).toEqual(["Default", "Another answer"]);
    expect(await text("#questions-screen .foot .hint")).toBe("⌘Return sends the answers. Each question stands on its default until you choose another.");
    expect([await chosen(1), await chosen(2)]).toEqual([["0", "0"], ["0", "0"]]);
    expect(await keyboardOn()).toEqual({ request: "1", workItem: "1", question: "1", on: "radio", value: "0", checked: true });

    // From here the keyboard alone: the arrows move the route question's choice and back.
    await press("ArrowDown", 40);
    expect(await chosen(1)).toEqual(["1", "0"]);
    await press("ArrowUp", 38);
    expect(await chosen(1)).toEqual(["0", "0"]);
    // Tab on an option moves to the next question, Alpha's framer's, onto its chosen option.
    await press("Tab", 9);
    expect(await keyboardOn()).toMatchObject({ workItem: "1", question: "2", on: "radio", value: "0" });
    // The arrow chooses "Another answer", Tab there reaches its field, and a word typed keeps it chosen.
    await press("ArrowDown", 40);
    expect(await chosen(1)).toEqual(["0", "other"]);
    await press("Tab", 9);
    expect(await keyboardOn()).toMatchObject({ workItem: "1", question: "2", on: "other-answer" });
    await app.type(`#questions-screen .work-item[data-work-item="1"] fieldset[data-question="2"] input.other-answer`, TYPED);
    // Lists that arrive meanwhile draw the screen again and keep what was chosen and typed: the request's head is said anew, and its section is the one that holds them.
    await app.evaluate(`(() => { window.__section = document.querySelector('section.request[data-request="1"]'); window.__section.querySelector("h2").textContent = "drawn before"; })()`);
    await pressRefresh(app);
    await app.until(`document.querySelector('section.request[data-request="1"] h2')?.textContent.startsWith("Handed over")`, "the screen drawn again by the lists the refresh brought");
    expect(await app.evaluate(`document.querySelector('section.request[data-request="1"]') === window.__section`)).toBe(true);
    expect(await chosen(1)).toEqual(["0", "other"]);
    await app.click(`#questions-screen .work-item[data-work-item="1"] fieldset[data-question="2"] input.other-answer`);
    expect(await keyboardOn()).toMatchObject({ workItem: "1", question: "2", on: "other-answer", value: TYPED });
    // Return in the field moves to Beta's first question, and Tab to its second, where a word typed in its field chooses "Another answer".
    await enter();
    expect(await keyboardOn()).toMatchObject({ workItem: "2", question: "1", on: "radio", value: "0" });
    await press("Tab", 9);
    expect(await keyboardOn()).toMatchObject({ workItem: "2", question: "2", on: "radio" });
    await press("Tab", 9);
    // The last question's Tab reaches "Send answers"; Shift Tab is the page's and goes back.
    expect(await keyboardOn()).toMatchObject({ on: "primary send" });
    await press("Tab", 9, 8);
    expect(await keyboardOn()).toMatchObject({ workItem: "2", question: "2" });
    expect(recordOf("alpha").questions.map(({ state }) => state.is)).toEqual(["open", "open"]);

    // ⌘Return sends the request; each record holds its answers, and the screen and the sidebar's count drop it.
    await enter(4);
    await app.until(`document.querySelectorAll("#questions-screen section.request").length === 0`, "the screen without the answered request");
    expect(await text("#questions-sentence")).toBe("No question waits for you.");
    expect(await app.evaluate(`document.getElementById("questions-empty").hidden`)).toBe(false);
    expect(await text("#nav-questions-count")).toBe("");
    expect(recordOf("alpha").questions.map(({ id, asked, state }) => [id, asked, state])).toEqual([
      [1, "batch", { is: "answered", answer: "Whole Owl Chain" }],
      [2, "batch", { is: "answered", answer: TYPED }],
    ]);
    expect(recordOf("beta").questions.map(({ id, state }) => [id, state])).toEqual([
      [1, { is: "answered", answer: "Default" }],
      [2, { is: "answered", answer: "Default" }],
    ]);
    // Alpha's view lists each question with its answer.
    await app.click("#nav-inbox");
    await app.click(`#inbox-lines button[data-work-item="1"]`);
    await app.until(`document.getElementById("batch-head")?.textContent === "Answered in the batch"`, "Alpha's batch as answered");
    expect(await texts("#batch-list .answer")).toEqual(["Whole Owl Chain", TYPED]);
    expect(await app.evaluate(`document.getElementById("batch-open").hidden`)).toBe(true);
  });

  it("raises one notification when the request still being framed becomes ready, and its press opens the question screen at that request (scenario 10)", async () => {
    const before = await app.evaluate<number>(`window.__notifications.length`);
    // Gamma's batch holds no question, so the request is ready once the daemon reads it.
    writeFileSync(join(directoryOf("gamma"), RECORD_FILE), withNoBatch("", "The routing declares the work item's route, and the route runs no design stage."));
    await app.until(`window.__notifications.length === ${String(before + 1)}`, "the request's notification");
    expect(await app.evaluate(`window.__notifications.slice(${String(before)}).map(({ title, body }) => ({ title, body }))`)).toEqual([{ title: "Gamma and 1 more", body: "Waiting for answers" }]);
    // Gamma holds its batch now, and waits for its request's answers, which Delta holds.
    await app.click("#nav-inbox");
    await app.until(`document.querySelector('#inbox-lines button[data-work-item="3"] .second .says')?.textContent === "Waiting for its request's answers"`, "Gamma's line waiting for its request");
    expect(await text(`#inbox-lines button[data-work-item="4"] .second .says`)).toBe("Waiting for answers (1 question)");
    expect(await text("#nav-questions-count")).toBe("1");
    await app.evaluate(`window.__notifications[${String(before)}].onclick()`);
    await app.until(`!document.getElementById("questions-screen").hidden`, "the question screen");
    expect(await texts("#questions-screen .work-item-title")).toEqual(["Delta"]);
    expect(await keyboardOn()).toMatchObject({ request: "2", workItem: "4", question: "1", on: "radio", value: "0", checked: true });
  });

  it("takes a composition in Korean into \"Another answer\" as composed: Return and ⌘Return during it send nothing and the field keeps it, and once it ends ⌘Return sends it to the record as composed (scenario 9)", async () => {
    // The keyboard stands on Delta's question; the arrow chooses "Another answer", and Tab reaches its field.
    await press("ArrowDown", 40);
    await press("Tab", 9);
    expect(await keyboardOn()).toMatchObject({ workItem: "4", on: "other-answer" });
    // What the page reads of each Return: whether the event says a composition is under way, and its key code.
    await app.evaluate(`(() => { window.__returns = []; document.getElementById("questions-screen").addEventListener("keydown", (event) => { if (event.key === "Enter" || event.keyCode === 229) window.__returns.push({ composing: event.isComposing, code: event.keyCode, meta: event.metaKey }); }, true); })()`);
    // A composition is sent as the page stands, as the person's input method sends it.
    await app.rawInput("Input.imeSetComposition", { text: COMPOSED, selectionStart: COMPOSED.length, selectionEnd: COMPOSED.length });
    await enter();
    await enter(4);
    // A wait that measures time on purpose: its fact is that neither press moves the keyboard or sends the request, and a move or a request would have come within a second.
    await pause(1_000, "the second in which a move of the keyboard or the request would have come");
    // Neither press moved the keyboard or sent the request, and the field holds what is composed.
    expect(await keyboardOn()).toMatchObject({ workItem: "4", on: "other-answer", value: COMPOSED });
    expect(recordOf("delta").questions.map(({ state }) => state.is)).toEqual(["open"]);
    expect(await app.evaluate(`document.querySelectorAll("#questions-screen section.request").length`)).toBe(1);
    // The replay reaches the field as a composition: each Return says so (frame/questions.md Q2), so the case holds the guard's arm of `isComposing`, and the call of `view/questions.ts#questionKey` holds its arm of the key code 229.
    expect(await app.evaluate(`window.__returns`)).toEqual([
      { composing: true, code: 13, meta: false },
      { composing: true, code: 13, meta: true },
    ]);
    // The composition ends with the words as composed, and ⌘Return then sends them.
    await app.rawInput("Input.insertText", { text: COMPOSED });
    expect(await keyboardOn()).toMatchObject({ value: COMPOSED });
    await enter(4);
    await app.until(`document.querySelectorAll("#questions-screen section.request").length === 0`, "the screen without the answered request");
    expect(recordOf("delta").questions.map(({ state }) => state)).toEqual([{ is: "answered", answer: COMPOSED }]);
  });
});
