// The reach of a release's close to GitHub and to the release's remote
// (issue #1107, `frame/design.md` *Scope* item 8, A1, A7, A11 and A13),
// through the person's `gh` and git in the repository's folder: the fetch of a
// branch, the pull requests into the release's branch and which of them are
// the release's own, the release's pull request found or opened, and the tag
// read, made and pushed. On a branch that releases share, the release's pull
// request into the default branch is told from an earlier release's by its
// head commit, which is the release branch's tip whatever method merged it,
// and git tells the release's own pull requests into its branch by the merge
// commits the release branch's tip holds and the default branch's tip does
// not (#1672's H4). Each call ends
// where the close's signal fires (`github.ts#runProcess`), and each throws a
// sentence with the call's own words where it did not end well or printed
// what does not read. Nothing here decides what the close does: that is
// `release-close.ts`'s, and the daemon's subject (`daemon-release-close.ts`)
// calls these and stores what they give.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pastSettings } from "./git-past-settings";
import { type GitHubCli, createPullRequest, ghCall, runProcess, whyFailed } from "./github";
import { isRecord, json } from "./json-values";
import { recordRespelling } from "./machine-paths";
import type { MergedPullRequest, OpenPullRequest } from "./release-close";
import { releaseTagOf, closeSays } from "./release-close";
import { type CloseWait, closeWait } from "./release-close-stops";
import { ReleaseLeft } from "./release-removal";
import { SignatureStop, type SigningStep } from "./release-signature-tries";
import { namingPointers } from "./submodule-pointers";

/** The person's git in the repository's folder: it gives what git printed, and throws a sentence where git did not end well. */
export type ReleaseGit = (args: readonly string[]) => Promise<string>;

/** The person's git in `folder`, run with `gh`'s environment and no prompt, each call ended where the signal of `cli` fires, and given what `git-past-settings.ts` and `submodule-pointers.ts` state for its command. */
export function releaseGit(folder: string, cli: GitHubCli): ReleaseGit {
  return async (args) => {
    const ended = await runProcess("git", pastSettings(namingPointers(args)), { cwd: folder, env: { ...cli.env, GIT_TERMINAL_PROMPT: "0" }, limitMs: cli.limitMs, ended: cli.ended });
    const why = whyFailed(`git ${args[0] ?? ""}`, ended, cli.limitMs);
    if (why !== null) throw new Error(why);
    return ended.out;
  };
}

/** Fetches the remote's branch into its remote-tracking branch, with no tag, inside no submodule and never by force into a local branch, and gives the commit the fetch read. */
export async function fetchTip(git: ReleaseGit, remote: string, branch: string): Promise<string> {
  const tracking = `refs/remotes/${remote}/${branch}`;
  await git(["fetch", "--no-tags", "--no-recurse-submodules", remote, `+refs/heads/${branch}:${tracking}`]);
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
 * The release's own of the pull requests merged into its branch, in their
 * order (#1672's H4): each whose merge commit the commit `tip`, the release
 * branch's tip, holds and the commit `base`, the default branch's tip, does
 * not, both as the read's fetches gave them, and each whose merge commit
 * GitHub does not name. On a branch earlier releases closed from by a merge
 * commit, the default branch holds their merge commits, so their pull
 * requests are not listed again; where they were squashed or rebased into it
 * and the branch still stands, it holds none of them, and they are listed
 * again, as on a branch cut for one release, where it holds none; and where
 * the branch was removed after such a squash or rebase and cut again from the
 * default branch, the tip holds none of them, and they are not listed,
 * whether or not the clone holds their merge commits. The caller reads the list before it fetches `tip`, so the tip
 * holds the merge of each pull request the list names merged into the branch.
 * One call of git reads them all, and none where GitHub names no merge
 * commit, and it throws git's sentence where git fails, as at a tip or a base
 * the clone does not hold.
 */
export async function unreleasedOf(git: ReleaseGit, given: { base: string; tip: string }, merged: readonly MergedPullRequest[]): Promise<MergedPullRequest[]> {
  if (merged.every(({ mergeCommit }) => mergeCommit === null)) return [...merged];
  // The commits the release branch's tip reaches and the default branch's tip does not: a named merge commit not among them is held by the default branch's tip, or is not on the release branch as the fetch read it.
  const outside = new Set((await git(["rev-list", given.tip, `^${given.base}`, "--"])).split("\n"));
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

/** The pull requests from the release's branch into the default branch that may be the release's: an open one, or null, and those that merged, each with the commit GitHub names as its head, or null where it names none. */
export interface ReleasePullRequests {
  open: ReleasePullRequest | null;
  merged: (ReleasePullRequest & { head: string | null })[];
}

/**
 * The pull requests from the release's branch into the default branch that
 * may be the release's, as `gh pr list --json
 * number,url,state,isCrossRepository,headRefOid` printed them. It leaves out
 * each whose branch stands in another repository's fork
 * (`isCrossRepository`), since GitHub lists a stranger's fork pull request of
 * the release branch's name beside the release's own, and the close opens the
 * release's own from this repository's branch (#1510); one listed with no
 * `isCrossRepository` reads as this repository's. Of the rest it gives an
 * open one, the lowest number first, and those that merged, the highest
 * number first, so a close the daemon's end cut after the pull request opened
 * or merged takes it again (A10, A11). One closed without a merge is none.
 * It throws a sentence where the text is no list of such, or names a head
 * that is no commit's id.
 */
export function releasePullRequestsOf(text: string): ReleasePullRequests {
  const value = json(text);
  const headOf = (entry: Record<string, unknown>): string | null | undefined => {
    const { headRefOid } = entry;
    if (headRefOid === undefined || headRefOid === null) return null;
    return typeof headRefOid === "string" && isCommitId(headRefOid) ? headRefOid : undefined;
  };
  if (!Array.isArray(value) || !value.every((entry) => isRecord(entry) && Number.isSafeInteger(entry.number) && typeof entry.url === "string" && typeof entry.state === "string" && headOf(entry) !== undefined)) throw new Error("gh pr list printed no list of pull requests Owlery reads");
  const listed = (value as Record<string, unknown>[]).filter(({ isCrossRepository }) => isCrossRepository !== true).map((entry) => ({ number: entry.number as number, url: entry.url as string, state: entry.state as string, head: headOf(entry) ?? null }));
  const open = listed.filter(({ state }) => state === "OPEN").sort((a, b) => a.number - b.number)[0];
  const merged = listed.filter(({ state }) => state === "MERGED").sort((a, b) => b.number - a.number);
  return { open: open === undefined ? null : { number: open.number, url: open.url }, merged: merged.map(({ number, url, head }) => ({ number, url, head })) };
}

/**
 * Finds the release's pull request from this repository's `branch` into
 * `base` through the person's `gh` (`releasePullRequestsOf`, #1672's H4): the
 * open one, and where none is open, the first of those that merged whose
 * head commit is `tip`, the release branch's tip as the read's fetch gave it,
 * or null. A pull request's head is the branch's tip at its merge whatever
 * method merged it, a merge commit, a squash or a rebase, and the daemon never
 * moves the branch back (H1), so the head of the release's own pull request is
 * the tip where no work came after its merge, and a head that is not the tip,
 * as an earlier release's on a branch releases share, or none GitHub names,
 * is not the release's. It asks the clone nothing, so a head the clone does
 * not hold, as one of a branch deleted and cut again, is not the release's
 * either.
 */
export async function findReleasePullRequest(cli: GitHubCli, given: { branch: string; base: string; tip: string }): Promise<ReleasePullRequest | null> {
  const { open, merged } = releasePullRequestsOf(await ghCall(cli, "pr", "list", ["--head", given.branch, "--base", given.base, "--state", "all", "--json", "number,url,state,isCrossRepository,headRefOid", "--limit", "100"]));
  if (open !== null) return open;
  const found = merged.find(({ head }) => head === given.tip);
  return found === undefined ? null : { number: found.number, url: found.url };
}

/** Opens the release's pull request from `branch` into `base`, ready and no draft, with the title given and the body, in which the folders of the person's machine are spelled as in a record (`machine-paths.ts`), through `gh pr create` with the body in a file of the system's temporary folder, which it removes. The settle of a release opens its pull request through it too (`release-settle-github.ts#openSettlePullRequest`). */
export async function openReleasePullRequest(cli: GitHubCli, given: { branch: string; base: string; title: string; body: string }): Promise<ReleasePullRequest> {
  const folder = mkdtempSync(join(tmpdir(), "owlery-release-close-"));
  try {
    const bodyFile = join(folder, "body.md");
    // The body holds words of an agent that no record held before: the grounds of the release's number and the settler's account.
    writeFileSync(bodyFile, recordRespelling(cli.cwd)(given.body), { mode: 0o600 });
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

/** Whether the release reads tagged, or what holds the tag, as a tag of its name on another commit or one git could not sign. */
export type TagEnd = { tagged: true } | ({ tagged: false } & CloseWait);

/**
 * Tags the release's merge commit (`frame/design.md` H4, A7, A11): a remote
 * tag `v<version>` on the merge commit is taken as it stands, and one on
 * another commit stops the close. Otherwise it fetches the default branch so
 * the clone holds the merge commit, takes a local tag of the name on that
 * commit or makes the annotated tag with the message `Release <version>`,
 * stops at a local tag of the name on another commit, and pushes the tag to
 * the remote as `refs/tags/v<version>`, never forced. It moves no tag. The
 * tag is made in the step `signing` (`release-signature-tries.ts`, #2065),
 * and git signs it where `tag.gpgSign` is on. Where git could not, or the
 * next try is not due yet, no tag is made or pushed and the close stops with
 * the step's sentence, which a tag that stands on the remote or in the clone
 * by a later read ends. Right before the making, or the push where the clone
 * holds the tag, it asks `begins`, and makes and pushes nothing and throws
 * `ReleaseLeft` where that gives null, as where the person is removing the
 * repository. Otherwise what `begins` gave is called once the push or the
 * step has ended (`release-removal.ts`, #2194).
 */
export async function tagRelease(git: ReleaseGit, given: { remote: string; defaultBranch: string; version: string; mergeCommit: string; signing: SigningStep; begins: () => (() => void) | null }): Promise<TagEnd> {
  const { name, message } = releaseTagOf(given.version);
  const remote = await remoteTagCommit(git, given.remote, name);
  if (remote === given.mergeCommit) return { tagged: true };
  if (remote !== null) return { tagged: false, ...closeWait(closeSays.tagElsewhere(name, `on the remote ${given.remote}`, remote, given.mergeCommit), "tag", given.mergeCommit) };
  await fetchTip(git, given.remote, given.defaultBranch);
  const [object = "", peeled = ""] = (await git(["for-each-ref", "--format=%(objectname) %(*objectname)", `refs/tags/${name}`])).trim().split(" ");
  const local = peeled !== "" ? peeled : object;
  if (local !== "" && local !== given.mergeCommit) return { tagged: false, ...closeWait(closeSays.tagElsewhere(name, "in the clone", local, given.mergeCommit), "tag", given.mergeCommit) };
  const ends = given.begins();
  if (ends === null) throw new ReleaseLeft(`release ${given.version} is not tagged`);
  try {
    if (local === "") await given.signing((sign) => (sign ?? git)(["tag", "-a", name, "-m", message, given.mergeCommit]));
    await git(["push", given.remote, `refs/tags/${name}:refs/tags/${name}`]);
  } catch (error) {
    if (error instanceof SignatureStop) return { tagged: false, ...closeWait(error.says, "tag", given.mergeCommit) };
    throw error;
  } finally {
    ends();
  }
  return { tagged: true };
}
