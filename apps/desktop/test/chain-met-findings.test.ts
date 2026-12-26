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
import { askBlock, builds, clean, crafterRouting, fixes, framedFiles, judges, leavesBlock, linedRecord, metBlock, noted, planOf, roles, roundRecord, runSection } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, commitAll, status, write } from "./chain-work-item";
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

/** How a chain ended, and each of its stages with how it ended. */
const stagesOf = (chain: Awaited<ReturnType<typeof ended>>): [string, string[]] => [chain.state, chain.stages.map(({ kind, state }) => `${kind} ${state}`)];

describe("a finding a stage of the chain met outside its work item", () => {
  it("is a step by the role, in the commit of the frame's record and of the phase's, sorted by what the stage says it costs (S1, S2)", async () => {
    const { adapter } = noted(
      roles({
        framer: (cwd) => {
          for (const [file, text] of Object.entries(framedFiles(planOf([""])))) if (file.startsWith("frame/")) write(cwd, `${DIRECTORY}/${file}`, text);
          return metBlock("The framer's finding.", "stops");
        },
        // Neither finding's fence closes, and an action stands under the first and a question under the second.
        crafter: (cwd, prompt) => `${builds(cwd, prompt) ?? ""}\n${metBlock("The build's finding.", "convenience").replace(/```\n$/u, "")}\n${leavesBlock("Publish the page.", "`make`", "It leaves the machine.")}\n${metBlock("The build's other finding.", "convenience").replace(/```\n$/u, "")}\n${askBlock({ asks: "Which store?", grounds: "The frame names none." })}`,
        orchestrator: judges,
        proofer: clean,
      }),
    );
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, request: 1 });
    const { worktree, ...item } = workItems[0]!;
    git(worktree, "reset", "--quiet", "--hard", item.baseCommit ?? "main");
    write(worktree, `${DIRECTORY}/routing.md`, crafterRouting(branchOf(item as { branch: string })).replace("| Planning | the session |", "| Planning | framer |"));
    write(worktree, `${DIRECTORY}/issue.md`, "# Issue #52: a role session frames the work\n");
    commitAll(worktree, "chore: declare the work item's routing");
    expect(await c.startChain(1)).toBe("done");
    expect(stagesOf(await ended(c))).toEqual(["rested", ["frame finished", "build finished", "ruling finished", "round finished"]]);
    expect(added(worktree, "chore: record the frame of the work item")).toEqual([[`${FILES}The framer's finding.`, "framer"]]);
    expect(added(worktree, "chore: record phase 1 of the build")).toEqual([["Publish the page.", "crafter"], [`${KEPT}The build's finding.`, "crafter"], [`${KEPT}The build's other finding.`, "crafter"]]);
    expect(recorded(worktree).steps).toHaveLength(4);
    expect(recorded(worktree).stageQuestions.map(({ asks }) => asks)).toEqual(["Which store?"]);
  });

  it("is a step by the role, in the commit of the round's record, of the judgment's, of the fix pass's and of the verdict, and the inspection stands cleared at the head (S1, S6)", async () => {
    const { adapter } = noted(
      roles({
        crafter: (cwd, prompt) => `${fixes(cwd, prompt)}\n${metBlock("The fix pass's finding.", "misstates")}`,
        proofer: (given) => `${given.round === 1 ? `${metBlock("The round's finding.", "loses")}\n` : ""}${given.round === 1 ? linedRecord(given.heading, given.target, [1, 2], { should: [2] }) : roundRecord(given.heading, given.target, [], ["round-1#1", "round-1#2"])}`,
        orchestrator: (prompt) => `${metBlock("The orchestrator's finding.", "unsettled")}\n${judges(prompt)}`,
        inspector: (given) => `${metBlock("The inspector's finding.", "exposes")}\n${runSection(given, "cleared", given.owed)}`,
      }),
    );
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const { worktree } = workItems[0]!;
    expect(await c.startChain(1)).toBe("done");
    const [state, stages] = stagesOf(await ended(c));
    expect([state, stages]).toEqual(["rested", ["round finished", "judgment finished", "fix-pass finished", "round finished", "gate finished", "inspection finished", "pull-request finished"]]);
    expect(added(worktree, "chore: record review round 1")).toEqual([[`${FILES}The round's finding.`, "proofer"]]);
    expect(added(worktree, "chore: record the fix pass of round 1")).toEqual([[`${FILES}The fix pass's finding.`, "crafter"]]);
    expect(added(worktree, "chore: record the inspector's verdict")).toEqual([[`${FILES}The inspector's finding.`, "inspector"]]);
    expect(added(worktree, "chore: record the orchestrator's judgment after round 1")).toEqual([[`${FILES}The orchestrator's finding.`, "orchestrator"]]);
    expect(recorded(worktree).steps.map(({ state }) => state)).toEqual(["left", "left", "left", "left"]);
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
      expect.objectContaining({ does: `${FILES}The round's finding.`, by: "proofer", state: "left", grounds: expect.stringContaining("on the word of the proofer") as string }),
      expect.objectContaining({ does: `${FILES}The inspector's finding.`, by: "inspector", state: "left", how: expect.stringContaining("costs: minor") as string, grounds: expect.stringContaining("a cost is one of `loses`") as string }),
    ]);
    for (const record of [ROUND, `${DIRECTORY}/inspection.md`]) expect(readsHead(worktree, record)).not.toContain("met:");
    const at = git(worktree, "rev-parse", "HEAD").trim();
    await c.until(() => (at.startsWith(c.workItem(1)?.commits?.[0]?.hash ?? "-") && c.workItem(1)?.inspection?.state === "cleared" ? true : undefined));
  });
});
