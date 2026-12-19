// The read of a repository's draft releases through the person's `gh`: one
// call of `gh api graphql`, run in the repository's main checkout, whose
// owner and name `gh` resolves from the checkout's remotes, and which gives
// the person's permission on the repository and its newest releases. GitHub
// shows a draft release to a caller who can push to the repository alone, so
// the drafts are kept where the permission is one that pushes, and the read
// gives none otherwise. The same call gives what the press that publishes a
// draft reads (`daemon-publish-draft.ts`): the repository's owner and name,
// and the tag, the draft mark, the prerelease mark and the note GitHub holds
// of each release it read, and what the notice of a published draft reads (`release-offer.ts`):
// each release's title, whether GitHub marks it latest, and whether it holds
// the update's file `latest-mac.yml`. Owlery publishes a draft only at the person's press of "Publish" in
// the dialog the draft's row opens, edits no release otherwise and deletes
// none, so its calls of `gh` about a release read but that press's: this one,
// and the read of the runs at the repository's tags (`tag-runs.ts`), which
// reads the tags of the same releases (docs/product.md, "Foundation: the
// inbox, the Owl Chain and the inspection sheet, with terminals on call").
//
// The answer is read by a reader that takes its text, and a failure is one
// sentence the person can act on, told apart by an exit code or an exact
// output and never by `gh`'s words, as `issues.ts` tells its own apart: `gh`
// exits 4 where it is not logged in, and `git remote` prints nothing in a
// repository that has no remote. Every other failure says `gh`'s first line.
//
// This module reads no stored state and writes none.
import type { DraftRelease } from "../shared/protocol-github";
import { type Ended, type GitHubCli, runProcess, whyFailed } from "./github";
import { NOT_LOGGED_IN, hasNoRemote } from "./issues";

/** How many of a repository's newest releases a read asks GitHub for, the newest first by when they were made. A draft older than these is not read. */
export const RELEASES_READ = 100;

/** The permissions on a repository under which GitHub shows a caller its draft releases. */
export const PUSH_PERMISSIONS: readonly string[] = ["WRITE", "MAINTAIN", "ADMIN"];

/** The name of the file of a release that a signed app reads its update from (`frame/design.md` of #1259, G6). */
export const UPDATE_FILE = "latest-mac.yml";

/** The query of the read: the repository's owner and name, the person's permission on it, and its newest releases with what a draft row names, whether each is a prerelease, whether GitHub marks it latest, the note it holds (`description`), and how many of its assets are named `UPDATE_FILE`, at most one. It costs one point of the person's GraphQL limit (`frame/design.md` of #1259, G4). */
export const DRAFTS_QUERY = `query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) { nameWithOwner viewerPermission releases(first: ${String(RELEASES_READ)}, orderBy: {field: CREATED_AT, direction: DESC}) { nodes { name tagName isDraft isPrerelease isLatest url createdAt description releaseAssets(first: 1, name: "${UPDATE_FILE}") { totalCount } } } } }`;

/** The arguments of the call of `gh`: the owner and the name are `gh`'s own placeholders, which it fills from the remotes of the folder it runs in. */
export const DRAFTS_ARGS: readonly string[] = ["api", "graphql", "-F", "owner={owner}", "-F", "name={repo}", "-f", `query=${DRAFTS_QUERY}`];

/** A release a read gave, as the press that publishes a draft and the notice of a published one read it: its tag, its title as GitHub gives it, which may be empty, the note it holds as GitHub gives it, which may be empty, whether GitHub holds it as a draft and as a prerelease, whether GitHub marks it latest, and whether it holds an asset named `UPDATE_FILE`. */
export interface ReleaseMark {
  tag: string;
  name: string;
  body: string;
  draft: boolean;
  prerelease: boolean;
  latest: boolean;
  updateFile: boolean;
}

/** What a read gives: the person's permission on the repository as GitHub names it, or null where it names none; the repository's `<owner>/<name>` as GitHub gives it, or null where it gives none; the drafts the person can see, the newest first; and each release the answer held with a tag, drafts only where the permission pushes, in the order the answer gave them. */
export interface ReadDrafts {
  permission: string | null;
  nameWithOwner: string | null;
  drafts: DraftRelease[];
  releases: ReleaseMark[];
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** A draft of a node of the answer, or null where the node is no draft, or holds no tag, no address or no time. */
function draftOf(node: unknown): DraftRelease | null {
  if (!isRecord(node) || node.isDraft !== true) return null;
  if (typeof node.tagName !== "string" || typeof node.url !== "string" || typeof node.createdAt !== "string") return null;
  return { name: typeof node.name === "string" ? node.name : "", tag: node.tagName, url: node.url, createdAt: node.createdAt };
}

/** Whether a node of the answer holds an asset named `UPDATE_FILE`: a count of such assets above 0. */
const holdsUpdateFile = (node: Record<string, unknown>): boolean => isRecord(node.releaseAssets) && typeof node.releaseAssets.totalCount === "number" && node.releaseAssets.totalCount > 0;

/** The mark of a node of the answer, or null where the node holds no tag. A node that holds no `isPrerelease` of true is no prerelease, one that holds no `isLatest` of true is not marked latest, one with no count of `UPDATE_FILE` above 0 holds no such file, one with no title has the empty one, and one with no `description` the empty note. */
function markOf(node: unknown): ReleaseMark | null {
  if (!isRecord(node) || typeof node.tagName !== "string") return null;
  return { tag: node.tagName, name: typeof node.name === "string" ? node.name : "", body: typeof node.description === "string" ? node.description : "", draft: node.isDraft === true, prerelease: node.isPrerelease === true, latest: node.isLatest === true, updateFile: holdsUpdateFile(node) };
}

/**
 * The permission, the repository's name, the drafts and the releases' marks
 * `gh api graphql` printed for `DRAFTS_QUERY`. The drafts are the nodes whose
 * `isDraft` is true, kept only where the permission is one that pushes
 * (`PUSH_PERMISSIONS`), and ordered the newest first by `createdAt` whatever
 * order the nodes came in; the marks are each node that holds a tag, a
 * draft's only where the permission pushes. It throws, with a sentence, where
 * the text is no answer of the query's form.
 */
export function draftsOf(text: string): ReadDrafts {
  let value: unknown;
  try {
    value = JSON.parse(text) as unknown;
  } catch {
    value = undefined;
  }
  const repository = isRecord(value) && isRecord(value.data) ? value.data.repository : undefined;
  const nodes = isRecord(repository) && isRecord(repository.releases) ? repository.releases.nodes : undefined;
  if (!isRecord(repository) || !Array.isArray(nodes)) throw new Error("gh api graphql printed no list of releases Owlery reads");
  const permission = typeof repository.viewerPermission === "string" ? repository.viewerPermission : null;
  const nameWithOwner = typeof repository.nameWithOwner === "string" ? repository.nameWithOwner : null;
  const pushes = permission !== null && PUSH_PERMISSIONS.includes(permission);
  const releases = nodes.flatMap((node) => markOf(node) ?? []).filter((mark) => pushes || !mark.draft);
  if (!pushes) return { permission, nameWithOwner, drafts: [], releases };
  const drafts = nodes.flatMap((node) => draftOf(node) ?? []);
  return { permission, nameWithOwner, drafts: drafts.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)), releases };
}

/** The sentence a call that did not end well is answered with, or null where it ended well. */
async function failureOf(cli: GitHubCli, ended: Ended): Promise<string | null> {
  const why = whyFailed("gh api graphql", ended, cli.limitMs);
  if (why === null) return null;
  if (ended.stopped || ended.code === null) return why;
  if (ended.code === NOT_LOGGED_IN) return "gh is not logged in to GitHub, so Owlery cannot read the repository's releases: run `gh auth login` in a terminal, then read again";
  if (await hasNoRemote(cli)) return "the repository has no remote, so it has no release on GitHub to read";
  return why;
}

/**
 * Reads the drafts of the repository `gh` resolves in the folder of `cli`
 * with one call (`DRAFTS_ARGS`): the drafts among its newest `RELEASES_READ`
 * releases, and the person's permission on it. `cli.ended` ends the call
 * under way and starts none once it has fired. It throws the sentence
 * `failureOf` gives where the call did not end well, and the sentence
 * `draftsOf` gives where the answer is not of the query's form.
 */
export async function readDrafts(cli: GitHubCli): Promise<ReadDrafts> {
  const [command, ...first] = cli.gh;
  const ended = await runProcess(command, [...first, ...DRAFTS_ARGS], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended });
  const failure = await failureOf(cli, ended);
  if (failure !== null) throw new Error(failure);
  return draftsOf(ended.out);
}
