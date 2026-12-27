// layer: logic
// The decisions of a release's opening that read no git, no `gh` and no
// store (`src/daemon/release-opening.ts`), the integration branch a release
// opens on, and the names a version gives a release's milestone and its tag
// (`src/shared/protocol-release.ts`): which input opens a release, where a
// merge of each work item is offered, what already standing refuses a
// version, which release holds the integration branch and the sentence that
// refuses another opening while it does, the answers a release keeps, the
// paragraph its milestone gains once, the issues the opening moves, the work
// items that are a release's, and what a release's work item is told in its
// routing and its frame stage's prompt (#919, `frame/design.md` A4, A7, A8,
// H2, H4, H5 and H6; #1672, O3 to O6, O9 and P1 to P3), the order the person
// gave the release among it (#1250).
import { describe, expect, it } from "vitest";
import { type OpeningInput, answersOf, describedWith, heldRefusal, holderOf, inputRefusal, issuesToMove, mergeOffered, openingParagraph, paragraphLead, plannedSays, releaseOrderSays, routingSays, standingRefusal, stoppedRefusal, takenDescription, versionMoveSays } from "../src/daemon/release-opening";
import { INTEGRATION_BRANCH, type Release, isReleaseVersion, ofRelease, releaseMilestoneTitle, releaseTag } from "../src/shared/protocol-release";
import { DEFAULT_BRANCH_PATTERN } from "../src/shared/protocol-route";
import { SIGN_SAYS, seenText } from "../src/shared/unseen-text";

/** The 2026-12-15 09:00 of the machine's own clock, the day the paragraph names. */
const PRESS = new Date(2026, 11, 15, 9).getTime();
const INPUT: OpeningInput = {
  version: "0.8.0",
  issues: [919, 917, 147],
  versionMove: 917,
  order: "Track 1: #919, #917. Track 2: #147.",
  route: { route: "whole", destination: "merge" },
  releaseMerge: "person",
  words: { workItemMerges: "Merge each into release/next", releaseMerge: "I merge it and tag it" },
};
const PERSON_MERGES = [DEFAULT_BRANCH_PATTERN];
const RELEASE: Release = {
  id: 1,
  repositoryId: 2,
  version: "0.8.0",
  branch: "release/next",
  remote: "origin",
  defaultBranch: "main",
  cutFrom: "7914d1658",
  milestone: null,
  issues: [919, 917, 147],
  versionMove: 917,
  order: INPUT.order,
  answers: answersOf(INPUT, PRESS),
  request: null,
  state: "opening",
  stopped: null,
  openedAt: PRESS,
  close: null,
  proposal: null,
  numberTaken: null,
};

describe("the names a version gives", () => {
  it("names the milestone release: <version> and the tag v<version>, and gives the branch no name of the version: a release opens on the integration branch release/next (#1672's O3)", () => {
    expect([releaseMilestoneTitle("0.8.0"), releaseTag("0.8.0")]).toEqual(["release: 0.8.0", "v0.8.0"]);
    expect(INTEGRATION_BRANCH).toBe("release/next");
  });

  it("reads a version that starts with a digit and holds ASCII letters, digits, dots and hyphens, with no two dots together and no dot, hyphen or .lock at its end", () => {
    expect(["0.8.0", "1", "2.0.0-rc1", "10.4-beta.2"].filter(isReleaseVersion)).toEqual(["0.8.0", "1", "2.0.0-rc1", "10.4-beta.2"]);
    expect(["", "v0.8.0", ".8", "0..8", "0.8.", "0.8-", "0.8.lock", "0.8 0", "0.8/1", "0.8_1", "0.8.é"].filter(isReleaseVersion)).toEqual([]);
  });

  it("reads a work item's base branch as naming the release's branch where, without a remote's name, it is that branch, and none with no base branch or another (H2; the release a work item belongs to is release-members.test.ts's)", () => {
    expect(["origin/release/v0.8.0", "upstream/release/v0.8.0", "release/v0.8.0"].map((base) => ofRelease(base, "release/v0.8.0"))).toEqual([true, true, true]);
    expect([null, "main", "origin/main", "origin/release/v0.8.1", "release/v0.8.0-rc", "origin/hotfix/release/v0.8.0"].map((base) => ofRelease(base, "release/v0.8.0"))).toEqual([false, false, false, false, false, false]);
  });
});

describe("what a release's work item is told", () => {
  /** The release with the answer on each work item's merge given on 2026-12-15 and the one on the release's merge on 2026-12-16, so each sentence's day is its own answer's. */
  const answered: Release = { ...RELEASE, answers: { ...RELEASE.answers, releaseMerge: { ...RELEASE.answers.releaseMerge, at: new Date(2026, 11, 16, 9).getTime() } } };

  it("ends the routing with the release's planned number and its branch, the day the person opened it in the dialog, that the number is a planned one that names the milestone alone, and each answer with its words and its day, and grants nothing by the answer on the release's merge (H5, A6; #1672's P2)", () => {
    expect(routingSays(answered, 919)).toBe(
      [
        `The work item belongs to the release planned as 0.8.0, whose branch is release/next: the person opened the release on 2026-12-15 in the dialog "Open a release" of Owlery's window.`,
        "The number 0.8.0 is the one the release is planned to take: it names the milestone alone, and the release takes its number at its close.",
        `On the merge of each cleared work item into release/next, the person answered "Merge each into release/next" on 2026-12-15.`,
        `On who merges the release into main and tags it, the person answered "I merge it and tag it" on 2026-12-16, which grants this work item nothing.`,
      ].join(" "),
    );
  });

  it("tells the work item of the issue named for the version's move alone, last, that its pull request is the release's first and moves the version in each file of the key `Version files` to the marker after the newest release tag, or as the repository's documents give the move where the key names no file, and names no number the version moves to (H5, H6; #1672's P2, P3 and H5; #1698's H6, O1)", () => {
    expect(routingSays(answered, 917)).toBe(`${routingSays(answered, 919)} ${versionMoveSays("0.8.0")}`);
    expect(versionMoveSays("0.8.0")).toBe("This work item's pull request is the first of the release planned as 0.8.0, and moves the repository's version in each file the key `Version files` of `agentory/config.json` names at the release branch to the marker `<X>.<Y>.<Z+1>-next`, where `v<X>.<Y>.<Z>` is the newest release tag on the remote, or as the repository's documents give the move where the key names no file.");
    for (const said of [routingSays(answered, 917), openingParagraph(RELEASE)]) expect(said).not.toMatch(/moves the (repository's )?version to/u);
    // The sentence names the marker as a rule from the newest tag, and no number the version moves to.
    expect(versionMoveSays("0.8.0").replace("planned as 0.8.0", "")).not.toMatch(/[0-9]+\.[0-9]+\.[0-9]+/u);
  });

  /** The paragraph's sentence that the order is one more source of the `build-after:` block and no prerequisite alone (A2). */
  const SOURCE = "The order is one more source you judge the `build-after:` block from, since a dependency between the release's issues that no issue states may be written there. An order alone is no prerequisite: the tracks of a release run beside each other, so name an issue of the order only where this work item's build cannot start without its work.";

  it("gives a framer the order the person gave the release, quoted whole, the release's issues in the release's order, and that the order is one more source of the build-after: block and no prerequisite alone (#1250 A1, A2)", () => {
    expect(releaseOrderSays({ ...RELEASE, order: "Track 1: #919, #917.\nTrack 2: #147, beside track 1." }).split("\n")).toEqual([
      "This work item is one of release 0.8.0's, and the person who opened the release gave it this order, quoted whole as the release keeps it:",
      "```text",
      "Track 1: #919, #917.",
      "Track 2: #147, beside track 1.",
      "```",
      "The release's issues, in the release's order: #919, #917, #147.",
      SOURCE,
    ]);
  });

  it("says the person gave no order where the order is empty or white space alone, quotes nothing, and still lists the release's issues in its order (#1250 A4)", () => {
    const none = ["This work item is one of release 0.8.0's, and the person who opened the release gave it no order.", "The release's issues, in the release's order: #919, #917, #147.", "No issue's place in that list holds this work item's build back: name an issue in the `build-after:` block only where this build cannot start without its work."].join("\n");
    for (const order of ["", " \n\t\n"]) expect(releaseOrderSays({ ...RELEASE, order }), JSON.stringify(order)).toBe(none);
  });

  /** A milestone that stood on GitHub before the release opened, which the opening took with the description a person wrote on it. */
  const TAKEN = { number: 33, title: "release: 0.8.0", url: "https://github.com/owner/project/milestone/33", made: false, description: "Track 1: #919, then #917.\nTrack 2: #147 waits for #919." };
  /** The paragraph's sentence that names a taken milestone and introduces the description quoted after it (the correction of 2026-12-21 at `77009c819`). */
  const TAKEN_SAYS = 'The release took the milestone "release: 0.8.0" (https://github.com/owner/project/milestone/33), which stood on GitHub before the release opened, and the person wrote this description on it, which may hold the release\'s order, quoted whole as the opening read it:';

  it("quotes the description a person wrote on a milestone the release took as it stood, whole and after the milestone's title and address, beside the order the dialog gave or after the sentence that the dialog gave none, in a fence none of its lines closes (#1250, round 1's finding 1)", () => {
    expect(releaseOrderSays({ ...RELEASE, milestone: TAKEN, order: "Track 1: #919, #917." }).split("\n")).toEqual([
      "This work item is one of release 0.8.0's, and the person who opened the release gave it this order, quoted whole as the release keeps it:",
      "```text",
      "Track 1: #919, #917.",
      "```",
      TAKEN_SAYS,
      "```text",
      "Track 1: #919, then #917.",
      "Track 2: #147 waits for #919.",
      "```",
      "The release's issues, in the release's order: #919, #917, #147.",
      SOURCE,
    ]);
    const description = "## Tracks\n```\n#147 after #919\n````";
    expect(releaseOrderSays({ ...RELEASE, milestone: { ...TAKEN, description }, order: " \n" }).split("\n")).toEqual([
      `This work item is one of release 0.8.0's, and the person who opened the release gave it no order in the dialog "Open a release".`,
      TAKEN_SAYS,
      "`````text",
      ...description.split("\n"),
      "`````",
      "The release's issues, in the release's order: #919, #917, #147.",
      SOURCE,
    ]);
  });

  it("gives a taken milestone's title and description with a sign in the place of what a person cannot see, and says once what a sign stands for (#2044 S5)", () => {
    const says = (more: Partial<typeof TAKEN>): string => releaseOrderSays({ ...RELEASE, milestone: { ...TAKEN, ...more }, order: "" });
    const both = says({ title: "release\u200B: 0.8.0", description: "Track 1: #919.\u{E0072}\u{E0075}\r\nTrack 2: #147." });
    expect(both).toContain('The release took the milestone "release⟨U+200B⟩: 0.8.0" (');
    expect(both).toContain(`\n\`\`\`text\nTrack 1: #919.⟨U+E0072 and 1 more⟩\nTrack 2: #147.\n\`\`\`\n${SIGN_SAYS}\n`);
    expect(seenText(both)).toBe(both);
    expect(both.split(SIGN_SAYS)).toHaveLength(2);
    for (const more of [{ title: "release\u200B: 0.8.0" }, { description: "Track 1\u200B" }]) expect(says(more), JSON.stringify(more)).toContain(SIGN_SAYS);
    expect(says({ description: "`⟨U+200B⟩` stands there." })).not.toContain(SIGN_SAYS);
  });

  it("names no milestone the daemon made, whose description is the order the release keeps, nor a taken one with no description kept or a blank one, and reads as a release with no milestone yet does (#1250 A1, A4)", () => {
    for (const milestone of [{ ...TAKEN, made: true }, { ...TAKEN, description: null }, { ...TAKEN, description: " \n\t" }]) {
      for (const order of [RELEASE.order, ""]) expect(releaseOrderSays({ ...RELEASE, milestone, order }), JSON.stringify([milestone, order])).toBe(releaseOrderSays({ ...RELEASE, milestone: null, order }));
    }
  });

  it("names no taken milestone whose description holds the release's own order and nothing else, line ends and the white space that opens or ends it aside: the text this opening wrote on a milestone it made before a step failed, which the next press took as standing, or a repeat of the dialog's order (#1250, round 2's finding 1)", () => {
    const lines = "Track 1: #919, then #917.\nTrack 2: #147 waits for #919.";
    for (const order of [lines, ` ${lines.replace(/\n/gu, "\r\n")}\r\n`]) {
      const ours = takenDescription(describedWith(order, { ...RELEASE, order }), RELEASE.version);
      for (const description of [ours, `\n ${lines.replace(/\n/gu, "\r\n")}\r\n\t`, lines.replace(/\n/gu, "\r")]) {
        expect(releaseOrderSays({ ...RELEASE, order, milestone: { ...TAKEN, description } }), JSON.stringify([order, description])).toBe(releaseOrderSays({ ...RELEASE, order, milestone: null }));
      }
    }
    expect(releaseOrderSays({ ...RELEASE, order: lines, milestone: { ...TAKEN, description: `${lines}\nTrack 3: #150.` } })).toContain(TAKEN_SAYS);
  });

  it("keeps of a taken milestone's description the text a person wrote: whole where it holds no paragraph of the version, and the text before the paragraph, without the white space that ends it, where an opening that stopped wrote it already (#1250)", () => {
    const opened = { ...RELEASE, milestone: TAKEN };
    expect(takenDescription("Goals.\n\nTrack 1: #919.\n", "0.8.0")).toBe("Goals.\n\nTrack 1: #919.\n");
    expect(takenDescription(describedWith("Goals.\n\nTrack 1: #919.\n", opened), "0.8.0")).toBe("Goals.\n\nTrack 1: #919.");
    expect(takenDescription(describedWith("", opened), "0.8.0")).toBe("");
    expect(takenDescription(describedWith("Goals.", { ...opened, version: "0.9.0" }), "0.8.0")).toBe(describedWith("Goals.", { ...opened, version: "0.9.0" }));
  });

  it("quotes an order that holds a fence, a heading and a list in a fence none of its lines closes, so the paragraph's lines after it read as they do (#1250 A5)", () => {
    const order = "# Tracks\n- #919 first\n```\n````sh\nnot a close\n````";
    expect(releaseOrderSays({ ...RELEASE, order }).split("\n")).toEqual([
      "This work item is one of release 0.8.0's, and the person who opened the release gave it this order, quoted whole as the release keeps it:",
      "`````text",
      ...order.split("\n"),
      "`````",
      "The release's issues, in the release's order: #919, #917, #147.",
      SOURCE,
    ]);
  });
});

describe("the input of an opening", () => {
  it("opens a release from a version of the form, picked issues each named once, the version's move among them, a route that keeps records, an answer on the release's merge and the words of both answers", () => {
    expect(inputRefusal(INPUT, PERSON_MERGES, "main")).toBeNull();
    expect(inputRefusal({ ...INPUT, order: "", route: { route: "review", destination: "stop" }, releaseMerge: "owlery" }, PERSON_MERGES, null)).toBeNull();
  });

  it("refuses, with one sentence, no version or one not of the form, no issue, a number that is no issue's, an issue twice, a version's move not picked, an order that is no text, a route that does not read and the direct route, no answer on the release's merge and words that are no text (A8)", () => {
    const refused = (change: Record<string, unknown>): string | null => inputRefusal({ ...INPUT, ...change } as OpeningInput, PERSON_MERGES, "main");
    expect(refused({ version: "v0.8.0" })).toBe('"v0.8.0" is no version a release opens for: a version starts with a digit, holds only letters, digits, dots and hyphens with no two dots together, and ends with a letter or a digit, and not with ".lock"');
    expect(refused({ version: undefined })).toBe("Type the version of the release");
    expect(refused({ version: "" })).toBe("Type the version of the release");
    expect(refused({ issues: [] })).toBe("Pick one issue at least for the release");
    expect(refused({ issues: "919" })).toBe("Pick one issue at least for the release");
    expect(refused({ issues: [919, 0] })).toBe("0 is no issue's number: an issue is named by a whole number from 1");
    expect(refused({ issues: [919, "917"] })).toBe('"917" is no issue\'s number: an issue is named by a whole number from 1');
    expect(refused({ issues: [919, 917, 919] })).toBe("Issue #919 is picked twice: pick each issue once");
    expect(refused({ versionMove: 5 })).toBe("The issue whose pull request moves the version, #5, is none of the picked issues: name one of them");
    expect(refused({ versionMove: null })).toBe("The issue whose pull request moves the version is none of the picked issues: name one of them");
    expect(refused({ order: 3 })).toBe("The order of the issues for the milestone's description is no text");
    expect(refused({ route: { route: "direct", destination: null } })).toBe("A release's issues are handed over on a route that keeps records, so the direct route is not one of them");
    expect(refused({ route: { route: "review", destination: "merge" } })).toBe("The route of the release's work items is none the dialog offers: choose it again");
    expect(refused({ releaseMerge: "both" })).toBe("Say who merges the release into the default branch and tags it");
    expect(refused({ words: { workItemMerges: "Merge" } })).toBe("The words of the two answers did not reach the daemon: open the dialog again");
    expect(refused({ words: null })).toBe("The words of the two answers did not reach the daemon: open the dialog again");
  });

  it("offers and takes a merge of each work item into the release branch only where it is none of the branches the person merges and the default branch is known, judged against the integration branch's name at a press (A4; #1672's O3)", () => {
    expect(mergeOffered(INTEGRATION_BRANCH, PERSON_MERGES, "main")).toBe(true);
    expect(mergeOffered(INTEGRATION_BRANCH, ["hotfix/*"], "main")).toBe(true);
    expect(mergeOffered(INTEGRATION_BRANCH, ["release/v*"], "main")).toBe(true);
    expect(mergeOffered("release/v0.8.0", ["release/v*"], "main")).toBe(false);
    expect(mergeOffered(INTEGRATION_BRANCH, ["release/*"], "main")).toBe(false);
    expect(mergeOffered(INTEGRATION_BRANCH, PERSON_MERGES, null)).toBe(false);
    expect(inputRefusal(INPUT, ["release/next"], "main")).toBe("Owlery merges no work item into release/next, since it is one of the branches you merge: choose to open the pull request or to stop at the branch");
    expect(inputRefusal(INPUT, ["release/v*"], "main")).toBeNull();
    expect(inputRefusal(INPUT, PERSON_MERGES, null)).toBe("Owlery merges no work item into release/next, since the repository's default branch is not known: choose to open the pull request or to stop at the branch");
    expect(inputRefusal({ ...INPUT, route: { route: "whole", destination: "pull-request" } }, ["release/*"], null)).toBeNull();
  });
});

describe("what already stands", () => {
  it("refuses a version the daemon holds open, whose tag the remote holds, or whose milestone the repository holds closed, and nothing else (A8)", () => {
    const none = { tagStands: false, milestoneClosed: false, heldOpen: false };
    expect(standingRefusal("0.8.0", none)).toBeNull();
    expect(standingRefusal("0.8.0", { ...none, heldOpen: true })).toBe("Release 0.8.0 of this repository is already open in Owlery");
    expect(standingRefusal("0.8.0", { ...none, tagStands: true })).toBe("The remote holds the tag v0.8.0, so release 0.8.0 was made already: type another version");
    expect(standingRefusal("0.8.0", { ...none, milestoneClosed: true })).toBe('The repository holds a closed milestone "release: 0.8.0": reopen it on GitHub, or type another version');
  });

  it("holds the integration branch by a release of the repository on it that is not closed, of whichever state, and by no closed release, no release of another repository and no release on a numbered branch of an earlier build (#1672's O4, O8 and O9)", () => {
    const on = (id: number, more: Partial<Release>): Release => ({ ...RELEASE, id, ...more });
    for (const state of ["opening", "open", "closing", "archived"]) expect(holderOf([on(1, { state: "closed" }), on(2, { state, version: "0.9.0" })], 2)?.id, state).toBe(2);
    expect(holderOf([on(1, { state: "closed" }), on(2, { state: "open", repositoryId: 3 }), on(3, { state: "opening", branch: "release/v0.9.0" })], 2)).toBeNull();
    expect(holderOf([], 2)).toBeNull();
  });

  it("refuses an opening while a release holds the integration branch with one sentence that names its number, its state and the branch, says that a repository holds one release on that branch at a time, and says what ends the hold, for each state (#1672's O4)", () => {
    const held = (state: string): string => heldRefusal({ version: "0.8.0", branch: "release/next", state });
    expect(held("opening")).toBe("Release 0.8.0 of this repository is still opening on release/next, and a repository holds one release on that branch at a time: continue its opening from the list of releases, and open the next release once it has closed");
    expect(held("open")).toBe("Release 0.8.0 of this repository is open on release/next, and a repository holds one release on that branch at a time: open the next release once it has closed");
    expect(held("closing")).toBe("Release 0.8.0 of this repository is closing on release/next, and a repository holds one release on that branch at a time: open the next release once it has closed");
    expect(held("archived")).toBe("Release 0.8.0 of this repository is kept by a later build of Owlery as archived on release/next, and a repository holds one release on that branch at a time: open the next release once it has closed");
  });

  it("refuses a press of a stopped opening's version that names other issues or answers, offering the continue alone on the integration branch, and another version too on a numbered branch of an earlier build (#1672's O6 and O9)", () => {
    expect(stoppedRefusal({ version: "0.8.0", branch: "release/next", issues: [7, 8] })).toBe("Release 0.8.0 of this repository stopped while it opened, and it opens with the issues #7, #8 and the answers its first press gave: continue it from the list of releases");
    expect(stoppedRefusal({ version: "0.8.0", branch: "release/v0.8.0", issues: [7] })).toBe("Release 0.8.0 of this repository stopped while it opened, and it opens with the issues #7 and the answers its first press gave: continue it from the list of releases, or type another version");
  });
});

describe("the answers a release keeps", () => {
  it("keeps the route, Owlery as the one that merges each work item exactly where the route ends in a merge, and who merges the release, each with its words and the press's time", () => {
    expect(answersOf(INPUT, PRESS)).toEqual({
      route: { route: "whole", destination: "merge" },
      workItemMerges: { by: "owlery", words: "Merge each into release/next", at: PRESS },
      releaseMerge: { by: "person", words: "I merge it and tag it", at: PRESS },
    });
    const pullRequest = answersOf({ ...INPUT, route: { route: "inspection", destination: "pull-request" }, releaseMerge: "owlery", words: { workItemMerges: "Open each pull request", releaseMerge: "Owlery, once it closes releases" } }, PRESS);
    expect(pullRequest.workItemMerges).toEqual({ by: "person", words: "Open each pull request", at: PRESS });
    expect(pullRequest.releaseMerge.by).toBe("owlery");
  });
});

describe("the milestone's paragraph", () => {
  it("names the day, the branch cut from the default branch at its commit, that the number is a planned one that names the milestone alone, the issues in their order, that the pull request of the version's move is the release's first and moves the version to the marker after the newest release tag in each file of the key `Version files`, or as the repository's documents give the move, and the three answers with their words (H4; #1672's P1; #1698's H6, O1)", () => {
    expect(openingParagraph(RELEASE)).toBe(
      [
        "Owlery opened release 0.8.0 from these issues.",
        "On 2026-12-15 the branch release/next was cut from main at 7914d1658.",
        "The number 0.8.0 is the one the release is planned to take: it names the milestone alone, and the release takes its number at its close.",
        "The issues run in this order: #919, #917, #147.",
        "The pull request of #917 is the release's first, and moves the version in each file the key `Version files` of `agentory/config.json` names at the release branch to the marker `<X>.<Y>.<Z+1>-next`, where `v<X>.<Y>.<Z>` is the newest release tag on the remote, or as the repository's documents give the move where the key names no file.",
        "Route: Whole Owl Chain, Merge into release/next.",
        'The merge of each cleared work item into release/next: "Merge each into release/next".',
        'Who merges the release into main and tags it: "I merge it and tag it".',
      ].join(" "),
    );
    expect(plannedSays("0.8.0")).toBe("The number 0.8.0 is the one the release is planned to take: it names the milestone alone, and the release takes its number at its close.");
  });

  it("says the branch already stood where the opening took it, and names a destination by its words", () => {
    const taken = { ...RELEASE, cutFrom: null, answers: { ...RELEASE.answers, route: { route: "review" as const, destination: "stop" as const } } };
    expect(openingParagraph(taken)).toContain("On 2026-12-15 the branch release/next already stood on origin, and was taken as it stood.");
    expect(openingParagraph(taken)).toContain("Route: Review only, Stop at the branch.");
  });

  it("follows the person's order with a blank line in a made milestone, follows a taken milestone's description the same way, stands alone in an empty one, and is added once whatever day a later opening names (A7)", () => {
    const paragraph = openingParagraph(RELEASE);
    expect(describedWith(RELEASE.order, RELEASE)).toBe(`${RELEASE.order}\n\n${paragraph}`);
    expect(describedWith("Goals of the quarter.\n\n", RELEASE)).toBe(`Goals of the quarter.\n\n${paragraph}`);
    expect(describedWith("", RELEASE)).toBe(paragraph);
    const once = describedWith("Goals.", RELEASE);
    expect(describedWith(once, { ...RELEASE, openedAt: PRESS + 3 * 86_400_000 })).toBe(once);
    expect(once.split(paragraphLead("0.8.0"))).toHaveLength(2);
    expect(describedWith(once, { ...RELEASE, version: "0.8.1" })).not.toBe(once);
  });
});

describe("the issues an opening moves", () => {
  it("moves each picked issue the milestone does not hold, in the person's order (A7)", () => {
    expect(issuesToMove([919, 917, 147], [])).toEqual([919, 917, 147]);
    expect(issuesToMove([919, 917, 147], [147, 5, 919])).toEqual([917]);
    expect(issuesToMove([919], [919])).toEqual([]);
  });
});
