// layer: process
// A cleared inspection where the branch and its base share more than one
// newest commit: another work item's branch that holds a commit of this one
// reached the base after this branch had merged the base. Each history is
// read by the pull request check, as GitHub runs it, and by the daemon's
// reading of a lapse, and the two name the same path. The state the two compare with is
// `src/daemon/shared-state.ts`'s and `pr-check/lib/shared_state.py`'s.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { closingRecord } from "../src/daemon/chain/step";
import { pathsDroppedSince, pathsSinceCleared } from "../src/daemon/commit-reads";
import { commitInspection, commitVerdict } from "./chain-roles";
import { check, cleanups, commitAll, nine, rootedBuild, runsTheCheck, write } from "./pr-check-cases";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

runsTheCheck(__filename);

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Runs `work` with every commit it makes dated `date`. */
function dated(date: string, work: () => void): void {
  const [author, committer] = [process.env.GIT_AUTHOR_DATE, process.env.GIT_COMMITTER_DATE];
  process.env.GIT_AUTHOR_DATE = date;
  process.env.GIT_COMMITTER_DATE = date;
  try {
    work();
  } finally {
    if (author === undefined) delete process.env.GIT_AUTHOR_DATE;
    else process.env.GIT_AUTHOR_DATE = author;
    if (committer === undefined) delete process.env.GIT_COMMITTER_DATE;
    else process.env.GIT_COMMITTER_DATE = committer;
  }
}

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

/** Where the inspection lapsed as the check's inspection arm says it, the first path it names, or null where it holds. */
function checkSays(made: { base: string; repo: string }): { path: string; on: string } | null {
  const line = check(made, "ready", false, false).output.split("\n").find((said) => said.startsWith("agentory/threads/1-x/inspection.md"));
  if (line === undefined) return null;
  for (const [form, named] of [[/lapsed: the base's `([^`]+)` changed/u, "base"], [/lapsed: the resolution of merge `[^`]+` changed `([^`]+)`/u, "resolution"], [/lapsed: `([^`]+)` changed after/u, "head"]] as const) {
    const path = form.exec(line)?.[1];
    if (path !== undefined) return { path, on: named };
  }
  throw new Error(`the check says something else of the inspection: ${line}`);
}

/** Where the inspection of `cleared` lapsed at the head as the daemon reads it (`commit-reads.ts#pathsSinceCleared`), each path but the closing records. */
async function daemonSays(repo: string, cleared: string): Promise<{ path: string | null; on: string }[]> {
  const directory = "agentory/threads/1-x";
  return (await pathsSinceCleared(repo, cleared, "HEAD", "main", directory)).filter(({ path }) => path === null || !closingRecord(path, directory)).map(({ path, on: where }) => ({ path, on: where }));
}

/** Both readers' answers for the head, which agree on the first path: the daemon's list. */
async function lapsedAt(made: { base: string; repo: string; cleared: string }): Promise<string[]> {
  const daemon = await daemonSays(made.repo, made.cleared);
  expect(checkSays(made)).toEqual(daemon[0] ?? null);
  return daemon.map(({ path, on: where }) => `${path ?? ""}: ${where}`);
}

/** Runs `work` with a git ahead of the real one on `PATH` that fails as `refuses`, a line of `/bin/sh` over the arguments, says. */
async function under(made: { base: string }, refuses: string, work: () => Promise<void>): Promise<void> {
  const bin = join(made.base, "older-git");
  mkdirSync(bin);
  const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
  standIn(join(bin, "git"), [`for a in "$@"; do ${refuses}; done`, `exec '${real}' "$@"`].join("\n"));
  const path = process.env.PATH;
  process.env.PATH = `${bin}:${path ?? ""}`;
  try {
    await work();
  } finally {
    if (path === undefined) delete process.env.PATH;
    else process.env.PATH = path;
  }
}

describe("a cleared inspection over more than one shared commit", () => {
  const worlds = Object.fromEntries(ORDERS.map((newer) => [newer, { held: world(built(newer, true, APART)), before: world(built(newer, false, APART)) }])) as Record<Newer, { held: ReturnType<typeof world<{ base: string; repo: string; cleared: string }>>; before: ReturnType<typeof world<{ base: string; repo: string; cleared: string }>> }>;

  it("stands, in the check and in the daemon, where the other branch reached the base after this one took the base, and where the head takes that merge, by a merge commit and by a fast-forward, whichever shared commit is the newer (S1, S2, S3)", async () => {
    const answers: unknown[] = [];
    for (const newer of ORDERS) {
      for (const how of ["a merge commit", "a fast-forward"] as const) {
        const first = await worlds[newer].before.copy(cleanups);
        merge(first.repo, "main");
        baseTakesOther(first.repo, how);
        answers.push([newer, how, "S1", shared(first.repo, "HEAD"), await lapsedAt(first)]);
        const second = await worlds[newer].held.copy(cleanups);
        baseTakesOther(second.repo, how);
        answers.push([newer, how, "S2", shared(second.repo, second.cleared), await lapsedAt(second)]);
        merge(second.repo, "main");
        answers.push([newer, how, "S2, merged", shared(second.repo, "HEAD"), await lapsedAt(second)]);
      }
    }
    expect(answers).toEqual(ORDERS.flatMap((newer) => ["a merge commit", "a fast-forward"].flatMap((how) => [[newer, how, "S1", 2, []], [newer, how, "S2", 2, []], [newer, how, "S2, merged", 1, []]])));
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
  const dropped = (made: { repo: string; cleared: string }, ...pathspecs: string[]): Promise<string[]> => pathsDroppedSince(made.repo, made.cleared, "HEAD", "main", "agentory/threads/1-x", pathspecs);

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
