// layer: logic
// The rule of a work item's line state (`src/shared/line-state.ts`): one
// case for each row of its order, each on a work item that a later row
// holds for too, so the case fails where its row is taken out; then the
// cases of two sources at once, of the routes that never clear and the
// queue, of a request, of what changes no state, and of the lists the
// daemon fills.
import { describe, expect, it } from "vitest";
import { commentsHolding, lineState, lineStateOf, withLineStates } from "../src/shared/line-state";
import type { Chain, ChainStage, Inspection, TakenWork } from "../src/shared/protocol-chain";
import type { Decision, LeftStep, Question } from "../src/shared/protocol-decisions";
import type { CommentEvent, PersonHold, PullRequest } from "../src/shared/protocol-github";
import type { SessionInfo } from "../src/shared/protocol-sessions";
import type { LineState, LineWhy, WorkItem } from "../src/shared/protocol-work-item";
import { KINDS, LOGIN, MINUTE, NOW, SEARCH, session } from "./view-fixtures";

const QUESTION: Question = { id: 1, asks: "Which base does the branch start from?", grounds: "No document names the base of a hotfix.", by: "crafter", options: [], default: null, answer: null, since: NOW - 12 * MINUTE };
const BATCH: Question = { ...QUESTION, id: 2, asks: "Which route does the work take?", asked: "batch", since: NOW - 20 * MINUTE };
const ANSWERED: Question = { ...BATCH, id: 3, answer: "The whole chain" };
const STAGE: ChainStage = { kind: "round", round: 1, state: "working", failure: null, startedAt: NOW - 5 * MINUTE, endedAt: null, headlessId: 3, refusals: 0, gate: null };
const ENDED: ChainStage = { ...STAGE, state: "finished", startedAt: NOW - 30 * MINUTE, endedAt: NOW - 20 * MINUTE };
const chain = (state: Chain["state"], stages: ChainStage[] = [], since = NOW - 4 * MINUTE): Chain => ({ state, says: "", stages, since });
/** A chain that rests on the work its build is built after, for the issues given, each with whether its wait is the person's. */
const onWork = (...issues: [number, boolean][]): Chain => ({ ...chain("rested", [ENDED]), waits: "prerequisites", waitsFor: issues.map(([issue, person]) => ({ issue, says: "", ...(person ? { person } : {}) })) });
const pullRequest = (state: PullRequest["state"], checks: PullRequest["checks"] = "passed"): PullRequest => ({ number: 12, url: "https://github.com/o/r/pull/12", state, head: "3f2a9c1", pushed: "3f2a9c1", checks, list: [], listCount: 0, readAt: 10, failure: null });
/** A comment event of a person's on the pull request, open, read at `since`. */
const wrote = (id: number, since: number, fields: Partial<CommentEvent> = {}): CommentEvent => ({ kind: "conversation", id, author: "dana", bot: false, review: null, place: null, url: `https://github.com/o/r/pull/12#issuecomment-${String(id)}`, written: "2026-12-15T09:00:00Z", since, words: true, taken: null, ...fields });
/** An open pull request whose check failed, holding the events given. */
const writtenOn = (comments: CommentEvent[]): PullRequest => ({ ...pullRequest("open", "failed"), comments });
const CLEARED: Inspection = { state: "cleared", commit: "1a2b3c4", why: null };
const LAPSED: Inspection = { state: "lapsed", commit: "1a2b3c4", why: "A commit after it changed the code." };
const TOOK: TakenWork = { at: "9f8e7d6", commit: "5a4b3c2", workItem: "1784780439-center-list-sort", says: "The branch took 5a4b3c2 of another work item before its base held it." };
const waiting = session(2, { state: "waiting", stateSince: NOW - 3 * MINUTE });
const working = session(2, { state: "working", stateSince: NOW - 40 * MINUTE });
const finished = session(2, { state: "finished", stateSince: NOW - 50 * MINUTE });
const state = (is: LineState["is"], why: LineState["why"], since: number | null = null): LineState => ({ is, why, since });

/** One row of the order, as the case of it reads the rule: the work item, the work items beside it, its panes, and the state that row gives. */
interface Row {
  says: string;
  workItem: WorkItem;
  beside?: WorkItem[];
  sessions?: SessionInfo[];
  gives: LineState;
}

// Two work items of request 7: `ASKING` holds an open question of the batch, `ANSWERING` one answered, so the request is ready.
const ASKING: WorkItem = { ...LOGIN, request: 7, questions: [BATCH] };
const ANSWERING: WorkItem = { ...SEARCH, request: 7, questions: [ANSWERED] };
// `FRAMING` holds no batch yet, so request 7 is not ready beside it.
const FRAMING: WorkItem = { ...SEARCH, request: 7, questions: [] };

const ORDER: Row[] = [
  { says: "parked with a question, over a stopped chain and a waiting pane, since the earlier of the question and the stop", workItem: { ...LOGIN, questions: [QUESTION], chain: chain("stopped", [], NOW - 30 * MINUTE) }, sessions: [waiting], gives: state("waiting", "question", NOW - 30 * MINUTE) },
  { says: "a ready request with a question of its own batch open, over a waiting pane, since that question", workItem: ASKING, beside: [ASKING, ANSWERING], sessions: [waiting], gives: state("waiting", "batch", NOW - 20 * MINUTE) },
  { says: "a ready request with only another work item's question open, over a waiting pane, with no time", workItem: ANSWERING, beside: [ASKING, ANSWERING], sessions: [session(4, { workItemId: 2, state: "waiting", stateSince: NOW - 3 * MINUTE })], gives: state("waiting", "request") },
  { says: "a stopped chain, over a waiting pane, since the stop", workItem: { ...LOGIN, chain: chain("stopped", [ENDED]) }, sessions: [waiting], gives: state("waiting", "stopped", NOW - 4 * MINUTE) },
  { says: "another work item's commit its branch took, while its pull request is open, over a waiting pane", workItem: { ...LOGIN, took: TOOK, pullRequest: pullRequest("open") }, sessions: [waiting], gives: state("waiting", "took") },
  { says: "its newest pane that reports state waits, over a chain that runs a stage, since the pane's state", workItem: { ...LOGIN, chain: chain("running", [STAGE]) }, sessions: [waiting], gives: state("waiting", "pane", NOW - 3 * MINUTE) },
  { says: "its chain rests on the work its build is built after, one issue of it the person's, over a pane that works, since the rest", workItem: { ...LOGIN, chain: onWork([7, false], [9, true]) }, sessions: [working], gives: state("waiting", "prerequisites", NOW - 4 * MINUTE) },
  { says: "its chain runs a stage, over a pane that works, since the stage began", workItem: { ...LOGIN, chain: chain("running", [ENDED, STAGE]) }, sessions: [working], gives: state("working", "stage", NOW - 5 * MINUTE) },
  { says: "its chain runs between two stages, over a pane that finished, since the pane's state", workItem: { ...LOGIN, chain: chain("running", [ENDED]), paneStage: { kind: "round", round: 1, since: NOW } }, sessions: [finished], gives: state("working", "between", NOW - 50 * MINUTE) },
  { says: "its chain rests on its account's usage limit, over a pane's stage of its chain and a pane that works, since the rest", workItem: { ...LOGIN, chain: { ...chain("rested", [ENDED], NOW - 9 * MINUTE), waits: "usage", resumesAt: NOW + 60 * MINUTE }, paneStage: { kind: "round", round: 2, since: NOW } }, sessions: [working], gives: state("working", "usage", NOW - 9 * MINUTE) },
  { says: "its chain rests on the work its build is built after, no issue of it the person's, over a pane's stage of its chain and a pane that works, since the rest", workItem: { ...LOGIN, chain: onWork([7, false], [9, false]), paneStage: { kind: "round", round: 2, since: NOW } }, sessions: [working], gives: state("working", "prerequisites", NOW - 4 * MINUTE) },
  { says: "a pane runs a stage of its chain, over a pane that works", workItem: { ...LOGIN, paneStage: { kind: "fix-pass", round: 1, since: NOW - 7 * MINUTE } }, sessions: [working], gives: state("working", "pane-stage", NOW - 40 * MINUTE) },
  { says: "its request is not ready while a work item of it is being framed, over a pane that works", workItem: ASKING, beside: [ASKING, FRAMING], sessions: [working], gives: state("working", "framing", NOW - 40 * MINUTE) },
  { says: "its pane works, over a lapsed inspection", workItem: { ...LOGIN, inspection: LAPSED }, sessions: [working], gives: state("working", "pane", NOW - 40 * MINUTE) },
  { says: "the inspection its head holds lapsed, over an open pull request whose check failed and that holds a person's writing", workItem: { ...LOGIN, inspection: LAPSED, pullRequest: writtenOn([wrote(1, NOW - 9 * MINUTE)]) }, gives: state("lapsed", "lapsed") },
  { says: "a person's writing that asks something on its open pull request, over a failed check and a cleared inspection, since the earliest such event", workItem: { ...LOGIN, inspection: CLEARED, pullRequest: writtenOn([wrote(1, NOW - 9 * MINUTE), wrote(2, NOW - 14 * MINUTE, { kind: "review", review: "changes-requested" })]) }, gives: state("waiting", "wrote", NOW - 14 * MINUTE) },
  { says: "the merge the person delegated waits for a review's request for changes (`changesHold`) on its open pull request, over running checks and a cleared inspection, with no time", workItem: { ...LOGIN, inspection: CLEARED, pullRequest: { ...pullRequest("open", "pending"), changesHold: ["dana"] } }, gives: state("waiting", "changes") },
  { says: "its open pull request's checks run, over a cleared inspection", workItem: { ...LOGIN, inspection: CLEARED, pullRequest: pullRequest("open", "pending") }, gives: state("working", "checks") },
  { says: "a check of its open pull request failed, over a cleared inspection", workItem: { ...LOGIN, inspection: CLEARED, pullRequest: pullRequest("open", "failed") }, gives: state("waiting", "check") },
  { says: "its pull request merged, over a lapsed inspection", workItem: { ...LOGIN, inspection: LAPSED, pullRequest: pullRequest("merged") }, gives: state("finished", "merged") },
  { says: "its pull request closed, over a cleared inspection", workItem: { ...LOGIN, inspection: CLEARED, pullRequest: pullRequest("closed") }, gives: state("finished", "closed") },
  { says: "the merge the person delegated waits for a release that closes (`releaseHold`) on its open pull request, over a cleared inspection, with no time", workItem: { ...LOGIN, inspection: CLEARED, pullRequest: { ...pullRequest("open"), releaseHold: "0.8.0" } }, gives: state("cleared", "release") },
  { says: "the inspection its head holds is cleared, over an open pull request whose checks passed", workItem: { ...LOGIN, inspection: CLEARED, pullRequest: pullRequest("open") }, gives: state("cleared", "cleared") },
  { says: "its pull request is open and its checks passed, over a head that owes `reviewed`", workItem: { ...LOGIN, reviewed: "1a2b3c4", pullRequest: pullRequest("open") }, gives: state("finished", "pull-request") },
  { says: "its route takes no inspection and its head owes `reviewed`, over a pane that finished, since the pane's state", workItem: { ...LOGIN, reviewed: "1a2b3c4" }, sessions: [finished], gives: state("finished", "reviewed", NOW - 50 * MINUTE) },
  { says: "its pane finished its turn, since the pane's state", workItem: LOGIN, sessions: [finished], gives: state("finished", "pane", NOW - 50 * MINUTE) },
  { says: "none of these, as for a pane that reports no state and one that exited", workItem: LOGIN, sessions: [session(5, { kind: "shell" }), session(6, { state: "working", alive: false })], gives: state(null, null) },
];

describe("lineState", () => {
  it.each(ORDER.map((row, index) => ({ ...row, number: index + 1 })))("row $number: $gives.is, $gives.why, where $says", ({ workItem, beside, sessions, gives }) => {
    expect(lineState(workItem, beside ?? [workItem], sessions ?? [], KINDS)).toEqual(gives);
  });

  it("reads a pane whose session ended its turn beside an agent it started as at work, with no time, under each row before it and over what the branch gives and the pane's own finish, and as finished once that agent ended (#2076, S1)", () => {
    const beside = session(2, { state: "finished", stateSince: NOW - 50 * MINUTE, agentWorks: true });
    const read = (workItem: WorkItem, pane: SessionInfo): LineState => lineState(workItem, [workItem], [pane], KINDS);
    expect([read(LOGIN, beside), read({ ...LOGIN, inspection: CLEARED, pullRequest: pullRequest("open") }, beside), read({ ...LOGIN, reviewed: "1a2b3c4" }, beside)]).toEqual([0, 1, 2].map(() => state("working", "pane")));
    expect(read(LOGIN, { ...beside, state: null, stateSince: null })).toEqual(state("working", "pane"));
    // The session's own turn beside the agent has its time.
    expect(read(LOGIN, { ...working, agentWorks: true })).toEqual(state("working", "pane", NOW - 40 * MINUTE));
    expect(read(LOGIN, { ...waiting, agentWorks: true })).toEqual(state("waiting", "pane", NOW - 3 * MINUTE));
    expect(read({ ...LOGIN, chain: chain("stopped", [ENDED]) }, beside)).toEqual(state("waiting", "stopped", NOW - 4 * MINUTE));
    expect(read(LOGIN, finished)).toEqual(state("finished", "pane", NOW - 50 * MINUTE));
  });

  it("holds its order where two sources give a state at once: a pane's wait over a running chain, a running chain over a pane that works or finished, a stopped chain over a pane that works, a running chain over a lapsed inspection, running checks over a cleared inspection, and a merge over a lapsed inspection", () => {
    const running = { ...LOGIN, chain: chain("running", [STAGE]) };
    expect([waiting, working, finished].map((pane) => lineState(running, [running], [pane], KINDS))).toEqual([state("waiting", "pane", NOW - 3 * MINUTE), state("working", "stage", NOW - 5 * MINUTE), state("working", "stage", NOW - 5 * MINUTE)]);
    const stopped = { ...LOGIN, chain: chain("stopped", [ENDED]) };
    expect(lineState(stopped, [stopped], [working], KINDS)).toEqual(state("waiting", "stopped", NOW - 4 * MINUTE));
    const lapsedWhileRunning = { ...running, inspection: LAPSED };
    expect(lineState(lapsedWhileRunning, [lapsedWhileRunning], [], KINDS).is).toBe("working");
    const checking = { ...LOGIN, inspection: CLEARED, pullRequest: pullRequest("open", "pending") };
    expect(lineState(checking, [checking], [], KINDS)).toEqual(state("working", "checks"));
    const merged = { ...LOGIN, inspection: LAPSED, pullRequest: pullRequest("merged") };
    expect(lineState(merged, [merged], [], KINDS)).toEqual(state("finished", "merged"));
  });

  it("gives the row of the hold on a request for changes to an open pull request that names an author alone, under a person's writing and over the pull request's own rows", () => {
    const holding = (fields: Partial<PullRequest>): WorkItem => ({ ...LOGIN, inspection: CLEARED, pullRequest: { ...pullRequest("open"), ...fields } });
    const rows = (...items: WorkItem[]) => items.map((item) => lineState(item, [item], [], KINDS));
    expect(rows(holding({ changesHold: ["dana"] }), holding({ changesHold: [null] }), holding({ changesHold: ["dana", "lee"], checks: "failed" }))).toEqual([state("waiting", "changes"), state("waiting", "changes"), state("waiting", "changes")]);
    // A pull request that is not open, a hold that names none and a pull request an earlier build sent, with no hold, fall to the pull request's rows.
    expect(rows(holding({ changesHold: ["dana"], state: "merged" }), holding({ changesHold: [] }), holding({}))).toEqual([state("finished", "merged"), state("cleared", "cleared"), state("cleared", "cleared")]);
    const written = holding({ changesHold: ["dana"], comments: [wrote(1, NOW - 9 * MINUTE)] });
    expect(lineState(written, [written], [], KINDS)).toEqual(state("waiting", "wrote", NOW - 9 * MINUTE));
  });

  it("gives an open pull request whose hold is the person's the row `merge`, on row 17 after a request for changes, under a person's writing and over the pull request's own rows and a release's hold (#1641's M10)", () => {
    const holding = (fields: Partial<PullRequest>, more: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, inspection: CLEARED, pullRequest: { ...pullRequest("open"), ...fields }, ...more });
    const rows = (...items: WorkItem[]) => items.map((item) => lineState(item, [item], [], KINDS));
    expect(rows(holding({ personHold: "call" }), holding({ personHold: "base" }), holding({ personHold: "read" }), holding({ personHold: "call", checks: "failed" }), holding({ personHold: "base", releaseHold: "0.8.0" }))).toEqual([0, 1, 2, 3, 4].map(() => state("waiting", "merge")));
    expect(rows(holding({ personHold: "call", changesHold: ["dana"] }), holding({ personHold: "call", comments: [wrote(1, NOW - 9 * MINUTE)] }), holding({ personHold: "call" }, { inspection: LAPSED }))).toEqual([state("waiting", "changes"), state("waiting", "wrote", NOW - 9 * MINUTE), state("lapsed", "lapsed")]);
    // A pull request that is not open waits for no one, and one a daemon of an earlier build sent holds no such field, so the rows after it give the line (M14).
    expect(rows(holding({ personHold: "call", state: "merged" }), holding({ personHold: "base", state: "closed" }), holding({}))).toEqual([state("finished", "merged"), state("finished", "closed"), state("cleared", "cleared")]);
  });

  it("gives the row of a merge that waits for a release only to a cleared inspection with an open pull request, under every row before it", () => {
    const holding = (fields: Partial<PullRequest>, more: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, inspection: CLEARED, pullRequest: { ...pullRequest("open"), releaseHold: "0.8.0", ...fields }, ...more });
    const rows = (...items: WorkItem[]) => items.map((item) => lineState(item, [item], [], KINDS));
    expect(rows(holding({}), holding({ checks: "none" }))).toEqual([state("cleared", "release"), state("cleared", "release")]);
    expect(rows(holding({ comments: [wrote(1, NOW - 9 * MINUTE)] }), holding({ changesHold: ["dana"] }), holding({ checks: "pending" }), holding({ checks: "failed" }), holding({ state: "merged" }), holding({ state: "closed" }))).toEqual([state("waiting", "wrote", NOW - 9 * MINUTE), state("waiting", "changes"), state("working", "checks"), state("waiting", "check"), state("finished", "merged"), state("finished", "closed")]);
    // Without a cleared inspection the hold gives no row of its own.
    expect(rows(holding({}, { inspection: LAPSED }), holding({}, { inspection: null }))).toEqual([state("lapsed", "lapsed"), state("finished", "pull-request")]);
  });

  it("gives the row of the usage limit to a chain that rests on that hold alone: a chain resting on its request's hold or on none falls to a later row", () => {
    const resting = (waits: Chain["waits"]): WorkItem => ({ ...LOGIN, chain: { ...chain("rested", [ENDED]), ...(waits === undefined ? {} : { waits }) } });
    expect([resting("request"), resting(undefined)].map((item) => lineState(item, [item], [working], KINDS))).toEqual([0, 1].map(() => state("working", "pane", NOW - 40 * MINUTE)));
    expect(lineState(resting("usage"), [resting("usage")], [working], KINDS)).toEqual(state("working", "usage", NOW - 4 * MINUTE));
  });

  it("gives a chain that rests on the work its build is built after its row alone where it rests on it, at work where no issue is marked the person's, as in a list an earlier build stored or with no list, and under each wait of another source (#2017, S14, S15)", () => {
    const rests = (item: WorkItem, beside: WorkItem[] = [item], ...sessions: SessionInfo[]): LineState => lineState(item, beside, sessions, KINDS);
    const { waitsFor: _waitsFor, ...bare } = onWork([7, true]);
    expect(rests({ ...LOGIN, chain: bare })).toEqual(state("working", "prerequisites", NOW - 4 * MINUTE));
    // The mark on a chain that does not rest on that work gives no row, as on one that goes on.
    expect(rests({ ...LOGIN, chain: { ...onWork([7, true]), state: "running", stages: [STAGE] } })).toEqual(state("working", "stage", NOW - 5 * MINUTE));
    expect(rests({ ...LOGIN, chain: { ...onWork([7, true]), waits: "request" } })).toEqual(state(null, null));
    const waits: WorkItem = { ...LOGIN, chain: onWork([7, true]) };
    expect(rests({ ...waits, questions: [QUESTION] })).toEqual(state("waiting", "question", NOW - 12 * MINUTE));
    const asking: WorkItem = { ...waits, request: 7, questions: [BATCH] };
    expect(rests(asking, [asking, ANSWERING])).toEqual(state("waiting", "batch", NOW - 20 * MINUTE));
    const answering: WorkItem = { ...waits, request: 7, questions: [ANSWERED] };
    expect(rests(answering, [answering, { ...SEARCH, request: 7, questions: [BATCH] }])).toEqual(state("waiting", "request"));
    expect(rests({ ...waits, took: TOOK })).toEqual(state("waiting", "took"));
    expect(rests(waits, [waits], waiting)).toEqual(state("waiting", "pane", NOW - 3 * MINUTE));
    expect(rests({ ...waits, inspection: LAPSED, pullRequest: pullRequest("open", "failed") })).toEqual(state("waiting", "prerequisites", NOW - 4 * MINUTE));
  });

  it("holds the line on a person's open writing that asks something alone: an approval, a bot's writing, writing set aside or handed to the crafter, a comment on a thread GitHub reads as resolved and writing on a pull request that is not open hold nothing, and a comment on lines whose thread stands open holds it", () => {
    const place = (resolved: boolean): CommentEvent["place"] => ({ path: "src/login.ts", lines: { first: 3, last: 4 }, side: "new", commit: "3f2a9c1", outdated: false, resolved });
    const nothing = [
      wrote(1, NOW, { kind: "review", review: "approved" }),
      wrote(2, NOW, { bot: true }),
      wrote(3, NOW, { taken: "set aside" }),
      wrote(4, NOW, { taken: 2 }),
      wrote(5, NOW, { kind: "line", place: place(true) }),
    ];
    const open = { ...LOGIN, inspection: CLEARED, pullRequest: writtenOn(nothing) };
    expect(lineState(open, [open], [], KINDS)).toEqual(state("waiting", "check"));
    const line = wrote(6, NOW - MINUTE, { kind: "line", place: place(false) });
    expect(commentsHolding(writtenOn([...nothing, line]))).toEqual([line]);
    for (const shut of ["merged", "closed"] as const) expect(commentsHolding({ ...pullRequest(shut), comments: [line] })).toEqual([]);
    // A pull request a daemon of an earlier build sent holds no events.
    expect(commentsHolding(pullRequest("open"))).toEqual([]);
  });

  it("never gives a route that takes no inspection, or a direct work item, the state cleared, and gives a stage that waits for the machine the state working", () => {
    const reviewed = { ...LOGIN, reviewed: "1a2b3c4" };
    expect(lineState(reviewed, [reviewed], [], KINDS)).toEqual(state("finished", "reviewed"));
    // A direct work item writes no records, so it holds no inspection: its pane gives its state.
    expect(lineState(LOGIN, [LOGIN], [finished], KINDS)).toEqual(state("finished", "pane", NOW - 50 * MINUTE));
    // A head whose route was changed to one that takes no inspection after an inspection was written keeps that inspection's state.
    const changed = { ...reviewed, inspection: CLEARED };
    expect(lineState(changed, [changed], [], KINDS)).toEqual(state("cleared", "cleared"));
    // A stage whose session waits for the machine is a working stage of a running chain: the queue travels apart from the lists.
    const queued = { ...LOGIN, chain: chain("running", [{ ...STAGE, headlessId: 9 }]) };
    expect(lineState(queued, [queued], [], KINDS)).toEqual(state("working", "stage", NOW - 5 * MINUTE));
  });

  it("reads a request: of one framing and one framed, the first works on its stage and the second waits for the framing; once both are framed with a question of the second open, the second waits on its batch and the first on its request", () => {
    const first: WorkItem = { ...LOGIN, request: 7, questions: [], chain: chain("running", [{ ...STAGE, kind: "frame", round: 0 }]) };
    const second: WorkItem = { ...SEARCH, request: 7, questions: [BATCH] };
    expect([first, second].map((item) => lineState(item, [first, second], [], KINDS))).toEqual([state("working", "stage", NOW - 5 * MINUTE), state("working", "framing")]);
    const framed: WorkItem = { ...first, chain: chain("rested", [{ ...STAGE, kind: "frame", round: 0, state: "finished", endedAt: NOW }]), noBatch: "No question for the person." };
    expect([framed, second].map((item) => lineState(item, [framed, second], [], KINDS))).toEqual([state("waiting", "request"), state("waiting", "batch", NOW - 20 * MINUTE)]);
  });

  it("changes no state for a decision made without asking, a heavy decision unread, a question carried to the person or a step left for the person", () => {
    const decision: Decision = { id: 4, kind: "default", says: "The branch starts from main.", grounds: "The contribution guide names main.", by: "crafter", state: "decided", reversal: null, landed: null, since: NOW - MINUTE };
    const step: LeftStep = { id: 5, does: "Publish the release", how: "gh release create", grounds: "It leaves the machine.", by: "orchestrator", state: "left" };
    const marked: WorkItem = { ...LOGIN, inspection: CLEARED, decisions: [decision, { ...decision, id: 6, heavy: "It moves every user's data." }, { ...decision, id: 7, state: "carried" }], steps: [step], unread: [{ line: 3, why: "The block names no grounds." }] };
    expect(lineState(marked, [marked], [], KINDS)).toEqual(lineState({ ...LOGIN, inspection: CLEARED }, [], [], KINDS));
    expect(lineState(marked, [marked], [working], KINDS)).toEqual(state("working", "pane", NOW - 40 * MINUTE));
  });

  it("reads a work item as a daemon of an earlier build sends it, with no questions, chain, pull request or request", () => {
    const { questions: _questions, chain: _chain, pullRequest: _pullRequest, ...earlier } = LOGIN;
    expect(lineState(earlier as WorkItem, [earlier as WorkItem], [working], KINDS)).toEqual(state("working", "pane", NOW - 40 * MINUTE));
  });
});

describe("the line of a work item whose pull request merged (#2074)", () => {
  /** The work item with its pull request merged, and what the case gives it. */
  const merged = (fields: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, pullRequest: pullRequest("merged", "failed"), ...fields });
  const resting = (waits: Chain["waits"]): Chain => ({ ...chain("rested", [ENDED]), ...(waits === undefined ? {} : { waits }) });
  const DONE = state("finished", "merged");
  const line = (workItem: WorkItem, beside: WorkItem[] = [], ...sessions: SessionInfo[]): LineState => lineState(workItem, [workItem, ...beside], sessions, KINDS);

  it.each<[string, WorkItem, WorkItem[]?]>([
    ["its chain stopped before the merge", merged({ chain: chain("stopped", [ENDED]) })],
    ["its chain stopped and a hold of the person's stood on the merge as it landed (#2016)", merged({ chain: chain("stopped", [ENDED]), pullRequest: { ...pullRequest("merged"), personHold: "queue", heldForPerson: true } })],
    ["a person stopped its chain", merged({ chain: { ...chain("stopped"), stoppedByPerson: true } })],
    ["its chain stopped and its inspection lapsed after the merge", merged({ chain: chain("stopped", [ENDED]), inspection: LAPSED })],
    ["its chain rests on its account's usage limit", merged({ chain: { ...resting("usage"), resumesAt: NOW + 60 * MINUTE } })],
    ["its build waits for work that nothing on this machine moves", merged({ chain: onWork([7, true]) })],
    ["its build waits for a work item here", merged({ chain: onWork([7, false]) })],
    ["its chain rests on its request, which waits for another work item's answer", merged({ request: 7, questions: [ANSWERED], chain: resting("request") }), [{ ...SEARCH, request: 7, questions: [BATCH] }]],
    ["its request waits for another work item's answer and no chain ran for it", merged({ request: 7, questions: [ANSWERED] }), [{ ...SEARCH, request: 7, questions: [BATCH] }]],
    ["its request waits for another work item to be framed", merged({ request: 7, questions: [ANSWERED], chain: resting("request") }), [FRAMING]],
  ])("is finished by the merge where %s, and keeps the row of that wait while the pull request is open, is closed or was never opened (S1, S2, S5)", (_says, workItem, beside) => {
    expect(line(workItem, beside)).toEqual(DONE);
    const apart = [pullRequest("open"), pullRequest("closed"), null].map((each) => line({ ...workItem, inspection: null, pullRequest: each }, beside));
    expect(apart.map(({ why }) => why)).toEqual(Array(3).fill(apart[2]?.why));
    expect(["stopped", "usage", "prerequisites", "request", "framing"]).toContain(apart[2]?.why);
  });

  it("waits for the person on a question of its own, since that question was read and not since the stop: one that parks it, and one of its batch once its request is ready (S3)", () => {
    const stopped = chain("stopped", [], NOW - 30 * MINUTE);
    expect(line(merged({ chain: stopped, questions: [QUESTION] }))).toEqual(state("waiting", "question", NOW - 12 * MINUTE));
    const asking = merged({ chain: stopped, request: 7, questions: [BATCH] });
    expect(line(asking, [ANSWERING])).toEqual(state("waiting", "batch", NOW - 20 * MINUTE));
    // Nobody can answer it while the request is not ready.
    expect(line(asking, [FRAMING])).toEqual(DONE);
  });

  it("keeps the row of a chain that still runs, of a pane that waits or works and of one that is at work by an agent its session left (#2076), and is finished by the merge once each has ended (S4)", () => {
    const running = merged({ chain: chain("running", [STAGE]) });
    expect(line(running)).toEqual(state("working", "stage", NOW - 5 * MINUTE));
    expect(line(merged({ chain: chain("running", [ENDED]) }))).toEqual(state("working", "between"));
    const stopped = merged({ chain: chain("stopped", [ENDED]) });
    expect(line(stopped, [], waiting)).toEqual(state("waiting", "pane", NOW - 3 * MINUTE));
    expect(line(stopped, [], working)).toEqual(state("working", "pane", NOW - 40 * MINUTE));
    expect(line(stopped, [], { ...finished, agentWorks: true })).toEqual(state("working", "pane"));
    expect([line(stopped), line(stopped, [], finished), line(merged({ chain: resting(undefined) }))]).toEqual([DONE, DONE, DONE]);
  });

  it("reads the same for an archived one, and for one with no state of the daemon's, as an earlier build sends it (S8)", () => {
    const stopped = merged({ chain: chain("stopped", [ENDED]), archivedAt: NOW });
    expect(line(stopped)).toEqual(DONE);
    expect(lineStateOf(merged({ chain: chain("stopped", [ENDED]) }), [], [], KINDS)).toEqual(DONE);
  });
});

describe("LineState", () => {
  /** A reader's table of this build's rows, each to the words it says, as a window keeps one. */
  const WORDS: Record<LineWhy, string> = { question: "question", batch: "batch", request: "request", stopped: "stopped", took: "took", pane: "pane", prerequisites: "prerequisites", stage: "stage", between: "between", usage: "usage", "pane-stage": "pane-stage", framing: "framing", lapsed: "lapsed", wrote: "wrote", changes: "changes", merge: "merge", checks: "checks", check: "check", merged: "merged", closed: "closed", release: "release", cleared: "cleared", "pull-request": "pull-request", reviewed: "reviewed" };

  it("hands `why` over as any name, so a window that reads a later daemon's row it has no words for names what it does with it, and no lookup gives it undefined in silence", () => {
    // A daemon of a later build may send a row this build's rule does not hold (H1 hands `why` over as a string).
    const later: LineState = { is: "working", why: "a row of a later build", since: NOW };
    const why = later.why;
    if (why === null) throw new Error("the later daemon's state names a row");
    // The type checker refuses a lookup by `why` in a table of this build's rows: it would give undefined for the later row.
    // @ts-expect-error `why` is any string, and the table holds this build's rows alone.
    const unguarded: string = WORDS[why];
    expect(unguarded).toBeUndefined();
    const said = (state: LineState): string => (state.why !== null && Object.hasOwn(WORDS, state.why) ? WORDS[state.why as LineWhy] : "a row this build has no words for");
    expect([said(later), said({ is: "working", why: "pane", since: NOW })]).toEqual(["a row this build has no words for", "pane"]);
  });
});

describe("withLineStates", () => {
  it("gives each work item the state of its line, read beside the others given, in the order given, and changes nothing else", () => {
    const filled = withLineStates([ANSWERING, ASKING], [session(4, { workItemId: 2, state: "working", stateSince: NOW })], KINDS);
    expect(filled).toEqual([
      { ...ANSWERING, state: state("waiting", "request") },
      { ...ASKING, state: state("waiting", "batch", NOW - 20 * MINUTE) },
    ]);
  });

  it("reads an archived work item too, which no request holds, so the request beside it reads without it", () => {
    const archived: WorkItem = { ...ASKING, archivedAt: NOW };
    expect(withLineStates([archived, ANSWERING], [working], KINDS).map((item) => item.state)).toEqual([state("working", "pane", NOW - 40 * MINUTE), state(null, null)]);
  });

  /** The line of a build that waits for issue #7 beside the work items made from it, and whether that issue is then the person's. */
  const behind = (firsts: WorkItem[], sessions: SessionInfo[] = [], merges?: Set<number>): [LineState["is"], boolean] => {
    const waited = { issue: 7, says: "", workItems: firsts.map(({ id }) => id) };
    const build: WorkItem = { ...SEARCH, id: 9, chain: { ...onWork(), waitsFor: [waited] } };
    const last = withLineStates([...firsts, build], sessions, KINDS, merges).at(-1);
    return [last?.state?.is ?? null, last?.chain?.waitsFor?.[0]?.person === true];
  };
  const PERSONS = ["waiting", true];
  const GOES_ON = ["working", false];

  it("has a build that waits for a work item here wait for the person where that one's own line is asleep or lapsed, finished with no merge, or cleared with a merge Owlery does not make by itself, since only the person moves it (#2017, H1, S13)", () => {
    const opened: WorkItem = { ...LOGIN, chain: { ...chain("rested", [ENDED]), atEnd: true }, pullRequest: pullRequest("open") };
    // The four of round 1: the default route's end, no act at all, a frame whose builder is the person's own session, and a pull request opened with no chain.
    expect([{ ...opened, inspection: CLEARED }, LOGIN, { ...LOGIN, chain: chain("rested", [ENDED]) }, { ...LOGIN, pullRequest: pullRequest("open") }].map((first) => behind([first]))).toEqual([PERSONS, PERSONS, PERSONS, PERSONS]);
    expect([behind([{ ...opened, inspection: LAPSED }], [], new Set([LOGIN.id])), behind([LOGIN], [finished]), behind([{ ...LOGIN, reviewed: "1a2b3c4" }])]).toEqual([PERSONS, PERSONS, PERSONS]);
    // The merge given to Owlery moves a cleared inspection's open pull request alone.
    const given = new Set([LOGIN.id]);
    expect([behind([{ ...LOGIN, inspection: CLEARED }], [], given), behind([opened], [], given)]).toEqual([PERSONS, PERSONS]);
    // Nor does it move one that only the person lets go, whether the record holds it or GitHub does, or one whose pull request closed with no merge.
    const held = { ...opened, inspection: CLEARED, pullRequest: { ...pullRequest("open"), held: "Owlery holds the merge.", heldForPerson: true as const } };
    expect([behind([held], [], given), behind([{ ...held, pullRequest: { ...pullRequest("open"), heldForPerson: true as const } }], [], given), behind([{ ...opened, pullRequest: pullRequest("closed") }], [], given), lineState(held, [held], [], KINDS).is]).toEqual([PERSONS, PERSONS, PERSONS, "cleared"]);
    // Such a hold that the work item's own line waits on too leaves the build with the person as well, and beside a check that runs or failed the build reads as it does without the hold (#2016).
    const waits = (personHold: PersonHold, checks: "passed" | "pending" | "failed" = "passed"): WorkItem => ({ ...held, pullRequest: { ...pullRequest("open", checks), personHold, heldForPerson: true } });
    for (const hold of ["reversal", "step", "into", "draft", "local", "method", "folder"] as const) expect([behind([waits(hold)], [], given), lineState(waits(hold), [], [], KINDS)], hold).toEqual([PERSONS, state("waiting", "merge")]);
    expect([behind([waits("draft", "pending")], [], given), behind([waits("draft", "failed")], [], given)]).toEqual([GOES_ON, GOES_ON]);
    // One the person's read ends, which carries no such mark, leaves it at work.
    expect(behind([{ ...held, pullRequest: { ...pullRequest("open"), personHold: "read" } }], [], given)).toEqual(GOES_ON);
    expect(behind([{ ...held, pullRequest: { ...pullRequest("open"), personHold: "read" } }])).toEqual(GOES_ON);
    // A work item the list no longer holds moves nothing.
    expect(withLineStates([{ ...SEARCH, chain: { ...onWork(), waitsFor: [{ issue: 7, says: "", workItems: [77] }] } }], [], KINDS)[0]?.state).toEqual(state("waiting", "prerequisites", NOW - 4 * MINUTE));
  });

  it("keeps such a build at work while that one goes on: its line works or waits for the person by itself, its chain rests on a hold that starts it again, Owlery makes its merge, or its pull request merged; also where one of an issue's two work items does (#2017, H1, S13)", () => {
    const opened: WorkItem = { ...LOGIN, pullRequest: pullRequest("open"), inspection: CLEARED };
    const goes: [WorkItem, SessionInfo[]?][] = [
      [{ ...LOGIN, chain: chain("running", [STAGE]) }],
      [{ ...LOGIN, chain: { ...chain("rested", [ENDED]), waits: "usage", resumesAt: NOW } }],
      [{ ...LOGIN, chain: { ...chain("rested", [ENDED]), waits: "request" } }],
      [{ ...LOGIN, chain: onWork([5, false]) }],
      [{ ...LOGIN, chain: onWork([5, true]) }],
      [{ ...LOGIN, chain: chain("parked", [ENDED]), questions: [QUESTION] }],
      [LOGIN, [working]],
      [LOGIN, [waiting]],
      [{ ...opened, pullRequest: pullRequest("open", "pending") }],
      [{ ...opened, pullRequest: pullRequest("open", "failed") }],
    ];
    expect(goes.map(([first, sessions]) => behind([first], sessions))).toEqual(goes.map(() => GOES_ON));
    const given = new Set([LOGIN.id]);
    expect([behind([opened], [], given), behind([{ ...opened, pullRequest: { ...pullRequest("open"), releaseHold: "0.8.0" } }], [], given), behind([opened], [], new Set([9]))]).toEqual([GOES_ON, GOES_ON, PERSONS]);
    // A hold that ends by itself, as a tip the head lacks, leaves the merge Owlery's. A merged pull request is what the build waits for, whoever merged it, until the hold's next turn judges it (round 2).
    expect([behind([{ ...opened, pullRequest: { ...pullRequest("open"), held: "The head lacks 2 commits." } }], [], given), behind([{ ...opened, pullRequest: pullRequest("merged") }]), behind([{ ...LOGIN, pullRequest: pullRequest("merged") }])]).toEqual([GOES_ON, GOES_ON, GOES_ON]);
    expect(behind([{ ...LOGIN, id: 5 }, { ...LOGIN, chain: chain("running", [STAGE]) }])).toEqual(GOES_ON);
  });

  it("leaves the mark of the hold on an issue no work item here can end the wait for, and marks the other beside it by its work item's line (#2017, H1)", () => {
    const build: WorkItem = { ...SEARCH, chain: { ...onWork(), waitsFor: [{ issue: 5, says: "", person: true }, { issue: 7, says: "", workItems: [LOGIN.id] }] } };
    const marks = (first: WorkItem) => withLineStates([first, build], [], KINDS)[1]?.chain?.waitsFor?.map(({ person }) => person);
    expect([marks(LOGIN), marks({ ...LOGIN, chain: chain("running", [STAGE]) })]).toEqual([[true, true], [true, undefined]]);
  });
});
