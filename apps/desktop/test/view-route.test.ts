// layer: logic
import { describe, expect, it } from "vitest";
import { type FormPlan } from "../src/renderer/view/form";
import { ROUTE_MODELS_SAY, routeDialog, routeFields, routeModelsSays, routeOf, routeOpening } from "../src/renderer/view/route";

// A plan's answer as the form holds it: a clone whose checkout stands on `feature`.
const PLAN: FormPlan = {
  repo: "/r/project",
  branch: "owlery/amber-heron",
  worktree: "/w/project/amber-heron",
  localBases: ["feature", "main", "owlery/fix-the-login-bug"],
  remoteBases: ["origin/main", "origin/release"],
  held: [{ branch: "feature", folder: "/r/project" }],
  defaultBase: "origin/main",
  setupCommand: null,
  includes: false,
  disk: null,
  owl: false,
  defaultBranch: "main",
  personMerges: ["~DEFAULT_BRANCH"],
};

describe("routeFields", () => {
  const OWL: FormPlan = { ...PLAN, owl: true, localBases: [...PLAN.localBases, "release/v0.3.0"] };

  it("stands on the whole Owl Chain and the pull request, with their hints, on a repository on the owl chain, and sends them (scenario 6)", () => {
    const fields = routeFields(OWL, "/r/project", false, "whole", "pull-request", "origin/main");
    expect(fields).toEqual({
      shown: true,
      route: "whole",
      routeHint: "Review rounds, the broad gate, and an inspection by an agent that built none of the work.",
      destinationShown: true,
      destinations: [
        { value: "pull-request", label: "Open the pull request" },
        { value: "stop", label: "Stop at the branch" },
      ],
      destination: "pull-request",
      destinationHint: "Owlery opens the pull request once the inspection is cleared.",
    });
    expect(routeOf(fields)).toEqual({ route: "whole", destination: "pull-request" });
  });

  it("offers a merge into the base, without its remote's name, where the base matches no pattern of the branches the person merges, and names them in the hint (scenario 6)", () => {
    const fields = routeFields({ ...OWL, personMerges: ["~DEFAULT_BRANCH", "production"] }, "/r/project", false, "inspection", "merge", "origin/release");
    expect(fields.destinations.at(-1)).toEqual({ value: "merge", label: "Merge into release" });
    expect(fields.destination).toBe("merge");
    expect(fields.destinationHint).toBe("Owlery merges the pull request into release once its inspection is cleared at its head and every check has passed, concluded neutral or was skipped. It never merges into a branch you merge: main, production.");
    expect(routeFields(OWL, "/r/project", false, "whole", "merge", "release/v0.3.0").destinations.at(-1)?.label).toBe("Merge into release/v0.3.0");
    // Patterns that leave out the default branch keep it among the branches the hint names, first.
    expect(routeFields({ ...OWL, personMerges: ["production"] }, "/r/project", false, "whole", "merge", "release/v0.3.0").destinationHint).toBe("Owlery merges the pull request into release/v0.3.0 once its inspection is cleared at its head and every check has passed, concluded neutral or was skipped. It never merges into a branch you merge: main, production.");
    const leftOut = routeFields({ ...OWL, personMerges: ["production"] }, "/r/project", false, "whole", "merge", "origin/main");
    expect(leftOut.destinations.map(({ value }) => value)).toEqual(["pull-request", "stop"]);
    // A base the patterns match offers no merge, and a merge chosen gives way to the pull request.
    const intoMain = routeFields(OWL, "/r/project", false, "whole", "merge", "origin/main");
    expect([intoMain.destinations.map(({ value }) => value), intoMain.destination]).toEqual([["pull-request", "stop"], "pull-request"]);
  });

  it("leaves Stop at the branch alone under the review alone, hides When it is done under the direct route, and sends that route with no destination (scenario 6)", () => {
    const review = routeFields(OWL, "/r/project", false, "review", "pull-request", "release/v0.3.0");
    expect([review.destinations, review.destination, review.routeHint]).toEqual([[{ value: "stop", label: "Stop at the branch" }], "stop", "Review rounds and nothing after them. The pull request's check fails, since no inspection clears it."]);
    expect(routeOf(review)).toEqual({ route: "review", destination: "stop" });
    const direct = routeFields(OWL, "/r/project", false, "direct", "stop", "main");
    expect([direct.destinationShown, direct.routeHint]).toEqual([false, "One agent makes the change in this pane, with no records. Its pull request is not judged, and the pane's agent opens it."]);
    expect(routeOf(direct)).toEqual({ route: "direct", destination: null });
  });

  it("hides both fields and sends no route where the form registers a repository alone, where the repository is not on the owl chain, and before the plan of the folder answers (scenario 6)", () => {
    for (const [plan, repo, only] of [[OWL, "/r/project", true], [PLAN, "/r/project", false], [OWL, "/r/other", false], [null, "/r/project", false]] as const) {
      const fields = routeFields(plan, repo, only, "review", "stop", "main");
      expect([fields.shown, routeOf(fields)], `${repo} ${String(only)}`).toEqual([false, undefined]);
    }
  });
});

describe("routeOpening", () => {
  it("opens on the work item's route and destination where the field offers them, on Leave it to the orchestrator where the route was left to it, judged or not, and on the whole Owl Chain and the pull request for a routing's direct that keeps its records, the orchestrator's judged direct among them, and for no route (scenario 6)", () => {
    const judged = { day: "2026-11-30", read: "c".repeat(40), by: "orchestrator" as const, grounds: "One file of copy." };
    expect(routeOpening({ route: "inspection", destination: "merge" })).toEqual({ route: "inspection", destination: "merge" });
    expect(routeOpening({ route: "review", destination: "stop" })).toEqual({ route: "review", destination: "stop" });
    expect(routeOpening({ route: "direct", destination: null }).route).toBe("direct");
    expect(routeOpening({ route: "left", destination: "stop", left: { judged: null } })).toEqual({ route: "left", destination: "stop" });
    expect(routeOpening({ route: "inspection", destination: "pull-request", left: { judged } })).toEqual({ route: "left", destination: "pull-request" });
    // A routing's direct with a destination, which the orchestrator judged or whose block the person removed, is no route the field offers.
    expect(routeOpening({ route: "direct", destination: "pull-request", left: { judged } })).toEqual({ route: "whole", destination: "pull-request" });
    expect(routeOpening({ route: "direct", destination: "pull-request" })).toEqual({ route: "whole", destination: "pull-request" });
    expect(routeOpening(null)).toEqual({ route: "whole", destination: "pull-request" });
    expect(routeOpening(undefined)).toEqual({ route: "whole", destination: "pull-request" });
  });
});

describe("routeDialog", () => {
  const OWL: FormPlan = { ...PLAN, owl: true };

  it("holds the form's fields for the work item's repository and stored base, offers no merge into a base the branches the person merges match, and Stop at the branch alone under Review only (scenario 6)", () => {
    const intoMain = routeDialog(OWL, "/r/project", "whole", "merge", "origin/main");
    expect([intoMain.shown, intoMain.destinations.map(({ value }) => value), intoMain.destination, intoMain.says]).toEqual([true, ["pull-request", "stop"], "pull-request", ""]);
    expect(routeDialog(OWL, "/r/project", "inspection", "merge", "origin/release").destinations.at(-1)).toEqual({ value: "merge", label: "Merge into release" });
    const review = routeDialog(OWL, "/r/project", "review", "pull-request", "main");
    expect([review.destinations, review.destination]).toEqual([[{ value: "stop", label: "Stop at the branch" }], "stop"]);
  });

  it("adds to the hint of Direct, no records that the panes opened before the change carry the Owl Chain, and to no other route's (scenario 6)", () => {
    expect(routeDialog(OWL, "/r/project", "direct", "pull-request", "main").routeHint).toBe("One agent makes the change in this pane, with no records. Its pull request is not judged, and the pane's agent opens it. Panes opened before the change carry the Owl Chain until you close them.");
    expect(routeDialog(OWL, "/r/project", "whole", "pull-request", "main").routeHint).toBe("Review rounds, the broad gate, and an inspection by an agent that built none of the work.");
  });

  it("says that the repository is not on the Owl Chain and holds no field where its plan says so, and says nothing and holds no field before the plan answers or where it was refused (scenario 6)", () => {
    const off = routeDialog(PLAN, "/r/project", "whole", "pull-request", "main");
    expect([off.shown, off.says]).toEqual([false, "This repository is not on the Owl Chain, so its work items have no route."]);
    for (const plan of [null, { repo: "/r/project", error: "no such folder" }] as const) {
      const fields = routeDialog(plan, "/r/project", "whole", "pull-request", "main");
      expect([fields.shown, fields.says]).toEqual([false, ""]);
    }
  });
});

describe("routeModelsSays", () => {
  it("says under a route the person chose that its stages run on the models of Settings and that only a route left to the orchestrator has its models chosen, where the form hands the work over, and nothing under the orchestrator's route, the direct route or a pane (S17)", () => {
    for (const route of ["whole", "inspection", "review"] as const) {
      expect(routeModelsSays(route, true), route).toBe(ROUTE_MODELS_SAY);
      expect(routeModelsSays(route, false), route).toBe("");
    }
    expect([routeModelsSays("left", true), routeModelsSays("direct", true)]).toEqual(["", ""]);
    expect(ROUTE_MODELS_SAY).toBe("Its stages run on the models of Settings. Only a route left to the orchestrator has its models chosen for the work item.");
  });
});
