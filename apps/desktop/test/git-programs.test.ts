// layer: process
// Where the programs git's configuration names run, at a git Owlery starts in
// a linked worktree and at the making of one (`src/daemon/git-programs.ts`,
// #314): one that changes a file and one that signs run as the main checkout
// holds them, one that watches the files does not start, a filter that
// fails is told, and one that merges a file starts where nothing of the tree is
// found and leaves a conflict where it cannot merge. Each case runs git in a copy of one repository whose scripts
// a stage wrote anew in the worktree, and shows with a git of its own that
// git runs the stage's. The folders' names hold a space, both quotes and a
// percent sign. The reading of the configuration that this rule shares with
// the hooks' is `git-hooks.test.ts`'s, and the option by which a text
// conversion is off for a diff is `git-past-settings.test.ts`'s.
import { appendFileSync, chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type CommitBounds, commitRunner } from "../src/daemon/bounded-git";
import { sourceFile, sourceFiles } from "../src/daemon/diff-reads";
import { checkoutsFrom, hookEnvironment } from "../src/daemon/git-hooks";
import { type ProgramPlace, type Setting, startedElsewhere, startersIn } from "../src/daemon/git-programs";
import { commitStaged } from "../src/daemon/hand-commit";
import { changeIndex } from "../src/daemon/index-acts";
import { makeSettleWorktree } from "../src/daemon/release-settle-worktree";
import { commitRecords } from "../src/daemon/stage-commit";
import { lookInside } from "../src/daemon/submodule-look";
import { unmergedPaths } from "../src/daemon/merge-sides";
import { testMerge } from "../src/daemon/merge-tree";
import { mergeBase } from "../src/daemon/take-base";
import { git as gitText } from "../src/daemon/worktree-git";
import { removeWorktree } from "../src/daemon/worktree-loss";
import { addWorktree } from "../src/daemon/worktree-making";
import { snapshotWorktree } from "../src/daemon/worktree-snapshot";
import { git, temporaryRepository, traced } from "./repositories";
import { standIn } from "./stand-ins";
import { adds, commits, initializes, library, put, SUB } from "./submodule-worktrees";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  startersIn(null);
  checkoutsFrom(() => []);
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const BRANCH = "feat/item";
const DIRECTORY = "agentory/threads/1-item";
const RECORD = `${DIRECTORY}/routing.md`;
const TRAILER = "AICD-Routing: 1-item";

/** Has the scripts of a checkout be those of `who`: a filter that stores the word `plain` under that name, one that writes the word back, a module the interpreter finds by its working folder, and a program that signs. Each notes who ran in the file the environment names. */
function scripts(folder: string, who: string): void {
  const notes = (what: string): string => `echo '${who} ${what}' >> "$OWLERY_CASE_MARKS"`;
  put(folder, "scripts/clean", `${notes("clean")}\nsed 's/plain/stored-by-${who}/'\n`);
  put(folder, "scripts/smudge", `${notes("smudge")}\nsed 's/stored-by-[a-z]*/plain/'\n`);
  put(folder, "Stored.pm", `open(my $marks, ">>", $ENV{OWLERY_CASE_MARKS}); print $marks "${who} module\\n"; close($marks); 1;\n`);
  put(folder, "scripts/merge", `${notes("merge")}\ncat "$2" "$3" > "$2.t" && mv "$2.t" "$2"\n`);
  // Git names the file that holds the commit last, and reads the signature from the file beside it.
  standIn(join(folder, "scripts/sign"), `${notes("sign")}\nfor made; do :; done\necho 'signed by ${who}' > "$made.sig"`);
}

/** A repository whose scripts are the main checkout's, on `main`, and a linked worktree of it whose scripts a stage wrote anew and committed nowhere. Its configuration names none of them yet. */
const built = world(() => {
  const { base, repo } = temporaryRepository(`it's 100% "a"`);
  scripts(repo, "main");
  put(repo, ".gitattributes", "*.md filter=f\n*.pm -filter\n");
  put(repo, "README.md", "plain\n");
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "the scripts");
  const worktree = join(base, `the "item" isn't 50%`);
  git(repo, "worktree", "add", "--quiet", "-b", BRANCH, worktree);
  scripts(worktree, "stage");
  return { base, repo, worktree };
});

/** A copy of the world with the settings in the repository's configuration, and what its programs noted since the last ask, each once. */
async function item(settings: Record<string, string> = {}) {
  const on = await built.copy(cleanups);
  const marks = join(on.base, "marks.txt");
  const sets = (more: Record<string, string>): void => {
    for (const [key, value] of Object.entries(more)) git(on.repo, "config", key, value);
  };
  sets(settings);
  process.env.OWLERY_CASE_MARKS = marks;
  cleanups.push(() => void delete process.env.OWLERY_CASE_MARKS);
  const ran = (): string[] => {
    const lines = existsSync(marks) ? readFileSync(marks, "utf8").trim().split("\n") : [];
    rmSync(marks, { force: true });
    return [...new Set(lines)].sort();
  };
  return { ...on, sets, ran };
}
type Item = Awaited<ReturnType<typeof item>>;

/** Puts a stand-in that does `body` in the folder `bin`, which the case's `PATH` then opens with. */
function onPath(bin: string, name: string, body: string): void {
  mkdirSync(bin, { recursive: true });
  standIn(join(bin, name), body);
  const path = process.env.PATH ?? "";
  process.env.PATH = `${bin}:${path}`;
  cleanups.push(() => void (process.env.PATH = path));
}

/** The filter whose programs are scripts of the tree, named by relative paths. */
const FILTER = { "filter.f.clean": "sh scripts/clean %f", "filter.f.smudge": "sh scripts/smudge %f" };

/** The signing of every commit by a script of the tree. */
const SIGNS = { "gpg.format": "ssh", "gpg.ssh.program": "./scripts/sign", "user.signingkey": "key", "commit.gpgsign": "true" };

/** Shows that git, asked by itself, runs the stage's filter in the worktree. */
function runsTheStages(on: Item): void {
  git(on.worktree, "hash-object", "--path", "any.md", "README.md");
  expect(on.ran()).toEqual(["stage clean"]);
}

/** What the commit or the index holds at a path, as git stores it. */
const stored = (folder: string, at: string): string => git(folder, "cat-file", "blob", at);

const place = (on: Item) => ({ worktree: on.worktree, branch: BRANCH, baseCommit: null, baseBranch: null });

describe("a program of the tree that a stage wrote anew", () => {
  it("does not run at Owlery's commit of a record: the main checkout's filter and the program that signs do, and the content and the signature are theirs (S32)", async () => {
    const on = await item({ ...FILTER, ...SIGNS });
    runsTheStages(on);
    git(on.worktree, "commit", "--quiet", "--allow-empty", "-m", "by hand");
    expect(on.ran()).toContain("stage sign");
    put(on.worktree, RECORD, "plain\n");
    await commitRecords({ worktree: on.worktree, branch: BRANCH, directory: join(on.worktree, DIRECTORY) }, [join(on.worktree, RECORD)], "chore: declare the routing");
    expect(on.ran()).toEqual(["main clean", "main sign"]);
    expect(stored(on.worktree, `HEAD:${RECORD}`)).toBe("stored-by-main\n");
    expect(git(on.worktree, "cat-file", "commit", "HEAD")).toContain("signed by main");
  });

  it.each<[string, (on: Item) => Promise<unknown>]>([
    ["the read of the changes", async (on) => expect(JSON.stringify(await sourceFile(place(on), { kind: "unstaged" }, "README.md"))).toContain("stored-by-main")],
    ["a turn's snapshot", async (on) => expect(stored(on.worktree, `${await snapshotWorktree(on.worktree, join(on.base, "snapshots"))}:README.md`)).toBe("stored-by-main and more\n")],
    ["the staging of a file from the window", async (on) => {
      await changeIndex(on.worktree, "stage", "README.md", null);
      expect(stored(on.worktree, ":README.md")).toBe("stored-by-main and more\n");
    }],
    ["a git that runs no hook wherever its folder stands", async (on) => {
      expect(await commitRunner({ limitMs: 60_000, hooks: "none" })(on.worktree, ["add", "--", "README.md"])).toMatchObject({ code: 0, ended: null });
      expect(stored(on.worktree, ":README.md")).toBe("stored-by-main and more\n");
    }],
    ["the removal of the worktree, which asks what changed in it", async (on) => {
      // Git reads a file again whose time alone moved.
      put(on.worktree, "README.md", "plain\n");
      utimesSync(join(on.worktree, "README.md"), 1, 1);
      await expect(removeWorktree(on.repo, on.worktree, false)).rejects.toThrow("contains modified or untracked files");
    }],
  ])("does not run at %s, and the main checkout's filter does (S32)", async (_, acts) => {
    const on = await item(FILTER);
    runsTheStages(on);
    put(on.worktree, "README.md", "plain and more\n");
    await acts(on);
    expect(on.ran()).toEqual(["main clean"]);
  });

  it("does not run at the merge of the base: the main checkout's scripts write the file out and sign the merge (S32)", async () => {
    const on = await item();
    put(on.repo, "base.md", "stored-by-somebody\n");
    const base = commits(on.repo, "the base goes on");
    on.sets({ ...FILTER, ...SIGNS });
    runsTheStages(on);
    await mergeBase(on.worktree, BRANCH, { name: "main", commit: base }, [TRAILER]);
    expect(readFileSync(join(on.worktree, "base.md"), "utf8")).toBe("plain\n");
    expect(on.ran().filter((mark) => mark !== "main clean")).toEqual(["main sign", "main smudge"]);
    expect(git(on.worktree, "cat-file", "commit", "HEAD")).toContain("signed by main");
  });

  it("is not loaded where a program from elsewhere finds it by its working folder (S33)", async () => {
    const on = await item({ "filter.f.clean": `perl -I. -MStored -pe 's/plain/"stored-by-a-module"/e'` });
    git(on.worktree, "hash-object", "--path", "any.md", "README.md");
    expect(on.ran()).toEqual(["stage module"]);
    put(on.worktree, "README.md", "plain and more\n");
    await changeIndex(on.worktree, "stage", "README.md", null);
    expect(on.ran()).toEqual(["main module"]);
    expect(stored(on.worktree, ":README.md")).toBe("stored-by-a-module and more\n");
  });

  it("does not run where the configuration names it by its full path in this worktree or in another, whose main checkout's file runs (S34)", async () => {
    const on = await item(SIGNS);
    const other = join(on.base, `an "other's" item`);
    git(on.repo, "worktree", "add", "--quiet", "--detach", other);
    scripts(other, "other");
    const word = (text: string): string => `'${text.replaceAll("'", "'\\''")}'`;
    for (const [folder, who] of [[on.worktree, "stage"], [other, "other"]] as const) {
      on.sets({ "filter.f.clean": `sh ${word(join(folder, "scripts/clean"))} %f`, "gpg.ssh.program": join(folder, "scripts/sign") });
      git(on.worktree, "hash-object", "--path", "any.md", "README.md");
      git(on.worktree, "commit", "--quiet", "--allow-empty", "-m", "by hand");
      expect(on.ran()).toEqual([`${who} clean`, `${who} sign`]);
      put(on.worktree, "README.md", `plain, ${who}\n`);
      await changeIndex(on.worktree, "stage", "README.md", null);
      await commitStaged(on.worktree, "from the window");
      expect([on.ran(), stored(on.worktree, "HEAD:README.md")]).toEqual([["main clean", "main sign"], `stored-by-main, ${who}\n`]);
    }
  });

  it("does not run where it names the key to sign with (H6)", async () => {
    const on = await item({ "gpg.format": "ssh", "gpg.ssh.defaultKeyCommand": "sh './scripts/key' of", "commit.gpgsign": "true", "gpg.ssh.program": "./scripts/sign" });
    for (const [folder, who] of [[on.repo, "main"], [on.worktree, "stage"]] as const) put(folder, "scripts/key", `echo "${who} key $1" >> "$OWLERY_CASE_MARKS"\necho 'key::ssh-ed25519 AAAA'\n`);
    git(on.worktree, "commit", "--quiet", "--allow-empty", "-m", "by hand");
    expect(on.ran()).toEqual(["stage key of", "stage sign"]);
    await gitText(on.worktree, ["commit", "--quiet", "--allow-empty", "-m", "Owlery's"]);
    expect(on.ran()).toEqual(["main key of", "main sign"]);
  });

  it("does not run at the person's own commit from the window, whose hooks run as before (S50)", async () => {
    const on = await item({ ...FILTER, ...SIGNS });
    standIn(join(on.repo, ".git/hooks/pre-commit"), `echo "hook in $(basename "$PWD" | cut -c1-3)" >> "$OWLERY_CASE_MARKS"`);
    put(on.worktree, "README.md", "plain and more\n");
    await changeIndex(on.worktree, "stage", "README.md", null);
    on.ran();
    await commitStaged(on.worktree, "from the window");
    const ran = on.ran();
    expect([ran.filter((mark) => mark !== "main clean"), git(on.worktree, "cat-file", "commit", "HEAD")]).toEqual([["hook in the", "main sign"], expect.stringContaining("signed by main")]);
  });

  it.each<[string, string]>([
    ["by a path", "sh scripts/clean"],
    ["by the top git gives", 'sh "$(git rev-parse --show-toplevel)/scripts/clean"'],
  ])("does not run at the look inside a submodule of the worktree and at its staging, where the person's own configuration names it %s", async (_, command) => {
    const on = await item();
    adds(on.worktree, library(cleanups, { "scripts/clean": `echo 'stage clean' >> "$OWLERY_CASE_MARKS"\ncat\n` }));
    initializes(on.worktree);
    const own = process.env.GIT_CONFIG_GLOBAL;
    const personal = join(on.base, "personal.gitconfig");
    writeFileSync(personal, `${own === undefined ? "" : readFileSync(own, "utf8")}[filter "shout"]\n\tclean = ${JSON.stringify(command)}\n`);
    process.env.GIT_CONFIG_GLOBAL = personal;
    cleanups.push(() => void (own === undefined ? delete process.env.GIT_CONFIG_GLOBAL : (process.env.GIT_CONFIG_GLOBAL = own)));
    const sub = join(on.worktree, SUB);
    git(sub, "hash-object", "--path", "filtered.txt", "a.txt");
    expect(on.ran()).toEqual(["stage clean"]);
    // As long as the committed one, so git reads what it holds.
    put(sub, "filtered.txt", "noisy\n");
    expect(await lookInside(on.worktree)).toMatchObject([{ path: SUB, changes: [{ path: `${SUB}/filtered.txt`, status: "modified" }], unread: [] }]);
    expect(on.ran()).toEqual(["main clean"]);
    const moved = commits(sub, "moved");
    put(sub, "filtered.txt", "noise\n");
    on.ran();
    await changeIndex(on.worktree, "stage", SUB, null);
    expect([on.ran(), git(on.worktree, "ls-files", "--stage", "--", SUB)]).toEqual([["main clean"], `160000 ${moved} 0\t${SUB}\n`]);
  });

  it("does not run at the making of a worktree of its commit, for a work item and for a settle, and the hook that prepares one does for the first (S39, S6)", async () => {
    const on = await item();
    git(on.worktree, "add", "--all");
    git(on.worktree, "commit", "--quiet", "-m", "the stage's scripts");
    const tip = git(on.worktree, "rev-parse", "HEAD").trim();
    on.sets({ ...FILTER, "core.fsmonitor": "sh scripts/clean" });
    standIn(join(on.repo, ".git/hooks/post-checkout"), `echo hook >> "$OWLERY_CASE_MARKS"`);
    const made = join(on.base, "made");
    await addWorktree(on.repo, made, ["--detach"], tip);
    expect([on.ran(), readFileSync(join(made, "README.md"), "utf8")]).toEqual([["hook", "main smudge"], "plain\n"]);
    const settle = await makeSettleWorktree({ folder: on.repo, cli: { gh: ["gh"], env: { ...process.env } as Record<string, string>, cwd: on.repo, limitMs: 30_000 } }, join(on.base, "worktrees"), tip);
    expect([on.ran(), existsSync(join(settle, "README.md"))]).toEqual([["main smudge"], true]);
  });
});

/** A path that a shell and a git that prints it each quote. */
const MET = `한 글/it's "one" 50%.txt`;

/** An item whose branch and base each changed the file at `MET`, which git's attributes give the program `m.1` that `driver` starts, with the base's commit. */
async function meeting(driver: string, { shared = "shared\n", ours = "ours\n", theirs = "theirs\n" } = {}) {
  const on = await item();
  put(on.repo, ".gitattributes", "*.txt merge=m.1\n");
  put(on.repo, MET, shared);
  commits(on.repo, "the file");
  git(on.worktree, "merge", "--quiet", "--ff-only", "main");
  put(on.worktree, MET, ours);
  git(on.worktree, "commit", "--quiet", "-m", "ours", "--", MET);
  put(on.repo, MET, theirs);
  const base = commits(on.repo, "theirs");
  on.sets({ "merge.m.1.driver": driver });
  // The folder of a merge's files stands below one of the case's own, so what is left there is this case's.
  const temporary = realpathSync(mkdtempSync(join(tmpdir(), "owlery-meeting-")));
  const outer = process.env.TMPDIR;
  process.env.TMPDIR = temporary;
  cleanups.push(() => {
    if (outer === undefined) delete process.env.TMPDIR;
    else process.env.TMPDIR = outer;
    rmSync(temporary, { recursive: true, force: true });
  });
  const merges = (conflict: "takes back" | "leaves" = "leaves", bounds = {}) => mergeBase(on.worktree, BRANCH, { name: "main", commit: base }, [TRAILER], bounds, conflict);
  /** The tree of the merge as git makes it by itself. */
  const byGit = (): string => git(on.worktree, "merge-tree", "--write-tree", BRANCH, base).trim();
  /** What a merge may not leave: a change of the main checkout, a file git does not track in the worktree, and a file in the temporary folder. */
  const left = () => [git(on.repo, "status", "--porcelain"), git(on.worktree, "ls-files", "--others"), ...readdirSync(temporary)];
  return { ...on, commit: base, merges, byGit, left, tests: () => testMerge(on.worktree, BRANCH, base), reads: () => readFileSync(join(on.worktree, MET), "utf8") };
}
const NOTHING_LEFT = ["", ""];

/** The file with both sides marked, whatever names the sides carry. */
const bothMarked = (ours = "ours\n", theirs = "theirs\n"): unknown => expect.stringMatching(new RegExp(`^<{7} \\S+\n${ours}={7}\n${theirs}>{7} \\S+\n$`, "u"));

describe("a program that merges a file", () => {
  it("does not run as a stage left it: the test of a merge and the merge of the base find a conflict, with both sides marked in the file, and git asked in the worktree merges it again with the program (S38)", async () => {
    const on = await meeting("sh scripts/merge %O %A %B");
    on.byGit();
    expect(on.ran()).toEqual(["stage merge"]);
    const before = git(on.worktree, "rev-parse", "HEAD").trim();
    expect(await on.tests()).toEqual({ merges: false, paths: [MET] });
    expect(await on.merges()).toBe(before);
    expect([on.ran(), on.reads(), await unmergedPaths(on.worktree), on.left()]).toEqual([[], bothMarked(), [`"${MET.replaceAll('"', '\\"')}"`], NOTHING_LEFT]);
    git(on.worktree, "checkout", "--merge", "--", MET);
    expect([on.ran(), on.reads()]).toEqual([["stage merge"], "ours\ntheirs\n"]);
  });

  it("runs as the main checkout holds it where it is named by its full path in the worktree, and its merge is taken (S34, S38)", async () => {
    const on = await meeting("true");
    on.sets({ "merge.m.1.driver": `sh '${join(on.worktree, "scripts/merge").replaceAll("'", "'\\''").replaceAll("%", "%%")}' %O %A %B` });
    expect([await on.tests(), await on.merges()]).toEqual([{ merges: true }, null]);
    expect([on.ran(), on.reads(), on.left()]).toEqual([["main merge"], "ours\ntheirs\n", NOTHING_LEFT]);
  });

  it.each<[string, string]>([
    ["is not installed", "owl-is-not-there %O %A %B"],
    ["is a script of the tree, whose failure the command hides", "sh scripts/merge %O %A %B || true"],
    ["is a script of the tree, whose failure the command hides with no word", "sh scripts/merge %O %A %B 2>/dev/null || true"],
    ["is a script of the tree that the command asks for first", "[ -f scripts/merge ] && sh scripts/merge %O %A %B || true"],
    ["is a script of a folder of the tree that the command goes to first", "{ cd scripts && sh merge %O %A %B; } 2>/dev/null || true"],
    ["is a script of the tree found by the top git gives, whose failure the command hides with no word", 'sh "$(git rev-parse --show-toplevel)/scripts/merge" %O %A %B 2>/dev/null || true'],
    ["took the base's side and then needed the tree, whose failure the command hides", "cp %B %A; sh scripts/merge %O %A %B || true"],
    ["is a script of the tree that is to write the file anew, whose failure the command hides", "sh scripts/merge %O %A %B > %A || true"],
    ["is a script of the tree found by the top git gives", 'sh "$(git rev-parse --show-toplevel)/scripts/merge" %O %A %B'],
    ["is a module of the tree", "perl -I. -MStored -e 1 %A"],
    ["took the base's side and then needed the tree", "cp %B %A; sh scripts/merge %O %A %B"],
    ["writes the file by its path", "cat %A %B > %P"],
    ["writes the file by its path, whose failure the command hides", "cat %A %B > %P; true"],
    ["marked a part of the file and crashed", "echo '<<<<<<< part' > %A; sh -c 'kill -9 $$'"],
    ["took the file away", "rm %A"],
    ["is named by a command the shell cannot read", "sh scripts/merge 'of %A"],
    ["ends with a conflict it did not mark", "echo neither > %A; false"],
  ])("leaves a conflict with both sides marked where it %s (S38)", async (_, driver) => {
    const on = await meeting(driver);
    expect(await on.tests()).toEqual({ merges: false, paths: [MET] });
    expect(await on.merges()).not.toBeNull();
    expect([on.reads(), on.ran(), on.left()]).toEqual([bothMarked(), [], NOTHING_LEFT]);
    expect(git(on.worktree, "ls-files", "--unmerged", "--", MET).trim().split("\n")).toHaveLength(3);
  });

  it("leaves the file in conflict where it failed and git's own merge of the text has nothing to mark, with both sides' changes in it, and a file that is no text as the branch holds it (S38)", async () => {
    const apart = await meeting("false", { shared: "1\n2\n3\n4\n5\n", ours: "one\n2\n3\n4\n5\n", theirs: "1\n2\n3\n4\nfive\n" });
    expect([await apart.tests(), await apart.merges() !== null, apart.reads()]).toEqual([{ merges: false, paths: [MET] }, true, "one\n2\n3\n4\nfive\n"]);
    for (const driver of ["git merge-file %A %O %B; exit 137", "echo a notice >&2", "echo a notice >&2; cp %B %A"]) {
      const other = await meeting(driver, { shared: "1\n2\n3\n4\n5\n", ours: "one\n2\n3\n4\n5\n", theirs: "1\n2\n3\n4\nfive\n" });
      expect([driver, await other.tests(), await other.merges() !== null, other.reads()]).toEqual([driver, { merges: false, paths: [MET] }, true, "one\n2\n3\n4\nfive\n"]);
    }
    const binary = await meeting("false", { ours: "a\0b\n", theirs: "c\0d\n" });
    expect([await binary.tests(), await binary.merges() !== null, binary.reads()]).toEqual([{ merges: false, paths: [MET] }, true, "a\0b\n"]);
  });

  it("names the program's files in the sentence of a merge that is taken back, with how the person has it run", async () => {
    const on = await meeting("sh scripts/merge %O %A %B");
    // git writes a path with a quote in it in a form of its own, so the case takes a plain one.
    put(on.repo, "plain.txt", "theirs\n");
    const base = commits(on.repo, "a file of both");
    put(on.worktree, "plain.txt", "ours\n");
    git(on.worktree, "add", "plain.txt");
    git(on.worktree, "commit", "--quiet", "-m", "a file of both", "--", "plain.txt");
    await expect(mergeBase(on.worktree, BRANCH, { name: "main", commit: base }, [TRAILER])).rejects.toThrow("tries the merge again. The program that git's configuration names to merge `plain.txt` did not merge it outside the worktree, where Owlery starts one: merge the base in a terminal to have it run in the worktree");
    expect([on.reads(), on.left()]).toEqual(["ours\n", NOTHING_LEFT]);
  });

  it.each<[string, string, { ours?: string }?]>([
    ["keeps the branch's side", "true"],
    ["takes the base's side", "cp %B %A"],
    ["is a lock file's, found through PATH, and writes the merge beside the file first", "owl-locks --marks %L --at %P %O %A %B"],
    ["is named inside the text of a shell of its own", `sh -c 'cat "%A" %B > "%A".new && mv %A.new "%A"'`],
    ["ends in a comment", "cat %B >> %A # it's the base's"],
    ["warns and merges", "echo a warning >&2; cat %B >> %A"],
  ])("merges as at git itself where it stands outside the tree and %s (S38)", async (_, driver) => {
    const on = await meeting(driver);
    onPath(join(on.base, "bin"), "owl-locks", 'echo "locks $2 $4" >> "$OWLERY_CASE_MARKS"\n[ -f "$5" ] && cat "$6" "$7" > "$6.tmp" && mv "$6.tmp" "$6"');
    const tree = on.byGit();
    const asked = on.ran();
    expect([await on.tests(), await on.merges(), on.ran()]).toEqual([{ merges: true }, null, asked]);
    expect([git(on.worktree, "rev-parse", "HEAD^{tree}").trim(), on.left()]).toEqual([tree, NOTHING_LEFT]);
    if (driver.startsWith("owl-locks")) expect(asked).toEqual([`locks 7 ${MET}`]);
  });

  it("is not believed where it leaves one side with no word and the command names a place of the tree whose name holds a space (S38)", async () => {
    const on = await meeting(`sh "my tools/merge" %O %A %B 2>/dev/null || true`);
    put(on.worktree, "my tools/merge", 'cat "$2" "$3" > "$2.t" && mv "$2.t" "$2"\n');
    git(on.worktree, "add", "my tools");
    git(on.worktree, "commit", "--quiet", "-m", "a tool");
    expect([await on.tests(), await on.merges() !== null, on.reads(), on.left()]).toEqual([{ merges: false, paths: [MET] }, true, bothMarked(), NOTHING_LEFT]);
  });

  it("is taken at its word where it warns and leaves one side, and git's own merge of the text is that side too (S38)", async () => {
    const on = await meeting("echo merged >&2; git merge-file %A %O %B", { shared: "1\n2\n3\n4\n5\n", ours: "one\n2\n3\n4\n5\n", theirs: "one\n2\n3\n4\nfive\n" });
    expect([await on.tests(), await on.merges(), on.reads(), on.left()]).toEqual([{ merges: true }, null, "one\n2\n3\n4\nfive\n", NOTHING_LEFT]);
  });

  it("leaves the conflict it marked itself, as at git itself, and what it prints is no part of the answer the daemon reads (S38)", async () => {
    const on = await meeting("echo merging; git merge-file --marker-size=%L -L mine -L before -L yours %A %O %B");
    expect([await on.tests(), await on.merges() !== null, on.reads()]).toEqual([{ merges: false, paths: [MET] }, true, "<<<<<<< mine\nours\n=======\ntheirs\n>>>>>>> yours\n"]);
  });

  it("merges what two sides share by the program its `recursive` names, as at git itself, and by git's own merge where that one is a script of the tree (S38)", async () => {
    const on = await meeting("true");
    // Each side merges the other's commit its own way, so the two share two commits, which git merges first.
    git(on.worktree, "merge", "--quiet", "--no-edit", on.commit);
    git(on.repo, "-c", "merge.m.1.driver=cp %B %A", "merge", "--quiet", "--no-edit", `${BRANCH}^1`);
    put(on.worktree, MET, "ours, later\n");
    git(on.worktree, "commit", "--quiet", "-m", "ours, later", "--", MET);
    put(on.repo, MET, "theirs, later\n");
    const base = commits(on.repo, "theirs, later");
    expect(git(on.worktree, "merge-base", "--all", BRANCH, base).trim().split("\n")).toHaveLength(2);
    const notes = (what: string): string => `{ echo '${what}:'; cat %O %A %B; } >> "$OWLERY_CASE_MARKS"; cat %O >> %A`;
    on.sets({ "merge.m.1.driver": notes("both"), "merge.m.1.recursive": "older", "merge.older.driver": notes("shared") });
    const tree = git(on.worktree, "merge-tree", "--write-tree", BRANCH, base).trim();
    const asked = on.ran();
    expect(asked).toEqual(expect.arrayContaining(["both:", "shared:"]));
    const merges = () => mergeBase(on.worktree, BRANCH, { name: "main", commit: base }, [TRAILER], {}, "leaves");
    const before = git(on.worktree, "rev-parse", "HEAD").trim();
    expect([await merges(), git(on.worktree, "rev-parse", "HEAD^{tree}").trim(), on.ran()]).toEqual([null, tree, asked]);
    git(on.worktree, "reset", "--quiet", "--keep", before);
    on.sets({ "merge.older.driver": "sh scripts/merge %O %A %B" });
    expect([await merges(), on.ran().filter((line) => line.startsWith("stage")), on.left()]).toEqual([null, [], NOTHING_LEFT]);
    // The shared state holds both sides marked, which the program is given as what the two had.
    expect(on.reads()).toMatch(/^ours, later\n<{9} (?:.|\n)*={9}\n(?:.|\n)*>{9} /u);
  });

  it("is ended with the merge, which leaves no file of its own in the worktree or in the temporary folder (S38)", async () => {
    const on = await meeting(`echo started >> "$OWLERY_CASE_MARKS"; sleep 600`);
    const ends = new AbortController();
    const merging = on.merges("takes back", { ended: ends.signal });
    merging.catch(() => undefined);
    await until(() => (on.ran().length > 0 ? true : undefined), "the program to start");
    ends.abort();
    await expect(merging).rejects.toThrow("Owlery's merge of `main` into the branch failed: the commit was ended");
    expect([on.reads(), on.left()]).toEqual(["ours\n", NOTHING_LEFT]);
  });

  it("is given its files in a folder whose path needs no quote, also where the temporary folder's does", async () => {
    const on = await meeting("sh -c 'cat %A %B > %A.new && mv %A.new %A'");
    const spaced = join(process.env.TMPDIR ?? "", "a folder");
    mkdirSync(spaced);
    process.env.TMPDIR = spaced;
    expect([await on.tests(), await on.merges(), on.reads(), readdirSync(spaced)]).toEqual([{ merges: true }, null, "ours\ntheirs\n", []]);
  });

  it("leaves both sides marked by plain names at a git that gives a program no names of the sides", async () => {
    const on = await meeting("false");
    const [[, value] = ["", ""]] = startedElsewhere([["merge.m.1.driver", "false"]], { main: "/", worktrees: [] }, undefined).settings;
    for (const [file, text] of [["o", "shared\n"], ["a", "ours\n"], ["b", "theirs\n"]] as const) put(on.base, file, text);
    // As git 2.39 fills the command: what it does not know stays as it is written.
    const filled = value.replace(/%[%OABLP]/gu, (each) => ({ "%%": "%", "%O": "o", "%A": "a", "%B": "b", "%L": "7", "%P": "'a.txt'" })[each] ?? each);
    expect(() => execFileSync("sh", ["-c", filled], { cwd: on.base, stdio: "ignore" })).toThrow();
    expect(readFileSync(join(on.base, "a"), "utf8")).toBe("<<<<<<< HEAD\nours\n=======\ntheirs\n>>>>>>> theirs\n");
  });
});

describe("a filter that fails", () => {
  it("fails git with git's words and nothing staged where the main checkout does not hold its script, though the configuration marks it not required, and works once the main checkout holds it (S35)", async () => {
    const on = await item({ "filter.f.clean": "sh scripts/new" });
    put(on.worktree, "scripts/new", "exit 1\n");
    put(on.worktree, "README.md", "plain, a secret\n");
    // Git alone passes over a filter that fails, and stores the content as it stands.
    git(on.worktree, "add", "README.md");
    expect(stored(on.worktree, ":README.md")).toBe("plain, a secret\n");
    git(on.worktree, "reset", "--quiet");
    await expect(changeIndex(on.worktree, "stage", "README.md", null)).rejects.toThrow("fatal: README.md: clean filter 'f' failed");
    await expect(changeIndex(on.worktree, "stage", "README.md", null)).rejects.toThrow("scripts/new");
    expect(git(on.worktree, "diff", "--cached", "--name-only")).toBe("");
    put(on.repo, "scripts/new", "sed 's/a secret/kept elsewhere/'\n");
    await changeIndex(on.worktree, "stage", "README.md", null);
    expect(stored(on.worktree, ":README.md")).toBe("plain, kept elsewhere\n");
  });

  it("refuses a commit of Owlery's with git's words where the program that signs is not in the main checkout", async () => {
    const on = await item({ ...SIGNS, "gpg.ssh.program": "./scripts/newer" });
    standIn(join(on.worktree, "scripts/newer"), 'for made; do :; done; echo signed > "$made.sig"');
    git(on.worktree, "commit", "--quiet", "--allow-empty", "-m", "by hand");
    const before = git(on.worktree, "rev-parse", "HEAD");
    await expect(gitText(on.worktree, ["commit", "--quiet", "--allow-empty", "-m", "Owlery's"])).rejects.toThrow(/scripts\/newer: (?:.|\n)*fatal: failed to write commit object/u);
    expect(git(on.worktree, "rev-parse", "HEAD")).toBe(before);
  });

  it.each<[string, Record<string, string>, string, string]>([
    ["stores a file", { "filter.f.clean": FILTER["filter.f.clean"] }, "stored-by-main and more\n", "stored-by-main and more\n"],
    ["writes one out", { "filter.f.smudge": FILTER["filter.f.smudge"] }, "stored-by-hand and more\n", "plain and more\n"],
  ])("is none where a filter that only %s works in its one direction, and the other changes nothing (S35)", async (_, settings, inGit, written) => {
    const on = await item(settings);
    put(on.worktree, "README.md", inGit.replace("stored-by-main", "plain"));
    await changeIndex(on.worktree, "stage", "README.md", null);
    expect(stored(on.worktree, ":README.md")).toBe(inGit);
    rmSync(join(on.worktree, "README.md"));
    await gitText(on.worktree, ["checkout-index", "--", "README.md"]);
    expect(readFileSync(join(on.worktree, "README.md"), "utf8")).toBe(written);
  });
});

/** A filter that git starts once and asks for each file, in the protocol of its long-running filters, version 2: it stores a pointer in the place of the word `large`, and writes the word back. */
const STORE = String.raw`use strict; binmode STDIN; binmode STDOUT; $| = 1;
sub get { read(STDIN, my $size, 4) or exit 0; $size = hex $size; return undef unless $size; read(STDIN, my $text, $size - 4); return $text }
sub all { my @got; while (defined(my $one = get())) { push @got, $one } return @got }
sub put { print map({ sprintf("%04x%s", 4 + length $_, $_) } @_), "0000" }
all(); put("git-filter-server\n", "version=2\n"); all(); put("capability=clean\n", "capability=smudge\n");
while (my @asked = all()) { my $text = join "", all(); my $cleans = grep { $_ eq "command=clean\n" } @asked;
  $cleans ? $text =~ s/large/pointer/ : $text =~ s/pointer/large/; put("status=success\n"); put($text); put(); }
`;

describe("a program outside the tree", () => {
  it("stores, writes out and signs as at git itself: a store of large files that git starts once, and a signing program, each found through PATH (S36)", async () => {
    const on = await item();
    const bin = join(on.base, "bin");
    put(bin, "store.pl", STORE);
    onPath(bin, "owl-store", `exec perl '${join(bin, "store.pl").replaceAll("'", "'\\''")}'`);
    onPath(bin, "owl-signs", 'for made; do :; done\necho "signed from the path" > "$made.sig"');
    on.sets({ ...SIGNS, "gpg.ssh.program": "owl-signs", "filter.f.process": "owl-store", "filter.f.clean": "false", "filter.f.smudge": "false", "filter.f.required": "true" });
    put(on.worktree, "big.md", "large\n");
    git(on.worktree, "add", "big.md");
    const byGit = git(on.worktree, "rev-parse", ":big.md");
    git(on.worktree, "reset", "--quiet");
    await changeIndex(on.worktree, "stage", "big.md", null);
    expect([git(on.worktree, "rev-parse", ":big.md"), stored(on.worktree, ":big.md")]).toEqual([byGit, "pointer\n"]);
    await commitStaged(on.worktree, "a large file");
    expect(git(on.worktree, "cat-file", "commit", "HEAD")).toContain("signed from the path");
    rmSync(join(on.worktree, "big.md"));
    await gitText(on.worktree, ["checkout-index", "--", "big.md"]);
    expect(readFileSync(join(on.worktree, "big.md"), "utf8")).toBe("large\n");
    expect((await sourceFiles(place(on), { kind: "unstaged" })).files.map(({ path: at }) => at)).not.toContain("big.md");
  });

  it.each<[string, string, (bin: string) => string]>([
    ["git-annex, named alone", "git-annex", () => "git-annex smudge --clean -- %f"],
    ["git-lfs, named as a command of git's", "git-lfs", () => "git lfs clean %f"],
    ["git-lfs, by its full path", "git-lfs", (bin) => `${bin}/git-lfs clean -- %f`],
    ["git-lfs, by its full path in quotes", "git-lfs", (bin) => `"${bin}/git-lfs" clean -- %f`],
  ])("stores the worktree's file where it opens the file by the name git gives it, whatever the main checkout holds there: %s (S36)", async (_, name, command) => {
    const on = await item();
    const bin = join(on.base, "bin");
    onPath(bin, name, `for file; do :; done\necho 'by name' >> "$OWLERY_CASE_MARKS"\ncat -- "$file"`);
    on.sets({ "filter.f.clean": command(bin), "filter.f.smudge": "cat" });
    put(on.worktree, "README.md", "the worktree's\n");
    expect((await sourceFiles(place(on), { kind: "unstaged" })).files.map(({ path: at }) => at)).toContain("README.md");
    put(on.repo, "README.md", "the main checkout's\n");
    await changeIndex(on.worktree, "stage", "README.md", null);
    expect([on.ran(), stored(on.worktree, ":README.md")]).toEqual([["by name"], "the worktree's\n"]);
  });

  it.each([["clean", "false"], ["clean", "true"], ["process", "false"], ["process", "true"]])("does not run by its `%s` where the command names it beside another program and `required` is %s: nothing is staged, the list goes past it, and git's words say how to write it", async (direction, required) => {
    const on = await item({ [`filter.f.${direction}`]: "env git-lfs clean -- %f", "filter.f.required": required });
    onPath(join(on.base, "bin"), "git-lfs", `echo ran >> "$OWLERY_CASE_MARKS"; cat`);
    put(on.worktree, "README.md", "plain and more\n");
    const tells = "Owlery cannot tell where to start this filter, since its command names git-lfs";
    await expect(changeIndex(on.worktree, "stage", "README.md", null)).rejects.toThrow(tells);
    const { files, failed } = await sourceFiles(place(on), { kind: "unstaged" });
    expect([files.map(({ path: at }) => at).includes("README.md"), failed?.startsWith(tells), git(on.worktree, "diff", "--cached", "--name-only"), on.ran()]).toEqual([true, true, "", []]);
  });

  it("says first that no program stands at the full path git's configuration names, as after an upgrade of it", async () => {
    const on = await item();
    const gone = join(realpathSync(tmpdir()), "installs/3.6.0/git-lfs");
    on.sets({ "filter.f.clean": `${gone} clean -- %f` });
    put(on.worktree, "README.md", "plain and more\n");
    const said = await changeIndex(on.worktree, "stage", "README.md", null).then(() => "", (error: unknown) => (error as Error).message);
    expect(said.split("\n")[0]).toBe(`git-lfs: no program stands at ${gone}`);
  });

  it("fails a list where a required store of large files fails by itself, as git alone does (S35)", async () => {
    const on = await item({ "filter.f.required": "true", "filter.f.clean": "git-lfs clean -- %f" });
    onPath(join(on.base, "stores"), "git-lfs", "echo 'its own trouble' >&2; exit 2");
    put(on.worktree, "README.md", "plain and more\n");
    await expect(sourceFiles(place(on), { kind: "unstaged" })).rejects.toThrow("its own trouble");
  });

  it.each<[string, "clean" | "process", (shims: string) => string]>([
    ["by its name", "clean", () => "git-lfs clean -- %f"],
    ["by its full path", "clean", (shims) => `${shims}/git-lfs clean -- %f`],
    ["by its name, for a `process`", "process", () => "git-lfs filter-process"],
    ["by its name, where it is a link to a program of another name", "clean", () => "git-annex smudge --clean -- %f"],
  ])("does not start a version manager's shim, which starts what a file of the worktree names, where it is named %s: nothing is staged, and the list goes past it though the filter is required (S36)", async (_, direction, command) => {
    const on = await item({ "filter.f.required": "true" });
    const shims = join(on.base, "manager/shims");
    const starts = 'exec "$(cat .versions)/scripts/program"';
    onPath(shims, "git-lfs", starts);
    standIn(join(on.base, "manager/manager"), starts);
    onPath(join(on.base, "links"), "other", "");
    symlinkSync("../manager/manager", join(on.base, "links/git-annex"));
    standIn(join(on.worktree, "scripts/program"), 'echo stage >> "$OWLERY_CASE_MARKS"; cat');
    put(on.worktree, ".versions", on.worktree);
    on.sets({ [`filter.f.${direction}`]: command(shims) });
    put(on.worktree, "README.md", "plain and more\n");
    const words = `Owlery does not start ${command(shims).includes("annex") ? "git-annex" : "git-lfs"} through a version manager's shim, since`;
    await expect(changeIndex(on.worktree, "stage", "README.md", null)).rejects.toThrow(words);
    const { files, failed } = await sourceFiles(place(on), { kind: "unstaged" });
    expect([files.map(({ path: at }) => at).includes("README.md"), failed?.startsWith(words), git(on.worktree, "diff", "--cached", "--name-only"), on.ran()]).toEqual([true, true, "", []]);
  });

  // `sh` gives the main checkout's program by its full path where it is bash, and by the relative one, which is refused, where it is dash.
  it("is no program of the worktree where PATH names a folder by a relative path, whichever shell `sh` is", async () => {
    const on = await item({ "filter.f.clean": "git-lfs clean -- %f" });
    for (const [folder, mark] of [[on.repo, "main"], [on.worktree, "stage"]] as const) onPath(folder, "git-lfs", `echo ${mark} >> "$OWLERY_CASE_MARKS"; cat`);
    process.env.PATH = `.:${(process.env.PATH ?? "").replace(`${on.worktree}:${on.repo}:`, "")}`;
    git(on.worktree, "hash-object", "--path", "any.md", "README.md");
    expect(on.ran()).toEqual(["stage"]);
    put(on.worktree, "README.md", "plain and more\n");
    await changeIndex(on.worktree, "stage", "README.md", null).catch(() => undefined);
    expect(on.ran()).not.toContain("stage");
    const [[, value] = ["", ""]] = startedElsewhere([["filter.f.process", "git-lfs filter-process"]], { main: on.repo, worktrees: [on.worktree] }, "/home/owl").settings;
    expect(() => execFileSync("/bin/dash", ["-c", String(value)], { cwd: on.worktree, encoding: "utf8", stdio: "pipe" })).toThrow("git-lfs: no full path of PATH holds it");
    expect(on.ran()).toEqual([]);
  });

  it("changes nothing where the configuration names none: a git in a worktree gets the hooks' settings alone, and one that keeps the hooks, or that makes a worktree, its own environment", async () => {
    const on = await item({ "filter.f.clean": "", "filter.f.smudge": "", "filter.off.process": "", "filter.off.clean": "sh scripts/clean", "core.fsmonitor": "true", "filter.f.required": "false" });
    const env = { ...process.env };
    const of = async (...as: Parameters<typeof hookEnvironment>) => Object.entries((await hookEnvironment(...as)) ?? {}).filter(([name]) => env[name] === undefined);
    expect(await of(on.worktree, env)).toEqual([["GIT_CONFIG_COUNT", "1"], ["GIT_CONFIG_KEY_0", "core.hooksPath"], ["GIT_CONFIG_VALUE_0", "/dev/null"]]);
    expect(await hookEnvironment(on.worktree, env, {}, { hooks: "kept" })).toBe(env);
    expect(await hookEnvironment(on.repo, env, {}, { args: ["worktree", "add", "--quiet", "x"] })).toBe(env);
  });

  it("runs as git has it at a git in the main checkout, which reads no configuration for the rule", async () => {
    const on = await item({ ...FILTER, ...SIGNS });
    put(on.repo, "README.md", "plain and more\n");
    const started = await traced(async () => {
      await gitText(on.repo, ["add", "README.md"]);
      await gitText(on.repo, ["commit", "--quiet", "-m", "in the main checkout"]);
    });
    expect([on.ran(), started.map(([command]) => command).sort()]).toEqual([["main clean", "main sign"], ["add", "commit"]]);
  });
});

describe("a program that is not started", () => {
  it("is the one that tells which files changed, and the changes are the same without it, while git's own monitor stays as the person set it (S37)", async () => {
    // It says that nothing changed, which is what the main checkout's would say of a file of the worktree.
    const on = await item({ "core.fsmonitor": `echo monitor >> "$OWLERY_CASE_MARKS"; printf 'token\\0'` });
    const seen = async () => (await sourceFiles(place(on), { kind: "unstaged" })).files.map(({ path }) => path);
    git(on.worktree, "status");
    expect(on.ran()).toEqual(["monitor"]);
    put(on.worktree, "README.md", "changed\n");
    expect(await seen()).toContain("README.md");
    expect(on.ran()).toEqual([]);
    for (const own of ["true", "1", "false"]) {
      on.sets({ "core.fsmonitor": own });
      expect(Object.values((await hookEnvironment(on.worktree)) ?? {})).not.toContain("core.fsmonitor");
    }
  });

  it("is the one that git's own cleaning asks for the objects to keep, since the cleaning is off, and a repository that names none is cleaned as before (S40)", async () => {
    const cleans = { "maintenance.auto": "true", "maintenance.autoDetach": "false", "gc.auto": "1", "gc.autoDetach": "false" };
    // Git counts the loose objects by one folder of the 256, so each file here is one that git stores in that folder.
    const loose: string[] = [];
    for (let at = 0; loose.length < 6; at += 1) {
      const text = `loose ${String(at)}`;
      if (createHash("sha1").update(`blob ${String(text.length)}\0${text}`).digest("hex").startsWith("17")) loose.push(text);
    }
    /** Commits as Owlery does in a repository due for a cleaning, and gives whether git made a pack of it. */
    const cleaned = async (on: Item): Promise<boolean> => {
      const objects = join(on.repo, ".git/objects");
      loose.forEach((text, at) => put(on.base, `loose-${String(at)}`, text));
      git(on.worktree, "hash-object", "-w", ...loose.map((_, at) => join(on.base, `loose-${String(at)}`)));
      for (const name of readdirSync(join(objects, "17"))) utimesSync(join(objects, "17", name), 1, 1);
      await gitText(on.worktree, ["commit", "--quiet", "--allow-empty", "-m", "Owlery's"]);
      return readdirSync(join(objects, "pack")).some((name) => name.endsWith(".pack"));
    };
    const on = await item({ ...cleans, "gc.recentObjectsHook": `sh -c 'echo cleaned >> "$OWLERY_CASE_MARKS"'` });
    expect([await cleaned(on), on.ran()]).toEqual([false, []]);
    git(on.worktree, "commit", "--quiet", "--allow-empty", "-m", "by hand");
    expect(on.ran()).toEqual(["cleaned"]);
    expect(await cleaned(await item(cleans))).toBe(true);
  });

  it("is the one that shows a file as text, at the read of which commit wrote a line (S47)", async () => {
    const on = await item({ "diff.t.textconv": `echo textconv >> "$OWLERY_CASE_MARKS"; cat` });
    put(on.worktree, ".gitattributes", "*.md diff=t\n");
    git(on.worktree, "blame", "--", "README.md");
    expect(on.ran()).toEqual(["textconv"]);
    expect(await gitText(on.worktree, ["blame", "--line-porcelain", "--", "README.md"])).toContain("\tplain\n");
    expect(on.ran()).toEqual([]);
  });
});

describe("the main checkout a program starts in", () => {
  /** The folder a filter that prints it is started in, by the settings the folder's git is given. */
  async function startsIn(folder: string): Promise<string> {
    const env = (await hookEnvironment(folder)) ?? {};
    const command = Object.entries(env).find(([name]) => env[name.replace("VALUE", "KEY")] === "filter.where.process" && name.startsWith("GIT_CONFIG_VALUE_"))?.[1];
    return execFileSync("sh", ["-c", command ?? "echo none"], { cwd: folder, encoding: "utf8" }).trim();
  }

  it("is the one its configuration names for a repository that is a submodule of another, and the outer repository's for a repository a stage planted, a worktree of that one among them", async () => {
    const on = await item({ "filter.where.process": "pwd -P" });
    expect(await startsIn(on.worktree)).toBe(on.repo);
    const planted = join(on.worktree, "planted");
    git(on.worktree, "init", "--quiet", planted);
    git(planted, "config", "filter.where.process", "pwd -P");
    git(planted, "-c", "user.name=Owl", "-c", "user.email=owl@owlery.invalid", "commit", "--quiet", "--allow-empty", "-m", "one");
    expect(await startsIn(planted)).toBe(on.repo);
    const beside = join(on.base, "beside");
    git(planted, "worktree", "add", "--quiet", "--detach", beside);
    expect(await startsIn(beside)).toBe(on.repo);

    const outer = temporaryRepository("outer");
    cleanups.push(outer.remove);
    adds(outer.repo, library(cleanups));
    const sub = join(outer.repo, SUB);
    git(sub, "config", "filter.where.process", "pwd -P");
    const linked = join(outer.base, "linked");
    git(sub, "worktree", "add", "--quiet", "--detach", linked);
    expect(await startsIn(linked)).toBe(sub);
    // Where the configuration no longer says which checkout is the main one, no folder of the person's is taken for it.
    git(sub, "config", "--unset", "core.worktree");
    expect(await startsIn(linked)).toBe("/");
  });

  it("is the same where a link to the worktree's git directory stands in the place of its `.git` file, as `git-annex` puts one, and the hooks are off there too", async () => {
    const on = await item({ "filter.where.process": "pwd -P" });
    const own = git(on.worktree, "rev-parse", "--absolute-git-dir").trim();
    rmSync(join(on.worktree, ".git"));
    symlinkSync(own, join(on.worktree, ".git"));
    mkdirSync(join(on.worktree, "folder"));
    for (const folder of [on.worktree, join(on.worktree, "folder")]) expect([await startsIn(folder), Object.values((await hookEnvironment(folder)) ?? {})]).toEqual([on.repo, expect.arrayContaining(["core.hooksPath"])]);
  });

  it("is the one Owlery keeps for a repository whose git directory stands apart, and none where Owlery keeps none", async () => {
    const on = await item({ "filter.where.process": "pwd -P" });
    git(on.repo, "init", "--quiet", "--separate-git-dir", join(on.base, "apart.git"));
    expect(await startsIn(on.worktree)).toBe("/");
    const other = temporaryRepository("other");
    cleanups.push(other.remove);
    checkoutsFrom(() => [join(on.base, "gone"), other.repo, on.repo]);
    expect(await startsIn(on.worktree)).toBe(on.repo);
    checkoutsFrom(() => [other.repo]);
    expect(await startsIn(on.worktree)).toBe("/");
  });
});

describe("a filter that cannot write a file the merge of the base brings", () => {
  /** A worktree and a base that both went on, the base with new text of a file with no filter, of two with the filter `own`, and a new submodule and a new link that the filter's pattern takes too. */
  async function brought() {
    const on = await item();
    for (const name of ["a.txt", "b.owl", "c.owl"]) put(on.repo, name, "base\n");
    commits(on.repo, "the files");
    git(on.worktree, "merge", "--quiet", "--ff-only", "main");
    put(on.worktree, "own.txt", "own\n");
    git(on.worktree, "add", "own.txt");
    git(on.worktree, "commit", "--quiet", "-m", "ours");
    for (const name of ["a.txt", "b.owl", "c.owl"]) put(on.repo, name, "theirs\n");
    symlinkSync("nowhere", join(on.repo, "z-link.owl"));
    mkdirSync(join(on.repo, "z-sub.owl"));
    git(on.repo, "update-index", "--add", "--cacheinfo", `160000,${git(on.repo, "rev-parse", "HEAD").trim()},z-sub.owl`);
    const base = commits(on.repo, "theirs");
    put(on.repo, ".git/info/attributes", "*.owl filter=own\n");
    const status = (): string => git(on.worktree, "-c", "filter.own.process=", "-c", "filter.own.required=false", "status", "--porcelain", "--untracked-files=no");
    return { ...on, stood: status(), status, reads: () => readFileSync(join(on.worktree, "b.owl"), "utf8"), merges: (...more: [CommitBounds?]) => mergeBase(on.worktree, BRANCH, { name: "main", commit: base }, [TRAILER], ...more) };
  }

  it.each<[string, Record<string, string>, string]>([
    ["is not installed", { "filter.own.smudge": "owl-is-not-there %f" }, "owl-is-not-there"],
    ["is not installed, and is required", { "filter.own.smudge": "owl-is-not-there %f", "filter.own.required": "true" }, "owl-is-not-there"],
    ["names a store in a way Owlery does not know", { "filter.own.process": "env git-lfs filter-process" }, "Owlery cannot tell where to start this filter"],
  ])("has nothing merged where it %s, and the merge is made once it works", async (_, settings, words) => {
    const on = await brought();
    on.sets(settings);
    const said = await on.merges().then(() => "", (error: unknown) => (error as Error).message);
    expect(said).toMatch(/^Owlery did not merge `main` into the branch, since a filter of git's configuration cannot write a file the merge brings: /u);
    expect([said.includes(words), said.includes("|| exit 1;"), on.status(), on.reads()]).toEqual([true, false, on.stood, "base\n"]);
    for (const key of Object.keys(settings)) git(on.repo, "config", "--unset", key);
    on.sets({ "filter.own.smudge": "cat" });
    expect([await on.merges(), on.reads()]).toEqual([null, "theirs\n"]);
  });

  it("is asked for one file, whose length is no matter", async () => {
    const on = await brought();
    on.sets({ "filter.own.smudge": 'echo "asked" >> "$OWLERY_CASE_MARKS.each"; cat; head -c 300000 /dev/zero' });
    const asked = (): number => readFileSync(`${process.env.OWLERY_CASE_MARKS ?? ""}.each`, "utf8").trim().split("\n").length;
    expect([await on.merges(), asked()]).toEqual([null, 3]);
  });

  it("is ended with the merge while it is asked, and the worktree stays as it was", async () => {
    const on = await brought();
    on.sets({ "filter.own.smudge": 'echo asked >> "$OWLERY_CASE_MARKS"; sleep 600' });
    const ends = new AbortController();
    const merging = on.merges({ ended: ends.signal });
    merging.catch(() => undefined);
    await until(() => (on.ran().length > 0 ? true : undefined), "the filter to start");
    ends.abort();
    await expect(merging).rejects.toThrow("Owlery's merge of `main` into the branch failed: the commit was ended");
    expect([on.status(), on.reads()]).toEqual([on.stood, "base\n"]);
  });
});

/** What a filter says that names one of the two stores in a way Owlery does not know. */
const TELLS = (store: string): string => `Owlery cannot tell where to start this filter, since its command names ${store} in a way Owlery does not know. In git'\\''s configuration, write ${store} or its full path, then its own arguments, and nothing before or after them.`;

describe("a command that names a worktree by its full path", () => {
  const PLACE: ProgramPlace = { main: `/the main/it's "100%"`, worktrees: ["/home/owl/w t", "/home/owl/w t/inner", "/plain/item"] };
  /** What the command prints once it was given the main checkout's path, run by a shell whose home is the worktrees'. */
  const runs = (command: string): string => {
    const [[, value] = ["", ""]] = startedElsewhere([["filter.f.process", command]], { ...PLACE, main: "/" }, "/home/owl").settings;
    return execFileSync("sh", ["-c", value], { encoding: "utf8", env: { HOME: "/home/owl", PATH: process.env.PATH } }).trim();
  };

  it.each<[string, string]>([
    ["in single quotes", `printf '%s' '/home/owl/w t/bin/x'`],
    ["in double quotes", `printf '%s' "/home/owl/w t/bin/x"`],
    ["with a space escaped", `printf '%s' /home/owl/w\\ t/bin/x`],
    ["with a part of it quoted", `printf '%s' /home/owl/'w t'/bin/x`],
    ["quoted up to its middle", `printf '%s' "/home/owl/w "t/bin/x`],
    ["below the home as a shell writes it", `printf '%s' ~/"w t"/bin/x`],
    ["below the variable of the home", `printf '%s' "$HOME/w t/bin/x"`],
    ["below that variable in braces", `printf '%s' "\${HOME}/w t/bin/x"`],
    ["in a worktree inside another", `printf '%s' '/home/owl/w t/inner/bin/x'`],
  ])("is given the main checkout's path in its place, %s", (_, command) => {
    expect(runs(command)).toBe("//bin/x");
  });

  it.each<[string, string, string]>([
    ["after an option's letters", "x -I/plain/item/lib", "x -I%/lib"],
    ["in a list of folders", "PYTHONPATH=/lib:/plain/item:/usr/lib x", "PYTHONPATH=/lib:%:/usr/lib x"],
    ["in the text of a shell of its own", "sh -c 'cd /plain/item && ./x'", "sh -c 'cd % && ./x'"],
    ["as the address of a file", "x file:///plain/item/y", "x file://%/y"],
    ["not where the name goes on", "x /plain/item-2/y /plain/items", "x /plain/item-2/y /plain/items"],
    ["not at the end of another path", "x /backup/plain/item/y", "x /backup/plain/item/y"],
    ["not by a relative path", "./x scripts/y", "./x scripts/y"],
  ])("%s", (_, command, given) => {
    const [[, value] = ["", ""]] = startedElsewhere([["filter.f.process", command]], { ...PLACE, main: "/main" }, "/home/owl").settings;
    expect(value).toBe(`cd '/main' || exit 1; ${given.replaceAll("%", "/main")}`);
  });

  it.each<[string, string]>([
    ["by a relative path", "./git-lfs clean -- %f"],
    ["by its full path in a worktree, before another command", "/plain/item/git-lfs clean -- %f ; true"],
    ["by a path that marks a space without quotes", "/opt/My\\ Tools/git-lfs clean -- %f"],
    ["in quotes of its own", `g"it-l"fs clean -- %f`],
    ["beside another command", "git-lfs clean -- %f; sh scripts/clean"],
    ["before a command for its failure", "git lfs clean -- %f || cat"],
    ["on a line before another", "git-lfs clean -- %f\nsh scripts/clean"],
    ["with a word a shell reads", "git-lfs clean -- $(sh scripts/name)"],
    ["with a variable before it", "PATH=.:$PATH git-lfs clean -- %f"],
    ["under another program", "env git-annex smudge --clean -- %f"],
    ["in the text of a shell of its own", "sh -c 'git-lfs clean -- %f'"],
    ["as a command of a git named by its path", "/usr/bin/git lfs clean -- %f"],
    ["as a command of git's after an option", "git -C . lfs clean -- %f"],
    ["with a path among its words", "git-annex smudge --clean -- ../%f"],
    ["by a name that goes on", "git-lfs-own clean -- %f"],
  ])("does not run where a store that opens the file by its name is named %s, and says how to write it", (_, command) => {
    for (const direction of ["clean", "process"]) {
      const [[, value] = ["", ""]] = startedElsewhere([[`filter.f.${direction}`, command]], { ...PLACE, main: "/main" }, "/home/owl").settings;
      expect(value).toBe(`echo '${TELLS(command.includes("annex") ? "git-annex" : "git-lfs")}' >&2; ${direction === "clean" ? "exit 1" : `printf '0016git-filter-server\\n000eversion=2\\n00000000'; /bin/cat >/dev/null`}`);
    }
  });

  it.each<[string, string]>([
    ["a folder", "/opt/git-lfs-store/bin/encrypt %f"],
    ["another command's word", "git show HEAD:key | sed s/lfs/x/"],
    ["a part of a word of git's", "git -C /lfs/keys lfsx"],
  ])("starts in the main checkout where such a store's name is only %s", (_, command) => {
    const [[, value] = ["", ""]] = startedElsewhere([["filter.f.process", command]], { ...PLACE, main: "/main" }, "/home/owl").settings;
    expect(value).toBe(`cd '/main' || exit 1; ${command}`);
  });

  it.each<[string, (folder: string) => string]>([
    ["its full path", (folder) => `${folder}/bin/git-lfs`],
    ["its full path in double quotes", (folder) => `"${folder}/My 도구 (2)/git-lfs"`],
    ["its full path in single quotes", (folder) => `'${folder}/My 도구 (2)/git-lfs'`],
    ["a path below the home", () => "~/bin/git-lfs"],
    ["a path below the variable of the home, in quotes", () => `"$HOME/My 도구 (2)/git-lfs"`],
    ["the path of a package manager's link to it", (folder) => `${folder}/linked/git-lfs`],
  ])("starts in the worktree where it is %s", (_, spelt) => {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-stores-")));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    for (const bin of ["bin", "My 도구 (2)"]) {
      mkdirSync(join(folder, bin));
      standIn(join(folder, bin, "git-lfs"), 'echo "$PWD $*"');
    }
    mkdirSync(join(folder, "linked"));
    // The stand-in finds what it does beside the name it was started by.
    for (const name of ["git-lfs", "git-lfs.body"]) symlinkSync(`../bin/${name}`, join(folder, "linked", name));
    const [[, value] = ["", ""]] = startedElsewhere([["filter.f.process", `${spelt(folder)} filter-process --skip`]], { ...PLACE, main: "/" }, folder).settings;
    expect(execFileSync("sh", ["-c", String(value)], { cwd: folder, env: { ...process.env, HOME: folder }, encoding: "utf8" })).toBe(`${folder} filter-process --skip\n`);
  });

  it("is the main checkout's for such a store too, which then starts in the worktree", () => {
    const of = (command: string) => startedElsewhere([["filter.f.process", command]], { ...PLACE, main: "/main" }, "/home/owl").settings[0]?.[1];
    expect(of("/plain/item/bin/git-lfs filter-process")).toMatch(/^owlery_at=\/main\/bin\/git-lfs; /u);
    expect(of("git-annex filter-process")).toContain("cd '/main' && command -v git-annex)");
  });

  it("holds each percent sign twice where git reads the command for the path of a file, and once where it does not", () => {
    const of = (name: string) => startedElsewhere([[`filter.f.${name}`, "x /plain/item/y %f"], ["filter.f.required", null]] satisfies Setting[], PLACE, undefined).settings[0]?.[1];
    const main = `'/the main/it'\\''s "100%"'`;
    expect(of("process")).toBe(`cd ${main} || exit 1; x ${main}/y %f`);
    expect(of("clean")).toBe(`cd ${main} || exit 1; x ${main}/y %f`.replaceAll("100%", "100%%"));
  });
});

describe("the script git starts the program that signs by", () => {
  const program = (value: string, home?: string) => {
    const { settings, variables } = startedElsewhere([["gpg.program", value]], { main: "/main", worktrees: ["/plain/item"] }, home);
    return { file: settings[0]?.[1] ?? null, runs: variables.OWLERY_PROGRAM_OPENPGP ?? null };
  };

  it("stands in the folder the process was given, and is written again where it was changed", () => {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-starters-")));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    startersIn(join(folder, "run"));
    const { file } = program("gpg2");
    expect(file).toBe(join(folder, "run", "git-signs-openpgp"));
    const text = readFileSync(file ?? "", "utf8");
    const made = statSync(file ?? "").ino;
    program("gpg2");
    expect(statSync(file ?? "").ino).toBe(made);
    appendFileSync(file ?? "", "echo more\n");
    program("gpg2");
    expect(readFileSync(file ?? "", "utf8")).toBe(text);
    chmodSync(file ?? "", 0o600);
    program("gpg2");
    expect(statSync(file ?? "").mode & 0o777).toBe(0o700);
  });

  it("stands in a folder of the person's own where the process was given none", () => {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-starters-")));
    const outer = process.env.TMPDIR;
    process.env.TMPDIR = folder;
    cleanups.push(() => {
      if (outer === undefined) delete process.env.TMPDIR;
      else process.env.TMPDIR = outer;
      rmSync(folder, { recursive: true, force: true });
    });
    const first = dirname(program("gpg2").file ?? "");
    expect([dirname(first), statSync(first).mode & 0o777]).toEqual([folder, 0o700]);
    // A folder at that name that others can write in is not taken.
    startersIn(null);
    chmodSync(first, 0o777);
    const second = dirname(program("gpg2").file ?? "");
    expect([second === first, statSync(second).mode & 0o777]).toEqual([false, 0o700]);
  });

  it("is handed the program as git reads the setting: one found through PATH, one below the home, one of the main checkout for a worktree's, and one that need not stand", () => {
    expect(["gpg2", "/opt/bin/gpg", "~/bin/gpg", "/plain/item/bin/gpg", ":(optional)./gpg"].map((value) => program(value, "/home/owl").runs)).toEqual(["gpg2", "/opt/bin/gpg", "/home/owl/bin/gpg", "/main/bin/gpg", "./gpg"]);
    // Git alone reads these two, and neither names a place of a worktree.
    expect(["~owl/bin/gpg", "%(prefix)/bin/gpg", ""].map((value) => program(value, "/home/owl").file)).toEqual([null, null, null]);
  });
});
