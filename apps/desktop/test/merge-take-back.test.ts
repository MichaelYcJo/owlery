// layer: process
// The take-back of a merge of the base that Owlery began, and the copy of what
// was written in it that is kept first (`src/daemon/merge-take-back.ts`,
// `src/daemon/taken-back-copies.ts`, #1875), on real git in a linked worktree,
// as a work item's is. Each case of a state git refuses the take-back in asks
// `git merge --abort` first and sees it refuse, so the case fails against a
// take-back of that command alone. How the chain's callers word a take-back
// stands in `merge-pass-stages.test.ts` and `take-base.test.ts`, and what the
// chain does after one in `daemon-merge-pass-left.test.ts`.
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, readlinkSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { takeMergeBack, takenBackSays } from "../src/daemon/merge-take-back";
import { mergeBase, takeBackHanded } from "../src/daemon/take-base";
import { dropCopies, keepCopy, keptTexts, setCopiesAside, takenBackFolder } from "../src/daemon/taken-back-copies";
import { type Cleanups, TRAILER, commitAll, head, status, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

/** What a case does each time a copy was made, before the take-back goes on. */
const afterCopy = vi.hoisted(() => ({ does: (): void => undefined }));
vi.mock("../src/daemon/taken-back-copies", async (original) => {
  const real = await original<typeof import("../src/daemon/taken-back-copies")>();
  return { ...real, keepCopy: async (...given: Parameters<typeof real.keepCopy>) => { const copy = await real.keepCopy(...given); afterCopy.does(); return copy; } };
});

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A name with a space, a newline and letters outside ASCII, which each command that takes or prints a path must carry whole. */
const ODD = "docs/두 줄\n이름 é.txt";

/**
 * A repository whose branch `work` stands in the linked worktree `worktree`,
 * and whose `main` conflicts with it at `c.txt` and `ODD`, and, with nothing
 * in conflict, changed `m.txt`, `d/m.txt` and `link`, deleted `gone.txt`,
 * moved `moved.txt` to `renamed.txt`, renamed `Case.txt` to `case.txt`, and
 * added `added.txt` and `new/added.txt`. `k.txt`, `d/k.txt` and `run.sh` are
 * the same on both. `*.log` is ignored. `run` is a daemon's run folder.
 */
const mergeWorld = world(() => {
  const { base, repo, root } = temporaryRepository();
  const worktree = join(root, "work");
  const run = join(base, "run");
  mkdirSync(run);
  for (const path of ["c.txt", ODD, "m.txt", "d/m.txt", "d/k.txt", "k.txt", "gone.txt", "moved.txt", "Case.txt"]) write(repo, path, `${path} at first\n`);
  write(repo, "run.sh", "#!/bin/sh\n");
  write(repo, ".gitignore", "*.log\n");
  symlinkSync("k.txt", join(repo, "link"));
  commitAll(repo, "feat: begin");
  git(repo, "worktree", "add", "--quiet", "-b", "work", worktree);
  for (const path of ["c.txt", ODD]) write(worktree, path, "the branch's\n");
  const before = commitAll(worktree, "feat: the branch's");
  for (const path of ["c.txt", ODD, "m.txt", "d/m.txt", "added.txt", "new/added.txt"]) write(repo, path, "the base's\n");
  rmSync(join(repo, "link"));
  symlinkSync("d/k.txt", join(repo, "link"));
  rmSync(join(repo, "gone.txt"));
  git(repo, "mv", "moved.txt", "renamed.txt");
  git(repo, "mv", "Case.txt", "case.txt");
  const commit = commitAll(repo, "feat: the base's");
  return { base, repo, worktree, run, before, commit };
});

/** A copy of the world with the merge under way in its worktree, as the chain leaves one, and the work item's folder of copies. `first` acts before the merge. */
async function merging(first: (worktree: string) => void = () => undefined) {
  const copy = await mergeWorld.copy(cleanups);
  first(copy.worktree);
  expect(await mergeBase(copy.worktree, "work", { name: "main", commit: copy.commit }, [TRAILER], {}, "leaves")).toBe(copy.before);
  const kept = takenBackFolder(copy.run, 7);
  if (kept === null) throw new Error("the run folder gives a folder of copies");
  return { ...copy, kept };
}

/** Each file and link under a folder, by its path from it: a file's text, and a link's target after an arrow. */
function held(folder: string, under = ""): Record<string, string> {
  if (!existsSync(join(folder, under))) return {};
  return Object.fromEntries(readdirSync(join(folder, under), { withFileTypes: true }).flatMap((entry): [string, string][] => {
    const path = join(under, entry.name);
    if (entry.isDirectory()) return Object.entries(held(folder, path));
    return [[path, entry.isSymbolicLink() ? `-> ${readlinkSync(join(folder, path))}` : readFileSync(join(folder, path), "utf8")]];
  }));
}

const underWay = (worktree: string): boolean => existsSync(resolve(worktree, git(worktree, "rev-parse", "--git-path", "MERGE_HEAD").trim()));
const lockOf = (worktree: string): string => resolve(worktree, git(worktree, "rev-parse", "--git-path", "index.lock").trim());
/** What the index holds and what the worktree does, by which a case sees that nothing changed. */
const stands = (worktree: string): unknown => [git(worktree, "ls-files", "--stage"), held(worktree)];
const add = (worktree: string, ...paths: string[]): string => git(worktree, "add", "--force", "--", ...paths);
/** Has the repository ignore a path, by a file of its own git folder. */
const ignores = (worktree: string, path: string): void => writeFileSync(resolve(worktree, git(worktree, "rev-parse", "--git-path", "info/exclude").trim()), `${path}\n`);
/** Whether git refuses to take the merge back by itself, with nothing changed. */
function refuses(worktree: string): boolean {
  // The refresh exits with 1 where a file is edited, as one is in most states.
  spawnSync("git", ["update-index", "-q", "--refresh"], { cwd: worktree });
  return spawnSync("git", ["merge", "--abort"], { cwd: worktree }).status === 128;
}

/** One state of a merge under way: what is done in the worktree, and what the copy then holds. */
interface State {
  state: string;
  does: (worktree: string) => void;
  files?: Record<string, string>;
  staged?: Record<string, string>;
}

/** The states git refuses the take-back in (A1, A2). */
const REFUSED: State[] = [
  { state: "a resolution edited after it was staged", does: (w) => (write(w, "c.txt", "half\n"), add(w, "c.txt"), write(w, "c.txt", "more\n")), files: { "c.txt": "more\n" }, staged: { "c.txt": "half\n" } },
  { state: "the same at a name with a space, a newline and letters outside ASCII", does: (w) => (write(w, ODD, "half\n"), add(w, ODD), write(w, ODD, "more\n")), files: { [ODD]: "more\n" }, staged: { [ODD]: "half\n" } },
  { state: "a file git merged by itself edited", does: (w) => write(w, "m.txt", "edited\n"), files: { "m.txt": "edited\n" } },
  { state: "a file git merged by itself given another mode, which is no text", does: (w) => chmodSync(join(w, "m.txt"), 0o755) },
  { state: "a file git merged by itself replaced by a folder, an ignored file in it among them", does: (w) => (rmSync(join(w, "m.txt")), write(w, "m.txt/a b.txt", "in it\n"), write(w, "m.txt/deep/x.log", "ignored\n")), files: { "m.txt/a b.txt": "in it\n", "m.txt/deep/x.log": "ignored\n" } },
  { state: "a file the base renamed by the case of a letter alone edited, once", does: (w) => write(w, "case.txt", "edited\n"), files: { "case.txt": "edited\n" } },
  { state: "a file the base added edited", does: (w) => write(w, "added.txt", "edited\n"), files: { "added.txt": "edited\n" } },
  { state: "a link git merged by itself replaced by a file that holds the link's target", does: (w) => (rmSync(join(w, "link")), write(w, "link", "d/k.txt")), files: { link: "d/k.txt" } },
  { state: "a file staged as the head holds it but for its mode, and then edited", does: (w) => (git(w, "checkout", "HEAD", "--", "m.txt"), chmodSync(join(w, "m.txt"), 0o755), add(w, "m.txt"), write(w, "m.txt", "edited\n")), files: { "m.txt": "edited\n" } },
  { state: "an ignored file at a path the base deleted, beside an edited one", does: (w) => (ignores(w, "gone.txt"), write(w, "gone.txt", "again\n"), write(w, "m.txt", "edited\n")), files: { "gone.txt": "again\n", "m.txt": "edited\n" } },
  { state: "a line ending the repository's settings refuse to stage", does: (w) => (git(w, "config", "core.autocrlf", "input"), git(w, "config", "core.safecrlf", "true"), write(w, "m.txt", "edited\r\n")), files: { "m.txt": "edited\r\n" } },
  { state: "a folder replaced by a file", does: (w) => (rmSync(join(w, "d"), { recursive: true }), write(w, "d", "a file now\n")), files: { d: "a file now\n" } },
  { state: "a path taken out of the index and written again", does: (w) => (git(w, "rm", "--quiet", "--force", "c.txt"), write(w, "c.txt", "again\n")), files: { "c.txt": "again\n" } },
  { state: "a path the base deleted written again", does: (w) => write(w, "gone.txt", "again\n"), files: { "gone.txt": "again\n" } },
  { state: "a new file staged and edited", does: (w) => (write(w, "mine.txt", "half\n"), add(w, "mine.txt"), write(w, "mine.txt", "more\n")), files: { "mine.txt": "more\n" }, staged: { "mine.txt": "half\n" } },
  { state: "a new file added with intent to add", does: (w) => (write(w, "mine.txt", "mine\n"), git(w, "add", "--intent-to-add", "mine.txt")), files: { "mine.txt": "mine\n" } },
  { state: "an ignored file staged and edited", does: (w) => (write(w, "x.log", "half\n"), add(w, "x.log"), write(w, "x.log", "more\n")), files: { "x.log": "more\n" }, staged: { "x.log": "half\n" } },
  { state: "a staged link pointed elsewhere, outside the worktree", does: (w) => (symlinkSync("k.txt", join(w, "mine")), add(w, "mine"), rmSync(join(w, "mine")), symlinkSync("../../run", join(w, "mine"))), files: { mine: "-> ../../run" }, staged: { mine: "-> k.txt" } },
  { state: "a path in conflict outside the sparse checkout, edited after it was staged", does: (w) => (git(w, "sparse-checkout", "set", "d"), write(w, ODD, "half\n"), git(w, "add", "--sparse", "--", ODD), write(w, ODD, "more\n")), files: { [ODD]: "more\n" }, staged: { [ODD]: "half\n" } },
  { state: "a staged move edited", does: (w) => (git(w, "mv", "k.txt", "k2.txt"), write(w, "k2.txt", "edited\n")), files: { "k2.txt": "edited\n" }, staged: { "k2.txt": "k.txt at first\n" } },
];

/** The states git takes the merge back in, dropping the text without a word (A3, A4), and those whose text only the index held. */
const DROPPED: State[] = [
  { state: "a resolution written and not staged", does: (w) => write(w, "c.txt", "resolved\n"), files: { "c.txt": "resolved\n" } },
  { state: "a resolution staged", does: (w) => (write(w, "c.txt", "resolved\n"), add(w, "c.txt")), files: { "c.txt": "resolved\n" } },
  { state: "a new file staged", does: (w) => (write(w, "mine.sh", "mine\n"), add(w, "mine.sh")), files: { "mine.sh": "mine\n" } },
  { state: "a file staged and then deleted", does: (w) => (write(w, "m.txt", "staged\n"), add(w, "m.txt"), rmSync(join(w, "m.txt"))), staged: { "m.txt": "staged\n" } },
  { state: "a file staged whose line ending the repository's settings change", does: (w) => (git(w, "config", "core.autocrlf", "input"), write(w, "m.txt", "edited\r\n"), add(w, "m.txt")), files: { "m.txt": "edited\r\n" }, staged: { "m.txt": "edited\n" } },
  { state: "an ignored file at a path the base deleted", does: (w) => (ignores(w, "gone.txt"), write(w, "gone.txt", "again\n")), files: { "gone.txt": "again\n" } },
];

describe("the take-back of a merge under way, and the copy of what was written in it (#1875)", () => {
  it.each(REFUSED)("takes back a merge git refuses to over $state, and keeps the text (A1, A2)", async ({ does, files = {}, staged = {} }) => {
    const { worktree, before, kept } = await merging();
    does(worktree);
    expect(refuses(worktree)).toBe(true);
    const back = await takeMergeBack(worktree, kept);
    const folder = join(kept, "1");
    const paths = [...new Set([...Object.keys(files), ...Object.keys(staged)])].sort();
    expect(back).toEqual({ failed: null, copies: paths.length === 0 ? [] : [{ folder, paths }] });
    expect([held(join(folder, "files")), held(join(folder, "staged"))]).toEqual([files, staged]);
    expect([underWay(worktree), head(worktree), status(worktree)]).toEqual([false, before, []]);
  });

  it.each(DROPPED)("keeps the text git would drop without a word for $state (A3)", async ({ does, files = {}, staged = {} }) => {
    const { worktree, before, kept } = await merging();
    does(worktree);
    const { failed, copies: [copy] } = await takeMergeBack(worktree, kept);
    expect([failed, held(join(copy?.folder ?? "", "files")), held(join(copy?.folder ?? "", "staged"))]).toEqual([null, files, staged]);
    expect([underWay(worktree), head(worktree)]).toEqual([false, before]);
  });

  it("keeps a change no commit held before the merge where the pass staged it, and leaves it in the worktree where it did not (A4)", async () => {
    const earlier = (w: string): void => write(w, "k.txt", "before the merge\n");
    const left = await merging(earlier);
    expect(await takeMergeBack(left.worktree, left.kept)).toEqual({ failed: null, copies: [] });
    expect([status(left.worktree), readFileSync(join(left.worktree, "k.txt"), "utf8")]).toEqual([[" M k.txt"], "before the merge\n"]);
    const all = await merging(earlier);
    git(all.worktree, "add", "--all");
    const { copies: [copy] } = await takeMergeBack(all.worktree, all.kept);
    expect([held(join(copy?.folder ?? "", "files"))["k.txt"], status(all.worktree)]).toEqual(["before the merge\n", []]);
  });

  it("makes no copy where only what git wrote stands, with a side of a conflict taken as the head holds it and an untracked file left where it stood (A5)", async () => {
    const { worktree, run, kept } = await merging();
    git(worktree, "checkout", "--ours", "--", "c.txt");
    write(worktree, "mine.txt", "untracked\n");
    const back = await takeMergeBack(worktree, kept);
    expect([back, takenBackSays(back)]).toEqual([{ failed: null, copies: [] }, "took it back"]);
    expect([existsSync(join(run, "taken-back")), underWay(worktree), status(worktree)]).toEqual([false, false, ["?? mine.txt"]]);
  });

  it("reads a file as git's own where a filter of the repository gives it other bytes than its object's, and keeps what a filter would drop (A5)", async () => {
    const { worktree, kept } = await merging((w) => {
      git(w, "config", "filter.shout.smudge", "tr a-z A-Z");
      git(w, "config", "filter.shout.clean", "grep -v secret | tr A-Z a-z");
      write(w, "../../project/.git/info/attributes", "m.txt filter=shout\nadded.txt filter=shout\n");
    });
    expect(readFileSync(join(worktree, "m.txt"), "utf8")).toBe("THE BASE'S\n");
    // Git reads the file as unchanged, since the filter takes the line out of what it compares.
    writeFileSync(join(worktree, "added.txt"), "THE BASE'S\nsecret\n");
    const { failed, copies: [copy] } = await takeMergeBack(worktree, kept);
    expect([failed, copy?.paths]).toEqual([null, ["added.txt"]]);
    expect(held(join(copy?.folder ?? "", "files"))).toEqual({ "added.txt": "THE BASE'S\nsecret\n" });
  });

  it("reads nothing through a link that took a folder's place, and leaves what it points at as it stood", async () => {
    const { worktree, base, kept } = await merging();
    const outside = join(base, "outside");
    write(outside, "m.txt", "the person's\n");
    rmSync(join(worktree, "d"), { recursive: true });
    symlinkSync(outside, join(worktree, "d"));
    const { failed, copies: [copy] } = await takeMergeBack(worktree, kept);
    expect([failed, held(join(copy?.folder ?? "", "files")), held(outside), status(worktree)]).toEqual([null, { d: `-> ${outside}` }, { "m.txt": "the person's\n" }, []]);
  });

  it.each([
    { state: "git keeps no record of its merge", does: (w: string) => rmSync(resolve(w, git(w, "rev-parse", "--git-path", "AUTO_MERGE").trim())) },
    // `git stash apply` merges, and writes the tree it made, the staged resolution in it, over the record.
    { state: "another act of git that merged took the record's place", does: (w: string) => git(w, "stash", "apply", "--quiet") },
  ])("copies every standing file at the merge's paths where $state", async ({ does }) => {
    const { worktree, kept } = await merging((w) => (write(w, "run.sh", "stashed\n"), git(w, "stash", "--quiet")));
    write(worktree, "c.txt", "resolved\n");
    add(worktree, "c.txt", ODD);
    does(worktree);
    const { failed, copies: [copy] } = await takeMergeBack(worktree, kept);
    // One disk reads the two cases of a name as one file, and another as two.
    expect([failed, copy?.paths.filter((path) => path.toLowerCase() !== "case.txt")]).toEqual([null, ["added.txt", "c.txt", "d/m.txt", ODD, "link", "m.txt", "new/added.txt", "renamed.txt"]]);
    expect(held(join(copy?.folder ?? "", "files"))["c.txt"]).toBe("resolved\n");
  });

  it("reads each path as itself and no pattern, so an unstaged edit of a file the merge did not change stays in the worktree", async () => {
    const { worktree, kept } = await merging();
    write(worktree, "*.txt", "half\n");
    git(worktree, "--literal-pathspecs", "add", "--", "*.txt");
    write(worktree, "*.txt", "more\n");
    write(worktree, "k.txt", "the person's\n");
    expect((await takeMergeBack(worktree, kept)).copies[0]?.paths).toEqual(["*.txt"]);
    expect([readFileSync(join(worktree, "k.txt"), "utf8"), status(worktree)]).toEqual(["the person's\n", [" M k.txt"]]);
  });

  it("leaves a submodule the base added, and one the pass staged, as it stands, with what was written in it", async () => {
    const made = await mergeWorld.copy(cleanups);
    git(made.repo, "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", made.repo, "sub");
    const commit = commitAll(made.repo, "feat: a submodule");
    await mergeBase(made.worktree, "work", { name: "main", commit }, [TRAILER], {}, "leaves");
    git(made.worktree, "clone", "--quiet", made.repo, "sub");
    write(made.worktree, "sub/mine.txt", "mine\n");
    git(made.worktree, "clone", "--quiet", made.repo, "own");
    git(made.worktree, "-c", "advice.addEmbeddedRepo=false", "add", "own");
    write(made.worktree, "own/mine.txt", "mine\n");
    expect(await takeMergeBack(made.worktree, join(made.run, "kept"))).toEqual({ failed: null, copies: [] });
    for (const folder of ["sub", "own"]) expect(readFileSync(join(made.worktree, folder, "mine.txt"), "utf8")).toBe("mine\n");
  });

  it("keeps a file with its mode, in folders only the person's user can read, under the first number free, and names each path once in the sentence (H1, H2)", async () => {
    const { worktree, run, kept } = await merging();
    write(worktree, "c.txt", "half\n");
    write(worktree, ODD, "resolved\n");
    chmodSync(join(worktree, "c.txt"), 0o755);
    add(worktree, "c.txt");
    write(worktree, "c.txt", "more\n");
    mkdirSync(join(kept, "1"), { recursive: true });
    mkdirSync(join(kept, "3"));
    const back = await takeMergeBack(worktree, kept);
    const folder = join(kept, "2");
    expect(takenBackSays(back)).toBe(`took it back and keeps for the person a copy of what was written in it, at \`c.txt\` and \`"docs/두 줄\\n이름 é.txt"\`, in \`${folder}\``);
    expect([statSync(join(folder, "files/c.txt")).mode & 0o777, statSync(join(folder, "staged/c.txt")).mode & 0o100, statSync(folder).mode & 0o777]).toEqual([0o755, 0o100, 0o700]);
    const fresh = await merging();
    write(fresh.worktree, "c.txt", "resolved\n");
    await takeMergeBack(fresh.worktree, fresh.kept);
    expect(["taken-back", "taken-back/7", "taken-back/7/1"].map((path) => statSync(join(fresh.run, path)).mode & 0o777)).toEqual([0o700, 0o700, 0o700]);
    expect(run).not.toBe(fresh.run);
  });
});

/** Has the next `git merge --abort` do `script` before git runs it: a git first on the PATH, which does it once and hands everything on. */
function beforeAbort(base: string, script: string): void {
  const bin = join(base, "bin");
  const path = process.env.PATH ?? "";
  mkdirSync(bin);
  standIn(join(bin, "git"), `if [ "$1 $2" = "merge --abort" ] && mkdir '${join(bin, "once")}' 2>/dev/null; then ${script}; fi\nPATH='${path}' exec git "$@"`);
  process.env.PATH = `${bin}:${path}`;
  cleanups.push(() => void (process.env.PATH = path));
}
/** Has `script`, a text of the shell whose git is the real one, run in the worktree after each git that wrote its index, until the answer is called or the case ends: a git first on the PATH, which hands everything on. */
function afterIndexWrite(base: string, worktree: string, script: string): () => void {
  const bin = join(base, "index-bin");
  const path = process.env.PATH ?? "";
  const index = resolve(worktree, git(worktree, "rev-parse", "--git-path", "index").trim());
  mkdirSync(bin);
  const written = `stat -f '%i %m' '${index}' 2>/dev/null || stat -c '%i %Y' '${index}'`;
  standIn(join(bin, "git"), `export PATH='${path}'\nwrote() {\n${script}\n}\nbefore=$(${written})\ngit "$@"\ncode=$?\n[ "$before" = "$(${written})" ] || (cd '${worktree}' && wrote)\nexit $code`);
  process.env.PATH = `${bin}:${path}`;
  const gone = (): void => void (process.env.PATH = path);
  cleanups.push(gone);
  return gone;
}
/** The text of a path in each copy, in the order they were made. */
const textsAt = (copies: readonly { folder: string }[], folder: string, path: string): (string | undefined)[] => copies.map((copy) => held(join(copy.folder, folder))[path]);

describe("a text written while the take-back runs (#1875)", () => {
  // The writer acts in the window: once the first copy stands, and nothing was staged or taken back yet.
  it.each([
    { state: "a path in conflict", path: "c.txt" },
    { state: "a file git merged by itself", path: "m.txt" },
  ])("keeps a save of $state made while the first text was copied in a further copy, and takes the merge back", async ({ path }) => {
    const { worktree, before, kept } = await merging();
    write(worktree, path, "first\n");
    afterCopy.does = () => (write(worktree, path, "saved\n"), (afterCopy.does = () => undefined));
    const back = await takeMergeBack(worktree, kept);
    expect(back).toEqual({ failed: null, copies: [1, 2].map((n) => ({ folder: join(kept, String(n)), paths: [path] })) });
    expect([textsAt(back.copies, "files", path), underWay(worktree), head(worktree), status(worktree)]).toEqual([["first\n", "saved\n"], false, before, []]);
    expect(takenBackSays(back)).toBe(`took it back and keeps for the person a copy of what was written in it, at \`${path}\`, in \`${join(kept, "1")}\`, and a later copy, at \`${path}\`, in \`${join(kept, "2")}\``);
  });

  it("keeps a text another git staged, and the edit after it, while the first text was copied", async () => {
    const { worktree, kept } = await merging();
    write(worktree, "c.txt", "first\n");
    afterCopy.does = () => (write(worktree, "c.txt", "staged\n"), add(worktree, "c.txt"), write(worktree, "c.txt", "saved\n"), (afterCopy.does = () => undefined));
    const { failed, copies } = await takeMergeBack(worktree, kept);
    expect([failed, textsAt(copies, "files", "c.txt"), textsAt(copies, "staged", "c.txt")]).toEqual([null, ["first\n", "saved\n"], [undefined, "staged\n"]]);
  });

  it("keeps a text another git staged after the take-back staged what stood, which git would drop without a word", async () => {
    const { worktree, base, kept } = await merging();
    // Another git stages once the take-back's own staging is written, and before it reads again.
    afterIndexWrite(base, worktree, `mkdir '${join(base, "once")}' 2>/dev/null || return\nprintf 'staged\\n' > '${join(worktree, "c.txt")}'; git add -- c.txt`);
    const { failed, copies } = await takeMergeBack(worktree, kept);
    expect([failed, textsAt(copies, "files", "c.txt"), underWay(worktree)]).toEqual([null, ["staged\n"], false]);
  });

  it("leaves staged a text at a path in conflict that no copy and no file holds where the tries end", async () => {
    const { worktree, base, kept } = await merging();
    const count = join(base, "count");
    writeFileSync(count, "0\n");
    // At each change of the index that leaves nothing in conflict, another git stages the next number, and the file is then saved with the same text again.
    const writesNoMore = afterIndexWrite(base, worktree, `! git ls-files --unmerged | grep -q . || return\nread n < '${count}'; echo $((n + 1)) > '${count}'; cp '${count}' '${join(worktree, "c.txt")}'; git add -- c.txt; echo saved > '${join(worktree, "c.txt")}'`);
    const back = await takeMergeBack(worktree, kept);
    writesNoMore();
    const last = readFileSync(count, "utf8");
    expect([back.failed, git(worktree, "show", ":c.txt"), textsAt(back.copies, "staged", "c.txt").includes(last)]).toEqual(["something went on writing in it, at `c.txt`", last, false]);
    expect(git(worktree, "diff", "--name-only", "--diff-filter=U", "-z")).toBe(`${ODD}\0`);
  });

  // The writer acts in the window: past the last read, just before git runs the abort.
  it.each([
    { state: "a path in conflict nobody wrote at", path: "c.txt", does: () => undefined },
    { state: "a path in conflict that was deleted", path: "c.txt", does: (w: string) => rmSync(join(w, "c.txt")) },
    { state: "a file git merged by itself", path: "m.txt", does: () => undefined },
  ])("has git refuse over a save of $state made after the last read, and keeps it at the next try", async ({ path, does }) => {
    const { worktree, base, before, kept } = await merging();
    does(worktree);
    beforeAbort(base, `printf 'saved\\n' > '${join(worktree, path)}'`);
    const { failed, copies } = await takeMergeBack(worktree, kept);
    expect([failed, textsAt(copies, "files", path), underWay(worktree), head(worktree), status(worktree)]).toEqual([null, ["saved\n"], false, before, []]);
  });

  it("leaves the merge under way and says so where something writes at every try, with the last text where it was written, the paths in conflict marked so, and no staged text lost", async () => {
    const { worktree, base, kept } = await merging();
    write(worktree, "m.txt", "0\n");
    // Each change of the index has the file saved with the next number.
    const writesNoMore = afterIndexWrite(base, worktree, `read n < '${join(worktree, "m.txt")}'; echo $((n + 1)) > '${join(worktree, "m.txt")}'`);
    const back = await takeMergeBack(worktree, kept);
    writesNoMore();
    expect([back.failed, underWay(worktree)]).toEqual(["something went on writing in it, at `m.txt`", true]);
    const standing = Number(readFileSync(join(worktree, "m.txt"), "utf8"));
    const copied = textsAt(back.copies, "files", "m.txt").map(Number);
    expect([standing > Math.max(...copied), copied.length > 1, copied]).toEqual([true, true, copied.map((_, at) => at)]);
    expect(git(worktree, "diff", "--name-only", "--diff-filter=U", "-z").split("\0").filter(Boolean)).toEqual(["c.txt", ODD]);
  });
});

describe("a take-back that fails (#1875's A6, A12)", () => {
  it("marks the paths in conflict so again where git cannot take the merge back, so that no commit takes git's marks as resolved", async () => {
    const { worktree, kept } = await merging();
    const before = stands(worktree);
    chmodSync(join(worktree, "d"), 0o500);
    const back = await takeMergeBack(worktree, kept);
    chmodSync(join(worktree, "d"), 0o700);
    expect([back.failed?.includes("d/m.txt"), back.copies, git(worktree, "ls-files", "--unmerged") === "", underWay(worktree)]).toEqual([true, [], false, true]);
    expect((stands(worktree) as unknown[])[0]).toEqual((before as unknown[])[0]);
  });

  it("changes nothing where the copy cannot be made, says why, and leaves no part of a copy", async () => {
    const { worktree, run, kept } = await merging();
    write(worktree, "c.txt", "resolved\n");
    write(worktree, "m.txt", "edited\n");
    const before = stands(worktree);
    const said = "no copy of what was written in it could be kept, so nothing was changed: ";
    expect(await takeMergeBack(worktree, takenBackFolder(undefined, 7))).toEqual({ failed: `${said}the daemon keeps no run folder`, copies: [] });
    chmodSync(run, 0o500);
    expect(await takeMergeBack(worktree, kept)).toMatchObject({ failed: expect.stringMatching(new RegExp(`^${said}EACCES`, "u")) as string, copies: [] });
    chmodSync(run, 0o700);
    // The copy fails half made, at the second of its files.
    chmodSync(join(worktree, "m.txt"), 0o000);
    const half = await takeMergeBack(worktree, kept);
    chmodSync(join(worktree, "m.txt"), 0o644);
    expect([half.failed?.startsWith(`${said}EACCES`), half.copies, readdirSync(kept)]).toEqual([true, [], []]);
    expect([stands(worktree), underWay(worktree)]).toEqual([before, true]);
  });

  it("makes no copy rather than write one text over another at one path", async () => {
    const { worktree, kept } = await merging();
    const file = { path: "m.txt", link: false };
    const staged = { path: "m.txt", mode: "100644", object: "", bytes: Buffer.from("staged\n") };
    await expect(keepCopy(kept, worktree, { files: [file, file], staged: [] })).rejects.toThrow("EEXIST");
    await expect(keepCopy(kept, worktree, { files: [], staged: [staged, staged] })).rejects.toThrow("EEXIST");
    expect(readdirSync(kept)).toEqual([]);
  });

  it("takes a merge with nothing written back for a daemon with no run folder", async () => {
    const { worktree } = await merging();
    expect(await takeMergeBack(worktree, null)).toEqual({ failed: null, copies: [] });
    expect(underWay(worktree)).toBe(false);
  });

  it("changes nothing at a path whose name is no UTF-8, which no copy could be read by", async () => {
    const { worktree, kept } = await merging();
    const object = git(worktree, "rev-parse", "HEAD:k.txt").trim();
    execFileSync("git", ["update-index", "-z", "--index-info"], { cwd: worktree, input: Buffer.concat([Buffer.from(`100644 ${object}\tmine`), Buffer.from([0xff, 0])]) });
    const before = git(worktree, "ls-files", "--stage");
    expect((await takeMergeBack(worktree, kept)).failed).toContain("a path of the merge has a name that is no UTF-8");
    expect([git(worktree, "ls-files", "--stage"), underWay(worktree)]).toEqual([before, true]);
  });

  it("leaves the merge under way with git's words where another git holds the index's lock, and keeps no copy, since nothing it holds was lost", async () => {
    const { worktree, kept } = await merging();
    write(worktree, "c.txt", "half\n");
    add(worktree, "c.txt");
    write(worktree, "c.txt", "more\n");
    const before = stands(worktree);
    writeFileSync(lockOf(worktree), "");
    const back = await takeMergeBack(worktree, kept);
    expect(takenBackSays(back)).toMatch(/^could not take it back: fatal: Unable to create '.*index\.lock': File exists\.$/u);
    expect([readdirSync(kept), stands(worktree), underWay(worktree)]).toEqual([[], before, true]);
    rmSync(lockOf(worktree));
    expect((await takeMergeBack(worktree, kept)).copies[0]?.folder).toBe(join(kept, "1"));
  });

  it("keeps the copy and names it after git's words where git cannot change a file, once a text it holds stands nowhere else", async () => {
    const { worktree, kept } = await merging();
    write(worktree, "c.txt", "half\n");
    add(worktree, "c.txt");
    write(worktree, "c.txt", "more\n");
    chmodSync(join(worktree, "d"), 0o500);
    const back = await takeMergeBack(worktree, kept);
    chmodSync(join(worktree, "d"), 0o700);
    expect([underWay(worktree), back.copies[0]?.folder, takenBackSays(back)]).toEqual([true, join(kept, "1"), `could not take it back: ${back.failed ?? ""} and keeps for the person a copy of what was written in it, at \`c.txt\`, in \`${join(kept, "1")}\``]);
    expect(back.failed).toContain("unable to unlink old 'd/m.txt'");
    expect([held(join(kept, "1", "files")), held(join(kept, "1", "staged"))]).toEqual([{ "c.txt": "more\n" }, { "c.txt": "half\n" }]);
  });

  it("keeps the copy where the index alone lost a text it holds, as where the take-back staged the file over it and git then failed", async () => {
    const { worktree, base, kept } = await merging();
    write(worktree, "c.txt", "half\n");
    add(worktree, "c.txt");
    write(worktree, "c.txt", "more\n");
    // Another git takes the lock once nothing is in conflict, which the take-back's `git add` brings about.
    afterIndexWrite(base, worktree, `git ls-files --unmerged | grep -q . || touch '${lockOf(worktree)}'`);
    const back = await takeMergeBack(worktree, kept);
    expect([back.failed, back.copies, underWay(worktree)]).toEqual([expect.stringContaining("index.lock': File exists."), [{ folder: join(kept, "1"), paths: ["c.txt"] }], true]);
    expect([readFileSync(join(worktree, "c.txt"), "utf8"), git(worktree, "show", ":c.txt"), held(join(kept, "1", "staged"))]).toEqual(["more\n", "more\n", { "c.txt": "half\n" }]);
  });

  it("copies again and takes the merge back at the next try where the daemon before it ended while it copied, or after the copy, whose copy stays (A12)", async () => {
    const { worktree, kept } = await merging();
    write(worktree, "c.txt", "resolved\n");
    mkdirSync(join(kept, "part-cut", "files"), { recursive: true });
    write(join(kept, "1"), "files/c.txt", "resolved\n");
    const back = await takeBackHanded(worktree, "work", "main", [TRAILER], kept);
    expect(back).toEqual({ failed: null, copies: [{ folder: join(kept, "2"), paths: ["c.txt"] }] });
    expect([readdirSync(kept).sort(), underWay(worktree)]).toEqual([["1", "2"], false]);
  });
});

describe("what becomes of the copies kept of a work item (#1875's A11)", () => {
  /** A run folder that keeps copies of the work items 7 and 77, and one of 7 cut while it was made, and a folder outside it. */
  const keeping = () => {
    const { base, remove } = temporaryRepository();
    cleanups.push(remove);
    const run = join(base, "run");
    const outside = join(base, "outside");
    write(outside, "own.txt", "the person's\n");
    const kept = join(run, "taken-back");
    for (const path of ["7/1/files/a.txt", "7/2/staged/b.txt", "7/part-cut/files/a.txt", "77/1/files/a.txt"]) write(kept, path, `${path}\n`);
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => logged.mockRestore());
    return { run, kept, outside, lines: () => logged.mock.calls.map(([line]) => String(line)) };
  };

  it("removes every copy of the work item alone, and follows no link, in a copy or in the place of a folder of its own", () => {
    const { run, kept, outside, lines } = keeping();
    symlinkSync(outside, join(kept, "7/1/files/link"));
    dropCopies(run, 7);
    expect([readdirSync(kept), held(join(kept, "77")), held(outside), lines()]).toEqual([["77"], { "1/files/a.txt": "77/1/files/a.txt\n" }, { "own.txt": "the person's\n" }, []]);
    symlinkSync(outside, join(kept, "8"));
    dropCopies(run, 8);
    rmSync(kept, { recursive: true });
    symlinkSync(outside, kept);
    write(outside, "9/own.txt", "the person's\n");
    dropCopies(run, 9);
    expect([held(outside), lines()]).toEqual([{ "own.txt": "the person's\n", "9/own.txt": "the person's\n" }, [8, 9].map((id) => `the copies kept of texts of work item ${String(id)} were not removed: ${id === 8 ? join(kept, "8") : kept} is no folder, and Owlery follows no link there`)]);
  });

  it("lists each text of the work item's whole copies by its path from the run folder, a link as itself, and none where something else stands in the folder's place", () => {
    const { run, kept, outside } = keeping();
    symlinkSync(outside, join(kept, "7/1/files/link"));
    expect(keptTexts(run, 7)).toEqual(["taken-back/7/1/files/a.txt", "taken-back/7/1/files/link", "taken-back/7/2/staged/b.txt"]);
    write(outside, "1/files/own.txt", "the person's\n");
    symlinkSync(outside, join(kept, "8"));
    expect([keptTexts(run, 8), keptTexts(run, 9), keptTexts(undefined, 7), keptTexts(join(run, "none"), 7)]).toEqual([[], [], [], []]);
  });

  it.each([
    { state: "a copy's folder", closed: "7/2/staged", named: ["taken-back/7/1/files/a.txt", "taken-back/7/2/staged/"] },
    { state: "the work item's folder", closed: "7", named: ["taken-back/7/"] },
  ])("names $state where nobody can read it, and removes no copy then, so none goes whose texts no dialog named", ({ closed, named }) => {
    const { run, kept, lines } = keeping();
    const folder = join(kept, closed);
    chmodSync(folder, 0o300);
    const listed = keptTexts(run, 7);
    try {
      dropCopies(run, 7);
    } finally {
      chmodSync(folder, 0o700);
    }
    expect(listed).toEqual(named);
    expect(held(join(kept, "7"))).toEqual({ "1/files/a.txt": "7/1/files/a.txt\n", "2/staged/b.txt": "7/2/staged/b.txt\n", "part-cut/files/a.txt": "7/part-cut/files/a.txt\n" });
    expect(lines()).toEqual([`the copies kept of texts of work item 7 were not removed: the daemon cannot read \`taken-back/${closed}/\``]);
    dropCopies(run, 7);
    expect(readdirSync(kept)).toEqual(["77"]);
  });

  it("does nothing where none was kept and for a daemon with no run folder", () => {
    const { run, kept, lines } = keeping();
    for (const act of [dropCopies, setCopiesAside]) {
      act(run, 9);
      act(undefined, 7);
      act(join(run, "none"), 7);
    }
    expect([readdirSync(kept).sort(), existsSync(join(run, "none")), lines()]).toEqual([["7", "77"], false, []]);
  });

  it("sets the copies of an earlier work item aside where its id is given to a new one, beside those set aside before, so a delete of the new one leaves them", () => {
    const { run, kept, lines } = keeping();
    setCopiesAside(run, 7);
    write(kept, "7/1/files/new.txt", "the new one's\n");
    dropCopies(run, 7);
    write(kept, "7/1/files/next.txt", "the next one's\n");
    setCopiesAside(run, 7);
    expect(readdirSync(kept).sort()).toEqual(["7-earlier-1", "7-earlier-2", "77"]);
    expect([held(join(kept, "7-earlier-1"))["1/files/a.txt"], held(join(kept, "7-earlier-2"))]).toEqual(["7/1/files/a.txt\n", { "1/files/next.txt": "the next one's\n" }]);
    expect(lines()).toEqual([1, 2].map((n) => `copies kept of texts of an earlier work item 7 were set aside in ${join(kept, `7-earlier-${String(n)}`)}`));
  });

  it("makes no copy, and removes nothing, through a link in the place of the work item's folder, so the merge stays under way", async () => {
    const { worktree, base, kept } = await merging();
    write(worktree, "c.txt", "resolved\n");
    const outside = join(base, "outside");
    write(outside, "part-own/own.txt", "the person's\n");
    mkdirSync(resolve(kept, ".."), { recursive: true });
    symlinkSync(outside, kept);
    const back = await takeMergeBack(worktree, kept);
    expect(back).toEqual({ failed: `no copy of what was written in it could be kept, so nothing was changed: ${kept} is no folder, and Owlery follows no link there`, copies: [] });
    expect([held(outside), underWay(worktree)]).toEqual([{ "part-own/own.txt": "the person's\n" }, true]);
  });
});
