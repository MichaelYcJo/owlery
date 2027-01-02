// layer: logic
// Which files the values of git's configuration name for a repository
// (`src/daemon/configured-files.ts`, #2086). Each case gives settings as git
// lists them, for a main checkout, its linked worktree and a home that stand
// nowhere, and reads the paths of what they name. Where a crafter is refused
// them is `role-grants.test.ts`'s, and that git's own configuration is read for
// them `git-hooks.test.ts`'s.
import { describe, expect, it } from "vitest";
import { filesNamed } from "../src/daemon/configured-files";

const [MAIN, WORKTREE, HOME] = ["/r/main", "/w/item", "/home/owl"];
/** The files that a setting names, each by its path. */
const named = (key: string, value: string | null): string[] => filesNamed([[key, value]], { main: MAIN, worktrees: [WORKTREE] }, HOME).map(({ file }) => file);

describe("a file that git's configuration names", () => {
  it.each<[string, string, string, string]>([
    ["a program by its full path, with its arguments", "filter.f.clean", "/r/main/.git/tools/clean --fix %f", "/r/main/.git/tools/clean"],
    ["a program that another one is handed", "filter.f.process", "sh '/r/main/.git/the tools/run'", "/r/main/.git/the tools/run"],
    ["a program by a relative path, which the main checkout's is", "filter.f.clean", ".git/tools/clean", "/r/main/.git/tools/clean"],
    ["a program by a path through the worktree's neighbour, whose `..` the system reads", "gpg.program", "../../w/item/sign", "/r/main/../../w/item/sign"],
    ["a file of settings", "core.attributesfile", "/r/main/.git/attributes", "/r/main/.git/attributes"],
    ["a file of settings in the worktree, by the worktree's full path", "core.attributesfile", "/w/item/tools/attributes", "/w/item/tools/attributes"],
    ["a file of settings below the home, whose path holds a space", "gpg.ssh.allowedsignersfile", "~/a folder/signers", "/home/owl/a folder/signers"],
    ["a name that a shell fills in, after the folder it is in", "alias.x", "!sh /r/main/.git/tools/$1", "/r/main/.git/tools/$"],
    ["a program of a key no rule of git's knows", "tool.of-mine.run", "!/w/item/tools/run", "/w/item/tools/run"],
  ])("is %s", (_, key, value, file) => {
    expect(named(key, value)).toContain(file);
  });

  it.each([
    ["filter.f.clean", "/w/item/tools/clean"],
    ["hook.lint.command", "/w/item/tools/lint"],
    ["core.hookspath", "/w/item/hooks"],
    ["diff.ipynb.textconv", "/w/item/.venv/bin/python3 -m nbstripout -t"],
  ])("is the main checkout's where %s names a program by the worktree's full path, since Owlery starts none of the worktree there", (key, value) => {
    const files = named(key, value);
    expect(files.filter((file) => file.startsWith(WORKTREE))).toEqual([]);
    expect(files).toContain(value.replace(WORKTREE, MAIN).split(" ")[0]);
  });

  it.each<[string, string | null]>([
    ["lfs.storage", "/r/main/.git/lfs-store"],
    ["trace2.eventtarget", "/r/main/.git/trace"],
    ["include.path", "/r/main/.git/team"],
    ["includeif.gitdir:/w/.path", "/r/main/.git/team"],
    ["filter.f.clean", "git-lfs clean -- %f"],
    ["commit.verbose", null],
    ["branch.feat/x.merge", "/r/main/.git/refs/heads/feat/x"],
    ["remote.origin.fetch", "+/r/main/.git/heads/*:/r/main/.git/remotes/*"],
  ])("is none of %s = %s: where git or its program writes, an included file, which is refused by itself, a value with no path, or the refs of a branch or a remote", (key, value) => {
    expect(named(key, value)).toEqual([]);
  });

  it("carries a setting whose key holds an address without the login of that address", () => {
    const files = filesNamed([["credential.https://owl:s3cret@owlery.invalid/a.helper", "/r/main/.git/helper"]], { main: MAIN, worktrees: [] }, undefined);
    expect(files).toEqual([{ file: "/r/main/.git/helper", setting: "credential.https://owlery.invalid/a.helper", whole: false }]);
  });

  it("carries its setting, and says of a folder of hooks that the folder counts whole", () => {
    const files = filesNamed([["filter.f.clean", "/r/main/.git/hooks-of-ours/x"], ["core.hookspath", "/r/main/.git/hooks-of-ours"]], { main: MAIN, worktrees: [] }, undefined);
    expect(files).toEqual([
      { file: "/r/main/.git/hooks-of-ours/x", setting: "filter.f.clean", whole: false },
      { file: "/r/main/.git/hooks-of-ours", setting: "core.hookspath", whole: true },
    ]);
  });
});
