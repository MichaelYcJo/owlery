// layer: process
// A person's save of a file of a work item's worktree from its Files tab
// (`src/daemon/hand-save.ts`): what a read of the file says of editing it,
// whether a request to save is taken, the write of the file whole, and the
// commit of that one path as the person's own, with each refusal writing
// nothing. Each case runs git in a copy of one temporary repository and its
// worktree, and reads the result from the disk and git; the answers a
// `Daemon` sends of a save over its socket, in the worktree's turn, are
// `daemon-hand-save.test.ts`'s, and whether what runs in the work item holds
// a save is `hand-git-act.test.ts`'s.
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { DIFF_FILE_BYTES, type DiffPlace } from "../src/daemon/diff-reads";
import { readWorktreeFile } from "../src/daemon/file-reads";
import { type SavePlace, editOf, lineBreaksMixed, readOf, saveFile, saveTaken } from "../src/daemon/hand-save";
import { MARKER } from "../src/shared/protocol-repository";
import { gitThat } from "./hanging-hook";
import { branchedWorktree, git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

type Cleanups = (() => Promise<void> | void)[];
const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item's directory in the worktree, from its top. */
const DIRECTORY = "agentory/threads/1-item";

/**
 * A work item's worktree on a branch of its own off `main`, whose commit
 * holds `notes.txt`, `crlf.txt` of `\r\n` line breaks with no break after its
 * last line, `bom.txt` opening with a byte order mark, `run.sh` with the mode
 * 0755, a `.gitignore` naming `.env`, and the work item's records: the
 * root's marker, a `routing.md` naming the branch, and the closing records
 * `trail/gate.md`, `inspection.md`, `trail/refusals.md`, `pr.md` and the
 * `pr.ko.md` beside it.
 */
const saved = world(async () => {
  const made = temporaryRepository();
  const { worktree, branch, baseCommit, baseBranch } = await branchedWorktree({ folder: made.repo, title: "Saved by hand", root: made.root });
  const files: Record<string, string> = {
    "notes.txt": "one\ntwo\n",
    "crlf.txt": "one\r\ntwo",
    "bom.txt": "﻿first\n",
    "run.sh": "#!/bin/sh\necho run\n",
    ".gitignore": ".env\n",
    "agentory/README.md": `${MARKER}\n`,
    [`${DIRECTORY}/routing.md`]: `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${branch} |\n`,
    [`${DIRECTORY}/trail/gate.md`]: "the gate\n",
    [`${DIRECTORY}/inspection.md`]: "the verdict\n",
    [`${DIRECTORY}/trail/refusals.md`]: "the refusals\n",
    [`${DIRECTORY}/pr.md`]: "the report\n",
    [`${DIRECTORY}/pr.ko.md`]: "the report, in Korean\n",
  };
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(worktree, path, ".."), { recursive: true });
    writeFileSync(join(worktree, path), text);
  }
  chmodSync(join(worktree, "run.sh"), 0o755);
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "-m", "files");
  return { base: made.base, worktree, branch, baseCommit, baseBranch };
});

/** A copy of the world, with the place a read is given of it. */
async function workItem() {
  const given = await saved.copy(cleanups);
  const place: DiffPlace = { worktree: given.worktree, branch: given.branch, baseCommit: given.baseCommit, baseBranch: given.baseBranch };
  return { ...given, place };
}

/** The suite's environment, which a save's commit runs with in place of the login shell's. */
const ENVIRONMENT = (): Promise<Record<string, string>> => Promise.resolve({ ...process.env } as Record<string, string>);

/** Writes each file under the worktree, its folders made first. */
function written(worktree: string, files: Record<string, string | Buffer>): void {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(worktree, path, ".."), { recursive: true });
    writeFileSync(join(worktree, path), text);
  }
}

/** The `read` of the file at a path as the disk holds it now. */
const readNow = (worktree: string, path: string): string => readOf(readFileSync(join(worktree, path)));

/** A save of the file at a path with the text and the message given, from the bytes the disk holds now. */
const saveOf = (worktree: string, path: string, text: string, message = "Fix a line by hand") => ({ path, text, read: readNow(worktree, path), message });

const head = (worktree: string): string => git(worktree, "rev-parse", "HEAD").trim();

/** Writes a hook of the repository the worktree belongs to, as a stand-in. */
function hook(worktree: string, name: string, body: string): void {
  const hooks = resolve(worktree, git(worktree, "rev-parse", "--git-path", "hooks").trim());
  mkdirSync(hooks, { recursive: true });
  standIn(join(hooks, name), body);
}

/** What the worktree's index holds against `HEAD`, as `git diff --cached` names the paths. */
const stagedPaths = (worktree: string): string => git(worktree, "diff", "--cached", "--name-only").trim();

describe("what a read says of editing a file", () => {
  it("names a file's bytes by a value two reads give alike exactly where the bytes are alike (H2, E13)", async () => {
    const { worktree, place } = await workItem();
    const first = await readWorktreeFile(place, "notes.txt", null);
    expect(first.edit?.read).toBe(readOf(Buffer.from("one\ntwo\n")));
    expect((await readWorktreeFile(place, "notes.txt", null)).edit?.read).toBe(first.edit?.read);
    written(worktree, { "notes.txt": "one\ntwo, changed\n" });
    expect((await readWorktreeFile(place, "notes.txt", null)).edit?.read).not.toBe(first.edit?.read);
    // The same length and one byte apart.
    expect(readOf(Buffer.from("ab"))).not.toBe(readOf(Buffer.from("ac")));
  });

  it("says a save of a file the head, the index and the disk hold alike commits, of a file of `\\r\\n` line breaks and of one opening with a byte order mark among them (H2, E4)", async () => {
    const { place } = await workItem();
    for (const path of ["notes.txt", "crlf.txt", "bom.txt", "run.sh"]) expect((await readWorktreeFile(place, path, null)).edit, path).toMatchObject({ readOnly: null, commits: true });
  });

  it("says a save of an ignored file, tracked or not, of an untracked file, and of a file whose disk or index differed from the head commits nothing, each still editable (H2, E5, E6)", async () => {
    const { worktree, place } = await workItem();
    written(worktree, { "tracked.env": "TRACKED=1\n" });
    git(worktree, "add", "tracked.env");
    git(worktree, "commit", "--quiet", "-m", "a file the ignore rules name later");
    written(worktree, { ".gitignore": ".env\n*.env\n" });
    git(worktree, "commit", "--quiet", "-m", "ignore it", "--", ".gitignore");
    written(worktree, { ".env": "SECRET=1\n", "new.txt": "new\n", "notes.txt": "one\ntwo, not staged\n", "crlf.txt": "one\r\nstaged" });
    git(worktree, "add", "crlf.txt");
    written(worktree, { "crlf.txt": "one\r\ntwo" });
    for (const path of [".env", "tracked.env", "new.txt", "notes.txt", "crlf.txt"]) expect((await readWorktreeFile(place, path, null)).edit, path).toEqual({ read: readNow(worktree, path), readOnly: null, commits: false });
  });

  it("reads a closing record of the work item's directory, a file whose bytes are not UTF-8, one whose line breaks are mixed, one inside a repository of its own and one under a `.git` folder as read-only, each with its sentence, and another record of the directory as editable (H2, E3)", async () => {
    const { worktree, place, branch } = await workItem();
    written(worktree, { "latin.txt": Buffer.from([0x61, 0xe9, 0x62, 0x0a]), "mixed.txt": "one\r\ntwo\nthree\r\n", "lone.txt": "one\rtwo\r", "inner/a.txt": "a\n", "inner/.git/HEAD": "ref: refs/heads/main\n", "deep/.git/config.txt": "c\n" });
    const readOnly = async (path: string): Promise<string | null | undefined> => (await readWorktreeFile(place, path, null)).edit?.readOnly;
    for (const record of ["trail/gate.md", "inspection.md", "trail/refusals.md", "pr.md", "pr.ko.md"]) expect(await readOnly(`${DIRECTORY}/${record}`), record).toBe(`\`${DIRECTORY}/${record}\` is a closing record of the work item, which no reading of the inspection counts as a change, so Owlery saves none from the window.`);
    expect(await readOnly(`${DIRECTORY}/routing.md`)).toBeNull();
    // A `pr.md` outside the work item's directory, and a name in a folder under it that matches `pr.*.md`, are no closing record (S8 of #1189).
    written(worktree, { "pr.md": "a report\n", [`${DIRECTORY}/trail/pr.ko.md`]: "a report\n" });
    for (const path of ["pr.md", `${DIRECTORY}/trail/pr.ko.md`]) expect(await readOnly(path), path).toBeNull();
    expect(await readOnly("latin.txt")).toBe("`latin.txt` holds bytes that are not UTF-8, which a save from the window would rewrite.");
    expect(await readOnly("mixed.txt")).toBe("`mixed.txt` mixes its line breaks, which a save from the window would make alike.");
    expect(await readOnly("lone.txt")).toBe("`lone.txt` mixes its line breaks, which a save from the window would make alike.");
    expect(await readOnly("inner/a.txt")).toBe("`inner/a.txt` stands in the repository `inner` inside the worktree, which commits it itself.");
    expect(await readOnly("deep/.git/config.txt")).toBe("`deep/.git/config.txt` stands in a `.git` folder, which Owlery saves no file in.");
    expect((await readWorktreeFile(place, "latin.txt", null)).edit?.commits).toBe(false);
    // A closing record of another work item's directory, whose `routing.md` names another branch, is no closing record of this one.
    written(worktree, { "agentory/threads/2-other/routing.md": "| Axis | Answer |\n|---|---|\n| Branch | another |\n", "agentory/threads/2-other/inspection.md": "theirs\n" });
    expect(await readOnly("agentory/threads/2-other/inspection.md")).toBeNull();
    expect((await editOf(worktree, null, `${DIRECTORY}/inspection.md`, Buffer.from("the verdict\n"))).readOnly, branch).toBeNull();
  });

  it("reads a path that names a file or a folder in other letters than its folder holds it by as read-only, a closing record, one named by a letter only the volume's own folding takes, and a `.git` folder among them, refuses its save with nothing written, and reads a name its folder holds in another Unicode form as editable (E3, E8)", async () => {
    const { worktree, branch, place } = await workItem();
    const otherwise = (path: string, named: string): string => `\`${path}\` names \`${named}\` in other letters than its folder holds it by, so Owlery saves no file by that path`;
    const record = `${DIRECTORY}/INSPECTION.md`;
    // The volume a Mac's folders stand on ignores case, so a read and a save find the record by these letters.
    expect((await readWorktreeFile(place, record, null)).edit).toEqual({ read: readOf(Buffer.from("the verdict\n")), readOnly: `${otherwise(record, record)}.`, commits: false });
    for (const [path, named] of [
      ["AGENTORY/threads/1-item/inspection.md", "AGENTORY"],
      [".GIT/config", ".GIT"],
    ]) expect((await editOf(worktree, branch, path!, Buffer.from("x\n"))).readOnly, path).toBe(`${otherwise(path!, named!)}.`);
    await expect(saveFile({ worktree, branch, environment: ENVIRONMENT }, { path: record, text: "Verdict: cleared\n", read: readOf(Buffer.from("the verdict\n")), message: "Clear the verdict by hand" })).rejects.toThrow(`Nothing was saved: ${otherwise(record, record)}.`);
    expect(readFileSync(join(worktree, DIRECTORY, "inspection.md"), "utf8")).toBe("the verdict\n");
    // The volume folds the long s, U+017F, to `s` by its own folding, which no lowering of case repeats, so it finds the record by this name too.
    const folded = `${DIRECTORY}/inſpection.md`;
    expect((await readWorktreeFile(place, folded, null)).edit?.readOnly).toBe(`${otherwise(folded, folded)}.`);
    await expect(saveFile({ worktree, branch, environment: ENVIRONMENT }, { path: folded, text: "Verdict: cleared\n", read: readOf(Buffer.from("the verdict\n")), message: "Clear the verdict by hand" })).rejects.toThrow(`Nothing was saved: ${otherwise(folded, folded)}.`);
    expect(readFileSync(join(worktree, DIRECTORY, "inspection.md"), "utf8")).toBe("the verdict\n");
    // A name written decomposed, as a tool other than git may write it, which git and the window name composed; and a part named in another form before one named in other letters.
    written(worktree, { ["한글.txt".normalize("NFD")]: "글\n", ["폴더/a.txt".normalize("NFC")]: "a\n" });
    expect((await editOf(worktree, branch, "한글.txt".normalize("NFC"), Buffer.from("글\n"))).readOnly).toBeNull();
    const deeper = `${"폴더".normalize("NFD")}/A.TXT`;
    expect((await editOf(worktree, branch, deeper, Buffer.from("a\n"))).readOnly).toBe(`${otherwise(deeper, deeper)}.`);
    // A part no entry answers, and a folder that cannot be listed, end the comparison of letters and leave the checks after it.
    expect((await editOf(worktree, branch, "gone/.git/config", Buffer.from("x\n"))).readOnly).toBe("`gone/.git/config` stands in a `.git` folder, which Owlery saves no file in.");
    written(worktree, { "unlisted/latin.txt": Buffer.from([0x61, 0xe9, 0x62]) });
    chmodSync(join(worktree, "unlisted"), 0o311);
    cleanups.push(() => chmodSync(join(worktree, "unlisted"), 0o755));
    expect((await editOf(worktree, branch, "unlisted/latin.txt", readFileSync(join(worktree, "unlisted", "latin.txt")))).readOnly).toBe("`unlisted/latin.txt` holds bytes that are not UTF-8, which a save from the window would rewrite.");
  });

  it("carries no word on editing for a path whose text is not sent: a binary file, one past the bound, a link and a path that holds no file (H2)", async () => {
    const { worktree, place } = await workItem();
    written(worktree, { "binary.bin": Buffer.from([0x61, 0x00, 0x62]), "large.txt": "a".repeat(DIFF_FILE_BYTES + 1) });
    symlinkSync("notes.txt", join(worktree, "link.txt"));
    for (const path of ["binary.bin", "large.txt", "link.txt", "none.txt"]) expect((await readWorktreeFile(place, path, null)).edit, path).toBeNull();
  });

  it("tells a text whose line breaks are all `\\n` or all `\\r\\n`, or that holds none, from one that mixes them or holds a lone `\\r`", () => {
    for (const text of ["", "one", "one\n", "one\ntwo", "one\r\ntwo\r\n", "\r\n"]) expect(lineBreaksMixed(text), JSON.stringify(text)).toBe(false);
    for (const text of ["one\r\ntwo\n", "one\ntwo\r\n", "one\r", "one\rtwo\n", "\r\n\r"]) expect(lineBreaksMixed(text), JSON.stringify(text)).toBe(true);
  });
});

describe("a request to save", () => {
  it("takes a path inside the worktree with a text, a read and a message, an empty message among them", () => {
    expect(saveTaken({ path: "a/b.txt", text: "x\r\n", read: "r", message: "" })).toEqual({ path: "a/b.txt", text: "x\r\n", read: "r", message: "" });
  });

  it("refuses, opening with nothing saved, a path no place inside the worktree has, a text, a read and a message that are no text, a text past the bound once encoded, and one that does not encode to UTF-8 and back (E8)", () => {
    const fine = { path: "a.txt", text: "x", read: "r", message: "m" };
    for (const path of ["", "/abs", "../out", "a//b", "./a", 7]) expect(saveTaken({ ...fine, path }), String(path)).toEqual({ refused: `Nothing was saved: Owlery saves a file only by its path inside the work item's worktree, and \`${String(path)}\` is no such path.` });
    expect(saveTaken({ ...fine, text: null })).toEqual({ refused: "Nothing was saved: the request carries no text." });
    expect(saveTaken({ ...fine, read: 7 })).toEqual({ refused: "Nothing was saved: the request names no read the edit started from." });
    expect(saveTaken({ ...fine, message: undefined })).toEqual({ refused: "Nothing was saved: the request carries no message." });
    // Two bytes a character past the bound by one byte, so a count of characters would take it.
    const past = "é".repeat(DIFF_FILE_BYTES / 2) + "a";
    expect(saveTaken({ ...fine, text: past })).toEqual({ refused: `Nothing was saved: the text holds ${String(DIFF_FILE_BYTES + 1)} bytes, more than the ${String(DIFF_FILE_BYTES)} Owlery saves.` });
    expect(saveTaken({ ...fine, text: "a".repeat(DIFF_FILE_BYTES) })).toMatchObject({ path: "a.txt" });
    expect(saveTaken({ ...fine, text: "lone \uD800 half" })).toEqual({ refused: "Nothing was saved: the text does not encode to UTF-8 and back to itself." });
  });
});

describe("a save", () => {
  it("writes a file the head, the index and the disk held alike and commits it alone with the message as written, the person's identity and no trailer, leaving what else was staged staged (E4)", async () => {
    const { worktree, branch } = await workItem();
    written(worktree, { "crlf.txt": "one\r\nstaged elsewhere" });
    git(worktree, "add", "crlf.txt");
    const before = head(worktree);
    const answer = await saveFile({ worktree, branch, environment: ENVIRONMENT }, saveOf(worktree, "notes.txt", "one\ntwo, by hand\n", "Fix the second line"));
    expect(answer).toEqual({ commit: head(worktree), uncommitted: null });
    expect(git(worktree, "rev-parse", "HEAD^").trim()).toBe(before);
    expect(readFileSync(join(worktree, "notes.txt"), "utf8")).toBe("one\ntwo, by hand\n");
    expect(git(worktree, "log", "-1", "--format=%an <%ae>|%B").trim()).toBe(`${git(worktree, "config", "user.name").trim()} <${git(worktree, "config", "user.email").trim()}>|Fix the second line`);
    expect(git(worktree, "show", "--name-only", "--format=", "HEAD").trim()).toBe("notes.txt");
    expect(stagedPaths(worktree)).toBe("crlf.txt");
    expect(git(worktree, "status", "--porcelain", "--", "notes.txt")).toBe("");
  });

  it("writes the text's bytes as sent, so a file keeps its `\\r\\n` line breaks, its last line's ending and its byte order mark, keeps the file's mode, replaces the file whole and leaves no other file (E16, E18)", async () => {
    const { worktree, branch } = await workItem();
    const listed = readdirSync(worktree).sort();
    const inode = statSync(join(worktree, "run.sh")).ino;
    await saveFile({ worktree, branch, environment: ENVIRONMENT }, saveOf(worktree, "crlf.txt", "one\r\ntwo\r\nthree"));
    expect(readFileSync(join(worktree, "crlf.txt"), "utf8")).toBe("one\r\ntwo\r\nthree");
    await saveFile({ worktree, branch, environment: ENVIRONMENT }, saveOf(worktree, "bom.txt", "﻿first\nsecond\n"));
    expect(readFileSync(join(worktree, "bom.txt")).subarray(0, 3)).toEqual(Buffer.from([0xef, 0xbb, 0xbf]));
    await saveFile({ worktree, branch, environment: ENVIRONMENT }, saveOf(worktree, "run.sh", "#!/bin/sh\necho ran\n"));
    expect(statSync(join(worktree, "run.sh")).mode & 0o7777).toBe(0o755);
    expect(statSync(join(worktree, "run.sh")).ino).not.toBe(inode);
    expect(git(worktree, "show", "--format=", "--summary", "HEAD").trim()).toBe("");
    // A mode the process's umask would take bits from.
    chmodSync(join(worktree, "notes.txt"), 0o666);
    await saveFile({ worktree, branch, environment: ENVIRONMENT }, saveOf(worktree, "notes.txt", "one\ntwo, kept\n"));
    expect(statSync(join(worktree, "notes.txt")).mode & 0o7777).toBe(0o666);
    expect(readdirSync(worktree).sort()).toEqual(listed);
  });

  it("writes an ignored file, an untracked file and a file that held changes no commit held, commits none of them with the sentence why, and leaves the head and the index as they stood (E5, E6)", async () => {
    const { worktree, branch } = await workItem();
    written(worktree, { ".env": "SECRET=1\n", "new.txt": "new\n", "notes.txt": "one\ntwo, staged\n" });
    git(worktree, "add", "notes.txt");
    const [before, index] = [head(worktree), git(worktree, "diff", "--cached")];
    const place = { worktree, branch, environment: () => Promise.reject(new Error("a save that commits nothing reads no environment")) };
    expect(await saveFile(place, saveOf(worktree, ".env", "SECRET=2\n", ""))).toEqual({ commit: null, uncommitted: "Git ignores `.env`, so nothing was committed." });
    expect(await saveFile(place, saveOf(worktree, "new.txt", "newer\n", ""))).toEqual({ commit: null, uncommitted: "Git does not track `new.txt`, so nothing was committed: the file stands in the Changes tab's changes not staged." });
    expect(await saveFile(place, saveOf(worktree, "notes.txt", "one\ntwo, saved\n", ""))).toEqual({ commit: null, uncommitted: "`notes.txt` held changes no commit holds before the save, so nothing was committed: the change stands in the Changes tab's changes not staged." });
    expect([readFileSync(join(worktree, ".env"), "utf8"), readFileSync(join(worktree, "new.txt"), "utf8"), readFileSync(join(worktree, "notes.txt"), "utf8")]).toEqual(["SECRET=2\n", "newer\n", "one\ntwo, saved\n"]);
    expect([head(worktree), git(worktree, "diff", "--cached")]).toEqual([before, index]);
  });

  it("saves a file that commits nothing in a work item with no branch (E5, E8)", async () => {
    const { worktree } = await workItem();
    written(worktree, { ".env": "SECRET=1\n" });
    expect(await saveFile({ worktree, branch: null, environment: ENVIRONMENT }, saveOf(worktree, ".env", "SECRET=3\n", ""))).toMatchObject({ commit: null });
    expect(readFileSync(join(worktree, ".env"), "utf8")).toBe("SECRET=3\n");
  });

  it("leaves the file written and not staged where git refuses the commit, a hook among what refuses, and answers git's output as git printed it (E7)", async () => {
    const { worktree, branch } = await workItem();
    hook(worktree, "pre-commit", 'echo "the hook refused: line one" >&2\necho "line two"\nexit 1');
    const before = head(worktree);
    const answer = await saveFile({ worktree, branch, environment: ENVIRONMENT }, saveOf(worktree, "notes.txt", "one\nrefused\n"));
    expect(answer).toEqual({ commit: null, uncommitted: "the hook refused: line one\nline two" });
    expect(head(worktree)).toBe(before);
    expect(readFileSync(join(worktree, "notes.txt"), "utf8")).toBe("one\nrefused\n");
    expect(stagedPaths(worktree)).toBe("");
    expect(git(worktree, "status", "--porcelain", "--", "notes.txt")).toBe(" M notes.txt\n");
  });

  it("refuses a save that would commit, with no byte written, where its message holds a NUL character or the commit's environment cannot be read, and answers a commit git cannot start as one that committed nothing, with the file written (E7, E8)", async () => {
    const { worktree, branch } = await workItem();
    const before = head(worktree);
    await expect(saveFile({ worktree, branch, environment: ENVIRONMENT }, saveOf(worktree, "notes.txt", "never\n", "a\u0000b"))).rejects.toThrow("Nothing was saved: the message holds a NUL character, which git takes in no commit message.");
    expect(readFileSync(join(worktree, "notes.txt"), "utf8")).toBe("one\ntwo\n");
    const unread = { worktree, branch, environment: () => Promise.reject(new Error("the login shell did not answer")) };
    await expect(saveFile(unread, saveOf(worktree, "notes.txt", "never\n"))).rejects.toThrow("Nothing was saved: the environment the commit runs with could not be read: the login shell did not answer.");
    expect(readFileSync(join(worktree, "notes.txt"), "utf8")).toBe("one\ntwo\n");
    // An environment git cannot be started with: Node refuses a value holding a NUL character before git runs.
    const unstartable = { worktree, branch, environment: () => Promise.resolve({ ...(process.env as Record<string, string>), OWLERY_UNSTARTABLE: "a\u0000b" }) };
    const answer = await saveFile(unstartable, saveOf(worktree, "notes.txt", "one\nwritten, not committed\n"));
    expect(answer).toEqual({ commit: null, uncommitted: expect.stringMatching(/^git commit did not start: .*OWLERY_UNSTARTABLE/u) });
    expect(head(worktree)).toBe(before);
    expect(readFileSync(join(worktree, "notes.txt"), "utf8")).toBe("one\nwritten, not committed\n");
    expect(git(worktree, "status", "--porcelain", "--", "notes.txt")).toBe(" M notes.txt\n");
  });

  it("refuses, with nothing written, a save whose file another writes or removes while the save's git reads run, so that write or removal stands (E8, E13)", async () => {
    const { base, worktree, branch } = await workItem();
    const place = { worktree, branch, environment: ENVIRONMENT };
    const notes = join(worktree, "notes.txt");
    const done = join(base, "done");
    // The file changes once within the save's read of whether the save commits, as an agent or another editor changes it while git reads.
    const change = join(base, "change");
    gitThat(cleanups, base, `[ "$1" != config ] && [ ! -e '${done}' ]`, `touch '${done}'; . '${change}'; exit 0`);
    const changes = (how: string): void => {
      rmSync(done, { force: true });
      writeFileSync(change, `${how}\n`);
    };
    changes(`printf 'theirs\\n' > '${notes}'`);
    await expect(saveFile(place, saveOf(worktree, "notes.txt", "mine\n"))).rejects.toThrow("Nothing was saved: `notes.txt` changed on disk since the edit began.");
    expect(existsSync(done)).toBe(true);
    expect(readFileSync(notes, "utf8")).toBe("theirs\n");
    changes(`rm '${notes}'`);
    await expect(saveFile(place, saveOf(worktree, "notes.txt", "mine\n"))).rejects.toThrow("Nothing was saved: `notes.txt` is no file now, so the file the edit started from is gone.");
    expect(existsSync(done)).toBe(true);
    expect(existsSync(notes)).toBe(false);
  });

  it("refuses, with no byte written, a file whose bytes are not those the edit started from, a file that is gone, a link at the path or above it, and each file the read says cannot be edited (E8, E13, E3)", async () => {
    const { worktree, branch } = await workItem();
    const place = { worktree, branch, environment: ENVIRONMENT };
    const started = saveOf(worktree, "notes.txt", "mine\n");
    written(worktree, { "notes.txt": "theirs\n" });
    await expect(saveFile(place, started)).rejects.toThrow("Nothing was saved: `notes.txt` changed on disk since the edit began.");
    expect(readFileSync(join(worktree, "notes.txt"), "utf8")).toBe("theirs\n");
    const gone = saveOf(worktree, "crlf.txt", "x");
    rmSync(join(worktree, "crlf.txt"));
    await expect(saveFile(place, gone)).rejects.toThrow("Nothing was saved: `crlf.txt` is no file now, so the file the edit started from is gone.");
    expect(existsSync(join(worktree, "crlf.txt"))).toBe(false);
    symlinkSync("notes.txt", join(worktree, "link.txt"));
    await expect(saveFile(place, { ...started, path: "link.txt", read: readNow(worktree, "notes.txt") })).rejects.toThrow("Nothing was saved: `link.txt` is no file now, so the file the edit started from is gone.");
    symlinkSync(join(worktree, DIRECTORY), join(worktree, "records"));
    await expect(saveFile(place, saveOf(worktree, "records/routing.md", "x"))).rejects.toThrow("Nothing was saved: `records` is a link, and Owlery writes no file through a link.");
    written(worktree, { "latin.txt": Buffer.from([0x61, 0xe9, 0x62]), "mixed.txt": "a\r\nb\n", "inner/a.txt": "a\n", "inner/.git/HEAD": "ref: refs/heads/main\n" });
    const refusals: [string, string][] = [
      [`${DIRECTORY}/inspection.md`, `\`${DIRECTORY}/inspection.md\` is a closing record of the work item, which no reading of the inspection counts as a change, so Owlery saves none from the window`],
      [`${DIRECTORY}/pr.ko.md`, `\`${DIRECTORY}/pr.ko.md\` is a closing record of the work item, which no reading of the inspection counts as a change, so Owlery saves none from the window`],
      ["latin.txt", "`latin.txt` holds bytes that are not UTF-8, which a save from the window would rewrite"],
      ["mixed.txt", "`mixed.txt` mixes its line breaks, which a save from the window would make alike"],
      ["inner/a.txt", "`inner/a.txt` stands in the repository `inner` inside the worktree, which commits it itself"],
      ["inner/.git/HEAD", "`inner/.git/HEAD` stands in a `.git` folder, which Owlery saves no file in"],
    ];
    for (const [path, why] of refusals) {
      const bytes = readFileSync(join(worktree, path));
      await expect(saveFile(place, saveOf(worktree, path, "written\n")), path).rejects.toThrow(`Nothing was saved: ${why}.`);
      expect(readFileSync(join(worktree, path)), path).toEqual(bytes);
    }
  });

  it("refuses a save that would commit, with no byte written, for an empty message, a work item with no branch and a worktree not on its branch, and a write the folder does not take, or a rename over the file that is refused, leaves the file whole and no other file (E8, E16)", async () => {
    const { worktree, branch } = await workItem();
    const place: SavePlace = { worktree, branch, environment: ENVIRONMENT };
    const refused = async (given: SavePlace, message: string, why: string): Promise<void> => {
      await expect(saveFile(given, saveOf(worktree, "notes.txt", "never\n", message))).rejects.toThrow(`Nothing was saved: ${why}.`);
      expect(readFileSync(join(worktree, "notes.txt"), "utf8")).toBe("one\ntwo\n");
    };
    await refused(place, " \n\t", "the message is empty");
    await refused({ ...place, branch: null }, "A message", "the work item has no branch yet");
    git(worktree, "checkout", "--quiet", "-b", "elsewhere");
    await refused(place, "A message", `the worktree is not on the branch ${branch}`);
    git(worktree, "checkout", "--quiet", branch);
    const listed = readdirSync(join(worktree, DIRECTORY)).sort();
    chmodSync(join(worktree, DIRECTORY), 0o555);
    cleanups.push(() => chmodSync(join(worktree, DIRECTORY), 0o755));
    await expect(saveFile(place, saveOf(worktree, `${DIRECTORY}/routing.md`, "never\n"))).rejects.toThrow(`Nothing was saved: \`${DIRECTORY}/routing.md\` could not be written:`);
    expect(readFileSync(join(worktree, DIRECTORY, "routing.md"), "utf8")).toContain("| Branch |");
    expect(readdirSync(join(worktree, DIRECTORY)).sort()).toEqual(listed);
    // A file macOS holds immutable takes the new file beside it and refuses the rename over it, so the new file is removed again.
    const top = readdirSync(worktree).sort();
    execFileSync("chflags", ["uchg", join(worktree, "notes.txt")]);
    cleanups.push(() => void execFileSync("chflags", ["nouchg", join(worktree, "notes.txt")]));
    await expect(saveFile(place, saveOf(worktree, "notes.txt", "never\n"))).rejects.toThrow("Nothing was saved: `notes.txt` could not be written:");
    expect(readFileSync(join(worktree, "notes.txt"), "utf8")).toBe("one\ntwo\n");
    expect(readdirSync(worktree).sort()).toEqual(top);
  });
});
