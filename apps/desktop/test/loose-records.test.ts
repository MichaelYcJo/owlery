// layer: process
// The loose records of a work item (`src/daemon/loose-records.ts`): which
// files of its directory a stage writes whole and stand in the worktree with
// a text the head does not hold, the sentence each asker is refused with, and
// which of them Owlery's own stage or judgment left for the chain's next run.
// Each case reads a repository of its own and a run folder beside it. The
// starts, the commands and the send that ask the module end to end stand in
// `daemon-loose-records.test.ts`, `chain-command-loose-records.test.ts` and
// `daemon-line-comments.test.ts`.
import { mkdirSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { settlementDecided, settlementGrounds } from "../src/daemon/chain/settlement";
import { weighingDecided } from "../src/daemon/chain/should-weighing";
import { DAEMON_ENDED } from "../src/daemon/chain/store";
import { blobIdAt, uncommittedPaths } from "../src/daemon/commit-reads";
import { withDecision } from "../src/daemon/decision-record-text";
import { COMMAND_ENDING, type LeftItem, SEND_ENDING, START_ENDING, looseRecordSays, looseRecords, ownLeft, whyNoCommandOver, whyNoStartOver } from "../src/daemon/loose-records";
import { type KeptCommit, writeKept } from "../src/daemon/stage-commit-kept";
import type { ChainStage, GateRun } from "../src/shared/protocol-chain";
import { type Cleanups, DIRECTORY, TRAILER, commitAll, head, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** One record of each kind a stage writes whole, from the work item's directory. */
const RECORDS = ["inspection.md", "trail/gate.md", "trail/rounds/round-2.md", "trail/comments/batch-1.md", "trail/gate-failures/failure-1.md", "trail/merges/merge-1.md"];
const at = (record: string): string => `${DIRECTORY}/${record}`;

/** A repository whose head holds round 1's record and the files given, with an empty run folder beside it. */
function repository(held: readonly string[] = []): { worktree: string; runDir: string; loose: () => Promise<string[]> } {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  for (const record of ["trail/rounds/round-1.md", ...held]) write(made.repo, at(record), "The head's text.\n");
  commitAll(made.repo, "chore: record the work");
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  return { worktree: made.repo, runDir, loose: async () => looseRecords(made.repo, DIRECTORY, head(made.repo), await uncommittedPaths(made.repo)) };
}

/** A stage of the chain, failed as a refusal leaves it where nothing else is given. */
const stage = (kind: ChainStage["kind"], round: number, more: Partial<ChainStage> = {}): ChainStage => ({ kind, round, state: "failed", failure: "it failed", startedAt: 5, endedAt: 6, headlessId: null, refusals: 0, gate: null, ...more });
const gate = (exitCode: number | null): { gate: GateRun } => ({ gate: { command: "true", check: "broad gate", exitCode, output: false } });
const item = (...stages: ChainStage[]): LeftItem => ({ id: 1, chain: { stages } });

describe("the loose records of a work item", () => {
  it.each(RECORDS)("hold %s where the worktree's text is not the head's, new or edited, and hold it no more once a commit holds it, once it reads as the head's though the index differs, and once it is gone (L2 of #2054)", async (record) => {
    const { worktree, loose } = repository();
    write(worktree, at(record), "What a person wrote.\n");
    expect(await loose()).toEqual([at(record)]);
    git(worktree, "add", "--all");
    expect(await loose()).toEqual([at(record)]);
    commitAll(worktree, "chore: keep the record");
    expect(await loose()).toEqual([]);
    write(worktree, at(record), "What a person changed.\n");
    expect(await loose()).toEqual([at(record)]);
    git(worktree, "add", "--all");
    write(worktree, at(record), "What a person wrote.\n");
    expect(await loose()).toEqual([]);
    rmSync(join(worktree, at(record)));
    expect(await loose()).toEqual([]);
  });

  it("hold no other file, in the directory or outside it: a file no stage writes whole, a name that is no record's, a record in a folder below and another work item's", async () => {
    const { worktree, loose } = repository();
    for (const path of ["decisions.md", "gaps.md", "routing.md", "frame/plan.md", "trail/refusals.md", "trail/phases/phase-1.md", "trail/rounds/notes.md", "trail/rounds/later/round-3.md", "trail/round-3.md"]) write(worktree, at(path), "loose\n");
    // A directory whose name is as long as the work item's, and one that opens with it.
    write(worktree, `${DIRECTORY.slice(0, -1)}_/inspection.md`, "loose\n");
    write(worktree, `${DIRECTORY}-other/inspection.md`, "loose\n");
    write(worktree, "inspection.md", "loose\n");
    expect(await loose()).toEqual([]);
  });

  it("hold a record that is a link, whose text Owlery does not read, in the order of their paths with the others", async () => {
    const { worktree, loose } = repository();
    write(worktree, at("trail/rounds/round-1.md"), "What a person wrote.\n");
    symlinkSync("nowhere.md", join(worktree, at("inspection.md")));
    expect(await loose()).toEqual([at("inspection.md"), at("trail/rounds/round-1.md")]);
  });

  it("are refused with the first named and the others counted, in the words of who would write over them and what to do then, and refuse nothing where there is none", () => {
    expect(looseRecordSays([], START_ENDING)).toBeNull();
    expect(looseRecordSays(["a/inspection.md"], START_ENDING)).toBe("No commit holds the record a/inspection.md as the worktree has it, and the chain would write over it. Commit it or take it back, and start again.");
    expect(looseRecordSays(["a/inspection.md", "a/trail/gate.md", "a/trail/rounds/round-1.md"], SEND_ENDING)).toBe("No commit holds the record a/inspection.md and 2 more as the worktree has them, and the send would write over them. Commit them or take them back, and send again.");
    expect(looseRecordSays(["a/inspection.md"], COMMAND_ENDING)).toBe("No commit holds the record a/inspection.md as the worktree has it, and the chain would write over it. Commit it or take it back, and run this command again. Where a command of this chain wrote it and its commit was refused, run that command again instead.");
  });
});

describe("what Owlery's own stage or judgment left loose", () => {
  /** The records among `records`, made loose, that a start over them passes over with the stages given; the start is refused over each other one, and the chain command over every one. */
  const own = async (on: ReturnType<typeof repository>, records: readonly string[], left: LeftItem): Promise<string[]> => {
    const { worktree, runDir } = on;
    for (const record of records) write(worktree, at(record), "Loose.\n");
    const paths = await uncommittedPaths(worktree);
    const loose = await on.loose();
    const passed = await ownLeft(runDir, left, worktree, DIRECTORY, head(worktree), loose);
    const refused = looseRecordSays(loose.filter((path) => !passed.includes(path)), START_ENDING);
    expect(await whyNoStartOver(runDir, left, worktree, DIRECTORY, head(worktree), paths)).toBe(refused);
    expect(await whyNoCommandOver(worktree, DIRECTORY, head(worktree), paths)).toBe(looseRecordSays(loose, COMMAND_ENDING));
    return passed.map((path) => path.slice(DIRECTORY.length + 1));
  };
  /** Keeps a commit of the inspection that began at 5, which names `inspection.md`. */
  const keeps = (runDir: string): void => {
    const kept: KeptCommit = { stage: { kind: "inspection", round: 1, startedAt: 5, refusals: 0 }, directory: DIRECTORY, head: "a".repeat(40), texts: [{ path: at("inspection.md"), before: null, after: "Loose.\n" }], paths: [at("inspection.md")], cell: null, blocks: [], reversals: [], subject: "chore: record the inspector's verdict", trailers: [TRAILER], refused: null, then: { asks: null, stops: null } };
    writeKept(runDir, 1, kept);
  };

  it("is each record of the commit kept for the chain's newest stage, and none where the kept commit is an earlier stage's, where it does not read, where none is kept and with no stage at all (L4 of #2054)", async () => {
    const on = repository();
    const cut = stage("inspection", 1, { failure: DAEMON_ENDED });
    const both = ["inspection.md", "trail/rounds/round-1.md"];
    expect(await own(on, both, item(cut))).toEqual([]);
    keeps(on.runDir);
    expect(await own(on, both, item(cut))).toEqual(["inspection.md"]);
    expect(await own(on, both, item(cut, stage("inspection", 1, { startedAt: 7 })))).toEqual([]);
    expect(await own(on, both, { id: 1, chain: null })).toEqual([]);
    write(on.runDir, "stage-commits/1.json", "{");
    expect(await own(on, both, item(cut))).toEqual([]);
  });

  it("is after a gate that did not finish its own record where its command exited with 0 or the daemon's end cut it, and a failure record the head does not hold where it exited with another code; nothing after one that finished", async () => {
    const on = repository(["trail/gate-failures/failure-1.md"]);
    const records = ["trail/gate.md", "trail/gate-failures/failure-1.md", "trail/gate-failures/failure-2.md", "inspection.md"];
    expect(await own(on, records, item(stage("gate", 1, gate(0))))).toEqual(["trail/gate.md"]);
    expect(await own(on, records, item(stage("gate", 1, { ...gate(null), failure: DAEMON_ENDED })))).toEqual(["trail/gate.md"]);
    expect(await own(on, records, item(stage("gate", 1, gate(null))))).toEqual([]);
    expect(await own(on, records, item(stage("gate", 1, gate(1))))).toEqual(["trail/gate-failures/failure-2.md"]);
    expect(await own(on, records, item(stage("gate", 1, { ...gate(0), state: "finished", failure: null })))).toEqual([]);
  });

  it("is after a fix pass that did not finish each record the head holds that a pass answers, and none the head does not hold; nothing after one that finished, and nothing where what is kept of it does not read", async () => {
    const on = repository(["trail/comments/batch-1.md", "trail/gate-failures/failure-1.md"]);
    const answered = ["trail/comments/batch-1.md", "trail/gate-failures/failure-1.md", "trail/rounds/round-1.md"];
    const records = [...answered, "trail/rounds/round-2.md", "trail/gate.md", "inspection.md"];
    expect(await own(on, records, item(stage("fix-pass", 1)))).toEqual(answered);
    expect(await own(on, records, item(stage("fix-pass", 1, { state: "finished", failure: null })))).toEqual([]);
    write(on.runDir, "stage-commits/1.json", "{");
    expect(await own(on, records, item(stage("fix-pass", 1)))).toEqual([]);
  });

  it("is the record of the round a settlement or a weighing closes, where it was made on the round as the head holds it and closes a finding; not another round's, and not where it was made on another text or left each finding to fix", async () => {
    const on = repository(["trail/rounds/round-2.md"]);
    const { worktree } = on;
    const blob = await blobIdAt(worktree, "HEAD", at("trail/rounds/round-1.md"));
    const settles = (value: "reject" | "fix") => [{ finding: 1, settles: value, grounds: "The line ends as it should." }];
    const both = ["trail/rounds/round-1.md", "trail/rounds/round-2.md"];
    const decided = async (decision: string, grounds: string): Promise<string[]> => {
      write(worktree, at("decisions.md"), withDecision("", { kind: "route", decided: decision, grounds, by: "orchestrator" }));
      return own(on, both, item(stage("round", 1, { state: "finished", failure: null })));
    };
    expect(await decided(settlementDecided(1, settles("reject")), settlementGrounds(1, settles("reject"), blob))).toEqual(["trail/rounds/round-1.md"]);
    const weighed = [{ finding: 1, settles: "follow-up" as const, grounds: "Its fix changes a stored file." }];
    expect(await decided(weighingDecided(1, weighed), settlementGrounds(1, weighed, blob))).toEqual(["trail/rounds/round-1.md"]);
    expect(await decided(settlementDecided(1, settles("reject")), settlementGrounds(1, settles("reject"), "0".repeat(12)))).toEqual([]);
    expect(await decided(settlementDecided(1, settles("fix")), settlementGrounds(1, settles("fix"), blob))).toEqual([]);
  });
});
