// layer: logic
// Which stages of the daemon's chain a work item runs
// (`src/daemon/route-stages.ts`), by its route, its workflow's skeleton and
// its routing's `Planning` and `Implementation` rows, as the lists carry
// them. Which budgets the expectation then names stands in
// `expected-spend.test.ts`.
import { describe, expect, it } from "vitest";
import { stagesOf } from "../src/daemon/route-stages";
import type { RouteChoice } from "../src/shared/protocol-route";
import type { WorkItemRoles } from "../src/shared/protocol-work-item";

/** Every stage the Owl Chain's skeleton runs, in its order. */
const WHOLE = ["frame", "build", "round", "fix-pass", "judgment", "inspection"];

/** The roles of a routing that gives the plan to the framer and the build to the crafter. */
const CHAIN_ROLES: WorkItemRoles = { planning: "framer", implementation: "crafter" };

describe("the stages a work item runs (S14)", () => {
  it("runs every stage of the Owl Chain's skeleton under the whole chain, under a route left to the orchestrator until it is judged, and with no route, no skeleton and no roles", () => {
    const routes: (RouteChoice | null | undefined)[] = [{ route: "whole", destination: "pull-request" }, { route: "left", destination: "pull-request" }, null, undefined];
    expect(routes.map((route) => stagesOf({ route, skeleton: null, roles: CHAIN_ROLES }))).toEqual([WHOLE, WHOLE, WHOLE, WHOLE]);
    expect(stagesOf({})).toEqual(WHOLE);
  });

  it("leaves out the review round under the inspection alone, the inspection under the review alone, and both under a direct route with a destination, as a judged direct carries", () => {
    expect(stagesOf({ route: { route: "inspection", destination: "pull-request" } })).toEqual(["frame", "build", "fix-pass", "judgment", "inspection"]);
    expect(stagesOf({ route: { route: "review", destination: "stop" } })).toEqual(["frame", "build", "round", "fix-pass", "judgment"]);
    expect(stagesOf({ route: { route: "direct", destination: "merge" } })).toEqual(["frame", "build", "fix-pass", "judgment"]);
  });

  it("runs no stage on the person's direct route, which carries no destination", () => {
    expect(stagesOf({ route: { route: "direct", destination: null }, skeleton: "rounds-then-inspection", roles: CHAIN_ROLES })).toEqual([]);
  });

  it("leaves out the frame where the routing's roles stand and plan with no framer, and the build where they build with no crafter, a row that does not read among them", () => {
    expect(stagesOf({ roles: { planning: "the session", implementation: "crafter" } })).toEqual(["build", "round", "fix-pass", "judgment", "inspection"]);
    expect(stagesOf({ roles: { planning: "framer", implementation: null } })).toEqual(["frame", "round", "fix-pass", "judgment", "inspection"]);
    expect(stagesOf({ roles: null })).toEqual(WHOLE);
  });

  it("runs the stages of the skeleton the workflow names, with no review round and no fix pass under `inspection-alone`", () => {
    expect(stagesOf({ skeleton: "inspection-alone", route: { route: "left", destination: "pull-request" } })).toEqual(["frame", "build", "judgment", "inspection"]);
  });
});
