// layer: app
// The view of a work item that shows a heavy decision is what reads it (#548),
// in the built app. The first cases run the merges two work items were
// delegated, each on a heavy decision, through a stand-in for `gh`: the one
// the person only sees listed waits, and the one whose view they open is
// asked. The others tell what counts as in sight: the page keeps each
// `decisionsRead` it sends, and a case that awaits none looks well past the
// time a decision must stand. The page's focus is a
// stand-in (`focus`), so no window comes to the front. The world is that of the daemon's cases
// (`watch-merge-cases.ts`), and the login shell is a stand-in, so nothing
// reaches GitHub and no shell of the person's starts.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { heavyUnreadSays } from "../src/daemon/chain/says";
import { RECORD_FILE, workItemDirectory } from "../src/daemon/decision-record";
import { withDecision } from "../src/daemon/decision-record-text";
import { READ_SAYS } from "../src/renderer/view/decisions";
import { SHOWN_MS } from "../src/renderer/view/sight";
import { BuiltApp, FRAMES_PAST, STOP_MS } from "./built-app";
import { LATE, lateAnswers } from "./late-answers";
import { expectInPlace, holdRows, letRowsIn, readingNow } from "./reading-place";
import { pressRefresh } from "./refresh-press";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { delegated, urlOf } from "./watch-merge-cases";

/** The app of the case. It has a hook of its own, since the one of `watch-merge-cases.ts` has Vitest's 10 s and the stop takes up to `STOP_MS`. The hooks run in the reverse order of their registration, so the app ends before that one removes the world. */
let running: BuiltApp | undefined;
afterEach(async () => {
  const app = running;
  running = undefined;
  await app?.stop();
}, STOP_MS);

const HEAVY = "A later change moves every draft.";
const WAITS = "A heavy decision waits for your read before the merge";
const line = (id: number): string => `#inbox-lines button[data-work-item="${String(id)}"]`;

/** The built app on the two cleared work items whose merge the person gave Owlery, the first's record holding the heavy decisions given by their texts and the second's one. The page is focused and keeps the words of each decision it reports as read, once, since it reports one again at each list the daemon sent before it took the report. */
async function scene(first: string[]) {
  const { gh, file, made } = await delegated();
  const items = (JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; worktree: string }[] }[] }).repositories[0]!.workItems;
  const recordOf = (id: number): string => {
    const { worktree } = items.find((item) => item.id === id)!;
    return join(workItemDirectory(worktree, git(worktree, "rev-parse", "--abbrev-ref", "HEAD").trim())!, RECORD_FILE);
  };
  const decide = (id: number, decided: string, heavy: string | null = HEAVY): void => {
    const record = recordOf(id);
    writeFileSync(record, withDecision(existsSync(record) ? readFileSync(record, "utf8") : "", { kind: "local", decided, grounds: "The frame names no store.", by: "crafter", heavy: heavy ?? undefined }));
  };
  for (const decided of first) decide(1, decided);
  // The second waits too, so no merge of it moves the base the first merges into.
  decide(2, "The page keeps its address.");
  const shell = join(made.base, "login-shell");
  standIn(shell, `if [ ! -t 0 ]; then printf '\\n__owlery_path=%s\\n' '${dirname(gh.gh[0])}:/usr/bin:/bin'; exit 0; fi\nexec sleep 3600`);
  const app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { gh: gh.gh[0], writeRun: (runDir) => copyFileSync(file, join(runDir, "repositories.json")) });
  running = app;
  await app.evaluate(`(() => {
    window.__reads = [];
    window.__looks = 0;
    const send = WebSocket.prototype.send;
    WebSocket.prototype.send = function (text) {
      const message = typeof text === "string" ? JSON.parse(text) : {};
      if (message.type === "looked") window.__looks += 1;
      if (message.type === "decisionsRead") {
        window.__reads.push(...message.decisions.map(({ says }) => says).filter((says) => !window.__reads.includes(says)));
        if (window.__lose) return;
      }
      send.call(this, text);
    };
  })()`);
  await inbox(app);
  await app.until(`document.querySelector('${line(1)} .decided')?.textContent.startsWith("${String(first.length)} heavy")`, "the first work item's heavy decisions on its line");
  /** Writes the record of the first work item's decisions as `change` gives it from its text. */
  const rewrite = (change: (text: string) => string): void => writeFileSync(recordOf(1), change(readFileSync(recordOf(1), "utf8")));
  // The hold's sentence takes its height from the column, so a view opened before it came would change under the case.
  for (const id of [1, 2]) await app.until(`document.querySelector('${line(id)} .says')?.textContent === ${JSON.stringify(WAITS)}`, `the line ${String(id)} that waits for the read`);
  const merges = (id: number): string[] => gh.calls().filter((call) => call.includes(` pr merge ${urlOf(id)} `));
  return { app, decide, rewrite, merges };
}

/** Takes the window from the front, or gives it back: what the page answers of its focus and the event the window gets then, since the inspector keeps every page of the suite focused. */
const focus = (app: BuiltApp, front: boolean): Promise<void> => app.evaluate(`(() => { document.hasFocus = () => ${String(front)}; window.dispatchEvent(new Event("${front ? "focus" : "blur"}")); })()`);
/** What the person does once, as the page gets it: a turn of the wheel, a key or a press. */
const ACTS = { wheel: `new WheelEvent("wheel")`, key: `new KeyboardEvent("keydown", { key: "Shift" })`, press: `new PointerEvent("pointerdown")` };
const act = (app: BuiltApp): Promise<unknown> => app.evaluate(`window.dispatchEvent(${ACTS.wheel})`);
/** Waits for a condition of the page while the person acts, at each look at it, so that no case hangs on how soon after one act the page gets its turn. */
const untilActing = (app: BuiltApp, condition: string, says: string, by: keyof typeof ACTS = "wheel") => app.until(`(window.dispatchEvent(${ACTS[by]}), ${condition})`, says);
/** The person presses at an element of the page, or lets go. */
const button = (app: BuiltApp, selector: string, kind: "pointerdown" | "pointerup"): Promise<unknown> => app.evaluate(`document.querySelector(${JSON.stringify(selector)}).dispatchEvent(new PointerEvent("${kind}", { bubbles: true }))`);
const reads = (app: BuiltApp): Promise<string[]> => app.evaluate("window.__reads");
const size = (app: BuiltApp, width: number, px: number) => app.cdp("Emulation.setDeviceMetricsOverride", { width, height: px, deviceScaleFactor: 0, mobile: false });
const height = (app: BuiltApp, px: number) => size(app, 1440, px);
/** Lets the page stand for well past the time a decision must be in sight, on the page's own clock. */
const stand = (app: BuiltApp): Promise<void> => app.evaluate(`new Promise((done) => setTimeout(done, ${String(3 * SHOWN_MS)}))`);

async function inbox(app: BuiltApp): Promise<void> {
  await app.click("#nav-inbox");
  await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector('${line(1)}') !== null`, "the inbox");
}
async function open(app: BuiltApp, id: number): Promise<void> {
  await app.click(line(id));
  await app.until(`!document.getElementById("work-item-view").hidden`, "the work item's view");
}
/** Where the words of the first heavy decision drawn stand to the column's box. */
const stands = (app: BuiltApp): Promise<"above" | "below" | "cut" | "in"> =>
  app.evaluate(`(() => {
    const box = document.getElementById("view-scroll").getBoundingClientRect();
    const item = document.querySelector("#view-detail [data-heavy]");
    const [top, bottom] = [item.querySelector(".what").getBoundingClientRect().top, item.querySelector(".heavy").getBoundingClientRect().bottom];
    return bottom <= box.top ? "above" : top >= box.bottom ? "below" : top < box.top || bottom > Math.min(box.bottom, innerHeight) ? "cut" : "in";
  })()`);

const scrollTop = (app: BuiltApp): Promise<number> => app.evaluate(`document.getElementById("view-scroll").scrollTop`);
/** Hands the page the kept answer to its last ask for a path and presses "Inbox", in one task, so the page tells of no scroll between the two, and gives where the column stood as the view was left. */
const pathInAndLeft = (app: BuiltApp): Promise<number> =>
  app.evaluate(`(() => {
    const asked = window.__late.sent.findLast(({ type }) => type === "readPath").requestId;
    window.__late.hand(window.__late.kept.find((text) => JSON.parse(text).requestId === asked));
    const { scrollTop } = document.getElementById("view-scroll");
    document.getElementById("nav-inbox").click();
    return scrollTop;
  })()`);

/** Scrolls the column to where the first heavy decision drawn does not stand whole in sight. */
async function outOfSight(app: BuiltApp): Promise<void> {
  await app.evaluate(`document.getElementById("view-scroll").scrollTop = document.getElementById("view-scroll").scrollHeight`);
  if ((await stands(app)) === "in") await app.evaluate(`document.getElementById("view-scroll").scrollTop = 0`);
  expect(["above", "below", "cut"]).toContain(await stands(app));
}

describe("a heavy decision the person is shown in the built app", () => {
  it("lets go the delegated merge of the work item whose view showed it, and of no work item whose line alone was listed, though the window left the front (S1, S2, S3, S5, S19)", async () => {
    const { app, merges } = await scene(["The drafts go to a file."]);
    await focus(app, false);
    await app.until("window.__looks > 0", "the look told to the daemon as the window left the front");
    await pressRefresh(app, "page");
    expect([merges(1), merges(2), await reads(app)]).toEqual([[], [], []]);
    await focus(app, true);
    await open(app, 1);
    expect(await app.evaluate(`document.getElementById("pull-request-held").textContent`)).toBe(heavyUnreadSays({ heavy: 1, steps: 0 }));
    // The opening alone is the act that reads it. Where a slow machine gave the page no turn in the time after it, the person opens the view again.
    while (!(await stand(app).then(() => reads(app))).length) {
      await inbox(app);
      await open(app, 1);
    }
    await until(() => (merges(1).length === 1 ? true : undefined), "the merge the read lets go");
    expect(await reads(app)).toEqual(["The drafts go to a file."]);
    await inbox(app);
    await app.until(`!document.querySelector('${line(1)} .decided').textContent.includes("heavy")`, "the first line without the count of a decision that is read");
    expect(await app.evaluate(`[document.querySelector('${line(2)} .decided').textContent, document.querySelector('${line(2)} .says').textContent]`)).toEqual(["1 heavy", WAITS]);
    await pressRefresh(app);
    expect(merges(2)).toEqual([]);
  }, 180_000);

  it("is told again where the report was lost and the daemon went away, with no press and no view opened", async () => {
    const { app, merges } = await scene(["The drafts go to a file."]);
    await app.evaluate("window.__lose = true");
    await open(app, 1);
    await untilActing(app, "window.__reads.length > 0", "the report the socket loses");
    expect(merges(1)).toEqual([]);
    const daemon = app.daemonPid()!;
    process.kill(daemon, "SIGKILL");
    await until(() => (merges(1).length === 1 ? true : undefined), "the merge the report told again lets go");
    expect(app.daemonPid()).not.toBe(daemon);
  }, 180_000);

  it("is not read in a window behind another, under a dialog, scrolled out of the column or in a view passed through, and is once it stands whole in sight", async () => {
    const { app } = await scene(["The drafts go to a file."]);
    const none = async (where: string): Promise<void> => {
      await stand(app);
      expect(await reads(app), where).toEqual([]);
    };
    // Passed through again and again, each time for less than the time a line must stand, and all together for longer.
    await app.evaluate(`(async () => {
      for (let pass = 0; pass < 12; pass += 1) {
        document.querySelector('${line(1)}').click();
        await new Promise((done) => setTimeout(done, ${String(SHOWN_MS / 4)}));
        document.getElementById("nav-inbox").click();
      }
    })()`);
    await none("a view passed through");
    await focus(app, false);
    await open(app, 1);
    expect(await stands(app)).toBe("in");
    await none("a window behind another");
    // The dialog comes before the focus, so the decision stands under it from the window's first moment in front.
    await app.evaluate(`document.getElementById("settings-dialog").showModal()`);
    await focus(app, true);
    await act(app);
    await none("under a dialog");
    await focus(app, false);
    await app.evaluate(`document.getElementById("settings-dialog").close()`);
    // The person turns the wheel over the window while another is in front, and the window then comes to the front by itself, as when the app in front quits.
    await act(app);
    await focus(app, true);
    await none("a window that came back with nobody there");
    await focus(app, false);
    await height(app, 420);
    await outOfSight(app);
    await focus(app, true);
    await act(app);
    await none("scrolled out of the column");
    // A press on a part of the column can open a menu of the system's, whose end releases it a long while later.
    await button(app, "#view-detail", "pointerdown");
    for (let wait = 0; wait < 2; wait += 1) await stand(app);
    await app.evaluate(`document.querySelector("#view-detail [data-heavy]").scrollIntoView({ block: "center" })`);
    await none("scrolled into sight by the page, a while after the person's last act");
    await outOfSight(app);
    await button(app, "#view-detail", "pointerup");
    await none("in sight only while nobody was there, and not since the person is back");
    // The system can take the pointer in a drag of the scroll bar, and the page is then never told of its release.
    await button(app, "#view-scroll", "pointerdown");
    await app.evaluate(`document.querySelector("#view-detail [data-heavy]").scrollIntoView({ block: "center" })`);
    await none("in sight under a drag that no release ended");
    await outOfSight(app);
    await act(app);
    await none("in sight before the person's next act, and not since");
    await app.evaluate(`document.querySelector("#view-detail [data-heavy]").scrollIntoView({ block: "center" })`);
    await untilActing(app, "window.__reads.length > 0", "the read of the decision in sight");
    expect(await reads(app)).toEqual(["The drafts go to a file."]);
  }, 180_000);

  it("is read where large text leaves the middle of the view so little room that its tabs would run over the decision, and each tab is still reached by the keyboard", async () => {
    const { app } = await scene(["The drafts go to a file."]);
    // The page of a window of 1440 by 900 points whose text is drawn at 189%.
    await size(app, 760, 475);
    await open(app, 1);
    expect(await stands(app)).toBe("in");
    await untilActing(app, "window.__reads.length > 0", "the read of the decision beside the tabs");
    await size(app, 914, 571);
    // The strip scrolls to the tab the keyboard is on, so the middle's edge cuts none for good.
    const [cut, shown] = await app.evaluate<[boolean, boolean]>(`(() => {
      const [area, tabs] = [document.getElementById("pane-area"), document.querySelectorAll("#place-tabs button")];
      const last = tabs[tabs.length - 1];
      const inside = () => last.getBoundingClientRect().right <= area.getBoundingClientRect().right;
      const before = inside();
      last.focus();
      return [!before, inside()];
    })()`);
    expect([cut, shown]).toEqual([true, true]);
  }, 180_000);

  it("is read in a page so low and narrow that the header's buttons would stand over it, and each of those buttons is still reached by the keyboard at every width (round 2)", async () => {
    const { app } = await scene(["The drafts go to a file."]);
    await size(app, 945, 330);
    await open(app, 1);
    await untilActing(app, "window.__reads.length > 0", "the read of the decision beside the buttons");
    for (const width of [860, 945, 1173, 1440]) {
      await size(app, width, 571);
      expect(await app.evaluate(`(() => {
        const edge = document.getElementById("view-main").getBoundingClientRect().right;
        return [...document.querySelectorAll("#view-actions button")].filter((button) => button.offsetParent !== null).flatMap((button) => {
          button.focus();
          const { left, right, top, bottom } = button.getBoundingClientRect();
          const over = [left + 2, (left + right) / 2, right - 2].map((x) => [x, button.contains(document.elementFromPoint(x, (top + bottom) / 2))]);
          return over.some(([x, hit]) => hit && x > edge) || !over.some(([, hit]) => hit) ? [button.textContent || button.title] : [];
        });
      })()`), `the buttons at ${String(width)}`).toEqual([]);
    }
  }, 180_000);

  it("says under its grounds that it is not read yet, and that it is once the view showed it, with no line moved, and nothing of a decision that is not heavy (round 1)", async () => {
    const { app, decide } = await scene(["The drafts go to a file."]);
    await focus(app, false);
    decide(1, "The list keeps its order.", null);
    await open(app, 1);
    await app.until(`document.querySelectorAll("#view-detail .decision").length === 2`, "both decisions drawn");
    const says = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll("#view-detail .decision")].map((each) => each.querySelector(".what").textContent + " " + (each.querySelector(".read")?.textContent ?? "none"))`);
    const place = (): Promise<number> => app.evaluate(`(() => { const item = document.querySelector("#view-detail [data-heavy]"); return item.getBoundingClientRect().height; })()`);
    expect(await says()).toEqual([`The drafts go to a file. ${READ_SAYS.unread}`, "The list keeps its order. none"]);
    const stood = await place();
    await focus(app, true);
    await untilActing(app, `document.querySelector("#view-detail .decision .read")?.textContent === ${JSON.stringify(READ_SAYS.read)}`, "the words of the read");
    expect(await place()).toBe(stood);
  }, 180_000);

  it("tells a daemon that sends no mark of a read nothing of the person's look while a heavy decision no view showed stands, and tells it once one did (S29)", async () => {
    const { app } = await scene(["The drafts go to a file."]);
    // The page reads each list without the mark, as a daemon of an earlier build sends it, and counts its looks from its load.
    await app.cdp("Page.enable", {});
    await app.cdp("Page.addScriptToEvaluateOnNewDocument", {
      source: `(() => {
        const parse = JSON.parse;
        JSON.parse = (text, reviver) => parse(text, function (key, value) {
          if (key === "decisions" && Array.isArray(value)) for (const decision of value) delete decision.read;
          return reviver === undefined ? value : reviver.call(this, key, value);
        });
        window.__looks = 0;
        const send = WebSocket.prototype.send;
        WebSocket.prototype.send = function (text) {
          if (typeof text === "string" && parse(text).type === "looked") window.__looks += 1;
          send.call(this, text);
        };
      })()`,
    });
    // The look of the page that goes would tell the daemon of the decision, and the next page reads that look in its hello.
    await app.evaluate("WebSocket.prototype.send = () => {}");
    await app.cdp("Page.reload", {});
    await app.until(`document.readyState === "complete" && document.querySelector('${line(1)} .decided')?.textContent.startsWith("1 heavy")`, "the lists without the mark");
    await inbox(app);
    const looks = (): Promise<number> => app.evaluate("window.__looks");
    await focus(app, false);
    await stand(app);
    expect(await looks()).toBe(0);
    // Both work items hold one, so the look goes out once both views showed theirs.
    await focus(app, true);
    for (const id of [1, 2]) {
      await open(app, id);
      await untilActing(app, `JSON.parse(sessionStorage.getItem("heavy-reads-owed") ?? "[]").some(({ workItemId }) => workItemId === ${String(id)})`, `the view ${String(id)} showed its decision`);
      await inbox(app);
    }
    await focus(app, false);
    await app.until("window.__looks > 0", "the look once every decision was shown");
  }, 180_000);

  it("is not read where it came while the view stood open and nobody acted, though the pointer moved, and is at the person's next act", async () => {
    const { app, decide } = await scene(["The drafts go to a file."]);
    await open(app, 1);
    await untilActing(app, "window.__reads.length === 1", "the read of the first decision");
    decide(1, "The page keeps its address.");
    await app.until(`document.querySelectorAll("#view-detail [data-heavy]").length === 2`, "the new decision drawn");
    // The system moves the pointer over the page where a window or a screen changes under it, and gives the window the focus back, with nobody there.
    for (const x of [700, 740, 780]) await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x, y: 300 });
    await stand(app);
    expect(await reads(app)).toEqual(["The drafts go to a file."]);
    await focus(app, false);
    await focus(app, true);
    await stand(app);
    expect(await reads(app)).toEqual(["The drafts go to a file."]);
    await untilActing(app, "window.__reads.length === 2", "the read after the person pressed a key", "key");
    expect(await reads(app)).toEqual(["The drafts go to a file.", "The page keeps its address."]);
  }, 180_000);

  it("is read where it is taller than the column only once the person scrolled through the whole of it, by a drag of the scroll bar that lasts too", async () => {
    const tall = Array.from({ length: 90 }, (_, at) => `Part ${String(at)} of what was decided.`).join(" ");
    const { app } = await scene([tall]);
    await height(app, 420);
    await open(app, 1);
    expect(await stands(app)).toBe("cut");
    await stand(app);
    expect(await reads(app)).toEqual([]);
    // Straight to the foot leaves the middle unshown.
    await app.evaluate(`document.querySelector("#view-detail [data-heavy] .heavy").scrollIntoView({ block: "end" })`);
    await act(app);
    await stand(app);
    expect(await reads(app)).toEqual([]);
    // The person holds the column's scroll bar for longer than a press counts, and drags it after. Of such a drag the page is sent the press, the column's scrolls and the release, and no move. What it showed counts at the release.
    const through = (): Promise<void> =>
      app.evaluate(`(async () => {
        const [column, item] = [document.getElementById("view-scroll"), document.querySelector("#view-detail [data-heavy]")];
        item.scrollIntoView({ block: "start" });
        for (let at = -1; at !== column.scrollTop; column.scrollTop += column.clientHeight / 2) {
          at = column.scrollTop;
          await new Promise((done) => setTimeout(done, ${String(2 * SHOWN_MS)}));
        }
      })()`);
    // A slow machine may give the page no turn while a part stands in sight, so the person drags again.
    for (let drag = 0; drag < 3 && (await reads(app)).length === 0; drag += 1) {
      await button(app, "#view-scroll", "pointerdown");
      for (let wait = 0; wait < 2; wait += 1) await stand(app);
      await through();
      await button(app, "#view-scroll", "pointerup");
      await stand(app);
    }
    expect(await reads(app)).toHaveLength(1);
  }, 240_000);

  it("is not read, and its merge not asked, where the sentence of a hold under it goes and the column grows a while after the person's last act, a drag of text whose release the page is not told of, and is at their next (round 4, inspection)", async () => {
    const { app, rewrite, merges } = await scene([Array.from({ length: 66 }, (_, at) => `Part ${String(at)} of what was decided.`).join(" ")]);
    const refused = "\n ```aicd\ndecision: 9\n```\n";
    rewrite((text) => text + refused);
    // Here and below, the refresh takes the place of the daemon's next read of the file. The page presses it, so no pointer and no key of a person comes with it.
    await pressRefresh(app, "page");
    await focus(app, false);
    await open(app, 1);
    await app.until(`document.getElementById("pull-request-held").textContent.includes("was not read")`, "the hold on the line that was not read");
    // The column is left a little lower than the decision, which the hold's sentence then cuts at the foot.
    const cut = (): Promise<void> => app.evaluate(`document.querySelector("#view-detail [data-heavy]").scrollIntoView({ block: "start" })`);
    const over = (): Promise<number> => app.evaluate(`(() => { const item = document.querySelector("#view-detail [data-heavy]"); return Math.round(item.querySelector(".heavy").getBoundingClientRect().bottom - item.getBoundingClientRect().top - document.getElementById("view-scroll").clientHeight); })()`);
    for (let px = await app.evaluate<number>("innerHeight"), by = await over(); by !== 12; by = await over()) await height(app, (px += by - 12));
    await cut();
    expect(await stands(app)).toBe("cut");
    await focus(app, true);
    // The drag is the page's own, and the port keeps it from the system's.
    await app.rawInput("Input.setInterceptDrags", { enabled: true });
    const [x, y] = await app.evaluate<[number, number]>(`(() => {
      window.__cancelled = 0;
      window.addEventListener("pointercancel", () => (window.__cancelled += 1), true);
      const words = document.querySelector("#view-detail [data-heavy] .what");
      getSelection().selectAllChildren(words);
      const { left, top } = words.getBoundingClientRect();
      return [left + 20, top + 8];
    })()`);
    await app.rawInput("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", buttons: 1, clickCount: 1 });
    // On a Mac a press on selected text drags it only where the pointer rests first, and selects anew where it moves at once.
    await app.evaluate("new Promise((done) => setTimeout(done, 500))");
    for (const by of [4, 12, 24]) await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x: x + by, y: y + by, button: "left", buttons: 1 });
    await app.until("window.__cancelled > 0", "the press ended by the drag");
    // The wait is longer than an act counts, on the page's own clock.
    for (let wait = 0; wait < 2; wait += 1) await stand(app);
    expect(await stands(app)).toBe("cut");
    rewrite((text) => text.replace(refused, ""));
    await pressRefresh(app, "page");
    await app.until(`!document.getElementById("pull-request-held").textContent.includes("was not read")`, "the hold's sentence gone");
    expect(await stands(app)).toBe("in");
    // A column that grows can scroll too, as where it stood at its foot.
    await app.evaluate(`document.getElementById("view-scroll").dispatchEvent(new Event("scroll"))`);
    await stand(app);
    expect([await reads(app), merges(1)]).toEqual([[], []]);
    await untilActing(app, "window.__reads.length > 0", "the read at the person's next press", "press");
    await until(() => (merges(1).length === 1 ? true : undefined), "the merge the read lets go");
  }, 240_000);

  it("is brought into sight as the view opens, once, and takes neither the keyboard nor the place the person left in the view, nor does a redraw", async () => {
    const { app } = await scene(Array.from({ length: 12 }, (_, at) => `Decision ${String(at)}.`));
    // The daemon reads some of the branch late, whose rows then come in above the place the person left.
    await holdRows(app);
    await height(app, 420);
    // Out of focus nothing is read, so the first unread decision stays the same one.
    await focus(app, false);
    await open(app, 1);
    expect(await stands(app)).toBe("in");
    const scrolled = () => app.evaluate<number>(`document.getElementById("view-scroll").scrollTop`);
    const keyboard = () => app.evaluate<boolean>(`document.getElementById("view-scroll").contains(document.activeElement)`);
    expect([(await scrolled()) > 0, await keyboard()]).toEqual([true, false]);
    await app.evaluate(`document.getElementById("view-scroll").scrollTop = document.getElementById("view-scroll").scrollHeight`);
    const [read, left] = [await readingNow(app), await scrolled()];
    await app.evaluate(`(() => { window.__drawn = document.querySelector("#view-detail [data-heavy]"); document.querySelector("#view-detail .decision button[data-keyboard]").focus({ preventScroll: true }); window.__on = document.activeElement.dataset.keyboard; })()`);
    await letRowsIn(app);
    await app.until("!window.__drawn.isConnected", "the view drawn anew");
    await expectInPlace(app, read, "once the view was drawn with rows above");
    expect([(await scrolled()) > left, await app.evaluate("document.activeElement.dataset.keyboard === window.__on")]).toEqual([true, true]);
    await inbox(app);
    await open(app, 2);
    await inbox(app);
    await open(app, 1);
    await expectInPlace(app, read, "once the person came back to the view");
    expect([await stands(app), await keyboard()]).toEqual(["above", false]);
  }, 180_000);

  it("stands in sight still as the person comes back to a view whose path came in the moment they left it", async () => {
    const { app } = await scene(["The drafts go to a file."]);
    const { keep, answerKept } = lateAnswers(() => app);
    await app.evaluate(LATE);
    await focus(app, false);
    await keep("path");
    await open(app, 1);
    await answerKept("readPath");
    expect(await stands(app)).toBe("in");
    const before = await scrollTop(app);
    expect(await pathInAndLeft(app), "the column, scrolled as the path came").toBeGreaterThan(before);
    await open(app, 1);
    expect(await app.evaluate(`document.querySelectorAll("#view-detail .path-node").length > 0`), "the path it came with").toBe(true);
    expect(await stands(app)).toBe("in");
  }, 180_000);

  it("lets the person come back to what they read, which the column moved for as the path came in above it the moment they left", async () => {
    const { app } = await scene(Array.from({ length: 12 }, (_, at) => `Decision ${String(at)}.`));
    const { keep, answerKept } = lateAnswers(() => app);
    await app.evaluate(LATE);
    await height(app, 420);
    await focus(app, false);
    await keep("path");
    await open(app, 1);
    await answerKept("readPath");
    await outOfSight(app);
    await app.evaluate(`[...document.querySelectorAll("#view-detail .decision button[data-keyboard]")].at(-1).focus()`);
    await app.evaluate(FRAMES_PAST);
    const before = await scrollTop(app);
    const left = await pathInAndLeft(app);
    expect(left, "the column, moved as the path came").toBeGreaterThan(before);
    await open(app, 1);
    expect(await scrollTop(app)).toBe(left);
  }, 180_000);

  it("stands in sight still as the person comes back to a view that grew above it while they were away, and stays out of sight where they scrolled it out", async () => {
    const { app } = await scene(Array.from({ length: 12 }, (_, at) => `Decision ${String(at)}.`));
    await height(app, 420);
    await focus(app, false);
    const column = (is: string) => app.evaluate<number>(`document.getElementById("view-scroll").${is}`);
    /** Leaves the view, has what stands over the decision take the height given, and comes back. */
    const growsAway = async (px: number): Promise<void> => {
      await inbox(app);
      await app.evaluate(`document.getElementById("view-facts-title").style.paddingBottom = "${String(px)}px"`);
      await open(app, 1);
    };
    await open(app, 1);
    await app.until(`document.querySelector("#view-detail .path-node") !== null`, "the path in the view");
    expect(await stands(app)).toBe("in");
    const held = await column("scrollHeight");
    await growsAway(200);
    expect(await column("scrollHeight"), "the column, grown").toBeGreaterThan(held);
    expect(await stands(app), "where it stood in sight").toBe("in");

    await outOfSight(app);
    await app.evaluate(FRAMES_PAST);
    const left = await column("scrollTop");
    await growsAway(300);
    expect([await column("scrollTop"), await stands(app)], "where the person scrolled it out").toEqual([left, "above"]);
  }, 180_000);
});
