// layer: logic
// What the dialog "Open a release" says and sends from what it holds
// (`src/renderer/view/release.ts`, #919, `frame/design.md` A2, A3, A4, A13 and
// A14): the repository's releases with "Continue" on one that stopped, the
// milestones and their issues, the picks in their order across a change of
// the milestone shown, the plan of the version typed, the answers with their
// words, and the press's message or why it sends none; and, of #1238, what an
// open release's row names of its milestone's issues, which of them it offers
// "Hand over" for, what a hand-over's work item runs, and that press's message.
import { describe, expect, it } from "vitest";
import type { DraftRelease, ListedIssue } from "../src/shared/protocol-github";
import { type ListedRelease, type Milestone, type ReleasePlan, grantingWords, releaseMergeOf, releaseMergeWords } from "../src/shared/protocol-release";
import { DESTINATION_LABELS } from "../src/shared/protocol-route";
import { type ReleaseDialog, OPENED, RELEASE_DRAFT_SAYS, RELEASE_MERGE_ASKED, RELEASE_OLDER_SAYS, RELEASE_ROUTES, destinationOf, destinationOptions, earlier, handOverSays, issueRows, listSays, mergerOptions, milestoneOptions, openingOf, planSays, refusedList, releaseIssues, releaseRows, takeOnOf, toggled, versionMoveOf } from "../src/renderer/view/release";

const REPO = "/work/project";
const PLAN: ReleasePlan = { type: "releasePlan", requestId: 3, version: "0.8.0", branch: "release/v0.8.0", milestoneTitle: "release: 0.8.0", remote: "origin", defaultBranch: "main", mergeOffered: true, branchStands: false, milestoneStands: false, setupCommand: "pnpm install", includes: true };
const milestone = (number: number, title: string, openIssues: number): Milestone => ({ number, title, description: "", openIssues, url: `https://github.com/owner/project/milestone/${String(number)}` });
const issue = (number: number, title: string): ListedIssue => ({ number, title, url: `https://github.com/owner/project/issues/${String(number)}`, labels: [], assignees: [], updatedAt: "2026-12-14T00:00:00Z" });
/** The dialog with two milestones listed, the first shown with its two issues, and the version typed with its plan answered. */
const READY: ReleaseDialog = {
  ...OPENED,
  milestones: { state: "listed", entries: [milestone(4, "Goal: releases", 2), milestone(5, "Goal: the phone", 1)], cut: false },
  shown: 4,
  issues: new Map([[4, { state: "listed", entries: [issue(7, "Open a release"), issue(8, "Start a work item")], cut: false }]]),
  version: "0.8.0",
  plan: { version: "0.8.0", answer: PLAN },
};

describe("the dialog's lists", () => {
  it("lists each open milestone by its title with its count of open issues, says when it is asked, empty or cut, and says the daemon's refusal (A2)", () => {
    expect(milestoneOptions(READY.milestones)).toEqual([
      { value: "4", label: "Goal: releases · 2 open issues" },
      { value: "5", label: "Goal: the phone · 1 open issue" },
    ]);
    expect(milestoneOptions({ state: "asked" })).toEqual([]);
    const what = { none: "none", cut: "more" };
    expect([listSays(undefined, what), listSays({ state: "asked" }, what), listSays({ state: "listed", entries: [], cut: false }, what), listSays({ state: "listed", entries: [1], cut: true }, what), listSays({ state: "listed", entries: [1], cut: false }, what), listSays({ state: "refused", says: "no gh" }, what)]).toEqual(["Asking GitHub…", "Asking GitHub…", "none", "more", "", "no gh"]);
  });

  it("says that the daemon is of an earlier build and names Restart Daemon… where it does not know the request, and the daemon's sentence otherwise (A13)", () => {
    expect(refusedList({ message: "unknown message type listMilestones", unknown: true })).toEqual({ state: "refused", says: RELEASE_OLDER_SAYS });
    expect(RELEASE_OLDER_SAYS).toContain("earlier build");
    expect(RELEASE_OLDER_SAYS).toContain('"Restart Daemon…"');
    expect(refusedList({ message: "gh is not logged in" })).toEqual({ state: "refused", says: "gh is not logged in" });
  });
});

describe("the picks", () => {
  it("keeps every pick in the order picked across a change of the milestone shown, lets one go in place, and moves one earlier where the person changes the order (A3)", () => {
    const first = toggled(toggled([], { number: 8, title: "Start a work item" }), { number: 7, title: "Open a release" });
    const shownElsewhere: ReleaseDialog = { ...READY, shown: 5, issues: new Map([...READY.issues, [5, { state: "listed", entries: [issue(9, "Pair a phone")], cut: false }]]), picks: first };
    const picks = toggled(shownElsewhere.picks, { number: 9, title: "Pair a phone" });
    expect(picks.map((pick) => pick.number)).toEqual([8, 7, 9]);
    expect(issueRows({ ...shownElsewhere, picks })).toEqual([{ number: 9, title: "Pair a phone", picked: true }]);
    expect(issueRows({ ...READY, picks })).toEqual([
      { number: 7, title: "Open a release", picked: true },
      { number: 8, title: "Start a work item", picked: true },
    ]);
    expect(toggled(picks, { number: 7, title: "Open a release" }).map((pick) => pick.number)).toEqual([8, 9]);
    expect(earlier(picks, 2).map((pick) => pick.number)).toEqual([8, 9, 7]);
    expect([earlier(picks, 0), earlier(picks, 3)].map((moved) => moved.map((pick) => pick.number))).toEqual([
      [8, 7, 9],
      [8, 7, 9],
    ]);
    expect(issueRows({ ...READY, shown: null })).toEqual([]);
  });

  it("names the chosen issue for the version's move while it is picked, and the first pick otherwise", () => {
    const picks = [{ number: 8, title: "b" }, { number: 7, title: "a" }];
    expect([versionMoveOf(picks, 7), versionMoveOf(picks, 3), versionMoveOf(picks, null), versionMoveOf([], 7)]).toEqual([7, 8, 8, null]);
  });
});

describe("the plan and the answers", () => {
  it("says the branch it cuts or takes, the milestone it makes or takes, the setup, the plan's refusal, and the wait for a plan of the version typed", () => {
    expect(planSays(READY)).toBe('Cuts release/v0.8.0 on origin from main. Makes the milestone "release: 0.8.0". Each work item copies the ignored files .worktreeinclude names from the main checkout. Each work item then runs: pnpm install');
    expect(planSays({ ...READY, plan: { version: "0.8.0", answer: { ...PLAN, branchStands: true, milestoneStands: true, setupCommand: null, includes: false } } })).toBe('Takes release/v0.8.0, which origin already holds, as it stands. Takes the open milestone "release: 0.8.0" and adds a paragraph to its description.');
    expect(planSays({ ...READY, plan: { version: "0.8.0", answer: { error: "The repository has no remote" } } })).toBe("The repository has no remote");
    expect(planSays({ ...READY, version: "0.9.0" })).toBe("Asking what the release takes…");
    expect(planSays({ ...READY, version: " " })).toBe("");
  });

  it("offers every route but the direct one, the merge into the release branch only where the plan offers it, the branch alone under the review alone, and words of who merges the release that name the default branch (A4)", () => {
    expect(RELEASE_ROUTES.map((route) => route.value)).toEqual(["whole", "left", "inspection", "review"]);
    expect(destinationOptions(READY)).toEqual([
      { value: "pull-request", label: DESTINATION_LABELS["pull-request"] },
      { value: "stop", label: DESTINATION_LABELS.stop },
      { value: "merge", label: "Merge into release/v0.8.0" },
    ]);
    const refused: ReleaseDialog = { ...READY, destination: "merge", plan: { version: "0.8.0", answer: { ...PLAN, mergeOffered: false } } };
    expect(destinationOptions(refused).map((option) => option.value)).toEqual(["pull-request", "stop"]);
    expect(destinationOf(refused)).toBe("pull-request");
    expect(destinationOf({ ...READY, destination: "merge" })).toBe("merge");
    expect(destinationOptions({ ...READY, route: "review" })).toEqual([{ value: "stop", label: DESTINATION_LABELS.stop }]);
    expect(mergerOptions(READY)).toEqual([
      { value: "person", label: "I merge it into main and tag it" },
      { value: "owlery", label: "Owlery merges it into main and tags it when the release closes, once Owlery's inspection of its pull request has passed and no other check of it has failed or is still running, so a check GitHub skipped lets the merge go" },
    ]);
    expect(mergerOptions({ ...READY, plan: null })[0]?.label).toBe("I merge it into the default branch and tag it");
  });
});

describe("the press", () => {
  it("sends the version, the picks in their order, the version's move, the order, the route, who merges, the words as shown and the setup command the plan showed (A1)", () => {
    const dialog: ReleaseDialog = { ...READY, version: " 0.8.0 ", plan: { version: "0.8.0", answer: PLAN }, picks: [{ number: 8, title: "b" }, { number: 7, title: "a" }], versionMove: 7, order: "Track 1: #8, #7.", destination: "merge", releaseMerge: "owlery" };
    expect(openingOf(dialog, REPO)).toEqual({
      repo: REPO,
      version: "0.8.0",
      issues: [8, 7],
      versionMove: 7,
      order: "Track 1: #8, #7.",
      route: { route: "whole", destination: "merge" },
      releaseMerge: "owlery",
      words: { workItemMerges: "Merge into release/v0.8.0", releaseMerge: "Owlery merges it into main and tags it when the release closes, once Owlery's inspection of its pull request has passed and no other check of it has failed or is still running, so a check GitHub skipped lets the merge go" },
      setupCommand: "pnpm install",
    });
  });

  it("sends nothing, and says why, with no version, no pick, no plan of the version yet, or a plan the daemon refused", () => {
    const picked: ReleaseDialog = { ...READY, picks: [{ number: 7, title: "a" }] };
    expect(openingOf({ ...picked, version: "" }, REPO)).toEqual({ refusal: "Type the version of the release." });
    expect(openingOf(READY, REPO)).toEqual({ refusal: "Pick one issue at least for the release." });
    expect(openingOf({ ...picked, version: "0.9.0" }, REPO)).toEqual({ refusal: "Wait until the dialog shows what the release takes." });
    expect(openingOf({ ...picked, plan: { version: "0.8.0", answer: { error: "no remote" } } }, REPO)).toEqual({ refusal: "no remote" });
  });
});

describe("the repository's releases", () => {
  const release = (id: number, more: Partial<ListedRelease>): ListedRelease => ({ id, repositoryId: 1, version: `0.${String(id)}.0`, branch: `release/v0.${String(id)}.0`, remote: "origin", defaultBranch: "main", cutFrom: null, milestone: null, issues: [7], versionMove: 7, order: "", answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "person", words: "w", at: 0 }, releaseMerge: { by: "person", words: "r", at: 0 } }, request: null, state: "opening", stopped: null, openedAt: 0, close: null, proposal: null, numberTaken: null, repo: REPO, ...more });

  it("lists the repository's releases alone: an open one, one opening now, one stopped with its step and its sentence, which offers Continue, and one a later build kept, which offers nothing (A9, A14)", () => {
    const rows = releaseRows([release(1, { state: "open" }), release(2, {}), release(3, { stopped: { step: "milestone", says: "gh: Validation Failed (HTTP 422)" } }), release(4, { state: "paused" }), release(5, { repo: "/work/other" }), release(6, { repo: null })], REPO);
    const unasked = { planned: "", sends: false, asks: [], draft: null };
    expect(rows).toEqual([
      { id: 1, version: "0.1.0", says: "Release 0.1.0, on release/v0.1.0: open.", continues: false, ...unasked },
      { id: 2, version: "0.2.0", says: "Release 0.2.0, on release/v0.2.0: opening now.", continues: false, ...unasked },
      { id: 3, version: "0.3.0", says: "Release 0.3.0, on release/v0.3.0: stopped at the milestone. gh: Validation Failed (HTTP 422).", continues: true, ...unasked },
      { id: 4, version: "0.4.0", says: "Release 0.4.0, on release/v0.4.0: kept by a later build of Owlery as paused, so this window offers nothing for it.", continues: false, ...unasked },
    ]);
    expect(releaseRows([release(3, { stopped: { step: "hand-over", says: "The daemon ended." } })], REPO)[0]?.says).toBe("Release 0.3.0, on release/v0.3.0: stopped at the hand-over of the issues. The daemon ended.");
  });

  it("says of an open release its close's sentence where one stands, of a closing one its pull request and what its close waits for, and of a closed one its tag and its merge commit, and offers no control for a close (A14)", () => {
    const close = { pullRequest: null, mergeCommit: null, tagged: false, says: null, readAt: 0 };
    const waits = "Waits for the settle of the release: agentory/threads/1-a stands on `release/v0.1.0`, and the settle removes them.";
    const personMerges = "The release's pull request #80 waits for your merge into `main`, then for the tag `v0.2.0` on its merge commit.";
    const merge = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";
    const rows = releaseRows([release(1, { state: "open", close: { ...close, says: waits } }), release(2, { state: "closing", close: { ...close, pullRequest: { number: 80, url: "https://github.com/owner/project/pull/80" }, says: personMerges } }), release(3, { state: "closed", close: { ...close, pullRequest: { number: 81, url: "https://github.com/owner/project/pull/81" }, mergeCommit: merge, tagged: true } }), release(4, { state: "closing", close: { ...close, pullRequest: { number: 82, url: "https://github.com/owner/project/pull/82" } } })], REPO);
    const none = { continues: false, planned: "", sends: false, asks: [], draft: null };
    expect(rows).toEqual([
      { id: 1, version: "0.1.0", says: `Release 0.1.0, on release/v0.1.0: open. ${waits}`, ...none },
      { id: 2, version: "0.2.0", says: `Release 0.2.0, on release/v0.2.0: closing through its pull request #80. ${personMerges}`, ...none },
      { id: 3, version: "0.3.0", says: "Release 0.3.0, on release/v0.3.0: closed, tagged `v0.3.0` on the merge commit `4b825dc`.", ...none },
      { id: 4, version: "0.4.0", says: "Release 0.4.0, on release/v0.4.0: closing through its pull request #82.", ...none },
    ]);
  });

  it("says of a closed release whose tag a draft names that its build waits as a draft, and holds the newest such draft's address; and of no other release, no other tag, and no read before one succeeded, nothing (#1261 A1, A2, A3, A4)", () => {
    const close = { pullRequest: null, mergeCommit: null, tagged: true, says: null, readAt: 0 };
    const draft = (tag: string, id: string): DraftRelease => ({ name: tag, tag, url: `https://github.com/owner/project/releases/tag/untagged-${id}`, createdAt: "2026-12-12T10:20:00Z" });
    const closed = release(3, { state: "closed", close });
    const plain = "Release 0.3.0, on release/v0.3.0: closed, tagged `v0.3.0`.";
    const waits = `${plain} ${RELEASE_DRAFT_SAYS}`;
    const drafted = (...drafts: DraftRelease[]) => releaseRows([closed], REPO, OPENED, drafts)[0];
    expect(drafted(draft("v0.3.0", "newer"), draft("v0.2.0", "other"))).toMatchObject({ says: waits, draft: "https://github.com/owner/project/releases/tag/untagged-newer" });
    expect(drafted(draft("v0.2.0", "other"), draft("v0.3.0", "newer"), draft("v0.3.0", "older"))).toMatchObject({ says: waits, draft: "https://github.com/owner/project/releases/tag/untagged-newer" });
    expect(drafted(draft("v0.2.0", "other"))).toMatchObject({ says: plain, draft: null });
    expect(drafted()).toMatchObject({ says: plain, draft: null });
    expect(releaseRows([closed], REPO)[0]).toMatchObject({ says: plain, draft: null });
    const named = [draft("v0.1.0", "a"), draft("v0.2.0", "b"), draft("v0.3.0", "c"), draft("v0.4.0", "d")];
    const rows = releaseRows([release(1, { state: "open" }), release(2, { state: "closing" }), release(4, { state: "opening", stopped: { step: "milestone", says: "no" } }), release(5, { state: "paused" }), release(6, { state: "closed", close, repo: "/work/other" })], REPO, OPENED, named);
    expect(rows.map((row) => row.draft)).toEqual([null, null, null, null]);
    expect(rows.map((row) => row.says).join(" ")).not.toContain(RELEASE_DRAFT_SAYS);
  });

  it("says of an open or a closing release whose kept answer gave Owlery its merge under words that do not grant it that its close leaves the merge to the person, and offers the two answers again, which a granting answer, the person's answer and a closed release do not (A14, round 1's finding 5)", () => {
    const earlier = { by: "owlery" as const, words: "Owlery merges it into main and tags it: Owlery records this answer, and closes no release yet", at: 0 };
    const answers = (releaseMerge: typeof earlier) => ({ route: { route: "whole" as const, destination: "pull-request" as const }, workItemMerges: { by: "person" as const, words: "w", at: 0 }, releaseMerge });
    const rows = releaseRows([release(1, { state: "open", answers: answers(earlier) }), release(2, { state: "closing", answers: answers(earlier) }), release(3, { state: "open", answers: answers({ ...earlier, words: mergerOptions(READY)[1]?.label ?? "" }) }), release(4, { state: "closed", answers: answers(earlier) })], REPO);
    const offered = mergerOptions(READY);
    expect(rows.map(({ says, asks }) => ({ says, asks }))).toEqual([
      { says: `Release 0.1.0, on release/v0.1.0: open. ${RELEASE_MERGE_ASKED}`, asks: offered },
      { says: `Release 0.2.0, on release/v0.2.0: closing. ${RELEASE_MERGE_ASKED}`, asks: offered },
      { says: "Release 0.3.0, on release/v0.3.0: open.", asks: [] },
      { says: "Release 0.4.0, on release/v0.4.0: closed, tagged `v0.4.0`.", asks: [] },
    ]);
    expect(RELEASE_MERGE_ASKED).toContain("answer again who merges it");
  });

  it("reads a kept answer as Owlery's merge under the words of releases 0.9.0 and 0.10.0 and under the words now shown, for the release's default branch alone, and as asked under the words from before release 0.9.0, other words, or those words for another branch, so such a release's row asks nothing (#1395, A14)", () => {
    const v10 = "Owlery merges it into main and tags it when the release closes, once every check of its pull request has passed, Owlery's inspection among them";
    const v09 = "Owlery merges it into main and tags it: Owlery records this answer, and closes no release yet";
    const now = "Owlery merges it into main and tags it when the release closes, once Owlery's inspection of its pull request has passed and no other check of it has failed or is still running, so a check GitHub skipped lets the merge go";
    expect(grantingWords("main")).toEqual([v10, now]);
    expect(releaseMergeWords("owlery", "main")).toBe(now);
    const kept = (words: string, by: "person" | "owlery" = "owlery", defaultBranch = "main") => ({ defaultBranch, answers: { route: { route: "whole" as const, destination: "pull-request" as const }, workItemMerges: { by: "person" as const, words: "w", at: 0 }, releaseMerge: { by, words, at: 0 } } });
    expect([v10, now].map((words) => releaseMergeOf(kept(words)))).toEqual(["owlery", "owlery"]);
    expect([v09, "Owlery merges it", v10.replace("main", "trunk")].map((words) => releaseMergeOf(kept(words)))).toEqual(["asked", "asked", "asked"]);
    expect(releaseMergeOf(kept(v10, "owlery", "trunk"))).toBe("asked");
    expect(releaseMergeOf(kept(v10, "person"))).toBe("person");
    const rows = releaseRows([release(1, { state: "open", ...kept(v10) }), release(2, { state: "closing", ...kept(v10, "owlery", "trunk") })], REPO);
    expect(rows.map(({ says, asks }) => ({ says, asks: asks.length }))).toEqual([
      { says: "Release 0.1.0, on release/v0.1.0: open.", asks: 0 },
      { says: `Release 0.2.0, on release/v0.2.0: closing. ${RELEASE_MERGE_ASKED}`, asks: 2 },
    ]);
  });

  it("says, on a stopped release whose version the dialog holds, what the plan of that version says the continue takes and runs, and sends only once that plan answered with no refusal (A9)", () => {
    const stopped = [release(8, { version: "0.8.0", branch: "release/v0.8.0", stopped: { step: "hand-over", says: "The daemon ended." } }), release(9, { stopped: { step: "push", says: "rejected" } })];
    const [eight, nine] = releaseRows(stopped, REPO, READY);
    expect(eight).toMatchObject({ continues: true, planned: planSays(READY), sends: true });
    expect(eight?.planned).toContain("Each work item then runs: pnpm install");
    expect(nine).toMatchObject({ continues: true, planned: "", sends: false });
    expect(releaseRows(stopped, REPO, { ...READY, version: " 0.8.0 " })[0]).toMatchObject({ planned: planSays(READY), sends: true });
    expect(releaseRows(stopped, REPO, { ...READY, plan: null })[0]).toMatchObject({ planned: "Asking what the release takes…", sends: false });
    expect(releaseRows(stopped, REPO, { ...READY, plan: { version: "0.8.0", answer: { error: "no remote" } } })[0]).toMatchObject({ planned: "no remote", sends: false });
    expect(releaseRows([release(8, { version: "0.8.0", state: "open" })], REPO, READY)[0]).toMatchObject({ continues: false, planned: "", sends: false });
  });

  describe("an open release's issues (#1238)", () => {
    const listed = (number: number, title: string) => ({ number, title, url: `https://github.com/owner/project/issues/${String(number)}` });
    const reading = { open: [listed(7, "Open a release"), listed(9, "Hand an issue over"), listed(11, "Follow the milestone"), listed(12, "Name the issues")], closed: [listed(3, "Cut the branch"), listed(5, "Make the milestone")], cut: false, readAt: 0 };
    const open = release(1, { state: "open", milestoneIssues: reading });
    const made = (issue: number, baseBranch: string | null, repoId = 1, createdAt = 0) => ({ repoId, baseBranch, createdAt, issue: listed(issue, "made") });

    it("names each open issue by its number and its title, says which no work item of the release was made from, read by its repository and its base branch with or without the remote's name among the work items and the archived ones, and then the closed issues by their numbers (S1, S2)", () => {
      const items = [made(7, "origin/release/v0.1.0"), made(9, "release/v0.1.0"), made(11, "main"), made(12, "origin/release/v0.1.0", 2), { repoId: 1, baseBranch: "origin/release/v0.1.0", createdAt: 0, issue: null }, { repoId: 1, baseBranch: "origin/release/v0.1.0", createdAt: 0 }];
      expect(releaseIssues(open, [open], items)).toEqual({
        lines: [
          { number: 7, says: "#7 Open a release", handsOver: false },
          { number: 9, says: "#9 Hand an issue over", handsOver: false },
          { number: 11, says: "#11 Follow the milestone, with no work item of the release", handsOver: true },
          { number: 12, says: "#12 Name the issues, with no work item of the release", handsOver: true },
        ],
        says: ["The milestone's closed issues: #3, #5."],
      });
      expect(releaseIssues(open, [open], [])?.lines.every((line) => line.handsOver)).toBe(true);
    });

    it("offers Hand over for an issue whose work item an earlier release on the same branch holds, and for one whose work item was made on the branch before any release opened, and not for one made in the release (#1672's H3 with S2)", () => {
      const DAY = 86_400_000;
      const earlier = release(1, { state: "closed", branch: "release/next" });
      const later = release(2, { state: "open", branch: "release/next", openedAt: DAY, milestoneIssues: reading });
      const items = [made(7, "origin/release/next", 1, 2 * DAY), made(9, "origin/release/next", 1, DAY / 2), made(11, "release/next", 1, -DAY)];
      expect(releaseIssues(later, [earlier, later], items)?.lines.map(({ number, handsOver }) => [number, handsOver])).toEqual([
        [7, false],
        [9, true],
        [11, true],
        [12, true],
      ]);
    });

    it("says that more may stand on GitHub where the reading is cut, that the milestone holds no issue where it names none, and the sentence of a failed read with its full stop, after the issues of the last reading or alone (S9, W4)", () => {
      expect(releaseIssues(release(1, { state: "open", milestoneIssues: { ...reading, cut: true } }), [], [])?.says).toEqual(["The milestone's closed issues: #3, #5.", "The milestone may hold more issues on GitHub than the row names."]);
      expect(releaseIssues(release(1, { state: "open", milestoneIssues: { open: [], closed: [], cut: false, readAt: 0 } }), [], [])).toEqual({ lines: [], says: ["The milestone holds no issue."] });
      const failed = "gh api exited with code 1: gh: Validation Failed (HTTP 422)";
      expect(releaseIssues(release(1, { state: "open", milestoneIssues: reading, milestoneFailure: failed }), [], [])?.says).toEqual(["The milestone's closed issues: #3, #5.", `The latest read of the milestone failed: ${failed}.`]);
      expect(releaseIssues(release(1, { state: "open", milestoneFailure: "gh is not logged in." }), [], [])).toEqual({ lines: [], says: ["The latest read of the milestone failed: gh is not logged in."] });
    });

    it("names nothing of a release that carries no reading and no failure, or that does not read open, so its row reads as before (W5, W6)", () => {
      expect(releaseIssues(release(1, { state: "open" }), [], [])).toBeNull();
      for (const state of ["opening", "closing", "closed", "paused"]) expect(releaseIssues(release(1, { state, milestoneIssues: reading, milestoneFailure: "no" }), [], [])).toBeNull();
    });

    it("says what a hand-over's work item copies and runs from the plan the dialog asked, while it asks, or the plan's refusal, and sends the issue with the setup command shown only once the plan answered with no refusal (W1, W2)", () => {
      expect(handOverSays(null)).toBe("Asking what a hand-over's work item runs…");
      expect(handOverSays({ error: "The repository has no remote" })).toBe("The repository has no remote");
      expect(handOverSays(PLAN)).toBe("A hand-over's work item copies the ignored files .worktreeinclude names from the main checkout, then runs: pnpm install");
      expect(handOverSays({ ...PLAN, includes: false, setupCommand: " make setup\n" })).toBe("A hand-over's work item copies no ignored file, then runs: make setup");
      expect(handOverSays({ ...PLAN, setupCommand: null })).toBe("A hand-over's work item copies the ignored files .worktreeinclude names from the main checkout and runs no setup command.");
      expect(handOverSays({ ...PLAN, includes: false, setupCommand: null })).toBe("A hand-over's work item copies no ignored file and runs no setup command.");
      expect(takeOnOf(OPENED, 1, 11)).toBeNull();
      expect(takeOnOf({ ...OPENED, setup: { error: "no remote" } }, 1, 11)).toBeNull();
      expect(takeOnOf({ ...OPENED, setup: PLAN }, 1, 11)).toEqual({ release: 1, issues: [11], setupCommand: "pnpm install" });
      expect(takeOnOf({ ...OPENED, setup: { ...PLAN, setupCommand: null } }, 2, 12)).toEqual({ release: 2, issues: [12], setupCommand: null });
    });
  });
});
