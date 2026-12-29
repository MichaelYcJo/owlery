// layer: process
// The stage of the pass on a failure of a check, called with no daemon on a
// repository (`src/daemon/gate-failure-stages.ts`, Scope item 5 of #147):
// the prompt `failureStage` hands the crafter, with the failure record
// written back as committed where the worktree holds it otherwise, and the
// close `recordFailure` commits under the record, with the pass's subject and
// its session's trailer, or refuses with nothing committed, a closing memo
// that does not read among the refusals (#1626). What the prompt
// and the reading of an answer say from values stands in
// `gate-failure-pass.test.ts`. Each case builds a repository of its own and
// starts no daemon.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { Lists } from "../src/daemon/build-stages";
import { failurePassSubject } from "../src/daemon/chain/record-names";
import { ChainStop } from "../src/daemon/chain/says";
import type { ChainBase } from "../src/daemon/chain/standing";
import type { FailureStanding, Standing } from "../src/daemon/chain/step";
import { failureRecordText, readFailureRecord, withFailureClose } from "../src/daemon/gate-failure-record";
import { type FailedRunText, failureCommitted, failureStage, recordFailure } from "../src/daemon/gate-failure-stages";
import { MEMO_HOLDS, commitRecords } from "../src/daemon/stage-commit";
import { type Cleanups, DIRECTORY, NAME, TRAILER, commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { MEMO, OLD_FORM_MEMO, OLD_FORM_SAYS, OLD_FORM_STOPS, READING_MEMO, memoOf, memoSaid } from "./chain-roles";
import { git, temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const RECORD = `${DIRECTORY}/trail/gate-failures/failure-1.md`;
const F = "```";

/** What the failed run left: one failing case in its output, and its notes' line of the failing file. */
const RAN: FailedRunText = { output: " FAIL  test/greet.test.ts > greets with a full stop\n", cut: false, notes: "The broad gate failed in test/greet.test.ts.\n" };

/** A runner of the listing for a stage whose records root names no listing: a call of it fails the case. */
const NO_LISTING: Lists = () => Promise.reject(new Error("the stage ran a listing its records root names none of"));

/** An answer that holds the lines given in one `iadd` block. */
const answered = (...lines: string[]): string => ["The greeting ends with a full stop again.", "", `${F}iadd`, ...lines, F, ""].join("\n");

/**
 * A repository whose branch `work` holds a commit of the work, the commit the
 * broad gate failed alone on, then failure 1's open record of that commit;
 * with the stage's place, the standing the order read at the record's
 * commit, the failure as the standing holds it, the base and the record's
 * text. Where `memo` is given, the commit the gate failed on holds it as the
 * work item's closing memo.
 */
function failed(memo?: string) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const worktree = made.repo;
  const base = head(worktree);
  git(worktree, "checkout", "--quiet", "-b", "work");
  write(worktree, "src/greet.ts", 'export const greeting = "Hello";\n');
  if (memo !== undefined) write(worktree, MEMO, memo);
  const failedOn = commitAll(worktree, "feat: greet");
  const committed = failureRecordText({ workItem: NAME, number: 1, check: "broad gate", head: failedOn, exit: 1 });
  write(worktree, RECORD, committed);
  const recorded = commitAll(worktree, "chore: record failure 1 of a check");
  const place = { worktree, branch: "work", directory: join(worktree, DIRECTORY) };
  const standing: Standing = {
    ...{ rounds: [], openQuestion: false, unruledQuestions: [], reversals: [], head: recorded, base: "main", baseHead: base, partHead: base, changed: [], resolved: [], recordsOnly: [], count: null, directory: DIRECTORY, checks: [{ name: "broad gate", command: { config: "Broad gate" } }], beyond: [], gateCommit: null, sinceGate: [], droppedSinceGate: [], testRunner: null, testRunnerUnread: null, inspected: null, gateInputUnread: null },
    ...{ verdicts: [], clearedCommit: null, verdictCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: null, implementation: null, phases: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], shoulds: [], weighings: [], atThird: [], unruled: false, carried: [], built: false, comments: null, batchesAfter: [], failuresAfter: [] },
    failures: [],
  };
  const failure: FailureStanding = { number: 1, check: "broad gate", head: failedOn, exit: 1, path: RECORD, close: null, holds: true, passedSince: false };
  const baseAt: ChainBase = { named: "main", commit: base, reads: base, branch: null };
  return { worktree, place, standing: { ...standing, failures: [failure] }, failure, base: baseAt, committed, failedOn, recorded };
}

/** The crafter's fix of the case: a commit of the greeting with its full stop. */
function fix(worktree: string): string {
  write(worktree, "src/greet.ts", 'export const greeting = "Hello.";\n');
  return commitAll(worktree, "fix: end the greeting with a full stop");
}

describe("the stage of the pass on a failure of a check", () => {
  it("hands the crafter the record as the order's head commits it and the run's text, and writes the record back first where the worktree or its index holds it otherwise, which the prompt then says (S1 of #147)", async () => {
    const { worktree, place, standing, failure, base, committed } = failed();
    const first = await failureStage(place, standing, failure, RAN, base, NO_LISTING);
    expect(first.committed).toBe(committed);
    // A commit that holds no record gives an empty text.
    expect(await failureCommitted(place, { head: failure.head }, failure)).toBe("");
    expect(first.prompt.shown).toContain(`- The failure record: \`${RECORD}\``);
    expect(first.prompt.shown).not.toContain("wrote it back");
    expect(first.prompt.diff).toContain(RAN.output);
    // A close block a pass appended by hand, which the index holds too, as a cut between a record's `git add` and its commit leaves it.
    writeFileSync(join(worktree, RECORD), `${committed}\n${F}iadd\nverdict: rejected\nanswer: Appended by hand.\n${F}\n`);
    git(worktree, "add", "--", RECORD);
    const again = await failureStage(place, standing, failure, RAN, base, NO_LISTING, "the pass on failure 1 handed back no close block");
    expect(again.prompt.shown).toContain("\n- The worktree did not hold the failure record as the branch commits it, so Owlery wrote it back before the pass");
    expect(again.prompt.shown).toContain("\n- The chain's last pass stopped: the pass on failure 1 handed back no close block.");
    expect(readFileSync(join(worktree, RECORD), "utf8")).toBe(committed);
    expect(status(worktree)).toEqual([]);
    // A record the worktree lost, one it holds otherwise with nothing staged, and one only its index holds otherwise, are each written back.
    const writtenBack = async (): Promise<void> => {
      expect((await failureStage(place, standing, failure, RAN, base, NO_LISTING)).prompt.shown).toContain("so Owlery wrote it back before the pass");
      expect(readFileSync(join(worktree, RECORD), "utf8")).toBe(committed);
      expect(status(worktree)).toEqual([]);
    };
    rmSync(join(worktree, RECORD));
    await writtenBack();
    writeFileSync(join(worktree, RECORD), committed.replace("exit: 1", "exit: 2"));
    await writtenBack();
    writeFileSync(join(worktree, RECORD), committed.replace("exit: 1", "exit: 2"));
    git(worktree, "add", "--", RECORD);
    writeFileSync(join(worktree, RECORD), committed);
    await writtenBack();
    // A path an earlier stage left uncommitted is a draft, and the person's words in the record of decisions are none.
    write(worktree, "src/draft.ts", "export {};\n");
    write(worktree, `${DIRECTORY}/decisions.md`, "# Decisions\n");
    const drafted = (await failureStage(place, standing, failure, RAN, base, NO_LISTING)).prompt.shown;
    expect(drafted).toContain("\nThese paths held a change no commit holds before this stage began. An earlier stage may have left them, and so may the person, and no party has read them. Read each. Keep the change where it belongs to this stage's work, and undo it where it is plainly an earlier stage's draft you do not keep. Leave any other as it stands: undo no change and delete no file you cannot tell is an earlier stage's, and name each you left in your final message. Owlery commits no record of this stage while one outside the work item's directory is left, and the chain then stops on it for the person.\n- `src/draft.ts`\n\n");
    expect(drafted).not.toContain(`\n- \`${DIRECTORY}/decisions.md\``);
  });

  it("commits the record with the `fixed` close the answer hands back under its block, with the pass's subject, the routing's trailer and the session's, and gives the close (S1 and S6 of #147, H2 and H3)", async () => {
    const { worktree, place, standing, failure, committed } = failed();
    const fixed = fix(worktree);
    const answer = answered(`verdict: fixed ${fixed}`, "case: greets with a full stop");
    // The records of the work item's directory the pass corrected and left, as its definition gives it to, are committed with its close (round 4 of #147).
    write(worktree, MEMO, READING_MEMO);
    const { close } = await recordFailure(place, standing, failure, { committed, answer, ran: RAN, builtBy: "fake-1" });
    const taken = { verdict: "fixed", commit: fixed, cases: ["greets with a full stop"], answer: null };
    expect(close).toEqual(taken);
    expect(commitsAfterMain(worktree).at(-1)).toEqual({ subject: failurePassSubject(1), body: `${TRAILER}\nAICD-Built-By: fake-1`, paths: [`${DIRECTORY}/gaps.md`, RECORD] });
    expect(git(worktree, "show", `HEAD:${RECORD}`)).toBe(withFailureClose(committed, close));
    expect(readFailureRecord(git(worktree, "show", `HEAD:${RECORD}`)).close).toEqual(taken);
    expect(status(worktree)).toEqual([]);
  });

  it("commits with the failure record's close the shot of the work item's `screenshots/` folder the pass took again, and no other file of the folder's sibling paths (#1281)", async () => {
    const { worktree, place, standing, failure, committed } = failed();
    const fixed = fix(worktree);
    write(worktree, `${DIRECTORY}/screenshots/view-dark.png`, "a shot taken again\n");
    write(worktree, `${DIRECTORY}/screenshots-draft/view.png`, "not a shot\n");
    await recordFailure(place, standing, failure, { committed, answer: answered(`verdict: fixed ${fixed}`, "case: greets with a full stop"), ran: RAN, builtBy: "fake-1" });
    expect(commitsAfterMain(worktree).at(-1)?.paths).toEqual([`${DIRECTORY}/screenshots/view-dark.png`, RECORD]);
    expect(status(worktree)).toEqual([`?? ${DIRECTORY}/screenshots-draft/view.png`]);
  });

  it("commits with a pass's record the records the crafter's definition gives a pass to write that no commit holds, `gaps.md`, `changelog.md`, the frame's files and the shots of `screenshots/`, and no other path of the work item's directory nor any outside it, where the stage gives `corrected` (round 4 and round 5 of #147)", async () => {
    const { worktree, place } = failed();
    for (const record of ["gaps.md", "changelog.md", "frame/plan.md", "frame/keep-1.txt", "screenshots/view-dark.png", "routing.md", "issue.md", "inspection.md", "trail/gate.md", "trail/rounds/round-1.md", "draft.md"]) write(worktree, `${DIRECTORY}/${record}`, "# A record\n");
    write(worktree, "src/outside.ts", "export {};\n");
    await commitRecords(place, [join(worktree, RECORD)], "chore: a record", { corrected: true });
    expect(commitsAfterMain(worktree).at(-1)?.paths).toEqual(["changelog.md", "frame/keep-1.txt", "frame/plan.md", "gaps.md", "screenshots/view-dark.png"].map((record) => `${DIRECTORY}/${record}`));
    // The records no pass writes, and any other path of the directory, stay uncommitted for the next crafter stage, which is handed them as a draft.
    expect(status(worktree)).toEqual([...["draft.md", "inspection.md", "issue.md", "routing.md", "trail/gate.md", "trail/rounds/round-1.md"].map((record) => `?? ${DIRECTORY}/${record}`), "?? src/outside.ts"]);
  });

  it("commits a `rejected` close with its answer and the routing's trailer alone where the session named no id a verdict block can name (S6 of #147)", async () => {
    const { worktree, place, standing, failure, committed } = failed();
    const { close } = await recordFailure(place, standing, failure, { committed, answer: answered("verdict: rejected", "answer: The case fails at the base too."), ran: RAN, builtBy: null });
    expect(close).toEqual({ verdict: "rejected", answer: "The case fails at the base too." });
    expect(commitsAfterMain(worktree).at(-1)).toEqual({ subject: failurePassSubject(1), body: TRAILER, paths: [RECORD] });
    // So is a name no verdict block can name, such as a person's session's.
    const named = failed();
    await recordFailure(named.place, named.standing, named.failure, { committed: named.committed, answer: answered("verdict: rejected", "answer: No change answers it."), ran: RAN, builtBy: "the session" });
    expect(commitsAfterMain(named.worktree).at(-1)?.body).toBe(TRAILER);
  });

  it("commits a `fixed` close where the failure's `head:` names a commit the repository no longer holds, which holds no commit of the fix (S6 of #147)", async () => {
    const { worktree, place, standing, failure, committed } = failed();
    const fixed = fix(worktree);
    const { close } = await recordFailure(place, standing, { ...failure, head: "f".repeat(40) }, { committed, answer: answered(`verdict: fixed ${fixed}`, "case: greets with a full stop"), ran: RAN, builtBy: null });
    expect(close.verdict).toBe("fixed");
    expect(commitsAfterMain(worktree).at(-1)?.subject).toBe(failurePassSubject(1));
  });

  it("commits nothing where Owlery refuses what the pass left, each with the sentence that names which: a head that left the order's, a change outside the directory, a record edited or gone, an answer it does not take, a `fixed` commit the branch does not hold or the failed commit already held, and a record closed already (S6 and S11 of #147)", async () => {
    const { worktree, place, standing, failure, committed, failedOn, recorded } = failed();
    const fixed = fix(worktree);
    const given = { committed, answer: answered(`verdict: fixed ${fixed}`, "case: greets with a full stop"), ran: RAN, builtBy: "fake-1" };
    const refuses = async (sentence: string, changed: Partial<typeof given> = {}, read: Standing = standing): Promise<void> => {
      const before = head(worktree);
      const refused = recordFailure(place, read, failure, { ...given, ...changed });
      await expect(refused).rejects.toBeInstanceOf(ChainStop);
      await expect(refused).rejects.toThrow(sentence);
      expect(head(worktree)).toBe(before);
    };
    // A head that does not descend from the one the order read, as a pass that rewrote the record's commit leaves it.
    const aside = git(worktree, "commit-tree", "-m", "aside", `${recorded}^{tree}`).trim();
    await refuses(`the worktree's head ${fixed.slice(0, 7)} does not descend from ${aside.slice(0, 7)}, the head the chain read before the pass`, {}, { ...standing, head: aside });
    // A change no commit holds outside the work item's directory.
    write(worktree, "src/loose.ts", "export {};\n");
    await refuses("the worktree holds a change no commit holds outside the work item's directory, at src/loose.ts");
    rmSync(join(worktree, "src/loose.ts"));
    // The record edited, then gone.
    writeFileSync(join(worktree, RECORD), committed.replace("exit: 1", "exit: 2"));
    await refuses(`the failure record at ${RECORD} differs from the committed one at line 9: a pass hands back one close block for its failure, and edits no line of the failure record`);
    rmSync(join(worktree, RECORD));
    await refuses(`the failure record no longer stands at ${RECORD}: a pass hands back one close block for its failure, and edits no line of the failure record`);
    git(worktree, "checkout", "--quiet", "--", RECORD);
    // An answer `failureCloseOf` does not take.
    await refuses("line 5 of its answer names the case `greets in Korean`", { answer: answered(`verdict: fixed ${fixed}`, "case: greets in Korean") });
    // A `fixed` commit the branch does not hold, and one the commit the check failed on already held.
    await refuses(`failure 1 is closed \`fixed ${"e".repeat(40)}\`, and the branch holds no such commit`, { answer: answered(`verdict: fixed ${"e".repeat(40)}`, "case: greets with a full stop") });
    await refuses(`failure 1 is closed \`fixed ${aside}\`, and the branch holds no such commit`, { answer: answered(`verdict: fixed ${aside}`, "case: greets with a full stop") });
    await refuses(`failure 1 is closed \`fixed ${failedOn}\`, and the commit the check failed on already held that commit`, { answer: answered(`verdict: fixed ${failedOn}`, "case: greets with a full stop") });
    // A record whose committed text holds a close already.
    const closed = withFailureClose(committed, { verdict: "rejected", answer: "An earlier pass." });
    writeFileSync(join(worktree, RECORD), closed);
    await refuses(`the failure record at ${RECORD} takes no close block: the failure record already holds a close block`, { committed: closed });
    git(worktree, "checkout", "--quiet", "--", RECORD);
    expect(commitsAfterMain(worktree).at(-1)?.subject).toBe("fix: end the greeting with a full stop");
    expect(status(worktree)).toEqual([]);
  });

  it("writes the record back as committed where its commit does not land, and stops with git's words, that it stands as committed again and that the next pass hands its close back (S11 of #147)", async () => {
    const { worktree, place, standing, failure, committed } = failed();
    const fixed = fix(worktree);
    refuseOnce(worktree, failurePassSubject(1));
    const refused = recordFailure(place, standing, failure, { committed, answer: answered(`verdict: fixed ${fixed}`, "case: greets with a full stop"), ran: RAN, builtBy: "fake-1" });
    await expect(refused).rejects.toThrow(new ChainStop(`${RECORD} was written and not committed: error: the signer refuses; the failure record at ${RECORD} stands as committed again, and the pass hands back its close again: in the daemon's chain the next pass does`));
    expect(head(worktree)).toBe(fixed);
    expect(readFileSync(join(worktree, RECORD), "utf8")).toBe(committed);
    expect(status(worktree)).toEqual([]);
  });

  it("names in the pass's prompt why the work item's closing memo would stop its record commit, commits nothing while the memo does not read, and commits the close with the memo once it reads (#1626 A2, A3 and A5)", async () => {
    const { worktree, place, standing, failure, base, committed } = failed();
    const fixed = fix(worktree);
    write(worktree, MEMO, OLD_FORM_MEMO);
    expect((await failureStage(place, standing, failure, RAN, base, NO_LISTING)).prompt.shown).toContain(memoSaid(OLD_FORM_SAYS));
    const given = { committed, answer: answered(`verdict: fixed ${fixed}`, "case: greets with a full stop"), ran: RAN, builtBy: "fake-1" };
    await expect(recordFailure(place, standing, failure, given)).rejects.toThrow(new ChainStop(`${OLD_FORM_STOPS}; the failure record at ${RECORD} stands as committed again, and the pass hands back its close again: in the daemon's chain the next pass does`));
    expect([head(worktree), readFileSync(join(worktree, RECORD), "utf8"), status(worktree)]).toEqual([fixed, committed, [`?? ${MEMO}`]]);
    write(worktree, MEMO, READING_MEMO);
    expect((await failureStage(place, standing, failure, RAN, base, NO_LISTING)).prompt.shown).not.toContain("Owlery would not commit this stage's record");
    await recordFailure(place, standing, failure, given);
    expect(commitsAfterMain(worktree).at(-1)?.paths).toEqual([MEMO, RECORD]);
  });

  it("commits nothing of the pass where the closing memo holds a row the pass closed in free text, names the row in the next pass's prompt, and holds no row closed so before the pass (S2, S4 and S5 of #1792)", async () => {
    const before = { answerer: "the orchestrator", closure: "seen on screen" };
    const { worktree, place, standing: read, failure, base, committed } = failed(memoOf({ answerer: "the orchestrator" }, { answerer: "before the inspection" }));
    // A commit after the one the check failed on, and before the pass, closes row 1.
    write(worktree, MEMO, memoOf(before, { answerer: "before the inspection" }));
    git(worktree, "commit", "--quiet", "-m", "docs: close a row in free text", "--", MEMO);
    const standing: Standing = { ...read, head: head(worktree) };
    const fixed = fix(worktree);
    const given = { committed, answer: answered(`verdict: fixed ${fixed}`, "case: greets with a full stop"), ran: RAN, builtBy: "fake-1" };
    write(worktree, MEMO, memoOf(before, { answerer: "before the inspection", closure: "seen on screen" }));
    const row = "holds a row out of its form: row 2 at line 13 was closed since the stage started, and its `closure:` line opens with neither opening of a closed row. In that form";
    await expect(recordFailure(place, standing, failure, given)).rejects.toThrow(row);
    expect(head(worktree)).toBe(fixed);
    expect((await failureStage(place, standing, failure, RAN, base, NO_LISTING)).prompt.shown).toContain(row);
    write(worktree, MEMO, memoOf(before, { answerer: "before the inspection", closure: `ran \`make\` at \`${fixed}\`: it passed` }));
    await recordFailure(place, standing, failure, given);
    expect(commitsAfterMain(worktree).at(-1)?.paths).toEqual([MEMO, RECORD]);
  });

  it("stops the next pass on the same failure, read at the head an earlier pass's commit that removed the memo left, and names the removal in that pass's prompt, from the commit the check failed on (#1626 A4, A5)", async () => {
    const { worktree, place, standing, failure, base, committed, failedOn } = failed(READING_MEMO);
    const fixed = fix(worktree);
    git(worktree, "rm", "--quiet", "--", MEMO);
    git(worktree, "commit", "--quiet", "-m", "chore: drop the closing memo");
    const dropped = head(worktree);
    const next: Standing = { ...standing, head: dropped };
    const removed = `the closing memo ${MEMO} was removed: the branch held it at ${failedOn.slice(0, 7)}, and the worktree holds none; a row of the memo is closed by its \`state:\` line, never by removing the memo`;
    expect((await failureStage(place, next, failure, RAN, base, NO_LISTING)).prompt.shown).toContain(memoSaid(removed));
    const given = { committed, answer: answered(`verdict: fixed ${fixed}`, "case: greets with a full stop"), ran: RAN, builtBy: "fake-1" };
    await expect(recordFailure(place, next, failure, given)).rejects.toThrow(new ChainStop(`${removed}. ${MEMO_HOLDS}; the failure record at ${RECORD} stands as committed again, and the pass hands back its close again: in the daemon's chain the next pass does`));
    expect([head(worktree), status(worktree)]).toEqual([dropped, []]);
  });
});
