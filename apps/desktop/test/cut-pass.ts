// A fix pass whose commit was cut or refused, over a repository and the acts
// of a daemon the case gives (`cutPass`), for the cases of its finishing and
// its take-back (`src/daemon/cut-commit.ts#finishCut`): `cut-commit.test.ts`,
// and `cut-reversals.test.ts` for what the pass said of a reversal.
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect } from "vitest";
import { reversalsSaid } from "../src/daemon/chain/reversal-answers";
import { type CutActs, finishCut } from "../src/daemon/cut-commit";
import { addedBlocks, readDecisionRecord, withApplied, withDecision, withReversal, withStep } from "../src/daemon/decision-record-text";
import type { Held } from "../src/daemon/repositories";
import { AT_ONCE } from "../src/daemon/stage-commit";
import { type KeptCommit, writeKept } from "../src/daemon/stage-commit-kept";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import { closedRecord } from "./chain-roles";
import { DIRECTORY, TRAILER, commitAll, commitsAfterMain, write } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

export const DECISIONS = `${DIRECTORY}/decisions.md`;
export const ROUND = `${DIRECTORY}/trail/rounds/round-1.md`;
export const PLAN = `${DIRECTORY}/frame/plan.md`;
export const GAPS = `${DIRECTORY}/gaps.md`;
/** The round's record as the pass began, with its two findings open, and with the first one closed, as the pass leaves it. */
export const OPEN = closedRecord(1, `${"a".repeat(40)} against main`, { 1: null, 2: null });
export const CLOSED = closedRecord(1, `${"a".repeat(40)} against main`, { 1: `fixed ${"b".repeat(7)}`, 2: null });
export const SUBJECT = "chore: record the fix pass of round 1";
export const STAGE = { kind: "fix-pass", round: 1, state: "failed", failure: "the daemon ended", startedAt: 5, endedAt: 6, headlessId: null, refusals: 0, gate: null } as unknown as ChainStage;
export const NOW = 77;

/** What stood when the pass began: a decision the person reversed. */
export const STOOD = withReversal(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base.", by: "orchestrator" }), 1, "Start from the release.");
export const LEFT = { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "It leaves the machine.", by: "crafter" };
/** That step as a run of the pass that left it owed gives it, with Owlery's sign (`answer-steps.ts#signedGrounds`). */
export const SIGNED = { ...LEFT, grounds: "It leaves the machine. The fix pass of round 1 did not finish in the run that left this step, and a later run may leave the same act again in other words." };
/** What the record holds of that step once the pass was taken back. */
export const KEPT_STEP = [expect.objectContaining({ id: 2, ...SIGNED, state: "left" })];
export const ENV = { kind: "local", decided: "The pass made `.env`.", grounds: "Owlery read the hashes.", heavy: "An edit.", by: "owlery" } as const;

/**
 * A fix pass whose commit was cut once Owlery had written all of it: its
 * round record, a step, a decision on a `.env` file and the mark of the
 * reversal it took in, beside a file its session left. `change` gives the
 * kept commit another shape, `stood` further files of the directory that the
 * branch holds, and `refuses` a pattern of the subjects a hook refuses.
 * What the case then removes goes on `removes`.
 */
export function cutPass(removes: (() => void)[], change: Partial<KeptCommit> = {}, stood: Record<string, string> = {}) {
  const { base, repo, remove } = temporaryRepository();
  removes.push(remove);
  const runDir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-cut-commit-")));
  removes.push(() => removeFolder(runDir));
  git(repo, "switch", "--quiet", "--create", "work");
  write(repo, DECISIONS, STOOD);
  write(repo, ROUND, OPEN);
  for (const [file, text] of Object.entries(stood)) write(repo, `${DIRECTORY}/${file}`, text);
  const from = commitAll(repo, "chore: record review round 1");
  const marked = withApplied(STOOD, 1, from);
  const after = withDecision(withStep(marked, LEFT), ENV);
  const kept: KeptCommit = {
    stage: { kind: "fix-pass", round: 1, startedAt: 5, refusals: 0 },
    directory: DIRECTORY,
    head: from,
    texts: [{ path: ROUND, before: OPEN, after: CLOSED }],
    paths: [ROUND, DECISIONS, GAPS],
    cell: null,
    blocks: addedBlocks(marked, after),
    reversals: reversalsSaid(STOOD, marked),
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
export type On = ReturnType<typeof cutPass>;

/** The one decision a head's record holds that says why the pass runs again, and the subjects and paths of the branch's commits after `from`. */
export const again = (on: On): string[] => on.recorded().decisions.filter(({ decided }) => decided === "The fix pass of round 1 runs again whole, since its first answer was not committed.").map(({ kind, by, heavy, grounds }) => (kind === "local" && by === "owlery" && heavy === null ? grounds : "another decision"));
export const commits = (on: On): [string, string[]][] => commitsAfterMain(on.repo).map(({ subject, paths }) => [subject, paths]);
export const short = (on: On): string => on.from.slice(0, 7);

/** Rewrites the branch, so its head no longer holds the commit the kept one was to be made on. */
export const rewritten = (on: On): void => {
  git(on.repo, "commit", "--quiet", "--amend", "--only", "-m", "chore: record review round 1, again");
};
