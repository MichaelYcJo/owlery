// The dialog that publishes a draft release (#1259, `frame/design.md` *Scope*
// item 8), apart from the page that draws it: the draft it is opened on,
// from the inbox's row or from a closed release's row of the dialog "Open a
// release" (#1261), and what it says once the daemon answered the ask for
// the note (H1): the repository and the tag, the sentence above the field,
// the note the field opens with, the composed one or the one the draft
// holds on GitHub where it holds one, the box "Mark as the latest release"
// and whether "Publish" is on. The daemon composes the note and publishes
// (`src/daemon/daemon-publish-draft.ts`); the window publishes nothing by
// itself. Like every module of this folder, it draws nothing.
import type { ReleaseNoteComposed } from "../../shared/protocol-publish-draft";
import type { Repository } from "../../shared/protocol-repository";
import { refusalSays } from "./connection";

/** The label of the press of a draft's row, and of a closed release's row whose build waits as a draft, that opens the dialog. */
export const PUBLISH_OPENS = "Publish…";

/** What the dialog says until the daemon answers the ask for the note. */
export const READING_RELEASE_SAYS = "Reading the release…";

/** The sentence under the box of a prerelease, which GitHub never marks latest. */
export const PRERELEASE_SAYS = "GitHub marks no prerelease as the latest release, so the box stays unticked.";

/** The draft the dialog is open on: its repository's id and name, its tag, and its title, or its tag where GitHub gave none. */
export interface PublishTarget {
  repositoryId: number;
  repository: string;
  tag: string;
  title: string;
}

/** What the daemon answered the ask for the note with (H1). */
export type NoteRead = Pick<ReleaseNoteComposed, "note" | "body" | "since" | "fragments" | "leftOut" | "unread" | "latest" | "prerelease">;

/** A refusal of the daemon's, whose `unknown` says it does not know the request. */
export interface Refusal {
  message: string;
  unknown?: true;
}

/** What the dialog holds: the draft, the daemon's answer to the ask for the note, its refusal or null until it answers, whether the publish's answer is awaited, and the refusal of the last publish, or null. */
export interface PublishDraftState {
  target: PublishTarget;
  read: NoteRead | { refusal: Refusal } | null;
  publishing: boolean;
  refused: Refusal | null;
}

/** What the dialog says, and the state of its field, its box and its button. */
export interface PublishDraftWords {
  head: string;
  repository: string;
  tag: string;
  /** `READING_RELEASE_SAYS` until the daemon answers the ask for the note, and empty after. */
  reading: string;
  /** The sentence above the field once the note is read, of the note's range or of a note written on GitHub, and empty otherwise. */
  says: string;
  /** The note the field opens with once it is read, or null where the field is not drawn. */
  note: string | null;
  /** The box once the note is read, ticked or not and on or not, or null where it is not drawn. */
  latest: { ticked: boolean; enabled: boolean } | null;
  /** `PRERELEASE_SAYS` for a prerelease, and empty otherwise. */
  prerelease: string;
  /** The refusal of the ask for the note or of the last publish, in the window's words for a daemon that does not know the request, or empty. */
  refusal: string;
  /** Whether "Publish" is on. */
  submit: boolean;
}

/** How many pull requests' fragments: `the changelog fragment of 1 pull request`, `the changelog fragments of 2 pull requests`. */
function fragmentsOf(count: number): string {
  return count === 1 ? "the changelog fragment of 1 pull request" : `the changelog fragments of ${String(count)} pull requests`;
}

/** What the note leaves out of the fragments, and why. */
function leftOutSays(count: number): string {
  return count === 1
    ? "It leaves out 1 part, which names a finding put off to you that no record says is fixed. The field shows where."
    : `It leaves out ${String(count)} parts, each of which names a finding put off to you that no record says is fixed. The field shows where.`;
}

/**
 * The sentence of the note's range: the tag the range starts after and how
 * many pull requests' fragments the note holds, that no earlier release tag
 * stands, so the range is the tag's whole history, that the range adds no
 * fragment, how many parts of the fragments the note leaves out and why, and
 * what could not be read. Where nothing was composed, the
 * sentence of `unread` alone says why.
 */
export function rangeSays(tag: string, read: Pick<NoteRead, "since" | "fragments" | "leftOut" | "unread">): string {
  const { since, fragments, leftOut = 0, unread } = read;
  if (fragments === 0 && unread !== null) return unread;
  const count =
    fragments === 0
      ? since === null
        ? `No earlier release tag stands, and the whole history of ${tag} adds no changelog fragment, so the note is empty.`
        : `No changelog fragment was added since ${since}, so the note is empty.`
      : since === null
        ? `No earlier release tag stands, so the note holds ${fragmentsOf(fragments)} from the whole history of ${tag}.`
        : `The note holds ${fragmentsOf(fragments)} merged since ${since}.`;
  return [count, ...(leftOut === 0 ? [] : [leftOutSays(leftOut)]), ...(unread === null ? [] : [unread])].join(" ");
}

/**
 * What the dialog says and offers. Its head is "Publish" and the draft's
 * title. Until the daemon answers the ask for the note it says
 * `READING_RELEASE_SAYS` and draws no field and no box. A refusal of that
 * ask stands where a refusal stands, and the field, the box and "Publish"
 * are not offered. A note that was read stands in the field with the
 * sentence of its range above it and the box under it, ticked as the daemon
 * answered, and off with `PRERELEASE_SAYS` for a prerelease. Where the draft
 * holds a note written on GitHub, one that is not white space alone, the
 * field opens with that note, under a sentence that says so in place of the
 * range's sentence: that it stands in place of the composed note where
 * Owlery composed one, and otherwise why Owlery composed none, which claims
 * no note it did not compose. "Publish" is on
 * once the note is read and while no publish's answer is awaited. A refusal
 * of the last publish stands where a refusal stands, and the note stays.
 */
export function publishDraftWords(state: PublishDraftState): PublishDraftWords {
  const { target, read, publishing, refused } = state;
  const words = { head: `Publish ${target.title}`, repository: target.repository, tag: target.tag, says: "", note: null, latest: null, prerelease: "", submit: false };
  if (read === null) return { ...words, reading: READING_RELEASE_SAYS, refusal: "" };
  if ("refusal" in read) return { ...words, reading: "", refusal: refusalSays(read.refusal) };
  const written = read.body.trim() !== "";
  // Where no fragment was composed, the sentence keeps why: what could not be read, or that the range adds none.
  const noneWhy = read.unread ?? (read.since === null ? `No earlier release tag stands, and the whole history of ${target.tag} adds no changelog fragment, so Owlery composed no note.` : `No changelog fragment was added since ${read.since}, so Owlery composed no note.`);
  const writtenSays = read.fragments === 0 ? `The draft holds a note written on GitHub, so the field opens with it. ${noneWhy}` : "The draft holds a note written on GitHub, so the field opens with it in place of the note Owlery composed from the changelog fragments.";
  return {
    ...words,
    reading: "",
    says: written ? writtenSays : rangeSays(target.tag, read),
    note: written ? read.body : read.note,
    latest: { ticked: read.latest && !read.prerelease, enabled: !read.prerelease },
    prerelease: read.prerelease ? PRERELEASE_SAYS : "",
    refusal: refused === null ? "" : refusalSays(refused),
    submit: !publishing,
  };
}

/** The draft of a repository whose page is at `url`, as the dialog is opened on it from a closed release's row (#1261), or null where the repository's drafts, as the daemon last read them, hold none there. */
export function publishTargetOf(repository: Repository, url: string): PublishTarget | null {
  const draft = (repository.drafts ?? []).find((each) => each.url === url);
  return draft === undefined ? null : { repositoryId: repository.id, repository: repository.name, tag: draft.tag, title: draft.name === "" ? draft.tag : draft.name };
}
