// layer: logic
// What a release's opening writes of the daemon's proposal its press carried
// (`src/daemon/release-opening-proposal.ts`, issue #1677, `frame/design.md`
// A10, A12 and A13), and the order's text of a proposal's tracks
// (`src/shared/protocol-release-proposal.ts`, H3): whether a press's proposal
// reads, the proposal a release keeps, whether the order is the one proposed,
// and the sentences the paragraph of the milestone's description gains, each
// on values the case gives. The store's read of a kept proposal is in
// `releases.test.ts`, and the daemon's press that carries one in
// `daemon-releases.test.ts`.
import { describe, expect, it } from "vitest";
import { type OpeningInput, answersOf, inputRefusal, openingParagraph, paragraphLead } from "../src/daemon/release-opening";
import { orderAsProposed, proposalRead, proposalRefusal, proposalSentences } from "../src/daemon/release-opening-proposal";
import type { Release } from "../src/shared/protocol-release";
import { type Proposal, issuesByTrack, orderText } from "../src/shared/protocol-release-proposal";

/** The 2026-12-15 09:00 of the machine's own clock, the day the paragraph names. */
const PRESS = new Date(2026, 11, 15, 9).getTime();
const PROPOSAL: Proposal = {
  version: "0.8.0",
  versionGrounds: "Two features since 0.7.0",
  tracks: [{ issues: [{ number: 919, grounds: "The dialog comes first." }, { number: 917, grounds: "It stands on #919." }] }, { issues: [{ number: 147, grounds: "It stands alone." }] }],
  versionMove: 917,
};
const INPUT: OpeningInput = {
  version: "0.8.0",
  issues: [919, 917, 147],
  versionMove: 917,
  order: "Track 1: #919, #917. Track 2: #147.",
  route: { route: "whole", destination: "merge" },
  releaseMerge: "person",
  words: { workItemMerges: "Merge each into release/v0.8.0", releaseMerge: "I merge it and tag it" },
  proposal: PROPOSAL,
};
/** The release a press of `INPUT` keeps once its branch was cut: everything as proposed. */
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
  proposal: PROPOSAL,
  numberTaken: null,
};

describe("the order's text of a proposal's tracks (H3)", () => {
  it("writes each track counted from 1 with its issues in their order, joined by a space, and lists the issues track by track", () => {
    expect(orderText([{ issues: [{ number: 12, grounds: "" }, { number: 14, grounds: "" }] }, { issues: [{ number: 13, grounds: "" }] }])).toBe("Track 1: #12, #14. Track 2: #13.");
    expect(orderText(PROPOSAL.tracks)).toBe(INPUT.order);
    expect(issuesByTrack(PROPOSAL.tracks)).toEqual([919, 917, 147]);
  });
});

describe("the proposal a press carries", () => {
  it("takes a press with no proposal, a null one and one of H1's form, and reads a kept one with the fields of H1 alone (A10, A13)", () => {
    expect([proposalRefusal(undefined), proposalRefusal(null), proposalRefusal(PROPOSAL)]).toEqual([null, null, null]);
    expect(inputRefusal({ ...INPUT, proposal: undefined }, [], "main")).toBeNull();
    expect(proposalRead({ ...PROPOSAL, lastTag: "v0.7.0", tracks: [{ issues: [{ number: 919, grounds: "First.", track: 1 }], kind: "track" }] })).toEqual({ ...PROPOSAL, tracks: [{ issues: [{ number: 919, grounds: "First." }] }] });
  });

  it("refuses with one sentence, and reads as none, a proposal that is no object, a number or grounds that are no text, tracks that are no list, a track with no list of issues, an issue that is no whole number from 1 and a version's move that is no such number (A10, A13)", () => {
    const says = (why: string): string => `The proposal the press carries does not read, since ${why}: ask for the proposal again`;
    const refused: [unknown, string][] = [
      ["0.8.0", says("it is no object")],
      [[PROPOSAL], says("it is no object")],
      [{ ...PROPOSAL, version: 8 }, says("its number is no text")],
      [{ ...PROPOSAL, versionGrounds: null }, says("the grounds of its number are no text")],
      [{ ...PROPOSAL, tracks: "Track 1: #919." }, says("its tracks are no list")],
      [{ ...PROPOSAL, tracks: { issues: [] } }, says("its tracks are no list")],
      [{ ...PROPOSAL, tracks: [...PROPOSAL.tracks, { issues: "#5" }] }, says("track 3 holds no list of issues")],
      [{ ...PROPOSAL, tracks: [...PROPOSAL.tracks, [5]] }, says("track 3 holds no list of issues")],
      [{ ...PROPOSAL, tracks: [{ issues: [{ number: 0, grounds: "" }] }] }, says("0 in track 1 is no issue's number: an issue is named by a whole number from 1")],
      [{ ...PROPOSAL, tracks: [{ issues: [{ number: "919", grounds: "" }] }] }, says('"919" in track 1 is no issue\'s number: an issue is named by a whole number from 1')],
      [{ ...PROPOSAL, tracks: [{ issues: [919] }] }, says("nothing in track 1 is no issue's number: an issue is named by a whole number from 1")],
      [{ ...PROPOSAL, tracks: [{ issues: [{ number: 919 }] }] }, says("the grounds of #919 in track 1 are no text")],
      [{ ...PROPOSAL, versionMove: 1.5 }, says("the issue it names for the version's move, 1.5, is no issue's number: an issue is named by a whole number from 1")],
      [{ ...PROPOSAL, versionMove: undefined }, says("the issue it names for the version's move, nothing, is no issue's number: an issue is named by a whole number from 1")],
    ];
    expect(refused.map(([value]) => proposalRefusal(value))).toEqual(refused.map(([, sentence]) => sentence));
    expect(refused.map(([value]) => proposalRead(value))).toEqual(refused.map(() => null));
    expect(inputRefusal({ ...INPUT, proposal: { ...PROPOSAL, version: 8 } } as unknown as OpeningInput, [], "main")).toBe(says("its number is no text"));
  });
});

describe("the paragraph of a release that keeps a proposal (A12)", () => {
  it("reads the order as proposed exactly where the issues are the proposal's track by track and the order's text is H3's", () => {
    expect(orderAsProposed(RELEASE, PROPOSAL)).toBe(true);
    expect(orderAsProposed({ ...RELEASE, issues: [917, 919, 147] }, PROPOSAL)).toBe(false);
    expect(orderAsProposed({ ...RELEASE, issues: [919, 917] }, PROPOSAL)).toBe(false);
    expect(orderAsProposed({ ...RELEASE, issues: [919, 917, 147, 5] }, PROPOSAL)).toBe(false);
    expect(orderAsProposed({ ...RELEASE, order: "Track 1: #919, #917, #147." }, PROPOSAL)).toBe(false);
  });

  it("gives the number with its grounds, the tracks with each issue's grounds and the version's move, each as the release takes it, after the version's move and before the route", () => {
    expect(proposalSentences(RELEASE)).toEqual([
      "Owlery's orchestrator proposed the number 0.8.0: Two features since 0.7.0.",
      "The release takes the proposed number.",
      "It proposed the tracks in this order: Track 1: #919, #917. Track 2: #147.",
      "#919, in track 1: The dialog comes first.",
      "#917, in track 1: It stands on #919.",
      "#147, in track 2: It stands alone.",
      "The issues run in the order proposed.",
      "It proposed #917 for the version's move, and the release names that issue.",
    ]);
    expect(openingParagraph(RELEASE)).toBe(
      [
        "Owlery opened release 0.8.0 from these issues.",
        "On 2026-12-15 the branch release/v0.8.0 was cut from main at 7914d1658.",
        "The number 0.8.0 is the one the release is planned to take: it names the milestone alone, and the release takes its number at its close.",
        "The issues run in this order: #919, #917, #147.",
        "The pull request of #917 is the release's first, and moves the version in each file the key `Version files` of `agentory/config.json` names at the release branch to the marker `<X>.<Y>.<Z+1>-next`, where `v<X>.<Y>.<Z>` is the newest release tag on the remote, or as the repository's documents give the move where the key names no file.",
        ...proposalSentences(RELEASE),
        "Route: Whole Owl Chain, Merge into release/v0.8.0.",
        'The merge of each cleared work item into release/v0.8.0: "Merge each into release/v0.8.0".',
        'Who merges the release into main and tags it: "I merge it and tag it".',
      ].join(" "),
    );
  });

  it("says what the person gave in place of the number, the order and the version's move, writes the person's order in the sentence of the issues' order, and says grounds a proposal gave none of", () => {
    const changed: Release = { ...RELEASE, version: "0.9.0", branch: "release/v0.9.0", issues: [147, 919, 917], order: "Track 1: #147, #919, #917.", versionMove: 919, proposal: { ...PROPOSAL, versionGrounds: " \n", tracks: [{ issues: [{ number: 919, grounds: "Line one\nline two!" }] }, ...PROPOSAL.tracks.slice(1)] } };
    expect(proposalSentences(changed)).toEqual([
      "Owlery's orchestrator proposed the number 0.8.0: no grounds were given.",
      "The person gave 0.9.0 in its place.",
      "It proposed the tracks in this order: Track 1: #919. Track 2: #147.",
      "#919, in track 1: Line one line two!",
      "#147, in track 2: It stands alone.",
      "The order of the issues is the person's, not the one proposed.",
      "It proposed #917 for the version's move, and the person named #919 in its place.",
    ]);
    expect(openingParagraph(changed)).toContain("The issues run in this order: #147, #919, #917. The pull request of #919 is the release's first, and moves the version in each file the key `Version files` of `agentory/config.json` names at the release branch to the marker `<X>.<Y>.<Z+1>-next`, where `v<X>.<Y>.<Z>` is the newest release tag on the remote, or as the repository's documents give the move where the key names no file. Owlery's orchestrator proposed the number 0.8.0");
  });

  it("is the paragraph of a release with no proposal, character for character, for a release that keeps none, and keeps its opening sentence", () => {
    const none: Release = { ...RELEASE, proposal: null };
    expect(proposalSentences(none)).toEqual([]);
    expect(openingParagraph(none)).toBe(openingParagraph(RELEASE).replace(` ${proposalSentences(RELEASE).join(" ")}`, ""));
    expect(openingParagraph(RELEASE).startsWith(paragraphLead("0.8.0"))).toBe(true);
  });
});
