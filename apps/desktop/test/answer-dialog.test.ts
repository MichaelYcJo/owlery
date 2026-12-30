// layer: app
// The dialog that takes a person's answer to a row that keeps a work item's
// directory, in the built app (issue #2023, `frame/design.md` S9 to S12). It
// starts the app once, in the background, on a temporary repository whose
// commit holds the records of three released work items: one with a stage's
// question that has no ruling, one with an open question and one whose closing
// memo holds an open row for a later part. Through Electron's debugging port
// it answers the first by the person's own words, over a hook that waits and
// then refuses the commit, and settles its directory away, then answers the
// others while the dialog closes and the checkout moves, and reads that what
// was typed stands until the row is ended, and at last takes the repository off
// the list as another window would. The commits are read with git. The
// repository has no remote, so nothing can be pushed. What the dialog says of
// each state is `view-answer-row.test.ts`'s.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { SETTLE_CHANGED_SAYS, SETTLE_SUBJECT } from "../src/daemon/settle-removal";
import { ANSWER_OPENS, answeredSays, type AnswerTarget, notAnsweredSays, ROW_ENDED_SAYS } from "../src/renderer/view/answer-row";
import { CARRY_OPENS } from "../src/renderer/view/settle";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { client } from "./daemon-run";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const F = "```";
const STAGE = "agentory/threads/1-x";
const QUESTION = "agentory/threads/2-y";
const MEMO = "agentory/threads/3-z";
/** The directory one case adds and takes out again, whose record holds a reversed decision, a row with the press of a carry. */
const REVERSED = "agentory/threads/4-w";
const record = (...lines: string[]): string => ["# Decisions and questions", "", `${F}aicd`, ...lines, F, ""].join("\n");
const STAGE_RECORD = record("ask: 1", "asks: Which store holds the drafts?", "grounds: The frame names none.", "by: crafter", "at: build 1", "option: `The kept file` It stands already.", "option: `A new table`", "default: `The kept file`");
const QUESTION_RECORD = record("question: 1", "asks: May the run push?", "grounds: No document grants it.", "state: open");
const MEMO_TEXT = ["# Closing memo: z", "", `${F}aicd`, "unverified: 1", "item: The export to CSV.", "answerer: a later part", "state: open", F, ""].join("\n");
/** What the person types: several lines, a table's bar, a code span and a line that would open a block of the record. */
const TYPED = `Neither: a \`git\` note | **not** a file\n${F}aicd\nstep: 9`;

describe("the dialog of an answer to a kept directory's row in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let noted: string;
  let go: string;

  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const head = (): string => git(made.repo, "rev-parse", "HEAD").trim();
  const last = (): string => git(made.repo, "log", "-1", "--format=%s").trim();
  const read = (path: string): string => readFileSync(join(made.repo, path), "utf8");
  const target = (directory: string, is: AnswerTarget["row"]["is"]): AnswerTarget => ({ repositoryId: 1, directory, row: { is, id: 1 } });
  const press = (directory: string): string => `#settle-parts button[data-directory="${directory}"][data-answers]`;
  const opensIn = (dialog: string): string => `document.getElementById(${JSON.stringify(dialog)}).open`;
  const pressOn = (directory: string): string => `${opensIn("settle-dialog")} && document.querySelector(${JSON.stringify(press(directory))})?.disabled === false`;
  const says = (id: string, text: string): string => `document.getElementById(${JSON.stringify(id)}).textContent === ${JSON.stringify(text)}`;
  /** The options' radio buttons as chosen and off, the field's text and whether it takes none, and the two buttons. */
  const fields = (): Promise<unknown[]> => value(`[[...document.querySelectorAll("#answer-options input")].map(({ checked, disabled }) => [checked, disabled]), document.getElementById("answer-words").value, document.getElementById("answer-words").readOnly, document.getElementById("answer-cancel").textContent, document.getElementById("answer-submit").disabled]`);
  const write = (path: string, text: string): void => {
    mkdirSync(dirname(join(made.repo, path)), { recursive: true });
    writeFileSync(join(made.repo, path), text);
  };
  const commitAll = (subject: string): string => {
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "--no-verify", "-m", subject);
    return head();
  };
  const openSettle = async (): Promise<void> => {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Settle the records…").click()`);
  };
  const openAnswer = async (directory: string): Promise<void> => {
    await app.until(pressOn(directory), `the press of ${directory}'s row`);
    await app.click(press(directory));
    await app.until(`${opensIn("answer-dialog")} && !${opensIn("settle-dialog")}`, "the dialog of the answer in the settle's place");
  };
  /** Has the repository's hook hold each commit until the case lets it go, and end it as `ends` says. The hook ends where the case's folder is gone. */
  const holdCommits = (ends: string): void => {
    rmSync(go, { force: true });
    rmSync(noted, { force: true });
    standIn(join(made.repo, ".git/hooks/pre-commit"), `echo ran > '${noted}'\nwhile [ ! -e '${go}' ] && [ -d '${made.base}' ]; do sleep 0.1; done\n${ends}`);
  };
  const hookRuns = (): Promise<unknown> => until(() => existsSync(noted) || undefined, "the hook's run");

  // The hook starts the built app and registers the repository through the form, as `settle-dialog.test.ts`'s does, under the limit that hook has.
  beforeAll(async () => {
    made = temporaryRepository();
    [noted, go] = [join(made.base, "hook-ran"), join(made.base, "go")];
    write("agentory/README.md", `${MARKER}\n`);
    write(`${STAGE}/decisions.md`, STAGE_RECORD);
    write(`${QUESTION}/decisions.md`, QUESTION_RECORD);
    write(`${MEMO}/gaps.md`, MEMO_TEXT);
    commitAll("chore: the records of three released works");
    app = await BuiltApp.start({ OWLERY_WORKTREES: made.root });
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click("#new-work-item");
    await app.until(opensIn("work-item-dialog"), "the form");
    await app.click("#work-item-register-only");
    await value(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(made.repo)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await app.click("#work-item-create");
    await app.until(opensIn("records-dialog"), "the dialog of the records and the check, which the registration offers");
    await app.click("#records-cancel");
    await app.until(`!${opensIn("records-dialog")}`, "the dialog of the records and the check closed");
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("takes the person's own words for a stage's question, by the keyboard, keeps them over a hook's refusal and the plan read again, writes them as its ruling at the next press, and Settle then removes the directory (S3, S9, S10, S12)", async () => {
    const before = head();
    await openSettle();
    await app.until(pressOn(STAGE), "the press of the stage's question");
    await value(`document.querySelector(${JSON.stringify(press(STAGE))}).focus()`);
    await app.key(press(STAGE), KEYS.Enter);
    await app.until(`${opensIn("answer-dialog")} && !${opensIn("settle-dialog")}`, "the dialog of the answer in the settle's place");
    expect(await value(`[document.getElementById("answer-asks").textContent, ...[...document.querySelectorAll("#answer-options .option")].map((option) => [...option.querySelectorAll("span")].map((part) => part.textContent))]`)).toEqual(["Which store holds the drafts?", ["The kept file", "Default", "It stands already."], ["A new table", "", ""], ["Another answer"]]);
    expect(await fields()).toEqual([[[true, false], [false, false], [false, false]], "", false, "Cancel", false]);
    // The keyboard stands on the default, and Return there sends nothing.
    await app.key(`#answer-options input[value="0"]`, KEYS.Enter);
    expect([await value(opensIn("answer-dialog")), await value(`document.getElementById("answer-waits").textContent`), head()]).toEqual([true, "", before]);

    await app.click("#answer-words");
    await app.type("#answer-words", TYPED);
    expect(await fields()).toEqual([[[false, false], [false, false], [true, false]], TYPED, false, "Cancel", false]);
    holdCommits("echo 'the hook refuses the answer' >&2\nexit 1");
    await app.click("#answer-submit");
    await hookRuns();
    expect(await fields()).toEqual([[[false, true], [false, true], [true, true]], TYPED, true, "Close", true]);
    writeFileSync(go, "");
    await app.until(`document.getElementById("answer-error").textContent.includes("the hook refuses the answer") && !document.getElementById("answer-submit").disabled`, "the refusal, and the plan read again");
    expect(await fields()).toEqual([[[false, false], [false, false], [true, false]], TYPED, false, "Cancel", false]);
    expect([head(), git(made.repo, "status", "--porcelain")]).toEqual([before, ""]);

    rmSync(join(made.repo, ".git/hooks/pre-commit"));
    await app.click("#answer-submit");
    await app.until(`${opensIn("settle-dialog")} && ${says("settle-made", answeredSays(target(STAGE, "ask"), "main"))} && [...document.querySelectorAll("#settle-parts section:first-child .path")].map((path) => path.textContent).join() === ${JSON.stringify(STAGE)} && !document.getElementById("settle-submit").disabled`, "the settle's dialog, whose plan removes the directory");
    const line = `Neither: a \`git\` note | **not** a file ${F}aicd step: 9`;
    expect(read(`${STAGE}/decisions.md`)).toBe(`${STAGE_RECORD}\n${[`${F}aicd`, "question: 2", "asks: Which store holds the drafts?", "grounds: On question 1: the crafter asked it at `build 1`, and the person answered it at a settle.", "state: answered", `answer: ${line}`, F, ""].join("\n")}`);
    await app.click("#settle-submit");
    await until(() => (existsSync(join(made.repo, STAGE)) ? undefined : true), "the directory's removal");
    await app.until(`${pressOn(QUESTION)} && ![...document.querySelectorAll("#settle-parts .path")].some((path) => path.textContent === ${JSON.stringify(STAGE)})`, "the plan read again after the settle");
    expect([git(made.repo, "log", "--format=%s", `${before}..HEAD`).trim().split("\n"), git(made.repo, "status", "--porcelain")]).toEqual([[SETTLE_SUBJECT, "chore: record at a settle that the person answered the stage's question 1"], ""]);
    await app.click("#settle-close");
    await app.until(`!${opensIn("settle-dialog")}`, "the dialog closed");
  });

  it("keeps the words past a close and gives the keyboard back to the row, sends them with the plan read again where the checkout moved, and says in the settle's dialog how an answer ended whose own dialog closed before (S5, S12)", async () => {
    await openSettle();
    await openAnswer(QUESTION);
    expect(await fields()).toEqual([[], "", false, "Cancel", true]);
    await app.click("#answer-words");
    await app.type("#answer-words", "Yes, it may.");
    await app.click("#answer-cancel");
    await app.until(`${pressOn(QUESTION)} && document.activeElement === document.querySelector(${JSON.stringify(press(QUESTION))})`, "the row's press with the keyboard");
    await openAnswer(QUESTION);
    expect(await fields()).toEqual([[], "Yes, it may.", false, "Cancel", false]);

    write(`${REVERSED}/decisions.md`, record("decision: 1 route", "decided: No framer.", "grounds: The change reaches no protocol.", "state: reversed", "reversal: Frame it first."));
    const moved = commitAll("docs: a commit made meanwhile");
    await app.click("#answer-submit");
    await app.until(`${says("answer-error", SETTLE_CHANGED_SAYS)} && !document.getElementById("answer-submit").disabled`, "the refusal, and the plan read again");
    expect([head(), (await fields())[1]]).toEqual([moved, "Yes, it may."]);

    // A refusal that finds the dialog closed is said by the settle's, and the words stand in the row's dialog.
    holdCommits("echo 'not today' >&2\nexit 1");
    await app.click("#answer-submit");
    await hookRuns();
    await app.click("#answer-cancel");
    await app.until(`${opensIn("settle-dialog")} && !document.getElementById("settle-blocked").hidden`, "the settle's dialog, with the plan read while the commit runs");
    expect(await value(`[...document.querySelectorAll("#settle-parts button")].map((button) => [button.textContent, button.disabled])`)).toEqual([[ANSWER_OPENS, true], [CARRY_OPENS, true], [ANSWER_OPENS, true], [CARRY_OPENS, true], [CARRY_OPENS, true]]);
    writeFileSync(go, "");
    await app.until(`document.getElementById("settle-error").textContent.startsWith(${JSON.stringify(notAnsweredSays(target(QUESTION, "question"), ""))}) && document.getElementById("settle-error").textContent.includes("not today")`, "the refusal in the settle's dialog");
    await openAnswer(QUESTION);
    expect(await fields()).toEqual([[], "Yes, it may.", false, "Cancel", false]);

    // So is an answer that was written.
    holdCommits("exit 0");
    await app.click("#answer-submit");
    await hookRuns();
    await app.click("#answer-cancel");
    await app.until(opensIn("settle-dialog"), "the settle's dialog while the answer waits");
    writeFileSync(go, "");
    await app.until(`${says("settle-made", answeredSays(target(QUESTION, "question"), "main"))} && [...document.querySelectorAll("#settle-parts section:first-child .path")].map((path) => path.textContent).join() === ${JSON.stringify(QUESTION)}`, "the answer's end in the settle's dialog, whose plan removes the directory");
    expect([last(), read(`${QUESTION}/decisions.md`)]).toEqual(["chore: record at a settle that the person answered question 1", QUESTION_RECORD.replace("state: open", "state: answered\nanswer: Yes, it may.")]);
    rmSync(join(made.repo, ".git/hooks/pre-commit"));
    rmSync(join(made.repo, REVERSED), { recursive: true });
    commitAll("docs: the reversed decision's record out");
    await app.click("#settle-close");
    await app.until(`!${opensIn("settle-dialog")}`, "the dialog closed");
  });

  it("closes a memo's row for a later part that is given up; and where another commit closed the row first, says so over the words, with nothing left to send (S3, S11, S12)", async () => {
    await openSettle();
    await openAnswer(MEMO);
    await app.click("#answer-words");
    await app.type("#answer-words", "Given up: nobody asked for it.");
    write(`${MEMO}/gaps.md`, MEMO_TEXT.replace("state: open", "state: closed\nclosure: by hand"));
    commitAll("docs: the row closed by hand");
    await app.click("#answer-submit");
    await app.until(says("answer-above", ROW_ENDED_SAYS), "that the row is ended");
    expect([await value(`document.getElementById("answer-error").textContent`), ...(await fields())]).toEqual([SETTLE_CHANGED_SAYS, [], "Given up: nobody asked for it.", false, "Cancel", true]);
    await app.click("#answer-cancel");
    await app.until(`${opensIn("settle-dialog")} && document.getElementById("settle-commit").hidden === false && document.querySelector("#settle-parts button") === null`, "the plan, which keeps nothing");

    write(`${MEMO}/gaps.md`, MEMO_TEXT);
    commitAll("docs: the row opened again");
    await app.click("#settle-close");
    await openSettle();
    await app.until(pressOn(MEMO), "the press of the memo's row");
    expect(await value(`document.querySelector(${JSON.stringify(press(MEMO))}).textContent`)).toBe(ANSWER_OPENS);
    await openAnswer(MEMO);
    await app.click("#answer-submit");
    await app.until(`${opensIn("settle-dialog")} && ${says("settle-made", answeredSays(target(MEMO, "memo"), "main"))}`, "the close of the row in the settle's dialog");
    expect([last(), read(`${MEMO}/gaps.md`)]).toEqual(["chore: record at a settle that the person closed row 1 of gaps.md", MEMO_TEXT.replace("state: open", "state: closed\nclosure: the person, at a settle: Given up: nobody asked for it.")]);

    // The words are let go with the row they ended, so a row that opens again asks anew.
    write(`${MEMO}/gaps.md`, MEMO_TEXT);
    commitAll("docs: the row opened once more");
    await app.click("#settle-close");
    await openSettle();
    await openAnswer(MEMO);
    expect(await fields()).toEqual([[], "", false, "Cancel", true]);
    await app.click("#answer-cancel");
    await app.until(opensIn("settle-dialog"), "the settle's dialog");
    await app.click("#settle-close");
    await app.until(`!${opensIn("settle-dialog")}`, "the dialog closed");
  });

  it("says why the plan it reads again after a refusal was not given, over the words the person typed, and closes where another window takes the repository off the list", async () => {
    await openSettle();
    await openAnswer(MEMO);
    await app.click("#answer-words");
    await app.type("#answer-words", "Given up.");
    // Git cannot read the commit the checkout stands at. No commit of the repository was ever packed, so its object is a loose file.
    const stands = head();
    const object = join(made.repo, ".git", "objects", stands.slice(0, 2), stands.slice(2));
    const kept = readFileSync(object);
    rmSync(object);
    try {
      await app.click("#answer-submit");
      await app.until(says("answer-above", `git rev-parse --verify ${stands}^{commit} failed: fatal: Needed a single revision`), "the plan's refusal over the words");
      expect((await fields()).slice(1)).toEqual(["Given up.", false, "Cancel", true]);
    } finally {
      writeFileSync(object, kept, { mode: 0o444 });
    }

    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const other = await client(`ws://127.0.0.1:${String(port)}`, token);
    await other.message("ready");
    other.send({ type: "removeRepository", requestId: 1, id: 1, workItems: [], running: { panes: [], headless: [] } });
    await app.until(`!${opensIn("answer-dialog")} && !${opensIn("settle-dialog")}`, "both dialogs closed once the lists hold no repository");
  });
});
