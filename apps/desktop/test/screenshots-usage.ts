// The view of the screenshot run that shows the usage panel open over the
// usage meter, with the parked work item's view in front (#73, `frame/design.md`
// *Scope* item 8), apart from ./screenshots-views.ts, which stands near its
// limit of lines. The parked work item is set to the account the scene hands
// over, and its shell pane runs under it, so that account is the one in front:
// its block stands first, marked "In front", with its two limit values, counts
// that pane and offers no refresh, and its 5-hour window says when it would
// reach its limit by the values the scene keeps since that window's reset.
import { KEYS } from "./built-app-presses";
import { app } from "./screenshots-app";
import { HANDED, HANDED_ID } from "./screenshots-scene";

/** The view this file draws. */
export type UsageView = "usage";

/** The ways to the front and back of the view. `parked` is the view that puts the parked work item's view in front, which ./screenshots.test.ts passes in. */
export function usageViews(parked: () => Promise<void>): { show: Record<UsageView, () => Promise<void>>; leave: Partial<Record<UsageView, () => Promise<void>>> } {
  const first = `#usage-blocks .usage-block:first-child`;
  return {
    show: {
      usage: async () => {
        await parked();
        await app.until(`document.getElementById("usage-meter").title.startsWith(${JSON.stringify(`Usage of ${HANDED}:`)}) && document.querySelector("#usage-meter .usage-share").textContent === "42%"`, `the meter of ${HANDED}, at its fullest window's share`);
        await app.click("#usage-meter");
        await app.until(`!document.getElementById("usage-panel").hidden && document.querySelector("${first}")?.dataset.account === "${String(HANDED_ID)}" && document.querySelector("${first} .in-front") !== null && document.querySelectorAll("${first} .usage-window").length === 2 && document.querySelector("${first} .usage-runs span")?.textContent === "1 pane runs under it" && document.querySelector("${first} .usage-refresh") === null`, `the usage panel with ${HANDED} first, in front, with its two windows and its pane, and no refresh`);
        await app.until(`document.querySelector("${first} .usage-window .window-says")?.textContent.includes("would reach its limit")`, `the 5-hour window's row of ${HANDED} saying when it would reach its limit`);
      },
    },
    leave: {
      usage: async () => {
        await app.key("#usage-panel", KEYS.Escape);
        await app.until(`document.getElementById("usage-panel").hidden`, "the usage panel closed");
      },
    },
  };
}
