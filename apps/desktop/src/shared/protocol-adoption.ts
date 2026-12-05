// What the daemon answers about a repository's shared workflows and inspector
// modules: what a source repository holds at the commit its `HEAD` names,
// the repository's own files with the address another person adopts them
// by, its copies with each one's state against its source, and the plan of
// the commit that adopts or updates a copy (docs/iadd.md, *Where a workflow
// is stored, and how one is shared*); and what the person's `gh` gives of
// GitHub for the same dialog: the repositories a search finds by their mark,
// who holds a copy of a source, and whether the repository carries the mark.

/** Which of a repository's two kinds of shared file a name is: a workflow, `agentory/workflows/<name>.json`, or an inspector module, `agentory/inspectors/<name>.json`. */
export type SharedKind = "workflow" | "inspector";

/** Where a copy came from: the source's address in the stated form, and the whole id of the source's commit it was adopted at. */
export interface StatedSource {
  repository: string;
  commit: string;
}

/** What the loaders read of a workflow or a module: for a workflow its skeleton, its inspector module and each stage's role, agent, model and documents; for a module each check by its name and its stage's model and documents, and the record template. */
export type SharedRead =
  | { kind: "workflow"; skeleton: string; inspector: string; stages: { stage: string; role: string; agent: string; model: string | null; documents: string[] }[] }
  | { kind: "inspector"; checks: string[]; stage: { model: string | null; documents: string[] }; record: string };

/** One workflow or module a source holds, as the dialog lists it: what the loaders read of it as its copy would stand, or the sentence that says why it is not adopted, and what the dialog offers. */
export interface SharedListed {
  kind: SharedKind;
  name: string;
  /** Its file, from the repository's top. */
  file: string;
  /** What the loaders read of the copy as it would stand, or null where they refuse it or a bound refused it first. */
  read: SharedRead | null;
  /** Why it offers no adoption, as a sentence the window shows as it is: the loaders' sentence, a path past the bounds, a module the source does not hold, or a path the repository already holds other than as a copy of this source. Null where it offers one. */
  refused: string | null;
  /** `adopt` where the repository holds nothing of the name, `update` where it holds the name as a copy of this source, and null where `refused` says why it offers neither. */
  offer: "adopt" | "update" | null;
  /** The inspector module a workflow names that the adoption takes with it, from the same commit, or null for `owl-chain` and for a module. */
  module: string | null;
  /** What the repository's `Accepted inspectors`, read at the checkout's commit, says of the module the entry brings: a module, or a workflow's module, `owl-chain` among them. Null where no list stands, where the list names the module, and where the entry names no module that reads. A daemon of an earlier build sends none. */
  accepted?: AcceptedNote | null;
}

/** The note of an entry whose module the repository's list of accepted inspectors does not accept: the list leaves the module out, or the list does not read, with the reader's sentence. */
export type AcceptedNote = { is: "left-out"; module: string } | { is: "unread"; says: string };

/** One repository GitHub's search of repositories gives for the mark and the person's words. */
export interface FoundSource {
  /** Its `<owner>/<repo>`, as GitHub names it. */
  repository: string;
  /** Its stated address, `https://github.com/<owner>/<repo>`, at which the dialog lists it. */
  address: string;
  description: string | null;
  stars: number;
  /** When it was last pushed to, as GitHub gives the time. */
  pushedAt: string;
  archived: boolean;
}

/** When GitHub gave an answer, in milliseconds since the epoch, and whether the daemon gave it from the answer it kept, with no call of `gh`. */
export interface GivenAt {
  at: number;
  kept: boolean;
}

/** What a search of GitHub for repositories that carry the mark gives, in GitHub's order of the last push, newest first: at most a bound of them, with whether GitHub holds more. */
export interface SharedSearch extends GivenAt {
  words: string;
  /** The GitHub topic the search found them by, which the dialog names where GitHub gives none. */
  topic: string;
  found: FoundSource[];
  cut: boolean;
}

/** One file of a source that GitHub's search of code finds copies of: its path, and each repository that holds a counted copy, once, as `<owner>/<repo>`. */
export interface FileUsers {
  file: string;
  repositories: string[];
}

/** Who uses a source at a GitHub address, as GitHub's search of code finds the copies that name it: each file with a copy, and whether the hits filled the bound, so each count is that number or more. A file with none is not listed. */
export interface SourceUsers extends GivenAt {
  address: string;
  users: FileUsers[];
  cut: boolean;
}

/** Whether a repository at a GitHub address carries the mark it publishes by: its `<owner>/<repo>`, the topic, and whether GitHub gives the topic among the repository's. */
export interface PublishMark {
  repository: string;
  topic: string;
  marked: boolean;
}

/** What a source holds at the commit its `HEAD` names. */
export interface SourceListing {
  address: string;
  /** The owner a GitHub address names, or null for another host and a file address. */
  owner: string | null;
  commit: string;
  /** Each workflow, then each module, by name. Empty where the source holds none. */
  listed: SharedListed[];
}

/** A copy's state against its source, as the dialog reads it when it opens: no newer version; a newer version at the commit the source's `HEAD` names; the source's `HEAD` no longer holds the copy's file; the source no longer holds the commit the copy came from, with the commit its `HEAD` names where that commit holds the file, which the update then takes, and null where it does not; or the source could not be read, with the sentence that says why. */
export type CopyState = { state: "current" } | { state: "newer"; commit: string } | { state: "gone-at-head"; commit: string } | { state: "commit-gone"; commit: string | null } | { state: "unread"; says: string };

/** A workflow or module of the checkout's commit that names its source. */
export interface ListedCopy {
  kind: SharedKind;
  name: string;
  file: string;
  source: StatedSource;
  state: CopyState;
}

/** A workflow or module of the checkout's commit that is the repository's own: it names no source. */
export interface OwnShared {
  kind: SharedKind;
  name: string;
  file: string;
  read: SharedRead | null;
  /** The loaders' sentence where they refuse the file, or null. */
  refused: string | null;
}

/** What the dialog shows of the repository when it opens. */
export interface Adoptions {
  /** The address another person adopts the repository's own files by, read from its remote `origin`, or null where `origin` stands at no address another person's git reads. */
  address: string | null;
  own: OwnShared[];
  copies: ListedCopy[];
}

/** One path an adoption's commit writes: what it does there, and the path's text before and after, where each stands and is read. */
export interface AdoptionFile {
  path: string;
  action: "add" | "change" | "remove";
  before: string | null;
  after: string | null;
}

/** What the commit of an adoption or an update would write, which the person reads before it is made. */
export interface AdoptionPlan {
  kind: SharedKind;
  name: string;
  source: StatedSource;
  /** The branch the commit lands on, or null where the checkout stands on none. */
  branch: string | null;
  subject: string;
  /** Each path the commit adds, changes or removes, in the order of their paths. Empty where the copy already holds what the source holds. */
  files: AdoptionFile[];
  /** Why the commit cannot be made, as a sentence the window shows as it is, or null. */
  blocked: string | null;
  /** A text that differs wherever the checkout's commit, its branch, the source's commit or a file above differs. An adoption carries the stamp of the plan the person read. */
  stamp: string;
}
