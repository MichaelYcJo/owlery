// layer: process
// What the daemon keeps in memory of a commit's files under `agentory/`
// (`src/daemon/commit-files.ts`), read through the four readers of
// `src/daemon/commit-reads.ts` that ask it: that each gives what git prints
// for the same path, the first time and later, for every kind of entry a
// commit holds; which names are read again at each read; that a git that
// failed, hung or was ended by the daemon's close leaves nothing kept; how
// readers of one commit share a git; what the bound lets go; and a folder made
// again at its path. How often a chain asks git is
// `daemon-commit-files.test.ts`'s.
import { execFile, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import type * as FsPromises from "node:fs/promises";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setGitLimit } from "../src/daemon/bounded-git";
import { KEPT_BYTES, KeptTexts } from "../src/daemon/commit-files";
import { blobAt, fileAt, fileReadAt, filesAt } from "../src/daemon/commit-reads";
import { closeEnded, endReads, namesUnderWay } from "../src/daemon/under-way";
import { gitThat, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { git, traced } from "./repositories";
import { standIn } from "./stand-ins";
import { CASE_MS, until } from "./waits";
import { cleanups, commitOf, repository } from "./worktrees-cases";

/** A folder whose `.git` no `stat` answers for, as one on a drive that is gone, or null. */
const silent = vi.hoisted((): { folder: string | null } => ({ folder: null }));
vi.mock("node:fs/promises", async (original) => {
  const real = await original<typeof FsPromises>();
  return { ...real, stat: ((path: string, ...options: []) => (silent.folder !== null && path === `${silent.folder}/.git` ? new Promise(() => undefined) : real.stat(path, ...options))) as typeof real.stat };
});

afterEach(() => {
  silent.folder = null;
  closeEnded();
  setGitLimit();
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const ITEM = "agentory/threads/1-item";
const PLAN = `${ITEM}/frame/plan.md`;

/** Commits the files given, by their paths, and gives the commit. */
function committed(repo: string, files: Record<string, string>): string {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(repo, path, ".."), { recursive: true });
    writeFileSync(join(repo, path), text);
  }
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "--allow-empty", "-m", "chore: files");
  return commitOf(repo, "HEAD");
}

/** What a read gave, or the words it threw. */
const gave = (read: Promise<string | string[] | null>): Promise<unknown> => read.catch((error: Error) => ({ threw: error.message }));

/** What git itself says in the folder, for the four readers, by the commands each ran before anything was kept. */
function byGit(folder: string, commit: string) {
  const printed = (...args: string[]) => new Promise<string | { threw: string }>((resolve) => execFile("git", args, { cwd: folder, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }, (error, stdout, stderr) => resolve(error === null ? stdout : { threw: stderr.trim() })));
  const textOr = (of: string | { threw: string }): string | null => (typeof of === "string" ? of : null);
  return {
    fileAt: async (path: string): Promise<string | null> => textOr(await printed("show", `${commit}:${path}`)),
    fileReadAt: async (path: string): Promise<unknown> => {
      const listed = await printed("ls-tree", "-z", "--name-only", commit, "--", path);
      return listed === "" ? null : typeof listed === "string" ? printed("show", `${commit}:${path}`) : listed;
    },
    blobAt: async (path: string): Promise<string | null> => textOr(await printed("cat-file", "blob", `${commit}:${path}`)),
    filesAt: async (inside: string, ...beside: string[]): Promise<unknown> => {
      const listed = await printed("ls-tree", "-z", "--name-only", commit, "--", `${inside.replace(/\/+$/u, "")}/`, ...beside);
      return typeof listed === "string" ? [...new Set(listed.split("\0").filter((path) => path !== ""))] : listed;
    },
  };
}

/** Puts a `git` before the real one that, while the file it gives stands, notes each call of the command and refuses it. */
function refusing(base: string, command: string): { broken: string; calls: () => number } {
  const [bin, broken, noted, path] = [join(base, `refusing-${command}`), join(base, "broken"), join(base, "refused.txt"), process.env.PATH ?? ""];
  mkdirSync(bin);
  writeFileSync(broken, "");
  standIn(join(bin, "git"), `if [ -e '${broken}' ] && [ "$1" = ${command} ]; then echo 1 >> '${noted}'; echo 'the drive is gone' >&2; exit 128; fi\nPATH='${path}' exec git "$@"`);
  process.env.PATH = `${bin}:${path}`;
  cleanups.push(() => void (process.env.PATH = path));
  return { broken, calls: () => (existsSync(noted) ? spawnSync("wc", ["-l", noted], { encoding: "utf8" }).stdout.trim().split(" ").map(Number)[0]! : 0) };
}

/** Asks for each of `all` with `ask`, eight at once, so a case with many reads takes no longer than its limit where each git takes seconds, and gives what each was given, in their order. */
async function several<T, R>(all: readonly T[], ask: (one: T) => Promise<R>): Promise<R[]> {
  const given: R[] = [];
  for (let from = 0; from < all.length; from += 8) given.push(...(await Promise.all(all.slice(from, from + 8).map(ask))));
  return given;
}

/** The gits `work` starts that read what a commit holds, each by its command. */
const readsIn = async (work: () => Promise<unknown>): Promise<string[]> => (await traced(async () => void (await work()))).map(([command = ""]) => command).filter((command) => ["ls-tree", "cat-file", "show"].includes(command));

describe("each reader of a commit's files", () => {
  it.each(["the worktree's top", "a folder below it"])("gives what git prints for every kind of entry and of path, the first time and later, in %s (S2)", async (where) => {
    const { repo } = repository();
    const link = (target: string): string => spawnSync("git", ["hash-object", "-w", "--stdin"], { cwd: repo, encoding: "utf8", input: target }).stdout.trim();
    const [text, sub] = [link("A text.\n"), "1".repeat(40)];
    const [composed, apart] = ["agentory/\u00e9.md", "agentory/e\u0301.md"];
    // The entries go into the index by git's own form, since a disk of macOS holds no name whose bytes are no UTF-8 and only one of the two spellings of an accent.
    const entries = [
      ["100644", text, "agentory/config.json"],
      ["100755", link("#!/bin/sh\n"), "agentory/run.sh"],
      ["120000", link("../README.md"), "agentory/link"],
      ["120000", link("threads"), "agentory/to-threads"],
      ["160000", sub, "agentory/sub"],
      ["100644", link(""), "agentory/empty.md"],
      ["100644", text, "agentory/a name.md"],
      ["100644", text, "agentory/two\nlines.md"],
      // A tab git also prints before each path: the end of one path spells another's name.
      ["100644", link("After a tab.\n"), "agentory/odd\tagentory/tab.md"],
      ["100644", link("Composed.\n"), composed],
      ["100644", link("Apart.\n"), apart],
      ["100644", link("caf\u00e9, \ud55c\uae00\n"), PLAN],
      ["100644", link("x".repeat(KEPT_BYTES + 1)), `${ITEM}/large.md`],
      ["100644", text, `${ITEM}/trail/rounds/round-1.md`],
      ["100644", text, `${ITEM}/trail/rounds/round-10.md`],
      ["100644", text, `${ITEM}/trail/rounds/round-2.md`],
      ["100644", text, `${ITEM}/trail/rounds/kept/round-3.md`],
      ["100644", text, `${ITEM}/trail/rounds.md`],
      ["100644", link("Below.\n"), "below/agentory/config.json"],
      ["100644", text, "below/agentory/only-here.md"],
      ["100644", text, "outside.md"],
    ];
    const odd = [Buffer.from([0xff]), Buffer.from([0xfe])].map((byte) => Buffer.concat([Buffer.from(`100644 ${text}\tagentory/odd-`), byte, Buffer.from("\0")]));
    const bytes = Buffer.from([0x61, 0xff, 0x00, 0x62]);
    const binary = spawnSync("git", ["hash-object", "-w", "--stdin"], { cwd: repo, input: bytes }).stdout.toString("utf8").trim();
    spawnSync("git", ["update-index", "-z", "--index-info"], { cwd: repo, input: Buffer.concat([...entries.map((entry) => Buffer.from(`${entry[0]} ${entry[1]}\t${entry[2]}\0`)), Buffer.from(`100644 ${binary}\tagentory/binary\0`), ...odd]) });
    git(repo, "commit", "--quiet", "-m", "chore: every kind");
    const commit = commitOf(repo, "HEAD");
    const paths = [
      ...entries.map((entry) => entry[2]!),
      ...["agentory/binary", "agentory/odd-\ufffd", "agentory/tab.md", "agentory", "agentory/", "agentory/threads", `${ITEM}/`, "agentory/none.md", "agentory/none/none.md", "agentory/config.json/", "agentory/config.json/none", "agentory/sub/none", "agentory/link/none"],
      ...["agentory//config.json", "agentory/./config.json", "agentory/threads/../config.json", "./agentory/config.json", "/agentory/config.json", "Agentory/config.json", "agentory-not/config.json", "agentory/*.json", "below/none", "", "agentory/a\0b"],
    ];
    const folders = ["agentory", "agentory/", ITEM, `${ITEM}//`, `${ITEM}/trail/rounds`, `${ITEM}/none`, "agentory/none/none", "agentory/config.json", "agentory/link", "agentory/sub", "agentory/sub/none", "agentory/odd-\ufffd", "agentory/threads/../threads", "below/agentory", "."];
    const besides = [[`${ITEM}/frame/plan.md`], [`${ITEM}/none.md`], [ITEM], ["agentory/sub"], ["agentory/link", "agentory/config.json"], ["outside.md"], [`${ITEM}/trail/rounds/round-2.md`]];
    const folder = where === "a folder below it" ? join(repo, "below") : repo;
    mkdirSync(folder, { recursive: true });
    const asked = paths.filter((one) => !one.includes("\0"));
    const listings = [...folders.map((one) => [one]), ...besides.map((more) => [`${ITEM}/trail/rounds`, ...more])] as [string, ...string[]][];
    // The one long text is named by a short one, so a comparison that fails prints no 8 MB.
    const large = "x".repeat(KEPT_BYTES + 1);
    const short = (text: unknown): unknown => (text === large ? "the large text" : text);
    const reads = byGit(folder, commit);
    const said = { texts: await several(asked, async (path) => [path, ...(await Promise.all([reads.fileAt(path), reads.fileReadAt(path), reads.blobAt(path)])).map(short)]), names: await several(listings, async (of) => [of, await reads.filesAt(...of)]) };
    expect(said.texts.find(([path]) => path === `${ITEM}/large.md`)?.[1]).toBe("the large text");
    for (const _ of ["first", "later"]) {
      expect(await several(asked, async (path) => [path, ...(await Promise.all([gave(fileAt(folder, commit, path)), gave(fileReadAt(folder, commit, path)), gave(blobAt(folder, commit, path))])).map(short)])).toEqual(said.texts);
      expect(await several(listings, async (of) => [of, await gave(filesAt(folder, commit, ...of))])).toEqual(said.names);
    }
    // A path that holds a null byte starts no git, so each reader gives that failure.
    expect(await fileAt(folder, commit, "agentory/a\0b")).toBeNull();
    // The case starts hundreds of gits, eight at once, so its limit is longer than another case's: it took 98 s on 2027-01-01 with 5 s put before each git that lists a commit's records or reads a text.
  }, 4 * CASE_MS);

  it("asks git once for a commit's list and once for each text, whichever reader asks and whichever commit holds it, and in each folder of a repository of its own (S2)", async () => {
    const { repo, base } = repository();
    const first = committed(repo, { [PLAN]: "The plan.\n", "agentory/config.json": "{}\n" });
    const second = committed(repo, { [`${ITEM}/routing.md`]: "The routing.\n" });
    const all = async (folder: string, commit: string): Promise<unknown> => [await fileAt(folder, commit, PLAN), await fileReadAt(folder, commit, PLAN), await blobAt(folder, commit, "agentory/config.json"), await fileAt(folder, commit, "agentory/none"), await filesAt(folder, commit, ITEM), await filesAt(folder, commit, `${ITEM}/`)];
    expect(await readsIn(() => all(repo, first))).toEqual(["ls-tree", "cat-file", "cat-file"]);
    expect(await readsIn(() => all(repo, first))).toEqual([]);
    expect(await readsIn(() => all(repo, second))).toEqual(["ls-tree"]);
    const linked = join(base, "linked");
    git(repo, "worktree", "add", "--quiet", "--detach", linked, first);
    expect(await readsIn(() => all(linked, first))).toEqual(["ls-tree", "cat-file", "cat-file"]);
  });

  it("reads HEAD, a branch, a shortened id and the index again each time, so a name that moved gives what it names now (S3)", async () => {
    const { repo } = repository();
    const move = (text: string): string => committed(repo, { [PLAN]: text, [`${ITEM}/${text}.md`]: "" });
    const short = move("one").slice(0, 12);
    const at = async (name: string): Promise<unknown> => [name, ...(await Promise.all([fileAt(repo, name, PLAN), fileReadAt(repo, name, PLAN), blobAt(repo, name, PLAN), filesAt(repo, name, ITEM).then((files) => files.filter((path) => path.endsWith(".md")))]))];
    const names = ["HEAD", "main", "refs/heads/main", "HEAD^{commit}", "HEAD~0"];
    expect(await several(names, at)).toEqual(names.map((name) => [name, "one", "one", "one", [`${ITEM}/one.md`]]));
    expect([await fileAt(repo, "", PLAN), await blobAt(repo, "", PLAN)]).toEqual(["one", "one"]);
    move("two");
    expect(await several(names, at)).toEqual(names.map((name) => [name, "two", "two", "two", [`${ITEM}/one.md`, `${ITEM}/two.md`]]));
    expect([await fileAt(repo, "", PLAN), await blobAt(repo, "", PLAN)]).toEqual(["two", "two"]);
    expect(await readsIn(async () => [await fileAt(repo, short, PLAN), await fileAt(repo, short, PLAN)])).toEqual(["show", "show"]);
  });

  it("reads a branch whose name has as many digits as an id has elsewhere again each time (S3)", async () => {
    const { base } = repository();
    const repo = join(base, "longer");
    git(base, "init", "--quiet", "--object-format=sha256", repo);
    const name = "a".repeat(40);
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "chore: no records");
    git(repo, "update-ref", `refs/heads/${name}`, "HEAD");
    expect([await fileAt(repo, name, PLAN), await fileReadAt(repo, name, PLAN), await blobAt(repo, name, PLAN), await filesAt(repo, name, ITEM)]).toEqual([null, null, null, []]);
    for (const text of ["one", "two"]) {
      git(repo, "update-ref", `refs/heads/${name}`, committed(repo, { [PLAN]: text }));
      expect([await fileAt(repo, name, PLAN), await fileAt(repo, name, PLAN), await filesAt(repo, name, `${ITEM}/frame`)]).toEqual([text, text, [PLAN]]);
    }
    const whole = commitOf(repo, "HEAD");
    expect(await readsIn(async () => [await fileAt(repo, whole, PLAN), await fileAt(repo, whole, PLAN)])).toEqual(["ls-tree", "cat-file"]);
  });
});

describe("a git that gave no answer", () => {
  it.each(["ls-tree", "cat-file"])("is given to the reader as it is without memory, git's words where it throws, and the next read asks git again: %s (S4)", async (command) => {
    const { repo, base } = repository();
    const commit = committed(repo, { [PLAN]: "The plan.\n" });
    const { broken } = refusing(base, command);
    // Each reader runs its own command after a refused one, and the stand-in refuses the readers' too that are of the refused kind.
    const words = { threw: "the drive is gone" };
    const expected = command === "ls-tree" ? ["The plan.\n", words, "The plan.\n", words] : ["The plan.\n", "The plan.\n", null, [PLAN]];
    expect([await fileAt(repo, commit, PLAN), await gave(fileReadAt(repo, commit, PLAN)), await blobAt(repo, commit, PLAN), await gave(filesAt(repo, commit, `${ITEM}/frame`))]).toEqual(expected);
    rmSync(broken);
    expect([await fileAt(repo, commit, PLAN), await fileReadAt(repo, commit, PLAN), await blobAt(repo, commit, PLAN), await filesAt(repo, commit, `${ITEM}/frame`)]).toEqual(["The plan.\n", "The plan.\n", "The plan.\n", [PLAN]]);
  });

  it.each(["ls-tree", "cat-file"])("is no answer where it hung to its limit, and none where the daemon's close ended it: %s (S4)", async (command) => {
    const { repo, base } = repository();
    const commit = committed(repo, { [PLAN]: "The plan.\n" });
    const path = process.env.PATH;
    const { hung } = gitThat(cleanups, base, `[ "$1" = ${command} ]`, "hang");
    // The list the text is found by is read before the short limit stands, which a slow machine's git could run past.
    if (command === "cat-file") expect(await filesAt(repo, commit, `${ITEM}/frame`)).toEqual([PLAN]);
    setGitLimit(SHORT_LIMIT_MS);
    expect(await gave(fileReadAt(repo, commit, PLAN))).toEqual({ threw: notEnded(command) });
    // This reader's own command, `show`, does not hang, so it would give the text here if a second git followed the one that was ended.
    expect(await fileAt(repo, commit, PLAN)).toBeNull();
    setGitLimit();
    // A git that took the whole limit was ended before it noted that it hangs.
    const before = hung().length;
    const reading = gave(fileReadAt(repo, commit, PLAN));
    await until(() => (hung().length > before ? true : undefined), "the read that hangs");
    endReads();
    expect(await reading).toEqual({ threw: `git ${command} was ended as Owlery's daemon closed` });
    closeEnded();
    process.env.PATH = path;
    expect(await fileReadAt(repo, commit, PLAN)).toBe("The plan.\n");
  });

  it("is no answer to a read of another file: where the repository lost the folder of one work item, each reader gives of another what git gives, asks git again each time, and is answered from memory once the folder is back (S4)", async () => {
    const { repo } = repository();
    const other = "agentory/threads/2-other";
    const commit = committed(repo, { [PLAN]: "The plan.\n", [`${other}/routing.md`]: "The routing.\n" });
    const tree = git(repo, "rev-parse", `HEAD:${other}`).trim();
    const object = join(repo, ".git", "objects", tree.slice(0, 2), tree.slice(2));
    renameSync(object, `${object}.away`);
    const said = byGit(repo, commit);
    const at = (item: string): Promise<unknown> => Promise.all([fileAt(repo, commit, `${item}/frame/plan.md`), gave(fileReadAt(repo, commit, `${item}/frame/plan.md`)), blobAt(repo, commit, `${item}/frame/plan.md`), gave(filesAt(repo, commit, item))]);
    for (const _ of ["first", "later"]) {
      expect(await Promise.all([at(ITEM), at(other)])).toEqual([
        ["The plan.\n", "The plan.\n", "The plan.\n", [`${ITEM}/frame`]],
        [null, await said.fileReadAt(`${other}/frame/plan.md`), null, await said.filesAt(other)],
      ]);
    }
    expect(await readsIn(() => fileAt(repo, commit, PLAN))).toEqual(["ls-tree", "show"]);
    renameSync(`${object}.away`, object);
    expect(await readsIn(() => fileAt(repo, commit, PLAN))).toEqual(["ls-tree", "cat-file"]);
    expect(await readsIn(() => at(other))).toEqual([]);
  });

  it("is given in the words that name the path where the repository lost the text of a file (S4)", async () => {
    const { repo } = repository();
    const commit = committed(repo, { [PLAN]: "The plan.\n" });
    const text = git(repo, "rev-parse", `HEAD:${PLAN}`).trim();
    rmSync(join(repo, ".git", "objects", text.slice(0, 2), text.slice(2)), { force: true });
    const said = byGit(repo, commit);
    expect(await said.fileReadAt(PLAN)).toEqual({ threw: expect.stringContaining(PLAN) as string });
    expect([await fileAt(repo, commit, PLAN), await gave(fileReadAt(repo, commit, PLAN)), await blobAt(repo, commit, PLAN), await gave(filesAt(repo, commit, `${ITEM}/frame`))]).toEqual([null, await said.fileReadAt(PLAN), null, [PLAN]]);
  });

  it("is given for the id of a file named as a commit, also where the file's text is kept (S4)", async () => {
    const { repo } = repository();
    const other = spawnSync("git", ["hash-object", "-w", "--stdin"], { cwd: repo, encoding: "utf8", input: "Another plan.\n" }).stdout.trim();
    // A text in the form of a list, which names that other plan.
    const commit = committed(repo, { "agentory/listed": `100644 blob ${other}\t${PLAN}\0` });
    const file = git(repo, "rev-parse", "HEAD:agentory/listed").trim();
    expect(await fileAt(repo, commit, "agentory/listed")).toContain(PLAN);
    const said = byGit(repo, file);
    expect([await fileAt(repo, file, PLAN), await gave(fileReadAt(repo, file, PLAN)), await gave(filesAt(repo, file, `${ITEM}/frame`))]).toEqual([null, await said.fileReadAt(PLAN), await said.filesAt(`${ITEM}/frame`)]);
  });

  it("is given for a commit the clone does not hold yet, and the file once a fetch brought it, in a shallow clone too (S4)", async () => {
    const { repo, base } = repository();
    const before = committed(repo, { [PLAN]: "The first plan.\n" });
    committed(repo, { [PLAN]: "The second plan.\n" });
    const shallow = join(base, "shallow");
    git(base, "clone", "--quiet", "--depth", "1", `file://${repo}`, shallow);
    const at = (commit: string): Promise<unknown> => Promise.all([fileAt(shallow, commit, PLAN), gave(fileReadAt(shallow, commit, PLAN)), blobAt(shallow, commit, PLAN), gave(filesAt(shallow, commit, `${ITEM}/frame`))]);
    const said = byGit(shallow, before);
    expect(await at(before)).toEqual([null, await said.fileReadAt(PLAN), null, await said.filesAt(`${ITEM}/frame`)]);
    expect(await fileAt(shallow, commitOf(shallow, "HEAD"), PLAN)).toBe("The second plan.\n");
    git(shallow, "fetch", "--quiet", "--unshallow");
    expect(await at(before)).toEqual(["The first plan.\n", "The first plan.\n", "The first plan.\n", [PLAN]]);
    const later = committed(repo, { [PLAN]: "The third plan.\n" });
    expect(await fileAt(shallow, later, PLAN)).toBeNull();
    git(shallow, "fetch", "--quiet");
    expect(await fileAt(shallow, later, PLAN)).toBe("The third plan.\n");
  });

  it("is told of a folder that does not answer at the limit of a git, also where what it holds is kept", async () => {
    const { repo } = repository();
    const commit = committed(repo, { [PLAN]: "The plan.\n" });
    expect(await fileAt(repo, commit, PLAN)).toBe("The plan.\n");
    silent.folder = repo;
    setGitLimit(100);
    expect([await fileAt(repo, commit, PLAN), await gave(fileReadAt(repo, commit, PLAN))]).toEqual([null, { threw: "git ls-tree did not end in 0.1 seconds and was ended" }]);
    setGitLimit();
    const reading = gave(filesAt(repo, commit, ITEM));
    await until(() => (namesUnderWay().includes("git ls-tree") ? true : undefined), "the read of the folder");
    endReads();
    expect(await reading).toEqual({ threw: "git ls-tree was ended as Owlery's daemon closed" });
    expect(namesUnderWay()).toEqual([]);
  });
});

describe("readers of one commit at once", () => {
  it("share one git for its list and one for each text, and each has its own answer (S5)", async () => {
    const { repo } = repository();
    const commit = committed(repo, { [PLAN]: "The plan.\n", "agentory/config.json": "{}\n" });
    let given: unknown;
    const reads = await readsIn(async () => (given = await Promise.all([fileAt(repo, commit, PLAN), fileReadAt(repo, commit, PLAN), blobAt(repo, commit, "agentory/config.json"), fileAt(repo, commit, "agentory/none"), filesAt(repo, commit, ITEM)])));
    expect(given).toEqual(["The plan.\n", "The plan.\n", "{}\n", null, [`${ITEM}/frame`]]);
    expect(reads.sort()).toEqual(["cat-file", "cat-file", "ls-tree"]);
  });

  it("each run their own command where the git they share fails, and none of it is kept (S5)", async () => {
    const { repo, base } = repository();
    const commit = committed(repo, { [PLAN]: "The plan.\n" });
    const { broken, calls } = refusing(base, "ls-tree");
    const words = { threw: "the drive is gone" };
    expect(await Promise.all([fileAt(repo, commit, PLAN), gave(fileReadAt(repo, commit, PLAN)), gave(filesAt(repo, commit, ITEM)), blobAt(repo, commit, PLAN)])).toEqual(["The plan.\n", words, words, "The plan.\n"]);
    // The list the four share, and the command of the two whose own is a list too.
    expect(calls()).toBe(3);
    rmSync(broken);
    expect(await fileReadAt(repo, commit, PLAN)).toBe("The plan.\n");
  });

  it("wait for no git that another reader started a while before, so one that hangs holds nobody who came later, and what the later one read is kept", async () => {
    const { repo, base } = repository();
    const commit = committed(repo, { [PLAN]: "The plan.\n" });
    // The first list alone hangs: only one `mkdir` of a folder succeeds.
    const { hung } = gitThat(cleanups, base, `[ "$1" = ls-tree ] && mkdir '${join(base, "once")}' 2>/dev/null`, "hang");
    const first = gave(fileReadAt(repo, commit, PLAN));
    await until(() => (hung().length === 1 ? true : undefined), "the first reader's git");
    const now = performance.now.bind(performance);
    vi.spyOn(performance, "now").mockImplementation(() => now() + 3_000);
    expect(await fileReadAt(repo, commit, PLAN)).toBe("The plan.\n");
    endReads();
    expect(await first).toEqual({ threw: "git ls-tree was ended as Owlery's daemon closed" });
    closeEnded();
    expect(await readsIn(() => fileReadAt(repo, commit, PLAN))).toEqual([]);
  });
});

describe("a folder that goes", () => {
  it("fails as git does while nothing stands at its path, and one made there again is read as the repository it is now", async () => {
    const { repo, base } = repository();
    const commit = committed(repo, { [PLAN]: "The plan.\n" });
    const linked = join(base, "linked");
    git(repo, "worktree", "add", "--quiet", "--detach", linked, commit);
    const at = (): Promise<unknown> => Promise.all([fileAt(linked, commit, PLAN), gave(fileReadAt(linked, commit, PLAN)), gave(filesAt(linked, commit, ITEM))]);
    const whole = ["The plan.\n", "The plan.\n", [`${ITEM}/frame`]];
    expect(await at()).toEqual(whole);
    renameSync(linked, `${linked}.away`);
    expect(await at()).toEqual([null, { threw: expect.stringContaining("ENOENT") }, { threw: expect.stringContaining("ENOENT") }]);
    // Another repository at the path, which does not hold the commit until it fetches it.
    git(base, "init", "--quiet", linked);
    const said = byGit(linked, commit);
    expect(await at()).toEqual([null, await said.fileReadAt(PLAN), await said.filesAt(ITEM)]);
    git(linked, "fetch", "--quiet", repo, "HEAD");
    expect(await at()).toEqual(whole);
    rmSync(linked, { recursive: true });
    renameSync(`${linked}.away`, linked);
    expect(await at()).toEqual(whole);
    // The worktree's file that names its repository is written over in its place, and names none.
    writeFileSync(join(linked, ".git"), "gitdir: /nonexistent/owlery-gitdir\n");
    expect(await at()).toEqual([null, await byGit(linked, commit).fileReadAt(PLAN), await byGit(linked, commit).filesAt(ITEM)]);
  });
});

describe("what is kept", () => {
  it("holds 8 MB in all: the text asked for longest ago is read from git again, and one longer than the bound is given and takes nobody's place (S6)", async () => {
    const { repo } = repository();
    const part = (letter: string): string => letter.repeat(3 * 1024 * 1024);
    const commit = committed(repo, { ...Object.fromEntries(["a", "b", "c"].map((letter) => [`agentory/${letter}`, part(letter)])), "agentory/large": "x".repeat(KEPT_BYTES) });
    const read = async (name: string): Promise<string[]> => readsIn(async () => expect((await fileAt(repo, commit, `agentory/${name}`)) === (name === "large" ? "x".repeat(KEPT_BYTES) : part(name))).toBe(true));
    expect(KEPT_BYTES).toBe(8 * 1024 * 1024);
    expect([await read("a"), await read("b")]).toEqual([["ls-tree", "cat-file"], ["cat-file"]]);
    expect([await read("large"), await read("large"), await read("b"), await read("a")]).toEqual([["cat-file"], ["cat-file"], [], []]);
    // `b` was asked for longest ago, so it leaves for `c`, and the commit's list, asked for at each read, stays.
    expect([await read("c"), await read("a"), await read("c"), await read("b")]).toEqual([["cat-file"], [], [], ["cat-file"]]);
  });

  it("counts each text with its key, two bytes for a character where the text is not all ASCII, and lets go of as many as a new one needs (S6)", () => {
    const kept = new KeptTexts(10_000);
    expect([kept.keep("one", "x".repeat(1_000)), kept.bytes]).toEqual([true, 1_203]);
    expect([kept.keep("two", "\ud55c".repeat(1_000)), kept.bytes]).toEqual([true, 3_406]);
    // A text kept again under its key is counted once.
    expect([kept.keep("two", "x".repeat(1_000)), kept.bytes]).toEqual([true, 2_406]);
    expect([kept.keep("over", "x".repeat(10_000)), kept.bytes]).toEqual([false, 2_406]);
    expect(kept.get("one")).toBe("x".repeat(1_000));
    expect([kept.keep("three", "x".repeat(8_000)), kept.get("two"), kept.get("one")?.length, kept.bytes]).toEqual([true, undefined, 1_000, 9_408]);
    expect([kept.keep("four", "x".repeat(9_700)), kept.get("one"), kept.get("three"), kept.bytes]).toEqual([true, undefined, undefined, 9_904]);
  });

  it("does not hold the list of a commit whose list alone is longer than the bound, whose files git then gives one by one (S6)", async () => {
    const { repo } = repository();
    const blob = spawnSync("git", ["hash-object", "-w", "--stdin"], { cwd: repo, encoding: "utf8", input: "A text.\n" }).stdout.trim();
    const long = "n".repeat(200);
    const names = Array.from({ length: 34_000 }, (_, at) => `agentory/${long}-${String(at)}`);
    spawnSync("git", ["update-index", "-z", "--index-info"], { cwd: repo, input: names.map((name) => `100644 ${blob}\t${name}\0`).join("") });
    git(repo, "commit", "--quiet", "-m", "chore: many files");
    const commit = commitOf(repo, "HEAD");
    const small = committed(repo, {});
    git(repo, "reset", "--quiet", "--hard", `${commit}~1`);
    const other = committed(repo, { "agentory/a": "A text.\n" });
    expect(small).not.toBe(other);
    expect(await readsIn(() => fileAt(repo, other, "agentory/a"))).toEqual(["ls-tree", "cat-file"]);
    expect(await fileAt(repo, commit, names[7]!)).toBe("A text.\n");
    expect(await readsIn(() => fileAt(repo, commit, names[8]!))).toEqual(["show"]);
    expect(await readsIn(() => fileAt(repo, other, "agentory/a"))).toEqual([]);
  });
});
