// The inbox's group of draft releases, apart from the page that draws it:
// which drafts it holds, in which order, what its head and each row say, and
// the sentence of a repository whose latest read of GitHub failed. A draft is
// no work item, so the group stands after the states' groups and joins none
// of the lines' keys. Like every module of this folder, it draws nothing.
import type { Repository } from "../../shared/protocol-repository";
import type { StateFilter } from "./lists";
import { ageOf } from "./words";

/** The head of the group of draft releases. */
export const DRAFTS_HEAD = "Draft releases";

/** What a press on a row says to a pointer and to a screen reader. */
export const DRAFT_OPENS = "Opens the draft on GitHub, where it is edited and published";

/** One draft's row: the release's title, or its tag where GitHub gave no title, its tag, its repository's name, how long ago it was made, and the address of its page. */
export interface DraftRow {
  title: string;
  tag: string;
  repository: string;
  age: string;
  url: string;
}

/** The group of draft releases: its rows, the newest first, and one sentence for each repository whose latest read failed while the group holds a draft of it. */
export interface DraftGroup {
  heading: string;
  rows: DraftRow[];
  notes: string[];
}

/** The time a text gives in milliseconds, or null where it gives none. */
function timeOf(createdAt: string): number | null {
  const time = Date.parse(createdAt);
  return Number.isNaN(time) ? null : time;
}

/** A failure as one sentence: the daemon writes it as a clause with no capital, and the window's own words are the sentence's start, so it ends in a full stop where it has none. */
function sentenceEnd(failure: string): string {
  const text = failure.trim();
  return /[.?!]$/u.test(text) ? text : `${text}.`;
}

/**
 * The group of draft releases the repositories give, or null where it is not
 * drawn: where a state is chosen or a search is typed, and where no
 * repository holds a draft. It holds the drafts of every repository the
 * daemon keeps, the one the sidebar hides among them, the newest first by
 * when GitHub made them and two made at one time in the order given. A
 * repository the daemon sent no `drafts` for, as a daemon of an earlier
 * build sends none, holds no draft. Where a repository's latest read failed
 * and the group holds a draft of it, a sentence says when GitHub was last
 * read for it and why the latest read failed, one for each such repository
 * in the daemon's order. `now` is the time in milliseconds.
 */
export function draftGroup(repositories: readonly Repository[], query: string, filter: StateFilter, now: number): DraftGroup | null {
  if (query !== "" || filter !== "all") return null;
  // A draft whose time GitHub gave unreadably stands last, and says no age.
  const rows = repositories
    .flatMap((repository) => (repository.drafts ?? []).map((draft) => ({ draft, repository, at: timeOf(draft.createdAt) })))
    .sort((a, b) => {
      const [first, second] = [a.at ?? Number.NEGATIVE_INFINITY, b.at ?? Number.NEGATIVE_INFINITY];
      return first === second ? 0 : second > first ? 1 : -1;
    })
    .map(({ draft, repository, at }) => ({ title: draft.name === "" ? draft.tag : draft.name, tag: draft.tag, repository: repository.name, age: ageOf(at, now), url: draft.url }));
  if (rows.length === 0) return null;
  const notes = repositories.flatMap((repository) => {
    if (repository.draftsFailure === undefined || (repository.drafts ?? []).length === 0) return [];
    const read = repository.draftsReadAt === undefined ? "" : ` ${ageOf(repository.draftsReadAt, now)} ago`;
    return [`GitHub was last read for ${repository.name}${read}, and the latest read failed: ${sentenceEnd(repository.draftsFailure)}`];
  });
  return { heading: DRAFTS_HEAD, rows, notes };
}
