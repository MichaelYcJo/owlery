// layer: process
// The settle's removal in a repository's main checkout
// (`src/daemon/settle-removal.ts`): the plan of the commit that removes each
// work item's directory Owlery's settle reader does not keep, read at the
// commit the checkout stands at, with what blocks it, what the removal takes
// out at any commit, as a release's settle reads it, and the commit itself,
// with what it puts back where git refuses it or it is ended. Each case runs
// in a temporary repository, never in Owlery's own. The daemon's handling of
// the two requests stands in `daemon-settle.test.ts`.
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { setGitLimit } from "../src/daemon/bounded-git";
import { NOTHING_TO_REMOVE_SAYS, NO_BRANCH_SAYS, NO_ROOT_SAYS, SETTLE_CHANGED_SAYS, SETTLE_SUBJECT, planSettle, readRemoval, settleRecords } from "../src/daemon/settle-removal";
import { endsRowsSays, settleBody } from "../src/daemon/release-settle";
import { judgedBody } from "../src/daemon/release-settle-judgment";
import { readSettledAt } from "../src/daemon/settle";
import { MARKER } from "../src/shared/protocol-repository";
import { PART_ROW, PHASE_2_ROW, partMemo, planOf } from "./part-records";
import { gitThat, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { git, runs, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const F = "```";
/** A record of those blocks, each an `iadd` block of its lines, after a head of two lines. */
const record = (...blocks: string[][]): string => ["# Decisions and questions", "", ...blocks.flatMap((lines) => [`${F}iadd`, ...lines, F, ""])].join("\n");

const REVERSED = [
  "decision: 1 route",
  "decided: The work item runs through the review chain, with no framer.",
  "grounds: The change reaches no protocol.",
  "by: orchestrator",
  "state: reversed",
  "reversal: Frame it first: the change reaches the protocol.",
];
const OPEN = ["question: 2", "asks: May the run push the branch to `origin`?", "grounds: No document grants it.", "state: open"];
const DECIDED = ["decision: 1 scope", "decided: No push.", "grounds: None asked.", "state: decided"];
/** The row of that question as a directory of a branch's own work holds it, which no press ends, and as every other does. */
const OPEN_OWN = { line: 3, why: "question 2 is open; asks: May the run push the branch to `origin`?" };
const OPEN_ROW = { ...OPEN_OWN, ends: { row: { is: "question", id: 2 }, does: ["answer", "carry"], asks: "May the run push the branch to `origin`?", options: [], default: null } };
const REVERSED_ROW = { line: 10, why: "decision 1 is reversed; decided: The work item runs through the review chain, with no framer.; reversal: Frame it first: the change reaches the protocol.", decision: 1 };

/** The `routing.md` of a work item on a branch. */
const routing = (branch: string): string => ["# Routing: x", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Destination | open the pull request |", "| Implementation | crafter |", `| Branch | ${branch} |`, ""].join("\n");

const T = "agentory/threads";
/** What ends a row that no press ends, as its words close (#2023, S6): of a branch's own work, of records git gave no text of, and of a file that does not read as its form. */
const MERGED = (branch: string): string => `; the directory goes at a settle read on another branch, once ${branch} has merged into that one and no other row keeps the directory`;
const READ = "; the directory goes at a settle that reads what is named here, as after a commit that mends it, once no other row keeps the directory, or in a commit that removes the directory";
const MENDED = (file: string): string => `; the directory goes at the settle after a commit that mends ${file}, once no other row keeps it, or in a commit that removes the directory`;
/** The row of a directory the checkout's branch declares, as the plan words it. */
const own = (branch: string) => ({ line: null, why: `its routing.md declares the branch ${branch}, which this checkout stands on, so it is that branch's own work${MERGED(branch)}` });

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

function commitAll(repo: string, subject: string): string {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
  return head(repo);
}

const head = (repo: string): string => git(repo, "rev-parse", "HEAD").trim();
const status = (repo: string): string => git(repo, "status", "--porcelain=v1", "--untracked-files=all");

/** A temporary repository on `main` holding a records root, committed. */
function repository(): { base: string; repo: string } {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  write(made.repo, "agentory/README.md", `${MARKER}\n`);
  commitAll(made.repo, "chore: add the records root");
  return made;
}

/**
 * Commits the directories of a released release: `1-x` with no record and
 * `2-x` whose record holds nothing open, which go; `3-y` with an open
 * question and a reversed decision; `4-z` whose `decisions.md` is a link and
 * `5-z` whose `decisions.md` and `routing.md` are submodules git cannot read
 * as files;
 * `6-w`, which declares `main` and holds nothing open, and `7-w`, which
 * declares `main` and holds an open question; `8-o`, which declares another
 * branch and holds nothing open; `9-l`, a link; and a file. Gives the commit.
 */
function released(repo: string): string {
  write(repo, `${T}/1-x/frame/design.md`, "# Design\n");
  write(repo, `${T}/1-x/trail/gaps.md`, "# Gaps\n");
  write(repo, `${T}/2-x/decisions.md`, record(DECIDED));
  write(repo, `${T}/3-y/decisions.md`, record(OPEN, REVERSED));
  write(repo, `${T}/4-z/routing.md`, "# Routing\n");
  symlinkSync("routing.md", join(repo, `${T}/4-z/decisions.md`));
  write(repo, `${T}/6-w/routing.md`, routing("main"));
  write(repo, `${T}/7-w/routing.md`, routing("main"));
  write(repo, `${T}/7-w/decisions.md`, record(OPEN));
  write(repo, `${T}/8-o/routing.md`, routing("other"));
  write(repo, `${T}/notes.md`, "# Notes\n");
  symlinkSync("1-x", join(repo, `${T}/9-l`));
  git(repo, "add", "--all");
  // A submodule's entry stands where the record and the routing do, and each one's folder stands empty, as git leaves an uninitialised one.
  for (const file of ["decisions.md", "routing.md"]) {
    git(repo, "update-index", "--add", "--cacheinfo", `160000,${head(repo)},${T}/5-z/${file}`);
    mkdirSync(join(repo, `${T}/5-z/${file}`), { recursive: true });
  }
  git(repo, "commit", "--quiet", "-m", "docs: the release's records");
  return head(repo);
}

describe("the plan of a settle", () => {
  it("removes each directory no row keeps and keeps each other with the rows that keep it, in the order of their paths, read at the checkout's commit, and writes nothing (A1)", async () => {
    const { repo } = repository();
    const commit = released(repo);
    // The submodules of `5-z` stand at the commit before the release's, which git's store holds as a commit and not a file.
    const submodule = git(repo, "rev-parse", `${commit}~1`).trim();
    // An edit outside the records' directories changes nothing of the plan.
    write(repo, "other.txt", "the person's\n");
    const before = [head(repo), status(repo)];
    const plan = await planSettle(repo);
    expect(plan).toMatchObject({ branch: "main", commit, subject: SETTLE_SUBJECT, blocked: null });
    expect(plan.removes).toEqual([`${T}/1-x`, `${T}/2-x`, `${T}/8-o`]);
    expect(plan.keeps).toEqual([
      { directory: `${T}/3-y`, rows: [OPEN_ROW, REVERSED_ROW] },
      { directory: `${T}/4-z`, rows: [{ line: null, why: `${T}/4-z/decisions.md is a link, and the settle reads a record only where one stands${READ}` }] },
      { directory: `${T}/5-z`, rows: [{ line: null, why: `${T}/5-z/decisions.md cannot be read: git holds ${submodule} there as a commit, not a file${READ}` }] },
      { directory: `${T}/6-w`, rows: [own("main")] },
      { directory: `${T}/7-w`, rows: [own("main"), OPEN_OWN] },
      { directory: `${T}/9-l`, rows: [{ line: null, why: `${T}/9-l is a link, and the settle reads a work item's directory only where one stands${READ}` }] },
    ]);
    expect([head(repo), status(repo)]).toEqual(before);
    // The stamp is the plan's: the same plan gives the same stamp, and a plan of another branch another one.
    expect((await planSettle(repo)).stamp).toBe(plan.stamp);
    git(repo, "checkout", "--quiet", "-b", "other");
    const other = await planSettle(repo);
    expect([other.removes, other.keeps.map((kept) => kept.directory)]).toEqual([
      [`${T}/1-x`, `${T}/2-x`, `${T}/6-w`],
      [`${T}/3-y`, `${T}/4-z`, `${T}/5-z`, `${T}/7-w`, `${T}/8-o`, `${T}/9-l`],
    ]);
    expect(other.stamp).not.toBe(plan.stamp);
  });

  it("keeps a directory whose record's object git cannot read, naming the object, and reads the records after it; and refuses the plan where git cannot read a `routing.md`'s object, naming it (A1, A13)", async () => {
    const { repo } = repository();
    write(repo, `${T}/1-r/decisions.md`, record(DECIDED));
    write(repo, `${T}/1-s/decisions.md`, record(OPEN));
    write(repo, `${T}/2-r/routing.md`, routing("other"));
    commitAll(repo, "docs: the release's records");
    /** The path of the loose file git's store holds the object of that file in, in a repository never packed, and the object's id. */
    const stored = (path: string): [string, string] => {
      const object = git(repo, "rev-parse", `HEAD:${path}`).trim();
      return [join(repo, ".git", "objects", object.slice(0, 2), object.slice(2)), object];
    };
    // The record's object is gone from the store.
    const [lost, record1] = stored(`${T}/1-r/decisions.md`);
    rmSync(lost);
    expect((await planSettle(repo)).keeps).toEqual([
      { directory: `${T}/1-r`, rows: [{ line: null, why: `${T}/1-r/decisions.md cannot be read: git cannot read its object ${record1}${READ}` }] },
      { directory: `${T}/1-s`, rows: [OPEN_ROW] },
    ]);
    // The routing's object stands and is corrupt.
    const [corrupt, routing2] = stored(`${T}/2-r/routing.md`);
    rmSync(corrupt);
    writeFileSync(corrupt, "no object\n");
    await expect(planSettle(repo)).rejects.toThrow(routing2);
  });

  it("keeps a directory whose record git holds and cannot read whole, with git's words, and reads every other record, one past 16 MiB among them, in the plan and in the close's reader (A1, A3, #1605)", async () => {
    const { repo } = repository();
    // A record past the 16 MiB the records place's reader takes, which the batch reads whole, so each object read alone takes the batch's limit too.
    write(repo, `${T}/1-b/decisions.md`, record(["decision: 1 scope", "decided: No push.", `grounds: ${"g".repeat(17 * 1024 * 1024)}`, "state: decided"]));
    // Words that do not repeat, so the object compresses to more than its head, and half of it still holds the head git reads first.
    const grounds = Array.from({ length: 400 }, (_, n) => `word${String((n * 7919) % 1009)}`).join(" ");
    write(repo, `${T}/1-r/decisions.md`, record(["decision: 1 scope", "decided: No push.", `grounds: ${grounds}`, "state: decided"]));
    write(repo, `${T}/1-s/decisions.md`, record(OPEN));
    commitAll(repo, "docs: the release's records");
    // The record's loose object is cut to half its bytes.
    const object = git(repo, "rev-parse", `HEAD:${T}/1-r/decisions.md`).trim();
    const file = join(repo, ".git", "objects", object.slice(0, 2), object.slice(2));
    const bytes = readFileSync(file);
    chmodSync(file, 0o644);
    writeFileSync(file, bytes.subarray(0, Math.floor(bytes.length / 2)));
    // Git's own words, and not the message of the read's error, which names the command.
    const cut = `^${T}/1-r/decisions\\.md cannot be read: git cannot read its object ${object}: (?!Command failed)\\S`;
    const why = expect.stringMatching(new RegExp(cut, "u")) as unknown as string;
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps]).toEqual([
      [`${T}/1-b`],
      [
        { directory: `${T}/1-r`, rows: [{ line: null, why: expect.stringMatching(new RegExp(`${cut}.*${READ}$`, "su")) as unknown as string }] },
        { directory: `${T}/1-s`, rows: [OPEN_ROW] },
      ],
    ]);
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([
      { directory: `${T}/1-b`, why: null },
      { directory: `${T}/1-r`, why },
    ]);
  });

  it("keeps only the directory whose record's read alone ends with no exit code, or exits with no words, naming the read's error, and reads every other record, in the plan and in the close's reader (#1605)", async () => {
    const { base, repo } = repository();
    write(repo, `${T}/1-k/decisions.md`, record(["decision: 1 scope", "decided: The read is ended.", "grounds: None asked.", "state: decided"]));
    write(repo, `${T}/2-q/decisions.md`, record(["decision: 1 scope", "decided: The read exits quietly.", "grounds: None asked.", "state: decided"]));
    write(repo, `${T}/3-d/decisions.md`, record(DECIDED));
    write(repo, `${T}/4-s/decisions.md`, record(OPEN));
    commitAll(repo, "docs: the release's records");
    const killed = git(repo, "rev-parse", `HEAD:${T}/1-k/decisions.md`).trim();
    const quiet = git(repo, "rev-parse", `HEAD:${T}/2-q/decisions.md`).trim();
    // A git first on PATH that ends the batch, is ended by a signal on the read of one object, and exits other than 0 with no words on the read of another.
    const shims = join(base, "shims");
    mkdirSync(shims);
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    standIn(join(shims, "git"), `case "$*" in\n*"cat-file --batch"*) exit 1 ;;\n*"cat-file blob ${killed}"*) kill -9 $$ ;;\n*"cat-file blob ${quiet}"*) exit 3 ;;\nesac\nexec "${real}" "$@"`);
    const path = process.env.PATH;
    process.env.PATH = `${shims}:${path ?? "/usr/bin:/bin"}`;
    cleanups.push(() => void (process.env.PATH = path));
    const failed = (directory: string, object: string): string => `${T}/${directory}/decisions.md cannot be read: git cannot read its object ${object}: Command failed: git cat-file blob ${object}`;
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps]).toEqual([
      [`${T}/3-d`],
      [
        { directory: `${T}/1-k`, rows: [{ line: null, why: failed("1-k", killed) + READ }] },
        { directory: `${T}/2-q`, rows: [{ line: null, why: failed("2-q", quiet) + READ }] },
        { directory: `${T}/4-s`, rows: [OPEN_ROW] },
      ],
    ]);
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([
      { directory: `${T}/1-k`, why: failed("1-k", killed) },
      { directory: `${T}/2-q`, why: failed("2-q", quiet) },
      { directory: `${T}/3-d`, why: null },
    ]);
  });

  it("reads nothing out of a git that came to its limit, at the batch of the records and at a record read alone: the plan, the close's reader and the commit are refused with the command and the limit after that one git, and nothing is removed (#2156, S18, S19)", async () => {
    const { base, repo } = repository();
    write(repo, `${T}/1-x/decisions.md`, record(DECIDED));
    write(repo, `${T}/2-x/decisions.md`, record(OPEN));
    const commit = commitAll(repo, "docs: the release's records");
    const { stamp } = await planSettle(repo);
    const one = git(repo, "rev-parse", `HEAD:${T}/1-x/decisions.md`).trim();
    setGitLimit(SHORT_LIMIT_MS);
    cleanups.push(() => setGitLimit());
    const refused = notEnded("cat-file");
    for (const [when, act] of [['[ "$*" = "cat-file --batch" ]', "hang"], [`[ "$*" = "cat-file --batch" ] || [ "$*" = "cat-file blob ${one}" ]`, '[ "$2" != --batch ] || exit 1']] as const) {
      const undo: (() => void)[] = [];
      const hanging = gitThat(undo, mkdtempSync(join(base, "that-")), when, act);
      try {
        for (const read of [() => planSettle(repo), () => readSettledAt(repo, "HEAD"), () => settleRecords(repo, stamp)]) await expect(read(), when).rejects.toThrow(refused);
        expect(await hanging.ended(), when).toBe(3);
      } finally {
        for (const back of undo.reverse()) back();
      }
    }
    expect([head(repo), status(repo), existsSync(join(repo, `${T}/1-x`))]).toEqual([commit, "", true]);
  });

  it("keeps a directory whose `gaps.md` holds an open row block, naming the row, one whose memo is of the form before this one, one whose memo holds no block and one whose memo the reader refuses, each with why, and removes one whose rows are closed or that holds `unverified: none`, in the plan and in the close's reader (#1609's A1, A3 to A6)", async () => {
    const { repo } = repository();
    /** A closing memo whose `## Not verified` holds those lines, the first at line 5. */
    const memo = (...lines: string[]): string => ["# Closing memo: x", "", "## Not verified", "", ...lines, ""].join("\n");
    const block = (...lines: string[]): string[] => [`${F}aicd`, ...lines, F];
    const CLOSED_ROW = block("unverified: 2", "item: The screenshot run.", "answerer: the orchestrator", "state: closed", "closure: seen at 0123abc");
    // The open row's block opens at line 13, after the closed row's seven lines and a blank line.
    write(repo, `${T}/1-g/gaps.md`, memo(...CLOSED_ROW, "", ...block("unverified: 1", "item: The run on GitHub's runner.", "answerer: the orchestrator, at the checks", "state: open")));
    write(repo, `${T}/2-g/gaps.md`, memo(...block("unverified: none", "grounds: Every run was taken, the run on the real path among them.")));
    // Words that do not repeat, so the object compresses to more than its head, and half of it still holds the head git reads first.
    const long = Array.from({ length: 400 }, (_, n) => `word${String((n * 7919) % 1009)}`).join(" ");
    write(repo, `${T}/3-g/gaps.md`, memo(...block("unverified: 1", "item: The run.", "answerer: the orchestrator", "state: closed", `closure: ${long}`)));
    write(repo, `${T}/4-g/frame/design.md`, "# Design\n");
    symlinkSync("../1-g/gaps.md", join(repo, `${T}/4-g/gaps.md`));
    write(repo, `${T}/5-t/gaps.md`, memo("| Item | Who must answer |", "|---|---|", "| closed The run | seen |", "", ...CLOSED_ROW));
    write(repo, `${T}/6-n/gaps.md`, memo("- nothing", "  why: Every run was taken."));
    write(repo, `${T}/7-r/gaps.md`, memo(...block("unverified: 1", "item: The run.", "answerer: the orchestrator", "state: closed")));
    // Lines that end in a carriage return are read as the same lines without it.
    write(repo, `${T}/8-c/gaps.md`, memo(...CLOSED_ROW).replaceAll("\n", "\r\n"));
    commitAll(repo, "docs: the release's records");
    const open = { line: null, why: "row 1 of gaps.md is open at line 13; item: The run on GitHub's runner.; answerer: the orchestrator, at the checks", ends: { row: { is: "memo", id: 1 }, does: ["answer", "carry"], asks: "The run on GitHub's runner." } };
    const link = `${T}/4-g/gaps.md is a link, and the settle reads a closing memo only where one stands`;
    const old = { line: null, why: "gaps.md is in the closing memo's form before this one, whose table's head `| Item | Who must answer |` stands at line 5: each row is rewritten as an `aicd` block of the closing memo's form" + MENDED("gaps.md") };
    const noBlock = { line: null, why: "gaps.md holds no row block and no `unverified: none` block of the closing memo's form" + MENDED("gaps.md") };
    const refused = { line: null, why: "gaps.md cannot be read at line 5: the row's state is `closed` and it holds no `closure:` line: a closed row says what closed it" + MENDED("gaps.md") };
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps]).toEqual([
      [`${T}/2-g`, `${T}/3-g`, `${T}/8-c`],
      [
        { directory: `${T}/1-g`, rows: [open] },
        { directory: `${T}/4-g`, rows: [{ line: null, why: link + READ }] },
        { directory: `${T}/5-t`, rows: [old] },
        { directory: `${T}/6-n`, rows: [noBlock] },
        { directory: `${T}/7-r`, rows: [refused] },
      ],
    ]);
    // The close names each directory that reads and that no row keeps, and no directory a memo keeps.
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([
      { directory: `${T}/2-g`, why: null },
      { directory: `${T}/3-g`, why: null },
      { directory: `${T}/4-g`, why: link },
      { directory: `${T}/8-c`, why: null },
    ]);
    // A memo whose loose object is cut to half its bytes ends git's batch, and each object is read alone: that directory is kept with git's words, and the open row of the other is still read.
    const object = git(repo, "rev-parse", `HEAD:${T}/3-g/gaps.md`).trim();
    const file = join(repo, ".git", "objects", object.slice(0, 2), object.slice(2));
    const bytes = readFileSync(file);
    chmodSync(file, 0o644);
    writeFileSync(file, bytes.subarray(0, Math.floor(bytes.length / 2)));
    const cut = expect.stringMatching(new RegExp(`^${T}/3-g/gaps\\.md cannot be read: git cannot read its object ${object}: .*${READ}$`, "su")) as unknown as string;
    expect((await planSettle(repo)).keeps).toEqual([
      { directory: `${T}/1-g`, rows: [open] },
      { directory: `${T}/3-g`, rows: [{ line: null, why: cut }] },
      { directory: `${T}/4-g`, rows: [{ line: null, why: link + READ }] },
      { directory: `${T}/5-t`, rows: [old] },
      { directory: `${T}/6-n`, rows: [noBlock] },
      { directory: `${T}/7-r`, rows: [refused] },
    ]);
  });

  it("keeps a directory whose record holds a stage's question with no ruling, naming the question, and removes it once the orchestrator ruled, in the plan and in what a release's settle reads (#2009, S9, S10)", async () => {
    const { repo } = repository();
    const asked = ["ask: 1", "asks: Which store holds the drafts?", "grounds: The frame names none.", "by: proofer", "at: round 1"];
    write(repo, `${T}/1-x/decisions.md`, record(asked));
    commitAll(repo, "docs: a question with no ruling");
    const keeps = [{ directory: `${T}/1-x`, rows: [{ line: 3, why: "question 1, which a stage asked, has no ruling; asks: Which store holds the drafts?" }] }];
    expect(await planSettle(repo)).toMatchObject({ removes: [], keeps });
    expect(await readRemoval(repo, "HEAD", null)).toMatchObject({ removes: [], keeps });
    write(repo, `${T}/1-x/decisions.md`, record(asked, ["decision: 2 chosen", "decided: The kept file.", "grounds: On question 1: It is there.", "by: orchestrator", "state: decided"]));
    commitAll(repo, "docs: its ruling");
    expect(await planSettle(repo)).toMatchObject({ removes: [`${T}/1-x`], keeps: [] });
    expect(await readRemoval(repo, "HEAD", null)).toMatchObject({ removes: [`${T}/1-x`], keeps: [] });
  });

  it("keeps a directory whose released record holds a step that files an issue and stands `left`, whatever the work item's own worktree marks after the merge, reads the release settled with it kept, and removes it once the released record holds the mark (#2015 S23 to S25)", async () => {
    const { base, repo } = repository();
    const does = "File an issue for a finding outside this work: The archive loses a line.";
    const step = (state: string): string[] => ["step: 1", `does: ${does}`, "how: Archive a work item while its pane writes.", "grounds: Owlery sorted it to an issue.", "by: proofer", `state: ${state}`];
    write(repo, `${T}/1-x/decisions.md`, record(step("left")));
    write(repo, `${T}/2-x/decisions.md`, record(DECIDED));
    commitAll(repo, "feat: two released work items");
    const own = join(base, "own");
    git(repo, "worktree", "add", "--quiet", "-b", "work", own);
    write(own, `${T}/1-x/decisions.md`, record(step("taken")));
    commitAll(own, "chore: record that the person took step 1");

    const keeps = [{ directory: `${T}/1-x`, rows: [{ line: 3, why: `step 1, which files an issue, is not marked taken; does: ${does}`, posts: "step 1, which files an issue, is not marked taken", ends: { row: { is: "step", id: 1 }, does: ["take"] } }] }];
    const plan = await planSettle(repo);
    expect(plan).toMatchObject({ removes: [`${T}/2-x`], keeps, blocked: null });
    expect(await readRemoval(repo, "HEAD", null)).toMatchObject({ removes: [`${T}/2-x`], keeps });
    await settleRecords(repo, plan.stamp);
    // The close waits for nothing, and the finding stands in the tree.
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([]);
    expect(git(repo, "show", `HEAD:${T}/1-x/decisions.md`)).toBe(record(step("left")));

    write(repo, `${T}/1-x/decisions.md`, record(step("taken")));
    commitAll(repo, "docs: the issue is filed");
    expect(await planSettle(repo)).toMatchObject({ removes: [`${T}/1-x`], keeps: [] });
  });

  it("keeps a directory whose plan closes one phase and leaves another open, and one whose memo's open row names a later part, on any branch and whichever release shipped it, reads the release settled with them kept, and removes each once its record names no part, for no longer than another row keeps it (#2010's S7, S9, S22)", async () => {
    const { repo } = repository();
    write(repo, `${T}/1-p/frame/plan.md`, planOf("831c70062", ""));
    write(repo, `${T}/2-m/gaps.md`, partMemo("open"));
    write(repo, `${T}/3-w/frame/plan.md`, planOf("`831c7006`", "deferred #7"));
    write(repo, `${T}/4-b/frame/plan.md`, planOf("`831c7006`", ""));
    write(repo, `${T}/4-b/decisions.md`, record(OPEN));
    commitAll(repo, "feat: four released work items");
    const keeps = [
      { directory: `${T}/1-p`, rows: [PHASE_2_ROW] },
      { directory: `${T}/2-m`, rows: [PART_ROW] },
      { directory: `${T}/4-b`, rows: [OPEN_ROW, PHASE_2_ROW] },
    ];
    const plan = await planSettle(repo);
    expect(plan).toMatchObject({ removes: [`${T}/3-w`], keeps, blocked: null });
    git(repo, "tag", "v0.1.0");
    expect(await readRemoval(repo, "HEAD", null)).toMatchObject({ removes: [`${T}/3-w`], keeps });
    git(repo, "switch", "--quiet", "-c", "other");
    expect(await planSettle(repo)).toMatchObject({ removes: [`${T}/3-w`], keeps });
    git(repo, "switch", "--quiet", "main");
    await settleRecords(repo, plan.stamp);
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([]);
    write(repo, `${T}/1-p/frame/plan.md`, planOf("831c70062", "`0123abcd`"));
    write(repo, `${T}/2-m/gaps.md`, partMemo("closed"));
    write(repo, `${T}/4-b/frame/plan.md`, planOf("`831c7006`", "`0123abcd`"));
    commitAll(repo, "feat: the later parts");
    expect(await planSettle(repo)).toMatchObject({ removes: [`${T}/1-p`, `${T}/2-m`], keeps: [{ directory: `${T}/4-b`, rows: [OPEN_ROW] }] });
  });

  it("keeps a directory whose plan is a link, stands in a `frame` that is a link, or is an object git cannot read, with the reader's reason beside each row its other files give, reads every other plan, and reads none in a `frame` that is a file (#2010's S11)", async () => {
    const { repo } = repository();
    write(repo, `${T}/1-l/decisions.md`, record(OPEN));
    mkdirSync(join(repo, `${T}/1-l/frame`), { recursive: true });
    symlinkSync("../../5-p/frame/plan.md", join(repo, `${T}/1-l/frame/plan.md`));
    write(repo, `${T}/2-f/routing.md`, "# Routing\n");
    symlinkSync("../5-p/frame", join(repo, `${T}/2-f/frame`));
    write(repo, `${T}/3-g/frame/plan.md`, planOf("`831c7006`", "", ""));
    write(repo, `${T}/4-n/frame`, "no folder\n");
    write(repo, `${T}/5-p/frame/plan.md`, planOf("`831c7006`", ""));
    commitAll(repo, "docs: the release's records");
    const lost = git(repo, "rev-parse", `HEAD:${T}/3-g/frame/plan.md`).trim();
    rmSync(join(repo, ".git", "objects", lost.slice(0, 2), lost.slice(2)));
    const why = [`${T}/1-l/frame/plan.md is a link, and the settle reads a plan only where one stands`, `${T}/2-f/frame is a link, and the settle reads a plan only where one stands`, `${T}/3-g/frame/plan.md cannot be read: git cannot read its object ${lost}`];
    expect(await readRemoval(repo, "HEAD", null)).toMatchObject({
      removes: [`${T}/4-n`],
      keeps: [
        { directory: `${T}/1-l`, rows: [{ line: null, why: (why[0] ?? "") + READ }, OPEN_ROW] },
        { directory: `${T}/2-f`, rows: [{ line: null, why: (why[1] ?? "") + READ }] },
        { directory: `${T}/3-g`, rows: [{ line: null, why: (why[2] ?? "") + READ }] },
        { directory: `${T}/5-p`, rows: [PHASE_2_ROW] },
      ],
    });
    // The close waits for each directory that no row keeps, with the reason its plan does not read.
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([
      { directory: `${T}/2-f`, why: why[1] },
      { directory: `${T}/3-g`, why: why[2] },
      { directory: `${T}/4-n`, why: null },
    ]);
  });

  it("posts no word of a finding in either body of the settle's pull request, which names the step by its id, its line and its record, also where a line of its step does not read, while the plan holds the words (#2015 S23, the inspection)", async () => {
    const { repo } = repository();
    const step = (id: number, state: string): string[] => [`step: ${String(id)}`, "does: File an issue for a finding outside this work: The page at /Users/x/site shows a token.", "how: Open `/tmp/page.html`. Where: `src/page.ts:4`. Shown: read.", "grounds: Owlery sorted it to an issue on the word of the proofer on what it costs a person: `exposes`.", "by: proofer", `state: ${state}`];
    write(repo, `${T}/1-x/decisions.md`, record(step(3, "left"), REVERSED));
    write(repo, `${T}/2-x/decisions.md`, record(step(1, "left").map((line) => line.replace("how: ", "howto: "))));
    commitAll(repo, "feat: two released work items");
    const { removes, keeps } = await readRemoval(repo, "HEAD", null);
    expect((await planSettle(repo)).keeps).toEqual(keeps);
    expect(keeps.map(({ rows }) => rows[0]?.why)).toEqual([expect.stringContaining("The page at /Users/x/site shows a token."), expect.stringContaining("/tmp/page.html")]);
    const release = { version: "0.12.0", branch: "release/v0.12.0" };
    for (const body of [settleBody(release, removes, keeps), judgedBody({ release, account: "Closed row 1.", left: [], policyRoot: "docs", removes, keeps })]) {
      expect(body).toContain(`- \`${T}/1-x\`\n  - Line 3 of \`decisions.md\`: \`step 3, which files an issue, is not marked taken\`\n`);
      expect(body).toMatch(/- `[^`]*2-x`\n  - Line \d+ of `decisions\.md`: `the reader refuses the line; the directory goes at the settle after a commit that mends decisions\.md, once no other row keeps it, or in a commit that removes the directory`$/mu);
      for (const word of ["token", "/Users/x", "page.html", "exposes"]) expect(body).not.toContain(word);
      // One row above is a press's to end, so the body says where that press stands (#2023, S8).
      expect(body.endsWith(`\n\n${endsRowsSays(release.branch)}`)).toBe(true);
      // A reversal is said in its own words, as before.
      expect(body).toContain("is reversed; decided:");
    }
  });

  it("removes a directory the newest release tag holds too, one an earlier settle kept for a reversal since carried among them (A4)", async () => {
    const { repo } = repository();
    write(repo, `${T}/1-old/decisions.md`, record(REVERSED));
    commitAll(repo, "docs: a release that left a reversal");
    git(repo, "tag", "v1.0.0");
    write(repo, `${T}/1-old/decisions.md`, record(["decision: 1 route", "decided: No framer.", "grounds: Small.", "state: carried #5", "reversal: Frame it."]));
    // Git lists `1-old-2/` before `1-old/`, and the plan lists them in the order of their paths.
    write(repo, `${T}/1-old-2/frame/design.md`, "# Design\n");
    commitAll(repo, "docs: the reversal is carried, and the next release");
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps, plan.blocked]).toEqual([[`${T}/1-old`, `${T}/1-old-2`], [], null]);
    // The close reads the release since the tag alone, so it names the new directory and not the old one.
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([{ directory: `${T}/1-old-2`, why: null }]);
  });

  it("says nothing is left to remove where the commit holds no `threads/`, only a file there, or only directories it keeps, and is not blocked; a removal then is refused and commits nothing (A5)", async () => {
    const { repo } = repository();
    const states: [string, () => void][] = [
      ["no threads", () => undefined],
      ["a file", () => write(repo, `${T}/notes.md`, "# Notes\n")],
      ["kept alone", () => write(repo, `${T}/1-y/decisions.md`, record(OPEN))],
    ];
    for (const [state, make] of states) {
      make();
      if (status(repo) !== "") commitAll(repo, `docs: ${state}`);
      const plan = await planSettle(repo);
      expect([plan.removes, plan.blocked], state).toEqual([[], null]);
      const before = [head(repo), status(repo)];
      await expect(settleRecords(repo, plan.stamp), state).rejects.toThrow(NOTHING_TO_REMOVE_SAYS);
      expect([head(repo), status(repo)], state).toEqual(before);
    }
  });

  it("is blocked by the first that holds of: no records root, no branch, a merge under way, and a path under `threads/` staged, changed or not tracked; a removal is refused with the same sentence and writes nothing (A6, A10)", async () => {
    // No records root, on no branch too: the first that holds is named, and nothing is listed.
    const bare = temporaryRepository();
    cleanups.push(bare.remove);
    git(bare.repo, "checkout", "--quiet", "--detach");
    expect(await planSettle(bare.repo)).toMatchObject({ branch: null, removes: [], keeps: [], blocked: NO_ROOT_SAYS });
    // A branch with no commit yet holds no records root either.
    git(bare.repo, "checkout", "--quiet", "--orphan", "unborn");
    expect(await planSettle(bare.repo)).toMatchObject({ branch: "unborn", commit: "", removes: [], keeps: [], blocked: NO_ROOT_SAYS });

    const { repo } = repository();
    released(repo);
    const refused = async (says: string, removes = [`${T}/1-x`, `${T}/2-x`, `${T}/8-o`]): Promise<void> => {
      const plan = await planSettle(repo);
      expect(plan.blocked).toBe(says);
      // The parts are still listed under the sentence.
      expect(plan.removes).toEqual(removes);
      const before = [head(repo), status(repo)];
      await expect(settleRecords(repo, plan.stamp)).rejects.toThrow(plan.blocked ?? "");
      expect([head(repo), status(repo)]).toEqual(before);
    };
    git(repo, "checkout", "--quiet", "--detach");
    // On no branch, no directory is the branch's own work.
    await refused(NO_BRANCH_SAYS, [`${T}/1-x`, `${T}/2-x`, `${T}/6-w`, `${T}/8-o`]);
    git(repo, "checkout", "--quiet", "main");

    // A merge stopped at a conflict outside the records.
    write(repo, "README.md", "main's\n");
    commitAll(repo, "docs: main's readme");
    git(repo, "checkout", "--quiet", "-b", "side", "HEAD~1");
    write(repo, "README.md", "side's\n");
    commitAll(repo, "docs: side's readme");
    git(repo, "checkout", "--quiet", "main");
    expect(() => git(repo, "merge", "--quiet", "side")).toThrow();
    await refused("A merge is under way in this checkout, so nothing can be committed on its branch. Finish it or abort it, and open this again.");
    git(repo, "merge", "--abort");

    // Staged, changed and not tracked under `threads/`, each named; a file git ignores there is none of them.
    write(repo, ".gitignore", "*.log\n");
    commitAll(repo, "chore: ignore logs");
    write(repo, `${T}/1-x/scratch.log`, "ignored\n");
    expect((await planSettle(repo)).blocked).toBeNull();
    write(repo, `${T}/3-y/decisions.md`, record(REVERSED));
    write(repo, `${T}/2-x/new.md`, "# New\n");
    write(repo, `${T}/1-x/frame/design.md`, "# Design, edited\n");
    git(repo, "add", `${T}/1-x/frame/design.md`);
    await refused(`Git lists ${T}/1-x/frame/design.md, ${T}/2-x/new.md and ${T}/3-y/decisions.md under ${T}/ as staged, changed or not tracked, and Owlery settles the records as the commit holds them. Commit each path or put it back as the commit has it, and open this again.`);
    // Past five paths, the rest are counted.
    for (const name of ["a", "b", "c", "d"]) write(repo, `${T}/8-o/${name}.md`, "# More\n");
    expect((await planSettle(repo)).blocked).toBe(`Git lists ${T}/1-x/frame/design.md, ${T}/2-x/new.md, ${T}/3-y/decisions.md, ${T}/8-o/a.md, ${T}/8-o/b.md and 2 other paths under ${T}/ as staged, changed or not tracked, and Owlery settles the records as the commit holds them. Commit each path or put it back as the commit has it, and open this again.`);
  });
});

describe("the removal read at a commit", () => {
  it("reads a commit the checkout does not stand at, keeps the directory that declares the branch it is given, in the words of a release's branch, and is blocked by no state of the checkout (#239's *Scope* item 4)", async () => {
    const { repo } = repository();
    const commit = released(repo);
    // The checkout stands detached before the release's records, with a file not tracked under `threads/`, which blocks a plan.
    git(repo, "checkout", "--quiet", "--detach", `${commit}~1`);
    write(repo, `${T}/1-x/new.md`, "not tracked\n");
    const before = [head(repo), status(repo)];
    const read = await readRemoval(repo, "main", { name: "main", of: "release" });
    expect(read.commit).toBe(commit);
    expect(read.root).toBe("agentory");
    expect(read.removes).toEqual([`${T}/1-x`, `${T}/2-x`, `${T}/8-o`]);
    const release = { line: null, why: "its routing.md declares the branch main, the release's branch, so it is that branch's own work" + MERGED("main") };
    expect(read.keeps.filter(({ directory }) => directory.endsWith("-w"))).toEqual([
      { directory: `${T}/6-w`, rows: [release] },
      { directory: `${T}/7-w`, rows: [release, OPEN_OWN] },
    ]);
    // Given no branch, the directory that declares one and holds nothing open goes.
    expect((await readRemoval(repo, commit, null)).removes).toEqual([`${T}/1-x`, `${T}/2-x`, `${T}/6-w`, `${T}/8-o`]);
    expect(await readRemoval(repo, `${commit}~2`, null)).toEqual({ commit: git(repo, "rev-parse", `${commit}~2`).trim(), root: null, removes: [], keeps: [] });
    expect([head(repo), status(repo)]).toEqual(before);
  });
});

describe("the settle's commit", () => {
  it("removes the planned directories alone in one commit on the checkout's branch, with the subject, the trailer, the person's identity and the hooks, pushes nothing, and leaves a file git ignores (A2, A10)", async () => {
    const { base, repo } = repository();
    write(repo, ".gitignore", "*.log\n");
    commitAll(repo, "chore: ignore logs");
    const commit = released(repo);
    const origin = join(base, "origin.git");
    git(base, "clone", "--quiet", "--bare", repo, origin);
    git(repo, "remote", "add", "origin", origin);
    const mark = join(base, "hook-ran");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo ran >> '${mark}'`);
    write(repo, `${T}/1-x/scratch.log`, "ignored\n");
    write(repo, "other.txt", "staged by the person\n");
    git(repo, "add", "other.txt");
    const plan = await planSettle(repo);
    await settleRecords(repo, plan.stamp);
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(commit);
    expect(git(repo, "rev-parse", "--abbrev-ref", "HEAD").trim()).toBe("main");
    expect(git(repo, "diff", "--name-status", "--no-renames", commit, "HEAD").split("\n").filter((line) => line !== "")).toEqual([`D\t${T}/1-x/frame/design.md`, `D\t${T}/1-x/trail/gaps.md`, `D\t${T}/2-x/decisions.md`, `D\t${T}/8-o/routing.md`]);
    expect(git(repo, "log", "-1", "--format=%B")).toBe("chore: settle the released work records\n\nAICD-Routing: no work item\n\n");
    expect(git(repo, "log", "-1", "--format=%an <%ae>").trim()).toBe(`${git(repo, "config", "user.name").trim()} <${git(repo, "config", "user.email").trim()}>`);
    expect(readFileSync(mark, "utf8")).toBe("ran\n");
    expect(git(origin, "rev-parse", "main").trim()).toBe(commit);
    // The working tree holds no file of a removed directory but the one git ignores, and what the person staged stays staged.
    expect([existsSync(join(repo, `${T}/1-x/frame`)), existsSync(join(repo, `${T}/2-x`)), existsSync(join(repo, `${T}/8-o`))]).toEqual([false, false, false]);
    expect(readFileSync(join(repo, `${T}/1-x/scratch.log`), "utf8")).toBe("ignored\n");
    expect(status(repo)).toBe("A  other.txt\n");
    // Read again, the plan removes nothing and keeps what it kept.
    const again = await planSettle(repo);
    expect([again.removes, again.keeps, again.blocked]).toEqual([[], plan.keeps, null]);
  });

  it("removes a directory whose name git would read as a pattern, and no directory the pattern would match (A1, A2)", async () => {
    const { repo } = repository();
    write(repo, `${T}/1-a*/frame/design.md`, "# Design\n");
    write(repo, `${T}/1-ab/decisions.md`, record(OPEN));
    const commit = commitAll(repo, "docs: the release's records");
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps.map(({ directory }) => directory)]).toEqual([[`${T}/1-a*`], [`${T}/1-ab`]]);
    await settleRecords(repo, plan.stamp);
    expect(git(repo, "diff", "--name-status", "--no-renames", commit, "HEAD")).toBe(`D\t${T}/1-a*/frame/design.md\n`);
    expect([existsSync(join(repo, `${T}/1-ab/decisions.md`)), status(repo)]).toEqual([true, ""]);
  });

  it.each<[string, (question: string) => string, string[]]>([
    ["adds an open question to a directory it removes", (question) => `cp '${question}' ${T}/1-x/decisions.md && git add --all && git commit --quiet -m 'docs: a question'`, []],
    ["switches the branch", () => "git switch --quiet -c other", [`${T}/1-x`]],
  ])("is refused, with nothing removed, where the person %s while its plan is read (#2156)", async (_what, does, removes) => {
    const { base, repo } = repository();
    write(repo, `${T}/1-x/routing.md`, "# Routing\n");
    commitAll(repo, "docs: the release's records");
    const { stamp } = await planSettle(repo);
    const [question, done] = [join(base, "question.md"), join(base, "done")];
    writeFileSync(question, record(OPEN));
    // The plan's last git: what the person does then changes no answer of the plan.
    gitThat(cleanups, base, `[ ! -e '${done}' ] && case " $* " in *" status "*) true ;; *) false ;; esac`, `echo > '${done}'\n${does(question)}\nexit 0`);
    await expect(settleRecords(repo, stamp)).rejects.toThrow(SETTLE_CHANGED_SAYS);
    expect([existsSync(done), git(repo, "log", "--format=%s", `--grep=${SETTLE_SUBJECT}`), status(repo), existsSync(join(repo, `${T}/1-x/routing.md`))]).toEqual([true, "", "", true]);
    expect((await planSettle(repo)).removes).toEqual(removes);
  });

  it("keeps what the person wrote after its plan was read, where git then refuses the removal, and puts back a file that is gone (#2156)", async () => {
    const { base, repo } = repository();
    const [edited, gone] = [`${T}/1-x/routing.md`, `${T}/1-x/frame/design.md`];
    write(repo, edited, "# Routing\n");
    write(repo, gone, "# Design\n");
    const commit = commitAll(repo, "docs: the release's records");
    const { stamp } = await planSettle(repo);
    const done = join(base, "done");
    gitThat(cleanups, base, `[ ! -e '${done}' ] && case " $* " in *" status "*) true ;; *) false ;; esac`, `echo > '${done}'\necho 'a line of the person' >> ${edited}\nrm ${gone}\nexit 0`);
    await expect(settleRecords(repo, stamp)).rejects.toThrow("local modifications");
    expect([head(repo), readFileSync(join(repo, edited), "utf8"), readFileSync(join(repo, gone), "utf8")]).toEqual([commit, "# Routing\na line of the person\n", "# Design\n"]);
  });

  it("is read as settled by the close's reader: at the settle's commit it names no directory that reads and that no row keeps, and each one it names is one the plan kept with the reader's reason (A3)", async () => {
    const { repo } = repository();
    released(repo);
    git(repo, "checkout", "--quiet", "-b", "settle");
    expect((await readSettledAt(repo, "HEAD")).unsettled.filter((directory) => directory.why === null).map(({ directory }) => directory)).toEqual([`${T}/1-x`, `${T}/2-x`, `${T}/6-w`, `${T}/8-o`]);
    const plan = await planSettle(repo);
    await settleRecords(repo, plan.stamp);
    const unread = plan.keeps.flatMap(({ directory, rows }) => rows.filter((row) => row.line === null).map((row) => ({ directory, why: row.why })));
    // The plan's words are the reader's reason and what ends the row.
    expect((await readSettledAt(repo, "HEAD")).unsettled.map(({ directory, why }) => ({ directory, why: `${why ?? ""}${READ}` }))).toEqual(unread);
    expect(unread.map(({ directory }) => directory)).toEqual([`${T}/4-z`, `${T}/5-z`, `${T}/9-l`]);
  });

  it("puts each removed file back in the index and the working tree where a hook refuses the commit, where the commit runs past its bound, and where the daemon's close ends it, and says why (A8, A9)", async () => {
    const { base, repo } = repository();
    const commit = released(repo);
    const design = readFileSync(join(repo, `${T}/1-x/frame/design.md`), "utf8");
    const putBack = (): void => {
      expect([head(repo), status(repo)]).toEqual([commit, ""]);
      expect(readFileSync(join(repo, `${T}/1-x/frame/design.md`), "utf8")).toBe(design);
      expect(existsSync(join(repo, ".git", "index.lock"))).toBe(false);
    };
    standIn(join(repo, ".git/hooks/pre-commit"), "echo 'the hook refuses the settle' >&2\nexit 1");
    await expect(settleRecords(repo, (await planSettle(repo)).stamp)).rejects.toThrow("the hook refuses the settle");
    putBack();

    // A hook that notes its process and never ends.
    const noted = join(base, "hook-pids.txt");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo $$ >> '${noted}'\nwhile [ ! -e '${join(base, "never")}' ] && [ -e "$0" ]; do sleep 0.2; done`);
    const started = (): number[] => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    cleanups.unshift(() => {
      for (const pid of started()) if (runs(pid)) process.kill(pid, "SIGKILL");
    });
    await expect(settleRecords(repo, (await planSettle(repo)).stamp, { limitMs: 2000 })).rejects.toThrow("git commit did not end in 2 seconds and was ended");
    putBack();
    const ended = new AbortController();
    const settling = settleRecords(repo, (await planSettle(repo)).stamp, { ended: ended.signal });
    await until(() => (started().length === 2 ? true : undefined), "the second commit's hook to start");
    ended.abort();
    await expect(settling).rejects.toThrow("the commit was ended");
    putBack();
    rmSync(join(repo, ".git/hooks/pre-commit"));
  });
});
