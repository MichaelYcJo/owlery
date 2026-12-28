// layer: daemon
// The pull request check's body arm (`pr-check/`) over the body a daemon's
// pull request stage wrote for a chain it ran to its rest on the fake
// adapter: the one place where the daemon's body meets the check. The case
// runs the check as the workflow on GitHub does, with `python3` in the
// chain's worktree and the pull request's payload. The arm's reading of a
// body built by hand stands in `pr-check-body-section.test.ts`.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { roles } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { world } from "./worlds";
import { cleanups, run, runsTheCheck } from "./pr-check-cases";
import { git } from "./repositories";

runsTheCheck(__filename);

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

describe("the pull request check", () => {
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  it("passes a ready pull request whose body is the one the daemon's pull request stage wrote for a cleared chain of two rounds and one fix pass, the back of the inspection with each stage's cost and the commit whose message closes an issue among it, and names no line of it", async () => {
    const usage = { costUsd: 0.25, converted: true, models: [{ model: "fake", inputTokens: 1000, outputTokens: 200, cacheReadTokens: 3000, cacheWriteTokens: 400, costUsd: 0.25 }] };
    const { c, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({}, { usage: () => usage }) });
    const a = workItems[0]!;
    git(a.worktree, "commit", "--quiet", "--allow-empty", "-m", "fix: greet the person\n\nFixes #12");
    const closing = git(a.worktree, "rev-parse", "--short=7", "HEAD").trim();
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const created = gh.calls().findIndex((call) => call[1] === "create");
    const body = gh.bodies()[created] ?? "";
    expect(body).toContain("\n<!-- /owlery:inspection -->\n\n<!-- owlery:back -->\n## Inspection sheet\n\nThe messages of the commits below hold words by which GitHub can close an issue");
    expect(body).toContain(`\n- \`${closing}\` says \`Fixes #12\`.\n`);
    expect(body).toContain("\n| Round 1 | | | under 1 min | 1,000 / 200 | 3,000 / 400 | $0.25 converted | |\n");
    const passed = await run({ base: join(a.worktree, ".."), repo: a.worktree }, { body });
    expect(passed.exit, passed.output).toBe(0);
    expect(passed.output).not.toContain("the pull request's body");
  });
});
