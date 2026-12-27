// layer: process
// What the Changes tab reads of a submodule whose files changed
// (`src/daemon/diff-submodules.ts`, through `diff-reads.ts`): its entry on the
// changes not staged and what stands under it, with nothing the submodule's
// configuration names run, what Owlery could not look at, a submodule whose
// commit moved too, the refusal to stage it, and the submodules a turn leaves
// out. What a look finds inside a submodule is `submodule-look.test.ts`'s.
// Each case runs git in temporary repositories.
import { chmodSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type DiffPlace, sourceFile, sourceFiles } from "../src/daemon/diff-reads";
import { INSIDE_LISTED } from "../src/daemon/diff-submodules";
import { changeIndex } from "../src/daemon/index-acts";
import { initializedIn } from "../src/daemon/submodule-look";
import { git, temporaryRepository } from "./repositories";
import { SETTINGS, hide } from "./submodule-pointer-cases";
import { SUB, adds, commits, gitDirectory, library, plants, put } from "./submodule-worktrees";

const cleanups: (() => unknown)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A repository with the submodule `sub`, clean, the submodule's folder, and the tab's reads of it. */
function world(files?: Record<string, string>) {
  const { repo, remove } = temporaryRepository();
  cleanups.push(remove);
  adds(repo, library(cleanups, files), SUB);
  const place: DiffPlace = { worktree: repo, branch: "main", baseCommit: null, baseBranch: null };
  return {
    repo,
    sub: join(repo, SUB),
    listed: async (kind: "unstaged" | "staged" = "unstaged") => (await sourceFiles(place, { kind })).files,
    body: (kind: "unstaged" | "staged" = "unstaged", path = SUB) => sourceFile(place, { kind }, path),
  };
}
/** The entry of the submodule where its commit did not move. */
const entry = (submodule: "changed" | "unread", path = SUB) => ({ path, status: "modified", binary: false, added: null, removed: null, submodule });
/** The body of a submodule's place with no hunk. */
const inside = (files: { path: string; status: string }[], unread: unknown[] = []) => ({ kind: "text", hunks: [], submodule: { files, count: files.length, unread } });

describe("a submodule whose files alone changed, on the changes not staged", () => {
  it.each(SETTINGS)("has a place of its own among the files, with each changed and each new file under it, and none while it is clean, and runs nothing its configuration names, under %s (W1, W2)", async (setting) => {
    const { repo, sub, listed, body } = world({ "gone.txt": "gone\n" });
    hide(repo, setting);
    commits(repo, "the settings");
    const ran = plants(cleanups, sub);
    expect(await listed()).toEqual([]);
    expect(await body()).toEqual({ kind: "gone" });
    // A new file alone makes the place too.
    put(sub, "0-new/deep.txt");
    expect(await listed()).toEqual([entry("changed")]);
    expect(await body()).toEqual(inside([{ path: "0-new/deep.txt", status: "added" }]));
    writeFileSync(join(sub, "a.txt"), "changed\n");
    rmSync(join(sub, "gone.txt"));
    put(repo, "a-new.txt");
    put(repo, "z-new.txt");
    const added = (path: string) => ({ path, status: "added", binary: false, added: 1, removed: 0 });
    expect(await listed()).toEqual([added("a-new.txt"), entry("changed"), added("z-new.txt")]);
    expect(await body()).toEqual(inside([{ path: "0-new/deep.txt", status: "added" }, { path: "a.txt", status: "modified" }, { path: "gone.txt", status: "deleted" }]));
    // No other source holds it, and a file of the worktree carries nothing of it.
    expect(await listed("staged")).toEqual([]);
    expect(await body("staged")).toEqual({ kind: "gone" });
    expect(await body("unstaged", "a-new.txt")).not.toHaveProperty("submodule");
    expect(ran()).toEqual([]);
    git(sub, "status");
    expect(ran()).toContain("monitor");
  });

  it("lists so many of its files and of what could not be looked at, and says how many more there are", async () => {
    const { sub, body } = world();
    for (let at = 0; at < INSIDE_LISTED + 2; at += 1) writeFileSync(join(sub, `${String(at)}.txt`), "");
    const read = await body();
    expect(read).toMatchObject({ submodule: { count: INSIDE_LISTED + 2, unread: [] } });
    expect(read.kind === "text" && read.submodule?.files).toHaveLength(INSIDE_LISTED);
    // Each is a file whose filter the submodule's configuration alone names.
    git(sub, "config", "filter.shout.clean", "tr a-z A-Z");
    writeFileSync(join(sub, ".gitattributes"), "*.txt filter=shout\n");
    commits(sub, "many");
    for (let at = 0; at < INSIDE_LISTED + 2; at += 1) writeFileSync(join(sub, `${String(at)}.txt`), "x\n");
    const after = await body();
    const unread = after.kind === "text" ? (after.submodule?.unread ?? []) : [];
    expect([unread.length, unread.at(-1)]).toEqual([INSIDE_LISTED + 1, "Owlery could not look at 2 more."]);
  });
});

describe("a submodule Owlery could not look at", () => {
  it("has a place that is told from a changed one, with why under it, for one it could not look inside and one with a file it could not compare (W3)", async () => {
    const { sub, listed, body } = world();
    git(sub, "config", "filter.shout.clean", "tr a-z A-Z");
    writeFileSync(join(sub, "filtered.txt"), "loud!\n");
    expect(await listed()).toEqual([entry("unread")]);
    expect(await body()).toEqual(inside([], [expect.stringMatching(/^Owlery could not compare sub\/filtered\.txt: /u)]));
    // With a file known to have changed, the place is that of a changed one, and says both.
    writeFileSync(join(sub, "a.txt"), "changed\n");
    expect(await listed()).toEqual([entry("changed")]);
    expect(await body()).toEqual(inside([{ path: "a.txt", status: "modified" }], [expect.stringMatching(/^Owlery could not compare /u)]));
    writeFileSync(join(gitDirectory(sub), "index"), "no index");
    expect(await listed()).toEqual([entry("unread")]);
    expect(await body()).toEqual(inside([], [expect.stringMatching(/^Owlery did not look inside sub: /u)]));
  });
});

describe("a submodule whose commit moved too", () => {
  it("has one place that holds the hunk of its commit and the changed files under it, and is staged whole (W4)", async () => {
    const { repo, sub, listed, body } = world();
    const before = git(sub, "rev-parse", "HEAD").trim();
    git(sub, "commit", "--quiet", "--allow-empty", "-m", "moved");
    const after = git(sub, "rev-parse", "HEAD").trim();
    expect(await body()).not.toHaveProperty("submodule");
    writeFileSync(join(sub, "a.txt"), "changed\n");
    expect(await listed()).toEqual([{ path: SUB, status: "modified", binary: false, added: 1, removed: 1 }]);
    const read = await body();
    expect(read).toMatchObject({ submodule: { files: [{ path: "a.txt", status: "modified" }], count: 1, unread: [] } });
    expect(read.kind === "text" && read.hunks.flatMap(({ lines }) => lines.map(({ text }) => text))).toEqual([`Subproject commit ${before}`, `Subproject commit ${after}`]);
    await changeIndex(repo, "stage", SUB, null);
    expect(git(repo, "ls-files", "--stage", "--", SUB)).toBe(`160000 ${after} 0\t${SUB}\n`);
    // The file inside is left, so the place stands with nothing to stage.
    expect(await listed()).toEqual([entry("changed")]);
  });
});

describe("a stage of a submodule whose commit did not move (W5)", () => {
  it("is refused with what git stages of a submodule, and starts no `git add`", async () => {
    const { repo, sub, listed } = world();
    writeFileSync(join(sub, "a.txt"), "changed\n");
    const index = git(repo, "ls-files", "--stage");
    // Asked before each git that writes, so an `add` would be noted.
    const started: string[] = [];
    const holds = (folder: string): Promise<null> => {
      started.push(folder);
      return Promise.resolve(null);
    };
    await expect(changeIndex(repo, "stage", SUB, null, { holds })).rejects.toThrow("Nothing was staged: git stages the commit of the submodule `sub`, which did not move, and its files are committed inside it.");
    expect(started).toEqual([]);
    expect(git(repo, "ls-files", "--stage")).toBe(index);
    expect(await listed()).toEqual([entry("changed")]);
  });
});

describe("the submodules a turn leaves out (W6)", () => {
  it("are those that are initialized, clean or not, one whose folder cannot be read among them, and none where the folder is empty, holds no repository or is a link", async () => {
    const { repo, sub } = world();
    adds(repo, library(cleanups), "two");
    adds(repo, library(cleanups), "a-third");
    adds(repo, library(cleanups), "closed/in");
    expect(await initializedIn(repo)).toEqual(["a-third", "closed/in", SUB, "two"]);
    chmodSync(join(repo, "closed"), 0o000);
    cleanups.push(() => chmodSync(join(repo, "closed"), 0o755));
    expect(await initializedIn(repo)).toEqual(["a-third", "closed/in", SUB, "two"]);
    chmodSync(join(repo, "closed"), 0o755);
    git(repo, "submodule", "--quiet", "deinit", "--force", "a-third");
    put(join(repo, "a-third"), "notes.txt");
    rmSync(join(repo, "two"), { recursive: true });
    symlinkSync(sub, join(repo, "two"));
    expect(await initializedIn(repo)).toEqual(["closed/in", SUB]);
  });
});
