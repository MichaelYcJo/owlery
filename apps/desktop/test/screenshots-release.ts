// The view of the screenshot run that shows the dialog "Open a release" with
// a milestone's issues picked (#919, `frame/design.md` *Scope* item 7), apart
// from ./screenshots-views.ts, which stands near its limit of lines. The
// stand-in for `gh` (fixtures/sample-gh/gh) lists the repository's open
// milestones and a milestone's open issues, and reads that no milestone of
// the release's title stands. The view gives the scene repository a remote
// `origin` of its own for the plan to read, a bare repository under the
// scene's folder, and its leave takes it back, so no other view draws one.
// Nothing is pressed that opens the release, so nothing is pushed or written.
import { join } from "node:path";
import { app, made } from "./screenshots-app";
import { git } from "./repositories";

/** The view this file draws. */
export type ReleaseView = "release";

/** The version the view types, and the folder of the remote it gives the scene repository, under the scene's folder. */
export const RELEASE_VERSION = "0.3.0";
const REMOTE_FOLDER = "release-remote.git";

/** The ways to the front and back of the view. `inbox` is the view that puts the inbox in front, which ./screenshots-views.ts passes in. */
export function releaseViews(inbox: () => Promise<void>): { show: Record<ReleaseView, () => Promise<void>>; leave: Partial<Record<ReleaseView, () => Promise<void>>> } {
  return {
    show: {
      release: async () => {
        // The dialog opened from the scene repository's menu, with the first milestone's two issues picked and the version typed, once the plan says what the release takes.
        const remote = join(made.base, REMOTE_FOLDER);
        git(made.base, "init", "--quiet", "--bare", remote);
        git(made.repo, "remote", "add", "origin", remote);
        git(made.repo, "push", "--quiet", "origin", "main");
        await inbox();
        await app.click(`#repositories section[data-repository="1"] .repository-menu`);
        await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
        await app.evaluate(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
        await app.until(`document.getElementById("release-dialog").open && document.querySelectorAll("#release-issues input").length === 2`, "the dialog with the first milestone's issues");
        await app.click(`#release-issues li:nth-child(1) input`);
        await app.click(`#release-issues li:nth-child(2) input`);
        await app.evaluate(`(() => { const field = document.getElementById("release-version"); field.value = ${JSON.stringify(RELEASE_VERSION)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
        await app.until(`document.getElementById("release-plan").textContent.startsWith("Cuts release/v${RELEASE_VERSION} on origin from main.") && document.querySelectorAll("#release-picks li").length === 2`, "the plan of the version, with both issues picked");
        await app.evaluate(`document.getElementById("release-head").scrollIntoView({ block: "start" })`);
      },
    },
    leave: {
      release: async () => {
        // The dialog closes, and the scene repository's remote is taken back, which no other view draws.
        await app.click("#release-cancel");
        await app.until(`!document.getElementById("release-dialog").open`, "the dialog Open a release closed");
        git(made.repo, "remote", "remove", "origin");
      },
    },
  };
}
