// layer: app
// The board of a milestone in the built app (#1004, #724's `frame/design.md`
// S26 to S30 and H7). The app starts once, in the background, on a temporary
// repository whose worktrees hold the records the file committed, with a
// stand-in for GitHub's milestones and their issues as `gh`. The page notes
// each request it sends and keeps back the answers a case names
// (./late-answers.ts), so a case holds which paths are asked for and what a
// person points at while a lane is drawn anew. No agent runs, and no case
// reaches GitHub. What a lane holds is ./view-board.test.ts's, and which
// lane waits for which ./view-board-waits.test.ts's.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { ISSUE_FILE, issueRecordText } from "../src/daemon/issue-record";
import { RELEASES_FILE } from "../src/daemon/releases";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, FRAMES_PAST, STOP_MS } from "./built-app";
import { KEYS, type KeyStroke } from "./built-app-presses";
import { closeOf, heldRelease } from "./held-release";
import { LATE, lateAnswers } from "./late-answers";
import { LONG_ASKS, longPath, pathScene } from "./path-scene";
import { pressRefresh } from "./refresh-press";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const LONG = { id: 1, issue: 11, title: "Export the history", records: "1795400901-export-the-history" };
const SHORT = { id: 2, issue: 12, title: "Name the export", records: "1795400902-name-the-export" };
const ARCHIVED = { id: 3, issue: 13, title: "Keep the columns", records: "1795400903-keep-the-columns" };
const OTHER = { id: 4, issue: 50, title: "Sum the export", records: "1795400904-sum-the-export" };
/** The work of the milestone with waits between its lanes: the build of the second waits for the first, the third says that the second merges before it, and the last is archived. */
const WAITS = { first: { id: 5, issue: 61, title: "Read the sheet", records: "1795400905-read-the-sheet" }, next: { id: 6, issue: 62, title: "Sort the sheet", records: "1795400906-sort-the-sheet" }, last: { id: 7, issue: 63, title: "Print the sheet", records: "1795400907-print-the-sheet" }, old: { id: 8, issue: 64, title: "Open the sheet", records: "1795400908-open-the-sheet" } };
const PULL = { number: 40, url: "https://github.com/owner/project/pull/40", state: "open", head: "a".repeat(40), pushed: "a".repeat(40), checks: "none", list: [], listCount: 0, readAt: 10, failure: null };
const SAYS = "Waits for the work to merge: #11 holds no pull request.";

const issue = (number: number, state: "open" | "closed", title = `Issue ${String(number)}`) => ({ number, title, html_url: `https://github.com/owner/project/issues/${String(number)}`, state });
const milestone = (number: number, title: string) => ({ number, title, description: "", open_issues: 3, state: "open", html_url: `https://github.com/owner/project/milestone/${String(number)}` });
const MILESTONES = [milestone(33, "release: 0.8.0"), milestone(34, "Goal: the export"), milestone(35, "Goal: the sheet")];
const ISSUES = [issue(11, "open", LONG.title), issue(12, "open", SHORT.title), issue(13, "closed", ARCHIVED.title), issue(14, "open"), issue(15, "closed")];

const LONG_FORM = ["Plan 4 phases", "Phases 1–4", "Reviews 1–2 2 problems", "Inspection withheld", "Review 3 1 problem", "Fixes 1 fixed", "Review 4 no problem", "Tests passed", "Inspection cleared"];

const lane = (key: string): string => `#board-lanes > .lane[data-lane="${key}"]`;
const LONG_LANE = lane("work 1");
const SHORT_LANE = lane("work 2");

describe("the board of a milestone, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let answers: string;
  let openedFile: string;
  const scenes = new Map<number, ReturnType<typeof pathScene>>();
  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const { answerKept, keep, keptBack, refuse, sent, countAnew, quiet, letGo } = lateAnswers(() => app);
  const asked = async (): Promise<number[]> => (await sent<{ workItemId: number }>("readBoardPath")).map(({ workItemId }) => workItemId);

  /** Has the stand-in for `gh` answer a read with `out`, or fail with `failure` where one is given. */
  const github = (name: string, out: unknown, failure?: string): void => {
    writeFileSync(join(answers, `${name}.next`), `${failure === undefined ? "0" : "1"}\n${failure ?? ""}\n${JSON.stringify(out)}`);
    renameSync(join(answers, `${name}.next`), join(answers, name));
  };
  const opened = (): string[] => {
    try {
      return readFileSync(openedFile, "utf8").split("\n").filter((line) => line !== "");
    } catch {
      return [];
    }
  };
  /** Each lane as a person reads it: its title and the facts under it, then its sentence and its steps. */
  const LANES = `[...document.querySelectorAll("#board-lanes > .lane")].map((lane) => [lane.querySelector(".lane-title").textContent, lane.querySelector(".lane-facts")?.textContent, lane.querySelector(".lane-says")?.textContent, ...[...lane.querySelectorAll(".path-says")].map((each) => each.textContent), lane.querySelector(".lane-under").textContent].filter((each) => each))`;
  const stepsOf = (of: string): string => `[...document.querySelectorAll('${of} .path-says')].map((each) => each.textContent)`;
  const stepsAre = (of: string, words: readonly string[]): string => `JSON.stringify(${stepsOf(of)}) === ${JSON.stringify(JSON.stringify(words))}`;
  const step = (of: string, words: string): string => `[...document.querySelectorAll('${of} .path-node > *')].find((each) => each.querySelector(".path-says").textContent === ${JSON.stringify(words)})`;
  /** Marks the step of those words for the case and gives its selector. */
  const marked = async (of: string, words: string): Promise<string> => {
    await value(`(() => { document.querySelectorAll("[data-case]").forEach((each) => delete each.dataset.case); ${step(of, words)}.dataset.case = "1"; })()`);
    return '[data-case="1"]';
  };
  const viewOf = (title: string): string => `!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`;
  const rest = (x: number, y: number): Promise<unknown> => app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  const away = (): Promise<unknown> => rest(1, 1);
  const pointAt = async (element: string): Promise<void> => {
    await rest(...(await value<[number, number]>(`(({ x, y, height }) => [x + 12, y + height / 2])(${element}.getBoundingClientRect())`)));
    await value(FRAMES_PAST);
    expect(await value(`${element}.matches(":hover")`)).toBe(true);
  };

  /** Hands the page the daemon's own last lists, in place of those a case made of them. */
  const listsBack = (): Promise<unknown> => value(`window.__late.hand(window.__late.lists)`);
  /** Hands the page the daemon's last lists as `change`, an expression over `lists`, makes them. A case keeps back the daemon's own first. */
  const handLists = (change: string): Promise<unknown> => value(`window.__late.hand(JSON.stringify(((lists) => (${change}))(JSON.parse(window.__late.lists))))`);
  /** The lists with the board's release changed as \`more\` says. */
  const releaseIs = (more: object): string => `{ ...lists, releases: lists.releases.map((each) => ({ ...each, ...${JSON.stringify(more)} })) }`;
  const lanesAre = (count: number): string => `document.querySelectorAll("#board-lanes > .lane").length === ${String(count)}`;

  const leave = async (): Promise<void> => {
    await app.click("#nav-summary");
    await app.until(`!document.getElementById("summary-screen").hidden`, "the summary");
    await quiet("readBoardPath");
  };
  const openBoard = async (): Promise<void> => {
    await app.click("#nav-board");
    await app.until(`!document.getElementById("board-screen").hidden && !document.querySelector("#board-notes")?.textContent.startsWith("Asking")`, "the board");
  };
  /** Picks a milestone in the menu as its choice does. */
  const pick = (number: number): Promise<unknown> => value(`(() => { const menu = document.getElementById("board-milestone"); menu.value = "1/${String(number)}"; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
  /** Opens the board at the milestone every case but one reads, and waits until each lane has its path. */
  const openLanes = async (): Promise<void> => {
    await away();
    await openBoard();
    if ((await value(`document.getElementById("board-milestone").value`)) !== "1/33") await pick(33);
    await app.until(`document.querySelectorAll("#board-lanes > .lane").length === 6 && document.querySelectorAll('${LONG_LANE} .path-node').length > 8 && document.querySelectorAll('${SHORT_LANE} .path-node').length > 1 && !document.getElementById("board-lanes").textContent.includes("Reading its steps")`, "the lanes of the milestone");
    await quiet("readBoardPath");
    await quiet("readMilestone");
  };

  beforeAll(async () => {
    made = temporaryRepository();
    answers = join(made.base, "answers");
    openedFile = join(made.base, "opened");
    mkdirSync(answers);
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "agentory", "config.json"), '{ "Broad gate": "true" }\n');
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records");
    const base = git(made.repo, "rev-parse", "HEAD").trim();
    const stored = [LONG, SHORT, ARCHIVED, OTHER, ...Object.values(WAITS)].map(({ id, issue: number, title, records }) => {
      const branch = `owlery/${records}`;
      const worktree = join(made.root, records);
      git(made.repo, "worktree", "add", "--quiet", "-b", branch, worktree);
      mkdirSync(join(worktree, "agentory", "threads", records), { recursive: true });
      writeFileSync(join(worktree, "agentory", "threads", records, ISSUE_FILE), issueRecordText({ number, title, url: `https://github.com/owner/project/issues/${String(number)}`, state: "open", labels: [], assignees: [], updatedAt: "", body: "", author: null, createdAt: "2026-12-14T10:00:00Z", comments: [] }, Date.now()));
      scenes.set(id, pathScene(worktree, { workItem: records, branch, base }));
      return { id, title, branch, worktree, createdAt: Date.now() - 60 * 60_000 + id, baseCommit: base, baseBranch: "main", pinned: false, muted: false, groupId: null, archivedAt: id === ARCHIVED.id || id === WAITS.old.id ? Date.now() - 60_000 : null, ...(id === SHORT.id ? { pullRequest: PULL } : {}) };
    });
    longPath(scenes.get(LONG.id)!);
    for (const { id } of [SHORT, ARCHIVED, OTHER]) {
      scenes.get(id)!.plan(1);
      scenes.get(id)!.phase(1);
    }
    const { first, next, last, old } = WAITS;
    longPath(scenes.get(old.id)!);
    for (const { id } of [first, next, last]) scenes.get(id)!.plan(1);
    const more = (id: number, ...lines: string[]): void => scenes.get(id)!.record("frame/plan.md", [scenes.get(id)!.text("frame/plan.md"), ...lines, ""].join("\n"));
    more(next.id, "```aicd", `build-after: #${String(first.issue)}`, "```");
    more(last.id, "## Overlap with the release", "", "| Work item | Where both change | Merges first | Grounds |", "|---|---|---|---|", `| #${String(next.issue)} | the sheet | #${String(next.issue)} | it stands first |`, "| the charts | the sheet | the charts, once they stand | they are larger |");
    github("milestones", MILESTONES);
    github("issues-35", [...[first, next, last].map(({ issue: number, title }) => issue(number, "open", title)), issue(old.issue, "closed", old.title)]);
    github("issues-33", ISSUES);
    github("issues-34", [issue(50, "open", OTHER.title)]);
    const gh = standIn(
      join(made.base, "gh"),
      [
        `d='${answers}'`,
        'given() { { read -r code; IFS= read -r says; printf %s "$says" >&2; cat; } < "$d/$1"; exit "$code"; }',
        'case "$*" in',
        '  "api repos/{owner}/{repo}/milestones?state=open"*) given milestones ;;',
        '  "api repos/{owner}/{repo}/issues?milestone="*) n="${2#*milestone=}"; given "issues-${n%%&*}" ;;',
        '  *) echo "the case answers no other call of gh: $*" >&2; exit 1 ;;',
        "esac",
      ].join("\n"),
    );
    const opener = standIn(join(made.base, "opener"), `printf '%s\\n' "$@" >> '${openedFile}'`);
    const shell = standIn(join(made.base, "shell"), "exit 0");
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 60 * 60_000, groups: [], workItems: stored };
    const release = heldRelease({ state: "opening", stopped: { step: "push", says: "the remote refused it" }, milestone: { number: 33, title: "release: 0.8.0", url: milestone(33, "").html_url, made: true, description: null }, close: closeOf({ pullRequest: null }) });
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: made.root, OWLERY_OPENER: opener },
      {
        gh,
        writeRun: (runDir) => {
          writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 9, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] }));
          writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [release] }), { mode: 0o600 });
        },
      },
    );
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await value(LATE);
    await pressRefresh(app);
    await app.until("window.__late.lists !== null", "the lists after a refresh");
  }, 180_000);

  afterEach(async () => {
    const errors = await value(`window.__late.errors.splice(0)`);
    await letGo();
    expect(errors, "the errors the page's code threw").toEqual([]);
  });
  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("lists the open milestones, and draws one lane for each work item of the one picked, the archived among them, a line for each issue with none, and the release's steps last (S26)", async () => {
    await openBoard();
    expect(await value(`[...document.querySelectorAll("#board-milestone option")].map((each) => each.textContent)`)).toEqual(["Pick a milestone", "release: 0.8.0 · 3 open issues", "Goal: the export · 3 open issues", "Goal: the sheet · 3 open issues"]);
    expect(await value(`document.getElementById("board-notes").textContent`)).toBe("Pick a milestone to see its work items beside each other.");
    expect(await value(`[document.activeElement.id, document.getElementById("nav-board").getAttribute("aria-current")]`)).toEqual(["board-milestone", "page"]);
    await openLanes();
    expect(await value(LANES)).toEqual([
      [LONG.title, "#11", ...LONG_FORM],
      [SHORT.title, "#12", "Plan 1 phase", "Phase 1", "Pull request open"],
      [ARCHIVED.title, "#13 · Archived", "Plan 1 phase", "Phase 1"],
      ["Issue 14", "#14", "No work item yet"],
      ["Issue 15", "#15", "Closed on GitHub, with no work item in Owlery"],
      ["Release 0.8.0", "Settle not begun", "Release pull request not begun", "Tag not begun", "The opening of this release stopped: the remote refused it."],
    ]);
    expect(await value(`document.getElementById("board-count").textContent`)).toBe("3 work items");
    // The issue's number stands in the letters of a fact, which a theme can give a face of their own.
    expect(await value(`(() => { const { style } = document.documentElement; style.setProperty("--font-fact", "serif"); const face = getComputedStyle(document.querySelector('${LONG_LANE} .lane-facts .issue')).fontFamily; style.removeProperty("--font-fact"); return face; })()`)).toBe("serif");
  });

  it("opens a work item's view at the step a press names, the view alone from a lane's title, and GitHub from a pull request and from an issue (S26)", async () => {
    await openLanes();
    await app.click(await marked(LONG_LANE, "Review 4 no problem"));
    await app.until(`${viewOf(LONG.title)} && !document.getElementById("back").hidden && document.querySelector("#back .stage .record-text")`, "the record of the fourth review in the sheet");
    await openLanes();
    await app.click(`${SHORT_LANE} .lane-title`);
    await app.until(viewOf(SHORT.title), "the view of the short work");
    // The board opened again has the keyboard on the lane the person came from.
    await openBoard();
    expect(await value("document.activeElement.textContent")).toBe(SHORT.title);
    await openLanes();
    await app.click(await marked(SHORT_LANE, "Pull request open"));
    await app.click(`${lane("issue 14")} .lane-title`);
    await until(() => opened().length === 2 || undefined, "two addresses opened", { read: opened });
    expect(opened()).toEqual([PULL.url, "https://github.com/owner/project/issues/14"]);
    // An archived work item has no view, so its title is words.
    expect(await value(`document.querySelectorAll('${lane("work 3")} button.lane-title').length`)).toBe(0);
  });

  it("does nothing of the second press of a double press on a step, which lands on the view the first one opened", async () => {
    await openLanes();
    await value(`window.__taken = 0; document.addEventListener("click", () => (window.__taken += 1))`);
    const { x, y } = await app.click(await marked(LONG_LANE, "Tests passed"));
    await app.until(viewOf(LONG.title), "the view of the long work");
    const before = await value<number>("window.__taken");
    for (const type of ["mousePressed", "mouseReleased"]) await app.rawInput("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons: type === "mousePressed" ? 1 : 0, clickCount: 2 });
    await value(FRAMES_PAST);
    expect(await value("window.__taken")).toBe(before);
  });

  it("asks for two paths at a time as it opens, and lets go of every path and asks for no more once the person leaves it (S27)", async () => {
    await openLanes();
    await leave();
    expect(await value(`document.getElementById("board-lanes").childElementCount`)).toBe(0);
    await countAnew();
    await keep("path");
    await app.click("#nav-board");
    await keptBack(2);
    await value(FRAMES_PAST);
    expect(await asked()).toEqual([1, 2]);
    // The milestone picked stands as the person comes back, and a lane whose path is on its way says so.
    expect(await value(`[document.getElementById("board-milestone").value, document.querySelector('${LONG_LANE} .lane-says').textContent]`)).toEqual(["1/33", "Reading its steps…"]);
    const gone = async (): Promise<void> => {
      await app.click("#nav-summary");
      await app.until(`!document.getElementById("summary-screen").hidden`, "the summary");
    };
    // A person who comes back before the answers waits for those, and the window asks for none twice.
    await gone();
    await app.click("#nav-board");
    await app.until(`document.querySelector('${LONG_LANE} .lane-says')`, "the lanes again");
    expect(await asked()).toEqual([1, 2]);
    await gone();
    await letGo();
    await value(FRAMES_PAST);
    expect(await asked()).toEqual([1, 2]);
    await openLanes();
    expect(await asked()).toEqual([1, 2, 1, 2, 3]);
  });

  it("asks for the path of the one work item whose branch moved, and draws its lane alone again (S27)", async () => {
    await openLanes();
    await countAnew();
    await value(`document.querySelectorAll("#board-lanes .path-nodes").forEach((each) => (each.dataset.before = ""))`);
    scenes.get(SHORT.id)!.review(1);
    await app.until(stepsAre(SHORT_LANE, ["Plan 1 phase", "Phase 1", "Review 1 no problem", "Pull request open"]), "the review in the lane");
    await quiet("readBoardPath");
    expect(new Set(await asked())).toEqual(new Set([SHORT.id]));
    expect(await value(`[...document.querySelectorAll("#board-lanes .path-nodes:not([data-before])")].map((each) => each.closest(".lane").dataset.lane)`)).toEqual(["work 2"]);
  });

  /** The long work's reviews so far, each of which a case adds as the work goes on. */
  let reviews = 4;
  const nextReview = async (): Promise<void> => {
    reviews += 1;
    scenes.get(LONG.id)!.review(reviews);
    await app.until(step(LONG_LANE, `Review ${String(reviews)} no problem`), "the next review in the lane");
    await value(FRAMES_PAST);
  };
  const leftOf = (element: string): Promise<number> => value(`${element}.getBoundingClientRect().left`);
  /** How far an element stands from where it stood, with less than two pixels read as none: a scroll stands on whole pixels of the screen. */
  const moved = async (element: string, stood: number): Promise<number> => {
    const by = Math.abs((await leftOf(element)) - stood);
    return by < 2 ? 0 : by;
  };
  const LONG_STEPS = `document.querySelector('${LONG_LANE} .lane-steps')`;
  /** Whether the lane holds more steps than it shows and shows the last, read from where its steps stand. */
  const atEnd = `((lane, steps) => steps.left < lane.left - 1 && steps.right <= lane.right + 1)(${LONG_STEPS}.getBoundingClientRect(), ${LONG_STEPS}.firstElementChild.getBoundingClientRect())`;
  /** Whether the thin lines at the lane's start and at its end say that more steps stand there. */
  const edges = (of = LONG_LANE): Promise<boolean[]> => value(`["more-before", "more-after"].map((each) => document.querySelector('${of} .lane-steps').classList.contains(each))`);
  const narrow = async (run: () => Promise<void>, height = 800): Promise<void> => {
    await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1230, height, deviceScaleFactor: 0, mobile: false });
    try {
      await openLanes();
      await value(FRAMES_PAST);
      await run();
    } finally {
      await app.cdp("Emulation.clearDeviceMetricsOverride", {});
    }
  };
  it("turns to another milestone at a pick, and says of a milestone Owlery opened no release for that it has none of its steps to show (S28)", async () => {
    await openLanes();
    await countAnew();
    await pick(34);
    await app.until(`document.querySelectorAll("#board-lanes > .lane").length === 2 && document.querySelector('${lane("work 4")} .path-node')`, "the lanes of the other milestone");
    expect(await value(LANES)).toEqual([
      [OTHER.title, "#50", "Plan 1 phase", "Phase 1"],
      ["Goal: the export", "Owlery opened no release for this milestone, so it has no settle, pull request or tag to show."],
    ]);
    expect(await asked()).toEqual([4]);
    // The sentence stands beside the milestone's title, where the steps of a release Owlery opened stand.
    const middle = (of: string): string => `(({ top, bottom }) => (top + bottom) / 2)(document.querySelector('${lane("release")} ${of}').getBoundingClientRect())`;
    expect(await value(`Math.abs(${middle(".lane-head")} - ${middle(".lane-under")}) < 2`)).toBe(true);
    await pick(33);
  });

  it("keeps the step under the pointer where it stood as the lane grows shorter, and takes the room it made for it away once the pointer leaves", async () => {
    const pulled = (pullRequest: unknown): Promise<unknown> => value(`window.__late.hand(JSON.stringify(((lists) => ({ ...lists, workItems: lists.workItems.map((each) => (each.id === 1 ? { ...each, pullRequest: ${JSON.stringify(pullRequest)} } : each)) }))(JSON.parse(window.__late.lists))))`);
    await narrow(async () => {
      await keep("inbox");
      await pulled(PULL);
      await app.until(`${step(LONG_LANE, "Pull request open")} && ${atEnd}`, "the pull request in the long lane");
      const inspected = step(LONG_LANE, "Inspection cleared");
      await pointAt(inspected);
      const stood = await leftOf(inspected);
      await pulled(null);
      await app.until(`!${step(LONG_LANE, "Pull request open")}`, "the lane without the pull request");
      await value(FRAMES_PAST);
      expect([await moved(inspected, stood), await value(`document.querySelector('${LONG_LANE} .lane-inside').style.paddingRight !== ""`)]).toEqual([0, true]);
      await away();
      await app.until(`document.querySelector('${LONG_LANE} .lane-inside').style.paddingRight === "" && ${atEnd}`, "the lane's end with no room after it");
      await listsBack();
    });
  });

  it("keeps the step under the pointer, the one with the keyboard and the place a lane was scrolled back to where they stood as a step comes in, and shows a lane's end otherwise", async () => {
    await narrow(async () => {
      expect(await value(atEnd)).toBe(true);
      await nextReview();
      expect([await value(atEnd), await edges()], "nobody in the lane").toEqual([true, [true, false]]);
      expect(await edges(SHORT_LANE), "a lane that shows every step").toEqual([false, false]);

      expect(await value(`getComputedStyle(${step(LONG_LANE, "Inspection lapsed")}.querySelector(".line")).d !== "none"`), "the mark of a lapsed inspection").toBe(true);
      const tests = step(LONG_LANE, "Tests passed");
      await pointAt(tests);
      const pointed = await leftOf(tests);
      await nextReview();
      expect([await moved(tests, pointed), await value(`${tests}.matches(":hover")`), await value(atEnd)], "the pointer").toEqual([0, true, false]);
      await away();
      await app.until(atEnd, "the lane's end once the pointer left");

      await value(`${tests}.focus({ preventScroll: true })`);
      await value(FRAMES_PAST);
      const focused = await leftOf(tests);
      await nextReview();
      expect([await moved(tests, focused), await value(`${tests} === document.activeElement`)], "the keyboard").toEqual([0, true]);
      await value(`document.activeElement.blur()`);
      await app.until(atEnd, "the lane's end once the keyboard left");

      await value(`(${LONG_STEPS}.scrollBy(-9999, 0), ${LONG_STEPS}.scrollBy(30, 0))`);
      await value(FRAMES_PAST);
      const first = step(LONG_LANE, LONG_FORM[1]!);
      const back = await leftOf(first);
      await nextReview();
      expect([await moved(first, back), await value(atEnd)], "scrolled back").toEqual([0, false]);
      expect(await edges()).toEqual([true, true]);
      await value(`${LONG_STEPS}.scrollBy(-9999, 0)`);
      await value(FRAMES_PAST);
      expect(await edges(), "at the lane's first step").toEqual([false, true]);
      expect(await value(`${LONG_STEPS}.querySelector(".path-node .state-icon").getBoundingClientRect().left - ${LONG_STEPS}.getBoundingClientRect().left`), "the room before the first step").toBeLessThan(12);

      await value(`${LONG_STEPS}.scrollBy(9999, 0)`);
      await value(FRAMES_PAST);
      await nextReview();
      expect(await value(atEnd), "scrolled to the end again").toBe(true);
    });
  });

  it("shows a lane's end at every width, from the moment the width changes and after the page told of it, however the two meet", async () => {
    await narrow(async () => {
      expect(await value(atEnd)).toBe(true);
      const ends = (...widths: string[]): Promise<boolean[]> => value(`(() => { const box = document.getElementById("board-scroll"); return ${JSON.stringify(widths)}.map((width) => { box.style.width = width; return ${atEnd}; }); })()`);
      // Wider and back to the same width before the page draws: the page tells of a scroll at most, and of no new size.
      const there = await ends("1120px", "");
      await value(FRAMES_PAST);
      expect([await value(atEnd), there], "wider and back in one frame").toEqual([true, [true, true]]);
      // Each width is read in the task that sets it too, before the page tells of any scroll or any new size.
      for (const widths of [["800px"], ["900px", "850px"], [""]]) {
        const each = await ends(...widths);
        await value(FRAMES_PAST);
        expect([await value(atEnd), each], widths.join(", then ") || "the window's width").toEqual([true, widths.map(() => true)]);
      }
      // A window so wide that the lane shows every step has no line at either end, and the window of before has the one at the start again. No scroll tells of either.
      for (const [width, more] of [[4000, false], [1230, true]] as const) {
        await app.cdp("Emulation.setDeviceMetricsOverride", { width, height: 800, deviceScaleFactor: 0, mobile: false });
        await value(FRAMES_PAST);
        expect([await edges(), await value(`${LONG_STEPS}.scrollWidth > ${LONG_STEPS}.clientWidth`)], `the window ${String(width)} wide`).toEqual([[more, false], more]);
      }
      await nextReview();
      expect(await value(atEnd), "a step later").toBe(true);
    });
  });

  /** Has the board list one more issue, which nobody started on and whose line stands above every other, or list it no more, by a later reading of the milestone. */
  const issueAbove = async (stands = true): Promise<void> => {
    const issues = { open: [...(stands ? [5] : []), 11, 12, 14].map((number) => ({ number, title: `Issue ${String(number)}`, url: "https://github.com/owner/project/issues/5" })), closed: [], cut: false, readAt: Date.now() };
    await handLists(`{ ...lists, releases: lists.releases.map((each) => ({ ...each, milestoneIssues: ${JSON.stringify(issues)} })) }`);
    await app.until(`(document.querySelector('#board-lanes > .lane:first-child')?.dataset.lane === "issue 5") === ${String(stands)}`, `the issue's line ${stands ? "above the others" : "gone"}`);
  };

  it("keeps the lane under the pointer where it stood as a lane above it goes, and as the room made for it goes once the person scrolled and the pointer left", async () => {
    await narrow(async () => {
      await keep("inbox");
      await issueAbove();
      const words = `document.querySelector('${SHORT_LANE} .lane-words')`;
      const top = (): Promise<number> => value(`Math.round(${words}.getBoundingClientRect().top)`);
      const room = (): Promise<boolean> => value(`document.getElementById("board-content").style.paddingTop !== ""`);
      await value(`document.getElementById("board-scroll").scrollTop = 0`);
      await pointAt(words);
      const stood = await top();
      await issueAbove(false);
      await value(FRAMES_PAST);
      expect([await top(), await room()]).toEqual([stood, true]);

      // Past the room, and not to the end, where the page itself would take the scroll back as the room goes.
      await value(`document.getElementById("board-scroll").scrollTop = 60`);
      await value(FRAMES_PAST);
      const scrolled = await top();
      expect(scrolled).toBeLessThan(stood - 40);
      await away();
      await app.until(`document.getElementById("board-content").style.paddingTop === ""`, "the room gone once the pointer left");
      expect(await top()).toBe(scrolled);
      await listsBack();
    }, 260);
  });

  it("keeps the lane under the pointer where it stood as a lane comes in above it", async () => {
    await openLanes();
    const words = `document.querySelector('${SHORT_LANE} .lane-words')`;
    await pointAt(words);
    const top = (): Promise<number> => value(`Math.round(${words}.getBoundingClientRect().top)`);
    const stood = await top();
    await keep("inbox");
    await issueAbove();
    await value(FRAMES_PAST);
    expect([await top(), await value(`${words}.matches(":hover")`)]).toEqual([stood, true]);
    await away();
    await app.until(`document.getElementById("board-content").style.paddingBottom === ""`, "the room gone once the pointer left");
    await listsBack();
  });

  it("opens the step a press began on where the lane is read anew while the button is down", async () => {
    await openLanes();
    await keep("path");
    await countAnew();
    scenes.get(SHORT.id)!.review(2);
    await app.until(`window.__late.sent.some(({ type }) => type === "readBoardPath")`, "the ask for the path");
    await answerKept("readBoardPath");
    const held = await app.press(await marked(SHORT_LANE, "Phase 1"));
    await letGo();
    await value(FRAMES_PAST);
    expect(await value(stepsOf(SHORT_LANE))).not.toContain("Review 2 no problem");
    await held.release();
    await app.until(`${viewOf(SHORT.title)} && !document.getElementById("back").hidden`, "the phase in the sheet of its work item");
  });

  it("is read by the keyboard: up and down between lanes, along a lane between its steps, each step's whole line in a card, and Enter opens it", async () => {
    await openLanes();
    await value(`document.querySelector('${LONG_LANE} .lane-title').focus()`);
    const on = `(document.activeElement.querySelector(".path-says") ?? document.activeElement).textContent`;
    const by = async (...keys: KeyStroke[]): Promise<string> => {
      for (const each of keys) await app.key(":focus", each);
      return value(on);
    };
    expect(await by(KEYS.ArrowDown)).toBe(SHORT.title);
    expect(await by(KEYS.ArrowDown), "the archived one, whose title is words").toBe("Plan 1 phase");
    expect(await by(KEYS.ArrowDown)).toBe("Issue 14");
    expect(await by(KEYS.ArrowUp, KEYS.ArrowUp, KEYS.ArrowUp)).toBe(LONG.title);
    expect(await by(KEYS.ArrowRight)).toBe(LONG_FORM[0]);
    expect(await by(KEYS.ArrowRight, KEYS.ArrowLeft)).toBe(LONG_FORM[0]);
    expect(await value(`(() => { const [card, node] = [document.querySelector("#board-content > .path-whole"), document.activeElement]; return [card.hidden, card.textContent === node.title, card.getBoundingClientRect().top >= node.getBoundingClientRect().bottom - 1]; })()`)).toEqual([false, true, true]);
    await app.key(":focus", KEYS.Enter);
    await app.until(`${viewOf(LONG.title)} && !document.getElementById("back").hidden`, "the plan in the sheet");
  });

  it("says why the issues of a milestone could not be read, and reads them again at a press", async () => {
    github("issues-34", [], "gh: HTTP 502");
    await openBoard();
    await pick(34);
    const note = `document.querySelector("#board-notes")`;
    await app.until(`${note}.textContent.includes("HTTP 502")`, "the refusal");
    expect(await value(`[...${note}.children].map((each) => each.textContent)`)).toEqual([expect.stringMatching(/^The issues of this milestone could not be read: .*HTTP 502/u), "Read again"]);
    expect(await value(`document.querySelectorAll("#board-lanes > .lane").length`)).toBe(1);
    github("issues-34", [issue(50, "open", OTHER.title)]);
    await app.click("#board-notes button");
    await app.until(`${note}.childElementCount === 0 && document.querySelector('${lane("work 4")} .path-node')`, "the lane of its work item");
  });

  it("stays at its height where its item in the sidebar is pressed again, and comes back to it from another screen", async () => {
    await narrow(async () => {
      const height = `document.getElementById("board-scroll").scrollTop`;
      await value(`${height} = 60`);
      await value(FRAMES_PAST);
      await app.click("#nav-board");
      await value(FRAMES_PAST);
      expect(await value(height), "pressed again").toBe(60);
      await value(`${height} = 40`);
      await value(FRAMES_PAST);
      await leave();
      await openLanes();
      expect(await value(height), "come back to").toBe(40);
      await value(`${height} = 0`);
    }, 300);
  });

  it("says nowhere that the issues of a milestone could not be read once the person picked another", async () => {
    await openLanes();
    await keep("milestoneRead");
    await pick(34);
    await answerKept("readMilestone");
    await pick(33);
    await keptBack(2);
    await refuse("milestoneRead", "gh: HTTP 502");
    await letGo();
    await app.until(lanesAre(6), "the lanes of the milestone picked last");
    expect(await value(`["status", "board-notes"].map((id) => document.getElementById(id).textContent)`)).toEqual([expect.not.stringContaining("502"), ""]);
  });

  it("says why a repository's milestones could not be read while one of them is picked too", async () => {
    await openLanes();
    github("milestones", [], "gh: HTTP 503");
    await app.click("#nav-board");
    await app.until(`document.getElementById("board-notes").textContent.includes("HTTP 503")`, "the refusal of the list");
    expect(await value(`[document.getElementById("board-notes").childElementCount, document.getElementById("board-milestone").value, document.querySelectorAll("#board-lanes > .lane").length]`)).toEqual([1, "1/33", 6]);
    github("milestones", MILESTONES);
    await app.click("#nav-board");
    await app.until(`document.getElementById("board-notes").childElementCount === 0`, "the list read again");
  });

  it("keeps the milestone picked while its repository is hidden, asks for the milestones of one that is added, and lets go of the milestone once its repository is removed", async () => {
    await openLanes();
    await keep("inbox");
    await countAnew();
    const other = join(made.base, "other");
    await handLists(`{ ...lists, repositories: [{ ...lists.repositories[0], hidden: true }, { ...lists.repositories[0], id: 2, name: "other", folder: ${JSON.stringify(other)} }] }`);
    await app.until(`window.__late.sent.some(({ type }) => type === "listMilestones")`, "the ask for the added repository's milestones");
    expect(await sent("listMilestones")).toEqual([expect.objectContaining({ repo: other, for: "board" })]);
    expect(await value(`[document.getElementById("board-milestone").value, [...document.querySelectorAll("#board-milestone option")].map((each) => each.textContent), ${lanesAre(6)}]`)).toEqual(["1/33", ["release: 0.8.0"], true]);
    await quiet("listMilestones");
    await handLists(`{ ...lists, repositories: [], workItems: [], archived: [], releases: [] }`);
    await app.until(lanesAre(0), "no lane of the repository that was removed");
    expect(await value(`[document.getElementById("board-milestone").value, document.getElementById("board-notes").textContent]`)).toEqual(["", "Add a repository first. The board then shows the work of one of its milestones on GitHub."]);
    await listsBack();
    await openLanes();
  });

  it("lets go of the milestone of a repository removed while another screen is in front", async () => {
    await openLanes();
    await leave();
    await keep("inbox");
    await handLists(`{ ...lists, repositories: [], workItems: [], archived: [], releases: [] }`);
    await app.click("#nav-board");
    await app.until(lanesAre(0), "no lane of the repository that was removed");
    expect(await value(`document.getElementById("board-milestone").selectedOptions[0]?.textContent`)).toBe("Pick a milestone");
    await listsBack();
    await openLanes();
  });

  it("keeps the issues it read with the lists as its release turns from open to closing and to closed (S27)", async () => {
    await openLanes();
    await keep("inbox");
    const issues = { open: [11, 12, 14, 16].map((number) => ({ number, title: `Issue ${String(number)}`, url: "https://github.com/owner/project/issues/16" })), closed: [13, 15].map((number) => ({ number, title: `Issue ${String(number)}`, url: "https://github.com/owner/project/issues/13" })), cut: false, readAt: Date.now() };
    await handLists(releaseIs({ state: "open", stopped: null, milestoneIssues: issues }));
    await app.until(`document.querySelector('${lane("issue 16")}')`, "the line of the issue the lists brought");
    for (const state of ["closing", "closed"]) {
      await handLists(releaseIs({ state, stopped: null, close: closeOf(state === "closed" ? { mergeCommit: "c".repeat(40), tagged: true } : {}) }));
      await app.until(`document.querySelector('${lane("release")}').textContent.includes(${JSON.stringify(state === "closed" ? "#80 merged" : "#80")})`, `the release ${state}`);
      expect(await value(`document.querySelectorAll('${lane("issue 16")}').length`), state).toBe(1);
    }
    // An answer to the board's own ask that was read before it is the older one.
    await keep("inbox", "milestoneRead");
    await app.click("#nav-board");
    await answerKept("readMilestone");
    await value(`window.__late.hand(JSON.stringify({ ...JSON.parse(window.__late.take("milestoneRead")), issues: { ...${JSON.stringify(issues)}, open: [], readAt: ${String(issues.readAt - 1)} } }))`);
    await value(FRAMES_PAST);
    expect(await value(`document.querySelectorAll('${lane("issue 16")}').length`), "after the older answer").toBe(1);
    await listsBack();
  });

  it("asks again for a path that was refused once what held its work item has ended (S27)", async () => {
    await openLanes();
    await keep("path", "inbox");
    await countAnew();
    await handLists(`{ ...lists, workItems: lists.workItems.map((each) => (each.id === 2 ? { ...each, branchHead: "b".repeat(40) } : each)) }`);
    await keptBack(1);
    await refuse("path", "The worktree is being moved.");
    await app.until(`document.querySelector('${SHORT_LANE} .lane-says')?.textContent.includes("being moved")`, "the refusal in the lane");
    expect(await asked()).toEqual([2]);
    await handLists(`{ ...lists, workItems: lists.workItems.map((each) => (each.id === 2 ? { ...each, branchHead: "b".repeat(40), handHeld: "a reason that came" } : each)) }`);
    await keptBack(1);
    expect(await asked()).toEqual([2, 2]);
    await letGo();
    await app.until(step(SHORT_LANE, "Phase 1"), "the steps in the lane again");
    await listsBack();
  });

  it("scrolls a lane that holds no button with the arrows, and moves the keyboard on from it", async () => {
    await openLanes();
    const steps = `document.querySelector('${lane("release")} .lane-steps')`;
    try {
      await value(`document.getElementById("board-scroll").style.width = "420px"`);
      await value(FRAMES_PAST);
      const end = await value<number>(`(() => { ${steps}.scrollBy(9999, 0); return ${steps}.scrollLeft; })()`);
      expect(await value<number>(`${steps}.scrollWidth - ${steps}.clientWidth`)).toBeGreaterThan(40);
      // The steps of such a lane are a stop of Tab themselves, after the lane above.
      await value(`document.querySelector('${lane("issue 15")} button').focus()`);
      await app.key(":focus", KEYS.Tab);
      expect(await value(`document.activeElement === ${steps}`)).toBe(true);
      await app.key(":focus", KEYS.ArrowLeft);
      await app.until(`${steps}.scrollLeft < ${String(end)}`, "the earlier steps");
      await app.key(":focus", KEYS.ArrowUp);
      expect(await value("document.activeElement.textContent")).toBe("Issue 15");
    } finally {
      await value(`document.getElementById("board-scroll").style.width = ""`);
    }
  });

  const openWaits = async (): Promise<void> => {
    await away();
    await openBoard();
    await pick(35);
    await app.until(`${lanesAre(5)} && ["work 5", "work 6", "work 7", "work 8"].every((key) => document.querySelector(\`#board-lanes > .lane[data-lane="\${key}"] .path-node\`))`, "the lanes of the milestone with waits");
    await quiet("readBoardPath");
  };
  const waited = (id: number): string => `document.querySelector('${lane(`work ${String(id)}`)} .lane-waited')`;
  /** The arrows drawn, each as its kind, the lane it leaves and the lanes its heads stand in. */
  const ARROWS = `[...document.querySelectorAll("#board-arrows .line")].map((line) => {
    const head = line.nextElementSibling.getBoundingClientRect();
    const at = [...document.querySelectorAll("#board-lanes > .lane")].filter((lane) => { const { top, bottom } = lane.getBoundingClientRect(); return head.top > top && head.bottom < bottom; });
    return [line.classList[0], line.dataset.from, ...at.map((lane) => lane.dataset.lane)];
  })`;
  const { first: FIRST, next: NEXT, last: LAST, old: OLD } = WAITS;

  it("draws an arrow for each wait two plans name, whole for a build's and broken for a merge's, and takes one away once the work it is for merged (S29)", async () => {
    await openWaits();
    expect(await value(ARROWS)).toEqual([["build", "work 5", "work 6"], ["merge", "work 6", "work 7"]]);
    expect(await value(`[...document.querySelectorAll("#board-arrows .line")].map((line) => getComputedStyle(line).strokeDasharray)`)).toEqual(["none", "3px, 3px"]);
    expect(await value(`(${LANES}).slice(0, 3)`)).toEqual([
      [FIRST.title, "#61", "Plan 1 phase"],
      [NEXT.title, "#62 · merges first · after it merges", "Plan 1 phase", `Waits for “${FIRST.title}”`],
      [LAST.title, "#63", "Plan 1 phase", `Waits for the merge of “${NEXT.title}”`],
    ]);
    expect(await value(`[...document.querySelectorAll(".lane-waited, .lane-orders")].map((each) => each.textContent)`)).toEqual(["waited for by 2", "waited for by 1", "1 merge order not read"]);
    await keep("inbox");
    const firstIs = (more: object): Promise<unknown> => handLists(`{ ...lists, workItems: lists.workItems.map((each) => (each.id === ${String(FIRST.id)} ? { ...each, ...${JSON.stringify(more)} } : each)) }`);
    // Work that stopped has the count of those behind it in the colour of a wait for the person (S30).
    await firstIs({ chain: { state: "stopped", says: "The chain stopped.", stages: [], since: 0 } });
    await app.until(`${waited(FIRST.id)}?.textContent === "2 wait for it"`, "the count of the work behind the one that stopped");
    expect(await value(`getComputedStyle(${waited(FIRST.id)}).color === getComputedStyle(document.querySelector('${lane("work 5")} .path-node.waiting .note, ${lane("work 5")} .path-node.waiting .state-icon')).color && getComputedStyle(${waited(FIRST.id)}).color !== getComputedStyle(${waited(NEXT.id)}).color`)).toBe(true);
    await firstIs({ pullRequest: { ...PULL, state: "merged" } });
    await app.until(`document.querySelectorAll("#board-arrows .line").length === 1`, "one arrow once the first work merged");
    expect(await value(ARROWS)).toEqual([["merge", "work 6", "work 7"]]);
    expect(await value(`document.querySelector('${lane("work 6")} .lane-facts').textContent`)).toBe("#62 · merges first");
    await listsBack();
    // A milestone with no wait holds no arrow of the one before.
    await openLanes();
    expect(await value(`document.querySelectorAll("#board-arrows > *").length`)).toBe(0);
  });

  it("shows the whole sentence of the words at a lane's end to the keyboard, which Tab reaches and the arrows do not", async () => {
    await openWaits();
    const note = (id: number, of: string): string => `document.querySelector('${lane(`work ${String(id)}`)} .lane-${of}')`;
    const wait = step(lane(`work ${String(NEXT.id)}`), `Waits for “${FIRST.title}”`);
    /** What has the keyboard, whether the card stands under it, and what the card says. */
    const reads = (on: string): Promise<unknown> => value(`((card, at) => [at === ${on}, !card.hidden && card.getBoundingClientRect().top >= at.getBoundingClientRect().bottom - 1, card.hidden ? null : card.textContent])(document.querySelector("#board-content > .path-whole"), document.activeElement)`);
    const by = async (...keys: KeyStroke[]): Promise<void> => {
      for (const each of keys) await app.key(":focus", each);
    };
    // The keyboard that a press of the pointer left there draws no ring and shows no card.
    await value(`${wait}.focus()`);
    expect(await reads(wait), "with no ring").toEqual([true, false, null]);
    await value(`document.querySelector('${lane(`work ${String(NEXT.id)}`)} .lane-title').focus()`);
    await by(KEYS.ArrowRight, KEYS.ArrowRight, KEYS.ArrowRight);
    const planned = `The plan has this work built after “${FIRST.title}” (#61).`;
    expect(await reads(wait), "the arrow past the last step").toEqual([true, true, planned]);
    await by(KEYS.Tab);
    expect(await reads(note(NEXT.id, "waited"))).toEqual([true, true, `“${LAST.title}” waits for this work.`]);
    expect(await value(`getComputedStyle(${note(NEXT.id, "waited")}).outlineStyle`)).toBe("solid");
    await by(KEYS.ArrowRight);
    expect(await value(`document.activeElement === ${note(NEXT.id, "waited")}`), "the arrow past the lane's end").toBe(true);
    await by(KEYS.ArrowLeft);
    expect(await reads(wait), "the arrow back").toEqual([true, true, planned]);
    await by(KEYS.Tab, KEYS.ArrowDown, KEYS.ArrowRight, KEYS.ArrowRight, KEYS.Tab);
    expect(await reads(note(LAST.id, "orders"))).toEqual([true, true, expect.stringMatching(/^The plan states 1 merge order in a form Owlery does not read, .* under “Overlap with the release”\.$/u)]);

    // The words keep the keyboard as they change, and the lane takes it once they go.
    await by(KEYS.ArrowUp, KEYS.ArrowUp, KEYS.ArrowRight, KEYS.Tab);
    await keep("inbox");
    const firstIs = (more: object): Promise<unknown> => handLists(`{ ...lists, workItems: lists.workItems.map((each) => (each.id === ${String(FIRST.id)} ? { ...each, ...${JSON.stringify(more)} } : each)) }`);
    await firstIs({ chain: { state: "stopped", says: "The chain stopped.", stages: [], since: 0 } });
    await app.until(`${waited(FIRST.id)}?.textContent === "2 wait for it"`, "the count of the work behind the one that stopped");
    expect(await reads(note(FIRST.id, "waited"))).toEqual([true, true, `This work stopped. “${NEXT.title}” and “${LAST.title}” wait for this work, directly or through others.`]);
    await firstIs({ pullRequest: { ...PULL, state: "merged" } });
    await app.until(`${waited(FIRST.id)} === null`, "no count once the work merged");
    expect(await value("document.activeElement.textContent")).toBe(FIRST.title);
    await listsBack();
  });

  const RECORD = `document.querySelector("#step-dialog[open] .record-text")`;
  const old = lane(`work ${String(OLD.id)}`);
  const pressOld = async (words: string): Promise<void> => {
    // The lane stands at its end, and a step pressed can be one of its first.
    await value(`${step(old, words)}.scrollIntoView({ inline: "nearest" })`);
    await value(FRAMES_PAST);
    await app.click(await marked(old, words));
  };
  it("opens the record of a step of an archived work item in a dialog over the board, a group as its steps with the first one's record, and goes back to the step pressed (S26)", async () => {
    await openWaits();
    await pressOld("Plan 4 phases");
    await app.until(`${RECORD}?.textContent.startsWith("# Implementation Plan")`, "the text of the plan");
    expect(await value(`[document.getElementById("step-dialog-head").textContent, document.querySelector("#step-dialog .record-path").textContent, document.getElementById("step-dialog-steps").checkVisibility(), document.getElementById("board-screen").hidden]`)).toEqual([`Plan: ${OLD.title}`, "frame/plan.md", false, false]);
    // The lane is drawn anew under the dialog, and the keyboard comes back to the step all the same.
    await keep("inbox");
    await handLists(`{ ...lists, archived: lists.archived.map((each) => (each.id === ${String(OLD.id)} ? { ...each, pullRequest: ${JSON.stringify({ ...PULL, state: "merged" })} } : each)) }`);
    await app.until(`document.querySelector('${old} .path-node:last-child').textContent.includes("Merged")`, "the merge in the lane");
    await app.click("#step-dialog-close");
    await app.until(`document.querySelector("dialog[open]") === null && document.activeElement === ${step(old, "Plan 4 phases")}`, "the keyboard on the step, with the dialog closed");
    await listsBack();
    await letGo();

    await pressOld("Phases 1–4");
    await app.until(`${RECORD}?.textContent.startsWith("# Questions")`, "the record of the group's first step, the question");
    const steps = `[...document.querySelectorAll("#step-dialog-steps .press")]`;
    expect(await value(`[${steps}.map((each) => each.querySelector(".path-says").textContent), ${steps}.map((each) => each.getAttribute("aria-current"))]`)).toEqual([[`${LONG_ASKS} On hover`, "Phase 1", "Phase 2", "Phase 3", "Phase 4"], ["true", "false", "false", "false", "false"]]);
    await keep("recordFile");
    await app.click("#step-dialog-steps > li:nth-child(3) > .press");
    await keptBack(1);
    // The record pressed before is gone while the next is on its way.
    expect(await value(`[${RECORD}, document.querySelector("#step-dialog .record-path").textContent.endsWith("phase-2.md"), document.activeElement === ${steps}[2]]`)).toEqual([null, true, true]);
    await refuse("recordFile", "The branch is gone.");
    await app.until(`document.querySelector("#step-dialog .record-refused")?.textContent === "The branch is gone."`, "the refusal in the dialog");
    // An answer that comes once the dialog is closed is said nowhere.
    await app.click("#step-dialog-steps > li:nth-child(2) > .press");
    await keptBack(1);
    await app.click("#step-dialog-close");
    await app.until(`document.querySelector("dialog[open]") === null`, "the dialog closed");
    // The page tells the dialog of its close a task later, which two frames see done.
    await value(FRAMES_PAST);
    await refuse("recordFile", "The branch is gone.");
    await value(FRAMES_PAST);
    expect(await value(`document.getElementById("status").textContent`)).not.toContain("The branch is gone");
  });

  it("gives the keyboard, once the record is closed, to the group the step went into meanwhile, or to what the lane still holds, or to the menu", async () => {
    await openWaits();
    /** Has the lists say of the archived work item what is given, with another head of its branch each time, so the board asks for its path again, and waits for the answer, which it keeps back. */
    let heads = 0;
    const movedOn = async (more: object = {}): Promise<void> => {
      heads += 1;
      await keep("inbox", "path");
      await countAnew();
      await handLists(`{ ...lists, archived: lists.archived.map((each) => (each.id === ${String(OLD.id)} ? { ...each, ...${JSON.stringify({ branchHead: String(heads).repeat(40), ...more })} } : each)) }`);
      await answerKept("readBoardPath");
    };
    const closed = async (on: string): Promise<void> => {
      await app.click("#step-dialog-close");
      await app.until(`document.querySelector("dialog[open]") === null`, "the dialog closed");
      // The page tells the dialog of its close a task later, which two frames see done.
      await value(FRAMES_PAST);
      expect(await value(`document.activeElement.id || document.activeElement.textContent`)).toMatch(new RegExp(`^${on}`, "u"));
    };
    // Twelve more inspections that withheld leave no room for the older steps, which become one group: a step alone among them, and a group.
    for (const words of ["Inspection withheld", "Reviews 1–2 2 problems"]) {
      await pressOld(words);
      await app.until(RECORD, "the record");
      await movedOn();
      await value(`window.__late.hand(JSON.stringify(((message) => { const withheld = message.path.steps.find(({ outcome }) => outcome === "withheld"); return { ...message, path: { ...message.path, steps: [...message.path.steps, ...Array.from({ length: 12 }, () => withheld)] } }; })(JSON.parse(window.__late.take("path")))))`);
      await app.until(`[...document.querySelectorAll('${old} .path-says')].some((each) => each.textContent.startsWith("Earlier steps"))`, "the group of the older steps");
      await closed("Earlier steps");
      await movedOn();
      await letGo();
      await app.until(step(old, words), "the steps in the lane again");
    }

    // The path is gone under the dialog: the lane holds its pull request alone, and then nothing.
    for (const [more, on] of [[{ pullRequest: { ...PULL, state: "merged" } }, "Merged"], [{}, "board-milestone"]] as const) {
      await pressOld("Plan 4 phases");
      await app.until(RECORD, "the record");
      await movedOn(more);
      await refuse("path", "The branch is gone.");
      await app.until(`document.querySelector('${old} .lane-says')?.textContent === "The branch is gone."`, "the refusal in the lane");
      await closed(on);
      await movedOn();
      await letGo();
      await app.until(step(old, "Plan 4 phases"), "the steps in the lane again");
    }

    // With no dialog open, a node that goes from a lane whose title is words leaves the keyboard to the lane's first step.
    const pulled = (more: object): Promise<unknown> => handLists(`{ ...lists, archived: lists.archived.map((each) => (each.id === ${String(OLD.id)} ? { ...each, branchHead: ${JSON.stringify(String(heads).repeat(40))}, ...${JSON.stringify(more)} } : each)) }`);
    await keep("inbox");
    await pulled({ pullRequest: { ...PULL, state: "merged" } });
    await app.until(step(old, "Merged"), "the merge in the lane");
    await value(`${step(old, "Merged")}.focus()`);
    await pulled({});
    await app.until(`!${step(old, "Merged")}`, "the lane without the merge");
    expect(await value("document.activeElement.textContent")).toBe("Plan 4 phases");
    await listsBack();
  });

  it("asks for the milestones of a repository that is hidden and shown again while the board is in front, and says where to show one while all are hidden", async () => {
    await openLanes();
    await quiet("listMilestones");
    await keep("inbox");
    await countAnew();
    const hidden = (is: boolean): Promise<unknown> => handLists(`{ ...lists, repositories: lists.repositories.map((each) => ({ ...each, hidden: ${String(is)} })) }`);
    await hidden(true);
    await app.until(`document.querySelectorAll("#board-milestone option").length === 1`, "the picked milestone alone in the menu");
    expect(await sent("listMilestones")).toEqual([]);
    await hidden(false);
    await app.until(`document.querySelectorAll("#board-milestone option").length === 3`, "the repository's milestones in the menu again");
    expect(await sent("listMilestones")).toHaveLength(1);
    await listsBack();
  });

  it("fits the window at each of its widths: no lane is wider than the board, a title keeps its room and every lane of work is one line of one height", async () => {
    await openLanes();
    try {
      for (const width of [1440, 1230, 900]) {
        await app.cdp("Emulation.setDeviceMetricsOverride", { width, height: 800, deviceScaleFactor: 0, mobile: false });
        await value(FRAMES_PAST);
        const fits = await value<{ wide: boolean; titles: number; heights: number[] }>(`(() => {
          const box = document.getElementById("board-scroll");
          const lanes = [...document.querySelectorAll("#board-lanes > .lane:not([data-lane=release])")];
          return { wide: box.scrollWidth > box.clientWidth || document.getElementById("board-head").scrollWidth > document.getElementById("board-head").clientWidth, titles: Math.min(...lanes.map((each) => each.querySelector(".lane-head").getBoundingClientRect().width)), heights: [...new Set(lanes.map((each) => Math.round(each.getBoundingClientRect().height)))] };
        })()`);
        expect(fits.wide, String(width)).toBe(false);
        expect(fits.titles, String(width)).toBeGreaterThanOrEqual(120);
        expect(fits.heights.length, `${String(width)}: ${JSON.stringify(fits.heights)}`).toBe(1);
      }
    } finally {
      await app.cdp("Emulation.clearDeviceMetricsOverride", {});
    }
  });
});
