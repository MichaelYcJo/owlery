// The menu of a field, a `select`, drawn by the page in a built-app case. The
// app leaves that menu to the system, and macOS opens none for a window that
// no display shows, as the window of a start in the background is, nor in a
// session whose screen is locked (#2060, #496). Drawn by the page, the menu
// opens in both, answers to `:open` as the system's does, and takes the keys
// of the debugging port, which the system's does not.
import type { BuiltApp } from "./built-app";

/**
 * Has the page draw the menu of each `select` the selector finds, until the
 * page loads again or the case calls what this answers. What the case holds
 * is then the page's own part, such as the hold on what the daemon answers
 * while a menu stands open (`src/renderer/draws.ts`), and not that the
 * system's menu opens.
 */
export async function menuInPage(app: BuiltApp, select: string): Promise<() => Promise<void>> {
  await app.evaluate(`(() => { const form = document.createElement("style"); form.id = "menu-in-page"; form.textContent = ${JSON.stringify(`${select}, ${select}::picker(select) { appearance: base-select; }`)}; document.head.append(form); })()`);
  return () => app.evaluate(`document.getElementById("menu-in-page")?.remove()`);
}
