// layer: logic
// The decisions of a take-on that read no git, no `gh` and no store
// (`src/daemon/release-take-on.ts`): what a press that hands over issues of
// an open release's milestone is refused for, and in which order, the line
// each issue adds to the milestone's description, and the description the
// milestone takes with the lines, once for each issue whatever day its line
// names (#1238, `frame/design.md` T2, T4 and H5; #1739's A14). The daemon's acts on these
// stand in `daemon-releases.test.ts`.
import { describe, expect, it } from "vitest";
import { describedWithTakeOn, outsideRefusal, takeOnLine, takeOnRefusal, takenLead } from "../src/daemon/release-take-on";
import type { Release } from "../src/shared/protocol-release";

/** The 2026-12-20 09:00 of the machine's own clock, the day a line names. */
const PRESS = new Date(2026, 11, 20, 9).getTime();
const RELEASE: Release = {
  id: 3,
  repositoryId: 2,
  version: "0.8.0",
  branch: "release/v0.8.0",
  remote: "origin",
  defaultBranch: "main",
  cutFrom: "7914d1658",
  milestone: { number: 33, title: "release: 0.8.0", url: "https://github.com/owner/project/milestone/33", made: true, description: null },
  issues: [919, 917],
  versionMove: 917,
  order: "",
  answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "person", words: "Open each pull request", at: PRESS }, releaseMerge: { by: "person", words: "I merge it and tag it", at: PRESS } },
  request: 1,
  state: "open",
  stopped: null,
  openedAt: PRESS,
  close: null,
  proposal: null,
  numberTaken: null,
};
const FACTS = { release: RELEASE, repositoryKept: true, made: new Set([919]), closes: true };

describe("what a take-on's press is refused for (T2)", () => {
  it("refuses a press for a release the daemon keeps none of, one that does not read open, and one whose repository it no longer keeps", () => {
    expect(takeOnRefusal({ release: 9, issues: [5] }, { ...FACTS, release: undefined })).toBe("Owlery keeps no release 9");
    expect(takeOnRefusal({ issues: [5] }, { ...FACTS, release: undefined })).toBe("Owlery keeps no release of no id");
    expect(["opening", "closing", "closed", "paused"].map((state) => takeOnRefusal({ release: 3, issues: [5] }, { ...FACTS, release: { ...RELEASE, state } }))).toEqual(["opening", "closing", "closed", "paused"].map((state) => `Release 0.8.0 reads ${state}, and only an open release takes an issue on`));
    expect(takeOnRefusal({ release: 3, issues: [5] }, { ...FACTS, repositoryKept: false })).toBe("Owlery keeps no repository of release 0.8.0 any more, so it hands none of its issues over");
  });

  it("refuses a press for an open release that holds the merges into its branch while it closes, names it and says that it closes, before it reads the issues, and lets it through once a person lifted the hold, and in a daemon that runs no close (#1739's A14, A12)", () => {
    const close = { pullRequest: null, mergeCommit: null, tagged: false, says: null, readAt: PRESS, holdsSince: PRESS };
    const refused = (more: Partial<Release>, closes = true) => takeOnRefusal({ release: 3, issues: [5] }, { ...FACTS, release: { ...RELEASE, ...more }, closes });
    const says = "Release 0.8.0 is closing and holds the merges into release/v0.8.0 until its tag stands, so it takes no issue on: move the issue to the milestone of a later release";
    expect(refused({ close })).toBe(says);
    expect(takeOnRefusal({ release: 3 }, { ...FACTS, release: { ...RELEASE, close } })).toBe(says);
    expect([refused({ close: { ...close, holdsSince: null } }), refused({ close }, false)]).toEqual([null, null]);
  });

  it("refuses no list of issues, an empty one, an entry that is no whole number from 1, an issue named twice and an issue that has a work item of the release, and lets through issues that meet none", () => {
    const refused = (issues: unknown) => takeOnRefusal({ release: 3, issues }, FACTS);
    expect([refused(undefined), refused(5), refused([])]).toEqual(["Name one issue at least to hand over", "Name one issue at least to hand over", "Name one issue at least to hand over"]);
    expect([refused([5, 0]), refused([5, 1.5]), refused(["5"]), refused([5, null])]).toEqual(["0 is no issue's number: an issue is named by a whole number from 1", "1.5 is no issue's number: an issue is named by a whole number from 1", `"5" is no issue's number: an issue is named by a whole number from 1`, "null is no issue's number: an issue is named by a whole number from 1"]);
    expect(refused([5, 6, 5])).toBe("Issue #5 is named twice: name each issue once");
    expect(refused([5, 919])).toBe("Issue #919 has a work item of release 0.8.0 already, so it is not handed over again");
    expect(refused([5, 6])).toBeNull();
  });

  it("says the first refusal in its order where a press meets several", () => {
    const issues = [919, 919, 0];
    expect(takeOnRefusal({ release: 3, issues }, { release: { ...RELEASE, state: "closing" }, repositoryKept: false, made: FACTS.made, closes: true })).toBe("Release 0.8.0 reads closing, and only an open release takes an issue on");
    expect(takeOnRefusal({ release: 3, issues }, { ...FACTS, repositoryKept: false })).toBe("Owlery keeps no repository of release 0.8.0 any more, so it hands none of its issues over");
    expect(takeOnRefusal({ release: 3, issues }, FACTS)).toBe("0 is no issue's number: an issue is named by a whole number from 1");
    expect(takeOnRefusal({ release: 3, issues: [919, 919] }, FACTS)).toBe("Issue #919 is named twice: name each issue once");
  });

  it("refuses an issue the release's milestone does not hold, as GitHub gave the milestone it stands in, says to add it on GitHub first, and lets through one the milestone holds (A12)", () => {
    expect(outsideRefusal(5, 33, RELEASE)).toBeNull();
    const says = `Issue #5 is not in the milestone "release: 0.8.0": add it to the milestone on GitHub first, then hand it over`;
    expect([outsideRefusal(5, null, RELEASE), outsideRefusal(5, 4, RELEASE), outsideRefusal(5, 33, { ...RELEASE, milestone: null })]).toEqual([says, says, says]);
    expect(outsideRefusal(5, 4, { ...RELEASE, milestone: { ...(RELEASE.milestone as NonNullable<Release["milestone"]>), title: "Renamed" } })).toBe(`Issue #5 is not in the milestone "Renamed": add it to the milestone on GitHub first, then hand it over`);
  });
});

describe("the line a take-on adds to the milestone's description (H5, T4)", () => {
  it("names the issue, the release's branch and the day of the press", () => {
    expect(takeOnLine(1238, "release/v0.8.0", PRESS)).toBe("Owlery took #1238 on: handed over from release/v0.8.0 on 2026-12-20.");
    expect(takenLead(1238)).toBe("Owlery took #1238 on:");
  });

  it("adds after the description without its white space at the end a blank line and each issue's line in the press's order, and the lines alone to an empty description", () => {
    const line = (issue: number) => takeOnLine(issue, "release/v0.8.0", PRESS);
    expect(describedWithTakeOn("Track 1: #919.\n\nOwlery opened release 0.8.0 from these issues.  \n\n", [12, 5], "release/v0.8.0", PRESS)).toBe(`Track 1: #919.\n\nOwlery opened release 0.8.0 from these issues.\n\n${line(12)}\n\n${line(5)}`);
    expect(describedWithTakeOn(" \n", [12, 5], "release/v0.8.0", PRESS)).toBe(`${line(12)}\n\n${line(5)}`);
  });

  it("adds no line for an issue whose line the description holds, whatever day it names, and gives the description as it stands where it holds each", () => {
    const held = "Goals.\n\nOwlery took #12 on: handed over from release/v0.8.0 on 2026-12-01.\n";
    expect(describedWithTakeOn(held, [12], "release/v0.8.0", PRESS)).toBe(held);
    expect(describedWithTakeOn(held, [1, 12, 120], "release/v0.8.0", PRESS)).toBe(`${held.trimEnd()}\n\n${takeOnLine(1, "release/v0.8.0", PRESS)}\n\n${takeOnLine(120, "release/v0.8.0", PRESS)}`);
  });
});
