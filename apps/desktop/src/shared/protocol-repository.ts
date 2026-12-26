// A repository the daemon keeps, as its clients read it: its groups, the
// place of its work records with the plan of a setup there, and the fetch
// of a base its work items start from.
import type { DraftRelease, FailedTag, PublishedDraft } from "./protocol-github";

/** A group of a repository's work items, which the sidebar lists under the group's name. It belongs to one repository, and its id is no other group's. */
export interface Group {
  id: number;
  name: string;
}

/** The first line of the `README.md` Owlery writes into a records root, in its setup and in the move from the earlier form. It is no reader's list: what tells a root is `ROOT_MARKERS`. */
export const MARKER = "# What AICD keeps in agentory/";
/** The first lines of a root's `README.md` that tell a records root, each spelt as its own literal and apart from `MARKER`, so a change of the line written changes no line read. The pull request check reads the same two lines (`pr-check/lib/optin.py`, `MARKERS`). */
export const ROOT_MARKERS: readonly string[] = ["# What IADD keeps in agentory/", "# What AICD keeps in agentory/"];
/** The one name a records root takes. A repository that keeps an `agentory/` of its own has no place for the records. */
export const ROOT = "agentory";

/** What a records root's `config.json` says under `Accepted inspectors`, the inspector modules the repository accepts: no key, so every module is accepted; the names in the list's order, each once, an empty list accepting none; or the sentence of a list that does not read, which names the file, the key and why. */
export type AcceptedInspectors = { is: "unset" } | { is: "listed"; names: string[] } | { is: "unread"; says: string };

/** What a repository's `config.json` says under `Hotfix prefix`, as the window shows it (`daemon/hotfix-prefix.ts#hotfixPrefix`): no key, so the default prefix; the prefix it writes; null, so none; or the sentence of a value that does not read. */
export type HotfixShown = { is: "unset"; prefix: string } | { is: "set"; prefix: string } | { is: "none" } | { is: "unread"; says: string };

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
  /** What the root's `config.json` says of the inspector modules the repository accepts, as the working tree holds it, or null where no root stands. A daemon of an earlier build sends none, and a client then shows nothing of the list. */
  inspectors?: AcceptedInspectors | null;
  /** What the root's `config.json` of the main checkout says under `Hotfix prefix` (H3 of #64), or null where the folder holds no records root. A daemon of an earlier build sends no such field, and the dialog then says nothing of it. */
  hotfix?: HotfixShown | null;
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
  /** The move of the workflow's pin that the plan makes, from the version the commit's workflow names to the daemon's, or null where the plan moves nothing: the plan's one written file, or the workflow a setup that creates a root writes over the committed one, with whether the check of the version `from` reads `Accepted inspectors` (`readsList`), whether it reads `Hotfix prefix` (`readsPrefix`), whether it reads the AICD spellings of a trailer and of a block (`readsAicd`) and whether it takes the first line `agentory/README.md` holds once the plan's commit lands as a records root's (`readsRoot`), each of which a daemon of an earlier build sends none of, and a client then reads as unknown. A daemon of an earlier build sends no move. */
  move?: { from: string; to: string; readsList?: boolean; readsPrefix?: boolean; readsAicd?: boolean; readsRoot?: boolean } | null;
  /** The move of the records from a root in the earlier form, which the plan's commit makes in place of a setup: the root it moves, each file it moves by its path and the path it moves to, with whether its text is rewritten, and each file it removes. `files` then holds what the commit writes whole, Owlery's workflow for the daemon's version where the commit holds none. Null, or absent from a daemon of an earlier build, where the plan is a setup or a move of the check. */
  migration?: { from: string; moves: { from: string; to: string; rewritten: boolean }[]; removes: string[] } | null;
  /** Where the plan moves the pin: each work item of the repository whose records at its branch's head the daemon's readers refuse, with the reader's sentence; each one whose branch's head the daemon holds no reading of, with the sentence that its records were not read yet; and each one whose worktree's folder is gone or whose records could not be read there for another reason, with the sentence that says why. Empty where each one was read and none is refused, and where the plan moves nothing. It is no part of the stamp. */
  unread?: { id: number; title: string; why: string }[];
  /** A text that differs wherever the commit the checkout stands at, the branch or a file above differs. A setup carries the stamp of the plan the person read. */
  stamp: string;
}

/** Where a repository's ready worktree stands: `waiting` until the keeper's step or the machine's turn comes, `setting up` while the copy or the command runs, `ready` once the setup succeeded, `failed` once it failed or ran past its bound, and `held` where a limit, a change of the command, a command the person has not approved, a setup that names nothing any more or a main checkout that could not be read keeps none. */
export type ReadyState = "waiting" | "setting up" | "ready" | "failed" | "held";

/** The worktree a repository keeps ready, as the daemon's keeper of ready worktrees holds it (`daemon/ready-worktree.ts`). */
export interface ReadyWorktree {
  /** The command kept with the person's switch, whole, or null where there is none: the one the window showed when the person turned keeping on, and once they save or clear a command of their own, the one a new worktree runs as of that save. */
  command: string | null;
  state: ReadyState;
  /** The ready worktree's commit, where one stands. */
  commit: string | null;
  /** The sentence of a failure or a hold, which the window shows as it is, and null otherwise. */
  why: string | null;
  /** When the state began, on the daemon's clock, in milliseconds. */
  since: number;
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
  /** The base a person chose for the repository's new work items, named as `protocol-work-item.ts#WorkItem.baseBranch` names one, or null for the repository's default base. */
  defaultBase: string | null;
  /** True where the sidebar does not list the repository. Its work items are listed as any others are. */
  hidden: boolean;
  /** In the order they were made. */
  groups: Group[];
  /** What the main checkout holds of the records place. A daemon of an earlier build sends none, and a client reads its absence as a repository it offers no setup for. */
  records: RecordsPlace;
  /** Which chain the repository's Claude Code panes run. A daemon of an earlier build sends none. */
  chain: RepositoryChain;
  /** The patterns of the branches the person merges, in a GitHub ruleset's syntax (`protocol-route.ts#matchesBranch`), into which Owlery merges no work item's pull request (`protocol-route.ts#mergesInto`), nor into the repository's default branch whatever they hold, and only a release's pull request and its settle's where the person gave Owlery the release's merge, or null where the person set none: `protocol-route.ts#PERSON_MERGES_DEFAULT`, the repository's default branch alone, then stands. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  personMerges?: string[] | null;
  /** Whether the daemon starts the settle of the repository's releases once their work has merged, which the person turns on with "Settle a release once its work has merged" in the repository's settings (H1 of #239). A daemon of this build sends it true or false. A daemon of an earlier build sends no such field, and a client reads its absence as a daemon that starts no settle, and offers no such setting. */
  settlesReleases?: boolean;
  /** The id of the account set on the repository, or null where none is set there and where the daemon does not keep the one that is. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  accountId?: number | null;
  /** How many pull requests a person's press opened or tied under the hotfix exception in the repository, as the daemon's store keeps them (H6 of #64). The daemon sends none where the store keeps none, and neither does a daemon of an earlier build: a client reads its absence as 0. */
  hotfixPullRequests?: number;
  /** How many pull requests a person's press of "Merge" merged under the hotfix exception in the repository, as the daemon's store keeps them (H5 of #67), apart from those opened. The daemon sends none where the store keeps none, and neither does a daemon of an earlier build: a client reads its absence as 0. */
  hotfixMerges?: number;
  /** The draft releases the repository's last read of GitHub that succeeded gave (H1 of #811), the newest first by `createdAt`: `[]` where that read showed none or the person cannot push to the repository, which GitHub shows no draft. The daemon sends none until it holds a read that succeeded, and neither does a daemon of an earlier build or one the switch is off for: a client reads its absence as no draft. */
  drafts?: DraftRelease[];
  /** The daemon's clock in milliseconds at the end of the read `drafts` came from. It is sent with `drafts`. */
  draftsReadAt?: number;
  /** One sentence of why the latest read of the repository's drafts failed. It is sent only where that read failed, and a client reads its absence as a read that did not fail. */
  draftsFailure?: string;
  /** Each release of the repository that a read of its drafts that succeeded held as a draft and the next read that succeeded read as published, since the daemon started (H5 of #1259), the newest first. The daemon sends none until it holds one, and neither does a daemon of an earlier build or one the switch is off for: a client reads its absence as none. */
  published?: PublishedDraft[];
  /** The tags whose run at their push failed and that no release names, as the repository's last read of the runs at its tags that succeeded found them (H1 of #1260), the newest first by the date of the tag's commit: `[]` where that read found none. The daemon reads them only for a repository whose person can push to it, and sends none until it holds such a read, and neither does a daemon of an earlier build or one the switch is off for: a client reads its absence as no failed tag. */
  failedTags?: FailedTag[];
  /** The daemon's clock in milliseconds at the end of the read `failedTags` came from. It is sent with `failedTags`. */
  failedTagsReadAt?: number;
  /** One sentence of why the latest read of the runs at the repository's tags failed. It is sent only where that read failed, and a client reads its absence as a read that did not fail. */
  failedTagsFailure?: string;
  /** The worktree the repository keeps ready, or null where the person has not turned keeping on. A daemon of an earlier build sends no such field, and a window then shows no switch. */
  readyWorktree?: ReadyWorktree | null;
  /** The whole text of the repository's setup command the person approved, the one command of `.worktreesetup` the daemon runs in the repository's worktrees, and runs in none while the person set a command of their own (`setupOwn`), or null where they approved none. The file may hold another text now, and that one does not run. A daemon of an earlier build sends no such field, and asks for no approval. */
  setupApproved?: string | null;
  /** The setup the person set for the repository: `command`, whole, which runs in new worktrees in place of the repository's and needs no approval, and `patterns`, in the syntax of `.gitignore`, a pattern a line, which add to what those of `.worktreeinclude` give a new worktree, or, with `!` in front, keep a path out of it, each null where they set none. The daemon keeps it and writes it nowhere in the repository. A daemon of an earlier build sends no such field, and a window then offers no setup of the person's own. */
  setupOwn?: { command: string | null; patterns: string | null };
  /** Each case that the broad gates of two branches or more failed on this machine, as the daemon last read the suite's kept records of the repository's clone (H2 of #1587, `daemon/failing-cases.ts`), the newest failure first: `[]` where none stands. The daemon sends none until it has read the repository's records once, and neither does a daemon of an earlier build or one the switch is off for: a client reads its absence as no case. */
  failingCases?: FailingCase[];
}

/**
 * A case that the broad gates of two branches or more failed on this
 * machine (H2 of #1587). `file` is the test file's path from the
 * repository's top, and `name` the case's full name, or null for a failure
 * of the file outside every case. `branches` holds each branch once, with
 * the commit and the start, in milliseconds since the epoch, of its newest
 * failed gate run of the case, the newest first. `message` is the first line
 * of the first message of the newest such run's failure of the case, with
 * the daemon's home folder written `~`, or null where that failure holds no
 * message.
 */
export interface FailingCase {
  file: string;
  name: string | null;
  branches: { branch: string; head: string | null; startedAt: number }[];
  message: string | null;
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
