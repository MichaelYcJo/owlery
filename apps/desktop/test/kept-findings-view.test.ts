// layer: app
// What a stage met outside its work item, as the built app shows it on a
// record that holds a step of each kind (#2015, S7 to S10): the line of the
// inbox counts the step that files an issue and no kept finding, the view
// lists the kept ones under a head of their own after the decisions, closed,
// and "Copy issue" puts a finding's issue on the clipboard. The merge the
// person gave Owlery waits for the heavy decision beside them and for no
// finding. The app starts in the background, where it keeps a clipboard of its
// own. The world is that of the daemon's cases (`watch-merge-cases.ts`), with a
// stand-in for `gh`, and the login shell is a stand-in, so nothing reaches
// GitHub and no shell of the person's starts.
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { metFindingsOf } from "../src/daemon/chain/met-findings";
import { heavyUnreadSays } from "../src/daemon/chain/says";
import { RECORD_FILE, workItemDirectory } from "../src/daemon/decision-record";
import { readDecisionRecord, withDecision, withStep } from "../src/daemon/decision-record-text";
import { issueText } from "../src/renderer/failing-case-issue";
import { READ_SAYS, STEPS_HEAD } from "../src/renderer/view/decisions";
import { FINDING_COPIED_SAYS, findingIssue, KEPT_HEAD } from "../src/renderer/view/kept-findings";
import { BuiltApp, FRAMES_PAST, STOP_MS } from "./built-app";
import { metBlock } from "./chain-roles";
import { holdRows, IN_PLACE_PX, letRowsIn } from "./reading-place";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { PAGE_POLL_MS, until } from "./waits";
import { delegated, urlOf } from "./watch-merge-cases";

/** The app of the case. It has a hook of its own, since the one of `watch-merge-cases.ts` has Vitest's 10 s and the stop takes up to `STOP_MS`. The hooks run in the reverse order of their registration, so the app ends before that one removes the world. */
let running: BuiltApp | undefined;
afterEach(async () => {
  const app = running;
  running = undefined;
  await app?.stop();
}, STOP_MS);

const LINE = `#inbox-lines button[data-work-item="1"]`;
const SHOWS = "#view-detail .kept h3 button";
const DECIDED = "The drafts go to a file.";

describe("the findings a stage met outside its work, in the built app", () => {
  it("are counted, listed, copied and marked as the person needs them, and hold no merge, while the decision beside them keeps its place and its read (S7, S8, S9, S10)", async () => {
    const { gh, file, made } = await delegated();
    const items = (JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; worktree: string }[] }[] }).repositories[0]!.workItems;
    const at = (id: number) => {
      const { worktree } = items.find((item) => item.id === id)!;
      const branch = git(worktree, "rev-parse", "--abbrev-ref", "HEAD").trim();
      return { worktree, branch, record: join(workItemDirectory(worktree, branch)!, RECORD_FILE) };
    };
    const { worktree, branch, record } = at(1);
    const heavy = withDecision("", { kind: "local", decided: DECIDED, grounds: "The frame names no store.", by: "crafter", heavy: "A later change moves every draft." });
    // The second work item waits for a read too, so no merge of it moves the base the first merges into.
    writeFileSync(at(2).record, heavy);
    // The kept finding's stage wrote the worktree's own path, which the copied issue leaves out.
    const found = (costs: string, happens: string) => ({ ...metFindingsOf(metBlock(happens, costs), "crafter").steps[0]!, by: "crafter" });
    const files = found("loses", "The archive loses a line.");
    const kept = found("convenience", `The list of ${worktree}/src/a.ts is slow.`);
    writeFileSync(record, [files, kept, ...Array.from({ length: 8 }, (_, each) => found("convenience", `Kept ${String(each)}.`))].reduce(withStep, heavy));
    const shell = join(made.base, "login-shell");
    standIn(shell, `if [ ! -t 0 ]; then printf '\\n__owlery_path=%s\\n' '${dirname(gh.gh[0])}:/usr/bin:/bin'; exit 0; fi\nexec sleep 3600`);
    const app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { gh: gh.gh[0], writeRun: (runDir) => copyFileSync(file, join(runDir, "repositories.json")) });
    running = app;
    const merges = (): string[] => gh.calls().filter((call) => call.includes(` pr merge ${urlOf(1)} `));
    const texts = (selector: string): Promise<string[]> => app.evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].map((each) => each.textContent)`);
    const focus = (front: boolean): Promise<void> => app.evaluate(`(() => { document.hasFocus = () => ${String(front)}; window.dispatchEvent(new Event("${front ? "focus" : "blur"}")); })()`);
    const inbox = async (): Promise<void> => {
      await app.click("#nav-inbox");
      await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector('${LINE}') !== null`, "the inbox");
    };
    const open = async (): Promise<void> => {
      await app.click(LINE);
      await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#view-detail .kept") !== null`, "the view with its kept findings");
    };
    /** Presses a button of the view, which the person scrolls to first. */
    const press = async (selector: string): Promise<void> => {
      await app.evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({ block: "center" })`);
      await app.click(selector);
    };
    /** Where the decision and the list stand once the page has drawn: how far the decision's top stands below the window's and whether its words stand whole in the column, what the column scrolled, and whether the list stands wholly after the decision. */
    const places = (): Promise<{ top: number; scrolled: number; whole: boolean; after: boolean }> =>
      app.evaluate(`(async () => {
        await ${FRAMES_PAST};
        const column = document.getElementById("view-scroll");
        const [box, words, last, list] = [column, document.querySelector("#view-detail [data-heavy] .what"), document.querySelector("#view-detail [data-heavy] .heavy"), document.querySelector("#view-detail .kept")].map((each) => each.getBoundingClientRect());
        const row = document.querySelector("#view-detail [data-heavy]").getBoundingClientRect();
        return { top: words.top, scrolled: column.scrollTop, whole: words.top >= box.top && last.bottom <= Math.min(box.bottom, innerHeight), after: list.top >= row.bottom };
      })()`);

    // The daemon reads some of the branch late, whose rows then come in above the decision the person reads.
    await holdRows(app);
    // Behind another window nothing of the view is read, so the places below hold with the decision unread.
    await focus(false);
    await inbox();
    await app.until(`document.querySelector('${LINE} .decided')?.textContent === "1 heavy, 1 step for you"`, "the line that counts no kept finding");
    await app.until(`document.querySelector('${LINE} .says')?.textContent === "A heavy decision waits for your read before the merge"`, "the line that waits for the read");
    await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 420, deviceScaleFactor: 0, mobile: false });
    await open();
    expect(await app.evaluate(`document.getElementById("pull-request-held").textContent`)).toBe(heavyUnreadSays({ heavy: 1, steps: 0 }));
    expect([await texts("#view-detail .steps h3"), await texts("#view-detail .steps .does")]).toEqual([[STEPS_HEAD], [files.does]]);
    expect([await texts("#view-detail .kept h3"), await texts("#view-detail .kept .does")]).toEqual([[`${KEPT_HEAD}9Show`], []]);
    const closed = await places();
    expect([closed.whole, closed.after, await app.evaluate(`document.querySelector("${SHOWS}").getAttribute("aria-expanded")`)]).toEqual([true, true, "false"]);

    /** Reads that the decision stands in the window where it stood, whole, and the list after it. */
    const inPlace = async (when: string): Promise<void> => {
      const now = await places();
      expect(Math.abs(now.top - closed.top), `${when}, how far the decision moved from ${String(closed.top)} px`).toBeLessThan(IN_PLACE_PX);
      expect([now.whole, now.after], when).toEqual([true, true]);
    };

    // The list is opened by the keyboard, which stays on its button, and moves nothing of the decision.
    await app.evaluate(`document.querySelector("${SHOWS}").focus({ preventScroll: true })`);
    await app.key(SHOWS, { code: "Enter", key: "Enter", windowsVirtualKeyCode: 13, text: "\r" });
    await app.until(`document.querySelectorAll("#view-detail .kept .step").length === 9`, "the list open");
    expect(await app.evaluate(`[document.activeElement === document.querySelector("${SHOWS}"), document.activeElement.getAttribute("aria-expanded")]`)).toEqual([true, "true"]);
    await inPlace("once the list opened");
    expect((await texts("#view-detail .kept .does")).slice(0, 2)).toEqual([`The list of ${worktree}/src/a.ts is slow.`, "Kept 0."]);
    // It stands open over a list the daemon sends, and where the person comes back, at the place they left.
    await app.evaluate(`window.__drawn = document.querySelector("#view-detail .kept")`);
    await letRowsIn(app);
    await app.until("!window.__drawn.isConnected", "the view drawn anew");
    await inPlace("once the view was drawn with rows above");
    expect((await places()).scrolled, "what the column scrolled past, with the rows above").toBeGreaterThan(closed.scrolled);
    await inbox();
    await open();
    await inPlace("once the person came back to the view");
    expect(await texts("#view-detail .kept .step")).toHaveLength(9);

    // The decision is read with the list open, and the merge then waits for no finding.
    expect([await app.evaluate(`document.querySelector("#view-detail [data-heavy] .read").textContent`), merges()]).toEqual([READ_SAYS.unread, []]);
    await focus(true);
    await app.until(`(window.dispatchEvent(new WheelEvent("wheel")), document.querySelector("#view-detail [data-heavy] .read").textContent === ${JSON.stringify(READ_SAYS.read)})`, "the read of the decision");
    await until(() => (merges().length === 1 ? true : undefined), "the merge the read lets go");

    // Each finding's row copies its own issue, on the app's own clipboard, and no other step's does.
    expect(await app.evaluate<string>("window.owlery.clipboardText()")).toBe("");
    for (const [row, step] of [[".steps .step", files], [".kept .step", kept]] as const) {
      await press(`#view-detail ${row} button.copy-issue`);
      const issue = issueText(findingIssue(step, branch, [worktree])!);
      // The clipboard is read with a promise, which a wait of the page refuses, so the case awaits it at each reading.
      await until(async () => ((await app.evaluate<string>("window.owlery.clipboardText()")) === issue ? true : undefined), `the issue of ${step.does}`, { poll: PAGE_POLL_MS });
      await app.until(`document.getElementById("status").textContent.includes(${JSON.stringify(FINDING_COPIED_SAYS)})`, "the status line's sentence");
      expect(issue).not.toContain(worktree);
    }

    // The record holds the person's mark on a kept finding, as on any step.
    await press("#view-detail .kept .step button[data-keyboard^='take ']");
    await app.until(`document.querySelector("#view-detail .kept .step.taken .taken")?.textContent === "Taken"`, "the kept finding marked taken");
    expect(readDecisionRecord(readFileSync(record, "utf8")).steps.map(({ state }) => state).slice(0, 3)).toEqual(["left", "taken", "left"]);
  }, 180_000);
});
