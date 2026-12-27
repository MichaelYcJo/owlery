// layer: process
// A base branch whose name a record's `target:` line does not take
// (`record-blocks.ts#ROUND_BASE`), such as `release/1.0+rc` (#2055): the line
// names a commit in its place, and git reads the branch against the base
// branch (`src/daemon/chain/odd-base.ts#readFor`), so what the branch merged
// from it stays the base's. The base is read from the standing and the
// chain's base, the steps and the verdict from the chain command, as a pane's
// session runs it, and the verdict by the pull request check too. No case
// starts an agent. What the daemon reads and hands of such a branch stands in
// `daemon-odd-base.test.ts`, and the environment of its pane in
// `daemon-panes-claude.test.ts`.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type ChainBase, baseOf, recordedBase, roundBase, standingOf } from "../src/daemon/chain/standing";
import { stepOwed } from "../src/daemon/chain/step";
import { routingText } from "../src/daemon/chain/routing";
import { readsAt } from "../src/daemon/commit-reads";
import { TEST_RUNNER_KEY } from "../src/daemon/test-runner";
import { clean, givenInspection, givenRound, roundRecord, runSection } from "./chain-roles";
import { BRANCH, type CommandWorld, commandOn, commandWorld } from "./chain-command-run";
import { DIRECTORY, cleanups, read } from "./chain-command-cases";
import { TODAY, commitAll, head, write } from "./chain-work-item";
import { runsTheCheck, check } from "./pr-check-cases";
import { git } from "./repositories";
import { world } from "./worlds";

runsTheCheck(__filename);

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const ODD = "release/1.0+rc";

/** The repository of `commandWorld` with a branch of the odd name at `main`'s commit, which `main` keeps beside it. */
const oddWork = world((): CommandWorld => {
  const made = commandWorld();
  git(made.repo, "branch", ODD, "main");
  return made;
});

/** Commits on the base branch the files given, and checks `BRANCH` out again. Gives the commit. */
function baseMoves(repo: string, base: string, files: Record<string, string>): string {
  git(repo, "checkout", "--quiet", base);
  for (const [path, text] of Object.entries(files)) write(repo, path, text);
  const moved = commitAll(repo, "feat: the base moves");
  git(repo, "checkout", "--quiet", BRANCH);
  return moved;
}

const merges = (repo: string, base: string): void => void git(repo, "merge", "--quiet", "--no-edit", "--no-ff", base);

describe("what git reads the branch against where round 1's record names a commit (#2055)", () => {
  it("is the stored branch whose name no `target:` line takes where that branch is or holds the commit, which stays the record's word; and what the record names where that is a branch, where the stored branch does not hold the commit, where that branch is gone and where none is stored", async () => {
    const { repo, main } = await oddWork.copy(cleanups);
    const directory = join(repo, DIRECTORY);
    write(repo, `${DIRECTORY}/routing.md`, routingText("1795388700-greet", BRANCH, TODAY));
    commitAll(repo, "chore: declare the work item's routing");
    const moved = baseMoves(repo, ODD, { "base.txt": "The base's own\n" });
    merges(repo, ODD);
    const stated: ChainBase = { named: main, commit: main, reads: main, branch: ODD };
    /** What the standing and the chain's base read at the head, for the bases a caller holds. */
    const readAt = async (stored: ChainBase = stated) => {
      const at = head(repo);
      const standing = await standingOf(repo, directory, at, roundBase(stored.branch, main, at), "head", [stored.branch, main]);
      const chain = await baseOf(readsAt(repo), at, await recordedBase(repo, directory, at), stored);
      return { base: standing.base, named: standing.named, baseHead: standing.baseHead, reads: chain.reads, word: chain.named, commit: chain.commit, branch: chain.branch };
    };
    const recorded = async (against: string, stored?: ChainBase) => {
      write(repo, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord("# Review round 1: 1795388700-greet", `${head(repo)} against ${against}`));
      commitAll(repo, `chore: record review round 1 against ${against}`);
      return readAt(stored);
    };
    // Before the record the standing reads the branch, and round 1's target names the commit.
    expect(await readAt()).toMatchObject({ base: ODD, named: main, baseHead: moved });
    expect(stepOwed(await standingOf(repo, directory, head(repo), main, "head", [ODD, main]))).toMatchObject({ is: "round", round: 1, target: `${head(repo)} against ${main}` });
    const asOdd = { base: ODD, baseHead: moved, reads: ODD, commit: moved, branch: ODD };
    expect(await recorded(moved)).toEqual({ ...asOdd, named: moved, word: moved });
    expect(await recorded(main.slice(0, 9))).toEqual({ ...asOdd, named: main.slice(0, 9), word: main.slice(0, 9) });
    // The base moves on and the branch does not take it: the chain's commit is the one the two last shared.
    const later = baseMoves(repo, ODD, { "later.txt": "The base's own, later\n" });
    expect(await readAt()).toMatchObject({ ...asOdd, baseHead: later });

    const asRecorded = (word: string, commit: string, branch: string | null) => ({ base: word, named: undefined, baseHead: commit, reads: word, word, commit, branch });
    expect(await recorded("main")).toEqual(asRecorded("main", main, "main"));
    expect(await recorded(main, { ...stated, branch: null })).toEqual(asRecorded(main, main, null));
    // The branch is rewritten and holds the commit the record names no longer.
    git(repo, "branch", "--quiet", "--force", ODD, main);
    expect(await recorded(moved)).toEqual(asRecorded(moved, moved, ODD));
    // The branch is gone.
    git(repo, "branch", "--quiet", "-D", ODD);
    expect(await recorded(main)).toEqual(asRecorded(main, main, ODD));
  });
});

describe("a chain in a pane on such a base (#2055)", () => {
  /** The command on a copy of the world, in a pane whose environment names the base given. */
  const onBase = (base: string) => commandOn(cleanups, { world: oddWork, env: { OWLERY_BASE: base } });
  /** Runs the chain to the record of round 1, which holds no finding, on a branch that took the base's first own commit and not its second. Gives the first. */
  async function rounded(on: Awaited<ReturnType<typeof commandOn>>, base: string): Promise<string> {
    const shared = baseMoves(on.repo, base, { "base.txt": "The base's own\n", "shared.txt": "One\n" });
    merges(on.repo, base);
    baseMoves(on.repo, base, { "ahead.txt": "The base's own, ahead of the branch\n" });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    return shared;
  }

  it.each(["main", ODD])("owes no round for a merge of `%s` after a round that holds, and one for a resolution a party wrote in such a merge", async (base) => {
    const on = await onBase(base);
    await rounded(on, base);
    baseMoves(on.repo, base, { "other.txt": "The base's other file\n", "shared.txt": "Two\n" });
    merges(on.repo, base);
    expect(await on.said(["owed"])).toMatchObject({ step: "gate", head: head(on.repo) });
    baseMoves(on.repo, base, { "shared.txt": "Three\n" });
    git(on.repo, "merge", "--quiet", "--no-ff", "--no-commit", base);
    write(on.repo, "shared.txt", "Three, as the branch has it\n");
    commitAll(on.repo, "chore: merge the base by hand");
    expect(await on.said(["owed"])).toMatchObject({ step: "round", round: 2 });
  }, 60_000);

  it("shows the orchestrator that judges the route the base branch by its name, and counts from it", async () => {
    const on = await commandOn(cleanups, { world: oddWork, env: { OWLERY_BASE: ODD, OWLERY_ROUTE: '{"route":"left","destination":"pull-request","answered":"2026-11-29"}' } });
    baseMoves(on.repo, ODD, { "base.txt": "The base's own\n" });
    merges(on.repo, ODD);
    await on.said(["start"]);
    const owed = await on.said(["owed"]);
    expect(owed.step).toBe("route");
    const prompt = read(owed.prompt);
    expect(prompt).toContain(`\`${ODD}\``);
    expect(prompt).not.toContain("base.txt");
  }, 60_000);

  it("reads the check that runs the suite from the base branch once round 1's record names a commit, so a base that came to name one owes no gate", async () => {
    const on = await onBase(ODD);
    await rounded(on, ODD);
    const config = JSON.parse(git(on.repo, "show", `${ODD}:agentory/config.json`)) as Record<string, unknown>;
    baseMoves(on.repo, ODD, { "agentory/config.json": `${JSON.stringify({ ...config, [TEST_RUNNER_KEY]: "suite" }, null, 2)}\n` });
    expect(await on.said(["owed"])).toMatchObject({ step: "inspection", run: 1 });
  }, 60_000);

  it("names the base in round 1's record by the commit the branch last shared with it, and in the verdict by that commit and the one the base stood at when the inspector's prompt was written; and the pull request check reads the second: the inspection holds, and lapses at the path the base gains later", async () => {
    const on = await onBase(ODD);
    const { repo } = on;
    // Another work item's branch, whose work this one took and took back.
    git(repo, "checkout", "--quiet", "-b", "other", ODD);
    write(repo, "taken.txt", "The other work item's text\n");
    commitAll(repo, "feat: the other work item");
    git(repo, "checkout", "--quiet", BRANCH);
    merges(repo, "other");
    git(repo, "rm", "--quiet", "taken.txt");
    git(repo, "commit", "--quiet", "-m", "feat: take the other text back");
    const shared = await rounded(on, ODD);
    expect(git(repo, "show", `HEAD:${DIRECTORY}/trail/rounds/round-1.md`)).toContain(` against ${shared}\n`);
    await on.said(["gate"]);
    const tip = baseMoves(repo, ODD, { "later.txt": "The base's own, later\n" });
    const inspection = await on.said(["owed"]);
    expect(inspection.target).toBe(`${inspection.commit ?? ""} against ${shared}@${tip}`);
    // The base gains a commit while the inspector reads, which the verdict's line does not name.
    baseMoves(repo, ODD, { "meanwhile.txt": "The base's own, meanwhile\n" });
    await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(read(inspection.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(git(repo, "show", `HEAD:${DIRECTORY}/inspection.md`)).toContain(`target: ${inspection.target ?? ""}\n`);
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared" });
    const said = () => check({ base: on.folder, repo }, "ready", false, false, ODD).output.split("\n").filter((line) => line.startsWith(`${DIRECTORY}/inspection.md`));
    expect(said()).toEqual([]);
    git(repo, "checkout", "--quiet", ODD);
    merges(repo, "other");
    git(repo, "checkout", "--quiet", BRANCH);
    expect(said()).toEqual([expect.stringContaining("lapsed: the base's `taken.txt` changed") as string]);
    expect(await on.said(["owed"])).toMatchObject({ step: "inspection", run: 2 });
  }, 60_000);
});
