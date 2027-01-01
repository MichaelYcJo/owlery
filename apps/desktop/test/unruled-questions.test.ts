// layer: logic
// The questions of a work item's stages that nothing rules on by itself, as
// steps left for the person (`src/daemon/unruled-questions.ts`, #2013): which
// question owes a step and its words, what a read of a record shows of them
// and of a commit the daemon keeps, in which states of the work item, when the
// act that writes them after a merge is tried, and which work item's record a
// person's answer at a settle is written into. The subject stands on a run
// folder and a folder in a worktree's place, with the act and the write of a
// word noted. The act itself is `cut-stage-files.test.ts`'s, and the way
// through a daemon `daemon-unruled-questions.test.ts`'s.
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NOTHING_RECORDED, lastVerdict } from "../src/daemon/chain-records";
import { inspectorQuestion, rulingGrounds } from "../src/daemon/chain/inspector-ruling";
import { routingText } from "../src/daemon/chain/routing";
import { rulingOn, stageRulingGrounds, unruledQuestions } from "../src/daemon/chain/stage-rulings";
import { CutStageFilesSubject, type CutStageFilesUses } from "../src/daemon/cut-stage-files";
import { type NewStageQuestion, addedBlocks, readDecisionRecord, withAnsweredQuestion, withDecision, withStageQuestion, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import type { Held } from "../src/daemon/repositories";
import { type KeptCommit, readKept, writeKept } from "../src/daemon/stage-commit-kept";
import { type UnruledQuestionsUses, UnruledQuestionsSubject, questionsOwed, undecidedStep, unruledStep, withQuestionEnded, withUnruledSteps } from "../src/daemon/unruled-questions";
import { recordSent } from "../src/daemon/records-sent";
import { asksUnruled } from "../src/shared/finding-step";
import { MARKER } from "../src/shared/protocol-repository";
import { removeFolder } from "./remove-folder";

const ask = (asks: string, more: Partial<NewStageQuestion> = {}): NewStageQuestion => ({ asks, grounds: "The frame names none.", by: "crafter", at: { stage: "build", number: 1 }, options: [], default: null, ...more });
const ASKED = withStageQuestion("", ask("Which store holds the drafts?"));
const DOT = "Does the greeting end with a full stop?";
const DOT_STEP = `Answer a question nothing ruled on: ${DOT}`;
/** An inspection with a run for each verdict given. */
const inspection = (...verdicts: string[]): string => `# Inspection: d\n${verdicts.map((verdict, at) => `\n## Run ${String(at + 1)}\n\n\`\`\`aicd\ntarget: ${"a".repeat(40)} against main\nVerdict: ${verdict}\n\`\`\`\n`).join("")}`;
const UNDECIDED = inspection(`undecided question: ${DOT}`);
const MERGED = { merged: true, marks: true };
const steps = (text: string) => readDecisionRecord(text).steps.map(({ id, does, state }) => [id, does, state]);
const STEP = "Answer a question nothing ruled on: Which store holds the drafts?";

describe("the step a question nothing ruled on owes", () => {
  it("asks the question's words, names it by its id in the grounds with the stage that asked, is by Owlery, and stands once, taken or left (S17, S18, S19, H2)", () => {
    const told = withUnruledSteps(ASKED, MERGED);
    expect(readDecisionRecord(told).steps).toMatchObject([{ id: 2, does: STEP, by: "owlery", state: "left", grounds: "On question 1: the crafter asked it at `build 1`, and this record holds no ruling on it. The frame names none." }]);
    expect([withUnruledSteps(told, MERGED), withUnruledSteps(withStepTaken(told, 2), MERGED)]).toEqual([told, withStepTaken(told, 2)]);
  });

  it("is owed by each question alone, by none with a ruling, whoever's step opens in its words, and by one whose id another's opens with", () => {
    const text = Array.from({ length: 11 }, (_, at) => ask(`Question ${String(at + 1)}?`)).reduce(withStageQuestion, "");
    const owed = (record: string): number[] => questionsOwed(readDecisionRecord(record)).map(({ id }) => id);
    const ruled = withDecision(text, { kind: "chosen", decided: "Keep it.", grounds: stageRulingGrounds(2, "The frame."), by: "orchestrator" });
    const answered = withAnsweredQuestion(ruled, { asks: "Question 3?", grounds: stageRulingGrounds(3, "the crafter asked it.") }, "Yes.");
    // A step of a stage says nothing of the question, whatever its words.
    const another = withStep(answered, { does: `${STEP}`, how: "Read it.", grounds: stageRulingGrounds(4, "It asks."), by: "crafter" });
    const first = withStep(another, unruledStep(readDecisionRecord(text).stageQuestions[10]!, MERGED));
    expect([owed(text).length, owed(first)]).toEqual([11, [1, 4, 5, 6, 7, 8, 9, 10]]);
  });

  it("reads a ruling's words, the person's answer over a decision made before it or after, the later of two decisions, and none for the step the person took without them", () => {
    const decided = (text: string, words: string): string => withDecision(text, { kind: "chosen", decided: words, grounds: stageRulingGrounds(1, "The frame."), by: "orchestrator" });
    const says = (text: string) => rulingOn(readDecisionRecord(text), 1);
    const answer = (text: string): string => withAnsweredQuestion(text, { asks: "Which store holds the drafts?", grounds: stageRulingGrounds(1, "the crafter asked it.") }, "The folder.");
    expect([says(ASKED), says(decided(decided(ASKED, "The first."), "The second.")), says(decided(answer(ASKED), "The first.")), says(answer(decided(ASKED, "The first.")))]).toEqual([null, { says: "The second." }, { says: "The folder." }, { says: "The folder." }]);
    expect([says(withUnruledSteps(ASKED, MERGED)), says(withStepTaken(withUnruledSteps(ASKED, MERGED), 2))]).toEqual([null, { says: null }]);
  });

  it("ends the question once the person took it, and not while it is left, and another's step in its place ends nothing", () => {
    const told = withUnruledSteps(ASKED, MERGED);
    expect([told, withStepTaken(told, 2)].map((text) => unruledQuestions(readDecisionRecord(text)).length)).toEqual([1, 0]);
    const another = withStepTaken(withStep(ASKED, { does: STEP, how: "Read it.", grounds: stageRulingGrounds(1, "It asks."), by: "crafter" }), 2);
    expect(unruledQuestions(readDecisionRecord(another)).length).toBe(1);
  });

  it("gives the question's options and default, and says what decides it now and what ends the step, by where the work item stands", () => {
    const question = readDecisionRecord(withStageQuestion("", ask("Which?", { options: [{ label: "yes", implies: "It moves." }, { label: "no", implies: "" }], default: "no" }))).stageQuestions[0]!;
    const offered = "Its options: `yes` (It moves.), `no`. Its default: `no`.";
    const back = "The step can be marked taken once the work item is out of the archive with its folder in place.";
    const how = (says: { merged: boolean; marks: boolean }, of = question): string => unruledStep(of, says).how;
    const merged = (ends: string): string => `No stage decides it any more, since the work has merged. ${offered} Where your answer asks for a change, give it an issue or a work item of its own. Where you answered it already, as at a settle, that answer stands. ${ends}`;
    expect([how(MERGED), how({ merged: true, marks: false }), how({ merged: false, marks: false })]).toEqual([merged('Then press "Mark taken".'), merged(back), `The chain has it decided at its next start, once the work item is out of the archive with its folder in place. ${offered}`]);
    expect(how(MERGED, { ...question, options: [], default: null })).not.toContain("Its ");
    expect(how(MERGED, { ...question, default: null })).not.toContain("default");
  });
});

describe("a question ended at a settle, in the work item's own record", () => {
  it("takes the settle's ruling and has Owlery's step over it taken, changes nothing a second time, and nothing where the record holds neither", () => {
    const end = { is: "ask", id: 1, answer: "The file." } as const;
    const told = withUnruledSteps(withStageQuestion(ASKED, ask("Another?")), MERGED);
    const ended = withQuestionEnded(told, end);
    const { questions, steps: left, stageQuestions } = readDecisionRecord(ended);
    expect([questions.map(({ asks, state }) => [asks, state]), left.map(({ does, state }) => [does, state]), unruledQuestions(readDecisionRecord(ended)).map(({ id }) => id), stageQuestions.length]).toEqual([[["Which store holds the drafts?", { is: "answered", answer: "The file." }]], [[STEP, "taken"], ["Answer a question nothing ruled on: Another?", "left"]], [2], 2]);
    expect([withQuestionEnded(ended, end), withQuestionEnded("", end)]).toEqual([ended, ""]);
    // A carry stands in the place of the answer.
    expect(readDecisionRecord(withQuestionEnded(told, { is: "ask", id: 1, issue: 9 })).questions[0]?.state).toEqual({ is: "answered", answer: "carried to #9" });
  });
});

const removes: (() => void)[] = [];
afterEach(() => {
  vi.restoreAllMocks();
  removes.splice(0).reverse().forEach((remove) => remove());
});

const kept = (text: string): KeptCommit => ({ stage: { kind: "build", round: 1, startedAt: 5, refusals: 0 }, directory: "d", head: "h", texts: [], paths: [], cell: null, blocks: addedBlocks("", text), reversals: [], subject: "chore: record phase 1 of the build", trailers: ["A: b"], refused: null, then: { asks: null, stops: null } }) as unknown as KeptCommit;

/** The subject over one work item whose chain's newest stage failed, with a folder in its worktree's place; the act and the writes of a word note their calls, and the act answers `state.told`. */
function on(item: { pullRequest?: { state: string } | null; archivedAt?: number | null } = {}) {
  const base = mkdtempSync(join(tmpdir(), "owlery-unruled-"));
  removes.push(() => removeFolder(base));
  const worktree = join(base, "worktree");
  mkdirSync(worktree);
  const held = { repository: { id: 1, folder: join(base, "repository") }, item: { id: 1, createdAt: 1, worktree, branch: "work", archivedAt: null, pullRequest: null, chain: { stages: [{ kind: "build", round: 1, state: "failed", failure: "The commit was refused.", startedAt: 5, endedAt: 6, refusals: 0 }] }, ...item } } as unknown as Held;
  const items = [held];
  const store = { workItem: (id: number) => items.find((each) => each.item.id === id), workItems: () => items };
  const cut = new CutStageFilesSubject({ runDir: base }, { store, isClosed: () => state.closed, sessions: { owes: () => false } } as unknown as CutStageFilesUses);
  const state = { told: null as unknown, tries: [] as string[], words: [] as [number, string][], texts: new Map<number, string>(), refuses: false, sent: 0, closed: false };
  const branches = new Map([[1, { head: "a" }]]);
  const uses: UnruledQuestionsUses = {
    store,
    branches,
    cutFiles: { owes: (of) => cut.owes(of), keptOf: (of, text, inspected) => cut.keptOf(of, text, inspected), askedOf: (of) => cut.askedOf(of), withKept: (of, text, keeps) => cut.withKept(of, text, keeps), withLost: (of, text) => cut.withLost(of, text), afterMerge: async (_held, also) => (state.tries.push(also(ASKED)), state.told instanceof Error ? Promise.reject(state.told) : (state.told as null)) },
    word: { recordText: ({ item: { id } }) => state.texts.get(id) ?? null, personWrote: async (id, change) => (state.refuses ? Promise.reject(new Error("a rebase is under way")) : void state.words.push([id, change(state.texts.get(id) ?? "")])) },
    isClosed: () => state.closed,
    broadcastInbox: () => void (state.sent += 1),
  };
  const subject = new UnruledQuestionsSubject({ wordRetryMs: 1000 }, uses);
  /** A read of the record `text` with the inspection beside it, as the daemon's record hands them over. */
  const shown = (text: string, inspected: string | null = null) => subject.shown(held, readDecisionRecord(text), { text: (file) => (file === "inspection.md" ? inspected : text) }, inspected !== null && lastVerdict(inspected)?.is === "undecided");
  return { base, worktree, held, items, state, branches, subject, uses, shown };
}
const MERGE = { pullRequest: { state: "merged" } };

describe("what a read of a record shows of what it owes", () => {
  it.each<[string, Parameters<typeof on>[0], boolean]>([
    ["merged, with its worktree in place", MERGE, false],
    ["archived, and never read as merged", { archivedAt: 9 }, false],
    ["neither, with its worktree gone", {}, true],
  ])("is the kept commit's blocks and a step for each question, its own among them, of a work item that is %s", (_what, item, gone) => {
    const w = on(item);
    if (gone) rmSync(w.worktree, { recursive: true });
    writeKept(w.base, 1, kept(withStageQuestion(withDecision("", { kind: "local", decided: "The name stays.", grounds: "The frame.", by: "crafter" }), ask("Which port?"))));
    const record = w.shown(ASKED);
    expect([record?.decisions.map(({ id, decided }) => [id, decided]), record?.stageQuestions.map(({ id }) => id), record?.steps.map(({ id, does }) => [id, does])]).toEqual([[[2, "The name stays."]], [1, 3], [[4, STEP], [5, "Answer a question nothing ruled on: Which port?"]]]);
    // A read writes nothing: the kept commit names the ids it was kept with.
    const read = readKept(w.base, 1);
    expect(read.is === "kept" && read.kept.blocks.map(({ id }) => id)).toEqual([1, 2]);
  });

  it("is nothing of a work item whose chain has the question ruled on, at its next start before a merge, or in its run where the merge came during it (S24)", async () => {
    for (const w of [on(), on(MERGE)]) {
      if (w.held.item.pullRequest !== null) w.held.item.chain!.state = "running";
      writeKept(w.base, 1, kept(ASKED));
      expect([w.shown(ASKED), w.subject.shownWithoutFiles(w.held), w.subject.owed(1, ASKED)]).toEqual([null, null, ASKED]);
      await w.subject.tell(w.held);
      expect(w.state.tries).toEqual([]);
    }
  });

  it("is nothing where the record owes nothing, and the step alone is what the window is sent, since it lists no question of a stage", () => {
    const w = on(MERGE);
    expect(w.shown(withDecision("", { kind: "chosen", decided: "Keep it.", grounds: "The frame." }))).toBeNull();
    const sent = recordSent({ record: w.shown(ASKED)!, issue: null, routeUnread: [], recorded: NOTHING_RECORDED, since: new Map() });
    expect([sent.questions, sent.steps.map(({ does }) => does), sent.steps.every(asksUnruled)]).toEqual([[], [STEP], true]);
  });

  it("stays what the record was last read with once nothing gives the record, of a kept commit alone after a start, and goes with the work item", () => {
    const w = on({ archivedAt: 9 });
    const last = w.shown(ASKED);
    expect([w.subject.shownWithoutFiles(w.held), last?.steps.length]).toEqual([last, 1]);
    w.subject.drop(1);
    expect(w.subject.shownWithoutFiles(w.held)).toBeNull();
    writeKept(w.base, 1, kept(ASKED));
    expect(w.subject.shownWithoutFiles(w.held)?.steps.map(({ does }) => does)).toEqual([STEP]);
  });

  it("shows a kept block that a read found ended no more, once nothing of that record is left and the daemon started again (S19)", () => {
    const w = on(MERGE);
    writeKept(w.base, 1, kept(ASKED));
    const told = withUnruledSteps(ASKED, MERGED);
    w.shown(told);
    w.subject.drop(1);
    expect(w.subject.shownWithoutFiles(w.held)?.steps.map(({ does }) => does)).toEqual([STEP]);
    w.shown(withStepTaken(told, 2));
    w.subject.drop(1);
    expect(w.subject.shownWithoutFiles(w.held)).toBeNull();
  });

  it("holds the decision that a kept commit does not read, and shows a record that cannot be read as it is (S22)", () => {
    const w = on(MERGE);
    mkdirSync(join(w.base, "stage-commits"));
    writeFileSync(join(w.base, "stage-commits", "1.json"), "{");
    expect(w.shown("")?.decisions.map(({ decided }) => decided)).toEqual([expect.stringContaining("cannot read the commit it kept of the build of phase 1")]);
    expect(w.subject.shown(w.held, { cannotRead: "it is a folder" }, { text: () => null }, true)).toBeNull();
  });
});

/** The kept commit of an inspection whose text is `after`, with the blocks of `text`. */
const keptInspection = (after: string, text = ""): KeptCommit => ({ ...kept(text), texts: [{ path: "d/inspection.md", before: null, after }] });

describe("the question of an inspector's undecided verdict", () => {
  const does = (record: ReturnType<ReturnType<typeof on>["shown"]>): unknown => record?.steps.map((step) => [step.id, step.does, step.state]) ?? null;

  it("is a step after those of the stages' questions, which names the run, says what decides it and what ends it, and no settle, from the inspection that stands or that a kept commit alone holds", () => {
    const w = on(MERGE);
    const stands = w.shown(ASKED, UNDECIDED);
    expect(does(stands)).toEqual([[2, STEP, "left"], [3, DOT_STEP, "left"]]);
    expect(stands?.steps[1]).toMatchObject({ by: "owlery", grounds: "On the inspector's question of run 1: the inspector asked it in place of a verdict in `inspection.md`, and this record holds no ruling on it.", how: "No inspection comes after it any more, since the work has merged. Where your answer asks for a change, give it an issue or a work item of its own. Where it was answered already, as in a pane, that answer stands. Then press \"Mark taken\"." });
    expect(w.subject.owed(1, ASKED)).toBe(withStep(withUnruledSteps(ASKED, MERGED), stands!.steps[1]!));
    w.subject.drop(1);
    writeKept(w.base, 1, keptInspection(inspection("cleared", `undecided question: ${DOT}`)));
    expect([does(w.subject.shownWithoutFiles(w.held)), does(w.shown("", inspection("cleared")))]).toEqual([[[1, DOT_STEP, "left"]], [[1, DOT_STEP, "left"]]]);
    const archived = on({ archivedAt: 9 });
    expect(archived.shown("", UNDECIDED)?.steps[0]?.how).toBe("The chain has it decided at its next start, once the work item is out of the archive with its folder in place.");
    expect(on().shown("", UNDECIDED)).toBeNull();
  });

  it("owes no step where its verdict is not the newest or reads otherwise, where the orchestrator ruled on it in that text, and once its step stands, and one of the same words in another run or another inspection does", () => {
    const w = on(MERGE);
    const again = inspection(`undecided question: ${DOT}`, `undecided question: ${DOT}`);
    const blob = (text: string, hash: string): string => createHash(hash).update(`blob ${String(Buffer.byteLength(text))}\0${text}`).digest("hex").slice(0, 12);
    const ruled = (text: string, run: number, hash = "sha1", by = "orchestrator"): string => withDecision("", { kind: "chosen", decided: "It does.", grounds: rulingGrounds({ run, blob: blob(text, hash) }, "The frame."), by });
    const left = withUnruledSteps("", MERGED, { run: 1, question: DOT, blobs: [] });
    const taken = withStepTaken(left, 1);
    const crafters = withStep("", { ...undecidedStep({ run: 1, question: DOT, blobs: [] }, MERGED), by: "crafter" });
    const none: [string, string][] = [["", inspection(`undecided question: ${DOT}`, "cleared")], ["", inspection("withheld reason: It does not.")], ["", `${UNDECIDED}\n\`\`\`aicd\ntarget: none\nVerdict: cleared\n\`\`\`\n`], [ruled(UNDECIDED, 1), UNDECIDED], [ruled(UNDECIDED, 1, "sha256"), UNDECIDED], [left, UNDECIDED], [taken, UNDECIDED]];
    expect(none.map(([text, inspected]) => w.shown(text, inspected))).toEqual(none.map(() => null));
    // The kept text of an inspection is read whatever its verdict.
    expect(none.slice(0, 3).map(([, inspected]) => inspectorQuestion(inspected))).toEqual([null, null, null]);
    const owes: [string, string][] = [[crafters, UNDECIDED], [ruled(UNDECIDED, 1, "sha1", "crafter"), UNDECIDED], [ruled(UNDECIDED, 1), again], [ruled(again, 1), UNDECIDED], [taken, again], [taken, inspection("undecided question: Another?")]];
    expect(owes.map(([text, inspected]) => w.shown(text, inspected)?.steps.at(-1)?.state)).toEqual(owes.map(() => "left"));
  });

  it.each<[string, string, string]>([
    ["the person took its step", withStepTaken(withUnruledSteps("", MERGED, { run: 1, question: DOT, blobs: [] }), 1), UNDECIDED],
    ["a later run of the inspection gave its verdict", "", inspection(`undecided question: ${DOT}`, "cleared")],
    ["a run that took its number, since no commit held the refused one, gave another verdict", "", inspection("cleared")],
  ])("of a kept commit is shown no more once %s, whatever becomes of the files, and is as long as none did (S19)", (_what, record, inspected) => {
    const w = on(MERGE);
    writeKept(w.base, 1, keptInspection(UNDECIDED));
    w.shown(withUnruledSteps("", MERGED, { run: 1, question: DOT, blobs: [] }), UNDECIDED);
    w.subject.drop(1);
    expect(does(w.subject.shownWithoutFiles(w.held))).toEqual([[1, DOT_STEP, "left"]]);
    expect(w.shown(record, inspected)).toBeNull();
    w.subject.drop(1);
    expect(w.subject.shownWithoutFiles(w.held)).toBeNull();
  });

  it("is given to the act that writes it, and none where the inspection cannot be read", async () => {
    const w = on(MERGE);
    w.shown("", UNDECIDED);
    await w.subject.tell(w.held);
    expect(w.state.tries.map(steps)).toEqual([[[2, STEP, "left"], [3, DOT_STEP, "left"]]]);
    const unread = w.subject.shown(w.held, readDecisionRecord(""), { text: (file) => { if (file === "inspection.md") throw new Error("it is a link"); return ""; } }, true);
    expect(unread).toBeNull();
  });
});

describe("the act that has a merged work item's record hold it", () => {
  it("is asked for a merged work item that owes something and stands in its worktree, with the steps to add, and for no other", async () => {
    const w = on(MERGE);
    await w.subject.tell(w.held);
    expect(w.state.tries).toEqual([]);
    w.shown(ASKED);
    await w.subject.tell(w.held);
    expect(w.state.tries).toEqual([withUnruledSteps(ASKED, MERGED)]);
    const states: ((of: typeof w) => void)[] = [(of) => void Object.assign(of.held.item, { archivedAt: 9 }), (of) => void Object.assign(of.held.item, { pullRequest: null }), (of) => rmSync(of.worktree, { recursive: true }), (of) => void (of.state.closed = true), (of) => void of.items.splice(0)];
    for (const change of states) {
      const other = on(MERGE);
      other.shown(ASKED);
      change(other);
      await other.subject.tell(other.held);
      expect(other.state.tries).toEqual([]);
    }
  });

  it("is asked again at the next pass where the worktree was busy, after a wait or a move of the branch's head where it failed, whose cause the log says once, and once at a time (S20)", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const clock = vi.spyOn(Date, "now").mockReturnValue(1000);
    const w = on(MERGE);
    w.shown(ASKED);
    const tries = async (): Promise<number> => (await w.subject.tell(w.held), w.state.tries.length);
    expect([await tries(), await tries()]).toEqual([1, 2]);
    w.state.told = { is: "cannot", why: "a rebase is under way in the worktree" };
    expect([await tries(), await tries()]).toEqual([3, 3]);
    clock.mockReturnValue(2000);
    expect([await tries(), log.mock.calls.length]).toEqual([4, 1]);
    clock.mockReturnValue(2999);
    expect(await tries()).toBe(4);
    w.branches.set(1, { head: "b" });
    w.state.told = new Error("another cause");
    expect([await tries(), log.mock.calls.length, String(log.mock.calls[1]?.[0])]).toEqual([5, 2, expect.stringContaining("was not written into its record after its merge: another cause")]);
    clock.mockReturnValue(9000);
    w.state.told = null;
    expect((await Promise.all([w.subject.tell(w.held), w.subject.tell(w.held)]), w.state.tries.length)).toBe(6);
  });

  it("looks once at each head of the branch whether a commit holds what is kept of a work item that owes nothing more, again where the worktree was busy, and says nothing where it could not look", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const clock = vi.spyOn(Date, "now").mockReturnValue(1000);
    const w = on(MERGE);
    const blocks = withDecision("", { kind: "chosen", decided: "A.", grounds: "B." });
    const directory = join(w.worktree, "agentory/threads/1-work");
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, "routing.md"), routingText("1-work", "work", "2026-12-28"));
    writeFileSync(join(directory, "decisions.md"), blocks);
    writeFileSync(join(w.worktree, "agentory/README.md"), `${MARKER}\n`);
    writeKept(w.base, 1, kept(blocks));
    expect(w.shown(blocks)).toBeNull();
    const tries = async (): Promise<number> => (await w.subject.tell(w.held), w.state.tries.length);
    expect([await tries(), await tries()]).toEqual([1, 2]);
    w.state.told = { is: "cannot", why: "a rebase is under way in the worktree" };
    expect([await tries(), await tries()]).toEqual([3, 3]);
    clock.mockReturnValue(2000);
    w.state.told = { is: "nothing" };
    expect([await tries(), await tries()]).toEqual([4, 4]);
    w.branches.set(1, { head: "b" });
    expect([await tries(), await tries(), log.mock.calls.length]).toEqual([5, 5, 0]);
  });

  it("says in the log why git refused the commit of what it wrote (S21)", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const w = on(MERGE);
    w.shown(ASKED);
    w.state.told = { is: "told", refused: "the hook refuses" };
    await w.subject.tell(w.held);
    expect(log.mock.calls.map(([said]) => String(said))).toEqual(["what the stages of work item 1 left was written into its record after its merge and not committed: the hook refuses"]);
  });
});

describe("a person's word on a merged work item's record", () => {
  it("is written into the text the window shows, whose kept blocks the kept commit then names by their ids, and into the record as it stands for one that did not merge", () => {
    const w = on(MERGE);
    writeKept(w.base, 1, kept(withStageQuestion("", ask("Which port?"))));
    const owed = w.subject.owed(1, ASKED);
    const read = readKept(w.base, 1);
    expect([steps(owed), read.is === "kept" && read.kept.blocks.map(({ id }) => id)]).toEqual([[[3, STEP, "left"], [4, "Answer a question nothing ruled on: Which port?", "left"]], [2]]);
    expect(steps(owed)).toEqual(w.shown(ASKED)?.steps.map(({ id, does, state }) => [id, does, state]));
    Object.assign(w.held.item, { pullRequest: null });
    expect([w.subject.owed(1, ASKED), w.subject.owed(2, ASKED)]).toEqual([ASKED, ASKED]);
  });

  it("at a settle is written into the record of the work item whose directory it names, where that holds the question unended, and a refusal is logged", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const w = on(MERGE);
    const directory = join(w.worktree, "agentory/threads/1-work");
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, "routing.md"), routingText("1-work", "work", "2026-12-28"));
    writeFileSync(join(w.worktree, "agentory/README.md"), `${MARKER}\n`);
    const end = { is: "ask", id: 1, answer: "The file." } as const;
    const ended = (repository = 1, directory = "agentory/threads/1-work"): Promise<void> => w.subject.ended(repository, directory, end);
    w.state.texts.set(1, withUnruledSteps(ASKED, MERGED));
    await ended(2);
    await ended(1, "agentory/threads/2-other");
    expect(w.state.words).toEqual([]);
    await ended();
    expect(w.state.words.map(([id, text]) => [id, steps(text)])).toEqual([[1, [[2, STEP, "taken"]]]]);
    w.state.texts.set(1, w.state.words[0]![1]);
    await ended();
    expect([w.state.words.length, log.mock.calls.length]).toEqual([1, 0]);
    w.state.texts.set(1, ASKED);
    w.state.refuses = true;
    await ended();
    expect(log.mock.calls.map(([said]) => String(said))).toEqual(["what the person said of question 1 at a settle was not written into the record of work item 1: a rebase is under way"]);
  });
});
