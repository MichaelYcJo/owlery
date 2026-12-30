// layer: app
// The dialog that carries a reversed decision to an issue, in the built app
// (issue #139, `frame/design.md` A1 to A4 and A8). It starts the app once, in
// the background, on a temporary repository whose commit holds the records of
// six work items, each with a reversed decision, the first with an open
// question beside it, and whose remote takes its pushes in a bare repository,
// with a stand-in for the person's `gh` (`github-stand-in.ts`), and registers
// the repository through the form. Through Electron's debugging port it opens
// the dialog from a row of the dialog of the repository's settle, holds a press
// over the draft's answer, one over a plan's and one of a step's mark over a
// carry's (issue #2023), changes the draft, and carries
// a decision to an issue the stand-in opens, while the person closes the dialog
// and opens it again. It then has a hook refuse the commit after the issue
// stands, and has `gh` and the checkout refuse a carry whose draft the person
// changed, and reads that a refusal which says GitHub may hold the issue stands
// at the next opening. It carries a question and a plan's open phases from
// their rows too (#2023), and settles their directory away. No case reaches GitHub, and what the dialog says of each
// state is `view-carry.test.ts`'s.
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { CARRY_MOVED_SAYS } from "../src/daemon/decision-carry";
import { CARRIES, NEXT_PRESS_SAYS, OPENS, READING_SAYS } from "../src/renderer/view/carry";
import { SETTLE_CHANGED_SAYS, SETTLE_SUBJECT } from "../src/daemon/settle-removal";
import { ANSWER_OPENS } from "../src/renderer/view/answer-row";
import { CARRY_OPENS, takenSays } from "../src/renderer/view/settle";
import { FILES_OUTSIDE_OPENS } from "../src/shared/finding-step";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { client } from "./daemon-run";
import { githubStandIn } from "./github-stand-in";
import { planOf } from "./part-records";
import { git, temporaryRepository } from "./repositories";
import { until } from "./waits";

const F = "```";
const DIRECTORIES = ["agentory/threads/1-x", "agentory/threads/2-y", "agentory/threads/3-z", "agentory/threads/4-v", "agentory/threads/5-w", "agentory/threads/6-u"] as const;
const [FIRST, SECOND, THIRD, FOURTH, FIFTH, SIXTH] = DIRECTORIES;
/** A block that holds a decision a person reversed. */
const REVERSED = [`${F}aicd`, "decision: 1 route", "decided: No framer.", "grounds: The change reaches no protocol.", "state: reversed", "reversal: Frame it first.", F, ""];
/** A block that holds an open question, which keeps the first directory whatever is carried. */
const QUESTION = [`${F}aicd`, "question: 2", "asks: May the run push?", "grounds: No document grants it.", "state: open", F, ""];
/** The directory one case adds, whose record holds a reversed decision and a step that files an issue. */
const SEVENTH = "agentory/threads/7-s";
const STEP = [`${F}aicd`, "step: 3", `does: ${FILES_OUTSIDE_OPENS}The archive loses a line.`, "how: File it on GitHub.", "grounds: Owlery sorted it to an issue.", "by: proofer", "state: left", F, ""];
const record = (...blocks: string[][]): string => ["# Decisions and questions", "", ...blocks.flat()].join("\n");
const address = (issue: number): string => `https://github.com/owner/project/issues/${String(issue)}`;
const TITLE = "Take in the reversal of decision 1: `Frame it first.`";
/** A composed syllable, as an input method hands it over. */
const COMPOSED = "한글";

/**
 * The page's script that keeps the page's socket in `window.__socket`, holds
 * back each request of the kinds in `window.__holds`, the draft of a carry and
 * the carry at first, while `window.__held` is a list, which
 * `window.__letGo` sends, and notes in `window.__came` how many
 * drafts and plans the page received, so a case says when the daemon's answer
 * comes.
 */
const HOLD_ASKS = `void (() => {
  window.__came = { carryDraft: 0, settlePlan: 0, carried: 0 };
  window.__held = null;
  window.__holds = ["draftCarry", "carryDecision"];
  const send = WebSocket.prototype.send;
  WebSocket.prototype.send = function (data) {
    if (window.__socket !== this) {
      window.__socket = this;
      this.addEventListener("message", (event) => { const type = /^\\{"type":"(carryDraft|settlePlan|carried)"/.exec(String(event.data))?.[1]; if (type !== undefined) window.__came[type] += 1; });
    }
    if (window.__held !== null && window.__holds.includes(JSON.parse(data).type)) window.__held.push(data);
    else send.call(this, data);
  };
  window.__letGo = () => { const held = window.__held; window.__held = null; for (const data of held) send.call(window.__socket, data); };
})()`;

describe("the dialog that carries a reversed decision to an issue in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let gh: ReturnType<typeof githubStandIn>;

  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const at = (id: string, property: string): Promise<unknown> => value(`document.getElementById(${JSON.stringify(id)}).${property}`);
  const head = (): string => git(made.repo, "rev-parse", "HEAD").trim();
  const opened = (): string[] => gh.calls().filter((call) => call.startsWith("issue create"));
  /** The press of the row of a directory's reversed decision. */
  const press = (directory: string): string => `#settle-parts button[data-directory="${directory}"][data-decision]`;
  const onScreen = (dialog: string): string => `document.getElementById(${JSON.stringify(dialog)}).open`;
  /** The three fields' texts, whether they take none, and the button. */
  const fields = (): Promise<unknown[]> => value(`[...["carry-title", "carry-body", "carry-issue"].map((id) => document.getElementById(id)).flatMap((field) => [field.value, field.readOnly]), document.getElementById("carry-submit").textContent, document.getElementById("carry-submit").disabled]`);
  /** The directories under each part of the settle's dialog. */
  const parts = (): Promise<string[][]> => value(`[...document.querySelectorAll("#settle-parts section")].map((part) => [...part.querySelectorAll(".path")].map((path) => path.textContent))`);
  /** Waits until the settle's dialog stands on a plan read since, with the directories it keeps. */
  const keeps = (...directories: string[]): Promise<void> => app.until(`${onScreen("settle-dialog")} && [...document.querySelectorAll("#settle-parts section:last-child .path")].map((path) => path.textContent).join() === ${JSON.stringify(directories.join())}`, `the settle's dialog, keeping ${directories.join(" and ")}`);
  /** Selects a field's whole text and types another in its place. */
  const retype = async (id: string, text: string): Promise<void> => {
    await app.click(`#${id}`);
    await value(`document.getElementById(${JSON.stringify(id)}).select()`);
    await app.type(`#${id}`, text);
  };
  const openSettle = async (): Promise<void> => {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Settle the records…").click()`);
  };
  /** Presses a row's "Carry to an issue…" and waits for the draft. */
  const openCarry = async (directory: string): Promise<void> => {
    await app.click(press(directory));
    await app.until(`${onScreen("carry-dialog")} && document.getElementById("carry-reading").hidden`, "the dialog of the carry with its fields");
  };

  // The hook starts the built app and registers the repository through the form, as `settle-dialog.test.ts`'s does, under the limit that hook has.
  beforeAll(async () => {
    made = temporaryRepository();
    const files = [["agentory/README.md", `${MARKER}\n`], ...DIRECTORIES.map((directory) => [`${directory}/decisions.md`, directory === FIRST ? record(REVERSED, QUESTION) : record(REVERSED)])] as const;
    for (const [path = "", text = ""] of files) {
      mkdirSync(dirname(join(made.repo, path)), { recursive: true });
      writeFileSync(join(made.repo, path), text);
    }
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records of six released works");
    // The remote stands at a host no name server knows, so no fetch reaches GitHub, and its pushes land in a bare repository beside it, where a push of the carry would show.
    const origin = join(made.base, "origin.git");
    git(made.base, "clone", "--quiet", "--bare", made.repo, origin);
    git(made.repo, "remote", "add", "origin", "https://owlery.invalid/person/project.git");
    git(made.repo, "remote", "set-url", "--push", "origin", origin);
    gh = githubStandIn(made.base, made.repo);
    gh.answer("repo view", { out: JSON.stringify({ url: "https://github.com/owner/project", hasIssuesEnabled: true }) });
    app = await BuiltApp.start({ OWLERY_WORKTREES: made.root }, { gh: gh.gh[0] });
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click("#new-work-item");
    await app.until(onScreen("work-item-dialog"), "the form");
    await app.click("#work-item-register-only");
    await value(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(made.repo)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await app.click("#work-item-create");
    await app.until(onScreen("records-dialog"), "the dialog of the records and the check, which the registration offers");
    await app.click("#records-cancel");
    await app.until(`!${onScreen("records-dialog")}`, "the dialog of the records and the check closed");
    await value(HOLD_ASKS);
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("opens from the row of a reversed decision, by the keyboard, keeps its buttons in place and a press under way as the draft comes, and gives the keyboard back to the row at a close that writes nothing (A1, A2)", async () => {
    await openSettle();
    await keeps(...DIRECTORIES);
    expect(await value(`[...document.querySelectorAll("#settle-parts .pressed, #settle-parts li > .why")].map((row) => [row.querySelector(".why")?.textContent.slice(0, 7) ?? row.textContent.slice(0, 7), ...[...row.querySelectorAll("button")].map((button) => button.textContent)])`)).toEqual([["Line 3:", CARRY_OPENS], ["Line 11", ANSWER_OPENS, CARRY_OPENS], ...DIRECTORIES.slice(1).map(() => ["Line 3:", CARRY_OPENS])]);

    await value(`window.__held = []`);
    await value(`document.querySelector(${JSON.stringify(press(FIRST))}).focus()`);
    await app.key(press(FIRST), KEYS.Enter);
    await app.until(`${onScreen("carry-dialog")} && !${onScreen("settle-dialog")}`, "the dialog of the carry in the settle's place");
    expect([await at("carry-head", "textContent"), await at("carry-reading", "textContent"), await at("carry-submit", "disabled")]).toEqual([`Carry to an issue: ${FIRST}, decision 1`, READING_SAYS, true]);
    const cancel = (): Promise<number[]> => value(`(({ x, y }) => [x, y])(document.getElementById("carry-cancel").getBoundingClientRect())`);
    const before = await cancel();
    // The button goes down before the draft comes and up after it, and the draft waits for it.
    const held = await app.press("#carry-cancel");
    await value(`window.__letGo()`);
    await app.until(`window.__came.carryDraft === 1`, "the daemon's draft in the page, under the press");
    expect(await at("carry-reading", "hidden")).toBe(false);
    await held.release();
    await keeps(...DIRECTORIES);
    expect(await value(`document.activeElement === document.querySelector(${JSON.stringify(press(FIRST))})`)).toBe(true);

    await openCarry(FIRST);
    expect(await cancel()).toEqual(before);
    expect(await at("carry-scope", "textContent")).toContain("opens an issue in owner/project under your GitHub account");
    expect(await fields()).toEqual([TITLE, false, expect.stringContaining("reversal: Frame it first."), false, "", false, OPENS, false]);
    await app.key("#carry-cancel", KEYS.Escape);
    await keeps(...DIRECTORIES);
    expect([gh.calls().filter((call) => call.startsWith("issue")), git(made.repo, "status", "--porcelain")]).toEqual([[], ""]);
  });

  it("opens one issue with the texts as the person left them while gh is slow, whatever is pressed meanwhile, says that the carry is under way, shows them in a dialog closed and opened again, and leads back to the settle, which names the issue and removes the directory (A3)", async () => {
    gh.answer("issue create", { out: `${address(12)}\n`, wait: true });
    const before = head();
    await openCarry(SECOND);
    await retype("carry-title", "Mine");
    const body = String(await at("carry-body", "value"));
    const foot = (): Promise<unknown> => value(`(({ y, right }) => [y, right])(document.getElementById("carry-submit").getBoundingClientRect())`);
    const stood = await foot();
    await app.click("#carry-submit");
    await until(() => opened().length > 0 || undefined, "the call of gh that opens the issue");
    // The dialog says that the carry is under way (A15), in room it kept, so no button moves.
    expect([await at("carry-waits", "textContent"), await foot()]).toEqual([expect.stringContaining("Closing this dialog does not stop it"), stood]);
    const sent = ["Mine", true, body, true, "", true, OPENS, true];
    expect(await fields()).toEqual(sent);
    // A second press is sent as the page stands, since the button is off.
    const { x, y } = await value<{ x: number; y: number }>(`(({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2 }))(document.getElementById("carry-submit").getBoundingClientRect())`);
    for (const type of ["mousePressed", "mouseReleased"]) await app.rawInput("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
    await app.click("#carry-cancel");
    await app.until(onScreen("settle-dialog"), "the settle's dialog, while the carry waits");
    // Another decision's draft stands in the fields meanwhile.
    await openCarry(THIRD);
    await app.click("#carry-cancel");
    await keeps(...DIRECTORIES);
    await openCarry(SECOND);
    expect([await value(`document.activeElement.id`), await fields()]).toEqual(["carry-cancel", sent]);

    gh.go("issue create");
    await app.until(`${onScreen("settle-dialog")} && !document.getElementById("settle-submit").disabled`, "the settle's dialog with its plan read again");
    expect(await parts()).toEqual([[SECOND], [FIRST, THIRD, FOURTH, FIFTH, SIXTH]]);
    expect([await at("settle-made", "textContent"), await at("settle-made", "hidden"), await at("settle-error", "textContent")]).toEqual([`Decision 1 of ${SECOND} was carried to #12 of owner/project, "Mine".`, false, ""]);
    expect([opened(), gh.issueBody()]).toEqual([["issue create --repo https://github.com/owner/project --title Mine --body-file -"], body]);
    expect(git(made.repo, "log", "--format=%s", `${before}..HEAD`).trim()).toBe("chore: carry a reversed decision to #12");
    expect(git(join(made.base, "origin.git"), "rev-parse", "main").trim()).toBe(before);
  });

  it("names the issue where its commit was refused, and carries to that issue at the next press, of the same opening or a later one, so none is opened twice (A8, A4)", async () => {
    const hook = join(made.repo, ".git", "hooks", "pre-commit");
    writeFileSync(hook, "#!/bin/sh\necho 'the hook refused it' >&2\nexit 1\n");
    chmodSync(hook, 0o755);
    gh.answer("issue create", { out: `${address(13)}\n` });
    gh.answer("issue view", { out: JSON.stringify({ number: 13, title: "It stands", url: address(13), state: "OPEN", labels: [], assignees: [], updatedAt: "2026-12-23T00:00:00Z" }) });
    const [opens, before] = [opened().length, head()];
    await openCarry(THIRD);
    await app.click("#carry-submit");
    await app.until(`document.getElementById("carry-error").textContent !== ""`, "the refusal of the commit");
    const refusal = String(await at("carry-error", "textContent"));
    expect(refusal).toMatch(new RegExp(`^Issue #13 was opened, ${address(13)}, and the record was not written as carried to it: .*the hook refused it`, "su"));
    expect([refusal.endsWith(NEXT_PRESS_SAYS), await at("carry-waits", "textContent")]).toEqual([true, ""]);
    expect((await fields()).slice(4)).toEqual(["13", false, CARRIES, false]);
    // The button went off at the press and gives the keyboard back where it was.
    expect(await value(`document.activeElement.id`)).toBe("carry-submit");
    await app.key("#carry-submit", KEYS.Escape);
    await keeps(FIRST, THIRD, FOURTH, FIFTH, SIXTH);
    await openCarry(THIRD);
    expect([await at("carry-error", "textContent"), ...(await fields()).slice(4)]).toEqual([refusal, "13", false, CARRIES, false]);

    rmSync(hook);
    await app.click("#carry-submit");
    await keeps(FIRST, FOURTH, FIFTH, SIXTH);
    expect(await at("settle-made", "textContent")).toBe(`Decision 1 of ${THIRD} was carried to #13 of owner/project, "It stands".`);
    expect([opened().length - opens, git(made.repo, "log", "--format=%s", `${before}..HEAD`).trim()]).toEqual([1, "chore: carry a reversed decision to #13"]);
  });

  it("sends nothing at a Return in a field that would open an issue, a composed syllable's among them, and keeps what the person typed through a refusal of gh and of a checkout that moved, past a close, with the draft's commit made the new one and the sentence that GitHub may hold the issue said again (A7)", async () => {
    gh.answer("issue create", { err: "HTTP 410: Issues are disabled for this repo", exit: 1 });
    await openCarry(FIRST);
    const [opens, before] = [opened().length, head()];
    await retype("carry-title", "x");
    await value(`document.getElementById("carry-title").select()`);
    await app.rawInput("Input.imeSetComposition", { text: COMPOSED, selectionStart: COMPOSED.length, selectionEnd: COMPOSED.length });
    await app.key("#carry-title", KEYS.Enter);
    expect(await value(`document.activeElement.id`)).toBe("carry-title");
    await app.rawInput("Input.insertText", { text: COMPOSED });
    await app.key("#carry-title", KEYS.Enter);
    expect(await value(`document.activeElement.id`)).toBe("carry-body");
    await value(`document.getElementById("carry-body").setSelectionRange(0, 0)`);
    await app.type("#carry-body", "My own line. ");
    const body = String(await at("carry-body", "value"));
    expect(body.startsWith("My own line. ")).toBe(true);
    await app.click("#carry-issue");
    await app.key("#carry-issue", KEYS.Enter);
    expect(await fields()).toEqual([COMPOSED, false, body, false, "", false, OPENS, false]);

    await app.click("#carry-submit");
    await app.until(`document.getElementById("carry-error").textContent.includes("Issues are disabled for this repo")`, "gh's refusal");
    const mayStand = await at("carry-error", "textContent");
    // One call, of this press: no Return sent the form.
    expect([opened().length, await fields()]).toEqual([opens + 1, [COMPOSED, false, body, false, "", false, OPENS, false]]);

    git(made.repo, "commit", "--quiet", "--allow-empty", "-m", "chore: the checkout moves");
    await app.click("#carry-submit");
    await app.until(`document.getElementById("carry-error").textContent === ${JSON.stringify(CARRY_MOVED_SAYS)}`, "the refusal of a checkout that moved");
    await app.click("#carry-cancel");
    await keeps(FIRST, FOURTH, FIFTH, SIXTH);
    await openCarry(FIRST);
    // The refusal that says GitHub may hold the issue stands again, and the one of the checkout, which no longer holds, does not.
    expect([await at("carry-above", "hidden"), await at("carry-error", "textContent"), await fields()]).toEqual([true, mayStand, [COMPOSED, false, body.replaceAll(before, head()), false, "", false, OPENS, false]]);
    expect(body).toContain(before);
    expect(opened().length).toBe(opens + 1);
    await app.click("#carry-cancel");
    await keeps(FIRST, FOURTH, FIFTH, SIXTH);
  });

  it("says the issue of a carry from another window that this one waited behind, though the checkout moved by its turn, and says it again at the next opening (S15)", async () => {
    // A second client of the daemon stands for the other window.
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const other = await client(`ws://127.0.0.1:${String(port)}`, token);
    await other.message("ready");
    gh.answer("issue create", { out: `${address(15)}\n`, wait: true });
    // An earlier case let every call of its kind go.
    rmSync(join(made.base, "gh-stand-in", "go-issue-create"), { force: true });
    const opens = opened().length;
    await openCarry(FIRST);
    other.send({ type: "carryDecision", requestId: 1, id: 1, directory: FIRST, decision: 1, commit: head(), repository: "https://github.com/owner/project", to: { title: "The other window's", body: "A body" } });
    await until(() => opened().length > opens || undefined, "the other window's gh to start");
    const drafts = await value<number>(`window.__came.carryDraft`);
    await app.click("#carry-submit");
    // A draft's answer on the page's socket says that the daemon holds the page's carry, which was sent before it.
    await value(`window.__socket.send(JSON.stringify({ type: "draftCarry", requestId: 1_000_001, id: 1, directory: ${JSON.stringify(FIRST)}, decision: 1 }))`);
    await app.until(`window.__came.carryDraft > ${String(drafts)}`, "the draft asked after the carry");
    git(made.repo, "commit", "--quiet", "--allow-empty", "-m", "chore: the checkout moves again");
    gh.go("issue create");
    const says = `Another carry of this decision ran first, so this one opened no issue: the first opened issue #15, ${address(15)}, and its commit was not made. Carry to #15.`;
    await app.until(`document.getElementById("carry-error").textContent === ${JSON.stringify(says)}`, "the issue of the other window's carry");
    await app.click("#carry-cancel");
    await keeps(FIRST, FOURTH, FIFTH, SIXTH);
    await openCarry(FIRST);
    expect([await at("carry-error", "textContent"), opened().length - opens]).toEqual([says, 1]);
    await app.click("#carry-cancel");
    await keeps(FIRST, FOURTH, FIFTH, SIXTH);
  });

  it("sends the mark of a step with the plan the person saw where a carry's answer comes under the press, so the daemon refuses it as the checkout moved, and marks the step at the next press on the plan read since (#2023, S3)", async () => {
    mkdirSync(join(made.repo, SEVENTH), { recursive: true });
    writeFileSync(join(made.repo, SEVENTH, "decisions.md"), record(REVERSED, STEP));
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records of a seventh released work");
    const before = head();
    const marks = `#settle-parts button[data-step="3"]`;
    gh.answer("issue create", { out: `${address(16)}\n` });
    await app.click("#settle-close");
    await openSettle();
    await keeps(FIRST, FOURTH, FIFTH, SIXTH, SEVENTH);
    await openCarry(SEVENTH);
    await value(`window.__held = []`);
    await app.click("#carry-submit");
    await app.click("#carry-cancel");
    await app.until(`${onScreen("settle-dialog")} && document.querySelector(${JSON.stringify(marks)})?.disabled === false`, "the settle's dialog with its plan read, while the carry waits");
    // The button goes down before the carry's answer comes and up after it.
    const answers = await value<number>(`window.__came.carried`);
    const held = await app.press(marks);
    await value(`window.__letGo()`);
    await app.until(`window.__came.carried > ${String(answers)}`, "the carry's answer in the page, under the press");
    const carried = head();
    expect([await at("settle-made", "textContent"), git(made.repo, "rev-parse", "HEAD~1").trim()]).toEqual(["", before]);
    await held.release();
    await app.until(`document.getElementById("settle-error").textContent !== "" && document.querySelector(${JSON.stringify(marks)})?.disabled === false`, "the refusal of the mark, with the plan read again");
    // Both ends are said, and the mark wrote nothing.
    expect([await at("settle-made", "textContent"), await at("settle-error", "textContent")]).toEqual([expect.stringContaining(`Decision 1 of ${SEVENTH} was carried to #16`), SETTLE_CHANGED_SAYS]);
    expect([head(), git(made.repo, "status", "--porcelain")]).toEqual([carried, ""]);
    await app.click(marks);
    await keeps(FIRST, FOURTH, FIFTH, SIXTH);
    expect([await at("settle-made", "textContent"), await at("settle-error", "textContent")]).toEqual([takenSays(SEVENTH, 3, "main"), ""]);
    expect(git(made.repo, "log", "--format=%s", `${carried}..HEAD`).trim()).toBe("chore: record at a settle that the person took step 3");
  });

  it("carries a question and the plan's open phases from their rows: names the branch before the press, puts the number of an issue whose commit a hook refused into the field, so the next press opens no second, gives the keyboard back to the row's own press, and Settle then removes the directory (#2023, S13 to S15)", async () => {
    const EIGHTH = "agentory/threads/8-p";
    mkdirSync(join(made.repo, EIGHTH, "frame"), { recursive: true });
    writeFileSync(join(made.repo, EIGHTH, "decisions.md"), record(QUESTION));
    writeFileSync(join(made.repo, EIGHTH, "frame/plan.md"), planOf("`0123abcd`", "", "in progress"));
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records of an eighth released work");
    const before = head();
    const text = (path: string): string => readFileSync(join(made.repo, EIGHTH, path), "utf8");
    const pressOf = (row: string): string => `#settle-parts button[data-directory="${EIGHTH}"][data-carries="${row}"]`;
    const openRow = async (row: string): Promise<void> => {
      await app.until(`${onScreen("settle-dialog")} && document.querySelector(${JSON.stringify(pressOf(row))})?.disabled === false`, `the press that carries ${row}`);
      await app.click(pressOf(row));
      await app.until(`${onScreen("carry-dialog")} && document.getElementById("carry-reading").hidden`, "the dialog of the carry with its fields");
    };
    const hook = join(made.repo, ".git", "hooks", "pre-commit");
    writeFileSync(hook, "#!/bin/sh\necho 'the hook refused it' >&2\nexit 1\n");
    chmodSync(hook, 0o755);
    gh.answer("issue create", { out: `${address(17)}\n` });
    gh.answer("issue view", { out: JSON.stringify({ number: 17, title: "It stands", url: address(17), state: "OPEN", labels: [], assignees: [], updatedAt: "2026-12-23T00:00:00Z" }) });
    const opens = opened().length;
    await app.click("#settle-close");
    await openSettle();
    await openRow("plan");
    expect(await at("carry-head", "textContent")).toBe(`Carry to an issue: ${EIGHTH}, the plan's open phases`);
    expect(await at("carry-scope", "textContent")).toContain("into the Status cell of each open phase in one commit on the branch main, which it does not push. A later part of the work is built from the directory's records.");
    expect((await fields())[0]).toBe("Build the phases a work item left open: `2, 3`");
    await app.click("#carry-submit");
    await app.until(`document.getElementById("carry-error").textContent !== ""`, "the refusal of the commit");
    const refusal = String(await at("carry-error", "textContent"));
    expect([refusal.startsWith(`Issue #17 was opened, ${address(17)}, and the record was not written as carried to it: `), refusal.endsWith(NEXT_PRESS_SAYS)]).toEqual([true, true]);
    await app.click("#carry-cancel");
    await app.until(`${onScreen("settle-dialog")} && document.activeElement === document.querySelector(${JSON.stringify(pressOf("plan"))})`, "the plan row's press with the keyboard");
    expect([head(), git(made.repo, "status", "--porcelain")]).toEqual([before, ""]);
    // The question's own dialog holds nothing of the plan's issue.
    await openRow("question 2");
    expect([await at("carry-error", "textContent"), ...(await fields()).slice(4)]).toEqual(["", "", false, OPENS, false]);
    await app.click("#carry-cancel");
    await openRow("plan");
    expect([await at("carry-error", "textContent"), ...(await fields()).slice(4)]).toEqual([refusal, "17", false, CARRIES, false]);
    rmSync(hook);
    await app.click("#carry-submit");
    await app.until(`${onScreen("settle-dialog")} && document.getElementById("settle-made").textContent === ${JSON.stringify(`The plan's open phases of ${EIGHTH} were carried to #17 of owner/project, "It stands".`)}`, "the settle's dialog, which names the issue");
    expect([opened().length - opens, text("frame/plan.md")]).toEqual([1, planOf("`0123abcd`", "deferred #17", "deferred #17")]);

    await openRow("question 2");
    await retype("carry-issue", "17");
    await app.click("#carry-submit");
    await keeps(FIRST, FOURTH, FIFTH, SIXTH);
    await app.until(`!document.getElementById("settle-submit").disabled`, "the plan that removes the directory");
    expect([text("decisions.md").includes("state: answered\nanswer: carried to #17"), opened().length - opens]).toEqual([true, 1]);
    await app.click("#settle-submit");
    await app.until(`![...document.querySelectorAll("#settle-parts .path")].some((path) => path.textContent === ${JSON.stringify(EIGHTH)}) && document.getElementById("settle-submit").disabled`, "the plan read again after the settle");
    // The step's directory, which an earlier case left with no row, goes too.
    expect(git(made.repo, "log", "--format=%s", `${before}..HEAD`).trim().split("\n")).toEqual([SETTLE_SUBJECT, "chore: carry question 2 to #17", "chore: carry the plan's open phases to #17"]);
    expect([existsSync(join(made.repo, EIGHTH)), git(made.repo, "status", "--porcelain")]).toEqual([false, ""]);
  });

  it("says in the settle's dialog how a carry ended whose own dialog was closed before, and says again at the next opening that GitHub may hold its issue, reads the plan again with the keyboard on the row it was on or, where that row went, on Close, keeps a row's press under way as that plan comes, shows the refusal of a draft whose record holds the reversal no longer, and closes with the repository it stands on", async () => {
    /** Presses the button of the carry's dialog, whose carry waits in the page, closes the dialog, and lets the carry go with the keyboard on the element of the settle's dialog that `on` finds. */
    const closedMeanwhile = async (directory: string, on: string): Promise<void> => {
      await openCarry(directory);
      await value(`window.__held = []`);
      await app.click("#carry-submit");
      await app.click("#carry-cancel");
      await app.until(onScreen("settle-dialog"), "the settle's dialog, while the carry waits");
      await value(`(document.querySelector(${JSON.stringify(on)}).focus(), window.__letGo())`);
    };
    const said = (): Promise<unknown[]> => value(`["settle-made", "settle-error"].map((id) => document.getElementById(id).textContent)`);
    gh.answer("issue create", { out: `${address(14)}\n` });
    await closedMeanwhile(FOURTH, press(FIRST));
    await keeps(FIRST, FIFTH, SIXTH);
    // The plan asked as the dialog opened can be read after the carry's commit, and come before its answer.
    await app.until(`document.getElementById("settle-made").textContent !== ""`, "the carry's answer");
    expect(await said()).toEqual([expect.stringMatching(new RegExp(`^Decision 1 of ${FOURTH} was carried to #14 of owner/project, `, "u")), ""]);
    expect(await value(`document.activeElement === document.querySelector(${JSON.stringify(press(FIRST))})`)).toBe(true);
    await closedMeanwhile(FIFTH, press(FIFTH));
    await keeps(FIRST, SIXTH);
    expect(await value(`document.activeElement.id`)).toBe("settle-close");

    // The button of a row goes down before the plan without another directory comes and up after it, and its click still opens the dialog.
    await openCarry(SIXTH);
    await value(`window.__held = []`);
    await app.click("#carry-submit");
    await app.click("#carry-cancel");
    await app.until(`${onScreen("settle-dialog")} && !document.getElementById("settle-submit").disabled`, "the settle's dialog with its plan read, while the carry waits");
    const plans = await value<number>(`window.__came.settlePlan`);
    // The carry's answer has the dialog ask for the plan, and a press keeps that answer, so it comes before the press and the plan during it.
    await value(`(window.__letGo(), window.__held = [], window.__holds = ["planSettle"])`);
    await app.until(`window.__held.length === 1`, "the plan asked after the carry, held back in the page");
    const held = await app.press(press(FIRST));
    await value(`(window.__letGo(), window.__holds = ["draftCarry", "carryDecision"])`);
    await app.until(`window.__came.settlePlan > ${String(plans)}`, "the plan after the carry in the page, under the press");
    await held.release();
    await app.until(`${onScreen("carry-dialog")} && document.getElementById("carry-reading").hidden`, "the dialog of the carry the press opened");
    await app.click("#carry-cancel");
    await keeps(FIRST);

    gh.answer("issue create", { err: "HTTP 502: Bad Gateway", exit: 1 });
    await closedMeanwhile(FIRST, press(FIRST));
    await app.until(`document.getElementById("settle-error").textContent !== ""`, "the refusal in the settle's dialog");
    expect(await said()).toEqual(["", expect.stringMatching(new RegExp(`^Decision 1 of ${FIRST} was not carried: .*HTTP 502: Bad Gateway.*GitHub may hold it`, "u"))]);
    // The sentence reached the person in the settle's dialog, and the dialog of the carry says it again before a second press.
    await openCarry(FIRST);
    expect(await at("carry-error", "textContent")).toMatch(/^gh issue create exited with code 1: HTTP 502: Bad Gateway.*GitHub may hold it/u);
    await app.click("#carry-cancel");
    await keeps(FIRST);

    // Another party took the reversal out of the record since the plan was read, so the draft is refused, and its sentence stands in place of the fields.
    writeFileSync(join(made.repo, FIRST, "decisions.md"), record(QUESTION));
    git(made.repo, "commit", "--quiet", "--all", "-m", "chore: the reversal is taken in");
    await app.click(press(FIRST));
    await app.until(`${onScreen("carry-dialog")} && document.getElementById("carry-fields").hidden`, "the refusal of the draft in place of the fields");
    expect([await at("carry-reading", "textContent"), await at("carry-submit", "disabled")]).toEqual([expect.stringContaining("decision 1"), true]);
    await value(`window.__socket.send(JSON.stringify({ type: "removeRepository", requestId: 1_000_000, id: 1, workItems: [], running: { panes: [], headless: [] } }))`);
    await app.until(`!${onScreen("carry-dialog")} && !${onScreen("settle-dialog")}`, "both dialogs closed once the lists hold no repository");
  });
});
