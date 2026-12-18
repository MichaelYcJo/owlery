// layer: app
// #66's control beside the merge button of a work item's view in the built
// app (`src/renderer/merge-pull-request.ts`, phase 3 of #67): the app started
// once, in the background, on a temporary repository whose main branch holds
// the records root, with a broad gate that passes after one second. The run
// folder stores one work item whose records hold a chain's cleared
// inspection and, after it, one commit by hand, which lapses it, with its
// pull request open at that commit. The case names its stand-in for `gh` to
// the start, which puts its folder first on the PATH the login shell answers
// with, in place of the suite's stand-in, which answers no call
// (`built-app.ts#BuiltApp.start`), so the watch's reads and the press's merge
// go to that stand-in and nothing reaches GitHub. The login shell names
// a script CLI, which answers the work item's sessions as the fake roles do
// (`role-stand-in.ts`), so no real `claude` runs. The routing answers
// `Destination` with "stop before the pull request", so the chain the way
// back starts opens no pull request.
import { dirname, join } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PullRequest } from "../src/shared/protocol-github";
import { branchNotPushedSays } from "../src/shared/merge-offer";
import { MARKER } from "../src/shared/protocol-repository";
import { BuiltApp, STOP_MS } from "./built-app";
import { commitInspection } from "./chain-roles";
import { PULL_REQUEST_URL, ghStandIn, type GhStandIn } from "./chain-run";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { branchedWorktree, git, temporaryRepository, writeStore } from "./repositories";
import { type RoleStandIn, roleStandIn } from "./role-stand-in";
import { standIn } from "./stand-ins";

/** The work item's title and the folder of its records. */
const TITLE = "Greet back";
const RECORDS = "1796492566-greet-back";

describe("#66's control beside the merge button of a work item's view in the built app", () => {
  const cleanups: Cleanups = [];
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let gh: GhStandIn;
  let roles: RoleStandIn;
  let worktree = "";
  let lapsedBy = "";

  beforeAll(async () => {
    made = temporaryRepository();
    write(made.repo, "agentory/README.md", `${MARKER}\n`);
    write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "sleep 1" }, null, 2)}\n`);
    commitAll(made.repo, "chore: add the place for work records");
    gh = ghStandIn(cleanups, made.base);
    const at = await branchedWorktree({ folder: made.repo, title: TITLE, root: made.root });
    worktree = at.worktree;
    write(worktree, "greeting.txt", "A greeting\n");
    commitAll(worktree, "feat: greet");
    commitInspection(worktree, { workItem: RECORDS, branch: at.branch, base: at.baseCommit ?? "", route: { route: "whole", destination: "stop", answered: "2026-12-06" } });
    // The commit by hand after the cleared inspection, which lapses it.
    write(worktree, "greeting.txt", "A greeting.\n");
    lapsedBy = commitAll(worktree, "fix: end the greeting");
    roles = roleStandIn(made.base, worktree);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${roles.cli}' '${dirname(gh.gh[0])}:/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    const place = { id: 1, title: TITLE, createdAt: Date.now() - 60 * 60_000, worktree, baseCommit: at.baseCommit, baseBranch: at.baseBranch, branch: at.branch, ownsBranch: true };
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: made.root },
      {
        // The daemon's `gh` is the case's own stand-in, and not the suite's, which answers no call.
        gh: gh.gh[0],
        writeRun: (runDir) => {
          writeStore(runDir, made.repo, [place]);
          // The work item stores its pull request open at the commit that lapsed the inspection.
          const file = join(runDir, "repositories.json");
          const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
          const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: lapsedBy, pushed: lapsedBy, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
          store.repositories[0]!.workItems[0] = { ...store.repositories[0]!.workItems[0], pullRequest };
          writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
        },
      },
    );
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  afterAll(async () => {
    roles?.stop();
    await app?.stop();
    for (const cleanup of cleanups) await cleanup();
    made?.remove();
  }, STOP_MS);

  /** The merge button as its act, its words and whether it is disabled, with bars between them, or empty where it is hidden. */
  const MERGE = `(() => { const act = document.getElementById("pull-request-act"); return act.hidden || document.getElementById("pull-request-offer").hidden ? "" : [act.dataset.pullRequestAct, act.textContent, act.disabled].join("|"); })()`;
  const SAYS = `document.querySelector("#pull-request-offer [data-pull-request-says]")?.textContent`;
  const WAY_BACK = `document.querySelector("#pull-request-offer [data-way-back] .new-inspection")`;
  const SHOWN = `(${WAY_BACK} !== null && !${WAY_BACK}.hidden && getComputedStyle(${WAY_BACK}).display !== "none" && getComputedStyle(${WAY_BACK}.parentElement).display !== "none")`;
  /** The control hidden and drawn as nothing, and its place drawn as nothing too, so the section holds no empty place of the way back. */
  const GONE = `(${WAY_BACK}.hidden && getComputedStyle(${WAY_BACK}).display === "none" && getComputedStyle(${WAY_BACK}.parentElement).display === "none")`;

  it("stands New inspection beside the sentence of the disabled Merge of a lapsed head, after the pull request's rows and with no Open pull request; a press of New inspection brings the inspection back to cleared, and Merge stands disabled at the cleared head, since the commits the way back left were pushed nowhere, with the sentence that names both heads and says to push the branch, and its press runs nothing (acceptance row 3, S1 of #1474)", async () => {
    await app.until(`document.querySelector('#repositories button[data-work-item="1"]') !== null`, `the line of ${TITLE} in the sidebar`);
    await app.click(`#repositories button[data-work-item="1"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(TITLE)} && document.getElementById("view-inspection-head").textContent.startsWith("Inspection lapsed")`, `the view of ${TITLE}, lapsed`);
    const lapse = `The inspection lapsed at the commit \`${lapsedBy.slice(0, 7)}\`, so the pull request does not merge.`;
    await app.until(`${MERGE} === "merge|Merge|true" && ${SAYS}?.startsWith(${JSON.stringify(lapse)}) && ${SHOWN} && ${WAY_BACK}.querySelector("button").textContent === "New inspection" && !${WAY_BACK}.querySelector("button").disabled`, "the disabled Merge with the lapse's sentence and New inspection beside it");
    // The sentence, then the control, then the button, after the pull request's rows; the control that opens a pull request stands nowhere.
    expect(await app.evaluate(`Boolean(document.getElementById("pull-request-open").compareDocumentPosition(document.querySelector("#pull-request-offer [data-pull-request-says]")) & Node.DOCUMENT_POSITION_FOLLOWING) && Boolean(document.querySelector("#pull-request-offer [data-pull-request-says]").compareDocumentPosition(${WAY_BACK}) & Node.DOCUMENT_POSITION_FOLLOWING) && Boolean(${WAY_BACK}.compareDocumentPosition(document.getElementById("pull-request-act")) & Node.DOCUMENT_POSITION_FOLLOWING) && document.querySelector('[data-pull-request-act="open"]').hidden`)).toBe(true);

    // The press of New inspection in the section starts the chain: the gate, then the inspector, whose verdict clears the head the commit by hand left.
    await app.click("#pull-request-offer [data-way-back] .new-inspection button");
    // The foot's sentence of the chain reads the inspector's words only once the chain rested, which is when a press of Merge can run in the work item.
    await app.until(`document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ") && document.getElementById("inspection-says").textContent.startsWith("The inspector cleared ") && ${GONE}`, "the inspection cleared again with the chain rested and the control gone");
    expect(git(worktree, "show", `HEAD:agentory/threads/${RECORDS}/inspection.md`)).toContain(`target: ${lapsedBy} against`);

    // Nothing pushed the way back's commits: the stored pull request still holds the commit that lapsed the inspection, which is the pull request's head on GitHub as Owlery last read it, and the branch's head is the commit the way back left. The button stands disabled with the sentence that names both and says to push the branch, and the press of a disabled button runs nothing.
    const head = git(worktree, "rev-parse", "HEAD").trim();
    expect(head).not.toBe(lapsedBy);
    await app.until(`${MERGE} === "merge|Merge|true" && ${SAYS} === ${JSON.stringify(branchNotPushedSays(head, lapsedBy))}`, "the disabled Merge with the sentence of the branch that is not pushed");
    await app.click("#pull-request-act");
    expect(await app.evaluate(`document.getElementById("pull-request-refused").textContent`)).toBe("");
    expect(gh.calls().filter(([group, call]) => group === "pr" && call === "merge")).toEqual([]);
  });
});
