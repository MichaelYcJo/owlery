// A person's press that publishes a draft release from the inbox (H1 and H2
// of #1259): the window's ask for the note the daemon composes from the
// release's changelog fragments and the daemon's answer, and the window's
// publish and the daemon's answer, which `protocol.ts` carries. The daemon's
// subject is `daemon/daemon-publish-draft.ts`.

/** The window asks for the note of the draft of `tag` in the repository of `repositoryId`, as the dialog opens (H1). */
export interface ComposeReleaseNote {
  type: "composeReleaseNote";
  requestId: number;
  repositoryId: number;
  tag: string;
}

/**
 * The daemon's answer to a `composeReleaseNote` (H1): `note` is the text of
 * H3, empty where the range holds no fragment or the composition failed;
 * `since` the release tag the range starts after, null where none is
 * reachable; `fragments` how many fragments the note holds; `leftOut` how many parts
 * of them it gives no word of, since each names a finding put off to the
 * person as `exposes` that no record says is fixed, which a daemon of an
 * earlier build does not say; `unread` one
 * sentence of what could not be read, null where all read; `latest` the
 * default of the box "Mark as the latest release"; `prerelease` whether
 * GitHub holds the draft as a prerelease; `body` the note the draft holds on
 * GitHub now, as the press's own read gives it, empty where it holds none.
 */
export interface ReleaseNoteComposed {
  type: "releaseNoteComposed";
  requestId: number;
  repositoryId: number;
  tag: string;
  note: string;
  body: string;
  since: string | null;
  fragments: number;
  leftOut?: number;
  unread: string | null;
  latest: boolean;
  prerelease: boolean;
}

/** The window publishes the draft of `tag` with the note and the box the dialog holds (H2), and the `body` H1 answered the dialog with, which the daemon refuses the publish on where GitHub holds another note now. */
export interface PublishDraftRelease {
  type: "publishDraftRelease";
  requestId: number;
  repositoryId: number;
  tag: string;
  note: string;
  body: string;
  latest: boolean;
}

/** The daemon's answer once GitHub published the draft (H2). */
export interface DraftReleasePublished {
  type: "draftReleasePublished";
  requestId: number;
  repositoryId: number;
  tag: string;
}
