// The view of the screenshot run that shows the dialog "Open a release" with
// a milestone's issues picked (#919, `frame/design.md` *Scope* item 7), and
// the scene repository's closed, closing and open releases the run stores,
// each with what its close says (#1107, A14), and the open one with the issues
// of its milestone and "Hand over" on each open one (#1238), apart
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
type ReleaseView = "release";

/** The version the view types, and the folder of the remote it gives the scene repository, under the scene's folder. */
const RELEASE_VERSION = "0.4.0";
const REMOTE_FOLDER = "release-remote.git";

/** How the text of the rows of the stored releases starts once each read of a close kept its sentence, which shows no backtick, since the dialog draws each run between backticks as code: the closed one's tag and merge commit, the closing one's pull request and the wait for the person's merge, and the open one's failed fetch. */
const RELEASE_ROWS = ["Release 0.1.0, on release/v0.1.0: closed, tagged v0.1.0 on the merge commit 4b825dc.", "Release 0.2.0, on release/v0.2.0: closing through its pull request #12. The release's pull request #12 waits for your merge into main", "Release 0.2.1, on release/v0.2.1: open. Owlery could not read the close of release 0.2.1", "Release 0.3.0, on release/v0.3.0: closed, tagged v0.3.0 on the merge commit e3b0c44. Its build waits as a draft on GitHub, to be published."];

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
        // The list of work items is scrolled to its top, since a row that stands under the repository's menu takes its press.
        await app.evaluate(`document.getElementById("repositories").scrollTop = 0`);
        await app.click(`#repositories section[data-repository="1"] .repository-menu`);
        await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
        await app.evaluate(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
        await app.until(`document.getElementById("release-dialog").open && document.querySelectorAll("#release-issues input").length === 2`, "the dialog with the first milestone's issues");
        await app.click(`#release-issues li:nth-child(1) input`);
        await app.click(`#release-issues li:nth-child(2) input`);
        await app.evaluate(`(() => { const field = document.getElementById("release-version"); field.value = ${JSON.stringify(RELEASE_VERSION)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
        await app.until(`document.getElementById("release-plan").textContent.startsWith("Cuts release/v${RELEASE_VERSION} on origin from main.") && document.querySelectorAll("#release-picks li").length === 2`, "the plan of the version, with both issues picked");
        // The releases' rows, once each read of the closing and the open release's close has kept its sentence.
        await app.until(`(() => { const rows = [...document.querySelectorAll("#release-releases > li > span")].map((span) => span.textContent); return rows.length === 4 && ${JSON.stringify(RELEASE_ROWS)}.every((start, index) => rows[index].startsWith(start)); })()`, "the releases' rows with what each close says");
        // Only the closed release whose tag a draft names offers the press that opens the draft, and "Publish…" after it: the closed 0.1.0 holds no button, the closing 0.2.0 holds the two of its merge answer, and the open 0.2.1 holds "Hand over" on each of its milestone's two open issues, which sends once its row says what a hand-over's work item runs (#1238).
        await app.until(`(() => { const rows = [...document.querySelectorAll("#release-releases > li")]; return rows.length === 4 && rows.map((row) => row.querySelectorAll("button:not([disabled])").length).join() === "0,2,2,2" && rows[2].lastElementChild.textContent.startsWith("A hand-over's work item"); })()`, "the two presses of the closed release's draft, and Hand over on the open release's two issues");
        const press = await app.evaluate<string>(`(() => { const button = document.querySelector("#release-releases > li:nth-child(4) button"); return [button.textContent, button.className, button.title].join("|"); })()`);
        if (press !== "Open the draft|quiet|Opens the draft on GitHub, where it is edited and published") throw new Error(`The closed release's press reads ${press}`);
        await app.evaluate(`document.getElementById("release-head").scrollIntoView({ block: "start" })`);
        // The releases' list scrolls to the open release's row, so the shot shows its milestone's issues with "Hand over", the closed ones and the setup a hand-over runs, and the closed release's draft under it (#1238).
        await app.evaluate(`(() => { const list = document.getElementById("release-releases"); list.scrollTop = list.children[2].offsetTop - list.offsetTop; })()`);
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
