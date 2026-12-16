// layer: process
// What came back from a work item's pull request on its way back, as the
// daemon reads it at the branch's head with the inspection there
// (`src/daemon/came-back.ts`, #72 H4 and W5): the handed sections of the
// batch records a way back's commits added, each with its close, and the
// commit the inspection cleared again at; and, for the inspection sheet's
// earlier inspections (H5), each with the commit that fixed it or the
// crafter's answer. Each case commits the records to a
// temporary repository as the daemon's writers write them, and no case
// starts an agent or reaches a remote.
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cameBackAt, handedBetween } from "../src/daemon/came-back";
import { type BatchComment, type HandedCheck, type HandedComment, batchRecordText } from "../src/daemon/comment-batch";
import type { Inspection } from "../src/shared/protocol-chain";
import { MARKER } from "../src/shared/protocol-repository";
import { withCloses } from "./batch-closes";
import { commitInspection, inspectionWith } from "./chain-roles";
import { type Cleanups, commitAll, head, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  vi.restoreAllMocks();
});

const NAME = "1797364915-way-back";
const DIRECTORY = `agentory/threads/${NAME}`;
const BRANCH = "feat/way-back";
const AT = "a".repeat(40);

/** A failed check `records` handed at a head, with its address. */
const RECORDS: HandedCheck = { check: { name: "records", head: AT, link: "https://github.com/o/p/actions/runs/7/job/21" } };
/** A review that asks for changes, by `lee`. */
const LEE: HandedComment = { event: { kind: "review", author: "lee", bot: false, review: "changes-requested", place: null, url: "https://github.com/o/p/pull/1#pullrequestreview-9" }, text: "Rename it.", hunk: null };
/** A conversation comment of a deleted account. */
const GONE: HandedComment = { event: { kind: "conversation", author: null, bot: false, review: null, place: null, url: "https://github.com/o/p/pull/1#issuecomment-3" }, text: "Say why.", hunk: null };
/** One of the person's own line comments. */
const OWN: BatchComment = { source: { kind: "branch" }, sides: { from: { commit: AT }, to: "worktree" }, path: "feature.txt", side: "new", first: 1, last: 1, lines: [{ kind: "added", text: "A greeting" }], text: "End it with a full stop." };

/** Writes batch `batch` of the comments given into the work item's directory. */
function writeBatch(repo: string, batch: number, comments: readonly (BatchComment | HandedComment | HandedCheck)[]): void {
  write(repo, `${DIRECTORY}/trail/comments/batch-${String(batch)}.md`, batchRecordText({ workItem: NAME, batch, sent: "2026-12-16", head: AT, comments }));
}

/** Appends one close block under each section of batch `batch`, in its order, with the verdict lines given; a null leaves its section open. */
function closeBatch(repo: string, batch: number, verdicts: readonly (string | null)[]): void {
  const path = `${DIRECTORY}/trail/comments/batch-${String(batch)}.md`;
  write(repo, path, withCloses(git(repo, "show", `HEAD:${path}`), verdicts));
}

/**
 * A repository whose `main` holds the records root, checked out on a branch
 * that adds a source file and then the records of a chain that cleared it
 * (`chain-roles.ts#commitInspection`). Gives the cleared commit and the reads
 * of what came back at the head.
 */
function clearedBranch() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const repo = made.repo;
  write(repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
  const base = commitAll(repo, "chore: add the place for work records");
  git(repo, "checkout", "--quiet", "-b", BRANCH);
  write(repo, "feature.txt", "A greeting\n");
  commitAll(repo, "feat: greet");
  const cleared = commitInspection(repo, { workItem: NAME, branch: BRANCH, base });
  const directory = join(repo, DIRECTORY);
  return { repo, cleared, read: (inspection: Inspection | null) => cameBackAt(repo, directory, head(repo), inspection) };
}

/** Appends a run to the branch's `inspection.md` that clears the commit given, and commits it. Gives the commit. */
function clearAgain(repo: string, run: number, target: string): string {
  write(repo, `${DIRECTORY}/inspection.md`, inspectionWith(git(repo, "show", `HEAD:${DIRECTORY}/inspection.md`), NAME, run, `${target} against main`));
  return commitAll(repo, "chore: record the inspector's verdict");
}

const lapsed = (commit: string): Inspection => ({ state: "lapsed", commit, why: "A sentence of the inspection." });
const cleared = (commit: string): Inspection => ({ state: "cleared", commit, why: null });

describe("what came back on a way back (#72, H4)", () => {
  it("lists, on a lapsed inspection, each handed section of the batches a commit after the cleared commit added, the lowest batch first and each in its record's order, with its check's name or its author's login, null for a deleted account, and its close, and leaves out the person's own comments and a batch the cleared commit held (W5)", async () => {
    const made = clearedBranch();
    // A batch the cleared commit already holds is no part of the way back.
    writeBatch(made.repo, 1, [LEE]);
    const before = commitAll(made.repo, "chore: hand a comment");
    clearAgain(made.repo, 2, before);
    // Batch 10 stands after batch 2, though git lists its file first.
    writeBatch(made.repo, 10, [OWN, RECORDS]);
    writeBatch(made.repo, 2, [RECORDS, LEE, OWN, GONE]);
    commitAll(made.repo, "chore: hand what came back from the pull request");
    expect(await made.read(lapsed(before))).toEqual({
      events: [
        { kind: "check", name: "records", batch: 2, close: "open" },
        { kind: "comment", name: "lee", batch: 2, close: "open" },
        { kind: "comment", name: null, batch: 2, close: "open" },
        { kind: "check", name: "records", batch: 10, close: "open" },
      ],
      cleared: null,
    });
  });

  it("lists, on an inspection cleared again, the same sections with their closes and names the cleared commit whole, read at the head, and gives a deferred close as rejected (W5)", async () => {
    const made = clearedBranch();
    writeBatch(made.repo, 1, [RECORDS, LEE, GONE]);
    commitAll(made.repo, "chore: hand what came back from the pull request");
    write(made.repo, "feature.txt", "A greeting.\n");
    const fix = commitAll(made.repo, "fix: end the greeting");
    closeBatch(made.repo, 1, [`verdict: fixed ${fix}`, "verdict: rejected\nanswer: The name stands.", null]);
    const passed = commitAll(made.repo, "chore: record the pass of batch 1");
    clearAgain(made.repo, 2, passed);
    const got = { events: [{ kind: "check", name: "records", batch: 1, close: "fixed" }, { kind: "comment", name: "lee", batch: 1, close: "rejected" }, { kind: "comment", name: null, batch: 1, close: "open" }], cleared: passed };
    expect(await made.read(cleared(passed))).toEqual(got);
    // A close written after the cleared commit is read at the head, and a deferred close reads as rejected.
    closeBatch(made.repo, 1, [null, null, "verdict: deferred decision 3"]);
    commitAll(made.repo, "chore: close the last comment");
    expect(await made.read(cleared(passed))).toEqual({ ...got, events: [got.events[0], got.events[1], { ...got.events[2], close: "rejected" }] });
    // A lapse of the commit cleared again reads only the batches added after it, and none was.
    expect(await made.read(lapsed(passed))).toBeNull();
  });

  it("lists, where the newest verdict withheld or left undecided and so no inspection stands, the handed sections added after the commit the verdict before it cleared, with no cleared commit, and null where no verdict before it cleared (W11)", async () => {
    const made = clearedBranch();
    const withVerdict = (run: number, target: string, verdict: string): void => {
      write(made.repo, `${DIRECTORY}/inspection.md`, inspectionWith(git(made.repo, "show", `HEAD:${DIRECTORY}/inspection.md`), NAME, run, `${target} against main`, verdict));
      commitAll(made.repo, "chore: record the inspector's verdict");
    };
    // A verdict that withheld on a way back that handed nothing gives nothing.
    write(made.repo, "feature.txt", "A greeting!\n");
    withVerdict(2, commitAll(made.repo, "fix: greet louder"), "withheld reason: The greeting is too loud.");
    expect(await made.read(null)).toBeNull();
    writeBatch(made.repo, 1, [RECORDS, OWN]);
    const handed = commitAll(made.repo, "chore: hand a failed check");
    const listed = { events: [{ kind: "check", name: "records", batch: 1, close: "open" }], cleared: null };
    for (const [run, verdict] of [[3, "withheld reason: The check still fails."], [4, "undecided question: Does the check run here?"]] as const) {
      withVerdict(run, handed, verdict);
      expect(await made.read(null), verdict).toEqual(listed);
    }
    // A first verdict that withheld had no inspection that cleared before it.
    const first = temporaryRepository();
    cleanups.push(first.remove);
    write(first.repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
    const base = commitAll(first.repo, "chore: add the place for work records");
    git(first.repo, "checkout", "--quiet", "-b", BRANCH);
    writeBatch(first.repo, 1, [RECORDS]);
    commitInspection(first.repo, { workItem: NAME, branch: BRANCH, base, verdict: "withheld reason: The check still fails." });
    expect(await cameBackAt(first.repo, join(first.repo, DIRECTORY), head(first.repo), null)).toBeNull();
  });

  it("gives null where no inspection stands, where the way back holds no handed section, as a batch of the person's own or a commit by hand, where no earlier verdict cleared a commit the head holds, and where the head does not hold the cleared commit (W5)", async () => {
    const made = clearedBranch();
    expect(await made.read(null)).toBeNull();
    // A first inspection that cleared had no way back.
    expect(await made.read(cleared(made.cleared))).toBeNull();
    writeBatch(made.repo, 1, [OWN]);
    commitAll(made.repo, "chore: record the person's batch");
    write(made.repo, "feature.txt", "A greeting!\n");
    const byHand = commitAll(made.repo, "fix: greet louder");
    expect(await made.read(lapsed(made.cleared))).toBeNull();
    clearAgain(made.repo, 2, byHand);
    expect(await made.read(cleared(byHand))).toBeNull();
    // A cleared commit the repository holds and the head does not, and one the repository does not hold.
    git(made.repo, "checkout", "--quiet", "-b", "elsewhere", "main");
    write(made.repo, "other.txt", "Other\n");
    const elsewhere = commitAll(made.repo, "feat: other");
    git(made.repo, "checkout", "--quiet", BRANCH);
    expect(await made.read(lapsed(elsewhere))).toBeNull();
    expect(await made.read(lapsed("f".repeat(40)))).toBeNull();
  });

  it("reads a cleared way back from the newest earlier verdict that cleared a commit the head holds, up to the cleared commit and no further, and a lapse of a commit the head does not hold as nothing (W5)", async () => {
    const made = clearedBranch();
    writeBatch(made.repo, 1, [LEE]);
    const first = commitAll(made.repo, "chore: hand a comment");
    clearAgain(made.repo, 2, first);
    writeBatch(made.repo, 2, [RECORDS]);
    commitAll(made.repo, "chore: hand a failed check");
    // A verdict that cleared a commit of another line, which holds batch 2 and the head does not.
    git(made.repo, "checkout", "--quiet", "-b", "elsewhere");
    write(made.repo, "other.txt", "Other\n");
    const elsewhere = commitAll(made.repo, "feat: other");
    git(made.repo, "checkout", "--quiet", BRANCH);
    clearAgain(made.repo, 3, elsewhere);
    write(made.repo, "feature.txt", "A greeting.\n");
    const fixed = commitAll(made.repo, "fix: end the greeting");
    clearAgain(made.repo, 4, fixed);
    // A batch handed after the cleared commit is the next way back's.
    writeBatch(made.repo, 3, [GONE]);
    commitAll(made.repo, "chore: hand another comment");
    expect(await made.read(cleared(fixed))).toEqual({ events: [{ kind: "check", name: "records", batch: 2, close: "open" }], cleared: fixed });
    expect(await made.read(lapsed(elsewhere))).toBeNull();
  });

  it("gives no section of a batch record the reader refuses, and says in the log which record and why, while the other batches still read (W5)", async () => {
    const made = clearedBranch();
    writeBatch(made.repo, 1, [RECORDS]);
    write(made.repo, `${DIRECTORY}/trail/comments/batch-2.md`, "# What came back from the pull request, batch 2\n\nNo block.\n");
    commitAll(made.repo, "chore: hand what came back from the pull request");
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await made.read(lapsed(made.cleared))).toEqual({ events: [{ kind: "check", name: "records", batch: 1, close: "open" }], cleared: null });
    expect(logged.mock.calls.map(([line]) => String(line))).toEqual([expect.stringMatching(/^the batch record agentory\/threads\/1797364915-way-back\/trail\/comments\/batch-2\.md at [0-9a-f]{7} gives nothing that came back: the reader refuses line 0: no batch block/u)]);
  });

  it("reads, between two commits, the handed sections of the batches the later one holds and the earlier one does not, each with the commit a fixed close names and the answer a rejected close gives, read as the commit given holds them, as the sheet reads an earlier inspection's way back (H5)", async () => {
    const made = clearedBranch();
    writeBatch(made.repo, 1, [LEE]);
    const first = commitAll(made.repo, "chore: hand a comment");
    writeBatch(made.repo, 2, [RECORDS, GONE]);
    commitAll(made.repo, "chore: hand a failed check and a comment");
    write(made.repo, "feature.txt", "A greeting.\n");
    const fix = commitAll(made.repo, "fix: end the greeting");
    // A fixed close's answer is no answer of a rejection, and a deferred close reads as rejected, with its answer.
    closeBatch(made.repo, 2, [`verdict: fixed ${fix}\nanswer: The greeting ends.`, "verdict: deferred decision 3\nanswer: Issue 9 takes it."]);
    const second = commitAll(made.repo, "chore: record the pass of batch 2");
    closeBatch(made.repo, 1, ["verdict: rejected\nanswer: The name stands."]);
    const closed = commitAll(made.repo, "chore: record the pass of batch 1");
    expect(await handedBetween(made.repo, DIRECTORY, made.cleared, first)).toEqual([{ kind: "comment", name: "lee", batch: 1, close: "open", commit: null, answer: null }]);
    expect(await handedBetween(made.repo, DIRECTORY, first, second)).toEqual([
      { kind: "check", name: "records", batch: 2, close: "fixed", commit: fix, answer: null },
      { kind: "comment", name: null, batch: 2, close: "rejected", commit: null, answer: "Issue 9 takes it." },
    ]);
    expect(await handedBetween(made.repo, DIRECTORY, made.cleared, first, closed)).toEqual([{ kind: "comment", name: "lee", batch: 1, close: "rejected", commit: null, answer: "The name stands." }]);
  });
});
