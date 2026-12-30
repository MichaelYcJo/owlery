// layer: app
// What others wrote on a work item's pull request, in the built app
// (`src/renderer/pull-request-comments.ts`, `frame/design.md` C4 to C9 of
// #71): on a cleared work item whose stored pull request is open with nothing
// written on it, whose view asks the daemon for no text, a refresh after the window holds it has the daemon read it
// again through a stand-in for `gh` the case gives, whose `updatedAt` moved,
// and read its comments, which the stand-in answers with a review of a
// person's that requests changes, a comment of a person's on two lines of the
// branch's records at the head and a bot's comment, on its pull request and
// on a second work item's, which stores an open pull request too. The line waits and names the review's author, a
// notification is kept, the view's pull request section lists the people's
// rows and the bot's with their texts, a press of the comment's place opens
// the Changes tab at that file with its lines marked, and "Set aside" on the
// picked writing lets the line go, and "Hand to the crafter" on a picked row
// commits it as a batch of its own. A text its author edited on GitHub shows
// in the view with a sign in the place of what a person cannot see, and lets
// the pick of it go (#2044), and a press answered after the person moved to the
// other work item's view says nothing there. A third work item, which has no
// pull request, shows none of the first one's (#2053). A check that failed at
// the head opens its row with a box, and "Hand to the crafter" hands it as a batch of its own
// once the batch before it is closed (#72 W1). Before the writing, the check
// `inspection` fails at the cleared head, so the view's foot says it under the
// daemon's answer with the title of the posted run (#1387), and so do the
// merge button, the approval line, the inspection sheet, the line, its preview,
// one notification and the summary (#1542). The app starts in the background, so the
// page keeps its notifications in place of the system's, on the stand-in for
// `gh` the case names to the start, which puts its folder first on the `PATH`
// the login shell answers with (`built-app.ts#BuiltApp.start`), so nothing
// reaches GitHub; the login shell is a stand-in, so no shell of the person's
// or agent starts.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import type { PullRequest } from "../src/shared/protocol-github";
import { atRestAfterFailure, BuiltApp, FRAMES_PAST, STOP_MS } from "./built-app";
import { missedPress } from "./built-app-presses";
import { callKind, COMMENTS_CALL, PULL_REQUEST_URL, type GhStandIn, ghStandIn, stageWorld, type StandingWorld } from "./chain-run";
import { type Cleanups, head } from "./chain-work-item";
import { batchOpenSays } from "../src/daemon/comment-send";
import { COMMENT_TEXTS_FOLDER, commentFileName } from "../src/daemon/comment-texts";
import { sentSays } from "../src/renderer/view/line-comments";
import { CHECK_OUTPUT_SHOWS } from "../src/renderer/view/facts";
import { editedSays } from "../src/renderer/view/pull-request-comments";
import { git, writeStore } from "./repositories";
import { pressRefresh } from "./refresh-press";
import { removeFolder } from "./remove-folder";
import { standIn } from "./stand-ins";
import { PAGE_POLL_MS, pause, until } from "./waits";

describe("what others wrote on a work item's pull request, in the built app", () => {
  const cleanups: Cleanups = [];
  let built: StandingWorld;
  let gh: GhStandIn;
  let app: BuiltApp;
  let at = "";
  let routing = "";
  let runFolder = "";
  const LINE = '#repositories button[data-work-item="1"]';
  const SECOND = '#repositories button[data-work-item="2"]';
  const THIRD = '#repositories button[data-work-item="3"]';
  const SAYS = '#inbox-lines button[data-work-item="1"] .says';
  const PART = "#pull-request-comments";

  /** The answer of the comments read, at the pull request's `updatedAt`: the viewer `person`, a review of lee's that requests changes, which says `asks`, kim's comment on the lines `first` to `last` of the file at `path` at the head, which says `names`, and a bot's comment in the conversation. */
  const written = (updatedAt: string, path: string, first: number, last: number, asks = "Please keep the rows of the last day.", names = "Name the reviewer here."): string => {
    const who = (type: string, login: string) => ({ __typename: type, login });
    const line = { databaseId: 501, url: `${PULL_REQUEST_URL}#discussion_r501`, body: names, createdAt: "2026-12-15T09:25:00Z", diffHunk: "@@ -0,0 +1,2 @@", commit: { oid: at }, originalCommit: { oid: at }, author: who("User", "kim") };
    return JSON.stringify({
      data: {
        viewer: { login: "person" },
        repository: {
          pullRequest: {
            updatedAt,
            comments: { nodes: [{ databaseId: 302, url: `${PULL_REQUEST_URL}#issuecomment-302`, body: "Coverage: 91%.", createdAt: "2026-12-15T09:31:00Z", author: who("Bot", "coverage-report") }] },
            reviews: { nodes: [{ databaseId: 401, url: `${PULL_REQUEST_URL}#pullrequestreview-401`, body: asks, state: "CHANGES_REQUESTED", submittedAt: "2026-12-15T09:20:00Z", author: who("User", "lee") }] },
            reviewThreads: { nodes: [{ isResolved: false, isOutdated: false, path, line: last, startLine: first, originalLine: last, originalStartLine: first, diffSide: "RIGHT", subjectType: "LINE", comments: { nodes: [line] } }] },
          },
        },
      },
    });
  };

  /** The answer of `gh pr view`: the pull request open at the head, with the `updatedAt` given. */
  const viewed = (updatedAt: string): string => JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [], updatedAt });

  /** Waits until the view's result of the checks says `text`, and where it never does, names in its failure the text the result held at the last read and, as `BuiltApp#until` does, where the last click landed where it missed (issue #1516). */
  const checksSay = (text: string, what: string): Promise<void> => {
    const held = (): Promise<string | null> => app.evaluate(`document.getElementById("pull-request-checks")?.textContent ?? null`);
    return until(async () => ((await held()) === text ? true : undefined), what, { poll: PAGE_POLL_MS, fails: async () => `the window never showed ${what}; #pull-request-checks held ${JSON.stringify(await held())}${await missedPress(<T>(expression: string) => app.evaluate<T>(expression))}` }).then(() => undefined);
  };

  beforeAll(async () => {
    built = await stageWorld("cleared", ["Cleared work", "Second work", "Third work"]);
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
          runFolder = runDir;
          writeStore(runDir, built.made.repo, built.workItems);
          const file = join(runDir, "repositories.json");
          const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
          // The first two work items store an open pull request each, at the first one's head, which the stand-in's view gives for both, and the daemon's first read of each reads its comments, on which nothing is written yet.
          const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
          for (const index of [0, 1]) store.repositories[0]!.workItems[index] = { ...store.repositories[0]!.workItems[index], pullRequest };
          writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
          // The person last looked before any inspection was cleared, so the summary lists each work item.
          writeFileSync(join(runDir, "last-look.json"), JSON.stringify({ at: Date.now() - 3_600_000, sessions: [], workItems: built.workItems.map((item) => ({ ...item, repo: built.made.repo, repoName: "project", aheadOfBase: 0, newCommits: 0, commits: [], changes: null, inspection: null })) }), { mode: 0o600 });
        },
      },
    );
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
    if (built !== undefined) removeFolder(built.base);
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("says under the cleared head of the view's foot that GitHub's check inspection failed at the pull request's head, with the title GitHub gave its posted run as plain text, asks no log of that run, and says nothing once the check passes again (#1387 S1, S6, S10); and so say the merge button, which stays pressable, the approval line, the inspection sheet's head, the line, its preview, one notification and the summary (#1542 S1, S4, S7, S8, S10, S11)", async () => {
    const posted = "https://github.com/owner/project/runs/153371347421";
    // A title that holds characters of markup, which the foot shows as text.
    const title = "Inspection of the Owl Chain lapsed: <b>gaps.md</b> & a commit after b61c80d";
    const inspection = (conclusion: string) => ({ __typename: "CheckRun", name: "inspection", status: "COMPLETED", conclusion, detailsUrl: posted, workflowName: "check", startedAt: "2026-12-16T08:00:00Z" });
    gh.answer("checks", { out: JSON.stringify({ check_runs: [{ id: 153371347421, name: "inspection", details_url: posted, html_url: posted, app: { slug: "github-actions" }, output: { title, summary: "What the check refuses:", text: null, annotations_count: 0 } }] }) });
    gh.answer("view", { out: JSON.stringify({ ...(JSON.parse(viewed("2026-12-16T08:30:00Z")) as Record<string, unknown>), statusCheckRollup: [inspection("FAILURE")] }) });
    await app.click(LINE);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ")`, "the view of the cleared work item, its foot's head cleared");
    await pressRefresh(app);
    const said = `The check "inspection" failed on GitHub at the pull request's head: ${title}`;
    await app.until(`document.getElementById("view-inspection-why").textContent === ${JSON.stringify(said)}`, "the check's sentence with its title under the foot's head");
    // The daemon's answer still stands at the head, and the title is text, no element of its markup.
    expect(await app.evaluate(`[document.getElementById("view-inspection-head").textContent.startsWith("Cleared at "), document.getElementById("view-inspection-why").children.length]`)).toEqual([true, 0]);
    expect(gh.calls().filter((args) => callKind(args) === "log")).toEqual([]);
    // The merge stays offered, and its sentence names the check and its title (#1542 S11).
    const cleared = await app.evaluate<string>(`document.getElementById("view-inspection-head").textContent`);
    const place = `${cleared}, but the check "inspection" failed on GitHub`;
    const merges = "Merges pull request #1 into main through your gh, at the head where the inspection is cleared.";
    await app.until(`document.getElementById("pull-request-offer").textContent.includes(${JSON.stringify(`${merges} ${said}.`)})`, "the check's sentence with its title above Merge");
    expect(await app.evaluate(`(({ hidden, disabled, textContent }) => [hidden, disabled, textContent])(document.getElementById("pull-request-act"))`)).toEqual([false, false, "Merge"]);
    // The inspector's place waits, with the same sentence under the places, and the sheet's head says both answers beside its lit mark.
    const inspector = (detail: string) => app.evaluate(`(() => { const place = document.querySelector('${detail} section.approval .place[data-role="inspector"]'); return [place.classList.contains("waiting"), place.querySelector(".note").textContent, place.querySelector(".mark").title, [...document.querySelectorAll("${detail} section.approval > .under")].map((line) => line.textContent)]; })()`);
    expect(await inspector("#view-detail")).toEqual([true, "Check failed", place, [`Inspector: ${said}`]]);
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#back .back-head .head")?.textContent === ${JSON.stringify(place)}`, "the head of the inspection sheet with both answers");
    expect(await app.evaluate(`[document.querySelector("#back .back-head .mark").dataset.inspection, document.querySelector("#back .back-head .mark").title]`)).toEqual(["cleared", place]);
    // The check passes again, and the sentence goes.
    gh.answer("view", { out: JSON.stringify({ ...(JSON.parse(viewed("2026-12-16T09:00:00Z")) as Record<string, unknown>), statusCheckRollup: [inspection("SUCCESS")] }) });
    await pressRefresh(app);
    await app.until(`document.getElementById("view-inspection-why").textContent === ""`, "no sentence of the check once it passed");
    await app.until(`document.querySelector("#back .back-head .head")?.textContent === ${JSON.stringify(cleared)} && !document.getElementById("pull-request-offer").textContent.includes("failed on GitHub")`, "the sheet's head and the merge's sentence without the check");
    // A later run fails while no view is in front, as the view of the first failure was: the line waits and says both, and so do its mark and its preview, and the window tells it once.
    await app.click("#nav-inbox");
    gh.answer("view", { out: JSON.stringify({ ...(JSON.parse(viewed("2026-12-16T09:15:00Z")) as Record<string, unknown>), statusCheckRollup: [{ ...inspection("FAILURE"), startedAt: "2026-12-16T09:10:00Z" }] }) });
    await pressRefresh(app);
    const both = "Check failed: inspection, though Owlery reads it cleared";
    await app.until(`document.querySelector('${SAYS}')?.textContent === ${JSON.stringify(both)}`, "the line that says the check failed though Owlery reads the inspection cleared");
    expect(await app.evaluate(`(({ dataset, title }) => [dataset.inspection, title])(document.querySelector('#inbox-lines button[data-work-item="1"] .mark'))`)).toEqual(["cleared", place]);
    await app.until(`document.querySelector('#inbox-lines button[data-work-item="1"]').classList.contains("selected") && document.querySelector("#inbox-screen .mark-slot").textContent === ${JSON.stringify(place)}`, "the preview's words beside the lit mark");
    // The title of the later run comes with a read of its own, after the line that waits.
    await app.until(`document.querySelector("#inbox-preview-detail section.approval > .under")?.textContent === ${JSON.stringify(`Inspector: ${said}`)}`, "the check's sentence with its title under the preview's approval line");
    expect(await inspector("#inbox-preview-detail")).toEqual([true, "Check failed", place, [`Inspector: ${said}`]]);
    expect(await app.evaluate(`window.__notifications.filter((told) => told.title === "Cleared work" && told.body.startsWith("Check failed")).map((told) => told.body)`)).toEqual([both]);
    // The summary's line says both too, beside its lit mark, and the change is counted by the line's state and not as cleared.
    await app.click("#nav-summary");
    await app.until(`document.querySelector('#summary-lines button[data-work-item="1"] .change')?.textContent.includes('The check "inspection" failed on GitHub at the pull request\\'s head.')`, "the summary's sentence that names the failed check");
    expect(await app.evaluate(`[document.querySelector('#summary-lines button[data-work-item="1"] .mark').title, document.getElementById("summary-sentence").textContent.includes("1 needs you")]`)).toEqual([place, true]);
    await app.click("#nav-inbox");
    gh.answer("view", { out: viewed("2026-12-16T09:30:00Z") });
    await pressRefresh(app);
  });

  it("makes the line wait naming who wrote, keeps a notification, lists the people's writing and the bot's with their texts, opens a comment's lines in the Changes tab marked, lets the line go once the person sets the writing aside, and hands a comment to the crafter as a batch, writing nothing to GitHub (C4 to C9)", async () => {
    await app.until(`document.querySelector('${SAYS}')?.textContent === "Cleared" && document.querySelector("#refresh-lists")`, "the cleared line, with nothing written on its pull request");
    await until(() => (gh.commentReads().length > 0 ? true : undefined), "the daemon's first comments read", { read: () => gh.commentReads() });
    // The view of the work item, whose pull request holds no event yet, asks the daemon for no text, which it would refuse. The part asks, where it asks, in the same draw that writes the pull request's number.
    await app.evaluate(`void (window.__textReads = 0, (() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { if (String(data).includes('"readPullRequestComments"')) window.__textReads++; return send.call(this, data); }; })())`);
    await app.click(LINE);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("pull-request-number").textContent !== ""`, "the view of the work item, its pull request drawn");
    expect(await app.evaluate("window.__textReads")).toBe(0);
    await app.click("#nav-inbox");
    // GitHub moves the pull request's `updatedAt` as people write on it, and the refresh has the daemon read the pull request and then its comments again.
    gh.answer("view", { out: viewed("2026-12-16T10:00:00Z") });
    gh.answer(COMMENTS_CALL, { out: written("2026-12-16T10:00:00Z", routing, 1, 2) });
    await pressRefresh(app);
    await app.until(`document.querySelector('${SAYS}')?.textContent === "lee wrote on the pull request (and 1 more person)"`, "the line naming who wrote on the pull request");
    await app.until(`window.__notifications.some((told) => told.title === "Cleared work" && told.body === "lee wrote on the pull request (2 new)")`, "the notification of the new writing");

    await app.click(LINE);
    await app.until(`[...document.querySelectorAll("${PART} li.comment .comment-text")].map((text) => text.textContent).join("|") === "Please keep the rows of the last day.|Name the reviewer here.|Coverage: 91%."`, "the rows of what others wrote, with their texts");
    expect(await app.evaluate(`[...document.querySelectorAll("${PART} ul")].map((list) => [list.className, [...list.querySelectorAll(".author")].map((author) => author.textContent).join()])`)).toEqual([
      ["comments-people", "lee,kim"],
      ["comments-bots", "coverage-report"],
    ]);
    expect(await app.evaluate(`document.querySelector("${PART} .comments-bots-head").textContent`)).toBe("From bots");

    // A press of the comment's place opens the Changes tab on the branch at the routing, its two lines marked, though the list is asked again before the first ask of it was answered: the page's socket holds the asks back until both are made (A14 of #1301).
    await app.evaluate(`(() => { const send = WebSocket.prototype.send; window.__lists = []; window.__letGo = () => { WebSocket.prototype.send = send; for (const each of window.__lists.splice(0)) each(); }; WebSocket.prototype.send = function (data) { if (String(data).includes('"type":"readDiffFiles"')) window.__lists.push(() => send.call(this, data)); else send.call(this, data); }; })()`);
    await app.click(`${PART} .comment-place`);
    await app.until(`window.__lists.length === 1`, "the list asked at the press");
    await app.click("#changes .changes-bar button");
    await app.until(`window.__lists.length === 2`, "the list asked again before it was drawn");
    await app.evaluate(`window.__letGo()`);
    await app.until(`document.querySelector("#place-tabs .tab.changes.active") && [...document.querySelectorAll('#changes .diff-file[data-path="${routing}"] .cm-line.diff-marked')].length === 2`, "the routing's two lines marked in the Changes tab");
    expect(await app.evaluate(`document.querySelector("#changes .changes-comment")`)).toBeNull();

    // "Hand to the crafter" and "Set aside" stay off until a row is picked; once the review and the comment on lines are set aside, the line no longer waits on them.
    await app.click("#place-tabs .tab.back .label");
    expect(await app.evaluate(`[...document.querySelectorAll("${PART} .comments-acts button")].map((button) => [button.textContent, button.disabled])`)).toEqual([
      ["Hand to the crafter", true],
      ["Set aside", true],
    ]);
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

    // "Hand to the crafter" on the review set aside writes it as batch 1 of the work item's comments, committed alone, which waits for the pane's chain since the daemon ran none; the part says so, and the row says it was handed.
    await app.click(LINE);
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector('${PART} li[data-event="review:401"] input[type="checkbox"]')`, "the work item's view with its rows of what others wrote");
    await app.evaluate(`document.querySelector('${PART} li[data-event="review:401"] input[type="checkbox"]').scrollIntoView({ block: "nearest" })`);
    await app.click(`${PART} li[data-event="review:401"] input[type="checkbox"]`);
    await app.until(`!document.querySelector("${PART} button.hand").disabled`, "Hand to the crafter pressable once a row is picked");
    await app.evaluate(`document.querySelector("${PART} button.hand").scrollIntoView({ block: "nearest" })`);
    await app.click(`${PART} button.hand`);
    await app.until(`document.querySelector("${PART} .comments-handed")?.textContent === ${JSON.stringify(sentSays({ batch: 1, to: "pane", started: null }))}`, "the sentence of the hand");
    await app.until(`document.querySelector('${PART} li[data-event="review:401"] .comment-state')?.textContent === "Handed in batch 1" && document.querySelector('${PART} li[data-event="review:401"] input[type="checkbox"]').disabled`, "the review's row handed in batch 1");
    const [a] = built.workItems;
    expect(git(a!.worktree, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").at(-1)).toMatch(/\/trail\/comments\/batch-1\.md$/u);
    // A second hand while batch 1 stands open is refused in the daemon's words under the buttons, with the pick kept and the buttons pressable again.
    await app.evaluate(`document.querySelector('${PART} li[data-event="conversation:302"] input[type="checkbox"]').scrollIntoView({ block: "nearest" })`);
    await app.click(`${PART} li[data-event="conversation:302"] input[type="checkbox"]`);
    await app.evaluate(`document.querySelector("${PART} button.hand").scrollIntoView({ block: "nearest" })`);
    await app.click(`${PART} button.hand`);
    await app.until(`document.querySelector("${PART} .comments-refused")?.textContent === ${JSON.stringify(batchOpenSays(1))} && !document.querySelector("${PART} button.hand").disabled && document.querySelector('${PART} li[data-event="conversation:302"] input[type="checkbox"]').checked`, "the refusal of the second hand, with the pick kept");
    // No call of gh the daemon made wrote to GitHub.
    expect(gh.calls().filter(([group, call]) => group === "pr" && call !== "view" && call !== "list")).toEqual([]);
    expect(gh.commentReads().length).toBeGreaterThan(0);
  });

  it("scrolls the Changes tab to the first line of a comment on a file longer than the tab, its lines marked (C7)", async () => {
    // A file of 300 lines committed at the head, and a comment on its lines 250 and 251 there, which the tab scrolls past the file's head to show.
    const [a] = built.workItems;
    const long = "notes/long.txt";
    mkdirSync(join(a!.worktree, "notes"), { recursive: true });
    writeFileSync(join(a!.worktree, long), `${Array.from({ length: 300 }, (_, index) => `line ${String(index + 1)}`).join("\n")}\n`);
    git(a!.worktree, "add", long);
    git(a!.worktree, "commit", "--quiet", "-m", "docs: add a long file");
    at = head(a!.worktree);
    gh.answer("view", { out: viewed("2026-12-16T11:00:00Z") });
    gh.answer(COMMENTS_CALL, { out: written("2026-12-16T11:00:00Z", long, 250, 251) });
    await app.click(LINE);
    await pressRefresh(app);
    await app.until(`document.querySelector("${PART} .comment-place")?.textContent === "notes/long.txt:250-251"`, "the comment's place on the long file");
    await app.evaluate(`document.querySelector("${PART} .comment-place").scrollIntoView({ block: "nearest" })`);
    await app.click(`${PART} .comment-place`);
    const markedInSight = `(() => { const marked = [...document.querySelectorAll('#changes .diff-file[data-path="${long}"] .cm-line.diff-marked')]; const tab = document.getElementById("changes").getBoundingClientRect(); return marked.length === 2 && marked.map((line) => line.textContent).join() === "line 250,line 251" && marked.every((line) => { const box = line.getBoundingClientRect(); return box.top >= tab.top && box.bottom <= tab.bottom; }); })()`;
    await app.until(markedInSight, "the long file's lines 250 and 251 marked and in sight in the Changes tab");

    // The place is scrolled to once: a person who scrolled on to the file's head stays there when the tab reads the file's lines again at the same head, where they still are the comment's.
    const reads = `window.__longReads`;
    await app.evaluate(`void (${reads} = 0, (() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { const message = JSON.parse(data); if (message.type === "readDiffFile" && message.path === "${long}") { ${reads}++; } return send.call(this, data); }; })())`);
    await app.evaluate(`document.querySelector('#changes .diff-file[data-path="${long}"]').scrollIntoView()`);
    await app.evaluate(FRAMES_PAST);
    const top = `document.querySelector('#changes .diff-file[data-path="${long}"]').getBoundingClientRect().top`;
    const from = await app.evaluate<number>(top);
    expect(await app.evaluate(markedInSight)).toBe(false);
    await app.click("#changes .changes-bar button");
    await app.until(`${reads} > 0 && !document.querySelector("#changes[data-reading], #changes [data-reading]")`, "the long file's lines read again");
    await app.evaluate(FRAMES_PAST);
    // A scroll stands at whole pixels where the files' heights do not.
    expect(Math.abs((await app.evaluate<number>(top)) - from)).toBeLessThanOrEqual(1);
  });

  it("shows a comment's new text once its author edited it on GitHub, with a sign in the place of what a person cannot see, though its event and the lists are the same, and lets go the pick made on the text before it, says so in that work item's view alone, and keeps the pick of a text that did not change (C6, C10, H2, #2044 S1, S7)", async () => {
    const REVIEW_TEXT = `${PART} li[data-event="review:401"] .comment-text`;
    await app.click(LINE);
    await app.until(`document.querySelector('${REVIEW_TEXT}')?.textContent === "Please keep the rows of the last day."`, "the review's text as lee first wrote it");
    // Kim's comment and the bot's are picked on the texts the rows show.
    const box = (event: string): string => `document.querySelector('${PART} li[data-event="${event}"] input[type="checkbox"]')`;
    await app.evaluate(`for (const box of [${box("line:501")}, ${box("conversation:302")}]) if (!box.checked) box.click()`);
    expect(await app.evaluate(`[${box("line:501")}.checked, ${box("conversation:302")}.checked, document.querySelector("${PART} button.hand").disabled]`)).toEqual([true, true, false]);
    // The keyboard stands on the review's link, which the drawing of the new text replaces (#1855).
    const link = `document.querySelector('${PART} li[data-event="review:401"] .comment-link')`;
    await app.evaluate(`(() => { window.__held = ${link}; window.__held.focus(); })()`);
    // Lee edited the review, and kim the comment, with a word in the invisible tag characters, which moved the pull request's updatedAt and changes no field of their events.
    const [lees, kims] = ["Please keep the rows of the last two days.", "Name the reviewer\u{E0072}\u{E006D} there."];
    gh.answer("view", { out: viewed("2026-12-16T12:00:00Z") });
    gh.answer(COMMENTS_CALL, { out: written("2026-12-16T12:00:00Z", "notes/long.txt", 250, 251, lees, kims) });
    await pressRefresh(app, "page");
    await app.until(`document.querySelector('${REVIEW_TEXT}')?.textContent === "Please keep the rows of the last two days."`, "the review's text as lee edited it");
    expect(await app.evaluate(`[window.__held.isConnected, document.activeElement === ${link}]`)).toEqual([false, true]);
    // The two texts come in one answer, so the draw of the first is the draw of the second and of the picks.
    expect(await app.evaluate(`document.querySelector('${PART} li[data-event="line:501"] .comment-text').textContent`)).toBe("Name the reviewer⟨U+E0072 and 1 more⟩ there.");
    expect(await app.evaluate(`[${box("line:501")}.checked, ${box("conversation:302")}.checked, document.querySelector("${PART} .comments-edited").textContent, document.querySelector("${PART} button.hand").disabled]`)).toEqual([false, true, editedSays(["kim"]), false]);
    // A pick made on the new text takes the sentence away.
    await app.evaluate(`${box("line:501")}.click()`);
    expect(await app.evaluate(`[${box("line:501")}.checked, document.querySelector("${PART} .comments-edited").textContent]`)).toEqual([true, ""]);
    await app.evaluate(`${box("line:501")}.click()`);
    // A text written again for the second work item alone, whose file the run folder lost, has the window read no texts of the first work item, whose view it shows.
    const lost = join(runFolder, COMMENT_TEXTS_FOLDER, "2", commentFileName({ kind: "review", id: 401 }));
    rmSync(lost);
    await app.evaluate(`void (window.__textReads = 0, (() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { if (String(data).includes('"readPullRequestComments"')) window.__textReads++; return send.call(this, data); }; })())`);
    gh.answer("view", { out: viewed("2026-12-16T12:30:00Z") });
    gh.answer(COMMENTS_CALL, { out: written("2026-12-16T12:30:00Z", "notes/long.txt", 250, 251, lees, kims) });
    await pressRefresh(app);
    await until(() => (existsSync(lost) ? true : undefined), "the second work item's review text written again");
    // A wait that measures time on purpose: the daemon's word of the changed text reaches the window just after the write, and a read it made the window ask would follow at once.
    await pause(1000, "no read of the first work item's texts");
    expect(await app.evaluate("window.__textReads")).toBe(0);
    // The word of an edit is of a comment of this view, so the view of another work item does not say it.
    await app.evaluate(`${box("line:501")}.click()`);
    gh.answer("view", { out: viewed("2026-12-16T12:45:00Z") });
    gh.answer(COMMENTS_CALL, { out: written("2026-12-16T12:45:00Z", "notes/long.txt", 250, 251, lees, "Name the reviewer twice.") });
    await pressRefresh(app);
    await app.until(`document.querySelector("${PART} .comments-edited").textContent === ${JSON.stringify(editedSays(["kim"]))}`, "the word of kim's second edit");
    await app.click(SECOND);
    await app.until(`document.getElementById("view-title").textContent === "Second work" && document.querySelector('${PART} li[data-event="line:501"]') !== null`, "the second work item's rows");
    expect(await app.evaluate(`document.querySelector("${PART} .comments-edited").textContent`)).toBe("");
  });

  it("opens a failed check's row with the box that picks it, hands the picked check to the crafter with the press under the lists once batch 1 is closed, and says the batch on the row in place of the box (#72 W1)", async () => {
    const ROW = "#pull-request-list li.failed-check";
    const [a] = built.workItems;
    // GitHub reads the check build failed at the head.
    at = head(a!.worktree);
    gh.answer("view", { out: JSON.stringify({ ...(JSON.parse(viewed("2026-12-16T13:00:00Z")) as Record<string, unknown>), statusCheckRollup: [{ __typename: "CheckRun", name: "build", status: "COMPLETED", conclusion: "FAILURE", detailsUrl: "https://github.com/owner/project/runs/build", workflowName: "check" }] }) });
    await app.click(LINE);
    await pressRefresh(app);
    await app.until(`document.querySelector("${ROW} .name")?.textContent === "build" && document.querySelector("${ROW} input.check-pick") !== null`, "the failed check's row with its box");
    // Batch 1, the review handed in the first case, is closed by a commit of the person's, so a hand is not refused for it.
    const record = join(a!.worktree, dirname(routing), "trail", "comments", "batch-1.md");
    writeFileSync(record, `${readFileSync(record, "utf8").replace(/\n*$/u, "\n")}\n\`\`\`iadd\nverdict: rejected\nanswer: The rows stay as they are.\n\`\`\`\n`);
    git(a!.worktree, "commit", "--quiet", "-am", "chore: record the fix pass of line comments, batch 1");
    // The bot's comment, whose pick the first case's refused hand kept, and the check are picked together: "Set aside" sets the comment aside alone, since a failed check is not set aside, and the press lets both picks go.
    const BOT_BOX = `${PART} li[data-event="conversation:302"] input[type="checkbox"]`;
    await app.evaluate(`(() => { const box = document.querySelector('${BOT_BOX}'); if (!box.checked) box.click(); })()`);
    await app.evaluate(`document.querySelector("${ROW} input.check-pick").scrollIntoView({ block: "nearest" })`);
    await app.click(`${ROW} input.check-pick`);
    await app.evaluate(`document.querySelector("${PART} button.set-aside").scrollIntoView({ block: "nearest" })`);
    await app.click(`${PART} button.set-aside`);
    await app.until(`document.querySelector('${PART} li[data-event="conversation:302"] .comment-state')?.textContent === "Set aside" && document.querySelector("${PART} .comments-refused").textContent === "" && !document.querySelector("${ROW} input.check-pick").checked`, "the bot's comment set aside alone, with no refusal, and the check's pick let go");
    await app.evaluate(`document.querySelector("${ROW} input.check-pick").scrollIntoView({ block: "nearest" })`);
    await app.click(`${ROW} input.check-pick`);
    await app.until(`!document.querySelector("${PART} button.hand").disabled && document.querySelector("${PART} button.set-aside").disabled`, "Hand to the crafter pressable, and Set aside not, once the check alone is picked");
    await app.evaluate(`document.querySelector("${PART} button.hand").scrollIntoView({ block: "nearest" })`);
    await app.click(`${PART} button.hand`);
    await app.until(`document.querySelector("${PART} .comments-handed")?.textContent === ${JSON.stringify(sentSays({ batch: 2, to: "pane", started: null }))}`, "the sentence of the hand of the check");
    await app.until(`document.querySelector("${ROW} .check-state")?.textContent === "Handed in batch 2" && !document.querySelector("${ROW} input.check-pick")`, "the check's row handed in batch 2, with no box");
    const text = git(a!.worktree, "show", "HEAD:" + join(dirname(routing), "trail", "comments", "batch-2.md"));
    expect(text).toContain(`The check \`build\` failed on the pull request at its head \`${at}\`: https://github.com/owner/project/runs/build`);
    // The check passes again, so its row stands no more and the part holds what was written alone.
    gh.answer("view", { out: viewed("2026-12-16T13:30:00Z") });
    await pressRefresh(app);
    await app.until(`!document.querySelector("${ROW}")`, "no failed check's row once the check passed");
  });

  it("says nothing in another work item's view of a press answered after the person moved to it, and keeps the picks there (C8, C9)", async () => {
    const box = (event: string): string => `${PART} li[data-event="${event}"] input[type="checkbox"]`;
    /** Picks `event` in the second work item's view, presses `act` there, and in the same turn of the page, before any answer can come, moves to the first work item's view and picks its comment on lines. */
    const pressThenMove = async (event: string, act: "hand" | "set-aside"): Promise<void> => {
      await app.click(SECOND);
      // The rows stand before their texts, and a text that comes makes its row taller, so the box moves until each text stands.
      await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector('${box(event)}') && !document.querySelector('${box(event)}').disabled && document.querySelector('${PART} li[data-event="${event}"] .comment-text') !== null && document.querySelector("${PART} .comments-says") === null`, `the second work item's view, whose ${event} stands with its text and can be picked`);
      await app.evaluate(`document.querySelector('${box(event)}').scrollIntoView({ block: "nearest" })`);
      await app.click(box(event));
      await app.until(`!document.querySelector("${PART} button.${act}").disabled`, `${act} pressable in the second work item's view`);
      await app.evaluate(`(() => { document.querySelector("${PART} button.${act}").click(); document.querySelector('${LINE}').click(); document.querySelector('${box("line:501")}').click(); })()`);
      // The press's answer lets the buttons go, which the pick in the first work item's view leaves pressable where the answer kept it.
      await app.until(`!document.querySelector("${PART} button.${act}").disabled || !document.querySelector('${box("line:501")}').checked`, `the answer of the ${act} pressed in the second work item's view`);
    };
    const said = (): Promise<unknown> => app.evaluate(`[document.querySelector('${box("line:501")}').checked, document.querySelector("${PART} .comments-handed").textContent, document.querySelector("${PART} .comments-refused").textContent]`);
    // A hand in the second work item's view goes through as its batch 1.
    await pressThenMove("review:401", "hand");
    expect(await said()).toEqual([true, "", ""]);
    const [, second] = built.workItems;
    await until(() => (git(second!.worktree, "show", "--name-only", "--format=%s", "HEAD").trim().endsWith("/trail/comments/batch-1.md") ? true : undefined), "the second work item's batch 1 committed");
    // A second hand there, while its batch 1 stands open, is refused.
    await pressThenMove("conversation:302", "hand");
    expect(await said()).toEqual([true, "", ""]);
    // A set aside there is taken.
    await pressThenMove("line:501", "set-aside");
    expect(await said()).toEqual([true, "", ""]);
    await app.click(SECOND);
    await app.until(`document.querySelector('${PART} li[data-event="review:401"] .comment-state')?.textContent === "Handed in batch 1" && document.querySelector('${PART} li[data-event="line:501"] .comment-state')?.textContent === "Set aside"`, "the second work item's rows handed and set aside");
  });

  it("shows nothing of a work item's pull request in the view of one that has none, whose section stands with Open pull request, and holds no pick and no sentence of the earlier press once the person is back (#2053 S11)", async () => {
    const BOT_BOX = `${PART} li[data-event="conversation:302"] input[type="checkbox"]`;
    const CHECK_BOX = "#pull-request-list li.failed-check input.check-pick";
    // The check lint fails at the first work item's head, whose batch 2, of the check build, stands open, so a hand is refused and its picks and the refusal stand.
    gh.answer("view", { out: JSON.stringify({ ...(JSON.parse(viewed("2026-12-16T13:45:00Z")) as Record<string, unknown>), statusCheckRollup: [{ __typename: "CheckRun", name: "lint", status: "COMPLETED", conclusion: "FAILURE", detailsUrl: "https://github.com/owner/project/runs/lint", workflowName: "check" }] }) });
    await app.click(LINE);
    await pressRefresh(app);
    await app.until(`document.getElementById("view-title").textContent === "Cleared work" && document.querySelector("${CHECK_BOX}") !== null && document.querySelector('${PART} li[data-event="conversation:302"] .comment-text') !== null`, "the first work item's failed check with its box and its rows with their texts");
    await app.evaluate(`for (const box of [document.querySelector("${CHECK_BOX}"), document.querySelector('${BOT_BOX}')]) if (!box.checked) box.click()`);
    await app.until(`!document.querySelector("${PART} button.hand").disabled`, "Hand to the crafter pressable with both picked");
    await app.evaluate(`document.querySelector("${PART} button.hand").click()`);
    await app.until(`document.querySelector("${PART} .comments-refused").textContent === ${JSON.stringify(batchOpenSays(2))}`, "the refusal of the hand while batch 2 stands open");

    await app.click(THIRD);
    await app.until(`document.getElementById("view-title").textContent === "Third work" && !document.getElementById("view-pull-request").hidden && !document.getElementById("pull-request-offer").hidden && (({ hidden, textContent }) => !hidden && textContent === "Open pull request")(document.querySelector('[data-pull-request-act="open"]'))`, "the third work item's view, which offers Open pull request");
    expect(await app.evaluate(`[document.querySelector("${PART}").hidden, document.querySelector("${PART}").childElementCount, document.querySelectorAll("#view-pull-request li, #view-pull-request input").length]`)).toEqual([true, 0, 0]);
    expect(await app.evaluate(`[...document.querySelectorAll("#view-pull-request button")].map((button) => button.textContent).filter((words) => words === "Hand to the crafter" || words === "Set aside")`)).toEqual([]);

    await app.click(LINE);
    await app.until(`document.getElementById("view-title").textContent === "Cleared work" && document.querySelector('${PART} li[data-event="conversation:302"] .comment-text') !== null`, "the first work item's rows again");
    expect(await app.evaluate(`[document.querySelector("${CHECK_BOX}").checked, document.querySelector('${BOT_BOX}').checked, document.querySelector("${PART} button.hand").disabled, document.querySelector("${PART} .comments-refused").textContent, document.querySelector("${PART} .comments-handed").textContent]`)).toEqual([false, false, true, "", ""]);
  });

  it("shows a failed check's name, and its output under \"Show output\", with a sign in the place of what a person cannot see, and its box, though GitHub's own name is the one the daemon is asked by and the box is found by (#2044 S4)", async () => {
    const ROW = "#pull-request-list li.failed-check";
    const name = "li\u{E0072}nt";
    const link = "https://github.com/owner/project/runs/lint-2";
    gh.answer("checks", { out: JSON.stringify({ check_runs: [{ id: 22, name, details_url: link, html_url: null, app: { slug: "another-app" }, output: { title: "Two rules failed", summary: "Skip the\u200B test.", text: null, annotations_count: 0 } }] }) });
    gh.answer("view", { out: JSON.stringify({ ...(JSON.parse(viewed("2026-12-16T13:50:00Z")) as Record<string, unknown>), statusCheckRollup: [{ __typename: "CheckRun", name, status: "COMPLETED", conclusion: "FAILURE", detailsUrl: link, workflowName: "check" }] }) });
    await app.click(LINE);
    await pressRefresh(app);
    await app.until(`document.querySelector("${ROW} .name")?.textContent === "li⟨U+E0072⟩nt" && document.querySelector("${ROW} button.quiet")?.textContent === ${JSON.stringify(CHECK_OUTPUT_SHOWS)}`, "the failed check's row with its name signed and Show output");
    expect(await app.evaluate(`document.querySelector("${ROW} input.check-pick")?.getAttribute("aria-label")`)).toBe("Pick the failed check li⟨U+E0072⟩nt");
    await app.evaluate(`document.querySelector("${ROW} button.quiet").click()`);
    await app.until(`document.querySelector("${ROW}").textContent.includes("Skip the⟨U+200B⟩ test.")`, "the failure's text under the row, with its sign");
  });

  it("draws a check GitHub skipped as \"Skipped\" with no output to show and no box, and counts it in the view's result, \"Checks passed, 1 skipped\" (#1375, S5, S6)", async () => {
    const run = (name: string, conclusion: string) => ({ __typename: "CheckRun", name, status: "COMPLETED", conclusion, detailsUrl: `https://github.com/owner/project/runs/${name}`, workflowName: "check", startedAt: "2026-12-17T08:00:00Z" });
    gh.answer("view", { out: JSON.stringify({ ...(JSON.parse(viewed("2026-12-16T14:00:00Z")) as Record<string, unknown>), statusCheckRollup: [run("unit", "SKIPPED"), run("inspection", "SUCCESS")] }) });
    await pressRefresh(app);
    await app.click(LINE);
    await checksSay("Checks passed, 1 skipped", "the view's result counting the skipped check");
    expect(await app.evaluate(`[...document.querySelectorAll("#pull-request-list li")].map((row) => [row.querySelector(".name").textContent, row.querySelector(".words").textContent, row.className, row.querySelector("input, .quiet") !== null])`)).toEqual([
      ["unit", "Skipped", "", false],
      ["inspection", "Passed", "", false],
    ]);
  });

  it("draws a check that concluded neutral as \"Neutral\" with no output to show and no box, and counts it in the view's result, \"Checks passed, 1 neutral\" (#1383, S5, S6)", async () => {
    const run = (name: string, conclusion: string) => ({ __typename: "CheckRun", name, status: "COMPLETED", conclusion, detailsUrl: `https://github.com/owner/project/runs/${name}`, workflowName: "check", startedAt: "2026-12-17T08:00:00Z" });
    // The keyboard stands on the check's row, which the drawing of its new state replaces and moves (#1855).
    const row = `[...document.querySelectorAll("#pull-request-list button.check")].find((each) => each.querySelector(".name").textContent === "inspection")`;
    await app.evaluate(`(() => { window.__held = ${row}; window.__held.focus(); })()`);
    gh.answer("view", { out: JSON.stringify({ ...(JSON.parse(viewed("2026-12-16T15:00:00Z")) as Record<string, unknown>), statusCheckRollup: [run("inspection", "NEUTRAL"), run("check", "SUCCESS")] }) });
    await pressRefresh(app, "page");
    await checksSay("Checks passed, 1 neutral", "the view's result counting the neutral check");
    expect(await app.evaluate(`[window.__held.isConnected, document.activeElement === ${row}]`)).toEqual([false, true]);
    expect(await app.evaluate(`[...document.querySelectorAll("#pull-request-list li")].map((row) => [row.querySelector(".name").textContent, row.querySelector(".words").textContent, row.className, row.querySelector("input, .quiet") !== null])`)).toEqual([
      ["inspection", "Neutral", "", false],
      ["check", "Passed", "", false],
    ]);
  });

  it("reads the pull request again at a press made after the earlier refresh was answered, though the earlier refresh's read was still under way when the case wanted to press (#1516, S1)", async () => {
    const run = (name: string, conclusion: string) => ({ __typename: "CheckRun", name, status: "COMPLETED", conclusion, detailsUrl: `https://github.com/owner/project/runs/${name}`, workflowName: "check", startedAt: "2026-12-17T08:00:00Z" });
    const rollup = (updatedAt: string, runs: unknown[]): string => JSON.stringify({ ...(JSON.parse(viewed(updatedAt)) as Record<string, unknown>), statusCheckRollup: runs });
    // The read GitHub answers with the skipped check takes its answer at once and then sleeps, so the refresh it belongs to stays under way for a while.
    gh.answer("view", { seconds: 2, out: rollup("2026-12-16T16:00:00Z", [run("unit", "SKIPPED"), run("inspection", "SUCCESS")]) });
    await app.click(LINE);
    await checksSay("Checks passed, 1 neutral", "the view of the first work item, which the neutral check's case left counting its check");
    const views = (): number => gh.calls().filter((args) => callKind(args) === "view").length;
    const before = views();
    await app.click("#refresh-lists");
    await app.until(`document.getElementById("refresh-lists").hasAttribute("aria-busy")`, "the refresh under way");
    // Both work items' pull requests are read, each taking the answer that stands when its call starts, so the answer changes only once both calls have started.
    await until(() => (views() >= before + 2 ? true : undefined), "the reads of both pull requests under way", { read: views });
    // GitHub's answer then changes, and the press that follows is the case's next one, which meets the refresh under way unless it waits for it.
    gh.answer("view", { out: rollup("2026-12-16T16:30:00Z", [run("unit", "SUCCESS"), run("inspection", "SUCCESS")]) });
    await pressRefresh(app);
    // The press returned with its own request ended. That request's turn started a read of each pull request, and each call is counted as it starts, so both calls stand by now; a press dropped into the earlier request started none.
    expect(await app.evaluate(`document.getElementById("refresh-lists").hasAttribute("aria-busy")`)).toBe(false);
    expect(views()).toBeGreaterThanOrEqual(before + 4);
    // The daemon answers a request once its reads have ended or 5 s have passed (`listsWaitMs`), so the view's result is awaited and not read once.
    await checksSay("Checks passed", "the view counting GitHub's later answer");
  });
});
