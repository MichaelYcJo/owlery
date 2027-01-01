// layer: app
// The strip of a work item's path under its approval line, in the built app
// (#724). The app starts once, in the background, on a temporary repository
// whose worktrees hold the records the file committed, each step in a commit
// of its own (./path-scene.ts), and the daemon it starts reads them. The page
// keeps back the answers a case names (./late-answers.ts), so a case holds
// what stands before an answer and what a press acts on while one is on its
// way. No agent runs. What the strip holds of a path is ./view-path.test.ts's,
// and the words of a step ./path-words.test.ts's.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withDecision } from "../src/daemon/decision-record-text";
import { SHOWN_MS } from "../src/renderer/view/sight";
import { APPEARANCES, THEMES } from "../src/shared/appearance";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { atRestAfterFailure, BuiltApp, FRAMES_PAST, STOP_MS } from "./built-app";
import { KEYS, type KeyStroke } from "./built-app-presses";
import { chainEntry } from "./chain-roles";
import { LATE, lateAnswers } from "./late-answers";
import { LONG_ASKS, longPath, pathScene } from "./path-scene";
import { pressRefresh } from "./refresh-press";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

/** The work items the run folder holds before the app starts, by their ids. */
const LONG = { id: 1, title: "Export the history", records: "1795400801-export-the-history" };
const SHORT = { id: 2, title: "Name the export", records: "1795400802-name-the-export" };
const GONE = { id: 3, title: "Sum the export", records: "1795400803-sum-the-export" };
const KOREAN = { id: 4, title: "내보내기 정리", records: "1795400804-tidy-the-export" };
const ARCHIVED = { id: 5, title: "Keep the export's columns", records: "1795400805-keep-the-exports-columns" };
const ARCHIVED_GONE = { id: 7, title: "Trim the export", records: "1795400807-trim-the-export" };
const EMPTY = { id: 6, title: "Read the export", records: "1795400806-read-the-export" };
const HEAVY = { id: 8, title: "Move the drafts", records: "1795400808-move-the-drafts" };
/** A question whose whole line takes many rows, so its card lies over the decision under the strip. */
const HEAVY_ASKS = "Where do the drafts go while the export is under way and the person writes on? ".repeat(9).trim();
const KOREAN_ASKS = "아무도 답하지 않은 줄 댓글의 개수를 파일 목록과 변경 탭 양쪽에 모두 보여줄까요?";

/** The keys that move the selection through a list. */
const [J, K] = (["j", "k"] as const).map((key) => ({ key, code: `Key${key.toUpperCase()}`, windowsVirtualKeyCode: key.toUpperCase().charCodeAt(0), text: key })) as [KeyStroke, KeyStroke];

const STRIP = "#view-detail .approval .path-strip";
const NODES = `${STRIP} > .path-nodes > .path-node`;

describe("the path of a work item under its approval line, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  /** The commits the two inspections of the long path read, and those of the runs of the tests before them. */
  let read: ReturnType<typeof longPath> = [];
  const scenes = new Map<number, ReturnType<typeof pathScene>>();
  const scene = ({ id }: { id: number }) => scenes.get(id)!;
  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const { answerKept, keep, keptBack, hand, refuse, sent, countAnew, quiet, letGo } = lateAnswers(() => app);

  /** Each node of the strip as it is drawn: its mark, then its words. */
  const nodes = (of = NODES): Promise<string[]> => value(`[...document.querySelectorAll(${JSON.stringify(of)})].map((node) => node.querySelector(".state-icon").className.split(" ").at(-1) + " " + node.querySelector(".path-says").textContent)`);
  const nodesAre = (words: readonly string[]): string => `JSON.stringify([...document.querySelectorAll(${JSON.stringify(NODES)})].map((node) => node.querySelector(".path-says").textContent)) === ${JSON.stringify(JSON.stringify(words))}`;
  /** The selector of the first node whose words are these, marked for the case. */
  const node = async (words: string): Promise<string> => {
    const mark = `case-${words.replace(/\W+/gu, "-")}`;
    await value(`(() => {
      document.querySelectorAll("[data-case='${mark}']").forEach((each) => delete each.dataset.case);
      const found = [...document.querySelectorAll("${STRIP} .path-node > .press")].find((each) => each.querySelector(".path-says").textContent === ${JSON.stringify(words)});
      if (found) found.dataset.case = ${JSON.stringify(mark)};
    })()`);
    return `[data-case="${mark}"]`;
  };
  const SHORT_FORM = ["Plan 4 phases", "Phases 1–4", "Reviews 1–2 2 problems", "Inspection withheld", "Review 3 1 problem", "Fixes 1 fixed", "Review 4 no problem", "Tests passed", "Inspection cleared"];
  /** What happens now once a review was recorded after the inspection, which the lists say with the new head. */
  const LAPSED = "Inspection lapsed";
  /** The short form once a fifth review was recorded, and once a sixth was. */
  const MOVED_ONCE = [...SHORT_FORM, "Review 5 no problem", LAPSED];
  const MOVED = [...SHORT_FORM, "Review 5 no problem", "Review 6 no problem", LAPSED];
  const viewOf = (title: string): string => `!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`;

  /** Leaves the view on screen for the summary, which previews no work item, and waits for the last read of a path, so none is on its way beside the one a case keeps back. */
  const leaveView = async (): Promise<void> => {
    await app.click("#nav-summary");
    await app.until(`!document.getElementById("summary-screen").hidden`, "the summary");
    await quiet("readPath");
  };

  /** Leaves the view on screen, if any, and opens a work item's from its line of the sidebar. */
  const openView = async ({ id, title }: { id: number; title: string }): Promise<void> => {
    await leaveView();
    await app.click(`#repositories button[data-work-item="${String(id)}"]`);
    await app.until(viewOf(title), `the view of ${title}`);
  };
  /** Opens the long path in its short form, whatever the case before opened in it. */
  const openLong = async (): Promise<void> => {
    await openView(LONG);
    await app.until(`document.querySelector("${STRIP} > .path-every")`, "the long path");
    if (await value(`document.querySelector("${STRIP} > .path-every").textContent === "Show fewer steps"`)) {
      await value(`document.querySelector("${STRIP} > .path-every").scrollIntoView({ block: "center" })`);
      await app.click(`${STRIP} > .path-every`);
    }
    await app.until(nodesAre(SHORT_FORM), "the short form of the long path");
  };
  /** Presses "Show every step" and waits until the strip holds `count` steps. */
  const showEvery = async (count: number): Promise<void> => {
    await value(`document.querySelector("${STRIP} > .path-every").scrollIntoView({ block: "center" })`);
    await app.click(`${STRIP} > .path-every`);
    await app.until(`document.querySelectorAll("${NODES}").length === ${String(count)}`, "every step");
  };
  /** Puts the window behind another one, or in front again, as the page is told of it. */
  const inFront = (front: boolean): Promise<unknown> => value(`(() => { ${front ? "delete document.hasFocus" : "document.hasFocus = () => false"}; window.dispatchEvent(new Event("${front ? "focus" : "blur"}")); })()`);

  /** Hands the page the lists it has with another title of the long path, so the view is drawn anew while its path stays, and `titleBack` takes that back. */
  const anotherTitle = async (): Promise<void> => {
    await value(`window.__late.stands = window.__late.lists`);
    await value(`window.__late.hand(JSON.stringify(((lists) => ({ ...lists, workItems: lists.workItems.map((each) => (each.id === ${String(LONG.id)} ? { ...each, title: "Another title" } : each)) }))(JSON.parse(window.__late.lists))))`);
    await app.until(viewOf("Another title"), "the list taken");
  };
  const titleBack = async (): Promise<void> => {
    await value(`window.__late.hand(window.__late.stands)`);
    await app.until(viewOf(LONG.title), "the work item's own title again");
  };

  /** Hands the page the lists it has with a stage of the daemon's chain in a work item, at work or failed, or with none, and waits until the strip under `holder` ends so. */
  const stageIs = async ({ id }: { id: number }, state: "working" | "failed" | null, holder = "#view-detail"): Promise<void> => {
    const stage = { kind: "build", round: 1, state, failure: state === "failed" ? "the session ended with no commit" : null, startedAt: 1, endedAt: state === "failed" ? 2 : null, headlessId: null, refusals: 0, gate: null };
    const chain = state === null ? null : { state: state === "failed" ? "stopped" : "running", says: "", since: 1, stages: [stage] };
    await value(`window.__late.hand(JSON.stringify(((lists) => ({ ...lists, workItems: lists.workItems.map((each) => (each.id === ${String(id)} ? { ...each, chain: ${JSON.stringify(chain)} } : each)) }))(JSON.parse(window.__late.lists))))`);
    const last = `document.querySelector("${holder} .path-strip > .path-nodes > .path-node:last-child .keyword")?.textContent`;
    await app.until(state === null ? `!/^(Building|Stopped)/.test(${last} ?? "")` : `${last}?.startsWith("${state === "failed" ? "Stopped" : "Building"}")`, `the path that ends with a stage ${String(state)}`);
    await value(FRAMES_PAST);
  };

  /** Moves the head of the short path's branch, by a commit that changes no record where `by` gives none, and waits until the lists name it: a strip that knows the path asks for it again. */
  const moveShort = async (by = (): unknown => git(join(made.root, SHORT.records), "commit", "--quiet", "--allow-empty", "-m", "chore: move the head")): Promise<void> => {
    by();
    await app.until(`window.__late.lists?.includes(${JSON.stringify(git(join(made.root, SHORT.records), "rev-parse", "HEAD").trim())})`, "the lists that name the new head");
  };

  /** Whether the element stands at the top of the sheet's own box, or as near to it as the sheet's end lets it. */
  const atTop = (selector: string): string => `(() => {
    const [back, found] = [document.getElementById("back"), document.querySelector(${JSON.stringify(selector)})];
    if (!found) return false;
    const off = found.getBoundingClientRect().top - back.getBoundingClientRect().top;
    return Math.abs(off) < 2 || (off > 0 && back.scrollTop + back.clientHeight >= back.scrollHeight - 2);
  })()`;

  beforeAll(async () => {
    made = temporaryRepository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "agentory", "config.json"), '{ "Broad gate": "true" }\n');
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records");
    const base = git(made.repo, "rev-parse", "HEAD").trim();
    const stored = [LONG, SHORT, GONE, KOREAN, ARCHIVED, EMPTY, ARCHIVED_GONE, HEAVY].map(({ id, title, records }) => {
      const branch = `owlery/${records}`;
      const worktree = join(made.root, records);
      git(made.repo, "worktree", "add", "--quiet", "-b", branch, worktree);
      scenes.set(id, pathScene(worktree, { workItem: records, branch, base }));
      return { id, title, branch, worktree, createdAt: Date.now() - 60 * 60_000 + id, baseCommit: base, baseBranch: "main", pinned: false, muted: false, groupId: null, archivedAt: id === ARCHIVED.id ? Date.now() - 60_000 : id === ARCHIVED_GONE.id ? Date.now() - 120_000 : null };
    });
    read = longPath(scene(LONG));
    scene(SHORT).plan(1, [{ asks: "Show the total?", answer: null }]);
    scene(SHORT).phase(1);
    scene(SHORT).record("trail/gate.md", "# Broad gate: x\n\n```aicd\nrun: no commit\n```\n");
    scene(GONE).plan(1);
    scene(KOREAN).plan(2, [{ asks: KOREAN_ASKS, answer: "On hover" }, { asks: `${"가나다라마바사".repeat(20)}?`, answer: null }]);
    scene(HEAVY).plan(1, [{ asks: HEAVY_ASKS, answer: "To a file" }]);
    scene(HEAVY).record(RECORD_FILE, withDecision("", { kind: "local", decided: "The drafts go to a file.", grounds: "The frame names no store.", by: "crafter", heavy: "A later change moves every draft." }));
    scene(ARCHIVED).plan(1);
    scene(ARCHIVED).phase(1);
    // An archive leaves the branch and takes the folder.
    rmSync(stored[4]!.worktree, { recursive: true });
    // The folders and the branches of these two are gone before the app starts.
    scene(ARCHIVED_GONE).plan(1);
    for (const each of [stored[2]!, stored[6]!]) {
      rmSync(each.worktree, { recursive: true });
      git(made.repo, "worktree", "prune");
      git(made.repo, "branch", "--quiet", "-D", each.branch);
    }
    const cli = standIn(join(made.base, "cli"), `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi\nexit 1`);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 60 * 60_000, groups: [], workItems: stored };
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, {
      writeRun: (runDir) => {
        writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 9, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] }));
        // The ledger holds the runs of the tests and the inspections of the long path, so the sheet has a line for each of them and not for the newest alone.
        const of = { id: LONG.id, repo: made.repo, branch: stored[0]!.branch } as WorkItem;
        const ran = read.flatMap(({ gate, inspection }, at) => (["gate", "inspection"] as const).map((kind, after) => ({ ...chainEntry(of, kind, at === 0 ? 2 : 4, Date.now() - (40 - at * 20 - after * 5) * 60_000), head: kind === "gate" ? gate : inspection })));
        writeFileSync(join(runDir, "ledger.jsonl"), ran.map((entry) => `${JSON.stringify(entry)}\n`).join(""), { mode: 0o600 });
      },
    });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await value(LATE);
    // The page's own copy of the lists begins with the next ones, which a refresh brings.
    await pressRefresh(app);
    await app.until("window.__late.lists !== null", "the lists after a refresh");
    await openLong();
  }, 180_000);

  afterEach(async () => {
    const errors = await value(`window.__late.errors.splice(0)`);
    await letGo();
    await value(`window.__late.swallow = []`);
    expect(errors, "the errors the page's code threw").toEqual([]);
  });
  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  const KEYBOARD = `document.activeElement?.closest(".path-node") ? document.activeElement.querySelector(".path-says").textContent : document.activeElement?.textContent`;

  it("draws each step of a short path as a mark and its words, with no button under them, and says how many records did not read (S9)", async () => {
    await openView(SHORT);
    await app.until(nodesAre(["Plan 1 phase", "Show the total? no answer yet", "Phase 1"]), "the steps of the short path");
    expect(await nodes()).toEqual(["finished Plan 1 phase", "question Show the total? no answer yet", "finished Phase 1"]);
    expect(await value(`[...document.querySelectorAll("${STRIP} > :not(.path-nodes, .path-whole)")].map((each) => each.firstChild.textContent)`)).toEqual(["Owlery could not read 1 record of this work whole."]);
    expect(await value(`document.querySelector("${STRIP} .path-unread").title`)).toBe("trail/gate.md");
    // The strip is the last part of the approval line's section, and each node says its whole line to a pointer and to a screen reader.
    expect(await value(`document.querySelector("#view-detail .approval").lastElementChild.className`)).toBe("path-strip");
    expect(await value(`[...document.querySelectorAll("${NODES} > button")].every((each) => each.title !== "" && each.title === each.getAttribute("aria-label") && each.querySelector(".state-icon").getAttribute("aria-hidden") === "true")`)).toBe(true);
  });

  it("stands in the short form for a long path, shows every step at a press of the button and opens one group at a press of it, the keyboard where it was (S11)", async () => {
    await openLong();
    const every = `${STRIP} > .path-every`;
    expect(await value(`document.querySelector("${every}").textContent`)).toBe("Show every step");
    const phases = await node("Phases 1–4");
    await app.click(phases);
    await app.until(`document.querySelectorAll("${NODES}.open > .path-nodes > .path-node").length === 5`, "the question and the four phases in their group");
    expect(await value(`[document.activeElement.getAttribute("aria-expanded"), ${KEYBOARD}]`)).toEqual(["true", "Phases 1–4"]);
    await app.key(`${NODES}.open > .press`, KEYS.Space);
    await app.until(`document.querySelector("${NODES}.open") === null`, "the group closed");
    await showEvery(16);
    expect(await value(`document.activeElement.textContent`)).toBe("Show fewer steps");
    expect((await nodes()).slice(0, 8)).toEqual(["finished Plan 4 phases", `question ${LONG_ASKS} On hover`, "finished Phase 1", "finished Phase 2", "finished Phase 3", "finished Phase 4", "finished Review 1 2 problems", "return Fixes 2 fixed"]);
    await app.click(every);
    await app.until(nodesAre(SHORT_FORM), "the short form again");
  });

  it("comes in above a heavy decision the view was opened to with the decision whole in sight still, and stands as the person left it where they come back (S11)", async () => {
    // Behind another window nothing is read, so the decision stays the one a view opens to.
    await inFront(false);
    try {
      const top = `document.querySelector("#view-detail [data-heavy] .what").getBoundingClientRect().top`;
      /** Where the decision's words stand, and whether they stand whole in the column. */
      const decision = `(() => { const [box, last] = [document.getElementById("view-scroll"), document.querySelector("#view-detail [data-heavy] .heavy")].map((each) => each.getBoundingClientRect()); return [Math.round(${top}), ${top} >= box.top && last.bottom <= box.bottom]; })()`;
      await leaveView();
      await keep("path");
      await app.click(`#repositories button[data-work-item="${String(HEAVY.id)}"]`);
      await app.until(`${viewOf(HEAVY.title)} && document.querySelector("#view-detail [data-heavy]") !== null`, "the view with its heavy decision");
      await keptBack(1);
      // The column ends right under the decision, at the top of what it scrolls.
      const over = await value<number>(`(() => { document.getElementById("view-scroll").scrollTop = 0; return document.getElementById("view-scroll").getBoundingClientRect().bottom - document.querySelector("#view-detail [data-heavy] .heavy").getBoundingClientRect().bottom - 4; })()`);
      await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: Math.round((await value<number>("innerHeight")) - over), deviceScaleFactor: 0, mobile: false });
      await value(FRAMES_PAST);
      const opened = await value<[number, boolean]>(decision);
      expect([opened[1], await value(`document.getElementById("view-scroll").scrollTop`), await value(`document.querySelector("${STRIP}").hidden`)]).toEqual([true, 0, true]);
      const line = `(({ x, y }) => ({ x: x + 4, y: y + 4 }))(document.querySelector("#view-detail .approval h3").getBoundingClientRect())`;
      const rests = await value<{ x: number; y: number }>(line);
      await refuse("path", "The records did not read.");
      await app.until(`document.querySelector("${STRIP} .path-instead")`, "the refusal in place of the path");
      await value(FRAMES_PAST);
      expect((await value<[number, boolean]>(decision))[1]).toBe(true);
      // No strip keeps a refusal, so the view opened again asks anew. Where the person points at what stands above the strip, that stays under the pointer, and the next opening brings the decision into sight.
      await leaveView();
      const heavy = async (): Promise<void> => {
        await app.click(`#repositories button[data-work-item="${String(HEAVY.id)}"]`);
        await app.until(`${viewOf(HEAVY.title)} && document.querySelector("#view-detail [data-heavy]") !== null`, "the view with its heavy decision again");
      };
      await heavy();
      await keptBack(1);
      await value(`document.getElementById("view-scroll").scrollTop = 0`);
      expect(await value(decision)).toEqual(opened);
      await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", ...rests });
      await value(FRAMES_PAST);
      await hand("path");
      await app.until(`document.querySelector("${NODES}")`, "the strip");
      await value(FRAMES_PAST);
      expect([await value(line), (await value<[number, boolean]>(decision))[1]]).toEqual([rests, false]);
      await leaveView();
      await heavy();
      await value(FRAMES_PAST);
      const read = await value<[number, boolean]>(decision);
      expect(read[1]).toBe(true);
      // The answers are kept back still, so what the view shows as the person comes back is what it kept.
      await leaveView();
      await openView(HEAVY);
      await value(FRAMES_PAST);
      expect([await value(decision), await value(`document.querySelectorAll("${NODES}").length`)]).toEqual([read, 2]);
    } finally {
      await app.cdp("Emulation.clearDeviceMetricsOverride", {});
      await inFront(true);
    }
    // What the person opened in the path stands too.
    await letGo();
    await openLong();
    await showEvery(16);
    await openView(SHORT);
    await openView(LONG);
    expect(await value(`document.querySelectorAll("${NODES}").length`)).toBe(16);
  });

  it("leaves a heavy decision nobody read whole in sight as a list changes what happens now, or brings it there at the next opening where the person points at what would move", async () => {
    // Behind another window nothing is read, so the decision stays unread.
    await inFront(false);
    try {
      await openView(HEAVY);
      await app.until(`document.querySelectorAll("${NODES}").length === 2`, "the steps");
      await quiet("readPath");
      const column = `document.getElementById("view-scroll")`;
      const whole = `(() => { const [box, first, last] = [${column}, document.querySelector("#view-detail [data-heavy] .what"), document.querySelector("#view-detail [data-heavy] .heavy")].map((each) => each.getBoundingClientRect()); return first.top >= box.top && last.bottom <= box.bottom; })()`;
      const line = `(({ x, y }) => ({ x: x + 4, y: y + 4 }))(document.querySelector("#view-detail .approval h3").getBoundingClientRect())`;
      // The column ends a little under the decision, at the top of what it scrolls: by more than its foot takes of it as the stage fails, and by less than the section of the approval line grows.
      const over = await value<number>(`(() => { ${column}.scrollTop = 0; return ${column}.getBoundingClientRect().bottom - document.querySelector("#view-detail [data-heavy] .heavy").getBoundingClientRect().bottom - 24; })()`);
      await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: Math.round((await value<number>("innerHeight")) - over), deviceScaleFactor: 0, mobile: false });
      for (const points of [false, true]) {
        await value(`${column}.scrollTop = 0`);
        const rests = await value<{ x: number; y: number }>(line);
        await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", ...(points ? rests : { x: 1, y: 1 }) });
        await value(FRAMES_PAST);
        expect(await value(whole), `the pointer on the line: ${String(points)}`).toBe(true);
        await stageIs(HEAVY, "failed");
        expect([await value(whole), points ? await value(line) : rests], `the pointer on the line: ${String(points)}`).toEqual([!points, rests]);
        if (!points) await stageIs(HEAVY, null);
      }
      await openView(HEAVY);
      await value(FRAMES_PAST);
      expect(await value(whole)).toBe(true);
    } finally {
      await value(`window.__late.hand(window.__late.lists)`);
      await app.cdp("Emulation.clearDeviceMetricsOverride", {});
      await inFront(true);
    }
    await leaveView();
  });

  it("shows no word that the whole line of a step lies over, so a heavy decision under it is not read, and a press there reaches nothing under it (S13)", async () => {
    await inFront(false);
    try {
      await openView(HEAVY);
      await app.until(`document.querySelectorAll("${NODES}").length === 2`, "the steps");
      await app.click(await node("Plan 1 phase"));
      await app.key(":focus", KEYS.Tab);
      const card = `document.querySelector("${STRIP} .path-whole")`;
      const under = `(() => { const card = ${card}.getBoundingClientRect(); return [document.querySelector("#view-detail [data-heavy] .what"), document.querySelector("#view-detail [data-heavy] .heavy"), document.querySelector("#view-detail [data-heavy] button")].map((each) => each.getBoundingClientRect()).map(({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2, covered: y >= card.top && y + height <= card.bottom })); })()`;
      const covered = await value<{ x: number; y: number; covered: boolean }[]>(under);
      expect(covered.map((each) => each.covered)).toEqual([true, true, true]);
      await countAnew();
      await inFront(true);
      const act = `window.dispatchEvent(new WheelEvent("wheel"))`;
      await value(`(${act}, new Promise((done) => setTimeout(done, ${String(3 * SHOWN_MS)})))`);
      expect(await sent("decisionsRead")).toEqual([]);
      // The press puts the line away, and the button that stood under it opens nothing.
      const { x, y } = covered[2]!;
      const press = async (clickCount: number): Promise<unknown> => {
        for (const type of ["mousePressed", "mouseReleased"]) await app.rawInput("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount });
        await value(FRAMES_PAST);
        return value(`[${card}.hidden, document.querySelectorAll("dialog[open]").length]`);
      };
      expect(await press(1)).toEqual([true, 0]);
      // Nor does the second press of a double press, which the person made before they saw the button. The keyboard's press does, and so does a press of its own, and a double press after that.
      expect(await press(2)).toEqual([true, 0]);
      const opened = `(() => { const open = [...document.querySelectorAll("dialog[open]")]; open.forEach((each) => each.close()); return open.length; })()`;
      await value(`document.querySelector("#view-detail [data-heavy] button").click()`);
      expect(await value(opened)).toBe(1);
      expect([await press(1), await value(opened)]).toEqual([[true, 1], 1]);
      expect([await press(2), await value(opened)]).toEqual([[true, 1], 1]);
      await app.until(`(${act}, window.__late.sent.some(({ type }) => type === "decisionsRead"))`, "the read of the decision in sight again");
    } finally {
      await inFront(true);
    }
  });

  it("leaves the column where the person reads as the view is drawn anew, the keyboard on a control under the strip (S10)", async () => {
    await openLong();
    await value(`(() => { const under = [...document.querySelectorAll("#view-detail > :not(.approval) button[data-keyboard]")].at(-1); under.scrollIntoView({ block: "center" }); under.focus({ preventScroll: true }); window.__late.under = under; })()`);
    await value(FRAMES_PAST);
    const stands = `[document.activeElement.dataset.keyboard, document.getElementById("view-scroll").scrollTop, Math.round(document.activeElement.getBoundingClientRect().top)]`;
    const read = await value<[string, number, number]>(stands);
    expect([read[0] !== undefined, read[1] > 0]).toEqual([true, true]);
    await anotherTitle();
    await value(FRAMES_PAST);
    expect([await value(stands), await value(`window.__late.under.isConnected`)]).toEqual([read, false]);
    await titleBack();
    // The page keeps one place of the column for every view.
    await value(`document.getElementById("view-scroll").scrollTop = 0`);
  });

  it("brings the sheet to the line a step stands at, with its record open, and leaves the keyboard on the step (S12)", async () => {
    await openLong();
    await app.click(await node("Review 3 1 problem"));
    await app.until(`!document.getElementById("back").hidden && document.querySelector("#back .stage .record-text")`, "the record of the third review");
    await app.until(atTop(`#back .stage:has(.record-text)`), "the line at the sheet's top");
    expect(await value(`document.querySelector("#back .record-text").textContent`)).toBe(scene(LONG).text("trail/rounds/round-3.md"));
    expect(await value(KEYBOARD)).toBe("Review 3 1 problem");
  });

  it("brings an earlier run of the tests, and an earlier inspection, to a line of its own and not to the newest of its kind (S12)", async () => {
    await openLong();
    await showEvery(16);
    const words = await nodes();
    /** Presses the step at `at` and waits until the sheet stands at the line that read `commit`, its record open. */
    const linesOf = async (at: number, commit: string): Promise<void> => {
      await app.click(`${NODES}:nth-child(${String(at)}) > .press`);
      const own = `[...document.querySelectorAll("#back .stage")].find((each) => each.textContent.includes("Read ${commit.slice(0, 7)}") && each.textContent.startsWith(${JSON.stringify(words[at - 1]!.includes("Tests") ? "Broad gate" : "Inspector")}))`;
      await app.until(`(() => { const line = ${own}; line?.toggleAttribute("data-own", true); return Boolean(line?.querySelector(".record-text")); })()`, `the record under the line that read ${commit}`);
      await app.until(atTop("#back [data-own]"), `the line that read ${commit} at the sheet's top`);
      await value(`document.querySelectorAll("#back [data-own]").forEach((each) => each.removeAttribute("data-own"))`);
    };
    const at = (says: string): number[] => words.flatMap((each, index) => (each.endsWith(says) ? [index + 1] : []));
    const [withheld, cleared] = read;
    expect([withheld!.gate, withheld!.inspection, cleared!.gate, cleared!.inspection].map((commit) => commit.slice(0, 7)).filter((commit, each, all) => all.indexOf(commit) === each)).toHaveLength(4);
    // The sheet holds more below each of the earlier two, so each comes to its very top.
    await linesOf(at("Tests passed")[0]!, withheld!.gate);
    await linesOf(at("Inspection withheld")[0]!, withheld!.inspection);
    await linesOf(at("Tests passed")[1]!, cleared!.gate);
    await linesOf(at("Inspection cleared")[0]!, cleared!.inspection);
    await linesOf(at("Inspection withheld")[0]!, withheld!.inspection);
  });

  it("opens the record of a step that has no line at the sheet's top, and gives the keyboard back to the step as it is hidden (S12)", async () => {
    await openLong();
    await showEvery(16);
    await app.click(await node(`${LONG_ASKS} On hover`));
    await app.until(`document.querySelector("#back > .step-record .record-text")`, "the record of the question");
    expect(await value(`[document.querySelector("#back .step-record h3").textContent, document.querySelector("#back .step-record .record-text").textContent, document.getElementById("back").scrollTop, document.getElementById("back").querySelector("section, div") !== null]`)).toEqual([LONG_ASKS, scene(LONG).text("frame/questions.md"), 0, true]);
    expect(await value(KEYBOARD)).toBe(`${LONG_ASKS} On hover`);
    await app.click("#back .step-record button");
    await app.until(`document.querySelector("#back .step-record") === null`, "the record hidden");
    expect(await value(KEYBOARD)).toBe(`${LONG_ASKS} On hover`);
  });

  it("reaches each step with Tab, with the step's whole line shown over what follows, so nothing moves (S13)", async () => {
    await openView(SHORT);
    await app.until(nodesAre(["Plan 1 phase", "Show the total? no answer yet", "Phase 1"]), "the steps of the short path");
    await app.click(await node("Plan 1 phase"));
    const boxes = `JSON.stringify([...document.querySelectorAll("#view-detail section, #view-detail .path-node")].map((each) => { const { x, y, width, height } = each.getBoundingClientRect(); return [x, y, width, height]; }))`;
    const before = await value<string>(boxes);
    const reached: unknown[] = [];
    for (let each = 0; each < 2; each++) {
      await app.key(":focus", KEYS.Tab);
      reached.push(await value(`[${KEYBOARD}, document.querySelector("${STRIP} .path-whole").hidden, document.querySelector("${STRIP} .path-whole").textContent === document.activeElement.title]`));
    }
    expect(reached).toEqual([["Show the total? no answer yet", false, true], ["Phase 1", false, true]]);
    expect(await value(boxes)).toBe(before);
    // Nor does anything move under a pointer.
    const { x, y } = await value<{ x: number; y: number }>(`(() => { const box = document.querySelector("${NODES} > .press").getBoundingClientRect(); return { x: box.x + 5, y: box.y + 5 }; })()`);
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
    await app.until(`document.querySelector("${NODES} > .press").matches(":hover")`, "the pointer over the first step");
    expect(await value(boxes)).toBe(before);
  });

  it("keeps its steps as they were until the path of a moved branch comes, and a press meanwhile opens the step it shows (S10)", async () => {
    await openLong();
    await keep("path");
    await countAnew();
    scene(LONG).review(5);
    await keptBack(1);
    // The steps stand as they were, and what happens now is already of the head the branch is at.
    await app.until(nodesAre([...SHORT_FORM, LAPSED]), "the strip as it was, with what happens now");
    expect(await value(`getComputedStyle([...document.querySelectorAll("${NODES}")].at(-1).querySelector(".line")).d !== "none"`), "the mark of a lapsed inspection").toBe(true);
    await app.click(await node("Review 3 1 problem"));
    await app.until(`document.querySelector("#back .stage .record-text")`, "the record of the third review");
    expect(await value(`document.querySelector("#back .record-text").textContent`)).toBe(scene(LONG).text("trail/rounds/round-3.md"));
    // The record's text came at the head the branch is at now. A second move while the read is under way asks for nothing more until its answer.
    expect(await sent("readPath")).toHaveLength(1);
    scene(LONG).review(6);
    await app.until(`window.__late.lists?.includes(${JSON.stringify(git(join(made.root, LONG.records), "rev-parse", "HEAD").trim())})`, "the lists that name the new head");
    await value(FRAMES_PAST);
    expect(await sent("readPath")).toHaveLength(1);
    await hand("path");
    await keptBack(1);
    expect(await sent("readPath")).toHaveLength(2);
    // The answer for the head the branch has left is drawn, since it is newer than what stood, and the one for the head it is at follows.
    await app.until(nodesAre(MOVED_ONCE), "the path at the head the branch has left");
    await hand("path");
    await app.until(nodesAre(MOVED), "the path at the head the branch is at");
    // A list that changes neither the head nor the records asks for nothing and draws nothing: the nodes are the same elements.
    await value(`document.querySelector("${NODES} > .press").focus()`);
    await value(`window.__late.left = 0; window.__late.stood = document.activeElement; document.activeElement.addEventListener("blur", () => (window.__late.left += 1))`);
    await anotherTitle();
    expect(await value(`[document.activeElement === window.__late.stood, window.__late.left]`)).toEqual([true, 0]);
    expect(await sent("readPath")).toHaveLength(2);
    await titleBack();
    // The step that has the keyboard goes into a group as the path grows, and the keyboard goes with it.
    await letGo();
    await app.click(await node("Review 3 1 problem"));
    for (const number of [7, 8]) scene(LONG).review(number);
    await app.until(`[...document.querySelectorAll("${NODES}")].at(-2).textContent === "Review 8 no problem"`, "the eighth review");
    expect(await value(KEYBOARD)).toBe("Reviews 3–4 1 problem");
  });

  it("says why no record is read where the folder and the branch are gone, and takes the daemon's next answer after a refusal (S33)", async () => {
    await openView(GONE);
    await app.until(`document.querySelector("${STRIP} .path-instead")`, "the sentence in place of the path");
    expect(await value(`[document.querySelector("${STRIP} .path-instead").textContent, document.querySelectorAll("${STRIP} .path-node").length]`)).toEqual([`Owlery has no records to read for this work item, since it cannot read the head of the branch owlery/${GONE.records}.`, 0]);
    await leaveView();
    await keep("path");
    git(join(made.root, SHORT.records), "commit", "--quiet", "--allow-empty", "-m", "chore: move the head");
    await app.click(`#repositories button[data-work-item="${String(SHORT.id)}"]`);
    await keptBack(1);
    await refuse("path", "git failed: no such object");
    await app.until(`document.querySelector("${STRIP} .path-instead")?.textContent === "git failed: no such object"`, "the refusal");
    await openView(SHORT);
    await keptBack(1);
    // The answer brings the phases of the plan, so the crafter's place is drawn anew, and the keyboard on it stays there.
    const crafter = `document.querySelector('#view-detail .approval [data-keyboard="stages ${String(SHORT.id)} crafter"]')`;
    await value(`${crafter}.focus()`);
    expect(await value(`${crafter}.querySelector(".note").textContent`)).not.toBe("1 phase");
    await hand("path");
    await app.until(nodesAre(["Plan 1 phase", "Show the total? no answer yet", "Phase 1"]), "the path after it");
    await app.until(`${crafter}.querySelector(".note").textContent === "1 phase"`, "the phases counted");
    expect(await value(`document.activeElement === ${crafter}`)).toBe(true);
    await letGo();
  });

  it("draws the path of an archived work item in its preview while the branch stands and says that no record is left once it is gone, and draws nothing for a work item that has no record yet (S8)", async () => {
    await openView(SHORT);
    await app.until(`document.querySelector("${NODES}")`, "the strip of another work item");
    await leaveView();
    await keep("path");
    await openView(EMPTY);
    await keptBack(1);
    await hand("path");
    await value(FRAMES_PAST);
    expect(await value(`document.querySelector("${STRIP}").hidden`)).toBe(true);
    await app.until(`document.querySelectorAll("#view-detail .approval .place .note").length === 4`, "the four places");
    await letGo();
    expect(await value(`[...document.querySelectorAll("#view-detail .approval .place .note")].map((each) => each.textContent)`)).toEqual(["Skipped", "Not started", "Not started", "Not started"]);
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`[...document.querySelectorAll('[role="menuitem"]')].some((each) => each.textContent === "Show archived work items" && each.toggleAttribute("data-case-item", true))`, "the repository's menu");
    await app.click("[data-case-item]");
    await app.until(`!document.getElementById("archived-screen").hidden && document.querySelector("#archived-preview-detail .path-node")`, "the strip of the archived work item");
    expect(await nodes("#archived-preview-detail .approval .path-strip > .path-nodes > .path-node")).toEqual(["finished Plan 1 phase", "finished Phase 1"]);
    await app.click(`#archived-lines button[data-work-item="${String(ARCHIVED_GONE.id)}"]`);
    await app.until(`document.querySelector("#archived-preview-detail .path-instead")?.textContent === "Owlery has no records to read for this work item, since it cannot read the head of the branch owlery/${ARCHIVED_GONE.records}."`, "why nothing is read of the one whose branch is gone");
    // The lists say nothing of an archived work item's branch, so where the person comes back the path stands as it was kept and is asked for again.
    git(made.repo, "branch", "--quiet", "-D", `owlery/${ARCHIVED.records}`);
    await quiet("readPath");
    await countAnew();
    await keep("error");
    await app.click(`#archived-lines button[data-work-item="${String(ARCHIVED.id)}"]`);
    await answerKept("readPath");
    expect(await nodes("#archived-preview-detail .approval .path-strip > .path-nodes > .path-node")).toEqual(["finished Plan 1 phase", "finished Phase 1"]);
    await letGo();
    await app.until(`document.querySelector("#archived-preview-detail .path-instead")?.textContent.endsWith("owlery/${ARCHIVED.records}.")`, "why nothing is read any more of the one whose branch went since");
  });

  it("stands away with no error where the daemon is of an earlier build, which knows no such request (S24)", async () => {
    await leaveView();
    await keep("path");
    await app.click(`#repositories button[data-work-item="${String(KOREAN.id)}"]`);
    await app.until(viewOf(KOREAN.title), "the view of a path not read before");
    await keptBack(1);
    const said = await value(`document.getElementById("status").textContent`);
    await value(`window.__late.hand(JSON.stringify({ type: "error", requestId: JSON.parse(window.__late.take("path")).requestId, message: "This daemon does not know the request readPath.", unknown: true }))`);
    await value(FRAMES_PAST);
    expect(await value(`[document.querySelector("${STRIP}").hidden, document.querySelectorAll("#view-detail .approval .place").length, document.body.textContent.includes("does not know the request"), document.getElementById("status").textContent]`)).toEqual([true, 4, false, said]);
  });

  it("stands in a list's preview as marks that open nothing, and asks for the path of the line the person stops at alone", async () => {
    const PREVIEW = "#inbox-preview-detail .approval .path-strip";
    // The strip of the inbox knows no path on the way to the first line, so each other line's is asked for below.
    await keep("path");
    await app.click("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden`, "the inbox");
    const at = (id: number): string => `document.activeElement.dataset.workItem === "${String(id)}"`;
    await value(`document.querySelector("#inbox-lines button.selected").focus()`);
    const lines = await value<number[]>(`[...document.querySelectorAll("#inbox-lines button[data-work-item]")].map((each) => Number(each.dataset.workItem))`);
    for (let each = 0; each < lines.length; each++) await app.key(":focus", K);
    await app.until(at(lines[0]!), "the first line");
    await letGo();
    await app.until(`document.querySelector("${PREVIEW} .path-node")`, "the strip in the preview");
    expect(await value(`[document.querySelectorAll("${PREVIEW} button").length, ...[document.querySelector("${PREVIEW} .face")].flatMap((each) => [each.getAttribute("role"), each.getAttribute("aria-label") === each.title && each.title !== ""])]`)).toEqual([0, "img", true]);
    expect(lines[0]).toBe(LONG.id);
    expect((await nodes(`${PREVIEW} > .path-nodes > .path-node`)).slice(0, 2)).toEqual(["finished Plan 4 phases", "stack Phases 1–4"]);
    // The strip kept the first line's path from the start of the app and read it again, since the branch moved. While that read is under way the keys below ask for nothing.
    await quiet("readPath");
    await keep("path");
    await countAnew();
    for (const id of lines.slice(1)) {
      await app.key(":focus", J);
      await app.until(at(id), "the next line");
    }
    await keptBack(1);
    // The answer for a line the person has left says nothing of the one they stopped at.
    await hand("path");
    await keptBack(1);
    expect(await value(`document.querySelector("${PREVIEW}")?.hidden ?? true`)).toBe(true);
    expect((await sent<{ workItemId: number }>("readPath")).map(({ workItemId }) => workItemId)).toEqual([lines[1], lines.at(-1)]);
    await hand("path");
    // A line the person comes back to shows its path with the preview, before any answer, so nothing below it moves.
    await countAnew();
    for (let each = 1; each < lines.length; each++) await app.key(":focus", K);
    await app.until(at(lines[0]!), "the first line again");
    expect((await nodes(`${PREVIEW} > .path-nodes > .path-node`)).slice(0, 2)).toEqual(["finished Plan 4 phases", "stack Phases 1–4"]);
    expect((await sent<{ workItemId: number }>("readPath")).map(({ workItemId }) => workItemId)).not.toContain(lines[0]);
  });

  it("comes in late with what the person points at or has the keyboard on where it was, and moves nothing above it otherwise, in a view and in a list's preview", async () => {
    /** The column, the first line of the approval line's section, and the first part under it. */
    const parts = (preview: boolean): [string, string, string] => (preview ? ["#inbox-preview .preview-body", "#inbox-preview-detail .approval h3", "#inbox-preview-detail .approval + *"] : ["#view-scroll", "#view-detail .approval h3", "#view-detail .approval + *"]);
    const wait = async (preview: boolean): Promise<void> => {
      await leaveView();
      await keep("path");
      if (!preview) return app.click(`#repositories button[data-work-item="${String(KOREAN.id)}"]`).then(() => app.until(viewOf(KOREAN.title), "the view"));
      await app.click("#nav-inbox");
      await app.until(`!document.getElementById("inbox-screen").hidden`, "the inbox");
      // A press on a line opens its view, so the keyboard goes to the line, from the first one each time, since a line that stays selected asks for nothing.
      await value(`document.querySelector("#inbox-lines button.selected").focus()`);
      const lines = await value<number[]>(`[...document.querySelectorAll("#inbox-lines button[data-work-item]")].map((each) => Number(each.dataset.workItem))`);
      for (const _ of lines) await app.key(":focus", K);
      for (let each = 0; each < lines.indexOf(KOREAN.id); each++) await app.key(":focus", J);
      await app.until(`document.getElementById("inbox-preview-title").textContent === ${JSON.stringify(KOREAN.title)}`, "the preview");
    };
    /** Opens the work item with its path kept back, does `first` in a column scrolled by `by`, or to its end, and answers which of the two parts stood still, within a pixel, as an answer brought the strip in and the other moved by its height. A refusal is an answer no strip keeps, so each opening is a first one. */
    const moved = async (by: number | "end", first: "nothing" | "points above" | "points under" | "keyboard under", preview = false): Promise<unknown> => {
      await wait(preview);
      const [column, above, under] = parts(preview);
      // One read is under way at a time, and the inbox asks for the line it opens at first.
      await answerKept("readPath");
      if ((await sent<{ workItemId: number }>("readPath")).at(-1)?.workItemId !== KOREAN.id) {
        await refuse("path", "The records did not read.");
        await answerKept("readPath");
      }
      await value(`(() => { const column = document.querySelector("${column}"); column.scrollTop = ${by === "end" ? "column.scrollHeight" : String(by)}; })()`);
      await value(FRAMES_PAST);
      const at = await value<{ x: number; y: number }>(`(() => { const { x, y, width } = document.querySelector("${first === "points above" ? above : under}").getBoundingClientRect(); return { x: x + width / 2, y: y + 4 }; })()`);
      await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", ...(first.startsWith("points") ? at : { x: 1, y: 1 }) });
      if (first === "keyboard under") await value(`document.querySelector("${under} button").focus({ preventScroll: true })`);
      await value(FRAMES_PAST);
      const stands = `[document.querySelector("${above}").getBoundingClientRect().top, document.querySelector("${under}").getBoundingClientRect().top]`;
      const before = await value<[number, number]>(stands);
      await refuse("path", "The records did not read.");
      const strip = `document.querySelector("${column} .path-strip")`;
      await app.until(`${strip}?.querySelector(".path-instead") != null`, "the strip");
      await value(FRAMES_PAST);
      const [up, down] = (await value<[number, number]>(stands)).map((each, part) => each - before[part]!) as [number, number];
      const height = await value<number>(`${strip}.getBoundingClientRect().height`);
      const near = (one: number, other: number): boolean => Math.abs(one - other) < 1;
      if (height > 20 && near(up, 0) && near(down, height)) return "above";
      return height > 20 && near(down, 0) && near(up, -height) ? "under" : { up, down, height };
    };
    try {
      const tall = (height: number): Promise<unknown> => app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height, deviceScaleFactor: 0, mobile: false });
      for (const preview of [false, true]) {
        // Low enough that the column scrolls, with what follows the strip in sight at its top.
        await tall(preview ? 340 : 760);
        expect([await moved(0, "nothing", preview), await moved(20, "nothing", preview)], `a preview: ${String(preview)}`).toEqual(["above", "above"]);
        expect([await moved(0, "points under", preview), await moved(20, "points above", preview)], `a preview: ${String(preview)}`).toEqual(["under", "above"]);
        // At the column's end the strip comes in at its first lines.
        await tall(preview ? 220 : 560);
        expect([await moved("end", "nothing", preview), await moved(20, "nothing", preview)], `a preview: ${String(preview)}`).toEqual(["above", "above"]);
      }
      // The keyboard on a control under the foot holds nothing the person sees.
      await tall(560);
      expect(await moved(0, "keyboard under")).toBe("above");
      await tall(760);
      expect(await moved(0, "keyboard under")).toBe("under");
    } finally {
      await app.cdp("Emulation.clearDeviceMetricsOverride", {});
    }
  });

  it("stays with what the person reads under it where that was, as a list changes what happens now and what the approval line says, in a view and in a list's preview", async () => {
    await leaveView();
    try {
      // The preview keeps the path of what it shows, and a later case opens the short one there for the first time.
      for (const [preview, shown] of [[false, SHORT], [true, HEAVY]] as const) {
        const [column, holder] = preview ? ["#inbox-preview .preview-body", "#inbox-preview-detail"] : ["#view-scroll", "#view-detail"];
        await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: preview ? 340 : 760, deviceScaleFactor: 0, mobile: false });
        if (preview) {
          await app.click("#nav-inbox");
          await value(`document.querySelector('#inbox-lines button[data-work-item="${String(shown.id)}"]').focus({ preventScroll: true })`);
          await app.until(`document.getElementById("inbox-preview-title").textContent === ${JSON.stringify(shown.title)}`, "the preview");
        } else await openView(shown);
        await app.until(`document.querySelectorAll("${holder} .path-node").length >= 2`, "the steps");
        await quiet("readPath");
        const under = `document.querySelector("${holder} > .approval").nextElementSibling`;
        for (const by of ["the pointer", "the keyboard", "nothing"]) {
          const told = `a preview: ${String(preview)}, ${by}`;
          // The preview holds no control under its strip.
          if (preview && by === "the keyboard") continue;
          await value(`document.activeElement?.blur()`);
          await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 });
          await value(`document.querySelector("${column}").scrollTop = ${by === "nothing" ? "20" : "0"}`);
          await value(FRAMES_PAST);
          if (by === "the pointer") await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", ...(await value<{ x: number; y: number }>(`(({ x, y }) => ({ x: x + 12, y: y + 8 }))(${under}.getBoundingClientRect())`)) });
          if (by === "the keyboard") await value(`document.querySelector("${holder} > .approval ~ * button").focus({ preventScroll: true })`);
          await value(FRAMES_PAST);
          const stood = await value<number>(`${under}.getBoundingClientRect().top`);
          const heights: number[] = [];
          for (const state of ["working", "failed", null] as const) {
            await stageIs(shown, state, holder);
            heights.push(await value<number>(`document.querySelector("${holder} > .approval").getBoundingClientRect().height`));
            expect(Math.abs((await value<number>(`${under}.getBoundingClientRect().top`)) - stood), `${told}, a stage ${String(state)}`).toBeLessThan(1);
          }
          // The line of the failure makes the section the longest, and it goes again. In a view the stage at work took a row of the strip before.
          expect([heights[1]! > heights[0]!, preview || heights[0]! > heights[2]!], told).toEqual([true, true]);
        }
      }
    } finally {
      await value(`window.__late.hand(window.__late.lists)`);
      await app.cdp("Emulation.clearDeviceMetricsOverride", {});
    }
    await leaveView();
  });

  it("holds the place of the approval line that the person points at or has the keyboard on, in a scrolled column, where the answer has that line count its phases", async () => {
    const crafter = `document.querySelector('#view-detail .approval [data-keyboard="stages ${String(SHORT.id)} crafter"]')`;
    const note = `${crafter}?.querySelector(".note").textContent`;
    const stands = `[${crafter}.getBoundingClientRect().top, document.getElementById("view-scroll").scrollTop]`;
    try {
      await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 760, deviceScaleFactor: 0, mobile: false });
      for (const by of ["the pointer", "the keyboard"]) {
        // No strip keeps a refusal, so the next opening asks for the path again and the place counts commits until then.
        await leaveView();
        await moveShort();
        await keep("path");
        await openView(SHORT);
        await answerKept("readPath");
        await refuse("path", "The records did not read.");
        await app.until(`document.querySelector("${STRIP} .path-instead") !== null && ${note} !== "1 phase"`, "the refusal, with no phase counted");
        await openView(SHORT);
        await answerKept("readPath");
        await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 });
        await value(`document.getElementById("view-scroll").scrollTop = 20`);
        await value(FRAMES_PAST);
        if (by === "the keyboard") await value(`${crafter}.focus({ preventScroll: true })`);
        else await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", ...(await value<{ x: number; y: number }>(`(({ x, y }) => ({ x: x + 8, y: y + 8 }))(${crafter}.getBoundingClientRect())`)) });
        await value(FRAMES_PAST);
        const before = await value<[number, number]>(stands);
        expect([before[1], before[0] < (await value<number>(`document.getElementById("view-scroll").getBoundingClientRect().bottom`))], by).toEqual([20, true]);
        await hand("path");
        await app.until(`${note} === "1 phase"`, "the phases counted");
        await value(FRAMES_PAST);
        expect(await value(stands), by).toEqual(before);
      }
      // A view left open asks for its path as the branch moves next.
      await leaveView();
    } finally {
      await app.cdp("Emulation.clearDeviceMetricsOverride", {});
    }
  });

  it("leaves the column where it stood as one work item after the other is opened, in a view and in a list's preview, with the pointer lying in it by chance too", async () => {
    const PREVIEW = "#inbox-preview .preview-body";
    /** Opens a work item with no act of the pointer or of the wheel. */
    const open = async ({ id, title }: { id: number; title: string }, preview: boolean): Promise<void> => {
      if (!preview) return value(`document.querySelector('#repositories button[data-work-item="${String(id)}"]').click()`).then(() => app.until(viewOf(title), `the view of ${title}`));
      await value(`document.querySelector('#inbox-lines button[data-work-item="${String(id)}"]').focus({ preventScroll: true })`);
      await app.until(`document.getElementById("inbox-preview-title").textContent === ${JSON.stringify(title)}`, `the preview of ${title}`);
    };
    /** Opens work items in turn whose paths come late, each a first time, since no strip keeps a refusal, and answers where the column stood under each, and whether what follows the strip stood in sight. */
    const openings = async (preview: boolean): Promise<unknown[]> => {
      const [column, part] = preview ? [PREVIEW, "#inbox-preview-detail"] : ["#view-scroll", "#view-detail"];
      const stood: unknown[] = [];
      for (const [at, each] of [SHORT, KOREAN, SHORT, KOREAN].entries()) {
        await keep("path");
        await open(each, preview);
        await answerKept("readPath");
        if (at === 0) await value(`document.querySelector("${column}").scrollTop = 10`);
        await value(FRAMES_PAST);
        const seen = await value(`document.querySelector("${part} .approval + *").getBoundingClientRect().top < document.querySelector("${column}").getBoundingClientRect().bottom`);
        await refuse("path", "The records did not read.");
        await app.until(`document.querySelector("${part} .path-instead")`, "the strip");
        await value(FRAMES_PAST);
        stood.push([seen, await value(`document.querySelector("${column}").scrollTop`)]);
      }
      return stood;
    };
    const still = Array.from({ length: 4 }, () => [true, 10]);
    const rest = (x: number, y: number): Promise<unknown> => app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
    try {
      // The strips know the path of the first one, and ask for it again where its branch moved.
      await moveShort();
      for (const preview of [false, true]) {
        await leaveView();
        await rest(1, 1);
        await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: preview ? 340 : 760, deviceScaleFactor: 0, mobile: false });
        if (preview) await app.click("#nav-inbox");
        expect(await openings(preview), `a preview: ${String(preview)}`).toEqual(still);
        // The pointer lay on what follows the strip before the next work item opened, and nobody moved it since.
        const at = await value<{ x: number; y: number }>(`(({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2 }))(document.querySelector("${preview ? "#inbox-preview-detail" : "#view-detail"} .approval + *").getBoundingClientRect())`);
        await rest(at.x, at.y);
        expect(await openings(preview), `a preview: ${String(preview)}, the pointer in it`).toEqual(still);
      }
      // Nor does a work item whose path the strip kept take the place from the one before it.
      await letGo();
      await rest(1, 1);
      await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 820, deviceScaleFactor: 0, mobile: false });
      const [column, next] = [`document.getElementById("view-scroll")`, `document.querySelector("#view-detail > .approval").nextElementSibling.getBoundingClientRect().top`];
      const tops: number[] = [];
      for (const each of [KOREAN, SHORT]) {
        await openView(each);
        await app.until(`document.querySelector("${NODES}")`, "the strip");
        await quiet("readPath");
        await value(`${column}.scrollTop = 10`);
        tops.push(await value<number>(next));
      }
      for (const [at, each] of [KOREAN, SHORT].entries()) {
        await open(each, false);
        await value(FRAMES_PAST);
        expect(await value(`[${column}.scrollTop, ${next}]`), each.title).toEqual([10, tops[at]]);
      }
      // What follows the strip stands in sight in both, and lower in one than in the other.
      expect([Math.max(...tops) < (await value<number>(`${column}.getBoundingClientRect().bottom`)), tops[0] === tops[1]], tops.join(", ")).toEqual([true, false]);
      // A path the strip kept stands with the view, and the answer that makes it longer is the opening's too.
      await letGo();
      await rest(1, 1);
      await app.cdp("Emulation.setDeviceMetricsOverride", { width: 900, height: 900, deviceScaleFactor: 0, mobile: false });
      await openView(SHORT);
      await app.until(`document.querySelector("${NODES}")`, "the strip");
      await openView(GONE);
      await moveShort(() => [1, 2, 3].forEach((number) => scene(SHORT).review(number)));
      await keep("path");
      await open(SHORT, false);
      await answerKept("readPath");
      await value(`document.getElementById("view-scroll").scrollTop = 10`);
      await value(FRAMES_PAST);
      // Nor does a list that comes before that answer.
      const section = `document.querySelector("#view-detail > .approval").getBoundingClientRect().height`;
      const low = await value<number>(section);
      await stageIs(SHORT, "failed");
      expect([(await value<number>(section)) > low, await value(`document.getElementById("view-scroll").scrollTop`)]).toEqual([true, 10]);
      await stageIs(SHORT, null);
      const height = `document.querySelector("${STRIP}").getBoundingClientRect().height`;
      const before = await value<number>(height);
      await hand("path");
      await app.until(`[...document.querySelectorAll("${NODES}")].at(-1)?.textContent.startsWith("Review 3 ")`, "the three reviews");
      await value(FRAMES_PAST);
      expect([(await value<number>(height)) - before > 20, await value(`document.getElementById("view-scroll").scrollTop`)]).toEqual([true, 10]);
    } finally {
      await app.cdp("Emulation.clearDeviceMetricsOverride", {});
    }
  });

  it("grows with what follows it where it was in a scrolled column, with the step under the pointer where the pointer rests on one, and with what stands above it still at the column's top", async () => {
    const FIRST = `document.querySelector("${NODES} > .press")`;
    const stands = `[${FIRST}.getBoundingClientRect().top, document.querySelector("#view-detail .approval + *").getBoundingClientRect().top, document.querySelector("${STRIP}").getBoundingClientRect().height]`;
    /** How far the first step and what follows the strip move, and whether the strip grew, as three more reviews come. */
    const grown = async (from: number): Promise<{ first: number; under: number; grew: boolean }> => {
      await value(FRAMES_PAST);
      const before = await value<number[]>(stands);
      for (const number of [from, from + 1, from + 2]) scene(KOREAN).review(number);
      await app.until(`[...document.querySelectorAll("${NODES}")].at(-1)?.textContent.startsWith("Review ${String(from + 2)} ")`, "the last of the three reviews");
      await value(FRAMES_PAST);
      const [first, under, grew] = (await value<number[]>(stands)).map((each, part) => each - before[part]!) as [number, number, number];
      return { first, under, grew: grew > 20 };
    };
    try {
      await openView(KOREAN);
      await app.until(`document.querySelector("${NODES}")`, "the strip");
      // The view is opened again while the read of another work item's path is under way, and its own path is the newest, so nothing of its opening is waited for.
      await moveShort();
      await keep("path");
      for (const { id, title } of [SHORT, KOREAN]) {
        await app.click(`#repositories button[data-work-item="${String(id)}"]`);
        await app.until(viewOf(title), `the view of ${title}`);
        await answerKept("readPath");
      }
      await letGo();
      await quiet("readPath");
      // A window this narrow gives each of the steps a line.
      await app.cdp("Emulation.setDeviceMetricsOverride", { width: 900, height: 900, deviceScaleFactor: 0, mobile: false });
      await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 });
      await value(`document.getElementById("view-scroll").scrollTop = 20`);
      const follows = await grown(1);
      const at = await value<{ x: number; y: number }>(`(({ x, y }) => ({ x: x + 8, y: y + 8 }))(${FIRST}.getBoundingClientRect())`);
      await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", ...at });
      const rests = await grown(4);
      await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 });
      await value(`document.getElementById("view-scroll").scrollTop = 0`);
      const top = await grown(7);
      expect([follows.grew, Math.abs(follows.under) < 1, rests.grew, Math.abs(rests.first) < 1, top.grew, Math.abs(top.first) < 1]).toEqual([true, true, true, true, true, true]);
    } finally {
      await app.cdp("Emulation.clearDeviceMetricsOverride", {});
    }
  });

  it("holds within its column in every theme and in each appearance, at a narrow window, at text of 200 %, and with Korean words", async () => {
    const choose = (control: "theme" | "appearance", choice: string): Promise<unknown> =>
      value(`(() => { const choices = document.getElementById(${JSON.stringify(control)}); choices.value = ${JSON.stringify(choice)}; choices.dispatchEvent(new Event("change", { bubbles: true })); })()`);
    /** Each part of the strip that stands past its column, over the part before it, or with words cut. */
    const wrong = `(() => {
      const strip = document.querySelector("${STRIP}");
      const box = (each) => each.getBoundingClientRect();
      const faces = [...strip.querySelectorAll(".path-node > .press")];
      const past = [strip, ...strip.querySelectorAll(".path-node, .press, .path-says, .path-every")].filter((each) => box(each).right > box(strip).right + 0.5 || (each !== strip && box(each).left < box(strip).left - 24.5));
      const over = faces.filter((each, at) => faces.slice(0, at).some((other) => { const [a, b] = [box(each), box(other)]; return a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5; }));
      const short = faces.filter((each) => each.querySelector(".path-says").scrollHeight > each.querySelector(".path-says").clientHeight + 1);
      const small = faces.filter((each) => box(each).height < 24);
      return [["past", past], ["over", over], ["cut", short], ["small", small]].flatMap(([what, found]) => found.map((each) => what + ": " + each.textContent)).concat(strip.scrollWidth > strip.clientWidth + 24 ? ["scrolls"] : []);
    })()`;
    const found: string[] = [];
    try {
      for (const each of [LONG, KOREAN]) {
        await openView(each);
        await app.until(`document.querySelector("${NODES}")`, `the strip of ${each.title}`);
        if (each === LONG) await showEvery(21);
        for (const width of [1440, 900, 720]) {
          await app.cdp("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: width === 720 ? 2 : 1, mobile: false });
          for (const theme of THEMES) {
            for (const appearance of APPEARANCES) {
              await choose("theme", theme);
              await choose("appearance", appearance);
              await app.until(`document.documentElement.dataset.theme === ${JSON.stringify(theme)} && document.documentElement.dataset.appearance === ${JSON.stringify(appearance)} && innerWidth === ${String(width)}`, `the window in ${theme}, ${appearance}, ${String(width)} wide`);
              await value(FRAMES_PAST);
              found.push(...(await value<string[]>(wrong)).map((what) => `${theme} ${appearance} ${String(width)}: ${what}`));
            }
          }
        }
      }
    } finally {
      await app.cdp("Emulation.clearDeviceMetricsOverride", {});
    }
    expect(found).toEqual([]);
  });
});
