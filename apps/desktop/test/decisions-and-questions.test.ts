// layer: app
// The decisions made without asking, the questions a work item is parked
// with and an inspection given since the look, in the built app. No message of the
// protocol records a decision or parks a work item, so the case writes both
// before the app starts. The daemon's run folder holds `repositories.json`
// with four work items of a temporary repository, `record-times.json` with
// the times the blocks were first read at, and `last-look.json` with what
// the person has seen: one decision of the first work item, the answered
// question of the third, whose stored chain ends at a cut build that names a
// file another program runs, and the fourth with no inspection. Each of the first
// three work items' worktrees holds its directory with its record: for the
// first two decisions that stand, one a stage applied after its reversal
// and a block the reader refuses; for the second the questions it is parked
// with; for the third an answered question and a refused block alone. The
// fourth records the commit its branch was cut at, so the daemon reads its
// branch, and its branch holds the records of an inspection, committed with git
// before the app starts as a chain commits them. The daemon's first read of
// that inspection, which lists the records of the branch's head in the fourth's worktree, waits
// until the first case releases it, so `ready` goes out without the fourth's
// inspection and the inspection joins the summary at the lists that follow. The second case
// commits once more in its worktree, which lapses the inspection. The login shell is a script
// that names no CLI, and the case opens no pane. The second case archives the
// second work item as a second client of the daemon. A later case
// sets the words of the first work item's line to the issue's, then to
// the widest its second row's rule bounds, each without and then with the
// words of a spend expected past a budget, then to the shape of the
// screenshot scene's line whose setup failed with those words, and measures
// the row each time.
// Another writes a step left for the person into the
// third work item's record, as a judgment of direct leaves it, and presses
// its "Mark taken" in the work item's view. The one after it commits a routing in
// the fourth's worktree whose route the orchestrator judged, with the models
// its judgment applied without asking, and reads them in its view. The last
// parks the third work item twice, once with its view in front and once with
// the inbox, and reads the notifications the page kept.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { judgedRoutingText, routingText } from "../src/daemon/chain/routing";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { type DecisionRecord, readDecisionRecord, withAnswer, withApplied, withDecision, withQuestion, withReversal, withStep } from "../src/daemon/decision-record-text";
import { EXPECTED_WORDS } from "../src/renderer/view/expected-spend";
import { RUN_FILES_WORDS } from "../src/renderer/view/line";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { pressRefresh } from "./refresh-press";
import { until } from "./waits";
import { commitInspection } from "./chain-roles";
import { heldGit } from "./chain-run";
import { type Cleanups } from "./chain-work-item";
import { commitFile, git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const DECISION = { kind: "default", decided: "Start the branch from main.", grounds: "frame/questions.md Q1 states main as its default.", by: "orchestrator" } as const;
/** A decision a person reversed before the app started, and a stage then took the reversal in. */
const APPLIED = { kind: "scope", decided: "Leave the phone's screen out.", grounds: "docs/roadmap.md, Milestones, row 3." } as const;
const EARLIER_MESSAGE = "Keep the phone's screen in.";
/** A decision made since the person last looked. */
const LATER = { kind: "route", decided: "Run the review chain.", grounds: "routing.md names it in its Review row." } as const;
/** The question the third work item was parked with, answered before the person last looked. */
const SETTLED = { asks: "May the build use the network?", grounds: "Only the person can allow it.", by: "crafter" } as const;
/** A block the record's reader refuses: a decision with no `decided:` line. */
const REFUSED = "```iadd\ndecision: 9 scope\n```\n";
const QUESTIONS = [
  { asks: "Which base does the branch merge into?", grounds: "No document names the base of a hotfix.", by: "inspector", options: [{ label: "main", implies: "It waits for the next release." }, { label: "release/v0.0.2", implies: "It ships with this release." }], default: "release/v0.0.2" },
  { asks: "Squash or merge?", grounds: "The repository's config names neither.", by: "inspector", options: [{ label: "squash", implies: "One commit reaches the base." }, { label: "merge", implies: "Every commit stays." }] },
];
/** The step a judgment of direct leaves for the person's look, which the last case writes into the third work item's record. */
const LOOK = { does: "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.", how: "Open `site/index.html` and read the hero's two lines.", grounds: "Done is the person's eye.", by: "orchestrator" } as const;
/** The models the orchestrator's judgment of the fourth work item's route applied without asking, one inside its range and one brought to its range's nearest end, beside a model the person chose, as the last case commits them. */
const APPLIES = [
  { stage: "round", model: "sonnet", from: null, grounds: "One heading's words change." },
  { stage: "judgment", model: "opus", from: "fable", grounds: "The rounds weigh a contract." },
] as const;
const MODELS = "Builds: Haiku. Review rounds: Sonnet, the orchestrator's choice inside your range. One heading's words change. Judgments between rounds: Opus, the nearest end of your range in place of the orchestrator's Fable. The rounds weigh a contract.";
/** The file another program runs that the third work item's cut build names. */
const WROTE = ".vscode/tasks.json";
const MESSAGE = "기본값 말고 release에서 시작해 주세요";
const TYPED = "둘 다 아니고, rebase로";

describe("the decisions and the questions in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  /** The commit the fourth work item's inspection binds, once the case has committed its records. */
  let clearedAt = "";
  const cleanups: Cleanups = [];
  /** The hold on the daemon's first read of the fourth work item's inspection. */
  let heldInspection: ReturnType<typeof heldGit>;

  /** The directory of the work item whose worktree and branch are named `name`. */
  const directoryOf = (name: string): string => join(made.root, name, "agentory", "threads", `1-${name}`);
  /** The record of that work item as its file reads now. */
  const recordOf = (name: string): DecisionRecord => readDecisionRecord(readFileSync(join(directoryOf(name), RECORD_FILE), "utf8"));
  /** The 1-based line of the refused block's opener in that work item's record. */
  const refusedAt = (name: string): number => readFileSync(join(directoryOf(name), RECORD_FILE), "utf8").split("\n").indexOf("decision: 9 scope");
  const text = (selector: string): Promise<string | null> => app.evaluate(`document.querySelector(${JSON.stringify(selector)})?.textContent ?? null`);
  const texts = (selector: string): Promise<string[]> => app.evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].map((element) => element.textContent)`);
  /** What the element says to a pointer, or null where it says nothing. */
  const titleOf = (selector: string): Promise<string | null> => app.evaluate(`document.querySelector(${JSON.stringify(selector)})?.getAttribute("title") ?? null`);
  /** Where the keyboard is: the element's id, or its name, class or tag, and for a radio button whether it is the one chosen. */
  const keyboardOn = (): Promise<{ on: string; value: string; checked: boolean; question: string | null }> =>
    app.evaluate(`(() => { const e = document.activeElement; return { on: e?.id || e?.name || e?.className || e?.tagName || "", value: e?.value ?? "", checked: e?.checked === true, question: e?.closest?.("[data-question]")?.dataset.question ?? null }; })()`);

  /** A key pressed and let go, once the element `holder` finds holds the keyboard. It types nothing. */
  async function press(holder: string, code: string, virtualKey: number): Promise<void> {
    await app.key(holder, { code, key: code, windowsVirtualKeyCode: virtualKey });
  }
  /** Tab, from wherever the page holds the keyboard. */
  const tab = (): Promise<void> => press("body", "Tab", 9);

  /** Puts the keyboard on the button `selector` finds, has the daemon's lists draw the view, and holds that the same button of the new drawing has it (#1855's K6). */
  async function staysOver(selector: string): Promise<void> {
    await app.evaluate(`(() => { window.__held = document.querySelector(${JSON.stringify(selector)}); window.__held.focus(); })()`);
    await pressRefresh(app, "page");
    await app.until(`!window.__held.isConnected`, "the view drawn anew");
    expect(await app.evaluate(`document.activeElement === document.querySelector(${JSON.stringify(selector)})`), `the keyboard on ${selector} after the draw`).toBe(true);
  }

  /** Opens the view of a work item by a click on its line in the inbox. */
  async function openView(workItemId: number, title: string): Promise<void> {
    await app.click("#nav-inbox");
    await app.until(`document.getElementById("inbox-screen").hidden === false`, "the inbox");
    await app.click(`#inbox-lines button[data-work-item="${workItemId}"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`, `the view of ${title}`);
  }

  beforeAll(async () => {
    made = temporaryRepository();
    // The login shell names no CLI and a pane it would start ends at once.
    const shell = join(made.base, "shell");
    standIn(shell, "exit 0");
    const workItem = (id: number, title: string, name: string) => {
      const worktree = join(made.root, name);
      git(made.repo, "worktree", "add", "--quiet", "-b", `owlery/${name}`, worktree);
      // The work item's directory, uncommitted: the records root with its marker, the routing that names the branch, and the record.
      mkdirSync(directoryOf(name), { recursive: true });
      writeFileSync(join(worktree, "agentory", "README.md"), `${MARKER}\n`);
      writeFileSync(join(directoryOf(name), "routing.md"), `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | owlery/${name} |\n`);
      return { id, title, branch: `owlery/${name}`, worktree, createdAt: Date.now() - 60 * 60_000, baseCommit: null as string | null, baseBranch: null, pinned: false, muted: false, groupId: null, archivedAt: null };
    };
    const first = workItem(1, "Alpha", "alpha");
    const second = workItem(2, "Beta", "beta");
    // The third's chain ended at a build the daemon's end cut, which names a file that another program runs.
    const cutBuild: ChainStage = { kind: "build", round: 1, state: "failed", failure: "the daemon ended while the stage ran", startedAt: Date.now() - 50 * 60_000, endedAt: null, headlessId: null, refusals: 0, gate: null, runFiles: [WROTE] };
    const third = { ...workItem(3, "Gamma", "gamma"), chain: { state: "rested", says: "The build of phase 1 failed: the daemon ended while the stage ran.", stages: [cutBuild], since: Date.now() - 50 * 60_000 } satisfies Chain };
    // The fourth is cut from the repository's one commit, which it records, and its branch is cleared by the records a chain commits: its routing, round 1, the broad gate's run and the inspector's verdict.
    const cutAt = git(made.repo, "rev-parse", "HEAD").trim();
    const fourth = { ...workItem(4, "Delta", "delta"), baseCommit: cutAt };
    clearedAt = commitInspection(fourth.worktree, { workItem: "1-delta", branch: fourth.branch, base: cutAt });
    writeFileSync(join(directoryOf("alpha"), RECORD_FILE), withDecision(withApplied(withReversal(withDecision(withDecision("", DECISION), APPLIED), 2, EARLIER_MESSAGE), 2, "abc1234"), LATER) + REFUSED);
    writeFileSync(join(directoryOf("beta"), RECORD_FILE), QUESTIONS.reduce(withQuestion, ""));
    writeFileSync(join(directoryOf("gamma"), RECORD_FILE), withAnswer(withQuestion("", SETTLED), 1, "yes") + REFUSED);
    const asked = Date.now() - 5 * 60_000;
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 60 * 60_000, groups: [], workItems: [first, second, third, fourth] };
    // A work item as the look holds it: the fields the daemon lists it with, and what the person saw of its record.
    const seen = (item: typeof first, record: Record<string, unknown>) => ({ ...item, repoId: 1, repo: made.repo, repoName: "repo", aheadOfBase: null, newCommits: null, commits: null, changes: null, decisions: [], questions: [], unread: [], ...record });
    const look = {
      at: Date.now() - 30 * 60_000,
      sessions: [],
      workItems: [
        seen(first, { decisions: [{ id: 1, kind: "default", says: DECISION.decided, grounds: DECISION.grounds, by: "orchestrator", state: "decided", reversal: null, landed: null, since: null }, { id: 2, kind: "scope", says: APPLIED.decided, grounds: APPLIED.grounds, by: null, state: "applied", reversal: EARLIER_MESSAGE, landed: "abc1234", since: null }] }),
        seen(second, {}),
        seen(third, { questions: [{ id: 1, asks: SETTLED.asks, grounds: SETTLED.grounds, by: "crafter", options: [], default: null, answer: "yes", since: null }] }),
        // The daemon had read the fourth's branch at the look, and its head held no inspection.
        seen(fourth, { inspection: null }),
      ],
    };
    // The app's daemon runs git from the path the app inherits, and reads an inspection at a head (`inspection-state.ts#inspectionAt`) from the list of the records there, which it asks git for with this `ls-tree` in the work item's worktree (`commit-files.ts`). Nothing else asks for one in the fourth's worktree before the release.
    heldInspection = heldGit(cleanups, made.base, `[ "$(pwd -P)" = '${fourth.worktree}' ] && [ "$1 $2 $3" = "ls-tree -r -t" ]`);
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: made.root },
      {
        writeRun: (runDir) => {
          writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 5, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] }));
          // The daemon read the two questions five minutes ago, as its own file of the times says, the first decision as made an hour ago, the second as applied three minutes ago and the third as made twelve minutes ago.
          const times = { 1: { 1: { state: "decided", since: Date.now() - 60 * 60_000 }, 2: { state: "applied", since: Date.now() - 3 * 60_000 }, 3: { state: "decided", since: Date.now() - 12 * 60_000 } }, 2: { 1: { state: "open", since: asked }, 2: { state: "open", since: asked } } };
          writeFileSync(join(runDir, "record-times.json"), JSON.stringify({ workItems: times }));
          writeFileSync(join(runDir, "last-look.json"), JSON.stringify(look));
        },
      },
    );
    // The app starts in the background, and the page of a window without the system's focus moves no keyboard.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  afterAll(async () => {
    for (const cleanup of cleanups) await cleanup();
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  // The cases share one app, so a dialog or a menu a failed case leaves open would keep every later case from opening one.
  afterEach(...atRestAfterFailure(() => app));

  it("opens on the summary with the lists that changed since the look while the daemon's read of an inspection waits, joins that inspection given since the look when the read ends, counted first and its line first, the decision the look does not hold counted apart, shows on the lines the count of the decisions not yet seen and a parked work item's question, lists every decision in its view, the last first, with who decided, its age and what became of one that no longer stands, names the line of the record that was not read, reverses a decision with a typed message, takes the answers of the parked one by the keyboard alone, draws no section for a question the look holds as answered, and commits each word as a commit of the record alone", async () => {
    // The look holds two of the first work item's three decisions, no question of the second and no inspection of the fourth, so one decision is new, the parked work item changed and the fourth's inspection was given. The daemon's read of the fourth's inspection waits, so its `ready` went out without that inspection: the summary opens on the two others, and the fourth has no line and no strong title in the sidebar.
    await app.until(`document.getElementById("summary-screen").hidden === false`, "the summary");
    await until(() => heldInspection.waiting() || undefined, "the daemon's read of the fourth work item's inspection held");
    const deltaStrong = (): Promise<boolean> => app.evaluate(`document.querySelector('.side-item[data-work-item="4"] .title').classList.contains("changed")`);
    expect(await text("#summary-sentence")).toBe("1 needs you. 1 decision made without asking.");
    expect(await texts("#summary-lines button .title")).toEqual(["Beta", "Alpha"]);
    expect(await text("#nav-summary-count")).toBe("2 new");
    expect(await deltaStrong()).toBe(false);
    // The read goes on, and the lists that carry the inspection join the fourth to the summary in front: its line first, its title strong and the sidebar's count one more.
    heldInspection.release();
    await app.until(`document.getElementById("summary-sentence").textContent === "1 cleared, 1 needs you. 1 decision made without asking."`, "the summary's sentence with the inspection given");
    expect(await app.evaluate(`document.getElementById("summary-screen").hidden`)).toBe(false);
    expect(await texts("#summary-lines button .title")).toEqual(["Delta", "Beta", "Alpha"]);
    expect(await text("#nav-summary-count")).toBe("3 new");
    expect(await deltaStrong()).toBe(true);
    await app.click("#nav-inbox");
    await app.until(`document.querySelectorAll("#inbox-lines button[data-work-item]").length === 4`, "the four lines of the inbox");
    // The parked work item waits for the person, so its line stands first, under the group's head, and says its first question. The cleared one stands under "Cleared".
    expect(await texts("#inbox-lines button[data-work-item] .first .title")).toEqual(["Beta", "Delta", "Alpha", "Gamma"]);
    expect(await text("#inbox-summary")).toBe("1 needs you, 1 cleared");
    expect(await text(`#inbox-lines button[data-work-item="2"] .second .says`)).toBe("Which base does the branch merge into? (and 1 more question)");
    expect(await text(`#inbox-lines button[data-work-item="2"] .second .decided`)).toBe("");
    // Two decisions of the first stand as made, and the look holds one of them. The mark says it as a count, and its whole words to a pointer; a line with no mark says nothing to one.
    expect(await text(`#inbox-lines button[data-work-item="1"] .second .decided`)).toBe("1 decided");
    expect(await titleOf(`#inbox-lines button[data-work-item="1"] .second .decided`)).toBe("1 decision without asking");
    expect(await text(`#inbox-lines button[data-work-item="3"] .second .decided`)).toBe("");
    expect(await titleOf(`#inbox-lines button[data-work-item="3"] .second .decided`)).toBeNull();

    // The filter offers the six states' headings, and its last choice leaves the work item with a decision the person may still act on. The bell's choice stands among the options hidden, for the control to show while the bell's press has chosen it.
    expect(await texts("#inbox-screen select option:not([hidden])")).toEqual(["All", "Needs you", "Inspection lapsed", "Working", "Cleared", "Finished", "Asleep", "Decided without asking"]);
    expect(await texts("#inbox-screen select option[hidden]")).toEqual(["Needs you and Inspection lapsed"]);
    await app.evaluate(`(() => { const filter = document.querySelector("#inbox-screen select"); filter.value = "decided"; filter.dispatchEvent(new Event("change", { bubbles: true })); })()`);
    await app.until(`document.querySelectorAll("#inbox-lines button[data-work-item]").length === 1`, "the one line the filter leaves");
    expect(await texts("#inbox-lines button[data-work-item] .first .title")).toEqual(["Alpha"]);
    await app.evaluate(`(() => { const filter = document.querySelector("#inbox-screen select"); filter.value = "all"; filter.dispatchEvent(new Event("change", { bubbles: true })); })()`);
    await app.until(`document.querySelectorAll("#inbox-lines button[data-work-item]").length === 4`, "the four lines again");

    // The view of the first lists every decision, the look's and the new one alike, the last of the record first: the applied one with the commit and the person's message, and each that stands with "Reverse".
    await openView(1, "Alpha");
    expect(await app.evaluate(`document.getElementById("questions").hidden`)).toBe(true);
    expect(await text("#view-detail .decisions h3")).toBe("Decided without asking");
    expect(await texts("#view-detail .decisions li.decision > .what, #view-detail .decisions li.decision > .grounds")).toEqual(["Run the review chain.", "Grounds: routing.md names it in its Review row.", "Leave the phone's screen out.", "Grounds: docs/roadmap.md, Milestones, row 3.", "Start the branch from main.", "Grounds: frame/questions.md Q1 states main as its default."]);
    expect(await texts("#view-detail .decisions li.decision .row > *")).toEqual(["Route", "", "12 min", "Reverse", "Scope chosen", "", "3 min", "Default taken", "Decided by orchestrator", "1 h", "Reverse"]);
    expect(await texts("#view-detail .decisions li.decision.reversed > .reversal, #view-detail .decisions li.decision.reversed > .message")).toEqual(["Applied in abc1234", EARLIER_MESSAGE]);
    // Under the list, the line of the record the reader refused, with the reader's reason.
    expect(await texts("#view-detail .decisions .unread")).toEqual([`Line ${refusedAt("alpha")} of decisions.md was not read: the decision block holds no \`decided:\` line, and it holds one`]);
    const before = refusedAt("alpha");
    await staysOver("#view-detail .decisions li.decision:last-child button");
    await app.click("#view-detail .decisions li.decision:last-child button");
    await app.until(`document.getElementById("reverse-dialog").open`, "the dialog that reverses a decision");
    expect(await text("#reverse-decision")).toBe("Default taken: Start the branch from main.");
    expect((await keyboardOn()).on).toBe("reverse-message");
    await app.type("#reverse-message", `  ${MESSAGE} `);
    await app.click("#reverse-submit");
    await app.until(`!document.getElementById("reverse-dialog").open`, "the dialog closed at the daemon's done");
    await app.until(`document.querySelectorAll("#view-detail .decisions li.decision.reversed").length === 2`, "the decision as reversed");
    expect(await texts("#view-detail .decisions li.reversed .reversal, #view-detail .decisions li.reversed .message")).toEqual(["Applied in abc1234", EARLIER_MESSAGE, "Reversed", MESSAGE]);
    expect(await texts("#view-detail .decisions li.decision button")).toEqual(["Reverse"]);
    expect(recordOf("alpha")).toMatchObject({ decisions: [{ id: 1, ...DECISION, state: { is: "reversed", message: MESSAGE } }, { id: 2, state: { is: "applied", message: EARLIER_MESSAGE, commit: "abc1234" } }, { id: 3, state: { is: "decided" } }], questions: [], refusals: [{ line: before + 1 }] });
    // The reversal gave the first block a line, so the refused block stands one line lower, and the view names it there.
    expect(await texts("#view-detail .decisions .unread")).toEqual([`Line ${before + 1} of decisions.md was not read: the decision block holds no \`decided:\` line, and it holds one`]);

    // The view of the second holds the questions, the first one's default chosen.
    await openView(2, "Beta");
    expect(await app.evaluate(`document.getElementById("questions").hidden`)).toBe(false);
    expect(await text("#questions-head")).toBe("Waiting for your answer");
    expect(await text("#questions-age")).toBe("Asked 5 min ago");
    expect(await app.evaluate(`document.getElementById("questions").classList.contains("waiting")`)).toBe(true);
    expect(await texts("#questions fieldset[data-question] legend")).toEqual(["Which base does the branch merge into?", "Squash or merge?"]);
    expect(await texts("#questions fieldset[data-question] > .by, #questions fieldset[data-question] > .grounds")).toEqual(["Asked by inspector", "Grounds: No document names the base of a hotfix.", "Asked by inspector", "Grounds: The repository's config names neither."]);
    expect(await texts(`#questions fieldset[data-question="1"] label.option`)).toEqual(["mainIt waits for the next release.", "release/v0.0.2DefaultIt ships with this release.", "Another answer"]);
    // The default option's "Default" is a word of its row in the caption's size, and never the inspection's mark, whose class lays a span out as a box of the mark's size that the word runs out of.
    expect(
      await app.evaluate(`(() => {
        const word = [...document.querySelectorAll('#questions fieldset[data-question="1"] label.option span')].find((span) => span.textContent === "Default");
        const at = word.getBoundingClientRect();
        const row = word.closest("label.option").getBoundingClientRect();
        const caption = getComputedStyle(document.querySelector('#questions fieldset[data-question="1"] > .by')).fontSize;
        return { className: word.className, inside: word.scrollWidth <= word.clientWidth && at.right <= row.right, caption: getComputedStyle(word).fontSize === caption };
      })()`),
    ).toEqual({ className: "default", inside: true, caption: true });
    const chosen = (): Promise<(string | null)[]> => app.evaluate(`[1, 2].map((id) => document.querySelector('#questions input[name="question-' + id + '"]:checked')?.value ?? null)`);
    expect(await chosen()).toEqual(["1", null]);

    // From here the keyboard alone: Tab reaches the first question's chosen option, the arrow chooses the one above it.
    for (let presses = 0; presses < 80 && (await keyboardOn()).on !== "question-1"; presses++) await tab();
    expect(await keyboardOn()).toEqual({ on: "question-1", value: "1", checked: true, question: "1" });
    await press("#questions", "ArrowUp", 38);
    expect(await chosen()).toEqual(["0", null]);
    // Tab passes the first question's field for another answer and the second question's options, and words typed in its field choose "Another answer".
    for (let presses = 0; presses < 10 && !(await keyboardOn().then((at) => at.on === "other-answer" && at.question === "2")); presses++) await tab();
    expect(await keyboardOn()).toMatchObject({ on: "other-answer", question: "2" });
    await app.type("#questions", TYPED);
    expect(await chosen()).toEqual(["0", "other"]);
    // Tab reaches "Send answers", and Enter presses it.
    await tab();
    expect((await keyboardOn()).on).toBe("questions-submit");
    await app.key("#questions-submit", { windowsVirtualKeyCode: 13, code: "Enter", key: "Enter", text: "\r" });
    await app.until(`document.getElementById("questions-head").textContent === "Answered"`, "the section as answered");
    expect(await text("#questions-error")).toBe("");
    expect(await app.evaluate(`document.getElementById("questions").classList.contains("waiting")`)).toBe(false);
    expect(await texts("#questions-list .question .asks, #questions-list .question .answer")).toEqual(["Which base does the branch merge into?", "main", "Squash or merge?", TYPED]);
    expect(await app.evaluate(`document.getElementById("questions-submit").hidden`)).toBe(true);
    expect(recordOf("beta")).toMatchObject({ decisions: [], questions: [{ id: 1, asks: QUESTIONS[0]!.asks, state: { is: "answered", answer: "main" } }, { id: 2, asks: QUESTIONS[1]!.asks, state: { is: "answered", answer: TYPED } }], refusals: [] });

    // The record of the third holds an answered question that the look holds as answered, so its view draws no section of questions, and a refused block alone, which the view names under the decisions' head with no decision.
    await openView(3, "Gamma");
    expect(await app.evaluate(`document.getElementById("questions").hidden`)).toBe(true);
    expect(recordOf("gamma")).toMatchObject({ questions: [{ id: 1, state: { is: "answered", answer: "yes" } }] });
    expect(await text("#view-detail .decisions h3")).toBe("Decided without asking");
    expect(await texts("#view-detail .decisions li.decision")).toEqual([]);
    expect(await texts("#view-detail .decisions .unread")).toEqual([`Line ${refusedAt("gamma")} of decisions.md was not read: the decision block holds no \`decided:\` line, and it holds one`]);

    // Once answered, the line no longer waits and says its question no more, and the first's mark counts the decision not yet seen and the reversal that waits for a stage.
    await app.click("#nav-inbox");
    await app.until(`document.getElementById("inbox-screen").hidden === false`, "the inbox");
    expect(await text("#inbox-summary")).toBe("1 cleared");
    expect(await text(`#inbox-lines button[data-work-item="2"] .second .says`)).not.toContain("Which base");
    expect(await text(`#inbox-lines button[data-work-item="1"] .second .decided`)).toBe("1 decided, 1 reversed");
    expect(await titleOf(`#inbox-lines button[data-work-item="1"] .second .decided`)).toBe("1 decision without asking, 1 reversed");

    // No session works in either work item, so the daemon committed each word: one commit on the work item's branch, of the record alone, with the trailer that names the work item's directory.
    for (const [name, subject] of [["alpha", "chore: record the person's reversal of decision 1"], ["beta", "chore: record the person's answers"]] as const) {
      const worktree = join(made.root, name);
      const newest = (): string => git(worktree, "log", "-1", "--format=%s%n%b").trim();
      // The commit is made after the daemon's `done`, so the case waits for it, and on git itself: the window draws no sign of it. The work item records no base commit, so the daemon reads no commit of its branch to list, and `wordOwed` is null while the first try runs as after it.
      await until(() => newest().split("\n")[0] === subject || undefined, `the commit "${subject}" on ${name}'s branch`, { poll: 100, read: newest });
      expect(newest()).toBe(`${subject}\nAICD-Routing: 1-${name}`);
      expect(git(worktree, "show", "--name-only", "--format=", "HEAD").trim()).toBe(`agentory/threads/1-${name}/${RECORD_FILE}`);
      expect(git(worktree, "rev-list", "--count", "HEAD").trim()).toBe("2");
    }
  });

  it("says the present of each line of the summary: the inspection given since the look, then lapsed by a commit while the summary is in front, which draws its sentence, its line and the line's inspection again and leaves the keyboard on the line it was on, and no line of a work item archived since, which the sidebar's count leaves out", async () => {
    const delta = `#summary-lines button[data-work-item="4"]`;
    const at = clearedAt.slice(0, 7);
    // The summary is one step away from the inbox the last case left in front, and the work items it lists are the load's and the one that joined after it: the cleared one first, then the two whose lists changed. The second one's questions are answered since, so it no longer needs the person: its line says its state alone and stands after the first's, in the daemon's order, and the sentence no longer counts it.
    await app.click("#nav-summary");
    await app.until(`document.getElementById("summary-screen").hidden === false`, "the summary");
    expect(await text("#summary-sentence")).toBe("1 cleared. 1 decision made without asking.");
    expect(await texts("#summary-lines button .title")).toEqual(["Delta", "Alpha", "Beta"]);
    expect(await text(`${delta} .change`)).toBe(`Cleared at ${at} after 1 review round.`);
    expect(await app.evaluate(`document.querySelector('${delta} .mark').dataset.inspection`)).toBe("cleared");
    // The keyboard on the cleared line, as a person's Tab puts it there.
    await app.evaluate(`document.querySelector('${delta}').focus()`);

    // One more commit on the cleared branch, which the daemon reads as it moves the head.
    commitFile(join(made.root, "delta"), "delta.txt");
    await app.until(`document.querySelector('${delta} .mark')?.dataset.inspection === "lapsed"`, "the line's inspection lapsed in the summary in front");
    expect(await app.evaluate(`document.getElementById("summary-screen").hidden`)).toBe(false);
    expect(await text("#summary-sentence")).toBe("1 inspection lapsed. 1 decision made without asking.");
    expect(await texts("#summary-lines button .title")).toEqual(["Delta", "Alpha", "Beta"]);
    expect(await text(`${delta} .change`)).toBe(`Inspection lapsed. \`delta.txt\` changed after the cleared commit \`${at}\`.`);
    expect(await app.evaluate(`document.querySelector('${delta} .mark').getAttribute("aria-label")`)).toBe(`Inspection lapsed, cleared at ${at}`);
    expect(await app.evaluate(`document.activeElement === document.querySelector('${delta}')`)).toBe(true);
    // The sidebar counts the lines the summary draws.
    expect(await text("#nav-summary-count")).toBe("3 new");

    // The third line's work item archived, by a second client of the daemon: the summary draws no line for it, the sidebar counts one line fewer, and the keyboard stays on the cleared line.
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const socket = new WebSocket(`ws://127.0.0.1:${port}`);
    try {
      await new Promise<void>((resolve, reject) => {
        socket.addEventListener("open", () => socket.send(JSON.stringify({ type: "hello", token })));
        socket.addEventListener("message", (event) => {
          const message = JSON.parse(String(event.data)) as ServerMessage;
          if (message.type === "ready") socket.send(JSON.stringify({ type: "archiveWorkItem", requestId: 1, id: 2, running: { panes: [], headless: [] } } satisfies ClientMessage));
          if (message.type === "done" && message.requestId === 1) resolve();
          if (message.type === "error" && message.requestId === 1) reject(new Error(`the daemon archived nothing: ${message.message}`));
        });
      });
    } finally {
      socket.close();
    }
    await app.until(`document.querySelectorAll("#summary-lines button[data-work-item]").length === 2`, "the summary without the archived work item's line");
    expect(await texts("#summary-lines button .title")).toEqual(["Delta", "Alpha"]);
    expect(await text("#summary-sentence")).toBe("1 inspection lapsed. 1 decision made without asking.");
    expect(await text("#nav-summary-count")).toBe("2 new");
    expect(await app.evaluate(`document.activeElement === document.querySelector('${delta}')`)).toBe(true);
  });

  it("draws on a work item's line, from the stages the daemon sends, that its newest stage wrote a file that runs, with the path to a pointer and a screen reader, and draws no such part on the line of a work item with no chain (#469, L5)", async () => {
    await app.click("#nav-inbox");
    await app.until(`document.getElementById("inbox-screen").hidden === false && document.querySelector('#inbox-lines button[data-work-item="3"] .second .runs') !== null`, "the inbox with the third work item's line");
    const drawn = (id: number): Promise<unknown> => app.evaluate(`(() => { const part = document.querySelector('#inbox-lines button[data-work-item="${String(id)}"] .second .runs'); return { text: part.textContent, title: part.title, role: part.getAttribute("role"), label: part.getAttribute("aria-label"), shown: part.getClientRects().length > 0 }; })()`);
    expect(await drawn(3)).toEqual({ text: RUN_FILES_WORDS, title: `${RUN_FILES_WORDS}: ${WROTE}`, role: "img", label: `${RUN_FILES_WORDS}: ${WROTE}`, shown: true });
    expect(await drawn(1)).toEqual({ text: "", title: "", role: null, label: null, shown: false });
  });

  it("keeps the decision mark whole on the issue's line while the agent's words stand above the floor of a line's second row, and on a line crowded past it keeps that floor for the agent's words, gives way first with the words of a spend expected past a budget, from their end with an ellipsis, then with the decision mark, from its end with an ellipsis and its count in view, keeps the setup's words and the badge whole, and ends each line in the inspection's place", async () => {
    const line = `#inbox-lines button[data-work-item="1"]`;
    await app.click("#nav-inbox");
    await app.until(`document.getElementById("inbox-screen").hidden === false && document.querySelector('${line} .second .decided') !== null`, "the inbox with the first work item's line");
    // Lines set on the parts of a line the inbox drew, each with the agent's words longer than the row and a failed setup: the issue's, with two decisions and a reversal and no badge, and the widest the rule bounds, with two counts of two figures, the word not committed and a badge of two figures, each without and then with "Likely over budget"; and the screenshot scene's line whose setup failed, with two decisions and a reversal, "Likely over budget" and a badge of one figure; the issue's with the words of a file another program runs, and then with "Likely over budget" and a badge too, so the decision mark is cut to its first number. The words are set and the row measured in one turn of the page, so no list the daemon sends draws the line again in between. A part's whole width is a copy of it set beside the row's flow, which takes no room of the row.
    type Drawn = { says: number; saysCut: boolean; decided: number; number: number; count: number; decidedWhole: number; ellipsis: boolean; setup: number; over: number; overWhole: number; overEllipsis: boolean; runs: number; runsWhole: number; runsEllipsis: boolean; badge: number; markInside: boolean; markAtEnd: number };
    const [floor, issue, crowded, issueOver, crowdedOver, scene, issueRuns, issueBoth] = await app.evaluate<[number, Drawn, Drawn, Drawn, Drawn, Drawn, Drawn, Drawn]>(`(() => {
      const second = document.querySelector('${line} .second');
      const part = (name) => second.querySelector(name);
      const whole = (element, words) => {
        const copy = element.cloneNode();
        copy.textContent = words;
        copy.style.position = "absolute";
        copy.style.visibility = "hidden";
        copy.style.minWidth = "0";
        second.append(copy);
        const width = copy.getBoundingClientRect().width;
        copy.remove();
        return width;
      };
      const width = (name) => part(name).getBoundingClientRect().width;
      const drawn = (decided, badge, over, runs = "") => {
        part(".says").textContent = "The crafter reads the frame, builds the phase against it and commits each case it has seen fail.";
        part(".decided").textContent = decided;
        part(".setup").textContent = "Setup failed";
        part(".setup").className = "setup failed";
        part(".expected").textContent = over;
        part(".runs").textContent = runs;
        part(".badge").textContent = badge;
        const row = second.getBoundingClientRect();
        const mark = part(".mark").getBoundingClientRect();
        const style = getComputedStyle(part(".decided"));
        const overStyle = getComputedStyle(part(".expected"));
        const runsStyle = getComputedStyle(part(".runs"));
        return {
          says: width(".says"),
          saysCut: part(".says").scrollWidth > part(".says").clientWidth,
          decided: width(".decided"),
          number: whole(part(".decided"), decided.split(" ")[0]),
          count: whole(part(".decided"), decided.split(", ")[0]),
          decidedWhole: whole(part(".decided"), decided),
          ellipsis: style.overflowX === "hidden" && style.textOverflow === "ellipsis",
          setup: width(".setup") - whole(part(".setup"), "Setup failed"),
          over: width(".expected"),
          overWhole: over === "" ? 0 : whole(part(".expected"), over),
          overEllipsis: overStyle.overflowX === "hidden" && overStyle.textOverflow === "ellipsis",
          runs: width(".runs"),
          runsWhole: runs === "" ? 0 : whole(part(".runs"), runs),
          runsEllipsis: runsStyle.overflowX === "hidden" && runsStyle.textOverflow === "ellipsis",
          badge: width(".badge") - whole(part(".badge"), badge),
          markInside: mark.left >= row.left && mark.right <= row.right + 0.5,
          markAtEnd: row.right - mark.right,
        };
      };
      const over = ${JSON.stringify(EXPECTED_WORDS)};
      return [
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--line-says-least")),
        drawn("2 decided, 1 reversed", "", ""),
        drawn("12 decided, 3 reversed, word not committed", "12 new", ""),
        drawn("2 decided, 1 reversed", "", over),
        drawn("12 decided, 3 reversed, word not committed", "12 new", over),
        drawn("2 decided, 1 reversed", "1 new", over),
        drawn("2 decided, 1 reversed", "", "", ${JSON.stringify(RUN_FILES_WORDS)}),
        drawn("2 decided, 1 reversed", "12 new", over, ${JSON.stringify(RUN_FILES_WORDS)}),
      ];
    })()`);
    expect(floor).toBeGreaterThan(0);
    // On the issue's line the agent's words take what the marks leave, more than the floor, and nothing else gives way.
    expect(issue.says).toBeGreaterThan(floor);
    expect(issue.saysCut).toBe(true);
    expect(Math.abs(issue.decided - issue.decidedWhole)).toBeLessThan(0.5);
    // On the crowded line the agent's words keep the floor, and the decision mark is cut with an ellipsis after its first count, which stands whole.
    expect(crowded.says).toBeGreaterThanOrEqual(floor);
    expect(crowded.saysCut).toBe(true);
    expect(crowded.decided).toBeLessThan(crowded.decidedWhole);
    expect(crowded.decided).toBeGreaterThanOrEqual(crowded.count);
    expect(crowded.ellipsis).toBe(true);
    // With "Likely over budget" on the issue's line those words give way first: the agent's words keep the floor, the decision mark stays whole and the words are cut from their end.
    expect(issueOver.says).toBeGreaterThanOrEqual(floor);
    expect(issueOver.overWhole).toBeGreaterThan(0);
    expect(issueOver.over).toBeLessThan(issueOver.overWhole);
    expect(issueOver.overEllipsis).toBe(true);
    expect(Math.abs(issueOver.decided - issueOver.decidedWhole)).toBeLessThan(0.5);
    // On the widest line and on the scene's, past what those words can give, the decision mark gives way after them, its first count in view.
    for (const drawn of [crowdedOver, scene]) {
      expect(drawn.says).toBeGreaterThanOrEqual(floor);
      expect(drawn.over).toBeLessThan(drawn.overWhole);
      expect(drawn.decided).toBeGreaterThanOrEqual(drawn.count);
    }
    // The words of a file that runs stay whole while the expected spend's go and the decision mark is cut, and lose their end once the mark holds its first number alone.
    for (const drawn of [issueRuns, issueBoth]) {
      expect(drawn.says).toBeGreaterThanOrEqual(floor);
      expect(drawn.over).toBeLessThan(0.5);
      expect(drawn.decided).toBeGreaterThan(drawn.number);
      expect(drawn.runsEllipsis).toBe(true);
    }
    expect(issueRuns.runsWhole).toBeGreaterThan(0);
    // An ellipsis takes the end of words whose box is any part of a pixel too narrow, so whole is whole to the last 1/64 of one.
    expect(Math.abs(issueRuns.runs - issueRuns.runsWhole)).toBeLessThan(1 / 64);
    expect(issueRuns.decided).toBeLessThan(issueRuns.decidedWhole);
    expect(issueBoth.runs).toBeLessThan(issueBoth.runsWhole);
    for (const drawn of [issue, crowded, issueOver, crowdedOver, scene, issueRuns, issueBoth]) {
      expect(Math.abs(drawn.setup)).toBeLessThan(0.5);
      expect(Math.abs(drawn.badge)).toBeLessThan(0.5);
      expect(drawn.markInside).toBe(true);
      expect(Math.abs(drawn.markAtEnd)).toBeLessThan(0.5);
    }
  });

  it("counts a step left for the person first on its work item's line, lists it in the work item's view under its head with \"Mark taken\", and reads it \"Taken\" once the daemon's answer to the press arrives, the count gone from the line and the mark in the record", async () => {
    // Run alone, the case meets the first case's hold on the fourth's inspection, which keeps every later read of the branches waiting, so it lets the hold go as that case does.
    heldInspection.release();
    const record = join(directoryOf("gamma"), RECORD_FILE);
    writeFileSync(record, withStep(readFileSync(record, "utf8"), LOOK));
    await app.click("#nav-inbox");
    await app.until(`document.querySelector('#inbox-lines button[data-work-item="3"] .second .decided')?.textContent === "1 step for you"`, "the count of the step on the third work item's line");
    await openView(3, "Gamma");
    await app.until(`document.querySelector("#view-detail section.steps li.step button")?.textContent === "Mark taken"`, "the step with its \"Mark taken\"");
    expect(await texts("#view-detail section.steps h3, #view-detail section.steps li.step > *")).toEqual(["Steps for you", `${LOOK.does}Mark taken`, LOOK.how, `Grounds: ${LOOK.grounds}`]);
    // The steps stand after the approval line and before the decisions.
    const order: string[] = await app.evaluate(`[...document.querySelectorAll("#view-detail > section")].map((section) => section.className).filter((name) => ["approval", "steps", "decisions"].includes(name))`);
    expect(order.slice(-2)).toEqual(["steps", "decisions"]);
    expect(order.indexOf("approval")).toBeLessThan(order.indexOf("steps"));
    await staysOver("#view-detail section.steps li.step button");
    await app.click("#view-detail section.steps li.step button");
    await app.until(`document.querySelector("#view-detail section.steps li.step .taken")?.textContent === "Taken" && !document.querySelector("#view-detail section.steps li.step button")`, "the step read as taken");
    expect(recordOf("gamma").steps.map(({ state }) => state)).toEqual(["taken"]);
    await app.click("#nav-inbox");
    await app.until(`document.getElementById("inbox-screen").hidden === false && document.querySelector('#inbox-lines button[data-work-item="3"] .second .decided')?.textContent === ""`, "the third work item's line with no count of a step");
  });

  it("shows in a work item's view, from the routing its branch commits, the fact \"Models\" after \"Route\": each stage the `Models` row names with its model, the orchestrator's grounds for each model its judgment applied, and the model the range brought one from (scenario 15 of #699)", async () => {
    // Run alone, the case meets the first case's hold on the fourth's inspection, so it lets the hold go as that case does.
    heldInspection.release();
    const day = "2026-12-01";
    const left = routingText("1-delta", "owlery/delta", day, null, { route: "left", destination: "pull-request", answered: day }, null, new Map([["build", "haiku"], ["round", "sonnet"], ["judgment", "opus"]]));
    writeFileSync(join(directoryOf("delta"), "routing.md"), judgedRoutingText(left, { route: "whole", grounds: "The issue names a change of the protocol.", look: null }, null, day, [], APPLIES));
    const delta = join(made.root, "delta");
    git(delta, "add", "agentory");
    git(delta, "commit", "--quiet", "-m", "chore: record the orchestrator's judgment of the work item's route");
    await openView(4, "Delta");
    await app.until(`[...document.querySelectorAll("#view-fact-list dt")].some((term) => term.textContent === "Models")`, "the view's fact Models");
    const facts: { term: string; value: string }[] = await app.evaluate(`[...document.querySelectorAll("#view-fact-list dt")].map((term) => ({ term: term.textContent, value: term.nextElementSibling.textContent }))`);
    const at = facts.findIndex(({ term }) => term === "Route");
    expect(facts.slice(at, at + 2).map(({ term }) => term)).toEqual(["Route", "Models"]);
    expect(facts[at + 1]?.value).toBe(MODELS);
  });

  it("raises nothing for a work item parked while its view is in front of the focused window, and one notification for a park while the inbox is in front, whose press opens its view (#1266)", async () => {
    // Run alone, the case meets the first case's hold on the fourth's inspection, as the case on the step does.
    heldInspection.release();
    const record = join(directoryOf("gamma"), RECORD_FILE);
    const told = (): Promise<{ title: string; body: string }[]> => app.evaluate(`window.__notifications.filter((kept) => kept.title === "Gamma").map(({ title, body }) => ({ title, body }))`);
    const [first, second] = QUESTIONS;
    const saysOf = `document.querySelector('#inbox-lines button[data-work-item="3"] .second .says')?.textContent`;
    await openView(3, "Gamma");
    writeFileSync(record, withQuestion(readFileSync(record, "utf8"), first!));
    await app.until(`!document.getElementById("questions").hidden && document.getElementById("questions").textContent.includes(${JSON.stringify(first!.asks)})`, "the question in the view in front");
    expect(await told()).toEqual([]);

    writeFileSync(record, withAnswer(readFileSync(record, "utf8"), recordOf("gamma").questions.find(({ asks }) => asks === first!.asks)!.id, "main"));
    await app.click("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden && ${saysOf} !== ${JSON.stringify(first!.asks)}`, "the line of the work item once its question is answered");
    writeFileSync(record, withQuestion(readFileSync(record, "utf8"), second!));
    await app.until(`${saysOf} === ${JSON.stringify(second!.asks)}`, "the second question in the work item's line");
    expect(await told()).toEqual([{ title: "Gamma", body: "Waiting for your answer" }]);
    await app.evaluate(`window.__notifications.find((kept) => kept.title === "Gamma").onclick()`);
    expect(await app.evaluate(`[document.getElementById("work-item-view").hidden, document.getElementById("view-title").textContent]`)).toEqual([false, "Gamma"]);
  });
});
