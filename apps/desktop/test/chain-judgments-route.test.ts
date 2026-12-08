// layer: daemon
// A work item's chain whose route is left to the orchestrator: the chain
// that runs the route it judged, as the daemon runs it from
// `Daemon#startChain`. The judgment of the route as it is written into the
// records stands in `stages-before-build.test.ts`, which calls the stage's
// functions. Every session runs on the fake adapter, on a temporary
// repository, and no case starts an agent.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routeJudgedSays } from "../src/daemon/chain/judgments";
import { routingText } from "../src/daemon/chain/routing";
import { reviewedSays } from "../src/daemon/chain/says";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { routeRows } from "../src/daemon/routing-declaration";
import type { Chain } from "../src/shared/protocol-chain";
import { judges, noted, roles } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, commitsAfterMain, head, write } from "./chain-work-item";
import { branchOf, git } from "./repositories";
import { sharedWorld } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for a run and shared by its files (`worlds.ts#sharedWorld`). */
const builtWork = sharedWorld("chain-run.ts", stageWorld, "built");

describe("a work item's chain", () => {
  describe("a chain whose route is left to the orchestrator", () => {
    const ROUTING = `${DIRECTORY}/routing.md`;
    const answerOf = (route: string) => (prompt: string): string => (prompt.startsWith("The judgment of the route") ? `I read the issue and the diff.\n\n\`\`\`iadd\nroute: ${route}\ngrounds: One file's greeting changes.\n\`\`\`\n` : judges(prompt));
    /** The work item `Cleared work` on the fake adapter whose orchestrator names the route given, its routing left to the orchestrator and committed, with `before` run on its worktree first. */
    const left = async (route: string, before: (worktree: string) => void = () => undefined) => {
      const noting = noted(roles({ orchestrator: answerOf(route) }));
      const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noting.adapter });
      const a = stood.workItems[0]!;
      before(a.worktree);
      write(a.worktree, ROUTING, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
      const routed = commitAll(a.worktree, "chore: declare the work item's routing");
      expect(await stood.c.startChain(a.id)).toBe("done");
      return { ...stood, a, routed, started: noting.started };
    };
    const stagesOf = (chain: Chain): [string, number, string][] => chain.stages.map(({ kind, round, state }) => [kind, round, state]);

    it("runs the judgment of the route first on a built branch, and under the inspection alone writes the judged routing, then the broad gate and the inspection with no round, and the chain clears", async () => {
      const { c, a, routed, started } = await left("inspection");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain)).toEqual([["route", 0, "finished"], ["gate", 0, "finished"], ["inspection", 0, "finished"], ["pull-request", 0, "finished"]]);
      expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator", "inspector"]);
      const prompt = started[0]?.prompt ?? "";
      expect(prompt.split("\n")[0]).toBe(`The judgment of the route of the work item \`${NAME}\`, in its worktree \`${a.worktree}\`. Every path below is from that worktree's top.`);
      expect(prompt).toContain("\n- The issue: the work item names none, so no issue's text is among what you read\n");
      expect(prompt).toContain("\nOwlery holds no cost of this repository's earlier work items.\n");
      expect(prompt).toContain("\nThe branch changed these paths outside the work item's directory against `main`, with the lines each added and removed:\n- `feature.txt`: 1 added, 0 removed\n");
      expect(prompt).toContain("diff --git a/feature.txt b/feature.txt");
      expect(prompt).not.toContain("diff --git a/agentory");
      const subjects = commitsAfterMain(a.worktree).map(({ subject }) => subject);
      expect(subjects).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record the orchestrator's judgment of the work item's route", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);
      expect(routeRows(git(a.worktree, "show", `HEAD:${ROUTING}`))).toMatchObject({ review: "straight to the PR", left: { judged: { day: TODAY, read: routed, grounds: "One file's greeting changes." } } });
    });

    it("runs round 1 after the judgment of the whole Owl Chain, and stops with the refusal's sentence where the answer names a route outside the four, with the routing as it was", async () => {
      const whole = await left("whole");
      const chain = await whole.c.chain(whole.a.id, "rested");
      expect(stagesOf(chain).slice(0, 2)).toEqual([["route", 0, "finished"], ["round", 1, "finished"]]);
      expect(routeRows(git(whole.a.worktree, "show", `HEAD:${ROUTING}`))?.review).toBe("through the review chain");

      const none = await left("none");
      const stopped = await none.c.chain(none.a.id, "stopped");
      expect(stopped.says).toBe("The orchestrator's judgment of the route failed: the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, and the answer named `none`.");
      expect(stagesOf(stopped)).toEqual([["route", 0, "failed"]]);
      expect(head(none.a.worktree)).toBe(none.routed);
      expect(routeRows(git(none.a.worktree, "show", `HEAD:${ROUTING}`))?.left).toEqual({ judged: null });
    });

    it("runs the review rounds after the judgment of the review alone, with the person's destination kept, and rests at `reviewed` with no broad gate and no inspection", async () => {
      const { c, a, started } = await left("review");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain).slice(0, 2)).toEqual([["route", 0, "finished"], ["round", 1, "finished"]]);
      expect(chain.stages.filter(({ kind }) => kind === "gate" || kind === "inspection" || kind === "pull-request")).toEqual([]);
      const last = chain.stages.filter(({ kind }) => kind === "round").at(-1)?.round ?? 0;
      expect(chain.says).toBe(reviewedSays(last));
      expect(started.map(({ role }) => role?.role)).not.toContain("inspector");
      expect(routeRows(git(a.worktree, "show", `HEAD:${ROUTING}`))).toMatchObject({ review: "through the review chain", inspection: "none", destination: "open the pull request", merge: "the person", left: { judged: { grounds: "One file's greeting changes." } } });
    });

    it("leaves the person's look as a step after the judgment of direct on a built branch, in the commit of the judged routing, runs no round, broad gate or inspection, and rests at `reviewed` with no round; with nothing built it writes no step, rests with the route chosen, and judges again once a build is committed", async () => {
      const looked = (route: string) => (prompt: string): string => (prompt.startsWith("The judgment of the route") ? `\`\`\`iadd\nroute: ${route}\ngrounds: Done is the person's eye.\nlook: Open \`feature.txt\` and read the greeting.\n\`\`\`\n` : judges(prompt));
      const record = `${DIRECTORY}/decisions.md`;
      const run = async (before: (worktree: string) => void = () => undefined) => {
        const noting = noted(roles({ orchestrator: looked("direct") }));
        const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noting.adapter });
        const a = stood.workItems[0]!;
        before(a.worktree);
        write(a.worktree, ROUTING, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
        const routed = commitAll(a.worktree, "chore: declare the work item's routing");
        expect(await stood.c.startChain(a.id)).toBe("done");
        return { ...stood, a, routed, started: noting.started };
      };
      const { c, a, routed, started } = await run();
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain)).toEqual([["route", 0, "finished"]]);
      expect(chain.says).toBe(reviewedSays(0));
      expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator"]);
      const last = commitsAfterMain(a.worktree).at(-1);
      expect(last).toMatchObject({ subject: "chore: record the orchestrator's judgment of the work item's route", paths: [record, ROUTING] });
      expect(routeRows(git(a.worktree, "show", `HEAD:${ROUTING}`))).toMatchObject({ review: "straight to the PR", inspection: "none", destination: "open the pull request", left: { judged: { read: routed, grounds: "Done is the person's eye." } } });
      expect(readDecisionRecord(git(a.worktree, "show", `HEAD:${record}`)).steps).toEqual([{ id: 1, does: "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.", how: "Open `feature.txt` and read the greeting.", grounds: "Done is the person's eye.", by: "orchestrator", state: "left" }]);
      // The inbox carries the step once the daemon has read the record again.
      expect(await c.until(() => (c.workItem(a.id)?.steps?.length === 1 ? c.workItem(a.id)?.steps : undefined))).toEqual(readDecisionRecord(git(a.worktree, "show", `HEAD:${record}`)).steps);

      const bare = await run((worktree) => git(worktree, "reset", "--quiet", "--hard", "HEAD~1"));
      const rested = await bare.c.chain(bare.a.id, "rested");
      expect(rested.says).toBe(routeJudgedSays("direct", false, false));
      expect(stagesOf(rested)).toEqual([["route", 0, "finished"]]);
      expect(existsSync(join(bare.a.worktree, record))).toBe(false);
      write(bare.a.worktree, "feature.txt", "A greeting\n");
      const build = commitAll(bare.a.worktree, "feat: greet");
      bare.c.messages.length = 0;
      expect(await bare.c.startChain(bare.a.id)).toBe("done");
      const again = await bare.c.chain(bare.a.id, "rested");
      expect(again.says).toBe(reviewedSays(0));
      expect(bare.started.filter(({ role }) => role?.role === "orchestrator")).toHaveLength(2);
      expect(routeRows(git(bare.a.worktree, "show", `HEAD:${ROUTING}`))?.left?.judged?.read).toBe(build);
      expect(readDecisionRecord(git(bare.a.worktree, "show", `HEAD:${record}`)).steps.map(({ id, state }) => [id, state])).toEqual([[1, "left"]]);
    });

    it("rests once the orchestrator judged a branch that holds the records alone, with the route chosen and that the chain goes on once the work is built, and runs no round on the records", async () => {
      const { c, a, started } = await left("inspection", (worktree) => git(worktree, "reset", "--quiet", "--hard", "HEAD~1"));
      const chain = await c.chain(a.id, "rested");
      expect(chain.says).toBe("The orchestrator judged the route: the inspection alone. The chain goes on once the work is built.");
      expect(stagesOf(chain)).toEqual([["route", 0, "finished"]]);
      expect(started[0]?.prompt).toContain("\nNothing is built yet: the branch changed no path outside the work item's directory against `main`.\n");
      expect(routeRows(git(a.worktree, "show", `HEAD:${ROUTING}`))?.left?.judged?.read).toBeNull();
    });
  });
});
