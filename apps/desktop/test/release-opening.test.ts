// layer: logic
// The decisions of a release's opening that read no git, no `gh` and no
// store (`src/daemon/release-opening.ts`), and the names a version gives a
// release's branch and its milestone (`src/shared/protocol-release.ts`):
// which input opens a release, where a merge of each work item is offered,
// what already standing refuses a version, the answers a release keeps, the
// paragraph its milestone gains once, the issues the opening moves, the work
// items that are a release's, and what a release's work item is told in its
// routing and its frame stage's prompt (#919, `frame/design.md` A4, A7, A8,
// H2, H4, H5 and H6), the order the person gave the release among it (#1250).
import { describe, expect, it } from "vitest";
import { type OpeningInput, answersOf, describedWith, inputRefusal, issuesToMove, mergeOffered, openingParagraph, paragraphLead, releaseOrderSays, routingSays, standingRefusal, takenDescription, versionMoveSays } from "../src/daemon/release-opening";
import { type Release, isReleaseVersion, ofRelease, releaseBranch, releaseMilestoneTitle, releaseTag } from "../src/shared/protocol-release";
import { DEFAULT_BRANCH_PATTERN } from "../src/shared/protocol-route";

/** The 2026-12-15 09:00 of the machine's own clock, the day the paragraph names. */
const PRESS = new Date(2026, 11, 15, 9).getTime();
const INPUT: OpeningInput = {
  version: "0.8.0",
  issues: [919, 917, 147],
  versionMove: 917,
  order: "Track 1: #919, #917. Track 2: #147.",
  route: { route: "whole", destination: "merge" },
  releaseMerge: "person",
  words: { workItemMerges: "Merge each into release/v0.8.0", releaseMerge: "I merge it and tag it" },
};
const PERSON_MERGES = [DEFAULT_BRANCH_PATTERN];
const RELEASE: Release = {
  id: 1,
  repositoryId: 2,
  version: "0.8.0",
  branch: "release/v0.8.0",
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
};

describe("the names a version gives", () => {
  it("names the branch release/v<version>, the milestone release: <version> and the tag v<version>", () => {
    expect([releaseBranch("0.8.0"), releaseMilestoneTitle("0.8.0"), releaseTag("0.8.0")]).toEqual(["release/v0.8.0", "release: 0.8.0", "v0.8.0"]);
  });

  it("reads a version that starts with a digit and holds ASCII letters, digits, dots and hyphens, with no two dots together and no dot, hyphen or .lock at its end", () => {
    expect(["0.8.0", "1", "2.0.0-rc1", "10.4-beta.2"].filter(isReleaseVersion)).toEqual(["0.8.0", "1", "2.0.0-rc1", "10.4-beta.2"]);
    expect(["", "v0.8.0", ".8", "0..8", "0.8.", "0.8-", "0.8.lock", "0.8 0", "0.8/1", "0.8_1", "0.8.é"].filter(isReleaseVersion)).toEqual([]);
  });

  it("reads a work item as the release's where its base branch, without a remote's name, is the release's branch, and as none with no base branch or another (H2)", () => {
    expect(["origin/release/v0.8.0", "upstream/release/v0.8.0", "release/v0.8.0"].map((base) => ofRelease(base, "release/v0.8.0"))).toEqual([true, true, true]);
    expect([null, "main", "origin/main", "origin/release/v0.8.1", "release/v0.8.0-rc", "origin/hotfix/release/v0.8.0"].map((base) => ofRelease(base, "release/v0.8.0"))).toEqual([false, false, false, false, false, false]);
  });
});

describe("what a release's work item is told", () => {
  /** The release with the answer on each work item's merge given on 2026-12-15 and the one on the release's merge on 2026-12-16, so each sentence's day is its own answer's. */
  const answered: Release = { ...RELEASE, answers: { ...RELEASE.answers, releaseMerge: { ...RELEASE.answers.releaseMerge, at: new Date(2026, 11, 16, 9).getTime() } } };

  it("ends the routing with the release's version and branch, the day the person opened it in the dialog, and each answer with its words and its day, and grants nothing by the answer on the release's merge (H5, A6)", () => {
    expect(routingSays(answered, 919)).toBe(
      [
        `The work item belongs to release 0.8.0, whose branch is release/v0.8.0: the person opened the release on 2026-12-15 in the dialog "Open a release" of Owlery's window.`,
        `On the merge of each cleared work item into release/v0.8.0, the person answered "Merge each into release/v0.8.0" on 2026-12-15.`,
        `On who merges the release into main and tags it, the person answered "I merge it and tag it" on 2026-12-16, which grants this work item nothing.`,
      ].join(" "),
    );
  });

  it("tells the work item of the issue named for the version's move alone, last, that its pull request is the release's first and moves the version (H5, H6)", () => {
    expect(routingSays(answered, 917)).toBe(`${routingSays(answered, 919)} ${versionMoveSays("0.8.0")}`);
    expect(versionMoveSays("0.8.0")).toBe("This work item's pull request is the first of release 0.8.0, and moves the repository's version to 0.8.0, as the repository's documents give the move.");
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

  it("offers and takes a merge of each work item into the release branch only where it is none of the branches the person merges and the default branch is known (A4)", () => {
    expect(mergeOffered("0.8.0", PERSON_MERGES, "main")).toBe(true);
    expect(mergeOffered("0.8.0", ["hotfix/*"], "main")).toBe(true);
    expect(mergeOffered("0.8.0", ["release/*"], "main")).toBe(false);
    expect(mergeOffered("0.8.0", PERSON_MERGES, null)).toBe(false);
    expect(inputRefusal(INPUT, ["release/*"], "main")).toBe("Owlery merges no work item into release/v0.8.0, since it is one of the branches you merge: choose to open the pull request or to stop at the branch");
    expect(inputRefusal(INPUT, PERSON_MERGES, null)).toBe("Owlery merges no work item into release/v0.8.0, since the repository's default branch is not known: choose to open the pull request or to stop at the branch");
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
});

describe("the answers a release keeps", () => {
  it("keeps the route, Owlery as the one that merges each work item exactly where the route ends in a merge, and who merges the release, each with its words and the press's time", () => {
    expect(answersOf(INPUT, PRESS)).toEqual({
      route: { route: "whole", destination: "merge" },
      workItemMerges: { by: "owlery", words: "Merge each into release/v0.8.0", at: PRESS },
      releaseMerge: { by: "person", words: "I merge it and tag it", at: PRESS },
    });
    const pullRequest = answersOf({ ...INPUT, route: { route: "inspection", destination: "pull-request" }, releaseMerge: "owlery", words: { workItemMerges: "Open each pull request", releaseMerge: "Owlery, once it closes releases" } }, PRESS);
    expect(pullRequest.workItemMerges).toEqual({ by: "person", words: "Open each pull request", at: PRESS });
    expect(pullRequest.releaseMerge.by).toBe("owlery");
  });
});

describe("the milestone's paragraph", () => {
  it("names the day, the branch cut from the default branch at its commit, the issues in their order, the version's move and the three answers with their words (H4)", () => {
    expect(openingParagraph(RELEASE)).toBe(
      [
        "Owlery opened release 0.8.0 from these issues.",
        "On 2026-12-15 the branch release/v0.8.0 was cut from main at 7914d1658.",
        "The issues run in this order: #919, #917, #147.",
        "The pull request of #917 moves the version to 0.8.0.",
        "Route: Whole Owl Chain, Merge into release/v0.8.0.",
        'The merge of each cleared work item into release/v0.8.0: "Merge each into release/v0.8.0".',
        'Who merges the release into main and tags it: "I merge it and tag it".',
      ].join(" "),
    );
  });

  it("says the branch already stood where the opening took it, and names a destination by its words", () => {
    const taken = { ...RELEASE, cutFrom: null, answers: { ...RELEASE.answers, route: { route: "review" as const, destination: "stop" as const } } };
    expect(openingParagraph(taken)).toContain("On 2026-12-15 the branch release/v0.8.0 already stood on origin, and was taken as it stood.");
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
