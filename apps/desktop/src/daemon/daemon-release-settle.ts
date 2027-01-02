// The steps that start a release's settle (issue #239, `frame/design.md`
// *Scope* items 3, 6, 7 and 8, A4 to A16), and merge its pull request where
// the person gave Owlery the release's merge (#1107, H1 to H3, A1 to A12),
// which the close's read of a release calls where the repository's setting
// "Settle a release once its work has merged" is on
// (`daemon-release-close.ts#ReleaseCloseSubject`), from the facts that read
// has just made: the release's work items, the pull requests open into its
// branch, and its branch's tip as the close's fetch read it, settled or not.
// Where the settle is read, it finds the settle's pull request of the tip and
// reads what the removal removes there, decides what to do
// (`release-settle.ts#settleStep`), and, where the settle starts, pushes its
// branch and opens its pull request (`release-settle-github.ts`), or, where
// that pull request is open and Owlery holds the merge, judges and makes the
// merge (`mergeSettle`). Where a settler's judgment of the tip is owed
// (#1633), it begins the judgment (`daemon-release-settle-judgment.ts`), and
// once that ended well, reads the removal at the judgment's commit, pushes
// the branch on it and opens the pull request (`judgeSettle`). What the
// repository's version files owe against the release's number at the commit
// the settle's commit stands on, which the commit moves and which stops the
// settle where it cannot move (#1698's `frame/design.md` H4), the close's
// read hands it for the tip, and it reads at a judgment's commit
// (`version-files-git.ts#versionAt`). It keeps
// nothing but what the judgments keep: each read finds the settle's branch
// and its pull request again on the remote and on GitHub, so a daemon that
// restarted, lost its releases or runs on another machine finds the same
// settle (`frame/plan.md` *Alternatives considered* row 19).
import { type Release, releaseMergeOf } from "../shared/protocol-release";
import { type SettleJudgment, type SettleJudgments, madeOf } from "./daemon-release-settle-judgment";
import { type GitHubCli, viewPullRequest } from "./github";
import type { MergeCalls } from "./merge-end";
import type { MergeTurns } from "./merge-turns";
import type { CloseWorkItem, OpenPullRequest } from "./release-close";
import { type CloseWait, type Learnt, closeWait, waitOf } from "./release-close-stops";
import { type HoldMove, settleHold } from "./release-hold";
import { type DelegatedMerge, delegatedMerge } from "./release-merge";
import { ReleaseLeft } from "./release-removal";
import { type SignatureTries, SignatureStop, type SigningStep } from "./release-signature-tries";
import { movesOf, settleBody, settleBranch, settleMergeOwed, settleSays, settleStep, settleSubject, settleTitle, workMerged } from "./release-settle";
import { type JudgmentShape, type SettleBranchEnd, type SettlePullRequest, type SettleReach, findSettlePullRequest, openSettlePullRequest, pushSettle, readSettleBranch, readSettleHead } from "./release-settle-github";
import { type JudgmentTip, judgedBody, judgmentOwed, judgmentPaths, judgmentRead, judgmentSays } from "./release-settle-judgment";
import { readJudgmentTip } from "./release-settle-judgment-git";
import type { UnsettledDirectory } from "./settle";
import { type SettleRemoval, readRemoval } from "./settle-removal";
import { SignatureFailed, signingIn } from "./signing-git";
import type { VersionMove, VersionOwed } from "./version-files";
import { versionAt } from "./version-files-git";

/** What the close's read of a release found, which the settle reads: the release's work items and the pull requests open into its branch, both without what the release's hold keeps back (`release-hold.ts#heldBack`, #1739's H2), the directories its tip holds that the close waits for the settle to remove, that tip, what the version files owe at that tip against the release's number (`version-files-git.ts#versionAt`, #1698's `frame/design.md` H4 and H5), and `personMerges`, the sentence that the release's pull request into the default branch waits for the person's merge where the read is the one before that merge, or null in the close's own read and in the one before Owlery's merge. */
export interface SettleFacts {
  workItems: readonly CloseWorkItem[];
  openPullRequests: readonly OpenPullRequest[];
  unsettled: readonly UnsettledDirectory[];
  tip: string;
  version: VersionOwed;
  personMerges: string | null;
}

/** Where the settle reaches git and `gh`, with the turns of the merges into each base, which Owlery's merge of the settle's pull request takes its turn from (`merge-turns.ts`, #1107's G9), `signatures`, the tries to sign the settles' commits where the person's git signs them (`release-signature-tries.ts`, #2065), with `commitLimitMs`, how long one signature may take where it is not five minutes, `calls`, the calls of the close's merges that no read has found merged (`merge-end.ts`, #1641), and `hold`, which tells the close what the read moves the release's hold on the merges into its branch to (`release-hold.ts#settleHold`, #1739's H1): a hold that begins is stored before it returns, and one that the settle's closed pull request lifts the close lifts after the settle's steps, where it waits for something that settle would bring (`release-hold.ts#liftsHold`, #1837's H2). `unlisted` gives the wait on a check GitHub does not list at a head, a stop once the check has stayed unlisted (`daemon-release-close.ts#ReleaseCloseSubject`), and `learnt` takes that Owlery's merge was owed (`release-close-stops.ts#Learnt`). `writes` asks before each write, and `begins` before the merge, whether what the close's read holds still stands, the repository kept and none of its removals begun among it (`daemon-release-close.ts`, #2194): where it does not, nothing is written, and a write, or the start of a settler's judgment, throws `ReleaseLeft` out of the settle. */
export interface SettleMergeReach extends SettleReach {
  turns: MergeTurns;
  signatures: SignatureTries;
  commitLimitMs?: number;
  calls: MergeCalls;
  hold: (move: HoldMove) => void;
  unlisted: (head: string, held: CloseWait & { unlisted?: string }) => Promise<CloseWait>;
  learnt: Learnt;
  writes: GitHubCli;
  begins: DelegatedMerge["begins"];
}

/** The release as the settle reads it: its id and its repository's, which a settler's judgment is begun with, its version, its branch and its remote, and the answer on its merge with the default branch it names (`protocol-release.ts#releaseMergeOf`). */
export type SettledRelease = Pick<Release, "id" | "repositoryId" | "version" | "branch" | "remote" | "answers" | "defaultBranch">;

/**
 * The settle of a release at a read of its close: the sentence the release
 * keeps in the place of the close's, with who ends what it names
 * (`release-close-stops.ts#CloseWait`), or null where the settle does nothing and
 * the close says what it says. Where the release's work has merged
 * (`release-settle.ts#workMerged`), it reads the release's directories and
 * the policy root at the tip (`release-settle-judgment-git.ts#readJudgmentTip`),
 * which it judges with what the version files owe there against the
 * release's version, the number it took, as the close's read hands it
 * (`SettleFacts.version`, #1698's `frame/design.md` H4), and where
 * `release-settle-judgment.ts#judgmentRead` holds, it finds the
 * settle's pull request of the tip from the settle's branch
 * (`release-settle.ts#settleBranch`) into the release's branch, and reads what
 * the removal removes at the tip with the release's branch as the branch whose
 * own work it keeps (`settle-removal.ts#readRemoval`), and hands
 * `release-settle.ts#settleStep` each directory the removal keeps that the
 * close waits for, which the settle's sentence names where the removal
 * removes none (A7), going on to `personMerges` where it holds one, whether
 * the release's answer gives Owlery the release's merge, whether a
 * settler's judgment is owed (`release-settle-judgment.ts#judgmentOwed`) and
 * has not ended at the tip with no commit, as one that changed no path the
 * commit takes ends (#1633's A11), and, where that answer gives Owlery the
 * merge and the settle's pull request of the tip is open, whether the
 * settle's branch on the remote holds a judgment's commit
 * (`release-settle-github.ts#readSettleBranch`), which Owlery does not merge
 * (#1633's A10), and what the version files owe at the tip, which stops the
 * settle with its sentence where it is a refusal. Before it does what the
 * step says, it begins the release's hold on the merges into its branch where
 * the read owes a settle, or tells the close that it found the settle's pull
 * request closed (`release-hold.ts#settleHold`, #1739's H1). Where the step judges, the settle goes on
 * as `judgeSettle` states. Where it starts the settle, it pushes the settle's
 * branch, its commit moving each version file owed at the tip with the
 * subject `release-settle.ts#settleSubject` gives, or takes one that already
 * holds a settle of the tip (A10, A15,
 * #1633's H4), and opens the settle's pull request with its title and the
 * body of what the branch holds (`bodyOf`), or takes one another daemon
 * opened. A branch of the name that holds another commit stops the settle
 * with its sentence. A stop that only a person ends stands at the tip, but one
 * of Owlery's merge at the head it was judged at. A call that fails gives the sentence of a settle that
 * did not start, with the call's words, and the next read tries again (A14).
 * Where the person's git signs commits, a signature that fails stops the
 * settle with a sentence of its own, nothing is pushed, and Owlery tries again
 * at the next read by which its wait is over (`signingOf`, #2065).
 * Where it judges Owlery's merge of the open pull request, it merges it as
 * `mergeSettle` states, and a call of that merge that throws throws out of
 * it, so the close keeps its sentence of a read that failed.
 */
export async function startSettle(release: SettledRelease, reach: SettleMergeReach, facts: SettleFacts, judgments: SettleJudgments): Promise<CloseWait | null> {
  // Either reading of the settle asks the release's work to have merged, so no git is read before it has.
  if (!workMerged(facts.workItems)) return null;
  const branch = settleBranch(release.version, facts.tip);
  const owlery = releaseMergeOf(release) === "owlery";
  const failed = (error: unknown): CloseWait => (error instanceof SignatureStop ? closeWait(error.says, error.heldForPerson ? "settle" : "read", facts.tip) : closeWait(settleSays.failed(release.version, wordsOf(error)), "read", facts.tip));
  let atTip: JudgmentTip;
  let found: SettlePullRequest | null;
  let removal: SettleRemoval;
  let judged: JudgedFacts;
  const { version } = facts;
  let holdsJudgment = false;
  try {
    atTip = await readJudgmentTip(reach.folder, facts.tip, release.branch);
    if (!judgmentRead({ ...facts, directories: atTip.directories, version })) return null;
    [found, removal] = await Promise.all([findSettlePullRequest(reach.cli, branch, release.branch), readRemoval(reach.folder, facts.tip, { name: release.branch, of: "release" })]);
    judged = { release, reach, branch, atTip, removal, version, judgment: judgments.of(release.id) };
    // Only Owlery's merge reads whether the open pull request's branch holds what a settler wrote (#1633's A10), so the person's merge reads no git for it.
    if (owlery && found?.state === "open") holdsJudgment = ((await readSettleBranch(reach, { remote: release.remote, branch, tip: facts.tip, shape: shapeOf(judged) }))?.judged ?? null) !== null;
  } catch (error) {
    return failed(error);
  }
  // The directories the close waits for that the removal keeps, which the settle's sentence names where it removes none (A7).
  const kept = removal.keeps.filter(({ directory }) => facts.unsettled.some((each) => each.directory === directory));
  const made = madeOf(judged.judgment);
  const judge = judgmentOwed(atTip) && !(judged.judgment?.tip === facts.tip && made !== null && made.commit === null);
  const step = settleStep({ branch: release.branch, openPullRequests: facts.openPullRequests, found, removes: removal.removes, kept, personMerges: facts.personMerges, owlery, judge, judged: holdsJudgment, version });
  // Stored before a settler's session starts, a branch is pushed or the settle's pull request is merged, so a daemon that starts after this one ended holds too (#1739's A9).
  const move = settleHold(found, version, step);
  if (move !== null) reach.hold(move);
  if (step.does === "nothing") return null;
  if (step.does === "say") return closeWait(step.says, step.readFailed === true ? "read" : (step.stops ?? "person"), facts.tip);
  const moves = movesOf(version);
  if (step.does === "merge") return mergeSettle(release, reach, { found: step.found, branch, tip: facts.tip, removes: removal.removes, moves });
  try {
    if (step.does === "judge") return await judgeSettle(judged, judgments);
    const pushed = await pushSettle(reach, { remote: release.remote, branch, tip: facts.tip, removes: removal.removes, moves, subject: settleSubject(release.version, { removes: removal.removes, moves }), judgment: shapeOf(judged), signing: signingOf(release, reach) });
    return await openSettle(judged, pushed);
  } catch (error) {
    if (error instanceof ReleaseLeft) throw error;
    return failed(error);
  }
}

/** The words of what was thrown. */
const wordsOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** The settle's step that makes and pushes its commits, signed where `commit.gpgsign` is on for the repository's folder (#2065's `frame/design.md` *Scope* item 5, H3, H4). A signature that failed stops it with the sentence of git's lines and of what the person does, and any other failure of a settle that signs with the failure's words, and each has the next try wait. */
function signingOf(release: SettledRelease, reach: SettleMergeReach): SigningStep {
  return reach.signatures.step(release.id, signingIn(reach, "commit.gpgsign", reach.commitLimitMs), (error) => (error instanceof SignatureFailed ? new SignatureStop(settleSays.unsigned(error), true) : new SignatureStop(settleSays.failedSigned(release.version, wordsOf(error)), false)));
}

/** What the settle of a release reads at a read where a settler's judgment may stand: the release, the reach, the settle's branch of the tip, the tip as the judgment reads it, the removal at the tip, what the version files owe at the tip (#1698's `frame/design.md` H4), and the release's last judgment (`daemon-release-settle-judgment.ts#SettleJudgments.of`). */
interface JudgedFacts {
  release: SettledRelease;
  reach: SettleMergeReach;
  branch: string;
  atTip: JudgmentTip;
  removal: SettleRemoval;
  version: VersionOwed;
  judgment: SettleJudgment | undefined;
}

/** The removal at a commit of the release's branch, with that branch as the branch whose own work it keeps. */
const removalAt = ({ release, reach }: Pick<JudgedFacts, "release" | "reach">, commit: string): Promise<SettleRemoval> => readRemoval(reach.folder, commit, { name: release.branch, of: "release" });

/** The removal at a commit of the release's branch (`removalAt`) and what the version files owe there against the release's version (`version-files-git.ts#versionAt`), as the settle's commit on that commit reads them (#1698's `frame/design.md` H4). */
async function settleAt(facts: Pick<JudgedFacts, "release" | "reach">, commit: string): Promise<{ removal: SettleRemoval; version: VersionOwed }> {
  const [removal, version] = await Promise.all([removalAt(facts, commit), versionAt(facts.reach.folder, commit, facts.release.version)]);
  return { removal, version };
}

/** How a judgment's commit reads at the tip (`release-settle-github.ts#JudgmentShape`, #1633's H4): the paths `release-settle-judgment.ts#judgmentPaths` takes for the policy root and the release's directories at the tip, and what the settle's commit changes at the tip as read and at any other commit as `settleAt` reads it, none where the version files refuse there (#1698's H4). */
function shapeOf(facts: JudgedFacts): JudgmentShape {
  const { atTip, removal, version } = facts;
  const changes = (at: { removal: SettleRemoval; version: VersionOwed }) => (at.version.is === "refused" ? null : { removes: at.removal.removes, moves: movesOf(at.version) });
  return {
    takes: (paths) => judgmentPaths({ changed: paths, policyRoot: atTip.policyRoot, directories: atTip.directories }).leaves.length === 0,
    changesAt: async (commit) => changes(commit === atTip.commit ? { removal, version } : await settleAt(facts, commit)),
  };
}

/**
 * The body of the settle's pull request whose branch holds `judged`, a
 * judgment's commit, or null where it holds the settle's commit on the tip
 * alone: the body of the removal and the move at the tip
 * (`release-settle.ts#settleBody`) for none, and otherwise the body of a
 * settle a settler wrote into (`release-settle-judgment.ts#judgedBody`), with
 * the removal and the move at `judged`, and
 * with the account and the paths left out of the release's judgment where it
 * ended with that commit, or the settle made that commit of it with a
 * signature, and with no account where it did not, as where
 * another daemon pushed the branch (#1633's A12).
 */
async function bodyOf(facts: JudgedFacts, judged: string | null): Promise<string> {
  const { release, removal, atTip } = facts;
  if (judged === null) return settleBody(release, removal.removes, removal.keeps, movesOf(facts.version));
  const made = madeOf(facts.judgment);
  const own = made !== null && (made.commit === judged || made.signed === judged) ? made : null;
  const at = await settleAt(facts, judged);
  return judgedBody({ release, account: own?.account ?? null, left: own?.leaves ?? [], policyRoot: atTip.policyRoot, removes: at.removal.removes, keeps: at.removal.keeps, moves: movesOf(at.version) });
}

/**
 * Opens the settle's pull request of a branch `pushed` stands as, with the
 * settle's title and the body of what the branch holds (`bodyOf`), and gives
 * its sentence: that it waits for the person's merge where the person kept
 * the release's merge; that a settler wrote into it and it waits for the
 * person's merge where it holds a judgment's commit (#1633's A10); and that
 * Owlery merges it otherwise; or the sentence of a branch of the name that holds
 * another commit, which opens nothing.
 */
async function openSettle(facts: JudgedFacts, pushed: SettleBranchEnd): Promise<CloseWait> {
  const { release, branch } = facts;
  if (pushed.stands === "other") return closeWait(settleSays.other(branch, release.remote, pushed.commit, facts.atTip.commit), "settle", facts.atTip.commit);
  const opened = await openSettlePullRequest(facts.reach.writes, { branch, base: release.branch, title: settleTitle(release.version), body: await bodyOf(facts, pushed.judged) });
  if (releaseMergeOf(release) !== "owlery") return closeWait(settleSays.waits(opened.number, release.branch), "person", facts.atTip.commit);
  return pushed.judged === null ? { says: settleSays.opened(opened.number, release.branch) } : closeWait(settleSays.judged(opened.number, release.branch), "held", facts.atTip.commit);
}

/**
 * The settle where a settler's judgment of the tip is owed and no pull
 * request of the tip's settle is listed (#1633's `frame/design.md` *Scope*
 * item 5, A1, A3, A6 to A9, A12, A13): where a judgment of the release runs,
 * at the tip or at an earlier one, the sentence that a settler's session
 * works; where one of the tip stopped, its sentence, and nothing more, so
 * the tip is judged once (A7); where
 * one ended well at the tip with its commit, the settle stops with its
 * sentence where the version files refuse at that commit (#1698's
 * `frame/design.md` H4), and otherwise the removal and the move read at that
 * commit stand on it, and the branch is pushed, or taken where it holds a settle of
 * the tip, and its pull request opened (`openSettle`); and where none of the
 * tip ended, a branch of the settle's name on the remote is read first, so a
 * settle another daemon pushed is taken with no session and one that holds
 * another commit stops the settle, and otherwise the judgment of the tip
 * begins (`daemon-release-settle-judgment.ts#SettleJudgments.begin`), with
 * the sentence that the settler's session works.
 */
async function judgeSettle(facts: JudgedFacts, judgments: SettleJudgments): Promise<CloseWait> {
  const { release, reach, branch, atTip, judgment } = facts;
  if (judgment !== undefined && judgment.end === null) return { says: judgmentSays.working(release.version, judgment.tip) };
  const end = judgment?.tip === atTip.commit ? (judgment.end ?? null) : null;
  if (end !== null && "stopped" in end) return closeWait(end.stopped, "settle", atTip.commit);
  const commit = end?.commit ?? null;
  if (end === null || commit === null) {
    const standing = await readSettleBranch(reach, { remote: release.remote, branch, tip: atTip.commit, shape: shapeOf(facts) });
    if (standing !== null) return openSettle(facts, standing);
    reach.writes.starts?.();
    judgments.begin(release, reach, atTip);
    return { says: judgmentSays.working(release.version, atTip.commit) };
  }
  const at = await settleAt(facts, commit);
  if (at.version.is === "refused") return closeWait(settleSays.stopped(at.version.says, release.branch), at.version.readFailed === true ? "read" : "settle", atTip.commit);
  const { removes } = at.removal;
  const moves = movesOf(at.version);
  const pushed = await pushSettle(reach, { remote: release.remote, branch, tip: atTip.commit, removes, moves, subject: settleSubject(release.version, { removes, moves }), judged: commit, judgment: shapeOf(facts), signing: signingOf(release, reach), onSigned: (signed) => (end.signed = signed) });
  return openSettle(facts, pushed);
}

/**
 * Owlery's merge of the settle's pull request of the tip, `found`, which the
 * list read open (#1107's `frame/design.md` H1 to H3): it reads the pull
 * request through the person's `gh` (`github.ts#viewPullRequest`) and, where
 * that view reads it open, whether its head is the settle's commit of the tip
 * `tip` without the directories of `removes` and with the version files of
 * `moves` moved (`release-settle-github.ts#readSettleHead`, H2, #1698's
 * `frame/design.md` H4), after a fetch of the
 * settle's branch `branch`, judges both (`release-settle.ts#settleMergeOwed`),
 * and, where the merge is owed on those, merges it through
 * `release-merge.ts#delegatedMerge` in its turn of the merges into the release
 * branch, with the reads of the turn judged by the same decision and the
 * pull request's base read again as the last read of GitHub. A view that
 * reads the pull request merged or closed, as where another daemon merged it
 * since the list read it open (A10), fetches nothing, since GitHub may have
 * deleted the merged branch, and asks no merge, and one that reads it closed
 * is told to the close, which lifts the release's hold on the merges into its
 * branch where it waits for something that settle would bring (#1837's H2). It
 * gives the sentence of what holds the merge, the one of what became of the
 * call where no read has found the pull request merged after it
 * (`merge-end.ts`), with GitHub's words where GitHub refused it, as it refuses a
 * pull request merged or closed after the view (A8), the sentence that
 * Owlery merged it (A9), or null where the daemon's close ended the wait for
 * the turn. A call that throws, the view, the fetch or a read of the turn
 * among them, throws out of it.
 */
async function mergeSettle(release: SettledRelease, { folder, cli, turns, calls, hold, unlisted, learnt, begins }: SettleMergeReach, given: { found: SettlePullRequest; branch: string; tip: string; removes: readonly string[]; moves: readonly VersionMove[] }): Promise<CloseWait | null> {
  const viewed = await viewPullRequest(cli, given.found.url);
  if (viewed.state === "closed") hold("lifts");
  const settle = viewed.state === "open" && (await readSettleHead({ folder, cli }, { remote: release.remote, branch: given.branch, tip: given.tip, removes: given.removes, moves: given.moves, head: viewed.head }));
  const judged = { branch: release.branch, tip: given.tip, pullRequest: viewed, settle };
  const first = settleMergeOwed({ ...judged, reads: null });
  if (first.owed === false) return unlisted(viewed.head, first);
  const end = await delegatedMerge({ folder, cli, turns, of: `the settle of release ${release.version}`, calls, pullRequest: viewed, begins, judge: (reads) => {
    const owed = settleMergeOwed({ ...judged, reads });
    if (owed.owed === true) learnt.asked = true;
    return owed;
  } });
  if (end.asked) return { says: settleSays.merged(viewed.number, release.branch) };
  if (end.says === null) return null;
  const wait = waitOf({ ...end, says: end.says });
  // A pull request closed after the call stands at the tip, as the next read finds it closed (`settleMergeOwed`).
  return wait.stops?.is === "held" ? { ...wait, stops: { is: "held", at: given.tip } } : wait;
}
