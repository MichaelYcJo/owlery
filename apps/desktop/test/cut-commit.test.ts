// layer: process
// A stage's kept commit that cannot be finished, or that is refused
// (`src/daemon/cut-commit.ts#finishCut`, #1940), over a repository and the
// acts of a daemon the case gives: what is taken back and what stays, the
// decision that says why the stage runs again, and what a refusal leaves for
// the next start. The chain that finishes one stands in
// `chain-stage-cut.test.ts` and the files it names, and the kept file's form in
// `stage-commit-kept.test.ts`.
import { chmodSync, existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CUT_STAGE_SUBJECT } from "../src/daemon/chain/record-names";
import { routingText } from "../src/daemon/chain/routing";
import { ChainStop, StageStopped } from "../src/daemon/chain/says";
import { type CutActs, finishCut } from "../src/daemon/cut-commit";
import { addedBlocks, appliedReversals, readDecisionRecord, withAppliedReversals, withBatchQuestion, withDecision, withNoBatch, withReversal, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import type { Held } from "../src/daemon/repositories";
import { AT_ONCE } from "../src/daemon/stage-commit";
import { type KeptCommit, readKept, writeKept } from "../src/daemon/stage-commit-kept";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import { MARKER } from "../src/shared/protocol-repository";
import { planOf } from "./chain-roles";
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
const SUBJECT = "chore: record the fix pass of round 1";
const STAGE = { kind: "fix-pass", round: 1, state: "failed", failure: "the daemon ended", startedAt: 5, endedAt: 6, headlessId: null, refusals: 0, gate: null } as unknown as ChainStage;
const NOW = 77;

/** What stood when the pass began: a decision the person reversed. */
const STOOD = withReversal(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base.", by: "orchestrator" }), 1, "Start from the release.");
const LEFT = { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "It leaves the machine.", by: "crafter" };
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
  write(repo, ROUND, "The round.\n");
  for (const [file, text] of Object.entries(stood)) write(repo, `${DIRECTORY}/${file}`, text);
  const from = commitAll(repo, "chore: record review round 1");
  const marked = withAppliedReversals(STOOD, [{ id: 1, commit: from }]);
  const after = withDecision(withStep(marked, LEFT), ENV);
  const kept: KeptCommit = {
    stage: { kind: "fix-pass", round: 1, startedAt: 5, refusals: 0 },
    directory: DIRECTORY,
    head: from,
    texts: [{ path: ROUND, before: "The round.\n", after: "The round, closed.\n" }],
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
  write(repo, ROUND, "The round, closed.\n");
  write(repo, GAPS, "The session's own.\n");
  writeKept(runDir, 1, kept);

  const state = { chain: { stages: [STAGE] } as Chain, closed: false, read: 0 };
  const item = { id: 1, worktree: repo, branch: "work", get chain() { return state.chain; } };
  const acts: CutActs = {
    runDir,
    now: () => NOW,
    closed: () => state.closed,
    placeOf: (_item, directory) => ({ worktree: repo, branch: "work", directory }),
    turnOf: () => AT_ONCE,
    chainOf: () => state.chain,
    chainSet: (_id, chain) => void (state.chain = chain),
    readsRecord: () => void (state.read += 1),
    ruling: () => Promise.reject(new Error("no question was asked")),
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

describe("a kept commit at the chain's next start", () => {
  it("is taken back where the branch was rewritten: Owlery's text goes back to the head's, the step goes, the reversal stands again, the mark of a `.env` file and the session's file stay, and the decision that says why is committed alone (S7)", async () => {
    const on = cut();
    rewritten(on);
    git(on.repo, "add", "--", ROUND, DECISIONS);
    expect(await on.finish()).toBe(false);
    expect(commits(on)).toEqual([["chore: record review round 1, again", [DECISIONS, ROUND]], [CUT_STAGE_SUBJECT, [DECISIONS]]]);
    expect(commitsAfterMain(on.repo).at(-1)?.body).toBe(TRAILER);
    expect(again(on)).toEqual([`Its commit was to be made on ${short(on)}. The daemon ended before the commit stood. The branch no longer holds that commit.`]);
    const { decisions, steps } = on.recorded();
    expect([decisions.map(({ id, state }) => [id, state.is]), steps]).toEqual([[[1, "reversed"], [3, "decided"], [4, "decided"]], []]);
    expect(decisions[0]?.state).toMatchObject({ message: "Start from the release." });
    expect([on.text(ROUND), status(on.repo)]).toEqual(["The round.\n", [`?? ${GAPS}`]]);
    expect([readKept(on.runDir, 1), on.state.chain.stages, on.state.read]).toEqual([{ is: "none" }, [{ ...STAGE, failure: "the commit of its record was taken back, and the stage runs again. The branch no longer holds that commit", endedAt: NOW }], 1]);
  });

  it("leaves each block that carries the person's word and each question and decision the head holds, takes back a step the head holds and the block of a batch with no question, and removes a record the head does not hold (S7, H4)", async () => {
    const worded = cut();
    write(worded.repo, DECISIONS, withStepTaken(worded.text(DECISIONS), 2));
    git(worded.repo, "rm", "--quiet", "--cached", "--", ROUND);
    git(worded.repo, "commit", "--quiet", "--amend", "-m", "chore: record nothing of the round");
    expect(await worded.finish()).toBe(false);
    expect(worded.recorded().steps).toMatchObject([{ id: 2, state: "taken" }]);
    expect(existsSync(join(worded.repo, ROUND))).toBe(false);

    const added = (text: string): string => withDecision(withBatchQuestion(withStep(text, LEFT), { asks: "Does it end?", grounds: "The frame does not say." }), { kind: "default", decided: "It ends.", grounds: "The frame.", by: "orchestrator" });
    const held = cut({ blocks: addedBlocks(STOOD, added(STOOD)), applied: [] });
    write(held.repo, DECISIONS, added(STOOD));
    git(held.repo, "commit", "--quiet", "--amend", "-m", "chore: carry the record", "--", DECISIONS);
    expect(await held.finish()).toBe(false);
    expect([held.recorded().steps, held.recorded().questions.map(({ asks }) => asks), held.recorded().decisions.map(({ decided }) => decided)]).toEqual([[], ["Does it end?"], ["Start from main.", "It ends.", expect.stringContaining("runs again whole")]]);

    const none = withNoBatch(STOOD, "The framer left no question.");
    const batch = cut({ blocks: addedBlocks(STOOD, none), applied: [] });
    write(batch.repo, DECISIONS, none);
    git(batch.repo, "commit", "--quiet", "--amend", "-m", "chore: carry the record", "--", DECISIONS);
    expect(await batch.finish()).toBe(false);
    expect(batch.recorded().noBatch).toBeNull();
  });

  it("is taken back where another text stands at its record, in the worktree or on the branch, and that text stays (S8)", async () => {
    const why = (on: On, kept = ""): string => `Its commit was to be made on ${short(on)}. The daemon ended before the commit stood. ${ROUND} holds another text.${kept}`;
    const loose = cut();
    write(loose.repo, ROUND, "A person's text.\n");
    expect(await loose.finish()).toBe(false);
    const copy = `taken-back/1/1/files/${ROUND}`;
    expect([again(loose), loose.text(ROUND), loose.recorded().steps]).toEqual([[why(loose, ` What stood at \`${ROUND}\` is kept in \`${copy}\` of Owlery's run folder.`)], "A person's text.\n", []]);
    expect(readFileSync(join(loose.runDir, copy), "utf8")).toBe("A person's text.\n");

    const committed = cut();
    write(committed.repo, ROUND, "A person's text.\n");
    git(committed.repo, "commit", "--quiet", "-m", "docs: write the round again", "--", ROUND);
    write(committed.repo, ROUND, "The round, closed.\n");
    expect(await committed.finish()).toBe(false);
    expect([again(committed), committed.text(ROUND), existsSync(join(committed.runDir, "taken-back"))]).toEqual([[why(committed)], "A person's text.\n", false]);

    // The branch holds the text the worktree does, so nothing is lost and no copy is made.
    const both = cut();
    write(both.repo, ROUND, "A person's text.\n");
    git(both.repo, "commit", "--quiet", "-m", "docs: write the round again", "--", ROUND);
    expect(await both.finish()).toBe(false);
    expect([again(both), both.text(ROUND), existsSync(join(both.runDir, "taken-back"))]).toEqual([[why(both)], "A person's text.\n", false]);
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
    expect([await gone.finish(), again(gone), gone.text(ROUND)]).toEqual([false, why(gone, GAPS), "The round.\n"]);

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

  it("writes the mark of an edited `.env` file into the record where the daemon's end left it unwritten (H4)", async () => {
    const on = cut();
    rewritten(on);
    write(on.repo, DECISIONS, STOOD);
    expect(await on.finish()).toBe(false);
    expect(on.recorded().decisions.map(({ decided }) => decided)).toEqual(["Start from main.", ENV.decided, "The fix pass of round 1 runs again whole, since its first answer was not committed."]);
    expect(on.recorded().steps).toEqual([]);
  });

  it("is finished where the head holds a text of its record that is neither the one that stood when the stage began nor the one kept, as where an earlier run left the first with no commit (S8)", async () => {
    const on = cut({ texts: [{ path: ROUND, before: "An earlier run's text.\n", after: "The round, closed.\n" }] });
    expect([await on.finish(), commits(on).at(-1), on.text(ROUND)]).toEqual([true, [SUBJECT, [DECISIONS, GAPS, ROUND]], "The round, closed.\n"]);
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

  it("is said so once, though the daemon ended while the decision's commit was made: a commit that then stood is the last word, and one that did not leaves no decision behind once the kept commit is finished (H2)", async () => {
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
    write(gone.repo, DECISIONS, withDecision(gone.text(DECISIONS), { kind: "local", decided: "The fix pass of round 1 runs again whole, since its first answer was not committed.", grounds: `Its commit was to be made on ${short(gone)}. The daemon ended.`, by: "owlery" }));
    expect([await gone.finish(), again(gone), gone.recorded().steps.length]).toEqual([true, [], 1]);
  });

  it("is said to be unread where the file does not read, but only of a stage that keeps its commit and has not finished, and otherwise goes with a line of the log (S12)", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const unread = (on: On): void => writeFileSync(join(on.runDir, "stage-commits", "1.json"), JSON.stringify({ ...on.kept, form: 2 }));
    const on = cut();
    write(on.repo, "agentory/README.md", `${MARKER}\n`);
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(NAME, "work", TODAY));
    unread(on);
    expect(await on.finish()).toBe(false);
    expect([again(on), readKept(on.runDir, 1), said.mock.calls]).toEqual([["The daemon's end or a refusal kept its commit from standing, and what Owlery kept of that commit does not read."], { is: "none" }, []]);
    for (const stage of [{ state: "finished" }, { kind: "judgment" }] as Partial<ChainStage>[]) {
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

describe("a kept commit that is refused", () => {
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
    expect([on.recorded().steps, on.text(ROUND), readKept(on.runDir, 1)]).toEqual([[], "The round.\n", { is: "none" }]);
  });

  it("keeps the id its step took where another block had its own: the second refusal takes that step back, and the other block stays", async () => {
    const on = cut();
    write(on.repo, DECISIONS, withStep(STOOD, { ...LEFT, does: "Read the page.", by: "round" }));
    commitAll(on.repo, "chore: record another step");
    on.refuses(SUBJECT);
    await expect(on.finish()).rejects.toThrow(StageStopped);
    expect(on.loose().steps.map(({ id, does }) => [id, does])).toEqual([[2, "Read the page."], [3, "Publish the page."]]);
    expect(await on.finish()).toBe(false);
    expect([again(on).length, on.recorded().steps.map(({ id, does }) => [id, does])]).toEqual([1, [[2, "Read the page."]]]);
  });

  it("stays kept, with no decision written and the chain stopped with git's first words, where the commit of that decision is refused too, whatever took it back, and is finished once the hook lets it through (S9)", async () => {
    const on = cut({ refused: "the hook refuses" });
    on.refuses(".*");
    const stops = new ChainStop("the decision that says why a stage runs again was not committed, so no session starts and the next start tries again: the hook refuses");
    await expect(on.finish()).rejects.toThrow(stops);
    expect([head(on.repo), on.loose().decisions.map(({ id }) => id), readKept(on.runDir, 1)]).toEqual([on.from, [1, 3], { is: "kept", kept: on.kept }]);
    on.refuses(null);
    expect(await on.finish()).toBe(true);
    expect([commits(on).slice(1), on.recorded().steps.length, on.text(ROUND)]).toEqual([[[SUBJECT, [DECISIONS, GAPS, ROUND]]], 1, "The round, closed.\n"]);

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
