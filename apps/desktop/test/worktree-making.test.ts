// layer: process
// The making of a worktree that git did not finish
// (`src/daemon/worktree-making.ts`): what is taken back of each state git can
// leave, what the refusal says where a part stays, and what a restore of an
// archive leaves then, and whose hooks a making runs. The creation, the restore and the close through a
// running daemon are `daemon-worktree-making.test.ts`'s, and the ready
// worktree's making `ready-worktree-removal.test.ts`'s. Each case runs git
// in a temporary repository.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setGitLimit } from "../src/daemon/bounded-git";
import { startersIn } from "../src/daemon/git-programs";
import { hooksNamed } from "../src/daemon/hook-stands";
import { addWorktree } from "../src/daemon/worktree-making";
import { ARCHIVES_FOLDER, keepInStore, planRestore, readArchive, removeArchived, restoreFromStore } from "../src/daemon/worktree-archive";
import { createWorktree } from "../src/daemon/worktrees";
import { gitThat, hangingProgram, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { branchedWorktree, commitFile, git } from "./repositories";
import { standIn } from "./stand-ins";
import { adds, library, SUB } from "./submodule-worktrees";
import { until } from "./waits";
import { cleanups, commitOf, repository } from "./worktrees-cases";

afterEach(() => {
  setGitLimit();
  startersIn(null);
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The folders git lists a worktree at beside the main checkout. */
const linked = (repo: string): string[] => git(repo, "worktree", "list", "--porcelain").split("\n").flatMap((line) => (line.startsWith("worktree ") ? [line.slice("worktree ".length)] : [])).slice(1);

/** The words a call was refused with. */
const refusal = (call: Promise<unknown>): Promise<string> => call.then(() => "no refusal", (error: Error) => error.message);

/** The test `gitThat` is given for `git worktree add`, and for `git worktree remove`. */
const does = (act: string): string => `[ "$1" = worktree ] && [ "$2" = ${act} ]`;

/** A repository, and a making of a worktree at the folder `folder` of it. */
function making(name?: string) {
  const made = repository(name);
  const folder = join(made.root, "half");
  mkdirSync(made.root, { recursive: true });
  return { ...made, folder, add: (ended?: AbortSignal) => addWorktree(made.repo, folder, ["--detach"], "main", ended) };
}

/** The store of an archive that removed the folder of the repository's work item. */
async function kept(made: ReturnType<typeof repository>, worktree: string) {
  const store = join(made.base, "run", ARCHIVES_FOLDER, "7");
  const read = await readArchive(made.repo, worktree, { store, sizes: false });
  const manifest = await keepInStore(store, read, [], { id: 7, at: 1234, repo: made.repo, issue: null, record: null });
  await removeArchived(store, manifest, read.held);
  return { store, manifest };
}

describe("a worktree git did not finish making", () => {
  it("is taken back whole where a hook refused, or git was ended at a hook or at a filter of its checkout, and the refusal is git's words alone (C1, C2, C3)", async () => {
    const [refused, hook, filter] = [making("refused"), making("hook"), making("filter")];
    standIn(join(refused.repo, ".git", "hooks", "post-checkout"), 'echo "refused by the hook" >&2\nexit 3');
    const hung = [hangingProgram(cleanups, join(hook.repo, ".git", "hooks", "post-checkout"), join(hook.base, "hung.txt")), hangingProgram(cleanups, join(filter.repo, ".git", "program"), join(filter.base, "hung.txt"))];
    git(filter.repo, "config", "filter.held.smudge", join(filter.repo, ".git", "program"));
    writeFileSync(join(filter.repo, ".git", "info", "attributes"), "*.md filter=held\n");
    setGitLimit(SHORT_LIMIT_MS);
    expect(await Promise.all([refused, hook, filter].map(({ add }) => refusal(add())))).toEqual(["refused by the hook", notEnded("worktree add"), notEnded("worktree add")]);
    expect([refused, hook, filter].map(({ repo, folder }) => [linked(repo), existsSync(folder)])).toEqual([[[], false], [[], false], [[], false]]);
    expect(await Promise.all(hung.map(({ ended }) => ended()))).toEqual([1, 1]);
  });

  it("is ended by the caller's signal and taken back after it, and is not begun where the signal fired before", async () => {
    const made = making();
    const hook = hangingProgram(cleanups, join(made.repo, ".git", "hooks", "post-checkout"), join(made.base, "hung.txt"));
    const ending = new AbortController();
    const adding = refusal(made.add(ending.signal));
    await until(() => (hook.hung().length === 1 ? true : undefined), "the hook that hangs");
    ending.abort();
    const closed = "git worktree add was ended as Owlery's daemon closed";
    expect(await adding).toBe(closed);
    expect(await refusal(made.add(ending.signal))).toBe(closed);
    expect([linked(made.repo), existsSync(made.folder), await hook.ended()]).toEqual([[], false, 1]);
  });

  it("has longer than any other ended git to take back what it wrote itself (C3)", async () => {
    const made = making();
    const took = join(made.base, "took");
    const path = process.env.PATH ?? "";
    // A stand-in that takes twice the two seconds another git has.
    const bin = join(made.base, "slow-bin");
    mkdirSync(bin);
    standIn(join(bin, "git"), `if ${does("add")}; then trap "sleep 4; touch '${took}'; exit 1" TERM; while :; do sleep 0.05; done; fi\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => {
      process.env.PATH = path;
    });
    setGitLimit(SHORT_LIMIT_MS);
    expect([await refusal(made.add()), existsSync(took)]).toEqual([notEnded("worktree add"), true]);
  });

  it("is taken back where git, cut short, left it locked and its folder without the `.git` file git's removal needs", async () => {
    const made = making();
    gitThat(cleanups, made.base, does("add"), `git -C '${made.repo}' worktree lock '${made.folder}'; rm '${join(made.folder, ".git")}'; echo "cut short" >&2; exit 1`);
    expect(await refusal(made.add())).toBe("cut short");
    expect([linked(made.repo), existsSync(made.folder)]).toEqual([[], false]);
  });

  it("is named by its folder where a part stays: with git's words where git refuses its removal, and where git lists no worktree at it, whose files stay; the log says it too where the close ended git (C3)", async () => {
    const [kept, unlisted] = [making("kept"), making("unlisted")];
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => spy.mockRestore());
    standIn(join(kept.repo, ".git", "hooks", "post-checkout"), "exit 3");
    gitThat(cleanups, kept.base, does("remove"), "refuse");
    expect(await refusal(kept.add())).toBe(`git worktree add failed. A part of the worktree still stands in ${kept.folder}, and Owlery could not remove it: kept by the stand-in.`);
    expect([linked(kept.repo), spy.mock.calls]).toEqual([[kept.folder], []]);
    // Git ended while it took its files back can have removed its entry and not the folder.
    const hook = hangingProgram(cleanups, join(unlisted.repo, ".git", "hooks", "post-checkout"), join(unlisted.base, "hung.txt"), { body: `rm -r '${join(unlisted.repo, ".git", "worktrees")}'` });
    const ending = new AbortController();
    const adding = refusal(unlisted.add(ending.signal));
    await until(() => (hook.hung().length === 1 ? true : undefined), "the hook that hangs");
    ending.abort();
    const says = `git worktree add was ended as Owlery's daemon closed. A part of the worktree still stands in ${unlisted.folder}, and Owlery could not remove it: git lists no worktree there.`;
    expect(await adding).toBe(says);
    expect([existsSync(join(unlisted.folder, "README.md")), spy.mock.calls]).toEqual([true, [[says]]]);
  });

  it("is not taken back where git listed a worktree at the folder, or a folder stood there, right before: neither is this making's", async () => {
    const [registered, standing] = [making("registered"), making("standing")];
    await registered.add();
    rmSync(registered.folder, { recursive: true });
    expect(await refusal(registered.add())).toContain("already registered");
    expect(linked(registered.repo)).toEqual([registered.folder]);
    mkdirSync(standing.folder);
    standIn(join(standing.repo, ".git", "hooks", "post-checkout"), "exit 3");
    expect(await refusal(standing.add())).toBe("git worktree add failed");
    expect(linked(standing.repo)).toEqual([standing.folder]);
  });
});

describe("the hooks of a making", () => {
  type Made = ReturnType<typeof making>;
  const MAKING = ["reference-transaction", "post-index-change", "post-checkout"];
  const FILES = ["hk/post-checkout", "hk/post-index-change", "hk/reference-transaction"];
  const OWN = [".git/hooks/post-checkout", ".git/hooks/post-index-change", ".git/hooks/reference-transaction"];
  const marksOf = ({ base }: Made): string => join(base, "marks.txt");
  /** A file of settings beside the repository, which an include takes in. */
  const included = (made: Made, text: string): string => {
    const file = join(made.base, "included");
    writeFileSync(file, text);
    return file;
  };
  const path = (folder: string): string => `[core]\n\thooksPath = "${folder}"\n`;
  const hook = (command: string, events: readonly string[]): string => `[hook "x"]\n\tcommand = "${command}"\n${events.map((event) => `\tevent = ${event}\n`).join("")}`;
  const marks = (made: Made, by: string): string => `echo '${by}' >> '${marksOf(made)}'; true`;

  it.each<[how: string, sets: (made: Made) => [key: string, value: string][], runs: readonly string[]]>([
    ["a relative path", () => [["core.hooksPath", "hk"]], FILES],
    ["a relative path, beside an include for another branch", ({ base }) => [["core.hooksPath", "hk"], ["includeIf.onbranch:elsewhere.path", join(base, "none")]], FILES],
    ["a relative path that git may miss", () => [["core.hooksPath", ":(optional)hk"]], FILES],
    ["an include for the branch", (made) => [["includeIf.onbranch:theirs.path", included(made, path("hk"))]], OWN],
    ["an include for each linked worktree", (made) => [["includeIf.gitdir:**/worktrees/**.path", included(made, path("hk"))]], OWN],
    ["an include for a folder of many repositories", (made) => [[`includeIf.gitdir:${made.base}/.path`, included(made, path("hk"))]], FILES],
    ["an include for a remote", (made) => [["remote.origin.url", "https://host.invalid/a.git"], ["includeIf.hasconfig:remote.*.url:https://host.invalid/**.path", included(made, path("hk"))]], FILES],
    ["an include for the main checkout", (made) => [[`includeIf.gitdir:${made.repo}/.git.path`, included(made, path("hk"))]], FILES],
    ["a hook's setting in an include for the branch", (made) => [["includeIf.onbranch:theirs.path", included(made, hook("./hk/post-index-change", ["post-index-change"]))]], OWN],
    ["a hook's setting that such an include gives another command and another event", (made) => [["hook.x.event", "post-checkout"], ["hook.x.command", marks(made, "hook.x.command")], ["includeIf.onbranch:theirs.path", included(made, hook("./hk/post-index-change", ["post-index-change"]))]], [...OWN, "hook.x.command"]],
    ["a hook's setting that such an include gives a further event", (made) => [["hook.x.event", "pre-commit"], ["hook.x.command", marks(made, "hook.x.command")], ["includeIf.onbranch:theirs.path", included(made, '[hook "x"]\n\tevent = post-index-change\n')]], OWN],
    ["a hook's setting that such an include turns on", (made) => [["hook.x.event", "post-index-change"], ["hook.x.command", marks(made, "hook.x.command")], ["hook.x.enabled", "false"], ["includeIf.onbranch:theirs.path", included(made, '[hook "x"]\n\tenabled = true\n')]], OWN],
    ["a hook's setting that such an include turns off", (made) => [["hook.x.event", "post-index-change"], ["hook.x.command", marks(made, "hook.x.command")], ["includeIf.onbranch:theirs.path", included(made, '[hook "x"]\n\tenabled = false\n')]], [...OWN, "hook.x.command"]],
    ["a hook's setting in an include for the main checkout", (made) => [[`includeIf.gitdir:${made.repo}/.git.path`, included(made, hook(marks(made, "hook.x.command"), ["post-index-change"]))]], [...OWN, "hook.x.command"]],
  ])("are those a person is told of, the main checkout's, and none that the commit's tree holds, where what names them is %s", async (_, sets, runs) => {
    const made = making();
    const plants = (folder: string, by: string): void => {
      mkdirSync(folder, { recursive: true });
      for (const name of MAKING) standIn(join(folder, name), marks(made, `${by}/${name}`));
    };
    git(made.repo, "checkout", "--quiet", "-b", "theirs");
    plants(join(made.repo, "hk"), "branch");
    git(made.repo, "add", "--force", "hk");
    git(made.repo, "commit", "--quiet", "-m", "hooks");
    git(made.repo, "checkout", "--quiet", "main");
    plants(join(made.repo, "hk"), join(made.repo, "hk"));
    plants(join(made.repo, ".git", "hooks"), join(made.repo, ".git", "hooks"));
    for (const [key, value] of sets(made)) git(made.repo, "config", key, value);
    const told = await hooksNamed({ cwd: made.repo, env: { ...process.env } as Record<string, string>, limitMs: 60_000 }, MAKING);
    rmSync(marksOf(made), { force: true });
    await addWorktree(made.repo, made.folder, [], "theirs");
    const ran = [...new Set(readFileSync(marksOf(made), "utf8").trim().split("\n"))].sort();
    expect(ran).toEqual(runs.map((name) => (name.includes("/") ? join(made.repo, name) : name)).sort());
    expect(told.map((name) => name.split(" = ")[0]).sort()).toEqual(ran);
    expect(existsSync(join(made.folder, "hk", "post-index-change"))).toBe(true);
  });

  const EACH = [...MAKING, "pre-commit"];

  it.each<[how: string, commits: string | null, sets: (made: ReturnType<typeof repository>, installs: string) => [key: string, value: string][]]>([
    ["the hooks folder by a relative path", "branch", () => [["core.hooksPath", "hk"]]],
    ["the hooks folder by a full path", "main", ({ repo }) => [["core.hooksPath", join(repo, "hk")]]],
    ["the installer by a setting beside the hooks folder", "main", ({ repo }, installs) => [["core.hooksPath", join(repo, "hk")], ["hook.installs.event", "post-checkout"], ["hook.installs.command", `sh '${installs}'`]]],
    ["another folder for each linked worktree by an include", null, ({ base }) => [["includeIf.gitdir:**/worktrees/**.path", join(base, "included")]]],
  ])("run once at a creation and at a restore where one installs, and not in the repository the installer clones, nor in a submodule, where the configuration names %s", async (how, commits, sets) => {
    const made = repository();
    const marks = join(made.base, "marks.txt");
    const [cache, submodules, installs] = ["cache", "submodules", "installs"].map((name) => join(made.base, name)) as [string, string, string];
    const lib = library(cleanups);
    adds(made.repo, lib);
    mkdirSync(cache);
    writeFileSync(join(made.base, "included"), "[core]\n\thooksPath = /dev/null\n");
    // The clones end at the fourth, so a hook that calls itself through them ends too.
    writeFileSync(
      installs,
      `echo "installs in $(pwd -P)" >> '${marks}'
n=$(ls '${cache}' | wc -l | tr -d ' ')
[ "$n" -lt 4 ] || exit 0
git clone --quiet '${lib}' '${cache}/'"$n" && git -C '${cache}/'"$n" checkout --quiet -b work && git -C '${cache}/'"$n" commit --quiet --allow-empty -m installed || exit 1
git commit --quiet --allow-empty -m "by the hook" || exit 1
[ ! -e '${submodules}' ] || git -c protocol.file.allow=always submodule --quiet update --init\n`,
    );
    const plants = (folder: string, by: string): void => {
      mkdirSync(folder, { recursive: true });
      for (const name of EACH) standIn(join(folder, name), `echo "${by} ${name} in $(pwd -P)" >> '${marks}'${name === "post-checkout" && !how.startsWith("the installer") ? `; . '${installs}'` : ""}`);
    };
    plants(join(made.repo, "hk"), "branch");
    git(made.repo, "add", "--force", "hk");
    git(made.repo, "commit", "--quiet", "-m", "hooks");
    plants(join(made.repo, "hk"), "main");
    plants(join(made.repo, ".git", "hooks"), "own");
    for (const [key, value] of sets(made, installs)) git(made.repo, "config", key, value);
    /** How often the installer ran, the hooks of the commit it made, and each line of a hook that ran in no folder of the making. */
    const ran = (worktree: string) => {
      const lines = readFileSync(marks, "utf8").trim().split("\n");
      rmSync(marks);
      const elsewhere = lines.filter((line) => ![worktree, made.repo, join(made.repo, ".git")].includes(line.split(" in ")[1] ?? ""));
      return { installs: lines.filter((line) => line.startsWith("installs")).length, commits: lines.filter((line) => line.includes(" pre-commit ")), elsewhere };
    };
    writeFileSync(submodules, "");
    const place = await createWorktree({ folder: made.repo, title: "Work", root: made.root });
    // The hook's own commit runs the hooks that the configuration names in the new worktree.
    const once = (worktree: string) => ({ installs: 1, commits: commits === null ? [] : [`${commits} pre-commit in ${worktree}`], elsewhere: [] });
    expect(ran(place.worktree)).toEqual(once(place.worktree));
    expect([readdirSync(cache), existsSync(join(place.worktree, SUB, "a.txt"))]).toEqual([["0"], true]);
    git(made.repo, "worktree", "remove", "--force", "--force", place.worktree);
    rmSync(submodules);
    const again = await createWorktree({ folder: made.repo, title: "Work again", root: made.root });
    const { store, manifest } = await kept(made, again.worktree);
    rmSync(marks, { force: true });
    await restoreFromStore(store, manifest);
    expect(ran(again.worktree)).toEqual(once(again.worktree));
  });

  it("are given the path, the arguments, the input and the settings of the person's own git that git gives them, whatever stands in the path, and one that may not run is passed over", async () => {
    const made = making("a 'b\" $c `d");
    const [hooks, marks] = [join(made.repo, "my hooks"), join(made.base, "marks.txt")];
    mkdirSync(hooks);
    const says = `{ echo "$0 $# $*"; echo "\${GIT_CONFIG_COUNT-none} $(git config owl.name) $(git config core.hooksPath)"; env | grep '^OWLERY_HOOKS' || true; } >> '${marks}'`;
    standIn(join(hooks, "post-checkout"), says);
    // Git starts a file with no `#!` line by a shell.
    writeFileSync(join(hooks, "reference-transaction"), `${says}\ncat >> '${marks}'\n`, { mode: 0o755 });
    writeFileSync(join(hooks, "post-index-change"), `#!/bin/sh\n${says}\n`, { mode: 0o644 });
    writeFileSync(join(made.base, "configured"), `${says}\n`);
    git(made.repo, "config", "core.hooksPath", hooks);
    git(made.repo, "config", "hook.told.event", "post-checkout");
    git(made.repo, "config", "hook.told.command", "false");
    git(made.repo, "config", "--add", "hook.told.command", `sh '${join(made.base, "configured")}'`);
    const ran = (): string => {
      const text = readFileSync(marks, "utf8");
      rmSync(marks);
      return text;
    };
    for (const own of [{}, { GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "owl.name", GIT_CONFIG_VALUE_0: "hoot" }]) {
      const env = { ...process.env, ...own } as Record<string, string>;
      execFileSync("git", ["worktree", "add", "--quiet", "--detach", made.folder, "main"], { cwd: made.repo, env, stdio: "pipe" });
      const byGit = ran();
      git(made.repo, "worktree", "remove", "--force", made.folder);
      rmSync(marks, { force: true });
      await addWorktree(made.repo, made.folder, ["--detach"], "main", undefined, { env });
      expect(ran()).toBe(byGit);
      expect(byGit).toContain(`${join(hooks, "post-checkout")} 3 `);
      expect(byGit.includes("1 hoot ")).toBe("GIT_CONFIG_COUNT" in own);
      git(made.repo, "worktree", "remove", "--force", made.folder);
      rmSync(marks, { force: true });
    }
    standIn(join(hooks, "post-checkout"), 'echo "refused by the hook" >&2\nexit 7');
    expect(await refusal(made.add())).toBe("refused by the hook");
  });

  it("are each repository's own where two makings write the scripts that start them at once, and no later making writes or leaves one", async () => {
    const mades = [making("one"), making("two")];
    const scripts = join(mades[0]?.base ?? "", "run");
    startersIn(scripts);
    for (const { base, repo } of mades) {
      mkdirSync(join(repo, "hk"));
      standIn(join(repo, "hk", "post-checkout"), `echo "$0" >> '${join(base, "marks.txt")}'`);
      git(repo, "config", "core.hooksPath", "hk");
    }
    await Promise.all(mades.map(({ add }) => add()));
    const written = (): [string, number][] => readdirSync(join(scripts, "git-hooks")).map((name) => [name, statSync(join(scripts, "git-hooks", name)).ino]);
    const first = written();
    expect(first.map(([name]) => name)).toEqual([...MAKING].sort());
    for (const { repo, folder } of mades) git(repo, "worktree", "remove", folder);
    await Promise.all(mades.map(({ add }) => add()));
    expect([written(), readdirSync(scripts)]).toEqual([first, ["git-hooks"]]);
    expect(mades.map(({ base }) => readFileSync(join(base, "marks.txt"), "utf8"))).toEqual(mades.map(({ repo }) => `${join(repo, "hk", "post-checkout")}\n`.repeat(2)));
  });

  it.each(["by every checkout's configuration", "by an include for each linked worktree"])("refuse the making with why where the scripts that start them cannot be written, and no part of a worktree stays, where the hooks folder is named %s", async (how) => {
    const made = making();
    const [file, included] = [join(made.base, "full"), join(made.base, "included")];
    writeFileSync(file, "");
    startersIn(join(file, "run"));
    writeFileSync(included, "[core]\n\thooksPath = hk\n");
    git(made.repo, "config", ...(how.startsWith("by every") ? ["core.hooksPath", "hk"] : ["includeIf.gitdir:**/worktrees/**.path", included]));
    expect(await refusal(made.add())).toMatch(/^Owlery could not write the scripts by which git starts the repository's hooks: ENOTDIR/u);
    expect([linked(made.repo), existsSync(made.folder)]).toEqual([[], false]);
  });
});

describe("a restore whose worktree git did not finish making", () => {
  /** The store of an archive that removed the folder of a work item whose branch holds one commit of its own and whose folder an untracked file, with the branch deleted where `gone` says so. */
  async function archived(name: string, gone: boolean) {
    const made = repository(name);
    const place = await branchedWorktree({ folder: made.repo, title: "Work", root: made.root });
    const commit = commitFile(place.worktree, "one.txt");
    writeFileSync(join(place.worktree, "new.txt"), "untracked\n");
    const { store, manifest } = await kept(made, place.worktree);
    if (gone) git(made.repo, "branch", "--quiet", "-D", place.branch);
    return { ...made, place, commit, store, manifest };
  }
  const branches = (repo: string): string => git(repo, "for-each-ref", "--format=%(refname:short)", "refs/heads").trim();

  it("keeps the store and leaves neither the worktree nor the branch it made again, whatever a hook says of the branch's removal; a branch that stood stays; and the next restore is carried out (C4)", async () => {
    const [stood, gone] = [await archived("stood", false), await archived("gone", true)];
    const hooks = [stood, gone].map(({ repo }) => join(repo, ".git", "hooks", "post-checkout"));
    for (const hook of hooks) standIn(hook, 'echo "refused by the hook" >&2\nexit 3');
    standIn(join(gone.repo, ".git", "hooks", "reference-transaction"), 'case "$(cat)" in *" 0000000000000000000000000000000000000000 refs/heads/"*) exit 1 ;; esac\nexit 0');
    const plans = await Promise.all([stood, gone].map(({ store, manifest }) => planRestore(store, manifest)));
    for (const { store, manifest } of [stood, gone]) expect(await refusal(restoreFromStore(store, manifest))).toBe("refused by the hook");
    expect([stood, gone].map(({ repo, place }) => [linked(repo), existsSync(place.worktree), branches(repo)])).toEqual([[[], false, `main\n${stood.place.branch}`], [[], false, "main"]]);
    // A window that shows the plan read before asks again with its stamp.
    expect(await Promise.all([stood, gone].map(({ store, manifest }) => planRestore(store, manifest)))).toEqual(plans);
    for (const hook of hooks) rmSync(hook);
    for (const { store, manifest, repo, place, commit } of [stood, gone]) {
      await restoreFromStore(store, manifest);
      expect([commitOf(repo, `refs/heads/${place.branch}`), readFileSync(join(place.worktree, "new.txt"), "utf8"), existsSync(store)]).toEqual([commit, "untracked\n", false]);
    }
  });

  it("leaves the branch it made again where another worktree took it before git added the restore's own, and that worktree stands on it with no change", async () => {
    const made = await archived("taken", true);
    const other = join(made.root, "other");
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => spy.mockRestore());
    // The hook adds the other worktree once git has made the branch, before the restore's `git worktree add`.
    standIn(join(made.repo, ".git", "hooks", "reference-transaction"), `case "$1 $(cat)" in "committed "*" refs/heads/${made.place.branch}") [ -e '${other}' ] || git -c core.hooksPath=/dev/null worktree add --quiet '${other}' '${made.place.branch}' ;; esac\nexit 0`);
    expect(await refusal(restoreFromStore(made.store, made.manifest))).toContain("already used by worktree");
    expect([commitOf(made.repo, `refs/heads/${made.place.branch}`), git(other, "symbolic-ref", "HEAD").trim(), git(other, "status", "--porcelain")]).toEqual([made.commit, `refs/heads/${made.place.branch}`, ""]);
    expect(spy.mock.calls.map((parts) => parts.join(" "))).toEqual([`a refused restore: The branch ${made.place.branch} stands at the commit ${made.commit}, checked out in ${other}.`]);
  });

  it("takes back the branch where git was ended while it made it, by the limit or by the caller's signal, and leaves one another process made meanwhile", async () => {
    const [limit, signal, other] = [await archived("limit", true), await archived("signal", true), await archived("other", true)];
    const hook = (made: typeof limit) => hangingProgram(cleanups, join(made.repo, ".git", "hooks", "reference-transaction"), join(made.base, "hung.txt"), { body: "refs=$(cat)", when: '[ "$1" = committed ] && case "$refs" in *" refs/heads/"*) true ;; *) false ;; esac' });
    const [first, second] = [hook(limit), hook(signal)];
    setGitLimit(SHORT_LIMIT_MS);
    expect(await refusal(restoreFromStore(limit.store, limit.manifest))).toBe(notEnded("branch"));
    setGitLimit();
    const ending = new AbortController();
    const restoring = refusal(restoreFromStore(signal.store, signal.manifest, ending.signal));
    await until(() => (second.hung().length === 1 ? true : undefined), "the hook that hangs");
    ending.abort();
    expect(await restoring).toBe("git branch was ended as Owlery's daemon closed");
    expect([branches(limit.repo), branches(signal.repo), await first.ended(), await second.ended()]).toEqual(["main", "main", 1, 1]);
    gitThat(cleanups, other.base, '[ "$1" = branch ]', "exit 0");
    const path = process.env.PATH ?? "";
    // The stand-in runs git twice: the first makes the branch as another process would, and git refuses the second.
    standIn(join(other.base, "that-bin", "git"), `PATH='${path.slice(path.indexOf(":") + 1)}'\n[ "$1" = branch ] && git update-ref 'refs/heads/${other.place.branch}' ${other.commit}\nexec git "$@"`);
    expect(await refusal(restoreFromStore(other.store, other.manifest))).toContain("already exists");
    expect(branches(other.repo)).toBe(`main\n${other.place.branch}`);
  });
});
