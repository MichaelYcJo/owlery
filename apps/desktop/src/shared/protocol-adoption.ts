// What the daemon answers about a repository's shared workflows and inspector
// modules: what a source repository holds at the commit its `HEAD` names,
// the repository's own files with the address another person adopts them
// by, its copies with each one's state against its source, and the plan of
// the commit that adopts or updates a copy (docs/iadd.md, *Where a workflow
// is stored, and how one is shared*).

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
