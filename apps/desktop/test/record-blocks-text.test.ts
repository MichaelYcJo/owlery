// layer: logic
// The daemon's reader and writer of an `aicd` block (`src/daemon/record-blocks.ts`),
// on text each case gives: the named parts of a value, the kinds a reader is
// given, the keys a block may hold more than once, the kinds of a stage's
// answer and of a picked issue, where a refusal stands, and what `assemble`
// builds and refuses. The cases that compare the reader with the pull request
// check's reader in Python stand in `record-blocks.test.ts`.
import { describe, expect, it } from "vitest";
import { ASK_BLOCK, type Block, CLOSING_BLOCK, CONVERGENCE_BLOCK, COSTS, DECISION_BLOCK, FOLD_BLOCK, ISSUE_BLOCK, LEAVES_BLOCK, MET_BLOCK, PROPOSED_NUMBER_BLOCK, PROPOSED_TRACK_BLOCK, QUESTION_BLOCK, ROUTE_ANSWER_BLOCK, ROUTE_BLOCK, RULING_BLOCK, RUN_BLOCK, STAGE_QUESTION_BLOCK, STEP_BLOCK, VERDICT_BLOCK, assemble, field, isSessionId, read } from "../src/daemon/record-blocks";

const F = "```";
const VERDICT = [`${F}aicd`, "target: 0123abc against main", "Verdict: cleared", F, ""].join("\n");
const RUN = [`${F}aicd`, "run: 0123abc against 89abcde", F, ""].join("\n");

describe("the reader of an aicd block", () => {
  it("returns a verdict's commit and base, and a run's two commits, as named parts of the value", () => {
    const got = read(`${VERDICT}\n${RUN}`, [VERDICT_BLOCK, RUN_BLOCK]);
    expect(got.blocks.map((block) => block.kind.name)).toEqual(["verdict", "run"]);
    expect(got.blocks.map((block) => field(block, block.kind.opener)?.groups)).toEqual([
      { commit: "0123abc", base: "main" },
      { commit: "0123abc", base: "89abcde" },
    ]);
  });

  it("tells a session's id that a verdict block and a commit's trailer can name: one word that holds no comma, and not the name of a session a person drove", () => {
    for (const id of ["s-1", "fake-12", "0199e5c2-7b1d-7a7e-9c7f-3d2b1a0c9e8f", "the-session"]) expect(isSessionId(id), id).toBe(true);
    for (const none of ["", "the session", "s-1, s-2", "s-1,s-2", "s 1", " s-1", "s-1 ", "s-1\n", "s-1\ns-2", "s\t1"]) expect(isSessionId(none), JSON.stringify(none)).toBe(false);
    // The shape is the one the block's `inspected-by:` line takes.
    expect(read(["```aicd", `target: ${"a".repeat(40)} against main`, "Verdict: cleared", "inspected-by: s-1,s-2", "```", ""].join("\n"), [VERDICT_BLOCK]).refusals).toHaveLength(1);
  });

  it("reads a block only for the kinds it is given", () => {
    const got = read(RUN, [VERDICT_BLOCK]);
    expect(got.blocks).toEqual([]);
    expect(got.refusals.map(({ line }) => line)).toEqual([2]);
  });

  it("returns every line of a key a block may hold any number of, in the file's order, and refuses a second line of any other key", () => {
    const question = [
      `${F}aicd`,
      "question: 2",
      "asks: May the run push the branch to `origin`?",
      "grounds: No document of the repository grants it.",
      "option: `yes` The branch is pushed.",
      "option: `no` The work item stays on this machine.",
      "option: `later`",
      "default: `yes`",
      "state: open",
      F,
      "",
    ];
    const got = read(question.join("\n"), [DECISION_BLOCK, QUESTION_BLOCK]);
    expect(got.refusals).toEqual([]);
    expect(got.blocks[0]?.fields.get("option:")?.map((field) => [field.line, field.groups.label, field.groups.implies])).toEqual([
      [5, "yes", "The branch is pushed."],
      [6, "no", "The work item stays on this machine."],
      [7, "later", undefined],
    ]);

    const twice = read([...question.slice(0, 8), "default: `no`", ...question.slice(8)].join("\n"), [DECISION_BLOCK, QUESTION_BLOCK]);
    expect(twice.blocks).toEqual([]);
    expect(twice.refusals).toEqual([{ line: 9, why: "a second `default:` line: a question block holds one", block: 1 }]);
  });

  it("reads a routing's route block as left to the orchestrator alone, or with the four lines of a judgment, and refuses another route, a day, a read and a who it does not take, and some of the four lines without the rest", () => {
    const block = (...lines: string[]): string => [`${F}aicd`, ...lines, F, ""].join("\n");
    const refusal = (text: string): string => read(text, [ROUTE_BLOCK]).refusals.map(({ line, why }) => `${String(line)}: ${why}`).join("; ");
    const COMMIT = "0123456789abcdef0123456789abcdef01234567";
    const four = (read = COMMIT): string[] => ["judged: 2026-11-29", `read: ${read}`, "by: orchestrator", "grounds: One heading's words change."];
    const alone = read(block("route: left to the orchestrator"), [ROUTE_BLOCK]);
    expect(alone.refusals).toEqual([]);
    expect(alone.blocks.map((each) => [each.kind.name, [...each.fields.keys()]])).toEqual([["route", ["route:"]]]);
    const judged = read(block("route: left to the orchestrator", ...four()), [ROUTE_BLOCK]);
    expect(judged.refusals).toEqual([]);
    expect(judged.blocks.map((each) => [field(each, "judged:")?.value, field(each, "read:")?.groups.commit, field(each, "by:")?.value, field(each, "grounds:")?.value])).toEqual([["2026-11-29", COMMIT, "orchestrator", "One heading's words change."]]);
    expect(read(block("route: left to the orchestrator", ...four("nothing built")), [ROUTE_BLOCK]).blocks.map((each) => [field(each, "read:")?.value, field(each, "read:")?.groups.commit])).toEqual([["nothing built", undefined]]);

    expect(refusal(block("route: whole"))).toBe("2: `route: whole` does not read whole as `route: <value>`: it reads `left to the orchestrator`");
    expect(refusal(block("route: left to the orchestrator", "judged: 29 November", ...four().slice(1)))).toBe("3: `judged: 29 November` does not read whole as `judged: <value>`: it is the day of the judgment, written `YYYY-MM-DD`");
    expect(refusal(block("route: left to the orchestrator", ...four("0123abc")))).toBe("4: `read: 0123abc` does not read whole as `read: <value>`: it is the commit whose diff the judgment read, whole, as 40 hex digits, or `nothing built`");
    expect(refusal(block("route: left to the orchestrator", ...four().slice(0, 2), "by: proofer", ...four().slice(3)))).toBe("5: `by: proofer` does not read whole as `by: <value>`: it reads `orchestrator`");
    expect(refusal(block("route: left to the orchestrator", "judged: 2026-11-29", "by: orchestrator"))).toBe("1: the route block holds `judged:` and `by:` and not `read:` or `grounds:`: a judgment writes the four lines together, and a route not judged yet holds none of them");
    expect(refusal(block("route: left to the orchestrator", "grounds: Small."))).toBe("1: the route block holds `grounds:` and not `judged:`, `read:` or `by:`: a judgment writes the four lines together, and a route not judged yet holds none of them");
  });

  it("reads a step left for the person as its id, what it does, how and why, at most one who, and `left` or `taken`, and refuses another state, a key twice and a step that names nothing it does", () => {
    const block = (...lines: string[]): string => [`${F}aicd`, ...lines, F, ""].join("\n");
    const refusal = (text: string): string => read(text, [STEP_BLOCK]).refusals.map(({ line, why }) => `${String(line)}: ${why}`).join("; ");
    const STEP = ["step: 4", "does: Look at the work.", "how: Open `site/index.html` in a browser and read the hero.", "grounds: The person's eye decides that the page is done.", "by: orchestrator", "state: left"];
    const got = read(`${block(...STEP)}\n${block(...STEP.slice(0, 4), "state: taken")}`, [STEP_BLOCK]);
    expect(got.refusals).toEqual([]);
    expect(got.blocks.map((each) => [each.kind.name, field(each, "step:")?.groups.id, field(each, "does:")?.value, field(each, "how:")?.value, field(each, "grounds:")?.value, field(each, "by:")?.value, field(each, "state:")?.value])).toEqual([
      ["step", "4", "Look at the work.", "Open `site/index.html` in a browser and read the hero.", "The person's eye decides that the page is done.", "orchestrator", "left"],
      ["step", "4", "Look at the work.", "Open `site/index.html` in a browser and read the hero.", "The person's eye decides that the page is done.", undefined, "taken"],
    ]);
    expect(refusal(block(...STEP.slice(0, 5), "state: done"))).toBe("7: `state: done` does not read whole as `state: <value>`: a step's state is `left` or `taken`");
    expect(refusal(block(...STEP.slice(0, 2), "does: Look again.", ...STEP.slice(2)))).toBe("4: a second `does:` line: a step block holds one");
    expect(refusal(block(STEP[0] ?? "", ...STEP.slice(2)))).toBe("1: the step block holds no `does:` line, and it holds one");
  });

  it("reads a question a stage asked as its id, what it asks, why, the role that asked, the stage it asked at, its options and at most one default, and refuses a role and a stage that ask none, a state, a missing line and a default no option holds (#1969)", () => {
    const block = (...lines: string[]): string => [`${F}aicd`, ...lines, F, ""].join("\n");
    const refusal = (text: string): string => read(text, [STAGE_QUESTION_BLOCK]).refusals.map(({ line, why }) => `${String(line)}: ${why}`).join("; ");
    const ASK = ["ask: 4", "asks: May the pass rename the file?", "grounds: The frame names it.", "by: crafter", "at: build 1"];
    const at = (stage: string): string => block(...ASK.slice(0, 4), `at: ${stage}`);
    for (const stage of ["build 1", "round 12", "fix-pass 3", "fix-pass 0"]) expect(refusal(at(stage)), stage).toBe("");
    const said = "it names the stage that asked, `build <phase>`, `round <N>` or `fix-pass <N>`, each number whole with no leading zero, and 0 under `fix-pass` alone";
    for (const stage of ["build 0", "round 0", "round 01", "round", "inspection 1", "build 1 2"]) expect(refusal(at(stage)), stage).toBe(`6: \`at: ${stage}\` does not read whole as \`at: <value>\`: ${said}`);
    expect(refusal(block(...ASK.slice(0, 3), "by: inspector", "at: round 1"))).toBe("5: `by: inspector` does not read whole as `by: <value>`: it names the role that asked, `crafter` or `proofer`");
    expect(refusal(block(...ASK, "state: open"))).toBe("7: `state: open` is no field of a stage question block, which takes `ask:`, `asks:`, `grounds:`, `by:`, `at:`, `option:` and `default:`, each written `<key>: <value>`");
    for (const [index, key] of ["asks:", "grounds:", "by:", "at:"].entries()) expect(refusal(block(...ASK.filter((_, line) => line !== index + 1)))).toBe(`1: the stage question block holds no \`${key}\` line, and it holds one`);
    expect(refusal(block(...ASK, "option: `yes` It moves.", "option: `no`", "default: `no`"))).toBe("");
    expect(refusal(block(...ASK, "option: `yes`", "default: `no`"))).toBe("1: `default:` names `no`, and no `option:` line of the block holds that label");
  });

  describe("the kinds a stage's answer holds", () => {
    const block = (...lines: string[]): string => [`${F}aicd`, ...lines, F, ""].join("\n");
    const refusal = (text: string, kinds: Parameters<typeof read>[1]): string => read(text, kinds).refusals.map(({ line, why }) => `${String(line)}: ${why}`).join("; ");

    it("reads the judgment of a route as a route's name, its grounds and at most one look, any name and a look under any name, and refuses a judgment with no grounds, another key, a second line of either key and a second look", () => {
      const got = read(`${block("route: inspection", "grounds: One heading's words change.")}\n${block("route: review", "grounds: Only the rounds.", "look: Read the hero.")}`, [ROUTE_ANSWER_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "route:")?.value, field(each, "grounds:")?.value, field(each, "look:")?.value])).toEqual([["route", "inspection", "One heading's words change.", undefined], ["route", "review", "Only the rounds.", "Read the hero."]]);
      expect(refusal(block("route: whole"), [ROUTE_ANSWER_BLOCK])).toBe("1: the route block holds no `grounds:` line, and it holds one");
      expect(refusal(block("route: whole", "grounds: Large.", "read: nothing built"), [ROUTE_ANSWER_BLOCK])).toBe("4: `read: nothing built` is no field of a route block, which takes `route:`, `grounds:` and `look:`, each written `<key>: <value>`");
      expect(refusal(block("route: whole", "route: inspection", "grounds: Both."), [ROUTE_ANSWER_BLOCK])).toBe("3: a second `route:` line: a route block holds one");
      expect(refusal(block("route: direct", "grounds: Taste.", "look: Read the hero.", "look: And the footer."), [ROUTE_ANSWER_BLOCK])).toBe("5: a second `look:` line: a route block holds one");
    });

    it("reads a stage's question: what it asks and its grounds, any number of options each with a label and what it implies, and at most one default that names an option", () => {
      const got = read(block("asks: May the pass push the branch to `origin`?", "grounds: No document grants it.", "option: `yes` The branch is pushed.", "option: `no`", "default: `no`"), [ASK_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "asks:")?.value, field(each, "grounds:")?.value, field(each, "default:")?.groups.label])).toEqual([["question", "May the pass push the branch to `origin`?", "No document grants it.", "no"]]);
      expect(got.blocks[0]?.fields.get("option:")?.map((option) => [option.groups.label, option.groups.implies])).toEqual([["yes", "The branch is pushed."], ["no", undefined]]);
      expect(read(block("asks: May it?", "grounds: None."), [ASK_BLOCK]).blocks).toHaveLength(1);
    });

    it("refuses a question with no grounds, with a field of a record's question, with two options of one label and with a default that names no option", () => {
      expect(refusal(block("asks: May it?"), [ASK_BLOCK])).toBe("1: the question block holds no `grounds:` line, and it holds one");
      expect(refusal(block("asks: May it?", "grounds: None.", "state: open"), [ASK_BLOCK])).toBe("4: `state: open` is no field of a question block, which takes `asks:`, `grounds:`, `option:` and `default:`, each written `<key>: <value>`");
      expect(refusal(block("asks: May it?", "grounds: None.", "option: `a` One.", "option: `a` Two."), [ASK_BLOCK])).toBe("1: two `option:` lines hold the label `a`: a question block holds each label once");
      expect(refusal(block("asks: May it?", "grounds: None.", "option: `a` One.", "default: `b`"), [ASK_BLOCK])).toBe("1: `default:` names `b`, and no `option:` line of the block holds that label");
      // A record's question opens with its id, so an answer's reader takes it for none of its own.
      expect(read(block("question: 1", "asks: May it?", "grounds: None.", "state: open"), [ASK_BLOCK]).blocks).toEqual([]);
    });

    it("reads the judgment of convergence as yes or no with its grounds, and refuses another word, a judgment with no grounds and a second line of either key", () => {
      const got = read(`${block("converging: yes", "grounds: Each round found less.")}\n${block("converging: no", "grounds: Round 3 reopened a fix.")}`, [CONVERGENCE_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "converging:")?.groups.converging, field(each, "grounds:")?.value])).toEqual([["judgment", "yes", "Each round found less."], ["judgment", "no", "Round 3 reopened a fix."]]);
      expect(refusal(block("converging: Yes", "grounds: It is."), [CONVERGENCE_BLOCK])).toBe("2: `converging: Yes` does not read whole as `converging: <value>`: it is `yes` or `no`");
      expect(refusal(block("converging: yes"), [CONVERGENCE_BLOCK])).toBe("1: the judgment block holds no `grounds:` line, and it holds one");
      expect(refusal(block("converging: yes", "converging: no", "grounds: Both."), [CONVERGENCE_BLOCK])).toBe("3: a second `converging:` line: a judgment block holds one");
    });

    it("reads the orchestrator's fold before a fix pass as yes with the findings it folds or no, with its grounds, and refuses another word, findings under no, no findings under yes, a finding that is no number and a fold with no grounds (#55, scenario 6)", () => {
      const got = read(`${block("fold: yes", "findings: 2, 3", "grounds: Finding 2 needs a record the frame does not hold.")}\n${block("fold: no", "grounds: Each finding is a fix in the code.")}`, [FOLD_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "fold:")?.groups.fold, field(each, "findings:")?.value, field(each, "grounds:")?.value])).toEqual([
        ["fold", "yes", "2, 3", "Finding 2 needs a record the frame does not hold."],
        ["fold", "no", undefined, "Each finding is a fix in the code."],
      ]);
      expect(refusal(block("fold: maybe", "grounds: It is."), [FOLD_BLOCK])).toBe("2: `fold: maybe` does not read whole as `fold: <value>`: it is `yes` or `no`");
      expect(refusal(block("fold: no", "findings: 1", "grounds: It is."), [FOLD_BLOCK])).toBe("1: the fold block answers `no` and names findings: a fold of no finding names none");
      expect(refusal(block("fold: yes", "grounds: It is."), [FOLD_BLOCK])).toBe("1: the fold block answers `yes` and names no finding: a fold names the findings it folds into the frame");
      expect(refusal(block("fold: yes", "findings: 2 and 3", "grounds: It is."), [FOLD_BLOCK])).toBe(
        "3: `findings: 2 and 3` does not read whole as `findings: <value>`: it names each finding by its number, a whole number from 1 with no leading zero and at most 15 digits, joined by `, `",
      );
      expect(refusal(block("fold: no"), [FOLD_BLOCK])).toBe("1: the fold block holds no `grounds:` line, and it holds one");
    });

    it("reads a `defer` ruling as the question's number and its `grounds:` line alone, and refuses one that holds a line of any other kind of ruling (#538 H3)", () => {
      const got = read(block("rules: 1 defer", "grounds: Neither the frame nor a policy settles it."), [RULING_BLOCK]);
      expect([got.refusals, got.blocks.map((each) => [field(each, "rules:")?.groups.ruling, field(each, "grounds:")?.value])]).toEqual([[], [["defer", "Neither the frame nor a policy settles it."]]]);
      for (const stray of ["decided: Go.", "does: Publish.", "how: `make`", "heavy: Costly."]) {
        expect(refusal(block("rules: 1 defer", stray, "grounds: The frame."), [RULING_BLOCK]), stray).toBe(`1: the ruling block carries the question to the person and holds a \`${stray.split(":")[0]}:\` line: a \`defer\` holds its \`grounds:\` line alone`);
      }
    });

    it("reads a ruling as the question's number and one of its words: `default`, `scope`, `answered` and `chosen` with what was decided, `step` with what the step does and how, any of those with at most one `heavy:` line but a step; and refuses a decision that says nothing, a step that says no command, a step that decides, a decision that holds a step's lines, a weight on a step, a second weight, and another word, the park of an earlier bundle among them (#55, scenario 8)", () => {
      const text = ["default", "scope", "answered", "chosen"].map((word, index) => block(`rules: ${String(index + 1)} ${word}`, "decided: It stays.", ...(word === "chosen" ? ["heavy: A record format."] : []), "grounds: The frame.")).join("\n");
      const step = block("rules: 5 step", "does: Publish the page.", "how: `pnpm run deploy` after the merge.", "grounds: A publication leaves the machine.");
      const got = read(`${text}\n${step}`, [RULING_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [field(each, "rules:")?.groups.question, field(each, "rules:")?.groups.ruling, field(each, "decided:")?.value, field(each, "heavy:")?.value, field(each, "does:")?.value, field(each, "how:")?.value])).toEqual([
        ["1", "default", "It stays.", undefined, undefined, undefined],
        ["2", "scope", "It stays.", undefined, undefined, undefined],
        ["3", "answered", "It stays.", undefined, undefined, undefined],
        ["4", "chosen", "It stays.", "A record format.", undefined, undefined],
        ["5", "step", undefined, undefined, "Publish the page.", "`pnpm run deploy` after the merge."],
      ]);
      expect(refusal(block("rules: 1 answered", "grounds: The frame."), [RULING_BLOCK])).toBe("1: the ruling block holds no `decided:` line, and every ruling but `step` says what was decided");
      expect(refusal(block("rules: 1 step", "does: Publish.", "grounds: It leaves."), [RULING_BLOCK])).toBe("1: the ruling block leaves a step and holds no `how:` line: a step says what it does and how the person takes it");
      expect(refusal(block("rules: 1 step", "does: Publish.", "how: `make`", "decided: Go.", "grounds: It leaves."), [RULING_BLOCK])).toBe("1: the ruling block leaves a step and holds a `decided:` line: a step is left for the person, who decides it");
      expect(refusal(block("rules: 1 default", "decided: Go.", "how: `make`", "grounds: The frame."), [RULING_BLOCK])).toBe("1: the ruling block holds a `how:` line and leaves no step: only a step says what it does and how");
      expect(refusal(block("rules: 1 step", "does: Publish.", "how: `make`", "heavy: Costly.", "grounds: It leaves."), [RULING_BLOCK])).toBe("1: the ruling block leaves a step and holds a `heavy:` line: a step holds the merge until the person takes it, and weighs nothing more");
      expect(refusal(block("rules: 1 chosen", "decided: Go.", "heavy: One.", "heavy: Two.", "grounds: The frame."), [RULING_BLOCK])).toBe("5: a second `heavy:` line: a ruling block holds one");
      expect(refusal(block("rules: 1 route", "decided: Go.", "grounds: The frame."), [RULING_BLOCK])).toBe(
        "2: `rules: 1 route` does not read whole as `rules: <value>`: it is `<question> <ruling>`: the question's number, a whole number from 1 with no leading zero and at most 15 digits, and one of `default`, `scope`, `answered`, `chosen`, `step` and `defer`",
      );
      expect(refusal(block("rules: 0 chosen", "decided: Go.", "grounds: A credential."), [RULING_BLOCK])).toContain("2: `rules: 0 chosen` does not read whole");
      expect(refusal(block("rules: 1 park", "grounds: A credential."), [RULING_BLOCK])).toContain("2: `rules: 1 park` does not read whole as `rules: <value>`");
    });

    it("reads what a stage met outside its work as what happens, one word of its cost, how a person comes to it, its places and how it was shown, and refuses a word outside the six, a line out of its order, one left out and one twice (#2015, H1, H2)", () => {
      const lines = ["met: The archive loses the last lines of a pane.", "costs: loses", "how: Archive a work item while its pane writes.", "where: `src/archive.ts:12`, `src/pane.ts`", "shown: run `node archive.mjs`"];
      const got = read(block(...lines), [MET_BLOCK]);
      expect([got.refusals, got.blocks.map(({ fields }) => [...fields].map(([key, [held]]) => `${key} ${held?.value ?? ""}`))]).toEqual([[], [lines]]);
      for (const word of COSTS) expect(read(block(...lines.with(1, `costs: ${word}`)), [MET_BLOCK]).refusals, word).toEqual([]);
      expect(refusal(block(...lines.with(1, "costs: minor")), [MET_BLOCK])).toBe("3: `costs: minor` does not read whole as `costs: <value>`: a cost is one of `loses`, `stops`, `misstates`, `exposes`, `convenience` or `unsettled`, written exactly so");
      expect(refusal(block(...lines.with(4, "shown: seen")), [MET_BLOCK])).toBe("6: `shown: seen` does not read whole as `shown: <value>`: it is `read`, or `run ` and the command that showed it");
      expect(refusal(block(...lines.with(3, "where: the archive")), [MET_BLOCK])).toContain("5: `where: the archive` does not read whole");
      expect(refusal(block(lines[0]!, lines[2]!, lines[1]!, lines[3]!, lines[4]!), [MET_BLOCK])).toBe("4: `costs: loses` stands after `how:`: a met block holds `met:`, `costs:`, `how:`, `where:` and `shown:`, in that order");
      expect(refusal(block(...lines.slice(0, 4)), [MET_BLOCK])).toBe("1: the met block holds no `shown:` line, and it holds one");
      expect(refusal(block(...lines, "shown: read"), [MET_BLOCK])).toBe("7: a second `shown:` line: a met block holds one");
    });

    it("reads an action that leaves the machine as what it is, how the person takes it and why, and refuses one with no command, a second line of a key, and another key (#55, scenario 10)", () => {
      const got = read(`${block("leaves: Publish the page.", "how: `pnpm run deploy` after the merge.", "grounds: A publication leaves the machine.")}\n${block("leaves: Write the release notes on GitHub.", "how: Paste `changelog.md` into the release.", "grounds: A write to an outside service.")}`, [LEAVES_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "leaves:")?.value, field(each, "how:")?.value, field(each, "grounds:")?.value])).toEqual([
        ["leaves", "Publish the page.", "`pnpm run deploy` after the merge.", "A publication leaves the machine."],
        ["leaves", "Write the release notes on GitHub.", "Paste `changelog.md` into the release.", "A write to an outside service."],
      ]);
      expect(refusal(block("leaves: Publish.", "grounds: It leaves."), [LEAVES_BLOCK])).toBe("1: the leaves block holds no `how:` line, and it holds one");
      expect(refusal(block("leaves: Publish.", "how: `make`", "how: `make again`", "grounds: It leaves."), [LEAVES_BLOCK])).toBe("4: a second `how:` line: a leaves block holds one");
      expect(refusal(block("leaves: Publish.", "how: `make`", "grounds: It leaves.", "state: left"), [LEAVES_BLOCK])).toBe("5: `state: left` is no field of a leaves block, which takes `leaves:`, `how:` and `grounds:`, each written `<key>: <value>`");
    });

    it("reads a pass's close as the finding's number and the lines of a close block, with the close kind's keys, shapes and counts, and refuses another number, a second number, a second verdict, a missing verdict and another key (#869 H1)", () => {
      const got = read(`${block("closes: 2", `verdict: fixed ${"a".repeat(40)}`, "answer: The greeting ends with a full stop.", "location: `docs/greeting.md`, `src/greet.ts:4`")}\n${block("closes: 10", "verdict: deferred #7")}`, [CLOSING_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "closes:")?.groups.finding, field(each, "verdict:")?.value, field(each, "answer:")?.value, field(each, "location:")?.value])).toEqual([
        ["closing", "2", `fixed ${"a".repeat(40)}`, "The greeting ends with a full stop.", "`docs/greeting.md`, `src/greet.ts:4`"],
        ["closing", "10", "deferred #7", undefined, undefined],
      ]);
      for (const number of ["0", "02", "two", "2 3", "#2"]) expect(refusal(block(`closes: ${number}`, "verdict: rejected"), [CLOSING_BLOCK]), number).toContain(`2: \`closes: ${number}\` does not read whole as \`closes: <value>\``);
      expect(refusal(block("closes: 2", "closes: 3", "verdict: rejected"), [CLOSING_BLOCK])).toBe("3: a second `closes:` line: a closing block holds one");
      expect(refusal(block("closes: 2", "verdict: rejected", "verdict: fixed abcdef0"), [CLOSING_BLOCK])).toBe("4: a second `verdict:` line: a closing block holds one");
      expect(refusal(block("closes: 2", "verdict: shelved"), [CLOSING_BLOCK])).toBe("3: `verdict: shelved` does not read whole as `verdict: <value>`: a verdict is `fixed <commit>`, `rejected` or `deferred <home>`");
      expect(refusal(block("closes: 2", "answer: Fixed."), [CLOSING_BLOCK])).toBe("1: the closing block holds no `verdict:` line, and it holds one");
      expect(refusal(block("closes: 2", "verdict: rejected", "location: feature.txt"), [CLOSING_BLOCK])).toContain("4: `location: feature.txt` does not read whole");
      expect(refusal(block("closes: 2", "verdict: rejected", "grounds: It holds."), [CLOSING_BLOCK])).toBe("4: `grounds: It holds.` is no field of a closing block, which takes `closes:`, `verdict:`, `answer:` and `location:`, each written `<key>: <value>`");
    });

    it("reads a release's proposal as one block of the number, its grounds and the change that moves the version, and a block of each change's track, reference and grounds, and refuses a track that is no number from 1, a reference or a number of two words, a missing line and a second one (#1237 H2)", () => {
      const kinds = [PROPOSED_NUMBER_BLOCK, PROPOSED_TRACK_BLOCK];
      const got = read(`${block("number: 0.15.0", "grounds: A new capability.", "moves: #41")}\n${block("track: 2", "issue: #42", "grounds: It shares nothing.")}`, kinds);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, ...[...each.fields.values()].map(([one]) => one?.value)])).toEqual([
        ["release", "0.15.0", "A new capability.", "#41"],
        ["track", "2", "#42", "It shares nothing."],
      ]);
      expect(field(got.blocks[1] as Block, "track:")?.groups.track).toBe("2");
      for (const track of ["0", "02", "one"]) expect(refusal(block(`track: ${track}`, "issue: #42", "grounds: It."), kinds), track).toContain(`2: \`track: ${track}\` does not read whole as \`track: <value>\`: it is the track's number`);
      expect(refusal(block("track: 1", "issue: #42 #43", "grounds: It."), kinds)).toBe("3: `issue: #42 #43` does not read whole as `issue: <value>`: it is the reference of the change, one word, as `#12`");
      expect(refusal(block("number: 0.15 or 0.16", "grounds: It.", "moves: #41"), kinds)).toBe("2: `number: 0.15 or 0.16` does not read whole as `number: <value>`: it is the version the release is planned to take, one word");
      expect(refusal(block("number: 0.15.0", "grounds: It."), kinds)).toBe("1: the release block holds no `moves:` line, and it holds one");
      expect(refusal(block("number: 0.15.0", "number: 0.16.0", "grounds: It.", "moves: #41"), kinds)).toBe("3: a second `number:` line: a release block holds one");
    });
  });

  describe("the kind the record of a picked issue holds", () => {
    const block = (...lines: string[]): string => [`${F}aicd`, ...lines, F, ""].join("\n");
    const refusal = (text: string): string => read(text, [ISSUE_BLOCK]).refusals.map(({ line, why }) => `${String(line)}: ${why}`).join("; ");
    const WHOLE = ["issue: 7", "url: https://github.com/owner/project/issues/7", "title: Start from an issue", "state: closed", "picked: 2026-11-29T10:00:00Z"];

    it("reads the issue's number, address, title, state and time of the pick, and refuses another state, a time not written as GitHub writes one, an address that is not https and a block with no title", () => {
      const got = read(block(...WHOLE), [ISSUE_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "issue:")?.groups.number, field(each, "state:")?.value])).toEqual([["issue", "7", "closed"]]);
      expect(refusal(block(...WHOLE.slice(0, 3), "state: merged", WHOLE[4] ?? ""))).toBe("5: `state: merged` does not read whole as `state: <value>`: it is `open` or `closed`");
      expect(refusal(block(...WHOLE.slice(0, 4), "picked: 2026-11-29 10:00"))).toBe("6: `picked: 2026-11-29 10:00` does not read whole as `picked: <value>`: it is the time the issue was picked, written as `2026-11-29T10:00:00Z`");
      expect(refusal(block(WHOLE[0] ?? "", "url: http://github.com/owner/project/issues/7", ...WHOLE.slice(2)))).toBe("3: `url: http://github.com/owner/project/issues/7` does not read whole as `url: <value>`: it is the issue's address, `https://` and no white space after it");
      expect(refusal(block(...WHOLE.slice(0, 2), ...WHOLE.slice(3)))).toBe("1: the issue block holds no `title:` line, and it holds one");
    });
  });

  it("says of a refusal which block it refused, by the line of the block's opener, and of one refused for where it stands the same", () => {
    const got = read(`- ${F}aicd\n\n${F}aicd\nrun: 0123abc\n${F}\n`, [RUN_BLOCK]);
    expect(got.refusals.map(({ line, block, unplaced }) => [line, block, unplaced])).toEqual([
      [1, 1, true],
      [4, 3, undefined],
    ]);
  });
});

describe("the writer of an aicd block", () => {
  it("builds the text the reader reads back as one block of those pairs", () => {
    const text = assemble(
      [
        ["target:", "0123abc against main"],
        ["Verdict:", "cleared"],
      ],
      [VERDICT_BLOCK],
    );
    expect(text).toBe(VERDICT);
  });

  it("throws the reader's refusal for pairs the reader would refuse", () => {
    expect(() => assemble([["target:", "0123abc against main"]], [VERDICT_BLOCK])).toThrow("the verdict block holds no `Verdict:` line, and it holds one");
    expect(() => assemble([["run:", "0123abc"]], [RUN_BLOCK])).toThrow("does not read whole as `run: <value>`");
    expect(() => assemble([], [RUN_BLOCK])).toThrow("an empty `aicd` block");
  });

  it("throws for a value that holds a line break, which the reader would read as another line of the block", () => {
    expect(() =>
      assemble(
        [
          ["decision:", "1 route"],
          ["decided:", "It goes through the chain.\ngrounds: none given"],
          ["state:", "decided"],
        ],
        [DECISION_BLOCK],
      ),
    ).toThrow("a value holds a line break");
  });
});
