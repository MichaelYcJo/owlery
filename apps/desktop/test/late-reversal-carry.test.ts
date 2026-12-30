// layer: app
// A decision reversed after its work item merged, carried to an issue from the
// work item's view, in the built app (issue #1842, `frame/design.md` S1, S5,
// S6 and S12). It starts the app once, in the background, with a run folder and
// a worktree root of its own, on a temporary repository whose `main` took a
// work item's branch by squash and removed its records after, as a settle
// does, while the branch stands in its worktree with three decisions, and a
// stand-in for the person's `gh` (`github-stand-in.ts`). It reverses the
// decisions by the view's own press, reads the sentence and the press on their
// rows, opens the dialog and closes it, and carries one decision while the
// dialog stands and another after it closed, and archives the work item while
// the dialog stands on the third. A second work item, whose merged commit the
// clone lacks, holds the carry of its view apart from the settle's, and, once
// its record holds a step left and an open question, what its view says of a
// mark and an answer no settle reads (issue #2023), and what it offers on a
// decision whose reversal the fix pass did not carry out (issue #2048). No case reaches GitHub. What
// the row and the dialog say of each state is `view-decisions.test.ts`'s and
// `view-carry.test.ts`'s, and what the daemon refuses `daemon-late-reversals.test.ts`'s.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { withDecision, withQuestion, withReversal, withStep } from "../src/daemon/decision-record-text";
import { LATE_SAYS, LATE_UNKNOWN_SAYS, RETURNED_AFTER_MERGE_SAYS, TAKEN_AFTER_MERGE_SAYS } from "../src/renderer/view/decisions";
import { ANSWER_AFTER_MERGE_SAYS } from "../src/renderer/view/questions";
import { CARRY_OPENS } from "../src/renderer/view/settle";
import { FILES_OUTSIDE_OPENS } from "../src/shared/finding-step";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { client } from "./daemon-run";
import { githubStandIn } from "./github-stand-in";
import { pressRefresh } from "./refresh-press";
import { git, temporaryRepository, writeStore } from "./repositories";
import { RETURNED, WHY } from "./returned-record";
import { until } from "./waits";

const TITLE = "Merged work";
const BRANCH = "owlery/merged-work";
const DIRECTORY = "agentory/threads/1-merged";
/** The directory of a second work item, whose merged commit the clone lacks and whose record stands on `main` with its reversal. */
const UNREAD = "agentory/threads/2-unread";
const PROJECT = "https://github.com/owner/project";
const FIRST = { kind: "default", decided: "Start the branch from main.", grounds: "The default base." } as const;
const SECOND = { kind: "scope", decided: "Leave the phone's screen out.", grounds: "The roadmap names it later." } as const;
const THIRD = { kind: "default", decided: "Retry three times.", grounds: "The client's default." } as const;

/** A step that files an issue, one that files none, and a question that parks. */
const FILES = { does: `${FILES_OUTSIDE_OPENS}The archive loses a line.`, how: "File it on GitHub.", grounds: "Owlery sorted it to an issue.", by: "proofer" } as const;
const LOOKS = { does: "Look at the page.", how: "Open it.", grounds: "Done is the person's eye.", by: "orchestrator" } as const;
const ASKS = { asks: "May the run push?", grounds: "No document grants it.", by: "inspector" } as const;

describe("a decision reversed after the merge, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let gh: ReturnType<typeof githubStandIn>;
  let worktree = "";

  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const text = (id: string): Promise<string> => value(`document.getElementById(${JSON.stringify(id)}).textContent`);
  const opens = (id: string): Promise<boolean> => value(`document.getElementById(${JSON.stringify(id)}).open`);
  const subject = (): string => git(worktree, "log", "-1", "--format=%s").trim();
  const press = (decision: number): string => `#view-detail .decision button[data-decision="${String(decision)}"]`;
  const holdsKeyboard = (decision: number): Promise<boolean> => value(`document.activeElement !== null && document.activeElement === document.querySelector(${JSON.stringify(press(decision))})`);
  /** What each reversed decision's row says under the message, in the page's order, which is the record's last first. */
  const rows = (): Promise<string[][]> => value(`[...document.querySelectorAll("#view-detail .decision.reversed")].map((row) => [...row.querySelectorAll(".reversal, .message, .late, button")].map((part) => part.textContent))`);

  /** A second client of the daemon, which stands for another window. */
  async function otherWindow() {
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const other = await client(`ws://127.0.0.1:${String(port)}`, token);
    await other.message("ready");
    return other;
  }
  /** Presses the item of the repository's menu whose words start so. */
  async function fromMenu(words: string): Promise<void> {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent.startsWith(${JSON.stringify(words)})).click()`);
  }
  /** Reverses the decision whose row says it, by the row's own press, and waits until a commit holds the reversal and the row offers its carry. */
  async function reverse(decision: number, decided: string, message: string): Promise<void> {
    await value(`[...document.querySelectorAll("#view-detail .decision")].find((row) => row.querySelector(".what").textContent === ${JSON.stringify(decided)}).querySelector("button").click()`);
    await app.until(`document.getElementById("reverse-dialog").open`, "the dialog that reverses a decision");
    await app.type("#reverse-message", message);
    await app.click("#reverse-submit");
    await until(() => subject() === `chore: record the person's reversal of decision ${String(decision)}` || undefined, "the reversal's commit");
    await app.until(`!document.getElementById("reverse-dialog").open && document.querySelector(${JSON.stringify(press(decision))})`, "the press that carries the reversal");
  }
  /** Presses the row's "Carry to an issue…" and waits for the draft. */
  async function openCarry(decision: number): Promise<void> {
    await app.click(press(decision));
    await app.until(`document.getElementById("carry-dialog").open && document.getElementById("carry-reading").hidden`, "the dialog of the carry with its fields");
  }

  beforeAll(async () => {
    made = temporaryRepository();
    const { repo, root, base } = made;
    const cut = git(repo, "rev-parse", "HEAD").trim();
    worktree = join(root, "merged-work");
    git(repo, "worktree", "add", "--quiet", "-b", BRANCH, worktree);
    mkdirSync(join(worktree, DIRECTORY), { recursive: true });
    writeFileSync(join(worktree, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(worktree, DIRECTORY, "routing.md"), `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${BRANCH} |\n`);
    writeFileSync(join(worktree, DIRECTORY, "decisions.md"), [FIRST, SECOND, THIRD].reduce(withDecision, ""));
    git(worktree, "add", "--all");
    git(worktree, "commit", "--quiet", "-m", "feat: the work");
    const head = git(worktree, "rev-parse", "HEAD").trim();
    git(repo, "merge", "--quiet", "--squash", BRANCH);
    git(repo, "commit", "--quiet", "-m", "feat: the work (#7)");
    git(repo, "rm", "--quiet", "-r", DIRECTORY);
    git(repo, "commit", "--quiet", "-m", "docs: settle the release");
    const unread = join(root, "unread-work");
    git(repo, "worktree", "add", "--quiet", "-b", "owlery/unread-work", unread);
    mkdirSync(join(unread, UNREAD), { recursive: true });
    writeFileSync(join(unread, UNREAD, "routing.md"), "| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | owlery/unread-work |\n");
    writeFileSync(join(unread, UNREAD, "decisions.md"), withReversal(withDecision("", FIRST), 1, "Start from the release branch."));
    git(unread, "add", "--all");
    git(unread, "commit", "--quiet", "-m", "feat: more work");
    git(repo, "merge", "--quiet", "--ff-only", "owlery/unread-work");
    // The remote stands at a host no name server knows, so no fetch reaches GitHub.
    git(repo, "remote", "add", "origin", "https://owlery.invalid/person/project.git");
    gh = githubStandIn(base, repo);
    gh.answer("repo view", { out: JSON.stringify({ url: PROJECT, hasIssuesEnabled: true }) });
    app = await BuiltApp.start(
      { OWLERY_WORKTREES: root },
      {
        gh: gh.gh[0],
        writeRun: (runDir) => {
          writeStore(runDir, repo, [{ id: 1, title: TITLE, createdAt: 1, worktree, baseCommit: cut, baseBranch: "main", branch: BRANCH, ownsBranch: true }, { id: 2, title: "Unread work", createdAt: 2, worktree: unread, baseCommit: cut, baseBranch: "main", branch: "owlery/unread-work", ownsBranch: true }]);
          // The pull request as the daemon stores one GitHub merged, at the head it merged.
          const file = join(runDir, "repositories.json");
          const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { pullRequest: unknown }[] }[] };
          store.repositories[0]!.workItems[0]!.pullRequest = { number: 7, url: `${PROJECT}/pull/7`, state: "merged", head, pushed: head, checks: "passed", list: [], listCount: 0, readAt: 1, failure: null };
          store.repositories[0]!.workItems[1]!.pullRequest = { number: 8, url: `${PROJECT}/pull/8`, state: "merged", head: "f".repeat(40), pushed: "f".repeat(40), checks: "passed", list: [], listCount: 0, readAt: 1, failure: null };
          writeFileSync(file, JSON.stringify(store));
        },
      },
    );
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click("#nav-inbox");
    await app.click(`#inbox-lines button[data-work-item="1"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelectorAll("#view-detail .decision").length === 3`, "the view with its three decisions");
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("says on the row of a decision the person reverses that nothing that merged takes the reversal in and offers its carry, and says it in the inbox's preview with no press (S1)", async () => {
    expect(await value(`document.querySelectorAll("#view-detail .late, #view-detail button[data-decision]").length`)).toBe(0);
    await reverse(1, FIRST.decided, "Start from the release branch.");
    expect(await rows()).toEqual([["Reversed", "Start from the release branch.", LATE_SAYS, CARRY_OPENS]]);
    expect(await value(`document.querySelector(${JSON.stringify(press(1))}).getAttribute("aria-label")`)).toBe(`${CARRY_OPENS} decision 1`);
    await app.click("#nav-inbox");
    await app.until(`document.querySelector("#inbox-screen .preview .decision .late")`, "the preview's sentence");
    expect(await value(`[document.querySelector("#inbox-screen .preview .decision .late").textContent, document.querySelectorAll("#inbox-screen .preview .decision button").length]`)).toEqual([LATE_SAYS, 0]);
    await app.click(`#inbox-lines button[data-work-item="1"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector(${JSON.stringify(press(1))})`, "the view again");
  });

  it("opens the dialog over the view with the draft of the worktree's record, and closes it back to the row's press, which keeps the keyboard as the lists are drawn again, with nothing written (S6, S12)", async () => {
    const before = git(worktree, "rev-parse", "HEAD").trim();
    await value(`document.querySelector(${JSON.stringify(press(1))}).focus()`);
    await app.key(press(1), KEYS.Enter);
    await app.until(`document.getElementById("carry-dialog").open && document.getElementById("carry-reading").hidden`, "the dialog of the carry with its fields");
    expect(await text("carry-head")).toBe(`Carry to an issue: ${DIRECTORY}, decision 1`);
    expect(await text("carry-scope")).toContain("opens an issue in owner/project under your GitHub account");
    expect(await text("carry-scope")).toContain("in one commit on the work item's branch, which it does not push.");
    expect(await value(`[document.getElementById("carry-title").value, document.getElementById("carry-above").hidden, document.getElementById("carry-submit").disabled]`)).toEqual(["Take in the reversal of decision 1: `Start from the release branch.`", true, false]);
    expect(await value(`document.getElementById("carry-body").value`)).toContain(`${DIRECTORY}/decisions.md\ncommit ${before}`);
    // Another window's change of the work item draws the view again, under the dialog and once it closed.
    const other = await otherWindow();
    const drawnAgain = async (requestId: number, pinned: boolean): Promise<void> => {
      await value(`void (window.__press = document.querySelector(${JSON.stringify(press(1))}))`);
      other.send({ type: "setWorkItem", requestId, id: 1, pinned });
      await app.until(`!window.__press.isConnected && document.querySelector(${JSON.stringify(press(1))})`, "the view drawn again");
    };
    await drawnAgain(1, true);
    await app.key("#carry-cancel", KEYS.Escape);
    await app.until(`!document.getElementById("carry-dialog").open`, "the dialog closed");
    await until(async () => (await holdsKeyboard(1)) || undefined, "the keyboard on the row's press");
    expect([await opens("settle-dialog"), await value(`document.getElementById("work-item-view").hidden`)]).toEqual([false, false]);
    await drawnAgain(2, false);
    expect(await holdsKeyboard(1)).toBe(true);
    expect([gh.calls().filter((call) => call.startsWith("issue")), git(worktree, "rev-parse", "HEAD").trim()]).toEqual([[], before]);
  });

  it("carries the decision while the dialog stands: it closes to the view, the status line names the issue, and the row reads as carried with no sentence and no press (S6, S12)", async () => {
    gh.answer("issue create", { out: `${PROJECT}/issues/12\n` });
    const main = git(made.repo, "rev-parse", "main");
    await openCarry(1);
    await app.click("#carry-submit");
    // The window writes the sentence in the dialog's `close` event, which the page runs after the dialog stands closed.
    await app.until(`!document.getElementById("carry-dialog").open`, "the dialog closed at the carry's answer");
    await app.until(`document.getElementById("status").textContent.includes(${JSON.stringify(`Decision 1 of ${DIRECTORY} was carried to #12 of owner/project, "Take in the reversal of decision 1: \`Start from the release branch.\`".`)})`, "the carry in the status line");
    await app.until(`document.querySelector("#view-detail .decision .reversal").textContent === "Carried to #12"`, "the row as carried");
    expect([await rows(), await opens("settle-dialog")]).toEqual([[["Carried to #12", "Start from the release branch."]], false]);
    expect(git(worktree, "log", "-1", "--format=%s%n%b").trim()).toBe("chore: carry a reversed decision to #12\nAICD-Routing: 1-merged");
    expect([git(worktree, "status", "--porcelain"), git(made.repo, "rev-parse", "main")]).toEqual(["", main]);
  });

  it("says in the status line how a carry ended whose dialog the person closed while gh was slow, refused at first and made at the next press (S12)", async () => {
    await reverse(2, SECOND.decided, "Keep it in.");
    gh.answer("issue view", { err: "no such issue", exit: 1, wait: true });
    await openCarry(2);
    await app.click("#carry-issue");
    await app.type("#carry-issue", "13");
    await app.click("#carry-submit");
    await until(() => gh.calls().some((call) => call.startsWith("issue view 13")) || undefined, "the call of gh that reads the issue");
    expect(await text("carry-waits")).toContain("says here or in the status line how it ended");
    await app.click("#carry-cancel");
    await app.until(`!document.getElementById("carry-dialog").open`, "the dialog closed");
    // The dialog of the settle, opened meanwhile, takes no word of a carry the view made.
    await fromMenu("Settle the records");
    await app.until(`document.getElementById("settle-dialog").open`, "the settle's dialog");
    gh.go("issue view");
    await app.until(`document.getElementById("status").textContent.includes(${JSON.stringify(`Decision 2 of ${DIRECTORY} was not carried: `)})`, "the refusal in the status line");
    expect(await value(`document.getElementById("settle-dialog").textContent`)).not.toContain("was not carried");
    await app.key("#settle-close", KEYS.Escape);
    await app.until(`!document.getElementById("settle-dialog").open`, "the settle's dialog closed");

    gh.answer("issue view", { out: JSON.stringify({ number: 13, title: "It exists", url: `${PROJECT}/issues/13`, state: "OPEN", labels: [], assignees: [], updatedAt: "2026-12-23T00:00:00Z" }) });
    await openCarry(2);
    // What the person typed stands.
    expect(await value(`document.getElementById("carry-issue").value`)).toBe("13");
    await app.click("#carry-submit");
    await app.until(`document.getElementById("status").textContent.includes(${JSON.stringify(`Decision 2 of ${DIRECTORY} was carried to #13 of owner/project, "It exists".`)})`, "the carry in the status line");
    await until(() => subject() === "chore: carry a reversed decision to #13" || undefined, "the carry's commit");
  });

  it("closes the dialog where another window archives the work item, whose preview among the archived ones says the sentence and offers nothing (S5)", async () => {
    await reverse(3, THIRD.decided, "Retry five times.");
    await openCarry(3);
    const other = await otherWindow();
    other.send({ type: "archiveWorkItem", requestId: 1, id: 1, running: { panes: [], headless: [] } });
    await app.until(`!document.getElementById("carry-dialog").open`, "the dialog closed with its work item archived");
    await fromMenu("Show archived work items");
    await app.until(`!document.getElementById("archived-screen").hidden && document.querySelector("#archived-screen .preview .decision .late")`, "the archived work item's preview");
    expect(await value(`[...document.querySelectorAll("#archived-screen .preview .decision")].map((row) => [row.querySelector(".reversal").textContent, row.querySelector(".late")?.textContent ?? null, row.querySelectorAll("button").length])`)).toEqual([["Reversed", LATE_SAYS, 0], ["Carried to #13", null, 0], ["Carried to #12", null, 0]]);
  });

  it("keeps what the person typed for a carry in the worktree apart from one of the same decision in the main checkout, where the clone lacks the merged commit and both are offered (S3)", async () => {
    await app.click("#nav-inbox");
    await app.click(`#inbox-lines button[data-work-item="2"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#view-detail .decision .late")?.textContent === ${JSON.stringify(LATE_UNKNOWN_SAYS)}`, "the view of the work item whose merged commit the clone lacks");
    const typed = (): Promise<unknown[]> => value(`[document.getElementById("carry-scope").textContent.includes("on the work item's branch"), document.getElementById("carry-issue").value]`);
    const closed = async (): Promise<void> => {
      await app.click("#carry-cancel");
      await app.until(`!document.getElementById("carry-dialog").open`, "the dialog closed");
    };
    await openCarry(1);
    await app.click("#carry-issue");
    await app.type("#carry-issue", "14");
    expect(await typed()).toEqual([true, "14"]);
    await closed();
    await fromMenu("Settle the records");
    const kept = `#settle-parts button[data-directory="${UNREAD}"]`;
    await app.until(`document.getElementById("settle-dialog").open && document.querySelector(${JSON.stringify(kept)})`, "the settle's row of the same decision");
    await app.click(kept);
    await app.until(`document.getElementById("carry-dialog").open && document.getElementById("carry-reading").hidden`, "the settle's carry with its fields");
    expect(await typed()).toEqual([false, ""]);
    await closed();
    await app.until(`document.getElementById("settle-dialog").open`, "the settle's dialog again");
    await app.click("#settle-close");
    await app.until(`!document.getElementById("settle-dialog").open`, "the settle's dialog closed");
    await openCarry(1);
    expect(await typed()).toEqual([true, "14"]);
    await closed();
  });

  it("says in the view of a merged work item, by the mark of the step that files an issue and by the answers' press, that no settle reads them, and in the inbox's preview, which marks nothing, not at all (#2023, S7)", async () => {
    const unread = join(made.root, "unread-work");
    const file = join(unread, UNREAD, "decisions.md");
    writeFileSync(file, withQuestion(withStep(withStep(readFileSync(file, "utf8"), FILES), LOOKS), ASKS));
    git(unread, "commit", "--quiet", "--all", "-m", "docs: two steps and a question");
    await pressRefresh(app);
    await app.click("#nav-inbox");
    await app.click(`#inbox-lines button[data-work-item="2"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelectorAll("#view-detail .step").length === 2 && !document.getElementById("questions").hidden`, "the view with its two steps and its question");
    expect(await value(`[...document.querySelectorAll("#view-detail .step")].map((row) => [row.querySelector(".row button").textContent, row.querySelector(".merged")?.textContent ?? null])`)).toEqual([["Mark taken", TAKEN_AFTER_MERGE_SAYS], ["Mark taken", null]]);
    expect(await value(`(({ textContent, nextElementSibling }) => [textContent, nextElementSibling.nextElementSibling.id])(document.getElementById("questions-merged"))`)).toEqual([ANSWER_AFTER_MERGE_SAYS, "questions-submit"]);
    await app.click("#nav-inbox");
    await app.until(`document.querySelectorAll("#inbox-screen .preview .step").length === 2`, "the preview's two steps");
    expect(await value(`document.querySelectorAll("#inbox-screen .preview .step .merged").length`)).toBe(0);
  });

  it("offers \"Reverse\" on a decision whose reversal was not carried out, says why, and shows its step; the press says the reversal again, after which the row offers its carry and the step reads as taken (#2048 S7, S10)", async () => {
    const unread = join(made.root, "unread-work");
    writeFileSync(join(unread, UNREAD, "decisions.md"), RETURNED);
    git(unread, "commit", "--quiet", "--all", "-m", "chore: record the fix pass of round 1");
    await pressRefresh(app);
    await app.click("#nav-inbox");
    await app.click(`#inbox-lines button[data-work-item="2"]`);
    const REVERSE = "#view-detail .decision .row button";
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelectorAll("#view-detail .step").length === 1 && document.querySelector(${JSON.stringify(REVERSE)}) !== null`, "the view with the decision's one step and its press");
    const drawn = (): Promise<unknown[]> => value(`(() => { const row = document.querySelector("#view-detail .decision"); const step = document.querySelector("#view-detail .step"); return [row.textContent.includes(${JSON.stringify(`Why: ${WHY}`)}), [...row.querySelectorAll(".reversal, .message, .late, button")].map((part) => part.textContent), step.querySelector(".row button")?.textContent ?? null, step.querySelector(".merged")?.textContent ?? null]; })()`);
    expect(await drawn()).toEqual([true, ["Reverse", "Reversed, and not carried out", "Sign them with my key."], "Mark taken", RETURNED_AFTER_MERGE_SAYS]);
    // The press can stand below what the view shows, as where this case runs alone.
    await value(`document.querySelector(${JSON.stringify(REVERSE)}).scrollIntoView({ block: "center" })`);
    await app.click(REVERSE);
    await app.until(`document.getElementById("reverse-dialog").open`, "the dialog that reverses a decision");
    await app.type("#reverse-message", "Sign them with the team's key.");
    await app.click("#reverse-submit");
    await app.until(`!document.getElementById("reverse-dialog").open && document.querySelector(${JSON.stringify(press(1))}) && document.querySelector("#view-detail .step .row button") === null`, "the press that carries the reversal, and the step as taken");
    expect(await drawn()).toEqual([false, ["Reversed", "Sign them with the team's key.", LATE_UNKNOWN_SAYS, CARRY_OPENS], null, null]);
  });
});
