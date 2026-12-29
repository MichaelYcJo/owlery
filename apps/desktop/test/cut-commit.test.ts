// layer: process
// A stage's kept commit that cannot be finished, or that is refused
// (`src/daemon/cut-commit.ts#finishCut`, #1940), over a repository and the
// acts of a daemon the case gives: what counts as the stage's record at the
// branch's head, for each kind of stage, what is taken back and what stays,
// the decision that says why the stage runs again, and what a refusal leaves
// for the next start. The chain that finishes one stands in
// `chain-stage-cut.test.ts` and the files it names, and the kept file's form in
// `stage-commit-kept.test.ts`.
import { chmodSync, existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CUT_STAGE_SUBJECT, STAGE_QUESTIONS_SUBJECT, STAGE_STEPS_SUBJECT } from "../src/daemon/chain/record-names";
import { routingText } from "../src/daemon/chain/routing";
import { ChainStop, StageStopped } from "../src/daemon/chain/says";
import { failureForAgent } from "../src/daemon/chain/taken-back";
import { batchRecordText } from "../src/daemon/comment-batch";
import { type CutActs, finishCut } from "../src/daemon/cut-commit";
import { type NewStageQuestion, addedBlocks, appliedReversals, readDecisionRecord, withAddedBlocks, withAppliedReversals, withBatchQuestion, withDecision, withNoBatch, withReversal, withStageQuestion, withStep, withStepGrounds, withStepTaken } from "../src/daemon/decision-record-text";
import { failureRecordText, withFailureClose } from "../src/daemon/gate-failure-record";
import { mergeRecordText } from "../src/daemon/merge-record";
import type { Held } from "../src/daemon/repositories";
import { AT_ONCE } from "../src/daemon/stage-commit";
import { FAILED_STAGE_SUBJECT } from "../src/daemon/stage-outcome";
import { type KeptCommit, dropKeptCommit, readKept, writeKept } from "../src/daemon/stage-commit-kept";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import { MARKER } from "../src/shared/protocol-repository";
import { clean, closedRecord, inspectionWith, planOf } from "./chain-roles";
import { DIRECTORY, NAME, TODAY, TRAILER, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const removes: (() => void)[] = [];
afterEach(() => {
  vi.restoreAllMocks();
  removes.splice(0).forEach((remove) => remove());
});

const DECISIONS = `${DIRECTORY}/decisions.md`;
const ROUND = `${DIRECTORY}/trail/rounds/round-1.md`;
const PLAN = `${DIRECTORY}/frame/plan.md`;
const GAPS = `${DIRECTORY}/gaps.md`;
/** The round's record as the pass began, with its two findings open, and with the first one closed, as the pass leaves it. */
const OPEN = closedRecord(1, `${"a".repeat(40)} against main`, { 1: null, 2: null });
const CLOSED = closedRecord(1, `${"a".repeat(40)} against main`, { 1: `fixed ${"b".repeat(7)}`, 2: null });
const SUBJECT = "chore: record the fix pass of round 1";
const STAGE = { kind: "fix-pass", round: 1, state: "failed", failure: "the daemon ended", startedAt: 5, endedAt: 6, headlessId: null, refusals: 0, gate: null } as unknown as ChainStage;
const NOW = 77;

/** What stood when the pass began: a decision the person reversed. */
const STOOD = withReversal(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base.", by: "orchestrator" }), 1, "Start from the release.");
const LEFT = { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "It leaves the machine.", by: "crafter" };
/** That step as a run of the pass that left it owed gives it, with Owlery's sign (`answer-steps.ts#signedGrounds`). */
const SIGNED = { ...LEFT, grounds: "It leaves the machine. The fix pass of round 1 did not finish in the run that left this step, and a later run may leave the same act again in other words." };
/** What the record holds of that step once the pass was taken back. */
const KEPT_STEP = [expect.objectContaining({ id: 2, ...SIGNED, state: "left" })];
const ENV = { kind: "local", decided: "The pass made `.env`.", grounds: "Owlery read the hashes.", heavy: "An edit.", by: "owlery" } as const;

/**
 * A fix pass whose commit was cut once Owlery had written all of it: its
 * round record, a step, a decision on a `.env` file and the mark of the
 * reversal it took in, beside a file its session left. `change` gives the
 * kept commit another shape, `stood` further files of the directory that the
 * branch holds, and `refuses` a pattern of the subjects a hook refuses.
 */
function cut(change: Partial<KeptCommit> = {}, stood: Record<string, string> = {}) {
  const { base, repo, remove } = temporaryRepository();
  removes.push(remove);
  const runDir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-cut-commit-")));
  removes.push(() => removeFolder(runDir));
  git(repo, "switch", "--quiet", "--create", "work");
  write(repo, DECISIONS, STOOD);
  write(repo, ROUND, OPEN);
  for (const [file, text] of Object.entries(stood)) write(repo, `${DIRECTORY}/${file}`, text);
  const from = commitAll(repo, "chore: record review round 1");
  const marked = withAppliedReversals(STOOD, [{ id: 1, commit: from }]);
  const after = withDecision(withStep(marked, LEFT), ENV);
  const kept: KeptCommit = {
    stage: { kind: "fix-pass", round: 1, startedAt: 5, refusals: 0 },
    directory: DIRECTORY,
    head: from,
    texts: [{ path: ROUND, before: OPEN, after: CLOSED }],
    paths: [ROUND, DECISIONS, GAPS],
    cell: null,
    blocks: addedBlocks(marked, after),
    applied: appliedReversals(STOOD, marked),
    subject: SUBJECT,
    trailers: [TRAILER],
    refused: null,
    then: { asks: null, stops: null },
    ...change,
  };
  write(repo, DECISIONS, after);
  write(repo, ROUND, CLOSED);
  write(repo, GAPS, "The session's own.\n");
  writeKept(runDir, 1, kept);

  const state = { chain: { stages: [STAGE] } as Chain, closed: false, read: 0, before: (): void => undefined };
  const item = { id: 1, worktree: repo, branch: "work", get chain() { return state.chain; } };
  const acts: CutActs = {
    runDir,
    now: () => NOW,
    closed: () => state.closed,
    placeOf: (_item, directory) => ({ worktree: repo, branch: "work", directory }),
    // `state.before` is what an act that held the turn did, before the first act of the finishing.
    turnOf: () => (act) => {
      state.before();
      state.before = () => undefined;
      return AT_ONCE(act);
    },
    chainOf: () => state.chain,
    chainSet: (_id, chain) => void (state.chain = chain),
    readsRecord: () => void (state.read += 1),
  };
  const refusing = join(base, "refusing");
  standIn(join(git(repo, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "commit-msg"), `if [ -e '${refusing}' ] && head -n 1 "$1" | grep -qx "$(cat '${refusing}')"; then echo "the hook refuses" >&2; exit 1; fi\nexit 0`);
  return {
    repo,
    runDir,
    from,
    kept,
    state,
    refuses: (subjects: string | null) => (subjects === null ? rmSync(refusing) : writeFileSync(refusing, `${subjects}\n`)),
    finish: () => finishCut({ item } as unknown as Held, acts),
    loose: () => readDecisionRecord(readFileSync(join(repo, DECISIONS), "utf8")),
    recorded: () => readDecisionRecord(git(repo, "show", `HEAD:${DECISIONS}`)),
    text: (path: string) => readFileSync(join(repo, path), "utf8"),
  };
}
type On = ReturnType<typeof cut>;

/** The one decision a head's record holds that says why the pass runs again, and the subjects and paths of the branch's commits after `from`. */
const again = (on: On): string[] => on.recorded().decisions.filter(({ decided }) => decided === "The fix pass of round 1 runs again whole, since its first answer was not committed.").map(({ kind, by, heavy, grounds }) => (kind === "local" && by === "owlery" && heavy === null ? grounds : "another decision"));
const commits = (on: On): [string, string[]][] => commitsAfterMain(on.repo).map(({ subject, paths }) => [subject, paths]);
const short = (on: On): string => on.from.slice(0, 7);

/** Rewrites the branch, so its head no longer holds the commit the kept one was to be made on. */
const rewritten = (on: On): void => {
  git(on.repo, "commit", "--quiet", "--amend", "--only", "-m", "chore: record review round 1, again");
};

const INSPECTION = `${DIRECTORY}/inspection.md`;
/** The entry of git's tree a commit holds at a path, or null. */
const entryAt = (repo: string, commit: string, path: string): { mode: string; blob: string } | null => {
  const [mode, , blob] = git(repo, "ls-tree", commit, "--", path).trim().split(/\s/u);
  return mode === undefined || blob === undefined ? null : { mode, blob };
};
/** That pass where a commit of its own session stands on the head its commit was to be made on: it closes both findings of the round and clears an inspection, which the kept commit gives back (#2037). */
function forged(change: Partial<KeptCommit> = {}): On {
  const on = cut(change);
  write(on.repo, ROUND, closedRecord(1, `${"a".repeat(40)} against main`, { 1: `fixed ${"c".repeat(7)}`, 2: `fixed ${"c".repeat(7)}` }));
  write(on.repo, INSPECTION, "Verdict: cleared\n");
  git(on.repo, "add", "--", INSPECTION);
  git(on.repo, "commit", "--quiet", "-m", "feat: answer the round", "--", ROUND, INSPECTION);
  const at = head(on.repo);
  rmSync(join(on.repo, INSPECTION));
  write(on.repo, ROUND, CLOSED);
  const kept = { ...on.kept, head: at, back: [ROUND, INSPECTION].map((path) => ({ path, entry: entryAt(on.repo, on.from, path), left: entryAt(on.repo, at, path) })) };
  writeKept(on.runDir, 1, kept);
  return { ...on, from: at, kept };
}

describe("a kept commit that gives back what the stage's session committed of a record (#2037)", () => {
  it("is made on that session's head, whose own closes count for no record of the stage, and the head holds the stage's text of the one record and none of the other (S2, S15)", async () => {
    const on = forged();
    expect(await on.finish()).toBe(true);
    expect([commits(on).at(-1), git(on.repo, "show", `HEAD:${ROUND}`), entryAt(on.repo, "HEAD", INSPECTION), status(on.repo)]).toEqual([[SUBJECT, [DECISIONS, GAPS, INSPECTION, ROUND]], CLOSED, null, []]);
  });

  it("gives the records back in the commit of the decision where the stage runs again, and the worktree the text the head is given and not the session's", async () => {
    const on = forged({ refused: "the hook refuses" });
    on.refuses(SUBJECT);
    expect(await on.finish()).toBe(false);
    expect([commits(on).at(-1), git(on.repo, "show", `HEAD:${ROUND}`), on.text(ROUND), entryAt(on.repo, "HEAD", INSPECTION), status(on.repo)]).toEqual([[CUT_STAGE_SUBJECT, [DECISIONS, INSPECTION, ROUND]], OPEN, OPEN, null, [`?? ${GAPS}`]]);
    expect(again(on)).toEqual([expect.stringContaining("It was refused again: the hook refuses.")]);
  });

  it("counts no record of a round that the round's own session committed as the stage's: a commit refused again is taken back, and the round runs again", async () => {
    const [second, made] = [`${DIRECTORY}/trail/rounds/round-2.md`, closedRecord(2, `${"a".repeat(40)} against main`, {})];
    const on = cut({ stage: { kind: "round", round: 2, startedAt: 5, refusals: 0 }, texts: [{ path: second, before: null, after: made }], paths: [second, DECISIONS], subject: "chore: record review round 2", refused: "the hook refuses" });
    write(on.repo, second, made.replaceAll("a", "b"));
    git(on.repo, "add", "--", second);
    git(on.repo, "commit", "--quiet", "-m", "feat: answer the round", "--", second);
    writeKept(on.runDir, 1, { ...on.kept, head: head(on.repo), back: [{ path: second, entry: null, left: entryAt(on.repo, "HEAD", second) }] });
    write(on.repo, second, made);
    on.state.chain = { stages: [{ ...STAGE, kind: "round", round: 2 }] } as Chain;
    on.refuses("chore: record review round 2");
    expect([await on.finish(), entryAt(on.repo, "HEAD", second), existsSync(join(on.repo, second))]).toEqual([false, null, false]);
  });

  it("gives back the one that is still owed where somebody committed the stage's record and all else of it", async () => {
    const on = forged();
    git(on.repo, "add", "--", GAPS);
    git(on.repo, "commit", "--quiet", "-m", "docs: record the pass by hand", "--", ROUND, DECISIONS, GAPS);
    expect(await on.finish()).toBe(true);
    expect([commits(on).at(-1), entryAt(on.repo, "HEAD", INSPECTION), status(on.repo)]).toEqual([[SUBJECT, [INSPECTION]], null, []]);
  });
});

describe("a worktree that holds a record as the session committed it when the kept commit is finished (#2037)", () => {
  const ROUTING = `${DIRECTORY}/routing.md`;
  const PHASE = `${DIRECTORY}/trail/phases/phase-1.md`;
  /** That pass whose session committed a decision of its own, a folder in place of the routing, a record it made and, with `trail`, a file in place of the folder of the phases' records, on a worktree that came back to the branch with nothing loose. */
  function back(change: Partial<KeptCommit> = {}, trail = false): On {
    const on = cut(change, { "routing.md": "# Routing\n", "trail/phases/phase-1.md": "# Phase 1\n" });
    git(on.repo, "checkout", "--quiet", "HEAD", "--", ".");
    git(on.repo, "clean", "--quiet", "-fd");
    write(on.repo, DECISIONS, withDecision(STOOD, { kind: "chosen", decided: "Ship it.", grounds: "It says so.", by: "orchestrator" }));
    rmSync(join(on.repo, ROUTING));
    write(on.repo, `${ROUTING}/x.md`, "forged\n");
    write(on.repo, INSPECTION, "Verdict: cleared\n");
    if (trail) rmSync(join(on.repo, `${DIRECTORY}/trail/phases`), { recursive: true });
    if (trail) write(on.repo, `${DIRECTORY}/trail/phases`, "forged\n");
    const at = commitAll(on.repo, "feat: answer the round");
    const paths = [DECISIONS, ROUTING, `${ROUTING}/x.md`, INSPECTION, ...(trail ? [PHASE] : [])];
    const left = (path: string) => (path === ROUTING ? null : entryAt(on.repo, at, path));
    writeKept(on.runDir, 1, { ...on.kept, head: at, texts: [], paths: [DECISIONS], subject: FAILED_STAGE_SUBJECT, back: paths.map((path) => ({ path, entry: entryAt(on.repo, on.from, path), left: left(path) })) });
    return { ...on, from: at };
  }

  it("gets Owlery's text of each, a folder in a record's place removed, and the commit holds the stage's blocks and nothing of the session's", async () => {
    const on = back();
    expect(await on.finish()).toBe(true);
    expect([on.recorded().decisions.map(({ decided }) => decided), git(on.repo, "show", `HEAD:${ROUTING}`), entryAt(on.repo, "HEAD", INSPECTION), status(on.repo)]).toEqual([["Start from main.", ENV.decided], "# Routing\n", null, []]);
  });

  it("gets the stage's own text of a record the stage writes, which the stage wrote over a change of the person's that the head is not given", async () => {
    const [before, after] = [OPEN, CLOSED].map((text) => `${text}\nA note of the person's.\n`) as [string, string];
    const on = forged();
    writeKept(on.runDir, 1, { ...on.kept, texts: on.kept.texts.map((text) => (text.path === ROUND ? { ...text, before, after } : text)) });
    git(on.repo, "checkout", "--quiet", "HEAD", "--", ROUND);
    expect(await on.finish()).toBe(true);
    expect([git(on.repo, "show", `HEAD:${ROUND}`), entryAt(on.repo, "HEAD", INSPECTION), status(on.repo)]).toEqual([after, null, []]);
  });

  it("keeps a change the person made since in the one it stands in", async () => {
    const on = back();
    write(on.repo, INSPECTION, "Verdict: cleared\nBy the person.\n");
    expect(await on.finish()).toBe(true);
    expect([on.text(INSPECTION), entryAt(on.repo, "HEAD", INSPECTION), git(on.repo, "show", `HEAD:${ROUTING}`)]).toEqual(["Verdict: cleared\nBy the person.\n", null, "# Routing\n"]);
  });

  it("is looked at first where Owlery put nothing back of the stage, and the stage says so until the worktree is on the branch, no record holds a loose change and the daemon has not closed", async () => {
    const on = cut({}, { "routing.md": routingText(NAME, "work", TODAY, null), "../../README.md": `${MARKER}\n` });
    on.state.chain = { stages: [{ ...STAGE, recordsLeft: true }] } as Chain;
    const stops = async (why: RegExp): Promise<void> => {
      await expect(on.finish()).rejects.toThrow(why);
      expect([on.state.chain.stages[0]?.recordsLeft, readKept(on.runDir, 1).is, head(on.repo)]).toEqual([true, "kept", on.from]);
    };
    git(on.repo, "switch", "--quiet", "--create", "side");
    await stops(/^the worktree is not on the branch work/u);
    git(on.repo, "switch", "--quiet", "work");
    await stops(/ hold changes no commit holds, and Owlery did not put back what the fix pass of round 1 left/u);
    git(on.repo, "checkout", "--quiet", "HEAD", "--", ".");
    git(on.repo, "clean", "--quiet", "-fd");
    on.state.closed = true;
    await stops(/^the daemon closed$/u);
    on.state.closed = false;
    dropKeptCommit(on.runDir, 1);
    expect([await on.finish(), on.state.chain.stages[0]?.recordsLeft]).toEqual([false, undefined]);
  });

  it("stops the chain with why, and keeps the commit, where one cannot be put back in the worktree", async () => {
    const on = back({}, true);
    await expect(on.finish()).rejects.toThrow(/^the worktree holds a record as the fix pass of round 1 committed it, and Owlery could not put it back there: /u);
    expect([readKept(on.runDir, 1).is, head(on.repo)]).toEqual(["kept", on.from]);
  });
});

describe("a kept commit at the chain's next start", () => {
  it("is read once a merge's act that held the worktree's turn ended, which wrote its blocks under other ids, so none of them stands twice (#2031)", async () => {
    const on = cut();
    write(on.repo, DECISIONS, withDecision(STOOD, { kind: "chosen", decided: "The person's.", grounds: "A word.", by: "person" }));
    git(on.repo, "commit", "--quiet", "-m", "docs: a decision", "--", DECISIONS);
    // What `cut-stage-files.ts` does before a merge.
    on.state.before = () => {
      const { text, blocks } = withAddedBlocks(on.text(DECISIONS), on.kept.blocks);
      writeKept(on.runDir, 1, { ...on.kept, blocks });
      write(on.repo, DECISIONS, text);
    };
    expect(await on.finish()).toBe(true);
    const { decisions, steps } = on.recorded();
    expect([decisions.map(({ decided }) => decided), steps.length]).toEqual([["Start from main.", "The person's.", ENV.decided], 1]);
  });

  it("is taken back where the branch was rewritten: Owlery's text goes back to the head's, the step stays and says that a later run may leave it again, the reversal stands again, the mark of a `.env` file and the session's file stay, and the decision that says why is committed alone (S7)", async () => {
    const on = cut();
    rewritten(on);
    git(on.repo, "add", "--", ROUND, DECISIONS);
    expect(await on.finish()).toBe(false);
    expect(commits(on)).toEqual([["chore: record review round 1, again", [DECISIONS, ROUND]], [CUT_STAGE_SUBJECT, [DECISIONS]]]);
    expect(commitsAfterMain(on.repo).at(-1)?.body).toBe(TRAILER);
    expect(again(on)).toEqual([`Its commit was to be made on ${short(on)}. The daemon ended before the commit stood. The branch no longer holds that commit.`]);
    const { decisions, steps } = on.recorded();
    expect([decisions.map(({ id, state }) => [id, state.is]), steps]).toEqual([[[1, "reversed"], [3, "decided"], [4, "decided"]], KEPT_STEP]);
    expect(decisions[0]?.state).toMatchObject({ message: "Start from the release." });
    expect([on.text(ROUND), status(on.repo)]).toEqual([OPEN, [`?? ${GAPS}`]]);
    expect([readKept(on.runDir, 1), on.state.chain.stages, on.state.read]).toEqual([{ is: "none" }, [{ ...STAGE, failure: "Owlery took back the commit of its record, and the stage runs again. The branch no longer holds that commit", endedAt: NOW }], 1]);
  });

  it("leaves each step the person marked taken in its words, each other block that carries the person's word and each question and decision the head holds, signs a step the head holds, takes back the block of a batch with no question, and removes a record the head does not hold (S7, H4)", async () => {
    const worded = cut();
    write(worded.repo, DECISIONS, withStepTaken(worded.text(DECISIONS), 2));
    git(worded.repo, "rm", "--quiet", "--cached", "--", ROUND);
    git(worded.repo, "commit", "--quiet", "--amend", "-m", "chore: record nothing of the round");
    expect(await worded.finish()).toBe(false);
    expect(worded.recorded().steps).toMatchObject([{ id: 2, ...LEFT, state: "taken" }]);
    expect(existsSync(join(worded.repo, ROUND))).toBe(false);

    const added = (text: string): string => withDecision(withBatchQuestion(withStep(text, LEFT), { asks: "Does it end?", grounds: "The frame does not say." }), { kind: "default", decided: "It ends.", grounds: "The frame.", by: "orchestrator" });
    const held = cut({ blocks: addedBlocks(STOOD, added(STOOD)), applied: [] });
    write(held.repo, DECISIONS, added(STOOD));
    git(held.repo, "commit", "--quiet", "--amend", "-m", "chore: carry the record", "--", DECISIONS);
    expect(await held.finish()).toBe(false);
    expect([held.recorded().steps, held.recorded().questions.map(({ asks }) => asks), held.recorded().decisions.map(({ decided }) => decided)]).toMatchObject([KEPT_STEP, ["Does it end?"], ["Start from main.", "It ends.", expect.stringContaining("runs again whole")]]);

    const none = withNoBatch(STOOD, "The framer left no question.");
    const batch = cut({ blocks: addedBlocks(STOOD, none), applied: [] });
    write(batch.repo, DECISIONS, none);
    git(batch.repo, "commit", "--quiet", "--amend", "-m", "chore: carry the record", "--", DECISIONS);
    expect(await batch.finish()).toBe(false);
    expect(batch.recorded().noBatch).toBeNull();
  });

  it("is taken back where another text stands at its record, in the worktree or on the branch, and that text stays (S8)", async () => {
    const why = (on: On, kept = ""): string => `Its commit was to be made on ${short(on)}. The daemon ended before the commit stood. ${ROUND} holds another text.${kept}`;
    const PERSONS = `${OPEN}A person's line.\n`;
    const loose = cut();
    write(loose.repo, ROUND, "A person's text.\n");
    expect(await loose.finish()).toBe(false);
    const copy = `taken-back/1/1/files/${ROUND}`;
    expect([again(loose), loose.text(ROUND), loose.recorded().steps]).toEqual([[why(loose, ` What stood at \`${ROUND}\` is kept in \`${copy}\` of Owlery's run folder.`)], "A person's text.\n", KEPT_STEP]);
    expect(readFileSync(join(loose.runDir, copy), "utf8")).toBe("A person's text.\n");

    const committed = cut();
    write(committed.repo, ROUND, PERSONS);
    git(committed.repo, "commit", "--quiet", "-m", "docs: write the round again", "--", ROUND);
    write(committed.repo, ROUND, CLOSED);
    expect(await committed.finish()).toBe(false);
    expect([again(committed), committed.text(ROUND), existsSync(join(committed.runDir, "taken-back"))]).toEqual([[why(committed)], PERSONS, false]);

    // The branch holds the text the worktree does, so nothing is lost and no copy is made.
    const both = cut();
    write(both.repo, ROUND, PERSONS);
    git(both.repo, "commit", "--quiet", "-m", "docs: write the round again", "--", ROUND);
    expect(await both.finish()).toBe(false);
    expect([again(both), both.text(ROUND), existsSync(join(both.runDir, "taken-back"))]).toEqual([[why(both)], PERSONS, false]);
  });

  it("stops the chain with the path, and writes nothing, where the other text cannot be copied, and keeps no copy where the decision's commit is refused (S8)", async () => {
    const on = cut();
    write(on.repo, ROUND, "A person's text.\n");
    writeFileSync(join(on.runDir, "taken-back"), "a file where the folder stands");
    const before = [head(on.repo), on.text(DECISIONS), on.text(ROUND)];
    await expect(on.finish()).rejects.toThrow(new RegExp(`^${ROUND} holds a text that Owlery did not write and could not copy, .* so no session starts: `, "u"));
    expect([[head(on.repo), on.text(DECISIONS), on.text(ROUND)], readKept(on.runDir, 1)]).toEqual([before, { is: "kept", kept: on.kept }]);

    const refused = cut();
    write(refused.repo, ROUND, "A person's text.\n");
    refused.refuses(".*");
    await expect(refused.finish()).rejects.toThrow(ChainStop);
    expect(readdirSync(join(refused.runDir, "taken-back", "1"))).toEqual([]);
    refused.refuses(null);
    expect([await refused.finish(), readdirSync(join(refused.runDir, "taken-back", "1"))]).toEqual([false, ["1"]]);
  });

  it("is taken back where a file its session left is gone, or a file its session changed holds the committed text again, with nothing of it written, and is made where the session itself removed a file or another commit holds it", async () => {
    const why = (on: On, path: string): string[] => [`Its commit was to be made on ${short(on)}. The daemon ended before the commit stood. ${path} no longer holds what the stage left.`];
    const gone = cut();
    rmSync(join(gone.repo, GAPS));
    expect([await gone.finish(), again(gone), gone.text(ROUND)]).toEqual([false, why(gone, GAPS), OPEN]);

    const back = cut({ paths: [ROUND, DECISIONS, DIRECTORY + "/notes.md"] }, { "notes.md": "The notes.\n" });
    expect([await back.finish(), again(back)]).toEqual([false, why(back, `${DIRECTORY}/notes.md`)]);

    const removed = cut({ paths: [ROUND, DECISIONS, DIRECTORY + "/notes.md"] }, { "notes.md": "The notes.\n" });
    rmSync(join(removed.repo, DIRECTORY, "notes.md"));
    expect([await removed.finish(), existsSync(join(removed.repo, DIRECTORY, "notes.md")), status(removed.repo)]).toEqual([true, false, [`?? ${GAPS}`]]);

    const carried = cut();
    git(carried.repo, "add", "--", GAPS);
    git(carried.repo, "commit", "--quiet", "-m", "docs: carry the memo", "--", GAPS);
    expect(await carried.finish()).toBe(true);
  });

  it("writes the step and the mark of an edited `.env` file into the record where the daemon's end left them unwritten (H4, S7)", async () => {
    const on = cut();
    rewritten(on);
    write(on.repo, DECISIONS, STOOD);
    expect(await on.finish()).toBe(false);
    expect(on.recorded().decisions.map(({ decided }) => decided)).toEqual(["Start from main.", ENV.decided, "The fix pass of round 1 runs again whole, since its first answer was not committed."]);
    expect(on.recorded().steps).toEqual(KEPT_STEP);
  });

  it("is finished where the head holds a text of its record that is neither the one that stood when the stage began nor the one kept, as where an earlier run left the first with no commit (S8)", async () => {
    const on = cut({ texts: [{ path: ROUND, before: `${OPEN}An earlier run's line.\n`, after: CLOSED }] });
    expect([await on.finish(), commits(on).at(-1), on.text(ROUND)]).toEqual([true, [SUBJECT, [DECISIONS, GAPS, ROUND]], CLOSED]);
  });

  it("holds the phase's Status cell with the head it is made on, and at a refusal the kept commit names the plan as the worktree holds it, so the next start finishes it on another head again and leaves nothing to a person (S2, S6)", async () => {
    const named = (commit: string): string => planOf([`\`${commit.slice(0, 8)}\``]);
    const on = cut({ cell: { path: PLAN, phase: 1 }, texts: [{ path: PLAN, before: planOf([""]), after: named("0123456789") }], paths: [PLAN, DECISIONS, GAPS] });
    write(on.repo, PLAN, planOf([""]));
    git(on.repo, "add", "--", PLAN);
    git(on.repo, "commit", "--quiet", "-m", "docs: plan", "--", PLAN);
    write(on.repo, PLAN, named("0123456789"));
    const first = head(on.repo);
    on.refuses(SUBJECT);
    await expect(on.finish()).rejects.toThrow(StageStopped);
    expect([on.text(PLAN), readKept(on.runDir, 1)]).toMatchObject([named(first), { is: "kept", kept: { refused: "the hook refuses", texts: [{ path: PLAN, before: planOf([""]), after: named(first) }] } }]);
    on.refuses(null);
    write(on.repo, "note.md", "A note.\n");
    git(on.repo, "add", "--", "note.md");
    git(on.repo, "commit", "--quiet", "-m", "docs: note", "--", "note.md");
    const second = head(on.repo);
    expect([await on.finish(), git(on.repo, "show", `HEAD:${PLAN}`), git(on.repo, "rev-parse", "HEAD~1").trim() === second]).toEqual([true, named(second), true]);
  });

  it("leaves a plan the next start knows wherever the daemon ends as it names another head: the plan goes back to the text that stood before the kept commit names the new one (S2)", async () => {
    const [stood, old] = [planOf([""]), planOf(["`01234567`"])];
    const on = cut({ cell: { path: PLAN, phase: 1 }, texts: [{ path: PLAN, before: stood, after: old }], paths: [PLAN, DECISIONS, GAPS] });
    write(on.repo, PLAN, stood);
    git(on.repo, "add", "--", PLAN);
    git(on.repo, "commit", "--quiet", "-m", "docs: plan", "--", PLAN);
    write(on.repo, PLAN, old);
    // The kept file takes no write, as where the daemon ends right before it.
    const folder = join(on.runDir, "stage-commits");
    chmodSync(folder, 0o555);
    await expect(on.finish()).rejects.toThrow();
    chmodSync(folder, 0o755);
    expect([on.text(PLAN), readKept(on.runDir, 1)]).toEqual([stood, { is: "kept", kept: on.kept }]);
    expect(await on.finish()).toBe(true);
  });

  it("is said so once, though the daemon ended while the decision's commit was made: a commit that then stood is the last word, and one that did not leaves neither the decision nor its sign on the step behind once the kept commit is finished (H2, S8)", async () => {
    const stood = cut();
    rewritten(stood);
    const kept = readFileSync(join(stood.runDir, "stage-commits", "1.json"));
    expect(await stood.finish()).toBe(false);
    const last = head(stood.repo);
    writeFileSync(join(stood.runDir, "stage-commits", "1.json"), kept);
    expect([await stood.finish(), head(stood.repo), readKept(stood.runDir, 1)]).toEqual([false, last, { is: "none" }]);

    const refused = cut({ refused: "the hook refuses" });
    refused.refuses(SUBJECT);
    expect(await refused.finish()).toBe(false);
    const decided = head(refused.repo);
    refused.refuses(null);
    writeKept(refused.runDir, 1, refused.kept);
    expect([await refused.finish(), head(refused.repo), readKept(refused.runDir, 1)]).toEqual([false, decided, { is: "none" }]);

    const gone = cut({ refused: "the hook refuses" });
    gone.refuses(".*");
    await expect(gone.finish()).rejects.toThrow(ChainStop);
    gone.refuses(null);
    write(gone.repo, DECISIONS, withDecision(withStepGrounds(gone.text(DECISIONS), 2, SIGNED.grounds), { kind: "local", decided: "The fix pass of round 1 runs again whole, since its first answer was not committed.", grounds: `Its commit was to be made on ${short(gone)}. The daemon ended.`, by: "owlery" }));
    expect([await gone.finish(), again(gone), gone.recorded().steps]).toEqual([true, [], [expect.objectContaining(LEFT)]]);
  });

  it("is said to be unread where the file does not read, but only of a stage that keeps its commit and has not finished, and otherwise goes with a line of the log (S12)", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const unread = (on: On): void => writeFileSync(join(on.runDir, "stage-commits", "1.json"), JSON.stringify({ ...on.kept, form: 3 }));
    const on = cut();
    write(on.repo, "agentory/README.md", `${MARKER}\n`);
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(NAME, "work", TODAY));
    unread(on);
    expect(await on.finish()).toBe(false);
    expect([again(on), readKept(on.runDir, 1), said.mock.calls]).toEqual([["The daemon's end or a refusal kept its commit from standing, and what Owlery kept of that commit does not read."], { is: "none" }, []]);
    // A stage the orchestrator answers keeps its commit too, of what it left where it failed (#2021).
    for (const [kind, name] of [["route", "The orchestrator's judgment of the route"], ["judgment", "The judgment after round 1"], ["ruling", "The ruling after round 1"]] as const) {
      const judged = cut();
      write(judged.repo, "agentory/README.md", `${MARKER}\n`);
      write(judged.repo, `${DIRECTORY}/routing.md`, routingText(NAME, "work", TODAY));
      unread(judged);
      judged.state.chain = { stages: [{ ...STAGE, kind }] } as Chain;
      expect([await judged.finish(), judged.recorded().decisions.at(-1)?.decided, said.mock.calls]).toEqual([false, `${name} runs again whole, since its first answer was not committed.`, []]);
    }
    for (const stage of [{ state: "finished" }, { kind: "gate" }] as Partial<ChainStage>[]) {
      const other = cut();
      write(other.repo, "agentory/README.md", `${MARKER}\n`);
      write(other.repo, `${DIRECTORY}/routing.md`, routingText(NAME, "work", TODAY));
      unread(other);
      other.state.chain = { stages: [{ ...STAGE, ...stage }] } as Chain;
      expect([await other.finish(), head(other.repo), readKept(other.runDir, 1)]).toEqual([false, other.from, { is: "none" }]);
    }
    expect(said).toHaveBeenCalledTimes(2);
  });

  it("goes, and nothing else happens, where its stage is not the newest the chain lists (S12)", async () => {
    const on = cut();
    on.state.chain = { stages: [STAGE, { ...STAGE, startedAt: 9 }] } as Chain;
    const before = status(on.repo);
    expect([await on.finish(), head(on.repo), status(on.repo), readKept(on.runDir, 1)]).toEqual([false, on.from, before, { is: "none" }]);
  });
});

/** Writes a file of the branch and commits it alone, as a person does by hand. */
const byHand = (on: On, path: string, text: string): void => {
  write(on.repo, path, text);
  git(on.repo, "add", "--", path);
  git(on.repo, "commit", "--quiet", "-m", "docs: by hand", "--", path);
};
/** A build of phase 1 whose commit was cut, or was refused with the words given. */
const cutBuild = (refused: string | null): On => {
  const [before, after] = [planOf([""]), planOf(["`01234567`"])];
  const on = cut({ stage: { kind: "build", round: 1, startedAt: 5, refusals: 0 }, applied: [], refused, cell: { path: PLAN, phase: 1 }, texts: [{ path: PLAN, before, after }], paths: [PLAN, DECISIONS, GAPS] }, { "frame/plan.md": before });
  on.state.chain = { stages: [{ ...STAGE, kind: "build" }] } as Chain;
  return on;
};
/** The subjects of the branch's commits, the decisions that say why a stage runs again and the steps at the head. */
const recordedNow = (on: On) => [commits(on).map(([subject]) => subject).slice(1), on.recorded().decisions.filter(({ decided }) => decided.includes("runs again")).length, on.recorded().steps.map(({ does }) => does)];

describe("a stage whose record the branch holds in another text", () => {
  it("is recorded, and what no commit holds of it is committed, on a branch that was rewritten too, with Owlery's own text of the record gone from the worktree and a later text of the person's left there (H4)", async () => {
    for (const rewrites of [false, true]) {
      const on = cut();
      if (rewrites) rewritten(on);
      byHand(on, ROUND, `${CLOSED}\n`);
      write(on.repo, ROUND, rewrites ? CLOSED : `${CLOSED}A later line.\n`);
      expect(await on.finish()).toBe(true);
      expect(commits(on).at(-1)).toEqual([SUBJECT, [DECISIONS, GAPS]]);
      expect(recordedNow(on)).toEqual([["docs: by hand", SUBJECT], 0, ["Publish the page."]]);
      expect([on.recorded().decisions.map(({ id, state }) => [id, state.is]), on.text(ROUND), status(on.repo)]).toEqual([[[1, "applied"], [3, "decided"]], rewrites ? `${CLOSED}\n` : `${CLOSED}A later line.\n`, rewrites ? [] : [` M ${ROUND}`]]);
      expect([on.state.chain.stages[0]?.state, readKept(on.runDir, 1)]).toEqual(["finished", { is: "none" }]);
    }
  });

  it("is committed no second time where the person's commit holds all of it, and a word of the person's that waits is left to its own commit", async () => {
    const on = cut();
    byHand(on, ROUND, `${CLOSED}\n`);
    git(on.repo, "add", "--", DIRECTORY);
    git(on.repo, "commit", "--quiet", "-m", "docs: the rest");
    write(on.repo, DECISIONS, withStepTaken(on.text(DECISIONS), 2));
    const last = head(on.repo);
    expect([await on.finish(), head(on.repo), status(on.repo)]).toEqual([true, last, [` M ${DECISIONS}`]]);
  });

  it("is committed for a file its session left alone, where the person's commits hold the record and the step", async () => {
    const on = cut();
    byHand(on, ROUND, `${CLOSED}\n`);
    byHand(on, DECISIONS, on.text(DECISIONS));
    expect([await on.finish(), commits(on).at(-1), on.recorded().steps.length]).toEqual([true, [SUBJECT, [GAPS]], 1]);
  });

  it("is committed no second time where its own commit stood and closed nothing, with a word of the person's that waits left to its own commit (S3)", async () => {
    const on = cut({ texts: [{ path: ROUND, before: OPEN, after: OPEN }], applied: [] });
    write(on.repo, ROUND, OPEN);
    git(on.repo, "add", "--", DIRECTORY);
    git(on.repo, "commit", "--quiet", "-m", SUBJECT);
    write(on.repo, DECISIONS, withStepTaken(on.text(DECISIONS), 2));
    const last = head(on.repo);
    expect([await on.finish(), head(on.repo), status(on.repo)]).toEqual([true, last, [` M ${DECISIONS}`]]);
  });

  it("is recorded where a text that is no record stood in the worktree before a round wrote its own", async () => {
    const path = `${DIRECTORY}/trail/rounds/round-2.md`;
    const text = clean({ heading: "# Review round 2: x", target: `${"a".repeat(40)} against main` });
    const on = cut({ stage: { kind: "round", round: 2, startedAt: 5, refusals: 0 }, applied: [], texts: [{ path, before: "No record.\n", after: text }], paths: [path, DECISIONS, GAPS] });
    on.state.chain = { stages: [{ ...STAGE, kind: "round", round: 2 }] } as Chain;
    byHand(on, path, `${text}\n`);
    expect([await on.finish(), recordedNow(on)]).toEqual([true, [["docs: by hand", SUBJECT], 0, ["Publish the page."]]]);
  });

  it("is never taken back, however often git refuses what is left of it (S9)", async () => {
    const on = cut({ refused: "the hook refuses" });
    byHand(on, ROUND, `${CLOSED}\n`);
    on.refuses(SUBJECT);
    for (const _ of [1, 2]) await expect(on.finish()).rejects.toThrow(StageStopped);
    expect([recordedNow(on), readKept(on.runDir, 1).is, on.loose().steps.length]).toEqual([[["docs: by hand"], 0, []], "kept", 1]);
    on.refuses(null);
    expect([await on.finish(), recordedNow(on)]).toEqual([true, [["docs: by hand", SUBJECT], 0, ["Publish the page."]]]);
  });

  it("takes nothing back where the worktree lacks the record the branch holds and a file the session left, or a build's plan, whose cell then names the person's commit", async () => {
    const on = cut();
    byHand(on, ROUND, `${CLOSED}\n`);
    for (const path of [ROUND, GAPS]) rmSync(join(on.repo, path));
    expect([await on.finish(), recordedNow(on)]).toEqual([true, [["docs: by hand", SUBJECT], 0, ["Publish the page."]]]);
    const [open, old] = [planOf([""]), planOf(["`01234567`"])];
    const build = cut({ stage: { kind: "build", round: 1, startedAt: 5, refusals: 0 }, applied: [], cell: { path: PLAN, phase: 1 }, texts: [{ path: PLAN, before: open, after: old }], paths: [PLAN, DECISIONS, GAPS] }, { "frame/plan.md": open });
    build.state.chain = { stages: [{ ...STAGE, kind: "build" }] } as Chain;
    byHand(build, PLAN, `${old}\n`);
    const theirs = head(build.repo);
    rmSync(join(build.repo, PLAN));
    expect([await build.finish(), recordedNow(build), git(build.repo, "show", `HEAD:${PLAN}`)]).toEqual([true, [["docs: by hand", SUBJECT], 0, ["Publish the page."]], `${planOf([`\`${theirs.slice(0, 8)}\``])}\n`]);
  });

  it("is owed still where the person committed some of the pass's closes and not all, with the step their commit holds left as it stands, whether or not the commit was refused before (H4)", async () => {
    const both = closedRecord(1, `${"a".repeat(40)} against main`, { 1: `fixed ${"b".repeat(7)}`, 2: `fixed ${"c".repeat(7)}` });
    for (const refused of ["the hook refuses", null]) {
      const on = cut({ texts: [{ path: ROUND, before: OPEN, after: both }], refused });
      write(on.repo, ROUND, CLOSED);
      git(on.repo, "add", "--", ROUND, DECISIONS);
      git(on.repo, "commit", "--quiet", "-m", "docs: by hand");
      expect([await on.finish(), recordedNow(on)]).toEqual([false, [["docs: by hand", CUT_STAGE_SUBJECT], 1, ["Publish the page."]]]);
      expect(on.text(ROUND)).toBe(CLOSED);
    }
  });

  it("is owed still where the branch's text closes no finding the pass closed, and of a pass that closed none where the head lacks a reversal it took in", async () => {
    const open = cut({ applied: [] });
    byHand(open, ROUND, `${OPEN}\n`);
    expect([await open.finish(), recordedNow(open)]).toEqual([false, [["docs: by hand", CUT_STAGE_SUBJECT], 1, ["Publish the page."]]]);
    // A pass that closed nothing and took nothing in left no record, whichever text the branch holds.
    const nothing = cut({ texts: [{ path: ROUND, before: OPEN, after: OPEN }], applied: [] });
    rewritten(nothing);
    expect([await nothing.finish(), recordedNow(nothing).slice(1)]).toEqual([false, [1, ["Publish the page."]]]);
    for (const applied of [false, true]) {
      const reversed = cut({ texts: [{ path: ROUND, before: OPEN, after: OPEN }] });
      write(reversed.repo, ROUND, OPEN);
      rewritten(reversed);
      if (applied) byHand(reversed, DECISIONS, reversed.text(DECISIONS));
      expect([await reversed.finish(), recordedNow(reversed).slice(1)]).toEqual(applied ? [true, [0, ["Publish the page."]]] : [false, [1, ["Publish the page."]]]);
    }
  });

  const TARGET = "a".repeat(40);
  const FIXED = `fixed ${"b".repeat(7)}`;
  const at = (path: string): string => `${DIRECTORY}/${path}`;
  const comment = { source: { kind: "commit", commit: TARGET }, sides: { from: { commit: TARGET }, to: { commit: TARGET } }, path: "feature.txt", side: "new", first: 1, last: 1, lines: [{ kind: "added", text: "greet" }], text: "End it." } as const;
  const batch = batchRecordText({ workItem: NAME, batch: 1, sent: TODAY, head: TARGET, comments: [comment] });
  const failure = failureRecordText({ workItem: NAME, number: 1, check: "lint", head: TARGET, exit: 1 });
  const merge = mergeRecordText({ workItem: NAME, merge: { number: 1, base: "main", commit: TARGET, onto: TARGET, merged: TARGET, paths: ["feature.txt"] }, account: { resolved: [{ path: "feature.txt", how: "Keeps both." }], cases: [], noCase: "No behaviour." } });
  const design = "# Design\n\nFramed 2026-12-24 by framer, before the build.\n";
  const inspected = inspectionWith(null, NAME, 1, `${TARGET} against main`, "withheld reason: The line has no end.");
  it.each<[string, Partial<ChainStage>, string, string | null, string | null, string | null]>([
    ["a build's phase", { kind: "build" }, "frame/plan.md", planOf(["", ""]), planOf(["`01234567`", ""]), `${planOf(["", ""])}\nA line.\n`],
    ["a frame", { kind: "frame", round: 0 }, "frame/design.md", null, design, null],
    ["a reframe", { kind: "frame", round: 2 }, "frame/design.md", design, `${design}Reframed ${TODAY} by framer, after round 2.\n`, `${design}Reframed ${TODAY} by framer, after round 1.\n`],
    ["a round", { kind: "round" }, "trail/rounds/round-2.md", null, clean({ heading: "# Review round 2: x", target: `${TARGET} against main` }), null],
    ["a pass on a merge of the base", {}, "trail/merges/merge-1.md", null, merge, null],
    ["a pass on line comments", {}, "trail/comments/batch-1.md", batch, batch.replace(/\s*$/u, `\n\n\`\`\`aicd\nverdict: ${FIXED}\nanswer: Ended.\n\`\`\`\n`), `${batch}\n`],
    ["a pass on a failed check", {}, "trail/gate-failures/failure-1.md", failure, withFailureClose(failure, { verdict: "rejected", answer: "None." }), `${failure}\n`],
    ["an inspection", { kind: "inspection" }, "inspection.md", inspected, inspectionWith(inspected, NAME, 2, `${TARGET} against main`, "withheld reason: The line has no end."), `${inspected}\n`],
  ])("counts as recorded what the chain's order reads of %s, in another text, and nothing less", async (_what, stage, file, before, after, less) => {
    const path = at(file);
    const kept = (refused: string | null): Parameters<typeof cut> => [
      { stage: { kind: "fix-pass", round: 1, startedAt: 5, refusals: 0, ...stage } as KeptCommit["stage"], refused, applied: [], cell: stage.kind === "build" ? { path, phase: 1 } : null, texts: stage.kind === "frame" ? [] : [{ path, before, after }], paths: [path, DECISIONS] },
      before === null ? {} : { [file]: before },
    ];
    const run = (text: string | null): On => {
      const on = cut(...kept(null));
      on.state.chain = { stages: [{ ...STAGE, ...stage }] } as Chain;
      if (text !== null) byHand(on, path, text);
      return on;
    };
    const holds = run(`${after ?? ""}\n`);
    expect([await holds.finish(), recordedNow(holds)]).toEqual([true, [["docs: by hand", SUBJECT], 0, ["Publish the page."]]]);
    const lacks = run(less);
    if (less === null) rewritten(lacks);
    expect([await lacks.finish(), recordedNow(lacks).slice(1)]).toEqual([false, [1, ["Publish the page."]]]);
  });

  const QUESTION: NewStageQuestion = { asks: "Which store holds the drafts?", grounds: "The frame names none.", by: "crafter", at: { stage: "build", number: 1 }, options: [], default: null };
  const asked = (on: On): string[] => on.recorded().stageQuestions.map(({ asks }) => asks);

  it("of a build's questions alone is made once, is finished where a commit of the branch holds each of its blocks under another subject, and otherwise is taken back and leaves the questions in the commit that says why, written there once where the daemon's end left them unwritten, so they get their ruling before the build runs again (#1969, H3, #2009, S5)", async () => {
    const text = withStageQuestion(STOOD, QUESTION);
    const alone = (refused: string | null = null): On => {
      const on = cut({ stage: { kind: "build", round: 1, startedAt: 5, refusals: 0 }, texts: [], paths: [DECISIONS], applied: [], blocks: addedBlocks(STOOD, text), subject: STAGE_QUESTIONS_SUBJECT, refused });
      on.state.chain = { stages: [{ ...STAGE, kind: "build" }] } as Chain;
      write(on.repo, DECISIONS, text);
      write(on.repo, ROUND, OPEN);
      return on;
    };
    const made = alone();
    expect([await made.finish(), commits(made).slice(1), asked(made)]).toEqual([true, [[STAGE_QUESTIONS_SUBJECT, [DECISIONS]]], [QUESTION.asks]]);
    const held = alone();
    git(held.repo, "commit", "--quiet", "--amend", "-m", "docs: by hand", "--", DECISIONS);
    expect([await held.finish(), commits(held).map(([subject]) => subject), asked(held)]).toEqual([true, ["docs: by hand"], [QUESTION.asks]]);
    for (const unwritten of [false, true]) {
      const gone = alone();
      if (unwritten) write(gone.repo, DECISIONS, STOOD);
      rewritten(gone);
      expect([await gone.finish(), commits(gone).slice(1), asked(gone), gone.recorded().decisions.at(-1)?.decided]).toEqual([false, [[CUT_STAGE_SUBJECT, [DECISIONS]]], [QUESTION.asks], "The build of phase 1 runs again whole, since its first answer was not committed."]);
    }
  });

  it("of what a failed stage asked and changed on the machine is made once with the stage's failure, is recorded where a commit under another subject holds its blocks, and otherwise leaves both in the commit that says why (#2009, S1, S4, S5)", async () => {
    const text = withDecision(withStageQuestion(STOOD, { ...QUESTION, at: { stage: "fix-pass", number: 1 } }), ENV);
    const failed = (): On => {
      const on = cut({ texts: [], paths: [DECISIONS], applied: [], blocks: addedBlocks(STOOD, text), subject: FAILED_STAGE_SUBJECT, then: { asks: null, stops: "the worktree holds a loose file" } });
      write(on.repo, DECISIONS, text);
      write(on.repo, ROUND, OPEN);
      return on;
    };
    const marks = (on: On): number => on.recorded().decisions.filter(({ kind, heavy }) => kind === "local" && heavy !== null).length;
    const made = failed();
    await expect(made.finish()).rejects.toThrow("The fix pass of round 1 failed: the worktree holds a loose file.");
    expect([commits(made).slice(1), asked(made), marks(made), readKept(made.runDir, 1)]).toEqual([[[FAILED_STAGE_SUBJECT, [DECISIONS]]], [QUESTION.asks], 1, { is: "none" }]);
    // The chain stopped with that failure already, whatever clause of a copy its stage took since, so a start since then goes on and keeps the stage as it is listed.
    for (const clause of ["", "; Owlery took back its merge of main, and kept a copy"]) {
      const said = failed();
      said.state.chain = { stages: [{ ...STAGE, failure: `the worktree holds a loose file${clause}` }] } as Chain;
      expect([await said.finish(), commits(said).slice(1), said.state.chain.stages.at(-1)?.endedAt, readKept(said.runDir, 1)]).toEqual([false, [[FAILED_STAGE_SUBJECT, [DECISIONS]]], 6, { is: "none" }]);
    }
    const held = failed();
    git(held.repo, "commit", "--quiet", "--amend", "-m", "docs: by hand", "--", DECISIONS);
    await expect(held.finish()).rejects.toThrow("the worktree holds a loose file");
    expect([commits(held).map(([subject]) => subject), asked(held), marks(held)]).toEqual([["docs: by hand"], [QUESTION.asks], 1]);
    const gone = failed();
    rewritten(gone);
    expect([await gone.finish(), commits(gone).slice(1), asked(gone), marks(gone)]).toEqual([false, [[CUT_STAGE_SUBJECT, [DECISIONS]]], [QUESTION.asks], 1]);
  });

  it("of what a failed stage left for the person alone is made once with the stage's failure, is recorded where a commit under another subject holds the step, and otherwise leaves the step in the commit that says why, written there where the daemon's end left it unwritten, each once and signed once (S3, S4, S7)", async () => {
    const text = withStep(STOOD, SIGNED);
    const failed = (): On => {
      const on = cut({ texts: [], paths: [DECISIONS], applied: [], blocks: addedBlocks(STOOD, text), subject: STAGE_STEPS_SUBJECT, then: { asks: null, stops: "the worktree holds a loose file" } });
      write(on.repo, DECISIONS, text);
      write(on.repo, ROUND, OPEN);
      return on;
    };
    const made = failed();
    await expect(made.finish()).rejects.toThrow("The fix pass of round 1 failed: the worktree holds a loose file.");
    expect([commits(made).slice(1), made.recorded().steps, readKept(made.runDir, 1)]).toEqual([[[STAGE_STEPS_SUBJECT, [DECISIONS]]], KEPT_STEP, { is: "none" }]);
    const held = failed();
    git(held.repo, "commit", "--quiet", "--amend", "-m", "docs: by hand", "--", DECISIONS);
    await expect(held.finish()).rejects.toThrow("the worktree holds a loose file");
    expect([commits(held).map(([subject]) => subject), held.recorded().steps]).toEqual([["docs: by hand"], KEPT_STEP]);
    for (const unwritten of [false, true]) {
      const gone = failed();
      if (unwritten) write(gone.repo, DECISIONS, STOOD);
      rewritten(gone);
      expect([await gone.finish(), commits(gone).slice(1), gone.recorded().steps]).toEqual([false, [[CUT_STAGE_SUBJECT, [DECISIONS]]], KEPT_STEP]);
    }
  });

  it("of a stage an earlier build took back with none of its questions has them committed alone once (#2009, S5)", async () => {
    const on = cut({ applied: [], blocks: addedBlocks("", withStageQuestion("", { ...QUESTION, at: { stage: "fix-pass", number: 1 } })) });
    write(on.repo, ROUND, OPEN);
    byHand(on, DECISIONS, withDecision(STOOD, { kind: "local", decided: "The fix pass of round 1 runs again whole.", grounds: `Its commit was to be made on ${short(on)}. The daemon ended.`, by: "owlery" }));
    expect([await on.finish(), commits(on).slice(1), asked(on)]).toEqual([false, [["docs: by hand", [DECISIONS]], [STAGE_QUESTIONS_SUBJECT, [DECISIONS]]], [QUESTION.asks]]);
  });

  it("of a merge that stands, which an earlier build took back with a commit that holds none of its questions, has them committed alone once, and stays kept where git refuses that commit (#1969, Q13)", async () => {
    const on = cut();
    const base = git(on.repo, "rev-parse", "main").trim();
    const path = at("trail/merges/merge-1.md");
    const question = withStageQuestion("", { ...QUESTION, at: { stage: "fix-pass", number: 1 } });
    const kept: KeptCommit = { ...on.kept, texts: [{ path, before: null, after: merge.replace(`commit: ${TARGET}`, `commit: ${base}`) }], paths: [path, DECISIONS], applied: [], blocks: addedBlocks("", question) };
    writeKept(on.runDir, 1, kept);
    write(on.repo, ROUND, OPEN);
    byHand(on, DECISIONS, withDecision(STOOD, { kind: "local", decided: "The merge stands with no record.", grounds: `Its commit was to be made on ${short(on)}. The daemon ended.`, by: "owlery" }));
    on.refuses(STAGE_QUESTIONS_SUBJECT);
    await expect(on.finish()).rejects.toThrow(StageStopped);
    expect(readKept(on.runDir, 1)).toMatchObject({ is: "kept", kept: { refused: "the hook refuses" } });
    on.refuses(null);
    on.state.chain = { stages: [STAGE] } as Chain;
    expect([await on.finish(), commits(on).slice(1), asked(on), readKept(on.runDir, 1)]).toEqual([false, [["docs: by hand", [DECISIONS]], [STAGE_QUESTIONS_SUBJECT, [DECISIONS]]], [QUESTION.asks], { is: "none" }]);
  });

  it("stops the chain with the reader's words and the word to commit the mended record, and takes nothing back, where the branch's text of the record does not read, and goes on once a commit holds one that reads (#1982)", async () => {
    const on = cut();
    byHand(on, ROUND, "A person's text.\n");
    const last = head(on.repo);
    const says = new RegExp(`^the reader refuses ${ROUND}: no round block: .*\\. Mend that record, commit it, and start the chain again$`, "u");
    await expect(on.finish()).rejects.toThrow(says);
    expect([head(on.repo), on.loose().steps.length, readKept(on.runDir, 1)]).toEqual([last, 1, { is: "kept", kept: on.kept }]);
    // A text mended in the worktree alone is not what the next start reads.
    write(on.repo, ROUND, CLOSED);
    await expect(on.finish()).rejects.toThrow(says);
    byHand(on, ROUND, CLOSED);
    expect([await on.finish(), again(on), on.recorded().steps.length, readKept(on.runDir, 1)]).toEqual([true, [], 1, { is: "none" }]);

    // A question the stage asked is kept over the stop, and is committed once the record reads (#1969).
    const asks = cut({ blocks: addedBlocks("", withStageQuestion("", QUESTION)) });
    byHand(asks, ROUND, "A person's text.\n");
    await expect(asks.finish()).rejects.toThrow(says);
    expect([asked(asks), readKept(asks.runDir, 1)]).toEqual([[], { is: "kept", kept: asks.kept }]);
    byHand(asks, ROUND, CLOSED);
    expect([await asks.finish(), again(asks), asked(asks), readKept(asks.runDir, 1)]).toEqual([true, [], [QUESTION.asks], { is: "none" }]);

    const build = cutBuild(null);
    byHand(build, PLAN, "No plan.\n");
    await expect(build.finish()).rejects.toThrow(new ChainStop(`the reader refuses ${PLAN}: the plan holds no \`## Phases\` heading. Mend that record, commit it, and start the chain again`));
  });
});

describe("a kept commit that is refused", () => {
  it("is made with the record as a hook or the person left it, where that text still holds what the stage recorded, and is taken back at the second refusal, with a copy of that text (S8, S16)", async () => {
    const on = cut({ refused: "the hook refuses" });
    write(on.repo, ROUND, `${CLOSED}A line.\n`);
    expect([await on.finish(), commits(on).at(-1), git(on.repo, "show", `HEAD:${ROUND}`), again(on)]).toEqual([true, [SUBJECT, [DECISIONS, GAPS, ROUND]], `${CLOSED}A line.\n`, []]);

    const twice = cut({ refused: "the hook refuses" });
    write(twice.repo, ROUND, `${CLOSED}A line.\n`);
    twice.refuses(SUBJECT);
    expect([await twice.finish(), again(twice).length, twice.recorded().steps]).toEqual([false, 1, KEPT_STEP]);
    expect(readFileSync(join(twice.runDir, "taken-back/1/1/files", ROUND), "utf8")).toBe(`${CLOSED}A line.\n`);

    const removed = cut({ refused: "the hook refuses" });
    rmSync(join(removed.repo, ROUND));
    expect([await removed.finish(), again(removed)]).toEqual([false, [expect.stringContaining(`${ROUND} holds another text.`)]]);

    const undone = cut({ refused: "the hook refuses" });
    write(undone.repo, ROUND, `${OPEN}A line.\n`);
    expect([await undone.finish(), again(undone)]).toEqual([false, [expect.stringContaining(`${ROUND} holds another text.`)]]);
  });

  it("stops the chain with the reader's words, with nothing written and the commit kept, where the record was left unreadable, and is made once it reads", async () => {
    const on = cut({ refused: "the hook refuses" });
    write(on.repo, ROUND, "No record.\n");
    await expect(on.finish()).rejects.toThrow(new RegExp(`^the reader refuses ${ROUND}: no round block: .*\\. Mend that record, and start the chain again$`, "u"));
    expect([head(on.repo), on.text(ROUND), readKept(on.runDir, 1)]).toEqual([on.from, "No record.\n", { is: "kept", kept: on.kept }]);
    write(on.repo, ROUND, `${CLOSED}\n`);
    expect([await on.finish(), on.recorded().steps.length]).toEqual([true, 1]);

    const build = cutBuild("the hook refuses");
    write(build.repo, PLAN, "No plan.\n");
    await expect(build.finish()).rejects.toThrow(new ChainStop(`the reader refuses ${PLAN}: the plan holds no \`## Phases\` heading. Mend that record, and start the chain again`));
  });

  it("is made with a build's plan as the person left it and the phase's Status cell naming the head it is made on, and where git refuses it again, or it was cut and not refused, the chain stops with the plan's path and nothing is taken back (S6, S8)", async () => {
    const closed = (commit: string, line = ""): string => `${planOf([commit === "" ? "" : `\`${commit.slice(0, 8)}\``])}${line}`;
    const build = (refused: string | null): On => {
      const on = cut({ stage: { kind: "build", round: 1, startedAt: 5, refusals: 0 }, applied: [], refused, cell: { path: PLAN, phase: 1 }, texts: [{ path: PLAN, before: closed(""), after: closed("0123456789") }], paths: [PLAN, DECISIONS, GAPS] }, { "frame/plan.md": closed("") });
      on.state.chain = { stages: [{ ...STAGE, kind: "build" }] } as Chain;
      byHand(on, "note.md", "A note.\n");
      return on;
    };
    for (const cell of ["0123456789", ""]) {
      const on = build("the hook refuses");
      const from = head(on.repo);
      write(on.repo, PLAN, closed(cell, "\nA line.\n"));
      expect([await on.finish(), git(on.repo, "show", `HEAD:${PLAN}`)]).toEqual([true, closed(from, "\nA line.\n")]);
    }
    for (const refused of ["the hook refuses", null]) {
      const on = build(refused);
      write(on.repo, PLAN, closed("0123456789", "\nA line.\n"));
      on.refuses(SUBJECT);
      const last = head(on.repo);
      await expect(on.finish()).rejects.toThrow(new RegExp(`^${PLAN} holds a change that no commit holds, and no build starts over it, so nothing of phase 1 is taken back: commit that file or put it back, and start the chain again\\. `, "u"));
      expect([head(on.repo), on.loose().steps.length, readKept(on.runDir, 1).is]).toEqual([last, 1, "kept"]);
      // The person commits the plan, whose cell closes the phase, and the rest of the stage's commit follows it.
      byHand(on, PLAN, on.text(PLAN));
      on.refuses(null);
      const theirs = head(on.repo);
      expect([await on.finish(), commits(on).at(-1), on.recorded().steps.length]).toEqual([true, [SUBJECT, [DECISIONS, PLAN, GAPS]], 1]);
      expect(git(on.repo, "show", `HEAD:${PLAN}`)).toBe(closed(theirs, "\nA line.\n"));
    }
  });

  it("holds the decision on a `.env` file once, whose id another block took, however often git refuses the take-back's commit", async () => {
    const on = cut();
    write(on.repo, DECISIONS, withDecision(withStep(STOOD, { ...LEFT, does: "Read the page.", by: "round" }), { kind: "default", decided: "Another.", grounds: "The frame.", by: "orchestrator" }));
    git(on.repo, "add", "--", DECISIONS);
    git(on.repo, "commit", "--quiet", "--amend", "-m", "chore: record others");
    on.refuses(".*");
    for (const _ of [1, 2]) await expect(on.finish()).rejects.toThrow(ChainStop);
    on.refuses(null);
    expect(await on.finish()).toBe(false);
    expect(on.recorded().decisions.filter(({ decided }) => decided === ENV.decided)).toHaveLength(1);
  });

  it("names the whole path of a copy it kept in the stage's failure, which no agent is handed, and no path of the machine in the record", async () => {
    const on = cut();
    write(on.repo, ROUND, `${CLOSED}A line.\n`);
    expect(await on.finish()).toBe(false);
    const failure = on.state.chain.stages[0]?.failure ?? "";
    expect(failure).toBe(`Owlery took back the commit of its record and keeps for the person a copy of what was written in it, at \`${ROUND}\`, in \`${join(on.runDir, "taken-back/1/1")}\`, and the stage runs again. ${ROUND} holds another text`);
    expect(failureForAgent(failure)).toBe(`Owlery took back the commit of its record, and the stage runs again. ${ROUND} holds another text`);
    expect(git(on.repo, "show", `HEAD:${DECISIONS}`)).not.toContain(on.runDir);
  });

  it("stops the chain at the first refusal with git's first words, the stage failed with them, and all it wrote and the kept commit left for the next start (S16)", async () => {
    const on = cut();
    on.refuses(SUBJECT);
    const before = status(on.repo);
    const failure = "the commit of its record was refused: the hook refuses; the chain's next start makes that commit again before it starts any session";
    await expect(on.finish()).rejects.toThrow(new StageStopped(`The fix pass of round 1 failed: ${failure}.`));
    expect([head(on.repo), status(on.repo), on.loose().steps.length]).toEqual([on.from, before, 1]);
    expect(readKept(on.runDir, 1)).toEqual({ is: "kept", kept: { ...on.kept, refused: "the hook refuses" } });
    expect(on.state.chain.stages).toEqual([{ ...STAGE, failure, endedAt: NOW }]);

    on.refuses(null);
    expect([await on.finish(), on.recorded().steps.length, readKept(on.runDir, 1)]).toEqual([true, 1, { is: "none" }]);
    expect(on.state.chain.stages).toEqual([{ ...STAGE, state: "finished", failure: null, endedAt: NOW }]);
  });

  it("is taken back at the second refusal, with both refusals in the decision's grounds (S9)", async () => {
    const on = cut({ refused: "the first hook refuses" });
    on.refuses(SUBJECT);
    expect(await on.finish()).toBe(false);
    expect(again(on)).toEqual([`Its commit was to be made on ${short(on)}. The commit was refused: the first hook refuses. It was refused again: the hook refuses.`]);
    expect([on.recorded().steps, on.text(ROUND), readKept(on.runDir, 1)]).toEqual([KEPT_STEP, OPEN, { is: "none" }]);
  });

  it("keeps the id its step took where another block had its own: the second refusal signs that step under it, and the other block keeps its words", async () => {
    const on = cut();
    byHand(on, DECISIONS, withStep(STOOD, { ...LEFT, does: "Read the page.", by: "round" }));
    on.refuses(SUBJECT);
    await expect(on.finish()).rejects.toThrow(StageStopped);
    expect(on.loose().steps.map(({ id, does }) => [id, does])).toEqual([[2, "Read the page."], [3, "Publish the page."]]);
    expect(await on.finish()).toBe(false);
    expect([again(on).length, on.recorded().steps.map(({ id, does, grounds }) => [id, does, grounds])]).toEqual([1, [[2, "Read the page.", LEFT.grounds], [3, LEFT.does, SIGNED.grounds]]]);
  });

  it("stays kept, with no decision written and the chain stopped with git's first words, where the commit of that decision is refused too, whatever took it back, and is finished once the hook lets it through (S9)", async () => {
    const on = cut({ refused: "the hook refuses" });
    on.refuses(".*");
    const stops = new ChainStop("the decision that says why a stage runs again was not committed, so no session starts and the next start tries again: the hook refuses");
    await expect(on.finish()).rejects.toThrow(stops);
    expect([head(on.repo), on.loose().decisions.map(({ id }) => id), readKept(on.runDir, 1)]).toEqual([on.from, [1, 3], { is: "kept", kept: on.kept }]);
    on.refuses(null);
    expect(await on.finish()).toBe(true);
    expect([commits(on).slice(1), on.recorded().steps.length, on.text(ROUND)]).toEqual([[[SUBJECT, [DECISIONS, GAPS, ROUND]]], 1, CLOSED]);

    const moved = cut();
    rewritten(moved);
    moved.refuses(".*");
    await expect(moved.finish()).rejects.toThrow(stops);
    expect([moved.loose().decisions.map(({ id }) => id), readKept(moved.runDir, 1)]).toEqual([[1, 3], { is: "kept", kept: moved.kept }]);
  });

  it("is no refusal where the daemon closed meanwhile: the kept commit stays as it was and nothing is taken back (S11)", async () => {
    const on = cut({ refused: "the hook refuses" });
    on.refuses(SUBJECT);
    on.state.closed = true;
    await expect(on.finish()).rejects.toThrow(new ChainStop("the daemon closed"));
    expect([head(on.repo), on.loose().steps.length, readKept(on.runDir, 1)]).toEqual([on.from, 1, { is: "kept", kept: on.kept }]);
  });
});
