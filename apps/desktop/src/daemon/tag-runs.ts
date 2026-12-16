// The read of the runs at a repository's newest tags through the person's
// `gh`: one call of `gh api graphql`, run in the repository's main checkout,
// whose owner and name `gh` resolves from the checkout's remotes, and which
// gives the tags of the repository's newest releases, draft or published, and
// its newest tags with the check suites of the commit each names. A tag
// whose run at its push failed and that no release names is a release whose
// build is missing, since the package workflow makes the tag's draft in its
// last step (docs/product.md, "Foundation: the inbox, the Owl Chain and the
// inspection sheet, with terminals on call"). The call is apart from the
// drafts' (`draft-releases.ts`), since `gh` exits 1 where GitHub refuses
// part of a query, and a refusal of the suites would take the drafts with it.
// It reads and writes nothing on GitHub: Owlery reruns no workflow.
//
// The answer is read by a reader that takes its text, and a failure is one
// sentence the person can act on, told apart as `draft-releases.ts` tells its
// own apart: `gh` exits 4 where it is not logged in, and `git remote` prints
// nothing in a repository that has no remote. Every other failure says
// `gh`'s first line.
//
// This module reads no stored state and writes none.
import type { FailedTag } from "../shared/protocol-github";
import { type Ended, type GitHubCli, runProcess, whyFailed } from "./github";
import { NOT_LOGGED_IN, hasNoRemote } from "./issues";
import { RELEASES_READ } from "./draft-releases";

/** How many of a repository's newest tags a read asks GitHub for, the newest first by the date of the tag's commit. A tag older than these is not read. */
export const TAGS_READ = 10;

/** How many of the check suites of a tag's commit a read asks GitHub for, in the order GitHub made them; 100 is the most one connection gives. A suite past these is not read. */
export const SUITES_READ = 100;

/** The conclusions of a check suite under which its run passed: one that ended with any other failed. */
const PASSING: ReadonlySet<string> = new Set(["SUCCESS", "NEUTRAL", "SKIPPED"]);

/** The query of the read: the tags of the newest releases, and the newest tags, each with the check suites of the commit it names, directly or through an annotated tag. It costs one point of the person's GraphQL limit. */
export const TAGS_QUERY = `query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) { releases(first: ${String(RELEASES_READ)}, orderBy: {field: CREATED_AT, direction: DESC}) { nodes { tagName } } refs(refPrefix: "refs/tags/", first: ${String(TAGS_READ)}, orderBy: {field: TAG_COMMIT_DATE, direction: DESC}) { nodes { name target { ...suites ... on Tag { target { ...suites } } } } } } } fragment suites on Commit { checkSuites(first: ${String(SUITES_READ)}) { nodes { status conclusion createdAt updatedAt branch { name } workflowRun { url event workflow { id name } } } } }`;

/** The arguments of the call of `gh`: the owner and the name are `gh`'s own placeholders, which it fills from the remotes of the folder it runs in. */
export const TAGS_ARGS: readonly string[] = ["api", "graphql", "-F", "owner={owner}", "-F", "name={repo}", "-f", `query=${TAGS_QUERY}`];

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** A suite of a tag's push as the judgment reads it: its workflow, by its id and its name, and what a failed tag's row names. */
interface PushSuite {
  workflowId: string;
  workflow: string;
  status: string;
  conclusion: string | null;
  url: string;
  createdAt: number;
  updatedAt: string;
}

/** A suite node of the answer as a suite of the push of the tag named `tag`, or null where it is none: of another branch or event, of no workflow run, or lacking a field the judgment reads. */
function pushSuiteOf(node: unknown, tag: string): PushSuite | null {
  if (!isRecord(node) || !isRecord(node.branch) || node.branch.name !== tag) return null;
  const run = node.workflowRun;
  if (!isRecord(run) || run.event !== "push" || typeof run.url !== "string" || !isRecord(run.workflow)) return null;
  const { id, name } = run.workflow;
  if (typeof name !== "string" || typeof node.status !== "string" || typeof node.updatedAt !== "string") return null;
  return { workflowId: typeof id === "string" ? id : name, workflow: name, status: node.status, conclusion: typeof node.conclusion === "string" ? node.conclusion : null, url: run.url, createdAt: typeof node.createdAt === "string" ? Date.parse(node.createdAt) : Number.NaN, updatedAt: node.updatedAt };
}

/** The suite nodes of the commit a tag's ref names, directly or through an annotated tag, or null where it names no commit. */
function suiteNodesOf(target: unknown): unknown[] | null {
  const commit = isRecord(target) && isRecord(target.checkSuites) ? target : isRecord(target) && isRecord(target.target) && isRecord(target.target.checkSuites) ? target.target : null;
  const nodes = commit !== null && isRecord(commit.checkSuites) ? commit.checkSuites.nodes : null;
  return Array.isArray(nodes) ? (nodes as unknown[]) : null;
}

/**
 * The failed tag a ref node of the answer stands for, or null where none: of
 * the suites of the tag's push, the newest of each workflow, by `createdAt`
 * and then by the order GitHub gave, is read, and the tag failed where one
 * of those is `COMPLETED` with a conclusion other than `SUCCESS`, `NEUTRAL`
 * and `SKIPPED`. Of several such, the row names the one GitHub updated last.
 */
function failedTagOf(ref: unknown): FailedTag | null {
  if (!isRecord(ref) || typeof ref.name !== "string") return null;
  const tag = ref.name;
  const nodes = suiteNodesOf(ref.target);
  if (nodes === null) return null;
  const newest = new Map<string, PushSuite>();
  for (const suite of nodes.flatMap((node) => pushSuiteOf(node, tag) ?? [])) {
    const held = newest.get(suite.workflowId);
    if (held === undefined || !(suite.createdAt < held.createdAt)) newest.set(suite.workflowId, suite);
  }
  const failed = [...newest.values()].filter((suite): suite is PushSuite & { conclusion: string } => suite.status === "COMPLETED" && suite.conclusion !== null && !PASSING.has(suite.conclusion));
  const last = failed.reduce<(typeof failed)[number] | null>((kept, suite) => (kept === null || Date.parse(suite.updatedAt) > Date.parse(kept.updatedAt) ? suite : kept), null);
  return last === null ? null : { tag, workflow: last.workflow, conclusion: last.conclusion, url: last.url, endedAt: last.updatedAt };
}

/**
 * The failed tags `gh api graphql` printed for `TAGS_QUERY`, in the order of
 * the tags, the newest first by the date of the tag's commit: each tag whose
 * run at its push failed (`failedTagOf`) and that none of the newest
 * releases, draft or published, names. A tag whose ref names no commit is
 * not read. It throws, with a sentence, where the text is no answer of the
 * query's form.
 */
export function failedTagsOf(text: string): FailedTag[] {
  let value: unknown;
  try {
    value = JSON.parse(text) as unknown;
  } catch {
    value = undefined;
  }
  const repository = isRecord(value) && isRecord(value.data) ? value.data.repository : undefined;
  const releases = isRecord(repository) && isRecord(repository.releases) ? repository.releases.nodes : undefined;
  const refs = isRecord(repository) && isRecord(repository.refs) ? repository.refs.nodes : undefined;
  if (!Array.isArray(releases) || !Array.isArray(refs)) throw new Error("gh api graphql printed no list of tags Owlery reads");
  const released = new Set(releases.flatMap((node) => (isRecord(node) && typeof node.tagName === "string" ? [node.tagName] : [])));
  return refs.flatMap((ref) => failedTagOf(ref) ?? []).filter((failed) => !released.has(failed.tag));
}

/** The sentence a call that did not end well is answered with, or null where it ended well. */
async function failureOf(cli: GitHubCli, ended: Ended): Promise<string | null> {
  const why = whyFailed("gh api graphql", ended, cli.limitMs);
  if (why === null) return null;
  if (ended.stopped || ended.code === null) return why;
  if (ended.code === NOT_LOGGED_IN) return "gh is not logged in to GitHub, so Owlery cannot read the runs at the repository's tags: run `gh auth login` in a terminal, then read again";
  if (await hasNoRemote(cli)) return "the repository has no remote, so it has no tag on GitHub to read";
  return why;
}

/**
 * Reads the failed tags of the repository `gh` resolves in the folder of
 * `cli` with one call (`TAGS_ARGS`). `cli.ended` ends the call under way and
 * starts none once it has fired. It throws the sentence `failureOf` gives
 * where the call did not end well, and the sentence `failedTagsOf` gives
 * where the answer is not of the query's form.
 */
export async function readFailedTags(cli: GitHubCli): Promise<FailedTag[]> {
  const [command, ...first] = cli.gh;
  const ended = await runProcess(command, [...first, ...TAGS_ARGS], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended });
  const failure = await failureOf(cli, ended);
  if (failure !== null) throw new Error(failure);
  return failedTagsOf(ended.out);
}
