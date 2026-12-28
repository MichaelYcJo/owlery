// The views of the screenshot run that show the tabs of panes at work and
// what a close of one asks (#2076), apart from ./screenshots-views.ts, which
// stands near its limit of lines. They stand on the work item the scene
// makes with an agent at work, with a second Claude Code pane opened from
// the head's button, whose session finishes its turn beside an agent it
// started, told to the daemon as the hooks' own command tells it.
//
// The view `pane-at-work` shows both tabs with the working mark, the first
// beside the stage and the second on it, and `close-asks` the dialog the
// second tab's close mark opens over them. Each view's leave closes the pane
// it opened, so every later view finds the one pane the scene made.
import { app, feed, listed, openLine } from "./screenshots-app";
import { AT_WORK, WORK_ITEMS } from "./screenshots-scene";

/** The views this file draws, in the order the run draws them. */
export type PaneAtWorkView = "pane-at-work" | "close-asks";

const AT_WORK_ID = WORK_ITEMS.findIndex(({ title }) => title === AT_WORK) + 1;
/** The labels of the panes' tabs that carry the working mark. */
const MARKED = `[...document.querySelectorAll("#tabs .tab .label:has(.state-icon.working)")].map((label) => label.textContent).join()`;
const TAB_COUNT = `document.querySelectorAll("#tabs .tab").length`;
/** The panes of the work item at work, in the order they were opened. */
const own = async (): Promise<number[]> => (await listed()).sessions.filter((session) => session.workItemId === AT_WORK_ID && session.kind === "claude").map(({ id }) => id).sort((a, b) => a - b);

/** Opens the second pane and tells the daemon that its turn ended beside an agent. */
async function paneBesideAgent(): Promise<void> {
  await openLine(AT_WORK_ID);
  await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(AT_WORK)}`, `the view of ${AT_WORK}`);
  const before = await app.evaluate<number>(TAB_COUNT);
  await app.evaluate(`(() => { for (const button of document.querySelectorAll("#pane-buttons button")) button.toggleAttribute("data-pressed-here", button.textContent === "+ Claude Code"); })()`);
  await app.click(`#pane-buttons button[data-pressed-here]`);
  await app.until(`${TAB_COUNT} === ${String(before + 1)}`, `a second Claude Code pane in the view of ${AT_WORK}`);
  const pane = (await own()).at(-1) as number;
  feed(pane, { hook_event_name: "SubagentStart", agent_id: "a1", agent_type: "general-purpose" });
  feed(pane, { hook_event_name: "Stop", background_tasks: [{ id: "a1", type: "subagent", status: "running" }] });
  await app.until(`${MARKED} === "Claude Code 1,Claude Code 2" && document.querySelector("#tabs .tab.shown .label")?.textContent === "Claude Code 2" && document.getElementById("strip-state").textContent === "Working"`, "both tabs with the working mark, the second on the stage at work by its agent alone");
}

/** Closes the pane the view opened through the daemon. */
async function closeAgain(): Promise<void> {
  await listed({ type: "close", id: (await own()).at(-1) as number });
  await app.until(`${MARKED} === "Claude Code"`, `the one Claude Code pane of ${AT_WORK} again`);
}

/** The views' ways to the front and back. */
export const paneAtWorkViews: { show: Record<PaneAtWorkView, () => Promise<void>>; leave: Record<PaneAtWorkView, () => Promise<void>> } = {
  show: {
    "pane-at-work": paneBesideAgent,
    "close-asks": async () => {
      await paneBesideAgent();
      await app.click("#tabs .tab.shown .close");
      await app.until(`document.getElementById("close-pane-dialog").open && document.getElementById("close-pane-sentence").textContent === "An agent that Claude Code 2 started is still working. Closing the pane ends that agent."`, "the dialog that asks before the close, naming the agent");
    },
  },
  leave: {
    "pane-at-work": closeAgain,
    "close-asks": async () => {
      await app.click("#close-pane-cancel");
      await app.until(`!document.getElementById("close-pane-dialog").open`, "the dialog closed at Cancel");
      await closeAgain();
    },
  },
};
