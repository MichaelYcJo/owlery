// layer: process
// The path of a work item as git holds its records
// (`src/daemon/work-path-reads.ts`, #724's `frame/design.md` *The order of
// the steps*): the order the commits of the branch give, a part that merged by
// a squash, a branch that was rewritten, a base that removed the records or
// that holds the whole branch, and how many gits one reading takes.
import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { pathSent, readWorkPath } from "../src/daemon/work-path-reads";
import type { WorkPath } from "../src/shared/protocol-path";
import { gateRecord } from "./chain-roles";
import { type Cleanups, DIRECTORY, NAME, commitAll, head, write } from "./chain-work-item";
import { planOf } from "./part-records";
import { inspectionsOf, reviewOf, shown } from "./path-records";
import { git, temporaryRepository, traced } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const BRANCH = "feat/x";
const PLAN = "frame/plan.md";

/** Writes records of the work item, each by its path from its directory, and commits them. */
function record(repo: string, records: Record<string, string>): void {
  for (const [path, text] of Object.entries(records)) write(repo, `${DIRECTORY}/${path}`, text);
  commitAll(repo, "docs: record");
}

/** A commit of code. */
function code(repo: string, text: string): string {
  write(repo, "code.txt", text);
  return commitAll(repo, "feat: code");
}

/** The first part of the work, built, reviewed, tested and cleared on its branch, whose records then name commits of the branch. */
const partOne = world(() => {
  const made = temporaryRepository();
  const { repo } = made;
  // Another work item's record, in a directory whose name is as long, which no path of this one holds.
  write(repo, `${DIRECTORY.replace(/[^/]+$/u, (name) => `x${name.slice(1)}`)}/trail/rounds/round-9.md`, "# Review round 9: x\n");
  const base = commitAll(repo, "docs: record another work item");
  git(repo, "checkout", "--quiet", "-b", BRANCH);
  record(repo, { [PLAN]: planOf("", "") });
  const phase = code(repo, "one");
  record(repo, { [PLAN]: planOf(phase.slice(0, 9), "") });
  const read = head(repo);
  const fix = code(repo, "one, fixed");
  record(repo, reviewOf(1, read, { 1: `fixed ${fix.slice(0, 9)}` }));
  const tested = head(repo);
  record(repo, { "trail/gate.md": gateRecord(NAME, [[tested, base]]) });
  record(repo, inspectionsOf([head(repo), "cleared"]));
  return Promise.resolve({ base: made.base, repo, from: base, phase });
});
const PART_ONE = ["Plan: 2 phases", "Phase 1", "Review 1: 1 problem", "Fixes: 1 fixed", "Tests: passed", "Inspection: cleared"];

/** A copy of the first part, with the reading of its path. */
async function given() {
  const { repo, from } = await partOne.copy(cleanups);
  const item = { branch: BRANCH, baseBranch: "main", baseCommit: from };
  const read = (more: Partial<typeof item> = {}): Promise<WorkPath | null> => readWorkPath({ ...item, ...more }, { folder: repo, directory: join(repo, DIRECTORY) });
  /** Merges the branch into `main` by a squash, and `main` into the branch. */
  const squashed = (): void => {
    git(repo, "checkout", "--quiet", "main");
    git(repo, "merge", "--quiet", "--squash", BRANCH);
    git(repo, "commit", "--quiet", "-m", "feat: the first part");
    git(repo, "checkout", "--quiet", BRANCH);
    // The branch goes on from the base's commit, so the commits its first records name are its own no more.
    git(repo, "reset", "--quiet", "--hard", "main");
  };
  return { repo, from, read, squashed };
}

describe("the path of a work item as git holds it", () => {
  it("stands in the order of the branch's commits, read at its head and from no file of the worktree, by four gits (S1)", async () => {
    const { repo, read } = await given();
    write(repo, `${DIRECTORY}/${PLAN}`, planOf("", ""));
    let path: WorkPath | null = null;
    const gits = await traced(async () => {
      path = await read();
    });
    expect(path).toMatchObject({ head: head(repo), earlier: [], unplaced: [], unread: [], unverified: null });
    expect(shown(path!.steps)).toEqual(PART_ONE);
    // A path takes as many gits whatever the count of its phases and reviews: a fifth reads the base, where a step's commit is not on the branch.
    expect(gits.filter((args) => !args.includes("config"))).toHaveLength(4);
  });

  it("sets the part that merged by a squash in its own group, by five gits, and reads the later steps after it (S3)", async () => {
    const { repo, read, squashed } = await given();
    squashed();
    const phase = code(repo, "two");
    record(repo, { [PLAN]: planOf(git(repo, "show", `HEAD:${DIRECTORY}/${PLAN}`).match(/[0-9a-f]{9}/u)![0], phase) });
    record(repo, reviewOf(2, head(repo)));
    let path: WorkPath | null = null;
    const gits = await traced(async () => {
      path = await read();
    });
    expect(shown(path!.earlier)).toEqual(PART_ONE.filter((step) => !/^(?:Plan|Fixes)/u.test(step)));
    expect([shown(path!.steps), path!.unplaced]).toEqual([["Plan: 2 phases", "Phase 2", "Review 2: no problem"], []]);
    expect(gits.filter((args) => !args.includes("config"))).toHaveLength(5);
  });

  it("gives no order to steps whose commits a rewritten branch holds no more and whose records the base lacks (S5)", async () => {
    const { repo, from, read } = await given();
    git(repo, "reset", "--quiet", "--soft", from);
    git(repo, "commit", "--quiet", "-m", "feat: all of it, in one commit");
    const path = await read();
    expect([shown(path!.steps), shown(path!.unplaced), path!.earlier]).toEqual([PART_ONE.slice(0, 1), PART_ONE.slice(1), []]);
  });

  it("holds every step at the branch's head once the base merged the work and removed its records (S8)", async () => {
    const { repo, read } = await given();
    git(repo, "checkout", "--quiet", "main");
    git(repo, "merge", "--quiet", "--squash", BRANCH);
    rmSync(join(repo, DIRECTORY), { recursive: true });
    commitAll(repo, "feat: the work, settled");
    expect(shown((await read())!.steps)).toEqual(PART_ONE);
  });

  it("keeps the order where the base holds the branch's own commits, as after a merge that made no squash", async () => {
    const { repo, read } = await given();
    git(repo, "branch", "--force", "main", BRANCH);
    expect(shown((await read())!.steps)).toEqual(PART_ONE);
  });

  it("reads the base as the remote's branch where no local one has its name, and as the commit the work was made from where neither does", async () => {
    const { repo, from, read, squashed } = await given();
    squashed();
    git(repo, "update-ref", "refs/remotes/origin/main", "main");
    expect(shown((await read({ baseBranch: "origin/main" }))!.earlier)).toContain("Phase 1");
    // The branch's own commits since that commit hold the squash and none of the first part's.
    expect((await read({ baseBranch: "gone", baseCommit: from }))!.unplaced).toHaveLength(5);
  });

  it("is null where the head holds no directory of the work item, and is refused where the branch is gone, in the words that name it (S8)", async () => {
    const { repo, read } = await given();
    expect(await readWorkPath({ branch: "main", baseBranch: null, baseCommit: null }, { folder: repo, directory: join(repo, DIRECTORY) })).toBeNull();
    await expect(read({ branch: "feat/gone" })).rejects.toThrow("Owlery cannot read the head of the branch feat/gone.");
  });

  it("names a record past the size Owlery reads as not read, and draws the other steps", async () => {
    const { repo, read } = await given();
    record(repo, { "inspection.md": "x".repeat(5 * 1024 * 1024) });
    const path = await read();
    expect([shown(path!.steps), path!.unread]).toEqual([PART_ONE.slice(0, -1), ["inspection.md"]]);
  });
});

describe("the path as a client is sent it", () => {
  it("holds each text of a record cut at 2000 characters, whatever step or list it stands in", () => {
    const long = "가".repeat(3000);
    const cut = "가".repeat(2000);
    const path: WorkPath = { head: "h", steps: [{ kind: "review", record: "r", number: 1, must: 0, should: 0, fixed: 0, putOff: 0, putOffTo: [], rejected: 0, open: 1, problems: [long], returns: [] }], earlier: [{ kind: "phase", record: "p", number: 1, says: long }], unplaced: [], unread: [], phases: [{ number: 1, state: "built", says: long }], unverified: null, buildAfter: [3], order: [{ issue: 1, first: "it" }], orderInWords: 0 };
    expect(pathSent(path)).toEqual({ ...path, steps: [{ ...path.steps[0], problems: [cut] }], earlier: [{ ...path.earlier[0], says: cut }], phases: [{ number: 1, state: "built", says: cut }] });
  });
});
