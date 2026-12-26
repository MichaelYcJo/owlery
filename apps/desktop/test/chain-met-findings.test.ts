// layer: daemon
// What the stages of the daemon's chain met outside their work item (#2015),
// over a chain whose framer, crafter, proofer, orchestrator and inspector each
// hand a finding over: the step each leaves in the commit of its own record,
// and the records those commits hold without it. How a block becomes a step
// is `met-findings.test.ts`'s, and which change of `decisions.md` leaves an
// inspection standing `left-steps.test.ts`'s. Every session runs on the fake
// adapter, and no case starts an agent.
import { afterEach, describe, expect, it } from "vitest";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { builds, clean, crafterRouting, framedFiles, judges, metBlock, noted, phaseOf, planOf, proofs, roles, runSection } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, TODAY, commitAll, status, write } from "./chain-work-item";
import { DECISIONS, ROUND, ended, readsHead, recorded, under } from "./cut-stages";
import { branchOf, git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

const FILES = "File an issue for a finding outside this work: ";
const KEPT = "Kept in the list, a finding outside this work: ";
/** The steps the commit under the subject added to the record of decisions. */
const added = (worktree: string, subject: string): [string, string | null][] => {
  const [commit = ""] = under(worktree, subject);
  const at = (rev: string): string => (git(worktree, "ls-tree", "--name-only", rev, "--", DECISIONS).trim() === "" ? "" : readsHead(worktree, DECISIONS, rev));
  const before = readDecisionRecord(at(`${commit}~1`)).steps.length;
  return readDecisionRecord(at(commit)).steps.slice(before).map(({ does, by }) => [does, by]);
};

describe("a finding a stage of the chain met outside its work item", () => {
  it("is a step by the role, in the commit of the stage's own record, for the frame, a build, a round, a judgment, a fix pass and the inspection, sorted by what the stage says it costs, and the inspection stands cleared at the head (S1, S2, S6)", async () => {
    const { adapter } = noted(
      roles({
        framer: (cwd) => {
          for (const [file, text] of Object.entries(framedFiles(planOf([""])))) if (file.startsWith("frame/")) write(cwd, `${DIRECTORY}/${file}`, text);
          return metBlock("The framer's finding.", "stops");
        },
        crafter: (cwd, prompt) => `${builds(cwd, prompt) ?? ""}\n${phaseOf(prompt) === 0 ? metBlock("The fix pass's finding.", "misstates") : metBlock("The build's finding.", "convenience")}`,
        proofer: (given) => `${given.round === 1 ? `${metBlock("The round's finding.", "loses")}\n` : ""}${proofs(given)}`,
        orchestrator: (prompt) => `${metBlock("The orchestrator's finding.", "unsettled")}\n${judges(prompt)}`,
        inspector: (given) => `${metBlock("The inspector's finding.", "exposes")}\n${runSection(given, "cleared", given.owed)}`,
      }),
    );
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, request: 1 });
    const { worktree, ...item } = workItems[0]!;
    git(worktree, "reset", "--quiet", "--hard", item.baseCommit ?? "main");
    write(worktree, `${DIRECTORY}/routing.md`, crafterRouting(branchOf(item), { route: "whole", destination: "stop", answered: TODAY }).replace("| Planning | the session |", "| Planning | framer |"));
    write(worktree, `${DIRECTORY}/issue.md`, "# Issue #52: a role session frames the work\n");
    commitAll(worktree, "chore: declare the work item's routing");
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, chain.stages.map(({ kind, state }) => [kind, state]).filter(([, state]) => state !== "finished")]).toEqual(["rested", []]);

    expect(added(worktree, "chore: record the frame of the work item")).toEqual([[`${FILES}The framer's finding.`, "framer"]]);
    expect(added(worktree, "chore: record phase 1 of the build")).toEqual([[`${KEPT}The build's finding.`, "crafter"]]);
    expect(added(worktree, "chore: record review round 1")).toEqual([[`${FILES}The round's finding.`, "proofer"]]);
    expect(added(worktree, "chore: record the fix pass of round 1")).toEqual([[`${FILES}The fix pass's finding.`, "crafter"]]);
    expect(added(worktree, "chore: record the inspector's verdict")).toEqual([[`${FILES}The inspector's finding.`, "inspector"]]);
    // The same words of the orchestrator's stand once, whichever of its judgments said them.
    expect(recorded(worktree).steps.filter(({ by }) => by === "orchestrator").map(({ does }) => does)).toEqual([`${FILES}The orchestrator's finding.`]);
    expect(recorded(worktree).steps.map(({ state }) => state)).toEqual(Array.from({ length: 6 }, () => "left"));
    const at = git(worktree, "rev-parse", "HEAD").trim();
    await c.until(() => (at.startsWith(c.workItem(1)?.commits?.[0]?.hash ?? "-") && c.workItem(1)?.inspection?.state === "cleared" ? true : undefined));
    expect(status(worktree)).toEqual([]);
  });

  it("fails no stage where it stands inside the record the stage hands back, or does not read, and that record holds none of it (S1, S3)", async () => {
    const { adapter, started } = noted(
      roles({
        proofer: (given) => clean(given).replace("## Findings\n", `## Findings\n\n${metBlock("The round's finding.", "loses")}`),
        inspector: (given) => `${runSection(given)}\n${metBlock("The inspector's finding.", "minor")}`,
      }),
    );
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const { worktree } = workItems[0]!;
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "inspector"]);
    expect(recorded(worktree).steps).toEqual([
      expect.objectContaining({ does: `${FILES}The round's finding.`, by: "proofer", state: "left" }),
      expect.objectContaining({ does: `${FILES}The inspector's finding.`, by: "inspector", state: "left", how: expect.stringContaining("costs: minor") as string, grounds: expect.stringContaining("a cost is one of `loses`") as string }),
    ]);
    for (const record of [ROUND, `${DIRECTORY}/inspection.md`]) expect(readsHead(worktree, record)).not.toContain("met:");
    const at = git(worktree, "rev-parse", "HEAD").trim();
    await c.until(() => (at.startsWith(c.workItem(1)?.commits?.[0]?.hash ?? "-") && c.workItem(1)?.inspection?.state === "cleared" ? true : undefined));
  });
});
