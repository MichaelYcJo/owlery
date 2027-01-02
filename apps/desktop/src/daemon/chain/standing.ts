// The reads of a worktree the order stands on: the base a chain reads the
// branch against, a branch that took another work item's commit, and the
// standing the records give at the branch's head (`standingOf`), which
// `step.ts#stepOwed` reads, and the records a verifying round's prompt names
// beside it (`mergeRecordsSince`).
import { join, posix, relative } from "node:path";
import type { TakenWork } from "../../shared/protocol-chain";
import { RECORD_FILE, ROUTING_FILE } from "../decision-record";
import { readDecisionRecord } from "../decision-record-text";
import { routeRows } from "../routing-declaration";
import { ROUND_BASE } from "../record-blocks";
import { repositoryFileText } from "../repository-file";
import { type Finding, readRoundRecord } from "../round-record";
import { GATE_FILE, INSPECTION_FILE, newestRunOf, readBaseWord, readGate, readInspection } from "../inspection-records";
import { GATE_INPUT_KEY, gateInputOf } from "../records-place";
import { namedCheck, testRunnerAt } from "../test-runner";
import { runnerBrought, runnerChanges } from "../test-runner-changes";
import { checkInputOf, checksAt, configPathOf, inputSince } from "../gate-checks";
import { BROAD_GATE_CHECK } from "../workflow";
import { PhasesUnread, type Phase, readPhases } from "../plan-record";
import { PrerequisitesUnread, readPrerequisites } from "../prerequisites-record";
import { type BaseReads, blobIdAt, commitNamed, fileAt, filesAt, heldCommit, holdsCommit, lineSubjects, newestCommitOutside, pathsOfCommit, pathsOfCommits, pathsSinceFork, readsAt, sharedCommit, takenWork } from "../commit-reads";
import { closingIn, lapsesSince } from "../left-steps";
import { mergesAfter, owingRound } from "../round-commits";
import { mergedRounds } from "../merged-rounds";
import { smallChangeAt } from "../small-change";
import { carriedOf } from "./carried";
import { atThird, chainsOf } from "./finding-chains";
import { holdsRuling } from "./inspector-ruling";
import { convergedOf, foldsOf } from "./judgments";
import { oddOf, readFor } from "./odd-base";
import { followUpsOf, settlementStands, settlementsOf } from "./settlement";
import { unruledQuestions } from "./stage-rulings";
import { weighingsOf } from "./should-weighing";
import { COMMENTS_FOLDER, DESIGN_FILE, FRAME_FOLDER, GATE_FAILURES_FOLDER, INSPECTION_RULING_SUBJECT, MERGES_FOLDER, PLAN_FILE, ROUNDS_FOLDER, ROUTING_TRAILERS_READ, VERDICT_SUBJECT, batchNumber, failureNumber, frameFoot, mergeNumber, roundFile, roundNumber } from "./record-names";
import { openComments, readBatchRecord } from "../comment-batch";
import { type Failure, type FailureClose, readFailureRecord } from "../gate-failure-record";
import { ChainStop, refusedAtHead } from "./says";
import type { MergeAfter } from "../round-commits";
import type { Check } from "../workflow";
import type { Run } from "../inspection-records";
import { type CheckStanding, type FailureStanding, type RoundStanding, type Standing, closingRecord, confirmationsOwed, inFolder, readFrom } from "./step";

/**
 * What round 1's target names the branch against: the work item's base
 * branch where the round block's `target:` line takes its name
 * (`record-blocks.ts#ROUND_BASE`), and otherwise the commit the work
 * starts from (`baseCommit`), or the branch's head where the work item
 * records none. A record
 * whose target named a base the line does not take would be refused by the
 * daemon's reader and by the pull request check at every round 1, and a
 * commit is always a word the line takes. What git reads the branch against
 * is then the base branch all the same (`odd-base.ts#readFor`).
 */
export function roundBase(baseBranch: string | null, baseCommit: string | null, head: string): string {
  return baseBranch !== null && ROUND_BASE.test(baseBranch) ? baseBranch : (baseCommit ?? head);
}

/**
 * The base a chain reads a branch against, in the three forms its stages
 * take it in, and as a branch where it is one.
 */
export interface ChainBase {
  /** What round 1's target and a verdict's name the branch against: a base's name the `target:` line takes, or a commit. */
  named: string;
  /** The base's commit, whole, which a run of the broad gate names and the commits of the base stand at or before. Null where the chain has none. */
  commit: string | null;
  /** What git reads the branch against: a name that names a commit in the worktree. It is the base branch where `named` is a commit in place of its name (`odd-base.ts#readFor`). */
  reads: string;
  /** The base as a branch's name, which a pull request is opened against, or null where the base is no branch. */
  branch: string | null;
}

/**
 * The base round 1's record names, as the commit `head` holds the record in
 * the work item's directory, a folder of the worktree: what follows
 * `against` on its `target:` line. Null where the head holds no such record
 * or the record's round block does not read.
 */
export async function recordedBase(worktree: string, directory: string, head: string): Promise<string | null> {
  const text = await fileAt(worktree, head, join(relative(worktree, directory), ROUNDS_FOLDER, roundFile(1)));
  return text === null ? null : (readRoundRecord(text).target?.base ?? null);
}

/** What git reads the branch against where the head holds a round 1 record (`recordedBase`, `odd-base.ts#readFor`), and null where it holds none that reads. `stored` is the bases the caller holds. */
export async function recordedRead(worktree: string, directory: string, head: string, stored: readonly (string | null)[]): Promise<string | null> {
  const recorded = await recordedBase(worktree, directory, head);
  return recorded === null ? null : readFor(readsAt(worktree), recorded, stored);
}

/**
 * Whether the branch holds a build at `head`: whether the head's tree
 * differs from the state it last shared with the base's commit `baseHead`
 * at a path outside the work item's directory `directory`, from the
 * worktree's top, or at any path where `directory` is null. So a merge of
 * the base, and the base's own commits, are no build. It throws git's words,
 * as `commit-reads.ts#pathsSinceFork` does.
 */
async function buildStands(worktree: string, baseHead: string, head: string, directory: string | null): Promise<boolean> {
  const { paths } = await pathsSinceFork(worktree, baseHead, head);
  return directory === null ? paths.length > 0 : paths.some((path) => !inFolder(path, directory));
}

/** What the first of the names that names a commit in the worktree gives: what `known` holds for it, the names the caller read already, each with what git reads the commit by or null where it names none, and otherwise the commit git gives. Null where none names one. */
async function firstNamed(worktree: string, names: readonly (string | null)[], known: ReadonlyMap<string, string | null>): Promise<string | null> {
  for (const name of new Set(names)) {
    if (name === null) continue;
    const read = known.get(name);
    const commit = read === undefined ? await commitNamed(worktree, name) : read;
    if (commit !== null) return commit;
  }
  return null;
}

/**
 * Whether the branch holds a build at `head` as the chain reads it there
 * (`buildStands`, which `standingOf` reads `Standing.built` by), whatever
 * the routing names: against the base git reads for round 1's record at `head`
 * (`recordedRead`), where the head holds that record, and otherwise, or where
 * that names no commit, against the first of `stored` that names one, the
 * bases the caller holds as `standingOf` takes them. So a merge of a base
 * branch whose name no `target:` line takes is no build, and neither is a
 * base branch that is gone. `directory` is the work item's, a folder of `worktree`, or null where none
 * is found, so every path counts. `known` holds the bases the caller already
 * read, as `firstNamed` takes them, which git is not asked of again. It
 * throws where no base names a commit, and git's words.
 */
export async function buildAt(worktree: string, directory: string | null, head: string, stored: readonly (string | null)[], known: ReadonlyMap<string, string | null> = new Map()): Promise<boolean> {
  const recorded = directory === null ? null : await recordedRead(worktree, directory, head, stored);
  const baseHead = await firstNamed(worktree, [recorded, ...stored], known);
  if (baseHead === null) throw new Error(`no base of the branch names a commit at ${head}`);
  return buildStands(worktree, baseHead, head, directory === null ? null : relative(worktree, directory));
}

/** The numbered round records among `paths`, in their order. */
function roundsIn(paths: readonly string[]): { round: number; path: string }[] {
  return paths.flatMap((path) => {
    const round = roundNumber(path.slice(path.lastIndexOf("/") + 1));
    return round === null ? [] : [{ round, path }];
  });
}

/** The numbered round records `head` holds in the work item's directory, given from the worktree's top, in git's order. */
async function roundsAt(worktree: string, head: string, directory: string): Promise<{ round: number; path: string }[]> {
  return roundsIn(await filesAt(worktree, head, join(directory, ROUNDS_FOLDER)));
}

/** The text of the plan `head` holds in the work item's directory, given from the worktree's top, or null where it holds none. */
const planAt = (worktree: string, head: string, directory: string): Promise<string | null> => fileAt(worktree, head, join(directory, FRAME_FOLDER, PLAN_FILE));

/** The phases of the plan `head` holds in the work item's directory, given from the worktree's top, or null where it holds no plan. It throws `PhasesUnread` where the plan does not read. */
async function phasesAt(worktree: string, head: string, directory: string): Promise<Phase[] | null> {
  const plan = await planAt(worktree, head, directory);
  return plan === null ? null : readPhases(plan);
}

/**
 * What the frame at `head` gives the lists. `framed` is whether the head
 * holds `frame/design.md`, as the chain's order reads that a frame stands
 * (`Standing.framed`). `buildOwed` is whether a crafter's build is owed there
 * by the records that order reads it from once the routing names a crafter
 * (`step.ts#stepOwed`): the head holds no round record, and its
 * `frame/plan.md` holds an open phase (`roundsIn` and `phasesAt`, which
 * `standingOf` reads them by). True as well where the plan does not read, so
 * a start of the chain says what the reader refuses. `buildAfter` is the
 * issues the plan names as the work that build waits for
 * (`prerequisites-record.ts#readPrerequisites`): none where no build is owed,
 * and none where the plan's block does not read, which the hold of the build
 * says. One read lists the frame with the rounds. `directory` is the work
 * item's, a folder of `worktree`. It throws git's words.
 */
export async function frameAt(worktree: string, directory: string, head: string): Promise<{ framed: boolean; buildOwed: boolean; buildAfter: number[] }> {
  const from = relative(worktree, directory);
  const design = join(from, FRAME_FOLDER, DESIGN_FILE);
  const held = await filesAt(worktree, head, join(from, ROUNDS_FOLDER), design);
  const framed = held.includes(design);
  const plan = roundsIn(held).length > 0 ? null : await planAt(worktree, head, from);
  if (plan === null) return { framed, buildOwed: false, buildAfter: [] };
  try {
    if (!readPhases(plan).some((phase) => phase.open)) return { framed, buildOwed: false, buildAfter: [] };
  } catch (error) {
    // A plan that does not read owes its build all the same.
    if (!(error instanceof PhasesUnread)) throw error;
  }
  return { framed, buildOwed: true, buildAfter: builtAfter(plan) };
}

/** The issues a plan names as the work its build waits for, and none where its block does not read. */
function builtAfter(plan: string): number[] {
  try {
    return readPrerequisites(plan);
  } catch (error) {
    if (error instanceof PrerequisitesUnread) return [];
    throw error;
  }
}

/**
 * The base a chain reads the branch against at the commit `head`: the base
 * round 1's record names (`recorded`), where the head holds that record and
 * the name still names a commit, and otherwise `stated`, the base the
 * caller holds, from the work item the daemon stores or from the chain
 * command's option. So a branch that was moved onto another base is read
 * against the base its first round read it against, whatever the work item
 * stores. A base recorded as a branch's name is read from the commit it and
 * the head last shared, and so is the branch `stated` holds where the record
 * names a commit in place of its name (`odd-base.ts#readFor`). Any other
 * commit recorded is the base itself, so `whyNoBase` refuses a branch that no
 * longer holds it. The base is a branch where one of the name git reads
 * stands (`worktree-bases.ts#baseRef`). Git is asked
 * through `reads`, the caller's reads at the head (`commit-reads.ts#readsAt`).
 */
export async function baseOf(reads: BaseReads, head: string, recorded: string | null, stated: ChainBase): Promise<ChainBase> {
  const commit = recorded === null ? null : await reads.commitNamed(recorded);
  if (recorded === null || commit === null) return stated;
  const read = await readFor(reads, recorded, [stated.branch]);
  const branch = (await reads.baseRef(read)) === null ? null : read;
  return { named: recorded, commit: branch === null ? commit : await reads.sharedCommit(read, head), reads: read, branch: branch ?? stated.branch };
}

/**
 * Why a chain has no base to read the branch against at the commit `head`,
 * as a sentence, or null where it has one: the base's commit is no ancestor
 * of the head, as after the branch was reset onto another line, or the base
 * and the head share no commit. `how` is the sentence that says how another
 * base is named, which ends the reason. A base with no commit is refused by
 * the stage that needs one. Git is asked through `reads`, as `baseOf` asks it.
 */
export async function whyNoBase(reads: BaseReads, head: string, base: ChainBase, how: string): Promise<string | null> {
  if (base.commit !== null && !(await reads.holdsCommit(head, base.commit))) return `The branch no longer holds ${base.commit.slice(0, 7)}, the commit its chain reads it against, so a round has no base to read the branch against. ${how}`;
  if ((await reads.commitNamed(base.reads)) !== null && (await reads.sharedCommit(base.reads, head)) === null) return `The branch and its base ${base.reads} share no commit, so a round has no base to read the branch against. ${how}`;
  return null;
}

/** How another base is named for a chain of the daemon whose branch left its stored base, before round 1's record stands: the sentence that ends `whyNoBase`'s reason there. */
export const BASE_NAMED_IN_A_PANE = "Name the base in a Claude Code pane of the work item, with `--base <branch or commit>` on the chain command's `owed` and `round`: round 1's record then names it, and every later start follows that record.";

/** What ends `whyNoBase`'s reason where round 1's record names the base the branch left. */
export const BASE_RECORDED = "Round 1's record names that base, and a chain follows the record: bring the branch back onto it.";

/**
 * What a work item's line and both chains say of a branch that took
 * another work item's commit before its base held it
 * (`commit-reads.ts#takenWork`), each commit cut to 7 characters: the commit
 * that took it, or that the branch holds it where it stands on the
 * branch's own line, the work item it names, and how the branch is
 * rebuilt.
 */
export function takenWorkSays(taken: Omit<TakenWork, "says">): string {
  const [at, commit] = [taken.at.slice(0, 7), taken.commit.slice(0, 7)];
  const opening = taken.at === taken.commit ? `The branch holds ${commit}` : `Commit ${at} took ${commit}`;
  return `${opening}, a commit of the work item ${taken.workItem} that the base does not hold, and the pull request check refuses its trailer. Rebuild the branch without ${at}: read that work with \`git show <branch>:<path>\`, and merge the base once that work has squash-merged.`;
}

/**
 * Why a chain does not start on a branch whose commit `head` took another
 * work item's commit before its base held it, as `takenWorkSays` says it,
 * or null where it took none: `commit-reads.ts#takenWork` of the commits the
 * head holds and neither the base's commit nor what git reads the branch
 * against holds, with `own` the work item's directory's name, or null
 * where no directory names the branch. A base with no commit is read from
 * `base.reads` alone. It throws git's words where a name names no commit.
 */
export async function whyTookUnmerged(worktree: string, head: string, base: ChainBase, own: string | null): Promise<string | null> {
  const taken = await takenWork(worktree, [...(base.commit === null ? [] : [base.commit]), base.reads], head, own, ROUTING_TRAILERS_READ);
  return taken === null ? null : takenWorkSays(taken);
}

/**
 * The numbers of a round record's findings closed `fixed` that are
 * records-only fixes, as the pull request check reads one
 * (`chain_check.py#located_in_records`, `#records_only`): the finding's and
 * its close's `location:` lines name a path, and each lies in the work
 * item's directory `item`, from the worktree's top; and the `fixed` commit
 * changed a path, and each lies there too. A commit git cannot name is no
 * such fix, so its finding is owed a confirmation, but where `closed` says
 * that the base already holds the close (`merged-rounds.ts#MergedRounds.closes`):
 * its places alone then decide, and its commit is not read.
 */
export async function recordsOnlyFixes(worktree: string, record: RoundStanding, item: string, closed: (finding: Finding) => Promise<boolean> = () => Promise.resolve(false)): Promise<number[]> {
  const only: number[] = [];
  for (const finding of record.findings) {
    const { close } = finding;
    if (close?.verdict !== "fixed" || close.commit === null) continue;
    const located = [...finding.located, ...close.located];
    if (located.length === 0 || !located.every((path) => inFolder(path, item))) continue;
    if (await closed(finding)) {
      only.push(finding.number);
      continue;
    }
    let touched: string[];
    try {
      touched = await pathsOfCommit(worktree, close.commit);
    } catch {
      continue;
    }
    if (touched.length > 0 && touched.every((path) => inFolder(path, item))) only.push(finding.number);
  }
  return only;
}

/**
 * What the order reads of a work item, in its worktree: each round record of
 * the directory as the commit `head` holds it, the record of decisions and
 * questions where `decisionsAt` says, the base, which is the one round 1's
 * record names where the head holds that record and `base` otherwise, or the
 * base branch of `stored` that either names a commit in place of
 * (`odd-base.ts#readFor`), the
 * paths the branch's own commits after the last record's target changed,
 * read from the commit the head and the base last shared where the head
 * does not hold that target and the base already holds the record
 * (`merged-rounds.ts`), as after an earlier part of the work item merged,
 * the commits of the base a merge brought left out, the merges after that
 * target whose resolution changed a path outside the work item's directory
 * or cannot be read (`round-commits.ts#owingRound`), the last record's
 * records-only fixes (`recordsOnlyFixes`) and, where a finding owed a
 * confirmation or a path outside the directory calls for it, the count of
 * the commits after its target under `Small change` of the records root's
 * `config.json` as the commit `head` holds it (`small-change.ts#smallChangeAt`), the gate's commit with
 * the paths of the gate's input that differ between it and the head and
 * those at which a merge of the base after it left the head without the
 * base's content, from the gate's record as the commit `head` holds it and
 * the gate's input as that commit's records root's `config.json` names it,
 * the checks of the work item's inspector module at that commit
 * (`gate-checks.ts#checksAt`), with the newest passed run of each but the
 * broad gate and whether it holds at the head, read with that check's own
 * input as the broad gate's is, the check that the base names in
 * `Test runner` as the one that runs the broad gate, or why that key did not
 * read, the commit the inspection is owed on, the verdicts of the
 * inspection as that commit holds it with the paths and the merges at
 * which the inspection of the cleared commit lapsed by the head, whether the newest
 * verdict, where it reads `undecided`, is owed its ruling (`Standing.unruled`,
 * read from the subjects of the branch's own commits since it last shared a
 * commit with the base and from the record of decisions the head holds), the questions the record of decisions carries to the
 * person, the last round's open `should` findings and the weighings that
 * stand (`Standing.shoulds`, `Standing.weighings`), the chains of the last
 * round's open findings at their third finding (`Standing.atThird`), and the
 * route's `Review`, `Inspection`, `Planning`, `Implementation` and `route` block from the routing as that
 * commit holds it (`routing-declaration.ts#routeRows`), so a route edited and
 * not committed changes no step. Where `Planning` names a framer, whether
 * that commit holds `frame/design.md` is read. Where `Implementation` names
 * a crafter and that commit holds no round record, the phases of the
 * `frame/plan.md` it holds are read (`plan-record.ts#readPhases`), so a plan
 * whose Status cells another builder wrote stops no step after the rounds.
 * Where the block stands, `Planning` names a
 * framer or `Implementation` a crafter, whether the branch
 * holds a build is read too: whether the head's tree differs from the
 * commit it last shared with the base at a path outside the work item's
 * directory, as the judgment's prompt reads it, and a base that names no
 * commit reads as built. The batches of the person's line comments in
 * `trail/comments/` are read as that commit holds them, and the lowest that
 * holds a comment with no close block is the one a pass is owed on
 * (`Standing.comments`, `batchesOwed`); those the last round record's
 * target does not hold are listed (`Standing.batchesAfter`). The failure
 * records of `trail/gate-failures/` are read as that commit holds them, each
 * with whether it holds at the head and whether a passed run of its check is
 * newer than it (`failuresAt`, `Standing.failures`), and those closed
 * `fixed` whose close the last round record's target does not hold are
 * listed (`Standing.failuresAfter`). A
 * round record that only the worktree holds is not read: a round reads a
 * committed tree, and the next round reads what a commit holds. The record
 * of decisions is read as the worktree holds it, committed or not, where
 * `decisionsAt` is `worktree`, which is how a chain's run reads it, and as
 * the commit `head` holds it where it is `head`, which is how the inspection
 * at the head is read (`inspection-state.ts`). The questions of the work
 * item's stages that have no ruling are read as the commit `head` holds the
 * record in either case (`Standing.unruledQuestions`). `Test runner` is read at the
 * first base git gives a commit for of the one git reads for round 1's record
 * and then `stored`, the bases the caller holds, in their order
 * (`test-runner.ts#testRunnerAt`), and never at `head`. The inspection sheet
 * reads the same bases. Where a caller gives none, it is `base`, unless
 * `base` is the head that stands in where nothing names one (`roundBase`).
 * Where that read asked git for `Standing.base`, it gives the commit that name
 * gives too (`Standing.baseHead`), and otherwise git is asked for it once.
 * Where that name gives none, an earlier part's records are read at the first
 * of `stored` that names a commit (`Standing.partHead`).
 * Where the base names a check, and a merge of the base after the cleared
 * commit brought the name of one (`test-runner-changes.ts#runnerBrought`), each path of a workflow or an action the branch changed joins
 * what lapsed the inspection (`Standing.sinceCleared`): that inspection was
 * made on a base under which another run answered for the suite.
 * It throws a `ChainStop` where a
 * round record the head holds does not read whole or names no target,
 * where its target names no commit and the base does not hold the record
 * with that target, where the plan the head holds under a
 * crafter does not read before the first round record, where the reader
 * refuses a line of a batch of line comments or of a failure record, or the
 * batch's or the failure's block names another number than its file, and
 * where the reader refuses a line of
 * the gate's record or of the inspection, with the file and the line, and what
 * `repository-file.ts#repositoryFileText` throws where the record of
 * decisions stands in the worktree and cannot be read.
 */
export async function standingOf(worktree: string, directory: string, head: string, base: string, decisionsAt: "worktree" | "head", stored: readonly (string | null)[] = base === head ? [] : [base]): Promise<Standing> {
  const from = (path: string): string => relative(worktree, path);
  const folder = join(from(directory), ROUNDS_FOLDER);
  const numbered = await roundsAt(worktree, head, from(directory));
  numbered.sort((a, b) => a.round - b.round);
  const rounds: RoundStanding[] = [];
  for (const { round, path } of numbered) {
    const record = readRoundRecord((await fileAt(worktree, head, path)) ?? "");
    const refused = refusedAtHead(record, path);
    if (refused !== null) throw new ChainStop(refused);
    if (record.target === null) throw new ChainStop(`${path} holds no round block`);
    rounds.push({ round, target: record.target, findings: record.findings });
  }
  const worktreeText = decisionsAt === "worktree" ? repositoryFileText(join(directory, RECORD_FILE)) : null;
  // What a ruling is owed on is read as the head holds the record, whichever copy the rest is read from: a ruling that stands in the worktree alone is still to commit.
  const headText = await fileAt(worktree, head, join(from(directory), RECORD_FILE));
  const text = decisionsAt === "worktree" ? worktreeText : headText;
  const decisions = text === null ? null : readDecisionRecord(text);
  // The base follows the records: once round 1's record stands, the base it names is the chain's, whatever the caller holds.
  const first = rounds.find(({ round }) => round === 1)?.target.base ?? null;
  const recorded = first === null ? null : await readFor(readsAt(worktree), first, stored);
  // The key of the base and never the branch's own, so a branch cannot take its own run away.
  const asked = new Map<string, string | null>();
  const runner = await testRunnerAt(worktree, [recorded, ...stored], undefined, asked);
  // Before that record, `base` is a commit where the caller holds a branch whose name no `target:` line takes (`roundBase`), and git reads that branch while its name gives a commit, as the chain does.
  const odd = oddOf(stored);
  const against = recorded ?? (odd !== null && (await firstNamed(worktree, [odd], asked)) !== null ? odd : base);
  // The base's commit for each read below that takes `baseHead`: the read of the key above gave it, and git is asked for it by a process of its own only where that read did not ask the base's name, as where the caller stores another base before it or git failed. A read below that takes `against` gives git the base's name again.
  const answered = asked.get(against);
  const baseHead = answered === undefined ? await commitNamed(worktree, against) : answered;
  // A release's own branch is often gone once it shipped, and the base the caller stores holds the earlier part's records then.
  const partHead = baseHead ?? (await firstNamed(worktree, stored, asked));
  const testRunner = namedCheck(runner);
  const last = rounds.at(-1);
  const open = (last?.findings ?? []).filter(({ close }) => close === null).map(({ number }) => number);
  const merged = mergedRounds(worktree, head, baseHead);
  const lastPath = numbered.at(-1)?.path ?? "";
  let changed: string[] = [];
  let resolved: MergeAfter[] = [];
  if (last !== undefined) {
    const since = await merged.since(lastPath, last.target.commit);
    if (since === null) throw new ChainStop(`${join(folder, roundFile(last.round))} names the target ${last.target.commit}, and the repository holds no such commit`);
    if (since !== last.target.commit) last.shared = since;
    // The commits the base holds are the base's, which its own rounds read, whichever merge brought them. A base that names no commit leaves out none.
    changed = await pathsOfCommits(worktree, since, head, baseHead);
    // A merge after the target whose resolution a party wrote is a change no round read, as a commit of the branch's own is.
    resolved = owingRound(await mergesAfter(worktree, since, head, baseHead), from(directory));
  }
  const recordsOnly = last === undefined ? [] : await recordsOnlyFixes(worktree, last, from(directory), (finding) => merged.closes(lastPath, finding));
  // The gate's input and the count as the records root's config.json at the head names them.
  const config = configPathOf(from(directory));
  // The count is read where it decides a step, as the check reads it: for a finding owed a confirmation or a commit outside the records.
  const counts = last !== undefined && (confirmationsOwed(last, recordsOnly).length > 0 || changed.some((path) => !inFolder(path, from(directory))));
  const count = last !== undefined && counts ? await smallChangeAt(worktree, head, config, from(directory), readFrom(last), against) : null;
  const gateFile = join(from(directory), GATE_FILE);
  const gate = readGate((await fileAt(worktree, head, gateFile)) ?? "");
  const unread = refusedAtHead(gate, gateFile);
  if (unread !== null) throw new ChainStop(unread);
  // A block with an `on-base:` or `on-base-by-hand:` line, which the plugin's gate writes, records a run that failed in the files it names, and no step of Owlery's takes a failed run as a check's newest pass: where a check's newest run is one, the person decides.
  // Where the base names the check that runs the broad gate, no step reads a run of it.
  for (const check of new Set(gate.runs.map((run) => run.check))) {
    if (check === null && testRunner !== null) continue;
    const failed = newestRunOf(gate.runs, check);
    if (failed?.failedAtBase != null) throw new ChainStop(`${check === null ? "the broad gate's newest run" : `the newest run of the check ${check}`} in ${gateFile}, at line ${String(failed.line)}, failed on ${failed.commit} in ${failed.failedAtBase}, which its block records as failing at the base too; Owlery takes no such run as a pass, so the person decides whether the check runs again`);
  }
  // A block that names a check on its `check:` line is a run of another check of the module, so the broad gate's newest run is the newest block with none.
  const newest = newestRunOf(gate.runs, null);
  // A run that names a commit the head does not hold is no run of this branch, though the repository may hold it, and the gate is owed, as the pull request check's gate arm has it.
  const gateCommit = newest === undefined ? null : await heldCommit(worktree, newest.commit, head);
  const inspectionFile = join(from(directory), INSPECTION_FILE);
  const inspection = readInspection((await fileAt(worktree, head, inspectionFile)) ?? "");
  const unreadVerdict = refusedAtHead(inspection, inspectionFile);
  if (unreadVerdict !== null) throw new ChainStop(unreadVerdict);
  const verdict = inspection.verdicts.at(-1);
  const route = routeRows((await fileAt(worktree, head, join(from(directory), ROUTING_FILE))) ?? "");
  const left = route?.left ?? null;
  const planning = route?.planning ?? null;
  const implementation = route?.implementation ?? null;
  // The build is read where a step reads it: the judgment of a route left to the orchestrator, the frame and the build.
  const reads = left !== null || planning === "framer" || implementation === "crafter";
  // The build is read against the bases `buildAt` reads it against, `base` last, for a caller that stores none. Where none names a commit, git could not say whether a build stands, which is read as built, so a judgment that skipped the rounds is made again rather than kept, and no frame is asked of a branch that may hold one.
  const builtFrom = reads ? await firstNamed(worktree, [recorded, ...stored, base], new Map([...asked, [against, baseHead]])) : null;
  const built = reads && (builtFrom === null || (await buildStands(worktree, builtFrom, head, from(directory))));
  const design = planning === "framer" ? await fileAt(worktree, head, join(from(directory), FRAME_FOLDER, DESIGN_FILE)) : null;
  const framed = design !== null;
  // The rounds a reframe followed, by the lines the pull request check reads under the mark.
  const reframed = design === null ? [] : frameFoot(design).reframes.flatMap(({ round }) => (/^[1-9][0-9]*$/u.test(round) ? [Number(round)] : []));
  const planFile = join(from(directory), FRAME_FOLDER, PLAN_FILE);
  let phases: Phase[] | null = null;
  try {
    phases = implementation === "crafter" && rounds.length === 0 ? await phasesAt(worktree, head, from(directory)) : null;
  } catch (error) {
    if (!(error instanceof PhasesUnread)) throw error;
    throw new ChainStop(`the reader refuses ${error.line === 0 ? "" : `line ${String(error.line)} of `}${planFile}: ${error.why}`);
  }
  const verdictCommit = verdict === undefined ? null : await commitNamed(worktree, verdict.commit);
  const clearedCommit = verdict?.is === "cleared" ? verdictCommit : null;
  const configText = await fileAt(worktree, head, config);
  let input = gateInputOf(configText, from(directory));
  let sinceGate: string[] = [];
  let droppedSinceGate: string[] = [];
  let inspected: string | null = null;
  if (gateCommit !== null) {
    // The config holds the gate's command and the declaration, so it is input whatever the declaration selects, and a declaration git refuses costs a run and never skips one.
    const read = await inputSince(worktree, { from: gateCommit, head, against, outside: baseHead, directory: from(directory), config, input, entry: GATE_INPUT_KEY });
    ({ since: sinceGate, dropped: droppedSinceGate, input } = read);
    // Where the closing records alone differ, every path is left out, so the newest merge is read: an inspection of a commit before it may not hold at the head.
    const alone = read.between.every((path) => closingRecord(path, from(directory)));
    inspected = (await newestCommitOutside(worktree, gateCommit, head, alone ? () => true : closingIn(worktree, from(directory)))) ?? (alone ? gateCommit : head);
  }
  if (testRunner !== null) {
    // No run marks where the closing records begin, so the commit is read from where the branch left its base.
    const shared = await sharedCommit(worktree, head, against);
    inspected = (shared === null ? null : await newestCommitOutside(worktree, shared, head, closingIn(worktree, from(directory)))) ?? head;
  }
  // Each check of the module but the broad gate holds by its own newest run and its own input, read as the broad gate's.
  const checks = await checksAt(worktree, directory, head);
  const beyond: CheckStanding[] = [];
  for (const check of checks) {
    if (check.name === BROAD_GATE_CHECK.name) continue;
    const run = newestRunOf(gate.runs, check.name);
    const commit = run === undefined ? null : await heldCommit(worktree, run.commit, head);
    const declared = checkInputOf(configText, from(directory), check);
    if (commit === null) {
      beyond.push({ name: check.name, commit: null, holds: false, inputUnread: declared.unread });
      continue;
    }
    const read = await inputSince(worktree, { from: commit, head, against, outside: baseHead, directory: from(directory), config, input: declared, entry: check.command.config });
    beyond.push({ name: check.name, commit, holds: read.since.every((path) => closingRecord(path, from(directory))) && read.dropped.length === 0, inputUnread: read.input.unread });
  }
  const failures = await failureStandings(worktree, await failuresAt(worktree, head, from(directory)), { head, against, outside: baseHead, directory: from(directory), config, configText, checks, runs: gate.runs });
  // The newest verdict's question is owed its ruling where it reads `undecided` and, on the branch's own line after the commit the head and the base last shared, the newest commit that records a verdict or a ruling on an inspector's question records the verdict, unless the record of decisions the head holds has the ruling, which a commit of something else then carried there.
  let unruled = false;
  if (verdict?.is === "undecided") {
    const shared = await sharedCommit(worktree, head, against);
    const recorded = shared === null ? undefined : (await lineSubjects(worktree, shared, head)).find(({ subject }) => subject === VERDICT_SUBJECT || subject === INSPECTION_RULING_SUBJECT);
    unruled = recorded?.subject === VERDICT_SUBJECT && !holdsRuling(headText, { run: inspection.verdicts.length, blob: await blobIdAt(worktree, head, inspectionFile) });
  }
  const sinceCleared = clearedCommit === null || (gateCommit === null && testRunner === null) ? null : (await holdsCommit(worktree, head, clearedCommit)) ? await lapsesSince(worktree, clearedCommit, head, against, from(directory), verdict === undefined ? null : readBaseWord(verdict.base).commit, baseHead) : null;
  if (sinceCleared !== null && clearedCommit !== null && testRunner !== null) {
    const check = await runnerBrought(worktree, config, clearedCommit, head, against);
    if (check !== null) sinceCleared.push(...(await runnerChanges(worktree, config, head, against)).workflows.map((path) => ({ path, on: "runner" as const, check })));
  }
  return {
    rounds,
    openQuestion: decisions?.questions.some((question) => question.state.is === "open") ?? false,
    unruledQuestions: headText === null ? [] : unruledQuestions(readDecisionRecord(headText)),
    reversals: (decisions?.decisions ?? []).flatMap(({ id, decided, state }) => (state.is === "reversed" ? [{ id, decided, message: state.message }] : [])),
    head,
    base: against,
    ...((first ?? base) === against ? {} : { named: first ?? base }),
    baseHead,
    partHead,
    changed,
    resolved,
    recordsOnly,
    count,
    directory: from(directory),
    checks,
    beyond,
    gateCommit,
    sinceGate,
    droppedSinceGate,
    testRunner,
    testRunnerUnread: runner.is === "unread" ? `At the work item's base, ${runner.says}` : runner.is === "unreadable" ? runner.says.replace(/\.+$/u, "") : null,
    inspected,
    gateInputUnread: input.unread,
    verdicts: inspection.verdicts,
    clearedCommit,
    verdictCommit,
    sinceCleared,
    review: route?.review ?? "through the review chain",
    inspection: route?.inspection ?? "the inspector",
    left,
    planning,
    implementation,
    phases,
    framed,
    folds: foldsOf(decisions?.decisions ?? []),
    reframed,
    converged: convergedOf(decisions?.decisions ?? [], true),
    unconverged: convergedOf(decisions?.decisions ?? [], false),
    // A settlement whose commit a cut kept from the head does not stand where it rejects, defers or puts off a finding as `follow-up`: the head's record of its round does not close that finding. It is then owed, and the chain's run looks for its decision in the record before it asks (`record-judgment.ts#closingFound`).
    settlements: settlementsOf(decisions?.decisions ?? []).filter((settlement) => settlementStands(settlement, rounds.find(({ round }) => round === settlement.round)?.findings ?? [])),
    shoulds: followUpsOf(last?.findings ?? [], open),
    // A weighing whose commit a cut kept from the head does not stand where it puts a finding off as `follow-up`, and is then owed as a settlement is.
    weighings: weighingsOf(decisions?.decisions ?? []).filter((weighing) => settlementStands(weighing, rounds.find(({ round }) => round === weighing.round)?.findings ?? [])),
    atThird: last === undefined ? [] : atThird(chainsOf(rounds, last.round, open, from(directory))),
    unruled,
    carried: carriedOf(decisions?.decisions ?? []),
    built,
    comments: await batchesOwed(worktree, head, from(directory)),
    batchesAfter: await batchesSince(worktree, head, from(directory), last === undefined ? null : readFrom(last)),
    failures,
    failuresAfter: await failuresSince(worktree, failures, last === undefined ? null : readFrom(last)),
  };
}

/**
 * The failure records the commit `head` holds in the folder
 * `trail/gate-failures/` of the work item's directory `item`, from the
 * worktree's top, the lowest number first, each with its failure and its
 * close (`gate-failure-record.ts#readFailureRecord`). A file whose name is no
 * failure record's is not read. It throws a `ChainStop` where the reader
 * refuses a line of a record, with the file and the line, and where a
 * record's block names another number than its file.
 */
export async function failuresAt(worktree: string, head: string, item: string): Promise<{ path: string; failure: Failure; close: FailureClose | null }[]> {
  const numbered = (await filesAt(worktree, head, join(item, GATE_FAILURES_FOLDER))).flatMap((path) => {
    const number = failureNumber(path.slice(path.lastIndexOf("/") + 1));
    return number === null ? [] : [{ number, path }];
  });
  numbered.sort((a, b) => a.number - b.number);
  const held: { path: string; failure: Failure; close: FailureClose | null }[] = [];
  for (const { number, path } of numbered) {
    const record = readFailureRecord((await fileAt(worktree, head, path)) ?? "");
    const refused = refusedAtHead(record, path);
    if (refused !== null) throw new ChainStop(refused);
    if (record.failure?.number !== number) throw new ChainStop(`${path} holds the block of failure ${String(record.failure?.number ?? 0)}, and its name is failure ${String(number)}'s`);
    held.push({ path, failure: record.failure, close: record.close });
  }
  return held;
}

/**
 * Each failure record of `held` as the order reads it at the commit `head`
 * (`step.ts#FailureStanding`). It holds at the head where the head's
 * inspector module, `checks`, names its check, the repository holds the
 * commit its `head:` line names, and, read from that commit with the check's
 * own input as `config`, the records root's `config.json` from the
 * worktree's top, gives it in `configText` (`gate-checks.ts#inputSince`),
 * every path that changed is a closing record or a failure record of the
 * work item's directory `directory`, and no merge of the base dropped a path
 * of the input: a failure record's own commit and its close's do not move
 * it. A passed run of its check is newer than it where the newest run block
 * of `runs` that names the check, the block with no `check:` line for the
 * broad gate, names a commit the repository holds, other than the record's
 * `head:`, that holds that commit.
 */
async function failureStandings(
  worktree: string,
  held: readonly { path: string; failure: Failure; close: FailureClose | null }[],
  given: { head: string; against: string; outside: string | null; directory: string; config: string; configText: string | null; checks: readonly Check[]; runs: readonly Run[] },
): Promise<FailureStanding[]> {
  const { head, against, outside, directory, config, configText, checks, runs } = given;
  const records = posix.join(directory.split("\\").join("/"), GATE_FAILURES_FOLDER.split("\\").join("/"));
  const standings: FailureStanding[] = [];
  for (const { path, failure, close } of held) {
    const at = await commitNamed(worktree, failure.head);
    const check = checks.find(({ name }) => name === failure.check);
    let holds = false;
    if (at !== null && check !== undefined) {
      const read = await inputSince(worktree, { from: at, head, against, outside, directory, config, input: checkInputOf(configText, directory, check), entry: check.command.config });
      holds = read.since.every((changed) => closingRecord(changed, directory) || inFolder(changed, records)) && read.dropped.length === 0;
    }
    const run = newestRunOf(runs, failure.check === BROAD_GATE_CHECK.name ? null : failure.check);
    const passed = run === undefined ? null : await commitNamed(worktree, run.commit);
    const passedSince = at !== null && passed !== null && passed !== at && (await holdsCommit(worktree, passed, at));
    standings.push({ ...failure, path, close, holds, passedSince });
  }
  return standings;
}

/**
 * The failure records of `failures` closed `fixed` whose close the commit
 * `since` does not hold, by their paths, in their order: `since` holds no
 * file at the record's path, or one that reads with no close block. Every
 * record closed `fixed` where `since` is null. The step owed reads it from
 * the last round record's target (`Standing.failuresAfter`).
 */
export async function failuresSince(worktree: string, failures: readonly Pick<FailureStanding, "path" | "close">[], since: string | null): Promise<string[]> {
  const after: string[] = [];
  for (const { path, close } of failures) {
    if (close?.verdict !== "fixed") continue;
    const text = since === null ? null : await fileAt(worktree, since, path);
    if (text === null || readFailureRecord(text).close === null) after.push(path);
  }
  return after;
}

/** The records of the batches of the person's line comments that the commit `commit` holds in the folder `trail/comments/` of the work item's directory `item`, with their numbers, from the worktree's top, the lowest batch first. A file whose name is no batch's is left out. */
async function batchRecords(worktree: string, commit: string, item: string): Promise<{ batch: number; path: string }[]> {
  const numbered = (await filesAt(worktree, commit, join(item, COMMENTS_FOLDER))).flatMap((path) => {
    const batch = batchNumber(path.slice(path.lastIndexOf("/") + 1));
    return batch === null ? [] : [{ batch, path }];
  });
  return numbered.sort((a, b) => a.batch - b.batch);
}

/**
 * The records of the batches of the person's line comments that the commit
 * `head` holds in the folder `trail/comments/` of the work item's directory
 * `item` and the commit `since` does not, from the worktree's top, the
 * lowest batch first, and every batch `head` holds where `since` is null. A
 * file whose name is no batch's is not read. The step owed reads it from the
 * last round record's target (`Standing.batchesAfter`), and the inspection
 * of a route with no review round from the commit its newest cleared verdict
 * names (`stage-records.ts#inspectionStage`).
 */
export async function batchesSince(worktree: string, head: string, item: string, since: string | null): Promise<string[]> {
  const held = since === null ? new Set<string>() : new Set((await batchRecords(worktree, since, item)).map(({ path }) => path));
  return (await batchRecords(worktree, head, item)).map(({ path }) => path).filter((path) => !held.has(path));
}

/** The merge records that the commit `commit` holds in the folder `trail/merges/` of the work item's directory `item`, from the worktree's top, the lowest number first. A file whose name is no merge record's is left out. */
async function mergeRecords(worktree: string, commit: string, item: string): Promise<string[]> {
  const numbered = (await filesAt(worktree, commit, join(item, MERGES_FOLDER))).flatMap((path) => {
    const merge = mergeNumber(path.slice(path.lastIndexOf("/") + 1));
    return merge === null ? [] : [{ merge, path }];
  });
  return numbered.sort((a, b) => a.merge - b.merge).map(({ path }) => path);
}

/**
 * The records of the merges of the base the work item's crafter resolved
 * (`merge-record.ts`) that the commit `head` holds in the folder
 * `trail/merges/` of the work item's directory `item` and the commit `since`
 * does not, from the worktree's top, the lowest number first, and every
 * record `head` holds where `since` is null. A file whose name is no merge
 * record's is not read. A verifying round's prompt reads it from the last
 * round record's target (`build-stages.ts#roundStage`): the merge commit owes
 * that round (`round-commits.ts#owingRound`), and the record is what the
 * round reads the resolution against.
 */
export async function mergeRecordsSince(worktree: string, head: string, item: string, since: string | null): Promise<string[]> {
  const held = new Set(since === null ? [] : await mergeRecords(worktree, since, item));
  return (await mergeRecords(worktree, head, item)).filter((path) => !held.has(path));
}

/**
 * The lowest batch of the person's line comments that the commit `head`
 * holds in the folder `trail/comments/` of the work item's directory
 * `item`, from the worktree's top, and that holds a comment with no close
 * block, with the numbers of those comments, or null where none does
 * (`comment-batch.ts#readBatchRecord`). A file whose name is no batch's is
 * not read. It throws a `ChainStop` where the reader refuses a line of a
 * batch's record, with the file and the line, and where the record's batch
 * block names another number than its file.
 */
export async function batchesOwed(worktree: string, head: string, item: string): Promise<{ batch: number; open: number[] } | null> {
  for (const { batch, path } of await batchRecords(worktree, head, item)) {
    const record = readBatchRecord((await fileAt(worktree, head, path)) ?? "");
    const refused = refusedAtHead(record, path);
    if (refused !== null) throw new ChainStop(refused);
    if (record.batch?.number !== batch) throw new ChainStop(`${path} holds the block of batch ${String(record.batch?.number ?? 0)}, and its name is batch ${String(batch)}'s`);
    const open = openComments(record);
    if (open.length > 0) return { batch, open };
  }
  return null;
}
