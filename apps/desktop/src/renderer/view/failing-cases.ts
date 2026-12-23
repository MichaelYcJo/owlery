// The inbox's group of the cases that fail on this machine (#1587), apart
// from the page that draws it: which cases it holds, in which order, what
// its head and each row say, and what the status line says once a row's
// issue is on the clipboard. A case is one that the broad gates of two
// branches or more failed, as the daemon sends it with each repository
// (`Repository.failingCases`). It is no work item, so the group stands after
// the states' groups and before the drafts' group, joins none of the lines'
// keys, and counts in no sentence of the inbox. The issue a row proposes is
// `../failing-case-issue`'s. Like every module of this folder, it draws
// nothing.
import type { FailingCase, Repository } from "../../shared/protocol-repository";
import type { StateFilter } from "./lists";
import { ageOf } from "./words";

/** The head of the group of the cases that fail on this machine. */
export const FAILING_HEAD = "Failing on this machine";

/** What a row says in the place of a case's name, for a failure of its file outside every case. */
export const OUTSIDE_A_CASE = "Outside a case";

/** The words of a row's button, and what it says to a pointer and to a screen reader. */
export const COPY_ISSUE = "Copy issue";
export const COPY_ISSUE_SAYS = "Puts an issue for this case on the clipboard";

/** One case's row: what it names, its file, its repository's id and its name, how long ago its newest failure started, the sentence before its branches, each branch the newest first, the first line of its newest message or null, and the case and repository the row's issue is made from. */
export interface FailingRow {
  name: string;
  file: string;
  repositoryId: number;
  repository: string;
  age: string;
  branchesSay: string;
  branches: string[];
  message: string | null;
  failing: FailingCase;
}

/** The group of the cases that fail on this machine: its head and its rows, the newest failure first. */
export interface FailingGroup {
  heading: string;
  rows: FailingRow[];
}

/** The key a case's name is ordered by: the failure outside every case before every name. */
const nameOrder = (name: string | null): string => (name === null ? "0" : `1${name}`);

/** The sentence before a row's branches. */
export function branchesSay(count: number): string {
  return `Failed in the broad gates of ${count} branches:`;
}

/**
 * The group of the cases that fail on this machine the repositories give,
 * or null where it is not drawn: where a state is chosen or a search is
 * typed, and where no repository holds a case. It holds the cases of every
 * repository the daemon keeps, the one the sidebar hides among them. A
 * repository the daemon sent no `failingCases` for, as a daemon of an
 * earlier build sends none, holds none. The rows stand the newest failure
 * first, then by file, then by name with a failure outside every case first,
 * then by repository. `now` is the time in milliseconds.
 */
export function failingGroup(repositories: readonly Repository[], query: string, filter: StateFilter, now: number): FailingGroup | null {
  if (query !== "" || filter !== "all") return null;
  const entries = repositories.flatMap((repository) => (repository.failingCases ?? []).map((failing) => ({ failing, repositoryId: repository.id, repository: repository.name, at: failing.branches[0]?.startedAt ?? 0 })));
  if (entries.length === 0) return null;
  entries.sort((a, b) => {
    if (a.at !== b.at) return b.at - a.at;
    const keys: [string, string][] = [
      [a.failing.file, b.failing.file],
      [nameOrder(a.failing.name), nameOrder(b.failing.name)],
      [a.repository, b.repository],
    ];
    for (const [x, y] of keys) if (x !== y) return x < y ? -1 : 1;
    return 0;
  });
  const rows = entries.map(({ failing, repositoryId, repository, at }) => ({
    name: failing.name ?? OUTSIDE_A_CASE,
    file: failing.file,
    repositoryId,
    repository,
    age: ageOf(at, now),
    branchesSay: branchesSay(failing.branches.length),
    branches: failing.branches.map(({ branch }) => branch),
    message: failing.message,
    failing,
  }));
  return { heading: FAILING_HEAD, rows };
}

/** What the status line says once a row's issue stands on the clipboard. */
export function issueCopiedSays(row: Pick<FailingRow, "failing">): string {
  const what = row.failing.name === null ? `the failure outside every case of ${row.failing.file}` : row.failing.name;
  return `An issue for ${what} is on the clipboard.`;
}
