// layer: logic
// The cases of the screenshot command's own functions (./screenshots.ts),
// which start no app and no process: the themes a run is asked for, the file of each view,
// the cases a run draws them in with their limits, the run's folder, a PNG
// file's size, the pane a work item's events go to, the order of the scene's
// work items and its refused workflow file (./screenshots-scene.ts), and how a
// view brings an answer the daemon keeps for a minute to the front
// (./screenshots-kept.ts), over the daemon's own keeper on a clock the case
// moves, and when a view stands at rest (./screenshots-rest.ts), over a page
// whose frames the case draws. The run
// itself is ./screenshots.test.ts, and these cases are skipped where
// `OWLERY_SCREENSHOTS` is `1`, as `pnpm run screenshots` sets it.
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { GitHubAnswers, KEPT_MS } from "../src/daemon/github-answers";
import { THEMES } from "../src/shared/appearance";
import { isModelChoice } from "../src/shared/stage-models";
import { createdPane, drawingCases, drawingLimit, LAST_VIEWS, pngSize, runFolder, shots, themesAsked } from "./screenshots";
import { askedUntilKept } from "./screenshots-kept";
import { atRest, PANES_PRINTED, sayingWhatStood, takenAtRest } from "./screenshots-rest";
import { REFUSED_MODEL, refusedWorkflowText, RUN, STORED, WORK_ITEMS } from "./screenshots-scene";

/** A view's requests to the daemon's keeper of GitHub's answers, on a clock the case moves: each request is counted, and `after` moves the clock once a request is answered. */
function kept(after = 0) {
  let now = 1_000_000;
  let requests = 0;
  const answers = new GitHubAnswers<string>(() => now);
  const ask = async () => {
    requests++;
    const { kept: isKept, at } = await answers.answer("review", () => Promise.resolve("3 repositories"));
    now += after;
    return { says: `the answer of ${String(at)}`, refused: false, kept: isKept };
  };
  return { ask, move: (ms: number) => (now += ms), requests: () => requests, earlier: () => answers.answer("review", () => Promise.resolve("3 repositories")) };
}

/** A motion of the page, as `Document#getAnimations` gives one: a transition of `property` on the element `id`, which ends at `endTime`. */
const motion = (property: string, id: string, playState: string, endTime: number) => ({ transitionProperty: property, playState, effect: { target: { id }, getComputedTiming: () => ({ endTime }) } });

/** A page that draws a frame for each one asked of it, 16 ms after the last: `at` gives the motions it holds once that many frames are drawn, and `bars` how many terminals on screen show their scrollbar then. `drawn` counts its frames. Once `last` frames are drawn, `held` timers run out before the next one comes, and where `held` is not given no frame comes any more. A timer moves the clock by its time. */
function page(at: (frames: number) => ReturnType<typeof motion>[], bars: (frames: number) => number = () => 0, last = Infinity, held = Infinity) {
  let frames = 0;
  let ranOut = 0;
  let waited = 0;
  const withheld = (): boolean => frames >= last && ranOut < held;
  const world = {
    document: { getAnimations: () => at(frames), querySelectorAll: (selector: string) => (selector === ".xterm-scrollable-element > .scrollbar.visible" ? [...Array.from({ length: bars(frames) }, () => ({ getClientRects: () => [{}] })), { getClientRects: () => [] }] : []) },
    setTimeout: (callback: () => void, ms: number) => {
      if (withheld())
        queueMicrotask(() => {
          ranOut++;
          waited += ms;
          callback();
        });
      return ms;
    },
    clearTimeout: () => undefined,
    requestAnimationFrame: (callback: () => void) => {
      if (withheld()) return;
      queueMicrotask(() => {
        frames++;
        callback();
      });
    },
    performance: { now: () => frames * 16 + waited },
  };
  return { rests: (ms?: number) => runInNewContext(atRest(ms), world) as Promise<string>, drawn: () => frames };
}

describe.skipIf(RUN)("the screenshot command, without the app", () => {
  it("captures the theme a first run opens in where no theme is asked for", () => {
    expect(themesAsked(undefined)).toEqual(["night-watch"]);
    expect(themesAsked("")).toEqual(["night-watch"]);
  });

  it("captures every theme where it is asked for all, and a named theme beside the first run's, in the themes' own order", () => {
    expect(themesAsked("all")).toEqual(["night-watch", "register", "desk"]);
    expect(themesAsked("desk")).toEqual(["night-watch", "desk"]);
    expect(themesAsked("desk, register")).toEqual(["night-watch", "register", "desk"]);
    expect(themesAsked("night-watch")).toEqual(["night-watch"]);
  });

  it("stands the stored work items first among the run's work items, in their order, so their ids count from 1", () => {
    expect(WORK_ITEMS.slice(0, STORED.length).map(({ title }) => title)).toEqual(STORED);
  });

  it("commits, for the view workflow-edit, a workflow file one of whose stages names a model the loaders refuse, on a line of its own", () => {
    expect(isModelChoice(REFUSED_MODEL)).toBe(false);
    const { stages } = JSON.parse(refusedWorkflowText()) as { stages: Record<string, { model: string }> };
    expect(Object.values(stages).filter(({ model }) => !isModelChoice(model)).map(({ model }) => model)).toEqual([REFUSED_MODEL]);
    expect(refusedWorkflowText().split("\n").filter((line) => line.includes(REFUSED_MODEL)).map((line) => line.trim())).toEqual([`"model": "${REFUSED_MODEL}"`]);
  });

  it("refuses a name that is no theme's, and names it", () => {
    expect(() => themesAsked("desk,letter")).toThrow("OWLERY_SCREENSHOT_THEMES names letter, and the themes are night-watch, register, desk, or all");
  });

  it("names one file for each view in each appearance of each theme, the shots of a release's proposal after every other", () => {
    expect(shots(["night-watch"]).map((shot) => shot.file)).toEqual([
      "night-watch-dark-summary.png",
      "night-watch-dark-inbox.png",
      "night-watch-dark-drafts.png",
      "night-watch-dark-publish-draft.png",
      "night-watch-dark-questions.png",
      "night-watch-dark-view.png",
      "night-watch-dark-find.png",
      "night-watch-dark-parked.png",
      "night-watch-dark-batch.png",
      "night-watch-dark-finished.png",
      "night-watch-dark-picked.png",
      "night-watch-dark-changes.png",
      "night-watch-dark-comment.png",
      "night-watch-dark-comments.png",
      "night-watch-dark-finding.png",
      "night-watch-dark-files.png",
      "night-watch-dark-files-finding.png",
      "night-watch-dark-file-edit.png",
      "night-watch-dark-file-held.png",
      "night-watch-dark-workflow-edit.png",
      "night-watch-dark-lapsed.png",
      "night-watch-dark-commits.png",
      "night-watch-dark-staging.png",
      "night-watch-dark-staged.png",
      "night-watch-dark-submodule.png",
      "night-watch-dark-submodule-delete.png",
      "night-watch-dark-filter-failed.png",
      "night-watch-dark-unseen-signs.png",
      "night-watch-dark-cleared-again.png",
      "night-watch-dark-pull-request-offered.png",
      "night-watch-dark-pull-request-retry.png",
      "night-watch-dark-pull-request-hotfix.png",
      "night-watch-dark-reviewed.png",
      "night-watch-dark-inspection-only.png",
      "night-watch-dark-inspection-alone.png",
      "night-watch-dark-direct.png",
      "night-watch-dark-judged-direct.png",
      "night-watch-dark-frame.png",
      "night-watch-dark-build.png",
      "night-watch-dark-kept-findings.png",
      "night-watch-dark-took.png",
      "night-watch-dark-setup-failed.png",
      "night-watch-dark-held.png",
      "night-watch-dark-disk-held.png",
      "night-watch-dark-build-waits.png",
      "night-watch-dark-resume.png",
      "night-watch-dark-conversations.png",
      "night-watch-dark-menu.png",
      "night-watch-dark-route.png",
      "night-watch-dark-tabs.png",
      "night-watch-dark-rename.png",
      "night-watch-dark-tabs-more.png",
      "night-watch-dark-pane-at-work.png",
      "night-watch-dark-close-asks.png",
      "night-watch-dark-rename-waits.png",
      "night-watch-dark-dialog.png",
      "night-watch-dark-issues.png",
      "night-watch-dark-issues-found.png",
      "night-watch-dark-issues-picked.png",
      "night-watch-dark-pick-asks.png",
      "night-watch-dark-pick-remembered.png",
      "night-watch-dark-settings.png",
      "night-watch-dark-settings-setup.png",
      "night-watch-dark-settings-merges.png",
      "night-watch-dark-accounts.png",
      "night-watch-dark-accounts-adding.png",
      "night-watch-dark-accounts-added.png",
      "night-watch-dark-usage.png",
      "night-watch-dark-machine.png",
      "night-watch-dark-machine-hold.png",
      "night-watch-dark-app-settings.png",
      "night-watch-dark-delete.png",
      "night-watch-dark-archive.png",
      "night-watch-dark-restore.png",
      "night-watch-dark-narrowed.png",
      "night-watch-dark-records.png",
      "night-watch-dark-check-move.png",
      "night-watch-dark-adoptions.png",
      "night-watch-dark-adoptions-plan.png",
      "night-watch-dark-adoptions-listed.png",
      "night-watch-dark-adoptions-search.png",
      "night-watch-dark-adoptions-counted.png",
      "night-watch-dark-adoptions-mark.png",
      "night-watch-dark-merge-conflict.png",
      "night-watch-dark-merge-lapsed.png",
      "night-watch-dark-merge-hotfix.png",
      "night-watch-dark-merge-check.png",
      "night-watch-dark-merge-stopped.png",
      "night-watch-dark-rewrite-failed.png",
      "night-watch-dark-merge-left.png",
      "night-watch-dark-merge-left-line.png",
      "night-watch-dark-merged.png",
      "night-watch-dark-check-failed.png",
      "night-watch-dark-pull-request-comments.png",
      "night-watch-dark-pull-request-merges-over.png",
      "night-watch-dark-inspection-apart.png",
      "night-watch-dark-inspection-apart-line.png",
      "night-watch-dark-way-back.png",
      "night-watch-dark-came-back-sheet.png",
      "night-watch-dark-release.png",
      "night-watch-dark-release-number.png",
      "night-watch-dark-release-number-kept.png",
      "night-watch-dark-settle.png",
      "night-watch-dark-carry.png",
      "night-watch-dark-carry-phases.png",
      "night-watch-dark-answer.png",
      "night-watch-dark-records-earlier.png",
      "night-watch-dark-path.png",
      "night-watch-dark-path-every.png",
      "night-watch-dark-path-waits.png",
      "night-watch-dark-board.png",
      "night-watch-dark-update-notice.png",
      "night-watch-dark-update.png",
      "night-watch-dark-update-download.png",
      "night-watch-dark-update-downloading.png",
      "night-watch-dark-update-failed.png",
      "night-watch-dark-update-restart.png",
      "night-watch-dark-update-waits.png",
      "night-watch-dark-daemon-waits.png",
      "night-watch-dark-daemon-silent.png",
      "night-watch-dark-daemon-unlisted.png",
      "night-watch-light-summary.png",
      "night-watch-light-inbox.png",
      "night-watch-light-drafts.png",
      "night-watch-light-publish-draft.png",
      "night-watch-light-questions.png",
      "night-watch-light-view.png",
      "night-watch-light-find.png",
      "night-watch-light-parked.png",
      "night-watch-light-batch.png",
      "night-watch-light-finished.png",
      "night-watch-light-picked.png",
      "night-watch-light-changes.png",
      "night-watch-light-comment.png",
      "night-watch-light-comments.png",
      "night-watch-light-finding.png",
      "night-watch-light-files.png",
      "night-watch-light-files-finding.png",
      "night-watch-light-file-edit.png",
      "night-watch-light-file-held.png",
      "night-watch-light-workflow-edit.png",
      "night-watch-light-lapsed.png",
      "night-watch-light-commits.png",
      "night-watch-light-staging.png",
      "night-watch-light-staged.png",
      "night-watch-light-submodule.png",
      "night-watch-light-submodule-delete.png",
      "night-watch-light-filter-failed.png",
      "night-watch-light-unseen-signs.png",
      "night-watch-light-cleared-again.png",
      "night-watch-light-pull-request-offered.png",
      "night-watch-light-pull-request-retry.png",
      "night-watch-light-pull-request-hotfix.png",
      "night-watch-light-reviewed.png",
      "night-watch-light-inspection-only.png",
      "night-watch-light-inspection-alone.png",
      "night-watch-light-direct.png",
      "night-watch-light-judged-direct.png",
      "night-watch-light-frame.png",
      "night-watch-light-build.png",
      "night-watch-light-kept-findings.png",
      "night-watch-light-took.png",
      "night-watch-light-setup-failed.png",
      "night-watch-light-held.png",
      "night-watch-light-disk-held.png",
      "night-watch-light-build-waits.png",
      "night-watch-light-resume.png",
      "night-watch-light-conversations.png",
      "night-watch-light-menu.png",
      "night-watch-light-route.png",
      "night-watch-light-tabs.png",
      "night-watch-light-rename.png",
      "night-watch-light-tabs-more.png",
      "night-watch-light-pane-at-work.png",
      "night-watch-light-close-asks.png",
      "night-watch-light-rename-waits.png",
      "night-watch-light-dialog.png",
      "night-watch-light-issues.png",
      "night-watch-light-issues-found.png",
      "night-watch-light-issues-picked.png",
      "night-watch-light-pick-asks.png",
      "night-watch-light-pick-remembered.png",
      "night-watch-light-settings.png",
      "night-watch-light-settings-setup.png",
      "night-watch-light-settings-merges.png",
      "night-watch-light-accounts.png",
      "night-watch-light-accounts-adding.png",
      "night-watch-light-accounts-added.png",
      "night-watch-light-usage.png",
      "night-watch-light-machine.png",
      "night-watch-light-machine-hold.png",
      "night-watch-light-app-settings.png",
      "night-watch-light-delete.png",
      "night-watch-light-archive.png",
      "night-watch-light-restore.png",
      "night-watch-light-narrowed.png",
      "night-watch-light-records.png",
      "night-watch-light-check-move.png",
      "night-watch-light-adoptions.png",
      "night-watch-light-adoptions-plan.png",
      "night-watch-light-adoptions-listed.png",
      "night-watch-light-adoptions-search.png",
      "night-watch-light-adoptions-counted.png",
      "night-watch-light-adoptions-mark.png",
      "night-watch-light-merge-conflict.png",
      "night-watch-light-merge-lapsed.png",
      "night-watch-light-merge-hotfix.png",
      "night-watch-light-merge-check.png",
      "night-watch-light-merge-stopped.png",
      "night-watch-light-rewrite-failed.png",
      "night-watch-light-merge-left.png",
      "night-watch-light-merge-left-line.png",
      "night-watch-light-merged.png",
      "night-watch-light-check-failed.png",
      "night-watch-light-pull-request-comments.png",
      "night-watch-light-pull-request-merges-over.png",
      "night-watch-light-inspection-apart.png",
      "night-watch-light-inspection-apart-line.png",
      "night-watch-light-way-back.png",
      "night-watch-light-came-back-sheet.png",
      "night-watch-light-release.png",
      "night-watch-light-release-number.png",
      "night-watch-light-release-number-kept.png",
      "night-watch-light-settle.png",
      "night-watch-light-carry.png",
      "night-watch-light-carry-phases.png",
      "night-watch-light-answer.png",
      "night-watch-light-records-earlier.png",
      "night-watch-light-path.png",
      "night-watch-light-path-every.png",
      "night-watch-light-path-waits.png",
      "night-watch-light-board.png",
      "night-watch-light-update-notice.png",
      "night-watch-light-update.png",
      "night-watch-light-update-download.png",
      "night-watch-light-update-downloading.png",
      "night-watch-light-update-failed.png",
      "night-watch-light-update-restart.png",
      "night-watch-light-update-waits.png",
      "night-watch-light-daemon-waits.png",
      "night-watch-light-daemon-silent.png",
      "night-watch-light-daemon-unlisted.png",
      "night-watch-dark-release-proposal-asked.png",
      "night-watch-dark-release-proposal.png",
      "night-watch-dark-release-proposal-failed.png",
      "night-watch-light-release-proposal-asked.png",
      "night-watch-light-release-proposal.png",
      "night-watch-light-release-proposal-failed.png",
    ]);
    const all = shots(["night-watch", "register", "desk"]);
    expect(all).toHaveLength(744);
    expect(new Set(all.map((shot) => shot.file)).size).toBe(744);
    // The shots of a release's proposal stand after every other shot of every theme and appearance.
    expect(all[725]).toEqual({ theme: "desk", appearance: "light", view: "daemon-unlisted", file: "desk-light-daemon-unlisted.png" });
    expect(all.slice(726).map((shot) => `${shot.theme}-${shot.appearance}-${shot.view}`)).toEqual(["night-watch", "register", "desk"].flatMap((theme) => ["dark", "light"].flatMap((appearance) => ["release-proposal-asked", "release-proposal", "release-proposal-failed"].map((view) => `${theme}-${appearance}-${view}`))));
  });

  it("draws each theme's shots in a case whose title alone names it, and the shots of a release's proposal in one case after them, each case under a limit that follows its shots", () => {
    const cases = drawingCases(THEMES);
    expect(cases.flatMap((drawn) => drawn.shots)).toEqual(shots(THEMES));
    expect(cases.map((drawn) => THEMES.filter((theme) => drawn.title.includes(theme)))).toEqual([["night-watch"], ["register"], ["desk"], []]);
    expect(cases.map((drawn) => [...new Set(drawn.shots.map((shot) => shot.theme))])).toEqual([["night-watch"], ["register"], ["desk"], ["night-watch", "register", "desk"]]);
    expect([...new Set(cases.at(-1)?.shots.map((shot) => shot.view))]).toEqual(LAST_VIEWS);
    // The limit of a count of shots, not of the run's own views, so a view added to the run changes no line here.
    expect([6, 18, 188].map((count) => drawingLimit(count))).toEqual([90_000, 150_000, 1_000_000]);
  });

  it("takes a view's first answer where the daemon kept it, though its minute ends right after, and asks no more", async () => {
    const view = kept(1);
    await view.earlier();
    view.move(KEPT_MS - 1);
    await askedUntilKept("the search", view.ask);
    expect(view.requests()).toBe(1);
  });

  it("asks once more after a new answer, where the daemon kept none and where the one it kept is a minute old, and the second answer is the kept one", async () => {
    const none = kept(1);
    await askedUntilKept("the search", none.ask);
    expect(none.requests()).toBe(2);
    const old = kept(1);
    await old.earlier();
    old.move(KEPT_MS);
    await askedUntilKept("the search", old.ask);
    expect(old.requests()).toBe(2);
  });

  it("fails a view whose request is refused, at the first request and at the second, and one whose second answer is no kept one, with what the dialog said", async () => {
    const refusal = { says: "gh search repos ended with code 1", refused: true, kept: false };
    let requests = 0;
    await expect(askedUntilKept("the search", () => Promise.resolve((requests++, refusal)))).rejects.toThrow("the search was refused: gh search repos ended with code 1");
    expect(requests).toBe(1);
    const said = [{ says: "a new answer", refused: false, kept: false }, refusal];
    await expect(askedUntilKept("the search", () => Promise.resolve(said.shift() ?? refusal))).rejects.toThrow("the search was refused: gh search repos ended with code 1");
    const slow = kept(KEPT_MS);
    await expect(askedUntilKept("the search", slow.ask)).rejects.toThrow("the search was asked again right after a new answer, and the answer was no kept one: the answer of 1060000");
    expect(slow.requests()).toBe(2);
  });

  it("holds a view at rest once each motion that ends has ended and the page has drawn since, one that began at the drawing of the view's last change among them", async () => {
    // The motion begins at the second frame, which draws the change, and a second one begins as the first ends.
    const moving = page((frames) => [...(frames >= 2 && frames < 9 ? [motion("opacity", "tabs", "running", 100)] : []), ...(frames >= 9 && frames < 12 ? [motion("color", "tabs", "running", 100)] : [])]);
    expect(await moving.rests()).toBe("");
    expect(moving.drawn()).toBe(13);
    const still = page(() => []);
    await still.rests();
    expect(still.drawn()).toBe(2);
  });

  it("waits for a terminal on screen to take its scrollbar away and for the fade after it, and not for the scrollbar of a terminal that is not on screen", async () => {
    const scrolled = page((frames) => (frames >= 30 && frames < 80 ? [motion("opacity", "bar", "running", 800)] : []), (frames) => (frames < 30 ? 1 : 0));
    await scrolled.rests();
    expect(scrolled.drawn()).toBe(81);
    expect(await page(() => [], () => 1).rests(160)).toBe("the page never came to rest; after 160 ms these motions still ran: a terminal's scrollbar");
  });

  it("does not wait for a motion that never ends, nor for one that is paused or finished", async () => {
    const turning = page(() => [motion("transform", "refresh-lists", "running", Infinity), motion("opacity", "tabs", "paused", 100), motion("opacity", "tabs", "finished", 100)]);
    await turning.rests();
    expect(turning.drawn()).toBe(2);
  });

  it("gives up on a page whose motion still runs past the bound, and names the motion", async () => {
    const endless = page(() => [motion("opacity", "tabs", "running", 100)]);
    expect(await endless.rests(160)).toBe("the page never came to rest; after 160 ms these motions still ran: opacity of tabs");
    // 160 ms are ten frames of the page.
    expect(endless.drawn()).toBe(10);
  });

  it("gives up on a page that draws no frame, before its first one, between two, while a motion runs and after the last motion, once the bound has passed", async () => {
    const undrawn = "the page drew no more frames; after 30000 ms it was given up on";
    expect(await page(() => [], undefined, 0).rests()).toBe(undrawn);
    expect(await page(() => [], undefined, 1).rests()).toBe(undrawn);
    expect(await page(() => [motion("opacity", "tabs", "running", 100)], undefined, 4).rests()).toBe(undrawn);
    expect(await page((frames) => (frames < 4 ? [motion("opacity", "tabs", "running", 100)] : []), undefined, 4).rests()).toBe(undrawn);
  });

  it("waits on for a page whose next frame comes late, before its first one, while a motion runs and after the last motion, and for the motion still running then", async () => {
    // Each late frame comes after three timers of 2 s have run out.
    const still = page(() => [], undefined, 0, 3);
    expect(await still.rests()).toBe("");
    expect(still.drawn()).toBe(2);
    const moving = (last: number) => page((frames) => (frames < 6 ? [motion("opacity", "tabs", "running", 100)] : []), undefined, last, 3);
    for (const last of [4, 6]) {
      const slow = moving(last);
      expect(await slow.rests()).toBe("");
      expect(slow.drawn()).toBe(7);
    }
  });

  it("reads each pane on screen printed once its cursor stands behind the prompt under the seven lines of the scene's stand-in, and asks nothing of a pane that is not on screen or that offers its resume", () => {
    const pane = (row: number | null, { shown = true, offers = false, left = "84px" } = {}) => ({ getClientRects: () => (shown ? [{}] : []), querySelector: (selector: string) => (selector === ".pane-offer" ? (offers ? {} : null) : selector === ".xterm-helper-textarea" ? { style: row === null ? { top: "", height: "", left: "" } : { top: `${String(row * 14.4)}px`, height: "14.4px", left } } : null) });
    const printed = (...panes: ReturnType<typeof pane>[]): unknown => runInNewContext(PANES_PRINTED, { document: { querySelectorAll: (selector: string) => (selector === "#stage .pane" ? panes : []) } });
    expect(printed()).toBe(true);
    expect(printed(pane(7))).toBe(true);
    expect(printed(pane(8), pane(7))).toBe(true);
    expect([pane(null), pane(0), pane(1), pane(6)].map((one) => printed(one))).toEqual([false, false, false, false]);
    expect(printed(pane(7, { left: "0px" }))).toBe(false);
    expect(printed(pane(7), pane(0))).toBe(false);
    expect(printed(pane(0, { shown: false }), pane(0, { offers: true }))).toBe(true);
  });

  it("captures a view only once its panes' lines came and the page then answered that it stands at rest, and names the view and the page's sentence where it does not", async () => {
    const order: string[] = [];
    let printed: () => void = () => undefined;
    let answer: (sentence: string) => void = () => undefined;
    const waiting = {
      until: (expression: string, what: string) => {
        expect(expression).toBe(PANES_PRINTED);
        order.push(what);
        return new Promise<void>((settle) => (printed = settle));
      },
      evaluate: () => {
        order.push("asked");
        return new Promise((settle) => (answer = settle));
      },
    };
    const turned = () => new Promise((settle) => setImmediate(settle));
    const lines = "the lines of each pane on screen in the view parked";
    const taken = takenAtRest("parked", waiting, () => Promise.resolve(order.push("captured")));
    await turned();
    expect(order).toEqual([lines]);
    printed();
    await turned();
    expect(order).toEqual([lines, "asked"]);
    answer("");
    await taken;
    expect(order).toEqual([lines, "asked", "captured"]);
    const never = "the page never came to rest";
    await expect(takenAtRest("parked", { until: () => Promise.resolve(), evaluate: () => Promise.resolve(never) }, () => Promise.resolve(order.push("captured")))).rejects.toThrow(`the view parked was not captured: ${never}`);
    expect(order).toEqual([lines, "asked", "captured"]);
  });

  it("adds to the words of a wait that failed what stood in the page, and that it could not be read where the page gave nothing, and reads nothing where the wait came", async () => {
    const failed = () => Promise.reject(new Error("the window never showed the summary"));
    await expect(sayingWhatStood(failed(), () => Promise.resolve("Nothing changed / "))).rejects.toThrow("the window never showed the summary; what stood there: Nothing changed / ");
    await expect(sayingWhatStood(failed(), () => Promise.reject(new Error("the page is gone")))).rejects.toThrow("the window never showed the summary; what stood there: not readable: Error: the page is gone");
    let reads = 0;
    await sayingWhatStood(Promise.resolve(), () => Promise.resolve(String(reads++)));
    expect(reads).toBe(0);
  });

  it("writes into a folder named by the run's start, or into the folder it is given", () => {
    expect(runFolder(undefined, "/app", new Date(Date.UTC(2026, 10, 22, 9, 15, 0, 123)))).toBe("/app/screenshots/20261122T091500Z");
    expect(runFolder("", "/app", new Date(Date.UTC(2026, 0, 2, 3, 4, 5)))).toBe("/app/screenshots/20260102T030405Z");
    expect(runFolder("/elsewhere/shots", "/app", new Date(0))).toBe("/elsewhere/shots");
    expect(runFolder("shots", "/app", new Date(0))).toBe(resolve("shots"));
  });

  it("reads a PNG file's width and height, and refuses bytes that are not a PNG file's", () => {
    // The first 24 bytes of a PNG file of 1440 by 900: its signature, and the length, the name and the first two fields of its header.
    const head = Buffer.from("89504e470d0a1a0a0000000d49484452000005a000000384", "hex");
    expect(pngSize(head)).toEqual({ width: 1440, height: 900 });
    expect(() => pngSize(Buffer.from("not a PNG file, and long enough to hold a header"))).toThrow("the bytes are not a PNG file's");
    expect(() => pngSize(head.subarray(0, 20))).toThrow("the bytes are not a PNG file's");
    const noHeader = Buffer.from(head);
    noHeader.write("IDAT", 12, "latin1");
    expect(() => pngSize(noHeader)).toThrow("the bytes are not a PNG file's");
    const noSignature = Buffer.from(head);
    noSignature[0] = 0x88;
    expect(() => pngSize(noSignature)).toThrow("the bytes are not a PNG file's");
  });

  it("feeds a work item's events to the pane its creation named, never to the setup pane that started before it, and refuses a work item without that pane", () => {
    const workItems = [
      { id: 1, title: "Rename the settings file", setup: null },
      { id: 2, title: "Fix the login redirect", setup: { paneId: 3 } },
      { id: 3, title: "Set up alone", setup: { paneId: 5 } },
    ];
    const sessions = [
      { id: 1, workItemId: 1 },
      { id: 3, workItemId: 2 },
      { id: 4, workItemId: 2 },
      { id: 5, workItemId: 3 },
    ];
    expect(createdPane({ workItems, sessions }, "Rename the settings file").id).toBe(1);
    expect(createdPane({ workItems, sessions }, "Fix the login redirect").id).toBe(4);
    expect(() => createdPane({ workItems, sessions }, "Set up alone")).toThrow("the daemon lists no pane of Set up alone");
    expect(() => createdPane({ workItems, sessions }, "Add an export of the history")).toThrow("the daemon lists no pane of Add an export of the history");
  });
});
