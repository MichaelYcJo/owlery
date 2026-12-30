// layer: app
// The dialog of a repository's settle in the built app (issue #139,
// `frame/design.md` A1 and A2, *Scope* item 6). It starts the app once, in
// the background, on a temporary repository whose commit holds a records
// root with the directory of a released work item no row keeps, the
// directory of one with an open question, a reversed decision and an open
// row block of its `gaps.md`, and the directory of one whose `gaps.md` is of
// the closing memo's form before the blocks (issue #1609), and a hook that
// leaves a mark and holds the commit until the case lets it go,
// and registers the repository through the form. Through Electron's
// debugging port it opens the dialog from the repository's menu, reads the
// directory the commit removes and the rows that keep the others, presses
// "Settle", and reads the commit with git. The repository has no remote, so
// nothing can be pushed. It then marks a step taken from the row that keeps its
// directory and settles that directory away (issue #2023), and moves the checkout after a plan was read,
// to a directory whose path is wider than the dialog, takes the commit's
// object out of git's store, and reads what the dialog says of each, then
// takes the records root away and reads that the dialog closes.
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { SETTLE_CHANGED_SAYS, SETTLE_SUBJECT } from "../src/daemon/settle-removal";
import { ANSWER_OPENS } from "../src/renderer/view/answer-row";
import { CARRY_OPENS, MARKS_TAKEN, NONE_REMOVED_SAYS, takenSays } from "../src/renderer/view/settle";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { pressRefresh } from "./refresh-press";
import { git, temporaryRepository } from "./repositories";
import { until } from "./waits";

const F = "```";
const SETTLED = "agentory/threads/1-x";
const OPEN = "agentory/threads/3-y";
const OLD = "agentory/threads/2-t";
/** A directory whose path is wider than the dialog, as this repository's own history holds paths of more than 128 characters. */
const LONG = `agentory/threads/5-v-${"a-directory-whose-name-is-wider-than-the-dialog-".repeat(3)}`;
/** A closing memo that holds one open row block, at line 5. */
const OPEN_GAPS = ["# Closing memo: y", "", "## Not verified", "", `${F}aicd`, "unverified: 1", "item: The run on GitHub's runner.", "answerer: the orchestrator", "state: open", F, ""].join("\n");
/** The row that keeps the directory for that open row, as the dialog shows it. */
const GAPS_ROW = "row 1 of gaps.md is open at line 5; item: The run on GitHub's runner.; answerer: the orchestrator";
/** A closing memo of the form before the blocks, whose table's head stands at line 5. */
const OLD_GAPS = ["# Closing memo: t", "", "## Not verified", "", "| Item | Who must answer |", "|---|---|", "| closed The screenshot run | seen |", ""].join("\n");
/** The row that keeps the directory for that memo, as the dialog shows it. */
const OLD_ROW = "gaps.md is in the closing memo's form before this one, whose table's head `| Item | Who must answer |` stands at line 5: each row is rewritten as an `aicd` block of the closing memo's form; the directory goes at the settle after a commit that mends gaps.md, once no other row keeps it, or in a commit that removes the directory";
/** A directory whose record holds two steps that file an issue, and the row each keeps it by, as the dialog shows them. */
const STEPPED = "agentory/threads/3-z";
const DOES = "File an issue for a finding outside this work: The archive loses a line.";
const stepRow = (id: number, line: number): string => `Line ${String(line)}: step ${String(id)}, which files an issue, is not marked taken; does: ${DOES}`;
const STEP_ROWS = [stepRow(1, 3), stepRow(2, 12)] as const;
/** The record with the state of each step. */
const stepRecord = (...states: string[]): string => ["# Decisions and questions", "", ...states.flatMap((state, at) => [`${F}aicd`, `step: ${String(at + 1)}`, `does: ${DOES}`, "how: File it on GitHub.", "grounds: Owlery sorted it to an issue.", "by: proofer", `state: ${state}`, F, ""])].join("\n");
/** The part of the dialog that lists the directories the commit keeps, as `parts` reads it. */
const KEEPS = ["Keeps", OLD, OLD_ROW, OPEN, "Line 3: question 2 is open; asks: May the run push the branch to `origin`?", "Line 10: decision 1 is reversed; decided: No framer.; reversal: Frame it first.", GAPS_ROW];
/** A record of an open question, at line 3 after its head of two lines, and a decision a person reversed. */
const OPEN_RECORD = ["# Decisions and questions", "", `${F}aicd`, "question: 2", "asks: May the run push the branch to `origin`?", "grounds: No document grants it.", "state: open", F, "", `${F}aicd`, "decision: 1 route", "decided: No framer.", "grounds: The change reaches no protocol.", "state: reversed", "reversal: Frame it first.", F, ""].join("\n");

describe("the dialog of a repository's settle in the built app (A1, A2)", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let mark: string;
  let go: string;

  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const text = (id: string): Promise<string> => value(`document.getElementById(${JSON.stringify(id)}).textContent`);
  const write = (path: string, body: string): void => {
    mkdirSync(dirname(join(made.repo, path)), { recursive: true });
    writeFileSync(join(made.repo, path), body);
  };
  /** Each part of the dialog as it is drawn: its caption, then each directory's path with the rows under it, or the part's sentence. */
  const parts = (): Promise<string[][]> => value(`[...document.querySelectorAll("#settle-parts section")].map((part) => [...part.querySelectorAll("h3, .path, .why, .says")].map((line) => line.textContent))`);

  beforeAll(async () => {
    made = temporaryRepository();
    write("agentory/README.md", `${MARKER}\n`);
    write(`${SETTLED}/routing.md`, "# Routing: x\n");
    write(`${SETTLED}/frame/design.md`, "# Design: x\n");
    write(`${OPEN}/decisions.md`, OPEN_RECORD);
    write(`${OPEN}/gaps.md`, OPEN_GAPS);
    write(`${OLD}/gaps.md`, OLD_GAPS);
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records of a released work");
    // The hook leaves a mark outside the repository, so the commit's run of the repository's hooks is read after it, and holds the commit until the file `go` stands or the case's folder is gone, so the case reads the dialog while it waits on the commit's answer.
    mark = join(made.base, "hook-ran");
    go = join(made.base, "go");
    const hook = join(made.repo, ".git", "hooks", "pre-commit");
    writeFileSync(hook, `#!/bin/sh\necho ran >> '${mark}'\nwhile [ ! -e '${go}' ] && [ -d '${made.base}' ]; do sleep 0.1; done\n`);
    chmodSync(hook, 0o755);
    app = await BuiltApp.start({ OWLERY_WORKTREES: made.root });
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, "the form");
    await app.click("#work-item-register-only");
    await value(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(made.repo)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await app.click("#work-item-create");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
    // The repository holds no check, so its registration offers to set one up, which the case lets go.
    await app.until(`document.getElementById("records-dialog").open && document.querySelectorAll("#records-files .path").length > 0`, "the dialog of the records and the check with a file of its plan");
    await app.click("#records-cancel");
    await app.until(`!document.getElementById("records-dialog").open`, "the dialog of the records and the check closed");
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("opens from Settle the records… of the repository's menu and shows the commit, the directory it removes and the row that keeps the other, writing nothing; Settle makes the one commit with the repository's hooks, after which the dialog reads the plan again and removes nothing", async () => {
    try {
      const before = git(made.repo, "rev-parse", "HEAD").trim();
      await app.click(`#repositories section[data-repository="1"] .repository-menu`);
      await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
      await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Settle the records…").click()`);
      await app.until(`document.getElementById("settle-dialog").open && !document.getElementById("settle-submit").disabled`, "the dialog with the plan read");
      expect(await text("settle-head")).toBe("Settle the records: project");
      expect(await value<unknown[]>(`[document.getElementById("settle-commit").textContent, document.getElementById("settle-branch").textContent, document.getElementById("settle-blocked").hidden, document.getElementById("settle-reading").hidden]`)).toEqual([`Commit: ${SETTLE_SUBJECT}`, "Branch: main", true, true]);
      expect(await parts()).toEqual([
        ["Removes", SETTLED],
        KEEPS,
      ]);
      expect(await value<string[]>(`[document.getElementById("settle-close").textContent, document.getElementById("settle-submit").textContent]`)).toEqual(["Close", "Settle"]);
      // Nothing is written until the person presses Settle.
      expect([git(made.repo, "rev-parse", "HEAD").trim(), git(made.repo, "status", "--porcelain=v1", "--untracked-files=all"), existsSync(mark)]).toEqual([before, "", false]);

      await app.click("#settle-submit");
      // While the commit's answer is awaited, Settle is off over the plan the person read.
      await until(() => existsSync(mark) || undefined, "the hook's run");
      // So is each press of a row, "Answer…" and "Carry to an issue…" of the question and of the memo's row, and "Carry to an issue…" of the decision, each of which opens a dialog in this one's place.
      expect(await value<boolean[]>(`[...document.querySelectorAll("#settle-submit, #settle-parts button")].map((press) => press.disabled)`)).toEqual([true, true, true, true, true, true]);
      expect(await parts()).toEqual([
        ["Removes", SETTLED],
        KEEPS,
      ]);
      writeFileSync(go, "");
      await app.until(`document.getElementById("settle-dialog").open && ${JSON.stringify(JSON.stringify([["Removes", NONE_REMOVED_SAYS], KEEPS]))} === JSON.stringify([...document.querySelectorAll("#settle-parts section")].map((part) => [...part.querySelectorAll("h3, .path, .why, .says")].map((line) => line.textContent)))`, "the plan read again after the commit, with nothing to remove");
      expect(await value<unknown[]>(`[document.getElementById("settle-submit").disabled, document.getElementById("settle-error").textContent, [...document.querySelectorAll("#settle-parts button")].map((press) => [press.textContent, press.disabled])]`)).toEqual([true, "", [[ANSWER_OPENS, false], [CARRY_OPENS, false], [CARRY_OPENS, false], [ANSWER_OPENS, false], [CARRY_OPENS, false]]]);
      expect(git(made.repo, "rev-parse", "HEAD~1").trim()).toBe(before);
      expect(git(made.repo, "log", "-1", "--format=%B").trim()).toBe(`${SETTLE_SUBJECT}\n\nAICD-Routing: no work item`);
      expect(git(made.repo, "show", "--name-status", "--format=", "HEAD").trim().split("\n")).toEqual([`D\t${SETTLED}/frame/design.md`, `D\t${SETTLED}/routing.md`]);
      expect([existsSync(join(made.repo, SETTLED)), git(made.repo, "status", "--porcelain=v1", "--untracked-files=all"), readFileSync(mark, "utf8")]).toEqual([false, "", "ran\n"]);
      expect(git(made.repo, "remote").trim()).toBe("");
      await app.click("#settle-close");
      await app.until(`!document.getElementById("settle-dialog").open`, "the dialog closed");
    } finally {
      // The hook holds every commit of the repository until `go` stands, the next case's own commit among them, and a case's git is synchronous, so no bound of vitest's ends that wait.
      if (!existsSync(go)) writeFileSync(go, "");
    }
  });

  it("marks each step taken from the row that keeps its directory, in one commit each, says so in the dialog and reads the plan again, or in the status line where the dialog closed meanwhile; and Settle then removes the directory, with no worktree of the work item on the machine (#2023, S1, S2)", async () => {
    write(`${STEPPED}/decisions.md`, stepRecord("left", "left"));
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records of a work with a step left");
    const before = git(made.repo, "rev-parse", "HEAD").trim();
    const drawn = (...expected: string[][]): string => `document.getElementById("settle-dialog").open && ${JSON.stringify(JSON.stringify(expected))} === JSON.stringify([...document.querySelectorAll("#settle-parts section")].map((part) => [...part.querySelectorAll("h3, .path, .why, .says")].map((line) => line.textContent)))`;
    const opens = async (): Promise<void> => {
      await app.click(`#repositories section[data-repository="1"] .repository-menu`);
      await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
      await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Settle the records…").click()`);
    };
    await opens();
    await app.until(drawn(["Removes", NONE_REMOVED_SAYS], [...KEEPS, STEPPED, ...STEP_ROWS]), "the plan that keeps the directory for its steps");
    const press = (step: number): string => `#settle-parts button[data-directory="${STEPPED}"][data-step="${String(step)}"]`;
    expect(await value(`(({ textContent, disabled }) => [textContent, disabled, document.getElementById("settle-submit").disabled])(document.querySelector(${JSON.stringify(press(1))}))`)).toEqual([MARKS_TAKEN, false, true]);
    // The hook holds the mark's commit until `go` stands again, so the dialog is read while it waits on the answer: every press but Close is off.
    rmSync(go);
    rmSync(mark);
    try {
      await app.click(press(1));
      await until(() => existsSync(mark) || undefined, "the hook's run on the mark's commit");
      expect(await value<boolean[]>(`[...document.querySelectorAll("#settle-dialog button")].map((button) => button.disabled || button.id === "settle-close")`)).toEqual([true, true, true, true, true, true, true, true, true]);
    } finally {
      writeFileSync(go, "");
    }
    await app.until(`${drawn(["Removes", NONE_REMOVED_SAYS], [...KEEPS, STEPPED, STEP_ROWS[1]])} && !document.querySelector(${JSON.stringify(press(2))}).disabled`, "the plan read again, which keeps the directory for its other step");
    expect([await text("settle-made"), await text("settle-error")]).toEqual([takenSays(STEPPED, 1, "main"), ""]);
    expect([git(made.repo, "show", "--name-status", "--format=%s", "HEAD").trim(), readFileSync(join(made.repo, STEPPED, "decisions.md"), "utf8")]).toEqual([`chore: record at a settle that the person took step 1\n\nM\t${STEPPED}/decisions.md`, stepRecord("taken", "left")]);
    rmSync(go);
    rmSync(mark);
    try {
      await app.click(press(2));
      await until(() => existsSync(mark) || undefined, "the hook's run on the second mark's commit");
      await app.click("#settle-close");
      await app.until(`!document.getElementById("settle-dialog").open`, "the dialog closed while the mark waits");
    } finally {
      writeFileSync(go, "");
    }
    await app.until(`document.getElementById("status").textContent.includes(${JSON.stringify(takenSays(STEPPED, 2, "main"))})`, "the end of the mark in the status line");
    // The presses removed nothing.
    expect(readFileSync(join(made.repo, STEPPED, "decisions.md"), "utf8")).toBe(stepRecord("taken", "taken"));
    await opens();
    await app.until(`${drawn(["Removes", STEPPED], KEEPS)} && !document.getElementById("settle-submit").disabled`, "the plan that removes the directory");
    await app.click("#settle-submit");
    await app.until(drawn(["Removes", NONE_REMOVED_SAYS], KEEPS), "the plan read again after the settle");
    expect(git(made.repo, "log", "--format=%s", `${before}..HEAD`).trim().split("\n")).toEqual([SETTLE_SUBJECT, "chore: record at a settle that the person took step 2", "chore: record at a settle that the person took step 1"]);
    expect([existsSync(join(made.repo, STEPPED)), git(made.repo, "status", "--porcelain=v1", "--untracked-files=all"), git(made.repo, "worktree", "list", "--porcelain").match(/^worktree /gmu)?.length]).toEqual([false, "", 1]);
    await app.click("#settle-close");
    await app.until(`!document.getElementById("settle-dialog").open`, "the dialog closed");
  });

  it("refuses Settle where the checkout moved since the plan was read, with the daemon's sentence above the foot, and reads the plan again (A7), each directory's path read whole; where git cannot read the commit the checkout stands at, the plan's refusal stands in place of the parts (A13); and closes once the lists hold the repository with no records root", async () => {
    const removes = (...directories: string[]): string => `document.getElementById("settle-dialog").open && !document.getElementById("settle-submit").disabled && [...document.querySelectorAll("#settle-parts section:first-child .path")].map((path) => path.textContent).join() === ${JSON.stringify(directories.join())}`;
    write("agentory/threads/4-v/routing.md", "# Routing: v\n");
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records of another released work");
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Settle the records…").click()`);
    await app.until(removes("agentory/threads/4-v"), "the plan that removes 4-v");

    // The checkout moves after the plan was read, so the commit the person read is not the one Settle would make.
    write(`${LONG}/routing.md`, "# Routing: v\n");
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records of a third released work");
    const moved = git(made.repo, "rev-parse", "HEAD").trim();
    await app.click("#settle-submit");
    await app.until(removes("agentory/threads/4-v", LONG), "the plan read again after the refusal");
    expect(await text("settle-error")).toBe(SETTLE_CHANGED_SAYS);
    expect(git(made.repo, "rev-parse", "HEAD").trim()).toBe(moved);
    // No path is cut: each one's text is no wider than the line it stands on.
    expect(await value<boolean[]>(`[...document.querySelectorAll("#settle-parts .path")].map((path) => path.scrollWidth <= path.clientWidth)`)).toEqual([true, true, true, true]);

    // Git cannot read the commit the checkout stands at, and the plan read again after the refused commit says so in place of the parts. The records root still stands in the working tree, so the daemon's read of the records place every 3 s keeps the dialog open. The commit was made by this case and never packed, so its object is a loose file.
    const object = join(made.repo, ".git", "objects", moved.slice(0, 2), moved.slice(2));
    const kept = readFileSync(object);
    rmSync(object);
    try {
      await app.click("#settle-submit");
      await app.until(`document.getElementById("settle-reading").textContent === ${JSON.stringify(`git rev-parse --verify ${moved}^{commit} failed: fatal: Needed a single revision`)}`, "the plan's refusal in place of the parts");
      expect(await value<unknown[]>(`[document.getElementById("settle-parts").hidden, document.getElementById("settle-commit").hidden, document.getElementById("settle-submit").disabled]`)).toEqual([true, true, true]);
    } finally {
      writeFileSync(object, kept, { mode: 0o444 });
    }

    // The main checkout no longer holds the records root, so the lists the daemon sends after a refresh close the dialog, which has nothing to settle.
    rmSync(join(made.repo, "agentory", "README.md"));
    try {
      await pressRefresh(app, "page");
      await app.until(`!document.getElementById("settle-dialog").open`, "the dialog closed once the lists hold no records root");
    } finally {
      git(made.repo, "checkout", "--quiet", "--", "agentory/README.md");
    }
  });
});
