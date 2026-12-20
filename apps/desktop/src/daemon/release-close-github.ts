// The reach of a release's close to GitHub and to the release's remote
// (issue #1107, `frame/design.md` *Scope* item 8, A1, A7, A11 and A13),
// through the person's `gh` and git in the repository's folder: the fetch of a
// branch, the pull requests into the release's branch and which of them are
// the release's own, the release's pull request found or opened, and the tag
// read, made and pushed. On a branch that releases share, git tells the
// release's own pull requests from an earlier release's by the merge commits
// the release branch's tip and the default branch's tip hold (#1672's H4). Each call ends
// where the close's signal fires (`github.ts#runProcess`), and each throws a
// sentence with the call's own words where it did not end well or printed
// what does not read. Nothing here decides what the close does: that is
// `release-close.ts`'s, and the daemon's subject (`daemon-release-close.ts`)
// calls these and stores what they give.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type GitHubCli, createPullRequest, ghCall, runProcess, whyFailed } from "./github";
import { isRecord, json } from "./json-values";
import type { MergedPullRequest, OpenPullRequest } from "./release-close";
import { releaseTagOf, closeSays } from "./release-close";

/** The person's git in the repository's folder: it gives what git printed, and throws a sentence where git did not end well. */
export type ReleaseGit = (args: readonly string[]) => Promise<string>;

/** The person's git in `folder`, run with `gh`'s environment and no prompt, each call ended where the signal of `cli` fires. */
export function releaseGit(folder: string, cli: GitHubCli): ReleaseGit {
  return async (args) => {
    const ended = await runProcess("git", args, { cwd: folder, env: { ...cli.env, GIT_TERMINAL_PROMPT: "0" }, limitMs: cli.limitMs, ended: cli.ended });
    const why = whyFailed(`git ${args[0] ?? ""}`, ended, cli.limitMs);
    if (why !== null) throw new Error(why);
    return ended.out;
  };
}

/** Fetches the remote's branch into its remote-tracking branch, with no tag and never by force into a local branch, and gives the commit the fetch read. */
export async function fetchTip(git: ReleaseGit, remote: string, branch: string): Promise<string> {
  const tracking = `refs/remotes/${remote}/${branch}`;
  await git(["fetch", "--no-tags", remote, `+refs/heads/${branch}:${tracking}`]);
  return (await git(["rev-parse", "--verify", `${tracking}^{commit}`])).trim();
}

/** The pull requests into a branch: those open, by number, and those merged, in the order they merged, with the repository they merged in as `<owner>/<repository>`, or null where none merged. */
export interface PullRequestsInto {
  open: OpenPullRequest[];
  merged: MergedPullRequest[];
  repository: string | null;
}

/** What `gh api --jq` prints of each pull request of a page: one object of JSON on a line of its own. */
export const PULLS_JQ = ".[] | {number, title, body, state, merged_at, merge_commit_sha, repository: .base.repo.full_name}";

/** Whether a text is the full id of a commit, as GitHub names one: 40 hexadecimal digits in lower case, or 64 in a repository of SHA-256. */
function isCommitId(text: string): boolean {
  return /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u.test(text);
}

/**
 * The pull requests into a branch from what `gh api --paginate --jq
 * PULLS_JQ` printed of `repos/{owner}/{repo}/pulls`: each line one pull
 * request. A merged one keeps the commit GitHub names for its merge, or null
 * where GitHub names none. It throws a sentence where a line is no object
 * with a whole number, a title, a state, a body, a merge time and a merge
 * commit of the kinds GitHub gives.
 */
export function pullRequestsIntoOf(text: string): PullRequestsInto {
  const read: { number: number; title: string; body: string; state: string; mergedAt: number | null; mergeCommit: string | null; repository: string }[] = [];
  for (const line of text.split("\n")) {
    if (line.trim() === "") continue;
    const value = json(line);
    if (!isRecord(value) || !Number.isSafeInteger(value.number) || typeof value.title !== "string" || (value.body !== null && typeof value.body !== "string") || typeof value.state !== "string" || (value.merged_at !== null && typeof value.merged_at !== "string") || typeof value.repository !== "string") throw new Error("gh api printed a pull request Owlery does not read");
    const sha = value.merge_commit_sha;
    if (sha !== undefined && sha !== null && (typeof sha !== "string" || !isCommitId(sha))) throw new Error("gh api printed a pull request Owlery does not read");
    const mergedAt = typeof value.merged_at === "string" ? Date.parse(value.merged_at) : null;
    if (mergedAt !== null && Number.isNaN(mergedAt)) throw new Error("gh api printed a pull request Owlery does not read");
    read.push({ number: value.number as number, title: value.title, body: value.body ?? "", state: value.state, mergedAt, mergeCommit: typeof sha === "string" ? sha : null, repository: value.repository });
  }
  const open = read.filter(({ state }) => state === "open").sort((a, b) => a.number - b.number);
  const merged = read.filter((each): each is typeof each & { mergedAt: number } => each.mergedAt !== null).sort((a, b) => a.mergedAt - b.mergedAt || a.number - b.number);
  return { open: open.map(({ number, title }) => ({ number, title })), merged: merged.map(({ number, title, body, mergeCommit }) => ({ number, title, body, mergeCommit })), repository: merged[0]?.repository ?? null };
}

/**
 * Whether the commit `holder` holds the commit `held`, as the clone's git
 * reads them. It throws git's sentence where the clone holds either of them
 * not, so a read that cannot tell decides nothing (#1672's C4).
 */
export async function holdsCommit(git: ReleaseGit, holder: string, held: string): Promise<boolean> {
  return (await git(["rev-list", "--max-count=1", held, `^${holder}`, "--"])).trim() === "";
}

/**
 * The release's own of the pull requests merged into its branch, in their
 * order (#1672's H4): each whose merge commit the commit `base`, the default
 * branch's tip as the read's fetch gave it, does not hold, and each whose
 * merge commit GitHub does not name. On a branch earlier releases closed
 * from, the default branch holds their merge commits, so their pull requests
 * are not listed again; on a branch cut for one release it holds none. One
 * call of git reads them all, and it throws git's sentence where the clone
 * holds a named merge commit not.
 */
export async function unreleasedOf(git: ReleaseGit, base: string, merged: readonly MergedPullRequest[]): Promise<MergedPullRequest[]> {
  const named = [...new Set(merged.flatMap(({ mergeCommit }) => (mergeCommit === null ? [] : [mergeCommit])))];
  // Of the commits the named merge commits reach, those `base` does not reach; a named merge commit is among them exactly where `base` does not hold it.
  const outside = named.length === 0 ? new Set<string>() : new Set((await git(["rev-list", `^${base}`, ...named, "--"])).split("\n"));
  return merged.filter(({ mergeCommit }) => mergeCommit === null || outside.has(mergeCommit));
}

/** Reads every pull request into `branch`, page after page, through the person's `gh` (`pullRequestsIntoOf`). */
export async function readPullRequestsInto(cli: GitHubCli, branch: string): Promise<PullRequestsInto> {
  return pullRequestsIntoOf(await ghCall(cli, "api", `repos/{owner}/{repo}/pulls?base=${encodeURIComponent(branch)}&state=all&per_page=100`, ["--paginate", "--jq", PULLS_JQ]));
}

/** The release's pull request by its number and its address. */
export interface ReleasePullRequest {
  number: number;
  url: string;
}

/** The pull requests from the release's branch into the default branch that may be the release's: an open one, or null, and those that merged, each with the commit GitHub names for its merge, or null where it names none. */
export interface ReleasePullRequests {
  open: ReleasePullRequest | null;
  merged: (ReleasePullRequest & { mergeCommit: string | null })[];
}

/**
 * The pull requests from the release's branch into the default branch that
 * may be the release's, as `gh pr list --json
 * number,url,state,isCrossRepository,mergeCommit` printed them. It leaves out
 * each whose branch stands in another repository's fork
 * (`isCrossRepository`), since GitHub lists a stranger's fork pull request of
 * the release branch's name beside the release's own, and the close opens the
 * release's own from this repository's branch (#1510); one listed with no
 * `isCrossRepository` reads as this repository's. Of the rest it gives an
 * open one, the lowest number first, and those that merged, the highest
 * number first, so a close the daemon's end cut after the pull request opened
 * or merged takes it again (A10, A11). One closed without a merge is none.
 * It throws a sentence where the text is no list of such, or names a merge
 * commit that is no commit's id.
 */
export function releasePullRequestsOf(text: string): ReleasePullRequests {
  const value = json(text);
  const commitOf = (entry: Record<string, unknown>): string | null | undefined => {
    const { mergeCommit } = entry;
    if (mergeCommit === undefined || mergeCommit === null) return null;
    return isRecord(mergeCommit) && typeof mergeCommit.oid === "string" && isCommitId(mergeCommit.oid) ? mergeCommit.oid : undefined;
  };
  if (!Array.isArray(value) || !value.every((entry) => isRecord(entry) && Number.isSafeInteger(entry.number) && typeof entry.url === "string" && typeof entry.state === "string" && commitOf(entry) !== undefined)) throw new Error("gh pr list printed no list of pull requests Owlery reads");
  const listed = (value as Record<string, unknown>[]).filter(({ isCrossRepository }) => isCrossRepository !== true).map((entry) => ({ number: entry.number as number, url: entry.url as string, state: entry.state as string, mergeCommit: commitOf(entry) ?? null }));
  const open = listed.filter(({ state }) => state === "OPEN").sort((a, b) => a.number - b.number)[0];
  const merged = listed.filter(({ state }) => state === "MERGED").sort((a, b) => b.number - a.number);
  return { open: open === undefined ? null : { number: open.number, url: open.url }, merged: merged.map(({ number, url, mergeCommit }) => ({ number, url, mergeCommit })) };
}

/**
 * Finds the release's pull request from this repository's `branch` into
 * `base` through the person's `gh` (`releasePullRequestsOf`, #1672's H4): the
 * open one, and where none is open, the first of those that merged whose
 * merge commit holds `tip`, the release branch's tip as the read's fetch gave
 * it (`holdsCommit`), or null. A merged one whose merge commit does not hold
 * that tip, as an earlier release's on a branch releases share, or for which
 * GitHub names no merge commit, is not the release's. The clone holds the
 * default branch's tip, fetched in the same read, so it holds each merge
 * commit of a pull request into that branch, and git's sentence is thrown
 * where it does not.
 */
export async function findReleasePullRequest(cli: GitHubCli, git: ReleaseGit, given: { branch: string; base: string; tip: string }): Promise<ReleasePullRequest | null> {
  const { open, merged } = releasePullRequestsOf(await ghCall(cli, "pr", "list", ["--head", given.branch, "--base", given.base, "--state", "all", "--json", "number,url,state,isCrossRepository,mergeCommit", "--limit", "100"]));
  if (open !== null) return open;
  for (const { number, url, mergeCommit } of merged) if (mergeCommit !== null && (await holdsCommit(git, mergeCommit, given.tip))) return { number, url };
  return null;
}

/** Opens the release's pull request from `branch` into `base`, ready and no draft, with the title and the body given, through `gh pr create` with the body in a file of the system's temporary folder, which it removes. The settle of a release opens its pull request through it too (`release-settle-github.ts#openSettlePullRequest`). */
export async function openReleasePullRequest(cli: GitHubCli, given: { branch: string; base: string; title: string; body: string }): Promise<ReleasePullRequest> {
  const folder = mkdtempSync(join(tmpdir(), "owlery-release-close-"));
  try {
    const bodyFile = join(folder, "body.md");
    writeFileSync(bodyFile, given.body, { mode: 0o600 });
    const url = await createPullRequest(cli, { branch: given.branch, base: given.base, title: given.title, bodyFile });
    const number = /\/pull\/([1-9][0-9]*)(?:[/?#]|$)/u.exec(url)?.[1];
    if (number === undefined) throw new Error(`gh pr create printed ${url}, which is no address of a pull request`);
    return { number: Number(number), url };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

/** The commit a tag of the remote stands on, its peeled commit for an annotated tag, or null where the remote holds no tag of the name. */
export async function remoteTagCommit(git: ReleaseGit, remote: string, name: string): Promise<string | null> {
  const refs = new Map<string, string>();
  for (const line of (await git(["ls-remote", remote, `refs/tags/${name}`, `refs/tags/${name}^{}`])).split("\n")) {
    const [object = "", ref = ""] = line.split("\t");
    if (ref !== "") refs.set(ref, object);
  }
  return refs.get(`refs/tags/${name}^{}`) ?? refs.get(`refs/tags/${name}`) ?? null;
}

/** Whether the release reads tagged, or the sentence of a tag of its name on another commit. */
export type TagEnd = { tagged: true } | { tagged: false; says: string };

/**
 * Tags the release's merge commit (`frame/design.md` H4, A7, A11): a remote
 * tag `v<version>` on the merge commit is taken as it stands, and one on
 * another commit stops the close. Otherwise it fetches the default branch so
 * the clone holds the merge commit, takes a local tag of the name on that
 * commit or makes the annotated tag with the message `Release <version>`,
 * stops at a local tag of the name on another commit, and pushes the tag to
 * the remote as `refs/tags/v<version>`, never forced. It moves no tag.
 */
export async function tagRelease(git: ReleaseGit, given: { remote: string; defaultBranch: string; version: string; mergeCommit: string }): Promise<TagEnd> {
  const { name, message } = releaseTagOf(given.version);
  const remote = await remoteTagCommit(git, given.remote, name);
  if (remote === given.mergeCommit) return { tagged: true };
  if (remote !== null) return { tagged: false, says: closeSays.tagElsewhere(name, `on the remote ${given.remote}`, remote, given.mergeCommit) };
  await fetchTip(git, given.remote, given.defaultBranch);
  const [object = "", peeled = ""] = (await git(["for-each-ref", "--format=%(objectname) %(*objectname)", `refs/tags/${name}`])).trim().split(" ");
  const local = peeled !== "" ? peeled : object;
  if (local !== "" && local !== given.mergeCommit) return { tagged: false, says: closeSays.tagElsewhere(name, "in the clone", local, given.mergeCommit) };
  if (local === "") await git(["tag", "-a", name, "-m", message, given.mergeCommit]);
  await git(["push", given.remote, `refs/tags/${name}:refs/tags/${name}`]);
  return { tagged: true };
}
