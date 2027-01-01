// layer: logic
// The pass on a failure of a check, read from values
// (`src/daemon/gate-failure-stages.ts`, Scope item 5 of #147): the prompt a
// crafter is handed for one failure record, with what the failed run printed
// and the notes it left after what a window shows, the close its answer
// hands back, read against that same text, each refusal of an answer with
// the line it names, and the round the pass is entered under. What the
// stage reads and commits in a repository stands in
// `gate-failure-stages.test.ts`, and the round's prompt that names the
// record in `chain-prompts.test.ts`.
import { describe, expect, it } from "vitest";
import { addedSentencesLine } from "../src/daemon/chain/added-sentences";
import { type HeavyRuns, TAKES_NO_UNMERGED_WORK, promptText } from "../src/daemon/chain/prompts";
import { ChainStop } from "../src/daemon/chain/says";
import { FAILURE_PASS_RULE, type FailedRunText, failureCloseOf, failurePassRound, failurePassSays, failurePrompt, keptRunOf } from "../src/daemon/gate-failure-stages";
import { DIRECTORY, NAME } from "./chain-work-item";

const HEAD = "c".repeat(40);
const FIX = "d".repeat(40);
const WORKTREE = "/repos/owlery-wt-2";
const F = "```";
const RECORD = `${DIRECTORY}/trail/gate-failures/failure-2.md`;

/** Failure 2 of the work item: the broad gate at `HEAD`, exited with code 1. */
const FAILURE = { number: 2, check: "broad gate", head: HEAD, exit: 1, path: RECORD };

/** What a failed run of the broad gate left: two failing cases in its output, one of them in a fence of its own, and its notes' line of the failing file. */
const RAN: FailedRunText = {
  output: " FAIL  test/greet.test.ts > greets with a full stop\n ```\n FAIL  test/greet.test.ts > greets by name\nTests  2 failed | 40 passed\n",
  cut: false,
  notes: "The broad gate failed in test/greet.test.ts.\n",
};

const NO_RUNS: HeavyRuns = { directory: DIRECTORY, since: { commit: HEAD, stage: null }, runs: [], unread: [], tests: null, fast: null };

/** An answer that holds the lines given in one `aicd` block, with prose around it. */
const answered = (...lines: string[]): string => ["The greeting ends with a full stop again.", "", `${F}aicd`, ...lines, F, ""].join("\n");

/** The sentence a refused answer stops the pass with. */
const refusing = (answer: string, ran: FailedRunText = RAN): string => {
  try {
    failureCloseOf(answer, FAILURE, ran);
  } catch (error) {
    expect(error).toBeInstanceOf(ChainStop);
    return (error as Error).message;
  }
  throw new Error("the answer was taken");
};

describe("the pass on a failure of a check", () => {
  it("gives the crafter the failure record, the check, the commit it failed on and its code, the record of decisions, the form of its one close block and what each verdict leads to, and the heavy runs; and what the run printed and its notes after what a window shows, each in a fence no line of it closes (S1 of #147, H3)", () => {
    const prompt = failurePrompt({ failure: FAILURE, worktree: WORKTREE, directory: DIRECTORY, ran: RAN, drafts: [], runs: NO_RUNS });
    const lines = prompt.shown.split("\n");
    expect(lines.slice(0, 7)).toEqual([
      `The fix pass of failure 2 of a check of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The failure record: \`${RECORD}\``,
      `- The check: \`broad gate\`, which failed alone on \`${HEAD}\`, its command exiting with code 1`,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      "",
      "The check's command exited by itself with that code, with the machine not over its load or in a run alone, so neither the load nor a stop is why. It ran in the work item's worktree, on that commit and with the files there that git ignores, such as an installed package or a build's output. No commit holds such a file and no diff shows it, so where nothing in the tree explains the failure, read whether one of them does before you change the tree. What the run printed and the notes it left follow this prompt. Neither stands in any commit, and either can hold a secret of the person's environment: write no more of them into a file you commit than a case's name.",
    ]);
    expect(lines[8]).toBe(
      `Make each fix in that worktree, and commit it yourself there with \`git -C '${WORKTREE}'\`. ${TAKES_NO_UNMERGED_WORK} Run the typecheck contract rule 2 owes: where the checker takes files, over the files each commit changes, before that commit, and where it reads a project, once before you hand back your answer, over each project a file you changed belongs to. Fix what it finds in this pass. Then hand back, in your final message, one close block for the failure, in this form:`,
    );
    expect(lines.slice(9, 16)).toEqual(["", `${F}aicd`, "verdict: <`fixed <commit>` or `rejected`>", "case: <a failing case, as the run printed it>", "answer: <what the pass did, or why it made no change, on one line>", F, ""]);
    expect(lines[16]).toContain("Where a later run of the check fails alone and what it printed holds one of those texts, the chain stops for the person");
    expect(lines[16]).toContain("why no change of the work answers the failure, such as a case that fails at the base too, or a file git ignores that is the cause and that no commit can mend, which the line then names: the check then runs again");
    expect(lines[16]).toContain("Owlery refuses a `deferred` close, a `fixed` close with no `case:` line, and a `case:` line that neither text holds.");
    expect(lines.slice(17, 20)).toEqual(["", "Edit no line of the failure record and commit none of it: Owlery writes your close block under the record's block and commits it after the pass, with each other record of the work item's directory you corrected and each shot of its `screenshots/` folder you took again, left uncommitted, and a review round then reads your fix against the failure.", ""]);
    expect(lines.slice(20)).toEqual([addedSentencesLine(null), "", `Heavy runs since \`${HEAD.slice(0, 8)}\`, where the branch left its base:`, "- `Check inputs` of `agentory/config.json` names the input of no heavy command.", "", "No command lists the test files that read given paths: `Tests reading paths` of `agentory/config.json` names none.", "", "`agentory/config.json` names no command under `Fast checks`.", ""]);
    // The run's text is the agent's, after what a window shows, and none of it stands in what the window shows.
    expect(prompt.shown).not.toContain("greets with a full stop");
    expect(prompt.diff).toBe(["What the run printed:", "", `${"`".repeat(4)}text`, RAN.output.slice(0, -1), "`".repeat(4), "", "The notes the run left:", "", `${F}text`, "The broad gate failed in test/greet.test.ts.", F, ""].join("\n"));
    expect(promptText(prompt)).toBe(`${prompt.shown}\n${prompt.diff}`);
  });

  it("says where the run printed more than it kept and where it left no notes, names the drafts an earlier stage left, the sentence the last pass stopped with, and that the stage wrote the record back, each where it is given (S1, S11 of #147)", () => {
    const given = { failure: FAILURE, worktree: WORKTREE, directory: DIRECTORY, ran: { output: "FAIL greets\n", cut: true, notes: null }, drafts: ["src/greet.ts"], runs: NO_RUNS };
    expect(failurePrompt(given).diff).toBe(["What the run printed, its last 12 characters: the command printed more before them.", "", `${F}text`, "FAIL greets", F, "", "The run left no notes."].join("\n"));
    const shown = failurePrompt({ ...given, stopped: "the pass on failure 2 handed back no close block", rewritten: true }).shown;
    expect(shown).toContain(
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\`\n- The chain's last pass stopped: the pass on failure 2 handed back no close block. Read why before you hand back your answer.\n- The worktree did not hold the failure record as the branch commits it, so Owlery wrote it back before the pass: any close block the worktree's text held was never committed, and you hand back one for the failure.\n\n`,
    );
    expect(shown).toContain(`\nThese paths held a change no commit holds before this stage began. An earlier stage may have left them, and so may the person, and no party has read them. Read each. Keep the change where it belongs to this stage's work, and undo it where it is plainly an earlier stage's draft you do not keep. Leave any other as it stands: undo no change and delete no file you cannot tell is an earlier stage's, and name each you left in your final message. Owlery commits no record of this stage while one outside the work item's directory is left, and the chain then stops on it for the person.\n- \`src/greet.ts\`\n\n${addedSentencesLine(null)}\n\nHeavy runs since`);
    expect(failurePrompt(given).shown).not.toMatch(/last pass stopped|wrote it back/u);
    // What Owlery's reads of the files git ignores came to stands where the prompt says that one of them can be why.
    const ignored = "While a stage whose session may write ran, files git ignores changed: in `node_modules/`, `node_modules/dep/index.js` changed.";
    expect(failurePrompt({ ...given, ran: { ...given.ran, ignored } }).shown).toContain(` read whether one of them does before you change the tree. ${ignored} What the run printed and the notes it left follow this prompt.`);
  });

  it("takes a `fixed` close whose cases what the run printed or its notes hold as written, in the answer's order with its answer, and a `rejected` close with its answer (S6 of #147)", () => {
    expect(failureCloseOf(answered(`verdict: fixed ${FIX}`, "case: test/greet.test.ts > greets by name", "case: The broad gate failed in test/greet.test.ts."), FAILURE, RAN)).toEqual({ verdict: "fixed", commit: FIX, cases: ["test/greet.test.ts > greets by name", "The broad gate failed in test/greet.test.ts."], answer: null });
    expect(failureCloseOf(answered(`verdict: fixed ${FIX.slice(0, 7)}`, "case: greets with a full stop", "answer: The greeting ends with a full stop."), FAILURE, RAN)).toEqual({ verdict: "fixed", commit: FIX.slice(0, 7), cases: ["greets with a full stop"], answer: "The greeting ends with a full stop." });
    expect(failureCloseOf(answered("verdict: rejected", "answer: The case fails at the base too."), FAILURE, { ...RAN, notes: null })).toEqual({ verdict: "rejected", answer: "The case fails at the base too." });
    // A block of another kind, such as a question, is no close.
    expect(failureCloseOf(`${answered("asks: Should the greeting greet by name?", "grounds: The case asks for it.")}\n${answered("verdict: rejected", "answer: A question stands.")}`, FAILURE, RAN).verdict).toBe("rejected");
  });

  it("takes the close block that follows a fence in a list item, and no block that a list item's fence holds (#147's run on the real path)", () => {
    // The shape of the answer the real path's pass handed back: a list whose item holds a fenced command, then the close.
    const listed = ["What changed:", "", "- The greeting ends with a full stop.", "  - The run of the case:", `    ${F}`, "    pnpm test", `    ${F}`, "    It passes.", "", ""].join("\n");
    expect(failureCloseOf(`${listed}${answered(`verdict: fixed ${FIX}`, "case: greets with a full stop")}`, FAILURE, RAN)).toEqual({ verdict: "fixed", commit: FIX, cases: ["greets with a full stop"], answer: null });
    // A longer fence in a list item that quotes a close block holds it as text, so the answer's own close after it is the one close.
    const quoted = ["- A close looks like this:", `  ${F}\``, `  ${F}aicd`, "  verdict: rejected", "  answer: quoted.", `  ${F}`, `  ${F}\``, "", ""].join("\n");
    expect(failureCloseOf(`${quoted}${answered(`verdict: fixed ${FIX}`, "case: greets with a full stop")}`, FAILURE, RAN)).toEqual({ verdict: "fixed", commit: FIX, cases: ["greets with a full stop"], answer: null });
  });

  it("refuses an answer with no close block, with a second one, with a `deferred` close, with a `fixed` close and no case, and with a case neither text holds, each with the sentence that names the line (S6 and S11 of #147)", () => {
    expect(refusing("The fix is committed.")).toBe(`the pass on failure 2 handed back no close block: ${FAILURE_PASS_RULE}`);
    expect(refusing(`${answered(`verdict: fixed ${FIX}`, "case: greets by name")}\n${answered("verdict: rejected", "answer: No.")}`)).toBe(`its answer holds a second close block, at line 10: ${FAILURE_PASS_RULE}`);
    expect(refusing(answered("verdict: deferred #12"))).toMatch(/^the reader refuses line 4 of its answer's close: /u);
    expect(refusing(answered(`verdict: fixed ${FIX}`, "answer: Fixed."))).toMatch(/^the reader refuses line 3 of its answer's close: the close block reads `fixed` and holds no `case:` line/u);
    expect(refusing(answered(`verdict: fixed ${FIX}`, "case: greets by name", "case: greets in Korean"))).toBe("line 6 of its answer names the case `greets in Korean`, which neither what the failed run printed nor the notes it left hold: a `case:` line names a failing case as the run printed it");
    // A case its notes alone held is refused where the run left no notes.
    expect(refusing(answered(`verdict: fixed ${FIX}`, "case: The broad gate failed in test/greet.test.ts."), { ...RAN, notes: null })).toMatch(/^line 5 of its answer names the case /u);
  });

  it("reads what the daemon kept of a failed run only for the record it names, by number, check and head, and only where it holds a run's text (S7 of #147)", () => {
    const failure = { number: 2, check: "broad gate", head: "a".repeat(40) };
    const kept = { ...failure, output: "FAIL greets", cut: true, notes: null };
    expect(keptRunOf(kept, failure)).toEqual({ output: "FAIL greets", cut: true, notes: null });
    expect(keptRunOf({ ...kept, notes: "The gate failed." }, failure)).toEqual({ output: "FAIL greets", cut: true, notes: "The gate failed." });
    expect(keptRunOf({ ...kept, ignored: "None changed." }, failure)?.ignored).toBe("None changed.");
    for (const other of [{ number: 1 }, { check: "lint" }, { head: "b".repeat(40) }, { output: undefined }, { output: 3 }, { cut: "no" }, { notes: undefined }, { notes: 4 }]) expect(keptRunOf({ ...kept, ...other }, failure), JSON.stringify(other)).toBeNull();
    for (const none of [undefined, null, "kept", 2]) expect(keptRunOf(none, failure), String(none)).toBeNull();
  });

  it("is entered under the newest round's number, or 0 where no round record stands, and the chain's sentence while it runs names the failure and its check (H3 and S1 of #147)", () => {
    expect(failurePassRound({ rounds: [] })).toBe(0);
    expect(failurePassRound({ rounds: [{ round: 2 }, { round: 3 }] as never })).toBe(3);
    expect([failurePassSays({ number: 2, check: "broad gate" }), failurePassSays({ number: 3, check: "lint" })]).toEqual(["The fix pass of failure 2 of the broad gate is running.", "The fix pass of failure 3 of the check lint is running."]);
  });
});
