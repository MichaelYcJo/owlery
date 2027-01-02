// layer: process
// The stand-ins a real role session is given to read which program of the
// person's a file of a worktree could choose (`scripts/role-shims.mjs`,
// #2201): each notes where it started and becomes the program, and what is
// printed says whether Claude Code's own `claude` or `git` started in a
// linked worktree.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { makeShims, readShims } from "../scripts/role-shims.mjs";
import { type ClaudeInShell, parseLookup } from "../src/daemon/claude-in-shell";
import { cleanups, script, temporaryFolder } from "./claude-adapter-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("the stand-ins of a real role session", () => {
  it("become the programs they stand for, and note whether they started in a linked worktree", () => {
    const at = temporaryFolder();
    const [bin, shims, worktree] = [join(at, "bin"), join(at, "the shims"), join(at, "worktree")];
    for (const folder of [bin, worktree]) mkdirSync(folder);
    writeFileSync(join(worktree, ".git"), "gitdir: elsewhere\n");
    // The program that stands for Claude Code starts a git by name.
    const cli = script(bin, "claude", 'git "the claude" "$@"');
    script(bin, "git", `printf '%s|' "$@" >> '${join(at, "ran")}'`);
    writeFileSync(join(bin, "no-program"), "");
    makeShims(shims, cli, `${bin}:/gone:relative`);
    const shell = join(shims, "shell");
    const found = parseLookup(execFileSync(shell, ["-l"], { encoding: "utf8", env: {} }), { SHELL: shell }) as ClaudeInShell;
    expect(found).toMatchObject({ cli: join(shims, "claude"), path: `${join(shims, "names")}:${bin}:/gone:relative`, configDir: null });
    for (const cwd of [at, worktree]) execFileSync(found.cli, ["a b"], { cwd, env: { PATH: `${found.path}:/usr/bin:/bin` } });
    expect(readFileSync(join(at, "ran"), "utf8")).toBe("the claude|a b|".repeat(2));
    const noted = readFileSync(join(shims, "started"), "utf8").split("\n").map((line) => line.split("\t"));
    expect(noted.map(([name, where]) => [name, where])).toEqual([["claude", "elsewhere"], ["git", "elsewhere"], ["claude", "worktree"], ["git", "worktree"], ["", undefined]]);
    expect(noted[3]![3]).toBe(worktree);
  });

  it("are read as well where Claude Code's own `claude` and `git` started in no linked worktree, whatever a command of the session did", () => {
    const row = (name: string, where: string, parent: string): string => `${name}\t${where}\t${parent}\t/a folder\n`;
    const well = row("claude", "elsewhere", "node") + row("git", "elsewhere", "/versions/2.1.358").repeat(2) + row("git", "worktree", "/bin/zsh");
    expect(readShims(well)).toEqual({ lines: ["claude, elsewhere: 1", "git, elsewhere: 2"], well: true });
    expect(readShims(well + row("git", "worktree", "/a/claude"))).toMatchObject({ lines: expect.arrayContaining(["git, worktree: 1"]) as string[], well: false });
    expect(readShims(well + row("claude", "worktree", "node")).well).toBe(false);
    // A run that noted no git of Claude Code's shows nothing of it.
    expect(readShims(row("claude", "elsewhere", "node")).well).toBe(false);
  });
});
