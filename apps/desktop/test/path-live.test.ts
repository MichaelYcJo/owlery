// layer: logic
// What stands after the last step of a work item's path
// (`src/shared/path-live.ts`, #724's `frame/design.md` H5 and S18 to S21 and
// S23): the stage at work, each wait, the fixes nobody read, a lapsed
// inspection, and the pull request with its checks and its merge. Each work
// item is given the state the daemon would send with it
// (`line-state.ts#withLineStates`), and the cases hold what its line says
// beside what the path says, since both stand in one window at one moment.
// How the page draws it is ./path-strip-now.test.ts's.
import { describe, expect, it } from "vitest";
import { inboxLine, lineText } from "../src/renderer/view/line";
import { withLineStates } from "../src/shared/line-state";
import { type LiveNode, pathLive } from "../src/shared/path-live";
import { type Chain, CHAIN_STAGE_KINDS, type ChainStage, type Inspection } from "../src/shared/protocol-chain";
import type { Question } from "../src/shared/protocol-decisions";
import type { CommentEvent, PersonHold, PullRequest } from "../src/shared/protocol-github";
import type { WorkPath } from "../src/shared/protocol-path";
import type { SessionInfo } from "../src/shared/protocol-sessions";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { commit } from "./path-records";
import { KINDS, LOGIN, MINUTE, NOW, SEARCH, session } from "./view-fixtures";

const WORK: WorkItem = { ...LOGIN, recorded: { framed: true, rounds: 1, gate: null, verdict: null } };
const PATH: WorkPath = { head: commit(1), steps: [], earlier: [], unplaced: [], unread: [], phases: [], unverified: null, buildAfter: null, order: [], orderInWords: 0 };
const URL = "https://github.com/o/r/pull/12";
const PULL: PullRequest = { number: 12, url: URL, state: "open", head: commit(9), pushed: commit(9), checks: "none", list: [], listCount: 0, readAt: 10, failure: null };
const STAGE: ChainStage = { kind: "round", round: 2, state: "working", failure: null, startedAt: NOW - 5 * MINUTE, endedAt: null, headlessId: 3, refusals: 0, gate: null };
const stage = (kind: ChainStage["kind"], round: number, more: Partial<ChainStage> = {}): ChainStage => ({ ...STAGE, kind, round, ...more });
const chain = (state: Chain["state"], more: Partial<Chain> = {}): Chain => ({ state, says: "The chain says this.", stages: [], since: NOW, ...more });
const QUESTION: Question = { id: 1, asks: "Where does the count stand?", grounds: "Nothing says.", by: "crafter", options: [], default: null, answer: null, since: NOW };
const LAPSED: Inspection = { state: "lapsed", commit: commit(3), why: "A commit after it changed the code" };
const CLEARED: Inspection = { state: "cleared", commit: commit(3), why: null };
const WROTE: CommentEvent = { kind: "conversation", id: 5, author: "dana", bot: false, review: null, place: null, url: URL, written: "2026-12-15T09:00:00Z", since: NOW, words: true, taken: null };
const check = (name: string, state: "pending" | "passed" | "failed" | "skipped" | "neutral") => ({ name, state, link: null });

interface Beside {
  workItems?: WorkItem[];
  sessions?: SessionInfo[];
  turn?: string | null;
  path?: Partial<WorkPath>;
}
/** The work item as the daemon's lists carry it, and what stands at its path's end beside them. */
function read(more: Partial<WorkItem>, { workItems = [], sessions = [], turn = null, path = {} }: Beside = {}): { workItem: WorkItem; nodes: LiveNode[] } {
  const lists = withLineStates([{ ...WORK, ...more }, ...workItems], sessions, KINDS);
  const [workItem] = lists as [WorkItem];
  return { workItem, nodes: pathLive(workItem, { ...PATH, ...path }, { workItems: lists, turn, now: NOW }) };
}
const words = ({ mark, keyword, note }: LiveNode): string => [mark, keyword, ...(note === null ? [] : [note])].join(" / ");
const now = (more: Partial<WorkItem>, beside?: Beside): string[] => read(more, beside).nodes.map(words);
const whole = (more: Partial<WorkItem>, beside?: Beside): string | undefined => read(more, beside).nodes.at(-1)?.whole;

describe("the end of a work item's path", () => {
  it("is its last step where nothing happens, and so once the stage at work ended and the chain rests at its end (S18)", () => {
    expect(now({})).toEqual([]);
    expect(now({ chain: chain("running", { stages: [stage("round", 2)] }) })).toEqual(["working / Reviewing"]);
    expect(now({ chain: chain("rested", { stages: [stage("round", 2, { state: "finished", endedAt: NOW })], atEnd: true }) })).toEqual([]);
  });

  it.each<[ChainStage["kind"], number, string]>([
    ["frame", 0, "Planning"],
    ["build", 2, "Building / phase 2"],
    ["round", 2, "Reviewing"],
    ["fix-pass", 2, "Fixing / after review 2"],
    ["gate", 2, "Testing"],
    ["inspection", 2, "Inspecting"],
    ["route", 0, "Choosing the route"],
    ["judgment", 2, "Deciding what comes next"],
    ["ruling", 0, "Answering a question"],
    ["pull-request", 2, "Sending to GitHub"],
  ])("is the stage at work, %s among them (S18)", (kind, round, says) => {
    expect(now({ chain: chain("running", { stages: [stage(kind, round)] }) })).toEqual([`working / ${says}`]);
  });

  it("is the stage a pane's session runs, and says that it runs in a pane, but where the daemon runs one (S18)", () => {
    const paneStage = { kind: "round", round: 3, since: NOW } as const;
    expect(now({ paneStage })).toEqual(["working / Reviewing"]);
    expect(whole({ paneStage })).toBe("The proofer is reviewing the work, in review round 3. It runs in a pane of this work.");
    expect(now({ paneStage: { ...paneStage, kind: "gate" }, chain: chain("running", { stages: [stage("build", 1)] }) })).toEqual(["working / Building / phase 1"]);
  });

  it("says which check runs where it is not the run of all the tests", () => {
    const gate = { command: "pnpm run app", exitCode: null, output: false };
    const testing = (more: object) => whole({ chain: chain("running", { stages: [stage("gate", 2, { gate: { ...gate, ...more } })] }) });
    expect([testing({}), testing({ check: "app" })]).toEqual(["Owlery is running all the tests.", "Owlery is running the check “app”."]);
  });

  it("says that a stage waits for the machine as the line does, and that a chain stands between two steps", () => {
    const running = { chain: chain("running", { stages: [stage("build", 2)] }) };
    expect(now(running, { turn: "Waiting for the machine (2 ahead)" })).toEqual(["working / Building / phase 2, waiting for the machine (2 ahead)"]);
    expect(whole(running, { turn: "Waiting for the machine (2 ahead)" })).toBe("Building phase 2: waiting for the machine (2 ahead).");
    // Neither the tests nor a session that waits has begun, so the line claims neither.
    const waiting = (kind: ChainStage["kind"], more: Partial<ChainStage> = {}) => whole({ chain: chain("running", { stages: [stage(kind, 2, more)] }) }, { turn: "Waiting for the machine" });
    expect([waiting("gate"), waiting("gate", { gate: { command: "pnpm run app", exitCode: null, output: false, check: "app" } }), waiting("round")]).toEqual(["Testing: waiting for the machine.", "Testing with the check “app”: waiting for the machine.", "Reviewing: waiting for the machine."]);
    expect(whole({ paneStage: { kind: "gate", round: 1, since: NOW } }, { turn: "Waiting for disk space" })).toBe("Testing: waiting for disk space. It runs in a pane of this work.");
    const between = { chain: chain("running", { stages: [stage("build", 1, { state: "finished" })] }) };
    expect([now(between), whole(between)]).toEqual([["working / Between two steps"], "The chain says this."]);
  });

  it("is the question the person is asked, with how many more, until each is answered (S19)", () => {
    const other = { ...QUESTION, id: 2, asks: "And in which colour?" };
    expect(now({ questions: [QUESTION] })).toEqual(["waiting / Needs you / Where does the count stand?"]);
    expect(now({ questions: [QUESTION, other] })).toEqual(["waiting / Needs you / Where does the count stand? (and 1 more question)"]);
    expect(whole({ questions: [QUESTION, other] })).toBe("2 questions wait for your answer: Where does the count stand? And in which colour?");
    expect(now({ questions: [{ ...QUESTION, answer: "Beside the title" }, other] })).toEqual(["waiting / Needs you / And in which colour?"]);
    expect(now({ questions: [{ ...QUESTION, answer: "Beside the title" }] })).toEqual([]);
    const long = now({ questions: [{ ...QUESTION, asks: `${"letters ".repeat(100)}shown?` }, other] })[0];
    expect(long).toBe(`waiting / Needs you / ${"letters ".repeat(9)}letters… (and 1 more question)`);
  });

  it("is what its request waits for: its own questions, another's, or the plans still being made (S19)", () => {
    const batch: Question = { ...QUESTION, asked: "batch" };
    const other = (questions: Question[]): WorkItem => ({ ...SEARCH, request: 7, questions });
    expect(now({ request: 7, questions: [batch] }, { workItems: [other([])] })).toEqual(["no-agent / Waits for / the plan of its request's other work"]);
    expect(now({ request: 7, questions: [batch] }, { workItems: [other([{ ...batch, answer: "Yes" }])] })).toEqual(["waiting / Needs you / Where does the count stand?"]);
    expect(now({ request: 7, questions: [{ ...batch, answer: "Yes" }] }, { workItems: [other([batch])] })).toEqual(["waiting / Waits for / answers to its request's questions"]);
    expect(now({ request: 7, questions: [{ ...batch, answer: "Yes" }] }, { workItems: [other([{ ...batch, answer: "Yes" }])] })).toEqual([]);
  });

  it("is the work its build waits for, by the title of the work item that does it and by the issue's number where Owlery holds none, the person's first, until the wait lifts (S19)", () => {
    const searching: WorkItem = { ...SEARCH, issue: { number: 7, title: "x", url: "https://github.com/o/r/issues/7" }, chain: chain("running", { stages: [stage("build", 1)] }) };
    const waits = (...waitsFor: NonNullable<Chain["waitsFor"]>): Partial<WorkItem> => ({ chain: chain("rested", { waits: "prerequisites", waitsFor }) });
    const seven = { issue: 7, says: "#7 is open", workItems: [2] };
    expect(now(waits(seven), { workItems: [searching] })).toEqual(["no-agent / Waits for / “Speed up search”"]);
    expect(read(waits(seven), { workItems: [searching] }).nodes[0]?.to).toEqual({ workItemId: 2 });
    // The daemon names the work item too, which is what holds where it was picked from no issue.
    expect(now(waits(seven), { workItems: [{ ...searching, issue: null }] })).toEqual(["no-agent / Waits for / “Speed up search”"]);
    // The other work stopped, so nothing on this machine ends the wait.
    const stopped = { ...searching, archivedAt: null, chain: null };
    expect(now(waits(seven), { workItems: [stopped] })).toEqual(["waiting / Waits for / “Speed up search”"]);
    const both = waits(seven, { issue: 9, says: "Owlery holds no work item for #9", person: true });
    expect(now(both, { workItems: [searching] })).toEqual(["waiting / Waits for / #9 and 1 more"]);
    expect(whole(both, { workItems: [searching] })).toBe("The build waits for #9 and “Speed up search” (#7). Owlery cannot end the wait for #9, so it is yours.");
    expect(now(waits())).toEqual(["no-agent / Waits for / other work"]);
    expect(now({ chain: chain("running", { stages: [stage("build", 1)] }) }, { workItems: [searching] })).toEqual(["working / Building / phase 1"]);
  });

  it("is the work it waits for that waits for it in turn, as work of the person's, with every work item of the ring in its line, until the work merged or was archived (#1004)", () => {
    const issue = (number: number) => ({ number, title: "", url: "" });
    const A: Partial<WorkItem> = { id: 1, title: "A", baseBranch: "main", issue: issue(7), ring: [7, 8] };
    const B: WorkItem = { ...WORK, id: 2, title: "B", baseBranch: "main", issue: issue(8), ring: [8, 7] };
    expect(now(A, { workItems: [B] })).toEqual(["waiting / Waits for / “B”, which waits for this"]);
    expect(whole(A, { workItems: [B] })).toBe("These work items wait for each other, and none starts while they do: “A” and “B”. This ends once the plan of one of them waits for none of the others.");
    expect(read(A, { workItems: [B] }).nodes.map(({ to }) => to)).toEqual([{ workItemId: 2 }]);
    const three = { workItems: [{ ...B, ring: [8, 9, 7] }, { ...B, id: 3, title: "C", issue: issue(9), ring: [9, 7, 8] }] };
    expect(now({ ...A, ring: [7, 8, 9] }, three)).toEqual(["waiting / Waits for / “B”, which waits for this through other work"]);
    expect(whole({ ...A, ring: [7, 8, 9] }, three)).toContain("“A”, “B” and “C”.");
    const twice = { workItems: [B, { ...B, id: 3, title: "B again" }] };
    expect([now(A, twice), read(A, twice).nodes[0]?.to]).toEqual([["waiting / Waits for / #8, which waits for this"], null]);
    // Another work item of its own issue waits beside it, so the work it waits for waits for it straight.
    const beside = { workItems: [B, { ...WORK, id: 3, title: "A again", baseBranch: "main", issue: issue(7), ring: [7, 8] }] };
    expect(now(A, beside)).toEqual(["waiting / Waits for / “B”, which waits for this"]);
    expect(whole(A, beside)).toContain("“A”, “A again” and “B”.");
    expect(now({ ...A, pullRequest: { ...PULL, state: "merged" } }, { workItems: [B] })).toEqual(["finished / Merged"]);
    expect(now({ ...A, archivedAt: NOW }, { workItems: [B] })).toEqual([]);
  });

  it("is that wait once beside the build's own, which names the other work alone (#1004)", () => {
    const issue = (number: number) => ({ number, title: "", url: "" });
    const B: WorkItem = { ...WORK, id: 2, title: "B", baseBranch: "main", issue: issue(8), ring: [8, 7] };
    const rests = (...issues: number[]) => ({ id: 1, title: "A", baseBranch: "main", issue: issue(7), ring: [7, 8], chain: chain("rested", { waits: "prerequisites", waitsFor: issues.map((each) => ({ issue: each, says: "" })) }) });
    expect(now(rests(8), { workItems: [B] })).toEqual(["waiting / Waits for / “B”, which waits for this"]);
    expect(now(rests(8, 9), { workItems: [B] })).toEqual(["waiting / Waits for / “B”, which waits for this", "no-agent / Waits for / #9"]);
  });

  it("names the issue alone where no work item, or more than one, is the work the build waits for (S19)", () => {
    const issue = { number: 7, title: "x", url: "https://github.com/o/r/issues/7" };
    const base = "origin/release/next";
    const waits = (waited: NonNullable<Chain["waitsFor"]>[number]): Partial<WorkItem> => ({ issue, baseBranch: base, chain: chain("rested", { waits: "prerequisites", waitsFor: [waited] }) });
    const [first, second] = [{ ...SEARCH, issue, baseBranch: base }, { ...SEARCH, id: 3, title: "Speed up search, again", issue, baseBranch: "release/next", chain: chain("running", { stages: [stage("build", 1)] }) }];
    // Two work items are made from the issue, and either one's merge ends the wait.
    const either = read(waits({ issue: 7, says: "#7 has not merged", workItems: [2, 3] }), { workItems: [first, second] }).nodes;
    expect([either.map(words), either[0]?.to]).toEqual([["no-agent / Waits for / #7"], null]);
    // One of the two can end it.
    expect(now(waits({ issue: 7, says: "#7 has not merged", workItems: [3] }), { workItems: [first, second] })).toEqual(["no-agent / Waits for / “Speed up search, again”"]);
    const person = waits({ issue: 7, says: "Owlery holds no work item for #7", person: true });
    expect(now(person, { workItems: [first, second] })).toEqual(["waiting / Waits for / #7"]);
    // The only one is built on another base, where its merge ends no wait here.
    expect(now(person, { workItems: [{ ...second, baseBranch: "origin/main" }] })).toEqual(["waiting / Waits for / #7"]);
    // A work item of another repository does another issue 7, and one of this repository another issue.
    expect(now(person, { workItems: [{ ...first, repoId: 5 }] })).toEqual(["waiting / Waits for / #7"]);
    expect(now(person, { workItems: [{ ...first, issue: { ...issue, number: 8 } }] })).toEqual(["waiting / Waits for / #7"]);
    // The work item that waits was made from the same issue, and is not what it waits for.
    expect(now(person)).toEqual(["waiting / Waits for / #7"]);
    expect(now(person, { workItems: [{ ...first, chain: chain("stopped") }] })).toEqual(["waiting / Waits for / “Speed up search”"]);
  });

  it("keeps the capital of a name that opens what the line says, and of no other word", () => {
    const needs = (more: Partial<PullRequest>): string | undefined => now({ pullRequest: { ...PULL, ...more } }).at(-1)?.replace("waiting / Needs you / ", "");
    const every: Record<PersonHold, true> = { call: true, base: true, read: true, record: true, reversal: true, step: true, into: true, draft: true, local: true, method: true, folder: true, branch: true, head: true, several: true, body: true, start: true, check: true, queue: true, commit: true, route: true, unread: true };
    const holds = (Object.keys(every) as PersonHold[]).map((personHold) => needs({ personHold, held: "x" }) ?? "");
    expect(holds.filter((says) => /^[A-Z]/u.test(says) && !/^(?:GitHub|Owlery)\b/u.test(says))).toEqual([]);
    expect(needs({ personHold: "call", held: "x" })).toBe("GitHub did not merge the pull request");
    expect(needs({ personHold: "body", held: "x" })).toBe("Owlery cannot write the inspection into the pull request's body");
    expect(needs({ personHold: "read", held: "x" })).toBe("a heavy decision waits for your read before the merge");
    const wrote = (author: string | null): string | undefined => needs({ comments: [{ ...WROTE, author }] });
    expect([wrote("Dana"), wrote("No"), wrote(null)]).toEqual(["Dana wrote on the pull request", "No wrote on the pull request", "a deleted account wrote on the pull request"]);
  });

  it("is the usage limit with the time the work goes on, and nothing of it once the chain runs again (S19)", () => {
    const at = new Date(NOW);
    at.setHours(23, 5, 0, 0);
    expect(now({ chain: chain("rested", { waits: "usage", resumesAt: at.getTime() }) })).toEqual(["no-agent / Usage limit / goes on at 23:05"]);
    expect(now({ chain: chain("running", { stages: [stage("build", 1)] }) })).toEqual(["working / Building / phase 1"]);
  });

  it("is the stop of the chain, with where it stopped and the chain's own sentence whole", () => {
    const stopped = (more: Partial<ChainStage>, by: Partial<Chain> = {}): string[] => now({ chain: chain("stopped", { stages: [stage("build", 2, { state: "failed", ...more })], ...by }) });
    expect(stopped({})).toEqual(["waiting / Stopped / while building phase 2"]);
    expect(stopped({ reached: "usage" })).toEqual(["waiting / Stopped / at the usage limit"]);
    expect(stopped({ state: "finished" })).toEqual(["waiting / Stopped"]);
    expect(stopped({ state: "finished" }, { stoppedByPerson: true })).toEqual(["waiting / Stopped / by you"]);
    expect(whole({ chain: chain("stopped") })).toBe("The chain says this.");
  });

  it("holds the fixes that nothing read since, by what they answer, until the path says that something did or the work merged (S20)", () => {
    const unverified = (answers: "review" | "tests" | "sent-back"): Beside => ({ path: { unverified: { answers, number: 2 } } });
    expect(now({}, unverified("review"))).toEqual(["no-agent / Fixes not read yet"]);
    expect((["review", "tests", "sent-back"] as const).map((answers) => whole({}, unverified(answers)))).toEqual([
      "No later review has read the fixes of review round 2, and no inspection has cleared them.",
      "No later review has read the fixes of a failed run of the tests, and no inspection has cleared them.",
      "No later review has read the fixes of the comments sent back, and no inspection has cleared them.",
    ]);
    // The review that will read them is at work, and has not yet.
    expect(now({ chain: chain("running", { stages: [stage("round", 3)] }) }, unverified("review"))).toEqual(["no-agent / Fixes not read yet", "working / Reviewing"]);
    expect(now({ pullRequest: { ...PULL, state: "merged" } }, unverified("review"))).toEqual(["finished / Merged"]);
  });

  it("holds a lapsed inspection with what lapsed it, until another clears or the work merged (S23)", () => {
    expect(now({ inspection: LAPSED })).toEqual(["lapsed / Inspection lapsed"]);
    expect(whole({ inspection: LAPSED })).toBe("The inspection that cleared this work no longer holds. A commit after it changed the code.");
    expect(now({ inspection: CLEARED })).toEqual([]);
    expect(now({ inspection: LAPSED, pullRequest: { ...PULL, state: "merged" } })).toEqual(["finished / Merged"]);
  });

  it("is the pull request with its checks, a workflow that ran more than once at its head before them, and then the merge (S21)", () => {
    const attempts = [{ head: commit(8), workflow: "check", count: 4 }, { head: commit(9), workflow: "check", count: 3 }, { head: commit(9), workflow: "package", count: 2 }];
    const open = (more: Partial<PullRequest>): string[] => now({ inspection: CLEARED, pullRequest: { ...PULL, ...more } });
    expect(open({})).toEqual(["finished / Pull request / open"]);
    expect(open({ draft: true })).toEqual(["no-agent / Pull request / draft"]);
    expect(open({ checks: "pending", list: [check("test", "pending")], listCount: 1 })).toEqual(["finished / Pull request / open", "working / Checks / running"]);
    expect(open({ checks: "passed", list: [check("test", "passed")], listCount: 1, attempts })).toEqual(["finished / Pull request / open", "return / check / ran 3 times", "return / package / ran 2 times", "finished / Checks / passed"]);
    expect(open({ checks: "failed", list: [check("test", "failed"), check("lint", "failed")], listCount: 2 })).toEqual(["finished / Pull request / open", "failed / Checks / failed"]);
    expect(whole({ pullRequest: { ...PULL, checks: "failed", list: [check("test", "failed"), check("lint", "failed")], listCount: 2 } })).toBe("Check failed: test (and 1 more).");
    expect(open({ state: "merged", checks: "passed", list: [check("test", "passed")], listCount: 1, attempts })).toEqual(["return / check / ran 3 times", "return / package / ran 2 times", "finished / Merged"]);
    expect(open({ state: "closed", attempts })).toEqual(["finished / Pull request / closed"]);
    expect(now({ pullRequest: { ...PULL, state: "merged" }, sinceMerge: { commits: 2 } })).toEqual(["finished / Merged / 2 commits since"]);
    expect(read({ pullRequest: { ...PULL, attempts } }).nodes[1]?.whole).toBe("GitHub ran the same run of “check” 3 times at the pull request's newest commit.");
    expect(read({ pullRequest: { ...PULL, attempts, checks: "passed" } }).nodes.map(({ to }) => to)).toEqual(Array.from({ length: 4 }, () => ({ url: URL })));
  });

  it.each<[Parameters<typeof check>[1][], number, string]>([
    [["passed", "skipped", "skipped"], 3, "passed, 2 skipped"],
    [["passed", "neutral"], 2, "passed, 1 neutral"],
    [["skipped", "skipped"], 2, "skipped"],
    [["skipped", "skipped"], 9, "2 or more skipped"],
    [["neutral"], 1, "1 neutral"],
    [["neutral", "neutral"], 9, "2 or more neutral"],
    [["neutral", "skipped"], 9, "1 neutral, 1 or more skipped"],
  ])("says of checks that ended %j, of %d listed, no more than that they are %s", (states, listCount, says) => {
    expect(now({ pullRequest: { ...PULL, checks: "passed", list: states.map((state, at) => check(`c${String(at)}`, state)), listCount } }).at(-1)).toBe(`finished / Checks / ${says}`);
  });

  it("says that what it holds of GitHub is of an earlier read where the last read failed", () => {
    const { nodes } = read({ pullRequest: { ...PULL, checks: "pending", failure: "gh: no network" } });
    for (const node of nodes) expect(node.whole).toMatch(/ Owlery's last read of GitHub failed, so this is from the read before it\.$/u);
    expect(nodes).toHaveLength(2);
  });

  it("holds nothing of an archived work item but its pull request, as Owlery last read it", () => {
    const archived = { archivedAt: NOW, inspection: LAPSED, questions: [QUESTION], chain: chain("stopped") };
    expect(now({ ...archived, pullRequest: { ...PULL, checks: "pending" } }, { path: { unverified: { answers: "review", number: 1 } } })).toEqual(["finished / Pull request / open"]);
    expect(whole({ ...archived, pullRequest: PULL })).toBe("Pull request #12 is open on GitHub. This work is archived, so this is how Owlery last read it.");
    expect(now({ ...archived, pullRequest: { ...PULL, state: "merged" } })).toEqual(["finished / Merged"]);
  });

  it("holds no wait that a merge ended, and the stage of a chain that still runs over one", () => {
    const merged = { ...PULL, state: "merged" } as const;
    for (const each of [chain("stopped"), chain("rested", { waits: "usage" }), chain("rested", { waits: "prerequisites", waitsFor: [{ issue: 7, says: "x", person: true }] })]) expect(now({ chain: each, pullRequest: merged })).toEqual(["finished / Merged"]);
    expect(now({ chain: chain("running", { stages: [stage("gate", 1)] }), pullRequest: merged })).toEqual(["working / Testing", "finished / Merged"]);
  });
});

describe("the end of the path beside the line of the work item", () => {
  /** A work item in each state its line can say something of, with the node that says the same. */
  const TOOK = { at: commit(5), commit: commit(6), workItem: "1784780439-center-list-sort", says: "The branch holds another work's commit." };
  const checked = (checks: PullRequest["checks"], state: "pending" | "passed" | "failed"): PullRequest => ({ ...PULL, checks, list: [check("test", state)], listCount: 1 });
  const batch: Question = { ...QUESTION, asked: "batch" };
  const ROWS: [why: string, more: Partial<WorkItem>, says: string, beside?: Beside][] = [
    ["question", { questions: [QUESTION], chain: chain("parked") }, "waiting / Needs you / Where does the count stand?"],
    ["batch", { request: 7, questions: [batch] }, "waiting / Needs you / Where does the count stand?", { workItems: [{ ...SEARCH, request: 7, questions: [{ ...batch, answer: "Yes" }] }] }],
    ["request", { request: 7, questions: [{ ...batch, answer: "Yes" }] }, "waiting / Waits for / answers to its request's questions", { workItems: [{ ...SEARCH, request: 7, questions: [batch] }] }],
    ["stopped", { chain: chain("stopped") }, "waiting / Stopped"],
    ["took", { took: TOOK }, "waiting / Needs you / its branch holds another work's commit"],
    ["pane", {}, "waiting / Needs you / an agent in a pane asks", { sessions: [session(2, { state: "waiting" })] }],
    ["prerequisites", { chain: chain("rested", { waits: "prerequisites", waitsFor: [{ issue: 7, says: "x", person: true }] }) }, "waiting / Waits for / #7"],
    ["stage", { chain: chain("running", { stages: [stage("round", 1)] }) }, "working / Reviewing"],
    ["between", { chain: chain("running") }, "working / Between two steps"],
    ["usage", { chain: chain("rested", { waits: "usage" }) }, "no-agent / Usage limit"],
    ["pane-stage", { paneStage: { kind: "fix-pass", round: 1, since: NOW } }, "working / Fixing / after review 1"],
    ["framing", { request: 7, questions: [batch] }, "no-agent / Waits for / the plan of its request's other work", { workItems: [{ ...SEARCH, request: 7, questions: [] }] }],
    ["lapsed", { inspection: LAPSED }, "lapsed / Inspection lapsed"],
    ["wrote", { pullRequest: { ...checked("passed", "passed"), comments: [WROTE] } }, "waiting / Needs you / dana wrote on the pull request"],
    ["changes", { pullRequest: { ...checked("passed", "passed"), changesHold: ["dana"], held: "Owlery holds the merge" } }, "waiting / Needs you / the merge waits for the changes dana requested"],
    ["merge", { pullRequest: { ...checked("passed", "passed"), personHold: "draft", held: "It is a draft" } }, "waiting / Needs you / the pull request is a draft, so its merge waits for you"],
    ["merge", { pullRequest: { ...checked("passed", "passed"), personHold: "of a later build" as "draft" } }, "waiting / Needs you / the merge is yours"],
    ["checks", { pullRequest: checked("pending", "pending") }, "working / Checks / running"],
    ["check", { pullRequest: checked("failed", "failed") }, "failed / Checks / failed"],
    // The inspection's own check failed at the head the inspection cleared.
    ["check", { inspection: CLEARED, branchHead: commit(9), pullRequest: { ...PULL, checks: "failed", list: [check("inspection", "failed")], listCount: 1, inspectionCheck: { state: "failed", link: null } } }, "failed / Checks / failed"],
    ["merged", { pullRequest: { ...PULL, state: "merged" } }, "finished / Merged"],
    ["closed", { pullRequest: { ...PULL, state: "closed" } }, "finished / Pull request / closed"],
    ["release", { inspection: CLEARED, pullRequest: { ...checked("passed", "passed"), releaseHold: "0.8.0" } }, "no-agent / Waits for / release 0.8.0"],
    ["pull-request", { pullRequest: checked("passed", "passed") }, "finished / Checks / passed"],
  ];

  it.each(ROWS)("says the line's own thing where the line's state is by %s", (why, more, says, beside) => {
    const { workItem, nodes } = read(more, beside);
    expect(workItem.state?.why).toBe(why);
    expect(words(nodes.at(-1)!)).toBe(says);
    // A person who reads "Needs you" on the line finds what needs them at the path's end, and one who does not finds nothing there that asks them.
    expect(nodes.some(({ mark }) => mark === "waiting" || mark === "failed")).toBe(workItem.state?.is === "waiting");
    // What the path says of the checks is what the line says of them, short or whole.
    const checks = nodes.find(({ keyword }) => keyword === "Checks");
    const line = lineText(workItem, inboxLine(workItem, beside?.sessions ?? [], KINDS), undefined, false).text;
    if (["checks", "check", "pull-request"].includes(why)) expect([`Checks ${String(checks?.note)}`, checks?.whole.replace(/\.$/u, "")]).toContain(line);
  });

  it("knows a stage of each kind the chain runs", () => {
    expect(CHAIN_STAGE_KINDS.map((kind) => read({ chain: chain("running", { stages: [stage(kind, 1)] }) }).nodes.length)).toEqual(CHAIN_STAGE_KINDS.map(() => 1));
  });

  it("names each node by one name, whatever stands beside it", () => {
    const { nodes } = read({ inspection: LAPSED, questions: [QUESTION], chain: chain("stopped"), pullRequest: { ...checked("passed", "passed"), attempts: [{ head: PULL.head, workflow: "checks", count: 2 }] } }, { path: { unverified: { answers: "review", number: 1 } } });
    expect(nodes.map(({ id }) => id)).toEqual(["now unread", "now lapsed", "now needs-you", "now stopped", "now pull-request", "now ran checks", "now checks"]);
  });
});
