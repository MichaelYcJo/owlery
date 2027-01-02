// The views of the screenshot run that show a delegated merge GitHub did not
// make (#1641, `frame/design.md` M13), apart from ./screenshots-views.ts,
// which stands near its limit of lines. The scene stores a cleared work item
// whose merge the person gave Owlery, and the stand-in for `gh`
// (fixtures/sample-gh/gh) refuses that one merge and reads its pull request
// open after it, so no call reaches GitHub. `merge-left` is that work item's
// view with why under its pull request, and with where the repository's push
// hook ran (#2086), over "Merge", and `merge-left-line`
// is the inbox with its line picked among the lines that wait.
import { WATCH_ASKS_AGAIN } from "../src/daemon/merge-end";
import { app, MERGE_LEFT_ID, openLine } from "./screenshots-app";
import { MERGE_LEFT } from "./screenshots-scene";

/** The views this file draws. */
export type MergeLeftView = "merge-left" | "merge-left-line";

const LINE = `#inbox-lines button[data-work-item="${String(MERGE_LEFT_ID)}"]`;
/** What the daemon holds the merge with: the stand-in's refusal, the check the rules on `main` require that the pull request lists no run of, and when Owlery asks again. */
const HELD = `Owlery's merge did not go through: gh pr merge exited with code 1: GraphQL: Required status check "unit" is expected. (mergePullRequest). The rules on main require \`unit\`, of which GitHub lists no passed run at the head. ${WATCH_ASKS_AGAIN}`;

/** Opens the work item's view, once it says why the merge did not go through over a "Merge" a person can press. */
async function open(): Promise<void> {
  await openLine(MERGE_LEFT_ID);
  await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(MERGE_LEFT)} && document.getElementById("pull-request-held").textContent === ${JSON.stringify(HELD)} && document.getElementById("pull-request-push-hooks").textContent.startsWith("The repository's push hook ran in the repository's main checkout") && document.getElementById("pull-request-act").textContent === "Merge" && !document.getElementById("pull-request-act").disabled`, `the view of ${MERGE_LEFT}, which says why GitHub did not merge its pull request and where the push hook ran, over "Merge"`);
}

/** The ways to the front and back of the views. */
export const mergeLeftViews: { show: Record<MergeLeftView, () => Promise<void>>; leave: Partial<Record<MergeLeftView, () => Promise<void>>> } = {
  show: {
    "merge-left": async () => {
      await open();
      await app.until(`[...document.querySelectorAll("#back .stage")].length > 0`, `the inspection sheet of ${MERGE_LEFT} drawn`);
      await app.evaluate(`document.getElementById("pull-request-offer").scrollIntoView({ block: "end" })`);
    },
    "merge-left-line": async () => {
      // The inbox picks the line of the view that was open last.
      await open();
      await app.click("#nav-inbox");
      await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector('${LINE}')?.classList.contains("selected") && document.querySelector('${LINE} .says')?.textContent === "GitHub did not merge the pull request" && document.querySelector('${LINE} .state-icon.waiting') !== null`, "the line that waits and says GitHub did not merge the pull request");
      await app.evaluate(`document.querySelector('${LINE}').scrollIntoView({ block: "nearest" })`);
    },
  },
  leave: {
    // The list is scrolled back to its top, as every other view draws it.
    "merge-left-line": () => app.evaluate(`document.getElementById("inbox-lines").scrollTop = 0`),
  },
};
