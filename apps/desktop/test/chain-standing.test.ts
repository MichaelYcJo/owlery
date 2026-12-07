// layer: process
// The standing of a work item's chain as `src/daemon/chain/standing.ts#standingOf`
// reads it from a repository, and the step `chain/step.ts#stepOwed` owes on
// it: the records, the plan and the verdicts at a head, and why a branch has
// no base to be read against (`whyNoBase`, `whyTookUnmerged`). Each case calls the
// two on a repository of its own or on a copy of the file's world, and
// starts no daemon. The step on a standing given as a value stands in
// `chain.test.ts`, and the chain the daemon runs on a step in the
// `chain-*.test.ts` files of the layer `pty`.
import { execFileSync } from "node:child_process";
import { appendFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ChainStop } from "../src/daemon/chain/says";
import { BASE_NAMED_IN_A_PANE, type ChainBase, standingOf, takenWorkSays, whyNoBase, whyTookUnmerged } from "../src/daemon/chain/standing";
import { routingText } from "../src/daemon/chain/routing";
import { readsAt } from "../src/daemon/commit-reads";
import { stepOwed } from "../src/daemon/chain/step";
import { commitInspection, crafterRouting, planOf, roundRecord } from "./chain-roles";
import { BRANCH, commandWorld } from "./chain-command-run";
import { type Cleanups, DIRECTORY, HEADING, TODAY, NAME, commitAll, head, status, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A repository on `main` whose routing names a crafter, committed, with no plan and no build: what a stage reads, and the read of the standing at its head. */
const crafted = () => {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const worktree = made.repo;
  const base = head(worktree);
  write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main"));
  commitAll(worktree, "chore: declare the routing");
  const read = () => standingOf(worktree, join(worktree, DIRECTORY), head(worktree), base, "worktree");
  return { worktree, base, read };
};

describe("the plan a crafter builds to, as the standing reads it (scenario 10 of #54)", () => {
  it("owes the rest `unplanned` where the routing names a crafter and the head holds no plan and no build", async () => {
    const { read } = crafted();
    expect(stepOwed(await read())).toEqual({ is: "unplanned" });
  });

  it("refuses a plan whose Status cell does not read, with the file and the line", async () => {
    const { worktree, read } = crafted();
    // A plan whose Status cell holds other text is refused, and the plan is read under a crafter alone.
    write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["done"]));
    commitAll(worktree, "chore: record a plan by hand");
    await expect(read()).rejects.toThrow(new ChainStop(`the reader refuses line 7 of ${DIRECTORY}/frame/plan.md: phase 1's Status cell reads "done", where it is empty, a commit between backticks or \`deferred #<issue>\``));
  });

  it("owes round 1 on a branch built with no plan, as on a branch a person built", async () => {
    const { worktree, read } = crafted();
    write(worktree, "feature.txt", "A greeting\n");
    commitAll(worktree, "feat: greet, with no plan");
    expect(stepOwed(await read())).toMatchObject({ is: "round", round: 1 });
  });

  it("reads no plan once the head holds a round record: a Status cell another builder wrote with no backticks stops nothing, and the step is the one the round record owes (round 1, finding 3)", async () => {
    const { worktree, base, read } = crafted();
    write(worktree, "feature.txt", "A greeting\n");
    const built = commitAll(worktree, "feat: greet, with no plan");
    write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${built} against ${base}`));
    commitAll(worktree, "chore: record review round 1");
    const owed = stepOwed(await read());
    write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["456b0af7"]));
    commitAll(worktree, "chore: record a plan a pane's session closed");
    expect(stepOwed(await read())).toEqual(owed);
    expect(owed.is).not.toBe("build");
    expect(git(worktree, "status", "--porcelain")).toBe("");
  });
});

describe("the base a branch is read against (#457)", () => {
  /** The base a chain reads a branch against, as a commit, the way the daemon reads a work item's base commit. */
  const baseAt = (commit: string): ChainBase => ({ named: commit, commit, reads: commit, branch: null });

  it("refuses a branch that left its base, with a sentence that names the commit it was cut at and says how a base is named: a branch reset onto a line that does not hold that commit, and none where the branch holds it", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const repo = made.repo;
    write(repo, "base.txt", "The base\n");
    const base = commitAll(repo, "feat: the base");
    write(repo, "feature.txt", "A greeting\n");
    const kept = commitAll(repo, "feat: greet");
    expect(await whyNoBase(readsAt(repo), kept, baseAt(base), BASE_NAMED_IN_A_PANE)).toBeNull();
    // Another line from the repository's first commit, which does not hold the commit the branch was cut at.
    git(repo, "checkout", "--quiet", "-b", "aside", "main~2");
    write(repo, "feature.txt", "A greeting\n");
    const moved = commitAll(repo, "feat: greet again");
    expect(await whyNoBase(readsAt(repo), moved, baseAt(base), BASE_NAMED_IN_A_PANE)).toBe(`The branch no longer holds ${base.slice(0, 7)}, the commit its chain reads it against, so a round has no base to read the branch against. ${BASE_NAMED_IN_A_PANE}`);
  });

  it("refuses a branch that merged another work item's branch that the base does not hold, with the sentence that names the merge, the commit it took and its work item, and none before the merge (scenario 6 of #457)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const repo = made.repo;
    const base = head(repo);
    git(repo, "checkout", "--quiet", "-b", "took");
    // The work item's routing, committed with its own trailer, which names no other work item.
    write(repo, "agentory/threads/1795388700-took/routing.md", routingText("1795388700-took", "took", TODAY));
    git(repo, "add", "agentory");
    git(repo, "commit", "--quiet", "-m", "chore: declare the routing by hand", "-m", "IADD-Routing: 1795388700-took");
    expect(await whyTookUnmerged(repo, head(repo), baseAt(base), "1795388700-took")).toBeNull();
    // Another work item's branch from the base, whose commit carries its routing trailer.
    git(repo, "checkout", "--quiet", "-b", "other", base);
    write(repo, "other.txt", "Other\n");
    git(repo, "add", "other.txt");
    // Committed a minute after the work item's own commit, so that commit is the oldest the reading lists, as it is where a branch is merged after it was made.
    execFileSync("git", ["commit", "--quiet", "-m", "feat: other", "-m", "IADD-Routing: 1795388800-other"], { cwd: repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } });
    const taken = head(repo);
    git(repo, "checkout", "--quiet", "took");
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge other", "other");
    const merge = head(repo);
    expect(await whyTookUnmerged(repo, merge, baseAt(base), "1795388700-took")).toBe(takenWorkSays({ at: merge, commit: taken, workItem: "1795388800-other" }));
  });
});

describe("the inspection the head holds", () => {
  it("refuses a line of the inspection the head holds, with the file and the line, and leaves the file as it is", async () => {
    const made = commandWorld();
    cleanups.push(() => rmSync(made.base, { recursive: true, force: true }));
    commitInspection(made.repo, { workItem: NAME, branch: BRANCH, base: made.main });
    appendFileSync(join(made.repo, DIRECTORY, "inspection.md"), "\n<!-- a note of the person's -->\n");
    commitAll(made.repo, "docs: note the inspection");
    const unread = git(made.repo, "show", `HEAD:${DIRECTORY}/inspection.md`);
    await expect(standingOf(made.repo, join(made.repo, DIRECTORY), head(made.repo), "main", "worktree")).rejects.toThrow(new RegExp(`^the reader refuses line \\d+ of ${DIRECTORY}/inspection\\.md: the line begins with \`<!--\``, "u"));
    expect([git(made.repo, "show", `HEAD:${DIRECTORY}/inspection.md`), status(made.repo)]).toEqual([unread, []]);
  });
});
