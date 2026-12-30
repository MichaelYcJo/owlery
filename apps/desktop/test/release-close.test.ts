// layer: logic
// The decisions of a release's close that read no git, no `gh` and no store
// (`src/daemon/release-close.ts`, #1107, `frame/design.md` A1 to A4, H3 and
// H4): whether a close is owed and what holds it, the version files among it
// (#1698's `frame/design.md` H5, C1 and C2), the release's pull request and its
// tag.
import { describe, expect, it } from "vitest";
import type { MergeReads } from "../src/daemon/chain/pull-request";
import { closingCommitsSays } from "../src/daemon/closing-commits";
import { closingIssues } from "../src/daemon/closing-issues";
import { closingsOf } from "../src/daemon/quiet-text";
import { type CloseFacts, type ClosePullRequest, type CloseWorkItem, closeMergeOwed, closeOwed, closeSays, codeSpan, pullRequestBody, releaseTagOf } from "../src/daemon/release-close";
import { NUMBER_SAYS } from "../src/daemon/release-number";
import { type VersionOwed, stopsSays } from "../src/daemon/version-files";

const TIP = "7".repeat(40);
const HEAD = "abc1234def";
/** What an answer holds beside its sentence where the close stopped at the release branch's tip for the settle, the records or the version files that wait for the person (#2016's H3). */
const AT_TIP = { heldForPerson: true, stops: { is: "settle", at: TIP } };

const merged = (issue: number): CloseWorkItem => ({ issue, branch: `feat/${String(issue)}-work`, archived: false, pullRequest: { number: issue + 1000, state: "merged" } });
const SETTLED: CloseFacts = { branch: "release/v0.9.0", number: "0.9.0", workItems: [merged(919), merged(147)], openPullRequests: [], unsettled: [], settles: false, tip: TIP, version: { is: "holds" }, begun: false };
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
    expect(got).toEqual({ owed: false, says: "Waits for the pull requests open into `release/v0.9.0` to merge or close: #12 (chore: settle the release) and #13 (docs: a note).", heldForPerson: true, othersOpen: true });
    expect(closeOwed({ ...SETTLED, openPullRequests: [{ number: 12, title: "chore: settle the release" }] })).toEqual({ owed: false, says: "Waits for the pull requests open into `release/v0.9.0` to merge or close: #12 (chore: settle the release).", heldForPerson: true, othersOpen: true });
    // A work item's own, which merged after the list was read, is none that another party ends.
    expect(closeOwed({ ...SETTLED, openPullRequests: [{ number: 1919, title: "feat: work" }] })).not.toHaveProperty("othersOpen");
  });

  /** The ways to settle the sentence names while the repository's setting is off. */
  const WAYS = "With the main checkout on `release/v0.9.0` and level with the remote, press \"Settle the records…\" in the repository's menu and push the commit it makes, or turn on \"Settle a release once its work has merged\" in the repository's settings.";
  const A = { directory: "agentory/threads/1-a", why: null };
  const B = { directory: "agentory/threads/2-b", why: null };
  const LINK = { directory: "agentory/threads/3-c", why: "agentory/threads/3-c is a link" };
  const UNREAD = { directory: "agentory/threads/4-d", why: "git cannot read its object" };

  it("waits for the settle where a directory stands that it removes, names each, and with the repository's setting off says both ways to settle it: the dialog on the release's branch with its commit pushed, and the setting (A3, #139's A12)", () => {
    expect(closeOwed({ ...SETTLED, unsettled: [A] })).toEqual({ owed: false, says: `Waits for the settle of the release: agentory/threads/1-a stands on \`release/v0.9.0\`, and a settle removes it. ${WAYS}`, ...AT_TIP });
    expect(closeOwed({ ...SETTLED, unsettled: [A, B] })).toEqual({ owed: false, says: `Waits for the settle of the release: agentory/threads/1-a and agentory/threads/2-b stand on \`release/v0.9.0\`, and a settle removes them. ${WAYS}`, ...AT_TIP });
  });

  it("names a directory no settle removes apart, with why, for the person to mend or remove by hand, and names no way to settle where only such directories stand (#139's A12)", () => {
    expect(closeOwed({ ...SETTLED, unsettled: [A, LINK] })).toEqual({ owed: false, says: `Waits for the settle of the release: agentory/threads/1-a stands on \`release/v0.9.0\`, and a settle removes it. ${WAYS} agentory/threads/3-c (agentory/threads/3-c is a link) also stands there, and no settle removes it: mend or remove it by hand on that branch and push the change.`, ...AT_TIP });
    for (const settles of [false, true]) {
      expect(closeOwed({ ...SETTLED, settles, unsettled: [LINK, UNREAD] })).toEqual({ owed: false, says: "Waits for the records of the release: agentory/threads/3-c (agentory/threads/3-c is a link) and agentory/threads/4-d (git cannot read its object) stand on `release/v0.9.0`, and no settle removes them: mend or remove them by hand on that branch and push the change.", ...AT_TIP });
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
    expect(closeOwed({ ...SETTLED, version: MOVES })).toEqual({ owed: false, says: "Waits for the version on `release/v0.9.0` to be the release's number `0.9.0`: `VERSION` names `0.8.1-next` and `app/package.json` names `0.8.1-next`, and a change into `release/v0.9.0` that moves each to `0.9.0` lets the close go on.", ...AT_TIP });
    const one: VersionOwed = { is: "moves", moves: [{ path: "VERSION", version: "0.8.1-next", mode: "100644", text: "0.9.0\n" }] };
    expect(closeOwed({ ...SETTLED, version: one })).toEqual({ owed: false, says: "Waits for the version on `release/v0.9.0` to be the release's number `0.9.0`: `VERSION` names `0.8.1-next`, and a change into `release/v0.9.0` that moves it to `0.9.0` lets the close go on.", ...AT_TIP });
    expect(closeOwed({ ...SETTLED, version: REFUSED })).toEqual({ owed: false, says: "Waits for the version on `release/v0.9.0` to read: `VERSION` names the version `1.0.0`, which is not older than the release's number `0.9.0`, and Owlery moves no version that is not older. A change into `release/v0.9.0` that mends it lets the close go on.", ...AT_TIP });
    // The settle's directories are said first, since its sentence names what the settle removes.
    expect(closeOwed({ ...SETTLED, version: MOVES, unsettled: [{ directory: "agentory/threads/1-a", why: null }] })).toEqual(closeOwed({ ...SETTLED, unsettled: [{ directory: "agentory/threads/1-a", why: null }] }));
    expect(closeOwed({ ...SETTLED, version: { is: "none" } })).toEqual({ owed: true });
  });
});

describe("which stop of the person's the judgments of a close name (H3 of #2016)", () => {
  const FAILED: VersionOwed = { is: "refused", says: "git could not read `VERSION`.", readFailed: true };

  it("names the stop `held` once the close has begun, at the number of the pull request opened first of those open into the branch, and at the tip where no work item is left that is not archived, and none for work still to merge or for a work item's pull request that merged after the list was read (S12)", () => {
    const open = [{ number: 41, title: "docs: a note" }, { number: 40, title: "chore: a bump" }];
    const begun = (more: Partial<CloseFacts>) => closeOwed({ ...SETTLED, begun: true, ...more });
    expect([begun({ openPullRequests: open }), begun({ workItems: [] })]).toMatchObject([{ heldForPerson: true, stops: { is: "held", at: "#40" } }, { heldForPerson: true, stops: { is: "held", at: TIP } }]);
    // The second lists a work item's pull request open that the store has read merged since.
    for (const waits of [begun({ workItems: [{ ...merged(7), pullRequest: null }], openPullRequests: open }), begun({ openPullRequests: [{ number: 1919, title: "feat: work" }] })]) {
      expect(waits).toMatchObject({ owed: false, heldForPerson: true });
      expect(waits).not.toHaveProperty("stops");
    }
    expect(begun({ openPullRequests: [{ number: 1919, title: "feat: work" }, { number: 1920, title: "docs: a note" }] })).toMatchObject({ stops: { at: "#1920" } });
  });

  it("names no stop where the close waits for work to merge, or, before it has begun, for an open pull request into the branch or with no work item left, or for a settle Owlery starts, and counts a read of the version files that git failed as a read that failed (S13)", () => {
    const waits: Partial<CloseFacts>[] = [{ workItems: [] }, { workItems: [{ ...merged(7), pullRequest: null }] }, { openPullRequests: [{ number: 12, title: "docs: a note" }] }, { unsettled: [{ directory: "agentory/threads/1-a", why: null }], settles: true }, { version: MOVES, settles: true }];
    for (const more of waits) {
      const owed = closeOwed({ ...SETTLED, ...more });
      expect(owed).toMatchObject({ owed: false });
      expect(owed).not.toHaveProperty("stops");
      expect(owed).not.toHaveProperty("readFailed");
    }
    const failed = closeOwed({ ...SETTLED, version: FAILED });
    expect(failed).toMatchObject({ owed: false, readFailed: true });
    expect(failed).not.toHaveProperty("stops");
  });

  it("counts each read of the merge that failed, the version files' at the head among them, as a read that failed and no stop", () => {
    const pullRequest: ClosePullRequest = { number: 90, state: "open", base: "main", draft: false, head: HEAD, checks: "passed", list: [], inspected: true };
    const all: MergeReads = { reviews: { holds: false, why: null }, method: { method: "merge", why: null }, runs: { ended: true, why: null }, tip: { holds: true, why: null } };
    const owed = (version: VersionOwed, more: Partial<MergeReads>) => closeMergeOwed({ defaultBranch: "main", number: "0.9.0", pullRequest, opened: false, unsettled: [], version, reads: { ...all, ...more } });
    const answers = [owed(FAILED, {}), owed({ is: "holds" }, { reviews: { holds: true, changes: [], why: "x" } }), owed({ is: "holds" }, { method: { method: null, why: "x" } }), owed({ is: "holds" }, { runs: { ended: false, reason: "unread", why: "x" } })];
    for (const answer of answers) {
      expect(answer).toMatchObject({ owed: false, readFailed: true });
      expect(answer).not.toHaveProperty("stops");
    }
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

  it("names, last, each commit whose message closes an issue that no `Closes` line of the body names, and says so where the messages were not read (#2063, S14)", () => {
    const commits = [
      { commit: "a".repeat(40), closings: closingsOf("closes #917 and fixes #12", "owner/project") },
      { commit: "b".repeat(40), closings: closingsOf("closes #135", "owner/project") },
      { commit: "c".repeat(40), closings: closingsOf("closes other/place#135", "owner/project") },
    ];
    const plain = pullRequestBody(release, "owner/project", prs);
    const body = pullRequestBody(release, "owner/project", prs, null, commits);
    expect(body.startsWith(`${plain}\n\n## Commits that close an issue\n\nThe messages of the commits below hold words`)).toBe(true);
    expect(body.split("\n").filter((line) => line.includes("` says `"))).toEqual(["- `aaaaaaa` says `fixes #12`.", "- `ccccccc` says `closes other/place#135`."]);
    expect(closingIssues(body, "owner/project")).toEqual([135, 917]);
    expect(pullRequestBody(release, "owner/project", prs, null, [commits[1]!])).toBe(plain);
    expect(pullRequestBody(release, "owner/project", prs, null, null)).toBe(`${plain}\n\n## Commits that close an issue\n\n${closingCommitsSays(null) ?? ""}`);
  });

  it("quiets the paragraph of a number kept because the session failed, whose error stands in it as it was printed, and leaves the lines that close its issues (#2063, S8)", () => {
    const error = "it fixes #12 and a/b#12 for @name, see https://github.com/a/b/issues/12";
    const says = NUMBER_SAYS.sessionEnded({ error, stopped: null }, true, "0.8.0");
    const body = pullRequestBody(release, "owner/project", prs, says);
    expect(body).toContain("The orchestrator's session failed, so the release keeps its planned number 0.8.0: it fixes #<b></b>12 and a/b#<b></b>12 for @<b></b>name, see https:<b></b>//github.com/a/b/issues/<b></b>12.\n");
    expect(closingIssues(body, "owner/project")).toEqual([135, 917]);
  });

  it("names the tag v<version> and gives it the message Release <version> (H4)", () => {
    expect(releaseTagOf("0.8.0")).toEqual({ name: "v0.8.0", message: "Release 0.8.0" });
  });
});

describe("whether the close merges the release's pull request", () => {
  const ready: ClosePullRequest = { number: 90, state: "open", base: "main", draft: false, head: HEAD, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], inspected: true };
  const given = { defaultBranch: "main", number: "0.9.0", pullRequest: ready, opened: false, unsettled: [], version: { is: "holds" } as VersionOwed };
  const reads: MergeReads = { reviews: { holds: false, why: null }, method: { method: "merge", why: null }, runs: { ended: true, why: null }, tip: { holds: true, why: null } };

  it("asks for the reads of GitHub only once every other condition holds, and merges with the method they give once they hold too (A5)", () => {
    expect(closeMergeOwed({ ...given, reads: null })).toEqual({ owed: "read" });
    expect(closeMergeOwed({ ...given, reads })).toEqual({ owed: true, method: "merge" });
  });

  it("waits, with the sentence of the first that does not hold, for the base, the draft, each check, the inspection and the settle at the head, in that order (A5, A15)", () => {
    const held = (pullRequest: Partial<ClosePullRequest>, unsettled: { directory: string; why: string | null }[] = []) => closeMergeOwed({ ...given, pullRequest: { ...ready, ...pullRequest }, unsettled, reads });
    expect(held({ base: "release/v0.8.0", draft: true })).toEqual({ owed: false, says: "Owlery merges the release's pull request #90 only into main, the release's default branch, and it merges into release/v0.8.0.", heldForPerson: true, stops: { is: "held", at: HEAD } });
    expect(held({ draft: true, checks: "failed" })).toEqual({ owed: false, says: "Owlery merges the release's pull request #90 once it is no draft.", heldForPerson: true, stops: { is: "held", at: HEAD } });
    expect(held({ checks: "pending" })).toEqual({ owed: false, says: "A check on the head of the release's pull request #90 still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go." });
    expect(held({ checks: "failed", list: [{ name: "check", state: "failed", link: null }] })).toEqual({ owed: false, says: "The check check failed on the head of the release's pull request #90, so Owlery does not merge it.", heldForPerson: true, stops: { is: "check", at: HEAD } });
    const uninspected = "GitHub lists no check inspection that concluded SUCCESS on the head of the release's pull request #90, so Owlery does not merge it.";
    expect(held({ inspected: false })).toEqual({ owed: false, says: uninspected, heldForPerson: true, unlisted: "inspection" });
    expect(held({ checks: "none" })).toEqual({ owed: false, says: uninspected, heldForPerson: true, unlisted: "inspection" });
    // GitHub lists no check of a pull request the same read opened, and a later read lists it (#2017, round 3).
    expect(closeMergeOwed({ ...given, opened: true, pullRequest: { ...ready, checks: "none", inspected: false }, reads: null })).toEqual({ owed: false, says: uninspected, unlisted: "inspection" });
    // A status success whose description the read of the head's statuses did not give (`github.ts#viewPullRequestUpdated`, round 1 of #1640).
    expect(held({ inspected: false, inspectionCheck: { state: "passed", link: null } })).toEqual({ owed: false, says: "Owlery could not read from GitHub whether the check inspection on the head of the release's pull request #90 judged the work, so it does not merge it until a later read does.", readFailed: true });
    expect(held({ inspected: false, inspectionCheck: { state: "failed", link: null } })).toEqual({ owed: false, says: uninspected, heldForPerson: true, stops: { is: "check", at: HEAD } });
    expect(held({}, [{ directory: "agentory/threads/1-a", why: null }])).toEqual({ owed: false, says: "The head of the release's pull request #90 holds agentory/threads/1-a, which the settle removes, so Owlery does not merge it." });
  });

  it("holds the merge, after the settle and before the reads of GitHub, while a version file at the head does not hold the release's number, with the files and the number, or with the refusal, and merges where no file is named (#1698's C2)", () => {
    expect(closeMergeOwed({ ...given, version: MOVES, reads: null })).toEqual({ owed: false, says: "The head of the release's pull request #90 names another version than the release's number `0.9.0`: `VERSION` names `0.8.1-next` and `app/package.json` names `0.8.1-next`, so Owlery does not merge it." });
    expect(closeMergeOwed({ ...given, version: REFUSED, reads })).toEqual({ owed: false, says: "The version at the head of the release's pull request #90 does not read, so Owlery does not merge it: `VERSION` names the version `1.0.0`, which is not older than the release's number `0.9.0`, and Owlery moves no version that is not older.", heldForPerson: true, stops: { is: "settle", at: HEAD } });
    expect(closeMergeOwed({ ...given, version: MOVES, unsettled: [{ directory: "agentory/threads/1-a", why: null }], reads })).toEqual({ owed: false, says: "The head of the release's pull request #90 holds agentory/threads/1-a, which the settle removes, so Owlery does not merge it." });
    expect(closeMergeOwed({ ...given, version: { is: "none" }, reads })).toEqual({ owed: true, method: "merge" });
  });

  it("waits, with the read's own sentence, for the method, then the base's tip, then the runs of the head (A5, A6, A16)", () => {
    const held = (more: Partial<MergeReads>) => closeMergeOwed({ ...given, reads: { ...reads, ...more } });
    expect(held({ method: { method: null, why: "no method" }, tip: { holds: false, behind: 1, why: "behind" } })).toEqual({ owed: false, says: "no method", readFailed: true });
    expect(held({ tip: { holds: false, behind: 1, why: "behind" }, runs: { ended: false, reason: "running", why: "running" } })).toEqual({ owed: false, says: "behind", heldForPerson: true, stops: { is: "held", at: HEAD } });
    expect(held({ runs: { ended: false, reason: "running", why: "running" } })).toEqual({ owed: false, says: "running" });
    // Of one read, what a later read may answer otherwise and what only a person changes (#2017, round 3).
    expect(held({ method: { method: null, why: "no method", disallowed: true } })).toEqual({ owed: false, says: "no method", heldForPerson: true, stops: { is: "held", at: HEAD } });
    expect(held({ tip: { holds: false, behind: null, why: "unread" } })).toEqual({ owed: false, says: "unread", readFailed: true });
    for (const reason of ["failed", "base"] as const) expect(held({ runs: { ended: false, reason, why: reason } })).toEqual({ owed: false, says: reason, heldForPerson: true, stops: { is: "check", at: HEAD } });
  });

  it("waits for a request for changes before the method, the base's tip and the runs, with the close's own sentence, for a read of the reviews that failed with that read's sentence, and for no review where a condition judged before the reads holds (#1436 A1, A5, A6)", () => {
    const behind = { holds: false as const, behind: 1, why: "behind" };
    const all: MergeReads = { reviews: { holds: true, changes: ["dana"], why: "the work item's sentence" }, method: { method: null, why: "no method" }, tip: behind, runs: { ended: false, reason: "running", why: "running" } };
    expect(closeMergeOwed({ ...given, reads: all })).toEqual({ owed: false, says: closeSays.changesHeld(90, ["dana"]), heldForPerson: true, stops: { is: "changes", at: HEAD } });
    expect(closeMergeOwed({ ...given, reads: { ...all, reviews: { holds: true, changes: [], why: "Owlery could not read the reviews of the pull request, so it does not merge it: HTTP 502." } } })).toEqual({ owed: false, says: "Owlery could not read the reviews of the pull request, so it does not merge it: HTTP 502.", readFailed: true });
    expect(closeMergeOwed({ ...given, reads: { ...reads, tip: behind } })).toEqual({ owed: false, says: "behind", heldForPerson: true, stops: { is: "held", at: HEAD } });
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
