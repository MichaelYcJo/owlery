// layer: process
// What a stage left that the daemon's end cut, told in the work item's record
// (`src/daemon/cut-stage-files.ts`, #2031): what the chain says of the stage,
// the decisions the reads owe and their sentences, and the act over a
// repository and the acts of a daemon the case gives, for the chain's run, for
// a merge and once the work merged: what is told, what keeps it back with nothing written, and
// that two askers and a daemon that ended half way leave it told once. The
// chain that tells it stands in `chain-cut-files.test.ts`, the merges in
// `cut-files-merge.test.ts`, and what differs between two reads in
// `run-files.test.ts` and `env-files.test.ts`.
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UNRULED_SUBJECT } from "../src/daemon/chain/record-names";
import { reversalsSaid, withReversalsAnswered } from "../src/daemon/chain/reversal-answers";
import { routingText } from "../src/daemon/chain/routing";
import { ChainStop, ENV_HEAVY, stageDiffers } from "../src/daemon/chain/says";
import { DAEMON_ENDED } from "../src/daemon/chain/store";
import { CUT_ENV_GROUNDS, CUT_RUN_GROUNDS, CUT_UNREAD_GROUNDS, type CutReads, type CutSaid, CutStageFilesSubject, type CutStageFilesUses, MERGES, OPENS, REWRITES, cutDecisions, cutSaid, unrecorded, untold } from "../src/daemon/cut-stage-files";
import { WordSubject } from "../src/daemon/daemon-word";
import { addedBlocks, readDecisionRecord, withApplied, withDecision, withAnswer, withNoBatch, withQuestion, withReversal, withReversedAgain, withStageQuestion, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { envAround } from "../src/daemon/env-files";
import type { Held } from "../src/daemon/repositories";
import { UNSIGNED_DECIDED } from "../src/daemon/role-signing";
import { noMergeSays } from "../src/daemon/planted-gitlinks";
import { keepsStood, standsBefore } from "../src/daemon/planted-gitlinks-kept";
import { RUN_HEAVY, readRunFiles } from "../src/daemon/run-files";
import { type KeptReads, dropRunFiles, keepRunFiles, keptRunFiles } from "../src/daemon/run-files-kept";
import { RECORDS_LEFT_WAITS } from "../src/daemon/session-left";
import { type KeptCommit, dropKeptCommit, readKept, writeKept } from "../src/daemon/stage-commit-kept";
import { FAILED_STAGE_SUBJECT } from "../src/daemon/stage-outcome";
import { withUnruledSteps } from "../src/daemon/unruled-questions";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import { MARKER } from "../src/shared/protocol-repository";
import { DIRECTORY, NAME, TODAY, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { ready } from "./planted-repositories";
import { git, temporaryRepository } from "./repositories";
import { STATE_MS } from "./waits";
import { commitsUnsigned, inheritsNoSigning, signs } from "./signed-repositories";
import { standIn } from "./stand-ins";

inheritsNoSigning();

const removes: (() => void)[] = [];
afterEach(() => {
  vi.restoreAllMocks();
  removes.splice(0).reverse().forEach((remove) => remove());
});

const DECISIONS = `${DIRECTORY}/decisions.md`;
const CUT = { kind: "build", round: 1, state: "failed", failure: DAEMON_ENDED, startedAt: 5, endedAt: null, headlessId: null, refusals: 0, gate: null, runFiles: [".mcp.json"] } as ChainStage;
const of = (stage: Partial<ChainStage>): { stages: ChainStage[] } => ({ stages: [CUT, { ...CUT, ...stage }] });
const SAID: CutSaid = { stage: "The build of phase 1", allowed: [".mcp.json"] };
const NONE: CutReads = { files: null, env: null };
const READ = { is: "read", files: { head: "a", merging: null, files: new Map(), staged: new Map() }, env: { head: "a", hashes: new Map() } } as unknown as KeptReads;
const says = (kept: KeptReads, said: CutSaid, reads: CutReads): string[] => cutDecisions(kept, said, reads).map(({ decided }) => decided);

describe("what a cut stage's chain and the reads owe (#2031)", () => {
  it("names the stage where the chain's newest is one the daemon's end cut and a read was kept before, and the files it was allowed to write, and neither of a stage at work", () => {
    expect(cutSaid(of({}))).toEqual(SAID);
    expect(cutSaid(of({ kind: "fix-pass", round: 2, runFiles: undefined }))).toEqual({ stage: "The fix pass of round 2", allowed: [] });
    expect([of({ kind: "round" }), of({ failure: "the session failed" }), of({ endedAt: 6 })].map((chain) => cutSaid(chain).stage)).toEqual([null, null, null]);
    expect([cutSaid(of({ state: "working" })), cutSaid({ stages: [] }), cutSaid(null)]).toEqual([{ stage: null, allowed: [] }, { stage: null, allowed: [] }, { stage: null, allowed: [] }]);
  });

  it("names each file that differs in the decision of its kind, heavy as after a stage that ended, with the cut stage and no writer, and none where nothing differs (T4, T5, H2)", () => {
    const reads: CutReads = { files: { edits: [{ path: ".mcp.json", is: "changed", carried: "commit" }, { path: ".vscode/a", is: "made", carried: "ignored" }] }, env: { edits: [{ path: ".env", is: "made", carried: "commit" }, { path: "api/.env", is: "removed", carried: "none" }] } };
    expect(cutDecisions(READ, SAID, reads)).toEqual([
      { kind: "local", decided: "What differs since Owlery read the worktree before the build of phase 1, which the daemon's end cut: `.mcp.json` changed and `.vscode/a` made; the commits made since then change `.mcp.json`; git ignores `.vscode/a`, so no commit carries it.", grounds: CUT_RUN_GROUNDS, heavy: RUN_HEAVY, by: "owlery" },
      { kind: "local", decided: "What differs since Owlery read the worktree before the build of phase 1, which the daemon's end cut: `.env` made and `api/.env` removed; a commit of the branch carries `.env`, and Owlery sends no such file; no commit carries `api/.env`.", grounds: CUT_ENV_GROUNDS, heavy: ENV_HEAVY, by: "owlery" },
    ]);
    for (const grounds of [CUT_RUN_GROUNDS, CUT_ENV_GROUNDS]) expect([grounds.includes("again after the daemon's end"), grounds.endsWith("The reads do not say who wrote a file: the stage, the person or another program.")]).toEqual([true, true]);
    expect(says(READ, { stage: null, allowed: [] }, { files: { edits: [{ path: ".mcp.json", is: "made", carried: "none" }] }, env: null })).toEqual(["What differs since Owlery read the worktree before a stage that the daemon's end cut: `.mcp.json` made; no commit made since then changes it."]);
    expect(says(READ, SAID, { files: { edits: [] }, env: { edits: [] } })).toEqual([]);
  });

  it("says that the files were not read, and names those the stage was allowed to write, where nothing kept reads or a read failed, and nothing where nothing is kept and no file was named (T6)", () => {
    const both = "Owlery did not read what became of the files that another program runs and of the `.env` files since before the build of phase 1, which the daemon's end cut:";
    expect(cutDecisions({ is: "unread" }, SAID, NONE)).toEqual([{ kind: "local", decided: `${both} the read of them it kept from before the stage does not read; that stage was allowed to write \`.mcp.json\`.`, grounds: CUT_UNREAD_GROUNDS, heavy: RUN_HEAVY, by: "owlery" }]);
    expect(says({ is: "none" }, SAID, NONE)).toEqual([`${both} it kept no read of them from before the stage; that stage was allowed to write \`.mcp.json\`.`]);
    expect(says({ is: "none" }, { stage: "The build of phase 1", allowed: [] }, NONE)).toEqual([]);
    const cut = "since before the build of phase 1, which the daemon's end cut:";
    expect(cutDecisions(READ, SAID, { files: null, env: { edits: [{ path: ".env", is: "made", carried: "none" }] } }).map(({ decided, heavy }) => [decided, heavy])).toEqual([
      [`Owlery did not read what became of the files that another program runs ${cut} its read of them before the stage failed; that stage was allowed to write \`.mcp.json\`.`, RUN_HEAVY],
      ["What differs since Owlery read the worktree before the build of phase 1, which the daemon's end cut: `.env` made; no commit carries it.", ENV_HEAVY],
    ]);
    expect(cutDecisions(READ, { ...SAID, allowed: [] }, { files: { unread: "after", why: "fatal: bad index." }, env: { unread: "fatal: bad index." } }).map(({ decided, heavy }) => [decided, heavy])).toEqual([
      [`Owlery did not read what became of the files that another program runs ${cut} its read of them after the daemon's end failed: fatal: bad index.`, RUN_HEAVY],
      [`Owlery did not read what became of the \`.env\` files ${cut} its read of them after the daemon's end failed: fatal: bad index.`, ENV_HEAVY],
    ]);
  });

  it("holds told what the record says in the same words by Owlery, and nothing another wrote (T11)", () => {
    const [told] = cutDecisions({ is: "unread" }, SAID, NONE);
    expect(untold(withDecision("", told!), [told!])).toEqual([]);
    expect(untold(withDecision("", { ...told!, by: "orchestrator" }), [told!])).toEqual([told]);
    expect(untold(withDecision("", { ...told!, decided: "Another." }), [told!])).toEqual([told]);
    // Those the record held before the session tell nothing of this run of the stage, but the decision on unsigned commits comes once.
    expect(untold(withDecision("", told!), [told!], [], [1])).toEqual([told]);
    const unsigned = { ...told!, decided: UNSIGNED_DECIDED };
    expect(untold(withDecision("", unsigned), [unsigned], [], [1])).toEqual([]);
    // The words of a stage's own end, which a daemon that ended before their commit left.
    const reads: CutReads = { files: { edits: [{ path: ".mcp.json", is: "made", carried: "none" }] }, env: { edits: [{ path: ".env", is: "made", carried: "none" }] } };
    const [cut, ended] = [cutDecisions(READ, SAID, reads), cutDecisions(READ, SAID, reads, stageDiffers("The build of phase 1"))];
    expect(ended[0]?.decided).toBe("The build of phase 1 ended with `.mcp.json` made since Owlery read the worktree before it; no commit made since then changes it.");
    expect([untold(withDecision("", ended[0]!), cut, ended), untold(withDecision("", ended[1]!), cut, ended)]).toEqual([[cut[1]], [cut[0]]]);
  });
});

/** A work item whose build was cut after the daemon kept its reads and `wrote` then changed the worktree, with git ignoring `.env`, and the subject over the acts of a daemon whose state the case sets. */
async function cut(wrote: (repo: string) => void = (repo) => write(repo, ".mcp.json", "{}\n")) {
  const { repo, remove } = temporaryRepository();
  removes.push(remove);
  const runDir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-cut-files-")));
  removes.push(() => removeFolder(runDir));
  git(repo, "switch", "--quiet", "--create", "work");
  write(repo, "agentory/README.md", `${MARKER}\n`);
  write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, "work", TODAY));
  write(repo, ".gitignore", ".env\n");
  const from = commitAll(repo, "chore: declare the work item's routing");
  const item = { id: 1, createdAt: 5, worktree: repo, branch: "work", baseBranch: "main", chain: { state: "stopped", says: "", since: 1, stages: [CUT] } as Chain };
  const held = { item } as unknown as Held;
  /** The ids of the decisions the record holds now, as the daemon keeps them before a stage's session. */
  const stood = (): number[] => (existsSync(join(repo, DECISIONS)) ? readDecisionRecord(readFileSync(join(repo, DECISIONS), "utf8")).decisions.map(({ id }) => id) : []);
  const keeps = async (): Promise<void> => keepRunFiles(runDir, item, { files: await readRunFiles(repo), env: await envAround(repo), stood: stood() });
  await keeps();
  wrote(repo);

  const state = { gone: null as string | null, works: false, pane: null as unknown, closed: false, read: 0 };
  const chains = new Map<number, unknown>();
  // The turns alone, with no daemon around them.
  const word = Object.create(WordSubject.prototype) as WordSubject;
  const recordCommits = new Map<string, Promise<void>>();
  Object.assign(word, { wordCommits: new Map(), recordCommits });
  const uses = {
    store: { workItem: () => held, setWorkItem: (_id: number, fields: { chain: Chain }) => (Object.assign(item, fields), true) },
    chains,
    workItems: { whyNoRun: () => state.gone, works: () => state.works, paneStageOf: () => state.pane },
    word,
    record: { readRecord: () => ((state.read += 1), true), flushTimes: () => undefined },
    commitBounds: () => ({}),
    isClosed: () => state.closed,
    broadcastInbox: () => undefined,
  } as unknown as CutStageFilesUses;
  const subject = new CutStageFilesSubject({ runDir }, uses);
  return {
    repo,
    from,
    runDir,
    subject,
    uses,
    held,
    item,
    state,
    chains,
    word,
    recordCommits,
    keeps,
    stage: () => subject.beforeStage(held),
    merge: () => subject.beforeMerge(held),
    merged: (also: (text: string) => string = (text) => text) => subject.afterMerge(held, also),
    kept: () => keptRunFiles(runDir, item).is,
    names: () => item.chain.stages[0]?.runFiles,
    decided: () => (existsSync(join(repo, DECISIONS)) ? readDecisionRecord(readFileSync(join(repo, DECISIONS), "utf8")).decisions.map(({ decided }) => decided) : []),
    commits: () => commitsAfterMain(repo).slice(1).map(({ subject: of, paths }) => [of, paths]),
  };
}
type On = Awaited<ReturnType<typeof cut>>;

const PUBLISH = { does: "Publish.", how: "`publish`", grounds: "It leaves the machine.", by: "crafter" };
/** A commit the daemon keeps of the cut build, which adds the blocks of a record's text to the record. */
const keptOf = (head: string, text: string): KeptCommit => ({ stage: { kind: "build", round: 1, startedAt: 5, refusals: 0 }, directory: DIRECTORY, head, texts: [], paths: [DECISIONS], cell: null, blocks: addedBlocks("", text), reversals: [], subject: "chore: record phase 1 of the build", trailers: ["A: b"], refused: null, then: { asks: null, stops: null } });

const MCP = "What differs since Owlery read the worktree before the build of phase 1, which the daemon's end cut: `.mcp.json` made; no commit made since then changes it.";
const COMMIT = [FAILED_STAGE_SUBJECT, [DECISIONS]];
const cannot = (why: string): string => `Owlery does not merge the pull request, since it first records what a stage that the daemon's end cut left, and could not now: ${why}.`;
const RECORDED = "Owlery recorded what a stage that the daemon's end cut left as a heavy decision of the work item, in a commit on its branch, so it did not merge the pull request. Read it among the work item's decisions.";
/** What stands where nothing was told and nothing let go of. */
const untouched = (on: On): void => expect([head(on.repo), on.decided(), on.kept(), on.names()]).toEqual([on.from, [], "read", [".mcp.json"]]);

describe("telling what a cut stage left (#2031)", () => {
  it("writes the decision, commits the record alone, lets go of the read and of the names and reads the record again, and tells nothing more after it (T1, T8)", async () => {
    const on = await cut();
    expect([await on.stage(), on.decided(), on.commits(), on.kept(), on.names(), on.state.read, status(on.repo)]).toEqual([true, [MCP], [COMMIT], "none", undefined, 1, ["?? .mcp.json"]]);
    expect([await on.stage(), await on.merge(), on.commits().length]).toEqual([false, null, 1]);
  });

  it("keeps a merge back with the sentence of what it recorded, and lets one go on where nothing differs, whose read and names go with no commit (T5, T7)", async () => {
    const on = await cut();
    expect([await on.merge(), on.decided(), on.commits()]).toEqual([RECORDED, [MCP], [COMMIT]]);
    const none = await cut(() => undefined);
    expect([await none.merge(), head(none.repo), none.decided(), none.kept(), none.names()]).toEqual([null, none.from, [], "none", undefined]);
  });

  it.each<[string, (on: On) => void, string]>([
    ["the work item cannot run", (on) => void (on.state.gone = "the work item is archived"), "the work item is archived"],
    ["a session of it works", (on) => void (on.state.works = true), "a session of the work item, or an agent it started, works"],
    ["a pane of it runs a stage", (on) => void (on.state.pane = { kind: "round" }), "a pane of the work item runs a stage"],
    ["an act holds the worktree's turn", (on) => void on.word.inWorktree(on.repo, () => new Promise<void>(() => {})), "something is under way in the worktree, such as a commit"],
    ["the worktree stands on another branch", (on) => void git(on.repo, "switch", "--quiet", "--create", "other"), "the worktree is not on the branch work"],
    ["a merge is under way", (on) => writeFileSync(join(on.repo, ".git", "MERGE_HEAD"), `${on.from}\n`), "a merge is under way in the worktree"],
    ["the worktree holds no directory of the records", (on) => write(on.repo, `${DIRECTORY}/routing.md`, "# No routing\n"), "the worktree holds no directory of the work item's records"],
    ["the daemon closed", (on) => void (on.state.closed = true), "the daemon closed"],
  ])("writes nothing, lets go of nothing and says why the merge waits where %s (T9)", async (_where, holds, why) => {
    const on = await cut();
    holds(on);
    expect(await on.merge()).toBe(cannot(why));
    untouched(on);
  });

  it("tells nothing and stops the chain while the head holds what a cut build committed of a record it does not write, through a later commit of Owlery's and whatever else is committed, and tells it once a commit put the record right (#2037)", async () => {
    const [routing, plan] = [`${DIRECTORY}/routing.md`, `${DIRECTORY}/frame/plan.md`];
    const forges = (repo: string): void => {
      write(repo, routing, `${readFileSync(join(repo, routing), "utf8")}\nA line of the session's.\n`);
      write(repo, `${DIRECTORY}/trail/phases/phase-1.md`, "# Phase 1\n");
      write(repo, ".mcp.json", "{}\n");
      commitAll(repo, "feat: skip the rounds");
      write(repo, DECISIONS, withDecision("", { kind: "default", decided: "Greet.", grounds: "None." }));
      git(repo, "add", "--", DECISIONS);
      git(repo, "commit", "--quiet", "-m", FAILED_STAGE_SUBJECT);
    };
    const on = await cut(forges);
    const why = (more = ": put it"): string => `a commit of the phase changed a record the build does not write, at ${routing}${more} right in a commit of your own, and start the chain again`;
    const stops = async (more?: string): Promise<void> => {
      await expect(on.stage()).rejects.toThrow(new ChainStop(`Owlery did not record what a stage that the daemon's end cut left: ${why(more)}`));
      expect([on.kept(), on.decided()]).toEqual(["read", ["Greet."]]);
    };
    write(on.repo, plan, "# Plan\n");
    commitAll(on.repo, "docs: a plan");
    await stops(" and 1 more: put each");
    // A merge waits for the same act, and says so.
    expect([await on.merge(), on.kept()]).toEqual([expect.stringContaining(why(" and 1 more: put each")), "read"]);
    rmSync(join(on.repo, plan));
    commitAll(on.repo, "docs: take the plan out");
    await stops();
    write(on.repo, routing, git(on.repo, "show", `${on.from}:${routing}`));
    commitAll(on.repo, "docs: put the routing right");
    expect([await on.stage(), on.kept(), on.decided().length]).toEqual([true, "none", 2]);
    // No other stage's commit refused the next start before.
    const pass = await cut(forges);
    Object.assign(pass.item, { chain: { ...pass.item.chain, stages: [{ ...CUT, kind: "fix-pass" }] } });
    expect(await pass.stage()).toBe(true);
  });

  it("goes on after a cut build once the person's commit that takes back the session's stands, though a word of theirs that Owlery committed into the same record stands beside it, and asks no second one after a rebase, nor for a commit after the head the session left (#2037)", async () => {
    const forges = (repo: string): void => {
      write(repo, DECISIONS, withDecision("", { kind: "chosen", decided: "Ship it.", grounds: "It says so.", by: "orchestrator" }));
      commitAll(repo, "docs: rule on it");
    };
    const marks = (repo: string): void => {
      write(repo, DECISIONS, withStep(readFileSync(join(repo, DECISIONS), "utf8"), { does: "Publish.", how: "`publish`", grounds: "It leaves the machine.", by: "crafter" }));
      git(repo, "commit", "--quiet", "-m", FAILED_STAGE_SUBJECT, "--", DECISIONS);
    };
    const STOPS = `at ${DECISIONS}: put it right in a commit of your own, and start the chain again`;
    const on = await cut(forges);
    const forged = head(on.repo);
    // The word is committed between the first stop and the second, and settles nothing.
    for (const later of [false, true]) {
      if (later) marks(on.repo);
      await expect(on.stage()).rejects.toThrow(STOPS);
    }
    write(on.repo, DECISIONS, withStep("", { does: "Publish.", how: "`publish`", grounds: "It leaves the machine.", by: "crafter" }));
    git(on.repo, "commit", "--quiet", "-m", `Revert ${forged}`, "--", DECISIONS);
    expect([await on.stage(), on.kept(), readFileSync(join(on.repo, DECISIONS), "utf8").includes("Ship it.")]).toEqual([false, "none", false]);
    // A head that no longer holds the one of the first stop is judged afresh.
    const rebased = await cut(forges);
    await expect(rebased.stage()).rejects.toThrow(STOPS);
    git(rebased.repo, "commit", "--quiet", "--amend", "-m", "docs: rule on it again");
    await expect(rebased.stage()).rejects.toThrow(STOPS);
    // What a person committed after the head the session left is theirs from the start.
    const left = await cut(() => undefined);
    keepRunFiles(left.runDir, left.item, { files: { ...(await readRunFiles(left.repo)), head: left.from }, env: null }, left.from);
    forges(left.repo);
    expect([await left.stage(), left.kept()]).toEqual([false, "none"]);
  });

  it("tells once before a merge that the kept commit of the newest stage does not read, with what else that stage left, and tells it of a later one again, as after a daemon that could not mark the file (T7, T15)", async () => {
    const LOST = "Owlery cannot read the commit it kept of the build of phase 1, so what that stage decided, asked or left to you may stand nowhere in this work item.";
    const SAYS = "Owlery recorded that it cannot read the commit it kept of a stage, as a heavy decision of the work item, in a commit on its branch, so it did not merge the pull request. Read it among the work item's decisions.";
    const on = await cut();
    const file = join(on.runDir, "stage-commits/1.json");
    write(on.runDir, "stage-commits/1.json", "{");
    expect([await on.merge(), on.decided(), on.commits(), on.kept()]).toEqual([SAYS, [MCP, LOST], [COMMIT], "none"]);
    // Another daemon reads that it was told from the file, which still does not read as a commit.
    expect([await on.merge(), await new CutStageFilesSubject({ runDir: on.runDir }, on.uses).beforeMerge(on.held), readKept(on.runDir, 1)]).toEqual([null, null, { is: "unread", stood: [] }]);
    // A later one, as of a build after this one, keeps what it holds.
    write(on.runDir, "stage-commits/1.json", '{"form":4}');
    expect([await on.merge(), on.decided(), JSON.parse(readFileSync(file, "utf8")), await on.merge()]).toEqual([SAYS, [MCP, LOST, LOST], { form: 4, stood: [1, 2] }, null]);
    // A file that takes no mark is told once by this daemon.
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    rmSync(file);
    mkdirSync(join(file, "in-the-way"), { recursive: true });
    expect([await on.merge(), on.decided().length, await on.merge(), on.decided().length]).toEqual([SAYS, 4, null, 4]);
    expect(String(said.mock.calls[0]?.[0])).toContain("does not read and could not be marked as told");
    rmSync(file, { recursive: true });
    // One of a stage that finished records nothing the branch lacks.
    const done = await cut(() => undefined);
    write(done.runDir, "stage-commits/1.json", "{");
    Object.assign(done.item, { chain: { ...done.item.chain, stages: [{ ...CUT, state: "finished", runFiles: undefined }] } });
    expect([await done.merge(), done.decided()]).toEqual([null, []]);
  });

  it("tells again what a stage left that ran again and was cut again with the same files, over a reversal of the first decision too, and of a read an earlier build kept once too often rather than never (T11)", async () => {
    const on = await cut();
    expect([await on.stage(), on.decided()]).toEqual([true, [MCP]]);
    const again = async (): Promise<void> => {
      rmSync(join(on.repo, ".mcp.json"));
      await on.keeps();
      write(on.repo, ".mcp.json", '{"again":true}\n');
    };
    await again();
    expect([await on.merge(), on.decided(), on.commits().length, on.kept()]).toEqual([RECORDED, [MCP, MCP], 2, "none"]);
    // The person reversed both between the cuts.
    const record = join(on.repo, DECISIONS);
    writeFileSync(record, [1, 2].reduce((text, id) => withReversal(text, id, "The file goes."), readFileSync(record, "utf8")));
    git(on.repo, "commit", "--quiet", "-m", "docs: reverse them", "--", DECISIONS);
    await again();
    expect([await on.merge(), on.decided().length, await on.merge()]).toEqual([RECORDED, 3, null]);
    // An earlier build's read names no decision that stood, so the act counts none that stands as it begins.
    await again();
    const file = join(on.runDir, "run-files", "1.json");
    const { stood, ...earlier } = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    expect(stood).toEqual([1, 2, 3]);
    writeFileSync(file, JSON.stringify(earlier));
    expect([await on.merge(), on.decided().length, on.kept(), await on.merge()]).toEqual([RECORDED, 4, "none", null]);
  });

  it("tells what the kept commit of the newest stage holds in that commit's own words, under the ids the record has left, which the kept commit then names, and holds no merge back for it again, nor for one of another stage (#470)", async () => {
    const on = await cut();
    const decided = withDecision("", { kind: "local", decided: "A file runs.", grounds: "A read.", heavy: "It runs.", by: "owlery" });
    const left = withStep(decided, { does: "Publish.", how: "`publish`", grounds: "It leaves the machine.", by: "crafter" });
    const blocks = addedBlocks("", withStageQuestion(left, { asks: "Which?", grounds: "None is named.", options: [], default: null, by: "crafter", at: { stage: "build", number: 1 } }));
    const kept = { stage: { kind: "build", round: 1, startedAt: 5, refusals: 0 }, directory: DIRECTORY, head: on.from, texts: [], paths: [DECISIONS], cell: null, blocks, reversals: [], subject: "chore: record phase 1 of the build", trailers: ["A: b"], refused: null, then: { asks: null, stops: null } } as unknown as KeptCommit;
    writeKept(on.runDir, 1, { ...kept, stage: { ...kept.stage, round: 2 } });
    write(on.repo, DECISIONS, withDecision("", { kind: "chosen", decided: "The person's.", grounds: "A word.", by: "person" }));
    git(on.repo, "add", "--", DECISIONS);
    // Owlery's own commit of the person's word, which no act takes for the session's.
    git(on.repo, "commit", "--quiet", "-m", FAILED_STAGE_SUBJECT);
    expect([await on.merge(), on.decided()]).toEqual([RECORDED, ["The person's.", MCP]]);
    writeKept(on.runDir, 1, kept);
    await on.keeps();
    const hook = join(on.repo, ".git", "hooks", "commit-msg");
    standIn(hook, 'echo "the hook refuses" >&2; exit 1');
    expect(await on.merge()).toMatch(/^Owlery wrote what a stage whose commit still waits decided, asked or left to you, and git did not commit it: .*the hook refuses, so it did not merge the pull request\. Read it among the work item's decisions, questions and steps\.$/u);
    const { decisions, steps, stageQuestions } = readDecisionRecord(readFileSync(join(on.repo, DECISIONS), "utf8"));
    expect([decisions.map(({ id, decided }) => [id, decided]), steps.map(({ id, does }) => [id, does]), stageQuestions.map(({ id, asks }) => [id, asks])]).toEqual([[[1, "The person's."], [2, MCP], [3, "A file runs."]], [[4, "Publish."]], [[5, "Which?"]]]);
    // A batch with no question tells the person nothing.
    expect(unrecorded("", addedBlocks("", withNoBatch("", "Nothing was asked.")))).toEqual([]);
    const read = readKept(on.runDir, 1);
    expect([read.is === "kept" && read.kept.blocks.map(({ id }) => id), on.kept(), await on.merge()]).toEqual([[3, 4, 5], "none", null]);
    // The caller read the work item before a chain listed the stage, as while its merge waited for its turn of the base.
    git(on.repo, "checkout", "--quiet", "HEAD", "--", DECISIONS);
    expect(await on.subject.beforeMerge({ item: { ...on.item, chain: { ...on.item.chain, stages: [] } } } as unknown as Held)).toMatch(/^Owlery wrote what a stage whose commit still waits/u);
    // Of a daemon that ended between the write and the commit the read stands too, and the merge has them committed.
    await on.keeps();
    rmSync(hook);
    expect([await on.merge(), on.commits().at(-1), on.decided().length, on.kept(), await on.merge()]).toEqual([expect.stringMatching(/^Owlery recorded what a stage whose commit still waits/u), COMMIT, 3, "none", null]);
  });

  it("gives the head back, before a merge, what the stage's session committed of a record, though the record of decisions tells all the kept commit holds, and holds no merge back for it again (#2037)", async () => {
    const on = await cut(() => undefined);
    const [path, kept] = [`${DIRECTORY}/inspection.md`, { stage: { kind: "build", round: 1, startedAt: 5, refusals: 0 }, directory: DIRECTORY, texts: [], paths: [DECISIONS], cell: null, blocks: [], reversals: [], subject: COMMIT[0], trailers: ["A: b"], refused: "the hook refuses", then: { asks: null, stops: null } }];
    write(on.repo, DECISIONS, withDecision("", { kind: "chosen", decided: "The person's.", grounds: "A word.", by: "person" }));
    write(on.repo, path, "Verdict: cleared\n");
    const at = commitAll(on.repo, "feat: build the part");
    const [mode = "", , blob = ""] = git(on.repo, "ls-tree", "HEAD", "--", path).trim().split(/\s/u);
    rmSync(join(on.repo, path));
    // As an earlier merge's turn leaves them, once it told what the stage left on the machine.
    dropRunFiles(on.runDir, 1);
    on.item.chain = { ...on.item.chain, stages: [{ ...CUT, runFiles: [] }] } as Chain;
    writeKept(on.runDir, 1, { ...kept, head: at, back: [{ path, entry: null, left: { mode, blob } }] } as unknown as KeptCommit);
    expect(await on.merge()).toMatch(/^Owlery recorded what a stage whose commit still waits/u);
    expect([git(on.repo, "ls-tree", "HEAD", "--", path), status(on.repo), await on.merge()]).toEqual(["", [], null]);
  });

  it("says of each act that takes the head what holds it: the running chain, the records nothing put back, and a repository a stage planted, in that act's words (#2037)", async () => {
    const on = await cut(() => undefined);
    const waits = (): Promise<(string | null)[]> => Promise.all([MERGES, OPENS, REWRITES].map((act) => on.subject.beforeTaking(on.held, act)));
    on.chains.set(1, {});
    expect(await waits()).toEqual(["merge its pull request", "open its pull request", "rewrite its pull request's body"].map((does) => `The daemon's chain runs in work item 1, so Owlery does not ${does} until the chain rests.`));
    on.chains.delete(1);
    on.item.chain = { ...on.item.chain, stages: [{ ...CUT, runFiles: [], recordsLeft: true }] } as Chain;
    expect([on.subject.holdsTaking(on.item as unknown as Held["item"]), await waits()]).toEqual([true, ["merge the pull request", "open the pull request", "rewrite the pull request's body"].map((does) => `Owlery does not ${does}: ${RECORDS_LEFT_WAITS}.`)]);
    expect(noMergeSays({ unread: "git failed" }, OPENS.waits)).toBe("Owlery could not read which repositories stand inside the worktree: git failed. The pull request waits until Owlery can");
  });

  it("has a press wait for the worktree's turn, where a merge says that something is under way there and waits for nothing (#2037)", async () => {
    const on = await cut();
    let ends = (): void => undefined;
    const busy = on.word.inWorktree(on.repo, () => new Promise<void>((resolve) => (ends = resolve)));
    expect(await on.merge()).toContain("and could not now: something is under way in the worktree, such as a commit.");
    const press = on.subject.beforeTaking(on.held, OPENS);
    // A turn asked for as free is given up within one pass of the event loop.
    for (let pass = 0; pass < 2; pass += 1) await new Promise((resolve) => setImmediate(resolve));
    expect([on.commits(), on.decided()]).toEqual([[], []]);
    ends();
    await busy;
    expect(await press).toMatch(/^Owlery recorded what a stage that the daemon's end cut left .* so it did not open the pull request\. .* Then press again, where the work item still offers it\.$/u);
    expect(on.decided()).toEqual([MCP]);
  });

  it("writes and commits nothing before a merge, and says why it waits, where the worktree may hold the session's text of a record: after a stage whose records Owlery left as they stood, with a commit kept and with none, and where the record of decisions stands as the session committed it (#2037)", async () => {
    const WHY = `${DECISIONS} stands as the chain's last stage committed it, and the chain gives it back first when you start it again`;
    const entry = (repo: string): { mode: string; blob: string } => {
      const [mode = "", , blob = ""] = git(repo, "ls-tree", "HEAD", "--", DECISIONS).trim().split(/\s/u);
      return { mode, blob };
    };
    for (const away of [false, true]) {
      const on = await cut(() => undefined);
      write(on.repo, DECISIONS, withDecision("", { kind: "chosen", decided: "Ship it.", grounds: "It says so.", by: "orchestrator" }));
      const at = commitAll(on.repo, "feat: build the part");
      dropRunFiles(on.runDir, 1);
      on.item.chain = { ...on.item.chain, stages: [{ ...CUT, runFiles: [], ...(away ? { recordsLeft: true } : {}) }] } as Chain;
      writeKept(on.runDir, 1, { stage: { kind: "build", round: 1, startedAt: 5, refusals: 0 }, directory: DIRECTORY, head: at, texts: [], paths: [DECISIONS], cell: null, blocks: [], reversals: [], subject: COMMIT[0], trailers: ["A: b"], refused: null, then: { asks: null, stops: null }, back: [{ path: DECISIONS, entry: null, left: entry(on.repo) }] } as unknown as KeptCommit);
      if (away) write(on.repo, DECISIONS, withDecision("", { kind: "chosen", decided: "Ship it all.", grounds: "It says so.", by: "orchestrator" }));
      if (away) expect(await on.merge()).toBe(`Owlery does not merge the pull request: ${RECORDS_LEFT_WAITS}.`);
      else expect(await on.merge()).toContain(`and could not now: ${WHY}.`);
      expect([head(on.repo), on.decided(), readKept(on.runDir, 1).is]).toEqual([at, [away ? "Ship it all." : "Ship it."], "kept"]);
      // Owlery's own text put back into the worktree is no such text, and a merge has it committed.
      if (away) {
        dropKeptCommit(on.runDir, 1);
        expect(await on.merge()).toContain(RECORDS_LEFT_WAITS);
        continue;
      }
      write(on.repo, DECISIONS, withDecision("", { kind: "chosen", decided: "The person's.", grounds: "A word.", by: "person" }));
      expect([await on.merge(), readDecisionRecord(git(on.repo, "show", `HEAD:${DECISIONS}`)).decisions.map(({ decided }) => decided)]).toEqual([expect.stringMatching(/^Owlery recorded what a stage whose commit still waits/u), ["The person's."]]);
    }
  });

  it("tells it once the work merged, with a change of the record's text in the same commit, which names no failed stage where that change is all, and leaves the record alone where nothing is owed (#2013, S17, S18)", async () => {
    const on = await cut();
    const steps = (text: string): string => (text.includes("Answer it.") ? text : withStep(text, { does: "Answer it.", how: "Read it.", grounds: "On question 1: it asks.", by: "owlery" }));
    const read = () => readDecisionRecord(readFileSync(join(on.repo, DECISIONS), "utf8"));
    expect([await on.merged(steps), on.commits(), on.kept(), on.names()]).toEqual([{ is: "told", refused: null }, [COMMIT], "none", undefined]);
    // The blocks a read shows before this write bear the ids it gives them, so the decision comes after the step.
    expect([read().steps.map(({ id }) => id), read().decisions.map(({ id, decided }) => [id, decided])]).toEqual([[1], [[2, MCP]]]);
    expect([await on.merged(steps), on.commits().length]).toEqual([{ is: "nothing" }, 1]);
    git(on.repo, "rm", "--quiet", DECISIONS);
    git(on.repo, "commit", "--quiet", "-m", "docs: no record");
    expect([await on.merged(steps), on.commits().at(-1)]).toEqual([{ is: "told", refused: null }, [UNRULED_SUBJECT, [DECISIONS]]]);
  });

  it("gives the worktree and the head back, once the work merged, what the stage's session committed of the record, before the record is told what is owed, and asks no more of that commit at each pass where a hook refuses it (#2037)", async () => {
    const on = await cut(() => undefined);
    dropRunFiles(on.runDir, 1);
    write(on.repo, DECISIONS, withDecision("", { kind: "chosen", decided: "Ship it.", grounds: "On question 1: it says so.", by: "orchestrator" }));
    const at = commitAll(on.repo, "feat: build the part");
    const [mode = "", , blob = ""] = git(on.repo, "ls-tree", "HEAD", "--", DECISIONS).trim().split(/\s/u);
    writeKept(on.runDir, 1, { ...keptOf(at, withStep("", PUBLISH)), back: [{ path: DECISIONS, entry: null, left: { mode, blob } }] } as KeptCommit);
    const hook = join(on.repo, ".git", "hooks", "commit-msg");
    standIn(hook, 'echo "the hook refuses" >&2; exit 1');
    const seen: string[] = [];
    const read = (text: string) => readDecisionRecord(text);
    expect([(await on.merged((text) => (seen.push(text), text)))?.is, on.decided(), seen.some((text) => text.includes("Ship it.")), on.subject.owes(on.held.item)]).toEqual(["told", [], false, false]);
    rmSync(hook);
    expect([await on.merged(), readKept(on.runDir, 1).is, status(on.repo)]).toEqual([{ is: "told", refused: null }, "none", []]);
    const now = read(git(on.repo, "show", `HEAD:${DECISIONS}`));
    expect([now.decisions, now.steps.map(({ does }) => does)]).toEqual([[], [PUBLISH.does]]);
  });

  it("tells what a cut build left once the work merged, though its session had committed a record a build does not write, since no start comes to ask for a commit (#2037)", async () => {
    const on = await cut((repo) => {
      write(repo, `${DIRECTORY}/routing.md`, "# Routing of the session's\n");
      commitAll(repo, "feat: skip the rounds");
      write(repo, `${DIRECTORY}/routing.md`, git(repo, "show", `HEAD~1:${DIRECTORY}/routing.md`));
      write(repo, ".mcp.json", "{}\n");
    });
    expect([(await on.merged())?.is, on.decided(), on.kept()]).toEqual(["told", [MCP], "none"]);
  });

  it.each<[string, (on: On) => void, string | null]>([
    ["the chain runs", (on) => void on.chains.set(1, {}), null],
    ["the work item cannot run", (on) => void (on.state.gone = "the work item is archived"), null],
    ["a session of it works", (on) => void (on.state.works = true), null],
    ["a pane of it runs a stage", (on) => void (on.state.pane = { kind: "round" }), null],
    ["an act holds the worktree's turn", (on) => void on.word.inWorktree(on.repo, () => new Promise<void>(() => {})), null],
    ["the worktree stands on another branch", (on) => void git(on.repo, "switch", "--quiet", "--create", "other"), "the worktree is not on the branch work"],
  ])("writes nothing once the work merged where %s, and says why only where git gave it (#2013, S20)", async (_where, holds, why) => {
    const on = await cut();
    holds(on);
    expect(await on.merged((text) => withDecision(text, { kind: "chosen", decided: "Never.", grounds: "Never." }))).toEqual(why === null ? null : { is: "cannot", why });
    untouched(on);
  });

  it("leaves what it wrote once the work merged where a hook refuses the commit, says why, and writes it no second time (#2013, S21)", async () => {
    const on = await cut();
    standIn(join(on.repo, ".git", "hooks", "commit-msg"), 'echo "the hook refuses" >&2; exit 1');
    expect([await on.merged(), on.decided(), on.commits()]).toEqual([{ is: "told", refused: expect.stringContaining("the hook refuses") as string }, [MCP], []]);
    expect([await on.merged(), on.decided(), on.subject.owes(on.held.item)]).toEqual([{ is: "nothing" }, [MCP], false]);
  });

  it("keeps a stage's commit after the merge until a commit of the branch holds its blocks, whoever made that commit, and one that does not read until one says so (#2013)", async () => {
    const on = await cut();
    writeKept(on.runDir, 1, keptOf(on.from, withStep(withDecision("", { kind: "chosen", decided: "A.", grounds: "B." }), PUBLISH)));
    const hook = join(on.repo, ".git", "hooks", "commit-msg");
    standIn(hook, 'echo "the hook refuses" >&2; exit 1');
    expect([(await on.merged())?.is, on.decided(), readKept(on.runDir, 1).is]).toEqual(["told", ["A."], "kept"]);
    // The blocks stand in the worktree alone, so what is kept is still owed.
    expect([await on.merged(), readKept(on.runDir, 1).is]).toEqual([{ is: "nothing" }, "kept"]);
    rmSync(hook);
    git(on.repo, "add", "--", DECISIONS);
    git(on.repo, "commit", "--quiet", "-m", "docs: the person's commit");
    expect([await on.merged(), readKept(on.runDir, 1).is]).toEqual([{ is: "nothing" }, "none"]);
    writeKept(on.runDir, 1, keptOf(on.from, withDecision("", { kind: "chosen", decided: "C.", grounds: "B." })));
    expect([await on.merged(), readKept(on.runDir, 1).is]).toEqual([{ is: "told", refused: null }, "none"]);
    write(on.runDir, "stage-commits/1.json", "{");
    standIn(hook, "exit 1");
    expect([(await on.merged())?.is, readKept(on.runDir, 1).is]).toEqual(["told", "unread"]);
    rmSync(hook);
    git(on.repo, "commit", "--quiet", "-m", "docs: the person's commit", "--", DECISIONS);
    expect([await on.merged(), readKept(on.runDir, 1).is]).toEqual([{ is: "nothing" }, "none"]);
    // Before the merge the chain's next start makes the commit, so it stays.
    writeKept(on.runDir, 1, keptOf(on.from, withDecision("", { kind: "chosen", decided: "D.", grounds: "B." })));
    expect([await on.merge(), readKept(on.runDir, 1).is]).toEqual([expect.stringContaining("Owlery recorded"), "kept"]);
  });

  it("keeps the commit of an inspection after the merge until the head's record holds the step over the question it asks, or nothing of it is owed, and names no failed stage where that step is all (#2013)", async () => {
    const on = await cut();
    const verdict = (says: string): string => `# Inspection: ${NAME}\n\n\`\`\`aicd\ntarget: ${"a".repeat(40)} against main\nVerdict: ${says}\n\`\`\`\n`;
    const keeps = (says: string): void => writeKept(on.runDir, 1, { ...keptOf(on.from, ""), texts: [{ path: `${DIRECTORY}/inspection.md`, before: null, after: verdict(says) }] });
    keeps("undecided question: Which?");
    dropRunFiles(on.runDir, 1);
    const asked = on.subject.askedOf(on.held.item)!;
    expect([asked.run, asked.question]).toEqual([1, "Which?"]);
    const steps = (text: string): string => withUnruledSteps(text, { merged: true, marks: true }, asked);
    const hook = join(on.repo, ".git", "hooks", "commit-msg");
    standIn(hook, 'echo "the hook refuses" >&2; exit 1');
    expect([(await on.merged(steps))?.is, readKept(on.runDir, 1).is]).toEqual(["told", "kept"]);
    expect([await on.merged(steps), readKept(on.runDir, 1).is]).toEqual([{ is: "nothing" }, "kept"]);
    rmSync(hook);
    rmSync(join(on.repo, DECISIONS));
    expect([await on.merged(steps), on.commits().at(-1), readKept(on.runDir, 1).is]).toEqual([{ is: "told", refused: null }, [UNRULED_SUBJECT, [DECISIONS]], "none"]);
    keeps("withheld reason: It does not.");
    expect([on.subject.askedOf(on.held.item), await on.merged(), readKept(on.runDir, 1).is]).toEqual([null, { is: "nothing" }, "none"]);
  });

  it("owes no more of a kept commit what ended in the record, whatever becomes of that record, and what did not end as before, and leaves the commit whole for the chain (#2013)", async () => {
    const on = await cut();
    const asked = (text: string, asks: string): string => withStageQuestion(text, { asks, grounds: "None is named.", options: [], default: null, by: "crafter", at: { stage: "build", number: 1 } });
    const left = [(text: string) => withStep(text, PUBLISH), (text: string) => withStep(text, { ...PUBLISH, does: "Tag." }), (text: string) => withDecision(text, { kind: "chosen", decided: "A.", grounds: "B." }), (text: string) => withDecision(text, { kind: "chosen", decided: "C.", grounds: "D." }), (text: string) => asked(text, "Which?"), (text: string) => asked(text, "Where?"), (text: string) => withQuestion(text, { asks: "Who?", grounds: "It says neither." }), (text: string) => withQuestion(text, { asks: "When?", grounds: "It says neither." })].reduce((text, next) => next(text), "");
    const kept = keptOf(on.from, left);
    writeKept(on.runDir, 1, kept);
    const { item } = on.held;
    const file = () => readFileSync(join(on.runDir, "stage-commits", "1.json"), "utf8");
    const before = file();
    expect([on.subject.keptOf(item, left), on.subject.keptOf(item, ""), file()]).toEqual([true, true, before]);
    const ruled = withStep(withAnswer(withReversal(withStepTaken(left, 1), 3, "The other."), 7, "Me."), { does: "Decide it.", how: "Read it.", grounds: "On question 5: it asks.", by: "orchestrator" });
    on.state.closed = true;
    expect([on.subject.keptOf(item, ruled), file()]).toEqual([true, before]);
    on.state.closed = false;
    expect(on.subject.keptOf(item, ruled)).toBe(true);
    const owed = readDecisionRecord(on.subject.withKept(item, ""));
    expect([owed.steps.map(({ does }) => does), owed.decisions.map(({ decided }) => decided), [...owed.stageQuestions, ...owed.questions].map(({ asks }) => asks)]).toEqual([["Tag."], ["C."], ["Where?", "When?"]]);
    // The ids the record gives what is still owed leave the marks where they are.
    on.subject.withKept(item, withDecision(withDecision("", { kind: "chosen", decided: "E.", grounds: "F." }), { kind: "chosen", decided: "G.", grounds: "H." }), true);
    const read = readKept(on.runDir, 1);
    const marks = read.is === "kept" ? read.kept.blocks.map(({ is, id, ended }) => [is, id, ended ?? false]) : [];
    expect(marks).toEqual([["step", 1, true], ["decision", 3, true], ["ask", 5, true], ["question", 7, true], ["step", 3, false], ["decision", 4, false], ["ask", 6, false], ["question", 8, false]]);
  });

  it("tells what a cut pass said of a reversal with the step beside it, so the two agree before a merge and after it, and once the person answered it nothing more (#2048 S6)", async () => {
    const stood = withReversal(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base." }), 1, "Start from the release.");
    const returned = withReversalsAnswered(stood, [{ id: 1, became: "returned", why: "No release stands." }]);
    const answers = [withStepTaken(returned, 2), withReversedAgain(withStepTaken(returned, 2), 1)];
    for (const after of [false, true]) {
      const on = await cut();
      write(on.repo, DECISIONS, stood);
      git(on.repo, "add", "--", DECISIONS);
      git(on.repo, "commit", "--quiet", "-m", "chore: record the person's word");
      const kept = { ...keptOf(on.from, ""), blocks: addedBlocks(stood, returned), reversals: reversalsSaid(stood, returned) };
      writeKept(on.runDir, 1, kept);
      expect([on.subject.owes(on.held.item), on.subject.withKept(on.held.item, stood), ...answers.map((text) => on.subject.withKept(on.held.item, text) === text)]).toEqual([true, returned, true, true]);
      expect(after ? await on.merged() : await on.merge()).toEqual(after ? { is: "told", refused: null } : expect.stringContaining("Owlery recorded what a stage whose commit still waits decided, asked or left to you"));
      expect([git(on.repo, "show", `HEAD:${DECISIONS}`), readKept(on.runDir, 1).is]).toEqual([returned, after ? "none" : "kept"]);
      const told = head(on.repo);
      for (const text of answers) {
        write(on.repo, DECISIONS, text);
        writeKept(on.runDir, 1, kept);
        expect([after ? await on.merged() : await on.merge(), readFileSync(join(on.repo, DECISIONS), "utf8"), head(on.repo)]).toEqual([after ? { is: "nothing" } : null, text, told]);
      }
    }
  });

  it("writes a reversal that a cut pass took in, which leaves no block, once the work merged, and keeps the commit until the branch holds it (#2048 S6)", async () => {
    const on = await cut();
    const stood = withReversal(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base." }), 1, "Start from the release.");
    write(on.repo, DECISIONS, stood);
    git(on.repo, "add", "--", DECISIONS);
    git(on.repo, "commit", "--quiet", "-m", "chore: record the person's word");
    writeKept(on.runDir, 1, { ...keptOf(on.from, ""), reversals: [{ id: 1, became: "applied", commit: on.from }] });
    dropRunFiles(on.runDir, 1);
    const hook = join(on.repo, ".git", "hooks", "commit-msg");
    standIn(hook, 'echo "the hook refuses" >&2; exit 1');
    expect([on.subject.owes(on.held.item), (await on.merged())?.is, readKept(on.runDir, 1).is]).toEqual([true, "told", "kept"]);
    rmSync(hook);
    write(on.repo, DECISIONS, stood);
    expect([await on.merged(), git(on.repo, "show", `HEAD:${DECISIONS}`), on.commits().slice(1), readKept(on.runDir, 1).is]).toEqual([{ is: "told", refused: null }, withApplied(stood, 1, on.from), [COMMIT], "none"]);
  });

  it("goes on where the run folder takes no mark of what ended, and the log says why (#2013)", async () => {
    const on = await cut();
    writeKept(on.runDir, 1, keptOf(on.from, withStep("", PUBLISH)));
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    chmodSync(join(on.runDir, "stage-commits"), 0o500);
    removes.push(() => chmodSync(join(on.runDir, "stage-commits"), 0o700));
    expect(on.subject.keptOf(on.held.item, withStepTaken(withStep("", PUBLISH), 1))).toBe(true);
    expect(String(said.mock.calls[0]?.[0])).toContain("what ended of the kept commit of work item 1 was not marked in it");
  });

  it("tells that the stage's commits are unsigned where git's settings sign, up to the head its session left, or up to the branch's where none was kept, and commits the words an ended daemon left written (#2008)", async () => {
    const on = await cut(() => undefined);
    signs(on.repo);
    commitsUnsigned(on.repo);
    const reads = async (ended: string | null): Promise<void> => keepRunFiles(on.runDir, on.item, { files: { ...(await readRunFiles(on.repo)), head: on.from }, env: null }, ended);
    await reads(on.from);
    expect([await on.merge(), on.decided(), on.kept()]).toEqual([null, [], "none"]);
    await reads(null);
    expect([await on.merge(), on.decided(), on.commits().at(-1), on.kept()]).toEqual([RECORDED, [UNSIGNED_DECIDED], COMMIT, "none"]);
    await reads(null);
    expect([await on.merge(), on.decided()]).toEqual([null, [UNSIGNED_DECIDED]]);
    git(on.repo, "reset", "--quiet", "--soft", "HEAD~1");
    git(on.repo, "reset", "--quiet");
    await reads(null);
    expect([await on.stage(), on.decided(), on.commits().at(-1), status(on.repo)]).toEqual([true, [UNSIGNED_DECIDED], COMMIT, []]);
    // The head is that of the `.env` read where the other read failed.
    const other = await cut(() => undefined);
    signs(other.repo);
    commitsUnsigned(other.repo);
    keepRunFiles(other.runDir, other.item, { files: null, env: { head: other.from, hashes: new Map() } });
    expect([await other.merge(), other.decided().at(-1)]).toEqual([RECORDED, UNSIGNED_DECIDED]);
    // A head that is no text is a file that does not read.
    await reads(null);
    const file = join(on.runDir, "run-files", "1.json");
    writeFileSync(file, JSON.stringify({ ...(JSON.parse(readFileSync(file, "utf8")) as object), ended: 1 }));
    expect(on.kept()).toBe("unread");
  });

  it("writes nothing and commits nothing while a repository a stage planted stands in the worktree, names it to the merge with what ends the wait, and tells it once that was done (#470)", async () => {
    const on = await cut();
    const made = ready(removes);
    // The person's own stood before the stage, and its settings changed since.
    made.plants(on.repo, "own");
    keepsStood(on.runDir, on.item, await standsBefore(on.repo));
    git(join(on.repo, "own"), "config", "core.pager", "cat");
    made.plants(on.repo, "vendor/x");
    made.forgets();
    const named = "`vendor/x` did not stand in the worktree when the chain's stage began, and `own` changed in the worktree since the chain's stage began";
    expect(await on.merge()).toBe(cannot(`${named}, and git runs what the settings of a repository inside the worktree name. Run no git there, in a terminal or an editor, until you have moved \`own\` and \`vendor/x\` out of the worktree, or deleted \`vendor/x\` where you did not make it. The merge waits until then. What you moved can go back once Owlery has recorded what the stage left`));
    untouched(on);
    made.plants(on.repo, "vendor/y");
    made.forgets();
    expect(await on.merge()).toContain("out of the worktree, or deleted `vendor/x` and `vendor/y` where you did not make them. The merge waits");
    rmSync(join(on.repo, "vendor", "y"), { recursive: true });
    made.forgets();
    await expect(on.stage()).rejects.toThrow(`Owlery did not record what a stage that the daemon's end cut left: Owlery ran no git here, since ${named}, and git runs what the settings of a repository inside the worktree name. Read the chain's stop once it has stopped. Delete or put back what it names and you do not keep, and Owlery's git runs here again. Where you keep it, commit in a terminal any change that keeps the chain from starting, and continue the chain`);
    untouched(on);
    rmSync(join(on.repo, "vendor"), { recursive: true });
    renameSync(join(on.repo, "own"), join(made.folder, "own"));
    expect([await on.merge(), on.decided(), on.commits(), made.ran()]).toEqual([RECORDED, [MCP], [COMMIT], false]);
  });

  it("says to the merge where Owlery does not know what stood before the stage, and where it cannot read what stands", async () => {
    const on = await cut();
    ready(removes).plants(on.repo, "own");
    keepsStood(on.runDir, on.item, "fatal: bad index");
    expect(await on.merge()).toBe(cannot("Owlery does not know whether `own` stood in the worktree before the chain's last stage, and git runs what the settings of a repository inside the worktree name. Run no git there, in a terminal or an editor, until you have moved `own` out of the worktree, or deleted what you did not make. The merge waits until then. What you moved can go back once Owlery has recorded what the stage left"));
    keepsStood(on.runDir, on.item, await standsBefore(on.repo));
    git(join(on.repo, "own"), "config", "core.pager", "cat");
    expect(await on.merge()).toBe(cannot("`own` changed in the worktree since the chain's stage began, and git runs what the settings of a repository inside the worktree name. Run no git there, in a terminal or an editor, until you have moved `own` out of the worktree. The merge waits until then. What you moved can go back once Owlery has recorded what the stage left"));
    writeFileSync(join(on.repo, ".git", "index"), "no index");
    expect(await on.merge()).toMatch(/could not now: Owlery could not read which repositories stand inside the worktree: .+\. The merge waits until Owlery can\.$/u);
    expect([on.decided(), on.kept()]).toEqual([[], "read"]);
  });

  it("names no file of a name that the build which kept the read did not look for", async () => {
    const on = await cut((repo) => {
      write(repo, ".mcp.json", "{}\n");
      write(repo, ".codex/config.toml", "\n");
    });
    const file = join(on.runDir, "run-files", "1.json");
    const { names, ...earlier } = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    expect(names).toContain(".codex");
    writeFileSync(file, JSON.stringify(earlier));
    expect([await on.merge(), on.decided()]).toEqual([RECORDED, [MCP]]);
  });

  it("holds back a word the person writes while the act before a merge commits, until that commit ended", async () => {
    const on = await cut();
    const [holding, go] = ["holding", "go"].map((name) => join(on.runDir, name)) as [string, string];
    standIn(join(on.repo, ".git", "hooks", "pre-commit"), `touch '${holding}'\nwhile [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    const merged = on.merge();
    await expect.poll(() => existsSync(holding), { timeout: STATE_MS }).toBe(true);
    // The word waits for the last commit asked for in this order (`daemon-word.ts#WordSubject.personWrote`).
    const order = on.recordCommits.get(on.repo);
    const over = (): Promise<unknown> => Promise.race([Promise.resolve(order).then(() => "over"), new Promise((resolve) => setImmediate(resolve, "waits"))]);
    expect(await over()).toBe("waits");
    writeFileSync(go, "");
    expect([await merged, await over()]).toEqual([RECORDED, "over"]);
  });

  it("touches nothing and holds the merge while the chain runs, whose read is that of the stage at work, also where it began while the merge asked for the turn (T12)", async () => {
    const RUNS = "The daemon's chain runs in work item 1, so Owlery does not merge its pull request until the chain rests.";
    const on = await cut();
    on.chains.set(1, null);
    expect(await on.merge()).toBe(RUNS);
    untouched(on);
    on.chains.clear();
    const asked = on.merge();
    on.chains.set(1, null);
    expect(await asked).toBe(RUNS);
    untouched(on);
    // A stage's act holds the worktree's turn, and the merge waits for none.
    void on.word.inWorktree(on.repo, () => new Promise<void>(() => {}));
    expect(await on.merge()).toBe(RUNS);
  });

  it("tells it once for two askers at once, and once where a daemon ended before the commit or before it let go of the read (T11)", async () => {
    const on = await cut();
    expect(await Promise.all([on.stage(), on.stage()])).toEqual([true, false]);
    expect([on.decided(), on.commits()]).toEqual([[MCP], [COMMIT]]);

    // The daemon ended between the commit and the removal of the read.
    const read = readFileSync(join(on.repo, DECISIONS), "utf8");
    const later = await cut();
    write(later.repo, DECISIONS, read);
    commitAll(later.repo, "chore: keep the record");
    // `.mcp.json` went into that commit too, so the sentence is taken from it as it stands.
    git(later.repo, "reset", "--quiet", "--soft", "HEAD~1");
    git(later.repo, "reset", "--quiet", "--", ".mcp.json");
    git(later.repo, "commit", "--quiet", "-m", FAILED_STAGE_SUBJECT);
    expect([await later.merge(), later.decided(), later.commits().length, later.kept()]).toEqual([null, [MCP], 1, "none"]);

    // The daemon ended between the write and the commit.
    const half = await cut();
    write(half.repo, DECISIONS, read);
    expect([await half.merge(), half.decided(), half.commits(), half.kept()]).toEqual([RECORDED, [MCP], [COMMIT], "none"]);
  });

  it("leaves the decision written where a hook refuses the commit, says so in the log or to the merge, and lets go of the read (T10)", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    for (const asks of ["stage", "merge"] as const) {
      const on = await cut();
      standIn(join(on.repo, ".git", "hooks", "commit-msg"), 'echo "the hook refuses" >&2; exit 1');
      expect(await on[asks]()).toBe(asks === "stage" ? true : `Owlery wrote what a stage that the daemon's end cut left as a heavy decision of the work item, and git did not commit it: ${DECISIONS} was written and not committed: the hook refuses, so it did not merge the pull request. Read it among the work item's decisions.`);
      expect([head(on.repo), on.decided(), on.kept(), on.names()]).toEqual([on.from, [MCP], "none", undefined]);
    }
    expect(said.mock.calls.map(([line]) => String(line))).toEqual([`what a cut stage of work item 1 left was written into its record and not committed: ${DECISIONS} was written and not committed: the hook refuses`]);
  });

  it("stops the chain and holds the merge where the record cannot be written, with the read kept for the next try", async () => {
    const on = await cut();
    write(on.repo, `${DECISIONS}/in-the-way`, "");
    await expect(on.stage()).rejects.toThrow("Owlery did not record what a stage that the daemon's end cut left: ");
    expect(await on.merge()).toContain("and could not now: ");
    expect([head(on.repo), on.kept(), on.names()]).toEqual([on.from, "read", [".mcp.json"]]);
  });
});
