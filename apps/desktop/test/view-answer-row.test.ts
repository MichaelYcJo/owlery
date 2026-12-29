// layer: logic
// What the dialog that takes the answer to a kept directory's row says
// (`src/renderer/view/answer-row.ts`, issue #2023): the row and what its press
// writes, which answer the fields hold as it opens, opens again and reads the
// plan again, when its button is on, and the sentences of how an answer ended.
// What the daemon writes is `kept-row-act.test.ts`'s, and the dialog in the
// built app `answer-dialog.test.ts`'s.
import { describe, expect, it } from "vitest";
import { type AnswerFields, type AnswerState, type AnswerTarget, answerDialog, answeredSays, answerOf, type Asked, ASKS_CHANGED_SAYS, askedIn, asksOtherwise, fieldsOf, notAnsweredSays, READS_AGAIN_SAYS, ROW_ENDED_SAYS } from "../src/renderer/view/answer-row";
import { UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import type { SettlePlan } from "../src/shared/protocol-settle";

const DIRECTORY = "agentory/threads/3-y";
const ASKED: Asked = { asks: "May the run push?", options: [{ label: "yes", implies: "It pushes." }, { label: "no", implies: "" }], default: "no" };
const OPEN: Asked = { asks: "Which name?", options: [], default: null };
const PLAN: SettlePlan = {
  branch: "main",
  commit: "c".repeat(40),
  subject: "chore: settle the released work records",
  removes: [],
  keeps: [
    { directory: "agentory/threads/2-x", rows: [{ line: 3, why: "w", ends: { row: { is: "question", id: 2 }, does: ["answer"], asks: "Another?" } }] },
    { directory: DIRECTORY, rows: [{ line: 3, why: "w", ends: { row: { is: "ask", id: 2 }, does: ["answer"], asks: "A stage's?" } }, { line: 9, why: "w", ends: { row: { is: "question", id: 2 }, does: ["answer"], ...ASKED } }, { line: null, why: "w", ends: { row: { is: "memo", id: 1 }, does: ["answer"], asks: "The run." } }] },
  ],
  blocked: null,
  stamp: "s",
};
const target = (is: AnswerTarget["row"]["is"], id: number): AnswerTarget => ({ repositoryId: 1, directory: DIRECTORY, row: { is, id } });
const QUESTION = target("question", 2);
const state = (more: Partial<AnswerState> = {}): AnswerState => ({ target: QUESTION, planned: PLAN, asked: ASKED, fields: { chosen: { option: "no" }, words: "" }, answering: false, refused: "", changed: false, ...more });
const sends = (more: Partial<AnswerState>): boolean => answerDialog(state(more)).submit.enabled;

describe("the dialog of an answer to a kept directory's row", () => {
  it("names the row and says what its press writes on which branch, that it changes nothing that merged, and what the settle then does, of a question and of a row of the closing memo", () => {
    const question = answerDialog(state());
    expect([question.head, question.scope, question.own, question.submit, question.close, question.above, question.waits]).toEqual([
      "Answer: agentory/threads/3-y, question 2",
      "Owlery writes your answer into the record in one commit on the branch main, which it does not push. It changes nothing that has merged, so what you want built needs an issue of its own. Once no other row keeps the directory, \"Settle\" removes it, and the repository's history alone holds your answer.",
      "Your answer",
      { label: "Send the answer", enabled: true },
      "Cancel",
      "",
      "",
    ]);
    const memo = answerDialog(state({ target: target("memo", 1), fields: { chosen: "own", words: "Given up." } }));
    expect([memo.head, memo.scope, memo.own, memo.submit]).toEqual([
      "Answer: agentory/threads/3-y, row 1 of gaps.md",
      "Owlery closes the row with your words in one commit on the branch main, which it does not push. They change nothing that has merged, so what you want built needs an issue of its own. Once no other row keeps the directory, \"Settle\" removes it, and the repository's history alone holds your words.",
      "What answered it, or why it is given up",
      { label: "Close the row", enabled: true },
    ]);
    expect(answerDialog(state({ target: target("ask", 2) })).head).toBe("Answer: agentory/threads/3-y, the stage's question 2");
  });

  it("reads what the row asks from the plan by its directory, its kind and its number, and none where the plan holds it no more", () => {
    expect([askedIn(PLAN, QUESTION), askedIn(PLAN, target("ask", 2))?.asks, askedIn(PLAN, target("memo", 1))]).toEqual([ASKED, "A stage's?", { asks: "The run.", options: [], default: null }]);
    expect([askedIn(PLAN, target("question", 3)), askedIn({ ...PLAN, keeps: PLAN.keeps.slice(0, 1) }, QUESTION)]).toEqual([null, null]);
  });

  it("opens with the default chosen, or none where it names no option, or the person's own words where there are no options; and opens again with what the fields held, but for an option the row no longer names (S12)", () => {
    expect(fieldsOf(undefined, ASKED)).toEqual({ chosen: { option: "no" }, words: "" });
    expect(fieldsOf(undefined, { ...ASKED, default: null })).toEqual({ chosen: null, words: "" });
    expect(fieldsOf(undefined, { ...ASKED, default: "later" })).toEqual({ chosen: null, words: "" });
    expect(fieldsOf(undefined, OPEN)).toEqual({ chosen: "own", words: "" });
    const again = (chosen: AnswerFields["chosen"], asked: Asked): AnswerFields => fieldsOf({ asked: ASKED, fields: { chosen, words: "typed" } }, asked);
    expect(again({ option: "yes" }, ASKED)).toEqual({ chosen: { option: "yes" }, words: "typed" });
    expect(again("own", ASKED)).toEqual({ chosen: "own", words: "typed" });
    expect(again({ option: "yes" }, { ...ASKED, options: [{ label: "no", implies: "" }] })).toEqual({ chosen: null, words: "typed" });
    expect(again({ option: "yes" }, OPEN)).toEqual({ chosen: "own", words: "typed" });
  });

  it("sends the option's label or the words as typed, and nothing where nothing is chosen or the words hold none (S9, S12)", () => {
    expect(answerOf({ chosen: { option: "yes" }, words: "typed" })).toBe("yes");
    expect(answerOf({ chosen: "own", words: " two\nlines " })).toBe(" two\nlines ");
    for (const fields of [{ chosen: null, words: "typed" }, { chosen: "own", words: " \n" }] as AnswerFields[]) {
      expect(answerOf(fields)).toBeNull();
      expect(sends({ fields })).toBe(false);
    }
  });

  it("has its button on only over a plan that names a branch, is not blocked and holds the row, and says why it is off (S3)", () => {
    const says = (more: Partial<AnswerState>): unknown[] => [answerDialog(state(more)).above, answerDialog(state(more)).waits, sends(more)];
    expect(says({ planned: { ...PLAN, blocked: "A merge is under way." } })).toEqual(["A merge is under way.", "", false]);
    expect(says({ planned: { ...PLAN, keeps: [] } })).toEqual([ROW_ENDED_SAYS, "", false]);
    expect(says({ planned: { refusal: { message: "gone" } } })).toEqual(["gone", "", false]);
    expect(says({ planned: { refusal: { message: "unknown message type", unknown: true } } })[0]).toBe(UNKNOWN_REQUEST_SAYS);
    expect(says({ planned: { ...PLAN, branch: null } })[2]).toBe(false);
    expect(says({ planned: null })).toEqual(["", READS_AGAIN_SAYS, false]);
    expect(says({ changed: true })).toEqual([ASKS_CHANGED_SAYS, "", true]);
    expect([asksOtherwise(ASKED, { ...ASKED }), asksOtherwise(ASKED, { ...ASKED, default: "yes" }), asksOtherwise(ASKED, { ...ASKED, asks: "May it?" })]).toEqual([false, true, true]);
  });

  it("takes nothing more while an answer waits for its end, and says that a close does not stop it; and shows a refusal over the fields as they were", () => {
    const waits = answerDialog(state({ answering: true, refused: "old" }));
    expect([waits.takes, waits.submit.enabled, waits.close, waits.refusal, waits.waits]).toEqual([false, false, "Close", "", "Owlery is writing your answer. Closing this dialog does not stop it, and Owlery says here, in the settle's dialog or in the status line how it ended."]);
    const refused = answerDialog(state({ refused: "The hook refuses it." }));
    expect([refused.takes, refused.submit.enabled, refused.refusal]).toEqual([true, true, "The hook refuses it."]);
  });

  it("says which row was answered or closed and on which branch, and where the answer stands that was not written", () => {
    expect([answeredSays(QUESTION, "main"), answeredSays(target("ask", 2), "main"), answeredSays(target("memo", 1), "main")]).toEqual([
      "Question 2 of agentory/threads/3-y is answered, in one commit on main that is not pushed.",
      "The stage's question 2 of agentory/threads/3-y is answered, in one commit on main that is not pushed.",
      "Row 1 of gaps.md of agentory/threads/3-y is closed, in one commit on main that is not pushed.",
    ]);
    expect(notAnsweredSays(QUESTION, "The hook refuses it.")).toBe("Your answer to question 2 of agentory/threads/3-y was not written, and \"Answer…\" on the row holds what you gave: The hook refuses it.");
  });
});
