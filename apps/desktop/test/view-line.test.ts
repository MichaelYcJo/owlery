// layer: logic
import { describe, expect, it } from "vitest";
import { decisionLines, decisionMark } from "../src/renderer/view/decisions";
import { DIRECT_LINE, inspectionShown, REVIEWED_LINE } from "../src/renderer/view/inspection-words";
import { branchPlace, choiceNote, gainedSince, inboxGroups, inboxLine, type InboxLine, inboxSummary, lineBadge, lineMarks, lineText, runFilesMark, setupMark, stateSays, stateWithAge, workItemEntries } from "../src/renderer/view/line";
import { lineSession, tookUnmerged } from "../src/shared/line-state";
import { testRunnerHeldSays } from "../src/shared/test-runner-says";
import { stageAhead } from "../src/renderer/view/machine";
import { chainSays, headlessLines, pullRequestFacts } from "../src/renderer/view/facts";
import { untakenSays } from "../src/renderer/view/inspection";
import { matchWorkItems } from "../src/renderer/view/lists";
import { chainNotifications, notificationFor, pullRequestNotifications } from "../src/shared/notices";
import { stateHeading } from "../src/shared/words";
import { changesSince } from "../src/renderer/view/summary";
import type { Look } from "../src/shared/protocol";
import type { AskedQuestion, SessionInfo } from "../src/shared/protocol-sessions";
import type { Chain, ChainStage, Inspection, TakenWork } from "../src/shared/protocol-chain";
import type { CommitInfo, WorkItem } from "../src/shared/protocol-work-item";
import type { Decision, LeftStep, Question } from "../src/shared/protocol-decisions";
import type { Machine } from "../src/shared/protocol-machine";
import type { FailedCheck, PullRequest } from "../src/shared/protocol-github";
import { commit, headless, HOUR, KINDS, LOGIN, MACHINE, MINUTE, NOW, RUNNING_SETUP, SEARCH, session, lineAge, secondRow } from "./view-fixtures";

describe("inboxLine", () => {
  it("says a work item's title and its branch", () => {
    expect(inboxLine(LOGIN, [], KINDS)).toEqual({ title: "Fix the login bug", branch: "owlery/fix-the-login-bug", state: null, why: null, since: null, commits: "" });
  });

  it("draws the place of the branch with the branch's name, and with No branch yet, not as a name, for a work item with none", () => {
    expect([branchPlace(inboxLine(LOGIN, [], KINDS).branch), branchPlace(inboxLine({ ...LOGIN, branch: null, ownsBranch: false }, [], KINDS).branch)]).toEqual([
      { text: "owlery/fix-the-login-bug", none: false },
      { text: "No branch yet", none: true },
    ]);
  });

  it("shows the state of the work item's most recent pane that reports state", () => {
    const sessions = [session(2, { state: "finished" }), session(4, { state: "waiting" }), session(3, { state: "working" })];
    expect(inboxLine(LOGIN, sessions, KINDS).state).toBe("waiting");
  });

  it("passes over a more recent pane of a kind that reports no state", () => {
    const sessions = [session(2, { state: "working" }), session(5, { kind: "shell" })];
    expect(inboxLine(LOGIN, sessions, KINDS).state).toBe("working");
  });

  it("passes over a pane whose process has exited, which keeps its last state", () => {
    const sessions = [session(2, { state: "finished" }), session(5, { state: "working", alive: false })];
    expect(inboxLine(LOGIN, sessions, KINDS).state).toBe("finished");
    expect(inboxLine(LOGIN, [session(5, { state: "working", alive: false })], KINDS).state).toBeNull();
  });

  it("shows no state from another work item's pane", () => {
    expect(inboxLine(LOGIN, [session(2, { workItemId: 2, state: "working" }), session(3, { workItemId: null, state: "waiting" })], KINDS).state).toBeNull();
  });

  it("counts the new commits when there are any, and says nothing of none", () => {
    expect(inboxLine({ ...LOGIN, newCommits: 1 }, [], KINDS).commits).toBe("1 new commit");
    expect(inboxLine({ ...LOGIN, newCommits: 3 }, [], KINDS).commits).toBe("3 new commits");
    expect(inboxLine({ ...LOGIN, newCommits: 0 }, [], KINDS).commits).toBe("");
    expect(inboxLine({ ...LOGIN, newCommits: null }, [], KINDS).commits).toBe("");
    // A commit of the records is news of the work item: the line counts every commit, whatever the count of the build's commits (#570 S7).
    expect(inboxLine({ ...LOGIN, newCommits: 3, buildCommits: 0 }, [], KINDS).commits).toBe("3 new commits");
  });
});

describe("inboxSummary", () => {
  function line(state: InboxLine["state"]): InboxLine {
    return { title: "Fix the login bug", branch: "owlery/fix-the-login-bug", state, why: null, since: null, commits: "" };
  }

  it("counts the work items in each state in a sentence, in the state's own words as they agree with the count, and leaves out the lines with no state", () => {
    expect(inboxSummary([line("working"), line("waiting"), line("waiting"), line(null)])).toBe("2 need you, 1 working");
  });

  it("says the state a person must act on first: waiting, then working, then finished", () => {
    expect(inboxSummary([line("finished"), line("working"), line("finished"), line("waiting")])).toBe("1 needs you, 1 working, 2 finished");
  });

  it("leaves out a state no work item is in", () => {
    expect(inboxSummary([line("finished"), line(null)])).toBe("1 finished");
  });

  it("is empty where no line has a state", () => {
    expect(inboxSummary([line(null), line(null)])).toBe("");
    expect(inboxSummary([])).toBe("");
  });
});

describe("stateHeading", () => {
  it("says each state in the words of its group's heading, and a line with no state as having no agent", () => {
    expect(stateHeading("waiting")).toBe("Needs you");
    expect(stateHeading("working")).toBe("Working");
    expect(stateHeading("finished")).toBe("Finished");
    expect(stateHeading(null)).toBe("Asleep");
  });
});

describe("inboxGroups", () => {
  function entry(id: number, state: InboxLine["state"]): { id: number; line: InboxLine } {
    return { id, line: { title: `Work item ${id}`, branch: `owlery/work-item-${id}`, state, why: null, since: null, commits: "" } };
  }

  it("puts the lines under the heading of their state, the groups in the order a person acts on them and the lines with no state last", () => {
    const groups = inboxGroups([entry(1, null), entry(2, "finished"), entry(3, "working"), entry(4, "waiting")]);
    expect(groups.map((group) => [group.state, group.heading, group.entries.map((held) => held.id)])).toEqual([
      ["waiting", "Needs you", [4]],
      ["working", "Working", [3]],
      ["finished", "Finished", [2]],
      [null, "Asleep", [1]],
    ]);
  });

  it("keeps, inside a group, the order the lines were given in", () => {
    const groups = inboxGroups([entry(5, "working"), entry(2, "waiting"), entry(9, "working"), entry(1, "waiting"), entry(3, "working")]);
    expect(groups.map((group) => group.entries.map((held) => held.id))).toEqual([
      [2, 1],
      [5, 9, 3],
    ]);
  });

  it("leaves out a group no line is in, heading and all", () => {
    expect(inboxGroups([entry(1, null), entry(2, "working")]).map((group) => group.heading)).toEqual(["Working", "Asleep"]);
    expect(inboxGroups([])).toEqual([]);
  });
});

describe("lineMarks", () => {
  it("marks a pinned work item's line with the words Pinned, a muted one's with Notifications muted, and a line of neither with nothing", () => {
    expect(lineMarks(LOGIN)).toEqual([]);
    expect(lineMarks({ ...LOGIN, pinned: true })).toEqual([{ mark: "pinned", words: "Pinned" }]);
    expect(lineMarks({ ...LOGIN, muted: true })).toEqual([{ mark: "muted", words: "Notifications muted" }]);
    expect(lineMarks({ ...LOGIN, pinned: true, muted: true }).map(({ mark }) => mark)).toEqual(["pinned", "muted"]);
  });
});

describe("a work item a daemon before release 0.0.5 sends with the calls its sessions with no role waited on", () => {
  const MINUTE = 60_000;
  const NOW = 100 * MINUTE;
  /** A call as that daemon sent it in a work item's `permissions`, which a window of this build does not read. */
  const BASH = { id: 7, headlessId: 3, tool: "Bash", action: "run", text: "pnpm test -- redirect", at: NOW - 5 * MINUTE };
  const SENT = { ...LOGIN, permissions: [BASH] } as WorkItem;
  const working = session(2, { state: "working", stateSince: NOW - 40 * MINUTE, stateText: "Running the tests" });

  it("draws it as the work item with no such call: its line's state, its second row, its age and its session's lines are the same", () => {
    expect(inboxLine(SENT, [working], KINDS)).toEqual(inboxLine(LOGIN, [working], KINDS));
    expect(secondRow(SENT, working, false)).toEqual(secondRow(LOGIN, working, false));
    expect(lineAge(SENT, working)).toBe(lineAge(LOGIN, working));
    expect(headlessLines([headless(3)], SENT)).toEqual(headlessLines([headless(3)], LOGIN));
  });
});

describe("a work item's chain", () => {
  const MINUTE = 60_000;
  const NOW = 100 * MINUTE;
  const ROUND: ChainStage = { kind: "round", round: 1, state: "finished", failure: null, startedAt: NOW - 30 * MINUTE, endedAt: NOW - 20 * MINUTE, headlessId: 3, refusals: 0, gate: null };
  const FIX: ChainStage = { kind: "fix-pass", round: 1, state: "failed", failure: "the session reached its time limit and was stopped", startedAt: NOW - 19 * MINUTE, endedAt: NOW - 6 * MINUTE, headlessId: 4, refusals: 0, gate: null };
  const STOPPED_SAYS = "The fix pass of round 1 failed: the session reached its time limit and was stopped.";
  const chain = (state: Chain["state"], fields: Partial<Chain> = {}): Chain => ({ state, says: state === "stopped" ? STOPPED_SAYS : state === "running" ? "Review round 1 is running." : "", stages: [], since: NOW - 4 * MINUTE, ...fields });
  const RUNNING: WorkItem = { ...LOGIN, chain: chain("running", { stages: [{ ...ROUND, state: "working", endedAt: null }] }) };
  const STOPPED: WorkItem = { ...LOGIN, chain: chain("stopped", { stages: [ROUND, FIX] }) };
  const RESTED: WorkItem = { ...LOGIN, chain: chain("rested", { says: "The inspector cleared 1a2b3c4, after round 1.", stages: [ROUND] }) };
  const PARKED: WorkItem = { ...LOGIN, chain: chain("parked", { says: "The work item waits for the answers to its questions.", stages: [ROUND] }) };
  const QUESTION: Question = { id: 1, asks: "Which base does the branch start from?", grounds: "No document names the base of a hotfix.", by: "crafter", options: [], default: null, answer: null, since: NOW - 12 * MINUTE };
  const working = session(2, { state: "working", stateSince: NOW - 40 * MINUTE, stateText: "Running the tests" });
  const finished = session(2, { state: "finished", stateSince: NOW - 50 * MINUTE, stateText: "The form is done." });
  const waiting = session(2, { state: "waiting", stateSince: NOW - 3 * MINUTE, stateText: "May I run the tests?" });
  /** A work item as a daemon of a build before the chain sends it. */
  const { chain: _chain, ...BEFORE } = LOGIN;
  const EARLIER = BEFORE as WorkItem;

  it("gives the line of a work item whose chain is running the state working where no pane of it waits for the person, so that it is counted and stands among those at work, and the pane's state where its pane waits", () => {
    for (const sessions of [[], [finished], [working], [session(5, { kind: "shell" })]]) expect(inboxLine(RUNNING, sessions, KINDS).state).toBe("working");
    expect(inboxLine(RUNNING, [waiting], KINDS).state).toBe("waiting");
    const entries = workItemEntries([RUNNING, SEARCH], [finished, session(3, { workItemId: 2, state: "finished" })], KINDS);
    expect(inboxSummary(entries.map((entry) => entry.line))).toBe("1 working, 1 finished");
    expect(inboxGroups(entries).map((group) => [group.heading, group.entries.map((entry) => entry.workItem.id)])).toEqual([["Working", [1]], ["Finished", [2]]]);
  });

  it("gives the line of a work item whose chain stopped the state waiting, whatever its panes say, so that it is counted and stands among those that need the person", () => {
    for (const sessions of [[], [finished], [working], [waiting]]) expect(inboxLine(STOPPED, sessions, KINDS).state).toBe("waiting");
    const entries = workItemEntries([SEARCH, STOPPED], [finished, session(3, { workItemId: 2, state: "working" })], KINDS);
    expect(inboxSummary(entries.map((entry) => entry.line))).toBe("1 needs you, 1 working");
    expect(inboxGroups(entries).map((group) => [group.heading, group.entries.map((entry) => entry.workItem.id)])).toEqual([["Needs you", [1]], ["Working", [2]]]);
  });

  it("leaves the line's state to the work item's panes where its chain rests, where it is parked and every question is answered, and where no chain ran", () => {
    for (const workItem of [RESTED, PARKED, LOGIN]) {
      for (const sessions of [[], [finished], [working], [waiting]]) expect(inboxLine(workItem, sessions, KINDS)).toEqual(inboxLine(LOGIN, sessions, KINDS));
    }
    // A parked chain's line waits by the open question of the work item's record.
    expect(inboxLine({ ...PARKED, questions: [QUESTION] }, [finished], KINDS).state).toBe("waiting");
  });

  it("says a stopped chain's sentence in the line's second row, after a parked work item's question and before what its agent says, and the branch while a search is typed", () => {
    expect(secondRow(STOPPED, finished, false)).toEqual({ says: "chain", text: STOPPED_SAYS });
    expect(secondRow(STOPPED, undefined, false)).toEqual({ says: "chain", text: STOPPED_SAYS });
    expect(secondRow(STOPPED, waiting, false)).toEqual({ says: "chain", text: STOPPED_SAYS });
    expect(secondRow({ ...STOPPED, questions: [QUESTION] }, finished, false)).toEqual({ says: "question", text: "Which base does the branch start from?" });
    expect(secondRow(STOPPED, finished, true)).toEqual({ says: "branch", text: "owlery/fix-the-login-bug" });
  });

  it("names the stage a running chain runs in the line's second row, in short, where nothing on the line needs the person, and says what the line says without the stage where a question is open, the line's pane waits, a search is typed, the chain's newest stage has ended or the chain does not run", () => {
    const runs = (fields: Partial<ChainStage>): WorkItem => ({ ...LOGIN, chain: chain("running", { stages: [ROUND, { ...ROUND, state: "working", endedAt: null, ...fields }] }) });
    for (const pane of [finished, working, undefined]) expect(secondRow(runs({ round: 2 }), pane, false)).toEqual({ says: "stage", text: "Proofer, round 2" });
    expect(secondRow(RUNNING, finished, false)).toEqual({ says: "stage", text: "Proofer, round 1" });
    expect(secondRow(runs({ kind: "fix-pass" }), finished, false)).toEqual({ says: "stage", text: "Crafter, fix pass" });
    // A build stage's round is the phase it builds (scenario 13 of #54).
    expect(secondRow(runs({ kind: "build", round: 2 }), finished, false)).toEqual({ says: "stage", text: "Crafter, phase 2" });
    expect(secondRow(runs({ kind: "judgment", round: 2 }), finished, false)).toEqual({ says: "stage", text: "Orchestrator, judgment" });
    expect(secondRow(runs({ kind: "route", round: 0 }), finished, false)).toEqual({ says: "stage", text: "Orchestrator, route" });
    expect(secondRow(runs({ kind: "ruling" }), finished, false)).toEqual({ says: "stage", text: "Orchestrator, ruling" });
    // The broad gate is no role's session, so its words name no role, and the inspection is the inspector's.
    expect(secondRow(runs({ kind: "gate", headlessId: null, gate: { command: "pnpm -r run check", exitCode: null, output: false } }), finished, false)).toEqual({ says: "stage", text: "Broad gate" });
    expect(secondRow(runs({ kind: "inspection" }), finished, false)).toEqual({ says: "stage", text: "Inspector, verdict" });
    // The pull request stage is no role's session either, and runs after the inspection.
    expect(secondRow(runs({ kind: "pull-request", headlessId: null }), finished, false)).toEqual({ says: "stage", text: "Pull request" });
    // A line that waits keeps saying what it waits on while the stage runs.
    expect(secondRow({ ...RUNNING, questions: [QUESTION] }, finished, false)).toEqual({ says: "question", text: "Which base does the branch start from?" });
    expect(secondRow(RUNNING, waiting, false)).toEqual({ says: "state", text: "May I run the tests?" });
    expect(secondRow(RUNNING, finished, true)).toEqual({ says: "branch", text: "owlery/fix-the-login-bug" });
    // Between two stages the newest one has ended, and a chain that rests runs none.
    for (const workItem of [{ ...LOGIN, chain: chain("running", { stages: [ROUND] }) }, { ...LOGIN, chain: chain("running") }, RESTED, PARKED]) {
      expect(secondRow(workItem, finished, false)).toEqual({ says: "state", text: "The form is done." });
      expect(secondRow(workItem, undefined, false)).toEqual({ says: "branch", text: "owlery/fix-the-login-bug" });
    }
    // A chain a restarted daemon reads as stopped keeps a newest stage that still says working, and the line says the chain's sentence.
    expect(secondRow({ ...LOGIN, chain: chain("stopped", { stages: [{ ...ROUND, state: "working", endedAt: null }] }) }, finished, false)).toEqual({ says: "chain", text: STOPPED_SAYS });
  });

  it("counts the age of a stopped chain's line from when the chain stopped, whenever its newest stage ended, and from the earlier of that and its questions' times", () => {
    // The chain stopped 4 minutes ago, 2 minutes after its newest stage ended.
    expect(lineAge(STOPPED, finished)).toBe(NOW - 4 * MINUTE);
    expect(lineAge(STOPPED, undefined)).toBe(NOW - 4 * MINUTE);
    expect(stateWithAge(inboxLine(STOPPED, [finished], KINDS).state, lineAge(STOPPED, finished), NOW)).toBe("Needs you, 4 min");
    expect(lineAge({ ...STOPPED, questions: [QUESTION] }, finished)).toBe(NOW - 12 * MINUTE);
    // A chain that stopped outside a stage, at a start long after its newest stage ended, has waited since that stop.
    expect(lineAge({ ...LOGIN, chain: chain("stopped", { stages: [ROUND], since: NOW - MINUTE }) }, finished)).toBe(NOW - MINUTE);
    // The daemon ended while the stage ran, so the stage has no end, and a chain may stop before its first stage.
    expect(lineAge({ ...LOGIN, chain: chain("stopped", { stages: [ROUND, { ...FIX, endedAt: null }] }) }, finished)).toBe(NOW - 4 * MINUTE);
    expect(lineAge({ ...LOGIN, chain: chain("stopped") }, finished)).toBe(NOW - 4 * MINUTE);
  });

  it("counts the age of a running chain's line from the start of the stage it runs where nothing on the line needs the person, from what the line waits on where it waits, and between two stages the age of the pane the line reads where one stands, as the rule's row 8 gives it, and none where none stands", () => {
    // The round started 30 minutes ago, and the pane took its state at another time.
    for (const pane of [finished, working, undefined]) expect(lineAge(RUNNING, pane)).toBe(NOW - 30 * MINUTE);
    expect(stateWithAge(inboxLine(RUNNING, [finished], KINDS).state, lineAge(RUNNING, finished), NOW)).toBe("Working, 30 min");
    expect(lineAge(RUNNING, waiting)).toBe(NOW - 3 * MINUTE);
    expect(lineAge({ ...RUNNING, questions: [QUESTION] }, finished)).toBe(NOW - 12 * MINUTE);
    // Between two stages the newest one has ended.
    const between: WorkItem = { ...LOGIN, chain: chain("running", { stages: [ROUND] }) };
    expect(lineAge(between, finished)).toBe(NOW - 50 * MINUTE);
    expect(lineAge(between, undefined)).toBeNull();
    expect(lineAge(between, working)).toBe(NOW - 40 * MINUTE);
    expect(lineAge(between, waiting)).toBe(NOW - 3 * MINUTE);
    for (const workItem of [RESTED, PARKED]) expect(lineAge(workItem, finished)).toBe(NOW - 50 * MINUTE);
  });

  it("notifies of a chain that stopped since the window's lists were held, titled with the work item's title, with the words a waiting pane's notification has, and of none of a muted work item, of the work item whose view is in front, or of a chain the window already held as stopped", () => {
    const told = { workItemId: 1, title: "Fix the login bug", body: "Needs you" };
    expect(told.body).toBe(notificationFor(session(3, { state: "working" }), session(3, { state: "waiting" }), false, [LOGIN], KINDS)?.body);
    expect(chainNotifications([RUNNING, SEARCH], [STOPPED, SEARCH], undefined)).toEqual([told]);
    expect(chainNotifications([LOGIN], [STOPPED], undefined)).toEqual([told]);
    expect(chainNotifications([PARKED], [STOPPED], undefined)).toEqual([told]);
    // A work item the window did not hold at all held no stopped chain.
    expect(chainNotifications([], [STOPPED], undefined)).toEqual([told]);
    expect(chainNotifications([RUNNING, SEARCH], [STOPPED, { ...SEARCH, chain: chain("stopped") }], 2)).toEqual([told]);
    expect(chainNotifications([RUNNING], [{ ...STOPPED, muted: true }], undefined)).toEqual([]);
    expect(chainNotifications([RUNNING], [STOPPED], 1)).toEqual([]);
    expect(chainNotifications([STOPPED], [STOPPED], undefined)).toEqual([]);
    // The person who stopped a chain that waits pressed it themselves (#1248).
    const byPerson: WorkItem = { ...LOGIN, chain: chain("stopped", { stoppedByPerson: true }) };
    expect(chainNotifications([RESTED, SEARCH], [byPerson, { ...SEARCH, chain: chain("stopped") }], undefined)).toEqual([{ ...told, workItemId: 2, title: SEARCH.title }]);
    // A chain in another state tells nothing, whatever the window held of it.
    for (const rests of [RUNNING, RESTED, PARKED, LOGIN]) {
      expect(chainNotifications([STOPPED], [rests], undefined)).toEqual([]);
      expect(chainNotifications([LOGIN], [rests], undefined)).toEqual([]);
    }
  });

  it("says at the view's foot the sentence of the chain the daemon sent, in whichever state it stands, and nothing where no chain ran for the work item", () => {
    expect(chainSays(LOGIN)).toBe("");
    expect(chainSays(STOPPED)).toBe(STOPPED_SAYS);
    expect(chainSays(RESTED)).toBe("The inspector cleared 1a2b3c4, after round 1.");
    expect(chainSays(PARKED)).toBe("The work item waits for the answers to its questions.");
    expect(chainSays(RUNNING)).toBe("Review round 1 is running.");
  });

  it("leaves the foot's sentence to the place of the usage limit while the chain rests on it, and draws the session of the stage that ended at that limit with the mark of a wait and the words Usage limit, and a failed session of another stage as failed (S9, H1)", () => {
    const ended: ChainStage = { ...FIX, failure: "the usage limit of Work was reached, and it resets at 14:30", reached: "usage" };
    const held: WorkItem = { ...LOGIN, chain: chain("rested", { says: "Fix pass of round 1 ended at the usage limit of Work.", stages: [ROUND, ended], waits: "usage", resumesAt: NOW + 60 * MINUTE }) };
    expect(chainSays(held)).toBe("");
    // A chain at rest on no hold keeps its sentence at the foot.
    expect(chainSays({ ...held, chain: chain("rested", { says: "Review round 1 left nothing open." }) })).toBe("Review round 1 left nothing open.");
    const sessions = [headless(3, { state: "finished" }), headless(4, { state: "failed", error: "Claude AI usage limit reached" })];
    expect(headlessLines(sessions, held).map(({ id, mark, words, text }) => [id, mark, words, text])).toEqual([
      [4, "waiting", "Usage limit", "Claude AI usage limit reached"],
      [3, "finished", "finished", ""],
    ]);
    expect(headlessLines(sessions, STOPPED).map(({ id, mark, words }) => [id, mark, words])).toEqual([
      [4, "failed", "failed"],
      [3, "finished", "finished"],
    ]);
  });

  it("says at the view's foot that a running chain waits for the machine while the session of the stage it begins is queued, with how many go before it, and keeps the stage's sentence while only a session of the work item that no stage of its chain names waits (scenario 4)", () => {
    const queue = (ids: number[]): Machine => ({ ...MACHINE, agents: { ...MACHINE.agents, queue: ids } });
    // The running chain's stage is session 3.
    expect(stageAhead(RUNNING, queue([9, 3]))).toBe(1);
    expect(chainSays(RUNNING, stageAhead(RUNNING, queue([9, 3])))).toBe("Waiting for the machine (1 ahead)");
    expect(chainSays(RUNNING, stageAhead(RUNNING, queue([3])))).toBe("Waiting for the machine");
    // The stage works, and a session of the work item that no stage of its chain names waits: the foot keeps the stage's sentence.
    expect(stageAhead(RUNNING, queue([9]))).toBeNull();
    expect(chainSays(RUNNING, stageAhead(RUNNING, queue([9])))).toBe("Review round 1 is running.");
    expect(stageAhead(RUNNING, null)).toBeNull();
    // A chain that does not run waits for nothing, whatever its last stage's session is.
    expect(stageAhead(PARKED, queue([3]))).toBeNull();
    // A chain that stopped says why, whatever of the work item still waits.
    expect(chainSays(STOPPED, 1)).toBe(STOPPED_SAYS);
  });

  it("says in the line's second row that a session of the work item waits for the machine, with how many go before it, after a question and a stopped chain's sentence and before the stage and every other text, and the branch while a search is typed (scenario 4)", () => {
    expect(secondRow(RUNNING, finished, false, 2)).toEqual({ says: "machine", text: "Waiting for the machine (2 ahead)" });
    expect(secondRow(LOGIN, waiting, false, 0)).toEqual({ says: "machine", text: "Waiting for the machine" });
    expect(secondRow(LOGIN, undefined, false, 1)).toEqual({ says: "machine", text: "Waiting for the machine (1 ahead)" });
    expect(secondRow({ ...RUNNING, questions: [QUESTION] }, finished, false, 2)).toEqual({ says: "question", text: "Which base does the branch start from?" });
    expect(secondRow(STOPPED, finished, false, 2)).toEqual({ says: "chain", text: STOPPED_SAYS });
    expect(secondRow(RUNNING, finished, true, 2)).toEqual({ says: "branch", text: "owlery/fix-the-login-bug" });
    // The line's state is the one it had: the chain runs, so the line works.
    expect(inboxLine(RUNNING, [finished], KINDS).state).toBe("working");
  });

  it('draws a work item of a daemon of an earlier build, which sends no chain, as one no chain ran for, in its line and at its view\'s foot', () => {
    for (const sessions of [[], [finished], [working], [waiting]]) expect(inboxLine(EARLIER, sessions, KINDS)).toEqual(inboxLine(LOGIN, sessions, KINDS));
    expect(secondRow(EARLIER, finished, false)).toEqual(secondRow(LOGIN, finished, false));
    expect(lineAge(EARLIER, finished)).toBe(NOW - 50 * MINUTE);
    expect(chainNotifications([EARLIER], [EARLIER], undefined)).toEqual([]);
    expect(chainNotifications([EARLIER], [STOPPED], undefined)).toHaveLength(1);
    expect(chainSays(EARLIER)).toBe("");
  });
});

describe("a work item on its way back (#72, W6 and W11)", () => {
  const AT = "9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d";
  const STAGE: ChainStage = { kind: "round", round: 2, state: "working", failure: null, startedAt: NOW - MINUTE, endedAt: null, headlessId: 3, refusals: 0, gate: null };
  const chain = (state: Chain["state"], stages: ChainStage[], says = ""): Chain => ({ state, says, stages, since: NOW - MINUTE });
  const pullRequest = (checks: PullRequest["checks"]): PullRequest => ({ number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: AT, pushed: AT, checks, list: checks === "failed" ? [{ name: "lint", state: "failed", link: null }] : [], listCount: 1, readAt: 10, failure: null });
  const back = (cleared: string | null, more = true): WorkItem["cameBack"] => ({ events: [{ kind: "check", name: "records", batch: 1, close: "open" }, ...(more ? [{ kind: "comment" as const, name: "lee", batch: 1, close: "open" as const }] : [])], cleared });
  const lapsed: Inspection = { state: "lapsed", commit: AT, why: "The pass of the person's line comments, batch 1, is owed after the cleared commit `9e8d7c6`." };
  const cleared: Inspection = { state: "cleared", commit: AT, why: null };
  const on = (fields: Partial<WorkItem>): WorkItem => ({ ...LOGIN, pullRequest: pullRequest("failed"), ...fields });

  it("keeps the state and the row the rule gives, and names what came back before the words of the stage that runs, of the chain between two stages, of a stopped chain, of a chain that rests on the usage limit or on the work its build is built after, of the lapse while the batch waits, of the checks on the new head and of the inspection cleared again, with the release the merge waits for where it waits for one", () => {
    const rows: [WorkItem, string, string, string][] = [
      [on({ inspection: lapsed, cameBack: back(null), chain: chain("running", [STAGE]) }), "working", "stage", "Check records came back (and 1 more) · Proofer, round 2"],
      [on({ inspection: lapsed, cameBack: back(null), chain: chain("running", [{ ...STAGE, state: "finished", endedAt: NOW }]) }), "working", "stage", "Check records came back (and 1 more) · Between stages"],
      [on({ inspection: lapsed, cameBack: back(null), chain: chain("stopped", [STAGE], "The pass of batch 1 failed.") }), "waiting", "chain", "Check records came back (and 1 more) · The pass of batch 1 failed."],
      [on({ inspection: lapsed, cameBack: back(null), chain: { ...chain("rested", [STAGE], "Fix pass of round 1 ended at the usage limit of Work."), waits: "usage", resumesAt: NOW + MINUTE } }), "working", "chain", "Check records came back (and 1 more) · Fix pass of round 1 ended at the usage limit of Work."],
      [on({ inspection: lapsed, cameBack: back(null), chain: { ...chain("rested", [STAGE]), waits: "prerequisites", waitsFor: [{ issue: 7, says: "", person: true }] } }), "waiting", "chain", "Check records came back (and 1 more) · Build waits for #7"],
      [on({ inspection: lapsed, cameBack: back(null, false) }), "lapsed", "inspection", "Check records came back · Inspection lapsed, the batch waits for its pass"],
      [on({ inspection: cleared, cameBack: back(AT), pullRequest: pullRequest("pending") }), "working", "pull-request", "Check records came back (and 1 more) · Checks running on the new head"],
      [on({ inspection: cleared, cameBack: back(AT), pullRequest: pullRequest("passed") }), "cleared", "inspection", "Check records came back (and 1 more) · Cleared again"],
      [on({ inspection: cleared, cameBack: back(AT), pullRequest: { ...pullRequest("passed"), releaseHold: "0.8.0" } }), "cleared", "inspection", "Check records came back (and 1 more) · Cleared again, the merge waits for release 0.8.0"],
    ];
    for (const [workItem, state, says, text] of rows) {
      expect(inboxLine(workItem, [], KINDS).state, text).toBe(state);
      expect(secondRow(workItem, undefined, false), text).toEqual({ says, text });
    }
  });

  it("names what came back before the wait for the machine and before what a pane's stage or a pane says, and says the lapse as the batch waiting for its pass while a handed section stands open and as the inspection lapsed once each is closed (W6)", () => {
    const pass = on({ inspection: lapsed, cameBack: back(null), chain: chain("running", [STAGE]) });
    expect(secondRow(pass, undefined, false, 1)).toEqual({ says: "machine", text: "Check records came back (and 1 more) · Waiting for the machine (1 ahead)" });
    const working = session(2, { state: "working", stateSince: NOW - MINUTE, stateText: "Running the tests" });
    const waiting = session(2, { state: "waiting", stateSince: NOW - MINUTE, stateText: "May I run the tests?" });
    const panes: [WorkItem, SessionInfo, string][] = [
      [on({ inspection: lapsed, cameBack: back(null), paneStage: { kind: "fix-pass", round: 1, since: NOW - MINUTE } }), working, "pane-stage"],
      [on({ inspection: lapsed, cameBack: back(null) }), working, "pane"],
      [on({ inspection: lapsed, cameBack: back(null) }), waiting, "pane"],
    ];
    for (const [workItem, pane, why] of panes) {
      expect(inboxLine(workItem, [pane], KINDS).why, why).toBe(why);
      expect(secondRow(workItem, pane, false), why).toEqual({ says: "state", text: `Check records came back (and 1 more) · ${pane.stateText ?? ""}` });
    }
    // A row this build has no words for says what its pane says, and nothing of a way back it cannot place.
    expect(lineText(on({ inspection: lapsed, cameBack: back(null) }), { why: "a-later-row" }, working, false)).toEqual({ says: "state", text: "Running the tests" });
    const closed = (closes: ("open" | "fixed" | "rejected")[]): WorkItem["cameBack"] => ({ events: closes.map((close, at) => ({ kind: "check", name: at === 0 ? "records" : "lint", batch: 1, close })), cleared: null });
    expect(secondRow(on({ inspection: lapsed, cameBack: closed(["fixed", "rejected"]) }), undefined, false)).toEqual({ says: "inspection", text: "Check records came back (and 1 more) · Inspection lapsed" });
    expect(secondRow(on({ inspection: lapsed, cameBack: closed(["fixed", "open"]) }), undefined, false)).toEqual({ says: "inspection", text: "Check records came back (and 1 more) · Inspection lapsed, the batch waits for its pass" });
  });

  it("names what came back on no row but the inspection cleared again once the way back ended, with its pull request finished, merged or closed, or none read, and still names it before the inspection cleared again whatever the pull request's checks say, and while a check that failed at the new head holds the way open", () => {
    const working = session(2, { state: "working", stateSince: NOW - MINUTE, stateText: "Running the tests" });
    const waiting = session(2, { state: "waiting", stateSince: NOW - MINUTE, stateText: "May I run the tests?" });
    const ends: [string, WorkItem][] = [
      ["checks passed", on({ inspection: cleared, cameBack: back(AT), pullRequest: pullRequest("passed") })],
      ["merged", on({ inspection: cleared, cameBack: back(AT), pullRequest: { ...pullRequest("passed"), state: "merged" } })],
      ["no pull request", on({ inspection: cleared, cameBack: back(AT), pullRequest: null })],
    ];
    for (const [end, ended] of ends) {
      expect(secondRow(ended, working, false), end).toEqual({ says: "state", text: "Running the tests" });
      expect(secondRow(ended, waiting, false), end).toEqual({ says: "state", text: "May I run the tests?" });
      expect(secondRow({ ...ended, paneStage: { kind: "fix-pass", round: 1, since: NOW - MINUTE } }, working, false), end).toEqual({ says: "state", text: "Running the tests" });
      expect(secondRow(ended, undefined, false, 1), end).toEqual({ says: "machine", text: "Waiting for the machine (1 ahead)" });
      expect(secondRow({ ...ended, chain: chain("running", [STAGE]) }, undefined, false), end).toEqual({ says: "stage", text: "Proofer, round 2" });
      expect(secondRow({ ...ended, chain: chain("running", [{ ...STAGE, state: "finished", endedAt: NOW }]) }, working, false), end).toEqual({ says: "state", text: "Running the tests" });
      // The merge ended what the chain stopped at or waited for, so the row says no more of either (#2074).
      const over = end === "merged" ? { says: "pull-request", text: "Merged" } : null;
      expect(secondRow({ ...ended, chain: chain("stopped", [STAGE], "The merge failed.") }, undefined, false), end).toEqual(over ?? { says: "chain", text: "The merge failed." });
      expect(secondRow({ ...ended, chain: { ...chain("rested", [STAGE], "Merge ended at the usage limit of Work."), waits: "usage" } }, undefined, false), end).toEqual(over ?? { says: "chain", text: "Merge ended at the usage limit of Work." });
    }
    expect(secondRow(ends[0]![1], undefined, false)).toEqual({ says: "inspection", text: "Check records came back (and 1 more) · Cleared again" });
    // A comment that came back lapses the inspection while the pull request's checks passed, and the way back runs until it clears again.
    expect(secondRow(on({ inspection: lapsed, cameBack: back(null), pullRequest: pullRequest("passed"), chain: chain("running", [STAGE]) }), undefined, false)).toEqual({ says: "stage", text: "Check records came back (and 1 more) · Proofer, round 2" });
    // A check that failed at the new head, or checks that still run there, hold the way back open after the inspection cleared again.
    expect(secondRow(on({ inspection: cleared, cameBack: back(AT) }), working, false)).toEqual({ says: "state", text: "Check records came back (and 1 more) · Running the tests" });
    expect(secondRow(on({ inspection: cleared, cameBack: back(AT), pullRequest: pullRequest("pending") }), undefined, false, 1)).toEqual({ says: "machine", text: "Check records came back (and 1 more) · Waiting for the machine (1 ahead)" });
  });

  it("says a check that failed at the new head as it says one otherwise, and every row as before where nothing came back", () => {
    expect(secondRow(on({ inspection: cleared, cameBack: back(AT) }), undefined, false)).toEqual({ says: "pull-request", text: "Check failed: lint" });
    expect(secondRow(on({ inspection: lapsed, cameBack: null }), undefined, false)).toEqual({ says: "inspection", text: "Inspection lapsed" });
    expect(secondRow(on({ inspection: cleared, cameBack: null, pullRequest: pullRequest("passed") }), undefined, false)).toEqual({ says: "inspection", text: "Cleared" });
    expect(secondRow(on({ inspection: cleared, cameBack: null, pullRequest: pullRequest("pending") }), undefined, false)).toEqual({ says: "pull-request", text: "Checks running" });
    expect(secondRow(on({ inspection: lapsed, chain: chain("running", [STAGE]) }), undefined, false)).toEqual({ says: "stage", text: "Proofer, round 2" });
  });
});

describe("a work item whose branch took another work item's unmerged commits (#457)", () => {
  const MINUTE = 60_000;
  const NOW = 100 * MINUTE;
  const AT = "7c1e0d2f9a8b3c4d5e6f7a8b9c0d1e2f3a4b5c6d";
  const COMMIT = "4b9d2e1a0c3f5e6d7a8b9c0d1e2f3a4b5c6d7e8f";
  const SAYS = "Commit 7c1e0d2 took 4b9d2e1, a commit of the work item 1795388800-other that the base does not hold, and the pull request check refuses its trailer. Rebuild the branch without 7c1e0d2: read that work with `git show <branch>:<path>`, and merge the base once that work has squash-merged.";
  const TOOK: TakenWork = { at: AT, commit: COMMIT, workItem: "1795388800-other", says: SAYS };
  const pullRequest = (state: PullRequest["state"]): PullRequest => ({ number: 12, url: "https://github.com/o/project/pull/12", state, head: AT, pushed: AT, checks: "passed", list: [], listCount: 0, readAt: 1, failure: null });
  const TAKEN: WorkItem = { ...LOGIN, took: TOOK };
  const OPEN: WorkItem = { ...TAKEN, pullRequest: pullRequest("open") };
  const MERGED: WorkItem = { ...TAKEN, pullRequest: pullRequest("merged") };
  const QUESTION: Question = { id: 1, asks: "Which base does the branch start from?", grounds: "No document names the base of a hotfix.", by: "crafter", options: [], default: null, answer: null, since: NOW - 12 * MINUTE };
  const STOPPED_SAYS = "The fix pass of round 1 failed: the session reached its time limit and was stopped.";
  const STOPPED: Chain = { state: "stopped", says: STOPPED_SAYS, stages: [], since: NOW - 4 * MINUTE };
  const working = session(2, { state: "working", stateSince: NOW - 40 * MINUTE, stateText: "Running the tests" });
  const finished = session(2, { state: "finished", stateSince: NOW - 50 * MINUTE, stateText: "The form is done." });

  it("gives the line the state waiting, whatever its panes say, with no pull request and with an open one, so that it stands among those that need the person, and the merged pull request's state once its pull request merged", () => {
    for (const sessions of [[], [finished], [working], [session(2, { state: "waiting" })]]) {
      expect(inboxLine(TAKEN, sessions, KINDS).state).toBe("waiting");
      expect(inboxLine(OPEN, sessions, KINDS).state).toBe("waiting");
      expect(inboxLine(MERGED, sessions, KINDS)).toEqual(inboxLine({ ...MERGED, took: null }, sessions, KINDS));
    }
    expect(inboxLine(MERGED, [], KINDS).state).toBe("finished");
    // A reading that names nothing, and a daemon of an earlier build that sends none, leave the line as it was.
    expect(inboxLine({ ...LOGIN, took: null }, [working], KINDS)).toEqual(inboxLine(LOGIN, [working], KINDS));
    const entries = workItemEntries([SEARCH, TAKEN], [finished, session(3, { workItemId: 2, state: "working" })], KINDS);
    expect(inboxGroups(entries).map((group) => [group.heading, group.entries.map((entry) => entry.workItem.id)])).toEqual([["Needs you", [1]], ["Working", [2]]]);
  });

  it("says the reading's sentence in the line's second row after a parked work item's question and a stopped chain's sentence, before what its agent says and the pull request's words, and not once the pull request merged or while a search is typed", () => {
    for (const workItem of [TAKEN, OPEN]) {
      for (const pane of [finished, working, undefined]) expect(secondRow(workItem, pane, false)).toEqual({ says: "took", text: SAYS });
    }
    expect(secondRow({ ...OPEN, questions: [QUESTION] }, finished, false)).toEqual({ says: "question", text: "Which base does the branch start from?" });
    expect(secondRow({ ...OPEN, chain: STOPPED }, finished, false)).toEqual({ says: "chain", text: STOPPED_SAYS });
    expect(secondRow(MERGED, finished, false)).toEqual({ says: "pull-request", text: "Merged" });
    expect(secondRow(OPEN, finished, true)).toEqual({ says: "branch", text: "owlery/fix-the-login-bug" });
    expect(secondRow({ ...LOGIN, took: null }, finished, false)).toEqual(secondRow(LOGIN, finished, false));
  });

  it("says after Merged how many commits the branch holds past the merge, and Merged alone where the daemon sends none or cannot tell, on a line that is finished either way (S8, S9, S12, S14 of #2013)", () => {
    const line = (sinceMerge?: WorkItem["sinceMerge"]) => {
      const workItem = { ...MERGED, ...(sinceMerge === undefined ? {} : { sinceMerge }) };
      return [inboxLine(workItem, [], KINDS).state, secondRow(workItem, undefined, false).text];
    };
    expect(line({ commits: 2 })).toEqual(["finished", "Merged, 2 commits since"]);
    expect(line({ commits: 1 })).toEqual(["finished", "Merged, 1 commit since"]);
    expect(line({ commits: null })).toEqual(["finished", "Merged"]);
    expect(line()).toEqual(["finished", "Merged"]);
  });

  it("gives the line no age of its own, since the daemon keeps no time of the reading, and the age of a parked question or a stopped chain where one comes first", () => {
    for (const pane of [finished, working, undefined]) {
      expect(lineAge(TAKEN, pane)).toBeNull();
      expect(lineAge(OPEN, pane)).toBeNull();
    }
    expect(lineAge({ ...TAKEN, questions: [QUESTION] }, finished)).toBe(NOW - 12 * MINUTE);
    expect(lineAge({ ...TAKEN, chain: STOPPED }, finished)).toBe(NOW - 4 * MINUTE);
    expect(lineAge(MERGED, finished)).toBe(lineAge({ ...MERGED, took: null }, finished));
  });

  it("gives the preview and the view the reading whole while the line waits for it, with no pull request and with an open one, and none once the pull request merged, for a reading that names nothing, or from a daemon of an earlier build", () => {
    expect(tookUnmerged(TAKEN)).toEqual(TOOK);
    expect(tookUnmerged(OPEN)).toEqual(TOOK);
    expect(tookUnmerged(MERGED)).toBeNull();
    expect(tookUnmerged({ ...LOGIN, took: null })).toBeNull();
    expect(tookUnmerged(LOGIN)).toBeNull();
  });
});

describe("runFilesMark", () => {
  const holding = (...stages: Partial<ChainStage>[]): WorkItem => ({ ...LOGIN, chain: { state: "running", says: "", since: NOW, stages: stages.map((fields) => ({ kind: "build", round: 1, state: "working", failure: null, startedAt: NOW, endedAt: null, headlessId: 3, refusals: 0, gate: null, ...fields })) } });

  it("says that the newest stage wrote a file that runs, naming each path to a pointer and a screen reader (#469, L5)", () => {
    expect(runFilesMark(holding({ runFiles: [".vscode/tasks.json", ".claude/settings.json"] }))).toEqual({ text: "Wrote a file that runs", says: "Wrote a file that runs: .vscode/tasks.json, .claude/settings.json" });
  });

  it("says nothing of a stage that holds none, as one of an earlier build, of a stage before the newest, and of a work item with no chain", () => {
    const none = { text: "", says: "" };
    expect([holding({}), holding({ runFiles: [".mcp.json"] }, { kind: "round" }), holding(), LOGIN].map(runFilesMark)).toEqual([none, none, none, none]);
  });
});

describe("setupMark", () => {
  it("says Setting up while the setup runs and Setup failed where it failed, and nothing where it succeeded or none was named", () => {
    expect(setupMark({ ...LOGIN, setup: RUNNING_SETUP })).toBe("Setting up");
    expect(setupMark({ ...LOGIN, setup: { ...RUNNING_SETUP, state: "failed", exitCode: 3, endedAt: 2000 } })).toBe("Setup failed");
    expect(setupMark({ ...LOGIN, setup: { ...RUNNING_SETUP, state: "succeeded", exitCode: 0, endedAt: 2000 } })).toBe("");
    expect(setupMark(LOGIN)).toBe("");
  });

  it("changes neither the line's state nor its group", () => {
    const sessions = [session(4, { state: "working" })];
    for (const setup of [RUNNING_SETUP, { ...RUNNING_SETUP, state: "failed" as const }]) {
      const line = inboxLine({ ...LOGIN, setup }, sessions, KINDS);
      expect(line).toEqual(inboxLine(LOGIN, sessions, KINDS));
      expect(inboxGroups([{ line }]).map(({ heading }) => heading)).toEqual(inboxGroups([{ line: inboxLine(LOGIN, sessions, KINDS) }]).map(({ heading }) => heading));
    }
  });
});

describe("lineSession", () => {
  it("gives the pane a line reads its state from, and nothing where no live pane of the work item reports one", () => {
    const sessions = [session(2, { state: "finished" }), session(4, { state: "waiting", stateSince: 900 }), session(5, { kind: "shell" })];
    expect(lineSession(LOGIN, sessions, KINDS)).toBe(sessions[1]);
    expect(lineSession(SEARCH, sessions, KINDS)).toBeUndefined();
  });
});

describe("workItemEntries", () => {
  it("gives each work item with its line and the pane the line reads, in the daemon's order", () => {
    const sessions = [session(3, { workItemId: 2, state: "working" })];
    expect(workItemEntries([LOGIN, SEARCH], sessions, KINDS)).toEqual([
      { workItem: LOGIN, line: inboxLine(LOGIN, sessions, KINDS), session: undefined },
      { workItem: SEARCH, line: inboxLine(SEARCH, sessions, KINDS), session: sessions[0] },
    ]);
  });
});

describe("stateWithAge", () => {
  it("says the state in its heading's words and how long it has lasted", () => {
    expect(stateWithAge("waiting", NOW - 12 * MINUTE, NOW)).toBe("Needs you, 12 min");
    expect(stateWithAge("finished", NOW - 3 * HOUR, NOW)).toBe("Finished, 3 h");
  });

  it("says the state alone where it has no time, and that no agent runs where there is no state", () => {
    expect(stateWithAge("working", null, NOW)).toBe("Working");
    expect(stateWithAge(null, null, NOW)).toBe("Asleep");
  });
});

/** A question an agent asks with two choices, and one that takes more than one choice. */
const DATES: AskedQuestion = { asks: "Which library formats the dates?", options: [{ label: "date-fns", implies: "Small functions, one import each." }, { label: "dayjs", implies: "" }], multiple: false };
const CHECKS: AskedQuestion = { asks: "Which checks run before a commit?", options: [{ label: "Lint", implies: "" }, { label: "Types", implies: "tsc --noEmit" }], multiple: true };

describe("stateSays", () => {
  it("gives a finished agent's last message under the label of its pane's kind and the word said", () => {
    expect(stateSays(session(3, { state: "finished", stateText: "The login form is fixed." }), KINDS)).toEqual({ head: "Claude Code said", text: "The login form is fixed.", waiting: false, questions: [] });
  });

  it("gives what a waiting agent tells the person under the word asks", () => {
    expect(stateSays(session(3, { state: "waiting", stateText: "May I run the tests?" }), KINDS)).toEqual({ head: "Claude Code asks", text: "May I run the tests?", waiting: true, questions: [] });
  });

  it("says which tool a waiting agent asks for where its event carried the tool's name and no text", () => {
    expect(stateSays(session(3, { state: "waiting", stateTool: "Bash" }), KINDS)).toEqual({ head: "Claude Code asks", text: "Asks to use Bash", waiting: true, questions: [] });
    expect(stateSays(session(3, { state: "waiting", stateText: "May I?", stateTool: "Bash" }), KINDS)?.text).toBe("May I?");
  });

  it("names a tool for a waiting agent alone", () => {
    expect(stateSays(session(3, { state: "finished", stateTool: "Bash" }), KINDS)).toBeNull();
    expect(stateSays(session(3, { state: "working", stateTool: "Bash" }), KINDS)).toBeNull();
  });

  it("gives nothing where the pane carries neither, where it has no state and where the work item has no such pane", () => {
    expect(stateSays(session(3, { state: "waiting" }), KINDS)).toBeNull();
    expect(stateSays(session(3, { stateText: "left over" }), KINDS)).toBeNull();
    expect(stateSays(undefined, KINDS)).toBeNull();
  });

  it("reads the label from the daemon's list, and gives the kind as the daemon spells it where the list does not hold it", () => {
    expect(stateSays(session(3, { state: "finished", stateText: "Done." }), [{ kind: "claude", label: "The agent", reportsState: true, continues: true }])?.head).toBe("The agent said");
    expect(stateSays(session(3, { state: "finished", stateText: "Done." }), [])?.head).toBe("claude said");
  });

  it("gives nothing for a pane of a daemon of an earlier build, which sends neither field", () => {
    const { stateText: _text, stateTool: _tool, ...old } = session(3, { state: "waiting" });
    expect(stateSays(old as SessionInfo, KINDS)).toBeNull();
  });

  it("gives the questions a waiting agent asks, each with its choices and whether more than one may be chosen, and none where its event asked none", () => {
    expect(stateSays(session(3, { state: "waiting", stateText: DATES.asks, stateQuestions: [DATES, CHECKS] }), KINDS)).toEqual({ head: "Claude Code asks", text: DATES.asks, waiting: true, questions: [DATES, CHECKS] });
    expect(stateSays(session(3, { state: "waiting", stateText: "May I run the tests?", stateQuestions: null }), KINDS)?.questions).toEqual([]);
    // A daemon of an earlier build sends no such field.
    const { stateQuestions: _questions, ...old } = session(3, { state: "waiting", stateText: "May I run the tests?" });
    expect(stateSays(old as SessionInfo, KINDS)).toEqual({ head: "Claude Code asks", text: "May I run the tests?", waiting: true, questions: [] });
  });

  it("says under a question that takes more than one choice that more than one may be chosen, and nothing under one that takes one", () => {
    expect(choiceNote(CHECKS)).toBe("More than one may be chosen.");
    expect(choiceNote(DATES)).toBe("");
  });
});

describe("lineText", () => {
  const two = { ...LOGIN, newCommits: 2, commits: [commit("b2b2b2b", "Check the token"), commit("a1a1a1a", "Add the form")] };

  it("says that the route took no inspection where the head owes the step reviewed, before a commit's subject, gives the line the state finished from its pane's time, and says it at the view's foot (scenario 8)", () => {
    const reviewed = { ...two, inspection: null, reviewed: "c".repeat(40), route: { route: "review" as const, destination: "stop" as const } };
    expect(secondRow(reviewed, undefined, false)).toEqual({ says: "inspection", text: "Reviewed: the route takes no inspection" });
    expect(REVIEWED_LINE).toBe("Reviewed: the route takes no inspection");
    expect(inboxLine(reviewed, [], KINDS).state).toBe("finished");
    // The line's age is its pane's: the daemon keeps no time of the head's reading.
    expect(lineAge(reviewed, session(3, { state: "finished", stateSince: 5 }))).toBe(5);
    // The view's foot says the words at its head, through the inspection's place.
    expect(untakenSays(reviewed)).toBe(REVIEWED_LINE);
    expect(inspectionShown(reviewed.inspection, untakenSays(reviewed))).toEqual({ state: "untaken", words: REVIEWED_LINE, why: "" });
    expect([secondRow(two, undefined, false).says, untakenSays(two), untakenSays({ ...reviewed, inspection: { state: "cleared", commit: "c".repeat(40), why: null } })]).toEqual(["commit", null, null]);
  });

  it("says that the person's look decides it is done in place of the review's words where the head owes the step reviewed under a route the orchestrator judged direct, and the review's words under the review alone it judged", () => {
    const judged = { day: "2026-11-29", read: "c".repeat(40), by: "orchestrator" as const, grounds: "Done is the person's eye." };
    const direct = { ...two, inspection: null, reviewed: "c".repeat(40), route: { route: "direct" as const, destination: "pull-request" as const, left: { judged } } };
    expect(DIRECT_LINE).toBe("Direct: your look decides it is done");
    expect(secondRow(direct, undefined, false)).toEqual({ says: "inspection", text: DIRECT_LINE });
    expect(untakenSays(direct)).toBe(DIRECT_LINE);
    const review = { ...direct, route: { ...direct.route, route: "review" as const } };
    expect([secondRow(review, undefined, false).text, untakenSays(review)]).toEqual([REVIEWED_LINE, REVIEWED_LINE]);
  });

  it("says the question a waiting agent asks and the labels of its choices, with how many more questions it asks", () => {
    const asking = (stateQuestions: AskedQuestion[]) => session(3, { state: "waiting", stateText: stateQuestions[0]?.asks ?? null, stateQuestions });
    expect(secondRow(two, asking([DATES]), false)).toEqual({ says: "state", text: "Which library formats the dates? date-fns · dayjs" });
    expect(secondRow(two, asking([DATES, CHECKS]), false)).toEqual({ says: "state", text: "Which library formats the dates? date-fns · dayjs (and 1 more question)" });
    expect(secondRow(two, asking([CHECKS, DATES, DATES]), false)).toEqual({ says: "state", text: "Which checks run before a commit? Lint · Types (and 2 more questions)" });
    expect(secondRow(two, asking([{ ...DATES, options: [] }]), false)).toEqual({ says: "state", text: "Which library formats the dates?" });
    // A daemon of an earlier build sends no such field, and the line says the state's text.
    const { stateQuestions: _questions, ...old } = asking([DATES]);
    expect(secondRow(two, old as SessionInfo, false)).toEqual({ says: "state", text: "Which library formats the dates?" });
  });

  it("keeps a parked work item's question before the question an agent asks, and the branch while a search is typed", () => {
    const asking = session(3, { state: "waiting", stateText: DATES.asks, stateQuestions: [DATES] });
    const parked: Question = { id: 1, asks: "Which base does the branch start from?", grounds: "No document names it.", by: "inspector", options: [], default: null, answer: null, since: null };
    expect(secondRow({ ...two, questions: [parked] }, asking, false)).toEqual({ says: "question", text: "Which base does the branch start from?" });
    expect(secondRow(two, asking, true)).toEqual({ says: "branch", text: "owlery/fix-the-login-bug" });
  });

  it("says what the agent's state carried where it carried a text or, while it waits, a tool's name", () => {
    expect(secondRow(two, session(3, { state: "waiting", stateText: "May I run the tests?" }), false)).toEqual({ says: "state", text: "May I run the tests?" });
    expect(secondRow(two, session(3, { state: "waiting", stateTool: "Bash" }), false)).toEqual({ says: "state", text: "Asks to use Bash" });
  });

  it("says the newest commit's subject where the state carried nothing, and for a work item with no agent", () => {
    expect(secondRow(two, session(3, { state: "working" }), false)).toEqual({ says: "commit", text: "Check the token" });
    expect(secondRow(two, undefined, false)).toEqual({ says: "commit", text: "Check the token" });
  });

  it("says the branch where there is no commit, none was read, or the daemon is of an earlier build and sends none", () => {
    const branch = { says: "branch", text: "owlery/fix-the-login-bug" };
    expect(secondRow({ ...LOGIN, commits: [] }, undefined, false)).toEqual(branch);
    expect(secondRow(LOGIN, undefined, false)).toEqual(branch);
    const { commits: _commits, ...old } = LOGIN;
    expect(secondRow(old as WorkItem, undefined, false)).toEqual(branch);
  });

  it("says that a work item has no branch yet, where it would say the branch, and while a search is typed", () => {
    const none = { ...LOGIN, branch: null, ownsBranch: false };
    expect([secondRow(none, undefined, false), secondRow({ ...none, newCommits: 2, commits: two.commits }, undefined, true)]).toEqual([
      { says: "branch", text: "No branch yet" },
      { says: "branch", text: "No branch yet" },
    ]);
  });

  it("says the branch while a search is typed, whatever else it could say, so that the letters that match in it show", () => {
    expect(secondRow(two, session(3, { state: "waiting", stateText: "May I run the tests?" }), true)).toEqual({ says: "branch", text: "owlery/fix-the-login-bug" });
  });
});

describe("gainedSince and lineBadge", () => {
  function look(workItems: WorkItem[]): Look {
    return { at: 1000, sessions: [], workItems };
  }

  it("counts the commits a branch gained since the look, and says them as a line's badge", () => {
    const before = look([{ ...LOGIN, newCommits: 1 }]);
    expect(gainedSince({ ...LOGIN, newCommits: 3 }, before)).toBe(2);
    expect(lineBadge({ ...LOGIN, newCommits: 3 }, before)).toBe("2 new");
    expect(lineBadge({ ...LOGIN, newCommits: 2 }, before)).toBe("1 new");
    // The badge counts every commit since the look, a commit of the records among them, whatever the count of the build's commits (#570 S7).
    expect(gainedSince({ ...LOGIN, newCommits: 3, buildCommits: 0 }, before)).toBe(2);
    expect(lineBadge({ ...LOGIN, newCommits: 3, buildCommits: 1 }, look([{ ...LOGIN, newCommits: 1, buildCommits: 1 }]))).toBe("2 new");
  });

  it("counts every commit of a work item the look does not hold, which was made since", () => {
    expect(gainedSince({ ...SEARCH, newCommits: 4 }, look([{ ...LOGIN, newCommits: 1 }]))).toBe(4);
  });

  it("gives none, and no badge, where the branch gained none, lost some, or no look is recorded", () => {
    const before = look([{ ...LOGIN, newCommits: 3 }]);
    expect(lineBadge({ ...LOGIN, newCommits: 3 }, before)).toBe("");
    expect(gainedSince({ ...LOGIN, newCommits: 1 }, before)).toBe(0);
    expect(gainedSince({ ...LOGIN, newCommits: 3 }, null)).toBe(0);
    expect(lineBadge({ ...LOGIN, newCommits: 3 }, null)).toBe("");
  });

  it("reads a count the daemon did not give, in the look or now, as no gain", () => {
    expect(gainedSince({ ...LOGIN, newCommits: null }, look([{ ...LOGIN, newCommits: 3 }]))).toBe(0);
    expect(gainedSince({ ...LOGIN, newCommits: 3 }, look([{ ...LOGIN, newCommits: null }]))).toBe(0);
    expect(gainedSince({ ...SEARCH, newCommits: null }, look([]))).toBe(0);
  });
});

describe("a work item's pull request", () => {
  const HEAD = "3f2a9c1e5b7d9f01a2c4e6f8091b3d5f7a9c1e3b";
  const URL = "https://github.com/owner/project/pull/12";
  const pullRequest = (fields: Partial<PullRequest> = {}): PullRequest => ({ number: 12, url: URL, state: "open", head: HEAD, pushed: HEAD, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, ...fields });
  const BUILD_FAILED = { name: "build", state: "failed", link: "https://github.com/owner/project/runs/2" } as const;
  const INSPECTION_PASSED = { name: "inspection", state: "passed", link: "https://github.com/owner/project/runs/1" } as const;
  const with_ = (fields: Partial<PullRequest>): WorkItem => ({ ...LOGIN, pullRequest: pullRequest(fields) });
  const PENDING = with_({ checks: "pending", list: [{ name: "inspection", state: "pending", link: null }], listCount: 1 });
  const PASSED = with_({ checks: "passed", list: [INSPECTION_PASSED], listCount: 1 });
  const FAILED = with_({ checks: "failed", list: [BUILD_FAILED, { name: "lint", state: "failed", link: null }, INSPECTION_PASSED], listCount: 3 });
  const OPEN = with_({});
  const MERGED = with_({ state: "merged", checks: "passed", list: [INSPECTION_PASSED], listCount: 1 });
  const CLOSED = with_({ state: "closed" });
  const RESTS: Chain = { state: "rested", says: "Pull request #12 is open.", since: 5, stages: [] };

  it("gives the line the state of the pull request's checks where no pane and no chain says more: working while they run, waiting where one failed, finished where they passed or there are none, and finished for a merged and a closed pull request", () => {
    expect([PENDING, FAILED, PASSED, OPEN, MERGED, CLOSED].map((workItem) => inboxLine(workItem, [], KINDS).state)).toEqual(["working", "waiting", "finished", "finished", "finished", "finished"]);
    // A finished pane and a chain that rests say no more than the pull request.
    expect(inboxLine({ ...FAILED, chain: RESTS }, [session(2, { state: "finished" })], KINDS).state).toBe("waiting");
    const entries = workItemEntries([PENDING, { ...FAILED, id: 2 }, { ...PASSED, id: 3 }], [], KINDS);
    expect(inboxSummary(entries.map((entry) => entry.line))).toBe("1 needs you, 1 working, 1 finished");
    // The finished pane's time is not the time the check failed, and the daemon reads none, so the line says no age.
    expect(lineAge({ ...FAILED, chain: RESTS }, session(2, { state: "finished", stateSince: 40 }))).toBeNull();
    expect(lineAge(LOGIN, session(2, { state: "finished", stateSince: 40 }))).toBe(40);
    expect(lineAge(FAILED, session(2, { state: "working", stateSince: 50 }))).toBe(50);
  });

  it("says the result in the line's second row, and names the first failed check", () => {
    const said = (workItem: WorkItem) => secondRow({ ...workItem, commits: [{ hash: "a".repeat(40), subject: "feat: greet", at: 1, added: null, removed: null } as CommitInfo] }, undefined, false);
    expect([PENDING, FAILED, PASSED, OPEN, MERGED, CLOSED].map((workItem) => said(workItem))).toEqual([
      { says: "pull-request", text: "Checks running" },
      { says: "pull-request", text: "Check failed: build" },
      { says: "pull-request", text: "Checks passed" },
      { says: "pull-request", text: "Pull request open" },
      { says: "pull-request", text: "Merged" },
      { says: "pull-request", text: "Closed" },
    ]);
    // The first failed check is named, wherever it stands in the list.
    expect(said(with_({ checks: "failed", list: [INSPECTION_PASSED, BUILD_FAILED], listCount: 2 })).text).toBe("Check failed: build");
    // A search shows the branch, as it does on every line.
    expect(secondRow(FAILED, undefined, true)).toEqual({ says: "branch", text: LOGIN.branch });
    // A work item without a pull request says what it said before.
    expect(secondRow({ ...LOGIN, chain: RESTS }, undefined, false)).toEqual({ says: "branch", text: LOGIN.branch });
  });

  it("says in the line and in the view how many kept checks GitHub skipped, \"Skipped\" with the mark no-agent on each such row, and \"Checks skipped\" where every check GitHub listed is skipped (#1375, S5, S6)", () => {
    const skipped = (name: string) => ({ name, state: "skipped", link: `https://github.com/owner/project/runs/${name}` }) as const;
    const said = (workItem: WorkItem) => secondRow({ ...workItem, commits: [{ hash: "a".repeat(40), subject: "feat: greet", at: 1, added: null, removed: null } as CommitInfo] }, undefined, false).text;
    const some = with_({ checks: "passed", list: [skipped("unit"), skipped("app"), INSPECTION_PASSED], listCount: 3 });
    const every = with_({ checks: "passed", list: [skipped("unit"), skipped("app")], listCount: 2 });
    expect([some, every, PASSED].map(said)).toEqual(["Checks passed, 2 skipped", "Checks skipped", "Checks passed"]);
    expect([some, every, PASSED].map((workItem) => pullRequestFacts(workItem)?.checks)).toEqual(["Checks passed, 2 skipped", "Checks skipped", "Checks passed"]);
    expect(pullRequestFacts(some)?.rows).toEqual([
      { name: "unit", check: "unit", mark: "no-agent", words: "Skipped", link: "https://github.com/owner/project/runs/unit" },
      { name: "app", check: "app", mark: "no-agent", words: "Skipped", link: "https://github.com/owner/project/runs/app" },
      { name: "inspection", check: "inspection", mark: "finished", words: "Passed", link: INSPECTION_PASSED.link },
    ]);
    // A skipped check beside a running or a failed one leaves the words of that result.
    expect(said(with_({ checks: "pending", list: [{ name: "build", state: "pending", link: null }, skipped("unit")], listCount: 2 }))).toBe("Checks running");
    expect(said(with_({ checks: "failed", list: [BUILD_FAILED, skipped("unit")], listCount: 2 }))).toBe("Check failed: build");
    // A list cut at 50 whose every kept check is skipped may have left a passed one out, so it says no check passed.
    const cut = with_({ checks: "passed", list: Array.from({ length: 50 }, (_, index) => skipped(`skipped-${String(index)}`)), listCount: 51 });
    expect(said(cut)).toBe("50 or more checks skipped");
    expect(pullRequestFacts(cut)?.checks).toBe("50 or more checks skipped");
  });

  it("says in the line and in the view how many kept checks concluded neutral, \"Neutral\" with the mark no-agent on each such row, and never that a check passed where none did (#1383, S5, S6)", () => {
    const neutral = (name: string) => ({ name, state: "neutral", link: `https://github.com/owner/project/runs/${name}` }) as const;
    const skipped = (name: string) => ({ name, state: "skipped", link: null }) as const;
    const said = (workItem: WorkItem) => secondRow({ ...workItem, commits: [{ hash: "a".repeat(40), subject: "feat: greet", at: 1, added: null, removed: null } as CommitInfo] }, undefined, false).text;
    const cases: [PullRequest["list"], number, string][] = [
      [[neutral("inspection"), INSPECTION_PASSED], 2, "Checks passed, 1 neutral"],
      [[neutral("inspection"), skipped("unit"), INSPECTION_PASSED], 3, "Checks passed, 1 neutral, 1 skipped"],
      [[neutral("inspection"), neutral("lint"), skipped("unit"), skipped("app"), skipped("slow"), INSPECTION_PASSED], 6, "Checks passed, 2 neutral, 3 skipped"],
      [[neutral("inspection")], 1, "1 check neutral"],
      [[neutral("inspection"), neutral("lint")], 2, "2 checks neutral"],
      [[neutral("inspection"), skipped("unit"), skipped("app")], 3, "1 check neutral, 2 skipped"],
      [[neutral("inspection")], 51, "1 or more checks neutral"],
      [[neutral("inspection"), skipped("unit")], 51, "1 check neutral, 1 or more skipped"],
      [[skipped("unit"), skipped("app"), INSPECTION_PASSED], 3, "Checks passed, 2 skipped"],
    ];
    for (const [list, listCount, words] of cases) {
      const workItem = with_({ checks: "passed", list, listCount });
      expect(said(workItem), words).toBe(words);
      expect(pullRequestFacts(workItem)?.checks, words).toBe(words);
    }
    expect(pullRequestFacts(with_({ checks: "passed", list: [neutral("inspection"), INSPECTION_PASSED], listCount: 2 }))?.rows).toEqual([
      { name: "inspection", check: "inspection", mark: "no-agent", words: "Neutral", link: "https://github.com/owner/project/runs/inspection" },
      { name: "inspection", check: "inspection", mark: "finished", words: "Passed", link: INSPECTION_PASSED.link },
    ]);
    // A neutral check beside a running or a failed one leaves the words of that result.
    expect(said(with_({ checks: "pending", list: [{ name: "build", state: "pending", link: null }, neutral("inspection")], listCount: 2 }))).toBe("Checks running");
    expect(said(with_({ checks: "failed", list: [BUILD_FAILED, neutral("inspection")], listCount: 2 }))).toBe("Check failed: build");
  });

  it("lists in the view the pull request's number with its address, its state, the result of its checks, each check with its mark, its state's word and its address, how many more checks there are, why Owlery held a merge it was delegated, and why the last read failed", () => {
    const passed = { name: "inspection", check: "inspection", mark: "finished", words: "Passed", link: INSPECTION_PASSED.link };
    expect(pullRequestFacts(PASSED)).toEqual({ head: "Pull request #12", url: URL, state: "Open", checks: "Checks passed", rows: [passed], foot: "", held: "", failure: "", rewriteFailure: "", pushHooks: "" });
    expect(pullRequestFacts(PENDING)).toEqual({ head: "Pull request #12", url: URL, state: "Open", checks: "Checks running", rows: [{ name: "inspection", check: "inspection", mark: "working", words: "Running", link: null }], foot: "", held: "", failure: "", rewriteFailure: "", pushHooks: "" });
    // The checks in the order the daemon keeps them, the failed ones first.
    expect(pullRequestFacts(FAILED)).toMatchObject({ checks: "2 checks failed", rows: [{ name: "build", mark: "failed", words: "Failed", link: BUILD_FAILED.link }, { name: "lint", mark: "failed", words: "Failed", link: null }, passed] });
    expect(pullRequestFacts(with_({ checks: "failed", list: [BUILD_FAILED, INSPECTION_PASSED], listCount: 2 }))?.checks).toBe("1 check failed");
    expect(pullRequestFacts(OPEN)).toMatchObject({ checks: "No checks", rows: [] });
    expect([MERGED, CLOSED].map((workItem) => pullRequestFacts(workItem)?.state)).toEqual(["Merged", "Closed"]);
    // GitHub listed more checks than the daemon keeps.
    expect(pullRequestFacts(with_({ checks: "passed", list: [INSPECTION_PASSED], listCount: 4 }))?.foot).toBe("3 more checks");
    expect(pullRequestFacts(with_({ checks: "passed", list: [INSPECTION_PASSED], listCount: 2 }))?.foot).toBe("1 more check");
    // A read that failed keeps the facts of the read before it, and the view says so under the rows.
    expect(pullRequestFacts(with_({ checks: "passed", list: [INSPECTION_PASSED], listCount: 1, failure: "gh pr view exited with code 1: HTTP 502" }))?.failure).toBe("The last read failed, so the facts above are from the read before it: gh pr view exited with code 1: HTTP 502.");
    expect(pullRequestFacts(with_({ failure: "gh pr view printed no pull request Owlery reads." }))?.failure).toBe("The last read failed, so the facts above are from the read before it: gh pr view printed no pull request Owlery reads.");
    // Why Owlery held a merge it was delegated stands under the rows as the daemon said it.
    expect(pullRequestFacts(with_({ checks: "passed", list: [INSPECTION_PASSED], listCount: 1, held: "Owlery never merges into main, the repository's default branch." }))?.held).toBe("Owlery never merges into main, the repository's default branch.");
    // A work item without a pull request, and one of a daemon of an earlier build, which sends no such field, list none.
    expect(pullRequestFacts(LOGIN)).toBeNull();
    const { pullRequest: _, ...earlier } = LOGIN;
    expect(pullRequestFacts(earlier as WorkItem)).toBeNull();
  });

  it("leaves out why Owlery held the merge where the refused \"Merge\" beneath says the same sentence, as at a named check that did not pass, and keeps it where the button says another (#1795)", () => {
    const held = testRunnerHeldSays("suite", "absent");
    const at = OPEN.pullRequest!.head;
    const cleared = (more: Partial<PullRequest>): WorkItem => ({ ...with_({ pushed: at, held, ...more }), inspection: { state: "cleared", commit: at, why: null } });
    expect(pullRequestFacts(cleared({ testRunner: { name: "suite", state: "absent" } }))?.held).toBe("");
    expect(pullRequestFacts(cleared({ testRunner: { name: "suite", state: "passed" } }))?.held).toBe(held);
    expect(pullRequestFacts(cleared({ draft: true, testRunner: { name: "suite", state: "absent" } }))?.held).toBe(held);
  });

  it("says under an open pull request, after the failed read's sentence, why Owlery did not rewrite its body for its head on GitHub, as the daemon said it, and nothing under a merged or closed one (S6, S8)", () => {
    const says = "Owlery did not rewrite the pull request's body for its head on GitHub, `3f2a9c1`: gh pr edit exited with code 1: HTTP 403.";
    expect(pullRequestFacts(with_({ failure: "gh pr view exited with code 1: HTTP 502", rewriteFailure: says }))).toMatchObject({ failure: "The last read failed, so the facts above are from the read before it: gh pr view exited with code 1: HTTP 502.", rewriteFailure: says });
    for (const state of ["merged", "closed"] as const) expect(pullRequestFacts(with_({ state, rewriteFailure: says }))?.rewriteFailure, state).toBe("");
  });

  it("says under the pull request where the repository's push hook ran, as the daemon said it, and nothing where a daemon says nothing or sends no such field (#2086, S52)", () => {
    const says = "The repository's push hook ran in the repository's main checkout when Owlery pushed `3f2a9c1`.";
    expect([{ pushHooks: says }, { pushHooks: null }, {}].map((more) => pullRequestFacts({ ...OPEN, ...more })?.pushHooks)).toEqual([says, "", ""]);
  });

  it("leaves the line to a pane that works or waits, to a running or stopped chain and to a park", () => {
    const working = session(2, { state: "working", stateText: "Running the tests" });
    const waiting = session(2, { state: "waiting", stateText: "May I run the tests?" });
    expect(inboxLine(PASSED, [working], KINDS).state).toBe("working");
    expect(secondRow(PASSED, working, false)).toEqual({ says: "state", text: "Running the tests" });
    expect(inboxLine(PASSED, [waiting], KINDS).state).toBe("waiting");
    const stage: ChainStage = { kind: "pull-request", round: 1, state: "working", failure: null, startedAt: 1, endedAt: null, headlessId: null, refusals: 0, gate: null };
    const running = { ...FAILED, chain: { state: "running", says: "The pull request stage is running.", since: 1, stages: [stage] } satisfies Chain };
    expect(inboxLine(running, [], KINDS).state).toBe("working");
    expect(secondRow(running, undefined, false)).toEqual({ says: "stage", text: "Pull request" });
    const stopped = { ...PASSED, chain: { state: "stopped", says: "The pull request stage failed: gh pr list exited with code 4.", since: 1, stages: [{ ...stage, state: "failed" }] } satisfies Chain };
    expect(inboxLine(stopped, [], KINDS).state).toBe("waiting");
    expect(secondRow(stopped, undefined, false)).toEqual({ says: "chain", text: "The pull request stage failed: gh pr list exited with code 4." });
    const asked: Question = { id: 1, asks: "Which base?", grounds: "None names it.", by: "inspector", options: [], default: null, answer: null, since: 1 };
    expect(inboxLine({ ...PASSED, questions: [asked] }, [], KINDS).state).toBe("waiting");
    expect(secondRow({ ...PASSED, questions: [asked] }, undefined, false).says).toBe("question");
  });

  it("notifies of a work item whose pull request makes its line finish, once, and of none that is muted, in front, or whose line a pane or a chain gives", () => {
    const toldOf = (workItem: WorkItem, body: string) => ({ workItemId: workItem.id, title: workItem.title, body });
    expect(pullRequestNotifications([PENDING], [PASSED], [], KINDS, undefined)).toEqual([toldOf(PASSED, "Finished")]);
    expect(pullRequestNotifications([PASSED], [MERGED], [], KINDS, undefined)).toEqual([]);
    expect(pullRequestNotifications([LOGIN], [OPEN], [], KINDS, undefined)).toEqual([toldOf(OPEN, "Finished")]);
    // A line that begins to wait on a failed check is told by the check's event alone, and a daemon of an earlier build sends none.
    expect(pullRequestNotifications([PENDING], [FAILED], [], KINDS, undefined)).toEqual([]);
    // Nothing changed, or the line begins to work.
    expect(pullRequestNotifications([PASSED], [PASSED], [], KINDS, undefined)).toEqual([]);
    expect(pullRequestNotifications([PASSED], [PENDING], [], KINDS, undefined)).toEqual([]);
    expect(pullRequestNotifications([PENDING], [{ ...PASSED, muted: true }], [], KINDS, undefined)).toEqual([]);
    expect(pullRequestNotifications([PENDING], [PASSED], [], KINDS, PASSED.id)).toEqual([]);
    expect(pullRequestNotifications([PENDING], [PASSED], [session(2, { state: "working" })], KINDS, undefined)).toEqual([]);
    expect(pullRequestNotifications([PENDING], [{ ...PASSED, chain: { ...RESTS, state: "running" } }], [], KINDS, undefined)).toEqual([]);
    // A park and a stopped chain each raise their own notification, and the pull request none.
    const asked: Question = { id: 1, asks: "Which base?", grounds: "None names it.", by: "inspector", options: [], default: null, answer: null, since: 1 };
    for (const more of [{ questions: [asked] }, { chain: { ...RESTS, state: "stopped" as const, says: "The pull request stage failed: x." } }]) expect(pullRequestNotifications([PENDING], [{ ...PASSED, ...more }], [], KINDS, undefined), Object.keys(more)[0]).toEqual([]);
  });

  it("notifies of each check that failed at the pull request's head that the window did not hold, by its name, whatever gives the line, and of none that is muted or in front", () => {
    const toldOf = (name: string) => ({ workItemId: FAILED.id, title: FAILED.title, body: `Check failed: ${name}` });
    const event = (name: string, head = HEAD, output: FailedCheck["output"] = "kept"): FailedCheck => ({ name, link: null, head, since: 5, output });
    const failing = (...events: FailedCheck[]): WorkItem => ({ ...FAILED, pullRequest: pullRequest({ ...FAILED.pullRequest, failedChecks: events }) });
    const notified = (before: readonly WorkItem[], now: WorkItem, sessions: SessionInfo[] = [], inFront: number | undefined = undefined) => pullRequestNotifications(before, [now], sessions, KINDS, inFront);
    expect(notified([PENDING], failing(event("build"), event("lint")))).toEqual([toldOf("build"), toldOf("lint")]);
    // A work item that a later list adds has each event it holds told.
    expect(notified([], failing(event("build")))).toEqual([toldOf("build")]);
    // An event the window held is told no more, while a second check that fails at the same head, with the line already waiting, is told alone.
    expect(notified([failing(event("build"))], failing(event("build")))).toEqual([]);
    expect(notified([failing(event("build"))], failing(event("build"), event("lint")))).toEqual([toldOf("lint")]);
    // The same check failed at a new head is a new event, though no read between the two saw the checks run.
    expect(notified([failing(event("build"))], failing(event("build", "a".repeat(40))))).toEqual([toldOf("build")]);
    // What the daemon holds of the failure's text is no part of the event.
    expect(notified([failing(event("build", HEAD, "unread"))], failing(event("build")))).toEqual([]);
    // A pane at work, a running chain and a lapsed inspection give the line, and the event is told still.
    expect(notified([PENDING], failing(event("build")), [session(2, { state: "working" })])).toEqual([toldOf("build")]);
    expect(notified([PENDING], { ...failing(event("build")), chain: { ...RESTS, state: "running" } })).toEqual([toldOf("build")]);
    expect(notified([PENDING], { ...failing(event("build")), inspection: { state: "lapsed", commit: HEAD, why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." } })).toEqual([toldOf("build")]);
    expect(notified([PENDING], { ...failing(event("build")), muted: true })).toEqual([]);
    expect(notified([PENDING], failing(event("build")), [], FAILED.id)).toEqual([]);
    // An event that cleared tells nothing, and the checks that then pass finish the line.
    expect(notified([failing(event("build"))], PASSED)).toEqual([{ workItemId: PASSED.id, title: PASSED.title, body: "Finished" }]);
  });

  it("gives a lapsed inspection the line ahead of an open or closed pull request's result and behind a merged one, and an inspection that holds the line behind running or failed checks and ahead of checks that passed", () => {
    const lapsed: Inspection = { state: "lapsed", commit: HEAD, why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." };
    const holds: Inspection = { state: "cleared", commit: HEAD, why: null };
    const line = (workItem: WorkItem) => [inboxLine(workItem, [], KINDS).state, secondRow(workItem, undefined, false), lineAge(workItem, undefined)];
    for (const workItem of [PASSED, FAILED, PENDING, OPEN, CLOSED]) expect(line({ ...workItem, inspection: lapsed }), workItem.pullRequest?.checks).toEqual(["lapsed", { says: "inspection", text: "Inspection lapsed" }, null]);
    // A merge asks nothing more of the person, whatever lands on the branch after it.
    expect(line({ ...MERGED, inspection: lapsed })).toEqual(["finished", { says: "pull-request", text: "Merged" }, null]);
    // An inspection that holds clears the line where the pull request's checks passed, and checks that run or failed say more.
    expect(line({ ...PASSED, inspection: holds })).toEqual(["cleared", { says: "inspection", text: "Cleared" }, null]);
    expect(line({ ...FAILED, inspection: holds })).toEqual(["waiting", { says: "pull-request", text: "Check failed: build" }, null]);
  });

  it("notifies of no pull request's result while the work item's inspection is lapsed, since the inspection gives the line, and of the result again once an inspection holds", () => {
    const lapsed: Inspection = { state: "lapsed", commit: HEAD, why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." };
    const holds: Inspection = { state: "cleared", commit: HEAD, why: null };
    expect(pullRequestNotifications([{ ...PASSED, inspection: lapsed }], [{ ...FAILED, inspection: lapsed }], [], KINDS, undefined)).toEqual([]);
    expect(pullRequestNotifications([{ ...PENDING, inspection: lapsed }], [{ ...PASSED, inspection: lapsed }], [], KINDS, undefined)).toEqual([]);
    expect(pullRequestNotifications([{ ...PENDING, inspection: holds }], [{ ...PASSED, inspection: holds }], [], KINDS, undefined)).toEqual([{ workItemId: PASSED.id, title: PASSED.title, body: "Finished" }]);
  });

  it("takes a merged pull request's decisions off the line's mark, the summary and the filter of the decisions, and the view still lists both", () => {
    const decision = (id: number, fields: Partial<Decision> = {}): Decision => ({ id, kind: "default", says: "Start from main.", grounds: "frame/questions.md Q1.", by: null, state: "decided", reversal: null, landed: null, since: 2000, ...fields });
    const decisions = [decision(1), decision(2, { state: "reversed", reversal: "main에서 시작해 주세요", since: 3000 })];
    const merged = { ...MERGED, decisions };
    const open = { ...PASSED, decisions };
    expect(decisionMark(merged, null)).toEqual({ text: "", title: "" });
    expect(decisionMark(open, null)).toEqual({ text: "1 decided, 1 reversed", title: "1 decision without asking, 1 reversed" });
    // A word of the person's whose commit failed is marked on a merged work item's line as on any other.
    expect(decisionMark({ ...merged, wordOwed: { waits: "retry", why: "the hook says no" } }, null)).toEqual({ text: "word not committed", title: "word not committed" });
    const look: Look = { at: 1000, sessions: [], workItems: [MERGED] };
    expect(changesSince(look, [merged], [], KINDS)).toEqual([]);
    expect(changesSince({ ...look, workItems: [PASSED] }, [open], [], KINDS).map((change) => change.decided)).toEqual([2]);
    const filtered = (workItem: WorkItem) => matchWorkItems(workItemEntries([workItem], [], KINDS), "", "decided").map((entry) => entry.workItem.id);
    expect(filtered(merged)).toEqual([]);
    expect(filtered(open)).toEqual([1]);
    expect(decisionLines(merged, 4000).map((line) => line.id)).toEqual([2, 1]);
    // A closed pull request takes nothing off.
    expect(decisionMark({ ...CLOSED, decisions }, null)).toEqual({ text: "1 decided, 1 reversed", title: "1 decision without asking, 1 reversed" });
  });

  it("counts on a merged work item's line each step left, whether it files follow-up issues or not, beside no decision, until the person marks it taken (#1790 S10, S11)", () => {
    const step = (id: number, fields: Partial<LeftStep> = {}): LeftStep => ({ id, does: "File one follow-up issue for each open `should` of round 1 that goes to one: round-1#1.", how: "File an issue.", grounds: "Filing an issue leaves the machine.", by: "owlery", state: "left", ...fields });
    const other = step(3, { does: "Publish the page.", by: "crafter" });
    const heavy: Decision = { id: 1, kind: "chosen", says: "Keep the key optional.", grounds: "The choice easiest to undo.", heavy: "A record format.", by: "orchestrator", state: "decided", reversal: null, landed: null, since: 2000 };
    const merged = { ...MERGED, decisions: [heavy] };
    expect(decisionMark({ ...merged, steps: [step(2), other] }, null)).toEqual({ text: "2 steps for you", title: "2 steps for you" });
    // The step of an earlier build words what follows its opening otherwise.
    const earlier = step(4, { does: "File one follow-up issue for each open `should` the settlement of round 2 sent to one: round-2#1." });
    expect(decisionMark({ ...merged, steps: [step(2), earlier], wordOwed: { waits: "retry", why: "the hook says no" } }, null)).toEqual({ text: "2 steps for you, word not committed", title: "2 steps for you, word not committed" });
    expect(decisionMark({ ...merged, steps: [step(2, { state: "taken" }), other] }, null)).toEqual({ text: "1 step for you", title: "1 step for you" });
    expect(decisionMark({ ...merged, steps: [step(2, { state: "taken" }), { ...other, state: "taken" }] }, null)).toEqual({ text: "", title: "" });
  });

  it("keeps the count of a step left once the person merges by hand over a stopped chain, on a line that then reads \"Finished\" (#2074 S3)", () => {
    const left: LeftStep = { id: 1, does: "Set the variable on the server.", how: "Open its settings.", grounds: "It leaves the machine.", by: "crafter", state: "left" };
    const stopped = (workItem: WorkItem): WorkItem => ({ ...workItem, steps: [left], chain: { ...RESTS, state: "stopped", says: "The build ended with an error." } });
    const reads = (workItem: WorkItem) => [inboxLine(workItem, [], KINDS).state, secondRow(workItem, undefined, false).text, decisionMark(workItem, null).text];
    expect(reads(stopped(OPEN))).toEqual(["waiting", "The build ended with an error.", "1 step for you"]);
    expect(reads(stopped(MERGED))).toEqual(["finished", "Merged", "1 step for you"]);
  });
});
