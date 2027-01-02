// layer: logic
// What the dialog that publishes a draft release says and offers
// (`src/renderer/view/publish-draft.ts`, #1259 *Scope* item 8): its head, the
// wait for the note, the sentence of the note's range, the field and the
// box once the note is read, the note written on the draft on GitHub, a
// prerelease's box, the refusals of the ask for
// the note and of the publish, a daemon of an earlier build, and the draft
// a closed release's row of the dialog "Open a release" opens it on (#1261).
import { describe, expect, it } from "vitest";
import { UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import { type NoteRead, type PublishDraftState, PRERELEASE_SAYS, READING_RELEASE_SAYS, publishDraftWords, publishTargetOf, rangeSays } from "../src/renderer/view/publish-draft";
import type { DraftRelease } from "../src/shared/protocol-github";
import { PROJECT } from "./view-fixtures";

const TARGET = { repositoryId: 1, repository: "project", tag: "v0.7.0", title: "Owlery 0.7.0" };
const NOTE = "#7\n## Seven\n\nSeven's body.\n\n#8\n## Eight";
const READ: NoteRead = { note: NOTE, body: "", since: "v0.6.0", fragments: 2, unread: null, latest: true, prerelease: false };
const state = (more: Partial<PublishDraftState> = {}): PublishDraftState => ({ target: TARGET, read: null, publishing: false, refused: null, ...more });

describe("publishDraftWords", () => {
  it("heads the dialog with the draft's title, names its repository and its tag, and says it reads the release with no field, no box and Publish off until the note comes", () => {
    expect(publishDraftWords(state())).toEqual({ head: "Publish Owlery 0.7.0", repository: "project", tag: "v0.7.0", reading: READING_RELEASE_SAYS, says: "", note: null, latest: null, prerelease: "", refusal: "", submit: false });
  });

  it("shows a note that was read in the field under its range's sentence, with the box ticked as the daemon answered, and offers Publish until a publish's answer is awaited", () => {
    expect(publishDraftWords(state({ read: READ }))).toEqual({ head: "Publish Owlery 0.7.0", repository: "project", tag: "v0.7.0", reading: "", says: "The note holds the changelog fragments of 2 pull requests merged since v0.6.0.", note: NOTE, latest: { ticked: true, enabled: true }, prerelease: "", refusal: "", submit: true });
    expect(publishDraftWords(state({ read: { ...READ, latest: false } })).latest).toEqual({ ticked: false, enabled: true });
    expect(publishDraftWords(state({ read: READ, publishing: true })).submit).toBe(false);
  });

  it("opens the field with the note the draft holds on GitHub in place of the composed one, under the sentence that says so, and with the composed one where that note is white space alone (round 1, finding 1)", () => {
    const body = "Written on GitHub.\r\n\r\nA second line.";
    expect(publishDraftWords(state({ read: { ...READ, body } }))).toMatchObject({ says: "The draft holds a note written on GitHub, so the field opens with it in place of the note Owlery composed from the changelog fragments.", note: body, latest: { ticked: true, enabled: true }, submit: true });
    expect(publishDraftWords(state({ read: { ...READ, body: " \r\n" } }))).toMatchObject({ says: "The note holds the changelog fragments of 2 pull requests merged since v0.6.0.", note: NOTE });
  });

  it("opens the field with the note the draft holds on GitHub where Owlery composed none, and says why none was composed, claiming no note in its place (round 2, finding 3)", () => {
    const body = "Written on GitHub.";
    const none = { ...READ, note: "", fragments: 0, body };
    const missing = "The clone does not hold the tag v0.7.0, and none of its remotes names owner/project on GitHub, so Owlery fetched nothing and composed no note.";
    expect(publishDraftWords(state({ read: { ...none, since: null, unread: missing } }))).toMatchObject({ says: `The draft holds a note written on GitHub, so the field opens with it. ${missing}`, note: body });
    expect(publishDraftWords(state({ read: { ...none, unread: null } }))).toMatchObject({ says: "The draft holds a note written on GitHub, so the field opens with it. No changelog fragment was added since v0.6.0, so Owlery composed no note.", note: body });
    expect(publishDraftWords(state({ read: { ...none, since: null, unread: null } })).says).toBe("The draft holds a note written on GitHub, so the field opens with it. No earlier release tag stands, and the whole history of v0.7.0 adds no changelog fragment, so Owlery composed no note.");
  });

  it("leaves a prerelease's box unticked and off, with the sentence that GitHub marks no prerelease latest", () => {
    const words = publishDraftWords(state({ read: { ...READ, latest: true, prerelease: true } }));
    expect(words.latest).toEqual({ ticked: false, enabled: false });
    expect(words.prerelease).toBe(PRERELEASE_SAYS);
    expect(words.submit).toBe(true);
  });

  it("shows a refused ask for the note where a refusal stands and offers no field, no box and no Publish, in the window's words for a daemon of an earlier build", () => {
    const refused = publishDraftWords(state({ read: { refusal: { message: "The release v0.7.0 of owner/project is published already, so Owlery composes no note." } } }));
    expect(refused).toMatchObject({ reading: "", says: "", note: null, latest: null, refusal: "The release v0.7.0 of owner/project is published already, so Owlery composes no note.", submit: false });
    expect(publishDraftWords(state({ read: { refusal: { message: "unknown request type composeReleaseNote", unknown: true } } })).refusal).toBe(UNKNOWN_REQUEST_SAYS);
  });

  it("shows a refused publish where a refusal stands, keeps the note and offers Publish again, in the window's words for a daemon of an earlier build", () => {
    const words = publishDraftWords(state({ read: READ, refused: { message: "HTTP 422: Validation Failed" } }));
    expect(words).toMatchObject({ note: NOTE, refusal: "HTTP 422: Validation Failed", submit: true });
    expect(publishDraftWords(state({ read: READ, refused: { message: "unknown request type publishDraftRelease", unknown: true } })).refusal).toBe(UNKNOWN_REQUEST_SAYS);
  });
});

describe("rangeSays", () => {
  it("names the tag the range starts after and how many pull requests' fragments the note holds, one or several", () => {
    expect(rangeSays("v0.7.0", { since: "v0.6.0", fragments: 1, unread: null })).toBe("The note holds the changelog fragment of 1 pull request merged since v0.6.0.");
    expect(rangeSays("v0.7.0", { since: "v0.6.0", fragments: 3, unread: null })).toBe("The note holds the changelog fragments of 3 pull requests merged since v0.6.0.");
  });

  it("says that no earlier release tag stands where the range is the tag's whole history", () => {
    expect(rangeSays("v0.1.0", { since: null, fragments: 2, unread: null })).toBe("No earlier release tag stands, so the note holds the changelog fragments of 2 pull requests from the whole history of v0.1.0.");
    expect(rangeSays("v0.1.0", { since: null, fragments: 0, unread: null })).toBe("No earlier release tag stands, and the whole history of v0.1.0 adds no changelog fragment, so the note is empty.");
  });

  it("says that the range adds no fragment since its first tag", () => {
    expect(rangeSays("v0.7.0", { since: "v0.6.0", fragments: 0, unread: null })).toBe("No changelog fragment was added since v0.6.0, so the note is empty.");
  });

  it("says how many parts of the fragments the note leaves out and why, before what could not be read, and nothing of it where none is or where a daemon of an earlier build does not say (#2088)", () => {
    const range = "The note holds the changelog fragments of 2 pull requests merged since v0.6.0.";
    const read = { since: "v0.6.0", fragments: 2, unread: null };
    expect(rangeSays("v0.7.0", { ...read, leftOut: 1 })).toBe(`${range} It leaves out 1 part, which names a finding put off to you that no record says is fixed. The field shows where.`);
    expect(rangeSays("v0.7.0", { ...read, leftOut: 2, unread: "One is no text." })).toBe(`${range} It leaves out 2 parts, each of which names a finding put off to you that no record says is fixed. The field shows where. One is no text.`);
    expect([rangeSays("v0.7.0", { ...read, leftOut: 0 }), rangeSays("v0.7.0", read)]).toEqual([range, range]);
  });

  it("says what could not be read after the count, and alone where the note holds no fragment", () => {
    const unread = "The changelog fragment of 1797000009-nine is no text git can show, so the note leaves it out.";
    expect(rangeSays("v0.7.0", { since: "v0.6.0", fragments: 2, unread })).toBe(`The note holds the changelog fragments of 2 pull requests merged since v0.6.0. ${unread}`);
    const missing = "The clone does not hold the tag v0.7.0, and none of its remotes names owner/project on GitHub, so Owlery fetched nothing and composed no note.";
    expect(rangeSays("v0.7.0", { since: null, fragments: 0, unread: missing })).toBe(missing);
  });
});

describe("publishTargetOf", () => {
  const draft = (tag: string, name: string): DraftRelease => ({ name, tag, url: `https://github.com/owner/project/releases/tag/untagged-${tag}`, createdAt: "2026-12-12T10:20:00Z" });

  it("gives the draft at the address a closed release's row holds, named by its title or by its tag where it has none, and nothing where the drafts hold none there", () => {
    const repository = { ...PROJECT, id: 4, name: "tool", drafts: [draft("v0.3.0", "Release 0.3.0"), draft("v0.2.1", "")] };
    expect(publishTargetOf(repository, draft("v0.3.0", "").url)).toEqual({ repositoryId: 4, repository: "tool", tag: "v0.3.0", title: "Release 0.3.0" });
    expect(publishTargetOf(repository, draft("v0.2.1", "").url)).toEqual({ repositoryId: 4, repository: "tool", tag: "v0.2.1", title: "v0.2.1" });
    expect(publishTargetOf(repository, draft("v0.1.0", "").url)).toBeNull();
    expect(publishTargetOf({ ...PROJECT }, draft("v0.3.0", "").url)).toBeNull();
  });
});
