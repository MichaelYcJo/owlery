// layer: process
// The kept records of the suite's runs that failed (`scripts/kept-failures.mjs`,
// issue #1517): the folder of the clone's shared git folder they stand in,
// from the repository and from a worktree of it, the record's name and
// content, the branch it names and whether the broad gate ran it (issue
// #1587), why a run keeps none, and the removal of a record older than its
// days. The reporter that hands a run's failures to it, and the launcher's
// run that keeps them, stand in `test-failures-record.test.ts` and
// `test-failures.test.ts`.
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { keep, KEPT_DAYS, KEPT_FOLDER, keptRun, runOf } from "../scripts/kept-failures.mjs";
import { git, temporaryRepository } from "./repositories";

const DAY_MS = 24 * 60 * 60 * 1000;

const failures = (file: string, gate = false) => ({ gate, reason: "failed", unhandled: [], files: [{ file, errors: [], cases: [{ name: "a group > fails", errors: ["expected 1 to be 2"] }] }] });

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A git that names `shared` as the shared git folder and names no HEAD, as in a repository with no commit. */
const sharedAt =
  (shared: string) =>
  (_folder: string, args: string[]): string => {
    if (args.join(" ") === "rev-parse --git-common-dir") return shared;
    throw new Error("fatal: no HEAD");
  };

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-kept-failures-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

describe("a kept record of a run's failures", () => {
  // A repository with one commit on a branch whose name holds a slash, and a worktree of it on a detached HEAD, whose shared git folder both name.
  let repository: ReturnType<typeof temporaryRepository>;
  let worktree = "";
  let kept = "";

  beforeAll(() => {
    repository = temporaryRepository("kept");
    cleanups.push(() => repository.remove());
    git(repository.repo, "checkout", "--quiet", "-b", "feat/1587-a-work-item");
    worktree = join(repository.base, "worktree");
    git(repository.repo, "worktree", "add", "--quiet", "--detach", worktree);
    kept = join(repository.repo, ".git", KEPT_FOLDER);
  });

  it("stands in the shared git folder as <start>-<pid>.json, from the repository and from a worktree of it, so two runs that end at once each keep their own, and names the branch HEAD names, or none on a detached HEAD, and whether the broad gate ran the run", () => {
    const started = Date.UTC(2026, 11, 18, 10, 0, 0);
    const head = git(repository.repo, "rev-parse", "HEAD").trim();
    const first = keep({ folder: repository.repo, started, pid: 101, words: ["--all"] }, failures("a.test.ts", true));
    const second = keep({ folder: worktree, started, pid: 202, words: ["test/b.test.ts"] }, failures("b.test.ts"));
    expect([first, second]).toEqual([{ path: join(kept, `${started}-101.json`) }, { path: join(kept, `${started}-202.json`) }]);
    expect(readdirSync(kept).sort()).toEqual([`${started}-101.json`, `${started}-202.json`]);
    expect(JSON.parse(readFileSync(join(kept, `${started}-101.json`), "utf8"))).toEqual({ started: "2026-12-18T10:00:00.000Z", head, branch: "feat/1587-a-work-item", words: ["--all"], ...failures("a.test.ts", true) });
    expect(JSON.parse(readFileSync(join(kept, `${started}-202.json`), "utf8"))).toMatchObject({ head, branch: null, words: ["test/b.test.ts"], gate: false, files: [{ file: "b.test.ts" }] });
  });

  it("keeps none, and says why, outside a git repository, where its folder cannot be made, and where a record of the same name stands, and names no commit and no branch where git cannot say them", () => {
    const outside = folder();
    expect(keep({ folder: outside, started: 1, pid: 1, words: [] }, failures("a.test.ts"))).toEqual({ problem: expect.stringMatching(new RegExp(`^no shared git folder stands for ${outside}: fatal: not a git repository`)) });
    const shared = folder();
    writeFileSync(join(shared, KEPT_FOLDER), "a file where the folder stands\n");
    expect(keep({ folder: outside, started: 1, pid: 1, words: [] }, failures("a.test.ts"), { git: sharedAt(shared) })).toEqual({ problem: expect.stringMatching(new RegExp(`^${join(shared, KEPT_FOLDER, "1-1.json")} could not be written: EEXIST`)) });
    const once = folder();
    expect(keep({ folder: outside, started: 1, pid: 1, words: [] }, failures("a.test.ts"), { git: sharedAt(once) })).toEqual({ path: join(once, KEPT_FOLDER, "1-1.json") });
    expect(keep({ folder: outside, started: 1, pid: 1, words: [] }, failures("b.test.ts"), { git: sharedAt(once) })).toEqual({ problem: expect.stringMatching(/1-1\.json could not be written: EEXIST/) });
    expect(JSON.parse(readFileSync(join(once, KEPT_FOLDER, "1-1.json"), "utf8"))).toMatchObject({ head: null, branch: null, files: [{ file: "a.test.ts" }] });
  });

  it(`removes each record written more than ${KEPT_DAYS} days before it writes one, and leaves a younger one, any other file and one it cannot remove`, () => {
    const shared = folder();
    const records = join(shared, KEPT_FOLDER);
    mkdirSync(join(records, "3-3.json"), { recursive: true });
    writeFileSync(join(records, "3-3.json", "inside"), "");
    for (const name of ["1-1.json", "2-2.json", "notes.txt"]) writeFileSync(join(records, name), "{}\n");
    const now = Date.now();
    const at = (name: string, ms: number) => utimesSync(join(records, name), new Date(ms), new Date(ms));
    at("1-1.json", now - KEPT_DAYS * DAY_MS - 60_000);
    at("2-2.json", now - KEPT_DAYS * DAY_MS + 60_000);
    at("notes.txt", now - 30 * DAY_MS);
    at("3-3.json", now - 30 * DAY_MS);
    expect(keep({ folder: shared, started: 4, pid: 4, words: [] }, failures("a.test.ts"), { now, git: sharedAt(shared) })).toEqual({ path: join(records, "4-4.json") });
    expect(readdirSync(records).sort()).toEqual(["2-2.json", "3-3.json", "4-4.json", "notes.txt"]);
  });

  it("hands the run on through its variable's value, and reads no run from a value that names none", () => {
    const run = { folder: "/a/folder", started: 1_797_602_923_000, pid: 4242, words: ["--project", "app", "--all"] };
    expect(runOf(keptRun(run))).toEqual(run);
    for (const value of [undefined, "", "not json", "null", '{"folder":"/a","started":1,"pid":2}', '{"folder":3,"started":1,"pid":2,"words":[]}', '{"folder":"/a","started":"1","pid":2,"words":[]}', '{"folder":"/a","started":1,"pid":"2","words":[]}', '{"folder":"/a","started":1,"pid":2,"words":[3]}']) expect(runOf(value), String(value)).toBeNull();
  });
});
