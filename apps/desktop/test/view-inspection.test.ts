// layer: logic
import { describe, expect, it } from "vitest";
import { asCode } from "../src/shared/code-span";
import { backKey, backShown, codeParts,DIRECT_ROUTE_LINE, hasBack, markedBy, noStageSays, opensToBack, recordCutSays, REVIEW_ROUTE_LINE, stageFacts, untakenSays } from "../src/renderer/view/inspection";
import { DIRECT_LINE, inspectionShown, REVIEWED_LINE } from "../src/renderer/view/inspection-words";
import { inboxGroups, inboxLine, workItemEntries } from "../src/renderer/view/line";
import { lapseNotifications } from "../src/renderer/view/notifications";
import { composeBack, type StageLine } from "../src/shared/inspection-sheet";
import type { BackRecords } from "../src/shared/protocol-back-records";
import type { Chain, ChainStage, Inspection, Recorded } from "../src/shared/protocol-chain";
import type { Question } from "../src/shared/protocol-decisions";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { KINDS, LOGIN, SEARCH, session, lineAge, secondRow } from "./view-fixtures";

describe("the inspection a work item's head holds", () => {
  const COMMIT = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
  const HOLDS: Inspection = { state: "cleared", commit: COMMIT, why: null };
  const LAPSED: Inspection = { state: "lapsed", commit: COMMIT, why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." };
  const CLEARED: WorkItem = { ...LOGIN, inspection: HOLDS };
  const LAPSED_ITEM: WorkItem = { ...LOGIN, inspection: LAPSED };

  it("gives the inspection's place its state and its words: none and No inspection yet where the head holds no inspection, where the daemon read none and for a daemon of an earlier build, the cleared commit in short where the inspection holds, and the same commit after Inspection lapsed where a later commit lapsed it", () => {
    expect(inspectionShown(null)).toEqual({ state: "none", words: "No inspection yet", why: "" });
    expect(inspectionShown(undefined)).toEqual({ state: "none", words: "No inspection yet", why: "" });
    expect(inspectionShown(HOLDS)).toEqual({ state: "cleared", words: "Cleared at 3f2a9c1", why: "" });
    expect(inspectionShown(LAPSED)).toEqual({ state: "lapsed", words: "Inspection lapsed, cleared at 3f2a9c1", why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." });
    // A commit the repository does not hold is shown as the block writes it, cut to seven characters as any other.
    expect(inspectionShown({ ...LAPSED, commit: "abc" }).words).toBe("Inspection lapsed, cleared at abc");
    // The sentence under the head of the view's foot is a lapsed inspection's alone, and a lapsed inspection the daemon sent no sentence for says none.
    expect(inspectionShown({ ...HOLDS, why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." }).why).toBe("");
    expect(inspectionShown({ ...LAPSED, why: null }).why).toBe("");
  });

  it("says, for a work item that holds no inspection and whose route takes none, the review alone or direct, that the route takes no inspection, the review's words or the look's once the head owes the step reviewed, and nothing for a route that takes one, for no route and where an inspection stands (#442)", () => {
    const judged = { day: "2026-11-29", read: "c".repeat(40), by: "orchestrator" as const, grounds: "Done is the person's eye." };
    const on = (route: WorkItem["route"], more: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, inspection: null, route, ...more });
    expect(REVIEW_ROUTE_LINE).toBe("Review only: the route takes no inspection");
    expect(DIRECT_ROUTE_LINE).toBe("Direct: the route takes no inspection");
    // Every route the work item can carry, before the head owes the step reviewed.
    expect([
      untakenSays(on({ route: "whole", destination: "pull-request" })),
      untakenSays(on({ route: "left", destination: "pull-request" })),
      untakenSays(on({ route: "inspection", destination: "pull-request" })),
      untakenSays(on({ route: "review", destination: "stop" })),
      untakenSays(on({ route: "direct", destination: null })),
      untakenSays(on({ route: "direct", destination: "pull-request", left: { judged } })),
      untakenSays(on({ route: "direct", destination: "pull-request" })),
      untakenSays(on({ route: "whole", destination: "pull-request", left: { judged: null } })),
      untakenSays(on(null)),
      untakenSays({ ...LOGIN, inspection: null }),
    ]).toEqual([null, null, null, REVIEW_ROUTE_LINE, DIRECT_ROUTE_LINE, DIRECT_ROUTE_LINE, DIRECT_ROUTE_LINE, null, null, null]);
    // Once the head owes the step reviewed, the words a line's second row says.
    const reviewed = { reviewed: "c".repeat(40) };
    expect([untakenSays(on({ route: "review", destination: "stop" }, reviewed)), untakenSays(on({ route: "direct", destination: "pull-request", left: { judged } }, reviewed))]).toEqual([REVIEWED_LINE, DIRECT_LINE]);
    // An inspection that stands says itself, under a route edited to the review alone after it cleared, and an inspection the daemon has not read holds none.
    expect([untakenSays(on({ route: "review", destination: "stop" }, { inspection: HOLDS })), untakenSays(on({ route: "direct", destination: "pull-request", left: { judged } }, { ...reviewed, inspection: LAPSED }))]).toEqual([null, null]);
    const { inspection: _inspection, ...unread } = on({ route: "review", destination: "stop" });
    expect(untakenSays(unread as WorkItem)).toBe(REVIEW_ROUTE_LINE);
  });

  it("gives the inspection's place the state untaken and the route's words where the work item holds no inspection and the words of a route that takes none are given, and the inspection's state and words otherwise (#442)", () => {
    expect(inspectionShown(null, REVIEW_ROUTE_LINE)).toEqual({ state: "untaken", words: REVIEW_ROUTE_LINE, why: "" });
    expect(inspectionShown(undefined, DIRECT_ROUTE_LINE)).toEqual({ state: "untaken", words: DIRECT_ROUTE_LINE, why: "" });
    expect(inspectionShown(null, null)).toEqual({ state: "none", words: "No inspection yet", why: "" });
    expect(inspectionShown(HOLDS, REVIEW_ROUTE_LINE)).toEqual(inspectionShown(HOLDS));
    expect(inspectionShown(LAPSED, REVIEW_ROUTE_LINE)).toEqual(inspectionShown(LAPSED));
  });

  it("gives the line of a work item whose inspection is lapsed the state lapsed, saying Inspection lapsed in its second row with no age, where nothing says more, and leaves the line to a park, a running or stopped chain and a pane that works or waits", () => {
    expect(inboxLine(LAPSED_ITEM, [], KINDS).state).toBe("lapsed");
    expect(secondRow(LAPSED_ITEM, undefined, false)).toEqual({ says: "inspection", text: "Inspection lapsed" });
    // A finished pane and a chain that rests say no more than the inspection, and the daemon stores no time the inspection lapsed at, so the line says no age.
    const finished = session(2, { state: "finished", stateSince: 40, stateText: "The form is done." });
    const rests = { ...LAPSED_ITEM, chain: { state: "rested", says: "Pull request #12 is open.", since: 5, stages: [] } satisfies Chain };
    expect(inboxLine(rests, [finished], KINDS).state).toBe("lapsed");
    expect(secondRow(rests, finished, false)).toEqual({ says: "inspection", text: "Inspection lapsed" });
    expect(lineAge(rests, finished)).toBeNull();
    expect(lineAge(LAPSED_ITEM, undefined)).toBeNull();
    const entries = workItemEntries([LAPSED_ITEM, SEARCH], [], KINDS);
    expect(inboxGroups(entries).map((group) => [group.heading, group.entries.map((entry) => entry.workItem.id)])).toEqual([["Inspection lapsed", [1]], ["Asleep", [2]]]);
    // What says more than the inspection keeps the line.
    const working = session(2, { state: "working", stateSince: 50, stateText: "Running the tests" });
    const waiting = session(2, { state: "waiting", stateSince: 60, stateText: "May I run the tests?" });
    expect([inboxLine(LAPSED_ITEM, [working], KINDS).state, secondRow(LAPSED_ITEM, working, false), lineAge(LAPSED_ITEM, working)]).toEqual(["working", { says: "state", text: "Running the tests" }, 50]);
    expect([inboxLine(LAPSED_ITEM, [waiting], KINDS).state, secondRow(LAPSED_ITEM, waiting, false), lineAge(LAPSED_ITEM, waiting)]).toEqual(["waiting", { says: "state", text: "May I run the tests?" }, 60]);
    const stage: ChainStage = { kind: "round", round: 2, state: "working", failure: null, startedAt: 70, endedAt: null, headlessId: 3, refusals: 0, gate: null };
    const running = { ...LAPSED_ITEM, chain: { state: "running", says: "Review round 2 is running.", since: 70, stages: [stage] } satisfies Chain };
    expect([inboxLine(running, [], KINDS).state, secondRow(running, undefined, false), lineAge(running, undefined)]).toEqual(["working", { says: "stage", text: "Proofer, round 2" }, 70]);
    const stopped = { ...LAPSED_ITEM, chain: { state: "stopped", says: "Review round 2 failed: the session ended.", since: 80, stages: [{ ...stage, state: "failed" }] } satisfies Chain };
    expect([inboxLine(stopped, [], KINDS).state, secondRow(stopped, undefined, false), lineAge(stopped, undefined)]).toEqual(["waiting", { says: "chain", text: "Review round 2 failed: the session ended." }, 80]);
    const asked: Question = { id: 1, asks: "Which base?", grounds: "None names it.", by: "inspector", options: [], default: null, answer: null, since: 90 };
    expect([inboxLine({ ...LAPSED_ITEM, questions: [asked] }, [], KINDS).state, secondRow({ ...LAPSED_ITEM, questions: [asked] }, undefined, false).says, lineAge({ ...LAPSED_ITEM, questions: [asked] }, undefined)]).toEqual(["waiting", "question", 90]);
    // A search shows the branch, as it does on every line.
    expect(secondRow(LAPSED_ITEM, undefined, true)).toEqual({ says: "branch", text: LOGIN.branch });
  });

  it("gives the line of a work item whose inspection holds and that holds no pull request the state cleared, saying Cleared in its second row with no age, where nothing says more, and says nothing of an inspection the daemon read none of", () => {
    expect(inboxLine(CLEARED, [], KINDS).state).toBe("cleared");
    expect(secondRow(CLEARED, undefined, false)).toEqual({ says: "inspection", text: "Cleared" });
    const finished = session(2, { state: "finished", stateSince: 40, stateText: "The form is done." });
    expect([inboxLine(CLEARED, [finished], KINDS).state, secondRow(CLEARED, finished, false), lineAge(CLEARED, finished)]).toEqual(["cleared", { says: "inspection", text: "Cleared" }, null]);
    const working = session(2, { state: "working", stateSince: 50, stateText: "Running the tests" });
    expect([inboxLine(CLEARED, [working], KINDS).state, secondRow(CLEARED, working, false)]).toEqual(["working", { says: "state", text: "Running the tests" }]);
    // No inspection, and a daemon of an earlier build, which sends none, leave the line as it was.
    const { inspection: _, ...earlier } = CLEARED;
    for (const workItem of [{ ...LOGIN, inspection: null }, earlier as WorkItem]) expect([inboxLine(workItem, [finished], KINDS).state, secondRow(workItem, finished, false), lineAge(workItem, finished)]).toEqual(["finished", { says: "state", text: "The form is done." }, 40]);
  });

  it("notifies of an inspection that lapsed since the window's lists were held, cleared then and lapsed now, titled with the work item's title and saying Inspection lapsed, and of none that was lapsed already, had no inspection, is muted or whose view is in front", () => {
    const told = { workItemId: 1, title: "Fix the login bug", body: "Inspection lapsed" };
    expect(lapseNotifications([CLEARED, SEARCH], [LAPSED_ITEM, SEARCH], undefined)).toEqual([told]);
    expect(lapseNotifications([CLEARED, { ...SEARCH, inspection: HOLDS }], [LAPSED_ITEM, { ...SEARCH, inspection: LAPSED }], undefined)).toEqual([told, { workItemId: 2, title: "Speed up search", body: "Inspection lapsed" }]);
    expect(lapseNotifications([CLEARED, { ...SEARCH, inspection: HOLDS }], [LAPSED_ITEM, { ...SEARCH, inspection: LAPSED }], 2)).toEqual([told]);
    // Lapsed in both lists, and lapsed where the window held no inspection, as at its start.
    expect(lapseNotifications([LAPSED_ITEM], [LAPSED_ITEM], undefined)).toEqual([]);
    expect(lapseNotifications([{ ...LOGIN, inspection: null }], [LAPSED_ITEM], undefined)).toEqual([]);
    expect(lapseNotifications([LOGIN], [LAPSED_ITEM], undefined)).toEqual([]);
    expect(lapseNotifications([], [LAPSED_ITEM], undefined)).toEqual([]);
    expect(lapseNotifications([CLEARED], [{ ...LAPSED_ITEM, muted: true }], undefined)).toEqual([]);
    expect(lapseNotifications([CLEARED], [LAPSED_ITEM], 1)).toEqual([]);
    // An inspection that still holds, or that the head no longer holds at all, tells nothing.
    expect(lapseNotifications([CLEARED], [CLEARED], undefined)).toEqual([]);
    expect(lapseNotifications([CLEARED], [{ ...LOGIN, inspection: null }], undefined)).toEqual([]);
    expect(lapseNotifications([LAPSED_ITEM], [CLEARED], undefined)).toEqual([]);
  });
});

describe("the inspection sheet in a work item's view", () => {
  const COMMIT = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
  const HOLDS: Inspection = { state: "cleared", commit: COMMIT, why: null };
  const LAPSED: Inspection = { state: "lapsed", commit: COMMIT, why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." };
  const ROUNDS: Recorded = { framed: false, rounds: 1, gate: null, verdict: null };
  const RESTS: Chain = { state: "rested", says: "The chain rests.", since: 5, stages: [] };
  const RECORDS: BackRecords = { head: COMMIT, record: null, lapsedBy: null, rounds: [], refusals: [], unreadRefusals: 0, left: [] };
  const ENTRY: LedgerEntry = { workItemId: 1, repo: "/r/project", branch: "owlery/fix-the-login-bug", stage: null, chain: null, startedAt: 0, endedAt: 60_000, state: "finished", stopped: null, usage: { costUsd: 0.12, converted: true, models: [] } };

  it("gives the strip the back's tab where the work item's inspection is an inspection, cleared or lapsed, where its records count a round, or where the daemon sent its chain, and none where its inspection is null or was not sent and nothing else holds", () => {
    expect(hasBack({ ...LOGIN, inspection: HOLDS })).toBe(true);
    expect(hasBack({ ...LOGIN, inspection: LAPSED })).toBe(true);
    expect(hasBack({ ...LOGIN, recorded: ROUNDS })).toBe(true);
    expect(hasBack({ ...LOGIN, chain: RESTS })).toBe(true);
    // A null inspection and one the daemon sent none of are read alike, and records that count no round hold no back.
    expect(hasBack(LOGIN)).toBe(false);
    expect(hasBack({ ...LOGIN, inspection: null })).toBe(false);
    expect(hasBack({ ...LOGIN, inspection: null, recorded: { ...ROUNDS, rounds: 0 } })).toBe(false);
  });

  it("gives the strip the back's tab where the records hold a frame alone, a gate's run alone or a verdict alone (#425)", () => {
    const NONE: Recorded = { ...ROUNDS, rounds: 0 };
    expect(hasBack({ ...LOGIN, inspection: null, recorded: { ...NONE, framed: true } })).toBe(true);
    expect(hasBack({ ...LOGIN, inspection: null, recorded: { ...NONE, gate: COMMIT } })).toBe(true);
    expect(hasBack({ ...LOGIN, inspection: null, recorded: { ...NONE, verdict: { is: "withheld", commit: COMMIT, says: "A question." } } })).toBe(true);
  });

  it("gives the strip the back's tab where a place of the approval line has started and the records and the chain hold nothing of it, as the crafter's commits alone or a pane's stage at work, so every place a press can reach has a sheet to open, which says the role has no stage there (#425)", () => {
    const NONE: Recorded = { ...ROUNDS, rounds: 0 };
    expect(hasBack({ ...LOGIN, inspection: null, recorded: NONE, newCommits: 1 })).toBe(true);
    expect(hasBack({ ...LOGIN, inspection: null, recorded: NONE, paneStage: { kind: "round", round: 1, since: 5 } })).toBe(true);
  });

  /** A stage's line of the sheet: round 1, which the ledger names, but for the fields given. */
  const line = (fields: Partial<StageLine>): StageLine => ({ name: "Round 1", model: null, ended: null, failed: false, time: "4 min", tokens: null, cost: "none", limitUsed: null, kind: "round", round: 1, read: COMMIT, session: null, given: null, record: [], outside: false, ...fields });

  it("marks the lines of a picked role's kinds by the place each kind marks, the gate's and the inspection's for the inspector, a build's and a fix pass's for the crafter, and none of the orchestrator's (#425)", () => {
    expect((["frame", "build", "round", "fix-pass", "gate", "inspection"] as const).map((kind) => [kind, markedBy(kind, "framer"), markedBy(kind, "crafter"), markedBy(kind, "proofer"), markedBy(kind, "inspector")])).toEqual([
      ["frame", true, false, false, false],
      ["build", false, true, false, false],
      ["round", false, false, true, false],
      ["fix-pass", false, true, false, false],
      ["gate", false, false, false, true],
      ["inspection", false, false, false, true],
    ]);
    expect((["route", "judgment", "ruling", "pull-request"] as const).flatMap((kind) => (["framer", "crafter", "proofer", "inspector"] as const).filter((role) => markedBy(kind, role)))).toEqual([]);
    expect(markedBy("round", null)).toBe(false);
  });

  it("says, in a stage line's second row, the commit it read, its session under its account, what it was given and never its model, which has its own column and the record it left, each left out where it is null, and no commit read on a round's own line, whose part's title names it (#425)", () => {
    const session = { id: "s-7f3", account: "Work" };
    const given = { agent: "agents/proofer.md", documents: ["skills/code-review/SKILL.md"] };
    expect(stageFacts(line({ session, given, record: ["trail/rounds/round-1.md"] }))).toEqual(["Session `s-7f3` under Work.", "Given `agents/proofer.md` and `skills/code-review/SKILL.md`.", "Record `trail/rounds/round-1.md`."]);
    // A frame stage names the commit its session started on, and the frame's files as a sentence joins them; one with no account leaves " under …" out, and a line that names a model says the same sentence, since the model stands in its column.
    expect(stageFacts(line({ name: "Framer", kind: "frame", round: 0, session, given: { agent: "agents/framer.md", documents: [] }, record: ["frame/design.md", "frame/plan.md", "frame/questions.md"] }))).toEqual([
      "Read `3f2a9c1`.",
      "Session `s-7f3` under Work.",
      "Given `agents/framer.md`.",
      "Records `frame/design.md`, `frame/plan.md` and `frame/questions.md`.",
    ]);
    expect(stageFacts(line({ kind: "fix-pass", model: "claude-sonnet-4-5", session: { id: "s-1", account: null } }))).toEqual(["Read `3f2a9c1`.", "Session `s-1`."]);
    expect(stageFacts(line({ kind: "gate", read: null }))).toEqual([]);
    // A stage the records alone name says it ran outside the daemon, after the commit it read and its records.
    expect(stageFacts(line({ kind: "inspection", round: 0, time: null, cost: null, record: ["inspection.md"], outside: true }))).toEqual(["Read `3f2a9c1`.", "Record `inspection.md`.", "Ran outside Owlery's daemon, which read no session and no cost of it."]);
  });

  it("says in a stage line's second row what its models used, after its session and before what it was given, each count whole with a comma at each thousand and `none` for a count no model reported, and no such sentence where the stage reported no usage (#1408, H1)", () => {
    const session = { id: "s-7f3", account: "Work" };
    const given = { agent: "agents/proofer.md", documents: [] };
    const tokens = { input: "12,300", output: "2,100", cacheRead: "48,000", cacheWritten: "9,200" };
    expect(stageFacts(line({ session, given, tokens }))).toEqual(["Session `s-7f3` under Work.", "Tokens 12,300 in and 2,100 out, cache 48,000 read and 9,200 written.", "Given `agents/proofer.md`."]);
    expect(stageFacts(line({ tokens: { ...tokens, cacheRead: "none", cacheWritten: "none" } }))).toEqual(["Tokens 12,300 in and 2,100 out, cache none read and none written."]);
    expect(stageFacts(line({ tokens: null }))).toEqual([]);
  });

  it("says after a record's text that the daemon cut how many characters of it the window shows (#425)", () => {
    expect(recordCutSays("x".repeat(262_144))).toBe("Owlery shows the first 262,144 characters of this record.");
    expect(recordCutSays("abc")).toBe("Owlery shows the first 3 characters of this record.");
  });

  it("says at the sheet's head, where a picked role has no stage on it, that the records at the head commit hold none, and nothing where one of its lines or, for the proofer, a round's part stands (#425)", () => {
    const left: BackRecords["left"] = [
      { kind: "round", round: 1, paths: ["trail/rounds/round-1.md"], read: COMMIT },
      { kind: "gate", round: null, paths: ["trail/gate.md"], read: COMMIT },
    ];
    const back = composeBack({ ...RECORDS, left, rounds: [{ round: 1, target: COMMIT, findings: [], confirms: [], unread: 0 }] }, [], 0);
    expect(noStageSays(back, COMMIT, "crafter")).toBe("The records at `3f2a9c1` hold no stage of the crafter's.");
    expect(noStageSays(back, COMMIT, "framer")).toBe("The records at `3f2a9c1` hold no stage of the framer's.");
    expect(noStageSays(back, COMMIT, "proofer")).toBeNull();
    expect(noStageSays(back, COMMIT, "inspector")).toBeNull();
    // A round's part counts for the proofer even where no line stands in it.
    expect(noStageSays({ ...back, rounds: back.rounds.map((round) => ({ ...round, stages: [] })) }, COMMIT, "proofer")).toBeNull();
    expect(noStageSays({ ...back, rounds: [] }, COMMIT, "proofer")).toBe("The records at `3f2a9c1` hold no stage of the proofer's.");
  });

  it("opens a view entered with no pane to the back where the work item's inspection is an inspection, cleared or lapsed, and to a pane where one is given or where no inspection is held", () => {
    expect(opensToBack({ ...LOGIN, inspection: HOLDS }, undefined)).toBe(true);
    expect(opensToBack({ ...LOGIN, inspection: LAPSED }, undefined)).toBe(true);
    // A pane given, as from a session's notification, is the one in front.
    expect(opensToBack({ ...LOGIN, inspection: HOLDS }, 3)).toBe(false);
    // Rounds and a chain give the strip the back's tab, and the view still opens to a pane.
    expect(opensToBack({ ...LOGIN, inspection: null, recorded: ROUNDS, chain: RESTS }, undefined)).toBe(false);
    expect(opensToBack(LOGIN, undefined)).toBe(false);
    expect(opensToBack(undefined, undefined)).toBe(false);
  });

  it("asks for the back again where the work item's inspection, its records or its chain differ from the ones it asked at, an inspection read where none was sent among them, and not where another field differs", () => {
    const asked = backKey({ ...LOGIN, recorded: ROUNDS, chain: RESTS });
    expect(backKey({ ...LOGIN, recorded: ROUNDS, chain: RESTS, title: "Fix the login", newCommits: 4 })).toBe(asked);
    expect(backKey({ ...LOGIN, recorded: ROUNDS, chain: RESTS, inspection: null })).not.toBe(asked);
    expect(backKey({ ...LOGIN, recorded: ROUNDS, chain: RESTS, inspection: HOLDS })).not.toBe(backKey({ ...LOGIN, recorded: ROUNDS, chain: RESTS, inspection: LAPSED }));
    expect(backKey({ ...LOGIN, recorded: { ...ROUNDS, rounds: 2 }, chain: RESTS })).not.toBe(asked);
    expect(backKey({ ...LOGIN, recorded: ROUNDS, chain: { ...RESTS, state: "running" } })).not.toBe(asked);
  });

  it("parts a text of the back into its words and its code, the words between two backticks being code, and leaves a backtick with no partner as it stands", () => {
    expect(codeParts("Fixed in `86cb04d`")).toEqual([
      { text: "Fixed in ", code: false },
      { text: "86cb04d", code: true },
    ]);
    expect(codeParts("`a.ts:3` and `b.ts`.")).toEqual([
      { text: "a.ts:3", code: true },
      { text: " and ", code: false },
      { text: "b.ts", code: true },
      { text: ".", code: false },
    ]);
    expect(codeParts("Open")).toEqual([{ text: "Open", code: false }]);
    expect(codeParts("a ` b")).toEqual([{ text: "a ` b", code: false }]);
    expect(codeParts("")).toEqual([]);
  });

  it("reads a fence of two or three backticks up to the next run of as many, so a backtick inside shows as written, takes one space off each end where both ends hold one, and leaves a run no run of its length closes as written (#1699's C1)", () => {
    expect(codeParts("kept: ``take `0.9.0` now``.")).toEqual([
      { text: "kept: ", code: false },
      { text: "take `0.9.0` now", code: true },
      { text: ".", code: false },
    ]);
    expect(codeParts("``` a `` b ``` and `c`")).toEqual([
      { text: "a `` b", code: true },
      { text: " and ", code: false },
      { text: "c", code: true },
    ]);
    expect(codeParts("`` `x` ``")).toEqual([{ text: "`x`", code: true }]);
    expect(codeParts("`  `")).toEqual([{ text: "  ", code: true }]);
    expect(codeParts("`` `x")).toEqual([{ text: "`` `x", code: false }]);
    expect(codeParts("(``x``)")).toEqual([
      { text: "(", code: false },
      { text: "x", code: true },
      { text: ")", code: false },
    ]);
    expect(codeParts("a `` b `c` d")).toEqual([
      { text: "a `` b ", code: false },
      { text: "c", code: true },
      { text: " d", code: false },
    ]);
  });

  it("writes a text as one code span that the reader reads back whole, a backtick at either end and a space at both among them (#1699's R1)", () => {
    for (const text of ["two features merged", "`feat!:` broke the protocol", "ends with `", " both ends ", "a ``` b"]) expect(codeParts(asCode(text))).toEqual([{ text, code: true }]);
    expect(asCode("two")).toBe("`two`");
    expect(asCode("a ` b")).toBe("``a ` b``");
  });

  it("shows Reading the records. in the back's place until the records and the ledger have both answered, the refusal where either was refused, and the back composed from both", () => {
    expect(backShown({ records: null, ledger: null, refusal: null })).toBe("Reading the records.");
    expect(backShown({ records: RECORDS, ledger: null, refusal: null })).toBe("Reading the records.");
    expect(backShown({ records: null, ledger: { entries: [ENTRY], unread: 0 }, refusal: null })).toBe("Reading the records.");
    expect(backShown({ records: RECORDS, ledger: null, refusal: "no work item 1" })).toBe("no work item 1");
    expect(backShown({ records: RECORDS, ledger: { entries: [ENTRY], unread: 2 }, refusal: null })).toEqual(composeBack(RECORDS, [ENTRY], 2));
  });
});
