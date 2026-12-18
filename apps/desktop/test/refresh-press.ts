// A built-app case's press of the sidebar's refresh button, taken and
// answered (issue #1516). The window keeps one refresh request at a time and
// drops a press made while one is under way (src/renderer/refresh.ts). The
// daemon answers a request only once its read of git has ended, and the
// watch's own `inbox` can draw the request's result before that, so a case
// that read the result and pressed again could press into the request still
// under way. The press then reached no daemon, and the pull request it was to
// read again was read only at the watch's next read of it.
//
// The button carries `aria-busy` from the press that sends a request to the
// daemon's answer, or to the window's own end of the wait, and no other time.
// So the press here waits for the button at rest, presses, and waits for it at
// rest again. A press through `BuiltApp`'s presses returns once the page has
// handled it, so the mark stands by then where the press sent a request.
import type { BuiltApp } from "./built-app";

/** The page's expression that holds while no refresh request of the window is under way. */
const AT_REST = `!document.getElementById("refresh-lists").hasAttribute("aria-busy")`;

/**
 * Presses the refresh button once the window's earlier request has ended, and
 * returns once the request this press sent has ended. `by` says how the press
 * is made: `"mouse"`, a click of the mouse as a person's, and `"page"`, the
 * page's own click, for a case whose button stands behind a modal dialog.
 */
export async function pressRefresh(app: BuiltApp, by: "mouse" | "page" = "mouse"): Promise<void> {
  await app.until(AT_REST, "the refresh button at rest, no earlier refresh under way, before the case's press");
  if (by === "mouse") await app.click("#refresh-lists");
  else await app.evaluate(`document.getElementById("refresh-lists").click()`);
  await app.until(AT_REST, "the daemon's answer to the refresh the case pressed");
}
