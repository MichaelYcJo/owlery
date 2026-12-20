// layer: logic
// What the dialog "Open a release" says and sends of the daemon's proposal
// (`src/renderer/view/release-proposal.ts`, issue #1677, `frame/design.md`
// A1 to A9): the press and its sentence before an ask, the ask a press sends
// and the state it leaves, a withdrawal, the fields an answer fills, a
// proposal the person changed, an ask that failed or whose connection
// closed, an answer nobody waits for, and the proposal the press that opens
// the release carries.
import { describe, expect, it } from "vitest";
import type { ListedIssue } from "../src/shared/protocol-github";
import type { ReleasePlan } from "../src/shared/protocol-release";
import type { ReleaseProposal } from "../src/shared/protocol-release-proposal";
import { type ReleaseDialog, OPENED, openingOf, toggled, earlier } from "../src/renderer/view/release";
import { NO_PROPOSAL, PROPOSAL_ASKING, PROPOSAL_CUT_SAYS, PROPOSAL_FIELDS, PROPOSAL_INTRO, PROPOSAL_OLDER_SAYS, PROPOSAL_OTHER_ISSUES, PROPOSE_LABEL, WITHDRAW_LABEL, askedIssues, asked, carried, connectionClosed, pickLine, picksChanged, proposalFailed, proposalSays, proposalTaken, proposePress, withdrawn } from "../src/renderer/view/release-proposal";

const REPO = "/work/project";
const PLAN: ReleasePlan = { type: "releasePlan", requestId: 3, version: "0.8.0", branch: "release/v0.8.0", milestoneTitle: "release: 0.8.0", remote: "origin", defaultBranch: "main", mergeOffered: true, branchStands: false, milestoneStands: false, setupCommand: "pnpm install", includes: true };
const issue = (number: number, title: string): ListedIssue => ({ number, title, url: `https://github.com/owner/project/issues/${String(number)}`, labels: [], assignees: [], updatedAt: "2026-12-14T00:00:00Z" });
/** The dialog with one milestone's three issues listed and picked in the order 12, 13, 14, nothing typed and nothing asked. */
const PICKED: ReleaseDialog = {
  ...OPENED,
  milestones: { state: "listed", entries: [{ number: 4, title: "Goal: releases", description: "", openIssues: 3, url: "https://github.com/owner/project/milestone/4" }], cut: false },
  shown: 4,
  issues: new Map([[4, { state: "listed", entries: [issue(12, "Ask"), issue(13, "Show"), issue(14, "Carry")], cut: false }]]),
  picks: [
    { number: 12, title: "Ask" },
    { number: 13, title: "Show" },
    { number: 14, title: "Carry" },
  ],
};
/** The daemon's answer to the ask of request 21: two tracks, 14 then 12 in the first and 13 in the second, and 14 moves the version. */
const ANSWER: ReleaseProposal = {
  type: "releaseProposal",
  requestId: 21,
  version: "0.9.0",
  versionGrounds: "A person sees a new dialog part",
  tracks: [
    {
      issues: [
        { number: 14, grounds: "It carries what 12 asks." },
        { number: 12, grounds: "  the ask\nitself " },
      ],
    },
    { issues: [{ number: 13, grounds: "" }] },
  ],
  versionMove: 14,
  lastTag: "v0.8.2",
  session: 5,
};
/** The four fields of `ANSWER` the press carries. */
const PROPOSED = { version: "0.9.0", versionGrounds: "A person sees a new dialog part", tracks: ANSWER.tracks, versionMove: 14 };
/** `PICKED` once the ask of request 21 runs. */
const ASKING = asked(PICKED, 21);
/** `ASKING` once the daemon answered it with `ANSWER`. */
const SHOWN = proposalTaken(ASKING, ANSWER) as ReleaseDialog;

describe("the press that asks, before any ask (A1)", () => {
  it("asks for the picks in their order, and is off with the sentence of what a proposal spends while nothing is picked", () => {
    expect(OPENED.proposal).toEqual(NO_PROPOSAL);
    expect(proposePress(OPENED)).toEqual({ label: PROPOSE_LABEL, off: true });
    expect(askedIssues(OPENED)).toBeNull();
    expect(proposePress(PICKED)).toEqual({ label: PROPOSE_LABEL, off: false });
    expect(askedIssues(PICKED)).toEqual([12, 13, 14]);
    expect(proposalSays(PICKED)).toEqual({ says: PROPOSAL_INTRO, refusal: false });
    expect(PROPOSAL_INTRO).toBe("A proposal is one session of Owlery's orchestrator on the account this repository's sessions run under, which reads the picked issues and proposes the release's number and their order.");
    expect([PROPOSE_LABEL, WITHDRAW_LABEL]).toEqual(["Propose the number and the order", "Withdraw the ask"]);
  });
});

describe("an ask and its withdrawal (A2, A3)", () => {
  it("runs the ask of its request, says that Owlery asks, offers the withdrawal, and changes no field", () => {
    expect(ASKING.proposal).toEqual({ asking: 21, shown: null, failed: null });
    expect(proposalSays(ASKING)).toEqual({ says: PROPOSAL_ASKING, refusal: false });
    expect(proposePress(ASKING)).toEqual({ label: WITHDRAW_LABEL, off: false });
    expect({ ...ASKING, proposal: NO_PROPOSAL }).toEqual(PICKED);
  });

  it("leaves the part as it stood before the ask at a withdrawal, a proposal shown before it kept, with no sentence of a failure, an earlier ask's among them", () => {
    expect(withdrawn(ASKING)).toEqual(PICKED);
    expect(proposalSays(withdrawn(ASKING))).toEqual({ says: PROPOSAL_INTRO, refusal: false });
    expect(withdrawn(asked(SHOWN, 22))).toEqual(SHOWN);
    const failed = proposalFailed(asked(PICKED, 22), { requestId: 22, message: "no gh" }) as ReleaseDialog;
    expect(withdrawn(asked(failed, 23))).toEqual(PICKED);
    expect(proposalSays(withdrawn(asked(failed, 23)))).toEqual({ says: PROPOSAL_INTRO, refusal: false });
    const failedAfterShown = proposalFailed(asked(SHOWN, 22), { requestId: 22, message: "no gh" }) as ReleaseDialog;
    expect(withdrawn(asked(failedAfterShown, 23))).toEqual(SHOWN);
  });

  it("withdraws the ask that runs where an issue is picked or let go, and withdraws nothing where none runs", () => {
    const letGo = picksChanged(ASKING, toggled(ASKING.picks, { number: 13, title: "Show" }));
    expect(letGo.withdraws).toBe(21);
    expect(letGo.dialog.proposal.asking).toBeNull();
    expect(letGo.dialog.picks.map((pick) => pick.number)).toEqual([12, 14]);
    expect(picksChanged(PICKED, toggled(PICKED.picks, { number: 15, title: "More" })).withdraws).toBeNull();
  });

  it("keeps the sentence of a failure where an issue is picked or let go while no ask runs, since that withdraws nothing", () => {
    const failed = proposalFailed(ASKING, { requestId: 21, message: "no gh" }) as ReleaseDialog;
    const more = picksChanged(failed, toggled(failed.picks, { number: 15, title: "More" }));
    expect(more.withdraws).toBeNull();
    expect(proposalSays(more.dialog)).toEqual({ says: "no gh", refusal: true });
  });
});

describe("a proposal shown (A4)", () => {
  it("fills the version, the picks by track, the issue that moves the version and the order's text, whatever they held, and offers an ask again", () => {
    const typed = asked({ ...PICKED, version: "1.0.0", order: "mine", versionMove: 13 }, 21);
    const taken = proposalTaken(typed, ANSWER) as ReleaseDialog;
    expect(taken.version).toBe("0.9.0");
    expect(taken.picks).toEqual([
      { number: 14, title: "Carry" },
      { number: 12, title: "Ask" },
      { number: 13, title: "Show" },
    ]);
    expect(taken.versionMove).toBe(14);
    expect(taken.order).toBe("Track 1: #14, #12. Track 2: #13.");
    expect(taken.proposal).toEqual({ asking: null, shown: { proposal: PROPOSED, lastTag: "v0.8.2" }, failed: null });
    expect(proposePress(taken)).toEqual({ label: PROPOSE_LABEL, off: false });
  });

  it("keeps a pick the proposal does not name after the ones it orders", () => {
    const more = asked({ ...PICKED, picks: [...PICKED.picks, { number: 15, title: "More" }] }, 21);
    expect((proposalTaken(more, ANSWER) as ReleaseDialog).picks.map((pick) => pick.number)).toEqual([14, 12, 13, 15]);
  });

  it("says the proposed number with its grounds and the last release's tag, or that none was tagged, and that the fields stay the person's", () => {
    expect(proposalSays(SHOWN)).toEqual({ says: `The orchestrator proposes 0.9.0, and the last release was tagged v0.8.2: A person sees a new dialog part. ${PROPOSAL_FIELDS}`, refusal: false });
    const untagged = proposalTaken(ASKING, { ...ANSWER, lastTag: null, versionGrounds: "First." }) as ReleaseDialog;
    expect(proposalSays(untagged).says).toBe(`The orchestrator proposes 0.9.0, and no release was tagged before it: First. ${PROPOSAL_FIELDS}`);
    expect(PROPOSAL_FIELDS).toBe("The fields hold the proposal, and each stays yours to change.");
  });

  it("gives each picked issue's row its track and its line of grounds, folded to one sentence", () => {
    expect([14, 12, 13].map((number) => pickLine(SHOWN, number))).toEqual(["Track 1: It carries what 12 asks.", "Track 1: the ask itself.", "Track 2: No grounds were given."]);
    expect(pickLine(PICKED, 12)).toBe("");
  });
});

describe("a proposal the person changed (A5)", () => {
  it("keeps the sentence and the rows where the person changes the version, the order of the picks, the issue that moves the version or the order's text", () => {
    const changed = { ...SHOWN, version: "1.0.0", picks: earlier(SHOWN.picks, 2), versionMove: 12, order: "Track 1: #12." };
    expect(proposalSays(changed)).toEqual(proposalSays(SHOWN));
    expect(pickLine(changed, 13)).toBe(pickLine(SHOWN, 13));
  });

  it("says that the proposal was made for other issues where an issue is picked that it does not name, or one it names let go, and the rows of the issues it names keep their line", () => {
    const more = picksChanged(SHOWN, toggled(SHOWN.picks, { number: 15, title: "More" })).dialog;
    expect(proposalSays(more).says).toBe(`${proposalSays(SHOWN).says} ${PROPOSAL_OTHER_ISSUES}`);
    expect([pickLine(more, 14), pickLine(more, 15)]).toEqual(["Track 1: It carries what 12 asks.", ""]);
    const fewer = picksChanged(SHOWN, toggled(SHOWN.picks, { number: 13, title: "Show" })).dialog;
    expect(proposalSays(fewer).says).toBe(`${proposalSays(SHOWN).says} ${PROPOSAL_OTHER_ISSUES}`);
    // As many picks as the proposal names, one of them another issue.
    const swapped = picksChanged(fewer, toggled(fewer.picks, { number: 15, title: "More" })).dialog;
    expect(proposalSays(swapped).says).toBe(`${proposalSays(SHOWN).says} ${PROPOSAL_OTHER_ISSUES}`);
    expect(PROPOSAL_OTHER_ISSUES).toBe("The proposal was made for other issues than the ones picked now.");
  });
});

describe("an ask that fails (A6, A7)", () => {
  it("says the daemon's sentence as a refusal in the sentence's place, keeps every field and a proposal shown before, and offers an ask again", () => {
    const failed = proposalFailed(asked(SHOWN, 22), { requestId: 22, message: "Owlery could not read issue #13, so it proposes nothing: gh failed." }) as ReleaseDialog;
    expect(proposalSays(failed)).toEqual({ says: "Owlery could not read issue #13, so it proposes nothing: gh failed.", refusal: true });
    expect({ ...failed, proposal: null }).toEqual({ ...SHOWN, proposal: null });
    expect(failed.proposal.shown).toEqual(SHOWN.proposal.shown);
    expect(proposePress(failed)).toEqual({ label: PROPOSE_LABEL, off: false });
    expect(pickLine(failed, 14)).toBe(pickLine(SHOWN, 14));
  });

  it("says the window's own sentence where the daemon does not know the ask", () => {
    const older = proposalFailed(ASKING, { requestId: 21, message: "unknown message type proposeRelease", unknown: true }) as ReleaseDialog;
    expect(proposalSays(older)).toEqual({ says: PROPOSAL_OLDER_SAYS, refusal: true });
    expect(PROPOSAL_OLDER_SAYS).toBe(`Owlery's background process is from an earlier build and proposes nothing. Choose "Restart Daemon…" from the menu to replace it.`);
  });

  it("clears the sentence of a failure once a later ask is answered", () => {
    const failed = proposalFailed(ASKING, { requestId: 21, message: "no gh" }) as ReleaseDialog;
    expect((proposalTaken(asked(failed, 22), { ...ANSWER, requestId: 22 }) as ReleaseDialog).proposal.failed).toBeNull();
  });

  it("stands as an ask that failed once the window's connection closed, and changes nothing where no ask runs", () => {
    expect(proposalSays(connectionClosed(ASKING))).toEqual({ says: PROPOSAL_CUT_SAYS, refusal: true });
    expect(connectionClosed(ASKING).proposal.asking).toBeNull();
    expect(connectionClosed(SHOWN)).toBe(SHOWN);
    expect(PROPOSAL_CUT_SAYS).toBe("The proposal did not arrive: the window's connection to Owlery's background process closed.");
  });
});

describe("an answer nobody waits for (A8)", () => {
  it("takes nothing from a proposal or a refusal of a request that is no ask that runs", () => {
    expect(proposalTaken(PICKED, ANSWER)).toBeNull();
    expect(proposalTaken(asked(PICKED, 22), ANSWER)).toBeNull();
    expect(proposalTaken(withdrawn(ASKING), ANSWER)).toBeNull();
    expect(proposalFailed(PICKED, { requestId: 21, message: "late" })).toBeNull();
    expect(proposalFailed(asked(PICKED, 22), { requestId: 21, message: "late" })).toBeNull();
    expect(proposalFailed(ASKING, { message: "no request" })).toBeNull();
  });
});

describe("the press that opens the release (A9)", () => {
  /** A dialog ready to open the release: its version typed with its plan answered. */
  const ready = (dialog: ReleaseDialog): ReleaseDialog => ({ ...dialog, version: dialog.version === "" ? "0.8.0" : dialog.version, plan: { version: dialog.version === "" ? "0.8.0" : dialog.version, answer: { ...PLAN, version: dialog.version === "" ? "0.8.0" : dialog.version } } });

  it("carries the proposal as it arrived, whatever the person changed since", () => {
    expect(openingOf(ready(SHOWN), REPO)).toMatchObject({ version: "0.9.0", proposal: PROPOSED });
    const changed = { ...SHOWN, version: "1.0.0", order: "mine", picks: earlier(SHOWN.picks, 1) };
    expect(openingOf(ready(changed), REPO)).toMatchObject({ version: "1.0.0", order: "mine", issues: [12, 14, 13], proposal: PROPOSED });
    const failedAfter = proposalFailed(asked(SHOWN, 22), { requestId: 22, message: "no gh" }) as ReleaseDialog;
    expect(carried(failedAfter.proposal)).toEqual({ proposal: PROPOSED });
  });

  it("carries no proposal where none is shown: never asked, withdrawn, or failed with none before", () => {
    for (const dialog of [PICKED, ASKING, withdrawn(ASKING), proposalFailed(ASKING, { requestId: 21, message: "no gh" }) as ReleaseDialog]) {
      const opening = openingOf(ready(dialog), REPO);
      expect(opening).not.toHaveProperty("proposal");
    }
  });
});
