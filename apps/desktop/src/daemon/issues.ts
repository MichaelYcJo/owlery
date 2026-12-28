// The reach to a repository's issues on GitHub, where a person picks the
// issue a work item starts from: the list of the open issues, the newest
// and the ones assigned to the person, the search of the open issues for the
// words the person typed, and the read of one, through the person's `gh`,
// run as the pull request's calls are run (`github.ts#runProcess`). This
// module writes nothing to an issue: it calls `gh issue list`, the search
// among it, and `gh issue view`, which also reads each issue a release's
// proposal is given (`readProposedIssue`) and the open issue a person carries what
// a record leaves open to (`readOpenIssue`). The one write Owlery makes to an issue that
// stands is its milestone, at a person's press that opens a release
// (`milestones.ts#setIssueMilestone`), and it opens one at a person's press
// that makes such a carry (`issue-opening.ts`).
//
// Each answer of `gh` is read by a reader that takes its text, and a failure
// is one sentence the person can act on, told apart by an exit code or an
// exact output and never by `gh`'s words: `gh` exits 4 where it is not
// logged in, and `git remote` prints nothing in a repository that has no
// remote. Every other failure says `gh`'s first line.
//
// This module reads no stored state and writes none.
import type { ListedIssue } from "../shared/protocol-github";
import { type Ended, type GitHubCli, runProcess, whyFailed } from "./github";

/** How many of a repository's open issues a list asks `gh` for, the newest first. */
export const ISSUES_LISTED = 100;

/** The exit code of `gh` where it is not logged in to GitHub, as `gh help exit-codes` names it. */
export const NOT_LOGGED_IN = 4;

/** The fields a list of issues asks `gh issue list` for. */
export const LIST_FIELDS = "number,title,url,labels,assignees,updatedAt";

/** The fields a read of one issue for the form asks `gh issue view` for. */
export const VIEW_FIELDS = "number,title,url,state,labels,assignees,updatedAt";

/** The fields the read of the issue a work item is made from asks `gh issue view` for: the form's, and the body and the comments the record holds. */
export const PICKED_FIELDS = `${VIEW_FIELDS},body,author,createdAt,comments`;

/** An issue as a read of one gives it: what a list gives, and its state. */
export type ReadIssue = ListedIssue & { state: "open" | "closed" };

/** One comment of an issue, as `gh issue view` gives it: its author's login, or null where GitHub names none, their association to the repository, when it was written, its text, and whether GitHub hides it. */
export interface IssueComment {
  author: string | null;
  association: string;
  createdAt: string;
  body: string;
  hidden: boolean;
}

/** The issue a work item is made from, as `gh issue view` gives it: a read's fields, and its author's login, or null where GitHub names none, when it was opened, its body and its comments in GitHub's order. */
export interface PickedIssue extends ReadIssue {
  author: string | null;
  createdAt: string;
  body: string;
  comments: IssueComment[];
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** A value of JSON, or undefined where the text is none. */
function json(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/** The texts of a list's entries at the key, as `gh` gives labels by their `name` and assignees by their `login`. An entry with none is left out. */
function namesOf(value: unknown, key: string): string[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => (isRecord(entry) && typeof entry[key] === "string" ? [entry[key]] : []));
}

/** Whether an address names a pull request: its path ends in `/pull/<number>`, which `gh issue view` gives for a pull request's number. */
function namesPullRequest(url: string): boolean {
  return /\/pull\/[0-9]+\/?$/u.test(url);
}

/** An issue of a list, or null where the entry holds no number, no title or no address. */
function listedOf(entry: unknown): ListedIssue | null {
  if (!isRecord(entry) || typeof entry.number !== "number" || typeof entry.title !== "string" || typeof entry.url !== "string") return null;
  return { number: entry.number, title: entry.title, url: entry.url, labels: namesOf(entry.labels, "name"), assignees: namesOf(entry.assignees, "login"), updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : "" };
}

/** The open issues `gh issue list` printed, in its order. It throws, with a sentence, where the text is no list of issues. */
export function issuesOf(text: string): ListedIssue[] {
  const value = json(text);
  if (!Array.isArray(value)) throw new Error("gh issue list printed no list Owlery reads");
  return value.map((entry) => {
    const issue = listedOf(entry);
    if (issue === null) throw new Error("gh issue list printed an issue with no number, no title or no address");
    return issue;
  });
}

/**
 * The issue `gh issue view` printed for the number asked, with its state.
 * It throws, with a sentence, where the text is no issue, where the address
 * it gives names a pull request, which `gh issue view` answers a pull
 * request's number with, and where the issue is another number's.
 */
export function issueOf(text: string, number: number): ReadIssue {
  const value = json(text);
  const issue = listedOf(value);
  if (!isRecord(value) || issue === null) throw new Error("gh issue view printed no issue Owlery reads");
  if (namesPullRequest(issue.url)) throw new Error(`#${String(number)} is a pull request's number, and a work item starts from an issue`);
  if (issue.number !== number) throw new Error(`gh issue view printed issue #${String(issue.number)}, and #${String(number)} was asked`);
  return { ...issue, state: value.state === "CLOSED" ? "closed" : "open" };
}

/** The login of an author as `gh` gives one, or null where it gives none. */
function loginOf(author: unknown): string | null {
  return isRecord(author) && typeof author.login === "string" && author.login !== "" ? author.login : null;
}

/** The issue a work item is made from, as `gh issue view` printed it with `PICKED_FIELDS`: what `issueOf` reads, and its author, its time, its body and its comments. It throws as `issueOf` throws. */
export function pickedOf(text: string, number: number): PickedIssue {
  const issue = issueOf(text, number);
  const value = json(text) as Record<string, unknown>;
  const comments = Array.isArray(value.comments) ? value.comments : [];
  return {
    ...issue,
    author: loginOf(value.author),
    createdAt: typeof value.createdAt === "string" ? value.createdAt : "",
    body: typeof value.body === "string" ? value.body : "",
    comments: comments.filter(isRecord).map((comment) => ({
      author: loginOf(comment.author),
      association: typeof comment.authorAssociation === "string" ? comment.authorAssociation : "NONE",
      createdAt: typeof comment.createdAt === "string" ? comment.createdAt : "",
      body: typeof comment.body === "string" ? comment.body : "",
      hidden: comment.isMinimized === true,
    })),
  };
}

/** Whether `git remote` exited with 0 and printed nothing in the folder of `cli`: the repository has no remote. A `git remote` that failed says nothing of it. */
export async function hasNoRemote(cli: GitHubCli): Promise<boolean> {
  const ended = await runProcess("git", ["remote"], { cwd: cli.cwd, env: { ...cli.env, GIT_TERMINAL_PROMPT: "0" }, limitMs: cli.limitMs });
  return ended.code === 0 && ended.out.trim() === "";
}

/** The sentence a call of `gh issue <call>` that did not end well is answered with, as the module's opening states. `does` is what Owlery cannot do, and `again` what the person does after logging in. */
async function issueFailure(cli: GitHubCli, call: "list" | "view", ended: Ended, does: string, again: string): Promise<string | null> {
  const why = whyFailed(`gh issue ${call}`, ended, cli.limitMs);
  if (why === null) return null;
  if (ended.stopped || ended.code === null) return why;
  if (ended.code === NOT_LOGGED_IN) return `gh is not logged in to GitHub, so Owlery cannot ${does}: run \`gh auth login\` in a terminal, then ${again}`;
  if (await hasNoRemote(cli)) return "the repository has no remote, so it has no issue on GitHub to pick";
  return why;
}

/** Runs `gh issue <call>` with the arguments in the folder of `cli`, and gives what it printed. `cli.ended` ends a call under way and starts none once it has fired. It throws the sentence `issueFailure` gives where the call did not end well. */
async function issue(cli: GitHubCli, call: "list" | "view", args: readonly string[], does: string, again: string): Promise<string> {
  const [command, ...first] = cli.gh;
  const ended = await runProcess(command, [...first, "issue", call, ...args], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended });
  const failure = await issueFailure(cli, call, ended, does, again);
  if (failure !== null) throw new Error(failure);
  return ended.out;
}

/**
 * The open issues of the repository `gh` resolves in the folder of `cli`:
 * the newest first, `ISSUES_LISTED` at most, with whether the list holds as
 * many as it asked for, and apart from them the open issues assigned to the
 * person `gh` is logged in as (`--assignee @me`), as many at most, which the
 * form lists first. The two calls run at once, and the failure of either is
 * the list's.
 */
export async function listIssues(cli: GitHubCli): Promise<{ issues: ListedIssue[]; assigned: ListedIssue[]; cut: boolean }> {
  const list = (more: readonly string[]): Promise<string> => issue(cli, "list", ["--state", "open", ...more, "--limit", String(ISSUES_LISTED), "--json", LIST_FIELDS], "list the issues", "list again");
  const [newest, mine] = await Promise.all([list([]), list(["--assignee", "@me"])]);
  const issues = issuesOf(newest);
  return { issues, assigned: issuesOf(mine), cut: issues.length >= ISSUES_LISTED };
}

/**
 * The open issues of that repository GitHub's search finds for the words, as
 * `gh issue list --search` gives them, which takes GitHub's search syntax and
 * reads each issue's title, body and comments: `ISSUES_LISTED` at most, in
 * `gh`'s order, with whether the answer holds as many as it asked for. The
 * words reach `gh` as the value of `--search`, whole. `gh` wraps them in
 * parentheses before its own `repo:` and `state:open`, and words such as
 * `x ) OR ( y` reach past both, so each issue whose state `gh` does not give
 * as open is left out here, and the window holds each issue to the listed
 * issues' repository (../renderer/view/issue-field, `issueRows`).
 */
export async function searchIssues(cli: GitHubCli, words: string): Promise<{ issues: ListedIssue[]; cut: boolean }> {
  const text = await issue(cli, "list", ["--state", "open", "--search", words, "--limit", String(ISSUES_LISTED), "--json", `${LIST_FIELDS},state`], "search the issues", "type the words again");
  const found = issuesOf(text);
  const entries = json(text) as unknown[];
  const issues = found.filter((_, at) => {
    const entry = entries[at];
    return isRecord(entry) && entry.state === "OPEN";
  });
  return { issues, cut: found.length >= ISSUES_LISTED };
}

/** One issue of that repository by its number, open or closed, for the form. */
export async function readIssue(cli: GitHubCli, number: number): Promise<ReadIssue> {
  return issueOf(await issue(cli, "view", [String(number), "--json", VIEW_FIELDS], "read the issue", "pick it again"), number);
}

/** The issue a work item is made from, with its body and its comments. */
export async function readPickedIssue(cli: GitHubCli, number: number): Promise<PickedIssue> {
  return pickedOf(await issue(cli, "view", [String(number), "--json", PICKED_FIELDS], "read the issue", "create the work item again"), number);
}

/** The fields the read of an issue a release's proposal is given asks `gh issue view` for: the form's and the body, and no comment (issue #1237, `frame/design.md` A2). */
export const PROPOSED_FIELDS = `${VIEW_FIELDS},body`;

/** An issue of a release's proposal, as `issueOf` reads it, with its body. It throws as `issueOf` throws, and where the number is a pull request's, with a sentence that says a proposal is given issues. */
export async function readProposedIssue(cli: GitHubCli, number: number): Promise<ReadIssue & { body: string }> {
  const text = await issue(cli, "view", [String(number), "--json", PROPOSED_FIELDS], "read the picked issues", "ask for the proposal again");
  const value = json(text);
  if (isRecord(value) && typeof value.url === "string" && namesPullRequest(value.url)) throw new Error(`#${String(number)} is a pull request's number, and a release's proposal is given issues`);
  return { ...issueOf(text, number), body: isRecord(value) && typeof value.body === "string" ? value.body : "" };
}

/** The issue of that number a person carries a decision or another row of a record to (issue #139, `frame/design.md` A4), in the repository at that web address, read and not written. It throws as `issueOf` throws, and with one sentence where GitHub answers the number at an address outside the repository, as for an issue that was moved, where the number is a pull request's, and where the issue is closed, since what is carried there would wait nowhere. */
export async function readOpenIssue(cli: GitHubCli, repository: string, number: number): Promise<ReadIssue> {
  const text = await issue(cli, "view", [String(number), "--repo", repository, "--json", VIEW_FIELDS], "read the issue", "press again");
  const value = json(text);
  // GitHub reads the names of an owner and a repository without their case.
  if (isRecord(value) && typeof value.url === "string" && !value.url.toLowerCase().startsWith(`${repository.toLowerCase()}/`)) throw new Error(`GitHub answers #${String(number)} at ${value.url}, outside ${repository}, and the record would name another issue by that number.`);
  if (isRecord(value) && typeof value.url === "string" && namesPullRequest(value.url)) throw new Error(`#${String(number)} is a pull request's number, and a carry goes to an issue.`);
  const read = issueOf(text, number);
  if (read.state === "closed") throw new Error(`Issue #${String(number)}, "${read.title}", is closed, and what is carried there would wait nowhere: reopen it on GitHub, or open a new one.`);
  return read;
}
