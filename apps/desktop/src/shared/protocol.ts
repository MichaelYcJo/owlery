// The protocol between the daemon and its clients: the desktop window today,
// the phone later. It carries no vendor-specific field: an agent's own events
// arrive as the neutral AgentEvent values (docs/architecture.md, "Rules that
// keep it portable").
import type { ModelChoice, StageModels, StageName } from "./stage-models";

/** What a pane runs: the user's login shell, or Claude Code with Owlery's hooks. */
export type PaneKind = "shell" | "claude";

export type AgentEvent =
  | "session-start"
  | "prompt"
  | "tool-start"
  | "tool-end"
  | "tool-failed"
  | "permission"
  | "notification"
  | "turn-end"
  /** The agent's turn ended on an error of its provider before the agent finished, so it waits for the person to ask again. The event's text is the error's. */
  | "turn-failed"
  /** The person interrupted the agent's turn. No hook says so: the daemon reads it from the session's log. */
  | "interrupted";

/** What a session's agent is doing, as its last event says, except that a tool's end after an interruption leaves it waiting. `waiting` is also what a pane that sent no event in the time after its start is called. */
export type AgentState = "working" | "waiting" | "finished";

/** A kind of pane the daemon offers: the label a person reads, and whether its panes report an agent's state. */
export interface PaneKindInfo {
  kind: PaneKind;
  label: string;
  reportsState: boolean;
  /** Whether a pane of the kind can start on the latest conversation of its folder. A daemon of an earlier build sends no such field, and a client reads its absence as false. */
  continues: boolean;
  /** Whether a pane of the kind is launched under an account, with that account's config folder. A daemon of an earlier build sends no such field, and a client reads its absence as false. */
  accounts?: boolean;
}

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

/** One file a work item's branch changed. A file that was moved is two: one removed, one added. */
export interface FileChange {
  /** The file's path from the top of the repository. */
  path: string;
  /** Null where git counts no lines of the file, as for a binary file. */
  added: number | null;
  removed: number | null;
}

/** What a work item's branch changed since `baseCommit`: the count of the files and the sums of their lines, and the first of the files. */
export interface Changes {
  files: number;
  added: number;
  removed: number;
  /** 50 files at most, in git's order of paths. */
  list: FileChange[];
}

/** A group of a repository's work items, which the sidebar lists under the group's name. It belongs to one repository, and its id is no other group's. */
export interface Group {
  id: number;
  name: string;
}

/** The first line of a records root's `README.md`, which the pull request check tells a root by (`pr-check/lib/optin.py`, `MARKER`). */
export const MARKER = "# What IADD keeps in agentory/";
/** The one name a records root takes. A repository that keeps an `agentory/` of its own has no place for the records. */
export const ROOT = "agentory";

/** What a repository's main checkout holds of the place for work records, as the daemon last read its working tree. */
export interface RecordsPlace {
  /** The root's folder from the top of the repository, `agentory`, or null where none stands. */
  root: string | null;
  /** The path of the workflow that runs the check, or null where none stands. */
  check: string | null;
  /** The value of the `Broad gate` key of the root's `config.json`, or null where there is no root, no file, or no such key. */
  broadGate: string | null;
  /** The version of Owlery whose pull request check the workflow fetches, where it is older than the daemon's own, and null otherwise: for no Owlery workflow, a workflow whose version line the daemon does not read, a version as new as the daemon's or newer, and a daemon given no version. A daemon of an earlier build sends none, and a client reads its absence as null. */
  olderCheck?: string | null;
  /** The folder of a records root in the earlier form, one of the names `records-migration.ts#EARLIER_ROOTS` gives, where the main checkout holds one and no `agentory` root, and null otherwise. The daemon reads no record of it and starts no chain on it, and a plan of the records place is then the move of its records (`RecordsPlan.migration`). A daemon of an earlier build sends none, and a client reads its absence as null. */
  earlier?: string | null;
}

/** Which chain a repository's Claude Code panes run, as the daemon last read the repository's main checkout. */
export interface RepositoryChain {
  /** True where the main checkout holds Owlery's workflow, so the repository is on the owl chain. A daemon of an earlier build also sent `plugin` and `chosen`, which a client reads nothing of. */
  owl: boolean;
}

/** What a setup of the records place would do, or the move of its check to the daemon's version. */
export interface RecordsPlan {
  /** The branch the commit lands on, or null where the checkout stands on none. */
  branch: string | null;
  /** The commit's subject. */
  subject: string;
  /** Each file of the place in the order README, config, workflow: `text` is what the setup writes, or null for a file the commit holds, which is kept; a plan with a `move` gives the committed workflow the text it is written over with. Where both names of the root are taken, the plan is `blocked` and lists the workflow alone. */
  files: { path: string; text: string | null }[];
  /** Why the setup cannot run, as a sentence the window shows as it is, or null. */
  blocked: string | null;
  /** A command the daemon read from the repository as its likely broad gate, for the window to put in the field before the person types, or null where it read none. It is no part of the stamp. */
  proposedBroadGate: string | null;
  /** The move of the workflow's pin that the plan's one written file makes, from the version the commit's workflow names to the daemon's, or null where the plan moves nothing. A daemon of an earlier build sends none. */
  move?: { from: string; to: string } | null;
  /** The move of the records from a root in the earlier form, which the plan's commit makes in place of a setup: the root it moves, each file it moves by its path and the path it moves to, with whether its text is rewritten, and each file it removes. `files` then holds what the commit writes whole, Owlery's workflow for the daemon's version where the commit holds none. Null, or absent from a daemon of an earlier build, where the plan is a setup or a move of the check. */
  migration?: { from: string; moves: { from: string; to: string; rewritten: boolean }[]; removes: string[] } | null;
  /** Where the plan moves the pin: each work item of the repository whose records at its branch's head the daemon's readers refuse, with the reader's sentence; each one whose branch's head the daemon holds no reading of, with the sentence that its records were not read yet; and each one whose worktree's folder is gone or whose records could not be read there for another reason, with the sentence that says why. Empty where each one was read and none is refused, and where the plan moves nothing. It is no part of the stamp. */
  unread?: { id: number; title: string; why: string }[];
  /** A text that differs wherever the commit the checkout stands at, the branch or a file above differs. A setup carries the stamp of the plan the person read. */
  stamp: string;
}

/**
 * A repository the daemon keeps. It is added and removed on its own, and its
 * work items name it by its id. A repository with no work item is one.
 */
export interface Repository {
  id: number;
  /** The top-level folder of the repository's main checkout. A linked worktree's folder is no repository's. */
  folder: string;
  /** The name a person reads: `customName` where one is set, and the last part of `folder` otherwise. */
  name: string;
  /** The name a person gave the repository, or null where they gave none. */
  customName: string | null;
  /** One character the sidebar shows before the name, an emoji among them, or null where a person set none. */
  icon: string | null;
  /** The base a person chose for the repository's new work items, named as `WorkItem.baseBranch` names one, or null for the repository's default base. */
  defaultBase: string | null;
  /** True where the sidebar does not list the repository. Its work items are listed as any others are. */
  hidden: boolean;
  /** In the order they were made. */
  groups: Group[];
  /** What the main checkout holds of the records place. A daemon of an earlier build sends none, and a client reads its absence as a repository it offers no setup for. */
  records: RecordsPlace;
  /** Which chain the repository's Claude Code panes run. A daemon of an earlier build sends none. */
  chain: RepositoryChain;
  /** The patterns of the branches the person merges, in a GitHub ruleset's syntax (`matchesBranch`), into which Owlery never merges a pull request (`mergesInto`), nor into the repository's default branch whatever they hold, or null where the person set none: `PERSON_MERGES_DEFAULT`, the repository's default branch alone, then stands. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  personMerges?: string[] | null;
  /** The id of the account set on the repository, or null where none is set there. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  accountId?: number | null;
}

/** The sessions a person was told of before a request that ends them: the panes whose process is alive and the headless sessions that work or wait for the machine, each by its id. */
export interface Running {
  panes: number[];
  headless: number[];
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
  /** The commits that the branch or the worktree's `HEAD` holds and that no other local branch, no remote's branch as the clone holds it and no tag holds, the newest first. */
  commits: { hash: string; subject: string }[];
  commitCount: number;
  /** The tracked files of the worktree with a change that is not committed, by path. */
  uncommitted: string[];
  uncommittedCount: number;
  /** The untracked files of the worktree, each by its own path. */
  untracked: string[];
  untrackedCount: number;
  /** The files and the folders of the worktree that git ignores, a folder as one name, such as `node_modules/`. The removal of the worktree removes them, and they make no delete a forced one. */
  ignored: string[];
  ignoredCount: number;
  /** Why the delete cannot run, as a sentence the window shows as it is: another worktree has the branch checked out, or the worktree is locked. Null where it can. */
  blocked: string | null;
  /** True where git reads nothing in the repository's folder. A delete then takes the work item off the list and removes nothing on disk. */
  unreachable: boolean;
  /** A text that differs wherever anything above differs, the entries a list leaves out among it. A delete carries the stamp of the loss the person read. */
  stamp: string;
}

/** Whether a delete would lose work: the loss names a commit, a tracked file with a change or an untracked file. Such a delete runs only where the person chose to force it. The ignored files and folders lose none. */
export function losesWork(loss: Pick<WorkItemLoss, "commitCount" | "uncommittedCount" | "untrackedCount">): boolean {
  return loss.commitCount > 0 || loss.uncommittedCount > 0 || loss.untrackedCount > 0;
}

/** Why the orchestrator decided without asking: it chose a route, took a default, chose a scope, found the question answered in the tree, took the choice easiest to undo where no document and no default answers, or judged before a fix pass whether a round's open findings change the design; or Owlery marked a change a stage made on the machine that no commit carries, an edit of an ignored `.env` file. */
export type DecisionKind = "route" | "default" | "scope" | "answered" | "chosen" | "fold" | "local";

/** Where a decision stands: as made, reversed by the person, taken in by a stage, or carried to another home after the merge. */
export type DecisionState = "decided" | "reversed" | "applied" | "carried";

/** One decision made for a work item in place of asking the person, as the daemon read it in the work item's record. */
export interface Decision {
  /** The block's id, given once over the work item's record. Two work items may each hold the same id. */
  id: number;
  kind: DecisionKind;
  /** What was decided. */
  says: string;
  /** Why, with the coordinate the decision stands on. */
  grounds: string;
  /** Why the decision is costly to undo. The daemon sends it on a decision whose block holds a `heavy:` line alone, and a client reads its absence as null, as it reads every decision a daemon of an earlier build sends. */
  heavy?: string | null;
  /** Who decided, where the block says it. */
  by: string | null;
  state: DecisionState;
  /** The person's message, where the state is not `decided`. */
  reversal: string | null;
  /** The commit that took the reversal in where `applied`, the home it went to where `carried`, and null otherwise. */
  landed: string | null;
  /** The daemon's clock when it first read the block in its state, or null where it has none. */
  since: number | null;
}

/** One question of a work item's batch, or one it is or was parked with, as the daemon read it in the work item's record. The work item is parked while one of its questions has no answer. */
export interface Question {
  /** The block's id, of the same count as a decision's. */
  id: number;
  asks: string;
  /** Why the code and the policy do not answer it and the session cannot give it itself. */
  grounds: string;
  /** Who asks, where the block says it. */
  by: string | null;
  /** `batch` for a question asked in the batch at the outset, which `answerBatch` answers with its request's. The daemon sends it on a question of the batch alone, and a client reads its absence as `park`: a question the work item is parked with, which `answerQuestions` answers, as every question a daemon of an earlier build sends. */
  asked?: "batch" | "park";
  /** What the answer of a question of the batch rewrites: `route` for the work item's route and `model <stage>` for the model a stage runs on, whose answer is one of the options' labels, and null for nothing. The daemon sends it beside `asked: "batch"` alone, and a client reads its absence as null. */
  sets?: QuestionSets | null;
  /** The answers the asker names, each with what it implies. It may be empty. */
  options: { label: string; implies: string }[];
  /** The label of the option taken where the person gives none, or null. */
  default: string | null;
  /** The person's answer, an option's label or their own words, or null while the question is open. */
  answer: string | null;
  /** The daemon's clock when it first read the block in its state, or null where it has none. */
  since: number | null;
}

/** One step left for the person on a work item, as the daemon read it in the work item's record: what it does, how the person takes it, why it is theirs and who left it, and whether the person marked it taken. */
export interface LeftStep {
  /** The block's id, of the same count as a decision's. */
  id: number;
  does: string;
  how: string;
  grounds: string;
  by: string | null;
  state: "left" | "taken";
}

/** One block or line of a work item's record that the reader did not read, at its 1-based line of `decisions.md`, with the reader's reason, or a `route` block of its `routing.md` that the reader did not read, at its line of that file, with `file` naming that file. Nothing is decided on it. */
export interface Unread {
  line: number;
  why: string;
  /** The file of the work item's directory the line is of, `routing.md` for a `route` block, and absent for a line of `decisions.md`, as a daemon of an earlier build sends every line. */
  file?: "routing.md";
}

/**
 * What the daemon did to set up a work item's worktree, as the repository's
 * two files named it when the setup began: `.worktreeinclude`, the ignored
 * paths copied from the main checkout, and `.worktreesetup`, the command run
 * in a pane of the work item.
 */
export interface WorktreeSetup {
  /** The ignored paths copied from the main checkout, a folder as one path, such as `node_modules/`, 500 at most. A path that stood in the worktree already is not copied and not listed. */
  copied: string[];
  copiedCount: number;
  /** The paths that could not be copied, each with the error, 500 at most. Where the staging folder of a failed copy could not be removed, the error names that folder, which stays beside the path's place. */
  failedCopies: { path: string; why: string }[];
  /** The command `.worktreesetup` held, whole, or null where it named none. */
  command: string | null;
  /** The pane the command runs in, a pane of the kind `shell`, or null where no command stands, where its pane could not start, and once the daemon that started the pane has stopped, since the next daemon gives its id to another pane. */
  paneId: number | null;
  /** `running` from the pane's start until its process exits. `succeeded` where the command exited with 0 and no signal ended it, or no command stands, and no copy failed, the daemon did not end the pane and `.worktreesetup` held the command shown; `failed` otherwise. A process a signal ended reports the code 0. */
  state: "running" | "succeeded" | "failed";
  /** The code the command's process exited with, or null while it runs and where no process exited. A process a signal ended reports 0, and `failure` names the signal. */
  exitCode: number | null;
  /** Why the setup failed where the exit code does not say it, as a sentence the window shows as it is: the pane ended before its command did, a signal ended the command, the daemon stopped, `.worktreesetup` changed after the setup was shown so no command ran, a git command failed, or the file or the shell could not be read or started. Null otherwise. */
  failure: string | null;
  startedAt: number;
  /** When the setup ended, or null while it runs and where the daemon stopped before it ended. */
  endedAt: number | null;
}

/** A work item's route as the person names it (`docs/iadd.md` *A work item's route*): the whole Owl Chain, a route left to the orchestrator, the inspection alone, the review alone, and the direct route, which makes no records. */
export type RouteName = "whole" | "left" | "inspection" | "review" | "direct";

/** Where a work item's run ends, as the person names it: at the branch, at an open pull request, or at a merge into the work item's base. */
export type DestinationChoice = "stop" | "pull-request" | "merge";

/** The person's answer on a work item's route, in the "New work item" form, in a Claude Code pane of the work item or in the work item's view: the route, and where its run ends, which is null for the direct route alone. Only the person's answer in Owlery's window, in the form or in the view, grants the merge. */
export interface RouteChoice {
  route: RouteName;
  destination: DestinationChoice | null;
}

/** The routes the form's "Route" field and a pane's route question (`daemon/chain.ts#routeQuestions`) offer, in order, each with its words and the hint under the field while it is chosen (`docs/iadd.md` *A work item's route*). The first is chosen when the form opens. */
export const ROUTE_OPTIONS: readonly { value: RouteName; label: string; hint: string }[] = [
  { value: "whole", label: "Whole Owl Chain", hint: "Review rounds, the broad gate, and an inspection by an agent that built none of the work." },
  { value: "left", label: "Leave it to the orchestrator", hint: "The orchestrator chooses the whole chain, the inspection only, the review only or direct from the issue, the change and this repository's earlier work, and writes why. Direct leaves your look as a step." },
  { value: "inspection", label: "Inspection only", hint: "The broad gate and an inspection, with no review round." },
  { value: "review", label: "Review only", hint: "Review rounds and nothing after them. The pull request's check fails, since no inspection clears it." },
  { value: "direct", label: "Direct, no records", hint: "One agent makes the change in this pane, with no records. Its pull request is not judged, and the pane's agent opens it." },
];

/** The words of each route the orchestrator can judge a route left to it to be, where the window and a pane's `choose-route` name a judged route (`daemon/chain.ts#routeChoiceOf`), and a routing's direct whose block the person removed, which keeps its records too. A judged direct keeps its records and leaves the person's look as a step, so its words are not those of the direct route the person chooses in `ROUTE_OPTIONS`, which makes none. */
export const JUDGED_LABEL: Readonly<Record<Exclude<RouteName, "left">, string>> = { whole: "Whole Owl Chain", inspection: "Inspection only", review: "Review only", direct: "Direct, left to your look" };

/** The words of the two destinations whose words take no base, as the form's "When it is done" and a pane's route question offer them. The merge's words name the base, so each place that offers it builds them. */
export const DESTINATION_LABELS: Readonly<Record<"pull-request" | "stop", string>> = { "pull-request": "Open the pull request", stop: "Stop at the branch" };

/** The orchestrator's judgment of a route the person left to it, as the routing's `route` block holds it: the day, `YYYY-MM-DD`, the commit whose diff it read, or null where nothing was built, who judged, and the grounds. */
export interface RouteJudgment {
  day: string;
  read: string | null;
  by: "orchestrator";
  grounds: string;
}

/** The route the window shows for a work item: the person's answer, or the route the routing names, with `left` where the routing leaves the route to the orchestrator, holding its judgment or null for none yet. A routing with no `route` block, and a daemon of an earlier build, send no `left`, and a client reads its absence as null. */
export interface WorkItemRoute extends RouteChoice {
  left?: { judged: RouteJudgment | null } | null;
}

const ROUTE_NAMES: readonly RouteName[] = ["whole", "left", "inspection", "review", "direct"];
const DESTINATION_CHOICES: readonly DestinationChoice[] = ["stop", "pull-request", "merge"];

/**
 * Whether a value is a route the form can send (`docs/iadd.md` *A work
 * item's route*): one of the routes, with a destination that route takes.
 * The direct route takes none, the review alone takes "stop" alone, and
 * every other route takes any of the three. Other fields are not read.
 */
export function isRouteChoice(value: unknown): value is RouteChoice {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const { route, destination } = value as Record<string, unknown>;
  if (!ROUTE_NAMES.some((name) => name === route)) return false;
  if (route === "direct") return destination === null;
  if (route === "review") return destination === "stop";
  return DESTINATION_CHOICES.some((choice) => choice === destination);
}

/** The pattern that names the repository's default branch, as a GitHub ruleset names it. */
export const DEFAULT_BRANCH_PATTERN = "~DEFAULT_BRANCH";

/** The branches the person merges where the repository's settings name none: its default branch alone. */
export const PERSON_MERGES_DEFAULT: readonly string[] = [DEFAULT_BRANCH_PATTERN];

/**
 * Whether a pattern of the branches the person merges holds a part of a
 * GitHub ruleset's `ref_name` syntax that `matchesBranch` does not read: `?`,
 * `[`, a backslash, a `~` name other than `~DEFAULT_BRANCH` itself, `~ALL`
 * among them, or the prefix `refs/heads/`. The settings refuse such a
 * pattern, and `matchesBranch` reads it as matching every name.
 */
export function unreadPattern(pattern: string): boolean {
  return pattern !== DEFAULT_BRANCH_PATTERN && (/[?[\\~]/u.test(pattern) || pattern.startsWith("refs/heads/"));
}

/**
 * Whether a branch's name matches a pattern of the branches the person
 * merges, in the syntax of a GitHub ruleset's `ref_name` written without
 * `refs/heads/`: `*` matches any characters within one segment, so no `/`,
 * `**` matches any characters across segments, `/` among them, `**` followed
 * by `/` matches zero or more whole segments, each with its `/`, as GitHub's
 * reading does, and every other character matches itself, a dot, a brace and
 * a lone `]` among them. `~DEFAULT_BRANCH` matches the repository's
 * default branch, `defaultBranch`, and every name where that branch is not
 * known, so that no merge is offered into a branch that may be it. A pattern
 * `unreadPattern` names matches every name, so that a part of the syntax
 * Owlery does not read never lets a merge through.
 */
export function matchesBranch(name: string, pattern: string, defaultBranch: string | null): boolean {
  if (pattern === DEFAULT_BRANCH_PATTERN) return defaultBranch === null || name === defaultBranch;
  if (unreadPattern(pattern)) return true;
  let expression = "";
  for (let at = 0; at < pattern.length; at += 1) {
    if (pattern.startsWith("**/", at)) {
      expression += "(?:.*/)?";
      at += 2;
    } else if (pattern.startsWith("**", at)) {
      expression += ".*";
      at += 1;
    } else if (pattern[at] === "*") expression += "[^/]*";
    else expression += (pattern[at] ?? "").replace(/[\\^$.|?+()\[\]{}]/gu, "\\$&");
  }
  return new RegExp(`^${expression}$`, "u").test(name);
}

/**
 * Whether Owlery may merge a pull request into a base (`docs/iadd.md` *A
 * work item's route*): where the base's name, without a remote's name, is
 * not the repository's default branch, `defaultBranch`, and matches none of
 * `personMerges`, the patterns of the branches the person merges
 * (`matchesBranch`). The default branch is the person's to merge whatever
 * the patterns hold, so a list without `~DEFAULT_BRANCH` adds branches to
 * it and takes none away, and where the default branch is not known no base
 * is merged into, since any may be it. `remote` says that the base is a
 * remote's branch, named `<remote>/<branch>`, whose first slash ends the
 * remote's name.
 */
export function mergesInto(base: string, remote: boolean, personMerges: readonly string[], defaultBranch: string | null): boolean {
  const name = remote ? base.slice(base.indexOf("/") + 1) : base;
  if (defaultBranch === null || name === defaultBranch) return false;
  return !personMerges.some((pattern) => matchesBranch(name, pattern, defaultBranch));
}

/**
 * One piece of work, in a worktree of its own, of one repository: `repoId` is
 * that repository's id and `repo` its main checkout's top-level folder, `branch` the work
 * item's branch, `worktree` its folder.
 */
export interface WorkItem {
  id: number;
  title: string;
  /** The id of its `Repository`. In a look that a build before the repositories wrote it is 0, which no repository bears. */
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
  /** The commits the branch holds after `baseCommit`, newest first, 20 at most, or null where the daemon has read none. */
  commits: CommitInfo[] | null;
  /** Null where the daemon has read none. */
  changes: Changes | null;
  pinned: boolean;
  /** True where the window raises no notification for a session of the work item. */
  muted: boolean;
  /** The group of its repository it stands in, or null where it stands in none. */
  groupId: number | null;
  /** When it was archived, or null while it is not. */
  archivedAt: number | null;
  /** The decisions made for it in place of asking the person, as the daemon read them in the work item's record, in the order of the file. A daemon of an earlier build sends no such field, and a client reads its absence as no decision. */
  decisions: Decision[];
  /** The questions of its batch and the questions it is or was parked with, as the daemon read them in the work item's record, in the order of the file. It is parked while one of them has no answer. A daemon of an earlier build sends no such field, and a client reads its absence as no question. */
  questions: Question[];
  /** The steps left for the person, as the daemon read them in the work item's record, in the order of the file. A daemon of an earlier build sends no such field, and a client reads its absence as no step. */
  steps?: LeftStep[];
  /** What the reader did not read of the work item's record, and then of the `route` blocks of its routing. A daemon of an earlier build sends no such field, and a client reads its absence as nothing unread. */
  unread: Unread[];
  /** The issue it was picked from, as the daemon read it from the `issue.md` of its directory in its worktree, committed or not, or null where its directory holds none or one the reader does not read. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  issue?: WorkItemIssue | null;
  /** The request its creation handed it over in, which the work items one creation hands over share (`shared/batch.ts#requestBatch`). The daemon sends it where the work item holds one, and a client reads its absence as null, as for a work item made without an issue and from a daemon of an earlier build. */
  request?: number | null;
  /** The grounds of the `batch: none` block of its record, which says its batch held no question for the person, as the daemon read the record. The daemon sends it where the block reads, and a client reads its absence as null. */
  noBatch?: string | null;
  /** What the work item's records say of its chain, as the daemon last read them in its worktree. A daemon of an earlier build sends no such field, and a client reads its absence as a work item it draws no approval line for. The look keeps none, so a work item the look holds has none either. */
  recorded?: Recorded;
  /** The inspection its branch's head commit holds, as the daemon read it from git and the committed records. Null where the daemon read the head commit and found no inspection there, which is also what it sends where git failed at that read. Absent where the daemon holds no reading of the branch: one it has not read since it started, one with no base commit recorded, and one that is gone. A daemon of an earlier build sends no such field, and one before the rename to IADD sends it under its earlier name, which a client reads as nothing. A client reads an absent `inspection` as no inspection where it draws the inspection's mark. The look keeps the field as the lists carried it, a null as null and an absent one absent. */
  inspection?: Inspection | null;
  /** The other work item's commit its branch's head took before the base held it, as the daemon read it at that head (`worktrees.ts#takenWork`). Null where it took none, and where git failed at that read, which the log says. Absent where the daemon holds no reading of the branch, as for `inspection`, and from a daemon of an earlier build: a client reads its absence as null. The look keeps none. */
  took?: TakenWork | null;
  /** The commits the records at its branch's head name, as `daemon/inspection-sheet-records.ts#commitMarks` reads them with the inspection at that head, which the work item's commits mark. Absent where the daemon holds no reading of the branch, where the reading holds no mark, as for a work item whose worktree holds no directory of its own, and from a daemon of an earlier build: a client reads its absence as no mark. The look keeps none. */
  commitMarks?: CommitMark[];
  /** The setup of its worktree, the last one run, or null where its repository named neither file. */
  setup: WorktreeSetup | null;
  /** Its chain: where the run the daemon started for it stands, with the stages of every start, or null where none ran for it. A daemon of an earlier build sends no such field, and a client reads its absence as no chain. */
  chain: Chain | null;
  /** Its pull request, as GitHub last answered, or null where the daemon opened none for it. The daemon keeps it, and no record of the repository holds it. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  pullRequest: PullRequest | null;
  /** The id of the account set on the work item, or null where none is set there. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  accountId?: number | null;
  /** The heavy command of its worktree that waits for a turn on the machine, the one that began to wait first where several do, or null where none waits. The daemon stores no queue, so a look keeps none. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  machineWait?: MachineWait | null;
  /** What the commit of a word of the person's waits for, where the work item's record in its worktree holds one, a reversal, an answer or a step marked taken, that the record at the worktree's HEAD does not hold. Null where it holds none, and where the first try to commit it is due or under way. The daemon reads it from the tree and stores none, so a look keeps none, and it is no change of the work item since the look. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  wordOwed?: WordOwed | null;
  /** What the commit of the person's change of the work item's route in its view waits for, where the daemon keeps one that no commit of its `routing.md` holds yet (`changeRoute`): `session` while a stage of its chain runs, a session of it works, a pane of it runs a stage or the worktree's broad gate runs or waits for its turn, and `retry` after a failed try. Null where no change waits, where it is archived, and where the first try to commit it is due or under way. The daemon stores the change and not this, so a look keeps none. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  routeOwed?: WordOwed | null;
  /** The stage a pane's session runs, or null where none runs. The daemon stores none, so a look keeps none. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  paneStage?: PaneStage | null;
  /** The route the window shows for the work item: the one `routing.md` at its branch's head names, as the whole Owl Chain, the inspection alone, the review alone or direct (`daemon/chain.ts#routeChoiceOf`), each with the destination its rows give, and with `left` where its `route` block leaves the route to the orchestrator, where the daemon read a directory of the branch there, and otherwise the route the work item stores: the person's answer in the "New work item" form, in a Claude Code pane of the work item before routing stood, or in the work item's view, whose direct carries no destination (`isRouteChoice`). Absent where neither stands, as for a work item made before routes were offered, and from a daemon of an earlier build: a client reads its absence as no route. */
  route?: WorkItemRoute | null;
  /** The branch's head commit, where the work item's route takes no inspection and the order owes the step `reviewed` there (`chain.ts#stepOwed`), read with the inspection at each read of the branch. Absent otherwise, and from a daemon of an earlier build: a client reads its absence as null. */
  reviewed?: string | null;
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
 * What the commit of a word of the person's, or of the person's change of
 * a work item's route in its view, waits for. `session`: the work item's
 * chain is running or a session of it is working, and for the route also a
 * pane of it runs a stage or the worktree's broad gate stands, and the
 * daemon commits the word once that has ended, unless a commit made
 * meanwhile carried it. `retry`: the daemon's last try failed, and it tries
 * again. `why` is the second half of a sentence: for `session`, "the work
 * item's chain is running" or "a session of the work item is working", and
 * for the route "a stage of the work item's chain is running", "a session
 * of the work item is working", "a pane of the work item is running a stage
 * of its chain" or "the worktree's broad gate is running or waits for its
 * turn"; for `retry`, the first line that is not empty of what the failed
 * commit said, or of why nothing was written, without the periods and the
 * colon at its end.
 */
export interface WordOwed {
  waits: "session" | "retry";
  why: string;
}

/** A heavy command that waits for its turn on the machine: its name, when it asked, by the daemon's clock, and how many of those that wait go before it. */
export interface MachineWait {
  name: string;
  since: number;
  ahead: number;
}

/** The id of "System default": the login the person's shell gives with nothing passed. It is always an account, has no folder and is never removed. */
export const SYSTEM_DEFAULT_ID = 0;

/** The name of the account `SYSTEM_DEFAULT_ID`. */
export const SYSTEM_DEFAULT_NAME = "System default";

/**
 * One login of the person's agent, kept as the agent's config folder. `folder`
 * is null for System default alone, and `made` says whether Owlery made the
 * folder, and false for a folder the person handed over. `signedIn` and
 * `loginEndsAt` are the agent's last word on the folder's login: whether one
 * stood, and the daemon's clock at which it is expected to end, each null
 * where the agent has said nothing yet, and always for System default, whose
 * login the person keeps in their own terminal.
 */
export interface Account {
  id: number;
  name: string;
  made: boolean;
  folder: string | null;
  signedIn: boolean | null;
  loginEndsAt: number | null;
  /** The last limit value the account's headless sessions handed over, one for each `window`, in the order each window first arrived. The daemon keeps them in its run folder, so they outlive it. */
  limits: AccountLimit[];
  /** The refresh of the account's usage that runs, or how the last one ended, and null where none ran since the daemon started. */
  refresh: AccountRefresh | null;
  /**
   * The real path of the folder the account's agent keeps its conversations
   * in, which the daemon asks of the adapter and reads each time it sends the
   * accounts, and it sends them again where the adapter's lookup, which
   * finds System default's folder, changed System default's value. Null
   * where the account's folder holds none and, for System default, while
   * the adapter has found no folder. Two accounts whose values
   * are one and not null keep the same conversations, so a pane's account
   * changes from one to the other (`changeAccount`). The window compares the
   * values and reads nothing at the path. The value can be old by the time a
   * change is asked, and the daemon's own reading at the request decides. A
   * daemon of an earlier build sends no such field, and a client reads its
   * absence as null.
   */
  conversations?: string | null;
}

/**
 * What a session's agent last said of its account's usage limit, each value
 * null where the agent gave none: whether the limit is far, near or
 * reached, the part of it used as a fraction from 0 to 1, the daemon's clock
 * at which it resets, the limit's name where the agent names one, and the
 * daemon's clock at the value's arrival.
 */
export interface AccountLimit {
  status: "ok" | "near" | "reached" | null;
  used: number | null;
  resetsAt: number | null;
  window: string | null;
  at: number;
}

/** A refresh of an account's usage: running since the daemon's clock `startedAt`, or ended at `at`, with how many limit values its session handed over, what its turn reported it used, and why it failed, or null where it gave its result. */
export type AccountRefresh = { state: "running"; startedAt: number } | { state: "ended"; at: number; handed: number; usage: Usage | null; error: string | null };

/**
 * The account a new session of a work item takes: the session's own where
 * one is given, then the work item's, then its repository's, then the
 * default, whichever is first set. The daemon resolves it at each launch.
 */
export function accountFor(own: number | null, workItem: Pick<WorkItem, "accountId">, repository: Pick<Repository, "accountId">, defaultId: number): number {
  return own ?? workItem.accountId ?? repository.accountId ?? defaultId;
}

/** One check of a pull request, as GitHub last listed it: its name, its state read into one of three, and its address, or null where GitHub gave none. */
export interface PullRequestCheck {
  name: string;
  state: "pending" | "passed" | "failed";
  link: string | null;
}

/** The issue a work item was picked from, as the daemon read it from the `issue.md` of the work item's directory: its number, its title and its address on GitHub. */
export interface WorkItemIssue {
  number: number;
  title: string;
  url: string;
}

/** An issue of a repository on GitHub, as the daemon read it through the person's `gh`: its number, its title, its address, the names of its labels, the logins of its assignees, and when GitHub last changed it. */
export interface ListedIssue {
  number: number;
  title: string;
  url: string;
  labels: string[];
  assignees: string[];
  updatedAt: string;
}

/** A work item's pull request, as the daemon last read it from GitHub through the person's `gh`. */
export interface PullRequest {
  number: number;
  url: string;
  state: "open" | "merged" | "closed";
  /** The commit GitHub held as the pull request's head at the last read. */
  head: string;
  /** The commit the pull request stage last pushed, or, for a pull request the watch found open for a work item that owes a merge and the daemon pushed none of, its head when it was found. */
  pushed: string;
  /** The result of its checks: `none` where GitHub lists no check, `failed` where one failed, `pending` where none failed and one is pending, and `passed` otherwise. */
  checks: "none" | "pending" | "passed" | "failed";
  /** Its checks, 50 at most. */
  list: PullRequestCheck[];
  /** How many checks GitHub listed in all. */
  listCount: number;
  /** The daemon's clock at the last read that succeeded. */
  readAt: number;
  /** Why the last read failed, as one sentence with `gh`'s first line, or null where it succeeded. */
  failure: string | null;
  /** The branch the pull request merges into, as GitHub names it, at the last read. A daemon of an earlier build, and a store it wrote, hold none. */
  base?: string;
  /** Whether GitHub held the pull request as a draft at the last read. A daemon of an earlier build, and a store it wrote, hold none. */
  draft?: boolean;
  /** Why Owlery did not merge a pull request whose work item delegated the merge to it (`daemon/chain.ts#mergeOwed`), or why GitHub refused the merge, as a sentence the work item's view shows under the pull request. It stands only where it holds a sentence, and a client reads its absence as none. */
  held?: string | null;
}

/**
 * The kinds of stage a work item's chain runs. Each of these is one role
 * session: the orchestrator's judgment of a route the person left to it, the
 * framer's frame of the work, the crafter's build of one phase of the
 * frame's plan, a review round, a fix pass, the orchestrator's judgment of whether the
 * rounds are converging, its ruling on the questions a stage asked, and the
 * inspection, an inspector's session that gives its verdict on the
 * newest commit that only the closing records follow, at whose input the
 * broad gate's newest run holds. Two are no session: the broad gate, where
 * the daemon runs the repository's broad gate command, and the pull request
 * stage, where the daemon pushes the cleared branch and opens or updates its pull
 * request through the person's `gh`.
 */
export const CHAIN_STAGE_KINDS = ["route", "frame", "build", "round", "fix-pass", "judgment", "ruling", "gate", "inspection", "pull-request"] as const;

/** One of `CHAIN_STAGE_KINDS`. */
export type ChainStageKind = (typeof CHAIN_STAGE_KINDS)[number];

/** One run of a repository's broad gate command, as a chain's stage of the kind `gate` holds it. */
export interface GateRun {
  /** The command, as the `Broad gate` key of the worktree's `config.json` held it when the run started: 2,000 characters of it at most. */
  command: string;
  /** The code the command exited with, and null while it runs, where a signal ended it and where no process started. */
  exitCode: number | null;
  /** Whether a `readGateOutput` of the work item has text to answer with: the run has ended and the command printed something the daemon kept. */
  output: boolean;
  /** True while the gate waits for its turn on the machine and its command has not started, and absent once it starts or the wait ends without a start. The store does not keep it. A daemon of an earlier build sends no such field. */
  waits?: true;
}

/** One stage a chain ran or is running. */
export interface ChainStage {
  kind: ChainStageKind;
  /** The round a round is, the round a fix pass answers, the round a judgment or a ruling follows, or the last round recorded before a broad gate, an inspection or a pull request stage. A frame stage's is 0: the frame is owed before any round. A build stage's is the number of the phase it builds, which runs before any round too. */
  round: number;
  /** `working` until the stage ends, then `finished` where the daemon took and committed what it left, and `failed` where its session failed or was stopped, or the daemon refused what it left. A broad gate is `finished` where its command exited with 0 on a tree that stood still and the run's record was committed, and `failed` at every other end. An inspection is `finished` where the daemon wrote and committed the inspector's verdict, whichever of the three it reads. A pull request stage is `finished` where the branch was pushed and its pull request opened or updated and read again, and `failed` at every other end. */
  state: "working" | "finished" | "failed";
  /** Why the stage `failed`, and null in the other two states: a clause with no capital and no full stop where the daemon words it, and a session's own error as the session gave it. The daemon's sentence of the chain wraps it, and the approval line says it as a sentence. */
  failure: string | null;
  startedAt: number;
  /** When the stage ended, or null while it works and where the daemon ended before it did. */
  endedAt: number | null;
  /** The stage's headless session, by its id of this daemon's run, or null once the daemon that ran it has ended, since the next daemon gives the id to another session, for a stage whose session did not start, and for a broad gate and a pull request stage, which are no session. */
  headlessId: number | null;
  /** How many calls of the stage's session its role's rule refused, and 0 for a broad gate and a pull request stage. */
  refusals: number;
  /** The run of a broad gate, and null for every other kind of stage. */
  gate: GateRun | null;
  /** The id of the stage's process while the stage works: its session's agent, or its broad gate's shell, each the leader of its own process group. Set once the process has started, kept where the daemon ended while the stage worked, so the next daemon ends that process before it starts the chain again (`daemon-chain-start.ts#ChainStartSubject.resumeCut`), and absent at every other time, for a pull request stage, for a session whose adapter runs no process of its own, and in a stage an earlier build stored. */
  pid?: number;
}

/**
 * What the daemon runs for one work item once its chain is started
 * (`Daemon#startChain`, which no client message reaches): its review
 * rounds, its fix passes, the orchestrator's judgments and rulings, and,
 * once the rounds settle, the repository's broad gate and the inspection,
 * and after an inspection the pull request stage, one stage at a time. Which stage is next is read
 * from the work item's committed records at each step, and this is what a
 * window shows of the run.
 */
export interface Chain {
  /** `running` from the start until the chain rests, and while it waits before a stage for a session of its work item that works. `parked` where the work item's record holds an open question. `stopped` where a stage failed, was stopped or left what the daemon refused, where the broad gate's command did not exit with 0 or the tree moved under it, where the orchestrator judged that the rounds are not converging, where a round at the ceiling of the rounds left a finding open, where an inspector's verdict reads `withheld`, with its reason as the sentence, where a parked chain, or one that rested on its request's hold, could not start again after its answers, and where the daemon ended while a stage ran. `rested` where the orchestrator judged a route left to it with nothing built yet, which the next start goes on from once the work is built, where the judgment run right after a creation from an issue ended, and where that run found no judgment owed, where its request's batch holds it (`waits`), and where the run ended and owes no stage: the last round left nothing open, no commit after it is unread, the broad gate passed on a commit that differs from the branch's head in the closing records alone, `trail/gate.md`, `inspection.md` and `trail/refusals.md` of the work item's directory, and the newest verdict block of `inspection.md` reads `cleared` and names that commit; where the work item's `routing.md` sends the work to a pull request, the chain is `running` while the pull request stage runs on such a commit, `rested` once it ended well, and `stopped` where it failed. No state says whether an inspection holds, since a commit after the run can lapse it while the chain rests: `WorkItem.inspection` says that, read from the branch's head. */
  state: "running" | "parked" | "stopped" | "rested";
  /** Where the chain stands, as a sentence the window shows as it is. */
  says: string;
  /** The stages, the oldest first: the newest of them, as many as the daemon keeps (`CHAIN_STAGES_KEPT` of `src/daemon/chain.ts`). */
  stages: ChainStage[];
  /** When the chain took its `state`, by the daemon's clock. A chain stops at times no stage ended at: where a start is refused after the answers, and where the read of the records between two stages fails. */
  since: number;
  /** Set by the chain's rest `rested` at the end of its route: at the step `reviewed`, and at the step `cleared` once its pull request stage, where one is owed, ended well. A start of a run takes it away, and a stop with no run after the rest keeps it. Absent after every other rest, such as after the judgment of the route with nothing built, after a frame, or while another work item of its request holds it, and on a chain an earlier build stored. It is read on a `rested` chain alone: only such a chain that holds it starts again after a commit of the person's change of its route made outside the chain's run. */
  atEnd?: true;
  /** Set by the chain's rest `rested` on its request's hold: before a build, a round, a fix pass, the gate, the inspection or the pull request stage, another work item of its request held an open question of its batch or no batch yet. The rest's sentence names them, and the daemon writes it again as they move. A start of a run takes it away. It is read on a `rested` chain alone: once no work item of the request is framing and no question of its batch stands open, the daemon starts each such chain of the request, as it starts each `parked` one whose record holds no open question (`daemon-chain-start.ts#ChainStartSubject.startRequest`). A daemon of an earlier build sends no such field. */
  waits?: "request";
}

/** What a work item's records say of its chain, as the daemon last read them in its worktree, committed or not. */
export interface Recorded {
  /** Whether `frame/design.md` stands in the work item's directory, as a plain file. */
  framed: boolean;
  /** How many round records the directory holds. */
  rounds: number;
  /** The commit the last run block of the gate's record names, or null. */
  gate: string | null;
  /** The last verdict block of the inspection: the verdict's word, the commit it names, and the reason or the question, 2,000 characters of it at most, or null. */
  verdict: { is: "cleared" | "withheld" | "undecided"; commit: string; says: string | null } | null;
}

/** Another work item's commit that a work item's branch took before its base held it, as the daemon read it at the branch's head (`worktrees.ts#takenWork`). */
export interface TakenWork {
  /** The commit of the branch's first-parent line that took it: the merge whose other side brought it, or the commit itself where it stands on that line. Whole. */
  at: string;
  /** The taken commit, the oldest of them: no merge, committed by its author, with a trailer that names another work item. Whole. */
  commit: string;
  /** The work item its `IADD-Routing:` or `Seal-Routing:` trailer names. */
  workItem: string;
  /** What the line says of it, as the window shows it (`chain.ts#takenWorkSays`). */
  says: string;
}

/** The inspection the branch's head commit holds, as the daemon read it from git and the committed records. */
export interface Inspection {
  /** `cleared` where the inspection holds at the head. `lapsed` where the head holds an inspection that a later commit lapsed. */
  state: "cleared" | "lapsed";
  /** The cleared commit: the commit the newest verdict block's `target:` names, whole as git names it, or as the block writes it where the repository holds no commit of that name. */
  commit: string;
  /** Why the inspection lapsed, as a sentence the window shows as it is, 2,000 characters of it at most. Null where it holds. */
  why: string | null;
}

/** The colours a person can mark a pane's tab with, in the order the tab's menu offers them. */
export const TAB_COLOURS = ["green", "blue", "pink"] as const;
export type TabColour = (typeof TAB_COLOURS)[number];

/** The longest name a pane's tab takes, in the characters a field counts, once the white space at its ends is taken off. */
export const PANE_NAME_CHARS = 60;

export interface SessionInfo {
  id: number;
  kind: PaneKind;
  alive: boolean;
  /** The work item whose worktree the pane runs in. Null for a sign-in pane (`signsIn`), and for a pane that a daemon of a build before 0.0.2 opened without one. */
  workItemId: number | null;
  /** The id of the account the pane was launched under, `SYSTEM_DEFAULT_ID` among them, or null for a pane launched under none: a setup's pane, and a pane of a kind that takes no account. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  accountId?: number | null;
  /** The id of the account whose sign-in the pane runs, or null for every other pane. Such a pane runs under that account and in no work item, so no work item's view and no line of the inbox lists it. The pane an add without a folder starts names the id its folder takes as an account once its sign-in ends with a login, and `accountId` names the same id. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  signsIn?: number | null;
  /** Null until the agent's first event or until the pane has sent no event for the time after its start the daemon allows, whichever comes first, and always for a kind that reports no state. An exited session keeps its last. */
  state: AgentState | null;
  /** The daemon's clock when the session entered `state`, or null where it has none. */
  stateSince: number | null;
  /** The text the event that began `state` carried: what the agent last said or what it tells the person, 2000 characters of it at most. Null where the event carried none, and where no event began the state. */
  stateText: string | null;
  /** The name of the tool the event that began `state` asks for. Null where the event named none, and where no event began the state. */
  stateTool: string | null;
  /** The questions the event that began `state` asks the person in the agent's own pane, each with the choices the agent offers, and each of their texts 2000 characters at most. Null where that event asked none, and where no event began the state. A daemon of a build before it sends no such field, which a client reads as null. */
  stateQuestions: AskedQuestion[] | null;
  /** The name a person gave the pane's tab, or null where it has none. It lasts as long as the pane, through a change of its account and the end of its process. A daemon of an earlier build sends no such field, and a client reads its absence as a daemon that keeps no name and no colour of a pane. */
  name?: string | null;
  /** The colour a person marked the pane's tab with, or null where it has none. It lasts as the name does, and a daemon of an earlier build sends no such field either. */
  colour?: TabColour | null;
}

/** One question an agent asks the person in its own pane, with the choices it offers. */
export interface AskedQuestion {
  asks: string;
  /** The choices in the agent's order, each with what the agent says it leads to, which may be empty. It may hold none. */
  options: { label: string; implies: string }[];
  /** True where the person may choose more than one. */
  multiple: boolean;
}

/**
 * When a person last looked, and what the daemon listed then: `at` is the
 * time, and the two lists are as an `inbox` sent at that moment would carry
 * its `sessions` and its `workItems`. The daemon keeps one, for whichever client sent `looked` last.
 */
export interface Look {
  at: number;
  sessions: SessionInfo[];
  workItems: WorkItem[];
}

/**
 * The roles a headless session can be launched as, each with the stage it is
 * launched at. The names are neutral: the agent, the documents and the
 * model a pair means are its stage's in the role bundle's workflow
 * (`src/daemon/workflow.ts`), and the options that launch them are its
 * adapter's (docs/architecture.md, "Rules that keep it portable"). A new
 * stage is one pair here, one row of the grants (`src/daemon/role-grants.ts`)
 * and one stage of the workflow's skeleton and of its files.
 */
export const ROLE_STAGES = [
  { role: "framer", stage: "frame" },
  { role: "crafter", stage: "build" },
  { role: "proofer", stage: "round" },
  { role: "crafter", stage: "fix-pass" },
  { role: "inspector", stage: "inspection" },
  { role: "orchestrator", stage: "judgment" },
] as const;

/** One pair of `ROLE_STAGES`. */
export type RoleStage = (typeof ROLE_STAGES)[number];

/** A pair of `ROLE_STAGES` as one key of a table that holds a row for each pair, as in "crafter at build". */
export type PairKey = RoleStage extends infer Pair ? (Pair extends { role: infer Role extends string; stage: infer Stage extends string } ? `${Role} at ${Stage}` : never) : never;

/** The key of a pair. */
export function pairKey(role: RoleStage): PairKey {
  // A pair's role and stage are one of the keys together, which the type of their two unions joined cannot say.
  return `${role.role} at ${role.stage}` as PairKey;
}

/** What the answer of a question of the batch rewrites: the work item's route, or the model of one stage of `ROLE_STAGES` in its routing's `Models` row. */
export type QuestionSets = "route" | `model ${RoleStage["stage"]}`;

/** The pair of `ROLE_STAGES` a value names by its `role` and its `stage`; nothing where it names none. */
export function roleStageOf(value: unknown): RoleStage | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { role, stage } = value as Record<string, unknown>;
  return ROLE_STAGES.find((pair) => pair.role === role && pair.stage === stage);
}

/** What one model used in a turn. A count is null where the agent reported none. */
export interface ModelUsage {
  /** The model's name, as the agent names it. */
  model: string;
  inputTokens: number | null;
  outputTokens: number | null;
  /** The tokens read from the cache, and the tokens written to it. */
  cacheReadTokens: number | null;
  cacheWriteTokens: number | null;
  /** The model's part of the cost in US dollars, or null where the agent reported none. */
  costUsd: number | null;
}

/** What a turn used, as its adapter reports it. */
export interface Usage {
  /** The turn's cost in US dollars, or null where the agent reported none. */
  costUsd: number | null;
  /** True unless the adapter knows the session's login is billed for each token: the cost is then a value converted at API prices and no charge. */
  converted: boolean;
  /** One for each model the agent reported, in the agent's order. */
  models: ModelUsage[];
}

/** The stage an entry of the ledger is for: a pair of `ROLE_STAGES`, the broad gate, or null for a headless session with no role, which only a daemon before release 0.0.5 started and entered. */
export type LedgerStage = RoleStage | { role: null; stage: "gate" } | null;

/** One entry of the cost ledger: one stage of a work item that ended. */
export interface LedgerEntry {
  workItemId: number;
  /** The top-level folder of the repository's main checkout, and the work item's branch, as they stood when the stage started: null where the work item had no branch yet. */
  repo: string;
  branch: string | null;
  stage: LedgerStage;
  /** The stage of the work item's chain the entry is for, by the kind and the round its `ChainStage` holds, or null for a session no chain started. The pair in `stage` does not tell a ruling from a judgment, and the kind does. */
  chain: { kind: ChainStageKind; round: number } | null;
  /** The daemon's clock at the stage's start and at its end. */
  startedAt: number;
  endedAt: number;
  state: "finished" | "failed";
  /** What stopped the stage before it ended by itself: its limit, a request, or the daemon's own stop. Null where it ended by itself. */
  stopped: "limit" | "request" | "daemon" | null;
  /** What the adapter reported the stage used, or null where it reported none before the stage ended. */
  usage: Usage | null;
  /** The account the stage ran under, by its id and its name as they stood when the stage started, or null for a broad gate, which runs no agent. A line written before entries named the account holds none, and the daemon reads it as null. */
  account?: { id: number; name: string } | null;
  /** The model the stage was launched on, as the order of precedence gave it (`daemon/stage-models.ts#modelFor`), or null for the CLI's own default and for a broad gate. A line written before entries named the model holds none, and the daemon reads it as null. */
  model?: string | null;
  /** The commit the worktree's head named when the stage's session started its run, after any wait for the machine, or the commit a broad gate's command ran on. Null where git named none, and in a line written before entries named it, which the daemon reads as null. */
  head?: string | null;
  /** The session's own id as its agent named it, or null for a broad gate, for a session whose agent named none before it ended, and in a line written before entries named it. */
  session?: string | null;
  /** The agent's definition and the documents the stage's launch carried after the ones every role is given, by their paths in the role bundle, as the workflow the daemon loaded gave the stage. Null for a broad gate, for a session begun where no workflow was loaded, and in a line written before entries named it. */
  given?: { agent: string; documents: string[] } | null;
}

/** One place a finding names: a path from the repository's top, and the line or the span of lines its record writes after the colon, or null. */
export interface FindingPlace {
  path: string;
  lines: string | null;
}

/** A finding of a review round, as its committed record holds it. */
export interface BackFinding {
  number: number;
  /** The words of the finding's heading after its number. */
  says: string;
  severity: string;
  places: FindingPlace[];
  /** The fix pass's close, or null where the finding is open. */
  close: { verdict: "fixed" | "rejected" | "deferred"; commit: string | null; home: string | null; answer: string | null } | null;
  /** The earlier finding this one reopens, and the earlier finding or round it is a regression of. */
  reopens: { round: number; finding: number } | null;
  regression: { round: number; finding: number | null } | null;
}

/** One review round, as its committed record holds it. */
export interface BackRound {
  round: number;
  /** The commit the round block's `target:` names, or null where the record holds no round block the reader returns. */
  target: string | null;
  findings: BackFinding[];
  /** The earlier findings this round confirmed. */
  confirms: { round: number; finding: number }[];
  /** How many lines of the record the reader refused. */
  unread: number;
}

/** The inspection's record: the fields `docs/product.md` gives it, with who built and who inspected. */
export interface InspectionRecord {
  commit: string;
  branch: string | null;
  base: string;
  item: string;
  gate: string | null;
  rounds: number;
  builtBy: string[];
  inspectedBy: string | null;
  model: string | null;
  rules: string | null;
}

/** What the committed records of a work item say for its inspection sheet, read at the branch's head commit. The daemon sends each string cut at 2,000 characters. */
export interface BackRecords {
  /** The head commit the records were read at. */
  head: string;
  /** The inspection's record, or null where the newest verdict block clears nothing. */
  record: InspectionRecord | null;
  /** The commit that lapsed the inspection, or null where the inspection did not lapse or no commit is named. */
  lapsedBy: { commit: string; subject: string } | null;
  /** The rounds, the first first. */
  rounds: BackRound[];
  /** One for each call a stage's role was refused: the stage's kind and round, read from the row of `trail/refusals.md` that names it, as in `ruling 2`, and the rule's name. */
  refusals: { kind: ChainStageKind; round: number; rule: string }[];
  /** How many rows of `trail/refusals.md` were not read. */
  unreadRefusals: number;
  /** Each stage the head's records say ran, in the order the chain runs them: its kind, its round, or null where one file holds every run of its kind, the paths of the records it left from the work item's directory, and the commit its record says it read, as written there, or null where its form names none. */
  left: { kind: ChainStageKind; round: number | null; paths: string[]; read: string | null }[];
}

/** What a headless session is doing: `queued` while it waits for a place under the cap on agents, with no process, then `working` until its result, then `finished`, or `failed` where it gave none or an error, or was stopped. A session the daemon begins under the cap never is `queued`. */
export type HeadlessState = "queued" | "working" | "finished" | "failed";

/**
 * One headless session: an agent asked one prompt in a work item's worktree,
 * with no terminal. Its ids are a count of their own, apart from the panes'.
 */
export interface HeadlessInfo {
  id: number;
  workItemId: number;
  /** The prompt as it was asked. For a stage of a chain it is the stage's prompt without the diff the agent was given after it. */
  prompt: string;
  state: HeadlessState;
  /** The answer as far as it has arrived, and the whole of it once `finished`. */
  answer: string;
  /** Why the session `failed`, and null in the other two states. */
  error: string | null;
  /** What the turn used, as the result reported it: null until the result, and where the result carried none. */
  usage: Usage | null;
  /** When the session started its run, by the daemon's clock. While it is `queued` it is the time it joined the queue, and its start sets it again. */
  startedAt: number;
  /** When the session joined the queue of the agents. The daemon sends it only on a session that waited, and leaves it out of one that never waited, as a daemon of an earlier build leaves it out of every session. */
  queuedAt?: number | null;
  /** The last of what the agent's process printed on its error stream, once the process has exited; empty until then and where it printed nothing there. */
  errorOutput: string;
  /** What stopped a `failed` session before it ended by itself: its time limit, or a request, a client's `stopHeadless` or an archive, a delete or a removal that ended it. Null where the session ended by itself or still works. */
  stopped: "limit" | "request" | null;
  /** The role the session was launched as. A daemon before release 0.0.5 also started a session with no role at a person's request, and sends it with null, so a client still reads null as a session of no chain's stage. */
  role: RoleStage | null;
  /** The id of the account the session was launched under, `SYSTEM_DEFAULT_ID` among them, or null for a session launched under none, through an adapter that declares no accounts. A daemon of an earlier build sends no such field. */
  accountId?: number | null;
}

/**
 * How long, in milliseconds, the daemon gives one fetch of a base before it
 * ends it. A window that waits for a `baseFetched` derives its own wait from
 * this one.
 */
export const BASE_FETCH_MS = 10_000;

/**
 * What the fetch of a base gave. `commit` is the commit the clone's ref of the
 * base holds once the fetch has ended. `fetch` is `none` for a local branch,
 * for which no remote is asked, `fetched` where the remote answered, so the
 * commit is the remote's, and `kept` where the fetch failed or the daemon
 * ended it, so the commit is the one the clone held. `failure` and `since`
 * are null unless `fetch` is `kept`. `failure` then says why: the first line
 * git printed, or the daemon's own sentence. `since` is the time, in
 * milliseconds, at which the clone's ref last moved, which is not the time of
 * the clone's last fetch, or null where git recorded no move of it.
 */
export interface BaseFetch {
  base: string;
  commit: string;
  fetch: "none" | "fetched" | "kept";
  failure: string | null;
  since: number | null;
}

/** When the daemon keeps the machine it runs on from idle sleep: while an agent works, for as long as the daemon runs, or never. */
export type KeepAwakeChoice = "working" | "always" | "never";

/** The daemon's choice of when to keep its machine awake, and whether it holds the machine awake now. */
export interface KeepAwake {
  choice: KeepAwakeChoice;
  held: boolean;
}

/**
 * What a plan of a work item carries of the room its worktree would take:
 * the free bytes of the worktrees' disk as the daemon read them for the plan,
 * the bytes it keeps free, what a worktree of the repository needs, which is
 * the largest worktree of that repository measured, or null where none is,
 * the worktrees that stand, and the cap on them, the one a person set or the
 * proposal, or null where neither is.
 */
export interface PlanDisk {
  freeBytes: number;
  keepFreeBytes: number;
  needsBytes: number | null;
  standing: number;
  cap: number | null;
}

/**
 * What the daemon reads of the machine it runs on. `memoryBytes`, `cores` and
 * `performanceCores` are read once, at the daemon's start: `os.totalmem()`,
 * `os.availableParallelism()`, and what macOS gives under
 * `hw.perflevel0.physicalcpu`, which is `cores` where it gives no whole number
 * above 0 or cannot be asked. `load` is the load average of the last minute,
 * and `disk` the free and total bytes of the volume that holds the worktrees'
 * folder, read from the folder or the nearest folder above it that stands, or
 * null where none answers. Both are read again at each hello and each
 * `readMachine`.
 */
export interface MachineReading {
  memoryBytes: number;
  cores: number;
  performanceCores: number;
  load: number;
  disk: { freeBytes: number; totalBytes: number } | null;
}

/**
 * The caps the daemon keeps on this machine, with what each proposal came
 * from. A cap's `set` is the value a person set, or null where the cap
 * follows its proposal. The agent cap's `proposed` is the smaller of
 * `byCores` and `byMemory`, and never under 1. `perAgentBytes` is what one
 * agent is taken to use, and `measured` how many agents the daemon measured
 * on this machine. `running` counts the agents that run, and `queue` holds
 * the ids of the headless sessions that wait, in the order they will start.
 * The worktree cap's `proposed` is null until a worktree is measured.
 */
export interface Machine {
  reading: MachineReading;
  agents: { proposed: number; byCores: number; byMemory: number; set: number | null; running: number; perAgentBytes: number; measured: number; queue: number[] };
  worktrees: { proposed: number | null; set: number | null; standing: number; perWorktreeBytes: number | null; keepFreeBytes: number };
  panes: { proposed: number; set: number | null };
  /** The limit on heavy commands that hold a turn at once: its proposal, one for each 8 cores (`byCores`) or each 16 GiB of memory (`byMemory`), whichever gives fewer and never under 1, the value a person set, and the heavy commands that run and wait, in the queue's order. */
  heavy: { proposed: number; byCores: number; byMemory: number; set: number | null; queue: HeavyQueued[] };
  /** How many lines of history a pane on screen holds: its proposal, 5,000 on every machine, and the value a person set. The daemon keeps 256 characters of each pane's output for each of those lines. A daemon of an earlier build sends none, and the window then keeps 1,000 lines and draws no row for it. */
  scrollback?: { proposed: number; set: number | null };
}

/** Where a heavy command stands in the order of those that wait: a work item's broad gate, a command of a work item under review, one of a work item still being built, and one in a folder no work item's records name. */
export type HeavyPlace = "gate" | "review" | "build" | "outside";

/** A heavy command that holds a turn on the machine or waits for one: the work item whose worktree it runs in, or null for none, the folder, its name, its place, whether it runs or waits, and since when, by the daemon's clock. */
export interface HeavyQueued {
  workItemId: number | null;
  folder: string;
  name: string;
  place: HeavyPlace;
  state: "running" | "waiting";
  since: number;
}

/** What one heavy command of one repository took, over every run the daemon kept: the repository's folder, or null for a folder no work item's worktree is, the name the window gives it, the command's name, how many runs, the longest in milliseconds, the most memory in bytes and the highest load, each null where no run read it. */
export interface HeavyRan {
  repo: string | null;
  repoName: string;
  name: string;
  runs: number;
  longestMs: number;
  mostMemory: number | null;
  highestLoad: number | null;
}

/** The caps a person sets on the machine, the limit on heavy commands and the scrollback among them. */
export type Cap = "agents" | "worktrees" | "panes" | "heavyCommands" | "scrollback";

export type ClientMessage =
  | { type: "hello"; token: string }
  // A pane opens in a work item's worktree, and the daemon answers a start whose `workItemId` is no number with an `error`. `continueLatest` starts the pane on the latest conversation of that folder. The daemon answers it with an `error` for a kind that does not declare `continues`. `accountId` is the pane's own account, the id of one the daemon keeps, and an id it keeps none under is refused, starting nothing. Without it the pane takes the account `accountFor` gives from the work item, its repository and the default. A pane of a kind that declares `accounts` is launched with that account's config folder where the account has one.
  | { type: "start"; kind: PaneKind; cols: number; rows: number; requestId: number; workItemId: number; continueLatest?: true; accountId?: number }
  // `title` may be empty. The work item's folder is named by the title, by `name` where the title leaves no letter or digit of a-z0-9, and by a name the daemon generates where neither does. `base` is the name of the branch the work item starts from, as `WorkItem.baseBranch` names one, and the repository's default base where it is absent. A remote's branch is fetched first, that one branch from that one remote, unless a fetch of it ended in the last minute, and where the fetch fails the work item starts at the commit the clone holds. A local branch is read where it stands, and no remote is asked. Where `branch` is absent, the worktree stands detached at the base, the repository gains no branch, and the work item has none: the daemon makes it at the first commit in the worktree or at a rename, named from the work item's title. `branch` names one of the repository's branches to check out, as `WorkItem.baseBranch` names one: a local branch is checked out as it stands, and the work item's `ownsBranch` is false; a remote's branch is fetched as a base is and checked out as a local branch of its name that tracks it, which is Owlery's, where no local branch bears that name, and the local branch of that name otherwise. A branch a worktree has checked out, the main checkout among them, is refused with a sentence that names that worktree's folder, and nothing is created. `repo` is a folder's absolute path, here and in a plan: the daemon refuses any other. Once the worktree is checked out, the daemon reads `.worktreeinclude` and `.worktreesetup` at the top of the repository's main checkout, copies the ignored paths the first names from the main checkout into the worktree, and starts a pane of the kind `shell` that runs the command the second holds, before the pane of `kind`. It runs that command only where it is `setupCommand`, whole, the command a `workItemPlan` named and the client showed the person: where the file holds another, or one where `setupCommand` is null or absent, or none where it is a command, no command runs and the setup fails with a sentence that says so. A repository that holds neither file gets its worktree as git checks it out. A setup that fails refuses nothing: the work item is created either way. `route` is the person's answer on the route and where its run ends (`isRouteChoice`), which the daemon stores with the time of the creation; a route that does not read, and a merge into a base that is one of the branches the person merges (`mergesInto`, as the plan's `personMerges` lists them), are refused with a sentence, and nothing is created. Without it the work item stores no route, and runs as one made before routes were offered. `issues` names issues of the repository on GitHub by their numbers, in the order the person picked them, each a whole number from 1 and none twice, and any other value is refused before anything is created. One number makes one work item from that issue, in a request of its own (`WorkItem.request`). With it, the daemon reads the issue again through the person's `gh`, refusing a number that names a pull request, makes the worktree, makes the work item's branch at once where `branch` is absent, writes the work item's directory with its `routing.md`, which holds the rows of `route` where it is given, and its `issue.md`, or the `issue.md` into the directory that names a picked branch, writes beside them the block `batch: none` of `decisions.md` where that routing declares the route, names no framer and the record holds no batch, and commits them, all before the setup runs. With the direct route, which makes no records, it is refused before anything is created. Where the base holds no records place, where that directory holds an `issue.md` already, or where the commit fails, it removes the worktree and the branch the creation made and answers with an `error` that says why, and no work item is created. Two numbers or more hand the issues over in one request shared by every work item the creation makes, and so does one number with `handOver`, which is `true` or absent: any other value, and `handOver` with no number, are refused before anything is created. A hand-over is read with neither `title`, `name`, `branch` nor `kind`: the daemon reads every issue first, then makes each work item as it makes one from one issue, named by its issue's title, on a branch it makes from that title, with a `routing.md` that names the framer and the crafter and no batch, which the frame writes, every worktree and its records' commit before any setup runs. Where a step fails before the first setup, it removes every worktree and every branch the creation made, keeps no work item, and answers with an `error` that names the issue it failed at and says why. Each work item's setup then runs as one creation's does, no pane of `kind` starts, the daemon answers with `done` after the lists that hold the work items, and it then starts each work item's chain. A window of an earlier build sends no `handOver`, and its creation from one issue opens its pane as before.
  | { type: "createWorkItem"; requestId: number; repo: string; title: string; name?: string; base?: string; branch?: string; kind: PaneKind; cols: number; rows: number; setupCommand?: string | null; route?: RouteChoice; issues?: number[]; handOver?: true }
  // Asks for the open issues of the repository `repo` is inside, as the person's `gh` lists them in its main checkout: the newest first, and the ones assigned to the person `gh` is logged in as, `ISSUES_LISTED` of `src/daemon/issues.ts` at most in each. The daemon answers with an `issues`, and with an `error` whose sentence says why where `gh` is missing, is not logged in, finds no remote, ran past its time limit or failed otherwise.
  | { type: "listIssues"; requestId: number; repo: string }
  // Asks for one issue of the repository `repo` is inside by its number, open or closed, as the person's `gh` reads it. The daemon answers with an `issue`, and with an `error` where the number names a pull request, names nothing, or `gh` failed as for `listIssues`.
  | { type: "readIssue"; requestId: number; repo: string; number: number }
  // Asks for the open issues of the repository `repo` is inside that GitHub's search finds for `words`, as the person's `gh issue list --search` gives them, which takes GitHub's search syntax: `ISSUES_LISTED` of `src/daemon/issues.ts` at most, in `gh`'s order, each issue `gh` gives as open. Words such as `x ) OR ( y` reach past the `repo:` `gh` joins to them, so the answer can hold issues of other repositories, and a client shows only those whose address names the repository it reads. The daemon answers with a `foundIssues`, and with an `error` where `words` is no text or holds only spaces, before `gh` runs, or where `gh` failed as for `listIssues`, `gh`'s first line among them for words its search refuses.
  | { type: "searchIssues"; requestId: number; repo: string; words: string }
  // Asks what a creation in `repo` with this title and name would give, and the setup it would run. The daemon creates nothing, and answers with a `workItemPlan`.
  | { type: "planWorkItem"; requestId: number; repo: string; title: string; name?: string }
  // Asks for the fetch of one base of the repository `repo` is inside, named as `WorkItem.baseBranch` names one. For a remote's branch the daemon asks that remote for that branch, and joins a fetch of it that is under way. A local branch asks no remote. The daemon answers with a `baseFetched`, and with an `error` for a folder that is not absolute or inside no repository and for a base that is none of the repository's.
  | { type: "fetchBase"; requestId: number; repo: string; base: string }
  // Adds the repository `folder` is inside, with no work item. `folder` is an absolute path, and the daemon refuses any other. The repository is the one the folder's main checkout names, so a folder inside a linked worktree adds the repository the worktree belongs to, and a folder of a bare repository's worktree is refused, as is a linked worktree of a submodule or of a repository whose git directory stands apart from its checkout. One the daemon already keeps is not added twice, and is shown again where it was hidden. The daemon answers with `done`.
  | { type: "addRepository"; requestId: number; folder: string }
  // Sets on a repository what a person sets: a field that is absent is left as it is. `name` is stored without the white space at its ends, and null or an empty one gives the repository the last part of its folder as its name. `icon` is one character or, null or empty, none, and more than one is refused. `defaultBase` names the base of the repository's new work items, as `WorkItem.baseBranch` names one, and null gives it its default base again. `accountId` is the id of an account the daemon keeps, `SYSTEM_DEFAULT_ID` among them, or null, which leaves the repository's sessions to the default; an id the daemon keeps no account under is refused, and nothing of the message is then set. `personMerges` is the patterns of the branches the person merges (`Repository.personMerges`), each without the white space at its ends, the blank ones and a repeat left out; null, or a list that leaves none, gives the repository its default again, and anything other than a list of texts is refused. The daemon answers with `done`.
  | { type: "setRepository"; requestId: number; id: number; name?: string | null; icon?: string | null; defaultBase?: string | null; hidden?: boolean; accountId?: number | null; personMerges?: string[] | null }
  // Adds an account, and no name is typed. With `folder` the person hands over a config folder: an absolute path to a folder that exists and is no account's yet, and the daemon makes nothing in the folder and reads of it only, through the adapter, whether a login stands in it, the name the agent gives that login and the real path of the folder it keeps its conversations in (`Account.conversations`). The account is named by that login's name, or by the folder's last name where no login stands, the agent names none or could not say, or the role adapter signs no account in, and it is answered with `done`, before the `accounts` that carries the account. Without `folder` the request names the size of a sign-in pane, `cols` by `rows`: the daemon makes the folder `accounts/<id>` of its run folder, readable by the user alone, gives it the person's own names as the adapter lends them, which it gives again before each launch under the account, and starts the sign-in pane of that folder at once, as `signIn` starts one, answered with `started`. The folder is no account until the pane's process ends: the daemon then asks the agent whether a login stands, keeps the folder as an account named by the login's name, or `Account <id>` where the agent names none, and closes the pane; it removes the folder where no login stands, and keeps it as `Account <id>`, its sign-in not read, where the agent could not say. It then sends this client `addEnded`. Any other folder is refused with a sentence, and so is an add without a folder where the role adapter signs no account in or cannot find its agent, which then keeps no folder. A name another account holds takes a number in brackets.
  | { type: "addAccount"; requestId: number; folder?: string; cols?: number; rows?: number }
  // Names the account new sessions take where nothing nearer is set: the id of an account the daemon keeps, `SYSTEM_DEFAULT_ID` among them. Another id is refused. The daemon answers with `done`, before the `accounts` that carries the change.
  | { type: "setDefaultAccount"; requestId: number; id: number }
  // Gives an account another name, stored without the white space at its ends. An empty name, System default, which keeps its name, and an id the daemon keeps no account under are refused with a sentence, and nothing is renamed. The daemon answers with `done`, before the `accounts` that carries the change. A ledger entry keeps the name it was written with.
  | { type: "renameAccount"; requestId: number; id: number; name: string }
  // Removes an account. It is refused with a sentence, and nothing is removed, for System default, for an id the daemon keeps no account under, and while a live pane, a working headless session or a refresh of its usage runs under the account, which the sentence names. For a folder the daemon made, it signs the folder out through the adapter's agent and then removes the folder, and a sign-out that fails refuses the removal with the agent's words. A folder handed over is left as it is. Each repository's and work item's setting that named the account is cleared, and a default that named it is System default again. The daemon answers with `done`, before the `accounts` and the `inbox` that carry the change.
  | { type: "removeAccount"; requestId: number; id: number }
  // Starts a sign-in pane for an account that has a folder: a terminal pane in which the adapter's agent signs that folder in, sized `cols` by `rows`, in no work item, listed with `signsIn` naming the account. Its output goes to the client that asked. When its process ends, the daemon asks the agent whether a login stands in the folder, as `readSignIn` does. Refused with a sentence for System default, for an id the daemon keeps no account under, where the role adapter signs no account in, and while a sign-in pane of the account is alive. The daemon answers with `started`.
  | { type: "signIn"; requestId: number; id: number; cols: number; rows: number }
  // Asks the adapter's agent again whether a login stands in an account's folder, and keeps its word. Refused with a sentence for System default, for an id the daemon keeps no account under, where the role adapter signs no account in, and where the agent could not say. The daemon answers with `done`, before the `accounts` that carries a change.
  | { type: "readSignIn"; requestId: number; id: number }
  // Refreshes the usage of the account `id`, System default among them, on the person's press and at nothing else: the daemon starts one session of the adapter's agent under the account, with no role, no tool, one turn and no transcript, in an empty folder of its own, keeps the limit values its stream hands over in the account's `limits`, and ends it at its result or after one minute. It is refused with a sentence, and nothing starts, for an id the daemon keeps no account under, where the role adapter declares no refresh (`refreshesUsage`), for any account but System default where the role adapter declares no accounts, since its session would run under the default login, while a refresh of the account runs, and while a live pane or a working headless session runs under the account, which hands over its values itself. The daemon answers with `done`, before the `accounts` that carries the refresh as running, and a later `accounts` carries how it ended. A refresh is no entry of the ledger.
  | { type: "refreshUsage"; requestId: number; id: number }
  // Changes the account of the Claude Code pane `id` whose process runs to the account `accountId`, System default among them: the daemon ends the pane's process, waits for its exit, and starts the agent in the same pane under the new account on the conversation the pane's hook events last named, or anew where they named none. A turn under way is cut. It is refused with a sentence, and nothing is ended, for a headless session (`headless`), which keeps the account it started under, a sign-in pane, a shell, a pane whose process ended, an account the daemon does not keep or the one the pane runs under, where the two accounts' folders do not keep the same conversations (`Account.conversations`), and while a change of the pane waits already. It is refused, and nothing starts, where the old process has not exited within the wait an archive takes, and the pane then ends when it exits, and where the pane was closed, its work item archived or removed, the daemon closed or the new account removed while the old process ended. The daemon answers with `done`, before the `inbox` that names the pane's new account.
  | { type: "changeAccount"; requestId: number; id: number; accountId: number; headless?: true }
  // Takes a repository and its work items, the archived among them, off the daemon's lists. `workItems` names the work items the person was told of and `running` the running sessions. Where the repository holds a work item, or a session of one runs, that the message does not name, the daemon refuses and ends nothing. Without `delete` it removes nothing on disk: the repository, each worktree's folder and each branch stay. It ends the sessions named, and refuses where a pane's process has not exited within its wait. With `delete`, which the person chose, it deletes each work item from disk first, one after another, as a `deleteWorkItem` does with the stamp `stamps` holds under that work item's id and with `force`. It refuses before the first delete, and ends nothing, where `stamps` holds no stamp for a work item, where a session runs that the message does not name, and while an archive is ending the sessions of one of the work items. Where one delete is refused or fails, the removal stops there: the refusal opens with that work item's title, the work items deleted before it are gone, and the repository and the others stay. The repository's own folder is never touched. The daemon answers with `done`.
  | { type: "removeRepository"; requestId: number; id: number; workItems: number[]; running: Running; delete?: { stamps: Record<number, string>; force: boolean } }
  // Asks what a setup of the records place in the repository `id` would write and commit, with `broadGate` as the command a new `config.json` holds. Where the main checkout holds a root in the earlier form and no records root (`RecordsPlace.earlier`), the plan is the move of its records instead, and `broadGate` is not read. The daemon writes nothing, and answers with a `recordsPlan`.
  | { type: "planRecords"; requestId: number; id: number; broadGate: string }
  // Sets up the records place of the repository `id`: the daemon makes the plan again, and refuses where its stamp is not `stamp`, where it is `blocked`, and where it writes a `config.json` and `broadGate` is empty. It creates each file of the plan only where nothing stands at its path, stages those paths alone and commits those paths alone, on the branch the main checkout stands on, with the person's git identity and the repository's hooks, and pushes nothing. Where the commit fails, it unstages those paths, removes the files and the folders this request created, and answers with git's words. A plan that writes no file is answered with no commit. It waits behind the creations, the renames of a branch and the deletes. Where the plan is the move of the records from the earlier form, the daemon makes that commit instead, as the plan names it, after the same stamp and the same refusal where it is blocked. The daemon answers with `done`.
  | { type: "setUpRecords"; requestId: number; id: number; broadGate: string; stamp: string }
  // Adds a group to a repository, after the groups it has, under `name` without the white space at its ends. An empty name is refused. The daemon answers with `done`.
  | { type: "addGroup"; requestId: number; repoId: number; name: string }
  // Sets a work item's pin, its mute, its group, or several of them: a field that is absent is left as it is. `groupId` is the id of a group of the work item's repository, or null, which takes the work item out of its group. A group of another repository, or one no repository holds, is refused, and nothing of the message is then set. `accountId` is the id of an account the daemon keeps, `SYSTEM_DEFAULT_ID` among them, or null, which leaves the work item's sessions to its repository's account; an id the daemon keeps no account under is refused in the same way. The daemon answers with `done`.
  | { type: "setWorkItem"; requestId: number; id: number; pinned?: boolean; muted?: boolean; groupId?: number | null; accountId?: number | null }
  // Reverses a decision made for a work item in place of asking, with the person's message, which is written into the decision's block of the work item's record without the white space at its ends. `decisionId` is the block's id. The decision stays listed, as `reversed`, with the message. An empty message is refused, and so are an id the record holds no decision of, a decision that does not stand `decided` and a work item whose worktree holds no directory of its own: no file is then changed. It is refused too, before anything is written, where the work item has no branch yet, where the worktree is not on the work item's branch or a rebase, a merge, a cherry-pick, a revert or a `git am` is under way in it, with an `error` that says which, since a word written in the middle of a rebase is lost where the rebase is aborted. The daemon answers with `done`, before the `inbox` that carries the change. It then commits the record on the work item's branch in its worktree, with no other file but the work item's `routing.md` where HEAD holds one and the worktree's differs from it, as after a route the person chose in the batch, where no pane of the work item says it is working, no headless session of it is working and its chain is not running. Otherwise the word waits, and the daemon commits it once that has ended, unless a commit made meanwhile carried it. Where the commit fails, as where the worktree left the work item's branch or one of those operations began in it after the write, the file stands written and the daemon tries again. Either way the work item's `wordOwed` says what the commit waits for. A commit that fails changes no answer.
  | { type: "reverseDecision"; requestId: number; workItemId: number; decisionId: number; message: string }
  // Answers the questions a work item is parked with, which ends the park: one answer for each open question of the work item's record that parks it, named by the block's id, an option's label or the person's own words, written into the question's block without the white space at its ends. Refused, with no file changed, where the record holds no open question that parks it, where such a question has no answer in the message, where the message answers an id that is no such question, a question of the batch among them, or one question twice, for an empty answer, for a work item whose worktree holds no directory of its own, and, as a `reverseDecision` is, where the work item has no branch yet, where the worktree is not on the work item's branch or a rebase, a merge, a cherry-pick, a revert or a `git am` is under way in it. The answered blocks stay in the record. The daemon answers with `done`, before the `inbox` that carries the change. It then commits the record as it commits a reversal's, and a word that waits or whose commit failed is committed later as a reversal's is. A commit that fails changes no answer.
  | { type: "answerQuestions"; requestId: number; workItemId: number; answers: { questionId: number; answer: string }[] }
  // Answers the batch of a request at once (`shared/batch.ts#requestBatch`): one answer for each open question of the batch of every work item of the request, each named by its work item and its block's id, an option's label or the person's own words, written into the question's block without the white space at its ends, and for a question that sets the route, one of its options' labels. The daemon reads every work item's record and checks every answer before it writes any, and refuses with no file changed: a request that is not ready, an answer to a question that is no open question of the batch of a work item of the request, a question answered twice, an open question of the batch left without an answer, an empty answer, an answer to a question that sets the route or a stage's model that names none of its options, an answer to the question that sets the route of a work item whose change of the route in its view no commit holds yet, and, for any work item of the request, each refusal an `answerQuestions` makes for its worktree. It then writes each work item's answers, and where a question that sets the route was answered with a route, the route into the work item's `routing.md` (`chain.ts#rerouted`) unless the routing holds that route already and leaves it to nobody, and where a question that sets a stage's model was answered, the routing's `Models` row, with the stage on the answer's model where it differs from the one the stage runs on without a row and left out where it is that one. The daemon answers with `done`, before the `inbox` that carries the change, and commits each work item's record, with its `routing.md` where the answer rewrote it, as it commits an answer to a park. It then starts, with no other message, the chain of each work item of the request that rests on the request's hold (`Chain.waits`) or is `parked` with no open question left in its record, a start refused as any start is leaving that chain `stopped` with why (`daemon-chain-start.ts#ChainStartSubject.startRequest`).
  | { type: "answerBatch"; requestId: number; request: number; answers: { workItemId: number; questionId: number; answer: string }[] }
  // Changes a work item's route from its view: `route` is the person's choice, as the "New work item" form gives one, and `grounds` why it changes, written into the work item's `routing.md` without the white space at its ends and on one line. Refused, with nothing stored and no file changed: a route that does not read, grounds that are empty, an archived work item, one with no branch yet, one whose repository is not on the Owl Chain, one whose pull request merged, the direct route where a directory of the work item's records names its branch, two directories of its records that name its branch, a work item whose record holds an open question of the batch that sets the route, which the person answers in the batch, a `routing.md` that cannot take the change, with why, a choice the routing or, with no directory, the stored route holds already, and a merge into a base Owlery does not merge into, read from the work item's stored base. The daemon stores the choice as the work item's route, which the merge reads as the person's, and answers with `done`, before the `inbox` that carries the change. Where nothing runs in the worktree, it then commits the work item's `routing.md` alone with the change written over it, with the subject `chore: record the person's change of the work item's route`, or, where no directory names the branch and the route makes records, declares the directory with the new route; the direct route with no directory writes nothing. Otherwise the change stays stored and `routeOwed` says what it waits for: the work item's chain commits it at the top of its next turn, before it reads the head, and where a session of the work item works, a pane of it runs a stage or the worktree's broad gate stands, the daemon commits it once that has ended. A commit that fails leaves `routing.md` as it stood before the write, and the daemon tries again, and a second directory that names the branch by then fails the try before anything is written. Where the daemon read the work item's pull request as merged before the try, it commits nothing and drops the change; a merge it reads while the try's commit runs leaves that commit standing. After a commit made outside the chain's run, a chain of the work item that rests `rested` at the end of its route (`Chain.atEnd`) starts again, unless its pull request merged, and a chain that rests anywhere else rests on.
  | { type: "changeRoute"; requestId: number; workItemId: number; route: RouteChoice; grounds: string }
  // Marks a step left for the person on a work item as taken: `stepId` is the block's id, and its state becomes `taken` in the work item's record. Refused, with no file changed, where the record holds no step of that id, with "No step <id> stands in the work item's record.", where the step is taken already, with "Step <id> is taken already.", for a work item whose worktree holds no directory of its own, and, as a `reverseDecision` is, where the work item has no branch yet, where the worktree is not on the work item's branch or a rebase, a merge, a cherry-pick, a revert or a `git am` is under way in it. The daemon answers with `done`, before the `inbox` that carries the change. It then commits the record as it commits a reversal's, and a mark that waits or whose commit failed is committed later as a reversal's is.
  | { type: "markStepTaken"; requestId: number; workItemId: number; stepId: number }
  // Asks what renaming the work item's branch after the name `title` would give, or for a work item with no branch yet, what branch the rename would make. The daemon renames nothing and makes nothing, and answers with a `renamePlan`.
  | { type: "planRename"; requestId: number; id: number; title: string }
  // Gives the work item the name `title`, without the white space at its ends, and where `branch` is true renames its branch to the one a `renamePlan` names, or, for a work item with no branch yet, makes that branch at the commit its worktree's `HEAD` stands at, committed or not, puts the worktree on it, and keeps it as a branch Owlery made. An empty name is refused, and so are a rename of the branch that a plan would answer with `blocked` and a rename of the branch while the work item's chain is running: nothing is then changed, the name neither. The worktree's folder keeps its name. Where the `routing.md` of one directory of the worktree's records names the branch, the daemon writes the new name into that file's `Branch` row and commits the file alone, as it commits a person's word, so the work item's records are still found by its branch. The daemon answers with `done`.
  | { type: "renameWorkItem"; requestId: number; id: number; title: string; branch: boolean }
  // Archives a work item: it leaves `workItems` for `archived`, and nothing on disk is changed, its worktree's folder and its branch neither. `running` names the running sessions the person was told of. Where a session of the work item runs that the message does not name, the daemon refuses and ends none. Otherwise it ends the sessions named, waits for the panes' processes to exit, as long as it waits at a removal, and archives the work item whether or not each has exited by then. A pane it ended stays listed, as an exited one, and a headless session it stopped as a failed one. The daemon reads git for no archived work item, and starts no pane and no headless session in one. It answers with `done`, and an archive of a work item that is archived changes nothing.
  | { type: "archiveWorkItem"; requestId: number; id: number; running: Running }
  // Restores an archived work item: it stands in `workItems` again, with the panes and the headless sessions the daemon still lists for it, and the daemon reads its branch at once. The daemon answers with `done`, and a restore of a work item that is not archived changes nothing.
  | { type: "restoreWorkItem"; requestId: number; id: number }
  // Asks what deleting the work item would remove. The daemon removes nothing, and answers with a `workItemLoss`.
  | { type: "readLoss"; requestId: number; id: number }
  // Deletes a work item, archived or not: the daemon removes its worktree with `git worktree remove` and, where Owlery made the work item's branch, that local branch with `git branch -D`, and takes it, its panes and its headless sessions off the lists. It removes no file by itself, pushes nothing, and names no ref of a remote to git. `stamp` is the stamp of the loss the person read, `force` whether they chose to force the delete, and `running` the running sessions they were told of. The daemon reads the loss again and refuses where its stamp is another, where the loss is `blocked`, and where work would be lost and `force` is not true. It then ends the sessions named, as a removal does, and refuses where a session runs that the message does not name or a pane's process has not exited within its wait. It reads the loss once more and refuses in the same ways, so nothing that arrived while the sessions ended is removed unread. Git removes the worktree with `--force` only where `force` is true. Where a step fails, the steps after it do not run and the work item stays listed. Where the loss is `unreachable`, the work item leaves the lists and nothing on disk is removed. While a delete is under way the daemon starts no pane and no headless session in the work item and archives it at no request, and it refuses a delete while an archive of the work item is ending its sessions. The daemon answers with `done`.
  | { type: "deleteWorkItem"; requestId: number; id: number; stamp: string; force: boolean; running: Running }
  // Asks for the session's kept output as a `replay`, and for its output after that.
  | { type: "attach"; id: number }
  // Ends this client's receiving of the session's output until it attaches again. The session and its process are untouched, and the daemon answers nothing.
  | { type: "detach"; id: number }
  // Has the daemon forget the session's kept output, after a person cleared or reset the pane's terminal. Without `keepModes`, which a reset sends, the next `replay` holds only what the session prints afterwards. With it, which a clear sends, the daemon first reads the kept output for the private modes the session's program set or reset (`ESC [ ? Pm h` and `ESC [ ? Pm l`), and the next `replay` opens with one sequence for each mode's last state, before what the session prints afterwards. Where the kept output stopped inside an escape alone or with its intermediate characters, a CSI sequence that holds only parameter characters followed only by intermediate characters, or an OSC string with no end, that unfinished sequence follows the modes, so what the session prints next completes it. The daemon keeps no other unfinished sequence. The daemon answers nothing, and does nothing for an id it does not list.
  | { type: "forget"; id: number; keepModes?: true }
  // Ends the session's process if it is alive, and takes the session off the lists.
  | { type: "close"; id: number }
  // Sets the name and the colour of a pane's tab, or one of them: a field that is absent is left as it is. The name is kept without the white space at its ends, and an empty one, or null, takes the name off, so the tab is named by its kind again. A colour is one of `TAB_COLOURS`, or null, which takes the colour off. The daemon refuses, with an `error` and setting nothing of the message, an id it lists no pane under, a sign-in pane, which has no tab, a name longer than `PANE_NAME_CHARS` once trimmed, and a colour that is neither null nor one of `TAB_COLOURS`. Otherwise it answers with `done`, before the `inbox` that carries the change. Both last as long as the pane, through a change of its account and the end of its process.
  | { type: "setPane"; requestId: number; id: number; name?: string | null; colour?: TabColour | null }
  // Runs the setup of a work item's worktree again, as its repository's two files name it now, in a pane of the size given. The daemon refuses it with an `error`, and changes nothing, for a work item it does not list, an archived one, one being deleted, one whose setup still runs, and one whose repository holds neither file now. Otherwise it takes the earlier setup pane off the lists, copies the included paths that do not stand in the worktree, starts a new setup pane where a command stands and it is `setupCommand`, whole, the command the client showed the person, records the new setup in place of the old, and answers with `started` and the new pane, whose output the client receives, or with `done` where no pane started. Where the file holds another command than `setupCommand`, or one where it is null or absent, or none where it is a command, no command runs, and the setup records the command the file holds and a sentence that says it did not run, so the client shows that command before the next run.
  | { type: "runSetup"; requestId: number; workItemId: number; cols: number; rows: number; setupCommand?: string | null }
  // Ends the broad gate's command that runs for the work item: the daemon signals the command's process group to end and kills it where it has not exited two seconds later, the gate's stage is `failed`, nothing is committed, and the chain is `stopped`. A gate that waits for its turn on the machine has its ask ended and no command starts, and its stage fails and its chain stops the same way. The daemon answers with `done`, and with an `error` where no broad gate of the work item runs or waits.
  | { type: "stopGate"; requestId: number; workItemId: number }
  // Asks for what the work item's newest broad gate printed, of a run that ended. The daemon answers with a `gateOutput`, and with an `error` for an id it lists no work item under and for a work item with no kept output: one no broad gate ran for, one whose newest gate still runs or was running when its daemon ended, and one whose newest gate's command printed nothing.
  | { type: "readGateOutput"; requestId: number; workItemId: number }
  // Stops a headless session that is working: its run is stopped, and it is `failed`, with `stopped` set to `request`. A session that is not working is left as it is. The daemon answers with `done`, and with an `error` for an id it does not list.
  | { type: "stopHeadless"; requestId: number; id: number }
  // Asks for the cost ledger of one work item, archived or not: the entries of the stages that ended in it since its `createdAt`. The daemon answers with a `ledger`, and with an `error` for an id it lists no work item under, as a deleted work item's.
  | { type: "readLedger"; requestId: number; workItemId: number }
  // Asks for what the committed records of one work item, archived or not, say for its inspection sheet, read at its branch's head commit, and at its worktree's `HEAD` for a work item with no branch yet. The daemon answers with a `backRecords`, with the empty value for a work item whose worktree holds no directory of its own or two, a work item with no branch among them, and with an `error` for an id it lists no work item under and for a branch whose head it cannot read.
  | { type: "readBackRecords"; requestId: number; workItemId: number }
  // Asks for the text of one record a stage left, by its path from the work item's directory, as `BackRecords.left` names it, read at the commit a `readBackRecords` reads at. The daemon answers with a `recordFile`, and with an `error` whose sentence says why for an id it lists no work item under, a path outside the directory or with a `..` part, a work item whose worktree holds no directory of its own, a head it cannot read and a path the head holds no file at. A daemon of an earlier build answers with an `error` whose `unknown` is true.
  | { type: "readRecordFile"; requestId: number; workItemId: number; path: string }
  // Says that a person looked at what the client shows, now. The daemon records the look and answers nothing.
  | { type: "looked" }
  // Sets the daemon's choice of when to keep its machine awake. It has no answer of its own: the `keepAwake` message that follows a change is the answer. The daemon ignores a value that is none of the three, and a daemon that can hold nothing ignores them all.
  | { type: "setKeepAwake"; choice: KeepAwakeChoice }
  // Sets the person's default model of one stage, or clears it at null, so the stage runs on its workflow's model again. The daemon refuses with a sentence, and changes nothing, a stage that is none of `ROLE_STAGES` and a model that is none of `MODEL_CHOICES` (src/shared/stage-models.ts). It answers with `done`, before the `stageModels` that carries the change.
  | { type: "setStageModel"; requestId: number; stage: StageName; model: ModelChoice | null }
  // Sets the caps a person sets on the machine: a field that is absent is left as it is, and null has the cap follow its proposal again. The daemon refuses with a sentence, and changes nothing, a value that is no whole number, one under 1, a cap on panes over 16, a limit on heavy commands over the machine's cores where it read them and a scrollback outside 1,000 to 50,000 lines, and every message where it keeps no cap. It answers with `done`, before the `machine` that carries a change.
  | { type: "setCaps"; requestId: number; agents?: number | null; worktrees?: number | null; panes?: number | null; heavyCommands?: number | null; scrollback?: number | null }
  // Has the daemon read the load and the free disk again, and send this client a `machine`. A daemon that keeps no cap answers nothing.
  | { type: "readMachine" }
  // Has the daemon read again what a client's hello has it read from outside, from the one list in its code that both read (`Daemon#readOutside` of src/daemon/daemon.ts), git and the open pull requests it watches among them. A read of git under way when the message arrives began before it, so the daemon waits for its end and reads git again. The daemon answers the client that asked alone, with an `inbox` that holds the four lists whole, whether or not anything changed, and then a `done`, once git has been read and its reads of the pull requests have ended or `listsWaitMs` of its options has passed, 5 seconds where none is given. A pull request read after that reaches every client in the watch's own `inbox`. Where a read throws, the daemon answers with an `error` whose sentence says why, and sends no `inbox`. A daemon of an earlier build answers nothing.
  | { type: "readLists"; requestId: number }
  // Asks what each heavy command of each repository took, from the daemon's runs' file. The daemon answers the client that asked alone, with a `heavyRuns`, and a daemon given no reader of the machine answers none.
  | { type: "readHeavyRuns" }
  | { type: "input"; id: number; data: string }
  | { type: "resize"; id: number; cols: number; rows: number };

export type ServerMessage =
  // `repositories` holds every repository the daemon keeps, the hidden among them, in the order they were added. `workItems` holds the work items that are not archived, and `archived` the archived ones. `lastLook` is the look as it stood when the client said hello, or null where no client ever sent `looked`. A daemon of a build before the repositories sends neither `repositories` nor `archived`. A daemon that can hold nothing, and a daemon of an earlier build, send no `keepAwake`, and a client reads its absence as a daemon that offers no such choice. `agentNotice` is what the adapter last said a person should know of its agent, such as that the installed one is older than the oldest version checked, as a sentence the window shows as it is, or null where it said nothing or has not answered yet. A daemon of an earlier build sends none, and a client reads its absence as null. `storeNotice` says, as a sentence the window shows as it is, that the daemon could not read its `repositories.json` at its start, and where it kept the file aside or that it could not move it; it stands unchanged while the daemon runs. A daemon that read its file or found none, and a daemon of an earlier build, send none, and a client reads its absence as nothing to say. `accounts` holds every account the daemon keeps, System default first and then the others in the order they were added, and `defaultAccountId` names the default one. A daemon of an earlier build sends neither, and a client reads their absence as a daemon that keeps no accounts. `refreshesUsage` is whether the role adapter refreshes an account's usage (`refreshUsage`), and a client reads its absence as no. `machine` is what the daemon read of the machine and the caps it keeps there. A daemon given no reader of the machine, and a daemon of an earlier build, send none, and a client reads its absence as a daemon that keeps no cap. `stageModels` holds each stage with the person's default model of it and the model its workflow names (src/shared/stage-models.ts). A daemon of an earlier build sends none, and a client reads its absence as a daemon that keeps no default model. `answersUnknown` says that the daemon answers a request whose type it does not know with an `error` that carries `unknown`. A daemon of an earlier build sends none, and a client reads its absence as a daemon that leaves such a request unanswered.
  | { type: "ready"; sessions: SessionInfo[]; repositories: Repository[]; workItems: WorkItem[]; archived: WorkItem[]; paneKinds: PaneKindInfo[]; headless: HeadlessInfo[]; lastLook: Look | null; keepAwake?: KeepAwake; agentNotice: string | null; storeNotice?: string; accounts?: Account[]; defaultAccountId?: number; refreshesUsage?: boolean; machine?: Machine; stageModels?: StageModels; answersUnknown?: true }
  // The whole of the four lists, sent to every client whenever one of them changes, and to the client that sent a `readLists` alone, as its answer, before that request's `done`.
  | { type: "inbox"; sessions: SessionInfo[]; repositories: Repository[]; workItems: WorkItem[]; archived: WorkItem[] }
  | { type: "started"; requestId: number; session: SessionInfo }
  // Answers a creation and carries the pane the creation named, whose output the creating client receives. The setup pane, where the repository names a command, is listed in the inbox and named by `workItem.setup`, and the creating client receives its output too.
  | { type: "workItemCreated"; requestId: number; workItem: WorkItem; session: SessionInfo }
  // Answers a `planWorkItem`: the folder a creation would get, the branch the daemon would make for the work item if its first commit or a rename made one now, which the creation itself does not make, and the branches a work item of the repository can start from. `held` names each local branch a worktree of the repository has checked out, the main checkout among them, with that worktree's folder: a creation that names one as its `branch` is refused. A daemon of an earlier build sends no `held`, and cuts the plan's `branch` at the creation: a client reads its absence as that. `localBases` holds the branch the checkout stands on first, then the other local branches, the newest commit first, without a local branch that names another ref, such as an alias `main` of `master`. `remoteBases` holds the remotes' branches, such as `origin/main`, the newest commit first. `defaultBase` is the one of them a creation without a `base` starts from, or null where the repository has none. `setupCommand` is the command the main checkout's `.worktreesetup` holds, whole, or null where it names none, and `includes` whether its `.worktreeinclude` stands. A daemon of an earlier build sends neither, and a client reads their absence as null and false. `disk` is what the form warns from, read as the plan is asked; a daemon given no reader of the machine, one whose reading holds no disk, and one of an earlier build send none. `owl` says whether the main checkout is on the owl chain, so the form offers a route. `defaultBranch` is the repository's default branch as the clone holds it, without a remote's name (`worktrees.ts#WorktreePlan`), or null where it holds none. `personMerges` is the patterns of the branches the person merges that the settings of the folder's repository hold, and `PERSON_MERGES_DEFAULT` where the daemon keeps no such repository or its settings hold none; the form offers a merge only into a base that matches none of them (`mergesInto`). A daemon of an earlier build sends none of the three, and a client reads their absence as false, null and `PERSON_MERGES_DEFAULT`.
  | { type: "workItemPlan"; requestId: number; branch: string; worktree: string; held?: { branch: string; folder: string }[]; localBases: string[]; remoteBases: string[]; defaultBase: string | null; setupCommand: string | null; includes: boolean; disk?: PlanDisk; owl?: boolean; defaultBranch?: string | null; personMerges?: string[] }
  // Answers a `fetchBase` with what the fetch gave.
  | ({ type: "baseFetched"; requestId: number } & BaseFetch)
  // Answers a `listIssues`: the open issues, the newest first, and apart from them the open issues assigned to the person the person's `gh` is logged in as, which the form lists first. `cut` says that the newest hold as many issues as the daemon asks for, so the repository may hold more. A daemon of an earlier build answers a `listIssues` with nothing, or with an `error` that carries `unknown`.
  | { type: "issues"; requestId: number; issues: ListedIssue[]; assigned: ListedIssue[]; cut: boolean }
  // Answers a `readIssue` with the issue and its state.
  | { type: "issue"; requestId: number; issue: ListedIssue & { state: "open" | "closed" } }
  // Answers a `searchIssues` with the words it answers, as the request gave them, and the issues the search found. `cut` says that they are as many as the daemon asks for, so the search may find more. A daemon of an earlier build answers a `searchIssues` with nothing, or with an `error` that carries `unknown`.
  | { type: "foundIssues"; requestId: number; words: string; issues: ListedIssue[]; cut: boolean }
  // Answers a `planRename`. `branch` is the branch a rename would give the work item, `owlery/<slug of the name>` with -2, -3 and so on while another local branch bears the name, or null where the name leaves no slug. `blocked` is why the branch cannot be renamed, as a sentence the window shows as it is, or null where it can: it can where Owlery made the branch, the branch exists, has another name than `branch` and no upstream, and no remote of the clone holds a branch of its name. For a work item with no branch yet, `branch` is the one the rename would make, named after the worktree's folder where the name leaves no slug, and `blocked` says why none can be made now: a rebase, a merge, a cherry-pick, a revert or a `git am` is under way in the worktree, or the worktree's `HEAD` names a branch, which the work item takes up at the daemon's next read.
  | { type: "renamePlan"; requestId: number; branch: string | null; blocked: string | null }
  // Answers a `readLoss` with what a delete of the work item `id` would remove.
  | { type: "workItemLoss"; requestId: number; id: number; loss: WorkItemLoss }
  // Answers a `readLedger`: the work item's entries in the order their stages ended, and how many lines of the ledger's file the daemon could not read as an entry, of any work item. A daemon of an earlier build answers a `readLedger` with nothing.
  | { type: "ledger"; requestId: number; workItemId: number; entries: LedgerEntry[]; unread: number }
  // Answers a `readBackRecords`. A daemon of an earlier build answers a `readBackRecords` with nothing.
  | { type: "backRecords"; requestId: number; workItemId: number; records: BackRecords }
  // Answers a `readRecordFile`: the record's text from its start, as many characters of it as the gate's output keeps at most (`GATE_OUTPUT_CHARS` of `src/daemon/gate.ts`), and whether the record is longer, so the text ends before the record does. The daemon keeps none of it.
  | { type: "recordFile"; requestId: number; workItemId: number; path: string; text: string; cut: boolean }
  // Answers a `readGateOutput`: the last characters of what the command of the work item's newest broad gate printed on its two streams, in the order they arrived, as many as the daemon keeps at most (`GATE_OUTPUT_CHARS` of `src/daemon/gate.ts`). `cut` says that the text is as long as that bound, so the command printed that many characters or more and the text may open after the output's start. The daemon keeps the text in its run folder, so a daemon started later answers the same. A daemon of an earlier build answers a `readGateOutput` with nothing.
  | { type: "gateOutput"; requestId: number; workItemId: number; text: string; cut: boolean }
  // Answers a `planRecords` with what a setup of the repository `id` would do.
  | { type: "recordsPlan"; requestId: number; id: number; plan: RecordsPlan }
  // One headless session whole, sent to every client whenever it changes.
  | { type: "headless"; headless: HeadlessInfo }
  // A headless session that ended left the daemon's list, which keeps the sessions that ended last and every one still working. Sent to every client.
  | { type: "headlessDropped"; id: number }
  // The accounts and the default one, as `ready` carries them, sent to every client whenever either changes.
  | { type: "accounts"; accounts: Account[]; defaultAccountId: number; refreshesUsage?: boolean }
  // The choice and whether the hold stands, sent to every client whenever either changes.
  | { type: "keepAwake"; keepAwake: KeepAwake }
  // The stages and their default models, as `ready` carries them, sent to every client whenever a person's default changes.
  | { type: "stageModels"; stageModels: StageModels }
  // The machine and its caps, as `ready` carries them, sent to every client whenever a cap, the count of agents or the queue of heavy commands changes, and to the client that sent a `readMachine`.
  | { type: "machine"; machine: Machine }
  // What each heavy command of each repository took, one row for each, in the order the runs' file first names them, sent to the client that sent a `readHeavyRuns`.
  | { type: "heavyRuns"; runs: HeavyRan[] }
  // The adapter's notice of its agent, sent to every client whenever it changes: the sentence, or null once there is nothing to say.
  | { type: "agentNotice"; notice: string | null }
  // How an add without a folder ended, sent once to the client that asked, after the `accounts` that carries the account where one came of it: `id` is its sign-in pane, `accountId` the account that now stands, or null where none does, and `says` a sentence a window shows as it is where no account named from a login came of it, and null otherwise.
  | { type: "addEnded"; id: number; accountId: number | null; says: string | null }
  // Answers a request that was carried out and has no other answer, before the `inbox` that carries what it changed. A `readLists`'s `done` follows the `inbox` that answers it.
  | { type: "done"; requestId: number }
  // Answers a request that failed; nothing was created or started. `unknown` is set where the daemon does not know the request's type, and `message` then names the type.
  | { type: "error"; requestId: number; message: string; unknown?: true }
  | { type: "output"; id: number; data: string }
  | { type: "replay"; id: number; data: string }
  // The session's process ended. The session's output already ends with the line that says so, which the daemon wrote.
  | { type: "exit"; id: number; exitCode: number }
  | { type: "agent"; id: number; event: AgentEvent; tool: string | null; at: number };

/** The close code a client receives when it did not present the daemon's token first. */
export const UNAUTHORIZED = 4001;
