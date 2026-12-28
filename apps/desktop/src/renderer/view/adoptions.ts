// The dialog of a repository's shared workflows and inspector modules, apart
// from the page that draws it (docs/aicd.md, *Where a workflow is stored, and
// how one is shared*): what it says of the repository's copies, each with its
// state against its source, of the repositories GitHub's search finds by
// their mark, of a source it lists by its address, with who uses each of its
// files on GitHub and whether the repository's list of accepted inspectors
// leaves out its module, of the repository's own files with the address
// another person adopts them by and whether the repository carries the mark,
// and of the commit an adoption or an update would make, with each line
// that commit removes and adds, a sign in the place of what a person cannot
// see in one. Like every module of this folder, it draws
// nothing.
import type { AcceptedNote, AdoptionFile, AdoptionPlan, Adoptions, CopyState, FoundSource, GivenAt, ListedCopy, OwnShared, PublishMark, SharedKind, SharedListed, SharedRead, SharedSearch, SourceListing, SourceUsers } from "../../shared/protocol-adoption";
import type { Repository } from "../../shared/protocol-repository";
import { seenText, signOf } from "../../shared/unseen-text";
import { NOT_ANSWERED_SAYS, UNKNOWN_REQUEST_SAYS } from "./connection";
import { counted } from "./words";

/** What the daemon answered a request of the dialog with: the answer, or the sentence it refused the request with, which is also the window's own where a daemon of another build left the request unanswered. */
export type Answered<T> = T | { error: string };

/** What the person pressed to read a plan: an adoption or an update of the workflow or module `name` from the source at `address`. */
export interface Offer {
  offer: "adopt" | "update";
  address: string;
  kind: SharedKind;
  name: string;
}

/** Where the person stands with the mark: reading what its setting does, which they confirm or cancel, the setting sent and unanswered, or the setting refused with the daemon's sentence. Null where they pressed nothing. */
export type Marking = "confirm" | "setting" | { error: string } | null;

/** What the dialog holds: the daemon's answer about the repository, the address the field holds, the listing and the address it was asked for, whether a listing is asked and unanswered, and the plan the person asked to read with what they pressed, or null while the dialog lists; the words the search field holds, GitHub's answer to the search last pressed and whether it is asked and unanswered; GitHub's count of who uses the listed source and whether it is asked and unanswered, which a listing at no GitHub address does not ask; the daemon's answer about the repository's mark, null until it answers; and where the person stands with the mark. */
export interface AdoptionsState {
  adoptions: Answered<Adoptions> | null;
  address: string;
  listing: Answered<SourceListing> | null;
  listingAsked: boolean;
  plan: { offer: Offer; answer: Answered<AdoptionPlan> | null } | null;
  words: string;
  search: Answered<SharedSearch> | null;
  searchAsked: boolean;
  users: Answered<SourceUsers> | null;
  usersAsked: boolean;
  mark: Answered<{ mark: PublishMark | null }> | null;
  marking: Marking;
}

/** What an entry's button does: plan an adoption or an update, or, under a result of the search, list the source at its address. */
export type EntryOffer = (Offer & { label: string }) | { label: string; offer: "list"; address: string };

/** One workflow or module the dialog names, or a repository the search found: its title, what the loaders read of it, where it came from, who uses it and the note of the list of accepted inspectors, the sentence of a count that failed where one did, a sentence of its state or of why it offers nothing, and what a press of its button would do. */
export interface SharedEntry {
  title: string;
  lines: string[];
  failed?: string;
  says: string;
  offer: EntryOffer | null;
}

/** What the dialog says of the repository's mark: whether it carries it, the refusal of its read or its setting, the button that offers it, and what its setting does with the buttons that confirm and cancel it, while the person reads that. */
export interface MarkWords {
  says: string;
  refused: string;
  offer: string | null;
  confirm: { says: string; submit: { label: string; enabled: boolean }; cancel: string } | null;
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
  search: { label: string; placeholder: string; button: { label: string; enabled: boolean }; says: string; refused: string; entries: SharedEntry[] };
  source: { label: string; placeholder: string; list: { label: string; enabled: boolean }; read: string; refused: string; entries: SharedEntry[] };
  own: { head: string; address: string; mark: MarkWords; says: string; entries: SharedEntry[] };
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

/** A time GitHub gave an answer at, in milliseconds, as the machine's clock says it, `HH:MM:SS`: the window and the daemon run on the person's machine, in its time zone. */
export function clockAt(at: number): string {
  const time = new Date(at);
  return [time.getHours(), time.getMinutes(), time.getSeconds()].map((part) => String(part).padStart(2, "0")).join(":");
}

/** The sentence after an answer the daemon kept: when GitHub gave it, in the words `gave` opens with, and that Owlery shows `shown` again for a minute without asking GitHub. Nothing for an answer GitHub gave to this request. */
function keptSays(given: GivenAt, gave: string, shown: string): string {
  return given.kept ? ` ${gave} ${clockAt(given.at)}, and Owlery shows ${shown} again for a minute without asking GitHub.` : "";
}

/** Whether a refusal says the daemon is of another build, which knows none of the dialog's calls of GitHub: it refused the request as one it does not know, or the window's wait ended it. */
function fromOlderBuild(answer: Answered<unknown> | null): answer is { error: string } {
  return answer !== null && typeof answer === "object" && "error" in answer && (answer.error === UNKNOWN_REQUEST_SAYS || answer.error === NOT_ANSWERED_SAYS);
}

/**
 * What an entry of a GitHub source's listing says of who uses its file: the
 * count of the copies GitHub's search of code finds, that number or more
 * where the hits filled the count's bound, on the default branches the
 * person can read, and each repository that holds one; or the sentence of a
 * count that failed. Nothing while the count is asked, and for a listing
 * that asks none.
 */
export function usersLines(file: string, users: Answered<SourceUsers> | null): { lines: string[]; failed: string | null } {
  if (users === null) return { lines: [], failed: null };
  if ("error" in users) return { lines: [], failed: users.error };
  const repositories = users.users.find((each) => each.file === file)?.repositories ?? [];
  const many = users.cut ? `${String(repositories.length)} or more copies` : repositories.length === 0 ? "No copy" : counted(repositories.length, "copy", "copies");
  const count = `${many} on GitHub ${!users.cut && repositories.length <= 1 ? "names" : "name"} this source, as GitHub's search of code finds them on the default branches you can read.`;
  return { lines: repositories.length === 0 ? [count] : [count, `In ${repositories.map((repository) => `\`${repository}\``).join(", ")}.`], failed: null };
}

/** What an entry says where the repository's list of accepted inspectors, as its checkout's commit holds it, leaves out the module the entry brings, or does not read. Null where the daemon sends no note. */
export function acceptedSays(note: AcceptedNote | null | undefined): string | null {
  if (note == null) return null;
  if (note.is === "unread") return `This repository's list of accepted inspectors does not read: ${note.says}.`;
  return `This repository's \`Accepted inspectors\` leaves out the inspector module \`${note.module}\`, so a work item whose workflow names it is refused until the list names it too.`;
}

/** A workflow or module of the source as the dialog lists it: what the loaders read of it, the module it takes with it where it offers an adoption or update, who uses it on GitHub, the note of the list of accepted inspectors, why it offers nothing, and its adoption or update. */
function listedEntry(listed: SharedListed, address: string, users: Answered<SourceUsers> | null): SharedEntry {
  const module = listed.module === null || listed.offer === null ? [] : [`Adopted with its inspector module \`${listed.module}\`, from the same commit.`];
  const used = usersLines(listed.file, users);
  const note = acceptedSays(listed.accepted);
  return {
    title: titleOf(listed.kind, listed.name),
    lines: [...(listed.read === null ? [] : readLines(listed.read)), ...module, ...used.lines, ...(note === null ? [] : [note])],
    ...(used.failed === null ? {} : { failed: used.failed }),
    says: listed.refused ?? "",
    offer: listed.offer === null ? null : { label: listed.offer === "adopt" ? "Adopt…" : "Update…", offer: listed.offer, address, kind: listed.kind, name: listed.name },
  };
}

/** A repository the search found, as the dialog lists it: its `<owner>/<repo>`, its description, its stars, the date of its last push and whether it is archived, and its "List", which lists it at its address. */
function foundEntry(found: FoundSource): SharedEntry {
  const pushed = found.pushedAt === "" ? "" : ` Last pushed ${found.pushedAt.slice(0, 10)}.`;
  return {
    title: `\`${found.repository}\``,
    lines: [...(found.description === null ? [] : [found.description]), `${counted(found.stars, "star", "stars")}.${pushed}${found.archived ? " Archived on GitHub." : ""}`],
    says: "",
    offer: { label: "List", offer: "list", address: found.address },
  };
}

/** What the search part says: its field and button, which a daemon of another build turns off with its sentence, that it searches until the daemon answers, and GitHub's answer with each repository, or the refusal. */
function searchWords(state: AdoptionsState, older: string | null): AdoptionsWords["search"] {
  const { search } = state;
  const part = { label: "Find on GitHub", placeholder: "Words to match, or none for every repository that publishes", button: { label: "Search GitHub", enabled: older === null }, says: "", refused: "", entries: [] };
  if (older !== null) return { ...part, refused: older };
  if (search === null) return state.searchAsked ? { ...part, says: "Searching GitHub…" } : part;
  if ("error" in search) return { ...part, refused: search.error };
  const words = search.words.trim();
  const kept = keptSays(search, "GitHub gave this answer at", "it");
  if (search.found.length === 0) return { ...part, says: `GitHub's search finds no repository that carries the topic \`${search.topic}\`${words === "" ? "" : ` and matches "${words}"`}. A repository is found by carrying that topic, which "Mark for search…" sets on a repository of your own.${kept}` };
  const more = search.cut ? ` GitHub holds more, and Owlery lists the first ${String(search.found.length)}: add words to narrow the search.` : "";
  const one = search.found.length === 1;
  return { ...part, says: `GitHub's search finds ${counted(search.found.length, "repository", "repositories")} that ${one ? "carries" : "carry"} the topic \`${search.topic}\`${words === "" ? "" : ` and ${one ? "matches" : "match"} "${words}"`}, the last pushed first.${more}${kept}`, entries: search.found.map(foundEntry) };
}

/**
 * What the part "This repository's own" says of the mark: nothing until the
 * daemon answers and where the repository offers none; that GitHub's search
 * finds it where it carries the mark; and otherwise that it does not, with
 * "Mark for search…", whose press shows what the setting does and sets
 * nothing until the person presses "Add the topic". A refused read, or a
 * refused setting beside the mark as last read, says the daemon's sentence.
 */
export function markWords(mark: Answered<{ mark: PublishMark | null }> | null, marking: Marking): MarkWords {
  const none: MarkWords = { says: "", refused: "", offer: null, confirm: null };
  if (mark === null) return none;
  if ("error" in mark) return { ...none, refused: mark.error };
  const shown = mark.mark;
  if (shown === null) return none;
  if (shown.marked) return { ...none, says: `GitHub's search finds this repository: \`${shown.repository}\` carries the topic \`${shown.topic}\`.` };
  const says = `\`${shown.repository}\` does not carry the topic \`${shown.topic}\`, so GitHub's search does not find it.`;
  if (marking === "confirm" || marking === "setting") {
    const confirm = `Owlery adds the topic \`${shown.topic}\` to \`${shown.repository}\` on GitHub, with your gh. Each person who can read \`${shown.repository}\` then finds it when they press "Search GitHub". Nothing is set until you press "Add the topic".`;
    return { says, refused: "", offer: null, confirm: { says: confirm, submit: { label: "Add the topic", enabled: marking === "confirm" }, cancel: "Cancel" } };
  }
  return { says, refused: marking === null ? "" : marking.error, offer: "Mark for search…", confirm: null };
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

/**
 * The marked lines as the person reads them before they approve the commit,
 * each with a sign in the place of what a person cannot see
 * (`shared/unseen-text.ts#seenText`). A carriage return inside a line is
 * signed too, since a line drawn as two would show its second part under no
 * mark. One that ends a line is the line's end, and is signed only on a line
 * a change removes or adds, where it can be all that parts the two.
 */
function shownLines(lines: readonly MarkedLine[], changes: boolean): MarkedLine[] {
  return lines.map(({ mark, text }) => {
    const parts = text.split("\r");
    if (parts.length > 1 && parts.at(-1) === "" && !(changes && mark !== " ")) parts.pop();
    return { mark, text: parts.map(seenText).join(signOf("\r")) };
  });
}

/** What the dialog shows of one path the plan writes: what the commit does there, and its lines marked and as `shownLines` shows them, or null for a file that is no text. The commit writes the source's file as it is. */
export function fileWords(file: AdoptionFile): PlanWords["files"][number] {
  const text = file.action === "remove" ? file.before : file.after;
  if (text === null || (file.action === "change" && file.before === null)) return { path: file.path, says: `The commit ${file.action === "add" ? "adds" : file.action === "change" ? "changes" : "removes"} this file, which is no text, so its lines are not shown.`, lines: null };
  if (file.action === "add") return { path: file.path, says: "The commit adds this file.", lines: shownLines(lineChanges("", text), false) };
  if (file.action === "remove") return { path: file.path, says: "The commit removes this file.", lines: shownLines(lineChanges(text, ""), false) };
  return { path: file.path, says: "The commit changes this file: - marks each line it removes, and + each line it adds.", lines: shownLines(lineChanges(file.before ?? "", text), true) };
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

/** Whether the dialog asks GitHub who uses the source a listing read: where the listing holds a workflow or module and its address is on GitHub, the only host the count reads. */
export function asksCount(listing: SourceListing): boolean {
  return listing.owner !== null && listing.listed.length > 0;
}

/** What the sentence of a listing adds of who uses the source: that it is counted on GitHub alone, for a source at another address; that Owlery counts its copies, while the count is asked; and when GitHub gave a count the daemon kept. */
function countSays(listed: SourceListing, asked: boolean, users: Answered<SourceUsers> | null): string {
  if (!asksCount(listed)) return " Who uses a source is counted on GitHub alone.";
  if (users === null) return asked ? " Counting the copies of its files on GitHub…" : "";
  return "error" in users ? "" : keptSays(users, "GitHub counted these copies at", "that count");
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
  // A daemon of another build refuses every call of GitHub alike: its sentence stands in the search part, and no count and no mark is shown.
  const older = [state.mark, state.search, state.users].find(fromOlderBuild)?.error ?? null;
  const users = older === null ? state.users : null;
  // A daemon of another build answers no count, so none is under way to say.
  const usersAsked = older === null && state.usersAsked;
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
        : `Read \`${listed.address}\` at \`${listed.commit}\`.${listed.owner === null ? "" : ` Its owner on GitHub is \`${listed.owner}\`.`}${listed.listed.length === 0 ? " It holds no workflow in `agentory/workflows/` and no inspector module in `agentory/inspectors/`." : countSays(listed, usersAsked, users)}`;
  return {
    head: `Shared workflows: ${repository.name}`,
    scope: "A shared workflow or inspector module is files in another repository. Owlery reads a source with your git at the commit its HEAD names, and writes nothing here until you read the commit and confirm it.",
    copies: { head: "Copies in this repository", says: copiesSays, entries: copies.map(copyEntry) },
    search: searchWords(state, older),
    source: {
      label: "Source address",
      placeholder: "owner/repo, https://… or file://…",
      list: { label: "List", enabled: state.address.trim() !== "" && !(state.listingAsked && listing === null) },
      read,
      refused: listing !== null && "error" in listing ? listing.error : "",
      entries: listed === null ? [] : listed.listed.map((entry) => listedEntry(entry, listed.address, users)),
    },
    own: { head: "This repository's own", address: answered === null ? "" : publishedSays(answered.address), mark: older === null ? markWords(state.mark, state.marking) : markWords(null, null), says: answered !== null && own.length === 0 ? "This repository holds no workflow or inspector module of its own." : "", entries: own.map(ownEntry) },
    plan: state.plan === null ? null : planWords(state.plan.offer, state.plan.answer),
    back: "Back",
    close: "Close",
  };
}
