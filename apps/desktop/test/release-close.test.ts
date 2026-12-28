// layer: logic
// The decisions of a release's close that read no git, no `gh` and no store
// (`src/daemon/release-close.ts`, #1107, `frame/design.md` A1 to A4, H3 and
// H4): whether a close is owed and what holds it, the version files among it
// (#1698's `frame/design.md` H5, C1 and C2), the keywords that close an
// issue, the release's pull request and its tag.
import { describe, expect, it } from "vitest";
import type { MergeReads } from "../src/daemon/chain/pull-request";
import { type CloseFacts, type ClosePullRequest, type CloseWorkItem, closeMergeOwed, closeOwed, closeSays, closingIssues, codeSpan, pullRequestBody, releaseTagOf } from "../src/daemon/release-close";
import { NUMBER_SAYS } from "../src/daemon/release-number";
import { type VersionOwed, stopsSays } from "../src/daemon/version-files";

const merged = (issue: number): CloseWorkItem => ({ issue, branch: `feat/${String(issue)}-work`, archived: false, pullRequest: { number: issue + 1000, state: "merged" } });
const SETTLED: CloseFacts = { branch: "release/v0.9.0", number: "0.9.0", workItems: [merged(919), merged(147)], openPullRequests: [], unsettled: [], settles: false, version: { is: "holds" } };
/** What the version files owe where `VERSION` and `app/package.json` name the marker `0.8.1-next`, older than the number `0.9.0`. */
const MOVES: VersionOwed = { is: "moves", moves: ["VERSION", "app/package.json"].map((path) => ({ path, version: "0.8.1-next", mode: "100644", text: "0.9.0\n" })) };
/** What the version files owe where `VERSION` names a version that is not older than the number. */
const REFUSED: VersionOwed = { is: "refused", says: stopsSays("VERSION", "1.0.0", "0.9.0") };

describe("whether a release's close is owed", () => {
  it("owes the close once each work item that is not archived has merged, no pull request into the branch is open and nothing stands that the settle removes, and an archived work item holds nothing, whatever its pull request reads (A1, A2)", () => {
    expect(closeOwed(SETTLED)).toEqual({ owed: true });
    const archived: CloseWorkItem = { issue: 5, branch: "feat/5-dropped", archived: true, pullRequest: { number: 5, state: "open" } };
    expect(closeOwed({ ...SETTLED, workItems: [...SETTLED.workItems, archived, { ...archived, pullRequest: null }] })).toEqual({ owed: true });
  });

  it("owes no close to a release with no work item that is not archived, and says so (A2)", () => {
    const says = "No work item of this release is left that is not archived, so there is nothing to close.";
    expect(closeOwed({ ...SETTLED, workItems: [] })).toEqual({ owed: false, says, heldForPerson: true });
    expect(closeOwed({ ...SETTLED, workItems: [{ issue: 1, branch: "feat/1-a", archived: true, pullRequest: { number: 2, state: "merged" } }] })).toEqual({ owed: false, says, heldForPerson: true });
  });

  it("waits for each work item that holds no pull request or one that is open or closed, and names it by its issue and its branch, whatever else holds the close (A2)", () => {
    const waiting: CloseWorkItem[] = [
      { issue: 7, branch: "feat/7-a", archived: false, pullRequest: null },
      { issue: 8, branch: "feat/8-b", archived: false, pullRequest: { number: 40, state: "open" } },
      { issue: null, branch: null, archived: false, pullRequest: { number: 41, state: "closed" } },
    ];
    const got = closeOwed({ ...SETTLED, workItems: [merged(1), ...waiting], openPullRequests: [{ number: 40, title: "open" }], unsettled: [{ directory: "agentory/threads/1-a", why: null }] });
    expect(got).toEqual({ owed: false, says: "Waits for the work to merge: #7 (feat/7-a) holds no pull request, #8 (feat/8-b) has its pull request #40 open and a work item with no issue has its pull request #41 closed without a merge.", heldForPerson: true });
  });

  it("waits for each pull request open into the release's branch, the settle's among them, and names it, before it waits for the settle (A4)", () => {
    const got = closeOwed({ ...SETTLED, openPullRequests: [{ number: 12, title: "chore: settle the release" }, { number: 13, title: "docs: a note" }], unsettled: [{ directory: "agentory/threads/1-a", why: null }] });
    expect(got).toEqual({ owed: false, says: "Waits for the pull requests open into `release/v0.9.0` to merge or close: #12 (chore: settle the release) and #13 (docs: a note).", heldForPerson: true });
    expect(closeOwed({ ...SETTLED, openPullRequests: [{ number: 12, title: "chore: settle the release" }] })).toEqual({ owed: false, says: "Waits for the pull requests open into `release/v0.9.0` to merge or close: #12 (chore: settle the release).", heldForPerson: true });
  });

  /** The ways to settle the sentence names while the repository's setting is off. */
  const WAYS = "With the main checkout on `release/v0.9.0` and level with the remote, press \"Settle the records…\" in the repository's menu and push the commit it makes, or turn on \"Settle a release once its work has merged\" in the repository's settings.";
  const A = { directory: "agentory/threads/1-a", why: null };
  const B = { directory: "agentory/threads/2-b", why: null };
  const LINK = { directory: "agentory/threads/3-c", why: "agentory/threads/3-c is a link" };
  const UNREAD = { directory: "agentory/threads/4-d", why: "git cannot read its object" };

  it("waits for the settle where a directory stands that it removes, names each, and with the repository's setting off says both ways to settle it: the dialog on the release's branch with its commit pushed, and the setting (A3, #139's A12)", () => {
    expect(closeOwed({ ...SETTLED, unsettled: [A] })).toEqual({ owed: false, says: `Waits for the settle of the release: agentory/threads/1-a stands on \`release/v0.9.0\`, and a settle removes it. ${WAYS}`, heldForPerson: true });
    expect(closeOwed({ ...SETTLED, unsettled: [A, B] })).toEqual({ owed: false, says: `Waits for the settle of the release: agentory/threads/1-a and agentory/threads/2-b stand on \`release/v0.9.0\`, and a settle removes them. ${WAYS}`, heldForPerson: true });
  });

  it("names a directory no settle removes apart, with why, for the person to mend or remove by hand, and names no way to settle where only such directories stand (#139's A12)", () => {
    expect(closeOwed({ ...SETTLED, unsettled: [A, LINK] })).toEqual({ owed: false, says: `Waits for the settle of the release: agentory/threads/1-a stands on \`release/v0.9.0\`, and a settle removes it. ${WAYS} agentory/threads/3-c (agentory/threads/3-c is a link) also stands there, and no settle removes it: mend or remove it by hand on that branch and push the change.`, heldForPerson: true });
    for (const settles of [false, true]) {
      expect(closeOwed({ ...SETTLED, settles, unsettled: [LINK, UNREAD] })).toEqual({ owed: false, says: "Waits for the records of the release: agentory/threads/3-c (agentory/threads/3-c is a link) and agentory/threads/4-d (git cannot read its object) stand on `release/v0.9.0`, and no settle removes them: mend or remove them by hand on that branch and push the change.", heldForPerson: true });
    }
  });

  it("leaves what a settle Owlery starts brings to it, a directory it removes, beside one a person mends too, or a move of the version, and says of everything else that a person ends it (#2017, round 3)", () => {
    const ends = (more: Partial<CloseFacts>): boolean => {
      const owed = closeOwed({ ...SETTLED, settles: true, ...more });
      return owed.owed === false && owed.heldForPerson !== true;
    };
    expect([ends({ unsettled: [A] }), ends({ unsettled: [A, LINK] }), ends({ version: MOVES })]).toEqual([true, true, true]);
    expect([ends({ unsettled: [LINK] }), ends({ version: REFUSED }), ends({ unsettled: [A], settles: false }), ends({ version: MOVES, settles: false })]).toEqual([false, false, false, false]);
  });

  it("asks nobody to turn the repository's setting on, or to settle by hand, where the setting is on (#139's A13)", () => {
    expect(closeOwed({ ...SETTLED, settles: true, unsettled: [A] })).toEqual({ owed: false, says: "Waits for the settle of the release: agentory/threads/1-a stands on `release/v0.9.0`, and Owlery's settle removes it." });
  });

  it("waits, after the settle, while a version file at the tip does not hold the release's number, naming each with the version it names and the number, or the refusal of the key or of a file, and owes the close where no file is named or each holds the number (#1698's C1, C3)", () => {
    expect(closeOwed({ ...SETTLED, version: MOVES })).toEqual({ owed: false, says: "Waits for the version on `release/v0.9.0` to be the release's number `0.9.0`: `VERSION` names `0.8.1-next` and `app/package.json` names `0.8.1-next`, and a change into `release/v0.9.0` that moves each to `0.9.0` lets the close go on.", heldForPerson: true });
    const one: VersionOwed = { is: "moves", moves: [{ path: "VERSION", version: "0.8.1-next", mode: "100644", text: "0.9.0\n" }] };
    expect(closeOwed({ ...SETTLED, version: one })).toEqual({ owed: false, says: "Waits for the version on `release/v0.9.0` to be the release's number `0.9.0`: `VERSION` names `0.8.1-next`, and a change into `release/v0.9.0` that moves it to `0.9.0` lets the close go on.", heldForPerson: true });
    expect(closeOwed({ ...SETTLED, version: REFUSED })).toEqual({ owed: false, says: "Waits for the version on `release/v0.9.0` to read: `VERSION` names the version `1.0.0`, which is not older than the release's number `0.9.0`, and Owlery moves no version that is not older. A change into `release/v0.9.0` that mends it lets the close go on.", heldForPerson: true });
    // The settle's directories are said first, since its sentence names what the settle removes.
    expect(closeOwed({ ...SETTLED, version: MOVES, unsettled: [{ directory: "agentory/threads/1-a", why: null }] })).toEqual(closeOwed({ ...SETTLED, unsettled: [{ directory: "agentory/threads/1-a", why: null }] }));
    expect(closeOwed({ ...SETTLED, version: { is: "none" } })).toEqual({ owed: true });
  });
});

describe("the issues a description closes", () => {
  it("reads each keyword GitHub names, in any case and with a colon, before #<number>, and each issue once, ascending", () => {
    const text = ["Close #1", "closes #2", "CLOSED #3", "Fix #4", "fixes: #5", "Fixed #6", "RESOLVE #7", "Resolves #8", "resolved:  #9", "Closes #2", "closes #1"].join("\n");
    expect(closingIssues(text, "owner/project")).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(closingIssues("Closes #30\nFixes #4\ncloses #200", "owner/project")).toEqual([4, 30, 200]);
  });

  it("reads an issue of another repository as none, and one of this repository named in full, whatever its case", () => {
    expect(closingIssues("Closes other/place#5, closes Owner/Project#6, fixes owner/project#7 and resolves owner/project-two#8", "owner/project")).toEqual([6, 7]);
  });

  it("reads no keyword inside a code span or a fenced code block, as GitHub reads none there, and reads one after either", () => {
    const quoted = "The pull request carries `Closes #73` where each item is met, and ``fixes `#74` `` too.";
    expect(closingIssues(quoted, "owner/project")).toEqual([]);
    const fenced = ["Before.", "```text", "Closes #75", "~~~", "fixes #76", "````", "Closes #77", "~~~", "fixes #78", "~~~~", "Resolves #79"].join("\n");
    expect(closingIssues(fenced, "owner/project")).toEqual([77, 79]);
    expect(closingIssues("```\nCloses #80", "owner/project")).toEqual([]);
    expect(closingIssues(["````", "```", "Closes #83", "````", "Fixes #84"].join("\n"), "owner/project")).toEqual([84]);
    expect(closingIssues(["```", "```js", "Closes #85", "```", "```closes #86", "```"].join("\n"), "owner/project")).toEqual([]);
    expect(closingIssues("``closes #88 `x``", "owner/project")).toEqual([]);
    expect(closingIssues("`a`closes #81 and `b`\nFixes #82", "owner/project")).toEqual([81, 82]);
    expect(closingIssues("The `long\nCloses #89` span of one paragraph.", "owner/project")).toEqual([]);
    expect(closingIssues("A `span`, then Closes\n\n#90 across a paragraph's end.", "owner/project")).toEqual([]);
  });

  it("reads a keyword after a backtick that opens no code span: one no run of its length closes in its own block, or one after a backslash, as GitHub reads a span inside one block (round 1's finding 2)", () => {
    expect(closingIssues("Press the ` key to open it.\n\nCloses #5\n\nThe `config` file.", "owner/project")).toEqual([5]);
    expect(closingIssues("A literal \\` mark.\n\nFixes #6 and the `x` path.", "owner/project")).toEqual([6]);
    expect(closingIssues("A literal \\` mark, then Fixes #8 and the `x` path.", "owner/project")).toEqual([8]);
    expect(closingIssues("Press ` here.\n```\ncode\n```\nCloses #7 and `x`.", "owner/project")).toEqual([7]);
  });

  it.each([
    { block: "a list item after a list item", description: "- Press the ` key\n- Closes #5\n- The `config` file.", closes: [5] },
    { block: "the line after a heading", description: "## The ` key\nCloses #6 and the `x` path.", closes: [6] },
    { block: "a list item after a paragraph", description: "A ` mark in a paragraph\n- Fixes #7 and the `x` path.", closes: [7] },
    { block: "an ordered list item", description: "A ` mark\n1. Fixes #8 and the `x` path.", closes: [8] },
    { block: "a heading after a paragraph", description: "A ` mark\n## Fixes #14 and the `x` path.", closes: [14] },
    { block: "the line after a thematic break", description: "A ` mark\n***\nFixes #9 and the `x` path.", closes: [9] },
    { block: "the line after a setext heading's underline", description: "A ` mark\n===\nFixes #10 and the `x` path.", closes: [10] },
    { block: "a block quote's first line", description: "A ` mark\n> Fixes #11 and the `x` path.", closes: [11] },
  ])("reads a keyword in $block after a backtick that opens no code span in the block before it, which that line ends with no blank line, as GitHub reads a span inside one block (round 2's finding 1)", ({ description, closes }) => {
    expect(closingIssues(description, "owner/project")).toEqual(closes);
  });

  it("reads no keyword inside a code span that runs across the lines of one block quote, whose later lines open no block of their own", () => {
    expect(closingIssues("> The `long\n> Closes #13` span of one quote.", "owner/project")).toEqual([]);
  });

  it("reads no keyword that is part of a longer word, none without a number after it, and the first reference alone of a list", () => {
    expect(closingIssues("The prefix #3, disclose #4 and closes the gap, then enclosed #5, fixes #", "owner/project")).toEqual([]);
    expect(closingIssues("Part of #10. Closes #11, #12", "owner/project")).toEqual([11]);
    expect(closingIssues("Closes #0 and fixes #7a", "owner/project")).toEqual([]);
  });
});

describe("the release's pull request and its tag", () => {
  const release = { version: "0.8.0", branch: "release/v0.8.0", defaultBranch: "main" };
  const prs = [
    { number: 1316, title: "feat: ask who merges the release", body: "Part of #919.\n\nCloses #917" },
    { number: 1328, title: "feat: a ready worktree", body: "closes #135\nFixes owner/project#917" },
  ];

  it("writes the paragraph, a line for each merged pull request in the order they merged, and a Closes line for each issue their descriptions close, ascending and once each (H3)", () => {
    expect(pullRequestBody(release, "owner/project", prs)).toBe(
      [
        "Owlery opened this pull request to close release 0.8.0, merging `release/v0.8.0` into `main`.",
        "",
        "## Pull requests of the release",
        "",
        "- #1316 `feat: ask who merges the release`",
        "- #1328 `feat: a ready worktree`",
        "",
        "## Issues it closes",
        "",
        "Closes #135",
        "Closes #917",
      ].join("\n"),
    );
  });

  it("writes no heading of the issues where no description closes one, and none of the pull requests where none merged", () => {
    expect(pullRequestBody(release, "owner/project", [{ number: 1, title: "docs: a note", body: "Part of #2" }])).toBe(
      "Owlery opened this pull request to close release 0.8.0, merging `release/v0.8.0` into `main`.\n\n## Pull requests of the release\n\n- #1 `docs: a note`",
    );
    expect(pullRequestBody(release, "owner/project", [])).toBe("Owlery opened this pull request to close release 0.8.0, merging `release/v0.8.0` into `main`.");
  });

  it("writes each title as a code span, so a title with a closing keyword before a reference closes no issue, fenced past the backticks it holds (H3)", () => {
    const body = pullRequestBody(release, "owner/project", [{ number: 5, title: "fix #12 crash", body: "Part of #12" }]);
    expect(body).toBe("Owlery opened this pull request to close release 0.8.0, merging `release/v0.8.0` into `main`.\n\n## Pull requests of the release\n\n- #5 `fix #12 crash`");
    expect([codeSpan("a `b` c"), codeSpan("``x`` y"), codeSpan("`starts"), codeSpan("ends`")]).toEqual(["``a `b` c``", "``` ``x`` y ```", "`` `starts ``", "`` ends` ``"]);
  });

  it("places the paragraph of the number the release took after its first paragraph, and none where it is given none (#1673's B1, B3)", () => {
    const number = "The release was planned as 0.7.1 and takes 0.8.0 at its close, on the orchestrator's grounds: a new dialog.";
    expect(pullRequestBody(release, "owner/project", [{ number: 1, title: "docs: a note", body: "" }], number)).toBe(
      `Owlery opened this pull request to close release 0.8.0, merging \`release/v0.8.0\` into \`main\`.\n\n${number}\n\n## Pull requests of the release\n\n- #1 \`docs: a note\``,
    );
    expect(pullRequestBody(release, "owner/project", [], null)).toBe(pullRequestBody(release, "owner/project", []));
  });

  it("quiets the paragraph of a number kept because the session failed, whose error stands in it as it was printed, and leaves the lines that close its issues (#2063, S8)", () => {
    const error = "it fixes #12 and a/b#12 for @name, see https://github.com/a/b/issues/12";
    const says = NUMBER_SAYS.sessionEnded({ error, stopped: null }, true, "0.8.0");
    const body = pullRequestBody(release, "owner/project", prs, says);
    expect(body).toContain("The orchestrator's session failed, so the release keeps its planned number 0.8.0: it fixes #<span></span>12 and a/b#<span></span>12 for @<span></span>name, see https:<span></span>//github.com/a/b/issues/<span></span>12.\n");
    expect(closingIssues(body, "owner/project")).toEqual([135, 917]);
  });

  it("names the tag v<version> and gives it the message Release <version> (H4)", () => {
    expect(releaseTagOf("0.8.0")).toEqual({ name: "v0.8.0", message: "Release 0.8.0" });
  });
});

describe("whether the close merges the release's pull request", () => {
  const ready: ClosePullRequest = { number: 90, state: "open", base: "main", draft: false, head: "abc1234def", checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], inspected: true };
  const given = { defaultBranch: "main", number: "0.9.0", pullRequest: ready, opened: false, unsettled: [], version: { is: "holds" } as VersionOwed };
  const reads: MergeReads = { reviews: { holds: false, why: null }, method: { method: "merge", why: null }, runs: { ended: true, why: null }, tip: { holds: true, why: null } };

  it("asks for the reads of GitHub only once every other condition holds, and merges with the method they give once they hold too (A5)", () => {
    expect(closeMergeOwed({ ...given, reads: null })).toEqual({ owed: "read" });
    expect(closeMergeOwed({ ...given, reads })).toEqual({ owed: true, method: "merge" });
  });

  it("waits, with the sentence of the first that does not hold, for the base, the draft, each check, the inspection and the settle at the head, in that order (A5, A15)", () => {
    const held = (pullRequest: Partial<ClosePullRequest>, unsettled: { directory: string; why: string | null }[] = []) => closeMergeOwed({ ...given, pullRequest: { ...ready, ...pullRequest }, unsettled, reads });
    expect(held({ base: "release/v0.8.0", draft: true })).toEqual({ owed: false, says: "Owlery merges the release's pull request #90 only into main, the release's default branch, and it merges into release/v0.8.0.", heldForPerson: true });
    expect(held({ draft: true, checks: "failed" })).toEqual({ owed: false, says: "Owlery merges the release's pull request #90 once it is no draft.", heldForPerson: true });
    expect(held({ checks: "pending" })).toEqual({ owed: false, says: "A check on the head of the release's pull request #90 still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go." });
    expect(held({ checks: "failed", list: [{ name: "check", state: "failed", link: null }] })).toEqual({ owed: false, says: "The check check failed on the head of the release's pull request #90, so Owlery does not merge it.", heldForPerson: true });
    const uninspected = "GitHub lists no check inspection that concluded SUCCESS on the head of the release's pull request #90, so Owlery does not merge it.";
    expect(held({ inspected: false })).toEqual({ owed: false, says: uninspected, heldForPerson: true });
    expect(held({ checks: "none" })).toEqual({ owed: false, says: uninspected, heldForPerson: true });
    // GitHub lists no check of a pull request the same read opened, and a later read lists it (#2017, round 3).
    expect(closeMergeOwed({ ...given, opened: true, pullRequest: { ...ready, checks: "none", inspected: false }, reads: null })).toEqual({ owed: false, says: uninspected });
    // A status success whose description the read of the head's statuses did not give (`github.ts#viewPullRequestUpdated`, round 1 of #1640).
    expect(held({ inspected: false, inspectionCheck: { state: "passed", link: null } })).toEqual({ owed: false, says: "Owlery could not read from GitHub whether the check inspection on the head of the release's pull request #90 judged the work, so it does not merge it until a later read does." });
    expect(held({ inspected: false, inspectionCheck: { state: "failed", link: null } })).toEqual({ owed: false, says: uninspected, heldForPerson: true });
    expect(held({}, [{ directory: "agentory/threads/1-a", why: null }])).toEqual({ owed: false, says: "The head of the release's pull request #90 holds agentory/threads/1-a, which the settle removes, so Owlery does not merge it." });
  });

  it("holds the merge, after the settle and before the reads of GitHub, while a version file at the head does not hold the release's number, with the files and the number, or with the refusal, and merges where no file is named (#1698's C2)", () => {
    expect(closeMergeOwed({ ...given, version: MOVES, reads: null })).toEqual({ owed: false, says: "The head of the release's pull request #90 names another version than the release's number `0.9.0`: `VERSION` names `0.8.1-next` and `app/package.json` names `0.8.1-next`, so Owlery does not merge it." });
    expect(closeMergeOwed({ ...given, version: REFUSED, reads })).toEqual({ owed: false, says: "The version at the head of the release's pull request #90 does not read, so Owlery does not merge it: `VERSION` names the version `1.0.0`, which is not older than the release's number `0.9.0`, and Owlery moves no version that is not older.", heldForPerson: true });
    expect(closeMergeOwed({ ...given, version: MOVES, unsettled: [{ directory: "agentory/threads/1-a", why: null }], reads })).toEqual({ owed: false, says: "The head of the release's pull request #90 holds agentory/threads/1-a, which the settle removes, so Owlery does not merge it." });
    expect(closeMergeOwed({ ...given, version: { is: "none" }, reads })).toEqual({ owed: true, method: "merge" });
  });

  it("waits, with the read's own sentence, for the method, then the base's tip, then the runs of the head (A5, A6, A16)", () => {
    const held = (more: Partial<MergeReads>) => closeMergeOwed({ ...given, reads: { ...reads, ...more } });
    expect(held({ method: { method: null, why: "no method" }, tip: { holds: false, behind: 1, why: "behind" } })).toEqual({ owed: false, says: "no method" });
    expect(held({ tip: { holds: false, behind: 1, why: "behind" }, runs: { ended: false, reason: "running", why: "running" } })).toEqual({ owed: false, says: "behind", heldForPerson: true });
    expect(held({ runs: { ended: false, reason: "running", why: "running" } })).toEqual({ owed: false, says: "running" });
    // Of one read, what a later read may answer otherwise and what only a person changes (#2017, round 3).
    expect(held({ method: { method: null, why: "no method", disallowed: true } })).toEqual({ owed: false, says: "no method", heldForPerson: true });
    expect(held({ tip: { holds: false, behind: null, why: "unread" } })).toEqual({ owed: false, says: "unread" });
    expect(held({ runs: { ended: false, reason: "failed", why: "failed" } })).toEqual({ owed: false, says: "failed", heldForPerson: true });
  });

  it("waits for a request for changes before the method, the base's tip and the runs, with the close's own sentence, for a read of the reviews that failed with that read's sentence, and for no review where a condition judged before the reads holds (#1436 A1, A5, A6)", () => {
    const behind = { holds: false as const, behind: 1, why: "behind" };
    const all: MergeReads = { reviews: { holds: true, changes: ["dana"], why: "the work item's sentence" }, method: { method: null, why: "no method" }, tip: behind, runs: { ended: false, reason: "running", why: "running" } };
    expect(closeMergeOwed({ ...given, reads: all })).toEqual({ owed: false, says: closeSays.changesHeld(90, ["dana"]), heldForPerson: true });
    expect(closeMergeOwed({ ...given, reads: { ...all, reviews: { holds: true, changes: [], why: "Owlery could not read the reviews of the pull request, so it does not merge it: HTTP 502." } } })).toEqual({ owed: false, says: "Owlery could not read the reviews of the pull request, so it does not merge it: HTTP 502." });
    expect(closeMergeOwed({ ...given, reads: { ...reads, tip: behind } })).toEqual({ owed: false, says: "behind", heldForPerson: true });
    expect(closeMergeOwed({ ...given, pullRequest: { ...ready, checks: "pending" }, reads: all })).toEqual({ owed: false, says: "A check on the head of the release's pull request #90 still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go." });
  });

  it("says whose requests for changes hold the release's merge, oldest first, what releases it, and that the person's own merge on GitHub goes over them, naming no button of a work item's view (#1436 A1, A4)", () => {
    expect(closeSays.changesHeld(90, ["dana"])).toBe("Owlery holds the merge of the release's pull request #90 while the changes dana requested stand: it merges once dana approves or the request is dismissed on GitHub, and your own merge of the pull request on GitHub goes over it.");
    expect(closeSays.changesHeld(90, ["dana", "lee"])).toBe("Owlery holds the merge of the release's pull request #90 while the changes dana and lee requested stand: it merges once each of them approves or their request is dismissed on GitHub, and your own merge of the pull request on GitHub goes over them.");
    expect(closeSays.changesHeld(90, [null])).toBe("Owlery holds the merge of the release's pull request #90 while the changes a deleted account requested stand: it merges once the request is dismissed on GitHub, and your own merge of the pull request on GitHub goes over it.");
  });

  it("says what a close waits for after its pull request opened or stopped (A8, A9, A11)", () => {
    expect(closeSays.personMerges(90, "main", "v0.8.0")).toBe("The release's pull request #90 waits for your merge into `main`, then for the tag `v0.8.0` on its merge commit.");
    expect(closeSays.tagWaits(90, "abcdef0123", "v0.8.0")).toBe("The release's pull request #90 merged as abcdef0, and the close waits for the tag `v0.8.0` on that commit.");
    expect(closeSays.closed(90)).toBe("The release's pull request #90 was closed without a merge, so the close stopped: reopen it to continue the close.");
    expect(closeSays.failed("0.8.0", "gh pr view exited with code 1: HTTP 502.")).toBe("Owlery could not read the close of release 0.8.0, and reads it again: gh pr view exited with code 1: HTTP 502.");
  });
});
