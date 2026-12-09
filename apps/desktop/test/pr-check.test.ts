// layer: daemon
// The pull request check: the scripts under `pr-check/` at the top of the
// repository, which the workflow of a connected repository fetches and runs
// on GitHub. Each case runs the check as that workflow does, with `python3`
// in a temporary repository and a pull request's payload in
// `GITHUB_EVENT_PATH`.
//
// This file holds the check's reading of the records a daemon's chain left
// on the fake adapter, run to its rest: the one place where the daemon's own
// records meet the check. Its reading of records built by hand stands in
// `pr-check-records.test.ts`.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { roles, runSection } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { world } from "./worlds";
import { git } from "./repositories";
import { check, cleanups, runsTheCheck } from "./pr-check-cases";

runsTheCheck(__filename);

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

describe("the pull request check", () => {
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  it("passes the records a cleared chain of one round and one small fix pass left, as a ready pull request with no body: no round 2, the gate's record, and the inspection whose verdict block confirms the fix pass's close and names the fix pass's session among the builders and another as the judge, in a commit that also carries the row of the write the inspector was refused, its command allowed, and, before the verdict, owes the inspector's confirmation (#127, #579, S11)", async () => {
    // The first start stops at the inspection: its inspector answers with no section until the case lets it.
    let inspects = false;
    // The inspector asks to write a file and to run a command: its grant refuses the write, which is a row of `trail/refusals.md` in the commit that carries the inspection, and allows the command, which the sandbox bounds.
    const asks = (_prompt: string, role?: { role: string }) => (role?.role === "inspector" ? [{ tool: "Write", action: "write" as const, path: "notes.md", text: "notes.md" }, { tool: "Bash", action: "run" as const, path: null, text: "pnpm -r run check" }] : []);
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { bound: null, roleAdapter: roles({ inspector: (given) => (inspects ? runSection(given, "cleared", given.owed) : "No section.") }, { asks }) });
    const a = workItems[0]!;
    const worktree = { base: join(a.worktree, ".."), repo: a.worktree };
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "stopped");
    // The fix pass is one small commit, so the chain ran the gate after it and no round 2, and the check owes the inspector's confirmation in place of that round (#579): the run of the broad gate prints it, and a run with no inspection written fails on it.
    expect(existsSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/trail/rounds/round-2.md"))).toBe(false);
    const owed = check(worktree, "ready", true);
    expect(owed.output).toContain("so no verifying round is owed: the inspector's confirmation is owed");
    expect(owed.exit, owed.output).toBe(0);
    const unconfirmed = check(worktree, "ready");
    expect(unconfirmed.output).toContain("the inspector's confirmation is owed");
    expect(unconfirmed.exit).toBe(1);

    inspects = true;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    // The daemon's own records, read by the check's Python: the round, the run block and the verdict block with the inspector's confirmation and the daemon's lines.
    const cleared = check(worktree, "ready", false, false);
    expect(cleared.exit, cleared.output).toBe(0);
    for (const file of ["round-", "gate.md", "inspection.md:"]) expect(cleared.output, file).not.toContain(file);
    expect(readFileSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/inspection.md"), "utf8")).toContain("\nconfirms: round-1#1\nVerdict: cleared\nbuilt-by: ");
    expect(git(a.worktree, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n")).toEqual(["chore: record the inspector's verdict", "", "agentory/threads/1795388700-cleared-work/inspection.md", "agentory/threads/1795388700-cleared-work/trail/refusals.md"]);
    expect(readFileSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/trail/refusals.md"), "utf8")).toMatch(/\n\| inspection 1 \| inspector \| Write \| writes a file \| no-write \|\n$/u);
    expect(readFileSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/inspection.md"), "utf8")).toMatch(/\nbuilt-by: the session, fake-\d+\ninspected-by: fake-\d+\nmodel: fake\nrules: owlery 0\.0\.2\nworkflow: owl-chain\ninspector: owl-chain\n```\n/u);
    // A body with no inspection section has its section named as not read, and the same records pass with it.
    const ready = check(worktree, "ready");
    expect(ready.exit, ready.output).toBe(0);
    expect(ready.output).toContain("not read: an inspection section in the pull request's body, since it holds no `<!-- owlery:inspection -->` line and no `<!-- /owlery:inspection -->` line");
  });

  it("passes the records a cleared chain left after a fix pass over the bound of `Small change`, which round 2 read, with no confirms line (S11)", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles() });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(existsSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/trail/rounds/round-2.md"))).toBe(true);
    expect(readFileSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/inspection.md"), "utf8")).not.toContain("confirms:");
    const cleared = check({ base: join(a.worktree, ".."), repo: a.worktree }, "ready", false, false);
    expect(cleared.exit, cleared.output).toBe(0);
  });
});
