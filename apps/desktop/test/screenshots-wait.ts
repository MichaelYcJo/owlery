// The view of the screenshot run that shows a build that waits for other work
// (#1248, `frame/design.md` *Scope* item 5), apart from ./screenshots-views.ts,
// which stands near its limit of lines. The scene stores a work item whose
// chain rests on the work its build is built after, and its plan names two
// issues no work item of the scene holds, so the daemon keeps the chain at
// rest and lists both. `build-waits` is that work item's view with the dialog
// of "Start without…" open over it, before anything is typed.
import { app, openLine, WAITS_ID } from "./screenshots-app";
import { WAITED_ISSUES, WAITS } from "./screenshots-scene";

/** The view this file draws. */
export type WaitView = "build-waits";

const ISSUES = JSON.stringify(WAITED_ISSUES.map((issue) => `Owlery holds no work item for #${String(issue)} on \`main\``));
const rows = (list: string): string => `JSON.stringify([...document.querySelectorAll("#${list} li")].map((row) => row.textContent)) === ${JSON.stringify(ISSUES)}`;

/** The way to the front and back of the view. */
export const waitViews: { show: Record<WaitView, () => Promise<void>>; leave: Partial<Record<WaitView, () => Promise<void>>> } = {
  show: {
    "build-waits": async () => {
      await openLine(WAITS_ID);
      await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(WAITS)} && !document.getElementById("view-wait").hidden && ${rows("wait-issues")}`, `the view of ${WAITS}, whose place lists the two issues its build waits for`);
      await app.click("#wait-without");
      await app.until(`document.getElementById("without-dialog").open && ${rows("without-issues")} && document.getElementById("without-submit").disabled`, `the dialog of "Start without…" with the two issues, and "Start" off`);
    },
  },
  leave: {
    "build-waits": async () => {
      // A cancel writes nothing: the chain rests as the run stored it.
      await app.click("#without-cancel");
      await app.until(`!document.getElementById("without-dialog").open && !document.getElementById("view-wait").hidden`, "the dialog of Start without… closed over the place of the wait");
    },
  },
};
