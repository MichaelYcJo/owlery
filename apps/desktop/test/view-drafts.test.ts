// layer: logic
import { describe, expect, it } from "vitest";
import { DRAFTS_HEAD, draftGroup } from "../src/renderer/view/drafts";
import type { DraftRelease, FailedTag } from "../src/shared/protocol-github";
import type { Repository } from "../src/shared/protocol-repository";
import { PROJECT } from "./view-fixtures";

const NOW = Date.parse("2026-12-14T12:00:00Z");
const MINUTE = 60_000;

const draft = (tag: string, createdAt: string, more: Partial<DraftRelease> = {}): DraftRelease => ({ name: `Owlery ${tag}`, tag, url: `https://github.com/owner/project/releases/tag/untagged-${tag}`, createdAt, ...more });
const repository = (more: Partial<Repository>): Repository => ({ ...PROJECT, ...more });

describe("draftGroup", () => {
  it("holds a row for each draft, the newest first, naming its title, its tag, its repository, its age and its page", () => {
    const group = draftGroup([repository({ drafts: [draft("v0.6.0", "2026-12-12T12:00:00Z"), draft("v0.7.0", "2026-12-14T11:50:00Z")] })], "", "all", NOW);
    expect(group?.heading).toBe(DRAFTS_HEAD);
    expect(group?.rows).toEqual([
      { title: "Owlery v0.7.0", tag: "v0.7.0", repository: "project", age: "10 min", url: "https://github.com/owner/project/releases/tag/untagged-v0.7.0" },
      { title: "Owlery v0.6.0", tag: "v0.6.0", repository: "project", age: "2 days", url: "https://github.com/owner/project/releases/tag/untagged-v0.6.0" },
    ]);
    expect(group?.notes).toEqual([]);
  });

  it("orders the drafts of every repository together by when GitHub made them, the one the sidebar hides among them", () => {
    const group = draftGroup(
      [repository({ id: 1, name: "project", drafts: [draft("v1.0.0", "2026-12-10T00:00:00Z")] }), repository({ id: 2, name: "tool", hidden: true, drafts: [draft("v2.0.0", "2026-12-13T00:00:00Z")] }), repository({ id: 3, name: "docs", drafts: [] })],
      "",
      "all",
      NOW,
    );
    expect(group?.rows.map(({ tag, repository: name }) => `${tag} ${name}`)).toEqual(["v2.0.0 tool", "v1.0.0 project"]);
  });

  it("names a draft with no title by its tag, and keeps two made at one time in the order given", () => {
    const group = draftGroup([repository({ drafts: [draft("v1", "2026-12-14T11:00:00Z", { name: "" }), draft("v2", "2026-12-14T11:00:00Z")] })], "", "all", NOW);
    expect(group?.rows.map(({ title }) => title)).toEqual(["v1", "Owlery v2"]);
  });

  it("stands a draft whose time GitHub gave unreadably last, with no age", () => {
    const group = draftGroup([repository({ drafts: [draft("v0.1.0", "no time"), draft("v0.2.0", "2026-12-14T11:00:00Z")] })], "", "all", NOW);
    expect(group?.rows.map(({ tag, age }) => `${tag}:${age}`)).toEqual(["v0.2.0:1 h", "v0.1.0:"]);
  });

  it("is drawn for no draft: none read, none shown and a daemon of an earlier build that sends no field", () => {
    expect(draftGroup([], "", "all", NOW)).toBeNull();
    expect(draftGroup([repository({ drafts: [] })], "", "all", NOW)).toBeNull();
    expect(draftGroup([repository({})], "", "all", NOW)).toBeNull();
    expect(draftGroup([repository({ draftsFailure: "gh is not logged in" })], "", "all", NOW)).toBeNull();
  });

  it("stands only where no state is chosen and nothing is typed in the search", () => {
    const repositories = [repository({ drafts: [draft("v0.7.0", "2026-12-14T11:00:00Z")] })];
    expect(draftGroup(repositories, "", "all", NOW)).not.toBeNull();
    expect(draftGroup(repositories, "logs", "all", NOW)).toBeNull();
    expect(draftGroup(repositories, "", "waiting", NOW)).toBeNull();
    expect(draftGroup(repositories, "", "signal", NOW)).toBeNull();
    expect(draftGroup(repositories, "", "decided", NOW)).toBeNull();
  });

  it("says, for a repository whose latest read failed, when GitHub was last read for it and why, and keeps its rows", () => {
    const group = draftGroup(
      [
        repository({ id: 1, name: "project", drafts: [draft("v0.7.0", "2026-12-14T11:00:00Z")], draftsReadAt: NOW - 25 * MINUTE, draftsFailure: "gh is not logged in to GitHub, so Owlery cannot read the repository's releases: run `gh auth login` in a terminal, then read again" }),
        repository({ id: 2, name: "tool", drafts: [draft("v2.0.0", "2026-12-13T11:00:00Z")], draftsReadAt: NOW }),
        repository({ id: 3, name: "docs", drafts: [draft("v3.0.0", "2026-12-12T11:00:00Z")], draftsReadAt: NOW - 2 * 60 * MINUTE, draftsFailure: "gh api graphql did not end within 20 seconds and was stopped." }),
      ],
      "",
      "all",
      NOW,
    );
    expect(group?.rows.map(({ tag }) => tag)).toEqual(["v0.7.0", "v2.0.0", "v3.0.0"]);
    expect(group?.notes).toEqual([
      "GitHub was last read for project 25 min ago, and the latest read failed: gh is not logged in to GitHub, so Owlery cannot read the repository's releases: run `gh auth login` in a terminal, then read again.",
      "GitHub was last read for docs 2 h ago, and the latest read failed: gh api graphql did not end within 20 seconds and was stopped.",
    ]);
  });

  it("leaves the time out of the sentence where the daemon sent no time of the last read", () => {
    const group = draftGroup([repository({ drafts: [draft("v0.7.0", "2026-12-14T11:00:00Z")], draftsFailure: "the repository has no remote" })], "", "all", NOW);
    expect(group?.notes).toEqual(["GitHub was last read for project, and the latest read failed: the repository has no remote."]);
  });

  it("says nothing of a failed read of a repository that holds no draft, while another repository's drafts stand", () => {
    const group = draftGroup([repository({ id: 1, drafts: [], draftsFailure: "the repository has no remote" }), repository({ id: 2, name: "tool", drafts: [draft("v2.0.0", "2026-12-13T11:00:00Z")], draftsReadAt: NOW })], "", "all", NOW);
    expect(group?.notes).toEqual([]);
  });
});

const failedTag = (tag: string, endedAt: string, more: Partial<FailedTag> = {}): FailedTag => ({ tag, workflow: "package", conclusion: "FAILURE", url: `https://github.com/owner/project/actions/runs/${tag}`, endedAt, ...more });

describe("draftGroup's failed tags (#1260)", () => {
  it("holds a row for each failed tag of every repository before the drafts' rows, the newest first by the run's end, naming the workflow, how its run ended, that no draft stands, its tag, its repository, its age and the run's page, and the head counts both (F1, F4)", () => {
    const group = draftGroup(
      [
        repository({ id: 1, name: "project", drafts: [draft("v0.7.0", "2026-12-14T11:59:00Z")], failedTags: [failedTag("v0.6.0", "2026-12-13T12:00:00Z")] }),
        repository({ id: 2, name: "tool", hidden: true, failedTags: [failedTag("v2.0.0", "2026-12-14T11:30:00Z", { workflow: "release", conclusion: "CANCELLED" })] }),
      ],
      "",
      "all",
      NOW,
    );
    expect(group?.failed).toEqual([
      { says: "The run of release was cancelled, and no draft stands", tag: "v2.0.0", repository: "tool", age: "30 min", url: "https://github.com/owner/project/actions/runs/v2.0.0" },
      { says: "The run of package failed, and no draft stands", tag: "v0.6.0", repository: "project", age: "1 day", url: "https://github.com/owner/project/actions/runs/v0.6.0" },
    ]);
    expect(group?.rows.map(({ tag }) => tag)).toEqual(["v0.7.0"]);
    expect(group?.notes).toEqual([]);
  });

  it("says a run that timed out timed out, and that a run of any other conclusion did not pass", () => {
    const group = draftGroup([repository({ failedTags: [failedTag("v1", "2026-12-14T11:00:00Z", { conclusion: "TIMED_OUT" }), failedTag("v2", "2026-12-14T10:00:00Z", { conclusion: "STARTUP_FAILURE" })] })], "", "all", NOW);
    expect(group?.failed.map(({ says }) => says)).toEqual(["The run of package timed out, and no draft stands", "The run of package did not pass, and no draft stands"]);
  });

  it("keeps two failed tags whose runs ended at one time in the order given, and stands one whose time GitHub gave unreadably last, with no age (F4)", () => {
    const group = draftGroup([repository({ failedTags: [failedTag("v1", "no time"), failedTag("v2", "2026-12-14T11:00:00Z"), failedTag("v3", "2026-12-14T11:00:00Z")] })], "", "all", NOW);
    expect(group?.failed.map(({ tag, age }) => `${tag}:${age}`)).toEqual(["v2:1 h", "v3:1 h", "v1:"]);
  });

  it("is drawn for a failed tag where no repository holds a draft, and for no failed tag where the daemon sent none, as one of an earlier build sends none (F12)", () => {
    expect(draftGroup([repository({ drafts: [], failedTags: [failedTag("v1", "2026-12-14T11:00:00Z")] })], "", "all", NOW)?.failed.map(({ tag }) => tag)).toEqual(["v1"]);
    expect(draftGroup([repository({ drafts: [], failedTags: [] })], "", "all", NOW)).toBeNull();
    expect(draftGroup([repository({ failedTagsFailure: "the repository has no remote" })], "", "all", NOW)).toBeNull();
    expect(draftGroup([repository({ drafts: [draft("v0.7.0", "2026-12-14T11:00:00Z")] })], "", "all", NOW)?.failed).toEqual([]);
  });

  it("stands with the failed tags only where no state is chosen and nothing is typed in the search", () => {
    const repositories = [repository({ failedTags: [failedTag("v1", "2026-12-14T11:00:00Z")] })];
    expect(draftGroup(repositories, "logs", "all", NOW)).toBeNull();
    expect(draftGroup(repositories, "", "waiting", NOW)).toBeNull();
  });

  it("says, for a repository whose latest read of the runs at its tags failed and that holds a failed tag, when the runs were last read and why, after its drafts' sentence, and keeps its rows (F7)", () => {
    const group = draftGroup(
      [
        repository({ id: 1, name: "project", drafts: [draft("v0.7.0", "2026-12-14T11:00:00Z")], draftsReadAt: NOW - 25 * MINUTE, draftsFailure: "the repository has no remote", failedTags: [failedTag("v0.6.0", "2026-12-13T12:00:00Z")], failedTagsReadAt: NOW - 40 * MINUTE, failedTagsFailure: "gh api graphql exited with code 1: Resource not accessible by personal access token" }),
        repository({ id: 2, name: "tool", failedTags: [failedTag("v2.0.0", "2026-12-13T11:00:00Z")], failedTagsFailure: "gh api graphql did not end within 20 seconds and was stopped." }),
      ],
      "",
      "all",
      NOW,
    );
    expect(group?.failed.map(({ tag }) => tag)).toEqual(["v0.6.0", "v2.0.0"]);
    expect(group?.notes).toEqual([
      "GitHub was last read for project 25 min ago, and the latest read failed: the repository has no remote.",
      "The runs at the tags of project were last read 40 min ago, and the latest read failed: gh api graphql exited with code 1: Resource not accessible by personal access token.",
      "The runs at the tags of tool were last read, and the latest read failed: gh api graphql did not end within 20 seconds and was stopped.",
    ]);
  });

  it("says nothing of a failed read of the runs at the tags of a repository that holds no failed tag, and a failed read of them changes nothing the drafts' sentence says (F7)", () => {
    const group = draftGroup([repository({ drafts: [draft("v0.7.0", "2026-12-14T11:00:00Z")], draftsReadAt: NOW, failedTags: [], failedTagsReadAt: NOW, failedTagsFailure: "the repository has no remote" })], "", "all", NOW);
    expect(group?.notes).toEqual([]);
    expect(group?.rows.map(({ tag }) => tag)).toEqual(["v0.7.0"]);
  });
});
