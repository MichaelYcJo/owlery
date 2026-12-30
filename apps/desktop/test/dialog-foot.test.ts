// layer: app
// The foot of every dialog of the window's page, in the built app (issue
// #1377; docs/design.md, the row "A dialog"). Each `<dialog>` the page holds
// is listed from the page itself, so a dialog added later is held here with
// no edit. Each is opened from the page, with none of its daemon's data, in a
// window of the least width and shorter than the dialog, so the dialog
// scrolls: it ends in its foot, a row of the classes `row end` that is its
// last part or the last part of the form that is its last part, and at the
// top of its scroll and at its end each button of the foot that shows stands
// whole inside the dialog's box and inside the window, on the dialog's own
// ground with room of it above the buttons and the card's edge in sight
// beside the foot and under it, and the dialog's last part above
// the foot stands whole above the buttons at the end of the scroll. Last, a
// refusal a draw writes again in the words it holds leaves the records
// dialog's gate field where the person scrolled it, and a press of the
// release dialog's form, and a draw the window held over it, that write its
// notice again in the words it holds leave the dialog where the person
// scrolled it, while a press that writes the form's own refusal again, and
// new words in that refusal, bring it into sight.
//
// It also holds the rows of the dialogs' lists (issue #1778): each `ul` and
// `ol` inside a dialog of the page, and a list of a delete's losses, which a
// draw makes, is filled with rows, and where it scrolls its rows end clear of
// the edge the system draws the scroll bar over.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { LEAST_WIDTH, WINDOW_SIZE } from "../src/main/window-size";
import { atRestAfterFailure, BuiltApp, FRAMES_PAST, STOP_MS } from "./built-app";

/** What one dialog showed: whether it scrolled, whether it ends in a foot, and, where it does, whether the foot held at each end of the scroll. */
type Held = { id: string; scrolls: boolean; foot: boolean; wholeAtTop: boolean; roomAbove: boolean; edge: string[]; wholeAtEnd: boolean; ground: boolean; lastAbove: boolean };

/** The page's foot of a dialog, as the row "A dialog" of docs/design.md and the dialogs' markup place it, or `null`. */
const FOOT = `((dialog) => {
  const last = dialog.lastElementChild;
  const row = last?.matches("form") ? last.lastElementChild : last;
  return row?.matches(".row.end") ? row : null;
})`;

/** The window's main process: its one window. */
const WINDOW = "electron.BrowserWindow.getAllWindows()[0]";
/** A window's height, in points, under the records dialog's height with the four files of its case, so the dialog scrolls. */
const SHORT_HEIGHT = 560;
/** A window's height, in points, under the release dialog's height with none of its daemon's data, so the dialog scrolls and its notice at the top stands out of sight at the end of the scroll. */
const RELEASE_HEIGHT = 480;

describe.skipIf(process.platform !== "darwin")("the foot of every dialog in the built app", () => {
  let app: BuiltApp;

  /** The window at the least width and `height` points high, once the page has that size. */
  const windowOf = async (height: number): Promise<void> => {
    await app.evaluateMain(`${WINDOW}.setContentSize(${String(LEAST_WIDTH)}, ${String(height)})`);
    await app.until(`innerWidth === ${String(LEAST_WIDTH)} && innerHeight === ${String(height)}`, `the window ${String(LEAST_WIDTH)} by ${String(height)}`);
  };

  beforeAll(async () => {
    // `SHELL` is a program that prints nothing, so the daemon's lookup at its start finds no `claude`.
    app = await BuiltApp.start({ SHELL: "/usr/bin/true" }, { inspectMain: true });
    await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent"`, "the daemon's state in the status line");
  }, 120_000);

  afterAll(async () => {
    expect(await app.stop()).toEqual([]);
  }, STOP_MS);

  // A failed case can leave a dialog open, which Escape closes.
  afterEach(...atRestAfterFailure(() => app));

  it("keeps each shown button of every dialog's foot whole in the dialog and the window, on the dialog's ground with room of it above them and the card's edge in sight beside and under the foot, at the top of the dialog's scroll and at its end, with the dialog's last part above them at the end (scenario S2)", async () => {
    const held: Held[] = [];
    try {
      // Each dialog's height with nothing cut, in a window of the least width at the app's own height.
      await windowOf(WINDOW_SIZE.height);
      const dialogs = await app.evaluate<{ id: string; height: number; least: number; padding: number }[]>(`[...document.querySelectorAll("dialog")].map((dialog) => {
        dialog.showModal();
        const foot = ${FOOT}(dialog);
        const above = foot?.previousElementSibling;
        const height = dialog.scrollHeight;
        // The least box that holds the foot, with the strip it leaves open at the dialog's lower edge, and the part above it, with a little of the scroll left above them.
        const room = foot ? dialog.getBoundingClientRect().bottom - foot.getBoundingClientRect().top : 0;
        const least = Math.ceil(room) + (above?.offsetHeight ?? 0) + 16;
        const padding = parseFloat(getComputedStyle(dialog).paddingTop);
        dialog.close();
        return { id: dialog.id, height, least, padding };
      })`);
      expect(dialogs.map(({ id }) => id)).toContain("machine-dialog");
      for (const { id, height, least, padding } of dialogs) {
        // The least box that holds the foot and the part above it, so all the rest of the dialog scrolls behind the foot, the parts above a form that holds the foot among it, in a window 32 points taller, the room the engine leaves around a modal dialog.
        expect(least, `the least box of ${id} against the dialog's height`).toBeLessThan(height);
        await windowOf(least + 32);
        const shown = await app.evaluate<Omit<Held, "edge">>(`(async () => {
            const dialog = document.getElementById(${JSON.stringify(id)});
            const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
            dialog.showModal();
            dialog.scrollTop = 0;
            await frames();
            const foot = ${FOOT}(dialog);
            const scrolls = dialog.scrollHeight > dialog.clientHeight;
            if (!foot) {
              dialog.close();
              return { id: dialog.id, scrolls, foot: false, wholeAtTop: false, roomAbove: false, wholeAtEnd: false, ground: false, lastAbove: false };
            }
            const buttons = [...foot.querySelectorAll("button")].filter((button) => button.getClientRects().length > 0);
            const whole = () => {
              const view = dialog.getBoundingClientRect();
              return buttons.length > 0 && buttons.every((button) => {
                const box = button.getBoundingClientRect();
                return box.top >= view.top && box.bottom <= view.bottom && box.left >= view.left && box.right <= view.right && box.top >= 0 && box.bottom <= innerHeight;
              });
            };
            const wholeAtTop = whole();
            // What scrolls behind the foot shows above the row and not under it: a point a little above the first button is the foot's own ground.
            const first = buttons[0]?.getBoundingClientRect();
            const roomAbove = first !== undefined && foot.contains(document.elementFromPoint(first.left + first.width / 2, first.top - 4));
            const ground =getComputedStyle(foot).backgroundColor === getComputedStyle(dialog).backgroundColor;
            dialog.scrollTop = dialog.scrollHeight;
            await frames();
            const wholeAtEnd = whole();
            let above = foot.previousElementSibling;
            while (above && above.getClientRects().length === 0) above = above.previousElementSibling;
            const top = Math.min(...buttons.map((button) => button.getBoundingClientRect().top));
            // At the end of the scroll the foot stands in its own place under the last part, and covers none of that part's margin below it.
            const lastAbove = above !== null && above.getBoundingClientRect().top >= dialog.getBoundingClientRect().top && above.getBoundingClientRect().bottom <= top && above.getBoundingClientRect().bottom + parseFloat(getComputedStyle(above).marginBottom) <= foot.getBoundingClientRect().top + 0.5;
            dialog.close();
            return { id: dialog.id, scrolls, foot: true, wholeAtTop, roomAbove, wholeAtEnd, ground, lastAbove };
          })()`);
        // The card's edge, drawn under the dialog's content, stays in sight beside the foot and under it at the top of the scroll, in a box that also holds the dialog's padding above the foot, since in a box shorter than that padding and the foot the foot cannot stand whole at the box's lower edge. It is read from boxes and not from what stands at a point, since the answer for a point inside a device pixel turns on the screen's pixels to the point (issue #1416): the foot and each part inside it stand at least the edge's width inside the card's left side, its right side and its lower side, the width being the spread of the dialog's inset shadow as the page computes it.
        await windowOf(least + padding + 32);
        const edge = await app.evaluate<string[]>(`(async () => {
          const dialog = document.getElementById(${JSON.stringify(id)});
          dialog.showModal();
          dialog.scrollTop = 0;
          await ${FRAMES_PAST};
          const foot = ${FOOT}(dialog);
          const card = dialog.getBoundingClientRect();
          // The width of the card's edge: the widest spread of an inset shadow, each shadow of the computed value split at the commas outside a colour's parentheses.
          const shadows = [];
          let depth = 0;
          let from = 0;
          const value = getComputedStyle(dialog).boxShadow;
          [...value].forEach((char, at) => {
            if (char === "(") depth += 1;
            if (char === ")") depth -= 1;
            if (char === "," && depth === 0) {
              shadows.push(value.slice(from, at));
              from = at + 1;
            }
          });
          shadows.push(value.slice(from));
          const width = Math.max(0, ...shadows.filter((shadow) => shadow.includes("inset")).map((shadow) => Number((shadow.match(/-?[\\d.]+px/g) ?? [])[3]?.slice(0, -2) ?? 0)));
          const named = (part) => part.tagName.toLowerCase() + [...part.classList].map((name) => "." + name).join("");
          // Where a box stands inside the card's side, in points, and the problems found: one line for each side and part whose box stands less than the edge's width inside it.
          const problems = [];
          if (!foot) problems.push("no foot");
          for (const part of foot ? [foot, ...foot.querySelectorAll("*")] : []) {
            if (part.getClientRects().length === 0) continue;
            const box = part.getBoundingClientRect();
            for (const [side, inside] of [["left", box.left - card.left], ["right", card.right - box.right], ["lower", card.bottom - box.bottom]]) {
              if (inside < width - 0.01) problems.push(side + " side: " + named(part) + " stands " + String(inside) + " points inside the card, the edge is " + String(width) + " points");
            }
          }
          if (width <= 0) problems.push("the card's inset shadow has no width: " + value);
          dialog.close();
          return problems;
        })()`);
        held.push({ ...shown, edge });
      }
    } finally {
      await app.evaluateMain(`${WINDOW}.setContentSize(${String(WINDOW_SIZE.width)}, ${String(WINDOW_SIZE.height)})`);
      await app.until(`innerWidth === ${String(WINDOW_SIZE.width)} && innerHeight === ${String(WINDOW_SIZE.height)}`, "the window at the app's own size");
    }
    expect(held).toEqual(held.map(({ id }) => ({ id, scrolls: true, foot: true, wholeAtTop: true, roomAbove: true, edge: [], wholeAtEnd: true, ground: true, lastAbove: true })));
  });

  it("ends the rows of each list of a dialog 16 points before the list's room for them ends while the list scrolls, and at that end while the list fits (#1778 S7 to S9)", async () => {
    const lists = await app.evaluate<{ name: string; scrolls: boolean; few: number; many: number }[]>(`(async () => {
      const found = [];
      // A list of what a delete loses is made at the dialog's draw (./dialog-lists.ts), so the page holds none before one.
      const loss = Object.assign(document.createElement("ul"), { className: "loss" });
      const made = document.createElement("section");
      made.append(loss);
      document.querySelector("#delete-dialog").prepend(made);
      for (const dialog of document.querySelectorAll("dialog")) {
        for (const list of dialog.querySelectorAll("ul, ol")) {
          const rows = [...list.childNodes];
          const hidden = [];
          for (let part = list; part !== dialog; part = part.parentElement) {
            if (part.hidden) hidden.push(part);
            part.hidden = false;
          }
          dialog.showModal();
          /** How far before the end of the list's room for its rows the row that reaches furthest ends, with that many rows. */
          const inset = async (count) => {
            list.replaceChildren(...Array.from({ length: count }, (_, at) => Object.assign(document.createElement("li"), { textContent: "Row " + String(at) })));
            await ${FRAMES_PAST};
            const style = getComputedStyle(list);
            const end = list.getBoundingClientRect().left + list.clientLeft + list.clientWidth - parseFloat(style.paddingRight);
            return Math.round(end - Math.max(...[...list.children].map((row) => row.getBoundingClientRect().right)));
          };
          const few = await inset(2);
          const many = await inset(60);
          const scrolls = getComputedStyle(list).overflowY === "auto" && list.scrollHeight > list.clientHeight;
          const drawn = list.getClientRects().length > 0;
          dialog.close();
          list.replaceChildren(...rows);
          for (const part of hidden) part.hidden = true;
          if (drawn) found.push({ name: dialog.id + " " + (list.id || list.className), scrolls, few, many });
        }
      }
      made.remove();
      return found;
    })()`);
    expect(lists.filter(({ scrolls }) => scrolls).map(({ name }) => name)).toEqual(expect.arrayContaining(["accounts-dialog accounts-list", "hidden-dialog hidden-list", "sessions-dialog archive-left-out", "delete-dialog loss", "conversations-dialog conversations-list", "work-item-dialog work-item-issues", "release-dialog release-releases", "release-dialog release-issues", "release-dialog release-picks"]));
    expect(lists).toEqual(lists.map(({ name, scrolls }) => ({ name, scrolls, few: 0, many: scrolls ? 16 : 0 })));
  });

  it("leaves the field a person scrolled to in sight where a draw writes a refusal again in the words it holds, as the records dialog draws its refusal at each key in its gate field and at each push of the daemon's lists (#1377)", async () => {
    try {
      await windowOf(SHORT_HEIGHT);
      const shown = await app.evaluate<{ scrolls: boolean; before: boolean; after: boolean; scrolled: boolean }>(`(async () => {
        const dialog = document.getElementById("records-dialog");
        const files = document.getElementById("records-files");
        const label = document.getElementById("records-gate-label");
        const blocked = document.getElementById("records-blocked");
        const gate = document.getElementById("records-gate");
        // A plan of four files, each drawn as the dialog draws a file it would write, and the gate's field shown, as at a repository whose plan is blocked.
        files.replaceChildren(...[1, 2, 3, 4].map((n) => {
          const part = document.createElement("section");
          const path = Object.assign(document.createElement("span"), { className: "path", textContent: "file-" + String(n) });
          const text = Object.assign(document.createElement("pre"), { textContent: Array.from({ length: 40 }, (_, line) => "line " + String(line)).join("\\n") });
          part.append(path, text);
          return part;
        }));
        label.hidden = false;
        dialog.showModal();
        dialog.scrollTop = 0;
        // The refusal written as the dialog's draw writes it.
        const say = () => {
          blocked.textContent = "The plan is blocked.";
          blocked.hidden = false;
        };
        say();
        await ${FRAMES_PAST};
        const scrolls = dialog.scrollHeight > dialog.clientHeight;
        // The person puts the keyboard in the gate's field and scrolls it into sight.
        gate.focus();
        gate.scrollIntoView({ block: "nearest" });
        await ${FRAMES_PAST};
        const inBox = () => {
          const box = gate.getBoundingClientRect();
          const view = dialog.getBoundingClientRect();
          return box.top >= view.top && box.bottom <= view.bottom && gate.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
        };
        const before = inBox();
        const top = dialog.scrollTop;
        say();
        await ${FRAMES_PAST};
        const after = inBox();
        const scrolled = dialog.scrollTop !== top;
        dialog.close();
        files.replaceChildren();
        label.hidden = true;
        blocked.textContent = "";
        blocked.hidden = true;
        return { scrolls, before, after, scrolled };
      })()`);
      expect(shown).toEqual({ scrolls: true, before: true, after: true, scrolled: false });
    } finally {
      await app.evaluateMain(`${WINDOW}.setContentSize(${String(WINDOW_SIZE.width)}, ${String(WINDOW_SIZE.height)})`);
      await app.until(`innerWidth === ${String(WINDOW_SIZE.width)} && innerHeight === ${String(WINDOW_SIZE.height)}`, "the window at the app's own size");
    }
  });

  it("moves no scroll the person made where a press of a dialog's form, or a draw the window held over the press, writes another refusal of the dialog again in the words it holds, as the release dialog draws its notice after the press of \"Open the release\", nor where the form's own refusal is written again in its words after a press that left it as it stood, and brings that refusal into sight where a press writes it again or new words reach it (#1377)", async () => {
    /** The dialog's scroll once the frames after the last write have passed. */
    const scrollNow = (): Promise<number> => app.evaluate<number>(`(async () => { await ${FRAMES_PAST}; return document.getElementById("release-dialog").scrollTop; })()`);
    try {
      await windowOf(RELEASE_HEIGHT);
      const opened = await app.evaluate<{ scrolls: boolean; end: number; noticeOut: boolean }>(`(async () => {
        const dialog = document.getElementById("release-dialog");
        const notice = document.getElementById("release-notice");
        const form = document.getElementById("release-form");
        // The notice written as the dialog's draw writes it (./release-dialog, showRelease), in the words it holds at each draw.
        window.__releaseNotice = () => {
          notice.textContent = "The daemon could not read releases.json.";
          notice.hidden = false;
        };
        // The presses the form took, each a submit of the form.
        window.__releasePresses = 0;
        window.__releasePressed = () => {
          window.__releasePresses += 1;
        };
        form.addEventListener("submit", window.__releasePressed);
        dialog.showModal();
        window.__releaseNotice();
        await ${FRAMES_PAST};
        const scrolls = dialog.scrollHeight > dialog.clientHeight;
        // The person scrolls to the dialog's end, where the release's fields stand above its foot.
        dialog.scrollTop = dialog.scrollHeight;
        await ${FRAMES_PAST};
        return { scrolls, end: dialog.scrollTop, noticeOut: notice.getBoundingClientRect().bottom <= dialog.getBoundingClientRect().top };
      })()`);
      expect([opened.scrolls, opened.noticeOut]).toEqual([true, true]);
      // A press whose listener draws the dialog after it asks, as the form's own listener calls showRelease after `ask`. With no repository here the form's own listener returns before it asks, so a listener of the case draws in its place.
      await app.evaluate(`document.getElementById("release-form").addEventListener("submit", window.__releaseNotice)`);
      await app.click("#release-submit");
      const inPress = await scrollNow();
      await app.evaluate(`document.getElementById("release-form").removeEventListener("submit", window.__releaseNotice)`);
      // A draw of the daemon's lists the window held while the mouse was down runs in a task the release schedules before the click that submits (./press, holdDraws).
      await app.evaluate(`document.addEventListener("pointerup", () => setTimeout(window.__releaseNotice), { capture: true, once: true })`);
      await app.click("#release-submit");
      const held = await scrollNow();
      expect([inPress, held]).toEqual([opened.end, opened.end]);
      // The form's own refusal, written again in its words by the press, as the form's listener writes a refused opening (./release-dialog), comes into sight from the top of the dialog, here with the press sent by a script.
      const again = await app.evaluate<number>(`(async () => {
        const dialog = document.getElementById("release-dialog");
        const form = document.getElementById("release-form");
        const refusal = document.getElementById("release-error");
        window.__releaseRefusal = () => {
          refusal.textContent = "Type the release's version.";
        };
        window.__releaseRefusal();
        await ${FRAMES_PAST};
        dialog.scrollTop = 0;
        await ${FRAMES_PAST};
        form.addEventListener("submit", window.__releaseRefusal);
        form.requestSubmit(document.getElementById("release-submit"));
        form.removeEventListener("submit", window.__releaseRefusal);
        await ${FRAMES_PAST};
        return dialog.scrollTop;
      })()`);
      expect(again).toBeGreaterThan(0);
      // A press that leaves the form's own refusal as it stood, as the form's listener does with no repository, and then the same words written outside a press, leave the dialog where the person scrolled it.
      await app.evaluate(`document.getElementById("release-dialog").scrollTop = 0`);
      await app.click("#release-submit");
      const after = await app.evaluate<number>(`(async () => {
        const dialog = document.getElementById("release-dialog");
        dialog.scrollTop = 0;
        await ${FRAMES_PAST};
        window.__releaseRefusal();
        await ${FRAMES_PAST};
        return dialog.scrollTop;
      })()`);
      expect([after, await app.evaluate<number>("window.__releasePresses")]).toEqual([0, 4]);
      // New words in the form's own refusal written outside a press, as the daemon's answer writes them after the press cleared the refusal, come into sight from the top of the dialog.
      const answer = await app.evaluate<number>(`(async () => {
        const dialog = document.getElementById("release-dialog");
        dialog.scrollTop = 0;
        await ${FRAMES_PAST};
        document.getElementById("release-error").textContent = "The daemon could not open the release.";
        await ${FRAMES_PAST};
        return dialog.scrollTop;
      })()`);
      expect(answer).toBeGreaterThan(0);
    } finally {
      await app.evaluate(`(() => {
        const dialog = document.getElementById("release-dialog");
        if (dialog.open) dialog.close();
        document.getElementById("release-form").removeEventListener("submit", window.__releasePressed);
        const notice = document.getElementById("release-notice");
        notice.textContent = "";
        notice.hidden = true;
        document.getElementById("release-error").textContent = "";
      })()`);
      await app.evaluateMain(`${WINDOW}.setContentSize(${String(WINDOW_SIZE.width)}, ${String(WINDOW_SIZE.height)})`);
      await app.until(`innerWidth === ${String(WINDOW_SIZE.width)} && innerHeight === ${String(WINDOW_SIZE.height)}`, "the window at the app's own size");
    }
  });
});
