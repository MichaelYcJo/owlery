// layer: process
// The path of a work item as git holds its records
// (`src/daemon/work-path-reads.ts`, #724's `frame/design.md` *The order of
// the steps*): the order the commits of the branch give, a part that merged by
// a squash, a branch that was rewritten, a base that removed the records or
// that holds the whole branch, the copies of the base a clone holds, and how
// many gits one reading takes.
import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { pathSectionOf } from "../src/daemon/path-section";
import { PublicRecords } from "../src/daemon/public-records";
import { pathSent, readWorkPath } from "../src/daemon/work-path-reads";
import type { WorkPath } from "../src/shared/protocol-path";
import { gateRecord } from "./chain-roles";
import { type Cleanups, DIRECTORY, NAME, commitAll, head, write } from "./chain-work-item";
import { planOf } from "./part-records";
import { inspectionsOf, reviewOf, reviewStep, shown } from "./path-records";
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
  const item: Parameters<typeof readWorkPath>[0] = { branch: BRANCH, baseBranch: "main", baseCommit: from };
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

/** Runs `act` with each commit it makes dated on the day given. */
const on = <T>(day: number, act: () => T): T => {
  vi.stubEnv("GIT_COMMITTER_DATE", `2099-01-0${String(day)}T00:00:00Z`);
  try {
    return act();
  } finally {
    vi.unstubAllEnvs();
  }
};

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
    // A path takes as many gits whatever the count of its phases and reviews: two more name the copies of the base and read them, where a step's commit is not on the branch.
    expect(gits.filter((args) => !args.includes("config"))).toHaveLength(4);
  });

  it("sets the part that merged by a squash in its own group, by six gits, and reads the later steps after it (S3)", async () => {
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
    expect(gits.filter((args) => !args.includes("config"))).toHaveLength(6);
  });

  it("says nothing of fixes the part that merged held, on a branch cut before that part was cleared, and names those made on the branch since, by six gits still (S20)", async () => {
    const { repo, read } = await given();
    git(repo, "checkout", "--quiet", "main");
    git(repo, "merge", "--quiet", "--squash", BRANCH);
    git(repo, "commit", "--quiet", "-m", "feat: the first part");
    // The branch of the next part stands at the record of the first review, whose fixes it holds, and takes the base in.
    git(repo, "checkout", "--quiet", "-B", BRANCH, `${BRANCH}~2`);
    git(repo, "merge", "--quiet", "--no-edit", "main");
    let path: WorkPath | null = null;
    const gits = await traced(async () => {
      path = await read();
    });
    expect([shown(path!.steps), shown(path!.earlier), path!.unverified]).toEqual([PART_ONE.slice(0, 5), PART_ONE.slice(5), null]);
    expect(gits.filter((args) => !args.includes("config"))).toHaveLength(6);

    const at = head(repo);
    record(repo, reviewOf(2, at, { 1: `fixed ${code(repo, "two, fixed")}` }));
    expect((await read())!.unverified).toEqual({ answers: "review", number: 2 });
  });

  describe("where the clone's own base does not hold the merge", () => {
    const MERGED = PART_ONE.filter((step) => !/^(?:Plan|Fixes)/u.test(step));
    /** A first part that merged by a squash on the remote, with the local base left at the commit the work was made from and the remote's branch, under the name given, at the merge. */
    async function behind(name = "main") {
      const all = await given();
      const { repo, from, squashed } = all;
      squashed();
      const merge = head(repo);
      git(repo, "config", "remote.origin.url", "nowhere");
      git(repo, "config", "remote.origin.fetch", "+refs/heads/*:refs/remotes/origin/*");
      git(repo, "update-ref", `refs/remotes/origin/${name}`, merge);
      git(repo, "branch", "--quiet", "--force", "main", from);
      const follows = (): void => {
        git(repo, "config", "branch.main.remote", "origin");
        git(repo, "config", "branch.main.merge", `refs/heads/${name}`);
      };
      const read = async (more: Parameters<typeof all.read>[0] = {}): Promise<string[][]> => {
        const path = await all.read(more);
        return [shown(path!.earlier), shown(path!.unplaced)];
      };
      return { repo, from, merge, follows, read };
    }

    it("finds the part at the remote's branch the local one follows, whatever its name there, and at no other branch of the remote (S35)", async () => {
      const { follows, read } = await behind();
      expect(await read()).toEqual([[], PART_ONE.slice(1)]);
      follows();
      expect(await read()).toEqual([MERGED, []]);
      const other = await behind("trunk");
      other.follows();
      expect(await other.read()).toEqual([MERGED, []]);
    });

    it("finds the part at each remote's branch of the name where the clone has no local one, and not under a remote of that name (S35)", async () => {
      const { repo, from, merge, read } = await behind();
      git(repo, "branch", "--quiet", "-D", "main");
      expect(await read()).toEqual([MERGED, []]);
      expect(await read({ baseCommit: null })).toEqual([MERGED, []]);
      git(repo, "update-ref", "refs/remotes/origin/main", from);
      git(repo, "update-ref", "refs/remotes/main/other", merge);
      expect(await read()).toEqual([[], PART_ONE.slice(1)]);
      git(repo, "update-ref", "refs/remotes/upstream/main", merge);
      expect(await read()).toEqual([MERGED, []]);
    });

    it("finds the part at the local base alone where the merge was not pushed, and at the commit the work was made from where the base's name names no branch", async () => {
      const { repo, from, merge, follows, read } = await behind();
      follows();
      git(repo, "branch", "--quiet", "--force", "main", merge);
      git(repo, "update-ref", "refs/remotes/origin/main", from);
      expect(await read()).toEqual([MERGED, []]);
      expect(await read({ baseBranch: "gone", baseCommit: merge })).toEqual([MERGED, []]);
    });

    it("gives the part no order while no copy of the base holds the merge, nor where the followed branch is gone, and asks no remote for it (S35)", async () => {
      const { repo, from, merge, follows, read } = await behind();
      follows();
      git(repo, "update-ref", "refs/remotes/origin/main", from);
      const gits = await traced(async () => {
        expect(await read()).toEqual([[], PART_ONE.slice(1)]);
      });
      expect(gits.filter((args) => args.includes("fetch") || args.includes("ls-remote"))).toEqual([]);
      git(repo, "update-ref", "-d", "refs/remotes/origin/main");
      expect(await read()).toEqual([[], PART_ONE.slice(1)]);
      // The next fetch brings the merge.
      git(repo, "update-ref", "refs/remotes/origin/main", merge);
      expect(await read()).toEqual([MERGED, []]);
    });
  });

  it("draws two lines the branch merged in the order their commits were made, whichever line the merge names first (S44)", async () => {
    const { repo, read } = await given();
    const from = head(repo);
    const early = on(1, () => code(repo, "the first part"));
    on(2, () => record(repo, reviewOf(2, early)));
    git(repo, "checkout", "--quiet", "-b", "second", from);
    const late = on(3, () => {
      write(repo, "other.txt", "the second part");
      return commitAll(repo, "feat: other code");
    });
    on(4, () => record(repo, reviewOf(3, late)));
    const later = head(repo);
    on(5, () => git(repo, "merge", "--quiet", "--no-edit", BRANCH));
    git(repo, "branch", "--quiet", "--force", BRANCH);
    expect(shown((await read())!.steps).slice(-2)).toEqual(["Review 2: no problem", "Review 3: no problem"]);
    git(repo, "checkout", "--quiet", "--detach", `${BRANCH}^2`);
    on(5, () => git(repo, "merge", "--quiet", "--no-edit", later));
    git(repo, "branch", "--quiet", "--force", BRANCH);
    expect(shown((await read())!.steps).slice(-2)).toEqual(["Review 2: no problem", "Review 3: no problem"]);
  });

  describe("a question of the frame's table", () => {
    const ASKED = "frame/questions.md";
    /** The table with a row for each number, asked in the words given, below a line of prose that is a number and no row. */
    const table = (rows: Record<string, string>, who = "a person"): Record<string, string> => ({
      [ASKED]: ["# Questions", "", "Q2", "", "| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |", "|---|---|---|---|---|---|---|", ...Object.entries(rows).map(([number, asks]) => `| ${number} | ${asks} | x | ${who} | x | x | open |`), ""].join("\n"),
    });
    /** A branch whose frame asked Q1, and whose Q2 came after its second review. */
    async function asking(who?: string) {
      const { repo, squashed, read } = await given();
      git(repo, "reset", "--quiet", "--hard", `${BRANCH}~6`);
      record(repo, { [PLAN]: planOf("", ""), ...table({ Q1: "One" }, who) });
      const phase = code(repo, "one");
      record(repo, { [PLAN]: planOf(phase, "") });
      for (const round of [1, 2]) record(repo, reviewOf(round, head(repo)));
      record(repo, table({ Q1: "One", Q2: "Two" }, who));
      return { repo, squashed, read, phase };
    }
    const STOOD = ["Plan: 2 phases", "One: no answer yet", "Phase 1", "Review 1: no problem", "Review 2: no problem", "Two: no answer yet"];

    it("stands where git first shows its row, for one git more, and none where no row is a person's (S43)", async () => {
      const { read } = await asking();
      let steps: string[] = [];
      const gits = await traced(async () => {
        steps = shown((await read())!.steps);
      });
      expect(steps).toEqual(STOOD);
      expect(gits.filter((args) => !args.includes("config"))).toHaveLength(5);
      const other = await asking("the work");
      const less = await traced(async () => {
        await other.read();
      });
      expect(less.filter((args) => !args.includes("config"))).toHaveLength(4);
    });

    it("stays there once a later commit words its row anew, moves it, or a merge brings the table in again (S43)", async () => {
      const { repo, read } = await asking();
      record(repo, table({ Q2: "Two", Q1: "One, in other words" }));
      record(repo, reviewOf(3, head(repo)));
      const words = [STOOD[0], "One, in other words: no answer yet", ...STOOD.slice(2), "Review 3: no problem"];
      expect(shown((await read())!.steps)).toEqual(words);
      git(repo, "checkout", "--quiet", "main");
      write(repo, "main.txt", "x");
      commitAll(repo, "feat: main");
      git(repo, "checkout", "--quiet", BRANCH);
      git(repo, "merge", "--quiet", "--no-edit", "main");
      expect(shown((await read())!.steps)).toEqual(words);
      // A row that is taken away and given back was asked when it first stood.
      record(repo, table({ Q2: "Two" }));
      record(repo, table({ Q1: "One, in other words", Q2: "Two" }));
      expect(shown((await read())!.steps)).toEqual(words);
    });

    it("stands with the part that merged where a merge of the base brings its row in, and at the earlier of two lines that both added it (S43)", async () => {
      const { repo, from, read } = await given();
      git(repo, "checkout", "--quiet", "main");
      record(repo, table({ Q1: "One" }));
      git(repo, "checkout", "--quiet", "-B", BRANCH, from);
      record(repo, { [PLAN]: planOf("") });
      git(repo, "merge", "--quiet", "--no-edit", "main");
      expect([shown((await read())!.earlier), shown((await read())!.steps)]).toEqual([["One: no answer yet"], ["Plan: 1 phase"]]);

      record(repo, reviewOf(1, head(repo)));
      const apart = head(repo);
      on(1, () => record(repo, table({ Q1: "One", Q2: "Two" })));
      const early = head(repo);
      git(repo, "checkout", "--quiet", "-B", BRANCH, apart);
      on(2, () => record(repo, reviewOf(2, code(repo, "more"))));
      on(3, () => record(repo, table({ Q1: "One", Q2: "Two" })));
      on(4, () => git(repo, "merge", "--quiet", "--no-edit", early));
      expect(shown((await read())!.steps)).toEqual(["Plan: 1 phase", "Review 1: no problem", "Two: no answer yet", "Review 2: no problem"]);
    });

    it("stands where the branch added its row though the base holds the branch's own commits, or held a row of its number before (S43)", async () => {
      const { repo, read } = await asking();
      git(repo, "branch", "--force", "main", BRANCH);
      expect(shown((await read())!.steps)).toEqual(STOOD);
      record(repo, { [ASKED]: "# Questions\n" });
      git(repo, "branch", "--force", "main", BRANCH);
      record(repo, table({ Q1: "One" }));
      expect(shown((await read())!.steps)).toEqual(["Plan: 2 phases", "One: no answer yet"]);
    });

    it("stands in the part that merged where the base held its row, though a later commit words it anew (S43)", async () => {
      const { repo, squashed, read } = await asking();
      squashed();
      code(repo, "two");
      record(repo, table({ Q1: "One, in other words", Q2: "Two", Q3: "Three" }));
      const path = await read();
      expect(shown(path!.earlier)).toEqual(["One, in other words: no answer yet", "Two: no answer yet", "Phase 1", "Review 1: no problem", "Review 2: no problem"]);
      expect(shown(path!.steps)).toEqual(["Plan: 2 phases", "Three: no answer yet"]);
    });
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
    await expect(read({ branch: "feat/gone" })).rejects.toThrow("Owlery has no records to read for this work item, since it cannot read the head of the branch feat/gone.");
  });

  it("names a record past the size Owlery reads as not read, and draws the other steps", async () => {
    const { repo, read } = await given();
    record(repo, { "inspection.md": "x".repeat(5 * 1024 * 1024) });
    const path = await read();
    expect([shown(path!.steps), path!.unread]).toEqual([PART_ONE.slice(0, -1), ["inspection.md"]]);
  });
});

describe("the path a pull request's body carries", () => {
  it("is read at the commit the body is for, though the branch stands at another by then (#724, H4)", async () => {
    const { repo, from } = await given();
    const at = head(repo);
    record(repo, inspectionsOf([at, "withheld reason: the greeting has no end"]));
    const drawn = async (commit: string): Promise<string | null> => pathSectionOf(await PublicRecords.read(repo, DIRECTORY, commit), { baseBranch: "main", baseCommit: from });
    expect(await drawn(at)).toContain("1 phase, 1 review, 1 problem found, inspection cleared</summary>");
    expect(await drawn(head(repo))).toContain("inspection withheld</summary>");
  });

  it("is none, with why in the log, where git does not answer, so the pull request opens without the drawing", async () => {
    const { repo } = await given();
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const records = await PublicRecords.read(repo, DIRECTORY, head(repo));
    vi.spyOn(records, "path").mockRejectedValue(new Error("git was ended"));
    expect(await pathSectionOf(records, { baseBranch: "main", baseCommit: null })).toBeNull();
    expect(said.mock.calls.flat().join("\n")).toContain(`the path of the work at ${head(repo).slice(0, 7)} was not read for a pull request's body: git was ended`);
    said.mockRestore();
  });
});

describe("the path as a client is sent it", () => {
  it("holds each text of a record cut at 2000 characters, whatever step or list it stands in", () => {
    const long = "가".repeat(3000);
    const cut = "가".repeat(2000);
    const path: WorkPath = { head: "h", steps: [reviewStep(1, { open: 1, problems: [long] })], earlier: [{ kind: "phase", record: "p", number: 1, says: long }], unplaced: [], unread: [], phases: [{ number: 1, state: "built", says: long }], unverified: null, buildAfter: [3], order: [{ issue: 1, first: "it" }], orderInWords: 0 };
    expect(pathSent(path)).toEqual({ ...path, steps: [{ ...path.steps[0], problems: [cut] }], earlier: [{ ...path.earlier[0], says: cut }], phases: [{ number: 1, state: "built", says: cut }] });
  });
});
