// layer: process
// Which repositories inside a worktree Owlery names against its record
// (`src/daemon/planted-gitlinks.ts`), the record itself and who reads
// against it (`src/daemon/planted-gitlinks-kept.ts`), and each git of the
// daemon's that waits for the read (#470). The chain's stop is
// `chain-planted-gitlinks.test.ts`'s. Each case runs git in a temporary
// repository, and the program each planted repository names leaves a mark
// where a git ran it.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { changeIndex } from "../src/daemon/index-acts";
import { takeMergeBack } from "../src/daemon/merge-take-back";
import { plantedIn, repositoriesIn } from "../src/daemon/planted-gitlinks";
import { dropsStood, endsStage, keepsStood, loadsStood, plantedNow, standsBefore, whyNoGit, whyStartStops } from "../src/daemon/planted-gitlinks-kept";
import { fetchTip, releaseGit } from "../src/daemon/release-close-github";
import { judgmentCommit } from "../src/daemon/release-settle-worktree";
import { mergeBase } from "../src/daemon/take-base";
import { readArchive } from "../src/daemon/worktree-archive";
import { readLoss } from "../src/daemon/worktree-loss";
import { snapshotWorktree } from "../src/daemon/worktree-snapshot";
import { type Way, ready } from "./planted-repositories";
import { git, temporaryRepository } from "./repositories";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const id of [1, 2]) dropsStood(undefined, id);
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A repository and the repositories made ready to plant in it. */
function world() {
  const made = ready(cleanups);
  const { repo, remove } = temporaryRepository();
  cleanups.push(remove);
  return {
    ...made,
    repo,
    plants: (path: string, way?: Way) => made.plants(repo, path, way),
    enters: (path: string, commit: string) => made.enters(repo, path, commit),
    /** Plants one in another worktree, whose index then holds another commit than the one it stands at. */
    into: (worktree: string, path: string): void => {
      made.plants(worktree, path);
      made.enters(worktree, path, git(repo, "rev-parse", "HEAD").trim());
    },
  };
}
const named = async (repo: string, before = new Map()): Promise<string[]> => (await plantedIn(repo, before)).map(({ path }) => path);
/** Has the record of work item 1 hold what stands in the worktree. */
const keeps = async (worktree: string, runDir?: string): Promise<{ id: number; createdAt: number; worktree: string }> => {
  const of = { id: 1, createdAt: 5, worktree };
  keepsStood(runDir, of, await standsBefore(worktree));
  return of;
};
const runFolder = (): string => {
  const folder = mkdtempSync(join(tmpdir(), "owlery-run-"));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
};

describe("the repositories a read names", () => {
  it.each<[string, (w: ReturnType<typeof world>) => void]>([
    ["moved in and entered in the index", (w) => w.enters("x", w.plants("x"))],
    ["linked and entered in the index", (w) => w.enters("x", w.plants("x", "linked"))],
    ["moved in, with no entry", (w) => void w.plants("x")],
    ["moved in, in a commit and no more in the index, where git ignores its path", (w) => {
      w.enters("x", w.plants("x"));
      git(w.repo, "commit", "--quiet", "-m", "x");
      git(w.repo, "update-index", "--force-remove", "x");
      writeFileSync(join(w.repo, ".gitignore"), "x\n");
    }],
    ["with a `.git` that is a link", (w) => {
      const { at } = w.repository();
      mkdirSync(join(w.repo, "x"));
      symlinkSync(join(at, ".git"), join(w.repo, "x", ".git"));
    }],
    ["with a `.git` file that names a folder elsewhere", (w) => {
      const { at } = w.repository();
      mkdirSync(join(w.repo, "x"));
      writeFileSync(join(w.repo, "x", ".git"), `gitdir: ${join(at, ".git")}\n`);
    }],
  ])("are one %s, and the read runs nothing it names (A5, A8)", async (_how, does) => {
    const w = world();
    does(w);
    expect(await named(w.repo)).toEqual(["x"]);
    expect(w.ran()).toBe(false);
  });

  it("are one deep in an untracked folder, and none that git ignores or that an untracked link leads to, which git enters neither of", async () => {
    const w = world();
    w.plants("new/deep/x");
    w.plants("linked", "linked");
    w.plants("kept/x");
    writeFileSync(join(w.repo, ".gitignore"), "kept/\n");
    expect(await named(w.repo)).toEqual(["new/deep/x"]);
  });

  it("are not a submodule with no `.git` or one initialized before the record, and are one initialized since (A6)", async () => {
    const w = world();
    const lib = w.repository().at;
    git(w.repo, "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", lib, "lib");
    git(w.repo, "commit", "--quiet", "-m", "lib");
    git(w.repo, "submodule", "--quiet", "deinit", "--force", "lib");
    const before = await repositoriesIn(w.repo);
    expect([[...before], await named(w.repo)]).toEqual([[], []]);
    git(w.repo, "-c", "protocol.file.allow=always", "submodule", "--quiet", "update", "--init");
    expect(await named(w.repo, new Map(before))).toEqual(["lib"]);
    expect(await named(w.repo, new Map(await repositoriesIn(w.repo)))).toEqual([]);
  });

  it.each<[string, (at: string, folder: string) => void]>([
    ["its configuration", (at) => void git(at, "config", "core.pager", "other")],
    ["a file its configuration includes, by a condition", (_at, folder) => writeFileSync(join(folder, "inner.config"), "[core]\n\tpager = other\n")],
    ["a hook", (at) => writeFileSync(join(at, ".git", "hooks", "post-commit"), "#!/bin/sh\n", { mode: 0o755 })],
    ["the configuration of its own worktree", (at) => writeFileSync(join(at, ".git", "config.worktree"), "[core]\n\tpager = other\n")],
    ["its git directory, moved behind a link", (at) => {
      execFileSync("mv", [join(at, ".git"), join(at, "moved")]);
      symlinkSync("moved", join(at, ".git"));
    }],
  ])("are one the record holds once a stage changed %s", async (_what, changes) => {
    const w = world();
    w.plants("x");
    const at = join(w.repo, "x");
    writeFileSync(join(w.folder, "outer.config"), '[includeIf "gitdir:/nowhere/"]\n\tpath = inner.config\n');
    writeFileSync(join(w.folder, "inner.config"), "");
    git(at, "config", "include.path", join(w.folder, "outer.config"));
    const before = new Map(await repositoriesIn(w.repo));
    writeFileSync(join(at, "a.txt"), "changed\n");
    git(at, "-c", "core.fsmonitor=false", "commit", "--quiet", "-am", "work");
    expect(await named(w.repo, before)).toEqual([]);
    changes(at, w.folder);
    expect(await named(w.repo, before)).toEqual(["x"]);
  });

  it("are one inside a repository the record holds, at any depth, by the path of both", async () => {
    const w = world();
    w.plants("own");
    w.plants("own/sub");
    const before = new Map(await repositoriesIn(w.repo));
    expect([...before.keys()]).toEqual(["own", "own/sub"]);
    w.plants("own/sub/x");
    w.forgets();
    expect(await named(w.repo, before)).toEqual(["own/sub/x"]);
    expect(w.ran()).toBe(false);
  });

  it("are one whose configuration is a pipe, on which the read does not wait", async () => {
    const w = world();
    w.plants("x");
    rmSync(join(w.repo, "x", ".git", "config"));
    execFileSync("mkfifo", [join(w.repo, "x", ".git", "config")]);
    w.enters("x", git(w.repo, "rev-parse", "HEAD").trim());
    expect(await named(w.repo)).toEqual(["x"]);
  });
});

describe("the record of what stood before a stage", () => {
  it("outlives the daemon: the next one names what stands now and did not then, lets the start of a chain go by the person's word alone, and then names it no more", async () => {
    const w = world();
    const run = runFolder();
    w.plants("own");
    const of = await keeps(w.repo, run);
    w.plants("x");
    // Another process holds none of this one's records: a run folder that holds none has this one forget them.
    loadsStood(runFolder(), [of]);
    expect(await whyNoGit(w.repo)).toBeNull();
    loadsStood(run, [of]);
    const says = await whyStartStops(run, of, true);
    expect(says).toContain("The stage that Owlery's end cut ended with `x` in the worktree");
    loadsStood(run, [of]);
    expect([await whyStartStops(run, of, false), await whyNoGit(w.repo)]).toEqual([says, expect.stringContaining("`x` did not stand so")]);
    expect([await whyStartStops(run, of, true), await whyNoGit(w.repo), existsSync(join(run, "inner-repositories", "1.json"))]).toEqual([null, null, false]);
  });

  it("goes where the read after the stage names nothing, and is none of a later work item's under the same id", async () => {
    const w = world();
    const run = runFolder();
    const of = await keeps(w.repo, run);
    loadsStood(run, [{ ...of, createdAt: 6 }]);
    w.plants("x");
    expect(await plantedNow(w.repo)).toBeNull();
    rmSync(join(w.repo, "x"), { recursive: true });
    loadsStood(run, [of]);
    expect(endsStage(run, of, "The build of phase 1", await plantedNow(w.repo))).toBeNull();
    expect(existsSync(join(run, "inner-repositories", "1.json"))).toBe(false);
  });

  it("names each repository where its file does not read, and says so where git cannot list the worktree", async () => {
    const w = world();
    const run = runFolder();
    w.plants("own");
    const of = await keeps(w.repo, run);
    const file = join(run, "inner-repositories", "1.json");
    writeFileSync(file, readFileSync(file, "utf8").slice(0, 40));
    loadsStood(run, [of]);
    expect(await whyNoGit(w.repo)).toContain("`own` did not stand so");
    writeFileSync(join(w.repo, ".git", "index"), "no index");
    const planted = await plantedNow(w.repo);
    expect(planted).toHaveProperty("unread");
    expect(endsStage(run, of, "The build of phase 1", planted)).toContain("The build of phase 1 ended, and Owlery could not read which repositories stand inside the worktree: ");
  });
});

describe("the daemon's git that can enter a repository waits for the read (B4)", () => {
  const HELD = /`x` did not stand so in the worktree when the chain's stage began/u;
  /** A linked worktree on the branch `work` with a stage's record, and a repository the stage planted since. */
  async function planted() {
    const w = world();
    const worktree = join(w.folder, "worktree");
    git(w.repo, "worktree", "add", "--quiet", "-b", "work", worktree);
    await keeps(worktree);
    w.into(worktree, "x");
    return { ...w, worktree };
  }

  it("a snapshot, an archive, an act on the index, a merge of the base and the take-back of a merge are refused with the entry named, and run nothing it names", async () => {
    const { worktree, repo, ran } = await planted();
    const head = git(repo, "rev-parse", "HEAD").trim();
    const bounds = { holds: whyNoGit };
    await expect(snapshotWorktree(worktree, runFolder())).rejects.toThrow(HELD);
    await expect(changeIndex(worktree, "stage", "x", null, bounds)).rejects.toThrow(HELD);
    await expect(mergeBase(worktree, "work", { name: "main", commit: head }, ["AICD-Routing: a"], bounds)).rejects.toThrow(HELD);
    expect(await takeMergeBack(worktree, null)).toEqual({ failed: expect.stringMatching(HELD), copies: [] });
    expect(await readArchive(repo, worktree, { store: join(runFolder(), "7"), sizes: false })).toMatchObject({ removable: expect.stringMatching(HELD) });
    expect(ran()).toBe(false);
    // The person's word lets each run again.
    dropsStood(undefined, 1);
    await expect(changeIndex(worktree, "stage", "x", null, bounds)).resolves.toBeUndefined();
    await snapshotWorktree(worktree, runFolder());
    expect(ran()).toBe(true);
  });

  it("the list of what a deletion loses names the entry as one nobody looked inside, beside the other changes", async () => {
    const { worktree, repo, ran } = await planted();
    writeFileSync(join(worktree, "new.txt"), "new\n");
    const loss = await readLoss(repo, "work", worktree);
    expect(loss.uncommitted).toContain("x, a repository Owlery did not look inside");
    expect(loss.untracked).toEqual(["new.txt"]);
    expect(ran()).toBe(false);
  });

  it("the commit of a settle's judgment is refused over a repository the session left in the settle's worktree", async () => {
    const w = world();
    w.plants("x");
    const reach = { git: (args: readonly string[]) => Promise.resolve(git(w.repo, ...args)) } as unknown as Parameters<typeof judgmentCommit>[0];
    await expect(judgmentCommit(reach, { worktree: w.repo, tip: "HEAD", version: "1.0.0", policyRoot: "docs", directories: [] })).rejects.toThrow("the session left `x` in the settle's worktree");
    expect(w.ran()).toBe(false);
  });
});

it("a fetch of the release's branch runs nothing a submodule of the repository names, where git's settings have a fetch enter each", async () => {
  const w = world();
  git(w.repo, "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", w.repository().at, "lib");
  git(w.repo, "commit", "--quiet", "-m", "lib");
  git(w.repo, "remote", "add", "origin", w.repo);
  git(w.repo, "config", "fetch.recurseSubmodules", "true");
  git(join(w.repo, "lib"), "config", "core.sshCommand", w.program);
  git(join(w.repo, "lib"), "remote", "set-url", "origin", "ssh://nowhere.invalid/lib");
  const at = releaseGit(w.repo, { cwd: w.repo, env: process.env, limitMs: 30_000 } as unknown as Parameters<typeof releaseGit>[1]);
  const main = git(w.repo, "branch", "--show-current").trim();
  expect(await fetchTip(at, "origin", main)).toBe(git(w.repo, "rev-parse", "HEAD").trim());
  expect(w.ran()).toBe(false);
  await at(["fetch", "origin"]).catch(() => undefined);
  expect(w.ran()).toBe(true);
});
