// The reach to a repository's milestones on GitHub, for the dialog "Open a
// release" and the opening it presses (issue #919, `frame/design.md` H3 and
// H4), and for the board of a milestone (#1004): the list of the open
// milestones, which both show, the read of one by its title, open or closed,
// the list of a milestone's open issues, the read of a milestone's issues
// open and closed that the board draws its lanes by and the daemon follows
// an open release's milestone by (issue #1238, H2), the read of the milestone
// an issue stands in, the make of the
// release's milestone, the read of a milestone by its number and the change
// of its description, which a take-on of an open release's issues makes too
// (#1238, H5), the rename of a milestone with its description, which a
// release's close makes where the release took another number than its
// planned one (#1673, M1), and the setting of a milestone on an issue,
// which is the one write Owlery makes to an issue that stands.
// Each runs through the person's `gh` in the repository's main checkout,
// where `gh api` fills `{owner}` and `{repo}` from its remotes, as one call
// of `github-search.ts#callGh`, so a failure is the one sentence that call
// gives: that `gh` is not logged in, or `gh`'s first line. A call is ended at
// its time limit and at the signal its caller gives.
//
// This module reads no stored state and writes none.
import type { ListedIssue } from "../shared/protocol-github";
import type { Milestone, MilestoneIssue, MilestoneReading } from "../shared/protocol-release";
import type { GitHubCli } from "./github";
import { type GhAsk, callGh } from "./github-search";
import { ISSUES_LISTED, LIST_FIELDS, issuesOf } from "./issues";

/** How many milestones one call asks GitHub for: the most a page of GitHub's REST answers holds. */
export const MILESTONES_PAGE = 100;

/** The endpoint of a repository's milestones, `{owner}` and `{repo}` left for `gh api` to fill. */
export const MILESTONES_ENDPOINT = "repos/{owner}/{repo}/milestones";

/** A milestone as a read of GitHub gives it: what the dialog and the board list, and whether it is open or closed. */
export type ReadMilestone = Milestone & { state: "open" | "closed" };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** A milestone as GitHub's REST answer gives one, or null where it holds no whole number, no title, no address, no count of open issues or no state: its description is empty where GitHub gives none. */
export function milestoneOf(entry: unknown): ReadMilestone | null {
  if (!isRecord(entry)) return null;
  const { number, title, description, open_issues: openIssues, html_url: url, state } = entry;
  if (typeof number !== "number" || !Number.isSafeInteger(number) || typeof title !== "string" || typeof url !== "string" || typeof openIssues !== "number" || (state !== "open" && state !== "closed")) return null;
  return { number, title, description: typeof description === "string" ? description : "", openIssues, url, state };
}

/** The JSON of a text, or undefined where it holds none. */
function json(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/** The milestones a list of GitHub's REST answer holds, in its order. It throws, with a sentence, where the text is no list of milestones. */
export function milestonesOf(text: string): ReadMilestone[] {
  const value = json(text);
  if (!Array.isArray(value)) throw new Error("gh api printed no list of milestones Owlery reads");
  return value.map((entry) => {
    const milestone = milestoneOf(entry);
    if (milestone === null) throw new Error("gh api printed a milestone with no number, title, address, count of open issues or state");
    return milestone;
  });
}

/** The one milestone an answer of GitHub's REST holds. It throws, with a sentence, where the text is none. */
function oneOf(text: string): ReadMilestone {
  const milestone = milestoneOf(json(text));
  if (milestone === null) throw new Error("gh api printed no milestone Owlery reads");
  return milestone;
}

/** What a call asks of `callGh`, for the sentence of its failure. No limit of searches counts a call of this module. */
const ask = (does: string, again: string): GhAsk => ({ does, again, bucket: null });

/** One page of the repository's milestones in the state, `MILESTONES_PAGE` at most, in GitHub's order. `again` is what the person does after `gh auth login`: open the dialog again where none is named. */
async function page(cli: GitHubCli, state: "open" | "all", at: number, again = "open the dialog again"): Promise<ReadMilestone[]> {
  const endpoint = `${MILESTONES_ENDPOINT}?state=${state}&per_page=${String(MILESTONES_PAGE)}&page=${String(at)}`;
  return milestonesOf(await callGh(cli, ["api", endpoint], ask("list the milestones", again)));
}

/** The open milestones of the repository, `MILESTONES_PAGE` at most in GitHub's order, with whether the list holds that many, so that more may stand on GitHub. `again` is `page`'s. */
export async function listMilestones(cli: GitHubCli, again?: string): Promise<{ milestones: Milestone[]; cut: boolean }> {
  const read = await page(cli, "open", 1, again);
  return { milestones: read.map(({ number, title, description, openIssues, url }) => ({ number, title, description, openIssues, url })), cut: read.length >= MILESTONES_PAGE };
}

/** The milestone of the repository with the title, open or closed, or null where none bears it: it reads each page of every milestone until one bears the title or a page holds fewer than `MILESTONES_PAGE`. GitHub gives no two milestones of a repository one title. */
export async function milestoneTitled(cli: GitHubCli, title: string): Promise<ReadMilestone | null> {
  for (let at = 1; ; at += 1) {
    const read = await page(cli, "all", at);
    const found = read.find((milestone) => milestone.title === title);
    if (found !== undefined) return found;
    if (read.length < MILESTONES_PAGE) return null;
  }
}

/** The open issues of the milestone of that number, as `gh issue list --milestone` gives them, `ISSUES_LISTED` at most, the newest first, with whether the list holds that many. */
export async function listMilestoneIssues(cli: GitHubCli, milestone: number): Promise<{ issues: ListedIssue[]; cut: boolean }> {
  const text = await callGh(cli, ["issue", "list", "--milestone", String(milestone), "--state", "open", "--limit", String(ISSUES_LISTED), "--json", LIST_FIELDS], ask("list the milestone's issues", "pick the milestone again"));
  const issues = issuesOf(text);
  return { issues, cut: issues.length >= ISSUES_LISTED };
}

/** The endpoint of a repository's issues, `{owner}` and `{repo}` left for `gh api` to fill. GitHub's REST lists a pull request among them, with a `pull_request` key. */
export const ISSUES_ENDPOINT = "repos/{owner}/{repo}/issues";

/** The arguments of the one call that reads the issues of the milestone of that number, open and closed, `MILESTONES_PAGE` at most (#1238, `frame/design.md` H2). It asks by the milestone's number, which a rename on GitHub keeps, and GitHub answers from its own list, not from its search. */
export const milestoneIssuesArgs = (milestone: number): string[] => ["api", `${ISSUES_ENDPOINT}?milestone=${String(milestone)}&state=all&per_page=${String(MILESTONES_PAGE)}`];

/** The issue an entry of GitHub's REST answer holds, or null where it holds no whole number, no title, no address or a state that is neither `open` nor `closed`. */
function milestoneIssueOf(entry: Record<string, unknown>): (MilestoneIssue & { state: "open" | "closed" }) | null {
  const { number, title, html_url: url, state } = entry;
  if (typeof number !== "number" || !Number.isSafeInteger(number) || number < 1 || typeof title !== "string" || typeof url !== "string" || (state !== "open" && state !== "closed")) return null;
  return { number, title, url, state };
}

/**
 * The issues of a milestone a list of GitHub's REST answer holds: its open
 * issues and its closed ones, each by rising number whatever order GitHub
 * gave, and whether the answer holds `MILESTONES_PAGE` entries, counted
 * before the pull requests are left out, so that more may stand on GitHub.
 * An entry with a `pull_request` key is a pull request and is left out. It
 * throws, with a sentence, where the text is no list, and where an entry is
 * no issue it reads (#1238, `frame/design.md` S8 and S9).
 */
export function milestoneIssuesOf(text: string): Omit<MilestoneReading, "readAt"> {
  const value = json(text);
  if (!Array.isArray(value)) throw new Error("gh api printed no list of issues Owlery reads");
  const issues = value.flatMap((entry) => {
    if (isRecord(entry) && "pull_request" in entry) return [];
    const issue = isRecord(entry) ? milestoneIssueOf(entry) : null;
    if (issue === null) throw new Error("gh api printed an issue with no number, title, address or state");
    return [issue];
  });
  const of = (state: "open" | "closed"): MilestoneIssue[] =>
    issues
      .filter((issue) => issue.state === state)
      .sort((a, b) => a.number - b.number)
      .map(({ number, title, url }) => ({ number, title, url }));
  return { open: of("open"), closed: of("closed"), cut: value.length >= MILESTONES_PAGE };
}

/** The issues of the milestone of that number, open and closed, read with the one call of `milestoneIssuesArgs`. `of` names the milestone in the sentence of a `gh` not logged in: the release's where nothing is named. */
export async function readMilestoneIssues(cli: GitHubCli, milestone: number, of = "the release's milestone"): Promise<Omit<MilestoneReading, "readAt">> {
  return milestoneIssuesOf(await callGh(cli, milestoneIssuesArgs(milestone), ask(`read the issues of ${of}`, "read again")));
}

/** Makes an open milestone of the title with the description, and gives it as GitHub answered. */
export async function makeMilestone(cli: GitHubCli, title: string, description: string): Promise<ReadMilestone> {
  return oneOf(await callGh(cli, ["api", MILESTONES_ENDPOINT, "-X", "POST", "-f", `title=${title}`, "-f", `description=${description}`], ask("make the release's milestone", "continue the release")));
}

/** The milestone of that number, open or closed, as GitHub holds it, its description among it (#1238, `frame/design.md` H5). `again` is what the person does after `gh auth login`, as the sentence of a `gh` not logged in says it. */
export async function readMilestone(cli: GitHubCli, milestone: number, again: string): Promise<ReadMilestone> {
  return oneOf(await callGh(cli, ["api", `${MILESTONES_ENDPOINT}/${String(milestone)}`], ask("read the release's milestone", again)));
}

/** Sets the description of the milestone of that number, and gives the milestone as GitHub answered. `again` is what the person does after `gh auth login`: continue the opening of the release where none is named. */
export async function describeMilestone(cli: GitHubCli, milestone: number, description: string, again = "continue the release"): Promise<ReadMilestone> {
  return oneOf(await callGh(cli, ["api", `${MILESTONES_ENDPOINT}/${String(milestone)}`, "-X", "PATCH", "-f", `description=${description}`], ask("add to the milestone's description", again)));
}

/** What the person does after `gh auth login` where a call of a release's close failed on it: the close reads the release again at its next read. */
export const CLOSE_AGAIN = "wait for the close's next read";

/** Renames the milestone of that number and sets its description, in one call, and gives the milestone as GitHub answered, which a release's close makes where the release took another number than its planned one (#1673, `frame/design.md` M1). */
export async function renameMilestone(cli: GitHubCli, milestone: number, title: string, description: string): Promise<ReadMilestone> {
  return oneOf(await callGh(cli, ["api", `${MILESTONES_ENDPOINT}/${String(milestone)}`, "-X", "PATCH", "-f", `title=${title}`, "-f", `description=${description}`], ask("rename the release's milestone", CLOSE_AGAIN)));
}

/** The number of the milestone `gh issue view --json milestone` printed for an issue, or null where the issue stands in none. It throws, with a sentence, where the text is no such answer. */
export function issueMilestoneOf(text: string): number | null {
  const value = json(text);
  if (!isRecord(value) || !("milestone" in value)) throw new Error("gh issue view printed no milestone Owlery reads");
  const { milestone } = value;
  if (milestone === null) return null;
  if (!isRecord(milestone) || typeof milestone.number !== "number") throw new Error("gh issue view printed a milestone with no number");
  return milestone.number;
}

/** The number of the milestone the issue of that number stands in, or null where it stands in none. `again` is what the person does after `gh auth login`: continue the opening of the release where none is named. */
export async function issueMilestone(cli: GitHubCli, issue: number, again = "continue the release"): Promise<number | null> {
  return issueMilestoneOf(await callGh(cli, ["issue", "view", String(issue), "--json", "milestone"], ask("read the issue's milestone", again)));
}

/** Sets the milestone of the title on the issue of that number, through `gh issue edit --milestone`, which writes nothing else to the issue. */
export async function setIssueMilestone(cli: GitHubCli, issue: number, title: string): Promise<void> {
  await callGh(cli, ["issue", "edit", String(issue), "--milestone", title], ask("move the issue into the release's milestone", "continue the release"));
}
