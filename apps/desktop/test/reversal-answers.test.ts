// layer: process
// What a fix pass's answer says became of each decision the person reversed
// (#2048, `src/daemon/chain/reversal-answers.ts`): the `reversal:` blocks read
// against the reversals the pass got and the commits the branch holds, and
// what the record of decisions then holds, with the step left for the person
// beside a reversal the pass did not carry out. Each case calls the functions
// on one repository, which no case writes. The commit that carries them stands
// in `build-stages.test.ts`, one that did not stand in `cut-reversals.test.ts`, the daemon's chain in
// `chain-reversal-answers.test.ts` and a pane's in
// `chain-command-reversals.test.ts`.
import { beforeAll, describe, expect, it } from "vitest";
import { REVERSAL_FORM } from "../src/daemon/chain/answer-forms";
import { UNSAID, reversalsAnswered, reversalsSaid, reversalsStand, withKeptRecord, withPersonsReversal, withReversalsAnswered, withReversalsBack } from "../src/daemon/chain/reversal-answers";
import { ChainStop } from "../src/daemon/chain/says";
import { addedBlocks, readDecisionRecord, withApplied, withCarried, withDecision, withReversal, withStepTaken, withoutBlock } from "../src/daemon/decision-record-text";
import { askBlock, commitFix, reversalBlock } from "./chain-roles";
import { git, temporaryRepository } from "./repositories";
import { write } from "./chain-work-item";

let repo = "";
/** The branch's first commit, one a pass made after it, and one no branch holds. */
let earlier = "";
let head = "";
let elsewhere = "";

beforeAll(() => {
  const made = temporaryRepository();
  repo = made.repo;
  write(repo, "feature.txt", "A greeting\n");
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "feat: greet");
  earlier = git(repo, "rev-parse", "HEAD").trim();
  head = commitFix(repo);
  elsewhere = git(repo, "commit-tree", "-m", "feat: another branch's", "-p", earlier, `${head}^{tree}`).trim();
  return made.remove;
});

const GOT = [{ id: 4 }, { id: 7 }];
const NAMED = { asks: false, second: false, named: null };
const answered = (answer: string, silence: Partial<Parameters<typeof reversalsAnswered>[4]> = {}, reversals = GOT) => reversalsAnswered(repo, answer, reversals, head, { ...NAMED, ...silence });

describe("what a pass's answer says became of a reversal (#2048 H1)", () => {
  it("is applied with the commit the block names, whole, where that is not the branch's head, and returned with the pass's reason, each for its own decision in the order the pass got them (S1, S2)", async () => {
    const answer = `Both are answered.\n\n${reversalBlock(7, "returned", "No key of yours stands on this machine.")}\n${reversalBlock(4, `applied ${earlier.slice(0, 7)}`, "The tree held it before this pass.")}`;
    expect(await answered(answer)).toEqual([
      { id: 4, became: "applied", commit: earlier },
      { id: 7, became: "returned", why: "No key of yours stands on this machine." },
    ]);
  });

  it("is that the pass did not say, where the answer holds no block Markdown shows for it or the form alone, and it waits for the next pass where the answer asks on the record's first pass or the prompt did not name it (S4)", async () => {
    const [one] = GOT;
    const unsaid = [{ id: 4, became: "returned", why: UNSAID }];
    const waits = [{ id: 4, became: "reversed" }];
    const asks = askBlock({ asks: "Which key signs?", grounds: "The message names none." });
    const only = one === undefined ? [] : [one];
    for (const answer of ["The pass is done.", `${REVERSAL_FORM.join("\n")}\n`, `<pre>\n${reversalBlock(4, "returned", "No key.")}</pre>\n`]) expect(await answered(answer, {}, only), answer).toEqual(unsaid);
    expect(await answered(asks, { asks: true }, only)).toEqual(waits);
    expect(await answered(asks, { asks: true, second: true }, only)).toEqual(unsaid);
    expect(await answered("The pass is done.", { named: [7] })).toEqual([...waits, { id: 7, became: "returned", why: UNSAID }]);
    // A question holds back no answer the pass gave.
    expect(await answered(`${asks}\n${reversalBlock(4, `applied ${head}`)}`, { asks: true }, only)).toEqual([{ id: 4, became: "applied", commit: head }]);
  });

  it("refuses two blocks for one decision, one for a decision the pass got no reversal of, one with no reason or no commit, and one whose commit the branch does not hold, each with the block and why (S5)", async () => {
    const RULE = "a pass hands back one `reversal:` block for each decision its prompt names as reversed, and none for another";
    const cases: [answer: string, says: string][] = [
      [`${reversalBlock(4, "returned", "No key.")}\n${reversalBlock(4, `applied ${head}`)}`, `its answer says twice what became of the reversal of decision 4: ${RULE}`],
      [reversalBlock(5, "returned", "No key."), `its answer says what became of a reversal of decision 5, and the pass got none of that decision; it got the reversals of decisions 4 and 7: ${RULE}`],
      [reversalBlock(4, "returned"), "the reader refuses line 1 of its answer on a reversal: the reversal block reads `returned` and holds no `answer:` line: a `returned` reversal says why the pass did not carry it out"],
      [reversalBlock(4, "applied"), "the reader refuses line 3 of its answer on a reversal: `verdict: applied` does not read whole as `verdict: <value>`: a reversal's verdict is `applied <commit>` with 7 to 40 hex digits, or `returned`"],
      [reversalBlock(4, `applied ${elsewhere}`), `its answer says that the reversal of decision 4 is \`applied ${elsewhere}\`, and the branch holds no such commit`],
      [reversalBlock(4, "applied 0000000"), "its answer says that the reversal of decision 4 is `applied 0000000`, and the branch holds no such commit"],
    ];
    for (const [answer, says] of cases) await expect(answered(answer), says).rejects.toThrow(new ChainStop(says));
    // A reversal the person made after the prompt was written is none the pass got, and a pass its open findings alone called got none.
    await expect(answered(reversalBlock(4, "returned", "No key."), { named: [7] })).rejects.toThrow(new ChainStop(`its answer says what became of a reversal of decision 4, and the pass got none of that decision; it got the reversal of decision 7: ${RULE}`));
    await expect(answered(reversalBlock(4, "returned", "No key."), {}, [])).rejects.toThrow(new ChainStop(`its answer says what became of a reversal of decision 4, and the pass got none of that decision; it got no reversal: ${RULE}`));
  });
});

describe("the record of decisions after a pass that got reversals (#2048 H2, H3)", () => {
  const decided = (text: string, says: string): string => withDecision(text, { kind: "default", decided: says, grounds: "The code names none." });
  const RECORD = withReversal(withReversal(withReversal(decided(decided(decided("", "Leave the commits unsigned."), "Start from main."), "Name it owl."), 1, "Sign them with my key."), 2, "Start from the release."), 3, "Name it owlet.");

  it("holds the person's words beside what became of each, one step by Owlery for the one not carried out, whose grounds open with the decision, and the one that waits as it stood", () => {
    const text = withReversalsAnswered(RECORD, [{ id: 1, became: "returned", why: "This session holds no key of yours." }, { id: 2, became: "applied", commit: "89abcde" }, { id: 3, became: "reversed" }]);
    const record = readDecisionRecord(text);
    expect(record.refusals).toEqual([]);
    expect(record.decisions.map(({ state }) => state)).toEqual([
      { is: "returned", message: "Sign them with my key.", why: "This session holds no key of yours." },
      { is: "applied", message: "Start from the release.", commit: "89abcde" },
      { is: "reversed", message: "Name it owlet." },
    ]);
    expect(record.steps).toEqual([
      {
        id: 4,
        does: "Say what becomes of your reversal of decision 1, which was not carried out. It decided: Leave the commits unsigned.",
        how: 'Press "Reverse" on the decision and say it in other words, and the next fix pass gets it. Or press "Mark taken" on this step, and nothing more is done about the reversal.',
        grounds: "On the reversal of decision 1: This session holds no key of yours.",
        by: "owlery",
        state: "left",
        line: expect.any(Number) as number,
      },
    ]);
  });

  it("is read from the change that wrote it, taken back to the text that stood and written again, and touches no decision that a later act moved on", () => {
    const text = withReversalsAnswered(RECORD, [{ id: 1, became: "returned", why: "No key." }, { id: 2, became: "applied", commit: "89abcde" }, { id: 3, became: "reversed" }]);
    const [reversals, blocks] = [reversalsSaid(RECORD, text), addedBlocks(RECORD, text)];
    expect(reversals).toEqual([{ id: 1, became: "returned", why: "No key." }, { id: 2, became: "applied", commit: "89abcde" }]);
    expect(withReversalsBack(text, reversals, blocks).trimEnd()).toBe(RECORD.trimEnd());
    expect(withKeptRecord(RECORD, { reversals, blocks })).toEqual({ text, blocks });
    // One the person carried to an issue, and one another commit took in.
    const later = withApplied(withCarried(withKeptRecord(RECORD, { reversals: [], blocks }).text, 1, "#12"), 2, "7654321");
    expect(withReversalsBack(later, reversals, blocks)).toBe(later);
    expect(withKeptRecord(later, { reversals, blocks }).text).toBe(later);
    expect(reversalsSaid(text, text)).toEqual([]);
    // The step alone, as before the decision was written, or the decision alone, as where somebody took the step out, holds the pass's word.
    expect([RECORD, withKeptRecord(RECORD, { reversals: [], blocks }).text, withoutBlock(text, "step", 4)].map((each) => reversalsStand(each, reversals.slice(0, 1), blocks))).toEqual([false, true, true]);
    expect([text, later, withKeptRecord(RECORD, { reversals: [], blocks }).text].map((each) => reversalsStand(each, reversals, blocks))).toEqual([true, true, false]);
  });

  it("holds the person's word once they reverse a returned decision again, with the newest step beside it taken in the same write, so a commit written again leaves their word as it is (S7)", () => {
    const [one, two] = [1, 2].map((id): [{ id: number; became: "returned"; why: string }] => [{ id, became: "returned", why: "No key." }]);
    const text = withReversalsAnswered(withReversalsAnswered(RECORD, one!), two!);
    const [reversals, blocks] = [reversalsSaid(RECORD, text), addedBlocks(RECORD, text)];
    const states = (of: string) => readDecisionRecord(of).steps.map(({ id, state }) => [id, state]);
    const again = withPersonsReversal(text, 1, "Sign them with the team's key.");
    expect(readDecisionRecord(again).decisions[0]?.state).toEqual({ is: "reversed", message: "Sign them with the team's key." });
    expect(states(again)).toEqual([[4, "taken"], [5, "left"]]);
    expect(withKeptRecord(again, { reversals, blocks }).text).toBe(again);
    // Returned once more, it has a second step, which the next word ends beside the first; one marked taken before stays so, and a decision that stood as made has none.
    const more = withReversalsAnswered(again, one!);
    expect(states(more)).toEqual([[4, "taken"], [5, "left"], [6, "left"]]);
    expect(states(withPersonsReversal(more, 1, "Ask the team."))).toEqual([[4, "taken"], [5, "left"], [6, "taken"]]);
    expect(states(withPersonsReversal(withStepTaken(more, 6), 1, "Ask the team."))).toEqual([[4, "taken"], [5, "left"], [6, "taken"]]);
    const made = decided("", "Start from main.");
    expect(withPersonsReversal(made, 1, "Start from the release.")).toBe(withReversal(made, 1, "Start from the release."));
  });
});
