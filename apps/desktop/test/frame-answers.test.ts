// layer: process
// The write of a person's answer back into its row of a frame's
// `questions.md` (`src/daemon/frame-answers.ts`): the text the rows are
// written into (`framerAnswersWritten`), and the act that reads the record
// and the file in a worktree and says whether the commit carries the file
// (`writeFrameAnswers`). Each case writes the batch a frame leaves from a
// table of rows (`batchAtFrame`), answers it in the record as the daemon does
// (`withAnswer`), and reads the file again as the batch reads it. The commits
// that carry the file stand in `daemon-word-questions.test.ts` and
// `chain-start.test.ts`.
import { mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dayOf } from "../src/daemon/chain/routing";
import { withAnswer, withBatchQuestion, withQuestion } from "../src/daemon/decision-record-text";
import { answeredRowsAlone, framerAnswersWritten, writeFrameAnswers } from "../src/daemon/frame-answers";
import { framerQuestions, tableRows } from "../src/daemon/frame-questions";
import { batchAtFrame } from "../src/daemon/stages-before-build";
import { git, temporaryRepository } from "./repositories";

const HEAD = "| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |";
const OLDER_HEAD = "| # | Question | Who can answer | Options & what each implies | Default until answered | Status |";
const DAY = "2026-12-18";
const table = (head: string, ...rows: string[]): string => ["# Questions for the planner: b", "", head, `|${"---|".repeat(head.split("|").length - 2)}`, ...rows, ""].join("\n");
const FAST = "| Q1 | Which pass? | How many passes does the check take? | a person | Two ways stand. **Fast**: one pass. **Slow**: two passes. | **Slow**: the default. | open |";
const OLDER = "| Q2 | Which theme? | a person | (a) Dark. (b) Light. | (a) | open |";
const LIKE = (n: number): string => `| L${String(n)} | Same? | Is it the same? | a person | **Yes**: it is. **No**: it is not. | **Yes** | open |`;

/** The batch the frame leaves from the rows, with the answers given by the question's id applied. */
const answered = (questions: string, ...answers: [number, string][]): string => answers.reduce((record, [id, answer]) => withAnswer(record, id, answer), batchAtFrame("", questions, "") ?? "");
/** The rows of the table `questions` holds, by the cell the batch reads of each. */
const statuses = (questions: string): string[] => tableRows(questions).map(({ status }) => status);

describe("the rows a framer's answers are written into", () => {
  it("writes the day, the person and the option's name into the `Status` of a row whose options name the answer, and changes no other cell and no other line (S1, S11)", () => {
    const questions = table(HEAD, FAST, "| Q3 | Other | Other? | a measurement | none | none | open |");
    const { text, says } = framerAnswersWritten(questions, null, answered(questions, [1, "Fast"]), DAY);
    expect(says).toEqual([]);
    expect(text).toBe(questions.replace("| open |\n| Q3", `| answered ${DAY} by the person: **Fast** |\n| Q3`));
  });

  it("adds an answer that is no option to the options cell in bold, with the person's own words as what it implies, the pipe and the asterisk written after a backslash, so the table reads again as it did (S2)", () => {
    const questions = table(HEAD, FAST, OLDER.replace("| Q2 | Which theme? |", "| Q2 | | Which theme? |"));
    const typed = "a|b *c* d";
    const { text } = framerAnswersWritten(questions, null, answered(questions, [1, ` ${typed}\n`]), DAY);
    const [first, second] = text.split("\n").slice(4, 6) as [string, string];
    expect(first).toContain("**Slow**: two passes. **a\\|b \\*c\\* d**: the person's own words in the batch |");
    expect(first).toContain(`| answered ${DAY} by the person: **a\\|b \\*c\\* d** |`);
    expect(second).toBe(questions.split("\n")[5]);
    // Each row keeps its cells, and the answered row is no open row of the batch.
    expect(tableRows(text).map((row) => row.status)).toEqual([`answered ${DAY} by the person: **a|b \\*c\\* d**`, "open"]);
    expect(framerQuestions(text)).toHaveLength(1);
  });

  it("gives a row in the older form the option `Default` in bold with what the batch said it implies, and names it in the `Status` (S3)", () => {
    const questions = table(OLDER_HEAD, OLDER);
    const { text } = framerAnswersWritten(questions, null, answered(questions, [1, "Default"]), DAY);
    expect(text).toBe(questions.replace("| (a) Dark. (b) Light. | (a) | open |", `| (a) Dark. (b) Light. **Default**: (a) | (a) | answered ${DAY} by the person: **Default** |`));
  });

  it("writes two rows that read alike one answer each, in the file's order (S4)", () => {
    const questions = table(HEAD, LIKE(1), LIKE(2));
    const { text } = framerAnswersWritten(questions, null, answered(questions, [1, "No"], [2, "Yes"]), DAY);
    expect(statuses(text)).toEqual([`answered ${DAY} by the person: **No**`, `answered ${DAY} by the person: **Yes**`]);
  });

  it("writes only an answer the record at HEAD does not hold, so a row an earlier build left open stays, and a later answer takes the next row (S7, S10)", () => {
    const questions = table(HEAD, LIKE(1), LIKE(2));
    const first = answered(questions, [1, "No"]);
    const written = framerAnswersWritten(questions, null, first, "2026-12-01").text;
    expect(framerAnswersWritten(questions, first, first, DAY)).toEqual({ text: questions, says: [] });
    const next = framerAnswersWritten(written, first, withAnswer(first, 2, "Yes"), DAY).text;
    expect(statuses(next)).toEqual(["answered 2026-12-01 by the person: **No**", `answered ${DAY} by the person: **Yes**`]);
  });

  it("writes no row for an answer to a question of the batch another party asked, or to one that parks the work item, though the question reads as a row does (S5)", () => {
    const questions = table(HEAD, LIKE(1));
    const [same] = framerQuestions(questions) as [ReturnType<typeof framerQuestions>[number]];
    const others = withAnswer(withBatchQuestion("", { ...same, by: "orchestrator" }), 1, "Yes");
    const parked = withAnswer(withQuestion("", { ...same, by: "framer" }), 1, "Yes");
    for (const record of [others, parked]) expect(framerAnswersWritten(questions, null, record, DAY)).toEqual({ text: questions, says: [] });
  });

  it("keeps each line end of a file written with CRLF, and names an answer whose row was changed by hand without writing it (S6)", () => {
    const questions = table(HEAD, FAST).replaceAll("\n", "\r\n");
    const { text } = framerAnswersWritten(questions, null, answered(table(HEAD, FAST), [1, "Fast"]), DAY);
    expect(text).toBe(questions.replace("| open |", `| answered ${DAY} by the person: **Fast** |`));
    const changed = table(HEAD, FAST.replace("How many passes", "How many runs"));
    expect(framerAnswersWritten(changed, null, answered(table(HEAD, FAST), [1, "Fast"]), DAY)).toEqual({ text: changed, says: ["no open row of questions.md asks question 1 as the batch asked it"] });
  });

  it("throws what the reading of the rows throws for a table the batch's reading refuses (S6)", () => {
    const questions = table(HEAD, FAST);
    expect(() => framerAnswersWritten(questions.replace("| open |", "| open | extra |"), null, answered(questions, [1, "Fast"]), DAY)).toThrow(/holds 8 cells/u);
  });

  it("are the only change of a file that reads as the head's with the row of each answer the record owes, whatever day the row holds, and not of one that changed beside them, that the head holds as it stands or that the head holds none of (#2026)", () => {
    const head = table(HEAD, FAST, LIKE(1));
    const committed = answered(head);
    const record = withAnswer(committed, 1, "Fast");
    const { text } = framerAnswersWritten(head, committed, record, DAY);
    expect(answeredRowsAlone(head, text, committed, record)).toBe(true);
    expect([
      answeredRowsAlone(head, text.replace("Is it the same?", "Is it one?"), committed, record),
      answeredRowsAlone(head, text.replace("**Fast** |", "**Slow** |"), committed, record),
      answeredRowsAlone(head, head, committed, record),
      answeredRowsAlone(head, head, committed, committed),
      answeredRowsAlone(null, text, committed, record),
    ]).toEqual([false, false, false, false, false]);
  });
});

describe("the act that writes the rows in a worktree", () => {
  const made = temporaryRepository();
  const place = join(made.repo, "agentory", "threads", "1-b");
  const file = join(place, "frame", "questions.md");
  const record = join(place, "decisions.md");
  const NOW = Date.UTC(2026, 11, 18, 12);
  const questions = table(HEAD, LIKE(1), LIKE(2));
  beforeAll(() => {
    mkdirSync(join(place, "frame"), { recursive: true });
    writeFileSync(file, questions);
    writeFileSync(record, batchAtFrame("", questions, "") ?? "");
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "frame");
  });
  afterAll(() => made.remove());

  /** The daemon's log lines while the act runs. */
  const logged = async <T>(act: () => Promise<T>): Promise<{ result: T; lines: string[] }> => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const result = await act();
      return { result, lines: spy.mock.calls.map(([line]) => String(line)) };
    } finally {
      spy.mockRestore();
    }
  };

  it("writes the file and says to carry it, says to carry it again at the next try without writing the row a second time, and leaves a record with no answer alone (S1, S7, S9)", async () => {
    expect((await logged(() => writeFrameAnswers(made.repo, place, NOW))).result).toBe(false);
    writeFileSync(record, answered(questions, [1, "No"]));
    const first = await logged(() => writeFrameAnswers(made.repo, place, NOW));
    expect(first).toEqual({ result: true, lines: [] });
    const written = readFileSync(file, "utf8");
    expect(statuses(written)).toEqual([`answered ${dayOf(NOW)} by the person: **No**`, "open"]);
    expect((await logged(() => writeFrameAnswers(made.repo, place, NOW + 5 * 24 * 3600 * 1000))).result).toBe(true);
    // Two rows read alike, so a row written a second time would take the next one.
    expect(readFileSync(file, "utf8")).toBe(written);
    git(made.repo, "checkout", "--quiet", "--", file);
  });

  it("writes the row onto the worktree's file where that file changed in another way and the row is still open, keeps the other change, and leaves the file out of the commit (S7, #2037 S19)", async () => {
    writeFileSync(record, answered(questions, [1, "No"]));
    const edited = questions.replace("# Questions for the planner: b", "# Questions for the planner: b, edited");
    writeFileSync(file, edited);
    expect(await logged(() => writeFrameAnswers(made.repo, place, NOW))).toEqual({ result: false, lines: [] });
    expect(readFileSync(file, "utf8")).toBe(edited.replace("| open |\n| L2", `| answered ${dayOf(NOW)} by the person: **No** |\n| L2`));
    git(made.repo, "checkout", "--quiet", "--", file);
  });

  it("writes no row a second time at a try after a failed commit where the file also changed in another way between the tries, of two rows that read alike, and leaves the file out of the commit (S7, #2037 S19)", async () => {
    writeFileSync(record, answered(questions, [1, "No"]));
    expect(await logged(() => writeFrameAnswers(made.repo, place, NOW))).toEqual({ result: true, lines: [] });
    writeFileSync(file, readFileSync(file, "utf8").replace("# Questions for the planner: b", "# Questions for the planner: b, edited"));
    expect(await logged(() => writeFrameAnswers(made.repo, place, NOW + 24 * 3600 * 1000))).toEqual({ result: false, lines: [] });
    expect(statuses(readFileSync(file, "utf8"))).toEqual([`answered ${dayOf(NOW)} by the person: **No**`, "open"]);
    git(made.repo, "checkout", "--quiet", "--", file);
  });

  it("finds each row an earlier try wrote, in the file's order, where it wrote two rows that read alike and the file changed between the tries, leaves the file out of the commit, and says nothing in the log (S7, #2037 S19)", async () => {
    writeFileSync(record, answered(questions, [1, "No"], [2, "Yes"]));
    expect(await logged(() => writeFrameAnswers(made.repo, place, NOW))).toEqual({ result: true, lines: [] });
    writeFileSync(file, readFileSync(file, "utf8").replace("# Questions for the planner: b", "# Questions for the planner: b, edited"));
    expect(await logged(() => writeFrameAnswers(made.repo, place, NOW))).toEqual({ result: false, lines: [] });
    expect(statuses(readFileSync(file, "utf8"))).toEqual([`answered ${dayOf(NOW)} by the person: **No**`, `answered ${dayOf(NOW)} by the person: **Yes**`]);
    git(made.repo, "checkout", "--quiet", "--", file);
  });

  it("takes each row an earlier try wrote for one answer alone, so of two rows that are one line, an answer the record gained after the try takes the second row, and the file stays out of the commit (S4, S7, #2037 S19)", async () => {
    const twin = join(made.repo, "agentory", "threads", "3-d");
    const same = table(HEAD, LIKE(1), LIKE(1));
    mkdirSync(join(twin, "frame"), { recursive: true });
    writeFileSync(join(twin, "frame", "questions.md"), same);
    writeFileSync(join(twin, "decisions.md"), batchAtFrame("", same, "") ?? "");
    git(made.repo, "add", twin);
    git(made.repo, "commit", "--quiet", "-m", "frame of 3-d");
    writeFileSync(join(twin, "decisions.md"), answered(same, [1, "No"]));
    expect(await logged(() => writeFrameAnswers(made.repo, twin, NOW))).toEqual({ result: true, lines: [] });
    writeFileSync(join(twin, "decisions.md"), answered(same, [1, "No"], [2, "No"]));
    writeFileSync(join(twin, "frame", "questions.md"), readFileSync(join(twin, "frame", "questions.md"), "utf8").replace("# Questions for the planner: b", "# Questions for the planner: b, edited"));
    expect(await logged(() => writeFrameAnswers(made.repo, twin, NOW))).toEqual({ result: false, lines: [] });
    expect(statuses(readFileSync(join(twin, "frame", "questions.md"), "utf8"))).toEqual([`answered ${dayOf(NOW)} by the person: **No**`, `answered ${dayOf(NOW)} by the person: **No**`]);
  });

  it("takes no row HEAD holds written for an earlier answer as one a try wrote, where the file changed and the row an answer finds reads as that one line, and the file stays out of the commit (S4, #2037 S19)", async () => {
    const twin = join(made.repo, "agentory", "threads", "4-e");
    const same = table(HEAD, LIKE(1), LIKE(1));
    mkdirSync(join(twin, "frame"), { recursive: true });
    writeFileSync(join(twin, "frame", "questions.md"), same);
    writeFileSync(join(twin, "decisions.md"), answered(same, [1, "No"]));
    expect(await logged(() => writeFrameAnswers(made.repo, twin, NOW))).toEqual({ result: false, lines: [] });
    git(made.repo, "add", twin);
    git(made.repo, "commit", "--quiet", "-m", "frame of 4-e, its first answer and its row");
    writeFileSync(join(twin, "decisions.md"), answered(same, [1, "No"], [2, "No"]));
    writeFileSync(join(twin, "frame", "questions.md"), readFileSync(join(twin, "frame", "questions.md"), "utf8").replace("# Questions for the planner: b", "# Questions for the planner: b, edited"));
    expect(await logged(() => writeFrameAnswers(made.repo, twin, NOW))).toEqual({ result: false, lines: [] });
    expect(statuses(readFileSync(join(twin, "frame", "questions.md"), "utf8"))).toEqual([`answered ${dayOf(NOW)} by the person: **No**`, `answered ${dayOf(NOW)} by the person: **No**`]);
  });

  it("finds the row an earlier try wrote at a try after a failed commit where the file also changed in another way between the tries, of a single row, and leaves the file out of the commit with nothing in the log (S7, #2037 S19)", async () => {
    const one = join(made.repo, "agentory", "threads", "2-c");
    const alone = table(HEAD, LIKE(1));
    mkdirSync(join(one, "frame"), { recursive: true });
    writeFileSync(join(one, "frame", "questions.md"), alone);
    writeFileSync(join(one, "decisions.md"), batchAtFrame("", alone, "") ?? "");
    git(made.repo, "add", one);
    git(made.repo, "commit", "--quiet", "-m", "frame of 2-c");
    writeFileSync(join(one, "decisions.md"), answered(alone, [1, "No"]));
    expect(await logged(() => writeFrameAnswers(made.repo, one, NOW))).toEqual({ result: true, lines: [] });
    writeFileSync(join(one, "frame", "questions.md"), readFileSync(join(one, "frame", "questions.md"), "utf8").replace("# Questions for the planner: b", "# Questions for the planner: b, edited"));
    expect(await logged(() => writeFrameAnswers(made.repo, one, NOW))).toEqual({ result: false, lines: [] });
    expect(statuses(readFileSync(join(one, "frame", "questions.md"), "utf8"))).toEqual([`answered ${dayOf(NOW)} by the person: **No**`]);
  });

  it("carries a file git checked out with other line ends than it commits, whose row it writes with the worktree's, at the first try and the next, and not one that holds another change beside the row (#2037 S19)", async () => {
    git(made.repo, "config", "core.autocrlf", "true");
    writeFileSync(record, answered(questions, [1, "No"]));
    const turned = questions.replaceAll("\n", "\r\n");
    writeFileSync(file, turned);
    for (const now of [NOW, NOW + 24 * 3600 * 1000]) {
      expect(await logged(() => writeFrameAnswers(made.repo, place, now))).toEqual({ result: true, lines: [] });
      expect(readFileSync(file, "utf8")).toBe(turned.replace("| open |\r\n| L2", `| answered ${dayOf(NOW)} by the person: **No** |\r\n| L2`));
    }
    writeFileSync(file, `${turned}A line of a person's.\r\n`);
    expect(await logged(() => writeFrameAnswers(made.repo, place, NOW))).toEqual({ result: false, lines: [] });
    git(made.repo, "config", "--unset", "core.autocrlf");
    git(made.repo, "checkout", "--quiet", "--", file);
  });

  it("leaves the file as it stood and names the work item and why where it cannot write the row, and never throws (S6)", async () => {
    writeFileSync(record, answered(questions, [1, "No"]));
    const edited = questions.replaceAll("Is it the same?", "Is it a copy?");
    writeFileSync(file, edited);
    const byHand = await logged(() => writeFrameAnswers(made.repo, place, NOW));
    expect(byHand).toEqual({ result: false, lines: ["work item 1-b: the row of a framer's answer was not written: no open row of questions.md asks question 1 as the batch asked it"] });
    expect(readFileSync(file, "utf8")).toBe(edited);
    // A table the batch's reading refuses.
    const refusing = questions.replaceAll("| open |", "| open | extra |");
    writeFileSync(file, refusing);
    const refused = await logged(() => writeFrameAnswers(made.repo, place, NOW));
    expect(refused.result).toBe(false);
    expect(refused.lines).toHaveLength(1);
    expect(refused.lines[0]).toContain("work item 1-b: the row of a framer's answer was not written: line 5 holds 8 cells");
    expect(readFileSync(file, "utf8")).toBe(refusing);
    // No file at all, and a link at its path.
    git(made.repo, "rm", "--quiet", "-f", file);
    git(made.repo, "commit", "--quiet", "-m", "drop the questions");
    const missing = await logged(() => writeFrameAnswers(made.repo, place, NOW));
    expect([missing.result, missing.lines]).toEqual([false, ["work item 1-b: the row of a framer's answer was not written: the frame holds no questions.md"]]);
    const target = join(made.base, "elsewhere.md");
    writeFileSync(target, questions);
    mkdirSync(join(place, "frame"), { recursive: true });
    symlinkSync(target, file);
    const linked = await logged(() => writeFrameAnswers(made.repo, place, NOW));
    expect([linked.result, linked.lines.length, readFileSync(target, "utf8")]).toEqual([false, 1, questions]);
  });

  it("writes the row onto the worktree's file and says not to carry it where HEAD holds no such file", async () => {
    // The case before committed the file's removal, and left a link at its path.
    rmSync(file);
    writeFileSync(file, questions);
    writeFileSync(record, answered(questions, [1, "No"]));
    expect(await logged(() => writeFrameAnswers(made.repo, place, NOW))).toEqual({ result: false, lines: [] });
    expect(statuses(readFileSync(file, "utf8"))).toEqual([`answered ${dayOf(NOW)} by the person: **No**`, "open"]);
  });
});
