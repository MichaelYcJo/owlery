// The views of the screenshot run that show a file of the Files tab being
// edited and a file held read-only (#1083), and a workflow file the loaders
// refuse (#350), apart from ./screenshots-views.ts, which stands near its
// limit of lines. They stand on the view `files`, which opens the finished
// work item's Korean file, on the work item the scene makes with an agent at
// work, and on the one whose worktree holds the refused workflow file.
import { app } from "./screenshots-app";
import { ALONE, AT_WORK, REFUSED_FILE, REFUSED_MODEL, WORK_ITEMS } from "./screenshots-scene";

/** The views this file draws, in the order the run draws them. */
export type EditView = "file-edit" | "file-held" | "workflow-edit";

/** The drawing of the open file, and the head's mark, field and "Save". */
const CONTENT = "#files .file-text .cm-content";
const UNSAVED = "#place-tabs .tab.files .unsaved-mark";
/** The sentence the daemon gives while a session of the work item, or an agent it started, works (`src/daemon/word-tries.ts`). */
const WORKING = "A session of the work item, or an agent it started, is working.";
/** What the case types into the file, ASCII so the keys stand for what they type. */
const TYPED = " Also in Korean.";
/** The key that moves the caret to its line's end. */
const END = { key: "End", code: "End", windowsVirtualKeyCode: 35 };

/**
 * The views' ways to the front and back. `files` is the view that opens
 * the finished work item's Files tab with its Korean file drawn, which
 * ./screenshots-views.ts passes in.
 */
export function editViews(files: () => Promise<void>): { show: Record<EditView, () => Promise<void>>; leave: Partial<Record<EditView, () => Promise<void>>> } {
  return {
    show: {
      "file-edit": async () => {
        // The finished work item's Korean file typed into, at the end of its first line: the unsaved mark on the head and on the tab "Files", the message field and "Save", and the place of the way back, which the save will offer once its commit lapses the inspection.
        await files();
        const first = `${CONTENT} .cm-line`;
        await app.click(first);
        await app.key(CONTENT, END);
        await app.type(CONTENT, TYPED);
        await app.until(`document.querySelector("${UNSAVED}") && document.querySelector("#files .file-head .unsaved-mark:not([hidden])") && document.querySelector("#files .file-head .save-message:not([hidden])") && document.querySelector("#files .file-head button.save:not([hidden]):not([aria-disabled])") && document.querySelector("${CONTENT}").getAttribute("contenteditable") === "true"`, "the Korean file edited, with the unsaved mark, the message field and Save");
      },
      "file-held": async () => {
        // A file of the work item whose agent is at work, in its Files tab: drawn read-only, the head saying what holds it, with no caret.
        const id = WORK_ITEMS.findIndex(({ title }) => title === AT_WORK) + 1;
        // The work item made last stands under the sidebar's foot until its line is scrolled into sight.
        await app.evaluate(`document.querySelector('#repositories button[data-work-item="${String(id)}"]').scrollIntoView({ block: "center" })`);
        await app.click(`#repositories button[data-work-item="${String(id)}"]`);
        await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(AT_WORK)}`, `the view of ${AT_WORK}`);
        await app.click("#place-tabs .tab.files .label");
        await app.until(`document.querySelector('#files .tree-row[data-path=".gitignore"]')`, "the work item's Files tab with its top listed");
        await app.click(`#files .tree-row[data-path=".gitignore"]`);
        await app.until(`document.querySelector("#files .file-head .path")?.textContent === ".gitignore" && document.querySelector("${CONTENT} .cm-line") && document.querySelector("${CONTENT}").getAttribute("contenteditable") === "false" && document.querySelector("#files .file-held:not([hidden])")?.textContent === ${JSON.stringify(WORKING)}`, "the file drawn read-only, with the sentence of what holds it");
      },
      "workflow-edit": async () => {
        // The workflow file the loaders refuse, in the Files tab of the work item whose worktree holds it: the loader's sentence in the file's head, and the line of the refused model marked.
        const line = `#repositories button[data-work-item="${String(WORK_ITEMS.findIndex(({ title }) => title === ALONE) + 1)}"]`;
        await app.evaluate(`document.querySelector('${line}').scrollIntoView({ block: "center" })`);
        await app.click(line);
        await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(ALONE)}`, `the view of ${ALONE}`);
        await app.click("#place-tabs .tab.files .label");
        // Its folders open one after another, each listed before the next is pressed.
        for (const path of ["agentory", "agentory/workflows", REFUSED_FILE]) {
          await app.until(`document.querySelector('#files .tree-row[data-path="${path}"]')`, `${path} listed`);
          if (path === REFUSED_FILE || !(await app.evaluate<boolean>(`Boolean(document.querySelector('#files .tree-row[data-path^="${path}/"]'))`))) await app.click(`#files .tree-row[data-path="${path}"]`);
        }
        await app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(REFUSED_FILE)} && document.querySelector('#files .draft-reading.refused[aria-busy="false"]')?.textContent.includes(${JSON.stringify(`it names "${REFUSED_MODEL}"`)}) && document.querySelector("${CONTENT} .cm-line.diff-marked")?.textContent.includes(${JSON.stringify(REFUSED_MODEL)})`, "the refused workflow file, with the loader's sentence and the marked line");
      },
    },
    leave: {
      "file-edit": async () => {
        // The typed text is undone, so no edit stays kept for the views that follow, and the tab "Files" carries no mark.
        for (let presses = 0; presses < 20 && (await app.evaluate<boolean>(`Boolean(document.querySelector("${UNSAVED}"))`)); presses += 1) await app.key(CONTENT, { key: "z", code: "KeyZ", windowsVirtualKeyCode: 90, modifiers: 4 });
        await app.until(`!document.querySelector("${UNSAVED}")`, "the typed text undone");
      },
    },
  };
}
