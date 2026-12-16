// layer: process
// The read of the runs at a repository's newest tags through the person's
// `gh` (`src/daemon/tag-runs.ts`, #1260): the call, the reader of its answer,
// which judges the failed tags, and the sentence of each failure, run on a
// stand-in for `gh` in a temporary repository. No case reaches GitHub. When
// the daemon reads, and what it holds of the reads, are
// `daemon-drafts.test.ts`'s.
import { afterEach, describe, expect, it } from "vitest";
import { RELEASES_READ } from "../src/daemon/draft-releases";
import { SUITES_READ, TAGS_ARGS, TAGS_QUERY, TAGS_READ, failedTagsOf, readFailedTags } from "../src/daemon/tag-runs";
import { calledGh, suiteNode, tagNode, tagsText } from "./github-stand-in";
import { git } from "./repositories";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The reason a promise was refused with, or the text "fulfilled". */
async function refusal(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
    return "fulfilled";
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

/** The names of the failed tags the reader gives for the releases' tags and the tags' nodes. */
const failedNames = (releaseTags: readonly string[], tags: readonly Record<string, unknown>[]): string[] => failedTagsOf(tagsText(releaseTags, tags)).map((failed) => failed.tag);

/** A suite of another workflow at the push of the tag `tag`, made at `createdAt`. */
const otherWorkflow = (tag: string, createdAt: string, name: string, more: Record<string, unknown> = {}): Record<string, unknown> => suiteNode(tag, createdAt, { workflowRun: { url: `https://github.com/owner/project/actions/runs/${name}`, event: "push", workflow: { id: `W_${name}`, name } }, ...more });

describe("the reader of the answer to the query of the runs at the tags", () => {
  it("gives a tag whose newest suite of a workflow at its push failed and that no release names, with the workflow, the conclusion as GitHub spells it, the run's page and when the suite was last updated (F1, H1)", () => {
    expect(failedTagsOf(tagsText(["v0.1.0"], [tagNode("v0.2.0", [suiteNode("v0.2.0", "2026-12-10T10:00:00Z")])]))).toEqual([{ tag: "v0.2.0", workflow: "package", conclusion: "FAILURE", url: "https://github.com/owner/project/actions/runs/v0.2.0", endedAt: "2026-12-10T10:01:00.000Z" }]);
  });

  it("gives no tag that a release names, draft or published, among the releases the answer lists (F1, F2)", () => {
    expect(failedNames(["v0.2.0"], [tagNode("v0.2.0", [suiteNode("v0.2.0", "2026-12-10T10:00:00Z")])])).toEqual([]);
  });

  it("reads SUCCESS, NEUTRAL and SKIPPED as passed and every other conclusion as failed, and reads a suite not completed, or completed with no conclusion, as no failure (F1)", () => {
    for (const conclusion of ["SUCCESS", "NEUTRAL", "SKIPPED"]) expect(failedNames([], [tagNode("v1", [suiteNode("v1", "2026-12-10T10:00:00Z", { conclusion })])])).toEqual([]);
    for (const conclusion of ["FAILURE", "CANCELLED", "TIMED_OUT", "STARTUP_FAILURE", "ACTION_REQUIRED", "STALE"]) expect(failedTagsOf(tagsText([], [tagNode("v1", [suiteNode("v1", "2026-12-10T10:00:00Z", { conclusion })])])).map((failed) => failed.conclusion)).toEqual([conclusion]);
    for (const status of ["IN_PROGRESS", "QUEUED", "WAITING", "PENDING", "REQUESTED"]) expect(failedNames([], [tagNode("v1", [suiteNode("v1", "2026-12-10T10:00:00Z", { status, conclusion: null })])])).toEqual([]);
    expect(failedNames([], [tagNode("v1", [suiteNode("v1", "2026-12-10T10:00:00Z", { conclusion: null })])])).toEqual([]);
  });

  it("reads only the newest suite of each workflow by when it was made, so a later run that passed clears an earlier one that failed, whatever order the suites came in (F2)", () => {
    const failed = suiteNode("v1", "2026-12-10T10:00:00Z");
    const passed = suiteNode("v1", "2026-12-10T11:00:00Z", { conclusion: "SUCCESS" });
    expect(failedNames([], [tagNode("v1", [failed, passed])])).toEqual([]);
    expect(failedNames([], [tagNode("v1", [passed, failed])])).toEqual([]);
    expect(failedNames([], [tagNode("v1", [suiteNode("v1", "2026-12-10T10:00:00Z", { conclusion: "SUCCESS" }), suiteNode("v1", "2026-12-10T11:00:00Z")])])).toEqual(["v1"]);
  });

  it("gives one row for a tag where several workflows failed, which names the workflow whose suite GitHub updated last, and keeps a workflow that failed beside one that passed (F3)", () => {
    const late = otherWorkflow("v1", "2026-12-10T09:00:00Z", "tests", { updatedAt: "2026-12-10T12:00:00Z" });
    const early = suiteNode("v1", "2026-12-10T10:00:00Z");
    for (const order of [
      [early, late],
      [late, early],
    ])
      expect(failedTagsOf(tagsText([], [tagNode("v1", order)])).map((failed) => failed.workflow)).toEqual(["tests"]);
    expect(failedTagsOf(tagsText([], [tagNode("v1", [early, otherWorkflow("v1", "2026-12-10T11:00:00Z", "tests", { conclusion: "SUCCESS" })])])).map((failed) => failed.workflow)).toEqual(["package"]);
  });

  it("tells two workflows of one name apart by their id, so the newer run of one does not hide the failure of the other", () => {
    const failed = suiteNode("v1", "2026-12-10T10:00:00Z");
    const passed = suiteNode("v1", "2026-12-10T11:00:00Z", { conclusion: "SUCCESS", workflowRun: { url: "https://github.com/owner/project/actions/runs/2", event: "push", workflow: { id: "W_other", name: "package" } } });
    expect(failedNames([], [tagNode("v1", [failed, passed])])).toEqual(["v1"]);
  });

  it("reads no suite of another branch, of another event or of no workflow run, nor one that lacks the workflow's name, its status, its update or the run's page (F3)", () => {
    const failedOn = (more: Record<string, unknown>): string[] => failedNames([], [tagNode("v1", [suiteNode("v1", "2026-12-10T10:00:00Z", more)])]);
    const run = { url: "https://github.com/owner/project/actions/runs/1", event: "push", workflow: { id: "W_package", name: "package" } };
    expect(failedOn({})).toEqual(["v1"]);
    expect(failedOn({ branch: { name: "main" } })).toEqual([]);
    expect(failedOn({ branch: null })).toEqual([]);
    for (const event of ["pull_request", "workflow_dispatch", "schedule"]) expect(failedOn({ workflowRun: { ...run, event } })).toEqual([]);
    expect(failedOn({ workflowRun: null })).toEqual([]);
    expect(failedOn({ workflowRun: { ...run, url: null } })).toEqual([]);
    expect(failedOn({ workflowRun: { ...run, workflow: null } })).toEqual([]);
    expect(failedOn({ workflowRun: { ...run, workflow: { id: "W_package" } } })).toEqual([]);
    expect(failedOn({ status: null })).toEqual([]);
    expect(failedOn({ updatedAt: null })).toEqual([]);
  });

  it("reads the suites of a lightweight tag's commit as of an annotated tag's, and no tag whose ref names no commit (F6)", () => {
    expect(failedNames([], [tagNode("v1", [suiteNode("v1", "2026-12-10T10:00:00Z")], false), tagNode("v2", [suiteNode("v2", "2026-12-10T10:00:00Z")])])).toEqual(["v1", "v2"]);
    // A tag of a tree, a tag of a tag of a commit, and a ref with no target: GitHub gives none of them the suites of a commit.
    expect(failedNames([], [{ name: "v1", target: {} }, { name: "v2", target: { target: { target: { checkSuites: { nodes: [suiteNode("v2", "2026-12-10T10:00:00Z")] } } } } }, { name: "v3", target: null }, { target: { checkSuites: { nodes: [] } } }])).toEqual([]);
  });

  it("gives the failed tags in the order the answer lists the tags, the newest first by the date of the tag's commit", () => {
    expect(failedNames(["v2"], [tagNode("v3", [suiteNode("v3", "2026-12-01T10:00:00Z")]), tagNode("v2", [suiteNode("v2", "2026-12-12T10:00:00Z")]), tagNode("v1", [suiteNode("v1", "2026-12-14T10:00:00Z")])])).toEqual(["v3", "v1"]);
  });

  it("throws a sentence where the text is no answer of the query's form: no JSON, no repository, no releases or no tags, or either no list (F7)", () => {
    const form = "gh api graphql printed no list of tags Owlery reads";
    const repository = (value: unknown): string => JSON.stringify({ data: { repository: value } });
    for (const text of ["", "not json", "[]", "{}", repository(null), repository({ releases: { nodes: [] } }), repository({ refs: { nodes: [] } }), repository({ releases: { nodes: {} }, refs: { nodes: [] } }), repository({ releases: { nodes: [] }, refs: { nodes: {} } })]) expect(() => failedTagsOf(text)).toThrow(form);
    expect(failedTagsOf(repository({ releases: { nodes: [] }, refs: { nodes: [] } }))).toEqual([]);
  });
});

describe("the call of gh api graphql for the runs at the tags", () => {
  const calling = (answer: Parameters<typeof calledGh>[1], limitMs?: number) => calledGh(cleanups, answer, limitMs);

  it("runs gh api graphql once in the repository's folder with the owner and the name as gh's own placeholders and the query of the newest 10 tags with 100 suites each and the newest 100 releases, and gives the failed tags it read (H2)", async () => {
    const { cli, noted, repo } = calling({ out: tagsText([], [tagNode("v1", [suiteNode("v1", "2026-12-10T10:00:00Z")])]) });
    expect((await readFailedTags(cli)).map((failed) => failed.tag)).toEqual(["v1"]);
    expect(noted()).toEqual([repo, ...TAGS_ARGS]);
    expect(TAGS_ARGS.slice(0, 7)).toEqual(["api", "graphql", "-F", "owner={owner}", "-F", "name={repo}", "-f"]);
    expect(TAGS_QUERY).toContain(`refs(refPrefix: "refs/tags/", first: ${String(TAGS_READ)}, orderBy: {field: TAG_COMMIT_DATE, direction: DESC})`);
    expect(TAGS_QUERY).toContain(`checkSuites(first: ${String(SUITES_READ)})`);
    expect(TAGS_QUERY).toContain(`releases(first: ${String(RELEASES_READ)}, orderBy: {field: CREATED_AT, direction: DESC})`);
    expect([TAGS_READ, SUITES_READ, RELEASES_READ]).toEqual([10, 100, 100]);
    // The stand-ins' guards compare the call by its arguments joined by a space, so the query holds no newline; it reads and writes nothing.
    expect(TAGS_QUERY.startsWith("query(")).toBe(true);
    expect(TAGS_QUERY).not.toContain("\n");
  });

  it("says that gh is not logged in where it exits with 4, whatever it printed, and names what to run (F7)", async () => {
    const { cli } = calling({ err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
    expect(await refusal(readFailedTags(cli))).toBe("gh is not logged in to GitHub, so Owlery cannot read the runs at the repository's tags: run `gh auth login` in a terminal, then read again");
  });

  it("says that the repository has no remote where gh fails and git remote prints nothing, and passes gh's first line where the repository has a remote, GitHub's refusal of the suites among them (F7)", async () => {
    const said = "none of the git remotes configured for this repository point to a known GitHub host. To tell gh about a new GitHub host, please use `gh auth login`";
    const made = calling({ err: `${said}\n`, exit: 1 });
    expect(await refusal(readFailedTags(made.cli))).toBe("the repository has no remote, so it has no tag on GitHub to read");
    git(made.repo, "remote", "add", "origin", "https://gitlab.com/owner/project.git");
    expect(await refusal(readFailedTags(made.cli))).toBe(`gh api graphql exited with code 1: ${said}`);
    // GitHub answers with the data and an error together, and gh exits 1 (G7).
    const refused = calling({ out: tagsText([], []), err: "gh: Resource not accessible by personal access token\n", exit: 1 });
    git(refused.repo, "remote", "add", "origin", "https://github.com/owner/project.git");
    expect(await refusal(readFailedTags(refused.cli))).toBe("gh api graphql exited with code 1: gh: Resource not accessible by personal access token");
  });

  it("says that gh did not end within its limit and was stopped, even where it exits with 4 at the signal, and that an answer not of the query's form is no list of tags (F7)", async () => {
    expect(await refusal(readFailedTags(calling({ sleep: 30, onStop: 4 }, 1000).cli))).toBe("gh api graphql did not end within 1 seconds and was stopped");
    expect(await refusal(readFailedTags(calling({ out: JSON.stringify({ data: { viewer: {} } }) }).cli))).toBe("gh api graphql printed no list of tags Owlery reads");
  });

  it("starts no call once the signal that ends it has fired, and says so (F10)", async () => {
    const { cli, noted } = calling({ out: tagsText([], []) });
    const ended = new AbortController();
    ended.abort();
    expect(await refusal(readFailedTags({ ...cli, ended: ended.signal }))).toBe("gh api graphql did not start: it was ended before it started");
    expect(noted()).toEqual([]);
  });
});
