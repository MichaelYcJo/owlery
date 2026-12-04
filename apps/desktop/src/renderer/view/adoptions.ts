// The dialog of a repository's shared workflows and inspector modules, apart
// from the page that draws it (docs/iadd.md, *Where a workflow is stored, and
// how one is shared*): what it says of the repository's copies, each with its
// state against its source, of a source it lists by its address, of the
// repository's own files with the address another person adopts them by,
// and of the commit an adoption or an update would make, with each line
// that commit removes and adds. Like every module of this folder, it draws
// nothing.
import type { AdoptionFile, AdoptionPlan, Adoptions, CopyState, ListedCopy, OwnShared, SharedKind, SharedListed, SharedRead, SourceListing } from "../../shared/protocol-adoption";
import type { Repository } from "../../shared/protocol-repository";

/** What the daemon answered a request of the dialog with: the answer, or the sentence it refused the request with, which is also the window's own where a daemon of another build left the request unanswered. */
export type Answered<T> = T | { error: string };

/** What the person pressed to read a plan: an adoption or an update of the workflow or module `name` from the source at `address`. */
export interface Offer {
  offer: "adopt" | "update";
  address: string;
  kind: SharedKind;
  name: string;
}

/** What the dialog holds: the daemon's answer about the repository, the address the field holds, the listing and the address it was asked for, whether a listing is asked and unanswered, and the plan the person asked to read with what they pressed, or null while the dialog lists. */
export interface AdoptionsState {
  adoptions: Answered<Adoptions> | null;
  address: string;
  listing: Answered<SourceListing> | null;
  listingAsked: boolean;
  plan: { offer: Offer; answer: Answered<AdoptionPlan> | null } | null;
}

/** One workflow or module the dialog names: its title, what the loaders read of it or where it came from, a sentence of its state or of why it offers nothing, and what a press of its button would plan. */
export interface SharedEntry {
  title: string;
  lines: string[];
  says: string;
  offer: (Offer & { label: string }) | null;
}

/** A line of a file the plan writes, with its mark: `-` for a line the commit removes, `+` for one it adds, and a space for one it keeps. */
export interface MarkedLine {
  mark: "-" | "+" | " ";
  text: string;
}

/** What the dialog shows of a plan: its head, the source and commit it reads, the commit it makes, why it cannot, each path with what the commit does there and its marked lines, or null for a file that is no text, and its buttons. */
export interface PlanWords {
  head: string;
  source: string;
  commit: string;
  blocked: string;
  files: { path: string; says: string; lines: MarkedLine[] | null }[];
  submit: { label: string; enabled: boolean };
}

/** The words of the dialog, and the state of its field and its buttons. Where `plan` is not null the dialog shows the plan in place of its lists. */
export interface AdoptionsWords {
  head: string;
  scope: string;
  copies: { head: string; says: string; entries: SharedEntry[] };
  source: { label: string; placeholder: string; list: { label: string; enabled: boolean }; read: string; refused: string; entries: SharedEntry[] };
  own: { head: string; address: string; says: string; entries: SharedEntry[] };
  plan: PlanWords | null;
  back: string;
  close: string;
}

/** How a person reads a kind: "workflow" or "inspector module". */
const kindSaid = (kind: SharedKind): string => (kind === "workflow" ? "workflow" : "inspector module");

/** An entry's title: its kind and its name, with the kind's first letter capital. */
const titleOf = (kind: SharedKind, name: string): string => `${kind === "workflow" ? "Workflow" : "Inspector module"} \`${name}\``;

/** The documents a stage is handed, as a line names them. */
const documentsSaid = (documents: readonly string[]): string => (documents.length === 0 ? "no documents" : `documents ${documents.map((document) => `\`${document}\``).join(", ")}`);

/** The model a stage runs on, as a line names it, where the file names one. */
const modelSaid = (model: string | null): string => (model === null ? "no model named" : `on ${model}`);

/**
 * What the loaders read of a workflow or a module, a line each: for a
 * workflow its skeleton, its inspector module and each stage with its role,
 * its agent, its model and its documents; for a module its checks, its
 * stage's model and documents, and its record template.
 */
export function readLines(read: SharedRead): string[] {
  if (read.kind === "workflow") {
    return [`Skeleton: ${read.skeleton}`, `Inspector module: \`${read.inspector}\``, ...read.stages.map((stage) => `${stage.stage}: ${stage.role}, agent \`${stage.agent}\`, ${modelSaid(stage.model)}, ${documentsSaid(stage.documents)}`)];
  }
  return [`Checks: ${read.checks.length === 0 ? "none" : read.checks.join(", ")}`, `Stage: ${modelSaid(read.stage.model)}, ${documentsSaid(read.stage.documents)}`, `Record template: \`${read.record}\``];
}

/** A copy's state as the dialog says it, and the update it offers: to the newer version, or to the commit the source's `HEAD` names where the copy's commit is gone and that commit holds the file. */
export function copyStateSays(copy: Pick<ListedCopy, "file" | "state">): { says: string; updates: boolean } {
  const state: CopyState = copy.state;
  switch (state.state) {
    case "current":
      return { says: "No newer version.", updates: false };
    case "newer":
      return { says: `A newer version at \`${state.commit}\`.`, updates: true };
    case "gone-at-head":
      return { says: `The source's HEAD, at \`${state.commit}\`, no longer holds \`${copy.file}\`.`, updates: false };
    case "commit-gone":
      return state.commit === null
        ? { says: `The source no longer holds the commit this copy came from, and its HEAD holds no \`${copy.file}\`.`, updates: false }
        : { says: `The source no longer holds the commit this copy came from. Its HEAD, at \`${state.commit}\`, holds \`${copy.file}\`.`, updates: true };
    case "unread":
      return { says: state.says, updates: false };
  }
}

/** A copy as the dialog lists it: where it came from, its state, and the update it offers. */
function copyEntry(copy: ListedCopy): SharedEntry {
  const { says, updates } = copyStateSays(copy);
  return {
    title: titleOf(copy.kind, copy.name),
    lines: [`From \`${copy.source.repository}\` at \`${copy.source.commit}\``],
    says,
    offer: updates ? { label: "Update…", offer: "update", address: copy.source.repository, kind: copy.kind, name: copy.name } : null,
  };
}

/** A workflow or module of the source as the dialog lists it: what the loaders read of it, the module it takes with it where it offers an adoption or update, why it offers nothing, and its adoption or update. */
function listedEntry(listed: SharedListed, address: string): SharedEntry {
  const module = listed.module === null || listed.offer === null ? [] : [`Adopted with its inspector module \`${listed.module}\`, from the same commit.`];
  return {
    title: titleOf(listed.kind, listed.name),
    lines: [...(listed.read === null ? [] : readLines(listed.read)), ...module],
    says: listed.refused ?? "",
    offer: listed.offer === null ? null : { label: listed.offer === "adopt" ? "Adopt…" : "Update…", offer: listed.offer, address, kind: listed.kind, name: listed.name },
  };
}

/** A workflow or module of the repository's own as the dialog lists it: what the loaders read of it, or their refusal. */
function ownEntry(own: OwnShared): SharedEntry {
  return { title: titleOf(own.kind, own.name), lines: own.read === null ? [] : readLines(own.read), says: own.refused ?? "", offer: null };
}

/** What the dialog says of the address another person adopts the repository's own files by, or that the repository has none. */
export function publishedSays(address: string | null): string {
  if (address === null) return "This repository has no address another person's git can read: its remote `origin` is missing, or stands at no `https://` address and no GitHub address over ssh.";
  return `Another person adopts these from \`${address}\`, once this repository is pushed where they can read it. Owlery pushes nothing.`;
}

/** The most pairs of middle lines `lineChanges` compares one against the other: a table of this many cells holds 4 MB. */
export const LINE_PAIRS = 1_000_000;

/**
 * The lines of a change from `before` to `after`, each marked: the lines
 * both share in order are kept, and each other line is removed from
 * `before` or added from `after`, in the order the texts hold them. The
 * shared lines are the longest run both texts hold in order, after their
 * common first and last lines, as long as that middle is small enough to
 * compare line against line. Past that, every middle line of `before` is
 * shown removed and every middle line of `after` added, which still shows
 * each line the commit removes and adds.
 */
export function lineChanges(before: string, after: string): MarkedLine[] {
  const linesOf = (text: string): string[] => (text === "" ? [] : text.replace(/\n$/, "").split("\n"));
  const was = linesOf(before);
  const is = linesOf(after);
  let start = 0;
  while (start < was.length && start < is.length && was[start] === is[start]) start++;
  let end = 0;
  while (end < was.length - start && end < is.length - start && was[was.length - 1 - end] === is[is.length - 1 - end]) end++;
  const kept = (lines: string[]): MarkedLine[] => lines.map((text) => ({ mark: " ", text }));
  const head = kept(was.slice(0, start));
  const tail = kept(was.slice(was.length - end));
  const from = was.slice(start, was.length - end);
  const to = is.slice(start, is.length - end);
  const removed = (text: string): MarkedLine => ({ mark: "-", text });
  const added = (text: string): MarkedLine => ({ mark: "+", text });
  if (from.length * to.length > LINE_PAIRS) return [...head, ...from.map(removed), ...to.map(added), ...tail];
  // The length of the longest run both hold in order, from each pair of places on.
  const width = to.length + 1;
  const longest = new Uint32Array((from.length + 1) * width);
  for (let i = from.length - 1; i >= 0; i--) {
    for (let j = to.length - 1; j >= 0; j--) {
      longest[i * width + j] = from[i] === to[j] ? (longest[(i + 1) * width + j + 1] ?? 0) + 1 : Math.max(longest[(i + 1) * width + j] ?? 0, longest[i * width + j + 1] ?? 0);
    }
  }
  const middle: MarkedLine[] = [];
  let i = 0;
  let j = 0;
  while (i < from.length || j < to.length) {
    if (i < from.length && j < to.length && from[i] === to[j]) {
      middle.push({ mark: " ", text: from[i] ?? "" });
      i++;
      j++;
    } else if (j < to.length && (i === from.length || (longest[i * width + j + 1] ?? 0) > (longest[(i + 1) * width + j] ?? 0))) {
      // Where both ways keep as many lines, the removed line comes before the added one.
      middle.push(added(to[j] ?? ""));
      j++;
    } else {
      middle.push(removed(from[i] ?? ""));
      i++;
    }
  }
  return [...head, ...middle, ...tail];
}

/** What the dialog shows of one path the plan writes: what the commit does there, and its lines marked, or null for a file that is no text. */
export function fileWords(file: AdoptionFile): PlanWords["files"][number] {
  const text = file.action === "remove" ? file.before : file.after;
  if (text === null || (file.action === "change" && file.before === null)) return { path: file.path, says: `The commit ${file.action === "add" ? "adds" : file.action === "change" ? "changes" : "removes"} this file, which is no text, so its lines are not shown.`, lines: null };
  if (file.action === "add") return { path: file.path, says: "The commit adds this file.", lines: lineChanges("", text) };
  if (file.action === "remove") return { path: file.path, says: "The commit removes this file.", lines: lineChanges(text, "") };
  return { path: file.path, says: "The commit changes this file: - marks each line it removes, and + each line it adds.", lines: lineChanges(file.before ?? "", text) };
}

/** What the dialog shows of the plan the person asked to read, or of its refusal, and its button, which commits where the plan is not blocked and writes a path. Until the daemon answers it shows the head alone, with the button off. */
export function planWords(offer: Offer, answer: Answered<AdoptionPlan> | null): PlanWords {
  const head = `${offer.offer === "adopt" ? "Adopt" : "Update"} the ${kindSaid(offer.kind)} \`${offer.name}\``;
  const off = { label: offer.offer === "adopt" ? "Adopt and commit" : "Update and commit", enabled: false };
  if (answer === null) return { head, source: "", commit: "", blocked: "", files: [], submit: off };
  if ("error" in answer) return { head, source: "", commit: "", blocked: answer.error, files: [], submit: off };
  const source = `From \`${answer.source.repository}\` at \`${answer.source.commit}\`.`;
  const nothing = answer.files.length === 0 && answer.blocked === null;
  const commit = answer.blocked !== null || answer.branch === null || nothing ? "" : `This makes one commit on \`${answer.branch}\`: \`${answer.subject}\`. It runs the repository's hooks, and nothing is pushed.`;
  const blocked = answer.blocked ?? (nothing ? "The copy already holds what the source holds at this commit, so there is nothing to commit." : "");
  return { head, source, commit, blocked, files: answer.files.map(fileWords), submit: { ...off, enabled: answer.blocked === null && answer.branch !== null && !nothing } };
}

/**
 * What the dialog of a repository's shared workflows says. It lists the
 * repository's copies, each with where it came from and its state against
 * its source, which the daemon reads when the dialog opens, and offers the
 * update of a copy that has one; the field of a source's address and the
 * button that lists it, with what the source holds at the commit its `HEAD`
 * names, the owner a GitHub address names, and each workflow and module
 * with what the loaders read of it, why it offers nothing, or its adoption
 * or update; and the repository's own files under the address another
 * person adopts them by. Where the person pressed an adoption or an
 * update, it shows that plan in place of the lists: the source and commit
 * it reads, the branch and subject of the one commit, each path with what
 * the commit does there and each line it removes and adds, and the button
 * that commits, on only where the plan is not blocked and writes a path.
 * A refusal of the daemon's stands where its answer would, so a daemon of
 * another build, which answers none of these requests, is said there.
 */
export function adoptionsDialog(repository: Pick<Repository, "name">, state: AdoptionsState): AdoptionsWords {
  const { adoptions, listing } = state;
  const answered = adoptions !== null && !("error" in adoptions) ? adoptions : null;
  const copies = answered?.copies ?? [];
  const own = answered?.own ?? [];
  const copiesSays = adoptions === null ? "Reading each copy's source…" : "error" in adoptions ? adoptions.error : copies.length === 0 ? "This repository holds no copy of a shared workflow or inspector module." : "";
  const listed = listing !== null && !("error" in listing) ? listing : null;
  const read =
    state.listingAsked && listing === null
      ? "Reading the source…"
      : listed === null
        ? ""
        : `Read \`${listed.address}\` at \`${listed.commit}\`.${listed.owner === null ? "" : ` Its owner on GitHub is \`${listed.owner}\`.`}${listed.listed.length === 0 ? " It holds no workflow in `agentory/workflows/` and no inspector module in `agentory/inspectors/`." : ""}`;
  return {
    head: `Shared workflows: ${repository.name}`,
    scope: "A shared workflow or inspector module is files in another repository. Owlery reads a source with your git at the commit its HEAD names, and writes nothing here until you read the commit and confirm it.",
    copies: { head: "Copies in this repository", says: copiesSays, entries: copies.map(copyEntry) },
    source: {
      label: "Source address",
      placeholder: "owner/repo, https://… or file://…",
      list: { label: "List", enabled: state.address.trim() !== "" && !(state.listingAsked && listing === null) },
      read,
      refused: listing !== null && "error" in listing ? listing.error : "",
      entries: listed === null ? [] : listed.listed.map((entry) => listedEntry(entry, listed.address)),
    },
    own: { head: "This repository's own", address: answered === null ? "" : publishedSays(answered.address), says: answered !== null && own.length === 0 ? "This repository holds no workflow or inspector module of its own." : "", entries: own.map(ownEntry) },
    plan: state.plan === null ? null : planWords(state.plan.offer, state.plan.answer),
    back: "Back",
    close: "Close",
  };
}
