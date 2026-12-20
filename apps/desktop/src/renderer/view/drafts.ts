// The inbox's group of draft releases, apart from the page that draws it:
// which drafts and which failed tags it holds, in which order, what its head
// and each row say, and the sentences of a repository whose latest read of
// GitHub failed. A failed tag is a tag whose run at its push did not pass and
// that no release names, so the release's build is missing; its row stands
// before the drafts' rows. A draft and a failed tag are no work item, so the
// group stands after the states' groups and joins none of the lines' keys.
// Like every module of this folder, it draws nothing.
import type { Repository } from "../../shared/protocol-repository";
import type { StateFilter } from "./lists";
import { ageOf } from "./words";

/** The head of the group of draft releases. */
export const DRAFTS_HEAD = "Draft releases";

/** What a press on a draft's row says to a pointer and to a screen reader. */
export const DRAFT_OPENS = "Opens the draft on GitHub, where it is edited and published";

/** What a press on a failed tag's row says to a pointer and to a screen reader. */
export const FAILED_TAG_OPENS = "Opens the run on GitHub, where it can be run again";

/** One draft's row: the release's title, or its tag where GitHub gave no title, its tag, its repository's id and name, how long ago it was made, and the address of its page. The repository's id is what the row's "Publish…" asks the daemon about (./publish-draft). */
export interface DraftRow {
  title: string;
  tag: string;
  repositoryId: number;
  repository: string;
  age: string;
  url: string;
}

/** One failed tag's row: the sentence that names the workflow, says how its run ended and that no draft stands, the tag, its repository's name, how long ago the run ended, and the address of the run's page. */
export interface FailedTagRow {
  says: string;
  tag: string;
  repository: string;
  age: string;
  url: string;
}

/** The group of draft releases: the failed tags' rows and the drafts' rows, each the newest first, and the sentences of each repository whose latest read failed while the group holds a row of that read. */
export interface DraftGroup {
  heading: string;
  failed: FailedTagRow[];
  rows: DraftRow[];
  notes: string[];
}

/** The time a text gives in milliseconds, or null where it gives none. */
function timeOf(text: string): number | null {
  const time = Date.parse(text);
  return Number.isNaN(time) ? null : time;
}

/** The entries the newest first by their time, two at one time in the order given, and one whose time GitHub gave unreadably last. */
function newestFirst<T extends { at: number | null }>(entries: T[]): T[] {
  return entries.sort((a, b) => {
    const [first, second] = [a.at ?? Number.NEGATIVE_INFINITY, b.at ?? Number.NEGATIVE_INFINITY];
    return first === second ? 0 : second > first ? 1 : -1;
  });
}

/** A failure as one sentence: the daemon writes it as a clause with no capital, and the window's own words are the sentence's start, so it ends in a full stop where it has none. */
function sentenceEnd(failure: string): string {
  const text = failure.trim();
  return /[.?!]$/u.test(text) ? text : `${text}.`;
}

/** How a run ended, in words, from its check suite's conclusion as GitHub spells it; a conclusion of no other word did not pass. */
function endedAs(conclusion: string): string {
  if (conclusion === "FAILURE") return "failed";
  if (conclusion === "CANCELLED") return "was cancelled";
  if (conclusion === "TIMED_OUT") return "timed out";
  return "did not pass";
}

/** The sentence of a repository's failed read, opened by `what`, with how long ago the read was where the daemon sent that. */
function failedRead(what: string, readAt: number | undefined, failure: string, now: number): string {
  const read = readAt === undefined ? "" : ` ${ageOf(readAt, now)} ago`;
  return `${what}${read}, and the latest read failed: ${sentenceEnd(failure)}`;
}

/**
 * The group of draft releases the repositories give, or null where it is not
 * drawn: where a state is chosen or a search is typed, and where no
 * repository holds a draft or a failed tag. It holds the failed tags and the
 * drafts of every repository the daemon keeps, the one the sidebar hides
 * among them. The failed tags stand first, the newest first by when GitHub
 * last updated the run's suite, then the drafts, the newest first by when
 * GitHub made them; in each, two at one time keep the order given, and one
 * whose time GitHub gave unreadably stands last and says no age. A
 * repository the daemon sent no `drafts` or no `failedTags` for, as a daemon
 * of an earlier build sends neither, holds none of them. For each repository,
 * in the daemon's order, where its latest read of the drafts failed and the
 * group holds a draft of it, a sentence says when GitHub was last read for it
 * and why that read failed, and where its latest read of the runs at its tags
 * failed and the group holds a failed tag of it, a sentence after it says the
 * same of that read. `now` is the time in milliseconds.
 */
export function draftGroup(repositories: readonly Repository[], query: string, filter: StateFilter, now: number): DraftGroup | null {
  if (query !== "" || filter !== "all") return null;
  const failed = newestFirst(repositories.flatMap((repository) => (repository.failedTags ?? []).map((tag) => ({ tag, repository, at: timeOf(tag.endedAt) })))).map(({ tag, repository, at }) => ({
    says: `The run of ${tag.workflow} ${endedAs(tag.conclusion)}, and no draft stands`,
    tag: tag.tag,
    repository: repository.name,
    age: ageOf(at, now),
    url: tag.url,
  }));
  const rows = newestFirst(repositories.flatMap((repository) => (repository.drafts ?? []).map((draft) => ({ draft, repository, at: timeOf(draft.createdAt) })))).map(({ draft, repository, at }) => ({
    title: draft.name === "" ? draft.tag : draft.name,
    tag: draft.tag,
    repositoryId: repository.id,
    repository: repository.name,
    age: ageOf(at, now),
    url: draft.url,
  }));
  if (failed.length === 0 && rows.length === 0) return null;
  const notes = repositories.flatMap((repository) => [
    ...(repository.draftsFailure === undefined || (repository.drafts ?? []).length === 0 ? [] : [failedRead(`GitHub was last read for ${repository.name}`, repository.draftsReadAt, repository.draftsFailure, now)]),
    ...(repository.failedTagsFailure === undefined || (repository.failedTags ?? []).length === 0 ? [] : [failedRead(`The runs at the tags of ${repository.name} were last read`, repository.failedTagsReadAt, repository.failedTagsFailure, now)]),
  ]);
  return { heading: DRAFTS_HEAD, failed, rows, notes };
}
