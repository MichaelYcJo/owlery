// What puts away the unsaved edits a failed case left in the Files tab of the
// built app, for the hook that puts the app at rest (`built-app.ts`,
// `atRestAfterFailure`). An edit left unsaved has the window ask before each
// other file a later case opens, and the daemon gives it back after a reload,
// so one failed case would fail every later one. It goes as a person lets it
// go: another file of the tree is pressed, and "Discard" in the dialog that
// asks. A reload of the page would take what the file's cases noted in it.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { UNSAVED_EDITS_FOLDER } from "../src/daemon/unsaved-edits";
import type { BuiltApp } from "./built-app";
import { PAGE_POLL_MS, STATE_MS, until } from "./waits";

/** The page's expression of the id of the work item whose tab "Files" carries the unsaved mark, as the view was last drawn, or 0 where it carries none. */
const MARKED = `Number(document.querySelector("#place-tabs .tab.files .unsaved-mark")?.closest(".tab").querySelector(".label").dataset.keyboard.split(" ")[1] ?? 0)`;
/** The page's expression that holds while the dialog that asks before another file opens over an unsaved edit stands open. */
const ASKS = `document.getElementById("discard-edit-dialog").open`;
const CONFIRM = "#discard-edit-confirm";

/** The path of the unsaved edit the daemon keeps for each work item, by the work item's id, as the run folder of the app's daemon holds it. */
function keptByDaemon(userData: string): Map<number, string> {
  const folder = join(userData, "run", UNSAVED_EDITS_FOLDER);
  const kept = new Map<number, string>();
  let names: string[] = [];
  try {
    names = readdirSync(folder);
  } catch (error) {
    // The daemon makes the folder with the first edit it keeps.
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  for (const name of names) {
    const id = Number(/^(\d+)\.json$/u.exec(name)?.[1]);
    if (Number.isNaN(id)) continue;
    try {
      kept.set(id, (JSON.parse(readFileSync(join(folder, name), "utf8")) as { path: string }).path);
    } catch (error) {
      // The daemon let the edit go between the two reads.
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }
  return kept;
}

/**
 * Lets each unsaved edit go that the page shows on the tab "Files" of the view
 * drawn last, or that the daemon keeps for a work item the sidebar lists: it
 * puts the work item's Files tab in front, presses the first file of its
 * tree that is not the edited one, and "Discard" where the window asks, and
 * ends once neither the page nor the daemon holds the edit. Each step waits
 * no longer than `STATE_MS`, and none past `by`, so a step that never comes
 * is the one the failure names.
 */
export async function letUnsavedEditsGo(app: Pick<BuiltApp, "userData" | "evaluate" | "until" | "click">, by: number): Promise<void> {
  const left = (): number => Math.min(STATE_MS, Math.max(0, by - Date.now()));
  const marked = await app.evaluate<number>(MARKED);
  for (const id of new Set([...(marked === 0 ? [] : [marked]), ...keptByDaemon(app.userData).keys()])) {
    const line = `#repositories button[data-work-item="${String(id)}"]`;
    const files = `document.querySelector('#place-tabs .tab.files .label[data-keyboard="place ${String(id)} files"]')`;
    const inView = `!document.getElementById("work-item-view").hidden && ${files} !== null`;
    // The window lets the edit of an archived or a deleted work item go by itself.
    if (!(await app.evaluate<boolean>(`document.querySelector('${line}') !== null`))) continue;
    if (!(await app.evaluate<boolean>(inView))) await app.click(line, {}, left());
    await app.until(inView, `the view of the work item ${String(id)}, whose unsaved edit a failed case left`, left());
    if (!(await app.evaluate<boolean>(`${files}.closest(".tab").classList.contains("active")`))) await app.click("#place-tabs .tab.files .label", {}, left());
    const edited = keptByDaemon(app.userData).get(id) ?? "";
    // The path of the first file of the tree other than the edited one, its row brought in sight, or nothing where no such row stands.
    const other = `(() => { const edited = [${JSON.stringify(edited)}, document.querySelector("#files .file-head .path")?.textContent]; const row = [...document.querySelectorAll('#files .tree-row[data-kind="file"]')].find((each) => !edited.includes(each.dataset.path)); if (!row) return ""; row.scrollIntoView({ block: "nearest" }); return row.dataset.path; })()`;
    await app.until(`${other} !== ""`, "a file of the tree beside the one whose unsaved edit a failed case left", left());
    const path = await app.evaluate<string>(other);
    await app.click(`#files .tree-row[data-path=${JSON.stringify(path)}]`, {}, left());
    // An edit the page let go already, which the daemon has not heard of, is asked about no more.
    await app.until(`${ASKS} || ${MARKED} === 0`, `the dialog that asks before ${path} opens over the unsaved edit a failed case left`, left());
    if (await app.evaluate<boolean>(ASKS)) await app.click(CONFIRM, {}, left());
    await app.until(`!${ASKS} && ${MARKED} === 0`, `the unsaved edit a failed case left let go, with ${path} opened over it`, left());
    await until(() => (keptByDaemon(app.userData).has(id) ? undefined : true), `the daemon keeping no unsaved edit of the work item ${String(id)}`, { ms: left(), poll: PAGE_POLL_MS });
  }
}
