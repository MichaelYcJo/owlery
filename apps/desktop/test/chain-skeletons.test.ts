// layer: logic
// The step each skeleton owes (`src/daemon/chain/skeletons.ts`) and what holds
// under every skeleton (docs/aicd.md, What holds for every workflow): each
// case is drawn from the table of the skeletons
// (`src/shared/protocol-skeletons.ts#SKELETONS`), so a skeleton added to it
// meets the order's and the grants' invariants or fails here. The invariants
// a verdict block holds, which a run of the daemon's chain writes, stand in
// `chain-workflow.test.ts`. Each case calls the order's functions with the
// values it is given, and starts no process.
import { describe, expect, it } from "vitest";
import { JUDGED_ROWS, routingText } from "../src/daemon/chain/routing";
import { ChainStop } from "../src/daemon/chain/says";
import { commentsRefusedSays, skeletonOf, skeletonRefusesSays, stagesRun, stepUnder } from "../src/daemon/chain/skeletons";
import { type Standing, type Step, gateHolds, stepOwed } from "../src/daemon/chain/step";
import { GATE_FILE, INSPECTION_FILE } from "../src/daemon/inspection-records";
import type { Verdict } from "../src/daemon/inspection-records";
import { grantOf } from "../src/daemon/role-grants";
import { type RouteRows, routeRows } from "../src/daemon/routing-declaration";
import { OWL_CHAIN_SKELETON, SKELETONS, SKELETON_NAMES, type SkeletonName, INSPECTION_PAIR, skeletonRuns } from "../src/shared/protocol-skeletons";
import type { StageName } from "../src/shared/stage-models";
import { closedRecord, round } from "./chain-roles";
import { A, B, DIRECTORY } from "./chain-work-item";

const HEAD = "c".repeat(40);

const NOTHING: Standing = { rounds: [], openQuestion: false, unruledQuestions: [], reversals: [], head: HEAD, base: "main", baseHead: null, partHead: null, changed: [], resolved: [], recordsOnly: [], count: null, directory: DIRECTORY, checks: [{ name: "broad gate", command: { config: "Broad gate" } }], beyond: [], gateCommit: null, sinceGate: [], droppedSinceGate: [], testRunner: null, testRunnerUnread: null, inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, verdictCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: null, implementation: null, phases: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], shoulds: [], weighings: [], atThird: [], unruled: false, carried: [], built: false, comments: null, batchesAfter: [], failures: [], failuresAfter: [] };

/** A check of the module beyond the broad gate. */
const LINT = { name: "lint", command: { config: "lint" } };

/** A verdict block as the order reads one. */
function verdict(is: Verdict["is"], commit: string): Verdict {
  return { target: `${commit} against main`, commit, base: "main", confirms: [], is, says: is === "cleared" ? null : "The changelog names a file the tree does not hold.", builtBy: ["s-1"], inspectedBy: "s-2", model: "fake", rules: "owlery 0.0.2", workflow: "mine", inspector: "owl-chain", line: 12, end: 19 };
}

/** The rows of each route a skeleton holds, as the orchestrator's judgment writes each: a route left to the orchestrator writes none of its own. */
function rowsHeld(skeleton: SkeletonName): Pick<RouteRows, "review" | "inspection">[] {
  return SKELETONS[skeleton].routes.flatMap((route) => (route === "left" ? [] : [JUDGED_ROWS[route]]));
}

/** Where the records of a work item stand at each step of a chain, from before the route is judged to after a cleared inspection the head keeps, the rows of the route aside. */
const RECORDS: readonly { name: string; standing: Standing }[] = [
  { name: "a route left and not judged", standing: { ...NOTHING, left: { judged: null } } },
  { name: "a framer and no frame", standing: { ...NOTHING, planning: "framer" } },
  { name: "a framer, a frame and no build", standing: { ...NOTHING, planning: "framer", framed: true } },
  { name: "a crafter and an open phase", standing: { ...NOTHING, implementation: "crafter", phases: [{ phase: 1, open: true, commit: null }, { phase: 2, open: true, commit: null }] } },
  { name: "a crafter and no plan", standing: { ...NOTHING, implementation: "crafter" } },
  { name: "a build and nothing after it", standing: { ...NOTHING, implementation: "crafter", phases: [{ phase: 1, open: false, commit: A }], built: true } },
  { name: "a round record with an open finding", standing: { ...NOTHING, rounds: [round(1, closedRecord(1, `${A} against main`, { 1: null }))] } },
  { name: "a closed round and no gate", standing: { ...NOTHING, rounds: [round(1, closedRecord(1, `${A} against main`, { 1: "rejected" }))], changed: ["src/a.ts"] } },
  { name: "a gate and no verdict", standing: { ...NOTHING, gateCommit: A, inspected: A } },
  { name: "a gate and a withheld verdict", standing: { ...NOTHING, gateCommit: A, inspected: A, verdicts: [verdict("withheld", A)], verdictCommit: A } },
  { name: "a gate the head no longer holds", standing: { ...NOTHING, gateCommit: A, sinceGate: ["src/a.ts"], inspected: B } },
  { name: "a cleared verdict the head keeps", standing: { ...NOTHING, gateCommit: A, inspected: A, verdicts: [verdict("cleared", A)], verdictCommit: A, clearedCommit: A, sinceCleared: [{ path: `${DIRECTORY}/${INSPECTION_FILE}`, on: "head" }] } },
  { name: "a cleared verdict a commit after it lapsed", standing: { ...NOTHING, gateCommit: A, inspected: B, verdicts: [verdict("cleared", A)], verdictCommit: A, clearedCommit: A, sinceCleared: [{ path: "src/a.ts", on: "head" }] } },
];

/** A round record with no finding, which owes nothing more of the rounds: under a route of rounds, the step after it is the gate's. */
const REVIEWED = [round(1, closedRecord(1, `${A} against main`, {}))];

/** Every standing a skeleton is read on: each of `RECORDS` under each route the skeleton holds. */
function standingsHeld(skeleton: SkeletonName): { name: string; standing: Standing }[] {
  return rowsHeld(skeleton).flatMap((rows) => RECORDS.map(({ name, standing }) => ({ name: `${name}, ${rows.review}, ${rows.inspection}`, standing: { ...standing, ...rows } })));
}

/** The stage kind a step runs, as a workflow file or the inspector module names it, and null for a rest and for the broad gate, which no role runs. */
function stageOfStep(step: Step): StageName | null {
  switch (step.is) {
    case "route":
      return "judgment";
    case "frame":
    case "build":
    case "round":
    case "fix-pass":
    case "inspection":
      return step.is;
    // The pass of a batch of line comments runs as a fix pass.
    case "comments":
      return "fix-pass";
    default:
      return null;
  }
}

describe("the skeletons Owlery holds", () => {
  it("names the Owl Chain's skeleton first, and runs it where no workflow was read", () => {
    expect(SKELETON_NAMES[0]).toBe(OWL_CHAIN_SKELETON);
    expect(skeletonOf(null)).toBe("rounds-then-inspection");
    expect(skeletonOf({ skeleton: "inspection-alone" })).toBe("inspection-alone");
  });

  it("runs each skeleton's stage kinds, then the inspection", () => {
    expect(stagesRun("rounds-then-inspection")).toEqual(["frame", "build", "round", "fix-pass", "judgment", "inspection"]);
    expect(stagesRun("inspection-alone")).toEqual(["frame", "build", "judgment", "inspection"]);
  });

  it("runs a role's stage where the skeleton holds a stage kind of that role, and the inspector's in each, so the approval line puts a role's place in the route from the stages the skeleton runs (H5)", () => {
    const roles = ["framer", "crafter", "proofer", "orchestrator", "inspector"] as const;
    expect(roles.map((role) => skeletonRuns("rounds-then-inspection", role))).toEqual([true, true, true, true, true]);
    expect(roles.map((role) => skeletonRuns("inspection-alone", role))).toEqual([true, true, false, true, true]);
  });
});

describe("the step under each skeleton", () => {
  it("is the ruling where the head's record holds a stage's question with no ruling, before the park and wherever the records stand, under a routing the skeleton refuses too (#1969, Q3)", () => {
    const unruledQuestions = [{ id: 1, asks: "Which store holds the drafts?", grounds: "The frame names none.", by: "crafter" as const, at: { stage: "build" as const, number: 1 }, options: [], default: null, line: 5 }];
    for (const skeleton of SKELETON_NAMES) {
      for (const rows of Object.values(JUDGED_ROWS)) {
        for (const { name, standing } of RECORDS) {
          for (const openQuestion of [false, true]) expect(stepUnder(skeleton, { ...standing, ...rows, openQuestion, unruledQuestions }), `${skeleton}, ${name}`).toEqual({ is: "ruling", at: { stage: "build", number: 1 }, asks: unruledQuestions });
        }
      }
    }
  });
});

describe("the step under rounds-then-inspection", () => {
  it("is the Owl Chain's order, whatever the routing's rows", () => {
    for (const rows of Object.values(JUDGED_ROWS)) {
      for (const { name, standing } of RECORDS) expect(stepUnder("rounds-then-inspection", { ...standing, ...rows }), name).toEqual(stepOwed({ ...standing, ...rows }));
    }
  });
});

describe("the step under inspection-alone", () => {
  it("is the Owl Chain's order under a routing whose Review row reads straight to the PR, and owes no round and no fix pass however many round records stand", () => {
    for (const { name, standing } of standingsHeld("inspection-alone")) {
      const step = stepUnder("inspection-alone", standing);
      expect(step, name).toEqual(stepOwed(standing));
      expect(["round", "fix-pass"], name).not.toContain(step.is);
    }
  });

  it("refuses every step but a park and the judgment of a route left to it where the routing's Review row reads through the review chain, naming the routing, the row, the skeleton and the routes it holds", () => {
    const says = `the routing ${DIRECTORY}/routing.md answers \`Review\` with \`through the review chain\`, and the work item's workflow runs the skeleton inspection-alone, which holds no route with that answer: it holds "Leave it to the orchestrator" until the orchestrator judges it, "Inspection only" and "Direct, left to your look", so change the route with "Route…" to "Leave it to the orchestrator" or "Inspection only"`;
    expect(skeletonRefusesSays("inspection-alone", NOTHING)).toBe(says);
    for (const inspection of ["the inspector", "none"] as const) {
      for (const { name, standing } of RECORDS) {
        const rows = { ...standing, review: "through the review chain" as const, inspection };
        if (name === "a route left and not judged") {
          expect(stepUnder("inspection-alone", rows), name).toEqual({ is: "route", built: false });
          continue;
        }
        expect(() => stepUnder("inspection-alone", rows), name).toThrow(new ChainStop(says));
      }
    }
    // A question that parks is read first: the batch's answer can change the route.
    expect(stepUnder("inspection-alone", { ...NOTHING, openQuestion: true })).toEqual({ is: "parked" });
    // A judgment that names a route of rounds still stops the next step.
    expect(() => stepUnder("inspection-alone", { ...NOTHING, left: { judged: { day: "2026-12-04", read: null, by: "orchestrator", grounds: "Small." } } })).toThrow(ChainStop);
  });
});

describe("the pass of a batch of line comments under each skeleton", () => {
  it("is owed under a skeleton that holds a fix pass, and refused, naming the batch and the skeleton, under one that holds none", () => {
    const comments = { batch: 4, open: [2] };
    for (const skeleton of SKELETON_NAMES) {
      const standing = { ...NOTHING, ...(rowsHeld(skeleton)[0] ?? {}), built: true, comments };
      if (SKELETONS[skeleton].stages.some(({ stage }) => stage === "fix-pass")) expect(stepUnder(skeleton, standing), skeleton).toEqual({ is: "comments", batch: 4, open: [2] });
      else expect(() => stepUnder(skeleton, standing), skeleton).toThrow(new ChainStop(commentsRefusedSays(skeleton, 4)));
    }
    expect(commentsRefusedSays("inspection-alone", 4)).toBe("the work item holds batch 4 of the person's line comments, and its workflow runs the skeleton inspection-alone, which holds no fix pass to run their pass as");
  });
});

describe("what holds under every skeleton", () => {
  for (const skeleton of SKELETON_NAMES) {
    describe(skeleton, () => {
      it("owes no stage kind it does not run, and the step is a function of the records alone (invariant 4)", () => {
        const runs = stagesRun(skeleton);
        for (const { name, standing } of standingsHeld(skeleton)) {
          const step = stepUnder(skeleton, standing);
          const stage = stageOfStep(step);
          if (stage !== null) expect(runs, name).toContain(stage);
          expect(stepUnder(skeleton, structuredClone(standing)), name).toEqual(step);
        }
      });

      it("is written, where nobody chose a route, a routing it holds a route of, which its own order does not refuse (acceptance row 5)", () => {
        expect(SKELETONS[skeleton].routes).toContain(SKELETONS[skeleton].unchosen);
        const rows = routeRows(routingText("1-work", "feature", "2026-12-04", null, null, null, new Map(), null, false, skeleton));
        expect(rows).not.toBeNull();
        expect(() => stepUnder(skeleton, { ...NOTHING, review: rows?.review ?? "through the review chain", inspection: rows?.inspection ?? "the inspector" })).not.toThrow();
        expect(rows?.review).toBe(JUDGED_ROWS[SKELETONS[skeleton].unchosen].review);
      });

      it("gives each pair it runs that reviews, inspects or judges a grant that writes nowhere (invariant 3)", () => {
        const pairs = [...SKELETONS[skeleton].stages, INSPECTION_PAIR];
        const judging = pairs.filter(({ role }) => role === "proofer" || role === "inspector" || role === "orchestrator");
        expect(judging).toContainEqual(INSPECTION_PAIR);
        for (const pair of judging) expect(grantOf(pair).writes, `${pair.role} at ${pair.stage}`).toBe("nowhere");
      });

      it("owes no inspection and no cleared step where a check of the module does not hold at the head (invariant 5)", () => {
        for (const { name, standing } of standingsHeld(skeleton)) {
          const step = stepUnder(skeleton, standing);
          if (step.is === "inspection" || step.is === "cleared") expect(gateHolds(standing), name).toBe(true);
        }
        const unheld = { ...NOTHING, ...rowsHeld(skeleton)[0]!, rounds: REVIEWED, inspection: "the inspector" as const, gateCommit: A, sinceGate: ["src/a.ts"], inspected: B, verdicts: [verdict("cleared", A)], verdictCommit: A, clearedCommit: A };
        expect(stepUnder(skeleton, unheld)).toMatchObject({ is: "gate", head: HEAD });
        // A check of the module beyond the broad gate holds by its own newest run and input (H4 of #768): where the broad gate holds and `lint` does not, the skeleton owes the gate's step for `lint`, and neither the inspection nor the cleared step.
        const [inspected] = rowsHeld(skeleton).filter(({ inspection }) => inspection === "the inspector");
        const gated = { ...NOTHING, ...inspected!, rounds: REVIEWED, checks: [LINT, ...NOTHING.checks], gateCommit: A, inspected: A, verdicts: [verdict("cleared", A)], verdictCommit: A, clearedCommit: A, sinceCleared: [] };
        expect(stepUnder(skeleton, { ...gated, beyond: [{ name: "lint", commit: B, holds: false, inputUnread: null }] })).toMatchObject({ is: "gate", head: HEAD, check: "lint" });
        expect(stepUnder(skeleton, { ...gated, beyond: [{ name: "lint", commit: A, holds: true, inputUnread: null }] })).toMatchObject({ is: "cleared", at: A });
      });

      it("clears one commit, and owes the inspection again where a commit after it changed more than the closing records (invariant 2)", () => {
        const [rows] = rowsHeld(skeleton).filter(({ inspection }) => inspection === "the inspector");
        const gated = { ...NOTHING, ...rows!, rounds: REVIEWED, gateCommit: A, inspected: A, verdicts: [verdict("cleared", A)], verdictCommit: A, clearedCommit: A };
        expect(stepUnder(skeleton, { ...gated, sinceCleared: [{ path: `${DIRECTORY}/${GATE_FILE}`, on: "head" }, { path: `${DIRECTORY}/${INSPECTION_FILE}`, on: "head" }] })).toMatchObject({ is: "cleared", at: A });
        for (const lapsed of [{ path: "src/a.ts", on: "head" as const }, { path: `${DIRECTORY}/routing.md`, on: "head" as const }, { path: null, on: "unread" as const, merge: B, why: "git refused" }]) {
          expect(stepUnder(skeleton, { ...gated, inspected: B, sinceCleared: [lapsed] }), String(lapsed.path)).toMatchObject({ is: "inspection", commit: B, run: 2 });
        }
      });

      it("is cleared only where the newest verdict clears and the broad gate holds, the one step the pull request stage follows (invariant 7)", () => {
        for (const { name, standing } of standingsHeld(skeleton)) {
          if (stepUnder(skeleton, standing).is !== "cleared") continue;
          expect(standing.clearedCommit, name).not.toBeNull();
          expect(standing.verdicts.at(-1)?.is, name).toBe("cleared");
          expect(gateHolds(standing), name).toBe(true);
        }
        expect(standingsHeld(skeleton).some(({ standing }) => stepUnder(skeleton, standing).is === "cleared")).toBe(true);
        // The same where the module holds a second check: a verdict that clears is not the cleared step while `lint` does not hold.
        const [inspected] = rowsHeld(skeleton).filter(({ inspection }) => inspection === "the inspector");
        const lapsed = { ...NOTHING, ...inspected!, rounds: REVIEWED, checks: [LINT, ...NOTHING.checks], gateCommit: A, inspected: A, verdicts: [verdict("cleared", A)], verdictCommit: A, clearedCommit: A, sinceCleared: [] };
        expect(stepUnder(skeleton, { ...lapsed, beyond: [{ name: "lint", commit: B, holds: false, inputUnread: null }] }).is).not.toBe("cleared");
      });
    });
  }
});
