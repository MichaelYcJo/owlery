// layer: logic
// What the dialog "Open a release" says and sends from what it holds
// (`src/renderer/view/release.ts`, #919, `frame/design.md` A2, A3, A4, A13 and
// A14): the repository's releases with "Continue" on one that stopped, the
// milestones and their issues, the picks in their order across a change of
// the milestone shown, the plan of the version typed, the answers with their
// words, and the press's message or why it sends none; and, of #1238, what an
// open release's row names of its milestone's issues, which of them it offers
// "Hand over" for, what a hand-over's work item runs, and that press's message;
// and, of #1699 (R1 to R4), what a release's row names of the number it took,
// the field of the person's word on it with its hint, the press's message,
// and the refusal the row shows; and, of #1928 (S1 to S5), which changes of
// the releases move a plan.
import { describe, expect, it } from "vitest";
import type { DraftRelease, ListedIssue } from "../src/shared/protocol-github";
import { type ListedRelease, type Milestone, type ReleasePlan, type TakenNumber, grantingWords, releaseMergeOf, releaseMergeWords } from "../src/shared/protocol-release";
import { DESTINATION_LABELS } from "../src/shared/protocol-route";
import { codeParts } from "../src/renderer/view/inspection";
import { type ReleaseDialog, OPENED, RELEASE_DRAFT_SAYS, RELEASE_MERGE_ASKED, RELEASE_OLDER_SAYS, RELEASE_ROUTES, RELEASE_WORD_OLDER_SAYS, TAKE_NUMBER, WORD_EMPTY, WORD_HINTS, destinationOf, destinationOptions, earlier, handOverSays, issueRows, listSays, mergerOptions, milestoneOptions, numberSays, openingOf, planSays, refusedList, releaseIssues, releaseMoves, releaseRows, takeOnOf, toggled, versionMoveOf, wordAsked, wordOf, wordRefused, wordsUnanswered, wordTyped, wordUnsent } from "../src/renderer/view/release";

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
    expect(planSays(READY)).toBe(`Cuts release/v0.8.0 on origin from main. Makes the milestone "release: 0.8.0". Each work item copies the ignored files the setup names from the main checkout. Each work item then runs the repository's setup command: pnpm install`);
    expect(planSays({ ...READY, plan: { version: "0.8.0", answer: { ...PLAN, branchStands: true, milestoneStands: true, setupCommand: null, includes: false } } })).toBe('Takes release/v0.8.0, which origin already holds, as it stands. Takes the open milestone "release: 0.8.0" and adds a paragraph to its description.');
    expect(planSays({ ...READY, plan: { version: "0.8.0", answer: { error: "The repository has no remote" } } })).toBe("The repository has no remote");
    // An unapproved command is said once for the release, and no work item is said to run it.
    const unapproved = planSays({ ...READY, plan: { version: "0.8.0", answer: { ...PLAN, setupCommandFrom: "unapproved" } } });
    expect(unapproved.split("The repository's setup command runs in no work item of the release, since you have not approved it, and the repository's settings approve it: pnpm install")).toHaveLength(2);
    expect(unapproved).not.toContain("then runs");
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

  it("says in the row of an open release, in the place of its close's sentence, what holds back the session the close waits for, and names nothing of it in the row of another release or of a closed one (D11 of #1258)", () => {
    const close = { pullRequest: null, mergeCommit: null, tagged: false, says: "The orchestrator is proposing the number.", readAt: 1 };
    const rows = releaseRows([release(1, { state: "open", close }), release(2, { state: "open", close }), release(3, { state: "closed", close: { ...close, says: null } })], REPO, OPENED, [], ({ id }) => (id === 2 ? null : "Waiting for disk space."));
    expect(rows.map(({ says }) => says)).toEqual(["Release 0.1.0, on release/v0.1.0: open. Waiting for disk space.", "Release 0.2.0, on release/v0.2.0: open. The orchestrator is proposing the number.", "Release 0.3.0, on release/v0.3.0: closed, tagged `v0.3.0`."]);
  });

  it("moves a plan where a release appeared or went, or where its version, its state, the commit it was cut from, its milestone's number or title, its stop, or its close's pull request, merge commit or tag changed, and by no other change: a later read, the first close that found nothing, a sentence, a hold, an answer, an issue, the number taken with the version as it was, a reading of the milestone, or a field this window does not name (#1928 S1 to S5)", () => {
    const close = { pullRequest: null, mergeCommit: null, tagged: false, says: null, readAt: 1 };
    const milestone = { number: 4, title: "release: 0.1.0", url: "https://github.com/owner/project/milestone/4", made: true, description: null };
    const cut = { state: "open", cutFrom: "a".repeat(40), milestone, close };
    const kept = release(1, cut);
    /** Whether the plan moves where the kept release changes so. */
    const moves = (more: Partial<ListedRelease>, from = kept): boolean => releaseMoves([{ ...from, ...more }]) !== releaseMoves([from]);
    const unread = release(1, { ...cut, close: null });
    const later = { fieldOfALaterBuild: 1 } as Partial<ListedRelease>;
    const stands: Record<string, boolean> = {
      "a later read of the close": moves({ close: { ...close, readAt: 2 } }),
      "the first close, which found nothing": moves({ close }, unread),
      "what the close waits for": moves({ close: { ...close, says: "Waits for the settle of the release" } }),
      "the start of the hold": moves({ close: { ...close, holdsSince: 2 } }),
      "the lifting of the hold": moves({ close: { ...close, holdsSince: null, liftedBy: "settle" } }),
      "the answers": moves({ answers: { ...kept.answers, releaseMerge: { by: "owlery", words: "w", at: 2 } } }),
      "the issues": moves({ issues: [7, 8] }),
      "the number taken as planned": moves({ numberTaken: { planned: "0.1.0", proposed: null, grounds: null, says: "kept", word: null, milestoneSays: null, at: 2 } }),
      "a reading of the milestone": moves({ milestoneIssues: { open: [], closed: [], cut: false, readAt: 2 } }),
      "a failed reading of the milestone": moves({ milestoneFailure: "HTTP 502" }),
      "a field this window does not name": moves(later),
      "a field of the close this window does not name": moves({ close: { ...close, ...(later as object) } }),
      // A daemon of an earlier build sends a release with no close, no milestone and no stop.
      "a daemon that sends none of them": moves({ close: undefined, milestone: undefined, stopped: undefined, cutFrom: undefined } as unknown as Partial<ListedRelease>, release(1, { state: "open" })),
    };
    expect(Object.keys(stands).filter((change) => stands[change])).toEqual([]);
    const stop = { step: "milestone" as const, says: "HTTP 422" };
    const stopped = release(1, { stopped: stop });
    const moved: Record<string, boolean> = {
      "the version": moves({ version: "0.2.0" }),
      "the state": moves({ state: "closing" }),
      "the commit it was cut from": moves({ cutFrom: "b".repeat(40) }),
      "the milestone the opening made": moves({ milestone }, release(1, {})),
      "the milestone's number": moves({ milestone: { ...milestone, number: 5 } }),
      "the milestone's title": moves({ milestone: { ...milestone, title: "release: 0.2.0" } }),
      "the stop": moves({ stopped: stop }),
      "the stop's step": moves({ stopped: { ...stop, step: "issues" } }, stopped),
      "the stop's sentence": moves({ stopped: { ...stop, says: "HTTP 502" } }, stopped),
      "the close's pull request": moves({ close: { ...close, pullRequest: { number: 80, url: "https://github.com/owner/project/pull/80" } } }),
      "the close's merge commit": moves({ close: { ...close, mergeCommit: "c".repeat(40) } }),
      "the close's tag": moves({ close: { ...close, tagged: true } }),
      "a first close that found a pull request": moves({ close: { ...close, pullRequest: { number: 80, url: "https://github.com/owner/project/pull/80" } } }, unread),
      "a release that appeared": releaseMoves([kept, release(2, {})]) !== releaseMoves([kept]),
      "a release that went, with another like it in its place": releaseMoves([{ ...kept, id: 2 }]) !== releaseMoves([kept]),
    };
    expect(Object.keys(moved).filter((change) => !moved[change])).toEqual([]);
    // The dialog opens holding what no release gives, so where the daemon keeps none its first draw asks no plan.
    expect(releaseMoves([])).toBe(OPENED.releases);
  });

  it("lists the repository's releases alone: an open one, one opening now, one stopped with its step and its sentence, which offers Continue, and one a later build kept, which offers nothing (A9, A14)", () => {
    const rows = releaseRows([release(1, { state: "open" }), release(2, {}), release(3, { stopped: { step: "milestone", says: "gh: Validation Failed (HTTP 422)" } }), release(4, { state: "paused" }), release(5, { repo: "/work/other" }), release(6, { repo: null })], REPO);
    const unasked = { planned: "", sends: false, asks: [], draft: null, word: null };
    // An open release whose number is not taken yet offers the field of the person's word on it (#1699's R2).
    const offered = { value: "0.1.0", hint: WORD_HINTS.beforeStep, off: false, refusal: "" };
    expect(rows).toEqual([
      { id: 1, version: "0.1.0", says: "Release 0.1.0, on release/v0.1.0: open.", continues: false, ...unasked, word: offered },
      { id: 2, version: "0.2.0", says: "Release 0.2.0, on release/v0.2.0: opening now.", continues: false, ...unasked },
      { id: 3, version: "0.3.0", says: "Release 0.3.0, on release/v0.3.0: stopped at the milestone. gh: Validation Failed (HTTP 422).", continues: true, ...unasked },
      { id: 4, version: "0.4.0", says: "Release 0.4.0, on release/v0.4.0: kept by a later build of Owlery as paused, so this window offers nothing for it.", continues: false, ...unasked },
    ]);
    expect(releaseRows([release(3, { stopped: { step: "hand-over", says: "The daemon ended." } })], REPO)[0]?.says).toBe("Release 0.3.0, on release/v0.3.0: stopped at the hand-over of the issues. The daemon ended.");
  });

  it("says of an open release its close's sentence where one stands, of a closing one its pull request and what its close waits for, and of a closed one its tag and its merge commit, and offers no control for a close (A14)", () => {
    const close = { pullRequest: null, mergeCommit: null, tagged: false, says: null, readAt: 0 };
    const waits = "Waits for the settle of the release: agentory/threads/1-a stands on `release/v0.1.0`, and a settle removes it. With the main checkout on `release/v0.1.0` and level with the remote, press \"Settle the records…\" in the repository's menu and push the commit it makes, or turn on \"Settle a release once its work has merged\" in the repository's settings.";
    const personMerges = "The release's pull request #80 waits for your merge into `main`, then for the tag `v0.2.0` on its merge commit.";
    const merge = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";
    const rows = releaseRows([release(1, { state: "open", close: { ...close, says: waits } }), release(2, { state: "closing", close: { ...close, pullRequest: { number: 80, url: "https://github.com/owner/project/pull/80" }, says: personMerges } }), release(3, { state: "closed", close: { ...close, pullRequest: { number: 81, url: "https://github.com/owner/project/pull/81" }, mergeCommit: merge, tagged: true } }), release(4, { state: "closing", close: { ...close, pullRequest: { number: 82, url: "https://github.com/owner/project/pull/82" } } })], REPO);
    const none = { continues: false, planned: "", sends: false, asks: [], draft: null, word: null };
    expect(rows).toEqual([
      { id: 1, version: "0.1.0", says: `Release 0.1.0, on release/v0.1.0: open. ${waits}`, ...none, word: { value: "0.1.0", hint: WORD_HINTS.beforeStep, off: false, refusal: "" } },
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
    expect(eight?.planned).toContain("Each work item then runs the repository's setup command: pnpm install");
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
      expect(handOverSays(PLAN)).toBe("A hand-over's work item copies the ignored files the setup names from the main checkout, then runs the repository's setup command: pnpm install");
      expect(handOverSays({ ...PLAN, includes: false, setupCommand: " make setup\n" })).toBe("A hand-over's work item copies no ignored file, then runs the repository's setup command: make setup");
      expect(handOverSays({ ...PLAN, setupCommand: null })).toBe("A hand-over's work item copies the ignored files the setup names from the main checkout and runs no setup command.");
      expect(handOverSays({ ...PLAN, includes: false, setupCommand: null })).toBe("A hand-over's work item copies no ignored file and runs no setup command.");
      expect(handOverSays({ ...PLAN, setupCommandFrom: "unapproved" })).toBe("A hand-over's work item copies the ignored files the setup names from the main checkout. Its setup command does not run, since you have not approved it, and the repository's settings approve it: pnpm install");
      expect(takeOnOf(OPENED, 1, 11)).toBeNull();
      expect(takeOnOf({ ...OPENED, setup: { error: "no remote" } }, 1, 11)).toBeNull();
      expect(takeOnOf({ ...OPENED, setup: PLAN }, 1, 11)).toEqual({ release: 1, issues: [11], setupCommand: "pnpm install" });
      expect(takeOnOf({ ...OPENED, setup: { ...PLAN, setupCommand: null } }, 2, 12)).toEqual({ release: 2, issues: [12], setupCommand: null });
    });
  });

  describe("the number a release took and the person's word on it (#1699)", () => {
    const GROUNDS = "`feat:` #12 adds the dialog's row";
    const SHOWN = "`` `feat:` #12 adds the dialog's row ``";
    const KEPT = "The orchestrator's answer gives no number, so the release keeps its planned number 0.8.0: ``take `0.8.0` ``.";
    const taken = (more: Partial<TakenNumber> = {}): TakenNumber => ({ planned: "0.8.0", proposed: "0.9.0", grounds: GROUNDS, says: null, word: null, milestoneSays: null, at: 0, ...more });
    const owlery = { route: { route: "whole" as const, destination: "pull-request" as const }, workItemMerges: { by: "person" as const, words: "w", at: 0 }, releaseMerge: { by: "owlery" as const, words: releaseMergeWords("owlery", "main"), at: 0 } };

    it("says after the close the number the release takes, the planned number where it is another, the number the person gave, and the orchestrator's proposal with its grounds as code, or the daemon's sentence of why it proposed none, and the sentence of a rename that failed; and nothing for a release that holds no taken number (R1)", () => {
      expect(numberSays({ version: "0.9.0", numberTaken: taken() })).toBe(`The release takes 0.9.0, planned as 0.8.0, the number the orchestrator proposed on these grounds: ${SHOWN}.`);
      expect(numberSays({ version: "0.9.0", numberTaken: taken({ planned: "0.9.0" }) })).toBe(`The release takes 0.9.0, the number the orchestrator proposed on these grounds: ${SHOWN}.`);
      expect(numberSays({ version: "0.9.0", numberTaken: taken({ grounds: null }) })).toBe("The release takes 0.9.0, planned as 0.8.0, the number the orchestrator proposed.");
      expect(numberSays({ version: "0.9.0", numberTaken: taken({ grounds: "It moves." }) })).toBe("The release takes 0.9.0, planned as 0.8.0, the number the orchestrator proposed on these grounds: `It moves`.");
      expect(numberSays({ version: "0.10.0", numberTaken: taken({ word: 5 }) })).toBe(`The release takes 0.10.0, planned as 0.8.0, the number you gave; the orchestrator proposed 0.9.0 on these grounds: ${SHOWN}.`);
      // A release kept as planned with the daemon's sentence of why says that sentence alone, and after the person's word the number they gave before it.
      const kept = taken({ proposed: null, grounds: null, says: KEPT });
      expect(numberSays({ version: "0.8.0", numberTaken: kept })).toBe(KEPT);
      // The sentence says the release keeps its planned number, so after a word of another number it stands marked as what held before it, and after a word of the planned number as it is (A1).
      expect(numberSays({ version: "0.8.1", numberTaken: { ...kept, word: 5 } })).toBe(`The release takes 0.8.1, planned as 0.8.0, the number you gave. Before your word this held: ${KEPT}`);
      expect(numberSays({ version: "0.8.0", numberTaken: { ...kept, word: 5 } })).toBe(`The release takes 0.8.0, the number you gave. ${KEPT}`);
      // Before a word the sentence is the daemon's own, whatever the number the release takes.
      expect(numberSays({ version: "0.8.1", numberTaken: kept })).toBe(`The release takes 0.8.1, planned as 0.8.0. ${KEPT}`);
      // A word given before the orchestrator answered: no grounds and no sentence of the daemon's (A2).
      const early = taken({ proposed: null, grounds: null, word: 5 });
      expect(numberSays({ version: "0.8.0", numberTaken: early })).toBe("The release takes 0.8.0, the number you gave before the orchestrator answered, so the release takes none of the orchestrator's numbers.");
      expect(numberSays({ version: "0.8.2", numberTaken: early })).toBe("The release takes 0.8.2, planned as 0.8.0, the number you gave before the orchestrator answered, so the release takes none of the orchestrator's numbers.");
      const renamed = 'The release\'s milestone keeps its title "release: 0.8.0", since Owlery could not rename it "release: 0.9.0", and each read of the close tries again: gh: Not Found (HTTP 404).';
      expect(numberSays({ version: "0.9.0", numberTaken: taken({ milestoneSays: renamed }) })).toBe(`The release takes 0.9.0, planned as 0.8.0, the number the orchestrator proposed on these grounds: ${SHOWN}. ${renamed}`);
      expect(numberSays({ version: "0.8.0", numberTaken: { ...kept, says: null, milestoneSays: renamed } })).toBe(renamed);
      expect(numberSays({ version: "0.8.5", numberTaken: { ...kept, says: null } })).toBe("The release takes 0.8.5, planned as 0.8.0.");
      expect(numberSays({ version: "0.8.0", numberTaken: null })).toBe("");
      // A daemon of release 0.15.0 lists the number it took with no `proposed`, `word` or `milestoneSays`.
      const zero15 = { planned: "0.8.0", grounds: "It moves", says: null, at: 0 } as unknown as TakenNumber;
      expect(numberSays({ version: "0.9.0", numberTaken: zero15 })).toBe("The release takes 0.9.0, planned as 0.8.0, the number the orchestrator proposed on these grounds: `It moves`.");
      // The row says it after its close, in an open, a closing and a closed release alike, and the grounds read back as one code span.
      const close = { pullRequest: null, mergeCommit: null, tagged: false, says: "The close waits.", readAt: 0 };
      const rows = releaseRows([release(1, { state: "open", version: "0.9.0", numberTaken: taken(), close }), release(2, { state: "closing", version: "0.9.0", numberTaken: taken(), close }), release(3, { state: "closed", version: "0.9.0", numberTaken: taken(), close: { ...close, says: null, tagged: true } })], REPO);
      const says = numberSays({ version: "0.9.0", numberTaken: taken() });
      expect(rows.map((row) => row.says)).toEqual([`Release 0.9.0, on release/v0.1.0: open. The close waits. ${says}`, `Release 0.9.0, on release/v0.2.0: closing. The close waits. ${says}`, `Release 0.9.0, on release/v0.3.0: closed, tagged \`v0.9.0\`. ${says}`]);
      expect(codeParts(says).filter((part) => part.code)).toEqual([{ text: GROUNDS, code: true }]);
      expect(releaseRows([release(4, { state: "paused", version: "0.9.0", numberTaken: taken() })], REPO)[0]?.says).toBe(`Release 0.9.0, on release/v0.4.0: kept by a later build of Owlery as paused, so this window offers nothing for it. ${says}`);
    });

    it("offers the field of the word, holding the release's number, with the hint before the close's step on an open release that took no number, and the hint of the wait where the close waits; and no field on a release that does not take the word (R2, H3, H4)", () => {
      const field = (more: Partial<ListedRelease>, dialog = OPENED) => releaseRows([release(1, { state: "open", version: "0.9.0", ...more })], REPO, dialog)[0]?.word;
      expect(field({})).toEqual({ value: "0.9.0", hint: WORD_HINTS.beforeStep, off: false, refusal: "" });
      // The hint before the step holds while a judgment runs too, so it promises the person's number in place of the orchestrator's and not that none is asked (issue #1777's A3).
      expect(WORD_HINTS.beforeStep).toBe("Owlery takes the number you give here at the release's close, in place of any number the orchestrator proposes.");
      expect(field({ numberTaken: taken() })).toEqual({ value: "0.9.0", hint: WORD_HINTS.waits, off: false, refusal: "" });
      expect(field({ answers: owlery })).toEqual({ value: "0.9.0", hint: WORD_HINTS.beforeStep, off: false, refusal: "" });
      expect(field({ answers: owlery, numberTaken: taken() })).toBeNull();
      expect(field({ numberTaken: taken({ word: 5 }) })).toBeNull();
      for (const state of ["opening", "closing", "closed", "paused"]) expect(field({ state })).toBeNull();
      expect(field({ numberTaken: taken() }, wordTyped(OPENED, 1, "1.0.0"))?.value).toBe("1.0.0");
      expect(field({ numberTaken: taken() }, wordTyped(OPENED, 2, "1.0.0"))?.value).toBe("0.9.0");
      expect(TAKE_NUMBER).toBe("Take this number");
    });

    it("sends the release and the field's text without its white space at either end, or the release's number where nothing was typed, holds the press off until the daemon answers, sends nothing for an empty field, and draws no field once the lists say the daemon took the word (R3)", () => {
      const row = { id: 1, version: "0.9.0" };
      expect(wordOf(OPENED, row)).toEqual({ release: 1, version: "0.9.0" });
      const typed = wordTyped(OPENED, 1, " 0.10.0\n");
      expect(wordOf(typed, row)).toEqual({ release: 1, version: "0.10.0" });
      expect(wordOf(wordTyped(OPENED, 1, "  "), row)).toEqual({ refusal: WORD_EMPTY });
      expect(wordUnsent(wordTyped(OPENED, 1, ""), 1, WORD_EMPTY).words.get(1)).toEqual({ typed: "", asking: null, refusal: WORD_EMPTY });
      const asked = wordAsked(wordUnsent(typed, 1, WORD_EMPTY), 1, 40);
      expect(asked.words.get(1)).toEqual({ typed: " 0.10.0\n", asking: 40, refusal: null });
      expect(wordOf(asked, row)).toEqual({ refusal: "" });
      expect(wordUnsent(asked, 1, "")).toBe(asked);
      const waiting = release(1, { state: "open", version: "0.9.0", numberTaken: taken() });
      expect(releaseRows([waiting], REPO, asked)[0]?.word).toMatchObject({ value: " 0.10.0\n", off: true });
      // The lists that answer a word the daemon took draw the row with no field, whatever the dialog holds of the press.
      expect(releaseRows([{ ...waiting, version: "0.10.0", numberTaken: taken({ word: 9 }) }], REPO, asked)[0]?.word).toBeNull();
      expect(wordsUnanswered(asked).words.get(1)).toEqual({ typed: " 0.10.0\n", asking: null, refusal: null });
    });

    it("says the daemon's refusal of the press under the field, with the window's own sentence where the daemon does not know the word, keeps the person's text and lets the press go, and takes no refusal of another request (R4)", () => {
      const asked = wordAsked(wordTyped(OPENED, 1, "0.8.0"), 1, 40);
      const refused = wordRefused(asked, { requestId: 40, message: "The remote already holds the tag v0.8.0, so the release cannot be tagged v0.8.0." });
      expect(refused?.words.get(1)).toEqual({ typed: "0.8.0", asking: null, refusal: "The remote already holds the tag v0.8.0, so the release cannot be tagged v0.8.0." });
      expect(wordRefused(asked, { requestId: 40, message: "unknown message type answerReleaseNumber", unknown: true })?.words.get(1)?.refusal).toBe(RELEASE_WORD_OLDER_SAYS);
      expect(RELEASE_WORD_OLDER_SAYS).toContain("earlier build");
      expect(RELEASE_WORD_OLDER_SAYS).toContain('"Restart Daemon…"');
      expect(wordRefused(asked, { requestId: 41, message: "no" })).toBeNull();
      expect(wordRefused(OPENED, { requestId: 40, message: "no" })).toBeNull();
      const waiting = release(1, { state: "open", version: "0.9.0", numberTaken: taken() });
      expect(releaseRows([waiting], REPO, refused ?? OPENED)[0]?.word).toEqual({ value: "0.8.0", hint: WORD_HINTS.waits, off: false, refusal: "The remote already holds the tag v0.8.0, so the release cannot be tagged v0.8.0." });
    });
  });
});
