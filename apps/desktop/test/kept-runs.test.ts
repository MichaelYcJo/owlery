// layer: process
// The daemon's reader of the records the suite's launcher keeps of its failed
// runs (`src/daemon/kept-runs.ts`, H1 of #1587): the folder it names from a
// repository and from a worktree of it, the values of each record the
// suite's own writer `scripts/kept-failures.mjs#keep` kept, a record of an
// earlier build, each file it passes over, and a clone with no folder. Which
// cases the values name stands in `failing-cases.test.ts`.
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { keep } from "../scripts/kept-failures.mjs";
import { KEPT_FOLDER, keptFolderOf, keptRunOf, readKeptRuns } from "../src/daemon/kept-runs";
import { git, temporaryRepository } from "./repositories";

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-kept-runs-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

const FILES = [{ file: "apps/desktop/test/a.test.ts", errors: ["outside"], cases: [{ name: "a group > fails", errors: ["expected 1 to be 2"] }] }];
/** A record's text as the writer of an earlier build wrote it, with neither `gate` nor `branch`. */
const EARLIER = JSON.stringify({ started: "2026-12-18T10:00:00.000Z", head: "abc", words: ["--all"], reason: "failed", unhandled: [], files: FILES });

describe("the kept records of a clone", () => {
  it("names the kept folder of the clone's shared git folder from the repository and from a worktree of it, and reads the values of each record the suite's writer kept there", async () => {
    const repository = temporaryRepository("kept");
    cleanups.push(() => repository.remove());
    const worktree = join(repository.base, "worktree");
    git(repository.repo, "worktree", "add", "--quiet", "-b", "feat/two", worktree);
    git(repository.repo, "checkout", "--quiet", "-b", "feat/one");
    const head = git(repository.repo, "rev-parse", "HEAD").trim();
    const started = Date.UTC(2026, 11, 19, 10, 0, 0);
    expect(keep({ folder: repository.repo, started, pid: 1, words: ["--all"] }, { gate: true, reason: "failed", unhandled: [], files: FILES })).toHaveProperty("path");
    expect(keep({ folder: worktree, started: started + 1, pid: 2, words: ["test/a.test.ts"] }, { gate: false, reason: "interrupted", unhandled: [], files: [] })).toHaveProperty("path");
    const kept = join(realpathSync(join(repository.repo, ".git")), KEPT_FOLDER);
    expect([await keptFolderOf(repository.repo), await keptFolderOf(worktree)]).toEqual([kept, kept]);
    const runs = await readKeptRuns(kept);
    expect(runs.sort((a, b) => a.started - b.started)).toEqual([
      { started, head, branch: "feat/one", gate: true, reason: "failed", files: FILES },
      { started: started + 1, head, branch: "feat/two", gate: false, reason: "interrupted", files: [] },
    ]);
  });

  it("reads a record of an earlier build, which holds neither field, as no gate's run on no branch (S5)", () => {
    expect(keptRunOf(EARLIER)).toEqual({ started: Date.UTC(2026, 11, 18, 10, 0, 0), head: "abc", branch: null, gate: false, reason: "failed", files: FILES });
  });

  it("passes over a file that does not parse, is not in the form or is still being written, a name no record takes and a folder, and reads every other record (S6)", async () => {
    const kept = folder();
    const record = (fields: Record<string, unknown>) => JSON.stringify({ ...JSON.parse(EARLIER), gate: true, branch: "feat/one", ...fields });
    const files: Record<string, string> = {
      "1-1.json": record({}),
      "2-2.json": record({}).slice(0, 40),
      "3-3.json": "[]",
      "13-13.json": "null",
      "14-14.json": "7",
      "4-4.json": record({ gate: "yes" }),
      "5-5.json": record({ branch: 7 }),
      "6-6.json": record({ started: "not a time" }),
      "7-7.json": record({ head: 3 }),
      "8-8.json": record({ files: [{ file: "a.test.ts", errors: [], cases: [{ name: 1, errors: [] }] }] }),
      "9-9.json": record({ files: [{ file: "a.test.ts", errors: [2], cases: [] }] }),
      "10-10.json": record({ files: {} }),
      "11-11.json": record({ reason: null }),
      "notes.json": record({}),
    };
    for (const [name, text] of Object.entries(files)) writeFileSync(join(kept, name), text);
    mkdirSync(join(kept, "12-12.json"));
    expect(await readKeptRuns(kept)).toEqual([{ started: Date.UTC(2026, 11, 18, 10, 0, 0), head: "abc", branch: "feat/one", gate: true, reason: "failed", files: FILES }]);
  });

  it("names no folder outside a git repository, and reads no run where the folder does not stand (S7)", async () => {
    const outside = folder();
    expect([await keptFolderOf(outside), await readKeptRuns(join(outside, KEPT_FOLDER))]).toEqual([null, []]);
  });
});
