// layer: process
// A cleared inspection where the branch and its base share more than one
// newest commit: another work item's branch that holds a commit of this one
// reached the base after this branch had merged the base. Each history is
// read by the pull request check, as GitHub runs it, and by the daemon's
// reading of a lapse, and the two name the same path. The state the two compare with is
// `src/daemon/shared-state.ts`'s and `pr-check/lib/shared_state.py`'s. The
// chain's order is read there too: it owes no review round for the commits the
// base holds, and owes one for a commit or a resolution of the branch's own.
// A daemon that merges such a branch stands in `daemon-shared-commit.test.ts`.
// Which work items the check takes for the pull request's own over such a
// history is read there too, and what the daemon's prompts and steps say the
// branch changed in `chain-command-shared-commits.test.ts`.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type ChainBase, standingOf } from "../src/daemon/chain/standing";
import { UNREAD_LINE } from "../src/daemon/chain/prompts";
import { type Standing, closingRecord, stepOwed } from "../src/daemon/chain/step";
import { roundStage } from "../src/daemon/build-stages";
import { inspectionStage } from "../src/daemon/stage-records";
import { inputSince } from "../src/daemon/gate-checks";
import { gateText } from "../src/daemon/inspection-records";
import { commitNamed, pathsDroppedSince, pathsSinceCleared } from "../src/daemon/commit-reads";
import { commitInspection, commitVerdict } from "./chain-roles";
import { check, cleanups, commitAll, nine, rootedBuild, routing, run, runsTheCheck, write } from "./pr-check-cases";
import { dated } from "./dated-commits";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { withEnvironment } from "./with-environment";
import { world } from "./worlds";

runsTheCheck(__filename);

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const DIRECTORY = "agentory/threads/1-x";

/** Which of the two shared commits is the newer one, which `git merge-base` prints alone. */
type Newer = "common" | "base";
const ORDERS: readonly Newer[] = ["common", "base"];

/** Merges `branch` into the checked-out branch, `writes` writing what the merge commit itself holds, over a conflict too. */
function merge(repo: string, branch: string, options: readonly string[] = [], writes?: () => void): void {
  try {
    execFileSync("git", ["merge", "--quiet", "--no-ff", "--no-commit", ...options, branch], { cwd: repo, encoding: "utf8", stdio: "pipe" });
  } catch (error) {
    if (writes === undefined) throw error;
  }
  writes?.();
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "--no-edit");
}

/** Commits on `branch` what `change` writes, and checks `feature` out again. */
function on(repo: string, branch: string, change: () => void): void {
  git(repo, "checkout", "--quiet", branch);
  change();
  commitAll(repo, `feat: ${branch} moves`);
  git(repo, "checkout", "--quiet", "feature");
}

/** What the common commit writes and what the base's own commit writes, beside the files every world holds. */
type Shares = { common: (repo: string) => void; base: (repo: string) => void };
const APART: Shares = {
  common: (repo) => {
    write(repo, "common.txt", nine("common", "nine"));
    write(repo, "notes.txt", nine("one, a line of the common commit", "nine"));
  },
  base: (repo) => {
    write(repo, "base.txt", nine("base", "nine"));
    write(repo, "minutes.txt", nine("one, a line of the base's commit", "nine"));
  },
};

/**
 * A repository in which `feature` holds a commit the branch `other` holds too, and
 * `main` holds a commit of its own, neither of which holds the other; then the
 * branch's own work, which adds `x` and changes `shared.txt` and the common
 * commit's own file; and, with `held`, a merge of `main`, before the records of
 * a chain that cleared it. `other` has one more commit, and is not merged.
 * Where the two conflict, the common commit's id is the first of the two, so
 * git's merge of them holds its side of a binary file.
 */
const built = (newer: Newer, held: boolean, shares: Shares, resolves?: (repo: string) => void) => (): { base: string; repo: string; cleared: string } => {
  let made = { base: "", repo: "" };
  dated("2026-01-01T00:00:00Z", () => {
    made = rootedBuild();
    for (const path of ["shared.txt", "notes.txt", "minutes.txt", "clash.txt", "kept.txt"]) write(made.repo, path, nine("one", "nine"));
    commitAll(made.repo, "docs: the files both sides start from");
  });
  const { repo } = made;
  git(repo, "checkout", "--quiet", "-b", "feature");
  dated(newer === "common" ? "2026-01-03T00:00:00Z" : "2026-01-02T00:00:00Z", () => {
    shares.common(repo);
    commitAll(repo, "feat: the commit both branches hold");
  });
  git(repo, "branch", "other");
  dated(newer === "common" ? "2026-01-02T00:00:00Z" : "2026-01-03T00:00:00Z", () => {
    on(repo, "main", () => shares.base(repo));
    if (shares === APART) return;
    git(repo, "checkout", "--quiet", "main");
    for (let tries = 1; git(repo, "rev-parse", "main") < git(repo, "rev-parse", "other"); tries += 1) git(repo, "commit", "--quiet", "--amend", "-m", `feat: main moves, try ${String(tries)}`);
    git(repo, "checkout", "--quiet", "feature");
  });
  on(repo, "other", () => write(repo, "other.txt", "Another file\n"));
  on(repo, "feature", () => {
    write(repo, "x", "x\n");
    write(repo, "shared.txt", nine("one, on the branch", "nine"));
    if (shares === APART) write(repo, "common.txt", nine("common", "nine, on the branch"));
  });
  if (held) merge(repo, "main", [], resolves === undefined ? undefined : () => resolves(repo));
  const cleared = commitInspection(repo, { workItem: "1-x", branch: "feature", base: git(repo, "rev-parse", "main").trim() });
  return { ...made, cleared };
};

/** Has `main` merge a branch of one file, in a merge commit whose resolution a party wrote, so `main`'s own newest commit is that merge, dated to stay on its side of the common commit. */
function baseResolves(repo: string, newer: Newer): void {
  dated(newer === "common" ? "2026-01-02T12:00:00Z" : "2026-01-04T00:00:00Z", () => {
    git(repo, "branch", "side", "main~1");
    on(repo, "side", () => write(repo, "side.txt", "A side\n"));
    git(repo, "checkout", "--quiet", "main");
    merge(repo, "side", [], () => write(repo, "side.txt", "A side, edited in the base's merge\n"));
    git(repo, "checkout", "--quiet", "feature");
  });
}

/** Has `main` take the branch `other`, by a merge commit or by a fast-forward of it once `other` has merged `main`. */
function baseTakesOther(repo: string, how: "a merge commit" | "a fast-forward" = "a merge commit", writes?: () => void): void {
  if (how === "a fast-forward") {
    git(repo, "checkout", "--quiet", "other");
    merge(repo, "main");
    git(repo, "checkout", "--quiet", "main");
    git(repo, "merge", "--quiet", "--ff-only", "other");
  } else {
    git(repo, "checkout", "--quiet", "main");
    merge(repo, "other", [], writes);
  }
  git(repo, "checkout", "--quiet", "feature");
}

/** How many commits a name shares with `main`, neither of which holds another. */
const shared = (repo: string, name: string): number => git(repo, "merge-base", "--all", name, "main").trim().split("\n").length;

/** What the check prints at the head. */
const printed = (made: { base: string; repo: string }): string => check(made, "ready", false, false).output;

/** Where the inspection lapsed as the check's inspection arm says it in `output`, the first path it names, or null where it holds. */
function checkSays(output: string): { path: string; on: string } | null {
  const line = output.split("\n").find((said) => said.startsWith(`${DIRECTORY}/inspection.md`));
  if (line === undefined) return null;
  for (const [form, named] of [[/lapsed: the base's `([^`]+)` changed/u, "base"], [/lapsed: the resolution of merge `[^`]+` changed `([^`]+)`/u, "resolution"], [/lapsed: `([^`]+)` changed after/u, "head"]] as const) {
    const path = form.exec(line)?.[1];
    if (path !== undefined) return { path, on: named };
  }
  throw new Error(`the check says something else of the inspection: ${line}`);
}

/** Where the inspection of `cleared` lapsed at the head as the daemon reads it (`commit-reads.ts#pathsSinceCleared`), each path but the closing records. */
async function daemonSays(repo: string, cleared: string): Promise<{ path: string | null; on: string }[]> {
  return (await pathsSinceCleared(repo, cleared, "HEAD", "main", DIRECTORY)).filter(({ path }) => path === null || !closingRecord(path, DIRECTORY)).map(({ path, on: where }) => ({ path, on: where }));
}

/** Both readers' answers for the head, where the check printed `output`, which agree on the first path: the daemon's list. */
async function lapsedAt(made: { base: string; repo: string; cleared: string }, output = printed(made)): Promise<string[]> {
  const daemon = await daemonSays(made.repo, made.cleared);
  expect(checkSays(output)).toEqual(daemon[0] ?? null);
  return daemon.map(({ path, on: where }) => `${path ?? ""}: ${where}`);
}

/** What the records and the branch's commits owe at the head of `repo`, read against `main` as round 1's record names it. */
const standingAt = (repo: string): Promise<Standing> => standingOf(repo, join(repo, DIRECTORY), git(repo, "rev-parse", "HEAD").trim(), "main", "head");

/** The lines of the check's output on the last round's record, which it prints where a verifying round is owed. */
const roundLines = (output: string): string[] => output.split("\n").filter((line) => line.startsWith(`${DIRECTORY}/trail/rounds/`));

/** Both readers' answers once the broad gate ran at the head, whose run it commits: where the inspection lapsed (`lapsedAt`), the step the daemon's order owes, and the check's lines on the last round. */
async function answersAt(made: { base: string; repo: string; cleared: string }): Promise<unknown[]> {
  const { repo } = made;
  const file = `${DIRECTORY}/trail/gate.md`;
  write(repo, file, gateText(readFileSync(join(repo, file), "utf8"), "1-x", { head: git(repo, "rev-parse", "HEAD").trim(), base: git(repo, "rev-parse", "main").trim() }));
  commitAll(repo, "chore: record the broad gate's run");
  const output = printed(made);
  return [await lapsedAt(made, output), stepOwed(await standingAt(repo)).is, roundLines(output)];
}

/** Runs `work` with a git ahead of the real one on `PATH` that fails as `refuses`, a line of `/bin/sh` over the arguments, says. */
async function under(made: { base: string }, refuses: string, work: () => Promise<void>): Promise<void> {
  const bin = join(made.base, "older-git");
  mkdirSync(bin);
  const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
  standIn(join(bin, "git"), [`for a in "$@"; do ${refuses}; done`, `exec '${real}' "$@"`].join("\n"));
  await withEnvironment({ PATH: `${bin}:${process.env.PATH ?? ""}` }, work);
}

describe("a cleared inspection over more than one shared commit", () => {
  const worlds = Object.fromEntries(ORDERS.map((newer) => [newer, { held: world(built(newer, true, APART)), before: world(built(newer, false, APART)) }])) as Record<Newer, { held: ReturnType<typeof world<{ base: string; repo: string; cleared: string }>>; before: ReturnType<typeof world<{ base: string; repo: string; cleared: string }>> }>;

  it("stands, in the check and in the daemon, where the other branch reached the base after this one took the base, and where the head takes that merge, by a merge commit and by a fast-forward, whichever shared commit is the newer, and the order owes no review round there (S1, S2, S3)", async () => {
    const answers: unknown[] = [];
    for (const newer of ORDERS) {
      for (const how of ["a merge commit", "a fast-forward"] as const) {
        const first = await worlds[newer].before.copy(cleanups);
        // A resolution among the commits a round did not read owes the round whatever their count, so the base's own commit is a merge that holds one.
        baseResolves(first.repo, newer);
        merge(first.repo, "main");
        baseTakesOther(first.repo, how);
        answers.push([newer, how, "S1", shared(first.repo, "HEAD"), ...(await answersAt(first))]);
        const second = await worlds[newer].held.copy(cleanups);
        baseTakesOther(second.repo, how);
        answers.push([newer, how, "S2", shared(second.repo, second.cleared), ...(await answersAt(second))]);
        merge(second.repo, "main");
        answers.push([newer, how, "S2, merged", shared(second.repo, "HEAD"), ...(await answersAt(second))]);
      }
    }
    expect(answers).toEqual(ORDERS.flatMap((newer) => ["a merge commit", "a fast-forward"].flatMap((how) => [[newer, how, "S1", 2, [], "cleared", []], [newer, how, "S2", 2, [], "cleared", []], [newer, how, "S2, merged", 1, [], "cleared", []]])));
  }, 60_000);

  /** The text of a file whose commit is past the bound under which a change after a round owes none. */
  const LATE = "A late line\n".repeat(60);
  const MAIN: ChainBase = { named: "main", commit: null, reads: "main", branch: "main" };
  /** The paths outside the work item's directory that the commits after the last round's target changed, as the daemon walks them. */
  const changedOutside = ({ changed }: Standing): string[] => changed.filter((path) => !path.startsWith(`${DIRECTORY}/`)).sort();
  /** The prompt of the verifying round the standing owes. */
  const roundPromptOf = async (repo: string, standing: Standing): Promise<string> => {
    const step = stepOwed(standing);
    if (step.is !== "round") throw new Error(`the order owes ${step.is}, and no round`);
    return (await roundStage({ worktree: repo, branch: "feature", directory: join(repo, DIRECTORY) }, standing, step, MAIN)).shown;
  };
  /** The commits the inspection's prompt at the head says no round read. */
  const unreadOf = async (repo: string, standing: Standing): Promise<string[]> => {
    const { prompt } = await inspectionStage({ worktree: repo, branch: "feature", directory: join(repo, DIRECTORY) }, standing, { is: "inspection", round: 1, run: 2, commit: standing.head, owed: [] }, MAIN);
    const line = prompt.shown.split("\n").find((each) => each.startsWith(`- ${UNREAD_LINE}`)) ?? "";
    return [...(line.split(". The last round record's")[0] ?? "").matchAll(/`([0-9a-f]{40})`/gu)].map(([, commit]) => commit ?? "");
  };

  /** Has `main` write a file and take it back, in a commit each. */
  const briefly = (repo: string): void => {
    on(repo, "main", () => write(repo, "brief.txt", "Brief\n"));
    on(repo, "main", () => git(repo, "rm", "--quiet", "brief.txt"));
  };
  /** What changed of a check's input, every text file, between the cleared commit and the head. */
  const inputOf = async (repo: string, cleared: string) => inputSince(repo, { from: cleared, head: git(repo, "rev-parse", "HEAD").trim(), against: "main", outside: await commitNamed(repo, "main"), directory: DIRECTORY, config: "agentory/config.json", input: { pathspecs: ["*.txt"], unread: null }, entry: "Broad gate" });

  it("owes the round for the branch's own commit and for a merge whose resolution a party wrote, in the daemon and in the check and whichever shared commit is the newer, and names in the round's prompt and in the inspection's no commit and no path of the base (S3)", async () => {
    for (const newer of ORDERS) {
      const own = await worlds[newer].before.copy(cleanups);
      merge(own.repo, "main");
      baseTakesOther(own.repo);
      write(own.repo, "late.txt", LATE);
      commitAll(own.repo, "feat: a late file");
      const late = git(own.repo, "rev-parse", "HEAD").trim();
      expect(shared(own.repo, "HEAD"), newer).toBe(2);
      const standing = await standingAt(own.repo);
      expect([changedOutside(standing), standing.resolved, stepOwed(standing).is], newer).toEqual([["late.txt"], [], "round"]);
      expect(roundLines(printed(own)), newer).toEqual([expect.stringContaining("touches `late.txt`")]);
      const prompt = await roundPromptOf(own.repo, standing);
      expect(prompt, newer).toContain("- `late.txt`\n");
      expect(prompt, newer).not.toMatch(/- `(?:base|minutes|other)\.txt`/u);
      expect(await unreadOf(own.repo, standing), newer).toEqual([late]);

      const resolved = await worlds[newer].before.copy(cleanups);
      merge(resolved.repo, "main", [], () => write(resolved.repo, "x", "x, edited in the merge\n"));
      const at = git(resolved.repo, "rev-parse", "HEAD").trim();
      baseTakesOther(resolved.repo);
      expect(shared(resolved.repo, "HEAD"), newer).toBe(2);
      const after = await standingAt(resolved.repo);
      expect([changedOutside(after), after.resolved, stepOwed(after).is], newer).toEqual([[], [{ merge: at, paths: ["x"], why: null }], "round"]);
      expect(roundLines(printed(resolved)), newer).toEqual([expect.stringContaining("changed `x`")]);
      expect(await roundPromptOf(resolved.repo, after), newer).toContain(`- merge \`${at.slice(0, 7)}\`, whose resolution changed \`x\``);
    }
  }, 60_000);

  it("reads no merge the base made as the branch's own, where the base's merge has a resolution a party wrote (S3)", async () => {
    for (const newer of ORDERS) {
      const made = await worlds[newer].before.copy(cleanups);
      const { repo } = made;
      baseResolves(repo, newer);
      merge(repo, "main");
      baseTakesOther(repo);
      expect(shared(repo, "HEAD"), newer).toBe(2);
      const standing = await standingAt(repo);
      expect([changedOutside(standing), standing.resolved], newer).toEqual([[], []]);
      write(repo, "late.txt", LATE);
      commitAll(repo, "feat: a late file");
      expect(await roundPromptOf(repo, await standingAt(repo)), newer).not.toContain("side.txt");
    }
  }, 60_000);

  it("owes no run of a check for a path the base changed and took back before the merge, whichever shared commit is the newer (S3)", async () => {
    for (const newer of ORDERS) {
      const { repo, cleared } = await worlds[newer].before.copy(cleanups);
      dated(newer === "common" ? "2026-01-02T12:00:00Z" : "2026-01-04T00:00:00Z", () => briefly(repo));
      merge(repo, "main");
      baseTakesOther(repo);
      expect(shared(repo, "HEAD"), newer).toBe(2);
      const { since, dropped: lacks } = await inputOf(repo, cleared);
      expect([since.sort(), lacks], newer).toEqual([["base.txt", "minutes.txt"], []]);
    }
  }, 60_000);

  it("leaves out nothing where the base's name names no commit: each commit and each written resolution a merge of the base brought after the last round's target owes the round, stands in its prompt, and is named to the inspection, and a check's input holds the path the base took back", async () => {
    const { repo, cleared } = await worlds.common.before.copy(cleanups);
    git(repo, "branch", "side", "main");
    on(repo, "side", () => write(repo, "side.txt", LATE));
    briefly(repo);
    git(repo, "checkout", "--quiet", "main");
    merge(repo, "side", [], () => write(repo, "side.txt", "A side, edited in the base's merge\n"));
    const at = git(repo, "rev-parse", "main").trim();
    git(repo, "checkout", "--quiet", "feature");
    merge(repo, "main");
    const brought = git(repo, "rev-list", "--no-merges", "HEAD", "^HEAD^1").trim().split("\n");
    git(repo, "branch", "--quiet", "-D", "main");
    const standing = await standingAt(repo);
    expect([changedOutside(standing), standing.resolved, stepOwed(standing).is]).toEqual([["base.txt", "brief.txt", "minutes.txt", "side.txt"], [{ merge: at, paths: ["side.txt"], why: null }], "round"]);
    const prompt = await roundPromptOf(repo, standing);
    for (const path of ["base.txt", "brief.txt", "minutes.txt", "side.txt"]) expect(prompt).toContain(`- \`${path}\`\n`);
    expect(prompt).toContain(`- merge \`${at.slice(0, 7)}\`, whose resolution changed \`side.txt\``);
    expect((await unreadOf(repo, standing)).sort()).toEqual(brought.sort());
    expect((await inputOf(repo, cleared)).since).toContain("brief.txt");
  }, 60_000);

  it("reads the base at one moment for a standing and the prompts written from it: a commit and a merge the base takes after the standing was read are still the branch's in both prompts, and the next standing leaves them out (S3)", async () => {
    const { repo } = await worlds.common.before.copy(cleanups);
    merge(repo, "main", [], () => write(repo, "x", "x, edited in the merge\n"));
    const at = git(repo, "rev-parse", "HEAD").trim();
    write(repo, "late.txt", LATE);
    commitAll(repo, "feat: a late file");
    const late = git(repo, "rev-parse", "HEAD").trim();
    const before = git(repo, "rev-parse", "main").trim();
    const standing = await standingAt(repo);
    git(repo, "branch", "--quiet", "--force", "main", "HEAD");
    expect([standing.baseHead, changedOutside(standing), standing.resolved.map(({ merge: made }) => made)]).toEqual([before, ["late.txt"], [at]]);
    expect(await roundPromptOf(repo, standing)).toContain(`- merge \`${at.slice(0, 7)}\`, whose resolution changed \`x\``);
    expect(await unreadOf(repo, standing)).toEqual([late]);
    const next = await standingAt(repo);
    expect([next.baseHead, changedOutside(next), next.resolved]).toEqual([late, [], []]);
  }, 60_000);

  it("gives a standing the commit its base names where the caller stores another base before it, where it stores none, and none where the name names no commit (S3)", async () => {
    const { repo } = await worlds.common.before.copy(cleanups);
    const at = git(repo, "rev-parse", "HEAD").trim();
    const main = git(repo, "rev-parse", "main").trim();
    // A work item with no round's record, whose base is the one the caller names.
    const headOf = async (base: string, stored: (string | null)[]) => (await standingOf(repo, join(repo, "agentory/threads/2-y"), at, base, "head", stored)).baseHead;
    expect([await headOf("main", [at, "main"]), await headOf("main", []), await headOf(main, ["main", main]), await headOf("gone", ["gone", main])]).toEqual([main, main, main, null]);
  }, 60_000);

  /** Each history that must lapse once the base holds the common commit, with what the daemon names of it. */
  const LAPSES: [string, (repo: string) => void, string[]][] = [
    ["the base changed a file, and the merge keeps the branch's side whole (L1)", (repo) => {
      on(repo, "main", () => write(repo, "base.txt", nine("base", "nine, moved")));
      merge(repo, "main", ["-s", "ours"]);
    }, ["base.txt: base", "other.txt: base"]],
    ["the merge commit writes a file both changed without the base's hunk (L2)", (repo) => {
      on(repo, "main", () => write(repo, "shared.txt", nine("one", "nine, on the base")));
      merge(repo, "main", [], () => write(repo, "shared.txt", nine("one, on the branch", "nine")));
    }, ["shared.txt: base"]],
    ["the base takes back a line of the common commit, and the merge keeps it (L3)", (repo) => {
      on(repo, "main", () => write(repo, "notes.txt", nine("one", "nine")));
      merge(repo, "main", [], () => write(repo, "notes.txt", nine("one, a line of the common commit", "nine")));
    }, ["notes.txt: base"]],
    ["the base takes back a line of its own shared commit, and the merge keeps it (L3)", (repo) => {
      on(repo, "main", () => write(repo, "minutes.txt", nine("one", "nine")));
      merge(repo, "main", [], () => write(repo, "minutes.txt", nine("one, a line of the base's commit", "nine")));
    }, ["minutes.txt: base"]],
    ["a commit of the branch changes a file after the merge (L4)", (repo) => {
      merge(repo, "main");
      write(repo, "x", "x, changed\n");
      commitAll(repo, "fix: x");
    }, ["x: head"]],
    ["a commit of the branch changes a file, and the base is not merged (L4)", (repo) => {
      write(repo, "common.txt", nine("common", "nine, on the branch again"));
      commitAll(repo, "fix: the common file");
    }, ["common.txt: head"]],
    ["the resolution takes the inspected change back (L5)", (repo) => merge(repo, "main", [], () => write(repo, "common.txt", nine("common", "nine"))), ["common.txt: head"]],
    ["the resolution takes the base's side over the inspected change (L5)", (repo) => {
      on(repo, "main", () => write(repo, "shared.txt", nine("one, on the base", "nine")));
      merge(repo, "main", [], () => write(repo, "shared.txt", nine("one, on the base", "nine")));
    }, ["shared.txt: resolution"]],
    ["the resolution removes the branch's file (L5)", (repo) => merge(repo, "main", [], () => git(repo, "rm", "--quiet", "-f", "x")), ["x: head"]],
  ];

  it("lapses, at the same path in the check and in the daemon and whichever shared commit is the newer, where the head drops what the base changed or took back, where the branch's own commit changed a file, and where a resolution takes the inspected change back or removes the branch's file (L1, L2, L3, L4, L5)", async () => {
    const answers: unknown[] = [];
    for (const newer of ORDERS) {
      for (const [name, make] of LAPSES) {
        const made = await worlds[newer].held.copy(cleanups);
        baseTakesOther(made.repo);
        expect(shared(made.repo, made.cleared)).toBe(2);
        make(made.repo);
        answers.push([newer, name, await lapsedAt(made)]);
      }
    }
    expect(answers).toEqual(ORDERS.flatMap((newer) => LAPSES.map(([name, , paths]) => [newer, name, paths])));
  }, 90_000);

  /** Shared commits that conflict with each other: in a line, in a binary file, and in a file one of them deletes, for which git writes no marks. */
  const CLASH: Shares = {
    common: (repo) => {
      write(repo, "clash.txt", nine("one, by the common commit", "nine"));
      write(repo, "one.bin", "\0common one");
      write(repo, "two.bin", "\0common two");
      write(repo, "kept.txt", nine("one, kept by the common commit", "nine"));
    },
    base: (repo) => {
      write(repo, "clash.txt", nine("one, by the base", "nine"));
      write(repo, "one.bin", "\0base one");
      write(repo, "two.bin", "\0base two");
      git(repo, "rm", "--quiet", "kept.txt");
    },
  };
  /** The branch's resolution of them, inspected, and the base's, each the other's opposite. */
  const branchSide = (repo: string): void => {
    write(repo, "clash.txt", nine("one, by the common commit", "nine"));
    write(repo, "one.bin", "\0common one");
    write(repo, "two.bin", "\0base two");
    git(repo, "rm", "--quiet", "-f", "--ignore-unmatch", "kept.txt");
  };
  const baseSide = (repo: string): void => {
    write(repo, "clash.txt", nine("one, by the base", "nine"));
    write(repo, "one.bin", "\0base one");
    write(repo, "two.bin", "\0common two");
    write(repo, "kept.txt", nine("one, kept by the common commit", "nine"));
  };
  const clashing = Object.fromEntries(ORDERS.map((newer) => [newer, world(built(newer, true, CLASH, branchSide))])) as Record<Newer, ReturnType<typeof world<{ base: string; repo: string; cleared: string }>>>;

  /** Shared commits that conflict in one binary file alone. */
  const BINARY: Shares = { common: (repo) => write(repo, "one.bin", "\0common one"), base: (repo) => write(repo, "one.bin", "\0base one") };
  const binaryBefore = world(built("common", false, BINARY));
  const binaryHeld = world(built("common", true, BINARY, (repo) => write(repo, "one.bin", "\0common one")));
  /** The paths the gate reads as dropped at the head since the cleared commit, of those `pathspecs` select. */
  const dropped = (made: { repo: string; cleared: string }, ...pathspecs: string[]): Promise<string[]> => pathsDroppedSince(made.repo, made.cleared, "HEAD", "main", DIRECTORY, pathspecs);

  it("lapses at one conflicting file where the base resolved that one alone otherwise, in a line, in a binary file and in one a side deleted (L6)", async () => {
    // The base's content of each, the opposite of the branch's.
    const otherwise: [string, string][] = [["clash.txt", nine("one, by the base", "nine")], ["kept.txt", nine("one, kept by the common commit", "nine")], ["one.bin", "\0base one"], ["two.bin", "\0common two"]];
    for (const [path, text] of otherwise) {
      const made = await clashing.common.copy(cleanups);
      baseTakesOther(made.repo, "a merge commit", () => {
        branchSide(made.repo);
        write(made.repo, path, text);
      });
      merge(made.repo, "main", [], () => branchSide(made.repo));
      expect(await lapsedAt(made)).toEqual([`${path}: base`]);
    }
  }, 60_000);

  it("lapses at each file at which the shared commits conflict where the base resolved it otherwise and the merge keeps the branch's side, a binary file and a deleted one among them, holds before that merge, and holds again once the merged head is inspected (L6)", async () => {
    for (const newer of ORDERS) {
      const made = await clashing[newer].copy(cleanups);
      baseTakesOther(made.repo, "a merge commit", () => baseSide(made.repo));
      expect(shared(made.repo, made.cleared)).toBe(2);
      expect(await lapsedAt(made), newer).toEqual([]);
      merge(made.repo, "main", [], () => branchSide(made.repo));
      expect(await lapsedAt(made), newer).toEqual(["clash.txt: base", "kept.txt: base", "one.bin: base", "two.bin: base"]);
      // The gate reads the same paths, of those its input selects.
      expect([await dropped(made), await dropped(made, "*.bin"), await dropped(made, ":(exclude)*.bin", ":(exclude)clash.txt")], newer).toEqual([["clash.txt", "kept.txt", "one.bin", "two.bin"], ["one.bin", "two.bin"], ["kept.txt"]]);
      expect(await lapsedAt({ ...made, cleared: commitVerdict(made.repo, { workItem: "1-x" }) }), newer).toEqual([]);
    }
  }, 60_000);

  it("lapses at a conflicting file whose side in git's merge is the head's own: where the head's merge kept it over the base's, before the other branch reached the base, and where the branch's own commit then writes the base's side over it (L4, L6)", async () => {
    const kept = await binaryBefore.copy(cleanups);
    merge(kept.repo, "main", [], () => write(kept.repo, "one.bin", "\0common one"));
    baseTakesOther(kept.repo, "a merge commit", () => write(kept.repo, "one.bin", "\0base one"));
    expect([shared(kept.repo, kept.cleared), shared(kept.repo, "HEAD")]).toEqual([1, 2]);
    expect(await lapsedAt(kept)).toEqual(["one.bin: base"]);
    expect([await dropped(kept), await dropped(kept, "*.bin"), await dropped(kept, ":(exclude)*.bin")]).toEqual([["one.bin"], ["one.bin"], []]);
    const taken = await binaryHeld.copy(cleanups);
    baseTakesOther(taken.repo, "a merge commit", () => write(taken.repo, "one.bin", "\0base one"));
    write(taken.repo, "one.bin", "\0base one");
    commitAll(taken.repo, "fix: the base's side ahead of the merge");
    merge(taken.repo, "main");
    expect(await lapsedAt(taken)).toEqual(["one.bin: head"]);
  }, 60_000);

  it("stands where three commits are shared, and lapses there where the merge drops the base's change (N1)", async () => {
    const { repo, base } = await worlds.common.before.copy(cleanups);
    git(repo, "branch", "third", "main~1");
    on(repo, "third", () => write(repo, "third.txt", nine("third", "nine")));
    merge(repo, "third");
    merge(repo, "main");
    const cleared = commitVerdict(repo, { workItem: "1-x" });
    const made = { base, repo, cleared };
    git(repo, "checkout", "--quiet", "main");
    merge(repo, "other");
    merge(repo, "third");
    git(repo, "checkout", "--quiet", "feature");
    expect(shared(repo, cleared)).toBe(3);
    const at = git(repo, "rev-parse", "HEAD").trim();
    merge(repo, "main");
    expect(await lapsedAt(made)).toEqual([]);
    git(repo, "reset", "--quiet", "--hard", at);
    on(repo, "main", () => write(repo, "third.txt", nine("third", "nine, moved")));
    merge(repo, "main", ["-s", "ours"]);
    expect(await lapsedAt(made)).toEqual(["other.txt: base", "third.txt: base"]);
  }, 60_000);

  it("lapses at the path of the base that a merge dropped, in a repository of another owner that only the person's own configuration trusts, over one shared commit and over two (N2, N3)", async () => {
    const one = await worlds.common.before.copy(cleanups);
    on(one.repo, "main", () => write(one.repo, "base.txt", nine("base", "nine, moved")));
    merge(one.repo, "main", ["-s", "ours"]);
    const two = await worlds.common.held.copy(cleanups);
    baseTakesOther(two.repo);
    on(two.repo, "main", () => write(two.repo, "base.txt", nine("base", "nine, moved")));
    merge(two.repo, "main", ["-s", "ours"]);
    expect([shared(one.repo, one.cleared), shared(two.repo, two.cleared)]).toEqual([1, 2]);
    const daemon = (made: { base: string; repo: string; cleared: string }) => {
      write(made.base, "trusting-config", "[safe]\n\tdirectory = *\n");
      return withEnvironment({ GIT_TEST_ASSUME_DIFFERENT_OWNER: "1", GIT_CONFIG_GLOBAL: join(made.base, "trusting-config") }, () => daemonSays(made.repo, made.cleared));
    };
    expect(await daemon(one)).toEqual([{ path: null, on: "unread" }, { path: "base.txt", on: "base" }, { path: "minutes.txt", on: "base" }]);
    // No merge of the two shared commits is made there, so each path the head may lack is named, as under a git that cannot make it.
    expect(await daemon(two)).toEqual(["base.txt", "common.txt", "other.txt"].map((path) => ({ path, on: "base" })));
    for (const made of [one, two]) expect(checkSays(printed(made))).toEqual({ path: "base.txt", on: "base" });
  }, 60_000);

  it("lapses at each path that differs, and at each one the merge may have left without the base's content, where git cannot merge the shared commits, as one older than 2.38 cannot, or refuses to, and holds again once that head is inspected (N2)", async () => {
    for (const [says, refuses] of [["error: unknown option `write-tree'", 129], ["fatal: refusing to merge unrelated histories", 128]] as const) {
      const made = await worlds.common.held.copy(cleanups);
      const { repo } = made;
      baseTakesOther(repo);
      on(repo, "main", () => write(repo, "base.txt", nine("base", "nine, moved")));
      const at = git(repo, "rev-parse", "HEAD").trim();
      await under(made, `[ "$a" = "--write-tree" ] && { echo "${says.replaceAll("`", "\\`")}" >&2; exit ${String(refuses)}; }`, async () => {
        // The head shares with the base what the cleared commit shares, so nothing came after it.
        expect(await lapsedAt(made)).toEqual([]);
        merge(repo, "main");
        // Neither merge dropped anything of `common.txt`, and it is named too: it differs between the head and a commit the head shares, and between two of the shared ones.
        expect(await lapsedAt(made)).toEqual(["base.txt: head", "other.txt: head", "common.txt: base"]);
        git(repo, "reset", "--quiet", "--hard", at);
        merge(repo, "main", ["-s", "ours"]);
        expect(await lapsedAt(made)).toEqual(["base.txt: base", "common.txt: base", "other.txt: base"]);
        expect(await lapsedAt({ ...made, cleared: commitVerdict(repo, { workItem: "1-x" }) })).toEqual([]);
      });
    }
  }, 60_000);
});

describe("what a pull request changed, over more than one shared commit", () => {
  const OTHER = "agentory/threads/2-y";
  const OLD = "agentory/threads/0-z";
  /** The common commit is another work item's, which declares itself and writes a record that stood before it; the base's own commit writes a file. */
  const DECLARED: Shares = {
    common: (repo) => {
      write(repo, `${OTHER}/routing.md`, routing("2-y", "other"));
      write(repo, `${OLD}/routing.md`, routing("0-z", "older"));
    },
    base: (repo) => write(repo, "base.txt", nine("base", "nine")),
  };
  const worlds = Object.fromEntries(ORDERS.map((newer) => [newer, world(built(newer, true, DECLARED))])) as Record<Newer, ReturnType<typeof world<{ base: string; repo: string; cleared: string }>>>;
  const binary = world(built("base", true, { common: (repo) => write(repo, `${OTHER}/routing.md`, "\0common"), base: (repo) => write(repo, `${OTHER}/routing.md`, "\0base") }, (repo) => write(repo, `${OTHER}/routing.md`, "\0common")));
  /** What the check prints reading the working tree. */
  const ofTheWorktree = (made: { base: string; repo: string }) => run(made, { args: ["--worktree"] });

  it("judges this pull request's work item alone, at HEAD and in the working tree, and not the one whose commit both hold and whose declaration the base holds too (S5)", async () => {
    for (const newer of ORDERS) {
      const made = await worlds[newer].copy(cleanups);
      baseTakesOther(made.repo);
      expect(shared(made.repo, "HEAD"), newer).toBe(2);
      for (const { exit, output } of [check(made, "ready", false, false), await ofTheWorktree(made)]) {
        expect(exit, `${newer}: ${output}`).toBe(0);
        // The check says so of the body where it judged a work item, and this one's records pass.
        expect(output, newer).toContain("not read: the pull request's body");
        expect(output, newer).not.toContain(OTHER);
      }
    }
  }, 60_000);

  it("reads a work item's directory this pull request removed whole as a settle, where the common commit wrote it and whichever shared commit is the newer (S5)", async () => {
    for (const newer of ORDERS) {
      const made = await worlds[newer].copy(cleanups);
      baseTakesOther(made.repo);
      git(made.repo, "rm", "--quiet", "-r", OLD);
      commitAll(made.repo, "docs: settle an older work item");
      const lines = printed(made).split("\n").filter((line) => line.startsWith(OLD));
      expect(lines, newer).toEqual([expect.stringContaining("retired: a settle")]);
    }
  }, 60_000);

  it("reads from the one commit `git merge-base` prints where git makes no merge of the two (S5a)", async () => {
    const made = await worlds.base.copy(cleanups);
    baseTakesOther(made.repo);
    await under(made, '[ "$a" = "--write-tree" ] && exit 129', async () => {
      expect(printed(made)).toContain(OTHER);
      expect((await ofTheWorktree(made)).output).toContain(OTHER);
    });
  }, 60_000);

  it("counts a declaration at which the shared commits conflict among the changed ones, where the head holds what git's merge of them kept (S5a)", async () => {
    // Git merges no binary file, so its merge holds the common commit's side whole, which is the branch's too, and the diff from it names no change there.
    const made = await binary.copy(cleanups);
    baseTakesOther(made.repo, "a merge commit", () => write(made.repo, `${OTHER}/routing.md`, "\0base"));
    expect(shared(made.repo, "HEAD")).toBe(2);
    expect(printed(made)).toContain(`${OTHER}/routing.md`);
  }, 60_000);
});
