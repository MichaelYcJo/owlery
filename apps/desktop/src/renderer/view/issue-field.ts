// The "Issue" field of the "New work item" form, apart from the page that
// draws it: its list of a repository's open issues, the read of one issue by
// its number, the search of GitHub for the words typed, what the field says,
// its keys and its pick. Like every module of this folder, it draws nothing.
import type { ListedIssue } from "../../shared/protocol-github";
import type { WorkItem } from "../../shared/protocol-work-item";
import { NOT_ANSWERED_SAYS } from "./connection";

/** An issue as a read of one gives it (../../shared/protocol, `readIssue`): what a list gives, and its state. */
export type ReadIssue = ListedIssue & { state: "open" | "closed" };

/** What the "Issue" field of the form holds of its list of the repository's open issues, at one opening: not asked yet, asked, the issues the daemon listed, the newest with whether it cut them and the ones assigned to the person, or the sentence of its refusal, with whether a list asked again could answer otherwise, which it cannot where the daemon is of a build that lists no issues. */
export type IssueList = { state: "unasked" } | { state: "listing" } | { state: "listed"; issues: ListedIssue[]; assigned: ListedIssue[]; cut: boolean } | { state: "refused"; says: string; again: boolean };

/** What the field holds of the read of one issue by its number: asked, the issue read, or the sentence of its refusal. */
export type IssueRead = { state: "reading" } | { state: "read"; issue: ReadIssue } | { state: "refused"; says: string };

/** What the field holds of the search of GitHub for one words typed, at one opening of the form, kept by the words: asked, the issues the search found in `gh`'s order with whether they are as many as the daemon asks for, or the sentence of its refusal. */
export type IssueSearch = { state: "searching" } | { state: "found"; issues: ListedIssue[]; cut: boolean } | { state: "refused"; says: string };

/** No search asked at an opening. */
const NO_SEARCHES: ReadonlyMap<string, IssueSearch> = new Map();

/** The group a row of the field's list stands in: the issues assigned to the person, the newest, which a read of a number joins, and the issues GitHub's search found that neither holds. */
export type IssueGroup = "assigned" | "newest" | "found";

/** A row of the field's list: the issue's number, its title and its address, its labels and its assignees' logins in one text, the name of the work item the window holds that carries the issue, or null, whether the issue is closed, which only a read reaches, and the group it stands in. */
export interface IssueRow {
  number: number;
  title: string;
  url: string;
  facts: string;
  carriedBy: string | null;
  closed: boolean;
  group: IssueGroup;
}

/** What the field says where the daemon is of a build that lists no issues: its refusal says it does not know the request, or the window's wait ended the request unanswered (`answerWaits`). */
export const ISSUES_OLDER_SAYS = `Owlery's background process is from another build and lists no issues. Choose "Restart Daemon…" from the menu to replace it.`;

/** What the field says, after the words typed match no listed issue, where the daemon is of a build that searches no issues: its refusal of a search says it does not know the request, or the window's wait ended it. */
export const SEARCH_OLDER_SAYS = `Owlery's background process is from another build and searches no issues. Choose "Restart Daemon…" from the menu to replace it.`;

/** What the field says where the repository the form names lacks the records place, which the creation from an issue writes the issue's record into. */
export const ISSUE_NEEDS_RECORDS = `A work item picked from an issue needs the records place, which this repository does not hold yet. "Records and check…" in its menu sets it up.`;

/** The sentence a refusal of a list, a search or a read of issues is shown with, and whether it says the daemon is of an earlier build, which does not know the request. */
export function issueRefusal(refusal: { message: string; unknown?: true }): { says: string; older: boolean } {
  const older = refusal.unknown === true || refusal.message === NOT_ANSWERED_SAYS;
  return { says: older ? ISSUES_OLDER_SAYS : refusal.message, older };
}

/** The repository, as `owner/name`, and the number an issue's address on GitHub names, or null for a text that is no issue's address, such as a pull request's. */
export function issueAddress(text: string): { repo: string; number: number } | null {
  const found = /^https?:\/\/[^/\s]+\/([^/\s]+\/[^/\s]+)\/issues\/([0-9]+)\/?(?:[?#]\S*)?$/u.exec(text.trim());
  if (!found) return null;
  const number = Number(found[2]);
  return Number.isSafeInteger(number) && number >= 1 ? { repo: found[1] ?? "", number } : null;
}

/** The issue a text typed in the field names by its number: `7` or `#7`, with no repository, or an issue's address, with the repository it names. Null where the text names none, so its words filter the list. */
export function typedIssue(text: string): { number: number; repo: string | null } | null {
  const typed = /^#?([0-9]+)$/u.exec(text.trim());
  if (!typed) return issueAddress(text);
  const number = Number(typed[1]);
  return Number.isSafeInteger(number) && number >= 1 ? { number, repo: null } : null;
}

/** Whether an issue's address names the repository `repo`, as GitHub names one, whatever the case of its letters. */
function ofRepository(url: string, repo: string): boolean {
  return issueAddress(url)?.repo.toLowerCase() === repo.toLowerCase();
}

/** A row of the list for an issue, in its group, with the work item of `carriers` that carries the issue's address. */
function issueRow(issue: ListedIssue, closed: boolean, carriers: readonly Pick<WorkItem, "title" | "issue">[], group: IssueGroup = "newest"): IssueRow {
  const facts = [issue.labels.join(", "), issue.assignees.join(", ")].filter((part) => part !== "").join(" · ");
  return { number: issue.number, title: issue.title, url: issue.url, facts, carriedBy: carriers.find((carrier) => carrier.issue?.url === issue.url)?.title ?? null, closed, group };
}

/** The listed issues in the order the list shows them, each once: the ones assigned to the person first, in the daemon's order, then the newest that are not among them. */
function listedIssues(list: IssueList): { issue: ListedIssue; group: "assigned" | "newest" }[] {
  if (list.state !== "listed") return [];
  const mine = new Set(list.assigned.map((issue) => issue.url));
  return [...list.assigned.map((issue) => ({ issue, group: "assigned" as const })), ...list.issues.filter((issue) => !mine.has(issue.url)).map((issue) => ({ issue, group: "newest" as const }))];
}

/** The words the field searches for the text typed: the text with the spaces around and between its words cut to one, or "" for none. */
function searchWords(typed: string): string {
  return typed.trim().split(/\s+/u).join(" ");
}

/** The search kept for the words of the text typed, where the text names no issue by its number or its address and holds words. */
function typedSearch(typed: string, searches: ReadonlyMap<string, IssueSearch>): { words: string; search: IssueSearch | undefined } | null {
  const words = searchWords(typed);
  return words === "" || typedIssue(typed) !== null ? null : { words, search: searches.get(words) };
}

/**
 * The rows of the field's list for the text typed in it, the issues
 * assigned to the person first, then the newest, then the issues GitHub's
 * search found for the words typed, each issue once. A typed number or
 * address names one issue: the listed one of that number, or else the one
 * the read of that number gave, which may be closed, and none where the
 * address names another repository than the issue's own. Otherwise every
 * word typed filters the listed issues by the number, the title, a label or
 * an assignee's login, whatever the case of its letters, and after them
 * stands each issue the search of `searches` for those words found that no
 * row before it holds by its address and whose address names the repository
 * the listed issues name, in `gh`'s order. Each row names the
 * work item of `carriers`, the work items the window holds, that carries the
 * issue's address, and the issue can still be picked.
 */
export function issueRows(list: IssueList, typed: string, reads: ReadonlyMap<number, IssueRead>, carriers: readonly Pick<WorkItem, "title" | "issue">[], searches: ReadonlyMap<string, IssueSearch> = NO_SEARCHES): IssueRow[] {
  const listed = listedIssues(list);
  const asked = typedIssue(typed);
  if (asked !== null) {
    const fits = (url: string): boolean => asked.repo === null || ofRepository(url, asked.repo);
    const held = listed.find(({ issue }) => issue.number === asked.number && fits(issue.url));
    if (held) return [issueRow(held.issue, false, carriers, held.group)];
    const read = reads.get(asked.number);
    return read?.state === "read" && fits(read.issue.url) ? [issueRow(read.issue, read.issue.state === "closed", carriers)] : [];
  }
  const words = typed.trim().toLowerCase().split(/\s+/u).filter((word) => word !== "");
  const rows = listed.filter(({ issue }) => words.every((word) => [`#${String(issue.number)}`, issue.title, ...issue.labels, ...issue.assignees].some((text) => text.toLowerCase().includes(word)))).map(({ issue, group }) => issueRow(issue, false, carriers, group));
  const search = typedSearch(typed, searches)?.search;
  const repo = listedRepository(list);
  if (search?.state !== "found" || repo === null) return rows;
  const shown = new Set(rows.map((row) => row.url));
  // gh joins its own `repo:` to the words, and words such as `x ) OR ( y` reach past it, so a found issue stands only where its address names the repository the listed issues name, as a typed address must.
  return [...rows, ...search.issues.filter((issue) => !shown.has(issue.url) && ofRepository(issue.url, repo)).map((issue) => issueRow(issue, false, carriers, "found"))];
}

/** The words that stand above the first row of each group of the list. */
const ISSUE_GROUP_HEADS: Record<IssueGroup, string> = { assigned: "Assigned to you", newest: "Newest open issues", found: "Found on GitHub" };

/** The words that stand above a row of the list: its group's words above the first row of the group, "Assigned to you", "Newest open issues" or "Found on GitHub", and nothing above any row where every row is of the newest. */
export function issueRowHead(rows: readonly IssueRow[], at: number): string {
  const row = rows[at];
  if (row === undefined || rows[at - 1]?.group === row.group) return "";
  return row.group === "newest" && rows.every((each) => each.group === "newest") ? "" : ISSUE_GROUP_HEADS[row.group];
}

/** The repository the listed issues' addresses name, where the list holds one. */
function listedRepository(list: IssueList): string | null {
  const first = listedIssues(list)[0]?.issue;
  return first === undefined ? null : (issueAddress(first.url)?.repo ?? null);
}

/** The words the field asks the daemon to search for the text typed, cut as `searchWords` cuts them: where the list is read, the text names no issue by its number or its address, the daemon has not refused a search as a request it does not know (`unknown`), and the field has not asked for those words at this opening, or the search it asked was refused, so words typed again are searched again. Null otherwise. */
export function issueToSearch(list: IssueList, typed: string, searches: ReadonlyMap<string, IssueSearch>, unknown: boolean): string | null {
  if (list.state !== "listed" || unknown) return null;
  const asked = typedSearch(typed, searches);
  return asked === null || (asked.search !== undefined && asked.search.state !== "refused") ? null : asked.words;
}

/** The number the field asks the daemon to read for the text typed: a typed number or address that no listed issue holds and that the field has not asked for at this opening, and not an address of another repository than the one the listed issues name. Null otherwise. */
export function issueToRead(list: IssueList, typed: string, reads: ReadonlyMap<number, IssueRead>): number | null {
  const asked = typedIssue(typed);
  if (asked === null || reads.has(asked.number)) return null;
  if (list.state !== "listed") return asked.number;
  const listedRepo = listedRepository(list);
  if (asked.repo !== null && listedRepo !== null && listedRepo.toLowerCase() !== asked.repo.toLowerCase()) return null;
  return listedIssues(list).some(({ issue }) => issue.number === asked.number) ? null : asked.number;
}

/** The head of the list: the repository the listed issues' addresses name, where the list holds one. */
export function issueListHead(list: IssueList): string {
  const repo = listedRepository(list);
  return repo === null ? "" : `Open issues of ${repo}`;
}

/** What stands under the list's last row: for the words typed, that the search of GitHub for them is under way, or that it found as many issues as the daemon asks for; and with nothing typed, where the daemon cut the newest open issues, how many of them the list holds and that words search them all, or a number reaches another. */
export function issueListFoot(list: IssueList, typed: string, searches: ReadonlyMap<string, IssueSearch> = NO_SEARCHES): string {
  const asked = typedSearch(typed, searches);
  if (asked?.search?.state === "searching") return `Searching GitHub for "${asked.words}"…`;
  if (asked?.search?.state === "found" && asked.search.cut) return `The first ${String(asked.search.issues.length)} issues GitHub's search found. Type more words for fewer.`;
  return list.state === "listed" && list.cut && typed.trim() === "" ? `The ${String(list.issues.length)} newest open issues. Type words to search them all, or a number.` : "";
}

/**
 * What the field says under itself, and whether it offers "List again":
 * first, of each issue `picked` that is closed, that it is closed; then why the list
 * could not be read, with "List again" where the refusal says another list
 * could answer otherwise; that it lists; for a typed number or address, that
 * it is read, why the read was refused, as for a pull request's number, or
 * that the address is of another repository than the issues the daemon
 * reads; that the repository has no open issue; and, for words typed that
 * no row answers, why the search of `searches` for them was refused, that no
 * open issue matches them once the search found none, or, where the daemon
 * refused a search as a request it does not know (`unknown`), that no
 * listed issue matches them and that the daemon searches no issues. Where
 * `recordsLacking` says the repository lacks the records place, that
 * sentence follows.
 */
export function issueSays(list: IssueList, typed: string, reads: ReadonlyMap<number, IssueRead>, rows: readonly IssueRow[], picked: readonly IssueRow[], recordsLacking: boolean, searches: ReadonlyMap<string, IssueSearch> = NO_SEARCHES, unknown = false): { text: string; again: boolean } {
  const closed = picked.flatMap((row) => (row.closed ? [`#${String(row.number)} is closed.`] : []));
  const said = (first: string, again = false) => ({ text: [...closed, first, recordsLacking ? ISSUE_NEEDS_RECORDS : ""].filter((part) => part !== "").join(" "), again });
  if (list.state === "refused") return said(list.says, list.again);
  if (list.state === "listing") return said("Listing the open issues…");
  const asked = typedIssue(typed);
  if (asked !== null) {
    if (rows.length > 0) return said("");
    const read = reads.get(asked.number);
    if (read?.state === "reading") return said(`Reading #${String(asked.number)}…`);
    if (read?.state === "refused") return said(read.says);
    const of = (read?.state === "read" ? issueAddress(read.issue.url)?.repo : undefined) ?? listedRepository(list);
    return said(asked.repo !== null && of !== null && of.toLowerCase() !== asked.repo.toLowerCase() ? `${typed.trim()} is an issue of ${asked.repo}, and the issues read here are of ${of}.` : "");
  }
  if (list.state !== "listed") return said("");
  if (typed.trim() === "") return said(listedIssues(list).length === 0 ? "The repository has no open issue. Type the number of a closed one." : "");
  const search = typedSearch(typed, searches);
  if (rows.length > 0 || search === null) return said("");
  if (unknown) return said(`No listed issue matches "${search.words}". Type a number for another. ${SEARCH_OLDER_SAYS}`);
  if (search.search?.state === "refused") return said(search.search.says);
  return said(search.search?.state === "found" ? `No open issue matches "${search.words}". Type a number for another.` : "");
}

/** What a key in the "Issue" field does (`issueKey`): open the list, move its highlight to a row or to none, pick a row in place of the pick, add a row to the pick, or close the list. */
export type IssueKeyAct = { act: "open" } | { act: "move"; to: number | null } | { act: "pick"; at: number } | { act: "add"; at: number } | { act: "close" };

/** What a key in the field does: where the list is closed, ↓ opens it, and every other key is the dialog's, so Return presses "Create" and Escape closes the form. While it is open, ↓ and ↑ move the highlight among `count` rows from `active`, the highlighted row or null for none, Return picks the highlighted row in place of the pick, ⌘Return (`command`) adds it to the pick, and either closes the list where no row is highlighted, and Escape closes the list. Null for a key the field leaves to the dialog. */
export function issueKey(key: string, open: boolean, count: number, active: number | null, command = false): IssueKeyAct | null {
  if (!open) return key === "ArrowDown" ? { act: "open" } : null;
  if (key === "ArrowDown") return { act: "move", to: count === 0 ? null : active === null ? 0 : Math.min(active + 1, count - 1) };
  if (key === "ArrowUp") return { act: "move", to: count === 0 ? null : active === null ? count - 1 : Math.max(active - 1, 0) };
  if (key === "Enter") return active !== null && active < count ? { act: command ? "add" : "pick", at: active } : { act: "close" };
  if (key === "Escape") return { act: "close" };
  return null;
}

/** The issues picked once the person picked `row`: `row` alone in place of the pick, or, where `add` says ⌘ was held, the pick with `row` after it, which an issue already picked does not join twice. */
export function issuePick(picked: readonly IssueRow[], row: IssueRow, add: boolean): IssueRow[] {
  if (!add) return [row];
  return picked.some(({ number }) => number === row.number) ? [...picked] : [...picked, row];
}

/** The row highlighted once the text typed changed: the first, where something is typed and a row matches, so Return picks it, and none for an empty field, where ↓ highlights the first. */
export function issueActive(typed: string, count: number): number | null {
  return typed.trim() !== "" && count > 0 ? 0 : null;
}
