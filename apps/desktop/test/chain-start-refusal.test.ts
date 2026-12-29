// layer: logic
// Why a work item's chain cannot start, and why a press of the control that
// starts it is refused, decided from what the chain's start reads
// (`src/daemon/chain-start-refusal.ts`). Each case gives the functions what
// the subject reads, notes each read a function asks for, and reads what
// they answer and which reads they took; none starts a command. The cases
// that run a start or a press end to end through a daemon, one for each
// arm the subject hands a read to, stand in `chain-start-stopped.test.ts`,
// `chain-gate.test.ts`, `daemon-route-work-item.test.ts`,
// `daemon-new-inspection.test.ts`, `daemon-creation-issues.test.ts` and
// `chain-handover-cut.test.ts`.
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BASE_NAMED_IN_A_PANE, BASE_RECORDED, type ChainBase } from "../src/daemon/chain/standing";
import { stageRulingGrounds } from "../src/daemon/chain/stage-rulings";
import { DAEMON_ENDED } from "../src/daemon/chain/store";
import { BATCH_WAITS, DIRECT_NO_CHAIN, DIRECT_NO_INSPECTION, PANE_STAGE_RUNS, type PressReads, type RefusalEnds, type RefusedHeld, type RefusedItem, type StartReads, type StartWait, ChainRuns, StartRefused, StartWaits, pressOffered, refusalEnds, whyNoStart } from "../src/daemon/chain-start-refusal";
import type { BaseReads } from "../src/daemon/commit-reads";
import { NO_BRANCH_FOR_CHAIN } from "../src/daemon/daemon-chain-branch";
import { type DecisionRecord, readDecisionRecord, withAnswer, withAnsweredQuestion, withBatchQuestion, withDecision, withNoBatch, withQuestion, withStageQuestion } from "../src/daemon/decision-record-text";
import type { Offered } from "../src/shared/new-inspection";
import type { ChainStage } from "../src/shared/protocol-chain";
import type { NoCommit, Stands } from "../src/daemon/worktree-stands";

const ID = 7;
const WORKTREE = "/worktrees/started";
const BRANCH = "owlery/started";
const REPO = "/repo";
const DIRECTORY = join(WORKTREE, "agentory/threads/1795388700-started");
const HEAD = "a".repeat(40);
const BASE_COMMIT = "b".repeat(40);
const ITEM: RefusedItem = { worktree: WORKTREE, branch: BRANCH, baseBranch: "main", route: null, pullRequest: null, chain: null };
const STANDS: Stands = { head: HEAD, full: `refs/heads/${BRANCH}`, short: BRANCH, under: null, base: BASE_COMMIT };
const BASE: ChainBase = { named: "main", commit: BASE_COMMIT, reads: "main", branch: "main" };
/** The reads of the base, which the refusal hands on and never asks itself. */
const BASE_READS = {} as BaseReads;
const ROUTE = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [{ label: "Whole Owl Chain", implies: "" }], default: "Whole Owl Chain" };
const PARK = { asks: "May the pass change the protocol?", grounds: "The frame names no such change.", by: "crafter" };
/** A record that holds an open question of its batch, one whose batch held none, one whose batch question is answered, and one that holds an open question that parks it. */
const RECORDS = {
  batchOpen: readDecisionRecord(withBatchQuestion("", ROUTE)),
  noBatch: readDecisionRecord(withNoBatch("", "The person chose the route in the form.")),
  batchAnswered: readDecisionRecord(withAnswer(withBatchQuestion("", ROUTE), 1, "Whole Owl Chain")),
  parked: readDecisionRecord(withQuestion("", PARK)),
  batchAnsweredParked: readDecisionRecord(withQuestion(withAnswer(withBatchQuestion("", ROUTE), 1, "Whole Owl Chain"), PARK)),
};
/** Every read a start that is taken asks for, in the order it asks for each, with the work item's directory standing and a record in it. */
const TAKEN = ["workItem", "running", "paneAgentWorks", "works", "stands", "whyNoCommit", "earlierRecords", "root", "broadGate", "directories", "uncommitted", "looseRecord", "baseReads", "recordedBase", "chainBase", "whyNoBase", "whyTookUnmerged", "newCommits", "overCommitted", "record"];
/** The reads of `TAKEN` up to and with the one named. */
const until = (last: string): string[] => TAKEN.slice(0, TAKEN.indexOf(last) + 1);

type Given = {
  held?: null;
  item?: Partial<RefusedItem>;
  running?: boolean;
  agent?: boolean;
  works?: boolean;
  directories?: string[];
  stands?: Stands | null;
  whyNoCommit?: NoCommit | null;
  earlier?: string | null;
  root?: string | null;
  broadGate?: string | null | undefined;
  uncommitted?: string[];
  over?: string | null;
  recorded?: string | null;
  base?: ChainBase;
  whyNoBase?: string | null;
  took?: string | null;
  ahead?: number | null;
  features?: ("role-tools" | "permission-requests")[];
  record?: Pick<DecisionRecord, "noBatch" | "questions" | "stageQuestions" | "decisions" | "steps"> | null | Error;
  phaseOpen?: boolean;
  batchHeld?: string | null;
  overCommitted?: string | null;
};

/** What a start's refusal reads, as the subject would read it, with each read it asks for noted in `read` by its name, and the values each was handed in `handed`. */
const startReads = (read: string[], given: Given = {}, handed: Record<string, unknown[]> = {}): StartReads<RefusedHeld> => {
  const note = <T>(name: string, value: T, ...args: unknown[]): T => {
    read.push(name);
    handed[name] = args;
    return value;
  };
  return {
    workItem: (id) => note("workItem", given.held === null ? undefined : { item: { ...ITEM, ...given.item }, repository: { folder: REPO } }, id),
    running: (id) => note("running", given.running ?? false, id),
    paneAgentWorks: (id) => note("paneAgentWorks", given.agent ?? false, id),
    works: (id) => note("works", given.works ?? false, id),
    directories: (worktree, branch) => note("directories", given.directories ?? [DIRECTORY], worktree, branch),
    stands: (worktree, base) => Promise.resolve(note("stands", given.stands === undefined ? STANDS : given.stands, worktree, base)),
    whyNoCommit: (worktree, branch, stands) => Promise.resolve(note("whyNoCommit", given.whyNoCommit ?? null, worktree, branch, stands)),
    earlierRecords: (worktree, branch) => note("earlierRecords", given.earlier ?? null, worktree, branch),
    root: (worktree) => note("root", given.root === undefined ? "agentory" : given.root, worktree),
    broadGate: (worktree) => note("broadGate", "broadGate" in given ? given.broadGate : "true", worktree),
    uncommitted: (worktree) => Promise.resolve(note("uncommitted", given.uncommitted ?? [], worktree)),
    insideSays: (_worktree, path) => Promise.resolve(path.startsWith("sub/") ? ` Inside, at ${path}.` : ""),
    head: (worktree) => Promise.resolve(note("head", "c".repeat(40), worktree)),
    looseRecord: (held, directory, head, paths) => Promise.resolve(note("looseRecord", given.over ?? null, held, directory, head, paths)),
    baseReads: (held, stands) => note("baseReads", BASE_READS, held, stands),
    recordedBase: (worktree, directory, head) => Promise.resolve(note("recordedBase", given.recorded ?? null, worktree, directory, head)),
    chainBase: (held, directory, head, reads) => Promise.resolve(note("chainBase", given.base ?? BASE, held, directory, head, reads)),
    whyNoBase: (reads, head, base, how) => Promise.resolve(note("whyNoBase", given.whyNoBase ?? null, reads, head, base, how)),
    whyTookUnmerged: (worktree, head, base, own) => Promise.resolve(note("whyTookUnmerged", given.took ?? null, worktree, head, base, own)),
    newCommits: (repo, branch, commit) => Promise.resolve(note("newCommits", given.ahead === undefined ? 1 : given.ahead, repo, branch, commit)),
    adapter: { name: "fake", features: given.features ?? ["role-tools", "permission-requests"] },
    record: (directory) => {
      const record = note("record", given.record === undefined ? null : given.record, directory);
      if (record instanceof Error) throw record;
      return record;
    },
    phaseOpen: (directory, phase) => note("phaseOpen", given.phaseOpen ?? true, directory, phase),
    batchHeld: (id) => note("batchHeld", given.batchHeld ?? null, id),
    overCommitted: (held) => Promise.resolve(note("overCommitted", given.overCommitted ?? null, held)),
  };
};

/** What refuses a start: a sentence, or a wait with its sentence, or null where nothing does. */
type Refused = string | StartWait | null;

/** The refusal given with the sentence of one that is no wait in its place, whose `ends` a case of its own reads. */
const said = (refused: Awaited<ReturnType<typeof whyNoStart>>): Refused => (refused !== null && "ends" in refused ? refused.says : refused);

/** The refusal of a start with what is given, and the reads it took. */
const refusal = async (given: Given = {}): Promise<[Refused, string[]]> => {
  const read: string[] = [];
  return [said(await whyNoStart(ID, startReads(read, given))), read];
};

describe("what ends a refusal of a chain's start, which the refusal carries as a value (#2016)", () => {
  const direct = { route: { route: "direct" as const } };
  it.each<[string, RefusalEnds, Given]>([
    ["a chain that runs", "itself", { running: true }],
    ["an agent of a pane's session at work", "itself", { agent: true }],
    ["a session at work", "itself", { works: true }],
    ["a pull request that merged", "itself", { item: { pullRequest: { number: 7, state: "merged" } } }],
    ["the direct route with no directory", "person", { item: direct, directories: [] }],
    ["no branch", "person", { item: { branch: null } }],
    ["what stands under way in the worktree, or another branch checked out there", "person", { whyNoCommit: { why: "a rebase is under way in the worktree" } }],
    ["git that did not say what is under way", "read", { whyNoCommit: { why: "fatal: the disk is gone", unread: true } }],
    ["records in the earlier form", "person", { earlier: "The records stand in seal/." }],
    ["no records root", "person", { root: null }],
    ["no command of the broad gate", "person", { broadGate: "" }],
    ["two directories of the work item", "person", { directories: [join(WORKTREE, "one"), join(WORKTREE, "two")] }],
    ["a change no commit holds", "person", { uncommitted: ["feature.txt"] }],
    ["a record no commit holds", "person", { over: "No commit holds the record." }],
    ["a branch that left its base", "person", { whyNoBase: "The branch no longer holds its base." }],
    ["a commit of another work item", "person", { took: "The branch took a commit." }],
    ["no base commit", "person", { base: { ...BASE, commit: null } }],
    ["commits git could not count", "read", { ahead: null }],
    ["no commit after the base", "person", { ahead: 0 }],
    ["an adapter that cannot launch a role", "person", { features: [] }],
  ])("%s", async (_, ends, given) => {
    const refused = await whyNoStart(ID, startReads([], given));
    expect(refused).toMatchObject({ ends });
    expect(refusalEnds(new StartRefused(refused as StartRefused["refusal"]))).toBe(ends);
  });

  it("is a wait's own answers and a run's own end for the two that carry none, and a read that failed for any other error a start throws", () => {
    expect([new StartWaits({ waits: "questions", says: BATCH_WAITS }), new ChainRuns("It runs."), new Error("EACCES"), "text"].map(refusalEnds)).toEqual(["itself", "itself", "read", "read"]);
  });
});

describe("why a work item's chain cannot start", () => {
  it("takes a start with each read once, in the order of its checks, and hands each read what the reads before it gave", async () => {
    const read: string[] = [];
    const handed: Record<string, unknown[]> = {};
    expect(await whyNoStart(ID, startReads(read, { recorded: "main", uncommitted: ["agentory/threads/1795388700-started/notes.md"] }, handed))).toBeNull();
    expect(read).toEqual(TAKEN);
    const held = { item: ITEM, repository: { folder: REPO } };
    expect(handed).toEqual({
      workItem: [ID],
      running: [ID],
      paneAgentWorks: [ID],
      works: [ID],
      stands: [WORKTREE, "main"],
      whyNoCommit: [WORKTREE, BRANCH, STANDS],
      earlierRecords: [WORKTREE, BRANCH],
      root: [WORKTREE],
      broadGate: [WORKTREE],
      directories: [WORKTREE, BRANCH],
      uncommitted: [WORKTREE],
      looseRecord: [held, DIRECTORY, HEAD, ["agentory/threads/1795388700-started/notes.md"]],
      baseReads: [held, STANDS],
      recordedBase: [WORKTREE, DIRECTORY, HEAD],
      chainBase: [held, DIRECTORY, HEAD, BASE_READS],
      whyNoBase: [BASE_READS, HEAD, BASE, BASE_RECORDED],
      whyTookUnmerged: [WORKTREE, HEAD, BASE, "1795388700-started"],
      newCommits: [REPO, BRANCH, BASE_COMMIT],
      overCommitted: [held],
      record: [DIRECTORY],
    });
  });

  it("refuses a work item the daemon does not keep, one whose chain runs, one where an agent of a pane's session has not ended and one a session works in, each before any later read", async () => {
    expect(await refusal({ held: null })).toEqual(["no work item 7", ["workItem"]]);
    expect(await refusal({ running: true })).toEqual(["The chain of work item 7 is already running.", until("running")]);
    const agentWorks = "An agent that the session in a pane of work item 7 started still works, and a round reads a tree nothing is changing. The work item's chain can start once that agent has ended. Closing the pane ends the agent.";
    // The agent's sentence stands over the session's, since the agent's own tool calls set the pane to working too, and the session's end is not what the start waits for.
    for (const works of [false, true]) expect(await refusal({ agent: true, works })).toEqual([agentWorks, until("paneAgentWorks")]);
    expect(await refusal({ works: true })).toEqual(["A session of work item 7 is working, and a round reads a tree nothing is changing. Its chain can start once the session has finished.", until("works")]);
  });

  it("refuses a work item whose pull request merged before it reads its route, its records or git, and takes one whose pull request is open or closed (#1842)", async () => {
    const at = (state: string) => ({ item: { pullRequest: { number: 7, state }, route: { route: "direct" as const } }, directories: [] });
    expect(await refusal(at("merged"))).toEqual(["The work item's pull request #7 merged, so no step of its route is left to run.", until("works")]);
    for (const state of ["open", "closed"]) expect((await refusal({ item: { pullRequest: { number: 7, state } } }))[0], state).toBeNull();
  });

  it("refuses the direct route where no directory names the branch, before the branch and git, and passes over it where one does; reads the directories there only on that route", async () => {
    const direct = { route: { route: "direct" as const } };
    expect(await refusal({ item: direct, directories: [] })).toEqual([DIRECT_NO_CHAIN, [...until("works"), "directories"]]);
    // With no branch the direct route is still the first reason.
    expect(await refusal({ item: { ...direct, branch: null }, directories: [] })).toEqual([DIRECT_NO_CHAIN, [...until("works"), "directories"]]);
    expect(await refusal({ item: direct })).toEqual([null, [...until("works"), "directories", ...TAKEN.slice(4)]]);
    // Another route reads no directory before the records' checks.
    expect(await refusal({ item: { route: { route: "whole" } }, directories: [] })).toEqual([null, TAKEN.filter((name) => !["looseRecord", "recordedBase", "record"].includes(name))]);
  });

  it("refuses a work item with no branch yet before it reads git", async () => {
    expect(await refusal({ item: { branch: null } })).toEqual([NO_BRANCH_FOR_CHAIN, until("works")]);
  });

  it("reads where the worktree stands with the stored base branch, or with none, and wraps each reason the worktree cannot take a commit, before it reads the records", async () => {
    for (const why of ["the worktree is not on the branch owlery/started", "a merge is under way in the worktree"]) {
      expect(await refusal({ whyNoCommit: { why } })).toEqual([`Owlery cannot commit a record in the worktree now: ${why}.`, until("whyNoCommit")]);
    }
    const read: string[] = [];
    const handed: Record<string, unknown[]> = {};
    await whyNoStart(ID, startReads(read, { item: { baseBranch: null }, stands: null }, handed));
    expect([handed.stands, handed.whyNoCommit]).toEqual([[WORKTREE, undefined], [WORKTREE, BRANCH, null]]);
  });

  it("refuses records in the earlier form before it reads the records root, a worktree with no records root before the broad gate's key, and a key that holds no command, naming the root", async () => {
    const earlier = "The worktree's work records stand in seal/, in the form the AgenticSeal plugin wrote.";
    expect(await refusal({ earlier, root: null })).toEqual([earlier, until("earlierRecords")]);
    expect(await refusal({ root: null })).toEqual(["The worktree holds no place for work records, so a round's record has nowhere to stand. Set up the records in the repository, and bring them onto this branch.", until("root")]);
    for (const broadGate of [null, undefined, "", " \t"]) {
      expect(await refusal({ root: "records", broadGate }), JSON.stringify(broadGate)).toEqual(['records/config.json of the worktree names no command under "Broad gate", so no broad gate can run on this branch and no inspection can be given. Name the repository\'s check there, and commit it.', until("broadGate")]);
    }
    expect((await refusal({ broadGate: " true " }))[0]).toBeNull();
  });

  it("refuses two directories that name the branch, naming both from the worktree's top, before it reads git's status", async () => {
    const directories = [join(WORKTREE, "agentory/threads/1-one"), join(WORKTREE, "agentory/threads/2-two")];
    expect(await refusal({ directories })).toEqual([`Two directories of the worktree's records name the branch ${BRANCH}: agentory/threads/1-one and agentory/threads/2-two. Owlery cannot tell which is the work item's.`, until("directories")]);
  });

  it("refuses a change no commit holds outside the work item's directory, and anywhere where it has none, naming the first and how many more, with what a path inside a submodule adds, and takes one inside it", async () => {
    const says = (at: string): string => `The worktree holds a change no commit holds, at ${at}. A round reads a committed tree: commit the change or remove it first.`;
    expect(await refusal({ uncommitted: ["feature.txt"] })).toEqual([says("feature.txt"), until("uncommitted")]);
    expect((await refusal({ uncommitted: ["feature.txt", "notes.txt", "more.txt"] }))[0]).toBe(says("feature.txt and 2 more"));
    expect((await refusal({ uncommitted: ["agentory/threads/1795388700-started/notes.md"] }))[0]).toBeNull();
    expect((await refusal({ uncommitted: ["sub/a.txt", "notes.txt"] }))[0]).toBe(`${says("sub/a.txt and 1 more")} Inside, at sub/a.txt.`);
    // A folder whose name only begins with the directory's is outside it.
    expect((await refusal({ uncommitted: ["agentory/threads/1795388700-started-other/notes.md", "agentory/threads/1795388700-started/notes.md"] }))[0]).toBe(says("agentory/threads/1795388700-started-other/notes.md"));
    // With no directory of the work item yet, a file under the records root is outside it too.
    expect((await refusal({ directories: [], uncommitted: ["agentory/threads/1795388700-started/notes.md"] }))[0]).toBe(says("agentory/threads/1795388700-started/notes.md"));
  });

  it("refuses a loose record of the work item with the sentence it is given, after a change outside its directory and before it reads the base, whatever stage came last, and asks for none where the work item has no directory (L1, L3 of #2054)", async () => {
    const over = "No commit holds the record inspection.md as the worktree has it.";
    expect(await refusal({ over })).toEqual([over, until("looseRecord")]);
    expect((await refusal({ over, uncommitted: ["feature.txt"] }))[1]).toEqual(until("uncommitted"));
    // A build's draft lets the start go on over files outside the directory, and not over a record.
    expect((await refusal({ over, uncommitted: ["feature.txt"], item: { chain: { stages: [{ kind: "build", state: "failed", round: 1, failure: "the session failed" }] } } }))[0]).toBe(over);
    expect((await refusal({ over, directories: [] }))[0]).toBeNull();
  });

  it("takes a change no commit holds where the newest stage left a draft: a build that did not finish, a ruling during the build and a fix pass the daemon's end cut; and refuses it after a finished build, a later ruling and a fix pass that failed otherwise", async () => {
    const stage = (kind: ChainStage["kind"], state: ChainStage["state"], round: number, failure: string | null = null) => ({ kind, state, round, failure });
    const after = async (...stages: ReturnType<typeof stage>[]): Promise<Refused> => (await refusal({ item: { chain: { stages } }, uncommitted: ["feature.txt"] }))[0];
    const refused = "The worktree holds a change no commit holds, at feature.txt. A round reads a committed tree: commit the change or remove it first.";
    expect(await after(stage("build", "failed", 1, "the session failed"))).toBeNull();
    expect(await after(stage("build", "working", 2))).toBeNull();
    expect(await after(stage("ruling", "finished", 0))).toBeNull();
    expect(await after(stage("round", "finished", 1), stage("fix-pass", "failed", 1, DAEMON_ENDED))).toBeNull();
    // The clause that names a copy of what was written in a merge leaves its files a draft (#1875's H2).
    expect(await after(stage("fix-pass", "failed", 1, `${DAEMON_ENDED}; Owlery took back its merge of origin/main and keeps for the person a copy of what was written in it, at \`f\`, in \`/run/taken-back/7/1\``))).toBeNull();
    expect(await after(stage("fix-pass", "failed", 1, "the session failed; Owlery took back its merge of origin/main and keeps for the person a copy of what was written in it, at `f`, in `/run/taken-back/7/1`"))).toBe(refused);
    // Only the newest stage is read.
    expect(await after(stage("build", "failed", 1, "the session failed"), stage("build", "finished", 1))).toBe(refused);
    expect(await after(stage("ruling", "finished", 1))).toBe(refused);
    expect(await after(stage("fix-pass", "failed", 1, "the session failed"))).toBe(refused);
    expect(await after()).toBe(refused);
  });

  it("takes a change no commit holds after a finished build that left its phase open and a question of it with no ruling, and refuses it, as a person's own, where that build closed its phase, where its question has its ruling, the orchestrator's or the person's answer at a settle (#2023), where another stage asked, after a round that asked and where the work item has no directory (#1969)", async () => {
    const question = (stage: "build" | "round", number: number): string => withStageQuestion("", { asks: "Which store holds the drafts?", grounds: "The frame names none.", by: stage === "round" ? "proofer" : "crafter", at: { stage, number }, options: [], default: null });
    const after = async (text: string, given: Given = {}, newest: { kind: ChainStage["kind"]; round: number } = { kind: "build", round: 1 }): Promise<Refused> => (await refusal({ item: { chain: { stages: [{ ...newest, state: "finished", failure: null }] } }, uncommitted: ["feature.txt"], record: readDecisionRecord(text), ...given }))[0];
    const refused = "The worktree holds a change no commit holds, at feature.txt. A round reads a committed tree: commit the change or remove it first.";
    expect(await after(question("build", 1))).toBeNull();
    // The record of a phase is committed over a clean tree, so what stands after it is no draft of the build.
    expect(await after(question("build", 1), { phaseOpen: false })).toBe(refused);
    expect(await after(withDecision(question("build", 1), { kind: "chosen", decided: "The kept file.", grounds: stageRulingGrounds(1, "It is there."), by: "orchestrator" }))).toBe(refused);
    expect(await after(withAnsweredQuestion(question("build", 1), { asks: "Which store holds the drafts?", grounds: stageRulingGrounds(1, "The person answered it at a settle.") }, "The kept file."))).toBe(refused);
    expect(await after(question("build", 2))).toBe(refused);
    expect(await after(question("round", 1), {}, { kind: "round", round: 1 })).toBe(refused);
    expect(await after(question("round", 1))).toBe(refused);
    expect(await after("", { record: null })).toBe(refused);
    expect(await after(question("build", 1), { directories: [] })).toBe(refused);
  });

  it("takes a change no commit holds after a fix pass that ended at the usage limit, whose draft the next fix pass is given, and refuses it after a round that ended there, whose session writes nothing outside the work item's directory (#74, Scope item 4)", async () => {
    const limited = (kind: ChainStage["kind"]) => ({ kind, state: "failed" as const, round: 1, failure: "the usage limit of System default was reached, and it resets at 14:30", reached: "usage" as const });
    const after = async (stage: ReturnType<typeof limited>): Promise<Refused> => (await refusal({ item: { chain: { stages: [stage] } }, uncommitted: ["feature.txt"] }))[0];
    expect(await after(limited("fix-pass"))).toBeNull();
    expect(await after(limited("round"))).toBe("The worktree holds a change no commit holds, at feature.txt. A round reads a committed tree: commit the change or remove it first.");
  });

  it("takes the head from where the worktree stands, and reads it on its own only where that read gave nothing", async () => {
    const read: string[] = [];
    const handed: Record<string, unknown[]> = {};
    expect(await whyNoStart(ID, startReads(read, { stands: null }, handed))).toBeNull();
    expect(read).toEqual(["workItem", "running", "paneAgentWorks", "works", "stands", "whyNoCommit", "earlierRecords", "root", "broadGate", "directories", "uncommitted", "head", "looseRecord", "baseReads", "recordedBase", "chainBase", "whyNoBase", "whyTookUnmerged", "newCommits", "overCommitted", "record"]);
    expect([handed.baseReads?.[1], handed.recordedBase?.[2], handed.whyNoBase?.[1]]).toEqual([null, "c".repeat(40), "c".repeat(40)]);
  });

  it("refuses a branch that left its base with the reason that names the pane's `--base` where round 1's record names none, and the record's base where it names one, before it reads another work item's commits", async () => {
    const left = "The branch no longer holds bbbbbbb, the commit its chain reads it against, so a round has no base to read the branch against.";
    const handed: Record<string, unknown[]> = {};
    const read: string[] = [];
    expect(said(await whyNoStart(ID, startReads(read, { whyNoBase: left }, handed)))).toBe(left);
    expect([read, handed.whyNoBase?.[3]]).toEqual([until("whyNoBase"), BASE_NAMED_IN_A_PANE]);
    // With no directory, no record of round 1 is read, and the chain's base is read with none.
    const bare: string[] = [];
    const without: Record<string, unknown[]> = {};
    expect(said(await whyNoStart(ID, startReads(bare, { directories: [], whyNoBase: left }, without)))).toBe(left);
    expect([bare.includes("recordedBase"), without.chainBase?.[1], without.whyNoBase?.[3]]).toEqual([false, null, BASE_NAMED_IN_A_PANE]);
    const took = "The branch took a commit of another work item.";
    expect(await refusal({ took })).toEqual([took, until("whyTookUnmerged")]);
    const tookBare: Record<string, unknown[]> = {};
    await whyNoStart(ID, startReads([], { directories: [] }, tookBare));
    expect(tookBare.whyTookUnmerged?.[3]).toBeNull();
  });

  it("refuses a chain with no base commit before it counts, a count git could not give, and a branch with no commit after its base, before it reads the adapter", async () => {
    expect(await refusal({ base: { ...BASE, commit: null } })).toEqual(["The work item records no commit its branch was cut at, so a round has no base to read the branch against.", until("whyTookUnmerged")]);
    expect(await refusal({ ahead: null })).toEqual(["Git could not count the commits the branch holds after its base.", until("newCommits")]);
    expect(await refusal({ ahead: 0, features: [] })).toEqual(["The branch holds no commit after its base, so a round has nothing to read.", until("newCommits")]);
  });

  it("refuses an adapter that does not declare both features of a role, naming each it lacks, before it reads the record", async () => {
    expect(await refusal({ features: ["role-tools"] })).toEqual(["the fake adapter cannot launch a role: it does not declare permission-requests", until("newCommits")]);
    expect((await refusal({ features: [] }))[0]).toBe("the fake adapter cannot launch a role: it does not declare role-tools and permission-requests");
  });

  it("refuses a record that holds an open question of its batch before it reads the request, the request's hold where the record holds its batch, and an open question that parks it; reads the request only for a record that holds its batch", async () => {
    const held = "The work item waits for its request's answers: Asked.";
    expect(await refusal({ record: RECORDS.batchOpen, batchHeld: held })).toEqual([{ waits: "questions", says: BATCH_WAITS }, TAKEN]);
    expect(await refusal({ record: RECORDS.noBatch, batchHeld: held })).toEqual([{ waits: "request", says: held }, [...TAKEN, "batchHeld"]]);
    expect(await refusal({ record: RECORDS.batchAnswered, batchHeld: held })).toEqual([{ waits: "request", says: held }, [...TAKEN, "batchHeld"]]);
    expect(await refusal({ record: RECORDS.batchAnswered })).toEqual([null, [...TAKEN, "batchHeld"]]);
    expect(await refusal({ record: RECORDS.batchAnsweredParked })).toEqual([{ waits: "questions", says: "The work item waits for the answers to its open questions. Answer them first." }, [...TAKEN, "batchHeld"]]);
    // A record that holds no batch yet waits for no request, though a question parks it.
    expect(await refusal({ record: RECORDS.parked, batchHeld: held })).toEqual([{ waits: "questions", says: "The work item waits for the answers to its open questions. Answer them first." }, TAKEN]);
  });

  it("takes a start that has the records to look at first, over each wait on a question and with no read of the record, since no answer is taken before that start (#2037)", async () => {
    const left: Given = { item: { chain: { stages: [{ kind: "fix-pass", round: 1, state: "failed", failure: "the worktree was elsewhere", recordsLeft: true }] } } };
    for (const record of [RECORDS.batchOpen, RECORDS.parked, new Error("decisions.md is a link")]) {
      expect(await refusal({ ...left, record })).toEqual([null, until("newCommits")]);
      expect(await refusal({ overCommitted: "decisions.md stands as the session committed it", record })).toEqual([null, until("overCommitted")]);
    }
  });

  it("reads no record where the work item has no directory, and throws the reader's reason where the record stands and cannot be read", async () => {
    expect(await refusal({ directories: [], record: RECORDS.batchOpen })).toEqual([null, TAKEN.filter((name) => !["looseRecord", "recordedBase", "record"].includes(name))]);
    await expect(refusal({ record: new Error("decisions.md is a link, and Owlery reads it only as a file of its own") })).rejects.toThrow("decisions.md is a link");
  });
});

describe("what a press of the control that starts the chain starts", () => {
  /** What a press reads, with each read noted in `read`. */
  const pressReads = (read: string[], offer: Offered, directories: string[] = [DIRECTORY], paneStage: object | null = null): PressReads<RefusedHeld> => ({
    offer: () => (read.push("offer"), offer),
    directories: (worktree, branch) => (read.push(`directories ${worktree} ${String(branch)}`), directories),
    paneStage: () => paneStage,
  });
  const held = (route: "direct" | "whole" | null): RefusedHeld => ({ item: { ...ITEM, route: route === null ? null : { route } }, repository: { folder: REPO } });

  it("refuses with the offer's sentence where the work item offers nothing, before it reads a directory", () => {
    const read: string[] = [];
    const refused = { refused: "The work item's inspection is cleared at its branch's head, so there is nothing to inspect again." };
    expect(pressOffered(held("direct"), pressReads(read, refused, []))).toEqual(refused);
    expect(read).toEqual(["offer"]);
  });

  it("refuses the direct route where no directory names the branch, naming Route…, and takes it where one does; reads the directories only on that route", () => {
    const read: string[] = [];
    expect(pressOffered(held("direct"), pressReads(read, { offers: "first" }, []))).toEqual({ refused: DIRECT_NO_INSPECTION });
    expect(DIRECT_NO_INSPECTION).toContain('"Route…"');
    expect(pressOffered(held("direct"), pressReads(read, { offers: "first" }))).toEqual({ offers: "first" });
    expect(read).toEqual(["offer", `directories ${WORKTREE} ${BRANCH}`, "offer", `directories ${WORKTREE} ${BRANCH}`]);
    const other: string[] = [];
    expect(pressOffered(held("whole"), pressReads(other, { offers: "new" }, []))).toEqual({ offers: "new" });
    expect(pressOffered(held(null), pressReads(other, { offers: "new" }, []))).toEqual({ offers: "new" });
    expect(other).toEqual(["offer", "offer"]);
  });

  it("refuses each start of the chain while a pane's session runs a stage of the work item's chain, so no second chain runs beside it, and says what to do where the session left the stage (#927)", () => {
    expect(PANE_STAGE_RUNS).toBe("A pane of the work item runs a stage of the chain, so Owlery starts no second chain beside it. Press again once that stage has ended. If the pane's session left the stage, close the pane first.");
    for (const offers of ["new", "first", "chain"] as const) expect(pressOffered(held("whole"), pressReads([], { offers }, [], { kind: "round" })), offers).toEqual({ refused: PANE_STAGE_RUNS });
  });
});
