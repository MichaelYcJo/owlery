// The view of the screenshot run that shows the dialog that publishes a draft
// release (#1259, `frame/design.md` *Scope* item 9), with the note composed
// from the changelog fragments of two pull requests, apart from
// ./screenshots-views.ts, which stands near its limit of lines. The view
// gives the scene repository the tag `v0.3.0` of the stand-in's draft
// "Release 0.3.0" (fixtures/sample-gh/gh) on two commits that each add a
// fragment, and the release tag `v0.2.1` on the branch's head before them,
// made with git's plumbing so no branch, no working tree and no index of the
// repository moves. It opens the drafts' group, presses "Publish…" on that
// draft's row and waits for the note. Nothing is pressed that publishes, and
// the stand-in answers no call that does; the leave closes the dialog with
// "Cancel" and deletes the two tags, so every other view draws the
// repository as the scene made it.
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { app, made } from "./screenshots-app";
import { git } from "./repositories";

/** The view this file draws. */
type PublishDraftView = "publish-draft";

/** The draft's tag, which the stand-in's draft "Release 0.3.0" carries, the release tag before it, and that draft's page, which its row in the inbox names. */
const TAG = "v0.3.0";
const BEFORE = "v0.2.1";
const PAGE = "https://github.com/owner/project/releases/tag/untagged-a3f9c1d20b7e";
/** The fragments the tag's range adds, each with the subject of the squash commit that adds it, invented examples. */
const FRAGMENTS = [
  { path: "agentory/threads/1781000200-export-the-ledger-as-csv/changelog.md", text: "# Changelog: export the ledger as CSV\n\nA repository's ledger exports as a CSV file, one row for each stage, from the repository's menu.\n", subject: "feat: export the ledger as CSV (#41)" },
  { path: "agentory/threads/1781000300-group-the-history-by-week/changelog.md", text: "# Changelog: group the history by week\n\nThe history groups the finished work items under the week they finished in.\n", subject: "feat: group the history by week (#42)" },
];
/** The note the daemon composes from them (H3), the oldest first. */
const NOTE = "#41\n## Export the ledger as CSV\n\nA repository's ledger exports as a CSV file, one row for each stage, from the repository's menu.\n\n#42\n## Group the history by week\n\nThe history groups the finished work items under the week they finished in.";

/** Tags the branch's head `v0.2.1`, and `v0.3.0` two commits after it, each adding a fragment, built under an index of the view's own so nothing the repository's checkout holds moves. */
function tagTheRelease(): void {
  const index = join(made.base, "publish-draft.index");
  const run = (args: readonly string[], input?: string): string => execFileSync("git", args, { cwd: made.repo, env: { ...process.env, GIT_INDEX_FILE: index }, encoding: "utf8", input }).trim();
  let commit = git(made.repo, "rev-parse", "HEAD").trim();
  git(made.repo, "tag", BEFORE, commit);
  run(["read-tree", commit]);
  for (const { path, text, subject } of FRAGMENTS) {
    const blob = run(["hash-object", "-w", "--stdin"], text);
    run(["update-index", "--add", "--cacheinfo", `100644,${blob},${path}`]);
    commit = run(["commit-tree", run(["write-tree"]), "-p", commit, "-m", subject]);
  }
  git(made.repo, "tag", TAG, commit);
  rmSync(index, { force: true });
}

/** The ways to the front and back of the view. `drafts` is the view that scrolls the inbox to the group of draft releases, which ./screenshots-views.ts passes in. */
export function publishDraftViews(drafts: () => Promise<void>): { show: Record<PublishDraftView, () => Promise<void>>; leave: Partial<Record<PublishDraftView, () => Promise<void>>> } {
  return {
    show: {
      "publish-draft": async () => {
        tagTheRelease();
        await drafts();
        await app.click(`#inbox-lines .draft-item:has(> .draft[data-draft="${PAGE}"]) > button.publish`);
        await app.until(`document.getElementById("publish-draft-dialog").open && document.getElementById("publish-draft-note").value === ${JSON.stringify(NOTE)} && document.getElementById("publish-draft-says").textContent === "The note holds the changelog fragments of 2 pull requests merged since ${BEFORE}." && document.getElementById("publish-draft-latest").checked && !document.getElementById("publish-draft-submit").disabled`, "the dialog that publishes the draft with the note of its two pull requests");
      },
    },
    leave: {
      "publish-draft": async () => {
        // The dialog closes with nothing published, the view's two tags go, and the list scrolls back to its top.
        await app.click("#publish-draft-cancel");
        await app.until(`!document.getElementById("publish-draft-dialog").open`, "the dialog that publishes the draft closed");
        git(made.repo, "tag", "--delete", TAG, BEFORE);
        await app.evaluate(`document.getElementById("inbox-lines").scrollTop = 0`);
      },
    },
  };
}
