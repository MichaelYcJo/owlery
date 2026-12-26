// layer: logic
import { describe, expect, it } from "vitest";
import { ahead, chainList, commitLines, fileLines, GATE_OUTPUT_SHOWS, gateLine, headlessKey, headlessLines, lineCounts, promptKey, RUN_SETUP_SAYS, setupSection, TAKEN_READY_SAYS, UNAPPROVED_SAYS, viewFacts, withHeadless, withoutHeadless } from "../src/renderer/view/facts";
import { litBy } from "../src/renderer/view/inspection";
import { setupMark, workItemEntries } from "../src/renderer/view/line";
import { GATE_HEAD } from "../src/renderer/view/stages";
import { BROAD_GATE, type Chain, type ChainStage, type GateRun, type Inspection } from "../src/shared/protocol-chain";
import { ROUTE_OPTIONS } from "../src/shared/protocol-route";
import type { HeadlessInfo } from "../src/shared/protocol-sessions";
import type { CommitMark, WorkItem } from "../src/shared/protocol-work-item";
import { commit, headless, HOUR, KINDS, LOGIN, MINUTE, NOW, RUNNING_SETUP, SEARCH, session } from "./view-fixtures";

describe("withHeadless", () => {
  it("adds a headless session the window did not hold, after the others", () => {
    expect(withHeadless([headless(1)], headless(2))).toEqual([headless(1), headless(2)]);
  });

  it("replaces the session the window holds under the same id, in its place", () => {
    const grown = headless(1, { answer: "src/login" });
    expect(withHeadless([headless(1), headless(2)], grown)).toEqual([grown, headless(2)]);
  });
});

describe("withoutHeadless", () => {
  it("takes the session of the id out of the sessions the window holds, and leaves the others in their order", () => {
    expect(withoutHeadless([headless(1), headless(2), headless(3)], 2)).toEqual([headless(1), headless(3)]);
  });

  it("leaves the sessions as they are where the window holds none of the id", () => {
    expect(withoutHeadless([headless(1), headless(3)], 2)).toEqual([headless(1), headless(3)]);
  });
});

describe("headlessLines", () => {
  it("says each session's name, its prompt apart, its state and its answer with the line breaks kept, the most recent first", () => {
    const sessions = [headless(1, { state: "finished", answer: "src/login/form.ts\nsrc/login/submit.ts" }), headless(2, { prompt: "And the tests?", answer: "test/" })];
    expect(headlessLines(sessions, LOGIN)).toEqual([
      { id: 2, name: "Proofer, round", prompt: "And the tests?", promptKey: "2 1234", opened: false, state: "working", mark: "working", words: "working", text: "test/", errorOutput: "", stop: true },
      { id: 1, name: "Proofer, round", prompt: "Which file holds the login form?", promptKey: "1 1234", opened: false, state: "finished", mark: "finished", words: "finished", text: "src/login/form.ts\nsrc/login/submit.ts", errorOutput: "", stop: false },
    ]);
  });

  it("shows a failed session's error in place of its answer", () => {
    const failed = headless(3, { state: "failed", answer: "src/lo", error: "the session exited with code 1 and gave no result" });
    expect(headlessLines([failed], LOGIN)).toEqual([{ id: 3, name: "Proofer, round", prompt: "Which file holds the login form?", promptKey: "3 1234", opened: false, state: "failed", mark: "failed", words: "failed", text: "the session exited with code 1 and gave no result", errorOutput: "", stop: false }]);
  });

  it("gives a failed session's error output after its error, with its line breaks kept, and none of a session that did not fail", () => {
    const failed = headless(3, { state: "failed", error: "the session exited with code 1 and gave no result", errorOutput: "warning: no config\nerror: unknown option '--no-such-option'\n" });
    const finished = headless(4, { state: "finished", answer: "src/login", errorOutput: "warning: no config\n" });
    expect(headlessLines([failed, finished], LOGIN).map(({ id, errorOutput }) => ({ id, errorOutput }))).toEqual([
      { id: 4, errorOutput: "" },
      { id: 3, errorOutput: "warning: no config\nerror: unknown option '--no-such-option'\n" },
    ]);
  });

  it("says Queued on the line of a session that waits for the machine, and offers Stop on it (scenario 4)", () => {
    expect(headlessLines([headless(1, { state: "queued", queuedAt: 1234 })], LOGIN)).toEqual([{ id: 1, name: "Proofer, round", prompt: "Which file holds the login form?", promptKey: "1 1234", opened: false, state: "queued", mark: "no-agent", words: "Queued", text: "", errorOutput: "", stop: true }]);
  });

  it("offers Stop on the line of a session that is working, and on no line of one that ended", () => {
    const sessions = [headless(1), headless(2, { state: "finished" }), headless(3, { state: "failed", error: "the session reached its time limit and was stopped", stopped: "limit" })];
    expect(headlessLines(sessions, LOGIN).map(({ id, stop }) => ({ id, stop }))).toEqual([
      { id: 3, stop: false },
      { id: 2, stop: false },
      { id: 1, stop: true },
    ]);
  });

  it("names a session by its stage of the work item's chain and never by its prompt, one no stage of the chain names by its role and stage, and one with no role by the person's own words (A1 to A3 of #2004)", () => {
    const stage: ChainStage = { kind: "round", round: 1, state: "working", failure: null, startedAt: 1000, endedAt: null, headlessId: 3, refusals: 0, gate: null };
    const chained: WorkItem = { ...LOGIN, chain: { state: "running", says: "", stages: [stage], since: 1000 } };
    const sessions = [headless(1, { role: null, prompt: "Read the form\nand say why it fails" }), headless(2), headless(3)];
    expect(headlessLines(sessions, chained).map(({ name }) => name)).toEqual(["Proofer, round 1", "Proofer, round", "Read the form\nand say why it fails"]);
  });

  it("opens the prompt of the session it was asked for alone: through its wait and its start, and not of a session a new daemon gives the same id (A5 of #2004)", () => {
    const waits = headless(1, { state: "queued", startedAt: 1234, queuedAt: 1234 });
    const opened = new Set([promptKey(waits)]);
    const of = (...sessions: HeadlessInfo[]): boolean[] => headlessLines(sessions, LOGIN, opened).map((line) => line.opened);
    expect(of(waits, headless(2))).toEqual([false, true]);
    expect(of(headless(1, { startedAt: 5678, queuedAt: 1234 }))).toEqual([true]);
    expect(of(headless(1, { startedAt: 9999 }))).toEqual([false]);
    expect(chainList([waits], LOGIN, null, opened).lines).toEqual(headlessLines([waits], LOGIN, opened));
  });

  it("gives the lines of the one work item alone", () => {
    const sessions = [headless(1), headless(2, { workItemId: 2 }), headless(3)];
    expect(headlessLines(sessions, LOGIN).map((line) => line.id)).toEqual([3, 1]);
    expect(headlessLines(sessions, SEARCH).map((line) => line.id)).toEqual([2]);
    expect(headlessLines(sessions, { ...LOGIN, id: 3 })).toEqual([]);
  });

  it("gives the lines a key that stays while nothing they show changes and differs where a line or the work item differs, so an inbox that changes nothing leaves them as they are", () => {
    const sessions = [headless(3), headless(5, { state: "finished", answer: "src/login" })];
    const key = (held: readonly HeadlessInfo[], workItem: WorkItem): string => headlessKey(workItem.id, headlessLines(held, workItem));
    const drawn = key(sessions, LOGIN);
    expect(key([...sessions], { ...LOGIN, pinned: true, newCommits: 3 })).toBe(drawn);
    const others = [key([headless(3, { answer: "Reading" }), sessions[1]!], LOGIN), key([headless(3, { state: "failed", error: "stopped" }), sessions[1]!], LOGIN), key(sessions.map((info) => ({ ...info, workItemId: 2 })), SEARCH), headlessKey(LOGIN.id, headlessLines(sessions, LOGIN, new Set([promptKey(sessions[0]!)])))];
    expect(new Set([drawn, ...others]).size).toBe(others.length + 1);
  });
});

describe("the list of the daemon's chain at the view's foot", () => {
  const RUN: GateRun = { command: "pnpm -r run check", exitCode: null, output: false };
  const ROUND: ChainStage = { kind: "round", round: 1, state: "finished", failure: null, startedAt: 1000, endedAt: 2000, headlessId: 3, refusals: 0, gate: null };
  /** A broad gate's stage: at work since 5000, but for the fields given. */
  const gate = (fields: Partial<ChainStage> = {}): ChainStage => ({ kind: "gate", round: 1, state: "working", failure: null, startedAt: 5000, endedAt: null, headlessId: null, refusals: 0, gate: RUN, ...fields });
  const PASSED = gate({ state: "finished", endedAt: 6000, gate: { ...RUN, exitCode: 0, output: true } });
  const FAILED = gate({ state: "failed", failure: "the command exited with code 3", endedAt: 6000, gate: { ...RUN, exitCode: 3, output: true } });
  /** The work item with a chain in that state, which holds those stages, the oldest first. */
  const chained = (state: Chain["state"], ...stages: ChainStage[]): WorkItem => ({ ...LOGIN, chain: { state, says: "", stages, since: 7000 } });

  it("gives no line for a work item no chain ran for, for one a daemon of an earlier build sent with no chain, and for a chain that holds no broad gate", () => {
    const { chain: _chain, ...earlier } = LOGIN;
    expect(LOGIN.chain).toBeNull();
    expect(gateLine(LOGIN, null)).toBeNull();
    expect(gateLine(earlier as WorkItem, null)).toBeNull();
    expect(gateLine(chained("running", ROUND), null)).toBeNull();
    expect(gateLine(chained("stopped"), null)).toBeNull();
    // A stage of another kind holds no run, and a stage a build before the gate stored holds none either.
    expect(gateLine(chained("running", { ...ROUND, kind: "inspection" }), null)).toBeNull();
    expect(gateLine(chained("stopped", gate({ gate: null })), null)).toBeNull();
  });

  it("says the words Broad gate, the command and the state's word of a gate that runs, with Stop and with no button for its output", () => {
    expect(GATE_HEAD).toBe("Broad gate");
    expect(gateLine(chained("running", ROUND, gate()), null)).toEqual({ startedAt: 5000, head: "Broad gate", named: "the broad gate", command: "pnpm -r run check", state: "working", words: "working", text: "", stop: true, output: false, printed: null });
    // A run that names the broad gate's check is the broad gate's, as is one a daemon of an earlier build stored or sent with no check's name (acceptance row 11 of #768).
    expect(gateLine(chained("running", ROUND, gate({ gate: { ...RUN, check: BROAD_GATE } })), null)).toEqual(gateLine(chained("running", ROUND, gate()), null));
  });

  it("names the check of the inspector module a gate's run is of, with its command and Stop while it runs, and with the failure's sentence and Show output once it failed (acceptance row 13 of #768)", () => {
    const LINT: GateRun = { command: "pnpm lint", exitCode: null, output: false, check: "lint" };
    expect(gateLine(chained("running", ROUND, PASSED, gate({ startedAt: 9000, gate: LINT })), null)).toEqual({ startedAt: 9000, head: "lint", named: "the check lint", command: "pnpm lint", state: "working", words: "working", text: "", stop: true, output: false, printed: null });
    const failed = gate({ startedAt: 9000, state: "failed", failure: "the command exited with code 1", endedAt: 9500, gate: { ...LINT, exitCode: 1, output: true } });
    expect(gateLine(chained("stopped", ROUND, PASSED, failed), null)).toEqual({ startedAt: 9000, head: "lint", named: "the check lint", command: "pnpm lint", state: "failed", words: "failed", text: "The command exited with code 1.", stop: false, output: true, printed: null });
    // The broad gate's run after it says Broad gate again.
    expect(gateLine(chained("running", ROUND, failed, gate({ startedAt: 9900 })), null)).toMatchObject({ head: "Broad gate", named: "the broad gate" });
  });

  it("offers the output of a gate that ended where its output is kept, says finished for one that passed, and failed with the stage's failure as a sentence for one that did not", () => {
    expect(GATE_OUTPUT_SHOWS).toBe("Show output");
    expect(gateLine(chained("running", ROUND, PASSED), null)).toEqual({ startedAt: 5000, head: "Broad gate", named: "the broad gate", command: "pnpm -r run check", state: "finished", words: "finished", text: "", stop: false, output: true, printed: null });
    expect(gateLine(chained("stopped", ROUND, FAILED), null)).toEqual({ startedAt: 5000, head: "Broad gate", named: "the broad gate", command: "pnpm -r run check", state: "failed", words: "failed", text: "The command exited with code 3.", stop: false, output: true, printed: null });
    // A command that printed nothing leaves nothing to show, and a failure the daemon gave no text has none.
    expect(gateLine(chained("stopped", gate({ state: "failed", failure: null, endedAt: 6000, gate: { ...RUN, exitCode: 1, output: false } })), null)).toMatchObject({ state: "failed", text: "", output: false });
  });

  it("is the line of the chain's newest gate, wherever it stands among the stages", () => {
    const again = gate({ startedAt: 9000, gate: { ...RUN, command: "pnpm test" } });
    expect(gateLine(chained("running", ROUND, FAILED, again), null)).toMatchObject({ startedAt: 9000, command: "pnpm test", state: "working", stop: true });
    // A character a person cannot see stands as its code, as in a setup's command.
    expect(gateLine(chained("running", ROUND, gate({ gate: { ...RUN, command: "pnpm\u200b test\u202e" } })), null)?.command).toBe("pnpm⟨U+200B⟩ test⟨U+202E⟩");
    // An inspection and a ruling follow the gate that passed, and the line stays the gate's.
    expect(gateLine(chained("running", FAILED, PASSED, { ...ROUND, kind: "inspection", state: "working", endedAt: null }), null)).toMatchObject({ startedAt: 5000, state: "finished", output: true });
    expect(gateLine(chained("stopped", gate({ startedAt: 4000, state: "finished", endedAt: 4500 }), FAILED, ROUND), null)).toMatchObject({ state: "failed", text: "The command exited with code 3." });
  });

  it("holds the gate's line and the lines of the work item's sessions, and is drawn only where it holds a line: not for a work item the daemon lists no session of and whose chain holds no gate's run (design, A work item with no daemon chain shows the inspection's place alone)", () => {
    expect(chainList([], LOGIN, null)).toEqual({ gate: null, lines: [], drawn: false });
    // Another work item's session, and a chain whose stages hold no gate's run, give the list no line.
    expect(chainList([headless(2, { workItemId: 2 })], chained("stopped", ROUND), null)).toEqual({ gate: null, lines: [], drawn: false });
    const failed = chained("stopped", ROUND, FAILED);
    expect(chainList([], failed, null)).toEqual({ gate: gateLine(failed, null), lines: [], drawn: true });
    const sessions = [headless(1), headless(2, { workItemId: 2 }), headless(3, { state: "failed", error: "the session exited with code 1 and gave no result" })];
    expect(chainList(sessions, LOGIN, null)).toEqual({ gate: null, lines: headlessLines(sessions, LOGIN), drawn: true });
  });

  it("draws a gate whose stage says it works in a chain that does not run it as failed, with no Stop: no command of it runs", () => {
    for (const state of ["stopped", "parked", "rested"] as const) expect(gateLine(chained(state, ROUND, gate()), null)).toMatchObject({ state: "failed", words: "failed", text: "", stop: false, output: false });
    // A running chain whose newest stage is another runs no gate either.
    expect(gateLine(chained("running", gate(), { ...ROUND, state: "working", endedAt: null }), null)).toMatchObject({ state: "failed", stop: false });
  });

  it("draws what a read of the output answered under the line of the run it was read of, with a note where the daemon kept the end alone, and under no other run's and no other work item's line", () => {
    const read = { workItemId: 1, startedAt: 5000, text: "FAIL test/view.test.ts\n1 failed\n", cut: false };
    const failed = chained("stopped", ROUND, FAILED);
    expect(gateLine(failed, read)?.printed).toEqual({ text: "FAIL test/view.test.ts\n1 failed\n", note: "" });
    expect(gateLine(failed, { ...read, cut: true })?.printed).toEqual({ text: "FAIL test/view.test.ts\n1 failed\n", note: "Owlery kept the end of the output alone." });
    // The gate ran again since the read, and the output of the earlier run is not the new line's.
    expect(gateLine(chained("running", ROUND, FAILED, gate({ startedAt: 9000 })), read)?.printed).toBeNull();
    expect(gateLine(failed, { ...read, startedAt: 4000 })?.printed).toBeNull();
    expect(gateLine({ ...failed, id: 2 }, read)?.printed).toBeNull();
    // The rest of the line is as without the read.
    expect({ ...gateLine(failed, read), printed: null }).toEqual(gateLine(failed, null));
  });

  it("tells one drawing of the list from the next by the gate's line too: its state, its buttons and the output under it", () => {
    const failed = chained("stopped", ROUND, FAILED);
    const read = { workItemId: 1, startedAt: 5000, text: "1 failed\n", cut: false };
    const keys = [
      headlessKey(1, [], null),
      headlessKey(1, [], gateLine(chained("running", ROUND, gate()), null)),
      headlessKey(1, [], gateLine(failed, null)),
      headlessKey(1, [], gateLine(failed, read)),
      headlessKey(1, [], gateLine(failed, { ...read, text: "2 failed\n" })),
      headlessKey(1, [], gateLine(failed, { ...read, cut: true })),
      headlessKey(1, [], gateLine(chained("stopped", ROUND, gate({ ...FAILED, gate: { ...FAILED.gate!, check: "lint" } })), null)),
    ];
    expect(new Set(keys).size).toBe(keys.length);
    expect(headlessKey(1, [], gateLine(failed, read))).toBe(headlessKey(1, [], gateLine(chained("stopped", ROUND, FAILED), { ...read })));
  });
});

describe("ahead", () => {
  it("says how many commits the branch is ahead of its base, as a sentence and as the base's fact", () => {
    expect(ahead({ ...LOGIN, baseBranch: "main", aheadOfBase: 6, newCommits: 6 })).toEqual({ sentence: "6 commits ahead of main", fact: "main · 6 ahead" });
    expect(ahead({ ...LOGIN, baseBranch: "main", aheadOfBase: 1, newCommits: 1 })).toEqual({ sentence: "1 commit ahead of main", fact: "main · 1 ahead" });
    expect(ahead({ ...LOGIN, baseBranch: "main", aheadOfBase: 0, newCommits: 0 })).toEqual({ sentence: "0 commits ahead of main", fact: "main · 0 ahead" });
  });

  it("says how many commits the branch is behind its base beside how many ahead, 0 among them", () => {
    expect(ahead({ ...LOGIN, baseBranch: "main", aheadOfBase: 6, behindBase: 2, newCommits: 6 })).toEqual({ sentence: "6 commits ahead of main, 2 behind", fact: "main · 6 ahead · 2 behind" });
    expect(ahead({ ...LOGIN, baseBranch: "main", aheadOfBase: 1, behindBase: 1, newCommits: 1 })).toEqual({ sentence: "1 commit ahead of main, 1 behind", fact: "main · 1 ahead · 1 behind" });
    expect(ahead({ ...LOGIN, baseBranch: "main", aheadOfBase: 6, behindBase: 0, newCommits: 6 })).toEqual({ sentence: "6 commits ahead of main, 0 behind", fact: "main · 6 ahead · 0 behind" });
    expect(ahead({ ...LOGIN, baseBranch: "origin/main", aheadOfBase: 0, behindBase: 3, newCommits: 0 })).toEqual({ sentence: "0 commits ahead of origin/main, 3 behind", fact: "origin/main · 0 ahead · 3 behind" });
  });

  it("says nothing of behind where the daemon sent no count of it, a daemon of an earlier build among them, or where no base branch is recorded", () => {
    expect(ahead({ ...LOGIN, baseBranch: "main", aheadOfBase: 6, behindBase: null, newCommits: 6 })).toEqual({ sentence: "6 commits ahead of main", fact: "main · 6 ahead" });
    const { behindBase: _none, ...earlier } = { ...LOGIN, baseBranch: "main", aheadOfBase: 6, newCommits: 6 };
    expect(ahead(earlier as WorkItem)).toEqual({ sentence: "6 commits ahead of main", fact: "main · 6 ahead" });
    expect(ahead({ ...LOGIN, baseBranch: null, behindBase: 2, newCommits: 3 })).toEqual({ sentence: "3 commits ahead", fact: "3 ahead" });
  });

  it("prints a base that is a remote's branch as it is stored, with the remote's name", () => {
    expect(ahead({ ...LOGIN, baseBranch: "origin/main", aheadOfBase: 1, newCommits: 1 })).toEqual({ sentence: "1 commit ahead of origin/main", fact: "origin/main · 1 ahead" });
    expect(ahead({ ...LOGIN, baseBranch: "origin/main", aheadOfBase: 6, newCommits: 6 })).toEqual({ sentence: "6 commits ahead of origin/main", fact: "origin/main · 6 ahead" });
  });

  it("counts the commits the base branch does not hold, and not the commits since the cut, which hold the base's own once the base was merged in", () => {
    expect(ahead({ ...LOGIN, baseBranch: "main", aheadOfBase: 2, newCommits: 9 })).toEqual({ sentence: "2 commits ahead of main", fact: "main · 2 ahead" });
    // The base took the branch: ahead by none, though the branch holds as many commits since its cut as before.
    expect(ahead({ ...LOGIN, baseBranch: "main", aheadOfBase: 0, newCommits: 9 })).toEqual({ sentence: "0 commits ahead of main", fact: "main · 0 ahead" });
  });

  it("says the count of the commits since the cut, alone, where no base branch is recorded", () => {
    expect(ahead({ ...LOGIN, baseBranch: null, newCommits: 3 })).toEqual({ sentence: "3 commits ahead", fact: "3 ahead" });
    // The count is of every commit, a commit of the records among them, whatever the count of the build's commits (#570 S7).
    expect(ahead({ ...LOGIN, baseBranch: null, newCommits: 3, buildCommits: 1 })).toEqual({ sentence: "3 commits ahead", fact: "3 ahead" });
  });

  it("says no count where the daemon read none: the base branch alone as the fact, and that nothing is recorded where there is neither", () => {
    expect(ahead({ ...LOGIN, baseBranch: "main", aheadOfBase: null, newCommits: null })).toEqual({ sentence: "", fact: "main" });
    // A base branch that is gone leaves no count ahead of it, though the commits since the cut are counted.
    expect(ahead({ ...LOGIN, baseBranch: "main", aheadOfBase: null, newCommits: 3 })).toEqual({ sentence: "", fact: "main" });
    // A daemon of an earlier build sends no such field.
    const { aheadOfBase: _none, ...earlier } = { ...LOGIN, baseBranch: "main", newCommits: 3 };
    expect(ahead(earlier as WorkItem)).toEqual({ sentence: "", fact: "main" });
    expect(ahead(LOGIN)).toEqual({ sentence: "", fact: "Not recorded" });
  });
});

describe("lineCounts", () => {
  it("says the lines added and removed", () => {
    expect(lineCounts(12, 3)).toBe("+12 \u22123");
    expect(lineCounts(0, 0)).toBe("+0 \u22120");
  });

  it("says nothing where git counted no lines, as for a binary file", () => {
    expect(lineCounts(null, null)).toBe("");
  });
});

describe("commitLines", () => {
  const three = [commit("c3c3c3c", "Pin the redirect", { at: NOW - 5 * MINUTE, added: 4, removed: 1 }), commit("b2b2b2b", "Check the token", { at: NOW - 2 * HOUR }), commit("a1a1a1a", "Add the form", { added: null, removed: null })];

  it("gives each commit, newest first as the daemon sends them, with its hash, its subject, its lines and its age", () => {
    expect(commitLines({ ...LOGIN, newCommits: 3, commits: three }, 0, NOW)).toEqual({
      lines: [
        { hash: "c3c3c3c", subject: "Pin the redirect", counts: "+4 \u22121", age: "5 min", gained: false, marks: [] },
        { hash: "b2b2b2b", subject: "Check the token", counts: "+1 \u22120", age: "2 h", gained: false, marks: [] },
        { hash: "a1a1a1a", subject: "Add the form", counts: "", age: "5 min", gained: false, marks: [] },
      ],
      foot: "",
    });
  });

  /** A commit's whole name that a listed hash shortens. */
  const whole = (hash: string): string => hash.repeat(6).slice(0, 40);

  it("gives each commit the marks the records at the head name, in the order rounds, gate, verdict and lapse, the rounds on one commit joined, each with its whole words, and the inspection's place on the verdict's mark where the work item's inspection names its commit", () => {
    const commitMarks: CommitMark[] = [
      { commit: whole("c3c3c3c"), by: "lapse" },
      { commit: whole("b2b2b2b"), by: "verdict", is: "cleared" },
      { commit: whole("b2b2b2b"), by: "gate" },
      { commit: whole("b2b2b2b"), by: "round", round: 3 },
      { commit: whole("a1a1a1a"), by: "round", round: 1 },
      { commit: whole("b2b2b2b"), by: "round", round: 2 },
    ];
    const inspection: Inspection = { state: "lapsed", commit: whole("b2b2b2b"), why: "A sentence of the inspection." };
    expect(commitLines({ ...LOGIN, newCommits: 3, commits: three, commitMarks, inspection }, 0, NOW)?.lines.map((line) => line.marks)).toEqual([
      [{ by: "lapse", words: "Lapsed it", says: "This commit lapsed the inspection: it is the first after the cleared commit to change more than the closing records", inspection: false }],
      [
        { by: "round", words: "Rounds 2 and 3", says: "Review rounds 2 and 3 read the branch to this commit", inspection: false },
        { by: "gate", words: "Gate passed", says: "The broad gate passed at this commit", inspection: false },
        { by: "verdict", words: "Cleared", says: "The inspection cleared this commit", inspection: true },
      ],
      [{ by: "round", words: "Round 1", says: "Review round 1 read the branch to this commit", inspection: false }],
    ]);
  });

  it("says a withheld verdict and an undecided one in their words, three rounds on one commit as a list, no inspection's place where the work item's inspection names another commit or none, and no mark for a commit the list does not hold or from a daemon that sends none", () => {
    const one = [commit("b2b2b2b", "Check the token")];
    const marksOf = (workItem: WorkItem) => commitLines({ ...workItem, newCommits: 1, commits: one }, 0, NOW)?.lines[0]?.marks;
    const rounds: CommitMark[] = [1, 2, 3].map((round) => ({ commit: whole("b2b2b2b"), by: "round", round }));
    expect(marksOf({ ...LOGIN, commitMarks: [...rounds, { commit: whole("b2b2b2b"), by: "verdict", is: "withheld" }], inspection: null })).toEqual([
      { by: "round", words: "Rounds 1, 2 and 3", says: "Review rounds 1, 2 and 3 read the branch to this commit", inspection: false },
      { by: "verdict", words: "Withheld", says: "The inspector withheld its verdict on this commit", inspection: false },
    ]);
    expect(marksOf({ ...LOGIN, commitMarks: [{ commit: whole("b2b2b2b"), by: "verdict", is: "undecided" }], inspection: { state: "cleared", commit: whole("a1a1a1a"), why: null } })).toEqual([
      { by: "verdict", words: "Undecided", says: "The inspector left its verdict on this commit undecided", inspection: false },
    ]);
    expect(marksOf({ ...LOGIN, commitMarks: [{ commit: whole("a1a1a1a"), by: "gate" }] })).toEqual([]);
    expect(marksOf(LOGIN)).toEqual([]);
  });

  it("lights a commit's mark where a picked role's stage named it: a round's for the proofer, the gate's, the verdict's and the lapse's for the inspector, and none for the framer, the crafter or no role (#425)", () => {
    const BY = ["round", "gate", "verdict", "lapse"] as const;
    expect((["framer", "crafter", "proofer", "inspector", null] as const).map((role) => BY.filter((by) => litBy(by, role)))).toEqual([[], [], ["round"], ["gate", "verdict", "lapse"], []]);
  });

  it("marks the commits the branch gained since the look, which are the newest ones", () => {
    expect(commitLines({ ...LOGIN, newCommits: 3, commits: three }, 2, NOW)?.lines.map((line) => line.gained)).toEqual([true, true, false]);
  });

  it("says how many more commits the branch holds than the daemon sent, one and several", () => {
    expect(commitLines({ ...LOGIN, newCommits: 25, commits: three }, 0, NOW)?.foot).toBe("22 more commits");
    expect(commitLines({ ...LOGIN, newCommits: 4, commits: three }, 0, NOW)?.foot).toBe("1 more commit");
    expect(commitLines({ ...LOGIN, newCommits: null, commits: three }, 0, NOW)?.foot).toBe("");
    // The list holds commits of the records too, so the foot counts every commit, whatever the count of the build's commits (#570 S7).
    expect(commitLines({ ...LOGIN, newCommits: 25, buildCommits: 4, commits: three }, 0, NOW)?.foot).toBe("22 more commits");
  });

  it("says that the branch holds no commit where it holds none", () => {
    expect(commitLines({ ...LOGIN, newCommits: 0, commits: [] }, 0, NOW)).toEqual({ lines: [], foot: "No commit yet." });
  });

  it("gives nothing where the daemon read no commits, or is of an earlier build and sends none", () => {
    expect(commitLines(LOGIN, 0, NOW)).toBeNull();
    const { commits: _commits, ...old } = LOGIN;
    expect(commitLines(old as WorkItem, 0, NOW)).toBeNull();
  });
});

describe("fileLines", () => {
  const list = [
    { path: "src/login.ts", added: 10, removed: 2 },
    { path: "assets/logo.png", added: null, removed: null },
  ];

  it("gives each changed file with its lines, under the count of the files and the sums of their lines", () => {
    expect(fileLines({ ...LOGIN, changes: { files: 2, added: 10, removed: 2, list } })).toEqual({
      sum: "2 files, +10 \u22122",
      lines: [
        { path: "src/login.ts", counts: "+10 \u22122" },
        { path: "assets/logo.png", counts: "" },
      ],
      foot: "",
    });
    expect(fileLines({ ...LOGIN, changes: { files: 1, added: 1, removed: 0, list: list.slice(0, 1) } })?.sum).toBe("1 file, +1 \u22120");
  });

  it("says how many more files the branch changed than the daemon sent, one and several", () => {
    expect(fileLines({ ...LOGIN, changes: { files: 64, added: 900, removed: 30, list } })?.foot).toBe("62 more files");
    expect(fileLines({ ...LOGIN, changes: { files: 3, added: 11, removed: 2, list } })?.foot).toBe("1 more file");
  });

  it("says that no file changed where the branch changed none", () => {
    expect(fileLines({ ...LOGIN, changes: { files: 0, added: 0, removed: 0, list: [] } })).toEqual({ sum: "", lines: [], foot: "No file changed yet." });
  });

  it("gives nothing where the daemon read no changes, or is of an earlier build and sends none", () => {
    expect(fileLines(LOGIN)).toBeNull();
    const { changes: _changes, ...old } = LOGIN;
    expect(fileLines(old as WorkItem)).toBeNull();
  });
});

describe("viewFacts", () => {
  const item = { ...LOGIN, createdAt: NOW - 2 * HOUR, baseBranch: "main", aheadOfBase: 6, newCommits: 8 };

  it("gives the agent, when the work item was started, its base and its worktree, in that order", () => {
    const entries = workItemEntries([item], [session(3, { state: "working" })], KINDS);
    expect(entries.map((entry) => viewFacts(entry, KINDS, NOW))).toEqual([
      [
        { label: "Agent", value: "Claude Code" },
        { label: "Started", value: "2 h ago" },
        { label: "Base", value: "main · 6 ahead" },
        { label: "Worktree", value: "/w/project/fix-the-login-bug" },
      ],
    ]);
  });

  it("says that the work item has no agent where no live pane of it reports a state", () => {
    const entries = workItemEntries([item], [session(3, { kind: "shell" })], KINDS);
    expect(entries.map((entry) => viewFacts(entry, KINDS, NOW)[0])).toEqual([{ label: "Agent", value: "None" }]);
  });

  it("names the work item's account after the agent where one is given, and no account where none is", () => {
    const [entry] = workItemEntries([item], [], KINDS);
    expect(viewFacts(entry!, KINDS, NOW, "Work").slice(0, 2)).toEqual([
      { label: "Agent", value: "None" },
      { label: "Account", value: "Work" },
    ]);
    expect(viewFacts(entry!, KINDS, NOW, "").map((fact) => fact.label)).toEqual(["Agent", "Started", "Base", "Worktree"]);
  });

  it("says the work item's route after its base: the route the orchestrator judged with who judged it, the day and the grounds, a route left to it and not judged yet, the person's route by its label, and no fact where the work item carries no route", () => {
    const factOf = (route: WorkItem["route"]) => {
      const [entry] = workItemEntries([{ ...item, route }], [], KINDS);
      return viewFacts(entry!, KINDS, NOW).find((fact) => fact.label === "Route");
    };
    const judged = { day: "2026-11-29", read: null, by: "orchestrator" as const, grounds: "One heading's words change." };
    expect(factOf({ route: "inspection", destination: "pull-request", left: { judged } })).toEqual({ label: "Route", value: "Inspection only, judged by the orchestrator on 2026-11-29: One heading's words change." });
    expect(factOf({ route: "whole", destination: "merge", left: { judged: { ...judged, grounds: "It changes the protocol." } } })?.value).toBe("Whole Owl Chain, judged by the orchestrator on 2026-11-29: It changes the protocol.");
    expect(factOf({ route: "review", destination: "pull-request", left: { judged } })?.value).toBe("Review only, judged by the orchestrator on 2026-11-29: One heading's words change.");
    // A judged direct keeps its records, so it is named by its judged words, not by the label of the direct route the person chooses.
    expect(factOf({ route: "direct", destination: "pull-request", left: { judged } })?.value).toBe("Direct, left to your look, judged by the orchestrator on 2026-11-29: One heading's words change.");
    expect(factOf({ route: "direct", destination: null })?.value).toBe("Direct, no records");
    const waiting = "Left to the orchestrator, not judged yet. The whole Owl Chain stands until it judges.";
    expect(factOf({ route: "whole", destination: "pull-request", left: { judged: null } })?.value).toBe(waiting);
    expect(factOf({ route: "left", destination: "pull-request" })?.value).toBe(waiting);
    expect(factOf({ route: "review", destination: "stop" })?.value).toBe("Review only");
    expect(factOf({ route: "whole", destination: "pull-request", left: null })?.value).toBe("Whole Owl Chain");
    expect(factOf(null)).toBeUndefined();
    const [entry] = workItemEntries([{ ...item, route: { route: "review", destination: "stop" } }], [], KINDS);
    expect(viewFacts(entry!, KINDS, NOW).map((fact) => fact.label)).toEqual(["Agent", "Started", "Base", "Route", "Worktree"]);
  });

  it("says the work item's models after its route: each stage of the `Models` row with its model, the orchestrator's grounds for one it applied inside the range, and the model the range brought it from; a stage with no `applies:` line shows its model alone, and no fact stands where the daemon sent no models (#699, scenario 15)", () => {
    const route = { route: "whole" as const, destination: "pull-request" as const, left: { judged: { day: "2026-11-29", read: null, by: "orchestrator" as const, grounds: "It changes the protocol." } } };
    const models = [
      { stage: "build" as const, model: "haiku" as const, applied: null },
      { stage: "round" as const, model: "sonnet" as const, applied: { grounds: "One heading's words change", from: null } },
      { stage: "judgment" as const, model: "opus" as const, applied: { grounds: "The rounds weigh a contract.", from: "fable" as const } },
    ];
    const [entry] = workItemEntries([{ ...item, route: { ...route, models } }], [], KINDS);
    const facts = viewFacts(entry!, KINDS, NOW);
    expect(facts.map((fact) => fact.label)).toEqual(["Agent", "Started", "Base", "Route", "Models", "Worktree"]);
    expect(facts.find((fact) => fact.label === "Models")?.value).toBe("Builds: Haiku. Review rounds: Sonnet, the orchestrator's choice inside your range. One heading's words change. Judgments between rounds: Opus, the nearest end of your range in place of the orchestrator's Fable. The rounds weigh a contract.");
    for (const none of [route, { ...route, models: [] }]) {
      const [plain] = workItemEntries([{ ...item, route: none }], [], KINDS);
      expect(viewFacts(plain!, KINDS, NOW).map((fact) => fact.label)).toEqual(["Agent", "Started", "Base", "Route", "Worktree"]);
    }
  });

  it("names the work item's workflow and its inspector module after its models, each of the repository's own with the file its \"Open file\" opens and the Owl Chain's with none, a module only where the workflow names one, and neither where the daemon sent none or null (S28, S29 of #350)", () => {
    const factsOf = (workflow: WorkItem["workflow"]) => {
      const [entry] = workItemEntries([{ ...item, ...(workflow === undefined ? {} : { workflow }) }], [], KINDS);
      return viewFacts(entry!, KINDS, NOW);
    };
    const team = { label: "Workflow", value: "team", file: { path: "agentory/workflows/team.json", says: "Open agentory/workflows/team.json in the Files tab" } };
    expect(factsOf({ name: "team", inspector: "checks" }).slice(3, 5)).toEqual([team, { label: "Inspector module", value: "checks", file: { path: "agentory/inspectors/checks.json", says: "Open agentory/inspectors/checks.json in the Files tab" } }]);
    expect(factsOf({ name: "team", inspector: "owl-chain" }).slice(3, 5)).toEqual([team, { label: "Inspector module", value: "owl-chain" }]);
    expect(factsOf({ name: "owl-chain", inspector: "owl-chain" }).slice(3, 5)).toEqual([{ label: "Workflow", value: "owl-chain" }, { label: "Inspector module", value: "owl-chain" }]);
    expect(factsOf({ name: "team", inspector: null }).map((fact) => fact.label)).toEqual(["Agent", "Started", "Base", "Workflow", "Worktree"]);
    for (const none of [undefined, null]) expect(factsOf(none).map((fact) => fact.label)).toEqual(["Agent", "Started", "Base", "Worktree"]);
  });

  it("hints under the form's route left to the orchestrator the four routes it chooses from, what it chooses by, and that direct leaves the person's look as a step", () => {
    expect(ROUTE_OPTIONS.find((option) => option.value === "left")?.hint).toBe("The orchestrator chooses the whole chain, the inspection only, the review only or direct from the issue, the change and this repository's earlier work, and writes why. Direct leaves your look as a step.");
  });

  it("gives first the issue a work item was picked from, as its number and its title, with the address its press opens, and no such row for a work item with none", () => {
    const [entry] = workItemEntries([{ ...item, issue: { number: 50, title: "A work item cannot start from a GitHub issue", url: "https://github.com/owner/project/issues/50" } }], [], KINDS);
    expect(viewFacts(entry!, KINDS, NOW)[0]).toEqual({ label: "Issue", value: "#50 A work item cannot start from a GitHub issue", link: { url: "https://github.com/owner/project/issues/50", says: "Open issue #50 on GitHub" } });
    const [none] = workItemEntries([{ ...item, issue: null }], [], KINDS);
    expect(viewFacts(none!, KINDS, NOW).map((fact) => fact.label)).toEqual(["Agent", "Started", "Base", "Worktree"]);
  });

  it("names the first and the last port of the work item's block after its worktree, and no port where it holds none or a daemon of an earlier build sent no block (S12)", () => {
    const [held] = workItemEntries([{ ...item, ports: { first: 41000, count: 10 } }], [], KINDS);
    expect(viewFacts(held!, KINDS, NOW).slice(-2)).toEqual([
      { label: "Worktree", value: "/w/project/fix-the-login-bug" },
      { label: "Ports", value: "41000 to 41009" },
    ]);
    // The fixture's work item carries no `ports`, as a daemon of an earlier build sends it.
    expect("ports" in item).toBe(false);
    for (const none of [{ ...item, ports: null }, item]) {
      const [entry] = workItemEntries([none], [], KINDS);
      expect(viewFacts(entry!, KINDS, NOW).map((fact) => fact.label)).toEqual(["Agent", "Started", "Base", "Worktree"]);
    }
  });
});

describe("setupSection", () => {
  it("says the command has run, and for how long, while it runs, and offers no run again", () => {
    expect(setupSection({ ...LOGIN, setup: RUNNING_SETUP }, 1000 + 3 * 60_000)).toEqual({ says: "The command has run for 3 min.", command: "pnpm install", keptNothing: "", copied: [".env", "node_modules/"], more: "", failed: [], runAgain: false });
  });

  it("names the command the record holds, which a run again carries, and none where the record names none", () => {
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, state: "failed", exitCode: 3, endedAt: 2000 } }, 9000)).toMatchObject({ command: "pnpm install", runAgain: true });
    // A command the file held in place of the one shown did not run, and is the one the section names now.
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, command: "make\n", paneId: null, state: "failed", failure: "The setup's command changed after the setup was shown, so no command ran.", endedAt: 2000 } }, 9000)).toMatchObject({ says: "The setup's command changed after the setup was shown, so no command ran.", command: "make" });
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, command: null, state: "succeeded", endedAt: 2000 } }, 9000)).toMatchObject({ command: "" });
    expect(RUN_SETUP_SAYS).toBe("Copy what is missing from the main checkout and run the command this section names in a new pane, where it is your own or you have approved it in the repository's settings. Where a new worktree runs another command now, none runs, and the section names the new one.");
  });

  it("says how the command ended, and offers to run the setup again", () => {
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, state: "succeeded", exitCode: 0, endedAt: 2000 } }, 9000)).toMatchObject({ says: "The command ended with code 0.", runAgain: true });
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, state: "failed", exitCode: 3, endedAt: 2000 } }, 9000)).toMatchObject({ says: "The command ended with code 3.", runAgain: true });
    // Where the daemon says why, that sentence stands in place of the code.
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, state: "failed", exitCode: 0, failure: "The setup pane ended before its command did.", endedAt: 2000 } }, 9000)).toMatchObject({ says: "The setup pane ended before its command did.", runAgain: true });
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, command: null, state: "succeeded", endedAt: 2000 } }, 9000)).toMatchObject({ says: "No command runs: the setup names none.", runAgain: true });
  });

  it("says of a command the person had not approved that it did not run and how it runs later, names it, and offers to run the setup again", () => {
    const setup = { ...RUNNING_SETUP, paneId: null, state: "succeeded" as const, endedAt: 2000, unapproved: true as const };
    expect(setupSection({ ...LOGIN, setup }, 9000)).toMatchObject({ says: UNAPPROVED_SAYS, command: "pnpm install", runAgain: true });
    expect(UNAPPROVED_SAYS).toBe('The command did not run, since you had not approved it. Approve it in the repository\'s settings, then press "Run setup again".');
  });

  it("says first that a setup the work item took ready ran ahead in a worktree the repository kept, then how the command ended", () => {
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, paneId: null, state: "succeeded", exitCode: 0, endedAt: 2000, takenReady: true } }, 9000)).toMatchObject({ says: `${TAKEN_READY_SAYS} The command ended with code 0.`, copied: [".env", "node_modules/"], runAgain: true });
    expect(TAKEN_READY_SAYS).toBe("The setup ran ahead, in a worktree the repository kept ready.");
  });

  it("lists the paths that were not copied with why, and says how many copied paths the list leaves out", () => {
    const setup = { ...RUNNING_SETUP, copied: ["a.log", "b.log"], copiedCount: 7, failedCopies: [{ path: ".env.secret", why: "EACCES: permission denied" }], state: "failed" as const, exitCode: 0, endedAt: 2000 };
    expect(setupSection({ ...LOGIN, setup }, 9000)).toEqual({ says: "The command ended with code 0.", command: "pnpm install", keptNothing: "", copied: ["a.log", "b.log"], more: "and 5 more", failed: [{ path: ".env.secret", why: "EACCES: permission denied" }], runAgain: true });
  });

  it("names each of the person's keep-out lines that kept nothing out, with the code of a character a person cannot see and the white space at its end, says that a file it was meant to keep out may have been copied and that correcting the line takes nothing out of the worktree, and leaves every other word of the section as it is (S13, S15 of #2036)", () => {
    const setup = { ...RUNNING_SETUP, state: "succeeded" as const, exitCode: 0, endedAt: 2000 };
    const without = setupSection({ ...LOGIN, setup }, 9000);
    const after = "A file such a line was meant to keep out may have been copied into this worktree. Correcting the line takes nothing out of this worktree.";
    expect(setupSection({ ...LOGIN, setup: { ...setup, idleKeepOuts: ["!config/prod.env"] } }, 9000)).toEqual({ ...without, keptNothing: `This line of "Your files to copy" kept nothing out:\n"!config/prod.env"\n${after}` });
    expect(setupSection({ ...LOGIN, setup: { ...setup, idleKeepOuts: ["!a\u200b.env", "!b\t"] } }, 9000)?.keptNothing).toBe(`These lines of "Your files to copy" kept nothing out:\n"!a\u27e8U+200B\u27e9.env"\n"!b\t"\n${after}`);
  });

  it("is nothing for a work item whose repository named no setup, and for one a daemon of an earlier build sent without the field", () => {
    expect(setupSection(LOGIN, 9000)).toBeNull();
    const { setup: _, ...earlier } = LOGIN;
    expect(setupSection(earlier as WorkItem, 9000)).toBeNull();
    expect(setupMark(earlier as WorkItem)).toBe("");
  });
});
