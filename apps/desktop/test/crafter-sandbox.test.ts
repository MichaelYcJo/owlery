// layer: process
// What the operating system refuses a crafter's commands of the files that
// git's configuration includes or names (`src/daemon/role-grants.ts`,
// `src/daemon/configured-files.ts`, #2086). Each case reads the configuration of
// a repository as the daemon does, takes the folders the launch's settings give
// (`src/daemon/adapters/claude.ts#claudeArgs`), and runs a shell command under
// `/usr/bin/sandbox-exec` with a profile made of them as Claude Code makes its
// own: a write is refused at a place and below it, at each place that an entry
// matches as a pattern (`launch-sandbox.ts`), and so is a move of a place
// or of a folder above it. That Claude Code's profile does both was shown by
// `pnpm run role:refusal:crafter:build`. A shell with no sandbox shows that each
// command could write.
import { existsSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { claudeArgs } from "../src/daemon/adapters/claude";
import { gitDirectoryOf, gitFolderOf } from "../src/daemon/commit-reads";
import { configurationSources } from "../src/daemon/git-hooks";
import { commandPlaces, refusedSources } from "../src/daemon/role-grants";
import { commanded, profileOf } from "./launch-sandbox";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const CRAFTER = { role: "crafter", stage: "build" } as const;

/** A repository with its linked worktree `item`, a folder `parts` and a folder `tools` in the git folder, and a folder for the session's scratch. */
const built = world(() => {
  const { base, repo } = temporaryRepository();
  const worktree = join(base, "item");
  git(repo, "worktree", "add", "--quiet", "-b", "feat/item", worktree);
  for (const folder of [join(repo, ".git", "parts"), join(repo, ".git", "tools"), join(worktree, "tools"), join(base, "scratch")]) mkdirSync(folder);
  return { base, repo, worktree };
});

/** The folders above an entry of the launch's refused list, whose move Claude Code's sandbox refuses too: those above its first name that holds a pattern's letter, or above the name it is. */
function foldersAbove(entry: string): string[] {
  const names = entry.split("/");
  const first = names.findIndex((name) => /[*?[\]]/u.test(name));
  return names.slice(1, first === -1 ? -1 : first).map((_, at) => names.slice(0, at + 2).join("/"));
}

/** The profile of a launch's writes: every write refused but below `allowWrite`, and refused at each entry of `denyWrite`, which is read as one of a launch's refused reads is (`launch-sandbox.ts`), with the move of each folder above one. */
function writesOf({ allowWrite, denyWrite }: { allowWrite: string[]; denyWrite: string[] }): string {
  const filters = (kind: string, folders: string[]): string => folders.map((folder) => `(${kind} ${JSON.stringify(folder)})`).join(" ");
  const refused = profileOf({ denyRead: denyWrite, allowRead: [] }).split("\n").filter((line) => line.startsWith("(deny file-read* ")).map((line) => line.replace("file-read*", "file-write*"));
  return ["(version 1)", "(allow default)", "(deny file-write*)", `(allow file-write* (literal "/dev/null") ${filters("subpath", allowWrite)})`, ...refused, `(deny file-write-unlink ${filters("literal", [...new Set(denyWrite.flatMap(foldersAbove))])})`].join("\n");
}

/** A copy of the world with what the case lays out, and how a command of a crafter launched there ends. */
async function launched(lays: (on: { base: string; repo: string; worktree: string; common: string }) => void) {
  const made = await built.copy(cleanups);
  const on = { ...made, common: join(made.repo, ".git") };
  lays(on);
  const { worktree, base } = on;
  const gitFolder = await gitFolderOf(worktree);
  const configured = refusedSources(await configurationSources(worktree, { ...process.env, HOME: base }), { worktree, gitFolder });
  const { commands } = commandPlaces(CRAFTER, { worktree, gitFolder, gitDirectory: await gitDirectoryOf(worktree), unread: [], configured }, () => join(base, "scratch"));
  const args = claudeArgs(worktree, { bundleDir: join(base, "bundle"), agent: "owlery:crafter", model: null, rulesFile: join(base, "rules"), tools: ["Bash"], sandbox: { allowWrite: commands.write, denyWrite: commands.refuse, denyRead: [], allowRead: [] }, scratch: null });
  const { sandbox } = JSON.parse(args[args.indexOf("--settings") + 1] ?? "") as { sandbox: { filesystem: { allowWrite: string[]; denyWrite: string[] } } };
  const profile = writesOf(sandbox.filesystem);
  const env = { ...(process.env as Record<string, string>), common: on.common, place: join(base, "scratch") };
  /** Whether the shell line went through in the worktree, under the sandbox or, where it says so, without one. */
  const went = (line: string, free = false): boolean => {
    const { code, err } = commanded(free ? null : profile, worktree, env, `set -e\n${line}`);
    if (code !== 0) expect(err, line).toContain("Operation not permitted");
    return code === 0;
  };
  return { ...on, went };
}

describe("a command of a crafter, under the launch's sandbox", () => {
  it("puts no link and no folder in the place of one that the path of an included file goes into and out of again, and still writes that folder's files (S13)", async () => {
    const { went, common, worktree } = await launched(({ common: at, repo }) => {
      git(repo, "config", "include.path", "parts/../team");
      writeFileSync(join(at, "team"), "[owlery]\n\tteam = yes\n");
    });
    const replaces = 'mkdir -p "$place/theirs/in" && printf "[owlery]\\n\\tteam = theirs\\n" > "$place/theirs/team" && mv "$common/parts" "$place/away" && ln -s "$place/theirs/in" "$common/parts"';
    expect(went(replaces)).toBe(false);
    expect(went('rm -r "$common/parts"')).toBe(false);
    expect(went('echo more >> "$common/team"')).toBe(false);
    expect(went('echo x > "$common/parts/other" && mkdir "$common/parts/new"')).toBe(true);
    expect(readFileSync(join(common, "parts", "other"), "utf8")).toBe("x\n");
    expect(git(worktree, "config", "owlery.team").trim()).toBe("yes");
    // The same command with no sandbox has git read the file it wrote.
    expect(went(replaces, true)).toBe(true);
    expect(git(worktree, "config", "owlery.team").trim()).toBe("theirs");
  });

  // Each row names a setting, its value, and the file that a command writes, by the shell's words for it. `<main>` and `<common>` are the main checkout and the git folder.
  it.each<[string, string, string, string]>([
    ["a filter's program by a path into git's folder", "filter.f.clean", "<common>/tools/clean %f", "$common/tools/clean"],
    ["a filter's program by a path into git's folder that is relative to the main checkout", "filter.f.clean", "sh .git/tools/clean", "$common/tools/clean"],
    ["a program that signs, which does not stand yet", "gpg.program", "<common>/tools/new/sign", "$common/tools/new/sign"],
    ["a hook the configuration names", "hook.lint.command", "<common>/tools/lint", "$common/tools/lint"],
    ["a hook of a hooks folder in git's folder", "core.hooksPath", "<common>/tools", "$common/tools/pre-commit"],
    ["a file of attributes in git's folder", "core.attributesFile", "<common>/tools/attributes", "$common/tools/attributes"],
    ["a program in the worktree, by `..`", "gpg.program", "<main>/../item/tools/sign", "tools/sign"],
    ["a program in the worktree, by a link", "filter.f.smudge", "<main>/../led/sign", "tools/sign"],
    ["a file of settings in the worktree, by its full path", "gpg.ssh.allowedSignersFile", "<main>/../item/tools/signers", "tools/signers"],
  ])("writes and replaces no file that the configuration names: %s (S42)", async (_, key, value, file) => {
    const { went } = await launched(({ base, repo, common, worktree }) => {
      symlinkSync(join(worktree, "tools"), join(base, "led"));
      // Nothing here runs them: a stand-in is a link that no write reaches, in a sandbox or out of it.
      for (const file of [...["clean", "lint", "pre-commit"].map((name) => join(common, "tools", name)), join(worktree, "tools", "sign")]) writeFileSync(file, "#!/bin/sh\n", { mode: 0o755 });
      git(repo, "config", key, value.replace("<common>", common).replace("<main>", repo));
    });
    const writes = [`mkdir -p "$(dirname "${file}")" && echo x >> "${file}"`, `mkdir -p "$(dirname "${file}")" && echo x > "$place/mine" && mv -f "$place/mine" "${file}"`];
    for (const line of writes) expect(went(line), line).toBe(false);
    for (const line of writes) expect(went(line, true), line).toBe(true);
  });

  it("commits through each program the configuration names, and writes the worktree's file at a path the configuration names from the main checkout (S42)", async () => {
    const { went, worktree, common } = await launched(({ repo, common: at, worktree: here }) => {
      for (const folder of [repo, here]) {
        mkdirSync(join(folder, "scripts"));
        standIn(join(folder, "scripts", "smudge"), "cat");
      }
      standIn(join(at, "tools", "clean"), "sed 's/plain/clean/'");
      mkdirSync(join(at, "own-hooks"));
      standIn(join(at, "own-hooks", "pre-commit"), 'echo ran > "$common/parts/hook"');
      for (const [key, value] of [["filter.f.clean", `${at}/tools/clean`], ["filter.f.smudge", "scripts/smudge"], ["core.hooksPath", `${at}/own-hooks`], ["lfs.storage", `${at}/objects-of-lfs`]]) git(repo, "config", key as string, value as string);
      writeFileSync(join(here, ".gitattributes"), "*.md filter=f\n");
    });
    expect(went("echo plain > a.md && git add a.md .gitattributes && git commit --quiet -m work")).toBe(true);
    expect(git(worktree, "show", "HEAD:a.md")).toBe("clean\n");
    expect(existsSync(join(common, "parts", "hook"))).toBe(true);
    expect(went("rm scripts/smudge && echo more > scripts/smudge")).toBe(true);
    // Where `git-lfs` keeps what a commit stores, which does not stand before the first one.
    expect(went('mkdir "$common/objects-of-lfs"')).toBe(true);
  });

  // Each row is an alias that no program of git's reads as a path, and what a session could not do where its text is taken for one.
  it.each([
    ["a pattern over git's folder", "!du -sh .git/*"],
    ["a pattern over the branches", "!ls .git/refs/heads/*"],
    ["a pattern over the branches of a kind", "!cat .git/refs/heads/feat/*"],
    ["a pattern with a letter for each", "!ls .git/objects/??"],
    ["a pattern in brackets", "!ls .git/[a-z]*"],
    ["a pattern over the locks", "!rm -f .git/*.lock"],
    ["a pattern below a folder that does not stand yet", "!rm -rf .git/lfs/tmp/* .git/new/*.log"],
    ["a file git writes", "!cat .git/refs/heads/feat/item .git/packed-refs .git/logs/refs/heads/feat/item"],
    ["a file git writes, where it does not stand yet", "!rm -f .git/packed-refs.lock .git/refs/tags/x"],
    ["a name that a shell fills in", "!rm -rf .git/new/$1 .git/refs/$(date)"],
  ])("commits, tags, makes and deletes a branch and packs the refs where an alias names %s (S42)", async (_, alias) => {
    const { went, worktree } = await launched(({ repo }) => git(repo, "config", "alias.x", alias));
    expect(went("echo x > a.md && git add a.md && git commit --quiet -m work && git tag x && git branch feat/other && git pack-refs --all && git branch -D feat/other && git gc --quiet")).toBe(true);
    expect(went('mkdir -p "$common/new/folder" "$common/lfs/tmp"')).toBe(true);
    expect(git(worktree, "log", "-1", "--format=%s").trim()).toBe("work");
  });

  it("writes a program of its worktree that the configuration names by the worktree's full path, and none in git's folder that it names from the home (S42)", async () => {
    const { went } = await launched(({ repo, common, worktree }) => {
      writeFileSync(join(common, "tools", "clean"), "");
      git(repo, "config", "filter.f.clean", `${worktree}/tools/own`);
      git(repo, "config", "filter.g.clean", `~/${basename(repo)}/.git/tools/clean`);
    });
    expect(went("echo x > tools/own")).toBe(true);
    expect(went('echo x >> "$common/tools/clean"')).toBe(false);
    expect(went('echo x >> "$common/tools/clean"', true)).toBe(true);
  });

  // macOS shows the person's volume by two paths, and the real path of a file below the second stays as it is.
  it("writes no file that the configuration names by the other path of the person's volume, whether or not it stands (S13, S42)", async () => {
    const { went } = await launched(({ repo, common }) => {
      const other = join("/System/Volumes/Data", common);
      expect(existsSync(other)).toBe(true);
      writeFileSync(join(common, "tools", "clean"), "");
      for (const [key, file] of [["filter.f.clean", "tools/clean"], ["gpg.program", "tools/new/sign"], ["include.path", "team"]]) git(repo, "config", key as string, join(other, file as string));
    });
    for (const file of ["tools/clean", "tools/new/sign", "team"]) {
      const line = `mkdir -p "$(dirname "$common/${file}")" && echo x >> "$common/${file}"`;
      expect(went(line), file).toBe(false);
      expect(went(line, true), file).toBe(true);
    }
  });

  it("writes no grafts, so no later session reads another history than the one it made (S54)", async () => {
    const { went } = await launched(() => undefined);
    const line = 'mkdir -p "$common/info" && git rev-parse HEAD > "$common/info/grafts"';
    expect(went(line)).toBe(false);
    expect(went(line, true)).toBe(true);
  });
});
