// layer: process
// What the operating system refuses a crafter's commands of the files that
// git's configuration includes or names (`src/daemon/role-grants.ts`,
// `src/daemon/configured-files.ts`, #2086). Each case reads the configuration of
// a repository as the daemon does, takes the folders the launch's settings give
// (`src/daemon/adapters/claude.ts#claudeArgs`), and runs a shell command under
// `/usr/bin/sandbox-exec` with a profile made of them as Claude Code makes its
// own: a write is refused at a place and below it, and so is a move of a place
// or of a folder above it. That Claude Code's profile does both was shown by
// `pnpm run role:refusal:crafter:build`. A shell with no sandbox shows that each
// command could write.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { claudeArgs } from "../src/daemon/adapters/claude";
import { gitDirectoryOf, gitFolderOf } from "../src/daemon/commit-reads";
import { configurationSources } from "../src/daemon/git-hooks";
import { commandPlaces } from "../src/daemon/role-grants";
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

/** A text as one of the profile's strings. */
const text = (path: string): string => JSON.stringify(path);
/** A place as the profile matches it, and each folder above it. A `**` of a pattern stands for any folders between, or none. */
function matched(place: string): { itself: string; above: string[] } {
  const plain = place.split("/**/")[0] ?? place;
  const above: string[] = plain === place ? [] : [plain];
  for (let at = dirname(plain); at !== "/"; at = dirname(at)) above.push(at);
  const pattern = place.split("/**/").map((part) => part.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")).join("/(.*/)?");
  return { itself: plain === place ? `(subpath ${text(place)})` : `(regex ${text(`^${pattern}(/.*)?$`)})`, above };
}

/** The profile of a launch: every write refused but below `allowWrite`, and refused at each place of `denyWrite`, with the move of each folder above one. */
function profileOf({ allowWrite, denyWrite }: { allowWrite: string[]; denyWrite: string[] }): string {
  const denied = denyWrite.map(matched);
  return ["(version 1)", "(allow default)", "(deny file-write*)", `(allow file-write* (literal "/dev/null") ${allowWrite.map((folder) => `(subpath ${text(folder)})`).join(" ")})`, ...denied.map(({ itself }) => `(deny file-write* ${itself})`), `(deny file-write-unlink ${[...new Set(denied.flatMap(({ above }) => above))].map((folder) => `(literal ${text(folder)})`).join(" ")})`].join("\n");
}

/** A copy of the world with what the case lays out, and how a command of a crafter launched there ends. */
async function launched(lays: (on: { base: string; repo: string; worktree: string; common: string }) => void) {
  const made = await built.copy(cleanups);
  const on = { ...made, common: join(made.repo, ".git") };
  lays(on);
  const { worktree, base } = on;
  const configured = await configurationSources(worktree);
  const { commands } = commandPlaces(CRAFTER, { worktree, gitFolder: await gitFolderOf(worktree), gitDirectory: await gitDirectoryOf(worktree), unread: [], configured }, () => join(base, "scratch"));
  const args = claudeArgs(worktree, { bundleDir: join(base, "bundle"), agent: "owlery:crafter", model: null, rulesFile: join(base, "rules"), tools: ["Bash"], sandbox: { allowWrite: commands.write, denyWrite: commands.refuse, denyRead: [], allowRead: [] }, scratch: null });
  const { sandbox } = JSON.parse(args[args.indexOf("--settings") + 1] ?? "") as { sandbox: { filesystem: { allowWrite: string[]; denyWrite: string[] } } };
  const profile = profileOf(sandbox.filesystem);
  const env = { ...process.env, common: on.common, place: join(base, "scratch") };
  /** Whether the shell line went through in the worktree, under the sandbox or, where it says so, without one. */
  const went = (line: string, free = false): boolean => {
    const [program, ...before] = free ? ["/bin/sh"] : ["/usr/bin/sandbox-exec", "-p", profile, "/bin/sh"];
    const { status, stderr } = spawnSync(program as string, [...before, "-c", `set -e\n${line}`], { cwd: worktree, env, encoding: "utf8" });
    if (status !== 0) expect(stderr, line).toContain("Operation not permitted");
    return status === 0;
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
});
