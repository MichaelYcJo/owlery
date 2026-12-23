// A stand-in for the person's `gh` that the cases of the dialog's calls of
// GitHub run (`src/daemon/github-search.ts` and the modules that call through
// it), and the cases of the daemon's reads of the drafts and of the runs at
// the tags: it notes each call's arguments, and answers each call by its
// first two arguments, as `search repos`, `search code`, `repo view`, `repo
// edit`, `api rate_limit` and `api graphql`, with what the case set for that
// call, and `[]` with exit 0 where it set nothing. A call takes its whole
// answer, which one rename made stand (`stand-in-answers.ts`), before it notes
// itself in `calls`, so an answer set after a call was noted reaches the calls
// after it alone, and a call never answers with parts of two answers. The
// read of the runs at the tags (`src/daemon/tag-runs.ts`) is a call of `api
// graphql` too, told apart by its query, which alone reads the tags' refs,
// and answered as `api graphql tags`. The publish of a draft (`gh release
// edit`, `src/daemon/daemon-publish-draft.ts`) is answered as `release edit`,
// and the stand-in keeps what it read on its standard input, the note. The
// opening of an issue (`gh issue create`, `src/daemon/issue-opening.ts`) and
// the read of one are answered as `issue create` and `issue view`, and the
// stand-in keeps the body the opening read on its standard input. An
// answer printed has the shape the probes of #793's, #811's and #1260's
// frames printed. No case reaches GitHub. `calledGh` is a
// stand-in of its own for the cases of one call: it notes the folder the call
// ran in and its arguments, and answers with what the case gives it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { GitHubCli } from "../src/daemon/github";
import { temporaryRepository } from "./repositories";
import { publishAnswer, takeAnswer } from "./stand-in-answers";
import { standIn } from "./stand-ins";

/** A call the stand-in answers, by its first two arguments, and the read of the runs at the tags by its query. */
export type GhCall = "search repos" | "search code" | "repo view" | "repo edit" | "api rate_limit" | "api graphql" | "api graphql tags" | "release edit" | "issue create" | "issue view";

/** What the stand-in answers a call with: what it prints on each stream and its exit code; `hold` has it note its process id and stand until a signal ends it or its folder is gone. */
export interface GhAnswer {
  out?: string;
  err?: string;
  exit?: number;
  hold?: true;
  /** The call waits, once it is noted, until the case lets calls of its kind go (`go`), or until its folder is gone, and then answers. */
  wait?: true;
  /** Seconds the call waits before it answers. */
  sleep?: number;
}

/** The stand-in `gh` in a folder of its own under `base`, the `GitHubCli` that runs it in `cwd`, the calls it noted, the process ids of the calls it holds, and the setting of an answer, whose parts stand by one rename. An `answer` set after a call stands in `calls()` reaches the calls noted after it, and not that call, and a call that takes its answer while `answer` runs takes every part of the answer before or every part of this one. */
export function githubStandIn(base: string, cwd: string) {
  const folder = join(base, "gh-stand-in");
  mkdirSync(folder, { recursive: true });
  const gh = join(folder, "gh");
  standIn(
    gh,
    [
      `d='${folder}'`,
      'k="$1-$2"',
      // The read of the runs at the tags is told from the other calls of `api graphql` by its query's text, which alone reads the tags' refs.
      'if [ "$k" = api-graphql ]; then case "$*" in *refPrefix*) k=api-graphql-tags ;; esac; fi',
      // The call takes its answer, the folder of parts one publication of `answer` made stand for its key, before it notes itself, so a case that waits for the note and then sets the next answer changes what the next call answers and never what this one does.
      takeAnswer("$k"),
      // The publish reads its note on its standard input, which the stand-in keeps, the last publish's alone, before it notes the call.
      'if [ "$k" = release-edit ]; then cat > "$d/notes"; fi',
      // So does the opening of an issue its body.
      'if [ "$k" = issue-create ]; then cat > "$d/issue-body"; fi',
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      // A held call stands until a signal ends it, or until the case's folder, which holds the stand-in, is gone.
      'if [ -e "$r/hold" ]; then echo $$ >> "$d/held"; while [ -e "$0" ]; do sleep 0.1; done; exit 0; fi',
      'if [ -e "$r/wait" ]; then while [ ! -e "$d/go-$k" ] && [ -e "$0" ]; do sleep 0.1; done; fi',
      'if [ -e "$r/sleep" ]; then sleep "$(cat "$r/sleep")"; fi',
      'if [ -e "$r/err" ]; then cat "$r/err" >&2; fi',
      'if [ -e "$r/out" ]; then cat "$r/out"; else echo "[]"; fi',
      'exit "$(cat "$r/exit" 2>/dev/null || echo 0)"',
    ].join("\n"),
  );
  const lines = (name: string): string[] => (existsSync(join(folder, name)) ? readFileSync(join(folder, name), "utf8").split("\n").filter((line) => line !== "") : []);
  return {
    gh: [gh] as [string],
    cli: (limitMs = 20_000, ended?: AbortSignal): GitHubCli => ({ gh: [gh], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd, limitMs, ended }),
    calls: () => lines("calls"),
    held: () => lines("held").map(Number),
    /** What the last call of `release edit` read on its standard input, or null where none was made. */
    notes: (): string | null => (existsSync(join(folder, "notes")) ? readFileSync(join(folder, "notes"), "utf8") : null),
    /** What the last call of `issue create` read on its standard input, or null where none was made. */
    issueBody: (): string | null => (existsSync(join(folder, "issue-body")) ? readFileSync(join(folder, "issue-body"), "utf8") : null),
    answer: (call: GhCall, answer: GhAnswer): void => {
      const part = (value: string | number | true | undefined): string | undefined => (value === undefined ? undefined : String(value));
      publishAnswer(folder, call.replaceAll(" ", "-"), { out: answer.out, err: answer.err, exit: part(answer.exit), hold: part(answer.hold), wait: part(answer.wait), sleep: part(answer.sleep) });
    },
    /** Lets every call of the kind that waits (`GhAnswer.wait`) go on, those noted and those to come. */
    go: (call: GhCall): void => writeFileSync(join(folder, `go-${call.replaceAll(" ", "-")}`), ""),
  };
}

/** What `gh api rate_limit` prints, as the frame's probe printed it, with the bucket `code_search` and `search` each at `remaining`, the reset at `reset` seconds since the epoch. */
export function rateLimitText(remaining: { search?: number; code_search?: number }, reset: number): string {
  const bucket = (limit: number, left: number) => ({ limit, used: limit - left, remaining: left, reset });
  return JSON.stringify({ resources: { core: bucket(5000, 4999), search: bucket(30, remaining.search ?? 30), code_search: bucket(10, remaining.code_search ?? 10) }, rate: bucket(5000, 4999) });
}

/** A release as a node of the answer of `gh api graphql` to the query of the drafts (`src/daemon/draft-releases.ts#DRAFTS_QUERY`), as the probe of #811's frame printed one: a draft by default, whose page stands at an `untagged-` address and whose title says the tag. `more` overrides a field. */
export function releaseNode(tag: string, createdAt: string, more: Record<string, unknown> = {}): Record<string, unknown> {
  return { name: `Owlery ${tag}`, tagName: tag, isDraft: true, url: `https://github.com/owner/project/releases/tag/untagged-${tag}`, createdAt, ...more };
}

/** What `gh api graphql` prints for that query: the person's permission on the repository and its releases' nodes in the order given, with the repository's `nameWithOwner` where one is given, and, where `note` is given, the release the press's own read names by its tag with that note as its `description`, as the press's query asks for it. */
export function draftsText(permission: string | null, nodes: readonly Record<string, unknown>[], nameWithOwner?: string, note?: string | null): string {
  return JSON.stringify({ data: { repository: { ...(nameWithOwner === undefined ? {} : { nameWithOwner }), viewerPermission: permission, ...(note === undefined ? {} : { release: { description: note } }), releases: { nodes } } } });
}

/** A check suite as a node of the answer of `gh api graphql` to the query of the runs at the tags (`src/daemon/tag-runs.ts#TAGS_QUERY`), as the probe of #1260's frame printed one: by default the suite of the push of the tag `tag` by the workflow `package`, completed and failed, made at `createdAt` and updated a minute later. `more` overrides a field. */
export function suiteNode(tag: string, createdAt: string, more: Record<string, unknown> = {}): Record<string, unknown> {
  const updatedAt = new Date(Date.parse(createdAt) + 60_000).toISOString();
  return { status: "COMPLETED", conclusion: "FAILURE", createdAt, updatedAt, branch: { name: tag }, workflowRun: { url: `https://github.com/owner/project/actions/runs/${tag}`, event: "push", workflow: { id: "W_package", name: "package" } }, ...more };
}

/** A tag as a node of the answer to that query, with the suites of its commit: an annotated tag by default, whose target is a `Tag` that names the commit, or a lightweight one, whose target is the commit. */
export function tagNode(name: string, suites: readonly Record<string, unknown>[], annotated = true): Record<string, unknown> {
  const commit = { checkSuites: { nodes: suites } };
  return { name, target: annotated ? { target: commit } : commit };
}

/** What `gh api graphql` prints for that query: the releases' tags and the tags' nodes, each in the order given. */
export function tagsText(releaseTags: readonly string[], tags: readonly Record<string, unknown>[]): string {
  return JSON.stringify({ data: { repository: { releases: { nodes: releaseTags.map((tagName) => ({ tagName })) }, refs: { nodes: tags } } } });
}

/**
 * A temporary repository, which `cleanups` removes, and a stand-in for `gh`
 * in it that notes the folder it ran in and its arguments one to a line,
 * sleeps `sleep` seconds, prints `out`, writes `err` and exits with `exit`;
 * with `onStop` it exits with that code at the signal that ends it. The
 * `cli` runs it in the repository with the limit given.
 */
export function calledGh(cleanups: (() => void)[], answer: { out?: string; err?: string; exit?: number; sleep?: number; onStop?: number }, limitMs = 20_000) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const gh = join(made.base, "gh");
  const noted = join(made.base, "gh-calls.txt");
  writeFileSync(join(made.base, "out"), answer.out ?? "");
  writeFileSync(join(made.base, "err"), answer.err ?? "");
  standIn(gh, [`{ pwd -P; printf '%s\\n' "$@"; } > '${noted}'`, answer.sleep === undefined ? "" : `${answer.onStop === undefined ? "" : `trap 'exit ${String(answer.onStop)}' TERM\n`}sleep ${String(answer.sleep)} & wait $!`, `cat '${join(made.base, "out")}'`, `cat '${join(made.base, "err")}' >&2`, `exit ${String(answer.exit ?? 0)}`].join("\n"));
  return { ...made, cli: { gh: [gh] as [string], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs }, noted: () => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "") : []) };
}
