// layer: process
// The shared state of two names (`src/daemon/shared-state.ts`): the commits
// they share, git's merge of them and the paths it conflicts at, how many git
// processes it starts, that its merge holds no person's git configuration and
// no attributes file of theirs, what it gives in a repository only that
// configuration trusts, that it writes no ref, and that the pull request check's reading
// (`pr-check/lib/shared_state.py`) gives the same answer, the commit's id
// among it. What a lapsed inspection reads of it stands in
// `pr-check-shared-commits.test.ts`.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { sameShared, sharedState } from "../src/daemon/shared-state";
import { ownPath } from "./own-repository";
import { commitAll, nine, write } from "./pr-check-cases";
import { git, traced } from "./repositories";
import { standIn } from "./stand-ins";
import { withEnvironment } from "./with-environment";
import { cleanups, commitOf, repository } from "./worktrees-cases";

const LIB = join(ownPath("pr-check", __filename), "lib");

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Commits on a branch, cut at `from` where it does not stand, what `change` writes. */
function on(repo: string, branch: string, from: string, change: () => void): string {
  if (git(repo, "branch", "--list", branch).trim() === "") git(repo, "branch", branch, from);
  git(repo, "checkout", "--quiet", branch);
  change();
  commitAll(repo, `feat: ${branch} moves`);
  return commitOf(repo, "HEAD");
}

/** The commit of a merge of `parents` whose tree is `tree`'s, on no branch. */
const joined = (repo: string, tree: string, ...parents: string[]): string => git(repo, "commit-tree", `${tree}^{tree}`, ...parents.flatMap((parent) => ["-p", parent]), "-m", "a merge").trim();

/** A repository with a commit on each of `one`, `two` and `three`, none of which holds another, and `left` and `right`, each a merge of the three; and `leftPair` and `rightPair`, each a merge of the first two. `one` and `two` change one line of `clash.txt`, delete a file or change it, and change two ends of `both.txt`. */
function criss() {
  const { repo } = repository();
  for (const path of ["clash.txt", "both.txt", "kept.txt"]) write(repo, path, nine("one", "nine"));
  commitAll(repo, "docs: the files");
  const start = commitOf(repo, "HEAD");
  const one = on(repo, "one", start, () => {
    write(repo, "clash.txt", nine("one, on one", "nine"));
    write(repo, "both.txt", nine("one, on one", "nine"));
    write(repo, "kept.txt", nine("one, on one", "nine"));
  });
  const two = on(repo, "two", start, () => {
    write(repo, "clash.txt", nine("one, on two", "nine"));
    write(repo, "both.txt", nine("one", "nine, on two"));
    git(repo, "rm", "--quiet", "kept.txt");
  });
  const three = on(repo, "three", start, () => write(repo, "three.txt", "three\n"));
  for (const [name, parents] of [["leftPair", [one, two]], ["rightPair", [two, one]], ["left", [one, two, three]], ["right", [three, two, one]]] as const) git(repo, "branch", name, joined(repo, one, ...parents));
  return { repo, start, one, two, three };
}

/** What the check's module gives for the two names. */
function checkReads(repo: string, one: string, other: string): { commits: string[]; state: string | null; conflicts: string[] } {
  const script = "import json, sys; sys.path.insert(0, sys.argv[1]); import shared_state; print(json.dumps(shared_state.read(*sys.argv[2:])._asdict()))";
  return JSON.parse(execFileSync("python3", ["-B", "-c", script, LIB, repo, one, other], { encoding: "utf8" })) as { commits: string[]; state: string | null; conflicts: string[] };
}

describe("the shared state of two names", () => {
  it("is the one commit two names share, git's merge of the ones they share where there are more, with the paths it conflicts at, and nothing where they share none or a name is no commit, the same in the daemon and in the check, and writes no ref", async () => {
    const { repo, start, one, two, three } = criss();
    git(repo, "checkout", "--quiet", "--orphan", "apart");
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "a line of its own");
    const refs = git(repo, "for-each-ref");
    const read = async (a: string, b: string) => {
      const daemon = await sharedState(repo, a, b);
      expect(checkReads(repo, a, b), `${a} ${b}`).toEqual(daemon);
      return daemon;
    };
    expect(await read("one", "two")).toEqual({ commits: [start], state: start, conflicts: [] });
    expect(await read("apart", "two")).toEqual({ commits: [], state: null, conflicts: [] });
    expect(await read("no-such-name", "two")).toEqual({ commits: [], state: null, conflicts: [] });
    const pair = await read("leftPair", "rightPair");
    expect(pair.commits).toEqual([one, two].sort());
    expect(pair.conflicts).toEqual(["clash.txt", "kept.txt"]);
    const state = pair.state ?? "";
    expect(git(repo, "rev-list", "--no-walk", "--parents", state).trim().split(" ").slice(1)).toEqual([one, two].sort());
    expect(git(repo, "show", `${state}:both.txt`)).toBe(nine("one, on one", "nine, on two"));
    expect(git(repo, "show", `${state}:clash.txt`)).toContain("<<<<<<< ");
    // Git writes no marks where one side deleted the file: it holds the other side whole.
    expect(git(repo, "show", `${state}:kept.txt`)).toBe(nine("one, on one", "nine"));
    const all = await read("left", "right");
    expect(all.commits).toEqual([one, two, three].sort());
    expect(all.conflicts).toEqual(["clash.txt", "kept.txt"]);
    expect(git(repo, "show", `${all.state ?? ""}:three.txt`)).toBe("three\n");
    expect([sameShared(pair, await sharedState(repo, "rightPair", "leftPair")), sameShared(pair, all)]).toEqual([true, false]);
    // A second reading gives the same commit, and no reading made a ref.
    expect(await sharedState(repo, "leftPair", "rightPair")).toEqual(pair);
    expect(git(repo, "for-each-ref")).toBe(refs);
    expect(git(repo, "status", "--porcelain")).toBe("");
  });

  it("starts one git process where two names share one commit, and two more for each shared commit past the first", async () => {
    const { repo } = criss();
    const started = async (one: string, other: string): Promise<(string | undefined)[]> => (await traced(async () => void (await sharedState(repo, one, other)))).map(([command]) => command).sort();
    expect(await started("one", "two")).toEqual(["merge-base"]);
    expect(await started("leftPair", "rightPair")).toEqual(["commit-tree", "merge-base", "merge-tree"]);
    expect(await started("left", "right")).toEqual(["commit-tree", "commit-tree", "merge-base", "merge-tree", "merge-tree"]);
  });

  it("gives the shared commits and no state where git makes no merge of them, in the daemon and in the check", async () => {
    const { repo, one, two } = criss();
    const bin = join(repo, "..", "older-git");
    mkdirSync(bin);
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    const path = process.env.PATH;
    for (const refused of ["--write-tree", "commit-tree"]) {
      standIn(join(bin, "git"), [`for a in "$@"; do [ "$a" = "${refused}" ] && exit 129; done`, `exec '${real}' "$@"`].join("\n"));
      process.env.PATH = `${bin}:${path ?? ""}`;
      try {
        const read = await sharedState(repo, "leftPair", "rightPair");
        expect(read, refused).toEqual({ commits: [one, two].sort(), state: null, conflicts: [] });
        expect(checkReads(repo, "leftPair", "rightPair"), refused).toEqual(read);
      } finally {
        if (path === undefined) delete process.env.PATH;
        else process.env.PATH = path;
      }
    }
  });

  it("holds no global configuration of git, so a merge driver only that defines changes nothing of the merge", async () => {
    const { repo } = criss();
    const config = join(repo, "..", "global-config");
    // A driver that keeps one side whole, which the attributes name and only this file defines.
    writeFileSync(config, ['[merge "whole"]', "\tname = keep one side", "\tdriver = true", ""].join("\n"));
    writeFileSync(join(repo, ".git", "info", "attributes"), "both.txt merge=whole\n");
    const { state } = await withEnvironment({ GIT_CONFIG_GLOBAL: config }, () => sharedState(repo, "leftPair", "rightPair"));
    expect(git(repo, "show", `${state ?? ""}:both.txt`)).toBe(nine("one, on one", "nine, on two"));
  });

  it("holds no attributes file of the person's, in the home folder or where `XDG_CONFIG_HOME` names it, and none of the machine's, so a merge driver of git's own that such a file names leaves the conflict it would end", async () => {
    const { repo } = criss();
    const home = join(repo, "..", "home");
    write(home, ".config/git/attributes", "clash.txt merge=union\n");
    const plain = await sharedState(repo, "leftPair", "rightPair");
    expect(plain.conflicts).toEqual(["clash.txt", "kept.txt"]);
    // A git that reads the file as the machine's own, unless it is told to read none: where a machine's stands is built into git.
    const bin = join(repo, "..", "machine-git");
    mkdirSync(bin);
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    standIn(join(bin, "git"), [`[ "$GIT_ATTR_NOSYSTEM" = 1 ] && exec '${real}' "$@"`, `exec '${real}' -c core.attributesFile='${join(home, ".config/git/attributes")}' "$@"`].join("\n"));
    for (const given of [{ HOME: home, XDG_CONFIG_HOME: undefined }, { XDG_CONFIG_HOME: join(home, ".config") }, { PATH: `${bin}:${process.env.PATH ?? ""}` }]) {
      // Git takes the driver the file names where nothing holds it back.
      const taken = withEnvironment(given, () => spawnSync("git", ["merge-tree", "--write-tree", "--name-only", "--no-messages", "one", "two"], { cwd: repo, encoding: "utf8" }).stdout);
      expect(taken.trim().split("\n").slice(1), JSON.stringify(given)).toEqual(["kept.txt"]);
      expect(await withEnvironment(given, () => sharedState(repo, "leftPair", "rightPair")), JSON.stringify(given)).toEqual(plain);
    }
  });

  it("gives the commits two names share in a repository of another owner that only the person's own configuration trusts, and no state where there is more than one, since the merge of them holds no such configuration", async () => {
    const { repo, start, one, two } = criss();
    const config = join(repo, "..", "trusting-config");
    writeFileSync(config, "[safe]\n\tdirectory = *\n");
    const read = (a: string, b: string, trusts: string) => withEnvironment({ GIT_TEST_ASSUME_DIFFERENT_OWNER: "1", GIT_CONFIG_GLOBAL: trusts }, () => sharedState(repo, a, b));
    expect(await read("one", "two", config)).toEqual({ commits: [start], state: start, conflicts: [] });
    expect(await read("leftPair", "rightPair", config)).toEqual({ commits: [one, two].sort(), state: null, conflicts: [] });
    // Git refuses the question itself where no configuration trusts the repository.
    expect(await read("one", "two", "/dev/null")).toEqual({ commits: [], state: null, conflicts: [] });
  });
});
