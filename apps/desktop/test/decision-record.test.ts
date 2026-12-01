// layer: process
// A work item's record of the decisions made for it without asking, of the
// questions of its batch and of the questions it was parked with:
// `decisions.md` of its directory. The cases read a record, write each change
// of one, find a work item's directory by its branch, name a renamed branch in
// its `routing.md`, write there the route a person chose in the batch, read a
// work item's route from its `routing.md` as the pull request check reads it,
// and read and write the work item's choice of models in its `Models` row, in
// temporary repositories and never in Owlery's own.
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  ModelsRowRefusal,
  RECORD_FILE,
  type RouteRows,
  chosenModels,
  declaredBranch,
  modelsOf,
  owedWords,
  readDecisionRecord,
  routeRows,
  routeUnread,
  withAnswer,
  withApplied,
  withBatchQuestion,
  withBranch,
  withCarried,
  withDecision,
  withModels,
  withNoBatch,
  withQuestion,
  withReversal,
  withRouteJudgment,
  withStep,
  withStepTaken,
  workItemDirectories,
  workItemDirectory,
  writeRecord,
} from "../src/daemon/decision-record";
import { changedInView, judgedRoutingText, rerouted, routeQuestion, routingText } from "../src/daemon/chain";
import { MARKER } from "../src/daemon/records-place";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import { batchAtFrame } from "../src/daemon/stage-records";
import { git, temporaryRepository } from "./repositories";

const PR_CHECK_LIB = join(__dirname, "..", "..", "..", "pr-check", "lib");

const F = "```";
/** An `iadd` block of those lines, with the blank line that follows a block. */
const block = (...lines: string[]): string => [`${F}iadd`, ...lines, F, "", ""].join("\n");

const HEAD = [
  "# Decisions and questions: 1-x",
  "",
  "Each `iadd` block below is one decision made for this work item without asking the person, one question of its batch or one it was parked with, one step left for the person, or the one block that says its batch held no question. A line outside a block is prose.",
  "",
  "",
].join("\n");

const ROUTE = block(
  "decision: 1 route",
  "decided: The work item runs through the review chain, with no framer.",
  "grounds: `docs/roadmap.md` *Milestones* row 2 puts every pull request of a work item under the check.",
  "by: orchestrator",
  "state: decided",
);
const PUSH = block(
  "question: 2",
  "asks: May the run push the branch to `origin`?",
  "grounds: No document of the repository grants it, and a session cannot grant itself a push.",
  "by: inspector",
  "option: `yes` The branch is pushed and the pull request opens.",
  "option: `no` The work item stays on this machine.",
  "default: `yes`",
  "state: open",
);
const SCOPE = block(
  "decision: 3 scope",
  "decided: The dialog asks for no record language.",
  "grounds: `frame/questions.md` Q2 takes English for both.",
  "state: reversed",
  "reversal: Ask it: the team writes Korean.",
);
const DEFAULT = block(
  "decision: 4 default",
  "decided: The check is called `inspection`.",
  "grounds: `frame/questions.md` Q1 names it as the default.",
  "by: orchestrator",
  "state: applied 0123abc",
  "reversal: Call it `owlery-inspection`.",
);
const ANSWERED = block(
  "decision: 5 answered",
  "decided: The setup pushes nothing.",
  "grounds: `src/daemon/worktrees.ts` holds no push.",
  "state: carried issue #131",
  "reversal: Push where the branch tracks a remote.",
);
const TOKEN = block("question: 6", "asks: Which token signs the release?", "grounds: No file of the repository holds one.", "state: answered", "answer: The one in the keychain item `owlery-release`.");
const RECORD = `${HEAD}${ROUTE}Prose between two blocks.\n\n${PUSH}${SCOPE}${DEFAULT}${ANSWERED}${TOKEN}`;
/** What the person's look at a judged direct route does, as the step's `does:` line reads. */
const LOOK_DOES = "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.";
const LOOK_HOW = "Open `site/index.html` in a browser and read the hero's heading and its two lines.";
const LOOK_GROUNDS = "Done is the person's eye: the hero's two lines change, and nothing another program reads.";
const LOOK = block("step: 7", `does: ${LOOK_DOES}`, `how: ${LOOK_HOW}`, `grounds: ${LOOK_GROUNDS}`, "by: orchestrator", "state: left");
const TAKEN = block("step: 8", "does: Publish the page.", "how: `pnpm run deploy` after the merge.", "grounds: A publication leaves the machine.", "state: taken");

/** The 1-based line of the first line of the text that is exactly this one. */
const lineOf = (text: string, line: string): number => text.split("\n").indexOf(line) + 1;
/** The 1-based line of the opener of the block whose first line is this one. */
const openerOf = (text: string, first: string): number => lineOf(text, first) - 1;

describe("the reader of a work item's record", () => {
  it("returns a decision in each state and a question in each state, each with its fields and the line of its opener", () => {
    const record = readDecisionRecord(RECORD);
    expect(record.refusals).toEqual([]);
    expect(record.notices).toEqual([]);
    expect(record.decisions).toEqual([
      {
        id: 1,
        kind: "route",
        decided: "The work item runs through the review chain, with no framer.",
        grounds: "`docs/roadmap.md` *Milestones* row 2 puts every pull request of a work item under the check.",
        heavy: null,
        by: "orchestrator",
        state: { is: "decided" },
        line: openerOf(RECORD, "decision: 1 route"),
      },
      {
        id: 3,
        kind: "scope",
        decided: "The dialog asks for no record language.",
        grounds: "`frame/questions.md` Q2 takes English for both.",
        heavy: null,
        by: null,
        state: { is: "reversed", message: "Ask it: the team writes Korean." },
        line: openerOf(RECORD, "decision: 3 scope"),
      },
      {
        id: 4,
        kind: "default",
        decided: "The check is called `inspection`.",
        grounds: "`frame/questions.md` Q1 names it as the default.",
        heavy: null,
        by: "orchestrator",
        state: { is: "applied", message: "Call it `owlery-inspection`.", commit: "0123abc" },
        line: openerOf(RECORD, "decision: 4 default"),
      },
      {
        id: 5,
        kind: "answered",
        decided: "The setup pushes nothing.",
        grounds: "`src/daemon/worktrees.ts` holds no push.",
        heavy: null,
        by: null,
        state: { is: "carried", message: "Push where the branch tracks a remote.", home: "issue #131" },
        line: openerOf(RECORD, "decision: 5 answered"),
      },
    ]);
    expect(record.questions).toEqual([
      {
        id: 2,
        asks: "May the run push the branch to `origin`?",
        grounds: "No document of the repository grants it, and a session cannot grant itself a push.",
        by: "inspector",
        asked: "park",
        sets: null,
        options: [
          { label: "yes", implies: "The branch is pushed and the pull request opens." },
          { label: "no", implies: "The work item stays on this machine." },
        ],
        default: "yes",
        state: { is: "open" },
        line: openerOf(RECORD, "question: 2"),
      },
      {
        id: 6,
        asks: "Which token signs the release?",
        grounds: "No file of the repository holds one.",
        by: null,
        asked: "park",
        sets: null,
        options: [],
        default: null,
        state: { is: "answered", answer: "The one in the keychain item `owlery-release`." },
        line: openerOf(RECORD, "question: 6"),
      },
    ]);
  });

  it("returns nothing for a text with no block, and an option with nothing after its label as one that implies nothing", () => {
    expect(readDecisionRecord("")).toEqual({ decisions: [], questions: [], noBatch: null, steps: [], refusals: [], notices: [] });
    expect(readDecisionRecord(HEAD)).toEqual({ decisions: [], questions: [], noBatch: null, steps: [], refusals: [], notices: [] });
    const bare = readDecisionRecord(block("question: 1", "asks: Go on?", "grounds: None stands.", "option: `yes`", "state: open"));
    expect(bare.questions.map((question) => question.options)).toEqual([[{ label: "yes", implies: "" }]]);
  });

  it("returns a decision of the kind `fold`, the orchestrator's judgment before a fix pass of whether a round's open findings change the design, and writes one the reader reads back (#55, scenario 6)", () => {
    const fold = block("decision: 7 fold", "decided: Finding 1 of round 1 changes the design, so the framer reframes it.", "grounds: The finding needs a record the frame does not hold.", "by: orchestrator", "state: decided");
    const record = readDecisionRecord(`${RECORD}${fold}`);
    expect(record.refusals).toEqual([]);
    expect(record.decisions.at(-1)).toMatchObject({ id: 7, kind: "fold", decided: "Finding 1 of round 1 changes the design, so the framer reframes it.", by: "orchestrator", state: { is: "decided" } });
    const written = withDecision(RECORD, { kind: "fold", decided: "Round 2's open findings change no design.", grounds: "Each is a fix in the code.", by: "orchestrator" });
    expect(readDecisionRecord(written).decisions.at(-1)).toMatchObject({ id: 7, kind: "fold", decided: "Round 2's open findings change no design." });
  });

  it("returns a decision of the kind `chosen` or `local` with its one `heavy:` line, why the decision is costly to undo, and every other decision with no weight; writes the weight after the grounds; and refuses a second `heavy:` line (#55, scenarios 8, 9 and 11)", () => {
    const chosen = block("decision: 7 chosen", "decided: The ledger keeps the new field as an optional key.", "grounds: No document names the format.", "heavy: A record format that a later build reads.", "by: orchestrator", "state: decided");
    const local = block("decision: 8 local", "decided: The build made `.env`.", "grounds: Owlery read the ignored files.", "heavy: An edit of `.env` is marked heavy by the owner's rule of 2026-11-29.", "by: owlery", "state: decided");
    const record = readDecisionRecord(`${RECORD}${chosen}${local}`);
    expect(record.refusals).toEqual([]);
    expect(record.decisions.slice(-2).map(({ id, kind, heavy }) => [id, kind, heavy])).toEqual([
      [7, "chosen", "A record format that a later build reads."],
      [8, "local", "An edit of `.env` is marked heavy by the owner's rule of 2026-11-29."],
    ]);
    expect(record.decisions.slice(0, -2).map(({ heavy }) => heavy)).toEqual(record.decisions.slice(0, -2).map(() => null));
    const written = withDecision(RECORD, { kind: "chosen", decided: "Keep the key optional.", grounds: "The choice easiest to undo.", heavy: "A record format.", by: "orchestrator" });
    expect(written.slice(RECORD.length)).toBe(block("decision: 7 chosen", "decided: Keep the key optional.", "grounds: The choice easiest to undo.", "heavy: A record format.", "by: orchestrator", "state: decided").trimEnd() + "\n");
    expect(readDecisionRecord(withDecision(RECORD, { kind: "default", decided: "Start from main.", grounds: "The default." })).decisions.at(-1)?.heavy).toBeNull();
    const twice = readDecisionRecord(block("decision: 1 chosen", "decided: Keep it.", "grounds: Easiest.", "heavy: One.", "heavy: Two.", "state: decided"));
    expect(twice.refusals.map(({ line, why }) => [line, why])).toEqual([[6, "a second `heavy:` line: a decision block holds one"]]);
  });

  it("returns each step left for the person, left and taken, with its fields, beside the decisions and the questions, from the one sequence of ids", () => {
    const text = `${RECORD}${LOOK}${TAKEN}`;
    const record = readDecisionRecord(text);
    expect(record.refusals).toEqual([]);
    expect(record.steps).toEqual([
      { id: 7, does: LOOK_DOES, how: LOOK_HOW, grounds: LOOK_GROUNDS, by: "orchestrator", state: "left" },
      { id: 8, does: "Publish the page.", how: "`pnpm run deploy` after the merge.", grounds: "A publication leaves the machine.", by: null, state: "taken" },
    ]);
    expect(record.decisions.map((decision) => decision.id)).toEqual([1, 3, 4, 5]);
    expect(record.questions.map((question) => question.id)).toEqual([2, 6]);
  });

  /** Each block the reader refuses at its opener, with a word of the refusal's sentence. */
  const REFUSED: { name: string; lines: string[]; says: string }[] = [
    { name: "a decision whose id a block above holds", lines: ["decision: 1 scope", "decided: Again.", "grounds: None.", "state: decided"], says: "a block above holds the id 1" },
    { name: "a question whose id a decision above holds", lines: ["question: 1", "asks: Again?", "grounds: None.", "state: open"], says: "a block above holds the id 1" },
    { name: "a step whose id a decision above holds", lines: ["step: 1", "does: Again.", "how: Again.", "grounds: None.", "state: left"], says: "a block above holds the id 1" },
    { name: "a reversal on a decided block", lines: ["decision: 7 scope", "decided: X.", "grounds: Y.", "state: decided", "reversal: No."], says: "holds a `reversal:` line and its state is `decided`" },
    { name: "a reversed block with no reversal", lines: ["decision: 7 scope", "decided: X.", "grounds: Y.", "state: reversed"], says: "state is `reversed` and it holds no `reversal:` line" },
    { name: "an applied block with no reversal", lines: ["decision: 7 scope", "decided: X.", "grounds: Y.", "state: applied 0123abc"], says: "state is `applied` and it holds no `reversal:` line" },
    { name: "a default that names no option", lines: ["question: 7", "asks: X?", "grounds: Y.", "option: `yes`", "default: `no`", "state: open"], says: "`default:` names `no`" },
    { name: "a default where the block holds no option", lines: ["question: 7", "asks: X?", "grounds: Y.", "default: `no`", "state: open"], says: "`default:` names `no`" },
    { name: "an answered block with no answer", lines: ["question: 7", "asks: X?", "grounds: Y.", "state: answered"], says: "state is `answered` and it holds no `answer:` line" },
    { name: "an answer on an open block", lines: ["question: 7", "asks: X?", "grounds: Y.", "state: open", "answer: Yes."], says: "holds an `answer:` line and its state is `open`" },
    { name: "two options of one label", lines: ["question: 7", "asks: X?", "grounds: Y.", "option: `yes` One.", "option: `yes` Two.", "state: open"], says: "two `option:` lines hold the label `yes`" },
  ];

  it.each(REFUSED)("refuses $name at its opener, does not return it, and returns the blocks around it", ({ lines, says }) => {
    const text = `${HEAD}${ROUTE}${block(...lines)}${TOKEN}`;
    const record = readDecisionRecord(text);
    expect(record.decisions.map((decision) => decision.id)).toEqual([1]);
    expect(record.questions.map((question) => question.id)).toEqual([6]);
    expect(record.refusals).toEqual([{ line: openerOf(text, lines[0] ?? ""), why: expect.stringContaining(says) }]);
  });

  /** Each line the reader refuses inside a block, at the line itself. */
  const REFUSED_LINES: { name: string; lines: string[]; at: string; says: string }[] = [
    { name: "an id with a leading zero", lines: ["decision: 07 scope", "decided: X.", "grounds: Y.", "state: decided"], at: "decision: 07 scope", says: "no leading zero" },
    { name: "an id of 0", lines: ["question: 0", "asks: X?", "grounds: Y.", "state: open"], at: "question: 0", says: "no leading zero" },
    { name: "an id of more than 15 digits", lines: ["question: 1234567890123456", "asks: X?", "grounds: Y.", "state: open"], at: "question: 1234567890123456", says: "at most 15 digits" },
    { name: "a kind of decision the record does not hold", lines: ["decision: 7 guess", "decided: X.", "grounds: Y.", "state: decided"], at: "decision: 7 guess", says: "`route`, `default`, `scope`, `answered`, `chosen`, `fold` and `local`" },
    { name: "a state the decision kind does not hold", lines: ["decision: 7 scope", "decided: X.", "grounds: Y.", "state: open"], at: "state: open", says: "a decision's state is" },
    { name: "an applied state with no commit", lines: ["decision: 7 scope", "decided: X.", "grounds: Y.", "state: applied", "reversal: No."], at: "state: applied", says: "a decision's state is" },
    { name: "a carried state whose home ends with a space", lines: ["decision: 7 scope", "decided: X.", "grounds: Y.", "state: carried #1 ", "reversal: No."], at: "state: carried #1 ", says: "a decision's state is" },
    { name: "a state the question kind does not hold", lines: ["question: 7", "asks: X?", "grounds: Y.", "state: decided"], at: "state: decided", says: "a question's state is" },
    { name: "a value that opens with a space", lines: ["decision: 7 scope", "decided:  X.", "grounds: Y.", "state: decided"], at: "decided:  X.", says: "opening with a character that is no white space" },
    { name: "an option whose label stands between no backticks", lines: ["question: 7", "asks: X?", "grounds: Y.", "option: yes", "state: open"], at: "option: yes", says: "its label between two backticks" },
    { name: "a default with words after its label", lines: ["question: 7", "asks: X?", "grounds: Y.", "option: `yes`", "default: `yes` always", "state: open"], at: "default: `yes` always", says: "a default is an option's label" },
    { name: "a second state", lines: ["decision: 7 scope", "decided: X.", "grounds: Y.", "state: decided", "state: reversed"], at: "state: reversed", says: "a second `state:` line" },
    { name: "a line of another kind's key", lines: ["decision: 7 scope", "decided: X.", "grounds: Y.", "asks: Z?", "state: decided"], at: "asks: Z?", says: "is no field of a decision block" },
  ];

  it.each(REFUSED_LINES)("refuses a block for $name, at that line, and returns the blocks around it", ({ lines, at, says }) => {
    const text = `${HEAD}${ROUTE}${block(...lines)}${TOKEN}`;
    const record = readDecisionRecord(text);
    expect(record.decisions.map((decision) => decision.id)).toEqual([1]);
    expect(record.questions.map((question) => question.id)).toEqual([6]);
    expect(record.refusals).toEqual([{ line: openerOf(text, lines[0] ?? "") + 1 + lines.indexOf(at), why: expect.stringContaining(says) }]);
  });

  it("refuses a block that lacks a key it holds one of, at its opener", () => {
    for (const missing of ["decided:", "grounds:", "state:"]) {
      const lines = ["decision: 7 scope", "decided: X.", "grounds: Y.", "state: decided"].filter((line) => !line.startsWith(missing));
      const text = `${ROUTE}${block(...lines)}`;
      expect(readDecisionRecord(text).refusals, missing).toEqual([{ line: openerOf(text, "decision: 7 scope"), why: `the decision block holds no \`${missing}\` line, and it holds one` }]);
    }
  });

  it("keeps the first of two blocks of one id, and refuses a third of that id too", () => {
    const again = block("decision: 1 scope", "decided: Again.", "grounds: None.", "state: decided");
    const record = readDecisionRecord(`${ROUTE}${again}${again}${block("decision: 2 scope", "not a field")}`);
    expect(record.decisions.map((decision) => [decision.id, decision.kind])).toEqual([[1, "route"]]);
    expect(record.refusals.map((refusal) => refusal.line)).toEqual([9, 16, 25]);
  });

  it("names as not read a fence that looks like a block and is not one, and decides nothing on it", () => {
    const text = `${ROUTE}${F}iadd decision\ndecision: 9 scope\n${F}\n`;
    const record = readDecisionRecord(text);
    expect(record.decisions.map((decision) => decision.id)).toEqual([1]);
    expect(record.refusals).toEqual([]);
    expect(record.notices).toEqual([{ line: 9, why: expect.stringContaining("not read") }]);
  });
});

describe("the batch of a work item's record", () => {
  const ROUTE_QUESTION = block(
    "question: 2",
    "asks: Which route does this work item take?",
    "grounds: The person left the route to the orchestrator, which judged the whole Owl Chain.",
    "by: orchestrator",
    "asked: batch",
    "sets: route",
    "option: `Whole Owl Chain` review rounds with their fix passes, the broad gate and the inspection",
    "option: `Inspection only` the broad gate and the inspection, with no review round",
    "default: `Whole Owl Chain`",
    "state: open",
  );
  const FRAMERS = block("question: 3", "asks: Does the screen keep a draft?", "grounds: The issue says nothing of a draft.", "by: framer", "asked: batch", "state: answered", "answer: No.");
  const NONE = block("batch: none", 'grounds: The person chose the route in the "New work item" form, and the route runs no design stage.');

  it("reads a question asked in the batch with what it sets, one that sets nothing, and a question that parks, and a record whose batch held no question by its grounds", () => {
    const text = `${HEAD}${ROUTE}${ROUTE_QUESTION}${FRAMERS}${TOKEN}`;
    const record = readDecisionRecord(text);
    expect(record.refusals).toEqual([]);
    expect(record.questions.map(({ id, asked, sets, options, default: taken, state }) => ({ id, asked, sets, options: options.map(({ label }) => label), default: taken, state }))).toEqual([
      { id: 2, asked: "batch", sets: "route", options: ["Whole Owl Chain", "Inspection only"], default: "Whole Owl Chain", state: { is: "open" } },
      { id: 3, asked: "batch", sets: null, options: [], default: null, state: { is: "answered", answer: "No." } },
      { id: 6, asked: "park", sets: null, options: [], default: null, state: { is: "answered", answer: "The one in the keychain item `owlery-release`." } },
    ]);
    expect(record.noBatch).toBeNull();

    const none = readDecisionRecord(`${HEAD}${ROUTE}${NONE}${PUSH}`);
    expect(none).toMatchObject({ refusals: [], noBatch: 'The person chose the route in the "New work item" form, and the route runs no design stage.' });
    // A question that parks stands beside a batch that held none, and the decisions keep their ids.
    expect([none.decisions.map(({ id }) => id), none.questions.map(({ id, asked }) => [id, asked])]).toEqual([[1], [[2, "park"]]]);
  });

  /** Each question block of the batch the reader refuses at its opener, with the refusal's sentence. */
  const REFUSED_QUESTIONS: { name: string; lines: string[]; why: string }[] = [
    { name: "`sets:` without `asked: batch`", lines: ["question: 7", "asks: Which route?", "grounds: Left.", "sets: route", "option: `Whole Owl Chain`", "state: open"], why: "the question block holds a `sets:` line and no `asked: batch`: only a question of the batch rewrites the work item's route or a stage's model" },
    { name: "`sets:` with no option", lines: ["question: 7", "asks: Which route?", "grounds: Left.", "asked: batch", "sets: route", "state: open"], why: "the question block holds a `sets:` line and no `option:` line: a question that rewrites the route or a stage's model offers each answer as an option" },
  ];

  it.each(REFUSED_QUESTIONS)("refuses a question of $name at its opener, and returns the blocks around it", ({ lines, why }) => {
    const text = `${HEAD}${ROUTE}${block(...lines)}${TOKEN}`;
    const record = readDecisionRecord(text);
    expect(record.questions.map(({ id }) => id)).toEqual([6]);
    expect(record.refusals).toEqual([{ line: openerOf(text, "question: 7"), why }]);
  });

  it("refuses an `asked:` and a `sets:` it does not take, and a `batch:` line that reads otherwise than `none`, at that line", () => {
    const asked = `${ROUTE}${block("question: 7", "asks: X?", "grounds: Y.", "asked: outset", "state: open")}`;
    expect(readDecisionRecord(asked).refusals).toEqual([{ line: lineOf(asked, "asked: outset"), why: "`asked: outset` does not read whole as `asked: <value>`: it reads `batch`, for a question asked in the batch at the outset" }]);
    const sets = `${ROUTE}${block("question: 7", "asks: X?", "grounds: Y.", "asked: batch", "sets: models round", "option: `Opus`", "state: open")}`;
    expect(readDecisionRecord(sets).refusals).toEqual([{ line: lineOf(sets, "sets: models round"), why: "`sets: models round` does not read whole as `sets: <value>`: it reads `route`, for a question whose answer rewrites the work item's route, or `model <stage>`, for one whose answer sets the model a stage runs on" }]);
    // A stage the shape takes and `ROLE_STAGES` does not hold is refused at the line, and the question is not read.
    const gate = `${ROUTE}${block("question: 7", "asks: X?", "grounds: Y.", "asked: batch", "sets: model gate", "option: `Opus`", "state: open")}`;
    expect(readDecisionRecord(gate)).toMatchObject({ questions: [], refusals: [{ line: lineOf(gate, "sets: model gate"), why: "`sets: model gate` names no stage: a question that sets a model names one of `frame`, `build`, `round`, `fix-pass`, `inspection` or `judgment`" }] });
    const some = `${ROUTE}${block("batch: some", "grounds: Y.")}`;
    expect(readDecisionRecord(some)).toMatchObject({ noBatch: null, refusals: [{ line: lineOf(some, "batch: some"), why: "`batch: some` does not read whole as `batch: <value>`: it reads `none`: the batch held no question for the person" }] });
  });

  it("refuses a second `batch: none` block and keeps the first, and refuses a `batch: none` block beside a question of the batch, open or answered, at its opener", () => {
    const twice = `${HEAD}${NONE}${block("batch: none", "grounds: Again.")}`;
    expect(readDecisionRecord(twice)).toMatchObject({
      noBatch: 'The person chose the route in the "New work item" form, and the route runs no design stage.',
      refusals: [{ line: openerOf(twice, "grounds: Again.") - 1, why: "a block above opens with `batch: none` too: a record holds one, so this block is not read" }],
    });
    for (const question of [ROUTE_QUESTION, FRAMERS]) {
      for (const text of [`${HEAD}${question}${NONE}`, `${HEAD}${NONE}${question}`]) {
        const record = readDecisionRecord(text);
        expect(record.noBatch).toBeNull();
        expect(record.questions).toHaveLength(1);
        expect(record.refusals).toEqual([{ line: openerOf(text, "batch: none"), why: "the record holds a question asked in the batch, so this `batch: none` block is not read: a batch holds its questions or says it held none" }]);
      }
    }
    // A question that parks is no question of the batch, so the block beside it reads.
    expect(readDecisionRecord(`${HEAD}${PUSH}${NONE}`)).toMatchObject({ refusals: [], noBatch: expect.stringContaining("no design stage") });
  });

  it("writes a question of the batch with what it sets, open, and the block of a batch that held none, each read back as written", () => {
    const route = withBatchQuestion(`${HEAD}${ROUTE}`, {
      asks: "Which route does this work item take?",
      grounds: "The person left the route to the orchestrator, which judged the whole Owl Chain.",
      by: "orchestrator",
      sets: "route",
      options: [
        { label: "Whole Owl Chain", implies: "review rounds with their fix passes, the broad gate and the inspection" },
        { label: "Inspection only", implies: "the broad gate and the inspection, with no review round" },
      ],
      default: "Whole Owl Chain",
    });
    expect(route).toBe(`${HEAD}${ROUTE}${ROUTE_QUESTION.trimEnd()}\n`);
    const framers = withBatchQuestion(route, { asks: "Does the screen keep a draft?", grounds: "The issue says nothing of a draft.", by: "framer" });
    expect(readDecisionRecord(framers).questions.map(({ id, asked, sets }) => [id, asked, sets])).toEqual([
      [2, "batch", "route"],
      [3, "batch", null],
    ]);

    const none = withNoBatch(`${HEAD}${ROUTE}`, ' The person chose the route in the "New work item" form,\nand the route runs no design stage. ');
    expect(none).toBe(`${HEAD}${ROUTE}${NONE.trimEnd()}\n`);
    // A block with no id gives none away: the next decision takes the id after the highest one.
    expect(readDecisionRecord(withDecision(none, { kind: "scope", decided: "X.", grounds: "Y." })).decisions.map(({ id }) => id)).toEqual([1, 2]);
    expect(readDecisionRecord(withQuestion(NONE, { asks: "X?", grounds: "Y." })).questions.map(({ id, asked }) => [id, asked])).toEqual([[1, "park"]]);
  });

  it("throws for a batch the record would not read: a question that sets the route and offers none, a question beside `batch: none`, a second `batch: none`, and `batch: none` beside a question of the batch", () => {
    expect(() => withBatchQuestion(HEAD, { asks: "Which route?", grounds: "Left.", sets: "route" })).toThrow("the question block holds a `sets:` line and no `option:` line");
    expect(() => withBatchQuestion(`${HEAD}${NONE}`, { asks: "X?", grounds: "Y." })).toThrow("the record holds `batch: none`, so no question is added to its batch");
    expect(() => withNoBatch(`${HEAD}${NONE}`, "Again.")).toThrow("the record holds `batch: none` already");
    expect(() => withNoBatch(`${HEAD}${FRAMERS}`, "None.")).toThrow("the record holds a question asked in the batch, so its batch held one");
    // A question that parks leaves the batch's block to be written.
    expect(readDecisionRecord(withNoBatch(`${HEAD}${PUSH}`, "None.")).noBatch).toBe("None.");
  });

  describe("the questions a step writes into the batch", () => {
    const LEFT = { route: "left", destination: "pull-request", answered: "2026-11-29" } as const;
    /** The routing a creation from an issue writes, with the route left to the orchestrator and the destination given, judged where `judged` names the route. */
    const leftRouting = (judged: "whole" | "inspection" | "review" | "direct" | null, destination: "pull-request" | "stop" = "pull-request"): string => {
      const text = routingText("2-b", "feature", "2026-11-29", null, { ...LEFT, destination }, 7);
      return judged === null ? text : judgedRoutingText(text, { route: judged, grounds: "One heading's words change.", look: null }, null, "2026-11-29");
    };
    const HINTS = {
      whole: "Review rounds, the broad gate, and an inspection by an agent that built none of the work.",
      inspection: "The broad gate and an inspection, with no review round.",
      review: "Review rounds and nothing after them. The pull request's check fails, since no inspection clears it.",
      direct: "No review round, broad gate or inspection: your look decides that the work is done, and the work ends at the branch.",
    };

    it("asks the route the orchestrator judged, with the judged route as its default, the judgment's grounds as its grounds, and the review alone among its options under a destination that stops at the branch alone", () => {
      expect(routeQuestion(leftRouting("inspection"))).toEqual({
        asks: "Which route does this work item take?",
        grounds: "One heading's words change.",
        by: "orchestrator",
        sets: "route",
        options: [
          { label: "Whole Owl Chain", implies: HINTS.whole },
          { label: "Inspection only", implies: HINTS.inspection },
        ],
        default: "Inspection only",
      });
      expect(routeQuestion(leftRouting("whole", "stop"))).toMatchObject({
        options: [
          { label: "Whole Owl Chain", implies: HINTS.whole },
          { label: "Inspection only", implies: HINTS.inspection },
          { label: "Review only", implies: HINTS.review },
        ],
        default: "Whole Owl Chain",
      });
      // A route no orchestrator judged yet, and one the person chose, ask nothing.
      expect(routeQuestion(leftRouting(null))).toBeNull();
      expect(routeQuestion(routingText("2-b", "feature", "2026-11-29", null, { route: "inspection", destination: "pull-request", answered: "2026-11-29" }, 7))).toBeNull();
      expect(routeQuestion("")).toBeNull();
      // The question reads back as one of the batch that sets the route.
      const question = routeQuestion(leftRouting("inspection"));
      expect(question).not.toBeNull();
      expect(readDecisionRecord(withBatchQuestion(HEAD, question!)).questions).toMatchObject([{ id: 1, asked: "batch", sets: "route", default: "Inspection only", state: { is: "open" } }]);
    });

    it("offers for each route the orchestrator judges, under each destination, the routes the form offers there that keep the records and the judged route besides, each in its judged words, with the judged route as its default (scenario 3)", () => {
      const WHOLE = { label: "Whole Owl Chain", implies: HINTS.whole };
      const ALONE = { label: "Inspection only", implies: HINTS.inspection };
      const REVIEW = { label: "Review only", implies: HINTS.review };
      const DIRECT = { label: "Direct, left to your look", implies: HINTS.direct };
      const offered = (judged: "whole" | "inspection" | "review" | "direct", destination: "pull-request" | "stop") => {
        const question = routeQuestion(leftRouting(judged, destination));
        return [question?.options, question?.default];
      };
      expect(offered("whole", "stop")).toEqual([[WHOLE, ALONE, REVIEW], WHOLE.label]);
      expect(offered("whole", "pull-request")).toEqual([[WHOLE, ALONE], WHOLE.label]);
      expect(offered("inspection", "stop")).toEqual([[WHOLE, ALONE, REVIEW], ALONE.label]);
      expect(offered("inspection", "pull-request")).toEqual([[WHOLE, ALONE], ALONE.label]);
      expect(offered("review", "stop")).toEqual([[WHOLE, ALONE, REVIEW], REVIEW.label]);
      expect(offered("review", "pull-request")).toEqual([[WHOLE, ALONE, REVIEW], REVIEW.label]);
      expect(offered("direct", "stop")).toEqual([[WHOLE, ALONE, REVIEW, DIRECT], DIRECT.label]);
      expect(offered("direct", "pull-request")).toEqual([[WHOLE, ALONE, DIRECT], DIRECT.label]);
      // Each question reads back, its default among its options.
      for (const judged of ["review", "direct"] as const) expect(readDecisionRecord(withBatchQuestion(HEAD, routeQuestion(leftRouting(judged))!)).questions[0]?.default).toBe(judged === "review" ? REVIEW.label : DIRECT.label);
    });

    /** A `frame/questions.md` whose table holds the rows given under the form's head. */
    const questions = (...rows: string[]): string => ["# Questions for the planner: b", "", "Prose above the table.", "", "| # | Question | Who can answer | Options & what each implies | Default until answered | Status |", "|---|---|---|---|---|---|", ...rows, ""].join("\n");
    const PERSON = "| Q1 | Does a batch nobody answers go on by itself? | a person | (a) Never. (b) After a time. | (a) | open |";
    const ANSWERED_ROW = "| Q2 | Which theme? | a person | (a) Dark. | (a) | answered 2026-11-29 by the owner: (a) |";
    const MEASURED = "| Q3 | Does the replay compose? | a measurement | | The replay. | open |";
    const WORK = "| Q4 | Where does the case stand? | the work | | Phase 3. | open |";

    it("writes a question of the batch for each open row a person answers, by the framer, with one option `Default` that implies the row's default, then the route question where the routing holds a judgment", () => {
      const record = batchAtFrame(HEAD, questions(PERSON, ANSWERED_ROW, MEASURED, WORK, "| Q5 | Is the pipe \\| read as words? | a person | | Yes. | open |"), leftRouting("whole"));
      expect(record).not.toBeNull();
      const read = readDecisionRecord(record!);
      expect(read.refusals).toEqual([]);
      expect(read.noBatch).toBeNull();
      expect(read.questions.map(({ id, asks, grounds, by, asked, sets, options, default: taken }) => ({ id, asks, grounds, by, asked, sets, options, default: taken }))).toEqual([
        { id: 1, asks: "Does a batch nobody answers go on by itself?", grounds: "(a) Never. (b) After a time.", by: "framer", asked: "batch", sets: null, options: [{ label: "Default", implies: "(a)" }], default: "Default" },
        // A row with no options gives its question as its grounds, and a pipe written `\|` is a word of its cell.
        { id: 2, asks: "Is the pipe | read as words?", grounds: "Is the pipe | read as words?", by: "framer", asked: "batch", sets: null, options: [{ label: "Default", implies: "Yes." }], default: "Default" },
        { id: 3, asks: "Which route does this work item take?", grounds: "One heading's words change.", by: "orchestrator", asked: "batch", sets: "route", options: [{ label: "Whole Owl Chain", implies: HINTS.whole }, { label: "Inspection only", implies: HINTS.inspection }], default: "Whole Owl Chain" },
      ]);
    });

    it("writes after the route question a question of a model for each recommendation the judged block holds, in its order, and none where it holds none (scenario 12)", () => {
      const judged = judgedRoutingText(leftRouting(null), { route: "whole", grounds: "One heading's words change.", look: null }, null, "2026-11-29", [
        { stage: "round", model: "sonnet", grounds: "The change is small." },
        { stage: "inspection", model: "fable", grounds: "It reads the protocol." },
      ]);
      const read = readDecisionRecord(batchAtFrame(HEAD, questions(PERSON), judged) ?? "");
      expect(read.refusals).toEqual([]);
      expect(read.questions.map(({ id, by, sets, default: taken, grounds }) => ({ id, by, sets, default: taken, grounds }))).toEqual([
        { id: 1, by: "framer", sets: null, default: "Default", grounds: "(a) Never. (b) After a time." },
        { id: 2, by: "orchestrator", sets: "route", default: "Whole Owl Chain", grounds: "One heading's words change." },
        { id: 3, by: "orchestrator", sets: "model round", default: "Sonnet", grounds: "The change is small." },
        { id: 4, by: "orchestrator", sets: "model inspection", default: "Fable", grounds: "It reads the protocol." },
      ]);
      expect(readDecisionRecord(batchAtFrame(HEAD, questions(PERSON), leftRouting("whole")) ?? "").questions.map(({ sets }) => sets)).toEqual([null, "route"]);
      // A routing whose block holds a recommendation and no judgment does not read, and asks nothing.
      const unjudged = leftRouting(null).replace("route: left to the orchestrator\n", "route: left to the orchestrator\nrecommends: round sonnet: Small.\n");
      expect(unjudged).toContain("recommends: round sonnet: Small.");
      expect(routeRows(unjudged)?.left).toBeNull();
      expect(routeUnread(unjudged).map(({ why }) => why)).toEqual(["the route block holds a `recommends:` line and no judgment: the orchestrator recommends a model in its judgment of the route"]);
    });

    it("writes `batch: none` where no open row asks a person and the routing holds no judgment, and nothing where the record holds its batch already", () => {
      const none = batchAtFrame(HEAD, questions(ANSWERED_ROW, MEASURED, WORK), leftRouting(null));
      expect(readDecisionRecord(none ?? "")).toMatchObject({ refusals: [], questions: [], noBatch: "The framer left no question for the person, and the routing holds no judgment of the route to ask about." });
      // A questions file with no table holds no row.
      expect(readDecisionRecord(batchAtFrame(HEAD, "# Questions for the planner: b\n", "") ?? "").noBatch).toBe("The framer left no question for the person, and the routing holds no judgment of the route to ask about.");
      expect(batchAtFrame(none ?? "", questions(PERSON), leftRouting("whole"))).toBeNull();
      expect(batchAtFrame(withBatchQuestion(HEAD, { asks: "X?", grounds: "Y." }), questions(PERSON), "")).toBeNull();
      // A question that parks is no batch.
      expect(readDecisionRecord(batchAtFrame(`${HEAD}${PUSH}`, questions(PERSON), "") ?? "").questions.map(({ id, asked }) => [id, asked])).toEqual([
        [2, "park"],
        [3, "batch"],
      ]);
    });

    it("throws, naming the line, for a row of another count of cells than the table's head, for a `Who can answer` cell outside the form's three values, and for a table that lacks a column of the form", () => {
      const text = questions(PERSON, "| Q2 | Which theme? | a person | (a) Dark. | open |");
      expect(() => batchAtFrame(HEAD, text, "")).toThrow(`line ${String(lineOf(text, "| Q2 | Which theme? | a person | (a) Dark. | open |"))} holds 5 cells, and the table's head 6`);
      const who = questions("| Q1 | | | | | open |");
      expect(() => batchAtFrame(HEAD, who, "")).toThrow(`line ${String(lineOf(who, "| Q1 | | | | | open |"))} answers \`Who can answer\` with nothing, and the cell takes \`a person\`, \`a measurement\` or \`the work\``);
      expect(() => batchAtFrame(HEAD, "| # | Question | Who can answer | Status |\n|---|---|---|---|\n| Q1 | X? | a person | open |\n", "")).toThrow("line 1 heads a table of questions with no `Options & what each implies` column");
    });
  });

  describe("the route a person chooses in the batch", () => {
    /** A `routing.md` as a creation writes one, with a *Why this way* and the rows given. */
    const routing = (rows: [string, string][], after = ""): string =>
      ["# Routing: 2-b", "", "| Axis | Answer |", "|---|---|", ...rows.map(([axis, answer]) => `| ${axis} | ${answer} |`), "| Planning | the session |", "| Branch | feature |", "", "## Why this way", "", "The person left the route to the orchestrator.", "", after].join("\n");
    const JUDGED = block("route: left to the orchestrator", "judged: 2026-11-29", "read: nothing built", "by: orchestrator", "grounds: One heading's words change.");

    it("rewrites `Review` and `Inspection` to the route's rows, writes an `Inspection` row after `Destination` where none stands, says the change under *Why this way*, and leaves every other line as it was", () => {
      const before = routing([["Review", "through the review chain"], ["Destination", "open the pull request"]]);
      const after = rerouted(before, "inspection", "2026-11-30");
      expect(after).toBe(
        routing(
          [["Review", "straight to the PR"], ["Destination", "open the pull request"], ["Inspection", "the inspector"]],
          "Changed 2026-11-30 by the person, in the batch: Inspection only.\n",
        ),
      );
      expect(routeRows(after)).toMatchObject({ review: "straight to the PR", inspection: "the inspector", destination: "open the pull request", branch: "feature", left: null });
      const back = rerouted(after, "whole", "2026-12-01");
      expect(routeRows(back)).toMatchObject({ review: "through the review chain", inspection: "the inspector" });
      expect(back.split("\n").filter((line) => line.startsWith("Changed "))).toEqual(["Changed 2026-11-30 by the person, in the batch: Inspection only.", "Changed 2026-12-01 by the person, in the batch: Whole Owl Chain."]);
      const review = rerouted(routing([["Review", "through the review chain"], ["Destination", "stop before the pull request"], ["Inspection", "the inspector"]]), "review", "2026-11-30");
      expect(routeRows(review)).toMatchObject({ review: "through the review chain", inspection: "none", destination: "stop before the pull request" });
    });

    it("takes the `route` block out of a routing that left the route to the orchestrator, judged or not, since the person's answer leaves it to nobody", () => {
      for (const left of [block("route: left to the orchestrator"), JUDGED]) {
        const before = routing([["Review", "straight to the PR"], ["Destination", "open the pull request"], ["Inspection", "the inspector"]], left);
        expect(routeRows(before)?.left).not.toBeNull();
        const after = rerouted(before, "whole", "2026-11-30");
        expect(routeRows(after)).toMatchObject({ review: "through the review chain", inspection: "the inspector", left: null });
        expect(after).not.toContain("route: left to the orchestrator");
        expect(after.endsWith("The person left the route to the orchestrator.\n\nChanged 2026-11-30 by the person, in the batch: Whole Owl Chain.\n")).toBe(true);
      }
    });

    it("writes direct as `straight to the PR` with `none`, and keeps the review alone or direct under a destination that opens the pull request where the rows hold that route already (scenario 1)", () => {
      const direct = rerouted(routing([["Review", "through the review chain"], ["Destination", "stop before the pull request"], ["Inspection", "the inspector"]]), "direct", "2026-11-30");
      expect(routeRows(direct)).toMatchObject({ review: "straight to the PR", inspection: "none", destination: "stop before the pull request", left: null });
      expect(direct).toContain("Changed 2026-11-30 by the person, in the batch: Direct, left to your look.");
      for (const [held, route] of [[["straight to the PR", "none"], "direct"], [["through the review chain", "none"], "review"]] as const) {
        const kept = rerouted(routing([["Review", held[0]], ["Destination", "open the pull request"], ["Inspection", held[1]]], JUDGED), route, "2026-11-30");
        expect(routeRows(kept), route).toMatchObject({ review: held[0], inspection: "none", destination: "open the pull request", left: null });
      }
    });

    it("refuses a route left to the orchestrator, the review alone or direct under a destination that opens the pull request where the rows hold neither, and a routing that declares no branch, and changes nothing", () => {
      const open = routing([["Review", "through the review chain"], ["Destination", "open the pull request"]]);
      const loose = rerouted as (text: string, route: string, day: string) => string;
      expect(() => loose(open, "left", "2026-11-30")).toThrow("the batch rewrites a route to one the orchestrator judges among, and left is none of them");
      expect(() => rerouted(open, "review", "2026-11-30")).toThrow("the review alone stops at the branch, and the routing's destination is `open the pull request`");
      expect(() => rerouted(open, "direct", "2026-11-30")).toThrow("direct stops at the branch, and the routing's destination is `open the pull request`");
      // A judged review moves to no direct, and a judged direct to no review, under that destination.
      const reviewHeld = routing([["Review", "through the review chain"], ["Destination", "open the pull request"], ["Inspection", "none"]], JUDGED);
      const directHeld = routing([["Review", "straight to the PR"], ["Destination", "open the pull request"], ["Inspection", "none"]], JUDGED);
      expect(() => rerouted(reviewHeld, "direct", "2026-11-30")).toThrow("direct stops at the branch, and the routing's destination is `open the pull request`");
      expect(() => rerouted(directHeld, "review", "2026-11-30")).toThrow("the review alone stops at the branch, and the routing's destination is `open the pull request`");
      expect(() => rerouted(open.replace("| Branch | feature |\n", ""), "inspection", "2026-11-30")).toThrow("the routing declares no branch");
    });
  });
});

describe("the writer of a work item's record", () => {
  /** The lines of `after` that are not lines of `before`, and the lines of `before` that are not lines of `after`. */
  const changed = (before: string, after: string): { added: string[]; removed: string[] } => {
    const was = before.split("\n");
    const is = after.split("\n");
    return { added: is.filter((line) => !was.includes(line)), removed: was.filter((line) => !is.includes(line)) };
  };

  it("adds a decision as a block after a blank line, with the id one above the highest, and changes no line above it", () => {
    const first = withDecision(HEAD.trimEnd() + "\n", { kind: "route", decided: "The work item runs through the review chain, with no framer.", grounds: "`docs/roadmap.md` *Milestones* row 2 puts every pull request of a work item under the check.", by: "orchestrator" });
    expect(first).toBe(`${HEAD}${ROUTE.trimEnd()}\n`);

    const next = withDecision(RECORD, { kind: "scope", decided: "No push.", grounds: "None asked." });
    expect(next.startsWith(RECORD)).toBe(true);
    expect(next.slice(RECORD.length)).toBe(block("decision: 7 scope", "decided: No push.", "grounds: None asked.", "state: decided").trimEnd() + "\n");
    expect(readDecisionRecord(next).decisions.at(-1)).toMatchObject({ id: 7, kind: "scope", by: null, state: { is: "decided" } });
  });

  it("adds a question with its options and its default, open", () => {
    const next = withQuestion(`${HEAD}${ROUTE}`, {
      asks: "May the run push the branch to `origin`?",
      grounds: "No document of the repository grants it, and a session cannot grant itself a push.",
      by: "inspector",
      options: [
        { label: "yes", implies: "The branch is pushed and the pull request opens." },
        { label: "no", implies: "The work item stays on this machine." },
      ],
      default: "yes",
    });
    expect(next).toBe(`${HEAD}${ROUTE}${PUSH.trimEnd()}\n`);

    const bare = withQuestion("", { asks: "Go on?", grounds: "None stands.", options: [{ label: "yes", implies: "" }] });
    expect(bare).toBe(block("question: 1", "asks: Go on?", "grounds: None stands.", "option: `yes`", "state: open").trimEnd() + "\n");
  });

  it("gives a new block an id above one a refused block names, so that a block repaired later holds its id alone", () => {
    const text = `${ROUTE}${block("decision: 12 scope", "decided: X.")}`;
    expect(readDecisionRecord(text).decisions.map((decision) => decision.id)).toEqual([1]);
    const next = withDecision(text, { kind: "scope", decided: "Y.", grounds: "Z." });
    expect(readDecisionRecord(next).decisions.map((decision) => decision.id)).toEqual([1, 13]);
    const step = withDecision(`${text}${block("step: 20", "does: X.")}`, { kind: "scope", decided: "Y.", grounds: "Z." });
    expect(readDecisionRecord(step).decisions.map((decision) => decision.id)).toEqual([1, 21]);
  });

  it("adds a step left for the person as a block after a blank line, with the id one above the highest of every kind, `left`, and no `by:` where none is given", () => {
    const next = withStep(RECORD, { does: LOOK_DOES, how: LOOK_HOW, grounds: LOOK_GROUNDS, by: "orchestrator" });
    expect(next.startsWith(RECORD)).toBe(true);
    expect(next.slice(RECORD.length)).toBe(`${LOOK.trimEnd()}\n`);
    const after = withStep(`${next}\n`, { does: "Publish the page.", how: "`pnpm run deploy` after the merge.", grounds: "A publication leaves the machine.", by: null });
    expect(readDecisionRecord(after).steps.map(({ id, by, state }) => [id, by, state])).toEqual([[7, "orchestrator", "left"], [8, null, "left"]]);
    expect(() => withStep(RECORD, { does: LOOK_DOES, how: "", grounds: LOOK_GROUNDS, by: null })).toThrow("does not read whole as `how: <value>`");
  });

  it("marks a step left as taken: the state's line changes and every other line is the same, and it refuses an id that names no step and a step taken already, in the words the window shows", () => {
    const text = `${RECORD}${LOOK}${TAKEN}`;
    const next = withStepTaken(text, 7);
    const lines = next.split("\n");
    expect(lines).toHaveLength(text.split("\n").length);
    expect(lines.filter((line, at) => line !== text.split("\n")[at])).toEqual(["state: taken"]);
    expect(readDecisionRecord(next).steps.map(({ id, state }) => [id, state])).toEqual([[7, "taken"], [8, "taken"]]);
    expect(() => withStepTaken(text, 9)).toThrow(new Error("No step 9 stands in the work item's record."));
    expect(() => withStepTaken(text, 1)).toThrow(new Error("No step 1 stands in the work item's record."));
    expect(() => withStepTaken(text, 8)).toThrow(new Error("Step 8 is taken already."));
  });

  it("reverses a decided decision: the state's line changes, the message follows it, and every other line is the same", () => {
    const next = withReversal(RECORD, 1, "Frame it first: the change reaches the protocol.");
    // `state: reversed` stands in another block of the record already, so the lines are also read at their place.
    expect(changed(RECORD, next)).toEqual({ added: ["reversal: Frame it first: the change reaches the protocol."], removed: ["state: decided"] });
    const lines = next.split("\n");
    expect(lines).toHaveLength(RECORD.split("\n").length + 1);
    expect(lines.slice(lines.indexOf("by: orchestrator"), lines.indexOf("by: orchestrator") + 4)).toEqual(["by: orchestrator", "state: reversed", "reversal: Frame it first: the change reaches the protocol.", F]);
    expect(readDecisionRecord(next).decisions[0]?.state).toEqual({ is: "reversed", message: "Frame it first: the change reaches the protocol." });
    expect(readDecisionRecord(next).refusals).toEqual([]);
  });

  it("writes applied with its commit, and carried with its home, over a reversed decision, and keeps the message", () => {
    const applied = withApplied(RECORD, 3, "89abcde");
    expect(changed(RECORD, applied)).toEqual({ added: ["state: applied 89abcde"], removed: ["state: reversed"] });
    expect(applied.split("\n")).toHaveLength(RECORD.split("\n").length);
    expect(readDecisionRecord(applied).decisions[1]?.state).toEqual({ is: "applied", message: "Ask it: the team writes Korean.", commit: "89abcde" });

    const carried = withCarried(RECORD, 3, "issue #140");
    expect(changed(RECORD, carried)).toEqual({ added: ["state: carried issue #140"], removed: ["state: reversed"] });
    expect(readDecisionRecord(carried).decisions[1]?.state).toEqual({ is: "carried", message: "Ask it: the team writes Korean.", home: "issue #140" });
  });

  it("answers an open question: the state's line changes, the answer follows it, and every other line is the same", () => {
    const next = withAnswer(RECORD, 2, "no");
    expect(changed(RECORD, next)).toEqual({ added: ["answer: no"], removed: ["state: open"] });
    const lines = next.split("\n");
    expect(lines).toHaveLength(RECORD.split("\n").length + 1);
    expect(lines.slice(lines.indexOf("default: `yes`"), lines.indexOf("default: `yes`") + 4)).toEqual(["default: `yes`", "state: answered", "answer: no", F]);
    expect(readDecisionRecord(next).questions[0]?.state).toEqual({ is: "answered", answer: "no" });
  });

  it("throws for a change the states do not allow, and for an id that names no block of that kind", () => {
    expect(() => withReversal(RECORD, 3, "Again.")).toThrow("decision 3 is reversed, and only a decision that stands decided is reversed");
    expect(() => withReversal(RECORD, 4, "Again.")).toThrow("decision 4 is applied");
    expect(() => withReversal(RECORD, 5, "Again.")).toThrow("decision 5 is carried");
    expect(() => withReversal(RECORD, 2, "No.")).toThrow("the record holds no decision 2");
    expect(() => withReversal(RECORD, 99, "No.")).toThrow("the record holds no decision 99");
    expect(() => withAnswer(RECORD, 6, "Another.")).toThrow("question 6 is answered, and only an open question is answered");
    expect(() => withAnswer(RECORD, 1, "yes")).toThrow("the record holds no question 1");
    expect(() => withApplied(RECORD, 1, "0123abc")).toThrow("decision 1 is decided, and only a reversed decision is written applied");
    expect(() => withApplied(RECORD, 4, "0123abc")).toThrow("decision 4 is applied");
    expect(() => withCarried(RECORD, 1, "issue #1")).toThrow("decision 1 is decided, and only a reversed decision is written carried");
    expect(() => withCarried(RECORD, 5, "issue #1")).toThrow("decision 5 is carried");
  });

  it("throws for a value the block's grammar refuses", () => {
    expect(() => withApplied(RECORD, 3, "the last commit")).toThrow("a decision's state is");
    expect(() => withCarried(RECORD, 3, "  ")).toThrow("a decision's state is");
    expect(() => withReversal(RECORD, 1, " \n ")).toThrow("does not read whole as `reversal: <value>`");
    expect(() => withAnswer(RECORD, 2, "")).toThrow("does not read whole as `answer: <value>`");
    expect(() => withDecision(RECORD, { kind: "scope", decided: "", grounds: "Y." })).toThrow("does not read whole as `decided: <value>`");
    expect(() => withQuestion(RECORD, { asks: "X?", grounds: "Y.", options: [{ label: "a`b", implies: "" }] })).toThrow("its label between two backticks");
    expect(() => withQuestion(RECORD, { asks: "X?", grounds: "Y.", options: [{ label: "", implies: "Nothing." }] })).toThrow("its label between two backticks");
    expect(() => withQuestion(RECORD, { asks: "X?", grounds: "Y.", options: [{ label: "yes", implies: "" }], default: "no" })).toThrow("`default:` names `no`");
  });

  it("writes a value of several lines as one line, each run of line breaks as one space, with the white space at its two ends taken off", () => {
    const next = withReversal(RECORD, 1, "  Frame it first:\nthe change\r\n\r\nreaches the protocol.\n");
    expect(next.split("\n")).toContain("reversal: Frame it first: the change reaches the protocol.");
    expect(readDecisionRecord(next).refusals).toEqual([]);

    const injected = withAnswer(RECORD, 2, `no\n${F}\n\n${F}iadd\ndecision: 50 route`);
    expect(readDecisionRecord(injected).refusals).toEqual([]);
    expect(readDecisionRecord(injected).decisions.map((decision) => decision.id)).toEqual([1, 3, 4, 5]);
    expect(readDecisionRecord(injected).questions[0]?.state).toEqual({ is: "answered", answer: `no ${F} ${F}iadd decision: 50 route` });
  });

  it("writes to one block of a record another block of which the reader refuses, and leaves the refused block's lines as they are", () => {
    const refused = block("decision: 9 scope", "decided: X.", "state: decided", "not a field");
    const text = `${ROUTE}${refused}${PUSH}`;
    const next = withAnswer(withReversal(text, 1, "No."), 2, "yes");
    expect(next).toContain(refused);
    const record = readDecisionRecord(next);
    expect(record.decisions.map((decision) => decision.state.is)).toEqual(["reversed"]);
    expect(record.questions.map((question) => question.state.is)).toEqual(["answered"]);
    expect(record.refusals).toHaveLength(1);
  });

  it("keeps the line ends of a record whose lines end with a carriage return and a line feed, and a last line with no line end", () => {
    const windows = `${ROUTE}${PUSH}`.replaceAll("\n", "\r\n");
    const next = withQuestion(withReversal(windows, 1, "No."), { asks: "X?", grounds: "Y." });
    expect(next.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
    expect(readDecisionRecord(next).refusals).toEqual([]);
    expect(readDecisionRecord(next).questions.map((question) => question.id)).toEqual([2, 3]);

    const open = ROUTE.trimEnd();
    expect(withReversal(open, 1, "No.").endsWith(`reversal: No.\n${F}`)).toBe(true);
    expect(withDecision(open, { kind: "scope", decided: "X.", grounds: "Y." })).toBe(`${open}\n\n${block("decision: 2 scope", "decided: X.", "grounds: Y.", "state: decided").trimEnd()}\n`);
  });

  it("throws where the record would not read the new block, and names why", () => {
    expect(() => withDecision(`${ROUTE}${F}\nan example that never closes\n`, { kind: "scope", decided: "X.", grounds: "Y." })).toThrow("the record cannot take a new block");
  });

  describe("on disk", () => {
    const cleanups: (() => void)[] = [];
    afterEach(() => {
      for (const cleanup of cleanups.splice(0).reverse()) cleanup();
    });
    const directory = (): string => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const path = join(made.repo, "agentory", "threads", "1-x");
      mkdirSync(path, { recursive: true });
      return path;
    };
    /** The worktree of a directory `directory` made: three folders above it. */
    const worktreeOf = (path: string): string => join(path, "..", "..", "..");

    it("creates the record with its head where none stands, and returns the record as read back", () => {
      const path = directory();
      const record = writeRecord(worktreeOf(path), path, (text) =>
        withDecision(text, { kind: "route", decided: "The work item runs through the review chain, with no framer.", grounds: "`docs/roadmap.md` *Milestones* row 2 puts every pull request of a work item under the check.", by: "orchestrator" }),
      );
      expect(readFileSync(join(path, RECORD_FILE), "utf8")).toBe(`${HEAD}${ROUTE.trimEnd()}\n`);
      expect(record.decisions.map((decision) => [decision.id, decision.state.is])).toEqual([[1, "decided"]]);
      expect(readdirSync(path)).toEqual([RECORD_FILE]);
    });

    it("applies several changes as one write of the whole file", () => {
      const path = directory();
      writeFileSync(join(path, RECORD_FILE), RECORD);
      const record = writeRecord(worktreeOf(path), path, (text) => withAnswer(withReversal(text, 1, "No."), 2, "yes"));
      expect(readFileSync(join(path, RECORD_FILE), "utf8")).toBe(withAnswer(withReversal(RECORD, 1, "No."), 2, "yes"));
      expect(record).toEqual(readDecisionRecord(readFileSync(join(path, RECORD_FILE), "utf8")));
      expect(readdirSync(path)).toEqual([RECORD_FILE]);
    });

    it("throws where a record stands and cannot be read, and leaves the file as it is", () => {
      const path = directory();
      const file = join(path, RECORD_FILE);
      writeFileSync(file, `${RECORD}A line of the person's own.\n`);
      chmodSync(file, 0o000);
      cleanups.push(() => chmodSync(file, 0o600));
      expect(() => writeRecord(worktreeOf(path), path, (text) => withDecision(text, { kind: "scope", decided: "No push.", grounds: "None asked." }))).toThrow("EACCES");
      chmodSync(file, 0o600);
      expect(readFileSync(file, "utf8")).toBe(`${RECORD}A line of the person's own.\n`);
      expect(readdirSync(path)).toEqual([RECORD_FILE]);
    });

    it("throws where the record is a link, to a file outside the directory and to nothing alike, and leaves the link a link and what it leads to as it was", () => {
      const path = directory();
      const file = join(path, RECORD_FILE);
      const outside = join(path, "..", "outside.md");
      const decide = (text: string): string => withDecision(text, { kind: "scope", decided: "No push.", grounds: "None asked." });
      writeFileSync(outside, RECORD);
      symlinkSync(outside, file);
      expect(() => writeRecord(worktreeOf(path), path, decide)).toThrow("decisions.md is a link, and Owlery reads it only as a file of its own");
      expect([lstatSync(file).isSymbolicLink(), readFileSync(outside, "utf8")]).toEqual([true, RECORD]);
      // A link that leads nowhere is not a record that does not stand: a new record's head is not written over it.
      const nowhere = directory();
      symlinkSync(join(nowhere, "..", "no-such-file"), join(nowhere, RECORD_FILE));
      expect(() => writeRecord(worktreeOf(nowhere), nowhere, decide)).toThrow("decisions.md is a link");
      expect([lstatSync(join(nowhere, RECORD_FILE)).isSymbolicLink(), readdirSync(nowhere)]).toEqual([true, [RECORD_FILE]]);
    });

    it("leaves the file as it is where the change throws, and creates none", () => {
      const path = directory();
      expect(() => writeRecord(worktreeOf(path), path, (text) => withReversal(text, 1, "No."))).toThrow("the record holds no decision 1");
      expect(existsSync(join(path, RECORD_FILE))).toBe(false);
      writeFileSync(join(path, RECORD_FILE), RECORD);
      expect(() => writeRecord(worktreeOf(path), path, (text) => withAnswer(withReversal(text, 1, "No."), 6, "Another."))).toThrow("question 6 is answered");
      expect(readFileSync(join(path, RECORD_FILE), "utf8")).toBe(RECORD);
    });
  });
});

describe("the person's words no commit holds", () => {
  it("gives a decision the written record holds `reversed` and the committed one holds `decided`", () => {
    const committed = `${HEAD}${ROUTE}${PUSH}`;
    expect(owedWords(committed, withReversal(committed, 1, "No."))).toEqual({ reversed: [1], answered: [], taken: [] });
  });

  it("gives a question the written record holds `answered` and the committed one holds `open`", () => {
    const committed = `${HEAD}${ROUTE}${PUSH}`;
    expect(owedWords(committed, withAnswer(committed, 2, "`yes`"))).toEqual({ reversed: [], answered: [2], taken: [] });
  });

  it("gives nothing for a reversal and an answer the committed record holds in the same state, though its message differs", () => {
    const committed = `${HEAD}${SCOPE}${TOKEN}`;
    const written = committed.replace("reversal: Ask it: the team writes Korean.", "reversal: Ask it.").replace("answer: The one in the keychain item `owlery-release`.", "answer: Another.");
    expect(owedWords(committed, written)).toEqual({ reversed: [], answered: [], taken: [] });
  });

  it("gives every `reversed` decision, every `answered` question and every `taken` step, in the order of the file, where no commit holds the record, and no decision that stands `applied` or `carried`", () => {
    expect(owedWords(null, RECORD)).toEqual({ reversed: [3], answered: [6], taken: [] });
    expect(owedWords(null, `${HEAD}${TOKEN}${SCOPE}`)).toEqual({ reversed: [3], answered: [6], taken: [] });
    expect(owedWords(null, `${HEAD}${LOOK}${TAKEN}`)).toEqual({ reversed: [], answered: [], taken: [8] });
  });

  it("gives nothing for a record whose decisions stand `decided`, `applied` or `carried`, whose questions stand `open` and whose steps stand `left`, though no commit holds it", () => {
    expect(owedWords(null, `${HEAD}${ROUTE}${PUSH}${DEFAULT}${ANSWERED}${LOOK}`)).toEqual({ reversed: [], answered: [], taken: [] });
  });

  it("gives a step the written record holds `taken` and the committed one holds `left`, and none the committed one holds `taken` already", () => {
    const committed = `${HEAD}${ROUTE}${LOOK}`;
    expect(owedWords(committed, withStepTaken(committed, 7))).toEqual({ reversed: [], answered: [], taken: [7] });
    expect(owedWords(withStepTaken(committed, 7), withStepTaken(committed, 7))).toEqual({ reversed: [], answered: [], taken: [] });
  });
});

describe("a work item's directory", () => {
  const cleanups: (() => void)[] = [];
  afterEach(() => {
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  });

  function write(folder: string, path: string, text: string): void {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), text);
  }

  /** A `routing.md` of those rows. */
  const routing = (rows: [string, string][]): string => ["# Routing", "", "| Axis | Answer |", "|---|---|", ...rows.map(([axis, answer]) => `| ${axis} | ${answer} |`), ""].join("\n");
  const declares = (branch: string): string =>
    routing([
      ["Review", "through the review chain"],
      ["Destination", "open the pull request"],
      ["Branch", branch],
    ]);

  /** A temporary repository holding a records root of that name and those files under its `threads/`. */
  const worktree = (files: Record<string, string>, root = "agentory"): string => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    write(made.repo, `${root}/README.md`, `${MARKER}\n`);
    for (const [path, text] of Object.entries(files)) write(made.repo, `${root}/threads/${path}`, text);
    return made.repo;
  };

  /** The directory the pull request check finds for the branch, or null: `pr-check/lib/routing.py#item_dir`. */
  const checkFinds = (folder: string, branch: string): string | null => {
    const script = ["import sys", "sys.path.insert(0, sys.argv[1])", "import routing", "sys.stdout.write(routing.item_dir(sys.argv[2], sys.argv[3]))"].join("\n");
    const run = spawnSync("python3", ["-B", "-c", script, PR_CHECK_LIB, folder, branch], { encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
    if (run.error) throw run.error;
    if (run.status !== 0) throw new Error(`python3 exited ${run.status}: ${run.stderr}`);
    return run.stdout === "" ? null : run.stdout;
  };

  /** Each tree, with the directory under `threads/` that is the work item's on the branch `feature`, or null. */
  const TREES: { name: string; files: Record<string, string>; root?: string; found: string | null }[] = [
    { name: "two directories, one of which names the branch", files: { "1-a/routing.md": declares("other"), "2-b/routing.md": declares("feature") }, found: "2-b" },
    { name: "two directories that name the branch", files: { "1-a/routing.md": declares("feature"), "2-b/routing.md": declares("feature") }, found: null },
    { name: "no directory that names the branch", files: { "1-a/routing.md": declares("other"), "2-b/decisions.md": "feature\n" }, found: null },
    { name: "no directory at all", files: {}, found: null },
    { name: "a root at AgenticSeal's second name, agentic-seal, which is no root", files: { "2-b/routing.md": declares("feature") }, root: "agentic-seal", found: null },
    { name: "a branch named in a row inside a fence", files: { "2-b/routing.md": `${F}\n${declares("feature")}${F}\n` }, found: null },
    { name: "a branch named in a row inside an HTML comment", files: { "2-b/routing.md": `<!--\n${declares("feature")}-->\n` }, found: null },
    { name: "a routing whose review is no answer the check knows", files: { "2-b/routing.md": routing([["Review", "none"], ["Destination", "open the pull request"], ["Branch", "feature"]]) }, found: null },
    { name: "a routing with no destination", files: { "2-b/routing.md": routing([["Review", "straight to the PR"], ["Branch", "feature"]]) }, found: null },
    { name: "a routing that names two branches", files: { "2-b/routing.md": routing([["Review", "straight to the PR"], ["Destination", "stop before the pull request"], ["Branch", "feature"], ["Branch", "other"]]) }, found: null },
    { name: "a routing that goes straight to the pull request and stops before it", files: { "2-b/routing.md": routing([["Review", "straight to the PR"], ["Destination", "stop before the pull request"], ["Branch", "feature"]]) }, found: "2-b" },
  ];

  // Each case starts Python, which takes seconds while the rest of the suite runs beside it.
  it.each(TREES)("is found by its branch as the pull request check finds it: $name", { timeout: 30_000 }, ({ files, root = "agentory", found }) => {
    const folder = worktree(files, root);
    const expected = found === null ? null : join(folder, root, "threads", found);
    expect(workItemDirectory(folder, "feature")).toBe(expected);
    expect(checkFinds(folder, "feature")).toBe(expected);
  });

  it("is none where the `routing.md` that names the branch is a link, or holds more than the daemon reads of a file: the daemon reads neither, though the pull request check reads both", () => {
    const linked = worktree({ "elsewhere.md": declares("feature") });
    mkdirSync(join(linked, "agentory", "threads", "2-b"));
    symlinkSync("../elsewhere.md", join(linked, "agentory", "threads", "2-b", "routing.md"));
    expect(workItemDirectory(linked, "feature")).toBeNull();
    const large = worktree({ "2-b/routing.md": `${declares("feature")}${"a".repeat(REPOSITORY_FILE_BYTES)}\n` });
    expect(workItemDirectory(large, "feature")).toBeNull();
    // The same tree with a `routing.md` of its own, of a size that is read.
    expect(workItemDirectory(worktree({ "2-b/routing.md": declares("feature") }), "feature")).not.toBeNull();
  });

  it("is none in a folder with no records root, in one whose `agentory/` is the project's own, and for no branch: an empty name, and a work item with no branch yet, for which a routing whose `Branch` row the reader refuses names none", { timeout: 30_000 }, () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    expect(workItemDirectory(made.repo, "feature")).toBeNull();
    write(made.repo, "agentory/README.md", "# The project's own notes\n");
    write(made.repo, "agentory/threads/2-b/routing.md", declares("feature"));
    expect(workItemDirectory(made.repo, "feature")).toBeNull();
    expect(checkFinds(made.repo, "feature")).toBeNull();

    const rooted = worktree({ "2-b/routing.md": declares("") });
    expect(workItemDirectory(rooted, "")).toBeNull();
    // The reader gives no branch for a routing with no `Branch` row, and none for one whose review it does not know.
    const unnamed = worktree({ "2-b/routing.md": routing([["Review", "straight to the PR"], ["Destination", "open the pull request"]]), "3-c/routing.md": routing([["Review", "none"], ["Destination", "open the pull request"], ["Branch", "feature"]]) });
    expect([workItemDirectories(unnamed, null), workItemDirectory(unnamed, null), workItemDirectory(rooted, null)]).toEqual([[], null, null]);
  });

  it("is found by a renamed branch once the `Branch` row names it: the row's name alone is rewritten, with the cell's own spaces, the cells after it, each line's end and every other line as they were, and the pull request check finds the directory by the new name", { timeout: 30_000 }, () => {
    expect(withBranch(declares("feature"), "owlery/second-name")).toBe(declares("owlery/second-name"));
    const padded = ["# Routing: 2-b", "", "|Axis|Answer|", "|---|---|", "  || Review | straight to the PR", "| Destination | stop before the pull request |", "| Automation | yes |", "|Branch|   feature\t| built on feature |", "", "The branch feature was cut on | Branch | feature |.", ""];
    const renamed = padded.map((line) => (line.startsWith("|Branch|") ? "|Branch|   owlery/second-name\t| built on feature |" : line));
    expect(withBranch(padded.join("\r\n"), "owlery/second-name")).toBe(renamed.join("\r\n"));
    // A row that ends with its name, in a file whose last line has no end.
    expect(withBranch(declares("feature").trimEnd().replace(/ \|$/, ""), "second")).toBe(declares("second").trimEnd().replace(/ \|$/, ""));

    const folder = worktree({ "2-b/routing.md": withBranch(padded.join("\n"), "owlery/second-name") });
    const expected = join(folder, "agentory", "threads", "2-b");
    expect([workItemDirectory(folder, "feature"), workItemDirectory(folder, "owlery/second-name"), checkFinds(folder, "owlery/second-name")]).toEqual([null, expected, expected]);
  });

  it("is not renamed in a routing that declares no branch, and not to a name the row cannot hold", () => {
    expect(() => withBranch(routing([["Review", "none"], ["Destination", "open the pull request"], ["Branch", "feature"]]), "second")).toThrow("the routing declares no branch");
    expect(() => withBranch(`${F}\n${declares("feature")}${F}\n`, "second")).toThrow("the routing declares no branch");
    expect(() => withBranch(routing([["Review", "straight to the PR"], ["Destination", "open the pull request"], ["Branch", "feature"], ["Branch", "other"]]), "second")).toThrow("the routing declares no branch");
    expect(() => withBranch(declares("feature"), "a|b")).toThrow("the routing's `Branch` row cannot name the branch a|b");
    expect(() => withBranch(declares("feature"), "second ")).toThrow("the routing's `Branch` row cannot name the branch second ");
    expect(() => withBranch(declares("feature"), "")).toThrow("the routing's `Branch` row cannot name the branch ");
  });
});

describe("a work item's route", () => {
  /** A `routing.md` of those rows, with the branch `feature` after them. */
  const routing = (rows: [string, string][]): string => ["# Routing", "", "| Axis | Answer |", "|---|---|", ...[...rows, ["Branch", "feature"]].map(([axis, answer]) => `| ${axis} | ${answer} |`), ""].join("\n");
  const CHAIN = "through the review chain";
  const DIRECT = "straight to the PR";
  const OPEN = "open the pull request";
  const STOP = "stop before the pull request";
  /** The route a reader gives, with the branch `feature`, no route left to the orchestrator, and the choice of models given. */
  const route = (review: string, destination: string, inspection = "the inspector", merge = "the person", planning: string | null = null, implementation: string | null = null, choice: [string, string][] = []): RouteRows => ({ review, destination, inspection, merge, branch: "feature", planning, implementation, left: null, models: { reads: true, choice: new Map(choice) } }) as RouteRows;

  /** Each routing of `docs/iadd.md` *A work item's route*, and the readings of an answer outside a row's two, with the route both readers give, or null for no declaration. */
  const ROUTES: { name: string; text: string; route: RouteRows | null }[] = [
    { name: "the whole Owl Chain", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Inspection", "the inspector"], ["Merge", "the person"]]), route: route(CHAIN, OPEN) },
    { name: "the whole Owl Chain written before the two rows", text: routing([["Review", CHAIN], ["Destination", OPEN]]), route: route(CHAIN, OPEN) },
    { name: "the whole Owl Chain that stops at the branch", text: routing([["Review", CHAIN], ["Destination", STOP], ["Inspection", "the inspector"]]), route: route(CHAIN, STOP) },
    { name: "the inspection alone", text: routing([["Review", DIRECT], ["Destination", OPEN], ["Inspection", "the inspector"]]), route: route(DIRECT, OPEN) },
    { name: "the review alone", text: routing([["Review", CHAIN], ["Inspection", "none"], ["Destination", STOP]]), route: route(CHAIN, STOP, "none") },
    { name: "a merge into the work item's base", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Merge", "Owlery"]]), route: route(CHAIN, OPEN, "the inspector", "Owlery") },
    { name: "a merge under a destination that stops before the pull request, which reads as the person's", text: routing([["Review", DIRECT], ["Destination", STOP], ["Merge", "Owlery"]]), route: route(DIRECT, STOP) },
    { name: "answers outside the rows' two", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Inspection", "None"], ["Merge", "owlery"]]), route: route(CHAIN, OPEN) },
    { name: "answers in backticks", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Inspection", "`none`"], ["Merge", "`Owlery`"]]), route: route(CHAIN, OPEN) },
    { name: "each of the two rows written twice", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Inspection", "none"], ["Inspection", "none"], ["Merge", "Owlery"], ["Merge", "Owlery"]]), route: route(CHAIN, OPEN) },
    { name: "the two rows in an HTML comment", text: routing([["Review", CHAIN], ["Destination", OPEN]]).replace("| Branch |", "<!--\n| Inspection | none |\n| Merge | Owlery |\n-->\n| Branch |"), route: route(CHAIN, OPEN) },
    { name: "a frame a framer draws", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Planning", "framer"], ["Implementation", "crafter"]]), route: route(CHAIN, OPEN, "the inspector", "the person", "framer", "crafter") },
    { name: "a build the session makes", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Planning", "framer"], ["Implementation", "the session"]]), route: route(CHAIN, OPEN, "the inspector", "the person", "framer", "the session") },
    { name: "a builder the readers do not know", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Implementation", "Crafter"]]), route: route(CHAIN, OPEN) },
    { name: "a builder written twice", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Implementation", "crafter"], ["Implementation", "crafter"]]), route: route(CHAIN, OPEN) },
    { name: "a frame the session draws", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Planning", "the session"]]), route: route(CHAIN, OPEN, "the inspector", "the person", "the session") },
    { name: "a planner the readers do not know", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Planning", "Framer"]]), route: route(CHAIN, OPEN) },
    { name: "a planner in backticks", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Planning", "`framer`"]]), route: route(CHAIN, OPEN) },
    { name: "a planner written twice", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Planning", "framer"], ["Planning", "framer"]]), route: route(CHAIN, OPEN) },
    { name: "a work item's choice of models, which the check reads no answer of", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Models", "round: sonnet, inspection: fable"]]), route: route(CHAIN, OPEN, "the inspector", "the person", null, null, [["round", "sonnet"], ["inspection", "fable"]]) },
    { name: "a review the readers do not know", text: routing([["Review", "none"], ["Destination", OPEN], ["Inspection", "none"]]), route: null },
    { name: "a destination the readers do not know", text: routing([["Review", CHAIN], ["Destination", "merge into the release branch"]]), route: null },
  ];

  it.each(ROUTES)("is read from the routing's rows: $name", ({ text, route: expected }) => {
    expect(routeRows(text)).toEqual(expected);
  });

  /** The routing of the whole Owl Chain with a *Why this way* that ends with those blocks. */
  const left = (...blocks: string[]): string => `${routing([["Review", CHAIN], ["Destination", OPEN], ["Inspection", "the inspector"]])}\n## Why this way\n\nThe person left the route to the orchestrator.\n\n${blocks.join("")}`;
  const COMMIT = "0123456789abcdef0123456789abcdef01234567";
  const UNJUDGED = block("route: left to the orchestrator");
  const judged = (read = COMMIT, by = "orchestrator", judgedOn = "2026-11-29"): string => block("route: left to the orchestrator", `judged: ${judgedOn}`, `read: ${read}`, `by: ${by}`, "grounds: One heading's words change | and nothing else.");
  /** Each routing that holds a `route` block, or a block like one, with what `left` reads. */
  const LEFT: { name: string; text: string; left: RouteRows["left"] }[] = [
    { name: "no block", text: left(), left: null },
    { name: "a block with no judgment", text: left(UNJUDGED), left: { judged: null } },
    { name: "a judged block that read a commit", text: left(judged()), left: { judged: { day: "2026-11-29", read: COMMIT, by: "orchestrator", grounds: "One heading's words change | and nothing else." } } },
    { name: "a judged block that read nothing built", text: left(judged("nothing built")), left: { judged: { day: "2026-11-29", read: null, by: "orchestrator", grounds: "One heading's words change | and nothing else." } } },
    { name: "two blocks", text: left(UNJUDGED, UNJUDGED), left: null },
    { name: "a block and a refused one", text: left(UNJUDGED, block("route: left to the orchestrator", "state: open")), left: null },
    { name: "a block of another key", text: left(block("route: left to the orchestrator", "state: open")), left: null },
    { name: "a block of another route", text: left(block("route: whole")), left: null },
    { name: "a read of a short commit", text: left(judged("0123abc")), left: null },
    { name: "a read of no commit", text: left(judged("the diff")), left: null },
    { name: "a judgment by another", text: left(judged(COMMIT, "proofer")), left: null },
    { name: "a day written otherwise", text: left(judged(COMMIT, "orchestrator", "29 November")), left: null },
    { name: "some of the four lines", text: left(block("route: left to the orchestrator", "judged: 2026-11-29", "by: orchestrator")), left: null },
    { name: "a block of another kind beside it, which is no route block", text: left(UNJUDGED, block("decision: 1 route", "decided: Go on.", "grounds: The frame.", "state: decided")), left: { judged: null } },
    { name: "a fence that looks like a block and is not one", text: left(`${F}iadd route\nroute: left to the orchestrator\n${F}\n\n`), left: null },
  ];

  it.each(LEFT)("reads the route left to the orchestrator from the routing's one `route` block, and its rows as the rows alone give them: $name", ({ text, left: expected }) => {
    expect(routeRows(text)).toEqual({ ...route(CHAIN, OPEN), left: expected });
  });

  it("names each `route` block it does not read, at its line, with the reader's reason, and a second block that leaves the route to nobody, and names no block of another kind, no fence that only looks like one, and nothing where the one block reads", () => {
    /** The 1-based lines of the text's block openers. */
    const openers = (text: string): number[] => text.split("\n").flatMap((line, index) => (line === `${F}iadd` ? [index + 1] : []));
    const refused = left(UNJUDGED, block("route: left to the orchestrator", "state: open"));
    expect(routeUnread(refused)).toEqual([{ line: (openers(refused)[1] ?? 0) + 2, why: "`state: open` is no field of a route block, which takes `route:`, `judged:`, `read:`, `by:`, `grounds:` and `recommends:`, each written `<key>: <value>`" }]);
    const two = left(UNJUDGED, UNJUDGED);
    expect(routeUnread(two)).toEqual([{ line: openers(two)[1] ?? 0, why: "a block above opens with `route:` too: a routing holds one, so neither is read" }]);
    const whole = left(block("route: whole"));
    expect(routeUnread(whole)).toEqual([{ line: (openers(whole)[0] ?? 0) + 1, why: "`route: whole` does not read whole as `route: <value>`: it reads `left to the orchestrator`" }]);
    for (const read of [left(), left(UNJUDGED), left(judged()), left(UNJUDGED, block("decision: 1 route", "decided: Go on.", "grounds: The frame.", "state: decided")), left(`${F}iadd route\nroute: left to the orchestrator\n${F}\n\n`)]) expect(routeUnread(read)).toEqual([]);
  });

  it("is read alike by the pull request check, which gives no answer where an optional row holds none, and the daemon reads that as `the inspector` and `the person`, and the check reads a routing with a `route` block as the same declaration as without it", { timeout: 30_000 }, () => {
    const script = ["import json, sys", "sys.path.insert(0, sys.argv[1])", "import routing", "json.dump([routing.parse(text) for text in json.load(sys.stdin)], sys.stdout)"].join("\n");
    const texts = [...ROUTES.map(({ text }) => text), ...LEFT.map(({ text }) => text)];
    const run = spawnSync("python3", ["-B", "-c", script, PR_CHECK_LIB], { input: JSON.stringify(texts), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
    if (run.error) throw run.error;
    expect(run.status, run.stderr).toBe(0);
    const parsed = JSON.parse(run.stdout) as ({ review: string; destination: string; branch: string; inspection: string | null; merge: string | null; planning: string | null; implementation: string | null } | null)[];
    const read = parsed.map((got) => (got === null ? null : { review: got.review, destination: got.destination, inspection: got.inspection ?? "the inspector", merge: got.merge ?? "the person", branch: got.branch, planning: got.planning ?? null, implementation: got.implementation ?? null, left: null }));
    // The check reads no `Models` row, so the route is compared without the choice of models.
    expect(read.slice(0, ROUTES.length)).toEqual(ROUTES.map(({ route: expected }) => (expected === null ? null : (({ models: _models, ...rest }) => rest)(expected))));
    // The check gives no answer, and no default of its own, for a routing written before the two rows.
    expect(parsed.map((got) => [got?.inspection, got?.merge])[1]).toEqual([null, null]);
    // The first of LEFT holds no block, and every other is the declaration it is.
    const [without, ...blocked] = parsed.slice(ROUTES.length);
    expect(without).toMatchObject({ review: CHAIN, destination: OPEN, branch: "feature", inspection: "the inspector", merge: null });
    expect(blocked).toEqual(LEFT.slice(1).map(() => without));
  });

  it("writes a judgment's two rows, each judged route's, with `Destination` and `Merge` as they stood, and the daemon and the pull request check read each written routing as the declaration of those rows", { timeout: 30_000 }, () => {
    const merged = `${routing([["Review", CHAIN], ["Destination", OPEN], ["Inspection", "the inspector"], ["Merge", "Owlery"]])}\n## Why this way\n\nThe person left the route to the orchestrator.\n\n${UNJUDGED}`;
    const judgment = { day: "2026-11-29", read: COMMIT, by: "orchestrator" as const, grounds: "One heading's words change." };
    const ROWS: Pick<RouteRows, "review" | "inspection">[] = [
      { review: CHAIN, inspection: "the inspector" },
      { review: DIRECT, inspection: "the inspector" },
      { review: CHAIN, inspection: "none" },
      { review: DIRECT, inspection: "none" },
    ];
    const texts = ROWS.map((rows) => withRouteJudgment(merged, rows, judgment));
    expect(texts.map((text) => routeRows(text))).toEqual(ROWS.map((rows) => ({ ...route(rows.review, OPEN, rows.inspection, "Owlery"), left: { judged: judgment } })));
    const script = ["import json, sys", "sys.path.insert(0, sys.argv[1])", "import routing", "json.dump([routing.parse(text) for text in json.load(sys.stdin)], sys.stdout)"].join("\n");
    const run = spawnSync("python3", ["-B", "-c", script, PR_CHECK_LIB], { input: JSON.stringify(texts), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
    if (run.error) throw run.error;
    expect(run.status, run.stderr).toBe(0);
    const parsed = JSON.parse(run.stdout) as ({ review: string; destination: string; branch: string; inspection: string | null; merge: string | null } | null)[];
    expect(parsed.map((got) => (got === null ? null : { review: got.review, destination: got.destination, inspection: got.inspection, merge: got.merge, branch: got.branch }))).toEqual(ROWS.map((rows) => ({ ...rows, destination: OPEN, merge: "Owlery", branch: "feature" })));
  });

  describe("the route a person changes in the work item's view", () => {
    type Choice = { route: "whole" | "left" | "inspection" | "review"; destination: "stop" | "pull-request" | "merge" };
    /** The rows of each route and destination, as `docs/iadd.md` *A work item's route* gives them. */
    const REVIEW = { whole: CHAIN, left: CHAIN, inspection: DIRECT, review: CHAIN } as const;
    const INSPECTION = { whole: "the inspector", left: "the inspector", inspection: "the inspector", review: "none" } as const;
    const DESTINATION = { stop: STOP, "pull-request": OPEN, merge: OPEN } as const;
    const MERGE = { stop: null, "pull-request": "the person", merge: "Owlery" } as const;
    const LABEL = { whole: "Whole Owl Chain", left: "Leave it to the orchestrator", inspection: "Inspection only", review: "Review only" } as const;
    const WORDS = { stop: "Stop at the branch", "pull-request": "Open the pull request", merge: "Merge into the work item's base" } as const;
    /** Each route the view offers with each destination it takes: the review alone takes the branch alone. */
    const CHOICES: Choice[] = (["whole", "left", "inspection", "review"] as const).flatMap((route): Choice[] => (route === "review" ? [{ route, destination: "stop" }] : (["stop", "pull-request", "merge"] as const).map((destination) => ({ route, destination }))));
    const name = ({ route, destination }: Choice): string => `${route} ${destination}`;
    /**
     * A routing of the choice, with a framer, a crafter, the `Automation`
     * answer given and a choice of models, and *Why this way* holding the
     * lines given; a route left to the orchestrator ends with the block
     * given, the one with no judgment unless another is.
     */
    const written = (choice: Choice, automation: string, why: string[], left = UNJUDGED): string => {
      const merge = MERGE[choice.destination];
      const text = [
        "# Routing: 3-c",
        "",
        "| Axis | Answer |",
        "|---|---|",
        `| Review | ${REVIEW[choice.route]} |`,
        `| Destination | ${DESTINATION[choice.destination]} |`,
        `| Inspection | ${INSPECTION[choice.route]} |`,
        ...(merge === null ? [] : [`| Merge | ${merge} |`]),
        "| Planning | framer |",
        "| Implementation | crafter |",
        `| Automation | ${automation} |`,
        "| Models | round: sonnet |",
        "| Branch | feature |",
        "",
        "Answered 2026-11-29 by the person, in the \"New work item\" form of Owlery's window.",
        "",
        "## Why this way",
        "",
        ...why.flatMap((line, index) => (index === 0 ? [line] : ["", line])),
        "",
      ].join("\n");
      return choice.route === "left" ? `${text}\n${left}`.replace(/\n\n$/u, "\n") : text;
    };
    const BEFORE = "The person chose the route in the form.";
    const GROUNDS = "the diff is one file of copy.";
    const changed = (choice: Choice, grounds = GROUNDS): string => `Changed 2026-11-30 by the person, in the work item's view: "${LABEL[choice.route]}" and "${WORDS[choice.destination]}". Grounds: ${grounds}`;

    it.each(CHOICES.flatMap((from) => CHOICES.filter((to) => name(to) !== name(from)).map((to) => ({ from, to, case: `${name(from)} to ${name(to)}` }))))(
      "rewrites the route's rows, writes `Merge` only under the pull request, writes the block and `Automation` `yes` only for a route left to the orchestrator, ends *Why this way* with the change, and leaves every other line as it was (scenario 1): $case",
      ({ from, to }) => {
        const automation = from.route === "left" ? "yes" : "no";
        const after = changedInView(written(from, automation, [BEFORE]), to, GROUNDS, "2026-11-30");
        expect(after).toBe(written(to, to.route === "left" ? "yes" : automation, [BEFORE, changed(to)]));
        expect(routeRows(after)).toEqual({ ...route(REVIEW[to.route], DESTINATION[to.destination], INSPECTION[to.route], MERGE[to.destination] ?? "the person", "framer", "crafter", [["round", "sonnet"]]), left: to.route === "left" ? { judged: null } : null });
      },
    );

    it("takes a judged block out, writes `Automation` before the `Models` row, or before the `Branch` row where no `Models` row stands, where no `Automation` row stands, and writes the grounds on one line with a full stop where they end with none (scenario 1)", () => {
      const whole: Choice = { route: "whole", destination: "pull-request" };
      const left: Choice = { route: "left", destination: "merge" };
      const judgedLeft = written(left, "yes", [BEFORE], judged());
      expect(routeRows(judgedLeft)?.left?.judged).not.toBeNull();
      expect(changedInView(judgedLeft, whole, GROUNDS, "2026-11-30")).toBe(written(whole, "yes", [BEFORE, changed(whole)]));
      const unrowed = written(whole, "no", [BEFORE]).replace("| Automation | no |\n", "");
      expect(changedInView(unrowed, left, GROUNDS, "2026-11-30")).toBe(written(left, "yes", [BEFORE, changed(left)]));
      const unmodelled = unrowed.replace("| Models | round: sonnet |\n", "");
      expect(changedInView(unmodelled, left, GROUNDS, "2026-11-30")).toBe(written(left, "yes", [BEFORE, changed(left)]).replace("| Models | round: sonnet |\n", ""));
      expect(changedInView(written(left, "yes", [BEFORE]), whole, "  a lowered route?\n", "2026-11-30").split("\n").filter((line) => line.startsWith("Changed "))).toEqual([changed(whole, "a lowered route?")]);
      expect(changedInView(written(left, "yes", [BEFORE]), whole, "the person reads it", "2026-11-30").split("\n").filter((line) => line.startsWith("Changed "))).toEqual([changed(whole, "the person reads it.")]);
    });

    it("writes grounds that hold line breaks and a row of the routing on one line, and the daemon and the pull request check read each written routing as the declaration its rows give (scenario 1)", { timeout: 30_000 }, () => {
      const loose = "It is one file.\n| Review | through the review chain |\n\n| Inspection | none |\r\nNothing else.";
      const texts = CHOICES.map((to) => changedInView(written({ route: "whole", destination: "pull-request" }, "no", [BEFORE]), to, loose, "2026-11-30"));
      for (const [at, text] of texts.entries()) {
        const to = CHOICES[at]!;
        expect(text.split("\n").filter((line) => line.startsWith("Changed "))).toEqual([changed(to, "It is one file. | Review | through the review chain | | Inspection | none | Nothing else.")]);
        expect(routeRows(text), name(to)).toMatchObject({ review: REVIEW[to.route], inspection: INSPECTION[to.route], destination: DESTINATION[to.destination], merge: MERGE[to.destination] ?? "the person" });
      }
      const script = ["import json, sys", "sys.path.insert(0, sys.argv[1])", "import routing", "json.dump([routing.parse(text) for text in json.load(sys.stdin)], sys.stdout)"].join("\n");
      const run = spawnSync("python3", ["-B", "-c", script, PR_CHECK_LIB], { input: JSON.stringify(texts), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
      if (run.error) throw run.error;
      expect(run.status, run.stderr).toBe(0);
      const parsed = JSON.parse(run.stdout) as ({ review: string; destination: string; branch: string; inspection: string | null; merge: string | null } | null)[];
      expect(parsed.map((got) => (got === null ? null : { review: got.review, destination: got.destination, inspection: got.inspection, merge: got.merge, branch: got.branch }))).toEqual(
        CHOICES.map((to) => ({ review: REVIEW[to.route], destination: DESTINATION[to.destination], inspection: INSPECTION[to.route], merge: MERGE[to.destination], branch: "feature" })),
      );
    });

    it("throws for a text that declares no route, for the review alone under a destination that opens the pull request, and for a row it cannot rewrite, with the text as it was, and the batch's arm writes what it wrote before (scenario 1)", () => {
      const whole = written({ route: "whole", destination: "pull-request" }, "no", [BEFORE]);
      expect(() => changedInView(whole.replace("| Branch | feature |\n", ""), { route: "inspection", destination: "stop" }, GROUNDS, "2026-11-30")).toThrow("the routing declares no branch");
      expect(() => changedInView(whole, { route: "review", destination: "pull-request" }, GROUNDS, "2026-11-30")).toThrow("the review alone stops at the branch, and the change's destination is `open the pull request`");
      // A `route` block that does not read stays, so the block a route left to the orchestrator writes beside it would be one of two, which reads as none; an `Automation` row written twice reads as no answer.
      const declared = routingText("2-b", "feature", "2026-11-30", "no", { route: "whole", destination: "pull-request", answered: "2026-11-30" });
      const broken = `${declared}\n\`\`\`iadd\nroute: sideways\n\`\`\`\n`;
      const twice = declared.replace(/(\| Automation \| no \|\n)/u, "$1$1");
      expect([routeRows(broken)?.left, twice === declared]).toEqual([null, false]);
      for (const text of [broken, twice]) expect(() => changedInView(text, { route: "left", destination: "pull-request" }, GROUNDS, "2026-11-30")).toThrow("the routing's rows cannot be rewritten to the route");
      expect(rerouted(whole, "inspection", "2026-11-30")).toBe(whole.replace(`| Review | ${CHAIN} |`, `| Review | ${DIRECT} |`).replace(`${BEFORE}\n`, `${BEFORE}\n\nChanged 2026-11-30 by the person, in the batch: Inspection only.\n`));
    });
  });
});

describe("a work item's choice of models", () => {
  /** A `routing.md` whose route is the whole Owl Chain, with those rows before its `Branch` row. */
  const routing = (rows: [string, string][]): string =>
    ["# Routing", "", "| Axis | Answer |", "|---|---|", ...[["Review", "through the review chain"], ["Destination", "open the pull request"], ...rows, ["Branch", "feature"]].map(([axis, answer]) => `| ${axis} | ${answer} |`), "", "## Why this way", "", "The person chose.", ""].join("\n");
  const FORM = "It names each stage as `<stage>: <model>`, joined by `, `, with a stage of frame, build, round, fix-pass, inspection or judgment and a model of fable, opus, sonnet or haiku.";
  const refused = (part: string) => ({ reads: false, says: `The routing's row \`Models\` does not read: ${part}. ${FORM}` });

  it("is read from the row `Models`, each stage with its model, in any order, and as no choice where no row stands (scenario 7)", () => {
    expect(routeRows(routing([["Models", "inspection: fable, round: sonnet"]]))?.models).toEqual({ reads: true, choice: new Map([["inspection", "fable"], ["round", "sonnet"]]) });
    expect(routeRows(routing([["Models", "fix-pass: haiku, judgment: opus"]]))?.models).toEqual({ reads: true, choice: new Map([["fix-pass", "haiku"], ["judgment", "opus"]]) });
    expect(routeRows(routing([]))?.models).toEqual({ reads: true, choice: new Map() });
    expect(modelsOf(null)).toEqual({ reads: true, choice: new Map() });
  });

  it.each([
    { name: "an empty value", rows: [["Models", ""]], part: "it holds no stage" },
    { name: "a model that is none of the choices", rows: [["Models", "round: gpt"]], part: "`round: gpt`" },
    { name: "a part without a colon and a space", rows: [["Models", "round sonnet"]], part: "`round sonnet`" },
    { name: "a stage that is none of ROLE_STAGES", rows: [["Models", "gate: opus"]], part: "`gate: opus`" },
    { name: "a stage named twice", rows: [["Models", "round: sonnet, round: opus"]], part: "`round: opus` names round a second time" },
    { name: "a separator other than a comma and a space", rows: [["Models", "round: sonnet,inspection: fable"]], part: "`round: sonnet,inspection: fable`" },
    { name: "a model in backticks", rows: [["Models", "round: `sonnet`"]], part: "`round: `sonnet``" },
    { name: "the label written twice", rows: [["Models", "round: sonnet"], ["Models", "round: sonnet"]], part: "it is written twice" },
  ] as { name: string; rows: [string, string][]; part: string }[])("is refused, naming the row and the part, for $name, and the routing still declares its branch and its route (scenario 7)", ({ rows, part }) => {
    const text = routing(rows);
    const read = routeRows(text);
    expect(read?.models).toEqual(refused(part));
    expect([read?.review, read?.destination, read?.branch, declaredBranch(text)]).toEqual(["through the review chain", "open the pull request", "feature", "feature"]);
    expect(() => chosenModels(read?.models ?? modelsOf(null))).toThrow(new ModelsRowRefusal(refused(part).says));
  });

  it("gives the choice of a row that reads, and throws a `ModelsRowRefusal` with the sentence for one that does not", () => {
    expect(chosenModels(modelsOf("round: sonnet"))).toEqual(new Map([["round", "sonnet"]]));
    expect(() => chosenModels(modelsOf("round: gpt"))).toThrow(ModelsRowRefusal);
  });

  it("is written before the `Branch` row, in the order of ROLE_STAGES, replaced where a row stands, and taken out for an empty choice, with every other line as it was (scenario 8)", () => {
    const none = routing([]);
    const written = withModels(none, new Map([["inspection", "haiku"], ["round", "sonnet"]]));
    expect(written).toBe(routing([["Models", "round: sonnet, inspection: haiku"]]));
    expect(withModels(written, new Map([["inspection", "fable"]]))).toBe(routing([["Models", "inspection: fable"]]));
    // A row that stands elsewhere is replaced where it stands, with its cell's own spaces.
    expect(withModels(routing([["Models", "round: opus"], ["Automation", "yes"]]).replace("| Models | round: opus |", "|Models|  round: opus|"), new Map([["fix-pass", "haiku"]]))).toBe(routing([["Models", "fix-pass: haiku"], ["Automation", "yes"]]).replace("| Models | fix-pass: haiku |", "|Models|  fix-pass: haiku|"));
    expect(withModels(written, new Map())).toBe(none);
    expect(withModels(none, new Map())).toBe(none);
    // A row written twice, which reads as no choice, is written as one before the `Branch` row.
    expect(withModels(routing([["Models", "round: opus"], ["Automation", "yes"], ["Models", "round: opus"]]), new Map([["judgment", "sonnet"]]))).toBe(routing([["Automation", "yes"], ["Models", "judgment: sonnet"]]));
    // The lines of a file whose lines end with a carriage return and a line feed keep their ends.
    expect(withModels(none.replaceAll("\n", "\r\n"), new Map([["round", "sonnet"]]))).toBe(routing([["Models", "round: sonnet"]]).replaceAll("\n", "\r\n"));
    expect(routeRows(written)?.models).toEqual({ reads: true, choice: new Map([["round", "sonnet"], ["inspection", "haiku"]]) });
  });

  it("is written into no routing that declares no branch", () => {
    expect(() => withModels(routing([]).replace("| Review | through the review chain |", "| Review | none |"), new Map([["round", "sonnet"]]))).toThrow("the routing declares no branch");
  });
});
