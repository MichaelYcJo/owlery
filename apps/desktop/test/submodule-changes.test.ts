// layer: process
// What the daemon says of a file changed or new inside a submodule whose
// commit did not move, outside the Changes tab and the delete: the paths no
// commit holds (`src/daemon/commit-reads.ts#uncommittedPaths`), for which the
// chain command's `start` and the broad gate wait, and the submodule's mark
// in the Files tab with what the tab says of a folder it is asked to open
// (`src/daemon/file-reads.ts`). Each case runs git in temporary repositories,
// and the submodule's configuration names programs none of the reads may run.
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { standingOf } from "../src/daemon/chain/standing";
import { uncommittedPaths } from "../src/daemon/commit-reads";
import type { DiffPlace } from "../src/daemon/diff-reads";
import { readFolder, readWorktreeFile } from "../src/daemon/file-reads";
import { gateOwed } from "../src/daemon/stage-records";
import { BROAD_GATE } from "../src/shared/protocol-chain";
import { BRANCH, commandOn } from "./chain-command-run";
import { commitInspection } from "./chain-roles";
import { DIRECTORY, NAME } from "./chain-work-item";
import { cleanups } from "./chain-command-cases";
import { git, temporaryRepository } from "./repositories";
import { SUB, adds, commits, gitDirectory, library, plants, put } from "./submodule-worktrees";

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

describe("the chain", () => {
  it("starts on no worktree whose submodule holds a changed file, and names the file; once it is committed inside the submodule it names the submodule, and once that commit is committed too it starts (C1)", async () => {
    const on = await commandOn(cleanups);
    adds(on.repo, library(cleanups));
    const refused = (path: string) => ({ code: 1, out: "", err: `The worktree holds a change no commit holds, at ${path}. A round reads a committed tree: commit the change or remove it first.\n` });
    put(on.repo, "sub/a.txt", "changed\n");
    expect(await on.run(["start"])).toEqual(refused("sub/a.txt"));
    expect(existsSync(join(on.repo, "agentory/threads"))).toBe(false);
    commits(join(on.repo, SUB), "a change of the library");
    expect(await on.run(["start"])).toEqual(refused(SUB));
    commits(on.repo, "the library's change");
    expect(await on.said(["start"])).toMatchObject({ step: "start", declared: true });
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
    await expect(owed()).rejects.toThrow("the worktree holds a change no commit holds outside the work item's directory, at sub/a.txt");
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
