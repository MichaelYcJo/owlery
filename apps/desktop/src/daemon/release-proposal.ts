// The decisions of a release's proposal (issue #1237, `frame/design.md`
// *Scope* item 1): whether a window's ask is taken (A1), the set of changes
// the orchestrator's judgment is given (H1, A2), the judgment's prompt (A3),
// and the reading of its answer (H2, A4, A5), each refusal one sentence; and,
// for the daemon's subject that answers an ask
// (`daemon-release-proposal.ts`), the last release's tag among a remote's
// refs (A11) and the sentence of each proposal it makes none of (A10, A12,
// A13). The judgment's input is a set of changes and reads no dialog, so a caller with
// another set, as the judgment of a release's number at its close
// (`release-number.ts`, issue #1673), calls `changesShown`, `lastTagShown`
// and `versionOfAnswer` as they stand.
//
// This module reads no git, no `gh`, no store and no session.
import { isReleaseVersion } from "../shared/protocol-release";
import type { Proposal, ProposedTrack } from "../shared/protocol-release-proposal";
import type { HeadlessInfo } from "../shared/protocol-sessions";
import { SIGN_SAYS, cutClean, gainsSign, seenText } from "../shared/unseen-text";
import { blocksOf } from "./chain/answers";
import type { StagePrompt } from "./chain/prompts";
import { ChainStop, listedWords } from "./chain/says";
import type { PickedIssue } from "./issues";
import { type Block, type Kind, PROPOSED_NUMBER_BLOCK, PROPOSED_TRACK_BLOCK, field } from "./record-blocks";
import { above, versionOf } from "./release-latest";

/** How many issues one ask picks at most (H1). */
export const PROPOSAL_ISSUES = 40;

/** How many bytes of an issue's body the judgment is given at most (H1, A2). */
export const BODY_BYTES = 4000;

/** What a value of an ask's `issues` is called in its refusal. */
function valueSaid(value: unknown): string {
  return typeof value === "number" ? String(value) : (JSON.stringify(value) ?? String(value));
}

/**
 * The one sentence an ask's `issues` is refused with, or null where the ask
 * is taken (A1): where it is no list, is empty, holds more than
 * `PROPOSAL_ISSUES` numbers, holds a value that is no whole number from 1,
 * or holds a number twice.
 */
export function askRefused(issues: unknown): string | null {
  if (!Array.isArray(issues)) return "The ask names no list of issues, so Owlery proposes nothing.";
  if (issues.length === 0) return "The ask names no issue: pick one or more for the proposal.";
  if (issues.length > PROPOSAL_ISSUES) return `The ask names ${String(issues.length)} issues, and one proposal takes ${String(PROPOSAL_ISSUES)} at most.`;
  const seen = new Set<number>();
  for (const value of issues as unknown[]) {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) return `The ask names ${valueSaid(value)}, which is no issue's number: a number is a whole number from 1.`;
    if (seen.has(value)) return `The ask names #${String(value)} twice: pick each issue once.`;
    seen.add(value);
  }
  return null;
}

/** An issue as the person's `gh` read it, in what the judgment is given of it. */
export type IssueGiven = Pick<PickedIssue, "number" | "title" | "labels" | "state" | "body">;

/** One change of the set the judgment is given (H1): its reference, its title, its labels, its state and its text, the title, the labels and the text as `shared/unseen-text.ts#seenText` gives them, and `signed` where one of them gains a sign. */
export interface Change {
  reference: string;
  title: string;
  labels: readonly string[];
  state: string;
  text: string;
  signed?: true;
}

/** The reference of the issue of that number, as a change and a block of the answer name it: `#<number>`. */
export function issueReference(number: number): string {
  return `#${String(number)}`;
}

/**
 * The text the judgment is given of an issue's body (A2), or of another
 * text, which `holder` names as the sentence names it, as
 * `shared/unseen-text.ts#seenText` gives it, its signs counted in its bytes:
 * the text whole where it holds `BODY_BYTES` bytes or fewer, and otherwise
 * its part up to the last line end inside that bound, or, where no line end
 * stands inside it, its whole characters inside it, less a sign or an emoji's
 * joiner the cut parted at their end (`cutClean`), followed by one sentence
 * that says the text was cut.
 */
export function bodyGiven(text: string, holder = "the issue's body"): string {
  const body = seenText(text);
  const bytes = Buffer.byteLength(body, "utf8");
  if (bytes <= BODY_BYTES) return body;
  const head = Buffer.from(body, "utf8").subarray(0, BODY_BYTES);
  const end = head.lastIndexOf("\n");
  let kept = "";
  if (end >= 0) kept = head.subarray(0, end).toString("utf8");
  else {
    let held = 0;
    for (const character of body) {
      held += Buffer.byteLength(character, "utf8");
      if (held > BODY_BYTES) break;
      kept += character;
    }
    kept = cutClean(kept);
  }
  return `${kept}\n\n(Owlery cut this text at the last ${end >= 0 ? "line end" : "whole character"} inside its first ${String(BODY_BYTES)} bytes: ${holder} holds ${String(bytes)} bytes.)`;
}

/** One change of the set from the texts GitHub gave: its title and its labels as `shared/unseen-text.ts#seenText` gives them, and `text`, what the judgment is given of `body` (`bodyGiven`), with `signed` where one of them gains a sign. */
export function changeOf({ number, title, labels, state, body }: Omit<IssueGiven, "state"> & { state: string }, text: string = bodyGiven(body)): Change {
  const signed = gainsSign(title) || labels.some((label) => gainsSign(label)) || gainsSign(body, text);
  return { reference: issueReference(number), title: seenText(title), labels: labels.map(seenText), state, text, ...(signed ? { signed } : {}) };
}

/** The set of changes of an opening (H1, A2): one change for each issue, in the ask's order, its body cut as `bodyGiven` cuts it. No comment of an issue is given. */
export function changesOf(issues: readonly IssueGiven[]): Change[] {
  return issues.map((issue) => changeOf(issue));
}

/** The prompt's part on a set of changes, ending with a blank line: `SIGN_SAYS` where a change of the set gains a sign, then each change in the set's order, with its reference, its place, its title, its state, its labels and its text, or that its text is empty. */
export function changesShown(changes: readonly Change[]): string[] {
  const says = changes.some(({ signed }) => signed === true) ? [SIGN_SAYS, ""] : [];
  const shown = changes.flatMap(({ reference, title, labels, state, text }, at) => [
    `### ${reference}, change ${String(at + 1)} of ${String(changes.length)}`,
    "",
    `- Title: ${title}`,
    `- State: ${state}`,
    `- Labels: ${labels.length === 0 ? "none" : labels.map((label) => `\`${label}\``).join(", ")}`,
    "",
    ...(text === "" ? ["Its text is empty."] : ["Its text:", "", text]),
    "",
  ]);
  return [...says, ...shown];
}

/** The prompt's line of the last release's tag, or the sentence that no release was tagged where the remote holds none. */
export function lastTagShown(lastTag: string | null): string {
  return lastTag === null ? "- The last release's tag: none. No tag of the remote reads as a release's version, so no release was tagged." : `- The last release's tag on the remote: \`${lastTag}\`.`;
}

/**
 * The prompt of a release's proposal (A3): its first line names the
 * folder the session works in, a repository made for it, and says the judgment
 * is a release's proposal that belongs to no work item; then the last
 * release's tag, the versions of the releases the daemon holds for the
 * repository that are not closed, the lines of cost of the repository's
 * earlier work items (`chain/judgments.ts#routeHistory`),
 * each with a sentence in its place where it is absent, the set of changes,
 * and the form of the answer (H2).
 */
export function proposalPrompt(given: { checkout: string; changes: readonly Change[]; lastTag: string | null; held: readonly string[]; costs: readonly string[] }): StagePrompt {
  const shown = [
    `The proposal of a release of the repository checked out at \`${given.checkout}\`, a git repository made for this session that holds the one commit the main checkout stands at, and no other: a judgment made for the repository, which belongs to no work item. Owlery refuses the session's commands the files of the main checkout and of every other folder it keeps. Every path below is from that checkout's top.`,
    "",
    lastTagShown(given.lastTag),
    given.held.length === 0
      ? "- The releases Owlery holds for the repository that are not closed: none. Owlery holds no other release of it."
      : `- The releases Owlery holds for the repository that are not closed: ${listedWords(given.held.map((version) => `\`${version}\``))}. A proposal of one of these numbers does not read.`,
    "",
    given.costs.length === 0 ? "Owlery's ledger holds no earlier work item of this repository, so no cost of one is given." : "What the repository's earlier work items cost, by Owlery's ledger, the most recent first:",
    ...given.costs.map((line) => `- ${line}`),
    "",
    `Propose the number the release is planned to take and the order its changes run in, by the rule of your definition. The release takes on ${given.changes.length === 1 ? "one change" : `${String(given.changes.length)} changes`}, in the order the person picked them:`,
    "",
    ...changesShown(given.changes),
    "Your answer holds one `aicd` block of the release, written so:",
    "",
    "```aicd",
    "number: <the version the release is planned to take>",
    "grounds: <why that number, on one line>",
    "moves: <the reference of the change whose pull request moves the version, as `#12`>",
    "```",
    "",
    "and one `aicd` block for each change above, written so:",
    "",
    "```aicd",
    "track: <the number of the track the change runs in, a whole number from 1>",
    "issue: <the change's reference, as `#12`>",
    "grounds: <why it runs in that track and at that place, on one line>",
    "```",
    "",
    "The tracks run beside each other, and the changes of one track run in the order of their blocks in your answer. Name each change in one block. Owlery reads the blocks and gives the proposal to the window that asked, and writes none of it. Write no file and run no command: read the repository's documents in that checkout.",
    "",
  ].join("\n");
  return { shown, diff: "" };
}

/** The number of a proposal: the version the release is planned to take, its grounds, and the reference of the change whose pull request moves the version. */
export interface ProposedNumber {
  version: string;
  grounds: string;
  moves: string;
}

/** A change's place in a proposal's order: its reference and its grounds. */
export interface Placed {
  reference: string;
  grounds: string;
}

/** What a reading of the answer gives, or why it gives nothing: a sentence's second half, with no capital and no full stop. */
export type Reading<T> = { read: T } | { why: string };

/** The blocks of one kind the answer holds, or why the reader refused one, as `chain/answers.ts#blocksOf` gives them. */
function blocksIn(answer: string, kind: Kind, what: string): Block[] | string {
  try {
    return blocksOf(answer, kind, what);
  } catch (error) {
    if (error instanceof ChainStop) return error.message;
    throw error;
  }
}

/**
 * The version of the answer's one block of the kind `kind`, which opens with
 * `number:`, with its grounds and the block, read against the last release's
 * tag or null and the versions of the releases the daemon holds that are not
 * closed. It gives why, for the first it meets of: no such block or more
 * than one; a block the reader refuses; a version a release does not take
 * (`protocol-release.ts#isReleaseVersion`); where the last tag reads as a
 * version, a version that is no three whole numbers or that does not stand
 * above it; a version of a held release.
 */
export function versionOfAnswer(answer: string, kind: Kind, given: { lastTag: string | null; held: readonly string[] }): Reading<{ version: string; grounds: string; block: Block }> {
  const blocks = blocksIn(answer, kind, "its release's block");
  if (typeof blocks === "string") return { why: blocks };
  const [block] = blocks;
  if (block === undefined) return { why: "it holds no release's number: no `aicd` block of it opens with `number:`" };
  if (blocks.length > 1) return { why: `it holds ${String(blocks.length)} blocks that open with \`number:\`, and a proposal names one number` };
  const version = field(block, "number:")?.value ?? "";
  if (!isReleaseVersion(version)) return { why: `it proposes \`${version}\`, which no release takes: a release's version starts with a digit, holds only ASCII letters, digits, \`.\` and \`-\`, holds no \`..\`, and ends with neither \`.\`, \`-\` nor \`.lock\`` };
  const last = given.lastTag === null ? null : versionOf(given.lastTag);
  if (last !== null) {
    const proposed = versionOf(version);
    if (proposed === null) return { why: `it proposes \`${version}\`, which is no version of three whole numbers to stand above the last release's tag \`${given.lastTag ?? ""}\`` };
    if (!above(proposed, last)) return { why: `it proposes \`${version}\`, which does not stand above the last release's tag \`${given.lastTag ?? ""}\`` };
  }
  if (given.held.includes(version)) return { why: `it proposes \`${version}\`, the version of a release Owlery holds that is not closed` };
  return { read: { version, grounds: field(block, "grounds:")?.value ?? "", block } };
}

/**
 * The number of an opening's answer (H2, A4): the version of its one
 * `number:` block as `versionOfAnswer` reads it, read also against the
 * references of the changes the judgment was given. It gives why where
 * `versionOfAnswer` does, and otherwise where the `moves:` line names no
 * change.
 */
export function numberOf(answer: string, given: { references: readonly string[]; lastTag: string | null; held: readonly string[] }): Reading<ProposedNumber> {
  const number = versionOfAnswer(answer, PROPOSED_NUMBER_BLOCK, given);
  if ("why" in number) return number;
  const { version, grounds, block } = number.read;
  const moves = field(block, "moves:")?.value ?? "";
  if (!given.references.includes(moves)) return { why: `its \`moves:\` line names \`${moves}\`, which is no change it was given` };
  return { read: { version, grounds, moves } };
}

/**
 * The order of the answer's `track:` blocks (H2, A4): the tracks in the order
 * of their numbers, each with its changes in the order of their blocks. It
 * gives why, for the first it meets of: a block the reader refuses; a block
 * that names no change of `references`; a change two blocks name; a change
 * no block names.
 */
export function tracksOf(answer: string, references: readonly string[]): Reading<Placed[][]> {
  const blocks = blocksIn(answer, PROPOSED_TRACK_BLOCK, "its order");
  if (typeof blocks === "string") return { why: blocks };
  const tracks = new Map<number, Placed[]>();
  const named = new Set<string>();
  for (const block of blocks) {
    const reference = field(block, "issue:")?.value ?? "";
    if (!references.includes(reference)) return { why: `a \`track:\` block names \`${reference}\`, which is no change it was given` };
    if (named.has(reference)) return { why: `two \`track:\` blocks name \`${reference}\`, and each change runs in one track` };
    named.add(reference);
    const track = Number(field(block, "track:")?.groups.track);
    tracks.set(track, [...(tracks.get(track) ?? []), { reference, grounds: field(block, "grounds:")?.value ?? "" }]);
  }
  const missing = references.find((reference) => !named.has(reference));
  if (missing !== undefined) return { why: `no \`track:\` block names \`${missing}\`, and each change it was given runs in one track` };
  return { read: [...tracks.entries()].sort(([a], [b]) => a - b).map(([, placed]) => placed) };
}

/** The one sentence of an answer that gives no proposal, from why. */
export function unreadSays(why: string): string {
  return `The orchestrator's answer gives no proposal: ${why}.`;
}

/**
 * The last release's tag among the refs `git ls-remote --tags` printed (H1,
 * A11): the tag that reads as the highest version of three whole numbers
 * with an optional leading `v` (`release-latest.ts#versionOf`), named as the
 * remote names it, an annotated tag's peeled line read as its tag; of two
 * tags of one version, the first listed. Null where no tag reads as such a
 * version.
 */
export function lastTagOf(printed: string): string | null {
  let last: { tag: string; version: [bigint, bigint, bigint] } | null = null;
  for (const line of printed.split("\n")) {
    const ref = /^[^\t]*\trefs\/tags\/(.+?)(?:\^\{\})?$/u.exec(line)?.[1];
    const version = ref === undefined ? null : versionOf(ref);
    if (ref !== undefined && version !== null && (last === null || above(version, last.version))) last = { tag: ref, version };
  }
  return last?.tag ?? null;
}

/** A clause as the end of a sentence takes it: without the full stops at its end. */
const clause = (text: string): string => text.replace(/\.+$/u, "");

/** The sentences of a proposal the daemon makes none of (A10, A12, A13), each one sentence the window shows as it is. */
export const PROPOSAL_SAYS = {
  /** A read or a call that failed before the issues were read, from its clause. */
  failed: (why: string): string => `Owlery proposes nothing: ${clause(why)}.`,
  /** The folder of the ask is in no repository the daemon keeps. */
  noRepository: (folder: string): string => `Owlery keeps no repository at ${folder}, so it proposes nothing: add the repository first.`,
  /** The clone has no remote to read the last release's tag from. */
  noRemote: "The repository has no remote, so Owlery reads no release's tag and proposes nothing: add the remote on GitHub to the clone first.",
  /** The clone has several remotes and none is `origin`. */
  noOrigin: (names: readonly string[]): string => `The repository has the remotes ${names.join(", ")}, and none of them is named origin, so Owlery cannot tell which one's tags name the last release, and proposes nothing.`,
  /** The person's `gh` read no issue of the number, from its clause. */
  issueUnread: (number: number, why: string): string => `Owlery could not read issue ${issueReference(number)}, so it proposes nothing: ${clause(why)}.`,
  /** git read no tag of the remote, from its clause. */
  tagsUnread: (remote: string, why: string): string => `Owlery could not read the tags of the remote ${remote}, so it proposes nothing: ${clause(why)}.`,
  /** A newer ask for the same repository took the ask's place. */
  replaced: "A newer ask for a proposal of this repository took this ask's place, so Owlery proposes nothing for it.",
  /** The window withdrew the ask. */
  withdrawn: "The ask was withdrawn, so Owlery proposes nothing for it.",
  /** The repository was removed while the ask ran. */
  removed: "The repository was removed from Owlery, so it proposes nothing.",
  /** A withdrawal names no ask of that window that runs. */
  noSuchAsk: (asked: number): string => `No ask ${String(asked)} of this window for a proposal runs, so nothing was withdrawn.`,
} as const;

/** What the daemon says it stopped a proposal's session for, as the session's error, a clause with no capital and no full stop. */
export const PROPOSAL_STOPS = {
  replaced: "a newer ask for the repository's proposal took its place",
  withdrawn: "its ask was withdrawn before the orchestrator answered",
  left: "the window that asked for the proposal closed its connection",
  removed: "its repository was removed",
} as const;

/**
 * The one sentence of a proposal's session that ended with no answer to
 * read (A10): one that never started, as an adapter that started no session;
 * one stopped at its limit, its time or its stage's budget, which its error
 * names; one stopped at a request; and one that failed otherwise, each with
 * the session's error.
 */
export function sessionEndSays(info: Pick<HeadlessInfo, "error" | "stopped">, started: boolean): string {
  const error = clause(info.error ?? "it gave no reason");
  if (info.stopped === "limit") return `The orchestrator's session stopped at its limit, so Owlery proposes nothing: ${error}.`;
  if (info.stopped === "request") return "The orchestrator's session was stopped before it answered, so Owlery proposes nothing.";
  if (!started) return `The orchestrator's session did not start, so Owlery proposes nothing: ${error}.`;
  return `The orchestrator's session failed, so Owlery proposes nothing: ${error}.`;
}

/**
 * The proposal of an opening's answer (A4), read against the changes it was
 * given, each an issue's (`changesOf`), the last release's tag or null, and
 * the versions of the releases the daemon holds that are not closed: the
 * number and its grounds, the tracks with each issue's number and grounds,
 * and the number of the issue whose pull request moves the version. Where
 * `numberOf` or `tracksOf` gives why, it gives the one sentence of it
 * (`unreadSays`) and no proposal (A5).
 */
export function proposalOf(answer: string, given: { changes: readonly Pick<Change, "reference">[]; lastTag: string | null; held: readonly string[] }): { proposal: Proposal } | { says: string } {
  const references = given.changes.map(({ reference }) => reference);
  const number = numberOf(answer, { references, lastTag: given.lastTag, held: given.held });
  if ("why" in number) return { says: unreadSays(number.why) };
  const order = tracksOf(answer, references);
  if ("why" in order) return { says: unreadSays(order.why) };
  const issue = (reference: string): number => Number(reference.slice(1));
  const tracks: ProposedTrack[] = order.read.map((placed) => ({ issues: placed.map(({ reference, grounds }) => ({ number: issue(reference), grounds })) }));
  return { proposal: { version: number.read.version, versionGrounds: number.read.grounds, tracks, versionMove: issue(number.read.moves) } };
}
