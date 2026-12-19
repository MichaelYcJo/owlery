// The reach of a release's close to GitHub and to the release's remote
// (issue #1107, `frame/design.md` *Scope* item 8, A1, A7, A11 and A13),
// through the person's `gh` and git in the repository's folder: the fetch of a
// branch, the pull requests into the release's branch, the release's pull
// request found or opened, and the tag read, made and pushed. Each call ends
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
export const PULLS_JQ = ".[] | {number, title, body, state, merged_at, repository: .base.repo.full_name}";

/**
 * The pull requests into a branch from what `gh api --paginate --jq
 * PULLS_JQ` printed of `repos/{owner}/{repo}/pulls`: each line one pull
 * request. It throws a sentence where a line is no object with a whole
 * number, a title, a state, a body and a merge time of the kinds GitHub gives.
 */
export function pullRequestsIntoOf(text: string): PullRequestsInto {
  const read: { number: number; title: string; body: string; state: string; mergedAt: number | null; repository: string }[] = [];
  for (const line of text.split("\n")) {
    if (line.trim() === "") continue;
    const value = json(line);
    if (!isRecord(value) || !Number.isSafeInteger(value.number) || typeof value.title !== "string" || (value.body !== null && typeof value.body !== "string") || typeof value.state !== "string" || (value.merged_at !== null && typeof value.merged_at !== "string") || typeof value.repository !== "string") throw new Error("gh api printed a pull request Owlery does not read");
    const mergedAt = typeof value.merged_at === "string" ? Date.parse(value.merged_at) : null;
    if (mergedAt !== null && Number.isNaN(mergedAt)) throw new Error("gh api printed a pull request Owlery does not read");
    read.push({ number: value.number as number, title: value.title, body: value.body ?? "", state: value.state, mergedAt, repository: value.repository });
  }
  const open = read.filter(({ state }) => state === "open").sort((a, b) => a.number - b.number);
  const merged = read.filter((each): each is typeof each & { mergedAt: number } => each.mergedAt !== null).sort((a, b) => a.mergedAt - b.mergedAt || a.number - b.number);
  return { open: open.map(({ number, title }) => ({ number, title })), merged: merged.map(({ number, title, body }) => ({ number, title, body })), repository: merged[0]?.repository ?? null };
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

/**
 * The release's pull request among those from the release's branch into the
 * default branch, as `gh pr list --json number,url,state,isCrossRepository`
 * printed them. It leaves out each whose branch stands in another
 * repository's fork (`isCrossRepository`), since GitHub lists a stranger's
 * fork pull request of the release branch's name beside the release's own,
 * and the close opens the release's own from this repository's branch
 * (#1510); one listed with no `isCrossRepository` reads as this
 * repository's. Of the rest it takes an open one, the lowest number first,
 * and otherwise one that merged, the highest number first, so a close the
 * daemon's end cut after the pull request opened or merged takes it again
 * (A10, A11). One closed without a merge is none. It throws a sentence where
 * the text is no list of such.
 */
export function releasePullRequestOf(text: string): ReleasePullRequest | null {
  const value = json(text);
  if (!Array.isArray(value) || !value.every((entry) => isRecord(entry) && Number.isSafeInteger(entry.number) && typeof entry.url === "string" && typeof entry.state === "string")) throw new Error("gh pr list printed no list of pull requests Owlery reads");
  const listed = (value as { number: number; url: string; state: string; isCrossRepository?: unknown }[]).filter(({ isCrossRepository }) => isCrossRepository !== true);
  const open = listed.filter(({ state }) => state === "OPEN").sort((a, b) => a.number - b.number)[0];
  const merged = listed.filter(({ state }) => state === "MERGED").sort((a, b) => b.number - a.number)[0];
  const found = open ?? merged;
  return found === undefined ? null : { number: found.number, url: found.url };
}

/** Finds the release's pull request from this repository's `branch` into `base` through the person's `gh` (`releasePullRequestOf`). */
export async function findReleasePullRequest(cli: GitHubCli, branch: string, base: string): Promise<ReleasePullRequest | null> {
  return releasePullRequestOf(await ghCall(cli, "pr", "list", ["--head", branch, "--base", base, "--state", "all", "--json", "number,url,state,isCrossRepository", "--limit", "100"]));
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
