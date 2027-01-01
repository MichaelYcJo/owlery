// layer: logic
import { describe, expect, it } from "vitest";
import { approvalPlaces, approvalRoute, placeStarted, placeWords } from "../src/renderer/view/approval-line";
import { routeFact } from "../src/renderer/view/facts";
import { untakenSays } from "../src/renderer/view/inspection";
import { DIRECT_LINE } from "../src/renderer/view/inspection-words";
import { workItemEntries } from "../src/renderer/view/line";
import type { Chain, ChainStage, Inspection, Recorded } from "../src/shared/protocol-chain";
import type { Question } from "../src/shared/protocol-decisions";
import type { PathPhase } from "../src/shared/protocol-path";
import { JUDGED_LABEL, type RouteName } from "../src/shared/protocol-route";
import type { PaneStage, WorkItem } from "../src/shared/protocol-work-item";
import { KINDS, LOGIN, session } from "./view-fixtures";

describe("the approval line", () => {
  const MINUTE = 60_000;
  const NOW = 100 * MINUTE;
  const GATE = "3333333cccccccccccccccccccccccccccccccc";
  const TARGET = "2222222bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
  /** What the daemon sends for a work item with no directory of its own. */
  const NOTHING: Recorded = { framed: false, rounds: 0, gate: null, verdict: null };
  /** A work item's records with the frame, three round records, a gate's run and a last verdict that clears. */
  const CLEARED: Recorded = { framed: true, rounds: 3, gate: GATE, verdict: { is: "cleared", commit: TARGET, says: null } };
  /** The inspection of that verdict, which holds at the branch's head, and the same inspection once a later commit lapsed it. */
  const HOLDS: Inspection = { state: "cleared", commit: TARGET, why: null };
  const LAPSED: Inspection = { state: "lapsed", commit: TARGET, why: "`src/app.ts` changed after the cleared commit `2222222`." };
  const RECORDED: WorkItem = { ...LOGIN, newCommits: 1, recorded: CLEARED, inspection: HOLDS };
  const EMPTY: WorkItem = { ...LOGIN, newCommits: 0, recorded: NOTHING };
  const NONE_STARTED = [
    ["framer", "no-agent", "Not started", "Framer: Not started"],
    ["crafter", "no-agent", "Not started", "Crafter: Not started"],
    ["proofer", "no-agent", "Not started", "Proofer: Not started"],
    ["inspector", "no-agent", "Not started", "Inspector: Not started"],
  ];
  /** Each place skipped: out of the route, and nothing says of it. */
  const SKIPPED = [
    ["framer", "skipped", "Skipped", "Framer: Skipped"],
    ["crafter", "skipped", "Skipped", "Crafter: Skipped"],
    ["proofer", "skipped", "Skipped", "Proofer: Skipped"],
    ["inspector", "skipped", "Skipped", "Inspector: Skipped"],
  ];
  /** The line of a work item whose records and route say nothing, with the framer's place skipped, as under every route but one whose routing names the framer. */
  const UNSAID = [SKIPPED[0]!, ...NONE_STARTED.slice(1)];
  const ASKS: Question = { id: 1, asks: "Does a stopped round count as a round?", grounds: "No document says.", by: "proofer", options: [], default: null, answer: null, since: NOW - 12 * MINUTE };

  /** A stage of a chain: round 2, at work for 4 minutes, but for the fields given. */
  const stage = (fields: Partial<ChainStage>): ChainStage => ({ kind: "round", round: 2, state: "working", failure: null, startedAt: NOW - 4 * MINUTE, endedAt: null, headlessId: 3, refusals: 0, gate: null, ...fields });
  /** Round 1, which finished. */
  const ROUND_ONE = stage({ round: 1, state: "finished", startedAt: NOW - 30 * MINUTE, endedAt: NOW - 20 * MINUTE });
  /** The work item of the records with a chain in that state, which holds those stages, the oldest first. */
  const chained = (state: Chain["state"], ...stages: ChainStage[]): WorkItem => ({ ...RECORDED, chain: { state, says: "", stages, since: NOW - 4 * MINUTE } });
  /** A chain that runs round 2 after round 1. */
  const RUNS_ROUND = chained("running", ROUND_ONE, stage({}));

  /** Each place as a person reads it: its role, its state's class, its note and its mark's words. */
  const read = (workItem: WorkItem): string[][] | null => approvalPlaces(workItem)?.map((place) => [place.role, place.state, place.note, placeWords(place, NOW)]) ?? null;
  /** The lines of text under the places. */
  const under = (workItem: WorkItem): string[] | null => approvalPlaces(workItem)?.flatMap((place) => (place.under === null ? [] : [place.under])) ?? null;

  it("counts in the crafter's place the phases of the plan that are built, and at work the phase beside how many there are, and says what it says without them where no plan names phases (S25)", () => {
    const phases = (...states: PathPhase["state"][]): PathPhase[] => states.map((state, at) => ({ number: at + 1, state, says: null }));
    const crafter = (workItem: WorkItem, plan: PathPhase[] | null): string[] | undefined => approvalPlaces(workItem, plan)?.flatMap((place) => (place.role === "crafter" ? [place.state, place.note, placeWords(place, NOW)] : []));
    const built = { ...RECORDED, newCommits: 4 };
    expect(crafter(built, phases("built", "open", "open"))).toEqual(["no-agent", "1 of 3 phases", "Crafter: 1 of 3 phases, not finished"]);
    expect(crafter(built, phases("built", "built", "built"))).toEqual(["finished", "3 phases", "Crafter: 3 phases"]);
    expect(crafter(built, phases("built"))).toEqual(["finished", "1 phase", "Crafter: 1 phase"]);
    // A phase put off to other work is none of this work's.
    expect(crafter(built, phases("built", "built", "deferred"))).toEqual(["finished", "2 phases", "Crafter: 2 phases"]);
    for (const none of [null, [], phases("open", "open")]) expect(crafter(built, none)).toEqual(["finished", "4 commits", "Crafter: 4 commits"]);
    // The base's reading of the branch, where the daemon has not read it, as for an archived work item.
    const unread = { ...EMPTY, newCommits: null };
    expect([crafter(unread, null)?.[1], crafter(unread, phases("built", "open"))?.[1]]).toEqual(["Not read", "1 of 2 phases"]);
    const merged = { ...built, pullRequest: { state: "merged" } as WorkItem["pullRequest"] };
    expect(crafter(merged, phases("built", "open"))).toEqual(["finished", "1 of 2 phases", "Crafter: 1 of 2 phases"]);

    const building = (round: number, state: ChainStage["state"] = "working"): WorkItem => chained("running", stage({ kind: "build", round, state }));
    expect(crafter(building(2), phases("built", "open", "open"))).toEqual(["working", "Phase 2 of 3", "Crafter: Building phase 2 of 3, 4 min"]);
    expect(crafter(building(1), phases("open", "open"))?.[1]).toBe("Phase 1 of 2");
    expect(crafter(building(2), null)).toEqual(["working", "Phase 2", "Crafter: Building phase 2, 4 min"]);
    // A phase alone counts phases: a pass of fixes is numbered by its review.
    expect(crafter(chained("running", stage({ kind: "fix-pass", round: 2 })), phases("built", "built"))?.[1]).toBe(crafter(chained("running", stage({ kind: "fix-pass", round: 2 })), null)?.[1]);
    // Where the phases to build are not numbered from 1 on, the number would not say how far the build came.
    expect([crafter(building(3), phases("built", "deferred", "open"))?.[1], crafter(building(4), phases("built", "open"))?.[1]]).toEqual(["Phase 3", "Phase 4"]);
    // Between two phases the place says what is built.
    expect(crafter(building(1, "finished"), phases("built", "open", "open"))?.[1]).toBe("1 of 3 phases");
    // The other places say what they say without a plan.
    expect(approvalPlaces(built, phases("built", "open"))?.filter(({ role }) => role !== "crafter")).toEqual(approvalPlaces(built)?.filter(({ role }) => role !== "crafter"));
  });

  it("fills the places of a work item that carries no route, in the order framer, crafter, proofer, inspector, the framer's where its records hold a frame, from what the records say and the branch's commits, and leaves each place of the crafter, the proofer and the inspector not started and the framer's skipped where they say nothing", () => {
    expect(read(RECORDED)).toEqual([
      ["framer", "finished", "Framed", "Framer: Framed"],
      ["crafter", "finished", "1 commit", "Crafter: 1 commit"],
      ["proofer", "finished", "3 rounds", "Proofer: 3 rounds"],
      ["inspector", "finished", "Cleared", "Inspector: Cleared at 2222222"],
    ]);
    expect(under(RECORDED)).toEqual([]);
    expect(approvalPlaces(RECORDED)?.map(({ name }) => name)).toEqual(["Framer", "Crafter", "Proofer", "Inspector"]);
    expect(read({ ...RECORDED, newCommits: 3, recorded: { ...CLEARED, rounds: 1 } })?.slice(1, 3)).toEqual([
      ["crafter", "finished", "3 commits", "Crafter: 3 commits"],
      ["proofer", "finished", "1 round", "Proofer: 1 round"],
    ]);
    expect(read(EMPTY)).toEqual(UNSAID);
    expect(under(EMPTY)).toEqual([]);
  });

  it("makes a button of each place that has started, the inspector's that says a gate's run among them, and of no place not started or skipped (#425)", () => {
    const started = (workItem: WorkItem): [string, boolean][] | undefined => approvalPlaces(workItem)?.map((place) => [place.role, placeStarted(place)]);
    expect(started(RECORDED)).toEqual([
      ["framer", true],
      ["crafter", true],
      ["proofer", true],
      ["inspector", true],
    ]);
    expect(started(EMPTY)).toEqual([
      ["framer", false],
      ["crafter", false],
      ["proofer", false],
      ["inspector", false],
    ]);
    // The inspector's place whose gate's run is recorded says "Gate passed" with the mark of a place asleep, and has started; one that waits on a question has too.
    expect(started({ ...EMPTY, recorded: { ...NOTHING, gate: GATE } })?.at(-1)).toEqual(["inspector", true]);
    expect(started({ ...EMPTY, questions: [ASKS] })?.find(([role]) => role === "proofer")).toEqual(["proofer", true]);
  });

  it("marks the inspector's place failed at a withheld verdict and waiting at an undecided one, each with the verdict's commit and its reason or question under the line, and says a gate's run where no verdict stands", () => {
    const withheld: WorkItem = { ...EMPTY, recorded: { ...NOTHING, verdict: { is: "withheld", commit: TARGET, says: "The broad gate did not run at the head." } } };
    expect(read(withheld)?.at(-1)).toEqual(["inspector", "failed", "Withheld", "Inspector: Withheld at 2222222"]);
    expect(under(withheld)).toEqual(["Inspector: The broad gate did not run at the head."]);
    const undecided: WorkItem = { ...EMPTY, recorded: { ...NOTHING, verdict: { is: "undecided", commit: TARGET, says: "Which base does the hotfix merge into?" } } };
    expect(read(undecided)?.at(-1)).toEqual(["inspector", "waiting", "Undecided", "Inspector: Undecided at 2222222"]);
    expect(under(undecided)).toEqual(["Inspector: Which base does the hotfix merge into?"]);
    const gated: WorkItem = { ...EMPTY, recorded: { ...NOTHING, gate: GATE } };
    expect(read(gated)?.at(-1)).toEqual(["inspector", "no-agent", "Gate passed", "Inspector: Gate passed at 3333333"]);
    expect(under(gated)).toEqual([]);
    // A verdict stands over the gate's run, and a verdict whose record gives no text puts no line under the places.
    expect(read({ ...withheld, recorded: { ...CLEARED, verdict: { is: "withheld", commit: TARGET, says: null } } })?.[3]).toEqual(["inspector", "failed", "Withheld", "Inspector: Withheld at 2222222"]);
    expect(under({ ...withheld, recorded: { ...CLEARED, verdict: { is: "withheld", commit: TARGET, says: null } } })).toEqual([]);
    // The crafter's and the proofer's places are as the records give them, and the records hold no frame, so the framer's place is skipped.
    expect(read(withheld)?.slice(0, -1)).toEqual(UNSAID.slice(0, 3));
  });

  it("marks the inspector's place finished with the cleared commit where the inspection holds at the branch's head, waiting with the note Inspection lapsed and the inspection's sentence under the line where a later commit lapsed it, and reads a verdict that clears in the worktree while the head holds no inspection as no verdict", () => {
    expect(read(RECORDED)?.[3]).toEqual(["inspector", "finished", "Cleared", "Inspector: Cleared at 2222222"]);
    expect(under(RECORDED)).toEqual([]);
    const lapsed: WorkItem = { ...RECORDED, inspection: LAPSED };
    expect(read(lapsed)?.[3]).toEqual(["inspector", "waiting", "Inspection lapsed", "Inspector: Inspection lapsed, cleared at 2222222"]);
    expect(under(lapsed)).toEqual(["Inspector: `src/app.ts` changed after the cleared commit `2222222`."]);
    expect(read(lapsed)?.slice(0, 3)).toEqual(read(RECORDED)?.slice(0, 3));
    // The worktree's verdict clears and the head holds no inspection: the gate's run says the place, or nothing does. A daemon of an earlier build sends no inspection.
    const { inspection: _inspection, ...unread } = RECORDED;
    for (const none of [{ ...RECORDED, inspection: null }, unread as WorkItem]) {
      expect(read(none)?.[3]).toEqual(["inspector", "no-agent", "Gate passed", "Inspector: Gate passed at 3333333"]);
      expect(read({ ...none, recorded: { ...CLEARED, gate: null } })?.[3]).toEqual(NONE_STARTED[3]);
      expect(under(none)).toEqual([]);
    }
    // A lapsed inspection stands over a verdict the worktree holds and no commit does.
    expect(read({ ...lapsed, recorded: { ...CLEARED, verdict: { is: "withheld", commit: TARGET, says: "Not committed." } } })?.[3]).toEqual(["inspector", "waiting", "Inspection lapsed", "Inspector: Inspection lapsed, cleared at 2222222"]);
  });

  it("marks a role's place waiting where an open question names that role exactly as its asker, with the question's age in the mark's words and its text under the line, and marks no place for another asker or once the question is answered", () => {
    const asked: WorkItem = { ...RECORDED, questions: [ASKS] };
    expect(read(asked)?.[2]).toEqual(["proofer", "waiting", "Needs you", "Proofer: Needs you, 12 min"]);
    expect(under(asked)).toEqual(["Proofer: Does a stopped round count as a round?"]);
    expect(read(asked)?.filter((_, place) => place !== 2)).toEqual(read(RECORDED)?.filter((_, place) => place !== 2));
    // A question the daemon gave no time keeps the words without an age.
    expect(read({ ...RECORDED, questions: [{ ...ASKS, since: null }] })?.[2]).toEqual(["proofer", "waiting", "Needs you", "Proofer: Needs you"]);
    // Of two open questions of the role, the first stands under the line.
    expect(under({ ...RECORDED, questions: [ASKS, { ...ASKS, id: 2, asks: "And a failed one?" }] })).toEqual(["Proofer: Does a stopped round count as a round?"]);
    // An open question marks the place over what the records say: the inspector waits on a question while its verdict clears.
    expect(read({ ...RECORDED, questions: [{ ...ASKS, by: "inspector" }] })?.[3]).toEqual(["inspector", "waiting", "Needs you", "Inspector: Needs you, 12 min"]);
    for (const by of ["orchestrator", "Proofer", " proofer", null]) {
      expect(read({ ...RECORDED, questions: [{ ...ASKS, by }] })).toEqual(read(RECORDED));
      expect(under({ ...RECORDED, questions: [{ ...ASKS, by }] })).toEqual([]);
    }
    expect(read({ ...RECORDED, questions: [{ ...ASKS, answer: "No" }] })).toEqual(read(RECORDED));
    expect(under({ ...RECORDED, questions: [{ ...ASKS, answer: "No" }] })).toEqual([]);
  });

  it("is composed from the work item alone, so no pane's agent state and no headless session changes it", () => {
    expect(approvalPlaces.length).toBe(1);
    const quiet = workItemEntries([RECORDED], [session(2, { state: "finished" })], KINDS);
    const busy = workItemEntries([RECORDED], [session(3, { state: "waiting", stateSince: NOW - MINUTE, stateText: "Allow the edit?" })], KINDS);
    // The two lists give the line of the inbox two states, and the places one.
    expect(quiet[0]?.line.state).toBe("cleared");
    expect(busy[0]?.line.state).toBe("waiting");
    // The function takes no session, a pane's or a headless one's, so the places are the work item's alone: a pane that waits marks no place.
    expect(approvalPlaces(busy[0]!.workItem)).toEqual(approvalPlaces(quiet[0]!.workItem));
    expect(read(busy[0]!.workItem)).toEqual(read(RECORDED));
    expect(read(busy[0]!.workItem)?.map(([, state]) => state)).not.toContain("waiting");
  });

  it("gives no places for a work item a daemon of an earlier build sends without what its records say, and the places of the records and the questions for one that carries no chain", () => {
    const { recorded: _recorded, ...earlier } = RECORDED;
    expect(approvalPlaces(earlier as WorkItem)).toBeNull();
    expect(approvalPlaces({ ...earlier, questions: [ASKS] } as WorkItem)).toBeNull();
    expect(approvalPlaces({ ...earlier, chain: RUNS_ROUND.chain } as WorkItem)).toBeNull();
    // A daemon of a build between the two sends what the records say and no chain.
    const { chain: _chain, ...noChain } = RECORDED;
    expect(RECORDED.chain).toBeNull();
    expect(read(noChain as WorkItem)).toEqual(read(RECORDED));
    expect(read({ ...noChain, questions: [ASKS] } as WorkItem)).toEqual(read({ ...RECORDED, questions: [ASKS] }));
  });

  /** A work item whose records hold no frame and one round, with one commit and no gate's run, verdict or inspection. */
  const UNFRAMED: WorkItem = { ...LOGIN, newCommits: 1, recorded: { ...NOTHING, rounds: 1 } };
  /** The work item on a route, with a destination that route takes. */
  const routed = (workItem: WorkItem, route: RouteName): WorkItem => ({ ...workItem, route: { route, destination: route === "direct" ? null : route === "review" ? "stop" : "pull-request" } });
  const CRAFTED = ["crafter", "finished", "1 commit", "Crafter: 1 commit"];
  const PROOFED = ["proofer", "finished", "1 round", "Proofer: 1 round"];

  it("draws, for a work item whose route names one, the four places in the line's order: the place of each role whose stages the route runs as its records say, and every other place, the framer's among them, skipped as no place not started is; and names the route in the words of the form's Route field (S1, S2)", () => {
    expect(read(routed(UNFRAMED, "whole"))).toEqual([SKIPPED[0], CRAFTED, PROOFED, NONE_STARTED[3]]);
    expect(read(routed(UNFRAMED, "left"))).toEqual([SKIPPED[0], CRAFTED, PROOFED, NONE_STARTED[3]]);
    expect(read(routed({ ...UNFRAMED, recorded: NOTHING }, "inspection"))).toEqual([SKIPPED[0], CRAFTED, SKIPPED[2], NONE_STARTED[3]]);
    // A finished line on the review alone holds no place that reads as waiting to start.
    expect(read(routed(UNFRAMED, "review"))).toEqual([SKIPPED[0], CRAFTED, PROOFED, SKIPPED[3]]);
    // A place of the route stands not started where nothing says of it yet, and a place out of it skipped.
    expect(read(routed(EMPTY, "whole"))).toEqual(UNSAID);
    expect(read(routed(EMPTY, "left"))).toEqual(UNSAID);
    expect(read(routed(EMPTY, "inspection"))).toEqual([SKIPPED[0], NONE_STARTED[1], SKIPPED[2], NONE_STARTED[3]]);
    expect(read(routed(EMPTY, "review"))).toEqual([SKIPPED[0], NONE_STARTED[1], NONE_STARTED[2], SKIPPED[3]]);
    expect((["whole", "left", "inspection", "review"] as const).map((route) => approvalRoute(routed(UNFRAMED, route)))).toEqual(["Whole Owl Chain", "Leave it to the orchestrator", "Inspection only", "Review only"]);
  });

  it("draws, for a work item that carries no route, as one made before routes were offered, in a repository not on the Owl Chain, or by a client or a daemon that sends none, the crafter's, the proofer's and the inspector's places in the route and the framer's skipped, but where something says of it, as a frame its records hold or a question the framer asks, and names no route (S4, S5)", () => {
    const { route: _route, ...unrouted } = routed(RECORDED, "review");
    for (const none of [RECORDED, { ...RECORDED, route: null }, unrouted as WorkItem]) {
      expect(read(none)?.map(([role]) => role)).toEqual(["framer", "crafter", "proofer", "inspector"]);
      expect(approvalRoute(none)).toBeNull();
    }
    const { route: _none, ...unroutedEmpty } = routed(EMPTY, "review");
    for (const none of [EMPTY, { ...EMPTY, route: null }, unroutedEmpty as WorkItem]) {
      expect(read(none)).toEqual(UNSAID);
      expect(approvalRoute(none)).toBeNull();
    }
    // A frame the records hold and a question the framer asks say the framer's place on a line with no route.
    expect(read(RECORDED)?.[0]).toEqual(["framer", "finished", "Framed", "Framer: Framed"]);
    expect(read({ ...EMPTY, questions: [{ ...ASKS, by: "framer" }] })).toEqual([["framer", "waiting", "Needs you", "Framer: Needs you, 12 min"], ...NONE_STARTED.slice(1)]);
  });

  it("gives no places and names no route for a work item on the direct route, whatever its records, its questions or its chain say", () => {
    for (const direct of [routed(EMPTY, "direct"), routed(RECORDED, "direct"), routed({ ...RUNS_ROUND, questions: [ASKS] }, "direct")]) {
      expect(approvalPlaces(direct)).toBeNull();
      expect(approvalRoute(direct)).toBeNull();
    }
  });

  it("draws the crafter's place in the route and the three others skipped for a route the orchestrator judged direct, which keeps its records, and names each judged route by its judged words (S6)", () => {
    const judged = { day: "2026-11-29", read: "c".repeat(40), by: "orchestrator" as const, grounds: "Done is the person's eye." };
    const judgedAs = (workItem: WorkItem, route: Exclude<RouteName, "left">): WorkItem => ({ ...workItem, route: { route, destination: "pull-request", left: { judged } } });
    expect(read(judgedAs({ ...UNFRAMED, recorded: NOTHING }, "direct"))).toEqual([SKIPPED[0], CRAFTED, SKIPPED[2], SKIPPED[3]]);
    // A round its records hold says the proofer's place, out of the route.
    expect(read(judgedAs(UNFRAMED, "direct"))).toEqual([SKIPPED[0], CRAFTED, PROOFED, SKIPPED[3]]);
    expect(read(judgedAs(EMPTY, "direct"))).toEqual([SKIPPED[0], NONE_STARTED[1], SKIPPED[2], SKIPPED[3]]);
    // A place out of the route says what says of it, as under every other route.
    expect(read(judgedAs({ ...EMPTY, questions: [ASKS] }, "direct"))?.[2]).toEqual(["proofer", "waiting", "Needs you", "Proofer: Needs you, 12 min"]);
    expect((["whole", "inspection", "review", "direct"] as const).map((route) => approvalRoute(judgedAs(UNFRAMED, route)))).toEqual(["Whole Owl Chain", "Inspection only", "Review only", "Direct, left to your look"]);
    expect(JUDGED_LABEL).toEqual({ whole: "Whole Owl Chain", inspection: "Inspection only", review: "Review only", direct: "Direct, left to your look" });
  });

  it("draws the crafter's place in the route and the three others skipped, and names direct by its judged words, for a routing whose rows read direct and that holds no `route` block, as after the person removed the block of a judged direct, since its records stand; the direct route the person chose carries no destination", () => {
    const rowsDirect = (workItem: WorkItem): WorkItem => ({ ...workItem, route: { route: "direct", destination: "pull-request" } });
    expect(read(rowsDirect({ ...UNFRAMED, recorded: NOTHING }))).toEqual([SKIPPED[0], CRAFTED, SKIPPED[2], SKIPPED[3]]);
    expect(approvalRoute(rowsDirect(UNFRAMED))).toBe(JUDGED_LABEL.direct);
    expect(routeFact({ route: "direct", destination: "stop" })).toBe(JUDGED_LABEL.direct);
    const reviewed = rowsDirect({ ...UNFRAMED, inspection: null, reviewed: "c".repeat(40) });
    expect(untakenSays(reviewed)).toBe(DIRECT_LINE);
    // The direct route the person chose is the stored answer, which takes no destination, and keeps no records.
    expect([approvalPlaces(routed(UNFRAMED, "direct")), approvalRoute(routed(UNFRAMED, "direct")), routeFact({ route: "direct", destination: null })]).toEqual([null, null, "Direct, no records"]);
  });

  it("says, at a place out of the route, what says of it in place of Skipped, in the line's order: a frame the records hold, an inspection, a gate's run, an open question of the role, a stage of the role that runs, failed or ended at the usage limit, and a stage a pane's session runs (S5)", () => {
    const framed: WorkItem = { ...UNFRAMED, recorded: { ...NOTHING, framed: true, rounds: 1 } };
    const FRAMED = ["framer", "finished", "Framed", "Framer: Framed"];
    expect(read(routed(framed, "whole"))).toEqual([FRAMED, CRAFTED, PROOFED, NONE_STARTED[3]]);
    expect(read(routed(framed, "review"))).toEqual([FRAMED, CRAFTED, PROOFED, SKIPPED[3]]);
    // A routing edited to the review alone after an inspection cleared keeps the inspector's place, with the inspection.
    expect(read(routed({ ...UNFRAMED, inspection: HOLDS }, "review"))).toEqual([SKIPPED[0], CRAFTED, PROOFED, ["inspector", "finished", "Cleared", "Inspector: Cleared at 2222222"]]);
    // A gate's run says the inspector's place, which has started though it takes the mark of a place not started.
    expect(read(routed({ ...UNFRAMED, recorded: { ...NOTHING, rounds: 1, gate: GATE } }, "review"))).toEqual([SKIPPED[0], CRAFTED, PROOFED, ["inspector", "no-agent", "Gate passed", "Inspector: Gate passed at 3333333"]]);
    // An open question of a role out of the route says its place, with its text under the line.
    const asked = routed({ ...UNFRAMED, questions: [ASKS] }, "inspection");
    expect(read(asked)).toEqual([SKIPPED[0], CRAFTED, ["proofer", "waiting", "Needs you", "Proofer: Needs you, 12 min"], NONE_STARTED[3]]);
    expect(under(asked)).toEqual(["Proofer: Does a stopped round count as a round?"]);
    expect(read(routed({ ...UNFRAMED, questions: [{ ...ASKS, by: "framer" }] }, "whole"))?.[0]).toEqual(["framer", "waiting", "Needs you", "Framer: Needs you, 12 min"]);
    // Round records on the inspection alone, and a round a pane's session runs there.
    expect(read(routed(UNFRAMED, "inspection"))).toEqual([SKIPPED[0], CRAFTED, PROOFED, NONE_STARTED[3]]);
    expect(read(routed({ ...EMPTY, paneStage: { kind: "round", round: 1, since: NOW - 4 * MINUTE } }, "inspection"))).toEqual([SKIPPED[0], NONE_STARTED[1], ["proofer", "working", "Round 1", "Proofer: Round 1, 4 min"], NONE_STARTED[3]]);
    // A round the daemon's chain runs on the inspection alone, one that failed, and one that ended at the usage limit.
    const chainOf = (state: Chain["state"], round: ChainStage): WorkItem => routed({ ...EMPTY, chain: { state, says: "", stages: [round], since: NOW - 4 * MINUTE } }, "inspection");
    expect(read(chainOf("running", stage({})))?.[2]).toEqual(["proofer", "working", "Round 2", "Proofer: Round 2, 4 min"]);
    expect(read(chainOf("stopped", stage({ state: "failed", failure: "stopped", endedAt: NOW - MINUTE })))?.[2]).toEqual(["proofer", "failed", "Failed", "Proofer: Round 2 failed"]);
    expect(read(chainOf("rested", stage({ state: "failed", failure: "the usage limit of Work was reached", endedAt: NOW - MINUTE, reached: "usage" })))?.[2]).toEqual(["proofer", "waiting", "Usage limit", "Proofer: Ended at the usage limit"]);
  });

  /** The work item on a route, with who plans and who builds as the routing at its head says. */
  it("draws the proofer's place skipped for a work item whose skeleton is `inspection-alone` under any route and under none, unless something says of that role, and draws the places it drew before for the Owl Chain's skeleton, for a null skeleton, for a work item that carries none and for a name this build does not know (H5, acceptance row 12; S7)", () => {
    const alone = (workItem: WorkItem): WorkItem => ({ ...workItem, skeleton: "inspection-alone" });
    // The whole Owl Chain's rows under `inspection-alone`, as the routing a chain stopped on: the crafter's and the inspector's places in the route.
    const ALONE = [SKIPPED[0], NONE_STARTED[1], SKIPPED[2], NONE_STARTED[3]];
    expect(read(alone(routed(EMPTY, "whole")))).toEqual(ALONE);
    expect(read(alone(routed(EMPTY, "left")))).toEqual(ALONE);
    expect(read(alone(routed(EMPTY, "review")))).toEqual([SKIPPED[0], NONE_STARTED[1], SKIPPED[2], SKIPPED[3]]);
    expect(read(alone(routed(EMPTY, "inspection")))).toEqual(ALONE);
    // A work item that carries no route has the whole Owl Chain's places in its route, less the proofer's.
    expect(read(alone(EMPTY))).toEqual(ALONE);
    // The framer's place is in the route where the routing names the framer, as under the Owl Chain.
    expect(read(alone(roled(routed(EMPTY, "whole"), "whole", { planning: "framer", implementation: "crafter" })))).toEqual([NONE_STARTED[0], NONE_STARTED[1], SKIPPED[2], NONE_STARTED[3]]);
    // Something says of the role: a question that names it, and a round record, still say its place.
    expect(read(alone(routed({ ...EMPTY, questions: [ASKS] }, "inspection")))?.[2]).toEqual(["proofer", "waiting", "Needs you", "Proofer: Needs you, 12 min"]);
    expect(read(alone(routed(UNFRAMED, "inspection")))).toEqual([SKIPPED[0], CRAFTED, PROOFED, NONE_STARTED[3]]);
    // The Owl Chain's skeleton, no skeleton and a name this build does not know hold the places the route gives.
    const unknown = { ...routed(EMPTY, "whole"), skeleton: "rounds-alone" } as unknown as WorkItem;
    for (const same of [{ ...routed(EMPTY, "whole"), skeleton: "rounds-then-inspection" as const }, { ...routed(EMPTY, "whole"), skeleton: null }, routed(EMPTY, "whole"), unknown]) expect(read(same)).toEqual(UNSAID);
    expect(read({ ...EMPTY, skeleton: "rounds-then-inspection" })).toEqual(UNSAID);
  });

  const roled = (workItem: WorkItem, route: RouteName | null, roles: WorkItem["roles"]): WorkItem => ({ ...(route === null ? workItem : routed(workItem, route)), roles });
  /** The rows a hand-over writes, and the rows a pane's work item writes. */
  const HANDED_ROWS = { planning: "framer", implementation: "crafter" } as const;
  const SESSION_ROWS = { planning: "the session", implementation: "the session" } as const;
  /** The places each route draws where nothing says of any and the routing names no framer, as `ROUTE_PLACES` gives them: not started in the route and skipped out of it. */
  const ROUTE_LINES: [RouteName | null, string[][]][] = [
    ["whole", UNSAID],
    ["left", UNSAID],
    ["inspection", [SKIPPED[0]!, NONE_STARTED[1]!, SKIPPED[2]!, NONE_STARTED[3]!]],
    ["review", [SKIPPED[0]!, NONE_STARTED[1]!, NONE_STARTED[2]!, SKIPPED[3]!]],
    [null, UNSAID],
  ];
  const rowsDirect = (workItem: WorkItem, roles: WorkItem["roles"]): WorkItem => ({ ...workItem, route: { route: "direct", destination: "pull-request" }, roles });

  it("draws the framer's place first and not started, before the crafter's, where the routing's Planning row names the framer, under every route that draws a line and on a line with no route, as no button; and says the frame's stage, its failure, its question and its record there as before; and draws no line for the direct route the person chose (#558 S2, S7)", () => {
    for (const [route, line] of ROUTE_LINES) {
      expect(read(roled(EMPTY, route, HANDED_ROWS)), String(route)).toEqual([NONE_STARTED[0], ...line.slice(1)]);
      expect(approvalPlaces(roled(EMPTY, route, HANDED_ROWS))?.map(placeStarted), String(route)).toEqual(line.map(() => false));
    }
    expect(read(rowsDirect(EMPTY, HANDED_ROWS))).toEqual([NONE_STARTED[0], NONE_STARTED[1], SKIPPED[2], SKIPPED[3]]);
    // Once something says of the place, it says that.
    const handed = roled(EMPTY, "whole", HANDED_ROWS);
    expect(read({ ...handed, chain: { state: "running", says: "", stages: [stage({ kind: "frame", round: 0 })], since: NOW - 4 * MINUTE } })?.[0]).toEqual(["framer", "working", "Framing", "Framer: Framing, 4 min"]);
    expect(read({ ...handed, chain: { state: "stopped", says: "", stages: [stage({ kind: "frame", round: 0, state: "failed", failure: "no plan", endedAt: NOW - MINUTE })], since: NOW - 4 * MINUTE } })?.[0]).toEqual(["framer", "failed", "Failed", "Framer: Framing failed"]);
    expect(read({ ...handed, questions: [{ ...ASKS, by: "framer" }] })?.[0]).toEqual(["framer", "waiting", "Needs you", "Framer: Needs you, 12 min"]);
    expect(read({ ...handed, recorded: { ...NOTHING, framed: true } })?.[0]).toEqual(["framer", "finished", "Framed", "Framer: Framed"]);
    // The direct route the person chose makes no records, whatever the rows say.
    expect(approvalPlaces(roled(EMPTY, "direct", HANDED_ROWS))).toBeNull();
  });

  it("draws the framer's place skipped, as no button, where the routing's Planning row names the session, under every route that draws a line and on a line with no route, as on a line whose work item carries no rows; and says there a frame the records hold, a question the framer asks, and a frame stage that runs or failed (#558 S3; S3)", () => {
    const PLANS = { planning: "the session", implementation: "crafter" } as const;
    for (const [route, line] of ROUTE_LINES) {
      expect(read(roled(EMPTY, route, PLANS)), String(route)).toEqual(line);
      expect(approvalPlaces(roled(EMPTY, route, PLANS))?.map(placeStarted), String(route)).toEqual(line.map(() => false));
    }
    expect(read(rowsDirect(EMPTY, PLANS))).toEqual([SKIPPED[0], NONE_STARTED[1], SKIPPED[2], SKIPPED[3]]);
    const planned = roled(EMPTY, "whole", PLANS);
    expect(read({ ...planned, recorded: { ...NOTHING, framed: true } })?.[0]).toEqual(["framer", "finished", "Framed", "Framer: Framed"]);
    expect(read({ ...planned, questions: [{ ...ASKS, by: "framer" }] })?.[0]).toEqual(["framer", "waiting", "Needs you", "Framer: Needs you, 12 min"]);
    expect(read({ ...planned, chain: { state: "running", says: "", stages: [stage({ kind: "frame", round: 0 })], since: NOW - 4 * MINUTE } })?.[0]).toEqual(["framer", "working", "Framing", "Framer: Framing, 4 min"]);
    expect(read({ ...planned, chain: { state: "stopped", says: "", stages: [stage({ kind: "frame", round: 0, state: "failed", failure: "no plan", endedAt: NOW - MINUTE })], since: NOW - 4 * MINUTE } })?.[0]).toEqual(["framer", "failed", "Failed", "Framer: Framing failed"]);
  });

  const YOUR_SESSION = ["crafter", "no-agent", "Your session", "Crafter: Your session builds the work"];

  it('says "Your session" at the crafter\'s place not started where the routing\'s Implementation row names the session, with the mark of a place not started and as no button, under every route that draws a line; and says the crafter\'s question, stage, pane\'s stage, failure and commits there as before (#558 S4)', () => {
    for (const [route, line] of ROUTE_LINES) {
      const places = approvalPlaces(roled(EMPTY, route, SESSION_ROWS));
      expect(read(roled(EMPTY, route, SESSION_ROWS)), String(route)).toEqual(line.map((place) => (place[0] === "crafter" ? YOUR_SESSION : place)));
      expect(places?.find(({ role }) => role === "crafter")?.state, String(route)).toBe("no-agent");
      expect(places?.map(placeStarted), String(route)).toEqual(line.map(() => false));
    }
    expect(read(rowsDirect(EMPTY, SESSION_ROWS))).toEqual([SKIPPED[0], YOUR_SESSION, SKIPPED[2], SKIPPED[3]]);
    const session = roled(EMPTY, "whole", SESSION_ROWS);
    expect(read({ ...session, newCommits: 1 })?.[1]).toEqual(CRAFTED);
    expect(read({ ...session, questions: [{ ...ASKS, by: "crafter" }] })?.[1]).toEqual(["crafter", "waiting", "Needs you", "Crafter: Needs you, 12 min"]);
    expect(read({ ...session, chain: { state: "running", says: "", stages: [stage({ kind: "build", round: 2 })], since: NOW - 4 * MINUTE } })?.[1]).toEqual(["crafter", "working", "Phase 2", "Crafter: Building phase 2, 4 min"]);
    expect(read({ ...session, chain: { state: "stopped", says: "", stages: [stage({ kind: "build", round: 1, state: "failed", failure: "no commit", endedAt: NOW - MINUTE })], since: NOW - 4 * MINUTE } })?.[1]).toEqual(["crafter", "failed", "Failed", "Crafter: Building phase 1 failed"]);
    expect(read({ ...session, paneStage: { kind: "fix-pass", round: 1, since: NOW - 4 * MINUTE } })?.[1]).toEqual(["crafter", "working", "Fix pass", "Crafter: Fix pass on round 1, 4 min"]);
  });

  /** What a daemon of this build sends of a head it read, with no build and no commit of the branch's own, on a base the head stands apart from. */
  const READ: WorkItem = { ...EMPTY, newCommits: 4, buildCommits: 0, buildTaken: false, built: false, buildOwed: false, aheadOfBase: 2, behindBase: 0 };
  /** The crafter's place as a person reads it, on the whole Owl Chain and with the rows a hand-over writes. */
  const crafterOf = (fields: Partial<WorkItem>, rows: WorkItem["roles"] = HANDED_ROWS): string[] | undefined => read(roled({ ...READ, ...fields }, "whole", rows))?.[1]?.slice(1);
  const commitsRead = (count: number): string[] => ["finished", `${String(count)} commit${count === 1 ? "" : "s"}`, `Crafter: ${String(count)} commit${count === 1 ? "" : "s"}`];
  const BUILT = ["finished", "Built", "Crafter: Built"];
  const UNBUILT = NONE_STARTED[1]!.slice(1);
  const NOT_READ = ["no-agent", "Not read", "Crafter: Not read"];
  const MERGED_PULL_REQUEST: NonNullable<WorkItem["pullRequest"]> = { number: 7, url: "https://github.com/owner/project/pull/7", state: "merged", head: TARGET, pushed: TARGET, checks: "passed", list: [], listCount: 0, readAt: 1, failure: null };
  /** Each thing that is known of work that was reviewed or merged, alone. */
  const KNOWN: [string, Partial<WorkItem>][] = [
    ["a round", { recorded: { ...NOTHING, rounds: 1 } }],
    ["a gate's run", { recorded: { ...NOTHING, gate: GATE } }],
    ["a verdict", { recorded: { ...NOTHING, verdict: { is: "withheld", commit: TARGET, says: null } } }],
    ["a merged pull request", { pullRequest: MERGED_PULL_REQUEST }],
  ];

  it("starts the crafter's place where the head holds a build by the chain's reading, with the count of the branch's own commits, or Built where a merge alone holds it; and leaves it not started, or the session's, on records and a merge of the base, whatever every commit counts, and on code that was taken back (S1, S2, S3, S8 of #590)", () => {
    expect(crafterOf({ newCommits: 40 })).toEqual(UNBUILT);
    expect(crafterOf({}, SESSION_ROWS)).toEqual(YOUR_SESSION.slice(1));
    expect(approvalPlaces(roled(READ, "whole", HANDED_ROWS))?.map(placeStarted)).toEqual([false, false, false, false]);
    for (const count of [1, 2]) expect(crafterOf({ built: true, buildCommits: count, newCommits: 40 })).toEqual(commitsRead(count));
    expect(crafterOf({ built: true }, SESSION_ROWS)).toEqual(BUILT);
    // The commit and its revert stand on the branch, and the tree holds neither.
    expect(crafterOf({ buildCommits: 2 })).toEqual(UNBUILT);
    // The count could not be read, and the build could: no count decides, on a head apart from its base with nothing known.
    expect(crafterOf({ built: true, buildCommits: null })).toEqual(BUILT);
    expect(crafterOf({ buildCommits: null })).toEqual(UNBUILT);
  });

  it("keeps the crafter's place started once the base took the work, where the chain reads no build any more: by the count where the base holds the head or took commits that count, and, where a round, a gate's run, a verdict or a merged pull request is known, by the count after a squash that the branch merged back, and as Built where the base holds the head and no count tells; a branch only brought up to its base and a review of records alone start none (S4 to S7 of #590)", () => {
    expect(crafterOf({ aheadOfBase: 0, buildCommits: 2 })).toEqual(commitsRead(2));
    expect(crafterOf({ buildTaken: true, buildCommits: 2 })).toEqual(commitsRead(2));
    expect(crafterOf({ buildTaken: true, buildCommits: 2 }, SESSION_ROWS)).toEqual(commitsRead(2));
    expect(crafterOf({ aheadOfBase: 0, behindBase: 3 })).toEqual(UNBUILT);
    for (const [what, known] of KNOWN) {
      expect(crafterOf({ ...known, buildCommits: 2 }), what).toEqual(commitsRead(2));
      expect(crafterOf({ ...known, aheadOfBase: 0 }), what).toEqual(BUILT);
      expect(crafterOf(known), what).toEqual(UNBUILT);
    }
    expect(crafterOf({ pullRequest: { ...MERGED_PULL_REQUEST, state: "open" }, buildCommits: 2 })).toEqual(UNBUILT);
  });

  it("gives the crafter's place the mark of a place asleep and the words not finished, as a button, while the plan a named crafter builds to has a phase left, and the finished mark once none is left or the pull request merged; a session's plan and a branch with no build change nothing there (S10 of #590)", () => {
    const left: Partial<WorkItem> = { built: true, buildCommits: 2, buildOwed: true };
    expect(crafterOf(left)).toEqual(["no-agent", "2 commits", "Crafter: 2 commits, not finished"]);
    expect(crafterOf({ ...left, buildCommits: 0 })).toEqual(["no-agent", "Not finished", "Crafter: Built, not finished"]);
    expect(approvalPlaces(roled({ ...READ, ...left }, "whole", HANDED_ROWS))?.map(placeStarted)).toEqual([false, true, false, false]);
    expect(crafterOf({ ...left, buildOwed: false })).toEqual(commitsRead(2));
    expect(crafterOf({ ...left, pullRequest: MERGED_PULL_REQUEST })).toEqual(commitsRead(2));
    expect(crafterOf(left, SESSION_ROWS)).toEqual(commitsRead(2));
    expect(crafterOf({ buildOwed: true })).toEqual(UNBUILT);
    // A stage of the crafter's that runs says the place over it.
    expect(crafterOf({ ...left, chain: { state: "running", says: "", stages: [stage({ kind: "build", round: 2 })], since: NOW - 4 * MINUTE } })).toEqual(["working", "Phase 2", "Crafter: Building phase 2, 4 min"]);
  });

  it("says Not read at the crafter's place, over Your session too and as no button, where git could not say whether a build stands or could not count the commits where the count decides; and for a branch the daemon has not read, Built where a round, a gate's run, a verdict or a merged pull request is known and Not read otherwise (S11, S12, S13 of #590)", () => {
    const unread: Partial<WorkItem> = { built: null, buildCommits: null };
    for (const rows of [HANDED_ROWS, SESSION_ROWS]) expect(crafterOf(unread, rows)).toEqual(NOT_READ);
    expect(approvalPlaces(roled({ ...READ, ...unread }, "whole", HANDED_ROWS))?.map(placeStarted)).toEqual([false, false, false, false]);
    // The count alone was read, on a head apart from its base with nothing known: it does not say that the code still stands.
    expect(crafterOf({ built: null, buildCommits: 2 })).toEqual(NOT_READ);
    expect(crafterOf({ aheadOfBase: 0, buildCommits: null })).toEqual(NOT_READ);
    expect(crafterOf({ recorded: { ...NOTHING, rounds: 1 }, buildCommits: null })).toEqual(NOT_READ);
    // An archived work item once the daemon started again, and any before the first read: the lists carry no reading of the branch.
    const { built: _built, buildCommits: _buildCommits, buildOwed: _buildOwed, ...absent } = roled({ ...READ, newCommits: null, aheadOfBase: null, behindBase: null }, "whole", null);
    for (const none of [absent as WorkItem, { ...absent, archivedAt: NOW } as WorkItem]) {
      expect(read(none)?.[1]?.slice(1)).toEqual(NOT_READ);
      for (const [what, known] of KNOWN) expect(read({ ...none, ...known })?.[1]?.slice(1), what).toEqual(BUILT);
    }
  });

  it("reads the count a daemon from before `built` sends, or the count of every commit where it sends none or a null one, since such a daemon says nothing of a build (S16 of #590)", () => {
    const { built: _built, buildOwed: _buildOwed, ...earlier } = roled(READ, "whole", HANDED_ROWS);
    const { buildCommits: _buildCommits, ...earliest } = earlier;
    expect(read(earlier as WorkItem)?.[1]?.slice(1)).toEqual(UNBUILT);
    expect(read({ ...earlier, buildCommits: 3 } as WorkItem)?.[1]?.slice(1)).toEqual(commitsRead(3));
    for (const none of [earliest as WorkItem, { ...earlier, buildCommits: null } as WorkItem]) {
      expect(read(none)?.[1]?.slice(1)).toEqual(commitsRead(4));
      expect(read({ ...none, newCommits: 0 })?.[1]?.slice(1)).toEqual(UNBUILT);
      expect(read({ ...none, newCommits: null })?.[1]?.slice(1)).toEqual(NOT_READ);
    }
  });

  it("draws the line as a work item that carries no rows draws it where the rows are absent, null, or each row null: the crafter's place not started and the framer's skipped (#558 S5; S4)", () => {
    const { roles: _roles, ...absent } = roled(EMPTY, "whole", HANDED_ROWS);
    for (const [route, line] of ROUTE_LINES) {
      for (const roles of [null, { planning: null, implementation: null }, { planning: null, implementation: "crafter" as const }, { planning: "the session" as const, implementation: null }]) {
        expect(read(roled(EMPTY, route, roles)), `${String(route)} ${JSON.stringify(roles)}`).toEqual(line);
      }
    }
    expect(read(absent as WorkItem)).toEqual(UNSAID);
  });

  it("marks the proofer's place working at the round a running chain's newest stage is, and the crafter's at its fix pass, each with the stage's age in the mark's words, and marks no place for a judgment, for a ruling, for a stage that is not the newest, or for a chain that does not run", () => {
    expect(read(RUNS_ROUND)?.[2]).toEqual(["proofer", "working", "Round 2", "Proofer: Round 2, 4 min"]);
    expect(read(RUNS_ROUND)?.filter((_, place) => place !== 2)).toEqual(read(RECORDED)?.filter((_, place) => place !== 2));
    expect(under(RUNS_ROUND)).toEqual([]);
    const fix = chained("running", ROUND_ONE, stage({ kind: "fix-pass", round: 1 }));
    expect(read(fix)?.[1]).toEqual(["crafter", "working", "Fix pass", "Crafter: Fix pass on round 1, 4 min"]);
    expect(read(fix)?.filter((_, place) => place !== 1)).toEqual(read(RECORDED)?.filter((_, place) => place !== 1));
    // The orchestrator's two kinds of stage belong to none of the four roles.
    for (const kind of ["judgment", "ruling"] as const) expect(read(chained("running", ROUND_ONE, stage({ kind })))).toEqual(read(RECORDED));
    // Between two stages the newest one has ended, and an older stage marks no place whatever it says. A round that finished leaves the proofer's place to the records.
    expect(read(chained("running", stage({}), stage({ kind: "judgment", state: "finished", endedAt: NOW - MINUTE })))).toEqual(read(RECORDED));
    for (const state of ["running", "rested"] as const) expect(read(chained(state, ROUND_ONE))).toEqual(read(RECORDED));
    // A chain a restarted daemon reads as stopped keeps a newest stage that still says working, and no place works.
    for (const state of ["stopped", "parked", "rested"] as const) expect(read(chained(state, ROUND_ONE, stage({})))).toEqual(read(RECORDED));
    // An open question of the role stands over the stage that runs.
    expect(read({ ...RUNS_ROUND, questions: [ASKS] })?.[2]).toEqual(["proofer", "waiting", "Needs you", "Proofer: Needs you, 12 min"]);
  });

  it("marks the framer's place working while the chain's frame stage runs, with the note and the words \"Framing\", and failed where that stage failed, with its failure under the line; over what the records say of it (scenario 8 of #52)", () => {
    const framing = chained("running", stage({ kind: "frame", round: 0 }));
    expect(read(framing)).toEqual([["framer", "working", "Framing", "Framer: Framing, 4 min"], ...(read(RECORDED) ?? []).slice(1)]);
    expect(under(framing)).toEqual([]);
    const failed = chained("stopped", stage({ kind: "frame", round: 0, state: "failed", failure: "the frame stage left no frame/plan.md", endedAt: NOW - MINUTE }));
    expect(read(failed)).toEqual([["framer", "failed", "Failed", "Framer: Framing failed"], ...(read(RECORDED) ?? []).slice(1)]);
    expect(under(failed)).toEqual(["Framer: The frame stage left no frame/plan.md."]);
  });

  it("marks the crafter's place working while the chain's build stage runs, with the note \"Phase 2\" and the words \"Building phase 2\", and failed where that stage failed, with its failure under the line; over what the records say of it (scenario 13 of #54)", () => {
    const building = chained("running", stage({ kind: "build", round: 2 }));
    expect(read(building)?.[1]).toEqual(["crafter", "working", "Phase 2", "Crafter: Building phase 2, 4 min"]);
    expect(read(building)?.filter((_, place) => place !== 1)).toEqual(read(RECORDED)?.filter((_, place) => place !== 1));
    expect(under(building)).toEqual([]);
    const failed = chained("stopped", stage({ kind: "build", round: 1, state: "failed", failure: "the build of phase 1 left no commit", endedAt: NOW - MINUTE }));
    expect(read(failed)?.[1]).toEqual(["crafter", "failed", "Failed", "Crafter: Building phase 1 failed"]);
    expect(under(failed)).toEqual(["Crafter: The build of phase 1 left no commit."]);
    // Built through two phases, the crafter's place reads the branch's commits, as for a branch a person built.
    const built = chained("rested", stage({ kind: "build", round: 1, state: "finished", endedAt: NOW - MINUTE }), stage({ kind: "build", round: 2, state: "finished", endedAt: NOW - MINUTE }));
    expect(read(built)).toEqual(read(RECORDED));
    expect(read(RECORDED)?.[1]?.[2]).toMatch(/^\d+ commits?$/u);
  });

  it("marks the proofer's place failed where the chain's newest stage is a round that failed, and the crafter's where it is a fix pass, each over what the records say and with the stage's failure under the line, and marks no place for a judgment or a ruling that failed or for a failed stage that is not the newest", () => {
    const why = "the session reached its time limit and was stopped";
    const failed = (fields: Partial<ChainStage>): ChainStage => stage({ state: "failed", failure: why, endedAt: NOW - MINUTE, ...fields });
    const round = chained("stopped", ROUND_ONE, failed({}));
    expect(read(round)?.[2]).toEqual(["proofer", "failed", "Failed", "Proofer: Round 2 failed"]);
    expect(read(round)?.filter((_, place) => place !== 2)).toEqual(read(RECORDED)?.filter((_, place) => place !== 2));
    expect(under(round)).toEqual(["Proofer: The session reached its time limit and was stopped."]);
    const fix = chained("stopped", ROUND_ONE, failed({ kind: "fix-pass", round: 1 }));
    expect(read(fix)?.[1]).toEqual(["crafter", "failed", "Failed", "Crafter: Fix pass on round 1 failed"]);
    expect(under(fix)).toEqual(["Crafter: The session reached its time limit and was stopped."]);
    for (const kind of ["judgment", "ruling"] as const) {
      expect(read(chained("stopped", ROUND_ONE, failed({ kind })))).toEqual(read(RECORDED));
      expect(under(chained("stopped", ROUND_ONE, failed({ kind })))).toEqual([]);
    }
    // The round runs again after its failure: the newest stage says where the place stands, and the failure leaves the line.
    const again = chained("running", failed({}), stage({}));
    expect(read(again)?.[2]).toEqual(["proofer", "working", "Round 2", "Proofer: Round 2, 4 min"]);
    expect(under(again)).toEqual([]);
    // A fix pass runs after a round that failed earlier: the proofer's place is as the records give it.
    expect(read(chained("running", failed({}), stage({ kind: "fix-pass" })))?.[2]).toEqual(read(RECORDED)?.[2]);
    // An open question of the role stands over the failure, with the question under the line.
    expect(read({ ...round, questions: [ASKS] })?.[2]).toEqual(["proofer", "waiting", "Needs you", "Proofer: Needs you, 12 min"]);
    expect(under({ ...round, questions: [ASKS] })).toEqual(["Proofer: Does a stopped round count as a round?"]);
  });

  it("marks the inspector's place working while the chain runs the broad gate, with the note Broad gate, and while it runs the inspection, with the note Judging, each with the stage's age in the mark's words, and leaves the place to the records once either has finished", () => {
    const gate = (fields: Partial<ChainStage>): ChainStage => stage({ kind: "gate", headlessId: null, gate: { command: "pnpm -r run check", exitCode: null, output: false }, ...fields });
    const runsGate = chained("running", ROUND_ONE, gate({}));
    expect(read(runsGate)?.[3]).toEqual(["inspector", "working", "Broad gate", "Inspector: Broad gate, 4 min"]);
    expect(read(runsGate)?.slice(0, 3)).toEqual(read(RECORDED)?.slice(0, 3));
    expect(under(runsGate)).toEqual([]);
    const runsInspection = chained("running", ROUND_ONE, stage({ kind: "inspection" }));
    expect(read(runsInspection)?.[3]).toEqual(["inspector", "working", "Judging", "Inspector: Judging, 4 min"]);
    expect(read(runsInspection)?.slice(0, 3)).toEqual(read(RECORDED)?.slice(0, 3));
    expect(under(runsInspection)).toEqual([]);
    // A gate that passed and an inspection whose verdict was written have finished: the records say the place, a gate's run or the verdict.
    const passed = gate({ state: "finished", endedAt: NOW - MINUTE, gate: { command: "pnpm -r run check", exitCode: 0, output: true } });
    expect(read({ ...chained("running", ROUND_ONE, passed), recorded: { ...CLEARED, verdict: null }, inspection: null })?.[3]).toEqual(["inspector", "no-agent", "Gate passed", "Inspector: Gate passed at 3333333"]);
    const withheld: Recorded = { ...CLEARED, verdict: { is: "withheld", commit: TARGET, says: "Round 2 closed a finding the tree still holds." } };
    const stopped: WorkItem = { ...chained("stopped", ROUND_ONE, passed, stage({ kind: "inspection", state: "finished", endedAt: NOW - MINUTE })), recorded: withheld, inspection: null };
    expect(read(stopped)?.[3]).toEqual(["inspector", "failed", "Withheld", "Inspector: Withheld at 2222222"]);
    expect(under(stopped)).toEqual(["Inspector: Round 2 closed a finding the tree still holds."]);
    // An open question of the inspector's stands over the stage that runs.
    expect(read({ ...runsInspection, questions: [{ ...ASKS, by: "inspector" }] })?.[3]).toEqual(["inspector", "waiting", "Needs you", "Inspector: Needs you, 12 min"]);
  });

  it("marks the inspector's place waiting where the chain's newest stage is a broad gate that failed, with the note Gate failed, and failed where it is a inspector's session that failed, each over what the records say and with the stage's failure under the line", () => {
    const failedGate = stage({ kind: "gate", headlessId: null, state: "failed", failure: "the command exited with code 3", endedAt: NOW - MINUTE, gate: { command: "pnpm -r run check", exitCode: 3, output: true } });
    const gated = chained("stopped", ROUND_ONE, failedGate);
    expect(read(gated)?.[3]).toEqual(["inspector", "waiting", "Gate failed", "Inspector: Gate failed"]);
    expect(read(gated)?.slice(0, 3)).toEqual(read(RECORDED)?.slice(0, 3));
    expect(under(gated)).toEqual(["Inspector: The command exited with code 3."]);
    // The records of this work item hold a verdict that clears an earlier commit, and the failed gate stands over it.
    expect(read(RECORDED)?.[3]).toEqual(["inspector", "finished", "Cleared", "Inspector: Cleared at 2222222"]);
    const judged = chained("stopped", ROUND_ONE, stage({ kind: "inspection", state: "failed", failure: "the session reached its time limit and was stopped", endedAt: NOW - MINUTE }));
    expect(read(judged)?.[3]).toEqual(["inspector", "failed", "Failed", "Inspector: Judging failed"]);
    expect(read(judged)?.slice(0, 3)).toEqual(read(RECORDED)?.slice(0, 3));
    expect(under(judged)).toEqual(["Inspector: The session reached its time limit and was stopped."]);
    // A gate that runs again after its failure is at work, and the failure leaves the line.
    const again = chained("running", ROUND_ONE, failedGate, stage({ kind: "gate", headlessId: null, gate: { command: "pnpm -r run check", exitCode: null, output: false } }));
    expect(read(again)?.[3]).toEqual(["inspector", "working", "Broad gate", "Inspector: Broad gate, 4 min"]);
    expect(under(again)).toEqual([]);
    // A failed gate marks no other role's place, and a failed round after it leaves the inspector's place to the records.
    expect(read(chained("stopped", failedGate, stage({ state: "failed", failure: "stopped", endedAt: NOW - MINUTE })))?.[3]).toEqual(read(RECORDED)?.[3]);
  });

  it("marks a place waiting with the note Usage limit where its role's newest stage ended at its account's usage limit, with the clause that names the account and the reset under the line, and failed where the same stage failed of anything else (S9, H1)", () => {
    const ended = stage({ state: "failed", failure: "the usage limit of Work was reached, and it resets at 14:30", endedAt: NOW - MINUTE, reached: "usage" });
    const limited: WorkItem = { ...RECORDED, chain: { state: "rested", says: "", stages: [ROUND_ONE, ended], since: NOW - MINUTE, waits: "usage", resumesAt: NOW + 60 * MINUTE } };
    expect(read(limited)?.[2]).toEqual(["proofer", "waiting", "Usage limit", "Proofer: Ended at the usage limit"]);
    expect(under(limited)).toEqual(["Proofer: The usage limit of Work was reached, and it resets at 14:30."]);
    // The clause that names the copy of what was written in a merge stands in the same sentence (#1875's H2).
    const copied = { ...ended, kind: "fix-pass" as const, failure: `${ended.failure ?? ""}; Owlery took back its merge of main and keeps for the person a copy of what was written in it, at \`a.txt\`, in \`/run/taken-back/7/1\`` };
    expect(under({ ...RECORDED, chain: { state: "rested", says: "", stages: [ROUND_ONE, copied], since: NOW - MINUTE, waits: "usage", resumesAt: NOW + 60 * MINUTE } })).toEqual(["Crafter: The usage limit of Work was reached, and it resets at 14:30; Owlery took back its merge of main and keeps for the person a copy of what was written in it, at `a.txt`, in `/run/taken-back/7/1`."]);
    const { reached: _reached, ...failed } = ended;
    expect(read(chained("stopped", ROUND_ONE, failed))?.[2]).toEqual(["proofer", "failed", "Failed", "Proofer: Round 2 failed"]);
  });

  /** The work item of the records with the stage a pane's session runs: round 1, told 4 minutes ago, but for the fields given. */
  const inPane = (workItem: WorkItem, fields: Partial<PaneStage> = {}): WorkItem => ({ ...workItem, paneStage: { kind: "round", round: 1, since: NOW - 4 * MINUTE, ...fields } });

  it("marks the place of the role whose stage a pane's session runs working, the proofer's at its round, the crafter's at its fix pass and the inspector's at its inspection and at its broad gate, each with the stage's age in the mark's words, and leaves every place to the records where the work item carries no such stage", () => {
    const round = inPane(RECORDED);
    expect(read(round)?.[2]).toEqual(["proofer", "working", "Round 1", "Proofer: Round 1, 4 min"]);
    expect(read(round)?.filter((_, place) => place !== 2)).toEqual(read(RECORDED)?.filter((_, place) => place !== 2));
    expect(under(round)).toEqual([]);
    const fix = inPane(RECORDED, { kind: "fix-pass", round: 2 });
    expect(read(fix)?.[1]).toEqual(["crafter", "working", "Fix pass", "Crafter: Fix pass on round 2, 4 min"]);
    expect(read(fix)?.filter((_, place) => place !== 1)).toEqual(read(RECORDED)?.filter((_, place) => place !== 1));
    const inspection = inPane(RECORDED, { kind: "inspection", round: 2 });
    expect(read(inspection)?.[3]).toEqual(["inspector", "working", "Judging", "Inspector: Judging, 4 min"]);
    expect(read(inspection)?.slice(0, 3)).toEqual(read(RECORDED)?.slice(0, 3));
    const gate = inPane(RECORDED, { kind: "gate", round: 2 });
    expect(read(gate)?.[3]).toEqual(["inspector", "working", "Broad gate", "Inspector: Broad gate, 4 min"]);
    expect(read(gate)?.slice(0, 3)).toEqual(read(RECORDED)?.slice(0, 3));
    // A work item whose records hold nothing yet: the pane's round stands where the place said "Not started".
    expect(read(inPane(EMPTY))).toEqual([SKIPPED[0], NONE_STARTED[1], ["proofer", "working", "Round 1", "Proofer: Round 1, 4 min"], NONE_STARTED[3]]);
    // No stage, and a daemon of an earlier build, which sends no such field: the records say every place.
    expect(read({ ...RECORDED, paneStage: null })).toEqual(read(RECORDED));
    const { paneStage: _paneStage, ...earlier } = round;
    expect(read(earlier as WorkItem)).toEqual(read(RECORDED));
  });

  it("puts an open question of the role over a pane's stage, the stage the daemon's chain runs over a pane's stage of any role, the broad gate the daemon's chain runs over the pane's broad gate its own ask gives, and a pane's stage over a failed stage of the daemon's chain", () => {
    const told = { since: NOW - 9 * MINUTE };
    expect(read({ ...inPane(RECORDED, told), questions: [ASKS] })?.[2]).toEqual(["proofer", "waiting", "Needs you", "Proofer: Needs you, 12 min"]);
    expect(under({ ...inPane(RECORDED, told), questions: [ASKS] })).toEqual(["Proofer: Does a stopped round count as a round?"]);
    // The daemon's chain runs round 2, from 4 minutes ago: it says the proofer's place, and a pane's stage of another role marks nothing while it runs.
    expect(read(inPane(RUNS_ROUND, told))).toEqual(read(RUNS_ROUND));
    expect(read(inPane(RUNS_ROUND, { ...told, kind: "inspection" }))).toEqual(read(RUNS_ROUND));
    // The daemon's own broad gate asks the keeper with the place of a gate, so the work item carries a pane's gate from that ask: the place keeps the daemon's stage and its age.
    const runsGate = chained("running", ROUND_ONE, stage({ kind: "gate", headlessId: null, gate: { command: "pnpm -r run check", exitCode: null, output: false } }));
    expect(read(inPane(runsGate, { kind: "gate", round: 1, since: NOW - MINUTE }))?.[3]).toEqual(["inspector", "working", "Broad gate", "Inspector: Broad gate, 4 min"]);
    // A chain a restarted daemon reads as stopped runs no stage, though its newest says it works: the pane's stage says the place.
    expect(read(inPane(chained("stopped", ROUND_ONE, stage({})), told))?.[2]).toEqual(["proofer", "working", "Round 1", "Proofer: Round 1, 9 min"]);
    // The daemon chain's round failed and the pane's session runs it again: the place works, and the failure leaves the line.
    const failed = chained("stopped", ROUND_ONE, stage({ state: "failed", failure: "stopped", endedAt: NOW - MINUTE }));
    expect(read(inPane(failed, { ...told, round: 2 }))?.[2]).toEqual(["proofer", "working", "Round 2", "Proofer: Round 2, 9 min"]);
    expect(under(inPane(failed, { ...told, round: 2 }))).toEqual([]);
    // A failed broad gate of the daemon's chain keeps the inspector's place while the pane's session runs a round.
    const failedGate = chained("stopped", ROUND_ONE, stage({ kind: "gate", headlessId: null, state: "failed", failure: "the command exited with code 3", endedAt: NOW - MINUTE, gate: { command: "pnpm -r run check", exitCode: 3, output: true } }));
    expect(read(inPane(failedGate, told))?.slice(2)).toEqual([
      ["proofer", "working", "Round 1", "Proofer: Round 1, 9 min"],
      ["inspector", "waiting", "Gate failed", "Inspector: Gate failed"],
    ]);
  });

  it("says a failed stage's failure under the places as a sentence: a capital on a first word of letters alone and a full stop where the text ends with none, and no other change", () => {
    const says = (failure: string | null): string[] | null => under(chained("stopped", ROUND_ONE, stage({ state: "failed", failure, endedAt: NOW - MINUTE })));
    // The clause the daemon writes, with no capital and no full stop.
    expect(says("the daemon ended while the stage ran")).toEqual(["Proofer: The daemon ended while the stage ran."]);
    expect(says("its record's target line reads `target: HEAD`")).toEqual(["Proofer: Its record's target line reads `target: HEAD`."]);
    expect(says("stopped")).toEqual(["Proofer: Stopped."]);
    // A text that is a sentence already, as a CLI's own error can be, stands as it is, and so does the mark it ends with.
    expect(says("The session is out of turns.")).toEqual(["Proofer: The session is out of turns."]);
    expect(says("is the CLI signed in?")).toEqual(["Proofer: Is the CLI signed in?"]);
    expect(says("the CLI said: no!")).toEqual(["Proofer: The CLI said: no!"]);
    // A first word that is a path, a file's name or a number is no word to give a capital.
    expect(says("agentory/threads/one/trail/rounds/round-2.md was written and not committed")).toEqual(["Proofer: agentory/threads/one/trail/rounds/round-2.md was written and not committed."]);
    expect(says("round-2.md holds no target line")).toEqual(["Proofer: round-2.md holds no target line."]);
    expect(says("2 blocks open with a verdict")).toEqual(["Proofer: 2 blocks open with a verdict."]);
    // A first word that a mark ends, before a space or the text's end, is a word of letters alone.
    expect(says("error: unknown option '--no-such-option'")).toEqual(["Proofer: Error: unknown option '--no-such-option'."]);
    expect(says("failed.")).toEqual(["Proofer: Failed."]);
    for (const mark of [",", ":", ";", ".", "!", "?", "?!"]) expect(says(`stopped${mark} at a request`)).toEqual([`Proofer: Stopped${mark} at a request.`]);
    // A mark inside the first word ends no word: an address and a name with a colon stand as written.
    expect(says("http://localhost:4000 refused the connection")).toEqual(["Proofer: http://localhost:4000 refused the connection."]);
    expect(says("node:fs could not be loaded")).toEqual(["Proofer: node:fs could not be loaded."]);
    // The space around the text is no part of the sentence, and a line break inside it is kept.
    expect(says("  the session failed\nexit 1\n")).toEqual(["Proofer: The session failed\nexit 1."]);
    expect(says("")).toEqual(["Proofer: "]);
    expect(says(null)).toEqual([]);
  });
});
