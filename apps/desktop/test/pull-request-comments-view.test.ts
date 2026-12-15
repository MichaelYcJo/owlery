// layer: app
// What others wrote on a work item's pull request, in the built app
// (`src/renderer/pull-request-comments.ts`, `frame/design.md` C4 to C8 of
// #71): on a cleared work item whose stored pull request is open with nothing
// written on it, a refresh after the window holds it has the daemon read it
// again through a stand-in for `gh` the case gives, whose `updatedAt` moved,
// and read its comments, which the stand-in answers with a review of a
// person's that requests changes, a comment of a person's on two lines of the
// branch's records at the head and a bot's comment. The line waits and names the review's author, a
// notification is kept, the view's pull request section lists the people's
// rows and the bot's with their texts, a press of the comment's place opens
// the Changes tab at that file with its lines marked, and "Set aside" on the
// picked writing lets the line go. The app starts in the background, so the
// page keeps its notifications in place of the system's, on the stand-in for
// `gh` the case names to the start, which puts its folder first on the `PATH`
// the login shell answers with (`built-app.ts#BuiltApp.start`), so nothing
// reaches GitHub; the login shell is a stand-in, so no shell of the person's
// or agent starts.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PullRequest } from "../src/shared/protocol-github";
import { BuiltApp, STOP_MS } from "./built-app";
import { COMMENTS_CALL, PULL_REQUEST_URL, type GhStandIn, ghStandIn, stageWorld, type StandingWorld } from "./chain-run";
import { type Cleanups, head } from "./chain-work-item";
import { git, writeStore } from "./repositories";
import { removeFolder } from "./remove-folder";
import { standIn } from "./stand-ins";
import { until } from "./waits";

describe("what others wrote on a work item's pull request, in the built app", () => {
  const cleanups: Cleanups = [];
  let built: StandingWorld;
  let gh: GhStandIn;
  let app: BuiltApp;
  let at = "";
  let routing = "";
  const LINE = '#repositories button[data-work-item="1"]';
  const SAYS = '#inbox-lines button[data-work-item="1"] .says';
  const PART = "#pull-request-comments";

  /** The answer of the comments read: the viewer `person`, a review of lee's that requests changes, kim's comment on the first two lines of the routing at the head, and a bot's comment in the conversation. */
  const written = (): string => {
    const who = (type: string, login: string) => ({ __typename: type, login });
    const line = { databaseId: 501, url: `${PULL_REQUEST_URL}#discussion_r501`, body: "Name the reviewer here.", createdAt: "2026-12-15T09:25:00Z", diffHunk: "@@ -0,0 +1,2 @@", commit: { oid: at }, originalCommit: { oid: at }, author: who("User", "kim") };
    return JSON.stringify({
      data: {
        viewer: { login: "person" },
        repository: {
          pullRequest: {
            updatedAt: "2026-12-16T10:00:00Z",
            comments: { nodes: [{ databaseId: 302, url: `${PULL_REQUEST_URL}#issuecomment-302`, body: "Coverage: 91%.", createdAt: "2026-12-15T09:31:00Z", author: who("Bot", "coverage-report") }] },
            reviews: { nodes: [{ databaseId: 401, url: `${PULL_REQUEST_URL}#pullrequestreview-401`, body: "Please keep the rows of the last day.", state: "CHANGES_REQUESTED", submittedAt: "2026-12-15T09:20:00Z", author: who("User", "lee") }] },
            reviewThreads: { nodes: [{ isResolved: false, isOutdated: false, path: routing, line: 2, startLine: 1, originalLine: 2, originalStartLine: 1, diffSide: "RIGHT", subjectType: "LINE", comments: { nodes: [line] } }] },
          },
        },
      },
    });
  };

  beforeAll(async () => {
    built = await stageWorld("cleared", ["Cleared work"]);
    const [a] = built.workItems;
    at = head(a!.worktree);
    routing = git(a!.worktree, "ls-files", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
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
          // The work item stores an open pull request at its head, and the daemon's first read of it reads its comments, on which nothing is written yet.
          const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
          store.repositories[0]!.workItems[0] = { ...store.repositories[0]!.workItems[0], pullRequest };
          writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
        },
      },
    );
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
    if (built !== undefined) removeFolder(built.base);
  }, STOP_MS);

  it("makes the line wait naming who wrote, keeps a notification, lists the people's writing and the bot's with their texts, opens a comment's lines in the Changes tab marked, and lets the line go once the person sets the writing aside, writing nothing to GitHub (C4 to C8)", async () => {
    await app.until(`document.querySelector('${SAYS}')?.textContent === "Cleared" && document.querySelector("#refresh-lists")`, "the cleared line, with nothing written on its pull request");
    await until(() => (gh.commentReads().length > 0 ? true : undefined), "the daemon's first comments read", { read: () => gh.commentReads() });
    // GitHub moves the pull request's `updatedAt` as people write on it, and the refresh has the daemon read the pull request and then its comments again.
    gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [], updatedAt: "2026-12-16T10:00:00Z" }) });
    gh.answer(COMMENTS_CALL, { out: written() });
    await app.click("#refresh-lists");
    await app.until(`document.querySelector('${SAYS}')?.textContent === "lee wrote on the pull request (and 1 more person)"`, "the line naming who wrote on the pull request");
    await app.until(`window.__notifications.some((told) => told.title === "Cleared work" && told.body === "lee wrote on the pull request (2 new)")`, "the notification of the new writing");

    await app.click(LINE);
    await app.until(`[...document.querySelectorAll("${PART} li.comment .comment-text")].map((text) => text.textContent).join("|") === "Please keep the rows of the last day.|Name the reviewer here.|Coverage: 91%."`, "the rows of what others wrote, with their texts");
    expect(await app.evaluate(`[...document.querySelectorAll("${PART} ul")].map((list) => [list.className, [...list.querySelectorAll(".author")].map((author) => author.textContent).join()])`)).toEqual([
      ["comments-people", "lee,kim"],
      ["comments-bots", "coverage-report"],
    ]);
    expect(await app.evaluate(`document.querySelector("${PART} .comments-bots-head").textContent`)).toBe("From bots");

    // A press of the comment's place opens the Changes tab on the branch at the routing, its two lines marked.
    await app.click(`${PART} .comment-place`);
    await app.until(`document.querySelector("#place-tabs .tab.changes.active") && [...document.querySelectorAll('#changes .diff-file[data-path="${routing}"] .cm-line.diff-marked')].length === 2`, "the routing's two lines marked in the Changes tab");
    expect(await app.evaluate(`document.querySelector("#changes .changes-comment")`)).toBeNull();

    // "Set aside" stays off until a row is picked; once the review and the comment on lines are set aside, the line no longer waits on them.
    await app.click("#place-tabs .tab.back .label");
    expect(await app.evaluate(`document.querySelector("${PART} button.set-aside").disabled`)).toBe(true);
    for (const event of ["review:401", "line:501"]) await app.click(`${PART} li[data-event="${event}"] input[type="checkbox"]`);
    await app.until(`!document.querySelector("${PART} button.set-aside").disabled`, "Set aside pressable once rows are picked");
    // The pull request section scrolls its own rows, so the button is scrolled into sight before the click, as a person scrolls to it.
    await app.evaluate(`document.querySelector("${PART} button.set-aside").scrollIntoView({ block: "nearest" })`);
    await app.click(`${PART} button.set-aside`);
    await app.until(`[...document.querySelectorAll("${PART} li.comment .comment-state")].map((state) => state.textContent).join() === "Set aside,Set aside"`, "both rows set aside");
    // The press was answered: its picks are let go, so "Set aside" is off again until a row is picked.
    await app.until(`[...document.querySelectorAll("${PART} input[type=checkbox]")].every((box) => !box.checked) && document.querySelector("${PART} button.set-aside").disabled`, "the picks let go once the press was answered");
    // The inbox draws its lines while it is in front, so its line is read there.
    await app.click("#nav-inbox");
    await app.until(`document.querySelector('${SAYS}')?.textContent === "Cleared"`, "the inbox's line cleared again, no longer naming who wrote");
    // No call of gh the daemon made wrote to GitHub.
    expect(gh.calls().filter(([group, call]) => group === "pr" && call !== "view" && call !== "list")).toEqual([]);
    expect(gh.commentReads().length).toBeGreaterThan(0);
  });
});
