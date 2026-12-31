// layer: process
// The text of a work item's record of the decisions made for it without
// asking, of the questions of its batch and of the questions it was parked
// with: `decisions.md` of its directory. The cases read a record, write each
// change of one, and write the questions a step puts into the batch.
import { describe, expect, it } from "vitest";
import { decisionLines, owedWords, readDecisionRecord, recordChange, withAnswer, withApplied, withBatchQuestion, withCarried, withDecision, withNoBatch, withQuestion, withReturned, withReversal, withStep, withStepTaken, withoutBlock, wordsAlone } from "../src/daemon/decision-record-text";
import { routeRows, routeUnread } from "../src/daemon/routing-declaration";
import { judgedRoutingText, routeQuestion, routingText } from "../src/daemon/chain/routing";
import { batchAtFrame } from "../src/daemon/stages-before-build";
import { ANSWERED, DEFAULT, F, HEAD, LOOK, LOOK_DOES, LOOK_GROUNDS, LOOK_HOW, PUSH, RECORD, ROUTE, SCOPE, TAKEN, TOKEN, block, lineOf, openerOf } from "./record-texts";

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
    expect(readDecisionRecord("")).toEqual({ decisions: [], questions: [], noBatch: null, stageQuestions: [], steps: [], refusals: [], notices: [] });
    expect(readDecisionRecord(HEAD)).toEqual({ decisions: [], questions: [], noBatch: null, stageQuestions: [], steps: [], refusals: [], notices: [] });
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
    /** The line of the block's opener, which its first key stands under. */
    const lineOf = (key: string): number => text.split("\n").indexOf(key);
    const record = readDecisionRecord(text);
    expect(record.refusals).toEqual([]);
    expect(record.steps).toEqual([
      { id: 7, does: LOOK_DOES, how: LOOK_HOW, grounds: LOOK_GROUNDS, by: "orchestrator", state: "left", line: lineOf("step: 7") },
      { id: 8, does: "Publish the page.", how: "`pnpm run deploy` after the merge.", grounds: "A publication leaves the machine.", by: null, state: "taken", line: lineOf("step: 8") },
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
    { name: "a returned block with no reversal", lines: ["decision: 7 scope", "decided: X.", "grounds: Y.", "state: returned", "answer: No key."], says: "state is `returned` and it holds no `reversal:` line" },
    { name: "a returned block with no answer", lines: ["decision: 7 scope", "decided: X.", "grounds: Y.", "state: returned", "reversal: No."], says: "state is `returned` and it holds no `answer:` line" },
    { name: "an answer on a reversed block", lines: ["decision: 7 scope", "decided: X.", "grounds: Y.", "state: reversed", "reversal: No.", "answer: No key."], says: "holds an `answer:` line and its state is `reversed`: only a `returned` decision holds one" },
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
    const text = `${ROUTE}${F}aicd decision\ndecision: 9 scope\n${F}\n`;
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
    // A stage the shape takes and `CHAIN_STAGES` does not hold is refused at the line, and the question is not read: a release's settle, which runs in no work item, among them (#1633).
    for (const stage of ["gate", "settle"]) {
      const named = `${ROUTE}${block("question: 7", "asks: X?", "grounds: Y.", "asked: batch", `sets: model ${stage}`, "option: `Opus`", "state: open")}`;
      expect(readDecisionRecord(named), stage).toMatchObject({ questions: [], refusals: [{ line: lineOf(named, `sets: model ${stage}`), why: `\`sets: model ${stage}\` names no stage: a question that sets a model names one of \`frame\`, \`build\`, \`round\`, \`fix-pass\`, \`inspection\` or \`judgment\`` }] });
    }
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

    it("offers under the skeleton inspection-alone only the routes it holds: the inspection alone, and direct where it was judged, and asks nothing where the judged route is none of them", () => {
      expect(routeQuestion(leftRouting("inspection"), "inspection-alone")).toMatchObject({ options: [{ label: "Inspection only", implies: HINTS.inspection }], default: "Inspection only" });
      expect(routeQuestion(leftRouting("direct"), "inspection-alone")).toMatchObject({
        options: [{ label: "Inspection only", implies: HINTS.inspection }, { label: "Direct, left to your look", implies: HINTS.direct }],
        default: "Direct, left to your look",
      });
      // The review alone is no option under a destination that stops at the branch, and the whole Owl Chain none under any.
      expect(routeQuestion(leftRouting("inspection", "stop"), "inspection-alone")?.options?.map(({ label }) => label)).toEqual(["Inspection only"]);
      for (const route of ["whole", "review"] as const) expect(routeQuestion(leftRouting(route, "stop"), "inspection-alone"), route).toBeNull();
      // The Owl Chain's skeleton, named or not, offers what it offered before.
      expect(routeQuestion(leftRouting("whole", "stop"), "rounds-then-inspection")).toEqual(routeQuestion(leftRouting("whole", "stop")));
      // The batch at a frame writes the question the skeleton offers.
      const framed = (skeleton: "rounds-then-inspection" | "inspection-alone"): string[] => (readDecisionRecord(batchAtFrame(HEAD, "", leftRouting("inspection", "stop"), skeleton) ?? "").questions[0]?.options ?? []).map(({ label }) => label);
      expect(framed("rounds-then-inspection")).toEqual(["Whole Owl Chain", "Inspection only", "Review only"]);
      expect(framed("inspection-alone")).toEqual(["Inspection only"]);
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

    it("writes a question of the batch for each open row a person answers, by the framer, with one option `Default` that implies the row's default where the row names no options in bold, then the route question where the routing holds a judgment", () => {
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

  it("takes a decision or a step it appended back out, to the text it stood in before, and leaves every other block as it stands (#538 round 1, finding 1)", () => {
    const decision = { kind: "scope" as const, decided: "Y.", grounds: "Z." };
    const withOne = withDecision(RECORD, decision);
    expect(withoutBlock(withOne, "decision", readDecisionRecord(withOne).decisions.at(-1)?.id ?? 0)).toBe(RECORD);
    const next = withStep(RECORD, { does: LOOK_DOES, how: LOOK_HOW, grounds: LOOK_GROUNDS, by: "orchestrator" });
    expect(withoutBlock(next, "step", 7)).toBe(RECORD);
    const two = withDecision(withOne, decision);
    const firstId = readDecisionRecord(withOne).decisions.at(-1)?.id ?? 0;
    expect(readDecisionRecord(withoutBlock(two, "decision", firstId)).decisions.map(({ id }) => id)).toEqual([...readDecisionRecord(RECORD).decisions.map(({ id }) => id), firstId + 1]);
    expect(() => withoutBlock(RECORD, "decision", 99)).toThrow("the record holds no");
  });

  it("gives a decision's block as the record holds it, its opener, its closer and each line end among it, and refuses an id that names no decision", () => {
    const text = `${ROUTE}${block("decision: 12 scope", "decided: X.", "grounds: Y.", "state: decided")}`.replaceAll("\n", "\r\n");
    expect(decisionLines(text, 12)).toBe(block("decision: 12 scope", "decided: X.", "grounds: Y.", "state: decided").trim().replaceAll("\n", "\r\n") + "\r\n");
    expect(() => decisionLines(text, 99)).toThrow("the record holds no decision 99");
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

  it("writes returned over a reversed decision, with why on one line after the message, and takes no returned one for a word of the person's (#2048 H2)", () => {
    const returned = withReturned(RECORD, 3, " No key\nstands here. ");
    expect(changed(RECORD, returned)).toEqual({ added: ["state: returned", "answer: No key stands here."], removed: ["state: reversed"] });
    const lines = returned.split("\n");
    expect(lines.slice(lines.indexOf("state: returned"), lines.indexOf("state: returned") + 4)).toEqual(["state: returned", "reversal: Ask it: the team writes Korean.", "answer: No key stands here.", F]);
    expect(readDecisionRecord(returned).decisions[1]?.state).toEqual({ is: "returned", message: "Ask it: the team writes Korean.", why: "No key stands here." });
    expect(owedWords(null, returned).reversed).toEqual([]);
    expect(() => withReturned(RECORD, 1, "No key.")).toThrow("decision 1 is decided, and only a reversed decision is written returned");
  });

  it("writes reversed again over a returned decision, with the new words in place of the old ones and of why, and carried over one with its message and no why (#2048 S7, S9)", () => {
    const returned = withReturned(RECORD, 3, "No key stands here.");
    const again = withReversal(returned, 3, "Ask it in English.");
    expect(changed(returned, again)).toEqual({ added: ["state: reversed", "reversal: Ask it in English."], removed: ["state: returned", "reversal: Ask it: the team writes Korean.", "answer: No key stands here."] });
    expect(readDecisionRecord(again).refusals).toEqual([]);
    expect(readDecisionRecord(again).decisions[1]?.state).toEqual({ is: "reversed", message: "Ask it in English." });
    const carried = withCarried(returned, 3, "#140");
    expect(changed(returned, carried)).toEqual({ added: ["state: carried #140"], removed: ["state: returned", "answer: No key stands here."] });
    expect(readDecisionRecord(carried).decisions[1]?.state).toEqual({ is: "carried", message: "Ask it: the team writes Korean.", home: "#140" });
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
    expect(() => withReversal(RECORD, 3, "Again.")).toThrow("decision 3 is reversed, and only a decision that stands decided or returned is reversed");
    expect(() => withReversal(RECORD, 4, "Again.")).toThrow("decision 4 is applied");
    expect(() => withReversal(RECORD, 5, "Again.")).toThrow("decision 5 is carried");
    expect(() => withReversal(RECORD, 2, "No.")).toThrow("the record holds no decision 2");
    expect(() => withReversal(RECORD, 99, "No.")).toThrow("the record holds no decision 99");
    expect(() => withAnswer(RECORD, 6, "Another.")).toThrow("question 6 is answered, and only an open question is answered");
    expect(() => withAnswer(RECORD, 1, "yes")).toThrow("the record holds no question 1");
    expect(() => withApplied(RECORD, 1, "0123abc")).toThrow("decision 1 is decided, and only a reversed decision is written applied");
    expect(() => withApplied(RECORD, 4, "0123abc")).toThrow("decision 4 is applied");
    expect(() => withCarried(RECORD, 1, "issue #1")).toThrow("decision 1 is decided, and only a reversed or a returned decision is written carried");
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

  it("writes a value with the control characters of a terminal or a binary file as text: a colour's sequence taken out, a run of the others as one space, a tab kept, and the same value written anew is the same", () => {
    const step = { does: "\u001b[1;31mPublish\u001b[0m\u0000 the\tpage\u0085.\u0007", how: "\u001b[2K\u001b]0;a\u0007`make`", grounds: "\u000bIt leaves\u001b\u009b\u007f the machine.", by: null };
    const next = withStep("", step);
    const [left] = readDecisionRecord(next).steps;
    expect(left).toMatchObject({ does: "Publish  the\tpage .", how: "]0;a `make`", grounds: "It leaves  the machine." });
    expect(next).not.toMatch(/[^\P{Cc}\t\n]/u);
    expect(readDecisionRecord(withStep("", { ...step, ...left })).steps[0]).toEqual(left);
  });

  it("writes a value of several lines as one line, each run of line breaks as one space, with the white space at its two ends taken off", () => {
    const next = withReversal(RECORD, 1, "  Frame it first:\nthe change\r\n\r\nreaches the protocol.\n");
    expect(next.split("\n")).toContain("reversal: Frame it first: the change reaches the protocol.");
    expect(readDecisionRecord(next).refusals).toEqual([]);

    const injected = withAnswer(RECORD, 2, `no\n${F}\n\n${F}aicd\ndecision: 50 route`);
    expect(readDecisionRecord(injected).refusals).toEqual([]);
    expect(readDecisionRecord(injected).decisions.map((decision) => decision.id)).toEqual([1, 3, 4, 5]);
    expect(readDecisionRecord(injected).questions[0]?.state).toEqual({ is: "answered", answer: `no ${F} ${F}aicd decision: 50 route` });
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
    expect(() => withDecision(`${ROUTE}<!-- a comment left open\n`, { kind: "scope", decided: "X --> Y.", grounds: "Y." })).toThrow("the record cannot take a new block: the block may be commented out");
  });

  it("writes a block below a fence left open, which hides none (S9 of #2104)", () => {
    const next = withDecision(`${ROUTE}${F}\nan example that never closes\n`, { kind: "scope", decided: "X.", grounds: "Y." });
    expect(readDecisionRecord(next)).toMatchObject({ decisions: [{ id: 1 }, { id: 2, decided: "X." }], refusals: [] });
  });
});

describe("what differs between two texts of the record", () => {
  it("is each block by its kind and id, added, changed or removed, and whether a line outside every block that reads differs", () => {
    const stage = withStep(withQuestion(HEAD, { asks: "Which base?", grounds: "No document names it.", options: [{ label: "main", implies: "The default." }], default: "main" }), { does: "Publish.", how: "By hand.", grounds: "None.", by: "crafter" });
    const none = { blocks: [], outside: false };
    const cases: [string, string, ReturnType<typeof recordChange>][] = [
      [stage, withDecision(stage, { kind: "scope", decided: "No push.", grounds: "None asked." }), { ...none, blocks: [{ is: "decision", id: 3, became: "added" }] }],
      [stage, withStepTaken(withAnswer(stage, 1, "main"), 2), { ...none, blocks: [{ is: "question", id: 1, became: "changed" }, { is: "step", id: 2, became: "changed" }] }],
      [stage, withoutBlock(stage, "step", 2), { ...none, blocks: [{ is: "step", id: 2, became: "removed" }] }],
      [HEAD, withNoBatch(HEAD, "Nothing to ask."), { ...none, blocks: [{ is: "batch", id: null, became: "added" }] }],
      [stage, `${stage}\nA line.\n`, { blocks: [], outside: true }],
      // A block the reader refuses, here for an id that is given already, is a change outside every block.
      [stage, `${stage}\n${block("step: 2", "does: Again.", "how: By hand.", "grounds: None.", "by: crafter", "state: left")}`, { blocks: [], outside: true }],
      // An empty line alone and a block that only moved are named as a change outside every block, so no change reads as none.
      [stage, `${stage}\n`, { blocks: [], outside: true }],
    ];
    for (const [before, after, change] of cases) expect(recordChange(before, after)).toEqual(change);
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

  it("are the only change of a record that reads as the committed one with them and nothing else, one word or several in whatever order they were given, a message of several lines and line ends of CRLF among them (#2026)", () => {
    const committed = `${HEAD}${ROUTE}Prose between two blocks.\n\n${PUSH}${SCOPE}${LOOK}`;
    const words: ((text: string) => string)[] = [(text) => withReversal(text, 1, "No.\n\nRun the inspection alone.  "), (text) => withAnswer(text, 2, "Push, `yes`."), (text) => withStepTaken(text, 7)];
    for (const word of words) expect(wordsAlone(committed, word(committed))).toBe(true);
    for (const order of [words, words.toReversed()]) expect(wordsAlone(committed, order.reduce((text, word) => word(text), committed))).toBe(true);
    const crlf = committed.replaceAll("\n", "\r\n");
    expect(wordsAlone(crlf, words.reduce((text, word) => word(text), crlf))).toBe(true);
  });

  it("are not the only change of a record where nothing changed, where a block, a line or a state changed beside them, where a word stands on a block the committed record does not hold, or where no commit holds the record (#2026)", () => {
    const committed = `${HEAD}${ROUTE}Prose between two blocks.\n\n${PUSH}${LOOK}`;
    const worded = withReversal(committed, 1, "No.");
    const beside = {
      "nothing changed": committed,
      "a decision was added": withDecision(worded, { kind: "default", decided: "The session's own.", grounds: "It chose." }),
      "a question was added": withQuestion(worded, { asks: "Which base?", grounds: "None is named." }),
      "a line of prose changed": worded.replace("Prose between", "Text between"),
      "the grounds of the reversed decision changed": worded.replace("puts every pull request", "puts each pull request"),
      "the reversal was written applied": withApplied(worded, 1, "0123abc"),
      "a question was removed": worded.replace(PUSH, ""),
      "a step came with its mark": `${worded}${TAKEN}`,
    };
    for (const [what, written] of Object.entries(beside)) expect(wordsAlone(committed, written), what).toBe(false);
    expect(wordsAlone(null, worded)).toBe(false);
  });
});
