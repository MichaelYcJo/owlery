// layer: process
// The file the daemon keeps of a stage's commit until it stands (#1940): its
// form, who may read it, what does not read, its removal, when a stage's
// commit is kept, marked refused and let go, and which blocks of a record of
// decisions a kept commit names, adds and takes out. Its finishing and its
// take-back stand in `cut-commit.test.ts`, and the chain's part in
// `chain-stage-cut.test.ts` and `chain-stage-refused.test.ts`.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { addedBlockIn, addedBlocks, appliedReversals, readDecisionRecord, withAddedBlocks, withApplied, withAppliedReversals, withDecision, withNoBatch, withReversal, withReversalsBack, withStageQuestion, withStep, withStepTaken, withoutAddedBlock } from "../src/daemon/decision-record-text";
import { type KeptCommit, commitKeeper, dropKeptCommit, readKept, writeKept } from "../src/daemon/stage-commit-kept";
import { CommitKept, commitRecords } from "../src/daemon/stage-commit";
import { A, B, DIRECTORY, TRAILER, head, refuseOnce } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";

const made: string[] = [];
afterEach(() => {
  for (const folder of made.splice(0)) removeFolder(folder);
});
function runFolder(): string {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-kept-")));
  made.push(folder);
  return folder;
}
const fileIn = (runDir: string): string => join(runDir, "stage-commits", "7.json");

const ASK = { asks: "Which greeting?", grounds: "The frame names none.", options: [{ label: "short", implies: "One word." }], default: null };
const KEPT: KeptCommit = {
  stage: { kind: "round", round: 1, startedAt: 5, refusals: 2 },
  directory: DIRECTORY,
  head: A,
  texts: [{ path: `${DIRECTORY}/trail/rounds/round-1.md`, before: null, after: "# Round\n" }],
  paths: [`${DIRECTORY}/trail/rounds/round-1.md`, `${DIRECTORY}/decisions.md`],
  cell: null,
  blocks: [{ is: "step", id: 1, text: "x\n" }, { is: "batch", id: null, text: "y\n" }],
  applied: [{ id: 3, commit: B }],
  subject: "chore: record review round 1",
  trailers: [TRAILER],
  refused: null,
  then: { asks: null, stops: null },
};

describe("the kept commit of a stage", () => {
  it("is written whole as one JSON object of form 2 that the user alone reads, in place of the one before it, and reads back", () => {
    const runDir = runFolder();
    expect(readKept(runDir, 7)).toEqual({ is: "none" });
    writeKept(runDir, 7, { ...KEPT, subject: "another" });
    writeKept(runDir, 7, KEPT);
    expect(JSON.parse(readFileSync(fileIn(runDir), "utf8"))).toEqual({ form: 2, ...KEPT });
    expect([statSync(fileIn(runDir)).mode & 0o777, statSync(join(runDir, "stage-commits")).mode & 0o777]).toEqual([0o600, 0o700]);
    expect(readdirSync(join(runDir, "stage-commits"))).toEqual(["7.json"]);
    expect(readKept(runDir, 7)).toEqual({ is: "kept", kept: KEPT });
    dropKeptCommit(runDir, 7);
    expect(readKept(runDir, 7)).toEqual({ is: "none" });
    const back = [{ path: "a", entry: null, left: { mode: "100644", blob: B } }];
    writeKept(runDir, 7, { ...KEPT, back });
    expect(readKept(runDir, 7)).toEqual({ is: "kept", kept: { ...KEPT, back } });
  });

  it("does not read where the file holds no JSON, another build's form, or a field of another shape", () => {
    const runDir = runFolder();
    mkdirSync(join(runDir, "stage-commits"));
    const whole = { form: 2, ...KEPT };
    const others: unknown[] = [
      { ...whole, form: 3 },
      { ...whole, stage: { ...KEPT.stage, kind: "dance" } },
      { ...whole, stage: { ...KEPT.stage, startedAt: null } },
      { ...whole, directory: 1 },
      { ...whole, head: null },
      { ...whole, texts: [{ path: "a", before: null }] },
      { ...whole, paths: [1] },
      { ...whole, back: [{ path: "a", entry: { mode: "100644" }, left: null }] },
      { ...whole, cell: { path: "a" } },
      { ...whole, blocks: [{ is: "step", id: null, text: "" }] },
      { ...whole, applied: [{ id: "3", commit: B }] },
      { ...whole, subject: undefined },
      { ...whole, trailers: [] },
      { ...whole, refused: 3 },
      { ...whole, then: { asks: { asked: "round", round: 1, questions: [ASK] }, stops: null } },
      { ...whole, form: 1, then: { asks: { asked: "nobody", round: 1, questions: [] }, stops: null } },
      { ...whole, form: 1, then: { asks: { asked: "round", round: 1, questions: [{ asks: "What?" }] }, stops: null } },
      { ...whole, then: { asks: null } },
      [],
    ];
    for (const text of ["{", ...others.map((other) => JSON.stringify(other))]) {
      writeFileSync(fileIn(runDir), text);
      expect(readKept(runDir, 7), text).toEqual({ is: "unread" });
    }
    // One of each shape a field takes, a block of each kind among them, reads.
    const read: KeptCommit = { ...KEPT, cell: { path: "plan.md", phase: 2 }, refused: "error: the signer refuses", blocks: [...KEPT.blocks, { is: "decision", id: 2, text: "z\n" }, { is: "question", id: 3, text: "q\n" }, { is: "ask", id: 4, text: "a\n" }] };
    writeFileSync(fileIn(runDir), JSON.stringify({ form: 2, ...read }));
    expect(readKept(runDir, 7)).toEqual({ is: "kept", kept: read });
  });

  it("is let go by its keeper once the commit stands, and marked with a refusal, but neither by one of a daemon that closed, and throws for a daemon given no run folder", () => {
    const runDir = runFolder();
    let closed = true;
    const { stage, ...commit } = KEPT;
    const keeper = commitKeeper(runDir, 7, stage, () => closed);
    keeper.keep(commit);
    keeper.refused("the commit was ended");
    keeper.drop();
    expect(readKept(runDir, 7)).toEqual({ is: "kept", kept: KEPT });
    closed = false;
    keeper.refused("error: the signer refuses");
    expect(readKept(runDir, 7)).toEqual({ is: "kept", kept: { ...KEPT, refused: "error: the signer refuses" } });
    keeper.drop();
    expect(readKept(runDir, 7)).toEqual({ is: "none" });
    expect(() => commitKeeper(undefined, 7, stage, () => false).keep(commit)).toThrow("the daemon was given no run folder");
  });

  it("of an earlier build reads with the questions it kept beside its blocks as blocks of its own, each at the stage that asked, under ids above the others', the same at each read, and with its stop (#1969, H5)", () => {
    const runDir = runFolder();
    mkdirSync(join(runDir, "stage-commits"));
    const before = (then: object): unknown => {
      writeFileSync(fileIn(runDir), JSON.stringify({ form: 1, ...KEPT, then }));
      const read = readKept(runDir, 7);
      expect(readKept(runDir, 7)).toEqual(read);
      return read;
    };
    const block = (id: number, asks: string, by: string, at: string): object => ({ is: "ask", id, text: ["```aicd", `ask: ${String(id)}`, `asks: ${asks}`, "grounds: The frame names none.", `by: ${by}`, `at: ${at}`, "option: `short` One word.", "```", ""].join("\n") });
    expect(before({ asks: { asked: "round", round: 1, questions: [ASK, { ...ASK, asks: "Which end?" }] }, stops: null })).toEqual({ is: "kept", kept: { ...KEPT, blocks: [...KEPT.blocks, block(2, "Which greeting?", "proofer", "round 1"), block(3, "Which end?", "proofer", "round 1")] } });
    expect(before({ asks: { asked: "fix-pass", round: 0, questions: [ASK] }, stops: null })).toEqual({ is: "kept", kept: { ...KEPT, blocks: [...KEPT.blocks, block(2, "Which greeting?", "crafter", "fix-pass 0")] } });
    expect(before({ asks: null, stops: "it left finding 1 open" })).toEqual({ is: "kept", kept: { ...KEPT, then: { asks: null, stops: "it left finding 1 open" } } });
  });
});

describe("the commit of a stage's record with a keeper", () => {
  const AGAIN = "the chain's next start makes that commit again before it starts any session";
  it("is kept before the first write, with the text that stood and the one it holds, let go once it stands, and marked refused, never let go, where a write or git refuses it, with the sentence that the next start makes it again", async () => {
    const { repo, remove } = temporaryRepository();
    try {
      const directory = join(repo, DIRECTORY);
      const [file, record] = [join(directory, "trail", "rounds", "round-1.md"), `${DIRECTORY}/trail/rounds/round-1.md`];
      const branch = git(repo, "branch", "--show-current").trim();
      const events: unknown[] = [];
      const place = { worktree: repo, branch, directory, keep: { keep: (commit: Omit<KeptCommit, "stage">) => void events.push([commit.head, commit.texts, existsSync(file) ? readFileSync(file, "utf8") : null]), refused: (why: string) => void events.push(why), drop: () => void events.push("dropped") } };
      const first = head(repo);
      await commitRecords(place, [file], KEPT.subject, { texts: [[file, "one\n"]] });
      const second = head(repo);
      expect(events.splice(0)).toEqual([[first, [{ path: record, before: null, after: "one\n" }], null], "dropped"]);
      const refusing = (): never => {
        throw new Error("the disk is full");
      };
      await expect(commitRecords(place, [file], KEPT.subject, { texts: [[file, "two\n"]], written: refusing })).rejects.toThrow(new CommitKept(`the disk is full; ${AGAIN}`));
      expect(events.splice(0)).toEqual([[second, [{ path: record, before: "one\n", after: "two\n" }], "one\n"], "the disk is full"]);
      refuseOnce(repo, KEPT.subject);
      await expect(commitRecords(place, [file], KEPT.subject, { texts: [[file, "two\n"]] })).rejects.toThrow(new CommitKept(`${record} was written and not committed: error: the signer refuses; ${AGAIN}`));
      expect(events.at(-1)).toBe("error: the signer refuses");
    } finally {
      remove();
    }
  });
});

const step = (does: string) => ({ does, how: "`pnpm run deploy`", grounds: "It leaves the machine.", by: "round" });
const decided = (says: string) => ({ kind: "local", decided: says, grounds: "The rule.", heavy: "An edit.", by: "owlery" }) as const;

describe("the blocks a kept commit adds to the record of decisions", () => {
  const before = withDecision("", decided("Decision one."));
  const after = withDecision(withStep(before, step("Publish the page.")), decided("The pass made `.env`."));
  const added = addedBlocks(before, after);

  it("are those the later text holds and the earlier does not, each with its lines, and add to the earlier text what gives the later", () => {
    expect(added.map(({ is, id }) => [is, id])).toEqual([["step", 2], ["decision", 3]]);
    expect(withAddedBlocks(before, added)).toEqual({ text: after, blocks: added });
    const none = withNoBatch("", "The frame asks nothing.");
    expect(addedBlocks("", none).map(({ is, id }) => [is, id])).toEqual([["batch", null]]);
    expect(withAddedBlocks("", addedBlocks("", none)).text).toBe(none);
    expect(withAddedBlocks(none, addedBlocks("", none)).text).toBe(none);
  });

  it("name a stage's question as what it is, and add it with its lines under its id, or the next where another block took it (#1969)", () => {
    const asked = withStageQuestion(before, { asks: "Rename the file?", grounds: "The frame names it.", by: "crafter", at: { stage: "build", number: 1 }, options: [], default: null });
    const [question] = addedBlocks(before, asked);
    expect([question?.is, question?.id]).toEqual(["ask", 2]);
    expect(withAddedBlocks(before, [question!])).toEqual({ text: asked, blocks: [question] });
    const other = withAddedBlocks(withDecision(before, decided("The person's own.")), [question!]);
    expect(readDecisionRecord(other.text)).toMatchObject({ refusals: [], stageQuestions: [{ id: 3, asks: "Rename the file?" }] });
  });

  it("stand already where a block of the kind and the id holds the same lines, with the person's word on it left as it stands", () => {
    const words = withReversal(withStepTaken(after, 2), 3, "Take it out.");
    expect(withAddedBlocks(words, added)).toEqual({ text: words, blocks: added });
  });

  it("take the next id where another block took theirs, and stand once under it when they are added again", () => {
    const other = withDecision(before, decided("The person's own."));
    const first = withAddedBlocks(other, added);
    expect(first.blocks.map(({ is, id }) => [is, id])).toEqual([["step", 3], ["decision", 4]]);
    const read = readDecisionRecord(first.text);
    expect([read.refusals, read.decisions.map(({ id, decided: says }) => [id, says]), read.steps.map(({ id, does }) => [id, does])]).toEqual([[], [[1, "Decision one."], [2, "The person's own."], [4, "The pass made `.env`."]], [[3, "Publish the page."]]]);
    expect(withAddedBlocks(first.text, first.blocks)).toEqual(first);
  });

  it("are found with or without the person's word on them, and are taken out one by one with every other line left", () => {
    const words = withStepTaken(after, 2);
    expect(added.map((block) => [addedBlockIn(after, block), addedBlockIn(words, block), addedBlockIn(before, block)])).toEqual([["as added", "worded", null], ["as added", "as added", null]]);
    const without = added.reduce(withoutAddedBlock, words);
    expect([readDecisionRecord(without).decisions.map(({ id }) => id), readDecisionRecord(without).steps]).toEqual([[1], []]);
    expect(withoutAddedBlock(before, added[0]!)).toBe(before);
  });

  it("have a reversal they marked `applied` stand `reversed` again with its message, where it names the same commit", () => {
    const reversed = withReversal(before, 1, "Take it out.");
    const applied = withApplied(reversed, 1, A);
    expect(withReversalsBack(applied, [{ id: 1, commit: A }, { id: 9, commit: A }])).toBe(reversed);
    expect(withReversalsBack(applied, [{ id: 1, commit: B }])).toBe(applied);
    expect(withReversalsBack(before, [{ id: 1, commit: A }])).toBe(before);
  });

  it("mark a reversal `applied` once, and leave a decision that is not `reversed`", () => {
    const reversed = withReversal(before, 1, "Take it out.");
    const applied = withApplied(reversed, 1, A);
    expect(appliedReversals(reversed, applied)).toEqual([{ id: 1, commit: A }]);
    expect(appliedReversals(applied, applied)).toEqual([]);
    const marks = [{ id: 1, commit: A }, { id: 9, commit: B }];
    expect(withAppliedReversals(reversed, marks)).toBe(applied);
    expect(withAppliedReversals(applied, marks)).toBe(applied);
    expect(withAppliedReversals(before, marks)).toBe(before);
  });
});
