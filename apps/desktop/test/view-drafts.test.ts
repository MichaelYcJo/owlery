// layer: logic
import { describe, expect, it } from "vitest";
import { DRAFTS_HEAD, draftGroup } from "../src/renderer/view/drafts";
import type { DraftRelease } from "../src/shared/protocol-github";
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
