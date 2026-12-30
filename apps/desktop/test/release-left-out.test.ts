// layer: process
// Which routings say whether a closing release may leave a work item out
// (`src/daemon/release-left-out.ts`, #1837's `frame/design.md` H1), in the
// states of a branch and of a worktree that no daemon has to show. Each case
// changes a copy of one temporary repository, never Owlery's own. What the
// close does with the answer, the renamed branch and the branch that holds
// other work's routings among it, stands in `daemon-release-left-out.test.ts`.
import { mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { mayLeaveOut } from "../src/daemon/release-left-out";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const T = "agentory/threads";
const RELEASE = "release/next";
const WORK = "feat/work";

/** A routing that names the branch and keeps the merge with the person, or gives it to the party named. */
const kept = (branch: string, merge = "the person"): string => ["# Routing: x", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Destination | open the pull request |", `| Merge | ${merge} |`, `| Branch | ${branch} |`, ""].join("\n");

function write(folder: string, path: string, text: string): void {
  mkdirSync(dirname(join(folder, path)), { recursive: true });
  writeFileSync(join(folder, path), text);
}

function commit(folder: string, path: string, text: string): void {
  write(folder, path, text);
  git(folder, "add", "--all");
  git(folder, "commit", "--quiet", "-m", "feat: one more file");
}

/** A repository that stands on the release's branch, which holds the routing of other work and a directory with none, and a worktree of the work's branch, cut from it, with one commit of its own that adds no routing. */
const beside = world(() => {
  const { base, repo, root } = temporaryRepository();
  git(repo, "switch", "--quiet", "-c", RELEASE);
  commit(repo, `${T}/1-other/routing.md`, kept("feat/other"));
  commit(repo, `${T}/2-empty/decisions.md`, "none\n");
  const worktree = join(root, "work");
  git(repo, "worktree", "add", "--quiet", "-b", WORK, worktree);
  commit(worktree, "own.txt", "its own\n");
  return { base, repo, worktree };
});

/** What the module answers for the work's branch in a copy of that repository, once `change` changed it, where each call of git whose first argument is `fails` fails. */
async function answer(change: (at: { repo: string; worktree: string }) => void, fails?: string): Promise<boolean | null> {
  const { repo, worktree } = await beside.copy(cleanups);
  change({ repo, worktree });
  const tip = git(repo, "rev-parse", RELEASE).trim();
  return mayLeaveOut({ folder: repo, git: (args) => (args[0] === fails ? Promise.reject(new Error("fatal: refused")) : Promise.resolve(git(repo, ...args))), tip }, { branch: WORK, worktree });
}

describe("whether a closing release may leave a work item out (#1837's H1)", () => {
  it.each<[string, (at: { repo: string; worktree: string }) => void]>([
    ["its worktree's records hold a plain file and a directory with no routing", ({ worktree }) => write(worktree, `${T}/notes.txt`, "a note\n")],
    ["its own commits added a routing that declares no route", ({ worktree }) => commit(worktree, `${T}/3-own/routing.md`, "# Routing: not written yet\n")],
    ["its worktree shows only routings the release holds, one of them changed there and not committed", ({ worktree }) => write(worktree, `${T}/1-other/routing.md`, `${kept("feat/other")}\nA note.\n`)],
  ])("may, where no routing of its own reads and %s", async (_, change) => {
    expect(await answer(change)).toBe(true);
  });

  it.each<[string, (at: { repo: string; worktree: string }) => void]>([
    ["its own commits added a kept routing under another name to a directory the release holds with none", ({ worktree }) => commit(worktree, `${T}/2-empty/routing.md`, kept("feat/old"))],
    [
      "its own commits added a kept routing under another name, and merges both ways left it and the release two last shared commits, one of which holds that routing",
      ({ repo, worktree }) => {
        commit(worktree, `${T}/3-own/routing.md`, kept("feat/old"));
        const own = git(worktree, "rev-parse", "HEAD").trim();
        commit(repo, "later.txt", "later work\n");
        git(worktree, "merge", "--quiet", "--no-edit", RELEASE);
        git(repo, "merge", "--quiet", "--no-edit", own);
        expect(git(repo, "merge-base", "--all", RELEASE, WORK).trim().split("\n")).toHaveLength(2);
      },
    ],
    [
      "its branch is gone",
      ({ worktree }) => {
        git(worktree, "switch", "--quiet", "--detach");
        git(worktree, "branch", "--quiet", "-D", WORK);
      },
    ],
    ["its worktree holds a kept routing under another name that nobody committed (A17)", ({ worktree }) => write(worktree, `${T}/3-own/routing.md`, kept("feat/old"))],
    [
      "its worktree holds a kept routing under another name that nobody committed, and its branch commits one of its present name that gives Owlery the merge (A17)",
      ({ worktree }) => {
        commit(worktree, `${T}/4-own/routing.md`, kept(WORK, "Owlery"));
        rmSync(join(worktree, T, "4-own"), { recursive: true });
        write(worktree, `${T}/3-own/routing.md`, kept("feat/old"));
      },
    ],
    [
      "two uncommitted routings of its worktree name its branch, and one of them keeps the merge",
      ({ worktree }) => {
        write(worktree, `${T}/3-own/routing.md`, kept(WORK));
        write(worktree, `${T}/4-own/routing.md`, kept(WORK, "Owlery"));
      },
    ],
    [
      "a routing of its worktree is a link, which Owlery does not read",
      ({ worktree }) => {
        write(worktree, "elsewhere.md", kept(WORK));
        mkdirSync(join(worktree, T, "3-own"));
        symlinkSync(join(worktree, "elsewhere.md"), join(worktree, T, "3-own", "routing.md"));
      },
    ],
  ])("may not, where %s", async (_, change) => {
    expect(await answer(change)).toBe(false);
  });

  it("may, where a routing names its branch and gives Owlery the merge, beside one its commits brought for another branch that keeps the merge with the person (A8)", async () => {
    const change = ({ worktree }: { worktree: string }): void => {
      commit(worktree, `${T}/3-own/routing.md`, kept(WORK, "Owlery"));
      commit(worktree, `${T}/4-other/routing.md`, kept("feat/unmerged"));
    };
    expect(await answer(change)).toBe(true);
  });

  it("may, where the release already holds the work's directory, whose kept routing names the branch's earlier name, and the worktree does not show that routing under the new one, the state H1 leaves out", async () => {
    const change = ({ repo, worktree }: { repo: string; worktree: string }): void => {
      commit(worktree, `${T}/3-own/routing.md`, kept("feat/old"));
      git(repo, "merge", "--quiet", "--no-edit", WORK);
      commit(worktree, "more.txt", "more of its own\n");
      rmSync(worktree, { recursive: true });
    };
    expect(await answer(change)).toBe(true);
  });

  it("cannot be said where a call of git fails: the read of the branch's head, or the one of the commit it and the release's tip last shared, also where they share none", async () => {
    const apart = ({ worktree }: { worktree: string }): void => {
      git(worktree, "switch", "--quiet", "--orphan", "apart");
      git(worktree, "commit", "--quiet", "--allow-empty", "-m", "feat: apart");
      git(worktree, "branch", "--quiet", "--force", WORK);
    };
    expect([await answer(() => undefined, "rev-parse"), await answer(() => undefined, "merge-base"), await answer(apart)]).toEqual([null, null, null]);
  });
});
