// layer: process
// What the daemon says of a file changed or new inside a submodule whose
// commit did not move, outside the Changes tab and the delete: the paths no
// commit holds (`src/daemon/commit-reads.ts#uncommittedPaths`), for which the
// chain command's `start` and the broad gate wait, and the submodule's mark
// in the Files tab with what the tab says of a folder it is asked to open
// (`src/daemon/file-reads.ts`). Each case runs git in temporary repositories,
// and the submodule's configuration names programs none of the reads may run.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { standingOf } from "../src/daemon/chain/standing";
import { uncommittedPaths } from "../src/daemon/commit-reads";
import type { DiffPlace } from "../src/daemon/diff-reads";
import { readFolder, readWorktreeFile } from "../src/daemon/file-reads";
import { gateOwed } from "../src/daemon/stage-records";
import { BROAD_GATE } from "../src/shared/protocol-chain";
import { BRANCH, commandOn } from "./chain-command-run";
import { clean, commitInspection, givenRound } from "./chain-roles";
import { DIRECTORY, NAME } from "./chain-work-item";
import { cleanups } from "./chain-command-cases";
import { git, temporaryRepository } from "./repositories";
import { SUB, adds, commits, gitDirectory, initializes, library, plants, put } from "./submodule-worktrees";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A repository whose `main` holds the submodules at the paths given, checked out and clean, on the branch `feature`, with the place the Files tab's reads are given. */
function world(...paths: string[]): { repo: string; place: DiffPlace } {
  const { repo, remove } = temporaryRepository();
  cleanups.push(remove);
  const from = library(cleanups);
  for (const path of paths) adds(repo, from, path);
  const baseCommit = git(repo, "rev-parse", "HEAD").trim();
  git(repo, "checkout", "--quiet", "-b", "feature");
  return { repo, place: { worktree: repo, branch: "feature", baseCommit, baseBranch: "main" } };
}

/** The entries of a folder that carry a mark, a changed folder's among them, each with its mark. */
const marked = async (place: DiffPlace, folder = ""): Promise<Record<string, string>> =>
  Object.fromEntries((await readFolder(place, folder)).entries.flatMap(({ name, change, unread }) => (change === null && unread === undefined ? [] : [[name, unread === true ? `${String(change)}, unread` : String(change)]])));

/** Takes the submodule's git directory away, so nothing can say what changed inside. */
const breaks = (sub: string): void => rmSync(gitDirectory(sub), { recursive: true });

describe("the paths no commit holds", () => {
  it("name each file changed, new or gone inside a submodule by its path from the worktree's top, and nothing of a clean submodule or of a file ignored there, and run no program its configuration names (C1)", async () => {
    const { repo } = world(SUB, "libs/other");
    const ran = [SUB, "libs/other"].map((path) => plants(cleanups, join(repo, path)));
    const read = async () => [await uncommittedPaths(repo), ran.flatMap((each) => each())];
    expect(await read()).toEqual([[], []]);
    put(repo, "own.txt");
    put(repo, "sub/a.txt", "changed\n");
    put(repo, "sub/new/deep.txt");
    put(repo, "sub/out/built.txt");
    rmSync(join(repo, "libs/other/a.txt"));
    expect(await read()).toEqual([["own.txt", "libs/other/a.txt", "sub/a.txt", "sub/new/deep.txt"], []]);
  });

  it("name nothing of a submodule Owlery cannot look inside or of a file it cannot compare, and name the files of another beside it (C2)", async () => {
    const { repo } = world(SUB, "libs/other");
    plants(cleanups, join(repo, "libs/other"));
    put(repo, "libs/other/filtered.txt", "changed\n");
    put(repo, "sub/a.txt", "changed\n");
    put(repo, "libs/other/a.txt", "changed\n");
    breaks(join(repo, SUB));
    expect(await uncommittedPaths(repo)).toEqual(["libs/other/a.txt"]);
  });
});

describe("the paths no commit holds of a submodule git is told to ignore", () => {
  const built = "libs/other/build/x.o";
  const all = [built, "libs/other/a.txt"].sort();
  /** The submodule `libs/other`, which git names `other`, with a new file and a changed one inside, and the read under a value of the setting, in the repository's configuration or, for none, as it stands. */
  const ignoring = () => {
    const { repo } = world();
    adds(repo, library(cleanups), "libs/other", "--name", "The other");
    put(repo, built);
    put(repo, "libs/other/a.txt", "changed\n");
    return { repo, under: async (value: string) => { git(repo, "config", "submodule.The other.ignore", value); return (await uncommittedPaths(repo)).sort(); } };
  };

  it("leave out what git's configuration of the repository has it ignore there: the new files under `untracked`, and the changed ones too under `dirty` and `all`", async () => {
    const { repo, under } = ignoring();
    expect([await under("none"), await under("untracked"), await under("dirty"), await under("all")]).toEqual([all, ["libs/other/a.txt"], [], []]);
    // A commit that moved is the worktree's own change.
    commits(join(repo, "libs/other"), "a change of the library");
    expect(await under("all")).toEqual(["libs/other"]);
  });

  it("name each where `.gitmodules` alone says to ignore it, since a branch can write that", async () => {
    const { repo } = ignoring();
    git(repo, "config", "--file", ".gitmodules", "submodule.The other.ignore", "all");
    commits(repo, "ignore the submodule");
    // Git's own status passes over them.
    expect(git(repo, "status", "--porcelain")).toBe("");
    expect((await uncommittedPaths(repo)).sort()).toEqual(all);
  });
});

describe("the chain", () => {
  it("starts on no worktree whose submodule holds a changed file, names the file and says to commit it inside the submodule; once it is committed inside the submodule it names the submodule, and once that commit is committed too it starts (C1)", async () => {
    const on = await commandOn(cleanups);
    adds(on.repo, library(cleanups));
    const refused = (path: string, inside = "") => ({ code: 1, out: "", err: `The worktree holds a change no commit holds, at ${path}. A round reads a committed tree: commit the change or remove it first.${inside}\n` });
    // The command that has the chain pass over new files does not hide this one, so the refusal names none.
    const inside = " It stands in the submodule sub: commit it there, or take the change back.";
    put(on.repo, "sub/a.txt", "changed\n");
    expect(await on.run(["start"])).toEqual(refused("sub/a.txt", inside));
    expect(existsSync(join(on.repo, "agentory/threads"))).toBe(false);
    commits(join(on.repo, SUB), "a change of the library");
    expect(await on.run(["start"])).toEqual(refused(SUB));
    commits(on.repo, "the library's change");
    expect(await on.said(["start"])).toMatchObject({ step: "start", declared: true });
  });

  /** The checkout of a chain command whose submodule `sub`, which git names `the library's`, holds a submodule `in` of its own, both made ready, with what a refused start adds to its sentence and the command that names. */
  const nested = async () => {
    const on = await commandOn(cleanups);
    const lib = library(cleanups);
    adds(lib, library(cleanups), "in");
    adds(on.repo, lib, SUB, "--name", "the library's");
    initializes(on.repo);
    const refusal = async () => /remove it first\.(.*)\n$/su.exec((await on.run(["start"])).err)?.[1];
    return { ...on, refusal, runs: (command: string) => execFileSync("/bin/sh", ["-c", command], { cwd: on.repo }) };
  };
  const COMMAND = "git config 'submodule.the library'\\''s.ignore' untracked";
  const PASSES = ` Or run \`${COMMAND}\`, and the chain passes over each file git does not track in sub, your own among them, in every work item of the repository.\nThat \`git config\` command is the person's to decide. Do not run it on your own: tell the person what it does, and run it only on their word in this run.`;

  it.each([
    ["sub/build/x.o", " It stands in the submodule sub: commit it there."],
    ["sub/in/build/x.o", " It stands in the submodule sub/in: commit it there, and then in each submodule around it, up to sub."],
  ])("starts beside the new file %s of a submodule once the command its refusal names was run", async (path, commit) => {
    const { repo, refusal, runs, said } = await nested();
    put(repo, path);
    expect(await refusal()).toBe(`${commit}${PASSES}`);
    runs(COMMAND);
    expect(await said(["start"])).toMatchObject({ step: "start", declared: true });
  });

  it("starts once a file of a submodule inside another is committed there, in the one around it and in the worktree, as its refusals say", async () => {
    const { repo, refusal, said } = await nested();
    put(repo, "sub/in/a.txt", "changed\n");
    expect(await refusal()).toBe(" It stands in the submodule sub/in: commit it there, and then in each submodule around it, up to sub, or take the change back.");
    for (const [folder, next] of [["sub/in", " It stands in the submodule sub: commit it there, or take the change back."], ["sub", ""]] as const) {
      commits(join(repo, folder), "a change of the library");
      expect(await refusal()).toBe(next);
    }
    commits(repo, "the library's change");
    expect(await said(["start"])).toMatchObject({ step: "start", declared: true });
  });

  it("says of a person's file in the folder of a submodule that was not made ready that no commit there holds it, and starts once the command was run", async () => {
    const { repo, refusal, runs, said } = await nested();
    git(join(repo, SUB), "submodule", "--quiet", "deinit", "--force", "in");
    put(repo, "sub/in/notes.txt");
    expect(await refusal()).toBe(` It is a folder in the submodule sub, and a commit there holds none of its files: move them out.${PASSES}`);
    runs(COMMAND);
    expect(await said(["start"])).toMatchObject({ step: "start", declared: true });
  });

  it("tells a pane's session after the refusal of a round and of a broad gate over a new file that the command is the person's to decide, as after that of a start", async () => {
    const on = await commandOn(cleanups);
    adds(on.repo, library(cleanups), SUB, "--name", "the library's");
    await on.said(["start"]);
    const answer = on.answer("round-1.md", clean(givenRound(readFileSync((await on.said(["owed"])).prompt ?? "", "utf8"))));
    const refused = async (args: string[], opens: string) => {
      put(on.repo, "sub/x.o");
      expect(await on.run(args)).toEqual({ code: 1, out: "", err: `${opens}: the worktree holds a change no commit holds outside the work item's directory, at sub/x.o. It stands in the submodule sub: commit it there.${PASSES}\n` });
      rmSync(join(on.repo, "sub/x.o"));
    };
    await refused(["round", answer], "Review round 1 failed");
    await on.said(["round", answer]);
    await refused(["gate"], "The broad gate did not run");
  });

  it("runs no broad gate on a worktree whose submodule holds a changed file, and names the file (C1)", async () => {
    const { repo, main } = await commandOn(cleanups);
    adds(repo, library(cleanups));
    commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main, inspection: false });
    const place = { worktree: repo, branch: BRANCH, directory: join(repo, DIRECTORY) };
    const standing = await standingOf(repo, place.directory, git(repo, "rev-parse", "HEAD").trim(), "main", "worktree");
    const owed = () => gateOwed(place, standing, { named: "main", commit: main, reads: "main", branch: "main" }, BROAD_GATE);
    expect(await owed()).toMatchObject({ command: "true" });
    put(repo, "sub/a.txt", "changed\n");
    await expect(owed()).rejects.toThrow(new Error("the worktree holds a change no commit holds outside the work item's directory, at sub/a.txt. It stands in the submodule sub: commit it there, or take the change back"));
  });
});

describe("a submodule in the Files tab", () => {
  it("is marked changed where a file alone changed or is new inside it, as the folders above it hold a change, and a clean one has no mark, with no program run (W7)", async () => {
    const { repo, place } = world(SUB, "libs/other", "libs/clean");
    const ran = [SUB, "libs/other", "libs/clean"].map((path) => plants(cleanups, join(repo, path)));
    expect(await marked(place)).toEqual({});
    put(repo, "sub/a.txt", "changed\n");
    put(repo, "libs/other/new.txt");
    expect(await marked(place)).toEqual({ libs: "holds", sub: "modified" });
    expect(await marked(place, "libs")).toEqual({ other: "modified" });
    // The entries of the submodule's own folder have no mark.
    expect(await marked(place, SUB)).toEqual({});
    expect(ran.flatMap((each) => each())).toEqual([]);
  });

  it("keeps the mark of one the branch added, and no submodule is marked where no commit is read to mark against (W7)", async () => {
    const { repo, place } = world();
    adds(repo, library(cleanups));
    put(repo, "sub/a.txt", "changed\n");
    expect(await marked(place)).toEqual({ ".gitmodules": "added", sub: "added" });
    expect(await marked({ ...place, baseCommit: null, baseBranch: null })).toEqual({});
  });

  it("is said to be unread where Owlery cannot look inside it or cannot compare a file of it, but for one that a change is known of, and the folders above it have no mark (H5)", async () => {
    const { repo, place } = world(SUB, "libs/other", "libs/part");
    for (const path of [SUB, "libs/part"]) {
      plants(cleanups, join(repo, path));
      put(repo, `${path}/filtered.txt`, "changed\n");
    }
    put(repo, "sub/a.txt", "changed\n");
    breaks(join(repo, "libs/other"));
    expect(await marked(place, "libs")).toEqual({ other: "null, unread", part: "null, unread" });
    expect(await marked(place)).toEqual({ sub: "modified" });
  });

  it("is a folder where the tab is asked to open it, and a path that holds nothing is none", async () => {
    const { repo, place } = world(SUB);
    writeFileSync(join(repo, "own.txt"), "own\n");
    const folder = async (path: string) => { const { text, folder: is } = await readWorktreeFile(place, path, null); return [text, is]; };
    expect([await folder(SUB), await folder("own.txt"), await folder("gone.txt")]).toEqual([[null, true], ["own\n", undefined], [null, undefined]]);
  });
});
