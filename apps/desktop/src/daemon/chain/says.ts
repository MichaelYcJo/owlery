// The sentences a person reads of a chain: its state while a stage runs or
// waits and where it rests, why it stopped or did not start again, and the
// decision a `.env` file that differs after a stage is recorded as, with the
// errors that carry a stop and the lists a sentence names.
import { BROAD_GATE, type ChainStageKind } from "../../shared/protocol-chain";
import type { Unread } from "../../shared/protocol-decisions";
import type { PersonHold, RecordHold } from "../../shared/protocol-github";
import type { RoundRecord } from "../round-record";

/** What of a work item's record holds a merge the person delegated (`pull-request-watch.ts#unreadBeforeMerge`): how many heavy decisions they have not read, how many steps they have not taken, and each line of `decisions.md` that was not read, in the file's order. The rest is what the lists alone do not tell (`protocol-github.ts#RecordHold`). */
export interface UnreadCounts extends RecordHold {
  heavy: number;
  steps: number;
  refused: readonly Unread[];
}

/** What stops a chain: a sentence's second half, which says why, with no capital and no full stop. */
export class ChainStop extends Error {}

/** A stage that failed: its message is the chain's whole sentence, which names the stage and says why. */
export class StageStopped extends Error {}

/** What a stage is called in a sentence. The broad gate, the inspection and the pull request stage are named without their round: a chain runs each after its rounds. The judgment of the route and the frame stage are named without their round too: each is owed before any round. A frame stage of a round above 0 is the reframe after that round, which the orchestrator's fold asked for (`gateBefore`). A build stage is named by the phase it builds, which its round holds, and a ruling of round 0 rules on a build's questions, since no round has run. */
export function stageName(kind: ChainStageKind, round: number): string {
  if (kind === "route") return "The orchestrator's judgment of the route";
  if (kind === "frame") return round === 0 ? "The frame stage" : `The reframe after round ${String(round)}`;
  if (kind === "build") return `The build of phase ${String(round)}`;
  if (kind === "gate") return "The broad gate";
  if (kind === "inspection") return "The inspector's session";
  if (kind === "pull-request") return "The pull request stage";
  if (kind === "round") return `Review round ${String(round)}`;
  if (kind === "fix-pass") return `The fix pass of round ${String(round)}`;
  if (kind === "ruling") return round === 0 ? "The ruling during the build" : `The ruling after round ${String(round)}`;
  return `The judgment after round ${String(round)}`;
}

/** The sentence of a chain a stage stopped: the stage's name, and why. */
export function stoppedSays(kind: ChainStageKind, round: number, why: string): string {
  return `${stageName(kind, round)} failed: ${why.replace(/\.+$/u, "")}.`;
}

/** Why the commit of a stage's record was refused, `why`, with what the chain does about it, where the daemon keeps the commit (`stage-commit-kept.ts`). */
export function commitAgainSays(why: string): string {
  return `${why.replace(/\.+$/u, "")}; the chain's next start makes that commit again before it starts any session`;
}

/** The sentence of a chain while it waits for a git no commit of the daemon's runs, which holds the index of the worktree by the lock at the path given (`left-git.ts`). */
export function gitWaitSays(lock: string): string {
  return `The chain waits for another git to finish in the worktree, such as the commit a daemon that ended left running, before it commits anything. It holds ${lock}`;
}

/** Why a chain stops where that lock outlived the time one commit may take, `seconds`. */
export function gitLockedSays(lock: string, seconds: number): string {
  return `another git still holds the worktree's index after ${String(seconds)} seconds, by the lock ${lock}; where no git runs there, remove that file and start the chain again`;
}

/** The sentence of a chain while a stage's session works. */
export function runningSays(kind: ChainStageKind, round: number): string {
  return `${stageName(kind, round)} is running.`;
}

/** The sentence of a chain whose pull request stage an act of the person's keeps back until it has its answer, `act` being what is done to the work item (`work-item-writes.ts#WorkItemWrites.held`). */
export function actWaitSays(round: number, act: string): string {
  return `${stageName("pull-request", round)} waits, since ${act}. The chain goes on if that is refused.`;
}

/** What the gate's stage is called in a sentence while it runs the check `check` of the inspector module: the broad gate by the name a chain has always given it (`stageName`), and another check by its name. */
export function gateName(check: string): string {
  return check === BROAD_GATE ? stageName("gate", 0) : `The check ${check}`;
}

/** The sentence of a gate's stage that failed while it ran the check `check`, as `stoppedSays` words a stage's. */
export function gateStoppedSays(check: string, why: string): string {
  return `${gateName(check)} failed: ${why.replace(/\.+$/u, "")}.`;
}

/** The sentence of a chain while its gate's stage runs the check `check`, as `runningSays` words a stage's. */
export function gateRunningSays(check: string): string {
  return `${gateName(check)} is running.`;
}

/** The sentence of a chain whose gate's stage waits for its turn on the machine to run the check `check`. */
export function gateWaitsSays(check: string): string {
  return `${gateName(check)} waits for the machine.`;
}

/** The sentence of a chain whose broad gate waits for its turn on the machine. */
export const GATE_WAITS_SAYS = gateWaitsSays(BROAD_GATE);

/** Why a broad gate failed that was stopped before its command started: while it waited for its turn on the machine, or between its turn and the start. */
export const GATE_STOPPED_BEFORE_START = "it was stopped before its command started";

/** Why a run of a check failed that was stopped once its command had ended, while the daemon read the machine's processes at its end: it commits nothing and does not run once more. */
export const GATE_STOPPED_AFTER_END = "it was stopped once its command had ended, while Owlery read the processes it left";

/** The chain's sentence while the second run of the check `check` that failed while the machine was over its load waits to run alone and while it runs, with the words of what earlier runs left (`left`, `gate-leftovers.ts#earlierLeftWords`) inside it. */
export function gateAgainSays(check: string, left: string): string {
  return `${gateName(check)} failed while the machine was over its load, and runs once more, alone; ${left}.`;
}

/** A sentence of the gate's stage, followed by why the declaration of the input of the check `check` was not read where `unread` gives that (`Standing.gateInputUnread`, `CheckStanding.inputUnread`), so a person reads that the run follows from the wider input. */
export function withGateInput(says: string, unread: string | null, check: string = BROAD_GATE): string {
  return unread === null ? says : `${says} Owlery did not read the ${check === BROAD_GATE ? "broad gate's" : `check ${check}'s`} input: ${unread.replace(/\.+$/u, "")}, so it is every path outside the work item's directory.`;
}

/** Why the broad gate runs on the machine where the base's `Test runner` did not read, as a sentence: `why` as `Standing.testRunnerUnread` gives it. */
export function runnerUnreadSays(why: string): string {
  return `${why}, so Owlery runs the broad gate on this machine.`;
}

/** A sentence of the gate's stage, followed by `runnerUnreadSays` where `unread` gives why the base's `Test runner` did not read, so a person who named a check there reads why the machine still runs the broad gate. */
export function withRunnerUnread(says: string, unread: string | null): string {
  return unread === null ? says : `${says} ${runnerUnreadSays(unread)}`;
}

/** How a broad gate's command ended, as the sentence of an earlier run names it, or null where it ended in no way that runs it again: it passed, it did not start, or it was stopped. */
export function endedWith(end: { exitCode: number | null; signal: string | null; error: string | null }, stopped: boolean): string | null {
  if (stopped || end.error !== null) return null;
  if (end.signal !== null) return `the signal ${end.signal}`;
  return end.exitCode === 0 || end.exitCode === null ? null : `exit code ${String(end.exitCode)}`;
}

/**
 * The sentence `trail/gate.md` holds above the run block of a second run
 * that passed: the commit the earlier run failed on, how it ended, the load
 * the daemon read at its start with the cores and how many other heavy
 * commands held a turn during it, and, inside the same sentence, the words of
 * what earlier runs left (`left`, `gate-leftovers.ts#earlierLeftWords`).
 */
export function earlierRunSays(earlier: { commit: string; ended: string; load: number | null; cores: number | null; beside: number; left: string }): string {
  const { commit, ended, load, cores, beside, left } = earlier;
  const read = load === null ? "no load average read" : `load average ${load.toFixed(1)}${cores === null ? "" : ` on ${String(cores)} cores`}`;
  return `An earlier run on ${commit} ended with ${ended} while the machine was over its load (${read}, ${String(beside)} other heavy command${beside === 1 ? "" : "s"}); ${left}. The run below ran alone.`;
}

/** Why a broad gate failed whose second run, alone, failed too: both runs' ends, with the words of what earlier runs left at the first run's end (`left`, `gate-leftovers.ts#earlierLeftWords`). */
export function twiceFailedWhy(first: string, second: string, left: string): string {
  return `${first} on its first run, while the machine was over its load and ${left}, and ${second} on its second, which ran alone`;
}

/** The sentence of a chain that is reading the records, before its first stage and between two. */
export const READING_SAYS = "Owlery is reading the work item's records.";

/** The sentence of a chain that waits for the person's answers. */
export const PARKED_SAYS = "The chain waits for the answers to the work item's open questions.";

/** The sentence of a chain run for the judgment of the route alone (`daemon-chain-start.ts#ChainStartSubject.judgeRoute`) where the records owe another step, as where the creation checked out a picked branch whose own routing holds no `route` block, or a person's edit took the block away before the run began. */
export const ROUTE_NOT_OWED_SAYS = "The records owe no judgment of the route, so the chain ran no stage.";

/** The sentence of a chain run for the pull request stage alone (`daemon-chain-start.ts#ChainStartSubject.startPullRequestStage`) where the records owe another step, as where a commit after the press of "Retry pull request" lapsed the inspection. */
export const PULL_REQUEST_NOT_OWED_SAYS = "The records owe another step than the pull request stage, so the chain ran no stage.";

/** The sentence of a work item whose records owe the step `route`: no judgment of the orchestrator's stands, or the one that stands chose a route that skips the review rounds, the inspection alone or direct, before the branch held a build. */
export const ROUTE_OWED_SAYS = "The route was left to the orchestrator, and its judgment is owed on the branch as it stands.";

/** The sentence of a chain that rests at the step `cleared` with no pull request stage owed: the commit the inspector cleared, at whose input the broad gate's newest run holds where the base names no check that runs it, and the last round, or that no round ran where the route takes none (round 0). It says what that run ended with, and stays after a later commit lapses the inspection. */
export function clearedSays(round: number, commit: string): string {
  return `The inspector cleared ${commit.slice(0, 7)}, ${round === 0 ? "with no review round" : `after round ${String(round)}`}.`;
}

/** The sentence of a chain that rests at the step `reviewed`: the last round left nothing open and the work item's route takes no inspection, or, at round 0, the route takes no review round either. */
export function reviewedSays(round: number): string {
  if (round === 0) return "The work item's route takes no review round and no inspection, so the chain ends here.";
  return `Review round ${String(round)} left nothing open. The work item's route takes no inspection, so the chain ends here.`;
}

/** The sentence of a chain that rests after the pull request stage opened its pull request. */
export function pullRequestOpenSays(number: number): string {
  return `Pull request #${String(number)} is open.`;
}

/** The sentence of a chain that rests after the pull request stage gave an open pull request the inspection of the commit given. */
export function pullRequestCarriesSays(number: number, commit: string): string {
  return `Pull request #${String(number)} carries the inspection at ${commit.slice(0, 7)}.`;
}

/** The sentence of a chain an inspector's `withheld` verdict stopped: the verdict's reason, as the inspector wrote it, ended with one full stop. */
export function withheldSays(reason: string): string {
  return `The inspector withheld its verdict: ${reason.replace(/\.+$/u, "")}.`;
}

/** The sentence of a chain whose broad gate did not start: why, as a sentence's second half. */
export function gateNotRunSays(why: string, check: string = BROAD_GATE): string {
  return `${gateName(check)} did not run: ${why.replace(/\.+$/u, "")}.`;
}

/**
 * Why Owlery holds a merge the person delegated while a heavy decision they
 * have not read stands decided, or a step but one that holds a finding
 * (`shared/finding-step.ts#isFindingStep`) stands left (`mergeOwed`): how many of
 * each, naming none of a kind that holds nothing, and where the decisions are
 * read, under the head `renderer/view/decisions.ts#DECISIONS_HEAD` of the work
 * item's view. Where steps hold it, the last sentence keeps the person from
 * marking a finding's step taken for the merge's sake, whose commit would move the
 * head for nothing.
 */
export function heavyUnreadSays({ heavy, steps }: Pick<UnreadCounts, "heavy" | "steps">): string {
  const count = (n: number, one: string): string => `${String(n)} ${one}${n === 1 ? "" : "s"}`;
  const waits = [...(heavy === 0 ? [] : [`have not read ${count(heavy, "heavy decision")}`]), ...(steps === 0 ? [] : [`have not taken ${count(steps, "step")}`])];
  return [
    `Owlery holds the merge, since you ${waits.join(" and ")} of the work item.`,
    ...(heavy === 0 ? [] : [`Read ${heavy === 1 ? "it" : "them"} under "Decided without asking" in the work item's view.`]),
    ...(steps === 0 ? [] : ["Owlery does not wait for a step that files an issue, nor for a kept finding."]),
  ].join(" ");
}

/** Why Owlery holds a merge the person delegated while a line of the work item's `decisions.md` was not read (`shared/heavy-decision.ts#refusedLines`): the first such line with the reader's reason, how many more there are, and what ends the hold. */
export function recordRefusedSays([first, ...more]: readonly [Unread, ...Unread[]]): string {
  const others = more.length === 0 ? "" : ` ${String(more.length)} more ${more.length === 1 ? "line was" : "lines were"} not read either.`;
  return `Owlery holds the merge, since line ${String(first.line)} of the work item's decisions.md was not read, and a heavy decision may stand there: ${first.why.replace(/\.+$/u, "")}.${others} Mend ${more.length === 0 ? "that text" : "each"} or take it out, and Owlery judges the merge again. A heavy decision that then stands there waits for your read.`;
}

/** A text as a word of a shell's line, as it stands where a shell reads nothing in it. */
export const shellWord = (text: string): string => (/^[\w./@:+-]+$/u.test(text) ? text : `'${text.replaceAll("'", `'\\''`)}'`);

/** What ends a refusal over a file git does not track in the submodule at `path`, which git names `name`: the command that has the chain pass over such files, and what else it then passes over (`submodule-loose.ts#insideSays`). */
export const passOverSays = (name: string, path: string): string => ` Or run \`git config ${shellWord(`submodule.${name}.ignore`)} untracked\`, and the chain passes over each file git does not track in ${path}, your own among them, in every work item of the repository.`;

/** A sentence without what `passOverSays` adds, for a role of the daemon's chain: which files the chain passes over in every work item is the person's to say. A path and a submodule's name stand in the sentence as a person or a build wrote them, and can hold these words, so the last command and the last end count. */
export const withoutPassOver = (says: string): string => says.replace(/^(.*[^.])\.? Or run `git config '?submodule\..* untracked`, and the chain passes over each file git does not track in .* in every work item of the repository\.?/su, "$1");

/** A refusal as the chain command prints it to a pane's session, an agent that does what a refusal names: whole, since the person at the pane needs the command, and with a line after it that says whose the command is where it holds the one of `passOverSays`. */
export const passOverAsked = (says: string): string => (withoutPassOver(says) === says ? says : `${says}\nThat \`git config\` command is the person's to decide. Do not run it on your own: tell the person what it does, and run it only on their word in this run.`);

/** The command that puts `path` back as the branch's last commit holds it, wherever the worktree stands, and whatever tag bears the branch's name. */
const restores = (branch: string, path: string): string => `\`git restore --source=${shellWord(`refs/heads/${branch}`)} --staged --worktree -- ${shellWord(path)}\``;

/**
 * What a commit that takes a cleared inspection from the head costs, and what
 * the person does after it. A sentence of a commit a merge waits for holds
 * this only where the commit does that:
 *
 * - A commit the person makes as `headEndsSays` asks does, since it changes
 *   more of `decisions.md` than a step's mark.
 * - Owlery's commit of the person's words does where it holds more than marks
 *   of steps, a reversal or an answer. One that does nothing to that file but
 *   mark steps taken leaves the inspection standing (`left-steps.ts`), and the
 *   merge can follow it with nothing pressed. `waitingWords` says it for the words
 *   a merge waits for, of which an answer is none.
 * - Owlery's commit of a change of the route, or of the branch's new name,
 *   changes `routing.md`, which is no closing record
 *   (`record-names.ts#CLOSING_RECORDS`), and does too. Their sentences
 *   (`merge-waits.ts`) say that Owlery judges the merge after them, and not
 *   this, since they also stand where no inspection is cleared.
 */
export const COMMIT_LAPSES = 'That commit lapses the inspection, so press "New inspection" after it.';

/** A work item's record as its branch's head holds it beside the worktree's: where it stands, and what the worktree's file is now, `gone` where it is missing or empty, `unread` where Owlery does not read it or a line of it, and otherwise `read`. */
export interface HeadBeside {
  branch: string;
  path: string;
  file: "gone" | "unread" | "read";
}

/**
 * What ends a hold on what the head holds, by the head and the worktree
 * together. Where the head holds something that was not read, `mends`, it reads
 * no better once the file is back, so only a commit of a file that reads ends
 * the hold, and the way to such a file depends on what stands in the worktree.
 * Everything else the head holds is read or taken once the file is back, which
 * costs no inspection, and a file that reads can be committed instead.
 */
function headEndsSays({ branch, path, file }: HeadBeside, mends: boolean, then: string): string {
  if (mends) {
    const first = { gone: `Bring the file back with ${restores(branch, path)}, mend what was not read, and commit it`, unread: "Mend the file in the worktree, and commit it", read: "Commit the file as it stands now" }[file];
    return `Only a commit ends that. ${first} to the branch ${branch}. ${COMMIT_LAPSES}`;
  }
  const back = `Bring the file back with ${restores(branch, path)}${file === "gone" ? "" : ", which drops what the file holds now"}, and ${then} in the work item's view.`;
  return file === "read" ? `${back} Or commit the file as it stands now to the branch ${branch}. ${COMMIT_LAPSES}` : back;
}

/**
 * Why Owlery holds a merge the person delegated while the branch's head holds
 * in its record what the worktree's own does not show the person: heavy
 * decisions they have not read and steps left; or lines that were not read,
 * whatever the worktree's holds. Each stands by its count. The merge takes the
 * head, so what the worktree shows does not answer for them. It says how the
 * hold ends (`headEndsSays`).
 */
export function headApartSays(beside: HeadBeside, { heavy, steps, refused }: { heavy: number; steps: number; refused: number }): string {
  const count = (n: number, one: string, more: string): string[] => (n === 0 ? [] : [`${String(n)} ${n === 1 ? one : more}`]);
  const holds = [...count(heavy, "unread heavy decision", "unread heavy decisions"), ...count(steps, "step not taken", "steps not taken"), ...count(refused, "line that was not read", "lines that were not read")].join(", ");
  const then = [...(heavy === 0 ? [] : [`read the decision${heavy === 1 ? "" : "s"}`]), ...(steps === 0 ? [] : [`take the step${steps === 1 ? "" : "s"}`])].join(" and ");
  return `Owlery holds the merge, since the branch's last commit holds ${holds} in ${beside.path}, and the merge takes that commit. ${headEndsSays(beside, refused > 0, then)}`;
}

/** Why Owlery holds a merge the person delegated while it cannot read the record at the branch's head, and what ends that (`headEndsSays`). */
export function headUnreadSays(beside: HeadBeside, why: string): string {
  return `Owlery holds the merge, since it could not read ${beside.path} as the branch's last commit holds it, and a heavy decision may stand there: ${why.replace(/\.+$/u, "")}. ${headEndsSays(beside, true, "")}`;
}

/** Why Owlery holds a merge the person delegated while the worktree does not hold the head's directory of the work item, or another names the branch too, and what ends that: `lost` is the path to bring back, null where the head's directory names the branch in the worktree, and `others` are the other directories that name it there. */
export function recordUnplacedSays({ branch, directory, lost, others }: { branch: string; directory: string; lost: string | null; others: readonly string[] }): string {
  const ends = [...(lost === null ? [] : [`Bring it back with ${restores(branch, lost)}.`]), ...(others.length === 0 ? [] : [`Take the branch out of the routing.md of ${others.join(", ")}.`])];
  return `Owlery holds the merge, since it cannot tell which decisions are this work item's. In the worktree only ${directory}, the folder the branch's last commit holds, may name the branch ${branch} in its routing.md. ${ends.join(" ")} Owlery then judges the merge by the decisions that stand there.`;
}

/** The person's words a merge waits for the commit of, or null where there is none: `what`, as a sentence names them inside, and `lapses`, whether that commit takes the cleared inspection from the head for them (`COMMIT_LAPSES`), as a reversal does and marks of steps alone do not. */
export function waitingWords({ reversed = 0, marked = 0 }: Pick<RecordHold, "reversed" | "marked">): { what: string; lapses: boolean } | null {
  const words = [...(reversed === 0 ? [] : [`your reversal of ${String(reversed)} decision${reversed === 1 ? "" : "s"}`]), ...(marked === 0 ? [] : [`your mark of ${String(marked)} step${marked === 1 ? "" : "s"} as taken`])];
  return words.length === 0 ? null : { what: words.join(" and "), lapses: reversed > 0 };
}

/**
 * Why Owlery holds a merge the person delegated while the branch's head holds
 * `count` of their reversals that no fix pass has answered, and the two ways
 * on. A commit of a reversal lapses the inspection, and on a route with a
 * review the chain owes a fix pass before the next one (`step.ts#stepOwed`),
 * so an inspection cleared over such a reversal is one of a route that has
 * none, which is the route the sentence speaks of.
 */
export function reversalUnansweredSays(count: number): string {
  return `Owlery holds the merge, since no fix pass has answered your reversal of ${String(count)} decision${count === 1 ? "" : "s"}, and none runs on the work item's route, which has no review. Choose a route with a review and an inspection with "Route…" in the work item's menu, and then press "New inspection", or merge the pull request yourself.`;
}

/** Why Owlery holds a merge the person delegated on the work item's record, each reason only where it holds the merge: what the person has still to read and take, a reversal or a mark of a step no commit holds yet, a reversal the branch's head holds that no fix pass has answered, what was not read, and what the branch's head holds that the worktree does not show; and which hold of the person's it is (`PersonHold`): their read before the record's mending, that before a reversal no pass has answered, and that before a step they have not marked taken, the last two of which carry `heldForPerson` too, and none where only a commit Owlery owes holds it. Null where nothing of it holds the merge. */
export function recordHoldOf({ refused, reversed, unanswered = 0, marked = 0, apart, heavy, steps: counted }: UnreadCounts): { held: string; personHold?: Extract<PersonHold, "read" | "record" | "reversal" | "step">; heldForPerson?: true } | null {
  const [first, ...more] = refused;
  // A step the person marked taken is no step they have not taken.
  const steps = counted - marked;
  const words = waitingWords({ reversed, marked });
  const says = [
    ...(heavy > 0 || steps > 0 ? [heavyUnreadSays({ heavy, steps })] : []),
    ...(words === null ? [] : [`Owlery holds the merge until a commit holds ${words.what}. Owlery makes that commit itself.${words.lapses ? ` ${COMMIT_LAPSES}` : ""}`]),
    ...(unanswered === 0 ? [] : [reversalUnansweredSays(unanswered)]),
    ...(first === undefined ? [] : [recordRefusedSays([first, ...more])]),
    ...(apart === undefined ? [] : [apart]),
  ];
  if (says.length === 0) return null;
  return { held: says.join(" "), ...(heavy > 0 ? { personHold: "read" as const } : first !== undefined || apart !== undefined ? { personHold: "record" as const } : unanswered > 0 ? { personHold: "reversal" as const, heldForPerson: true as const } : steps > 0 ? { personHold: "step" as const, heldForPerson: true as const } : {}) };
}

/** Why Owlery holds a merge the person delegated at a cleared head that is not the commit it last sent with the pull request's body, as one the look found open whose body Owlery has not written (`mergeOwed`, `PullRequest.pushed`). */
export const bodyUnwrittenSays = "The pull request's body does not carry the inspection cleared at its head, so Owlery does not merge it until it has written that inspection there.";

/** Why Owlery holds such a merge where a write of that inspection was refused for what only the person ends, as a body whose marker lines they removed or doubled, and what ends that. Why it was refused stands beside this sentence (`pull-request-watch.ts#rewriteFailureSays`). */
export const bodyRefusedSays = "Owlery cannot write the inspection cleared at the pull request's head into its body, for the reason said beside this, so it does not merge it. Put that right, and Owlery writes the inspection there and judges the merge again.";

/** Why Owlery holds such a merge where GitHub lists more than one open pull request of the branch, since it rewrites the body only where GitHub lists one (`pull-request-send.ts#followCleared`), and what ends that. */
export const severalSays = "The branch has more than one open pull request, and Owlery writes the inspection cleared at its head into the body only where it has one, so it does not merge the pull request. Close the others, and Owlery judges the merge again.";

/** Why the pull request stage pushes nothing: the branch commits a path the repository's ignore rules ignore, which Owlery never sends. */
export function ignoredSentSays(path: string): string {
  return `The branch commits ${path}, which the repository's ignore rules ignore, and Owlery sends no such file.`;
}

/** The `heavy:` line of a decision of the kind `local` that names a `.env` file. */
export const ENV_HEAVY = "An edit of `.env` is marked heavy by the owner's rule of 2026-11-29.";

/** What opens the sentence of a decision that names what the two reads around a stage differ by, from the files with what became of each. */
export type DiffersSays = (files: string) => string;

/** `DiffersSays` of a stage that ended, by its name (`stageName`). It says when the files differ, and not that the stage wrote them, which the reads do not say. */
export function stageDiffers(stage: string): DiffersSays {
  return (files) => `${stage} ended with ${files} since Owlery read the worktree before it`;
}

/** A stage that the daemon's end cut, as a sentence names it inside: by its name (`stageName`), or as one of no name where the chain does not say which it was. */
export function cutNamed(stage: string | null): string {
  return stage === null ? "a stage that the daemon's end cut" : `${stage.replace(/^[A-Z]/u, (letter) => letter.toLowerCase())}, which the daemon's end cut`;
}

/** `DiffersSays` of a stage that the daemon's end cut (`cutNamed`). */
export function cutDiffers(stage: string | null): DiffersSays {
  return (files) => `What differs since Owlery read the worktree before ${cutNamed(stage)}: ${files}`;
}

/** What became of a `.env` file between the two reads around a stage: it was made, changed or removed on the machine, or a commit made between them carries a file the worktree held unchanged. */
export type EnvEditIs = "made" | "changed" | "removed" | "committed";

/** Where such a `.env` file stands: a commit made between the reads adds or changes it (`commit`), git ignores it and no such commit carries it (`ignored`), or neither (`none`). */
export type EnvCarried = "commit" | "ignored" | "none";

/** A `.env` file that differs between the two reads and that Owlery marks (`env-files.ts#stageEnvEdits`). */
export interface EnvEdit {
  path: string;
  is: EnvEditIs;
  carried: EnvCarried;
}

/** What became of the `.env` files of a worktree between two reads of their hashes (`commit-reads.ts#envFileHashes`): each path made, changed or removed, in the order of its path. */
export function envEdits(before: ReadonlyMap<string, string>, after: ReadonlyMap<string, string>): { path: string; is: "made" | "changed" | "removed" }[] {
  const paths = [...new Set([...before.keys(), ...after.keys()])].sort();
  return paths.flatMap((path) => {
    const was = before.get(path);
    const is = after.get(path);
    if (was === is) return [];
    return [{ path, is: was === undefined ? "made" : is === undefined ? "removed" : "changed" }];
  });
}

/** What each standing of an edited `.env` file says of the files that stand so, named by `them`, and of them again by `it`. */
const CARRIED_SAYS: Record<EnvCarried, (them: string, it: string) => string> = {
  commit: (them) => `a commit of the branch carries ${them}, and Owlery sends no such file`,
  none: (them) => `no commit carries ${them}`,
  ignored: (them, it) => `git ignores ${them}, so no commit carries ${it}`,
};

/**
 * What the daemon records of the `.env` files that differ between the two
 * reads around a stage, as the decision of the kind `local` says it, which
 * `differs` opens: each file and what became of it, in the order given, then
 * where they stand, a commit of the branch, git's ignore rules or neither.
 * Where every file stands one way, the files are `it` or `them` there;
 * otherwise each way names its files.
 */
export function envDecided(differs: DiffersSays, edits: readonly EnvEdit[]): string {
  const ways = (["commit", "none", "ignored"] as const).flatMap((carried) => {
    const paths = edits.filter((edit) => edit.carried === carried).map(({ path }) => `\`${path}\``);
    return paths.length === 0 ? [] : [{ carried, paths }];
  });
  const pronoun = (count: number): string => (count === 1 ? "it" : "them");
  const said = ways.map(({ carried, paths }) => CARRIED_SAYS[carried](ways.length === 1 ? pronoun(edits.length) : listedWords(paths), pronoun(paths.length)));
  return `${[differs(listedWords(edits.map(({ path, is }) => `\`${path}\` ${is}`))), ...said].join("; ")}.`;
}

/** The sentence of a parked chain that did not go on once its questions were answered: what refused the start, as a sentence of its own. */
export function notResumedSays(why: string): string {
  return `The chain did not go on after the answers. ${why.replace(/^[a-z]/u, (letter) => letter.toUpperCase()).replace(/\.*$/u, "")}.`;
}

/** The sentence of a chain that rested and did not start again once the person's change of its route in the work item's view was committed: what refused the start, as a sentence of its own. */
export function notRestartedSays(why: string): string {
  return `The chain did not start again after the change of its route. ${why.replace(/^[a-z]/u, (letter) => letter.toUpperCase()).replace(/\.*$/u, "")}.`;
}

/** The sentence of a chain the daemon's end cut that did not start again at the next daemon's start (`daemon-chain-start.ts#ChainStartSubject.resumeCut`): what refused the start, as a sentence of its own. */
export function cutNotResumedSays(why: string): string {
  return `The chain did not start again after the daemon's end. ${why.replace(/^[a-z]/u, (letter) => letter.toUpperCase()).replace(/\.*$/u, "")}.`;
}

/** Why nothing starts in the worktree of a cut stage, named as `stageName` names it, while a program of the process group it ran in still stands (`cut-stage-end.ts#endCut`), and what the person does. It stays in the work item as it was written, past the group's end and past a restart of the Mac, so it holds then too. */
export function cutStandsSays(stage: string, group: number): string {
  return `When Owlery last looked, a program was still running in process group ${String(group)}, in which ${cutNamed(stage)}, ran, and Owlery starts nothing beside it in the worktree. \`pgrep -lg ${String(group)}\` in a terminal lists what runs there. End what the stage left, and start the chain again. Once the Mac has restarted, nothing there is the stage's: end nothing, and start the chain again.`;
}

/** The sentence of a chain that rested on its account's usage limit and did not start again once nothing held it (`daemon-usage-hold.ts#UsageHoldSubject`): what refused the start, as a sentence of its own. */
export function usageNotResumedSays(why: string): string {
  return `The chain did not start again once the usage limit no longer held it. ${why.replace(/^[a-z]/u, (letter) => letter.toUpperCase()).replace(/\.*$/u, "")}.`;
}

/** The sentence of a chain that stopped outside a stage. */
export function chainStoppedSays(why: string): string {
  return `The chain stopped: ${why.replace(/\.+$/u, "")}.`;
}

/** A list of numbers as a sentence names them: `2`, `2 and 3`, `2, 3 and 5`. */
export function listed(numbers: readonly number[]): string {
  return listedWords(numbers.map(String));
}

/** A list of words as a sentence names them: `a`, `a and b`, `a, b and c`. */
export function listedWords(said: readonly string[]): string {
  return said.length < 2 ? said.join("") : `${said.slice(0, -1).join(", ")} and ${said[said.length - 1] ?? ""}`;
}

/** The first refusal of a record the reader made, as the half of a sentence: `<the reader refuses> line 12 of <what>: <why>`, or with no line for a refusal of the record whole. Null where the reader refused nothing. */
export function firstRefusal(record: Pick<RoundRecord, "refusals">, what: string): string | null {
  const [refusal] = record.refusals;
  if (refusal === undefined) return null;
  return `the reader refuses ${refusal.line === 0 ? "" : `line ${String(refusal.line)} of `}${what}: ${refusal.why}`;
}

/** `firstRefusal` of a record read at the branch's head, with what a person does about it: a record mended in the worktree alone reads as before. */
export function refusedAtHead(record: Pick<RoundRecord, "refusals">, path: string): string | null {
  const refused = firstRefusal(record, path);
  return refused === null ? null : `${refused}. Mend the record and commit it, since Owlery reads it from the branch's last commit`;
}

/** The sentence of a chain that rests once the frame is committed and nothing is built, where the routing does not name a crafter. */
export function framedSays(): string {
  return "The frame is committed, and the routing names your own session as the builder: build it in a Claude Code pane of the work item, and start the chain once the build is committed.";
}

/**
 * The sentence of a chain that keeps running and starts no stage while a
 * session of its work item, or an agent it started, works, or, given the worktree's setup command,
 * while that command runs and neither works (`daemon-chain-run.ts#ChainRunSubject.runChain`). The
 * setup's sentence names the command, which a person who handed the work
 * over never saw run, says the wait has no end but the command's, and that
 * ending the command lets the chain go on.
 */
export function paneWorksSays(setupCommand: string | null = null): string {
  if (setupCommand !== null) return `The chain waits for the worktree's setup command to end, for as long as it runs, before the next stage; end the command to go on: ${setupCommand}`;
  return "The chain waits for a session of the work item, or an agent it started, to stop working before the next stage.";
}

/** The sentence of a chain that rests where the routing names a crafter and the branch's head holds no plan and no build. */
export function unplannedSays(): string {
  return "The routing names a crafter, and the branch's head holds no frame/plan.md for it to build to. Commit a frame and start the chain again, or answer `Implementation` with `the session` in the routing and build the work yourself.";
}
