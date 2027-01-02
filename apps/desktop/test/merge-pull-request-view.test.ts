// layer: app
// The merge button of a work item's view in the built app
// (`src/renderer/merge-pull-request.ts`): on a work item whose chain was
// cleared and whose pull request is open, "Merge" stands pressable, its press
// merges through a stand-in for `gh` the case gives, the inbox's line says
// "Merged" and the section offers "Archive", whose press opens the archive dialog, and
// GitHub's refusal of a press stands under the button of its own work item
// though the view drew another work item since. The
// app starts in the background, on the stand-in for `gh` the case names to
// the start, which puts its folder first on the `PATH` the login shell
// answers with, in place of the suite's stand-in, which answers no call
// (`built-app.ts#BuiltApp.start`), so nothing reaches GitHub; the login
// shell is a stand-in, so no shell of the person's or agent starts.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import type { PullRequest } from "../src/shared/protocol-github";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { PULL_REQUEST_URL, pullRequestUrl, type GhStandIn, ghStandIn, stageWorld, type StandingWorld } from "./chain-run";
import { type Cleanups, head } from "./chain-work-item";
import { writeStore } from "./repositories";
import { removeFolder } from "./remove-folder";
import { standIn } from "./stand-ins";
import { until } from "./waits";

describe("the merge button of a work item's view, in the built app", () => {
  const cleanups: Cleanups = [];
  let built: StandingWorld;
  let gh: GhStandIn;
  let app: BuiltApp;
  let at: string;
  const LINE = '#repositories button[data-work-item="1"]';
  const INBOX_LINE = '#inbox-lines button[data-work-item="1"]';
  const OTHER_LINE = '#repositories button[data-work-item="2"]';
  const merges = (): string[][] => gh.calls().filter(([group, call]) => group === "pr" && call === "merge");

  /** Waits until the daemon called `gh pr merge` more times than `before`, within the suite's bound for a state (`waits.ts#until`). */
  async function calledToMerge(before: number): Promise<void> {
    await until(() => (merges().length > before ? true : undefined), "the daemon's call of gh pr merge", { read: () => gh.calls() });
  }

  beforeAll(async () => {
    built = await stageWorld("cleared", ["Cleared work", "Other work"]);
    const [a] = built.workItems;
    at = head(a!.worktree);
    gh = ghStandIn(cleanups, built.base);
    // The login shell names the folder of the stand-in for gh first on its PATH, and a pane's shell waits.
    const shell = join(built.base, "login-shell");
    standIn(shell, `if [ ! -t 0 ]; then printf '\\n__owlery_path=%s\\n' '${dirname(gh.gh[0])}:/usr/bin:/bin'; exit 0; fi\nexec sleep 3600`);
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: built.made.root },
      {
        // The daemon's `gh` is the case's own stand-in, and not the suite's, which answers no call.
        gh: gh.gh[0],
        writeRun: (runDir) => {
          writeStore(runDir, built.made.repo, built.workItems);
          const file = join(runDir, "repositories.json");
          const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
          // Each work item stores an open pull request of its own at its head, so each view offers "Merge", and the daemon's read of each answers with that head.
          for (const [index, { worktree }] of built.workItems.entries()) {
            const number = index + 1;
            gh.pullRequestOf(number, worktree);
            const pullRequest: PullRequest = { number, url: pullRequestUrl(number), state: "open", head: head(worktree), pushed: head(worktree), checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
            store.repositories[0]!.workItems[index] = { ...store.repositories[0]!.workItems[index], pullRequest };
          }
          writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
        },
      },
    );
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
    if (built !== undefined) removeFolder(built.base);
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("keeps GitHub's refusal of a press under the button of its own work item, though the view drew another work item since (scenario 5)", async () => {
    const said = "GitHub did not merge pull request #1: gh pr merge exited with code 1: GraphQL: Pull Request is not mergeable (mergePullRequest).";
    await app.until(`document.querySelector('${LINE}')`, "the work item's line");
    await app.click(LINE);
    await app.until(`document.getElementById("pull-request-act").textContent === "Merge" && !document.getElementById("pull-request-act").disabled`, '"Merge", pressable');
    gh.answer("merge", { err: "GraphQL: Pull Request is not mergeable (mergePullRequest)", exit: 1 });
    const before = merges().length;
    await app.click("#pull-request-act");
    await calledToMerge(before);
    await app.until(`document.getElementById("pull-request-refused").textContent === ${JSON.stringify(said)}`, "GitHub's refusal under the first work item's button");
    // The other work item's view draws no refusal: read once the refusal is known to have reached the window (docs/testing.md, "A wait for something not to arrive").
    await app.click(OTHER_LINE);
    await app.until(`document.getElementById("view-title").textContent === "Other work" && document.getElementById("pull-request-act").textContent === "Merge"`, "the other work item's view with its Merge");
    expect(await app.evaluate<string>(`document.getElementById("pull-request-refused").textContent`)).toBe("");
    // The first work item's view draws its refusal again, though the view drew another work item since. A refusal that comes while another work item is in front is the case of `merge-pull-request.test.ts`, which reads it with no wait.
    await app.click(LINE);
    await app.until(`document.getElementById("view-title").textContent === "Cleared work" && document.getElementById("pull-request-refused").textContent === ${JSON.stringify(said)}`, "GitHub's refusal under the first work item's button again");
    expect(await app.evaluate<[string, boolean]>(`[document.getElementById("pull-request-act").textContent, document.getElementById("pull-request-act").disabled]`)).toEqual(["Merge", false]);
    // The work item's next press takes its refusal back while it waits for gh.
    gh.answer("merge", { held: true });
    const again = merges().length;
    await app.click("#pull-request-act");
    await calledToMerge(again);
    expect(await app.evaluate<[string, string]>(`[document.getElementById("pull-request-act").textContent, document.getElementById("pull-request-refused").textContent]`)).toEqual(["Merging…", ""]);
    gh.answer("merge", { err: "GraphQL: Pull Request is not mergeable (mergePullRequest)", exit: 1 });
    gh.release("merge");
    await app.until(`document.getElementById("pull-request-refused").textContent === ${JSON.stringify(said)}`, "GitHub's refusal of the second press");
  });

  it("shows Merge on a cleared work item whose pull request is open, merges at its press through the person's gh, says Merged on the inbox's line and offers Archive, whose press opens the archive dialog (scenarios 1, 2 and 7)", async () => {
    await app.until(`document.querySelector('${LINE}')`, "the work item's line");
    await app.click(LINE);
    await app.until(`!document.getElementById("view-pull-request").hidden && document.getElementById("pull-request-act").textContent === "Merge" && !document.getElementById("pull-request-act").disabled`, '"Merge", pressable');
    expect(await app.evaluate<[string | undefined, string]>(`[document.getElementById("pull-request-act").dataset.pullRequestAct, document.querySelector("#pull-request-offer [data-pull-request-says]").textContent]`)).toEqual(["merge", "Merges pull request #1 into main through your gh, at the head where the inspection is cleared."]);
    // The press's read of the pull request waits, so no list the daemon sends draws the button before the press's own draw.
    gh.answer("view", { held: true });
    gh.answer("merge", { held: true });
    const before = merges().length;
    await app.click("#pull-request-act");
    await app.until(`document.getElementById("pull-request-act").textContent === "Merging…" && document.getElementById("pull-request-act").disabled`, '"Merging…" at the press, while gh reads the pull request');
    gh.release("view");
    // GitHub merged it once the merge is called, and the read after the merge says so.
    await calledToMerge(before);
    gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "MERGED", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: "2026-12-06T10:00:00Z", statusCheckRollup: [] }) });
    gh.release("merge");
    await app.until(`document.getElementById("pull-request-act").textContent === "Archive" && document.getElementById("pull-request-act").dataset.pullRequestAct === "archive"`, '"Archive" in the place of "Merge"');
    expect(merges().slice(before)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", at]]);
    await app.until(`document.getElementById("pull-request-state").textContent === "Merged" && document.querySelector('${LINE} .state-icon').getAttribute("aria-label") === "Finished"`, 'the section saying "Merged", and the sidebar\'s item "Finished"');
    // The inbox's line says so in its second row.
    await app.click("#nav-inbox");
    await app.until(`document.querySelector('${INBOX_LINE} .says')?.textContent === "Merged"`, 'the inbox\'s line saying "Merged"');
    await app.click(LINE);
    await app.until(`document.getElementById("pull-request-act").dataset.pullRequestAct === "archive"`, '"Archive" in the view again');
    await app.click("#pull-request-act");
    await app.until(`document.getElementById("sessions-dialog").open`, "the archive dialog");
    expect(await app.evaluate<string>(`document.getElementById("sessions-head").textContent`)).toBe("Archive Cleared work");
  });
});
