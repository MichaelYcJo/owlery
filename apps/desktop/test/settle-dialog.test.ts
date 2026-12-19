// layer: app
// The dialog of a repository's settle in the built app (issue #139,
// `frame/design.md` A1 and A2, *Scope* item 6). It starts the app once, in
// the background, on a temporary repository whose commit holds a records
// root with the directory of a released work item no row keeps and the
// directory of one whose question and a row of whose `gaps.md` are open,
// and a hook that leaves a mark
// and holds the commit until the case lets it go,
// and registers the repository through the form. Through Electron's
// debugging port it opens the dialog from the repository's menu, reads the
// directory the commit removes and the rows that keep the other, presses
// "Settle", and reads the commit with git. The repository has no remote, so
// nothing can be pushed. It then moves the checkout after a plan was read,
// to a directory whose path is wider than the dialog, takes the commit's
// object out of git's store, and reads what the dialog says of each, then
// takes the records root away and reads that the dialog closes.
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { SETTLE_CHANGED_SAYS, SETTLE_SUBJECT } from "../src/daemon/settle-removal";
import { NONE_REMOVED_SAYS } from "../src/renderer/view/settle";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { pressRefresh } from "./refresh-press";
import { git, temporaryRepository } from "./repositories";
import { until } from "./waits";

const F = "```";
const SETTLED = "agentory/threads/1-x";
const OPEN = "agentory/threads/3-y";
/** A directory whose path is wider than the dialog, as this repository's own history holds paths of more than 128 characters. */
const LONG = `agentory/threads/5-v-${"a-directory-whose-name-is-wider-than-the-dialog-".repeat(3)}`;
/** A record whose one block is an open question, at line 3 after its head of two lines. */
/** A closing memo whose `## Not verified` holds one open row, at line 7. */
const OPEN_GAPS = ["# Closing memo: y", "", "## Not verified", "", "| Item | Who must answer |", "|---|---|", "| The run on GitHub's runner | the orchestrator |", ""].join("\n");
/** The row that keeps the directory for that open row, as the dialog shows it. */
const GAPS_ROW = "a row of gaps.md's Not verified is open at line 7; item: The run on GitHub's runner; who must answer: the orchestrator";
const OPEN_RECORD = ["# Decisions and questions", "", `${F}aicd`, "question: 2", "asks: May the run push the branch to `origin`?", "grounds: No document grants it.", "state: open", F, ""].join("\n");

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
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records of a released work");
    // The hook leaves a mark outside the repository, so the commit's run of the repository's hooks is read after it, and holds the commit until the file `go` stands, so the case reads the dialog while it waits on the commit's answer.
    mark = join(made.base, "hook-ran");
    go = join(made.base, "go");
    const hook = join(made.repo, ".git", "hooks", "pre-commit");
    writeFileSync(hook, `#!/bin/sh\necho ran >> '${mark}'\nwhile [ ! -e '${go}' ]; do sleep 0.1; done\n`);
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
    await app.until(`document.getElementById("records-dialog").open`, "the dialog of the records and the check");
    await app.click("#records-cancel");
    await app.until(`!document.getElementById("records-dialog").open`, "the dialog of the records and the check closed");
  }, 120_000);

  afterEach(atRestAfterFailure(() => app));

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
        ["Keeps", OPEN, "Line 3: question 2 is open; asks: May the run push the branch to `origin`?", GAPS_ROW],
      ]);
      expect(await value<string[]>(`[document.getElementById("settle-close").textContent, document.getElementById("settle-submit").textContent]`)).toEqual(["Close", "Settle"]);
      // Nothing is written until the person presses Settle.
      expect([git(made.repo, "rev-parse", "HEAD").trim(), git(made.repo, "status", "--porcelain=v1", "--untracked-files=all"), existsSync(mark)]).toEqual([before, "", false]);

      await app.click("#settle-submit");
      // While the commit's answer is awaited, Settle is off over the plan the person read.
      await until(() => existsSync(mark) || undefined, "the hook's run");
      expect(await value<boolean>(`document.getElementById("settle-submit").disabled`)).toBe(true);
      expect(await parts()).toEqual([
        ["Removes", SETTLED],
        ["Keeps", OPEN, "Line 3: question 2 is open; asks: May the run push the branch to `origin`?", GAPS_ROW],
      ]);
      writeFileSync(go, "");
      await app.until(`document.getElementById("settle-dialog").open && ${JSON.stringify(JSON.stringify([["Removes", NONE_REMOVED_SAYS], ["Keeps", OPEN, "Line 3: question 2 is open; asks: May the run push the branch to `origin`?", GAPS_ROW]]))} === JSON.stringify([...document.querySelectorAll("#settle-parts section")].map((part) => [...part.querySelectorAll("h3, .path, .why, .says")].map((line) => line.textContent)))`, "the plan read again after the commit, with nothing to remove");
      expect(await value<unknown[]>(`[document.getElementById("settle-submit").disabled, document.getElementById("settle-error").textContent]`)).toEqual([true, ""]);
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
    expect(await value<boolean[]>(`[...document.querySelectorAll("#settle-parts .path")].map((path) => path.scrollWidth <= path.clientWidth)`)).toEqual([true, true, true]);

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
