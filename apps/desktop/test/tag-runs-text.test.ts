// layer: logic
// The reader of what `gh api graphql` prints for the query of the runs at a
// repository's newest tags (`src/daemon/tag-runs.ts#failedTagsOf`, #1260),
// which judges the failed tags, called with text. No case starts a process;
// the call and the sentence of each failure are `tag-runs.test.ts`'s.
import { describe, expect, it } from "vitest";
import { failedTagsOf } from "../src/daemon/tag-runs";
import { suiteNode, tagNode, tagsText } from "./github-stand-in";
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
    // A suite under way gives no conclusion, and one a rerun took back keeps none that counts, whatever GitHub still gives.
    for (const status of ["IN_PROGRESS", "QUEUED", "WAITING", "PENDING", "REQUESTED", null]) for (const conclusion of [null, "FAILURE"]) expect(failedNames([], [tagNode("v1", [suiteNode("v1", "2026-12-10T10:00:00Z", { status, conclusion })])])).toEqual([]);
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
    expect(failedNames([], [{ name: "v1", target: {} }, { name: "v2", target: { target: { target: { checkSuites: { nodes: [suiteNode("v2", "2026-12-10T10:00:00Z")] } } } } }, { name: "v3", target: null }])).toEqual([]);
    // A ref with no name is no tag, though a suite of no branch's name stands at its commit.
    expect(failedNames([], [{ target: { checkSuites: { nodes: [suiteNode("v4", "2026-12-10T10:00:00Z", { branch: {} })] } } }])).toEqual([]);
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
