// A work item as the daemon sends it: the commits and the changes of its
// branch, what a delete of it would lose, the setup of its worktree, and
// the work item itself, with the stage a pane runs, what the commit of a
// word of the person's or a heavy command waits for, and the budgets its
// spend is expected to pass.
import type { CameBackEvent } from "./protocol-back-records";
import type { Chain, Inspection, Recorded, TakenWork } from "./protocol-chain";
import type { Decision, LeftStep, Question, Unread } from "./protocol-decisions";
import type { PullRequest, WorkItemIssue } from "./protocol-github";
import type { WorkItemRoute } from "./protocol-route";
import type { SkeletonName } from "./protocol-skeletons";
import type { StageName } from "./stage-models";

/** One commit of a work item's branch. */
export interface CommitInfo {
  /** The commit's hash as git shortens it. */
  hash: string;
  subject: string;
  /** When the commit was made, as the committer's clock had it. */
  at: number;
  /** The lines the commit added and removed, over the files git counts lines of; both null where it changed files and git counts lines of none of them, as for binary files. A merge's lines are those it brought onto the branch: its difference from its first parent. */
  added: number | null;
  removed: number | null;
}

/** A commit of the branch that a record at the branch's head names: the commit, whole, and which record names it: a round record's `target:`, the newest run block of the broad gate's record, the newest verdict block of the inspection with its word, or the commit that lapsed the inspection (`daemon/inspection-sheet-records.ts#commitMarks`). */
export type CommitMark =
  | { commit: string; by: "round"; round: number }
  | { commit: string; by: "gate" }
  | { commit: string; by: "verdict"; is: "cleared" | "withheld" | "undecided" }
  | { commit: string; by: "lapse" };

/** What came back from a work item's pull request on its way back (#72, H4): each event handed in a batch of the way back, the lowest batch first and each batch in its record's order, and the commit the inspection cleared again at, whole, or null while the way back runs or stands stopped before a cleared verdict. */
export interface CameBack {
  events: CameBackEvent[];
  cleared: string | null;
}

/** One file a work item's branch changed. A file that was moved is two: one removed, one added. */
export interface FileChange {
  /** The file's path from the top of the repository. */
  path: string;
  /** Null where git counts no lines of the file, as for a binary file. */
  added: number | null;
  removed: number | null;
}

/** What a work item's branch changed since the commit its head last shares with `baseBranch`, or since `baseCommit` where no base branch is recorded, its name is no ref's or the two share no commit (`daemon/branch-since-base.ts#changesFrom`): the count of the files and the sums of their lines, and the first of the files. */
export interface Changes {
  files: number;
  added: number;
  removed: number;
  /** 50 files at most, in git's order of paths. */
  list: FileChange[];
}

/**
 * What deleting a work item would remove, as the daemon reads it from git,
 * so a person reads each thing by name before the delete. Each list holds
 * 500 entries at most, and the count beside it says how many there are in
 * all.
 */
export interface WorkItemLoss {
  /** The local branch a delete removes with `git branch -D`: the work item's branch, where Owlery made it and it exists. Null where it does not exist, where the work item has no branch, and where its branch is one Owlery did not make, which a delete leaves. */
  branch: string | null;
  /** The worktree's folder, where git lists a linked worktree there: a delete removes it with `git worktree remove`. A folder git lists none at stays on disk. */
  worktree: string | null;
  /** The folder of the daemon's run folder that keeps the work item's files and commits since an archive removed its folder: a delete removes it, its manifest first. Where git reads nothing in the repository's folder, a delete removes nothing on disk, so it names the folder that stays. Null where no archive removed the folder. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  archive?: string | null;
  /** The commits that the branch, the worktree's `HEAD` or the archived commit of the store `archive` holds and that no other local branch, no remote's branch as the clone holds it and no tag holds, the newest first. Where git no longer holds the archived commit and the store bundles commits, that commit alone, with a subject that says the bundle keeps it. After them stand, of each submodule's repository that goes with the worktree, the commits that `HEAD`, a branch, another ref or an entry of the stash there holds and that no remote's branch and no tag there holds, but for the one the work item's base commit names for a submodule and what stands before it, each such subject after the submodule's path and a colon. */
  commits: { hash: string; subject: string }[];
  commitCount: number;
  /** The tracked files of the worktree, and of the store `archive`, with a change that is not committed, by path, those inside its submodules among them. A sentence that says what Owlery did not look inside or could not compare stands among them. */
  uncommitted: string[];
  uncommittedCount: number;
  /** The untracked files of the worktree, those inside its submodules among them, and of the store `archive`, each by its own path, a folder of a submodule with no repository in it that holds anything by its path and a slash, and each text of the copies the daemon keeps of what was written in the work item's merges that it took back, at a record a stage wrote again and at one Owlery put back after a stage, by its path from the daemon's run folder, such as `taken-back/7/1/files/c.txt`, or a folder of them it cannot read, by its path and a slash. A delete then leaves the copies. */
  untracked: string[];
  untrackedCount: number;
  /** The files and the folders of the worktree, of its submodules and of the store `archive` that git ignores, a folder as one name, such as `node_modules/`. The removal of the worktree or of the store removes them, and they make no delete a forced one. */
  ignored: string[];
  ignoredCount: number;
  /** The paths of the submodules whose own repositories stand in the worktree's folder or in its git directory and go with it, those inside another submodule and a deinitialized one among them, in order. What they hold that would be lost stands in the lists above. They make no delete a forced one. A daemon of an earlier build sends neither field, and a client reads their absence as none. */
  submodules?: string[];
  submoduleCount?: number;
  /** Why the delete cannot run, as a sentence the window shows as it is: another worktree has the branch checked out, or the worktree is locked. Null where it can. */
  blocked: string | null;
  /** True where git reads nothing in the repository's folder. A delete then takes the work item off the list and removes nothing on disk. */
  unreachable: boolean;
  /** A text that differs wherever anything above differs, the entries a list leaves out among it. A delete carries the stamp of the loss the person read. */
  stamp: string;
}

/** The sentence that says a work item's branch was made though git did not end well, with git's words, closed as a sentence, as `WorkItem.branchUnfinished` holds them. */
export const madeButSays = (branch: string, words: string): string => `The branch ${branch} was made, but git did not say that it finished: ${words}`;

/** Whether a delete would lose work: the loss names a commit, a tracked file with a change, an untracked file, or a text of a copy kept of a merge that was taken back or a folder of one that cannot be read, which are among the untracked files. Such a delete runs only where the person chose to force it. The ignored files and folders lose none. */
export function losesWork(loss: Pick<WorkItemLoss, "commitCount" | "uncommittedCount" | "untrackedCount">): boolean {
  return loss.commitCount > 0 || loss.uncommittedCount > 0 || loss.untrackedCount > 0;
}

/** How many files of each kind an archive that removes a work item's folder keeps in its store, and a restore puts back: the tracked files with a change that stand in the folder, the tracked files the folder no longer holds, the paths whose staged state differs from the commit, the untracked files, and the files git ignores, with each ignored folder the person chose to keep counted as one. A file of two kinds, as a changed file whose change is staged, is counted in each. */
export interface ArchiveKept {
  changed: number;
  deleted: number;
  staged: number;
  untracked: number;
  ignored: number;
}

/** What an archive of a work item that removes its folder would keep and leave out, as the daemon reads it (`planArchive`); nothing is changed by the read. */
export interface ArchivePlan {
  /** Whether git lists the work item's folder as a linked worktree of its repository: the window then opens the archive's dialog, where the folder can be removed or the dialog says why not. */
  linked: boolean;
  /** Null where the folder can be removed, and otherwise why it cannot, as a sentence the window shows as it is. */
  removable: string | null;
  kept: ArchiveKept;
  /** The first 500 ignored folders the archive leaves out, each as `git ls-files --others --ignored --exclude-standard --directory` names it, with its size in kilobytes, or null where it could not be measured. */
  leftOut: { path: string; kilobytes: number | null }[];
  /** How many ignored folders there are; a folder past the first 500 is kept. */
  leftOutCount: number;
  /** What removing the folder frees, in kilobytes: the folder's size less the files the store keeps, or null where it could not be measured. */
  freesKilobytes: number | null;
  /** Whether the work item's chain is running, which the archive ends. */
  chain: boolean;
  /** A text that differs wherever what the plan read differs, the sizes apart. An archive that removes the folder carries the stamp of the plan the person read. */
  stamp: string;
}

/** What a restore of a work item whose folder an archive removed would put back, as the daemon reads it (`planRestore`); nothing is changed by the read. */
export interface RestorePlan {
  /** The folder the worktree comes back to, the one it had. */
  folder: string;
  /** Why the restore cannot run, as a sentence the window shows as it is, or null where it can. */
  blocked: string | null;
  /** The archived commit and the branch's tip now, `to` null where the branch is gone; null where the branch stands at the archived commit or the work item has no branch. */
  moved: { from: string; to: string | null } | null;
  kept: ArchiveKept;
  /** The hooks git runs as it makes the worktree, a line each: a file's full path, or the setting that names a command (`hook-stands.ts#hooksNamed`). It is null where git runs none or the restore cannot run, and absent from a daemon of an earlier build, which names none. */
  hook?: string | null;
  /** The command a new worktree of the repository runs now: the person's own where they set one, and the text the main checkout's `.worktreesetup` holds otherwise, or null where neither names one. */
  setupCommand: string | null;
  /** Whether a new worktree copies ignored paths now: the main checkout holds a `.worktreeinclude`, or the person set patterns of their own. */
  includes: boolean;
  /** A text that differs wherever anything above differs. A restore carries the stamp of the plan the person read. */
  stamp: string;
  /** Where `setupCommand` stands to the person's approval. It is no part of the stamp: a restore whose approval changed since the plan is not refused, and runs the command only where it is approved then. */
  setupCommandFrom?: SetupCommandFrom;
}

/** Whose the command a plan carries, `setupCommand`, is, and whether the act the plan is for would run it: `person`, the person's own (`protocol-repository.ts#Repository.setupOwn`), which it would; `approved`, the repository's, as the person approved it (`protocol-repository.ts#Repository.setupApproved`), which it would; or `unapproved`, the repository's, which it would not. It is absent where `setupCommand` is null and from a daemon of an earlier build, and a daemon of a build before the person's own setup sends no `person`. */
export type SetupCommandFrom = "person" | "approved" | "unapproved";

/**
 * What the daemon did to set up a work item's worktree, as the repository's
 * two files and the person's own setup (`protocol-repository.ts#Repository.setupOwn`)
 * named it when the setup began: the ignored paths that the patterns of
 * `.worktreeinclude` and the person's gave, copied from the main checkout,
 * and the person's command, or else the one of `.worktreesetup`, run
 * in a pane of the work item, or ahead, with no pane, in a worktree the
 * daemon kept ready and the work item took (`takenReady`). It also names the
 * lines of the person's that were to keep a file out and kept nothing out
 * (`idleKeepOuts`).
 */
export interface WorktreeSetup {
  /** The ignored paths copied from the main checkout, 500 at most, a folder as one path, such as `node_modules/`, but by its parts where the person's patterns leave out something in it. A path that stood in the worktree already is not copied and not listed. */
  copied: string[];
  copiedCount: number;
  /** The paths that could not be copied, each with the error, 500 at most. Where the staging folder of a failed copy could not be removed, the error names that folder, which stays beside the path's place. */
  failedCopies: { path: string; why: string }[];
  /** The command a new worktree would run as the setup began, the person's own or the one `.worktreesetup` held, whole, whether or not it ran, or null where neither named one. */
  command: string | null;
  /** The pane the command runs in, a pane of the kind `shell`, or null where no command stands or none ran, where its pane could not start, and once the daemon that started the pane has stopped, since the next daemon gives its id to another pane. */
  paneId: number | null;
  /** `running` from the pane's start until its process exits. `succeeded` where the command exited with 0 and no signal ended it, or no command stands, or none ran for want of an approval (`unapproved`), and no copy failed, the daemon did not end the pane and the command to run was the one shown; `failed` otherwise. A process a signal ended reports the code 0. */
  state: "running" | "succeeded" | "failed";
  /** The code the command's process exited with, or null while it runs and where no process exited. A process a signal ended reports 0, and `failure` names the signal. */
  exitCode: number | null;
  /** Why the setup failed where the exit code does not say it, as a sentence the window shows as it is: the pane ended before its command did, a signal ended the command, the daemon stopped, `.worktreesetup` changed since the person approved its command, or the command to run changed after the setup was shown, so no command ran, a git command failed, or the file or the shell could not be read or started. Null otherwise. */
  failure: string | null;
  startedAt: number;
  /** When the setup ended, or null while it runs and where the daemon stopped before it ended. */
  endedAt: number | null;
  /** True on the setup of a work item whose creation took the worktree its repository kept ready (`protocol-repository.ts#Repository.readyWorktree`): the setup's other fields are that worktree's setup as it ended, with no pane and `succeeded`, except `idleKeepOuts`, which is read at the take. Absent from every other setup, and from a daemon of an earlier build; a window of an earlier build shows the setup as one that succeeded. */
  takenReady?: true;
  /** True where `command` did not run because the person had approved no command of the repository (`protocol-repository.ts#Repository.setupApproved`). The setup copied the included paths and has not failed for it. Absent from every other setup, one whose command differs from the approved one among them, which failed and says so in `failure`, and from a daemon of an earlier build. */
  unapproved?: true;
  /** The lines of the person's patterns (`protocol-repository.ts#Repository.setupOwn`) that open with `!` and kept nothing out, as git read them for the copy of the setup, or at the take of a worktree kept ready: a line whose match is copied all the same, or that matches nothing the patterns name. In the order the person wrote them, each whole without its line end. The setup's `state` and `failure` say nothing of them. Absent where there is none, where the paths to copy or the lines could not be read, and from a daemon of an earlier build. */
  idleKeepOuts?: string[];
}

/**
 * The decisions of a merged work item that stand `reversed` in its record as
 * the daemon last read it, in the place the comment of `WorkItem.decisions`
 * gives, and not in the record at the merged
 * commit, the head GitHub held of its pull request when it merged
 * (`daemon/late-reversals.ts`, issue #1842). `directory` is the work item's
 * directory from the repository's top, joined with `/`, and `decisions` the
 * decisions' ids in the record's order. A merged commit with no such record
 * holds none of them, and one that holds a decision reversed in other words
 * does not hold this reversal. `known` is false where the clone does not hold
 * the merged commit, and `decisions` is then each decision that stands
 * `reversed`.
 */
export interface LateReversals {
  directory: string;
  decisions: number[];
  known: boolean;
}

/** The ports a work item holds: `count` consecutive ports from `first`, which no other work item of the daemon holds (`daemon/worktree-ports.ts`). */
export interface WorkItemPorts {
  first: number;
  count: number;
}

/**
 * One piece of work, in a worktree of its own, of one repository: `repoId` is
 * that repository's id and `repo` its main checkout's top-level folder, `branch` the work
 * item's branch, `worktree` its folder.
 */
export interface WorkItem {
  id: number;
  title: string;
  /** The id of its `protocol-repository.ts#Repository`. In a look that a build before the repositories wrote it is 0, which no repository bears. */
  repoId: number;
  repo: string;
  /** Its repository's `name`. */
  repoName: string;
  /** The work item's local branch, or null where it has none yet: its worktree then stands at a commit with `HEAD` detached, and the counts, the commits and the changes are those of that `HEAD`. */
  branch: string | null;
  /** True where Owlery made the branch, so a delete removes it and a rename may rename it; false where the work item has no branch, and where the branch is one Owlery did not make. A daemon of an earlier build sends no such field, and a client reads its absence as true, since such a daemon made every work item's branch. */
  ownsBranch?: boolean;
  worktree: string;
  createdAt: number;
  /** The commit the work starts from, or null for a work item made before this was recorded: the base's commit the worktree was checked out at, or for a branch the person picked the commit it shares with the base, and its tip where it shares none or there is no base. For a remote's branch as the base it is the commit the remote held when the daemon fetched that branch for the creation, and the commit the clone held where the fetch failed. A work item made by a build that cut a branch at each creation holds the commit its branch was cut at. */
  baseCommit: string | null;
  /**
   * The branch the work item starts from, a local branch or a remote's,
   * named as a person reads it: a local branch by its name, such as `main`, and
   * a remote's branch by the remote's name, a slash and the branch's name, such
   * as `origin/main`. The daemon reads the name as the local branch of that name
   * where one exists, and as the remote's branch otherwise. Null where the
   * work started at the checkout's commit, in a repository with no default
   * base, and for a work item made before this was recorded.
   */
  baseBranch: string | null;
  /** How many commits the branch holds that `baseBranch` does not hold, or null where no base branch is recorded, that branch is gone, or the daemon has read none. A remote's branch is counted as the person's clone holds it, so the count moves at a fetch. A base merged into the branch adds none of its own, and a branch its base took is ahead by none. */
  aheadOfBase: number | null;
  /** How many commits `baseBranch` holds that the branch does not hold, or null where `aheadOfBase` is null. It is counted with `aheadOfBase`, against the base as the person's clone holds it, so it moves at a fetch and no remote is asked. A base merged into the branch leaves it behind by none. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  behindBase: number | null;
  /** How many commits the branch holds after `baseCommit`, the base's own among them once the base was merged in, or null where the daemon has read none. */
  newCommits: number | null;
  /** How many commits of the branch's own its head holds after `baseCommit` that change a path outside the work item's directory, the one `daemon/record-source.ts#recordPlace` names, or any path where the daemon found no such directory (`daemon/branch-since-base.ts#buildCommits`). A merge is none of them, and neither is a commit that changes no path. A commit is the branch's own where `baseBranch` does not hold it, or did not before the merge commit by which it took the branch, so the count stays as it was once the base takes the branch so, also where the branch then goes on. Where a commit of the branch's own line stands on the base branch's first-parent line, as after a fast-forward either way, it and those before it count where a routing trailer names the work item, and no other does, since nothing else there tells the branch's commits from the base's. Where the base branch is gone or none is recorded, every commit after `baseCommit` is the branch's own. Null where the daemon read the head and git could not say, which the log says. Absent where the daemon holds no reading of the branch, as for `inspection`, and from a daemon of an earlier build. Whether the branch holds a build is `built`'s to say, since a build can stand in a merge alone. The daemon reads it with `built`, where the head moved, where the base moved, and where the daemon finds the work item's directory again or another one, keeps it in memory with the other facts of the head and stores none of it. An archived work item keeps the value of the last read. The look keeps none, and it is no change of the work item since a look. */
  buildCommits?: number | null;
  /** Whether the base branch took a commit `buildCommits` counts, by a merge commit or on its own first-parent line, also where the branch then went on. False where the count is 0 or null. Absent where `buildCommits` is, and from a daemon of an earlier build, which a client reads as false. It is read, kept and left out of the look as `buildCommits` is. */
  buildTaken?: boolean;
  /** Whether the branch's head holds a build: whether its tree differs from what it last shared with its base outside the work item's directory, by the reading the chain's order stands on (`daemon/chain/standing.ts#buildAt`), so a merge of the base is none, and where the name of its base branch is gone it is read against the commit the work started from. Null where the daemon read the head and git could not say, which the log says. Absent where the daemon holds no reading of the branch, as for `inspection`, and from a daemon of an earlier build. The offer of a start of the chain reads null as no build known, and an absent field as a daemon that takes only what an earlier build offered (`new-inspection.ts#inspectionOffer`), and the approval line reads null as a build not read and an absent field by the count the daemon sends (`approval-line.ts#buildReached`). The daemon reads it with the other facts of the head, and again where the base moved, keeps it in memory with them and stores none of it. The look keeps none, and it is no change of the work item since a look. */
  built?: boolean | null;
  /** Whether a crafter's build is owed at the branch's head, by the records the chain's order reads it from (`daemon/chain/standing.ts#frameAt`): the head holds no round record and a `frame/plan.md` with an open phase, or with one the plan's reader refuses, which a start of the chain then says. It says nothing of whether the routing names a crafter: `roles` says that. False where the daemon found no directory of the work item, and where git could not say, which the log says. Absent where the daemon holds no reading of the branch, as for `inspection`, and from a daemon of an earlier build, which a client reads as false. The daemon reads it with the other facts of the head, keeps it in memory with them and stores none of it. The look keeps none, and it is no change of the work item since a look. */
  buildOwed?: boolean;
  /** The commits the branch holds after `baseCommit`, newest first, 20 at most, or null where the daemon has read none. */
  commits: CommitInfo[] | null;
  /** Null where the daemon has read none. */
  changes: Changes | null;
  pinned: boolean;
  /** True where no notification is raised for what happens in the work item, by the window or, while none is connected, by the daemon. */
  muted: boolean;
  /** The group of its repository it stands in, or null where it stands in none. */
  groupId: number | null;
  /** When it was archived, or null while it is not. */
  archivedAt: number | null;
  /** When an archive removed its folder and kept its work in the daemon's run folder, or null where no archive removed it. The daemon reads it from the stores in its run folder, whatever `repositories.json` says, so a work item whose store stands is an archived one. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  folderRemoved?: number | null;
  /** The decisions made for it in place of asking the person, as the daemon read them in the work item's record, in the order of the file. It reads the record in the work item's worktree, committed or not, in the copy the store of an archive that removed its folder holds, or, where its folder is gone and no such store gives anything, as after a person removed it by hand, at a commit of its branch, which holds nothing that nobody committed. Until its branch was read, and where the branch does not say, the list is as it was last read. A daemon of an earlier build sends no such field, and a client reads its absence as no decision. */
  decisions: Decision[];
  /** The questions of its batch and the questions it is or was parked with, as the daemon read them in the work item's record, in the order of the file. It is parked while one of them has no answer. A daemon of an earlier build sends no such field, and a client reads its absence as no question. */
  questions: Question[];
  /** The steps left for the person, as the daemon read them in the work item's record, in the order of the file. A daemon of an earlier build sends no such field, and a client reads its absence as no step. */
  steps?: LeftStep[];
  /** What the reader did not read of the work item's record, and then of the `route` blocks of its routing. A daemon of an earlier build sends no such field, and a client reads its absence as nothing unread. */
  unread: Unread[];
  /** The issue it was picked from, as the daemon read it from the `issue.md` of its directory in its worktree, committed or not, or null where its directory holds none or one the reader does not read. For a work item whose folder an archive removed it is the issue the archive's store gives, or null where that store gives none. For one whose folder is gone and no such store gives anything, as after a person removed it by hand, it is the issue it last named while the daemon ran, or, after a start of the daemon, the one its branch held at that start, or null where neither names one. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  issue?: WorkItemIssue | null;
  /** The request its creation handed it over in, which the work items one creation hands over share (`shared/batch.ts#requestBatch`), or one of its own that the daemon gave it. The daemon sends it where the work item holds one, and a client reads its absence as null, as for a work item no creation handed over and from a daemon of an earlier build. */
  request?: number | null;
  /** The grounds of the `batch: none` block of its record, which says its batch held no question for the person, as the daemon read the record. The daemon sends it where the block reads, and a client reads its absence as null. */
  noBatch?: string | null;
  /** What the work item's records say of its chain, as the daemon last read them where it read the record of its decisions, and the frame and the verdict as it last read them at the branch's head (`protocol-chain.ts#Recorded`). A daemon of an earlier build sends no such field, and a client reads its absence as a work item it draws no approval line for. The look keeps none, so a work item the look holds has none either. */
  recorded?: Recorded;
  /** The inspection its branch's head commit holds, as the daemon read it from git and the committed records. Null where the daemon read the head commit and found no inspection there, which is also what it sends where git failed at that read and where it found no directory of the work item: in its worktree, or, while its folder is gone, on its branch (`daemon/record-source.ts#recordPlace`). Absent where the daemon holds no reading of the branch: one it has not read since it started, one with no base commit recorded, and one that is gone. A daemon of an earlier build sends no such field, and one before the rename to IADD sends it under its earlier name, which a client reads as nothing. A client reads an absent `inspection` as no inspection where it draws the inspection's mark. The look keeps the field as the lists carried it, a null as null and an absent one absent. */
  inspection?: Inspection | null;
  /** The head of the daemon's last reading of the work item's branch, whole as git names it: the commit `inspection`, `commitMarks` and `cameBack` were read at, which the merge offer compares with the pull request's head on GitHub (`merge-offer.ts#mergeOffer`, #1474). Absent where the daemon holds no reading of the branch, as for `inspection`, and from a daemon of an earlier build: a client reads its absence as a head it does not know. The daemon stores none of it, and the look keeps none. */
  branchHead?: string;
  /** The other work item's commit its branch's head took before the base held it, as the daemon read it at that head (`commit-reads.ts#takenWork`). Null where it took none, where the worktree's folder is gone and the daemon found no directory of the work item on its branch, and where git failed at that read, which the log says. Absent where the daemon holds no reading of the branch, as for `inspection`, and from a daemon of an earlier build: a client reads its absence as null. The look keeps none. */
  took?: TakenWork | null;
  /** The commits the records at its branch's head name, as `daemon/inspection-sheet-records.ts#commitMarks` reads them with the inspection at that head, which the work item's commits mark. Absent where the daemon holds no reading of the branch, where the reading holds no mark, as for a work item the daemon found no directory of (`daemon/record-source.ts#recordPlace`), and from a daemon of an earlier build: a client reads its absence as no mark. The look keeps none. */
  commitMarks?: CommitMark[];
  /** What came back from its pull request on its way back, as `daemon/came-back.ts#cameBackAt` reads it at its branch's head with the inspection there (#72, H4). Where no inspection stands because the newest verdict withheld or left undecided, it reads the way back from the newest earlier verdict that cleared a commit the head holds, with no cleared commit (W11). Null where no handed section stands on the way back, and where no inspection stands and no earlier verdict cleared such a commit, and where the daemon found no directory of the work item (`daemon/record-source.ts#recordPlace`). Absent where the daemon holds no reading of the branch, as for `inspection`, and from a daemon of an earlier build: a client reads its absence as null. The look keeps none. */
  cameBack?: CameBack | null;
  /** The setup of its worktree, the last one run, or null where its repository named neither file. */
  setup: WorktreeSetup | null;
  /** The ports it holds, which its setup and its panes receive, or null where it holds none, as where every block was held or had a port in use when the daemon chose, and where an archive removed its folder, until its restore takes a block. The look keeps none. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  ports?: WorkItemPorts | null;
  /** Its chain: where the run the daemon started for it stands, with the stages of every start, or null where none ran for it. A daemon of an earlier build sends no such field, and a client reads its absence as no chain. */
  chain: Chain | null;
  /** Its pull request, as GitHub last answered, or null where the daemon opened none for it. The daemon keeps it, and no record of the repository holds it. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  pullRequest: PullRequest | null;
  /** That the repository's push hook ran outside the work item's worktree when Owlery pushed the head of its open pull request, and checked the files there and not the branch's, or that none ran there while one runs in the worktree (`daemon/pull-request-push.ts#pushFrom`), as sentences its view shows. Null where neither place holds a push hook, where the head is a commit Owlery did not push, and once the person pushed that commit from the window. A daemon of an earlier build sends no such field, and a client then says nothing. */
  pushHooks?: string | null;
  /** Its branch's hotfix reading (H1 and H3 of #64): the prefix where its branch's name starts with its repository's hotfix prefix, which `Hotfix prefix` of the records root's `config.json` names as its base branch holds it (`daemon/hotfix-prefix.ts`), read with the branch at each read of it; null where it does not, where no prefix stands, and where the work item has no branch or no base branch. Absent where the daemon holds no reading of the branch, and from a daemon of an earlier build; a client reads its absence as null. */
  hotfix?: { prefix: string } | null;
  /** The person's reversals that the merged commit of the work item does not hold, so no settle reads them, or, where `known` is false, that it may not hold (`LateReversals`). Absent where its stored pull request does not read merged, where no decision is late, where the daemon has not read the merged commit yet, and from a daemon of an earlier build. The daemon reads it from the record and from git and stores none, and a look keeps none. */
  lateReversals?: LateReversals;
  /** How far the branch of a work item whose stored pull request reads merged goes past it (issue #2013). `commits` is how many commits the branch's head holds that change a path outside the work item's records and that neither the pull request, as far as the clone shows it, nor the base holds, no merge among them (`daemon/since-merge.ts#sinceMerge`); null where the clone does not hold the head that merged and such commits are left, which that head may hold. Absent where the pull request does not read merged, where no such commit is left, where the work item is archived, where the daemon holds no reading of the branch or has not read this yet, and from a daemon of an earlier build: a client reads its absence as nothing to say. The daemon reads it with the other facts of the head and stores none, and it is no change of the work item since a look. */
  sinceMerge?: { commits: number | null };
  /** The id of the account set on the work item, or null where none is set there and where the daemon does not keep the one that is. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  accountId?: number | null;
  /** The heavy command of its worktree that waits for a turn on the machine, the one that began to wait first where several do, or null where none waits. The daemon stores no queue, so a look keeps none. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  machineWait?: MachineWait | null;
  /** What the commit of a word of the person's waits for, where the work item's record in its worktree holds one, a reversal, an answer or a step marked taken, that the record at the worktree's HEAD does not hold, or of the branch's new name, where the `routing.md` at that HEAD names another branch than the work item's (`WordOwed.of`). Null where neither is owed, and where the first try to commit it is due or under way. The daemon reads it from the tree and stores none, so a look keeps none, and it is no change of the work item since the look. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  wordOwed?: WordOwed | null;
  /** What the commit of the person's change of the work item's route in its view waits for, where the daemon keeps one that no commit of its `routing.md` holds yet (`changeRoute`): `session` while a stage of its chain runs, a session of it, or an agent it started, works, a pane of it runs a stage or the worktree's broad gate runs or waits for its turn, and `retry` after a failed try. A pane's session that asks for its next step of the chain has the change committed before what `session` names has ended, where that is the session itself or the stage its pane told. Null where no change waits, where it is archived, and where the first try to commit it is due or under way. The daemon stores the change and not this, so a look keeps none. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  routeOwed?: WordOwed | null;
  /** Why the work item's branch was not made at the first commit in its worktree, where git was ended while it made it and the worktree's `HEAD` still stands at that commit: what Owlery says of that last try, without a period at its end. The daemon then tries again once `HEAD` stands at another commit, and at a rename that makes the branch. Null where nothing is owed: where the work item has a branch, where `HEAD` moved and where it is archived. The daemon keeps it in memory, so a look keeps none and a daemon that starts again tries once more. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  branchOwed?: string | null;
  /** What git had not finished where it made the work item's branch at the first commit in its worktree and did not end well, as where it was ended at its limit: git's words, or that it was ended, closed as a sentence (`madeButSays`). Null where git finished, once the branch left the commit the worktree's `HEAD` stood at then, and where the work item is archived. The daemon keeps it in memory, so a look keeps none and a daemon that starts again sends null. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  branchUnfinished?: string | null;
  /** The daemon's whole sentence of a branch that is gone, where the daemon could not go on under a name a rename outside Owlery gave it: that git's log tells of no rename, or the name or the names it leads to with why none was taken, and what brings the work item back (`daemon/renamed-branch.ts#branchGoneSays`). It stands from the second look in a row that found the branch gone. Null where none is due: where the branch stands, for an archived work item and one whose pull request reads merged, while its chain runs, where git could not read the logs, and where git's log tells of no rename and the worktree's folder is gone. The daemon keeps in memory what it is made of, so a look keeps none and a daemon that starts looks again. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  branchGone?: string | null;
  /** How many line comments the work item holds pending (`protocol-line-comments.ts#LineComment`), in every `ready` and `inbox`. A daemon of an earlier build sends no such field, and a client reads its absence as 0. */
  lineComments?: number;
  /** The path from the worktree's top of the file whose unsaved edit the daemon keeps for the work item (`protocol-unsaved-edits.ts#UnsavedEdit`), or null where it keeps none, in every `ready` and `inbox`. The daemon sends every client the lists where it changes, and not at a hand-over that leaves it as it was. A look keeps none. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  unsavedEdit?: string | null;
  /** The stage a pane's session runs, or null where none runs. The daemon stores none, so a look keeps none. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  paneStage?: PaneStage | null;
  /** The daemon's sentence of why a hand act that changes the worktree, a save of a file of the Files tab and a stage, an unstage or a commit of the Changes tab, is held now, or null where none is (`daemon/hand-git-act.ts#handHeldWhy`): nothing can run in the work item, as where it is archived or its folder is gone, and otherwise its chain runs, a session of it, or an agent it started, works, or a pane's stage or the worktree's broad gate of it stands. A save refused for a held work item gives the same reason. The daemon stores none, so a look keeps none. A daemon of an earlier build sends no such field, and saves no file. */
  handHeld?: string | null;
  /** The route the window shows for the work item: the one `routing.md` at its branch's head names, as the whole Owl Chain, the inspection alone, the review alone or direct (`daemon/chain/routing.ts#routeChoiceOf`), each with the destination its rows give, and with `left` where its `route` block leaves the route to the orchestrator, where the daemon read a directory of the branch there, and otherwise the route the work item stores: the person's answer in the "New work item" form, in a Claude Code pane of the work item before routing stood, or in the work item's view, whose direct carries no destination (`protocol-route.ts#isRouteChoice`). Absent where neither stands, as for a work item made before routes were offered, and from a daemon of an earlier build: a client reads its absence as no route. */
  route?: WorkItemRoute | null;
  /** The branch's head commit, where the work item's route takes no inspection and the order owes the step `reviewed` there (`chain/step.ts#stepOwed`), read with the inspection at each read of the branch. Absent otherwise, and from a daemon of an earlier build: a client reads its absence as null. */
  reviewed?: string | null;
  /** True where the branch's head commit holds no records root (`daemon/records-place.ts#rootlessAt`), read with the other facts of the head. Absent where the head holds one, where the daemon holds no reading of the branch or git could not say, and from a daemon of an earlier build: a client reads its absence as a branch that may hold one. A root in the earlier form (`daemon/records-migration.ts`) is none. The daemon stores none, so a look keeps none. */
  noRecords?: true;
  /** Who plans and who builds the work item, as the routing at its branch's head says (`WorkItemRoles`), read with the route at each read of the branch and sent also while the person's change of the route waits for its commit and `route` is the stored answer. Null where the daemon read the head and found no routing there that declares the work item, where it found no directory of the work item (`daemon/record-source.ts#recordPlace`), and where git could not say. Absent where the daemon holds no reading of the branch, and from a daemon of an earlier build. A client reads an absent field as null, and a null field or a null row as a row that says nothing. The daemon stores none of it, and it is no change of the work item since a look. */
  roles?: WorkItemRoles | null;
  /** The name of the skeleton of the workflow the work item runs at its branch's head (`protocol-skeletons.ts#SKELETON_NAMES`), read with the route at each read of the branch (`daemon/inspection-state.ts#routeAt`). Null where the head holds no routing that declares the work item, where the daemon found no directory of the work item (`daemon/record-source.ts#recordPlace`), and where the choice of the workflow or the workflow file does not read. Absent where the daemon holds no reading of the branch, and from a daemon of an earlier build. A client reads an absent or null field as no skeleton, and draws the approval line as it drew it before a work item ran another skeleton. The daemon stores none of it. */
  skeleton?: SkeletonName | null;
  /** The workflow the work item's branch chooses at its head and the inspector module that workflow names (`WorkItemWorkflow`), read with the route at each read of the branch (`daemon/inspection-state.ts#workflowNamedAt`), whether or not a routing declares the work item. Null where the choice does not read, and where git could not say. Absent where the daemon holds no reading of the branch, and from a daemon of an earlier build. A client reads an absent field as nothing to say of the workflow. The daemon stores none of it, and it is no change of the work item since a look. */
  workflow?: WorkItemWorkflow | null;
  /** The state its line shows, as the rule of a line's state gives it (`line-state.ts#lineState`). A daemon fills it on every work item of each `ready` and `inbox`, in both lists, and the look keeps it as the lists carried it. A work item another message carries may hold none, and so may one of a daemon of an earlier build and one that a look an earlier build wrote holds: a client reads an absent `state` by running the rule itself. */
  state?: LineState;
  /** The issues of the ring of work items that wait for each other the work item stands on, from its own issue through each issue the one before it is built after to the one whose work is built after its own, so no build of them starts while it stands. Where it stands on several, one of them, and absent where it stands on none. The daemon judges it each time it makes the lists, from the plans at the branches' heads (`daemon/daemon-rings.ts`), and sets it on a work item of `ready` and `inbox`. A daemon of an earlier build sends no such field, and a client reads its absence as no ring. */
  ring?: readonly number[];
  /** Each budget the person set that the work item's spend is expected to pass, read from what the cleared work items of its repository spent (`daemon/expected-spend.ts`). The daemon sets it on a work item of `ready` and `inbox` only where something is passed and the work item is neither archived nor on a line that finished or cleared, and leaves it absent otherwise. It holds nothing: the work item starts and runs as one that carries none. The look keeps none. A daemon of an earlier build sends no such field, and a client reads its absence as nothing passed. */
  expected?: ExpectedPast | null;
}

/**
 * The budgets a work item's spend is expected to pass (`WorkItem.expected`).
 * `unit` is the unit a budget would hold the work item's next stage in, by
 * the account it would run under (`daemon/budget-hold.ts#launchUnit`). `from`
 * is how many cleared work items of the repository the expectation was read
 * from. `past` holds one item for each budget passed, at least one: the
 * work item's own first, then each stage's in the order of `ROLE_STAGES`.
 * `expected` is the median the daemon expects, unrounded: of the whole spend
 * of those work items for `work-item`, and of one session of the stage
 * otherwise. `budget` is the person's budget in the unit.
 */
export interface ExpectedPast {
  unit: "tokens" | "usd";
  from: number;
  past: { limit: "work-item" | StageName; expected: number; budget: number }[];
}

/** The five states a line shows a person. A line asleep shows none of them, and its `LineState.is` is null. */
export type LineIs = "waiting" | "lapsed" | "working" | "cleared" | "finished";

/** The rows this build's rule of a line's state gives (`line-state.ts#lineState`), as that rule's order spells them. The look's reader keeps a `why` only where it is one of them. */
export type LineWhy = "question" | "batch" | "request" | "stopped" | "took" | "pane" | "prerequisites" | "stage" | "between" | "usage" | "pane-stage" | "framing" | "lapsed" | "wrote" | "changes" | "merge" | "checks" | "check" | "merged" | "closed" | "release" | "cleared" | "pull-request" | "reviewed";

/** A work item's line state: what it shows, `is`, and the row that gave it, `why`, both null for a line asleep, and since when it has lasted, by the daemon's clock, `since`, null where nothing the daemon read gives a time. `why` is one of `LineWhy` from a daemon of this build; a daemon of a later build may name a row this build's rule does not hold, so a client reads a name it does not know as a row it has no words for. */
export interface LineState {
  is: LineIs | null;
  why: string | null;
  since: number | null;
}

/** Who plans and who builds a work item: the answers of the `Planning` and `Implementation` rows of the `routing.md` its branch's head holds, as `daemon/routing-declaration.ts#routeRows` reads them, each null where that reader gives null, as for a row absent, written twice or holding another answer. */
export interface WorkItemRoles {
  planning: "framer" | "the session" | null;
  implementation: "crafter" | "the session" | null;
}

/** The workflow a branch's head chooses: `name`, by the row `Workflow` of its `routing.md`, otherwise by the key `Workflow` of the records root's `config.json`, otherwise `owl-chain`, whether or not its file reads; and `inspector`, `owl-chain` under the Owl Chain and otherwise the module the workflow's file names at the head, null where the head holds no such file or the file names no module by a module's name. */
export interface WorkItemWorkflow {
  name: string;
  inspector: string | null;
}

/** A stage of the work item's chain that a pane's session runs through the chain command, as the daemon holds it: the kind and the round `owed` handed, from the daemon's time of its word, or the broad gate the command's `gate` waits for or runs, from its ask. */
export interface PaneStage {
  kind: "round" | "fix-pass" | "inspection" | "gate";
  /** The round a round is, the round a fix pass answers, the last round recorded before an inspection or a broad gate. */
  round: number;
  /** The daemon's clock when the stage was first told, or when the gate asked for its turn. */
  since: number;
}

/**
 * What the commit of a word of the person's, of a renamed branch's new name
 * in the work item's `routing.md`, or of the person's change of
 * a work item's route in its view, waits for. `session`: the work item's
 * chain is running or a session of it, or an agent it started, is working, and for the route also a
 * pane of it runs a stage or the worktree's broad gate stands, and the
 * daemon makes the commit once that has ended, unless a commit made
 * meanwhile carried it. `retry`: the daemon's last try failed, and it tries
 * again; for the words it says so while the chain runs too, whose try before a
 * build it can be. It is said too, with no try made, while Owlery did not put
 * back what the chain's last stage left in the records, which the person's next
 * start of the chain ends (`daemon/session-left.ts`). `why` is the second half of a sentence: for `session`, "the work
 * item's chain is running" or "a session of the work item, or an agent it started, is working", and
 * for the route "a stage of the work item's chain is running", "a session
 * of the work item, or an agent it started, is working", "a pane of the work item is running a stage
 * of its chain" or "the worktree's broad gate is running or waits for its
 * turn"; for `retry`, the first line that is not empty of what the failed
 * commit said, or of why nothing was written, without the periods and the
 * colon at its end. `of` is `branch` in `WorkItem.wordOwed` where the
 * branch's new name is all that waits, and absent where a word of the
 * person's record waits, alone or beside it. `WorkItem.routeOwed` holds none.
 * A daemon of an earlier build sends no such field, and commits no name on
 * this path.
 */
export interface WordOwed {
  waits: "session" | "retry";
  why: string;
  of?: "branch";
}

/** A heavy command that waits for its turn on the machine: its name, when it asked, by the daemon's clock, and how many of those that wait go before it. */
export interface MachineWait {
  name: string;
  since: number;
  ahead: number;
}
