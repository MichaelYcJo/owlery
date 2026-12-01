// What the window says and sends, apart from the page that shows it, so the
// cases can read it without a browser. The kinds of pane, with their labels,
// are the daemon's list from `ready`: nothing here names one.
import { planWarning } from "../shared/machine";
import { BASE_FETCH_MS, type BaseFetch, type PaneKind, type PaneKindInfo, type RouteChoice, type RouteName, type DestinationChoice, DEFAULT_BRANCH_PATTERN, mergesInto, PERSON_MERGES_DEFAULT, type ListedIssue, type WorkItem, type WorkItemRoute, ROUTE_OPTIONS, DESTINATION_LABELS } from "../shared/protocol";
import { NOT_ANSWERED_SAYS } from "./view/connection";
import { type PlanAnswered } from "./view/plan";
import { ageOf } from "./view/words";

/** What the "Setup" section of the preview and a view says of a work item's setup. */
export interface SetupSection {
  /** How the command ended, or that it runs and for how long. */
  says: string;
  /** The command the setup's record holds, without the white space at its ends, which "Run setup again" carries, or nothing where it names none. */
  command: string;
  /** The paths copied from the main checkout, as the daemon listed them. */
  copied: string[];
  /** How many more paths were copied than are listed, as "and 5 more", or nothing. */
  more: string;
  /** The paths that were not copied, each with why. */
  failed: { path: string; why: string }[];
  /** Whether the view offers "Run setup again": while no setup pane's process is alive, which is while the setup does not run. */
  runAgain: boolean;
}

/**
 * The "Setup" section of a work item, or nothing where its repository named
 * no setup or a daemon of an earlier build sent none. Its sentence is the
 * daemon's own where the daemon said why the setup failed, and otherwise
 * says how long the command has run, that no command was named, or the code
 * the command ended with. It names the command the record holds, the one a
 * run again carries.
 */
export function setupSection(workItem: WorkItem, now: number): SetupSection | null {
  const setup = workItem.setup ?? null;
  if (setup === null) return null;
  const running = setup.state === "running";
  const ended = setup.command === null ? "No command runs: .worktreesetup names none." : setup.exitCode === null ? "The command ended." : `The command ended with code ${setup.exitCode}.`;
  const says = running ? `The command has run for ${ageOf(setup.startedAt, now)}.` : (setup.failure ?? ended);
  const more = setup.copiedCount - setup.copied.length;
  return { says, command: setup.command?.trim() ?? "", copied: [...setup.copied], more: more > 0 ? `and ${more} more` : "", failed: setup.failedCopies.map(({ path, why }) => ({ path, why })), runAgain: !running };
}

/** The tooltip of "Run setup again", which runs the command the section names and no other. */
export const RUN_SETUP_SAYS = "Copy what is missing from the main checkout and run the command this section names in a new pane. Where .worktreesetup holds another command now, none runs, and the section names the new one.";

/** The first kind of pane that reports its agent's state: the one the "New work item" form starts on. */
export function agentKind(paneKinds: readonly PaneKindInfo[]): PaneKind | undefined {
  return paneKinds.find((offered) => offered.reportsState)?.kind;
}

/** What a pointer over the "+" button at the sidebar's top is told: it creates a work item, and its form is where a repository is registered alone. */
export const NEW_WORK_ITEM_SAYS = "Create a work item: a new worktree in a repository, on a branch picked in the form or made later. The form can also register a repository alone.";
/** What a pointer over the form's choice "Register the repository only" is told. */
export const REGISTER_ONLY_SAYS = "Add the repository to the sidebar without creating a work item, a branch or a worktree.";

/** The two icon buttons of a repository's row: the name of each, which a screen reader is told, and what a pointer over it is told that a press does. */
export function rowButtons(repositoryName: string): Record<"add" | "menu", { name: string; says: string }> {
  return {
    add: { name: `New work item in ${repositoryName}`, says: `Create a work item in ${repositoryName}: a new worktree.` },
    menu: { name: `Menu of ${repositoryName}`, says: `Open the menu of ${repositoryName}: its settings, its icon, hiding it and removing it.` },
  };
}

/**
 * What the "New work item" form sends of its fields, in a creation and in a
 * plan, or why it sends nothing. `name` is the name the window generated for
 * this opening of the form, and the title may be empty: the daemon then names
 * the work item by `name`. `base` is the menu's choice, and null where the
 * menu holds none or the request is a plan. `branch` is the branch picked to
 * check out (`branchMenu`), and null where none is picked or the request is
 * a plan: the daemon then makes the worktree with no branch. `issues` are
 * the numbers of the issues picked in the "Issue" field, in the order picked,
 * and none where none is picked or the request is a plan. An empty folder
 * is refused here, in the form's own words. The daemon refuses every folder
 * that is not absolute, since it would run git with one in the daemon's own
 * folder.
 */
export function workItemFields(repo: string, title: string, name: string, base: string | null, branch: string | null, issues: readonly number[] = []): { repo: string; title: string; name: string; base?: string; branch?: string; issues?: number[] } | { error: string } {
  const fields = { repo: repo.trim(), title: title.trim(), name, ...(base === null ? {} : { base }), ...(branch === null ? {} : { branch }), ...(issues.length === 0 ? {} : { issues: [...issues] }) };
  if (!fields.repo) return { error: "Choose the repository folder." };
  return fields;
}

/** The folder the form registers a repository by, where "Register the repository only" is chosen: the repository field's text without the spaces around it. An empty one is refused here, in the words a creation's is. */
export function registerFields(repo: string): { folder: string } | { error: string } {
  const folder = repo.trim();
  return folder ? { folder } : { error: "Choose the repository folder." };
}

/**
 * What the "New work item" form holds of its latest plan: the daemon's
 * answer, and `repo`, the repository field's text the plan was asked for,
 * without the spaces around it.
 */
export type FormPlan = { repo: string } & PlanAnswered;

/**
 * Which of the form's plans a message from the daemon answers, by its request
 * id: the `latest` one, which the form shows, an `earlier` one, which it does
 * not, or none, `other`. `asked` holds the ids of the plans not yet answered.
 */
export function planAnswer(latest: number | undefined, asked: ReadonlySet<number>, requestId: number): "latest" | "earlier" | "other" {
  if (!asked.has(requestId)) return "other";
  return requestId === latest ? "latest" : "earlier";
}

/** The plan the form holds, where it was asked for the text the repository field holds now. */
function planOf(plan: FormPlan | null, repo: string): FormPlan | null {
  return plan !== null && plan.repo === repo.trim() ? plan : null;
}

/** A part of the words in the form's place of the branch: a branch's name, `fact`, which the form sets in `--font-fact`, or words around one. */
export interface PlanPart {
  text: string;
  fact: boolean;
}

/**
 * The local branch a creation checks out for a remote's branch the form
 * offers, such as `release` for `origin/release`: the name after the
 * remote's, which the plan does not name apart, so the first slash is read
 * as the end of it.
 */
function localOf(remoteBranch: string): string {
  return remoteBranch.slice(remoteBranch.indexOf("/") + 1);
}

/**
 * What the place of the branch says of a creation (`planLine`), where the
 * plan names the branches worktrees hold, given the branch picked in the
 * form's "Branch" menu, or "" for none: that the first commit or a rename
 * makes the branch the plan names, or, where `issue` says an issue is
 * picked, that the creation makes it with the issue's record; that a local
 * branch is checked out, and
 * that a remote's branch is checked out as a local branch of its name that
 * tracks it, or as the local branch of that name where one stands, as the
 * daemon does (../shared/protocol, `createWorkItem`).
 */
function branchParts(plan: { branch: string; localBases: string[] }, picked: string, issue: boolean): PlanPart[] {
  const words = (text: string): PlanPart => ({ text, fact: false });
  const name = (text: string): PlanPart => ({ text, fact: true });
  if (picked === "") return issue ? [words("Makes "), name(plan.branch), words(" with the issue's record.")] : [words("No branch yet. The first commit or a rename makes "), name(plan.branch), words(".")];
  if (plan.localBases.includes(picked)) return [words("Checks out "), name(picked), words(".")];
  const local = localOf(picked);
  if (plan.localBases.includes(local)) return [words("Checks out "), name(local), words(".")];
  return [words("Checks out "), name(local), words(", tracking "), name(picked), words(".")];
}

/**
 * What the form shows under the name: what the creation does of the branch,
 * as `branchParts` says it for `picked`, the branch the "Branch" menu holds
 * or "" for none, and for `issues`, how many issues are picked; the folder the work item will get, and the setup its
 * repository names, before the person creates it: the copy where
 * `.worktreeinclude` stands, and the command `.worktreesetup` holds; and the
 * warning of the room the worktrees would take, one for each issue picked
 * and one where none is, where the daemon sent its disk
 * (`shared/machine.ts#planWarning`). With two issues or more picked, each
 * work item takes a branch and a folder of its issue's title, so the place
 * names neither, and holds the setup and the warning alone. Where the plan names no held
 * branches, as a daemon of an earlier build's, which cuts the plan's branch
 * at the creation, the place shows that branch's name alone. Where the
 * daemon refused the plan, `failed`, its message stands in the branch's
 * place. Nothing where the form holds no answer for the repository field's
 * text.
 */
export function planLine(plan: FormPlan | null, repo: string, picked: string, issues = 0): { branch: PlanPart[]; worktree: string; setup: string; warning: string; failed: boolean } {
  const shown = planOf(plan, repo);
  if (shown === null) return { branch: [], worktree: "", setup: "", warning: "", failed: false };
  if ("error" in shown) return { branch: [{ text: shown.error, fact: false }], worktree: "", setup: "", warning: "", failed: true };
  const setup = [shown.includes ? "Copies the ignored files .worktreeinclude names from the main checkout." : null, shown.setupCommand === null ? null : `Then runs: ${shown.setupCommand.trim()}`].filter((sentence) => sentence !== null).join(" ");
  const warning = shown.disk === null ? "" : planWarning(shown.disk, Math.max(issues, 1));
  if (issues > 1) return { branch: [], worktree: "", setup, warning, failed: false };
  const branch = shown.held === null ? [{ text: shown.branch, fact: true }] : branchParts(shown, picked, issues > 0);
  return { branch, worktree: shown.worktree, setup, warning, failed: false };
}

/** A branch the person picked in the form's "Branch" menu, and the repository field's text it was picked under. */
export interface BranchChoice {
  repo: string;
  branch: string;
}

/** An option of the form's "Branch" menu: the branch, the words it shows, and whether it cannot be picked, as a branch a worktree has checked out. */
export interface BranchOption {
  value: string;
  label: string;
  disabled: boolean;
}

/**
 * The form's "Branch" menu, under "Starts from": whether it is `shown`, the
 * `local` branches and the `remote` ones, each as an option, and the `value`
 * picked, "" for "No branch yet", which stands first and is chosen when the
 * form opens. A branch a worktree has checked out, the main checkout among
 * them, cannot be picked, and its label ends in that worktree's folder; so
 * does a remote's branch whose local branch of its name is held, which the
 * daemon would check out. The value is the person's choice while the
 * repository field's text is the one it was made under and the menu offers
 * it, and otherwise "". The menu is hidden where the plan names no held
 * branches, as a daemon of an earlier build's, which picks no branch, and
 * holds nothing where the form holds no answer for the field's text or the
 * daemon refused the plan.
 */
export function branchMenu(plan: FormPlan | null, choice: BranchChoice | null, repo: string): { shown: boolean; local: BranchOption[]; remote: BranchOption[]; value: string } {
  const shown = planOf(plan, repo);
  if (shown === null || "error" in shown) return { shown: true, local: [], remote: [], value: "" };
  if (shown.held === null) return { shown: false, local: [], remote: [], value: "" };
  const held = shown.held;
  const option = (value: string, local: string): BranchOption => {
    const holder = held.find(({ branch }) => branch === local);
    return holder === undefined ? { value, label: value, disabled: false } : { value, label: `${value}, checked out in ${holder.folder}`, disabled: true };
  };
  const local = shown.localBases.map((branch) => option(branch, branch));
  const remote = shown.remoteBases.map((branch) => option(branch, localOf(branch)));
  const kept = choice !== null && choice.repo === shown.repo && [...local, ...remote].some((offered) => offered.value === choice.branch && !offered.disabled) ? choice.branch : "";
  return { shown: true, local, remote, value: kept };
}

/** An issue as a read of one gives it (../shared/protocol, `readIssue`): what a list gives, and its state. */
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

/** The option of the form's "Open" that hands one issue over with no pane, its value, which names no kind of pane, its words, and the hint under the field while it is chosen. */
export const HAND_OVER_OPTION = { value: "nothing", label: "Nothing: Owlery builds it", hint: "Owlery designs, builds and reviews the work while you are away, and asks its questions once." } as const;

/**
 * What the "New work item" form shows for `count` issues picked, with `open`
 * the value "Open" holds and `route` the route "Route" holds, null where the
 * field does not stand: with two or more, `several`, under which "Open" is
 * hidden; with exactly one, on any route but direct, which the daemon refuses
 * an issue on, `offers`, under which "Open" offers `HAND_OVER_OPTION`; and
 * `handsOver` with two or more, or with one where "Open" holds that option,
 * under which "Name" and "Branch" are hidden, since each work item takes its
 * issue's title and a branch Owlery makes from it and the creation opens no
 * pane. It also gives the words of the form's main button.
 */
export function pickedForm(count: number, open: string | null = null, route: RouteName | null = null): { several: boolean; offers: boolean; handsOver: boolean; create: string } {
  if (count > 1) return { several: true, offers: false, handsOver: true, create: `Create ${String(count)} work items` };
  const offers = count === 1 && route !== "direct";
  return { several: false, offers, handsOver: offers && open === HAND_OVER_OPTION.value, create: "Create" };
}

/** The row highlighted once the text typed changed: the first, where something is typed and a row matches, so Return picks it, and none for an empty field, where ↓ highlights the first. */
export function issueActive(typed: string, count: number): number | null {
  return typed.trim() !== "" && count > 0 ? 0 : null;
}

/** What the form says where Create is pressed before it shows the plan of the repository field's text. */
export const PLAN_AWAITED = "Wait until the form shows what this folder's work item gets, its setup among it.";

/**
 * The setup command the form shows for the repository field's text, whole,
 * which a creation carries so the daemon runs no other: the plan's, or none
 * where the daemon refused the plan. Nothing while the form holds no answer
 * for the field's text, as after a key in it and before the plan answers,
 * and the form then creates nothing.
 */
export function shownSetup(plan: FormPlan | null, repo: string): { setupCommand: string | null } | null {
  const shown = planOf(plan, repo);
  if (shown === null) return null;
  return { setupCommand: "error" in shown ? null : shown.setupCommand };
}

/** A base a person chose in the form's menu, and the repository field's text it was chosen under. */
export interface BaseChoice {
  repo: string;
  base: string;
}

/**
 * The form's menu of the branches a work item can start from: the default
 * base `first`, then the `local` branches and the `remote` ones without it,
 * and the `value` chosen. The value is the person's choice while the
 * repository field's text is the one it was made under and the plan lists it,
 * and otherwise the default base, or the first base listed where the
 * repository has none. The menu holds nothing, and its value is null, where
 * the form holds no answer for the repository field's text or the answer
 * lists no base.
 */
export function baseMenu(plan: FormPlan | null, choice: BaseChoice | null, repo: string): { first: string | null; local: string[]; remote: string[]; value: string | null } {
  const shown = planOf(plan, repo);
  if (shown === null || "error" in shown) return { first: null, local: [], remote: [], value: null };
  const first = shown.defaultBase;
  const local = shown.localBases.filter((base) => base !== first);
  const remote = shown.remoteBases.filter((base) => base !== first);
  const listed = [...(first === null ? [] : [first]), ...local, ...remote];
  const kept = choice !== null && choice.repo === shown.repo && listed.includes(choice.base) ? choice.base : null;
  return { first, local, remote, value: kept ?? listed[0] ?? null };
}

/**
 * What the "New work item" form holds of the fetch of one base it asked the
 * daemon for: `awaited` until an answer comes, then what a `baseFetched`
 * carries, or the error the daemon refused the request with.
 */
export type BaseAnswer = "awaited" | BaseFetch | { error: string };

/** How long, in milliseconds, the form says that it fetches a base with no answer: the daemon's own limit for a fetch and two seconds more. A daemon of a build before the fetch never answers, and against it `answerWaits` ends the request first, after `ANSWER_WAIT_MS`. */
export const BASE_ANSWER_MS = BASE_FETCH_MS + 2_000;

/** The name the form keeps the fetch of a base under: the repository field's text without the spaces around it, and the base. No branch's name holds a line break. */
export function baseKey(repo: string, base: string): string {
  return `${repo.trim()}\n${base}`;
}

/**
 * Whether the form asks the daemon to fetch `base`, the value its menu
 * holds: where the plan it holds for the repository field's text lists the
 * base among the remotes' branches and not among the local ones, which the
 * daemon reads first, and `asked`, the keys of the bases asked for since the
 * form opened, does not hold it. Never under `only`, the choice "Register
 * the repository only", which starts no work item.
 */
export function asksFetch(plan: FormPlan | null, base: string | null, repo: string, only: boolean, asked: { has(key: string): boolean }): boolean {
  const shown = planOf(plan, repo);
  if (only || base === null || shown === null || "error" in shown) return false;
  return shown.remoteBases.includes(base) && !shown.localBases.includes(base) && !asked.has(baseKey(repo, base));
}

/** What the form's "Route" and "When it is done" fields show and send (`routeFields`). */
export interface RouteFields {
  /** Whether the two fields stand: not where the form registers a repository alone, not before the plan of the repository field's text answers, and not where the plan says the repository is not on the owl chain. */
  shown: boolean;
  route: RouteName;
  routeHint: string;
  /** Whether "When it is done" stands: not for the direct route. */
  destinationShown: boolean;
  destinations: { value: DestinationChoice; label: string }[];
  destination: DestinationChoice | null;
  destinationHint: string;
}

/**
 * The form's "Route" and "When it is done", from the route and the
 * destination the fields hold and the base the menu holds (`baseMenu`).
 * "When it is done" offers "Open the pull request", which it holds when the
 * form opens, "Stop at the branch", and "Merge into <base>" where the base,
 * without a remote's name, is not the default branch and matches none of the
 * patterns of the branches the person merges (`shared/protocol.ts#mergesInto`),
 * the base named without the remote's name, as GitHub names the branch the
 * pull request merges into. The merge's hint names the default branch first
 * among the branches the person merges, whatever the patterns hold. Under the
 * review alone it offers "Stop at the branch" alone, and
 * under the direct route it does not stand. A destination the field no
 * longer offers gives way to the first one offered.
 */
export function routeFields(plan: FormPlan | null, repo: string, only: boolean, route: RouteName, destination: DestinationChoice | null, base: string | null): RouteFields {
  const shown = planOf(plan, repo);
  const answered = shown !== null && !("error" in shown) ? shown : null;
  const routeHint = ROUTE_OPTIONS.find((option) => option.value === route)?.hint ?? "";
  const remote = answered !== null && base !== null && answered.remoteBases.includes(base) && !answered.localBases.includes(base);
  const into = base === null ? null : remote ? localOf(base) : base;
  const merges = answered !== null && base !== null && mergesInto(base, remote, answered.personMerges, answered.defaultBranch);
  const destinations: RouteFields["destinations"] =
    route === "direct" ? [] : route === "review" ? [{ value: "stop", label: DESTINATION_LABELS.stop }] : [{ value: "pull-request", label: DESTINATION_LABELS["pull-request"] }, { value: "stop", label: DESTINATION_LABELS.stop }, ...(merges ? [{ value: "merge" as const, label: `Merge into ${into ?? ""}` }] : [])];
  const chosen = destinations.find((offered) => offered.value === destination)?.value ?? destinations[0]?.value ?? null;
  const hints: Record<DestinationChoice, string> = {
    "pull-request": "Owlery opens the pull request once the inspection is cleared.",
    stop: "The branch stays where the chain leaves it.",
    merge: `Owlery merges the pull request into ${into ?? ""} once its inspection is cleared at its head and every check has passed. It never merges into a branch you merge: ${[DEFAULT_BRANCH_PATTERN, ...(answered?.personMerges ?? PERSON_MERGES_DEFAULT).filter((pattern) => pattern !== DEFAULT_BRANCH_PATTERN)].map((pattern) => (pattern === DEFAULT_BRANCH_PATTERN ? (answered?.defaultBranch ?? "the default branch") : pattern)).join(", ")}.`,
  };
  return { shown: !only && answered !== null && answered.owl, route, routeHint, destinationShown: route !== "direct", destinations, destination: chosen, destinationHint: chosen === null ? "" : hints[chosen] };
}

/** What a creation sends of the two fields: the route and the destination where they stand, and nothing where they do not, so the work item stores no route. */
export function routeOf(fields: RouteFields): RouteChoice | undefined {
  return fields.shown ? { route: fields.route, destination: fields.route === "direct" ? null : fields.destination } : undefined;
}

/** What the route dialog of a work item says in place of its fields where the plan of the work item's repository says the repository is not on the Owl Chain. */
export const ROUTE_NOT_ON_CHAIN = "This repository is not on the Owl Chain, so its work items have no route.";

/** What the route dialog adds to the hint of "Direct, no records": a pane opened before the change names the old route to its session, which its start reads before the daemon's store. */
export const DIRECT_PANES_SAYS = "Panes opened before the change carry the Owl Chain until you close them.";

/**
 * The route and the destination the route dialog of a work item opens on:
 * "Whole Owl Chain" with "Open the pull request" for a routing's direct
 * that carries a destination, and so keeps its records, which the dialog's
 * "Route" does not offer, whether the orchestrator judged it or the
 * routing was written so, and for a work item that carries no route;
 * otherwise "Leave it to the orchestrator" where the route was left to the
 * orchestrator (`WorkItemRoute.left`), judged or not; and otherwise the
 * work item's route and destination. A destination "When it is done" does
 * not offer gives way to the first one it offers (`routeFields`).
 */
export function routeOpening(route: WorkItemRoute | null | undefined): { route: RouteName; destination: DestinationChoice } {
  if (!route || (route.route === "direct" && route.destination !== null)) return { route: "whole", destination: "pull-request" };
  const destination = route.destination ?? "pull-request";
  return { route: route.left != null ? "left" : route.route, destination };
}

/** What the route dialog of a work item shows (`routeDialog`): the form's two fields, and the sentence that stands in their place. */
export interface RouteDialog extends RouteFields {
  /** `ROUTE_NOT_ON_CHAIN` where the plan says the repository is not on the Owl Chain, and nothing otherwise. */
  says: string;
}

/**
 * The route dialog of a work item: the form's "Route" and "When it is done"
 * (`routeFields`) for the work item's repository, `repo`, from the plan the
 * dialog asked for it, and for the work item's stored base, with the
 * dialog's choices of the route and the destination. Under "Direct, no
 * records" the route's hint ends with `DIRECT_PANES_SAYS`. Where the plan
 * says the repository is not on the Owl Chain the dialog holds no field and
 * says so, and before the plan answers, and where it was refused, it holds
 * no field and says nothing.
 */
export function routeDialog(plan: FormPlan | null, repo: string, route: RouteName, destination: DestinationChoice | null, base: string | null): RouteDialog {
  const fields = routeFields(plan, repo, false, route, destination, base);
  const shown = planOf(plan, repo);
  const offChain = shown !== null && !("error" in shown) && !shown.owl;
  return { ...fields, routeHint: route === "direct" ? `${fields.routeHint} ${DIRECT_PANES_SAYS}` : fields.routeHint, says: offChain ? ROUTE_NOT_ON_CHAIN : "" };
}

/**
 * What the form says under its menu "Starts from" of `base`, the menu's
 * value, from what it holds of that base's fetch: that the branch is being
 * fetched, the commit the remote's branch is at, or why it could not be
 * fetched, the commit it starts at and how long the clone has held that
 * commit, which is not how long ago the clone last fetched. A refusal is said
 * in its own words. Nothing for a local base, for a base no fetch was asked
 * of or answered for, and with no base in the menu.
 */
export function baseSays(base: string | null, answer: BaseAnswer | null | undefined, now: number): string {
  if (base === null || answer == null) return "";
  if (answer === "awaited") return `Fetching ${base}…`;
  if ("error" in answer) return answer.error;
  const commit = answer.commit.slice(0, 7);
  if (answer.fetch === "fetched") return `Fetched: ${base} is at ${commit}.`;
  if (answer.fetch === "none") return "";
  const held = answer.since === null ? "" : `, which the clone has held for ${ageOf(answer.since, now)}`;
  return `${base} could not be fetched (${String(answer.failure)}). It starts as last fetched, at ${commit}${held}.`;
}

/** What the window's status line says once a creation is answered whose base's fetch was answered after the person pressed Create: `baseSays`'s sentence of a branch that could not be fetched, and nothing of any other answer. */
export function lateSays(base: string, answer: BaseAnswer | null, now: number): string {
  return answer !== null && answer !== "awaited" && "fetch" in answer && answer.fetch === "kept" ? baseSays(base, answer, now) : "";
}

/** What the form holds of a base's fetch once `BASE_ANSWER_MS` has passed since it asked: nothing where no answer came, and the answer where one did. */
export function unanswered(answer: BaseAnswer | null): BaseAnswer | null {
  return answer === "awaited" ? null : answer;
}
