// layer: process
// The settle's removal in a repository's main checkout
// (`src/daemon/settle-removal.ts`): the plan of the commit that removes each
// work item's directory Owlery's settle reader does not keep, read at the
// commit the checkout stands at, with what blocks it, and the commit itself,
// with what it puts back where git refuses it or it is ended. Each case runs
// in a temporary repository, never in Owlery's own. The daemon's handling of
// the two requests stands in `daemon-settle.test.ts`.
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { NOTHING_TO_REMOVE_SAYS, NO_BRANCH_SAYS, NO_ROOT_SAYS, SETTLE_SUBJECT, planSettle, settleRecords } from "../src/daemon/settle-removal";
import { readSettledAt } from "../src/daemon/settle";
import { MARKER } from "../src/shared/protocol-repository";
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
const OPEN_ROW = { line: 3, why: "question 2 is open; asks: May the run push the branch to `origin`?" };
const REVERSED_ROW = { line: 10, why: "decision 1 is reversed; decided: The work item runs through the review chain, with no framer.; reversal: Frame it first: the change reaches the protocol." };

/** The `routing.md` of a work item on a branch. */
const routing = (branch: string): string => ["# Routing: x", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Destination | open the pull request |", "| Implementation | crafter |", `| Branch | ${branch} |`, ""].join("\n");

const T = "agentory/threads";
/** The row of a directory the checkout's branch declares, as the plan words it. */
const own = (branch: string) => ({ line: null, why: `its routing.md declares the branch ${branch}, which this checkout stands on, so it is that branch's own work` });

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
      { directory: `${T}/4-z`, rows: [{ line: null, why: `${T}/4-z/decisions.md is a link, and the settle reads a record only where one stands` }] },
      { directory: `${T}/5-z`, rows: [{ line: null, why: `${T}/5-z/decisions.md cannot be read: git holds ${submodule} there as a commit, not a file` }] },
      { directory: `${T}/6-w`, rows: [own("main")] },
      { directory: `${T}/7-w`, rows: [own("main"), OPEN_ROW] },
      { directory: `${T}/9-l`, rows: [{ line: null, why: `${T}/9-l is a link, and the settle reads a work item's directory only where one stands` }] },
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
      { directory: `${T}/1-r`, rows: [{ line: null, why: `${T}/1-r/decisions.md cannot be read: git cannot read its object ${record1}` }] },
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
    const why = expect.stringMatching(new RegExp(`^${T}/1-r/decisions\\.md cannot be read: git cannot read its object ${object}: (?!Command failed)\\S`, "u")) as unknown as string;
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps]).toEqual([
      [`${T}/1-b`],
      [
        { directory: `${T}/1-r`, rows: [{ line: null, why }] },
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
    const failed = (directory: string, object: string): string => `${T}/${directory}/decisions.md cannot be read: git cannot read its object ${object}: Command failed: git -C ${repo} cat-file blob ${object}`;
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps]).toEqual([
      [`${T}/3-d`],
      [
        { directory: `${T}/1-k`, rows: [{ line: null, why: failed("1-k", killed) }] },
        { directory: `${T}/2-q`, rows: [{ line: null, why: failed("2-q", quiet) }] },
        { directory: `${T}/4-s`, rows: [OPEN_ROW] },
      ],
    ]);
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([
      { directory: `${T}/1-k`, why: failed("1-k", killed) },
      { directory: `${T}/2-q`, why: failed("2-q", quiet) },
      { directory: `${T}/3-d`, why: null },
    ]);
  });

  it("keeps a directory whose `gaps.md` holds an open row of `## Not verified`, naming the row, and removes one whose rows there are closed or that lists `- nothing`, in the plan and in the close's reader (A1, A3)", async () => {
    const { repo } = repository();
    /** A closing memo whose `## Not verified` holds those lines, and whose `## Not done` holds a table that is no row of it. */
    const memo = (...lines: string[]): string => ["# Closing memo: x", "", "## Not verified", "", ...lines, "", "## Not done", "", "| Item | Who must answer |", "|---|---|", "| A row of another section | the crafter |", ""].join("\n");
    const TABLE = ["| Item | Who must answer |", "|---|---|"];
    write(repo, `${T}/1-g/gaps.md`, memo(...TABLE, "| closed The screenshot run. | the orchestrator |", "| The run on GitHub's runner \\| macOS | the orchestrator, at the checks |"));
    write(repo, `${T}/2-g/gaps.md`, memo("- nothing", "  why: Every run was taken,", "    the run on the real path among them."));
    // Words that do not repeat, so the object compresses to more than its head, and half of it still holds the head git reads first.
    const long = Array.from({ length: 400 }, (_, n) => `word${String((n * 7919) % 1009)}`).join(" ");
    write(repo, `${T}/3-g/gaps.md`, memo(...TABLE, `| closed ${long} | the orchestrator |`));
    write(repo, `${T}/4-g/frame/design.md`, "# Design\n");
    // A heading indented by a space is no line the form writes, so the memo is unread and its directory is kept, whatever the open row under it belongs to.
    write(repo, `${T}/5-i/gaps.md`, ["# Closing memo: x", "", "## Not verified", "", ...TABLE, "| closed The screenshot run | seen |", "", " ## Not done", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |", ""].join("\n"));
    write(repo, `${T}/6-o/gaps.md`, memo("- nothing"));
    // Prose under `## Not done` that names the words `not verified` is a line the form writes, and holds no row, so the directory goes.
    write(repo, `${T}/7-k/gaps.md`, ["# Closing memo: x", "", "## Not verified", "", "- nothing", "", "## Not done", "", "Not 확인 verified is a note in two scripts, and holds no row.", ""].join("\n"));
    // Each line a closing memo writes, in each section, and the field `why:` at no indent: the memo reads, its one row is closed, and the directory goes.
    write(repo, `${T}/8-p/gaps.md`, ["# Closing memo: x", "", "## Scope confirmation", "", "The scope holds two phases.", "2 phases.", "*Both* phases.", "_Both_ phases.", "`gaps.md` is read.", "(Both phases.)", '"Both" phases.', "1234567890. phases, a number too long to open a list.", "![The dialog](a.png)", "- A phase.", "- *A* phase.", "- `a` phase.", "- 2 phases.", "- _a_ phase.", "- (a) phase.", '- "a" phase.', "- ![The dialog](a.png)", "  - A phase inside.", "  ![The dialog](a.png)", "**Both** phases.", "", "## Not verified", "", ...TABLE, "| closed The run | seen |", "", "## Not done", "", "Nothing.", "| A | B |", "|---|---|", "| a | b |", ""].join("\n"));
    write(repo, `${T}/9-w/gaps.md`, memo("- nothing", "why: Every run was taken."));
    // Lines that end in a carriage return or in spaces are read as the same lines without them.
    write(repo, `${T}/10-c/gaps.md`, ["# Closing memo: x", "", "## Not verified  ", "", ...TABLE, "| closed The run | seen |  ", "", "## Not done", "", "Nothing.", ""].join("\r\n"));
    symlinkSync("../1-g/gaps.md", join(repo, `${T}/4-g/gaps.md`));
    commitAll(repo, "docs: the release's records");
    const open = { line: null, why: "a row of gaps.md's Not verified is open at line 8; item: The run on GitHub's runner | macOS; who must answer: the orchestrator, at the checks" };
    const link = `${T}/4-g/gaps.md is a link, and the settle reads a closing memo only where one stands`;
    const indented = { line: null, why: "gaps.md's Not verified cannot be read: line 9 is no line the closing memo's form writes there" };
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps]).toEqual([
      [`${T}/10-c`, `${T}/2-g`, `${T}/3-g`, `${T}/6-o`, `${T}/7-k`, `${T}/8-p`, `${T}/9-w`],
      [
        { directory: `${T}/1-g`, rows: [open] },
        { directory: `${T}/4-g`, rows: [{ line: null, why: link }] },
        { directory: `${T}/5-i`, rows: [indented] },
      ],
    ]);
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([
      { directory: `${T}/10-c`, why: null },
      { directory: `${T}/2-g`, why: null },
      { directory: `${T}/3-g`, why: null },
      { directory: `${T}/4-g`, why: link },
      { directory: `${T}/6-o`, why: null },
      { directory: `${T}/7-k`, why: null },
      { directory: `${T}/8-p`, why: null },
      { directory: `${T}/9-w`, why: null },
    ]);
    // A memo whose loose object is cut to half its bytes ends git's batch, and each object is read alone: that directory is kept with git's words, and the open row of the other is still read. A directory an open row of its memo alone keeps is not named by the close's reader.
    const object = git(repo, "rev-parse", `HEAD:${T}/3-g/gaps.md`).trim();
    const file = join(repo, ".git", "objects", object.slice(0, 2), object.slice(2));
    const bytes = readFileSync(file);
    chmodSync(file, 0o644);
    writeFileSync(file, bytes.subarray(0, Math.floor(bytes.length / 2)));
    const cut = expect.stringMatching(new RegExp(`^${T}/3-g/gaps\\.md cannot be read: git cannot read its object ${object}: `, "u")) as unknown as string;
    expect((await planSettle(repo)).keeps).toEqual([
      { directory: `${T}/1-g`, rows: [open] },
      { directory: `${T}/3-g`, rows: [{ line: null, why: cut }] },
      { directory: `${T}/4-g`, rows: [{ line: null, why: link }] },
      { directory: `${T}/5-i`, rows: [indented] },
    ]);
  });

  it("keeps a directory whose `gaps.md` it cannot read in the form's shape, or whose row opens with a word that is not `closed`, naming why, in the plan and in the close's reader (A1, A3)", async () => {
    const { repo } = repository();
    const TABLE = ["| Item | Who must answer |", "|---|---|"];
    const memo = (...lines: string[]): string => ["# Closing memo: x", "", ...lines, ""].join("\n");
    write(repo, `${T}/1-h/gaps.md`, memo("## Not Verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/2-p/gaps.md`, memo("## Not verified", "", "The run on GitHub's runner waits for the orchestrator."));
    write(repo, `${T}/3-c/gaps.md`, memo("## Not verified", "", ...TABLE, "| closed: the run on GitHub's runner is still to take | the orchestrator |"));
    write(repo, `${T}/4-t/gaps.md`, memo("## Not verified", "", ...TABLE, "| closed The screenshot run | seen |", "", ...TABLE, "| closed The other run | seen |"));
    write(repo, `${T}/5-n/gaps.md`, memo("## Not verified", "", "- nothing", "- the run on GitHub's runner"));
    write(repo, `${T}/6-l/gaps.md`, memo("## Not verified", "", "- none"));
    write(repo, `${T}/8-d/gaps.md`, memo("## Not verified", "", "| Item | Who must answer |", "| closed The screenshot run | seen |"));
    write(repo, `${T}/9-s/gaps.md`, memo("## Not verified", "", ...TABLE, "| closed The screenshot run | seen |", "", "## Not verified", "", ...TABLE, "| closed The other run | seen |"));
    write(repo, `${T}/10-b/gaps.md`, memo("## Not verified", "", ...TABLE, "| closed | the orchestrator |"));
    write(repo, `${T}/7-w/gaps.md`, memo("## Not verified", "", "| Item | Who answers |", "|---|---|", "| closed The screenshot run | seen |"));
    write(repo, `${T}/11-u/gaps.md`, memo("## Not verified", "", ...TABLE, "| closed The screenshot run | seen |", "", "### Phase 2", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/12-e/gaps.md`, memo("## Not verified", "", "- nothing", "  why:"));
    write(repo, `${T}/13-f/gaps.md`, memo("## Not verified", "", "- nothing", "  file: the run on GitHub's runner"));
    write(repo, `${T}/14-m/gaps.md`, memo("## Not verified", "", "- nothing", "  why: Every run was taken.", "- the run on GitHub's runner"));
    // A heading the form does not write, in any spelling, keeps the memo unread at its line, so no second section can end the first, or stand after another heading, and drop the open row under it.
    write(repo, `${T}/15-i/gaps.md`, memo("## Not verified", "", ...TABLE, "| closed The screenshot run | seen |", "", " ## Not verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/16-t/gaps.md`, memo("## Not verified", "", "- nothing", "", "##\tNot verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/17-l/gaps.md`, memo("## Not verified", "", "- nothing", "", "##  Not \t verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/18-m/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not verified ##", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/19-h/gaps.md`, memo("## Not verified", "", "- nothing", "", "#   NOT VERIFIED  #", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/20-s/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "nothing", "", "Not verified", "------------", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/21-w/gaps.md`, memo("## Not verified", "", "- nothing", "", "## **Not verified:**", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/22-p/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not verified (phase 2)", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/23-x/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "The run on GitHub's runner is not verified yet."));
    // A table outside `## Not verified` and `## Not done`, under a heading spelt with an entity, set over two lines or with another word, keeps the memo unread, before the section as after it.
    write(repo, `${T}/25-e/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not&nbsp;verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/26-s/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "nothing", "", "Not", "verified", "---", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/27-b/gaps.md`, memo("## Not&nbsp;verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |", "", "## Not verified", "", "- nothing"));
    write(repo, `${T}/28-y/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not yet verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/29-g/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not yet verified", "", "Item | Who must answer", " :--- | --- ", "The run on GitHub's runner | the orchestrator"));
    write(repo, `${T}/30-h/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not yet verified", "", "<table><tr><td>The run on GitHub's runner</td><td>the orchestrator</td></tr></table>"));
    // A table inside a block quote or a list item, a quoted heading, and a `## Not done` inside a fence or indented as code: none is a line the form writes, so each keeps the memo unread whatever it hides. Prose that names the words is one the form writes, and lets its directory go.
    const F = "```";
    write(repo, `${T}/31-q/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not yet verified", "", "> | Item | Who must answer |", "> |---|---|", "> | The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/32-l/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not yet verified", "", "10. The runs", "", "    | Item | Who must answer |", "    |---|---|", "    | The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/33-f/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not yet verified", "", F, "## Not done", F, "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/35-c/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not yet verified", "", "    ## Not done", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/34-j/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "> ## Not yet verified", ">", "> | Item | Who must answer |", "> |---|---|", "> | The run on GitHub's runner | the orchestrator |"));
    // A heading spelt with an entity, a letter of another script or a tag, and a line that opens with a tag, over an open row: no heading the form writes (#1608).
    write(repo, `${T}/36-e/gaps.md`, memo("## Not verified", "", "- nothing", "", "## N&#111;t verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/37-k/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not v\u0435rified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/38-t/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not<br>verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/39-h/gaps.md`, memo("## Not verified", "", "- nothing", "", "<h2>Not verified</h2>", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    // Each line the whitelist refuses at its line alone: a numbered item, a fence of either mark, an underline of either mark, a heading out of order, a table outside `## Not done`, a line opening with a tag, a line before any heading, a second title, a delimiter in prose and a second delimiter row.
    write(repo, `${T}/40-n/gaps.md`, memo("## Scope confirmation", "", "1. The runs", "", "## Not verified", "", "- nothing"));
    write(repo, `${T}/41-f/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", F, "The run", F));
    write(repo, `${T}/42-t/gaps.md`, memo("## Scope confirmation", "", "~~~", "", "## Not verified", "", "- nothing"));
    write(repo, `${T}/43-u/gaps.md`, memo("## Scope confirmation", "", "The scope", "---", "", "## Not verified", "", "- nothing"));
    write(repo, `${T}/44-o/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Scope confirmation", "", "The scope"));
    write(repo, `${T}/45-p/gaps.md`, memo("## Scope confirmation", "", ...TABLE, "| The run | the orchestrator |", "", "## Not verified", "", "- nothing"));
    write(repo, `${T}/46-a/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "<details>"));
    write(repo, `${T}/47-w/gaps.md`, memo("The scope", "", "## Not verified", "", "- nothing"));
    write(repo, `${T}/48-x/gaps.md`, memo("# Closing memo: y", "", "## Not verified", "", "- nothing"));
    write(repo, `${T}/49-d/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "The run --|-- holds a delimiter."));
    write(repo, `${T}/50-r/gaps.md`, memo("## Not verified", "", ...TABLE, "| closed The run | seen |", "|---|---|"));
    write(repo, `${T}/51-y/gaps.md`, memo("## Scope confirmation", "", "The scope", "===", "", "## Not verified", "", "- nothing"));
    // A memo that reads to its end and still lacks its section, a row under its table or a delimiter row under its head, and a row of three cells.
    write(repo, `${T}/52-v/gaps.md`, memo("## Scope confirmation", "", "The scope", "", "## Not done", "", "Nothing."));
    write(repo, `${T}/53-z/gaps.md`, memo("## Not verified", "", "## Not done", "", "Nothing."));
    write(repo, `${T}/54-h/gaps.md`, memo("## Not verified", "", "| Item | Who must answer |"));
    write(repo, `${T}/55-c/gaps.md`, memo("## Not verified", "", ...TABLE, "| closed The run | seen | the orchestrator |"));
    // A heading of any level, or a list's marker where an item's text opens, in prose: each opens a block that can hold a second section over an open table. Inside the block `- nothing`, a line four spaces in that opens no text, or that holds a delimiter: it can stand a heading or a table inside the item.
    write(repo, `${T}/56-h/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "### Not verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/57-s/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "* ## Not verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/58-l/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "- 1. ## Not verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/59-r/gaps.md`, memo("## Not verified", "", "- nothing", "  why: Every run was taken.", "    | Item | Who must answer |", "    |---|---|", "    | The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/60-q/gaps.md`, memo("## Not verified", "", "- nothing", "  why: Every run was taken.", "    ## Not yet verified", "    The run on GitHub's runner waits for the orchestrator."));
    write(repo, `${T}/61-d/gaps.md`, memo("## Not verified", "", "- nothing", "  why: Every run was taken,", "    the run --|-- holds a delimiter."));
    // Prose two spaces in that is no image, and a reason that continues with a list's marker or a fence: each is refused at its line alone.
    write(repo, `${T}/62-i/gaps.md`, memo("## Scope confirmation", "", "- A phase.", "  The phase adds a line.", "", "## Not verified", "", "- nothing"));
    write(repo, `${T}/63-s/gaps.md`, memo("## Not verified", "", "- nothing", "  why: Every run was taken,", "    * ## Not yet verified"));
    write(repo, `${T}/64-n/gaps.md`, memo("## Not verified", "", "- nothing", "  why: Every run was taken,", "    1. ## Not yet verified"));
    write(repo, `${T}/65-f/gaps.md`, memo("## Not verified", "", "- nothing", "  why: Every run was taken,", `    ${F}`, "    ## Not yet verified", `    ${F}`));
    // A carriage return that no line feed follows ends a line in Markdown, so the line after it can open a heading or a table that no entry reads: in prose, in the title and in the field `why:`.
    write(repo, `${T}/66-r/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "Nothing.\r## Not verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/67-t/gaps.md`, [`# Closing memo: x\r\r## Not verified\r\r${TABLE.join("\r")}\r| The run on GitHub's runner | the orchestrator |`, "", "## Not verified", "", "- nothing", ""].join("\n"));
    write(repo, `${T}/68-w/gaps.md`, memo("## Not verified", "", "- nothing", `  why: Every run was taken.\r\r${TABLE.join("\r")}\r| The run on GitHub's runner | the orchestrator |`));
    write(repo, `${T}/24-n/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not\u00a0verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    commitAll(repo, "docs: the release's records");
    const unread = (why: string): { line: null; why: string } => ({ line: null, why: `gaps.md's Not verified cannot be read: ${why}` });
    /** The entry of a line that is none the closing memo's form writes. */
    const outside = (line: number): { line: null; why: string } => unread(`line ${String(line)} is no line the closing memo's form writes there`);
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps]).toEqual([
      [`${T}/23-x`],
      [
        { directory: `${T}/1-h`, rows: [outside(3)] },
        { directory: `${T}/10-b`, rows: [{ line: null, why: "a row of gaps.md's Not verified is open at line 7; item: closed; who must answer: the orchestrator" }] },
        { directory: `${T}/11-u`, rows: [outside(9)] },
        { directory: `${T}/12-e`, rows: [unread("the block `- nothing` at line 5 holds its field `why:` with no reason")] },
        { directory: `${T}/13-f`, rows: [outside(6)] },
        { directory: `${T}/14-m`, rows: [outside(7)] },
        { directory: `${T}/15-i`, rows: [outside(9)] },
        { directory: `${T}/16-t`, rows: [outside(7)] },
        { directory: `${T}/17-l`, rows: [outside(7)] },
        { directory: `${T}/18-m`, rows: [outside(7)] },
        { directory: `${T}/19-h`, rows: [outside(7)] },
        { directory: `${T}/2-p`, rows: [outside(5)] },
        { directory: `${T}/20-s`, rows: [outside(12)] },
        { directory: `${T}/21-w`, rows: [outside(7)] },
        { directory: `${T}/22-p`, rows: [outside(7)] },
        { directory: `${T}/24-n`, rows: [outside(7)] },
        { directory: `${T}/25-e`, rows: [outside(7)] },
        { directory: `${T}/26-s`, rows: [outside(13)] },
        { directory: `${T}/27-b`, rows: [outside(3)] },
        { directory: `${T}/28-y`, rows: [outside(7)] },
        { directory: `${T}/29-g`, rows: [outside(7)] },
        { directory: `${T}/3-c`, rows: [{ line: null, why: "a row of gaps.md's Not verified is open at line 7; item: closed: the run on GitHub's runner is still to take; who must answer: the orchestrator" }] },
        { directory: `${T}/30-h`, rows: [outside(7)] },
        { directory: `${T}/31-q`, rows: [outside(7)] },
        { directory: `${T}/32-l`, rows: [outside(7)] },
        { directory: `${T}/33-f`, rows: [outside(7)] },
        { directory: `${T}/34-j`, rows: [outside(9)] },
        { directory: `${T}/35-c`, rows: [outside(7)] },
        { directory: `${T}/36-e`, rows: [outside(7)] },
        { directory: `${T}/37-k`, rows: [outside(7)] },
        { directory: `${T}/38-t`, rows: [outside(7)] },
        { directory: `${T}/39-h`, rows: [outside(7)] },
        { directory: `${T}/4-t`, rows: [outside(9)] },
        { directory: `${T}/40-n`, rows: [outside(5)] },
        { directory: `${T}/41-f`, rows: [outside(9)] },
        { directory: `${T}/42-t`, rows: [outside(5)] },
        { directory: `${T}/43-u`, rows: [outside(6)] },
        { directory: `${T}/44-o`, rows: [outside(7)] },
        { directory: `${T}/45-p`, rows: [outside(5)] },
        { directory: `${T}/46-a`, rows: [outside(9)] },
        { directory: `${T}/47-w`, rows: [outside(3)] },
        { directory: `${T}/48-x`, rows: [outside(3)] },
        { directory: `${T}/49-d`, rows: [outside(9)] },
        { directory: `${T}/5-n`, rows: [outside(6)] },
        { directory: `${T}/50-r`, rows: [outside(8)] },
        { directory: `${T}/51-y`, rows: [outside(6)] },
        { directory: `${T}/52-v`, rows: [unread("it holds no section headed `## Not verified`")] },
        { directory: `${T}/53-z`, rows: [unread("the section is empty")] },
        { directory: `${T}/54-h`, rows: [unread("its table `| Item | Who must answer |` has no delimiter row")] },
        { directory: `${T}/55-c`, rows: [outside(7)] },
        { directory: `${T}/56-h`, rows: [outside(9)] },
        { directory: `${T}/57-s`, rows: [outside(9)] },
        { directory: `${T}/58-l`, rows: [outside(9)] },
        { directory: `${T}/59-r`, rows: [outside(7)] },
        { directory: `${T}/6-l`, rows: [outside(5)] },
        { directory: `${T}/60-q`, rows: [outside(7)] },
        { directory: `${T}/61-d`, rows: [outside(7)] },
        { directory: `${T}/62-i`, rows: [outside(6)] },
        { directory: `${T}/63-s`, rows: [outside(7)] },
        { directory: `${T}/64-n`, rows: [outside(7)] },
        { directory: `${T}/65-f`, rows: [outside(7)] },
        { directory: `${T}/66-r`, rows: [outside(9)] },
        { directory: `${T}/67-t`, rows: [outside(1)] },
        { directory: `${T}/68-w`, rows: [outside(6)] },
        { directory: `${T}/7-w`, rows: [outside(5)] },
        { directory: `${T}/8-d`, rows: [outside(6)] },
        { directory: `${T}/9-s`, rows: [outside(9)] },
      ],
    ]);
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([{ directory: `${T}/23-x`, why: null }]);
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

  it("is read as settled by the close's reader: at the settle's commit it names no directory that reads and that no row keeps, and each one it names is one the plan kept with the reader's reason (A3)", async () => {
    const { repo } = repository();
    released(repo);
    git(repo, "checkout", "--quiet", "-b", "settle");
    expect((await readSettledAt(repo, "HEAD")).unsettled.filter((directory) => directory.why === null).map(({ directory }) => directory)).toEqual([`${T}/1-x`, `${T}/2-x`, `${T}/6-w`, `${T}/8-o`]);
    const plan = await planSettle(repo);
    await settleRecords(repo, plan.stamp);
    const unread = plan.keeps.flatMap(({ directory, rows }) => rows.filter((row) => row.line === null).map((row) => ({ directory, why: row.why })));
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual(unread);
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
