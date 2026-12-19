// layer: process
// The read of a repository's draft releases through the person's `gh`
// (`src/daemon/draft-releases.ts`, #811): the call, the reader of its answer
// and the sentence of each failure, run on a stand-in for `gh` in a
// temporary repository. No case reaches GitHub. The daemon's arrangement of
// the reads, and what it holds of them, are `daemon-drafts.test.ts`'s.
import { afterEach, describe, expect, it } from "vitest";
import { DRAFTS_ARGS, DRAFTS_QUERY, RELEASES_READ, UPDATE_FILE, draftsOf, readDrafts } from "../src/daemon/draft-releases";
import { calledGh, draftsText, releaseNode } from "./github-stand-in";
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

const OLDER = releaseNode("v0.5.0", "2026-11-20T10:00:00Z");
const NEWER = releaseNode("v0.7.0", "2026-12-10T10:00:00Z", { name: "" });
const PUBLISHED = releaseNode("v0.6.0", "2026-12-01T10:00:00Z", { isDraft: false });

describe("the reader of the answer to the query of the drafts", () => {
  it("keeps the nodes whose isDraft is true, the newest first by createdAt whatever order they came in, each with its title as GitHub gives it, its tag, its address and its time", () => {
    const read = draftsOf(draftsText("ADMIN", [OLDER, PUBLISHED, NEWER]));
    expect(read.permission).toBe("ADMIN");
    expect(read.drafts).toEqual([
      { name: "", tag: "v0.7.0", url: "https://github.com/owner/project/releases/tag/untagged-v0.7.0", createdAt: "2026-12-10T10:00:00Z" },
      { name: "Owlery v0.5.0", tag: "v0.5.0", url: "https://github.com/owner/project/releases/tag/untagged-v0.5.0", createdAt: "2026-11-20T10:00:00Z" },
    ]);
    expect(draftsOf(draftsText("ADMIN", [PUBLISHED])).drafts).toEqual([]);
  });

  it("keeps a draft where the permission is WRITE, MAINTAIN or ADMIN, and none where it is READ, TRIAGE or none, since GitHub shows a draft to a caller who can push alone (D6)", () => {
    for (const permission of ["WRITE", "MAINTAIN", "ADMIN"]) expect(draftsOf(draftsText(permission, [NEWER])).drafts).toHaveLength(1);
    for (const permission of ["READ", "TRIAGE", null]) expect(draftsOf(draftsText(permission, [NEWER]))).toMatchObject({ permission, drafts: [] });
  });

  it("gives the repository's owner and name, and the tag, the draft mark and the prerelease mark of each release in the answer's order, a draft's only where the permission pushes, for the press that publishes a draft (#1259, Scope item 3)", () => {
    const prerelease = releaseNode("v0.8.0-rc.1", "2026-12-11T10:00:00Z", { isPrerelease: true });
    expect(draftsOf(draftsText("WRITE", [NEWER, prerelease, PUBLISHED], "owner/project"))).toMatchObject({
      nameWithOwner: "owner/project",
      releases: [
        { tag: "v0.7.0", draft: true, prerelease: false },
        { tag: "v0.8.0-rc.1", draft: true, prerelease: true },
        { tag: "v0.6.0", draft: false, prerelease: false },
      ],
    });
    expect(draftsOf(draftsText("READ", [NEWER, PUBLISHED], "owner/project")).releases).toMatchObject([{ tag: "v0.6.0", draft: false, prerelease: false }]);
    // An answer of an earlier form, with neither field, reads as no name and no prerelease.
    expect(draftsOf(draftsText("ADMIN", [NEWER])).nameWithOwner).toBeNull();
    expect(DRAFTS_QUERY).toContain("nameWithOwner viewerPermission");
    expect(DRAFTS_QUERY).toContain("nodes { name tagName isDraft isPrerelease ");
  });

  it("gives each release's title, whether GitHub marks it latest and whether it holds the update's file latest-mac.yml, for the notice of a published draft, in the same one call (#1259, Scope item 10, G4)", () => {
    const latest = releaseNode("v0.6.0", "2026-12-01T10:00:00Z", { isDraft: false, isLatest: true, releaseAssets: { totalCount: 1 } });
    const bare = releaseNode("v0.5.0", "2026-11-20T10:00:00Z", { isDraft: false, isLatest: false, releaseAssets: { totalCount: 0 }, name: null });
    expect(draftsOf(draftsText("ADMIN", [latest, bare, NEWER])).releases).toEqual([
      { tag: "v0.6.0", name: "Owlery v0.6.0", draft: false, prerelease: false, latest: true, updateFile: true },
      { tag: "v0.5.0", name: "", draft: false, prerelease: false, latest: false, updateFile: false },
      { tag: "v0.7.0", name: "", draft: true, prerelease: false, latest: false, updateFile: false },
    ]);
    // An answer of an earlier form, with neither field, reads as not latest and holding no update's file.
    expect(draftsOf(draftsText("ADMIN", [PUBLISHED])).releases).toEqual([{ tag: "v0.6.0", name: "Owlery v0.6.0", draft: false, prerelease: false, latest: false, updateFile: false }]);
    expect(UPDATE_FILE).toBe("latest-mac.yml");
    expect(DRAFTS_QUERY).toContain('nodes { name tagName isDraft isPrerelease isLatest url createdAt releaseAssets(first: 1, name: "latest-mac.yml") { totalCount } }');
  });

  it("gives the note GitHub holds of the release the press's read names by its tag, the empty note where GitHub gives null, as it does for a draft whose note is empty, and where the answer names no release, as the timed read's does, and none where the permission does not push (#1259, round 2, findings 1 and 2)", () => {
    expect(draftsOf(draftsText("ADMIN", [NEWER], "owner/project", "Written on GitHub.\r\n\r\nA second line.")).body).toBe("Written on GitHub.\r\n\r\nA second line.");
    expect(draftsOf(draftsText("ADMIN", [NEWER], "owner/project", null)).body).toBe("");
    expect(draftsOf(draftsText("ADMIN", [NEWER], "owner/project")).body).toBe("");
    expect(draftsOf(draftsText("READ", [NEWER], "owner/project", "Written on GitHub.")).body).toBe("");
  });

  it("leaves out a draft node that holds no tag, no address or no time, and reads a missing title as the empty one", () => {
    const bare = { isDraft: true, tagName: "v1", url: "https://github.com/owner/project/releases/tag/untagged-v1", createdAt: "2026-12-10T10:00:00Z" };
    expect(draftsOf(draftsText("ADMIN", [bare, { ...bare, tagName: undefined }, { ...bare, url: 3 }, { ...bare, createdAt: null }])).drafts).toEqual([{ name: "", tag: "v1", url: bare.url, createdAt: bare.createdAt }]);
  });

  it("throws a sentence where the text is no answer of the query's form: no JSON, no repository, no releases, or releases that are no list (D7)", () => {
    const form = "gh api graphql printed no list of releases Owlery reads";
    for (const text of ["", "not json", "[]", "{}", JSON.stringify({ data: { repository: null } }), JSON.stringify({ data: { repository: { viewerPermission: "ADMIN" } } }), JSON.stringify({ data: { repository: { releases: { nodes: {} } } } })]) expect(() => draftsOf(text)).toThrow(form);
  });
});

describe("the call of gh api graphql", () => {
  const calling = (answer: Parameters<typeof calledGh>[1], limitMs?: number) => calledGh(cleanups, answer, limitMs);

  it("runs gh api graphql once in the repository's folder with the owner and the name as gh's own placeholders and the query of the newest 100 releases and the person's permission, and gives the drafts it read (H2, D1, D8)", async () => {
    const { cli, noted, repo } = calling({ out: draftsText("ADMIN", [OLDER, NEWER]) });
    expect((await readDrafts(cli)).drafts.map((draft) => draft.tag)).toEqual(["v0.7.0", "v0.5.0"]);
    expect(noted()).toEqual([repo, ...DRAFTS_ARGS]);
    expect(DRAFTS_ARGS.slice(0, 6)).toEqual(["api", "graphql", "-F", "owner={owner}", "-F", "name={repo}"]);
    // The newest releases by when they were made, as many as the read's bound names, and no more.
    expect(DRAFTS_QUERY).toContain(`releases(first: ${String(RELEASES_READ)}, orderBy: {field: CREATED_AT, direction: DESC})`);
    expect(RELEASES_READ).toBe(100);
    expect(DRAFTS_QUERY).toContain("viewerPermission");
    // The one call of the drafts' read reads: Owlery publishes a draft only at the person's press of "Publish" in the dialog the draft's row opens (`daemon-publish-draft.test.ts`), and edits and deletes none otherwise. The stand-ins' guards compare the call by its arguments joined by a space, so the query holds no newline.
    expect(DRAFTS_QUERY.startsWith("query(")).toBe(true);
    expect(DRAFTS_QUERY).not.toContain("\n");
  });

  it("reads no release's note in the timed read, and, given the press's tag, runs one call of the same query that also reads the note of the release of that tag, the tag a variable of its own, and gives that note (#1259, round 2, findings 1 and 2)", async () => {
    expect(DRAFTS_QUERY).not.toContain("description");
    const { cli, noted, repo } = calling({ out: draftsText("ADMIN", [NEWER], "owner/project", "Written on GitHub.") });
    const read = await readDrafts(cli, "v0.7.0");
    expect(read).toMatchObject({ body: "Written on GitHub.", drafts: [{ tag: "v0.7.0" }] });
    const args = noted();
    expect(args.slice(0, 9)).toEqual([repo, ...DRAFTS_ARGS.slice(0, 6), "-f", "tag=v0.7.0"]);
    expect(args.length).toBe(11);
    expect(args[9]).toBe("-f");
    // The releases it reads are the timed read's, field for field.
    expect(args[10]).toContain(DRAFTS_QUERY.slice(DRAFTS_QUERY.indexOf(" releases(")));
    expect(args[10]).toContain("query($owner: String!, $name: String!, $tag: String!) { repository(owner: $owner, name: $name) { nameWithOwner viewerPermission release(tagName: $tag) { description } releases(");
  });

  it("says that gh is not logged in where it exits with 4, whatever it printed, and names what to run (D7)", async () => {
    const { cli } = calling({ err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
    expect(await refusal(readDrafts(cli))).toBe("gh is not logged in to GitHub, so Owlery cannot read the repository's releases: run `gh auth login` in a terminal, then read again");
  });

  it("says that the repository has no remote where gh fails and git remote prints nothing, and passes gh's first line where the repository has a remote, a repository GitHub does not find among them (D7)", async () => {
    const said = "none of the git remotes configured for this repository point to a known GitHub host. To tell gh about a new GitHub host, please use `gh auth login`";
    const made = calling({ err: `${said}\n`, exit: 1 });
    expect(await refusal(readDrafts(made.cli))).toBe("the repository has no remote, so it has no release on GitHub to read");
    git(made.repo, "remote", "add", "origin", "https://gitlab.com/owner/project.git");
    expect(await refusal(readDrafts(made.cli))).toBe(`gh api graphql exited with code 1: ${said}`);
    const lost = calling({ err: "gh: Could not resolve to a Repository with the name 'owner/project'.\n", exit: 1 });
    git(lost.repo, "remote", "add", "origin", "https://github.com/owner/project.git");
    expect(await refusal(readDrafts(lost.cli))).toBe("gh api graphql exited with code 1: gh: Could not resolve to a Repository with the name 'owner/project'.");
  });

  it("says that gh did not end within its limit and was stopped, and that an answer not of the query's form is no list of releases (D7)", async () => {
    expect(await refusal(readDrafts(calling({ sleep: 30 }, 1000).cli))).toBe("gh api graphql did not end within 1 seconds and was stopped");
    expect(await refusal(readDrafts(calling({ out: JSON.stringify({ data: { viewer: {} } }) }).cli))).toBe("gh api graphql printed no list of releases Owlery reads");
  });

  it("says that gh was stopped at its limit even where it exits with 4 at the signal, and not that it is not logged in (D7)", async () => {
    expect(await refusal(readDrafts(calling({ sleep: 30, onStop: 4 }, 1000).cli))).toBe("gh api graphql did not end within 1 seconds and was stopped");
  });

  it("starts no call once the signal that ends it has fired, and says so", async () => {
    const { cli, noted } = calling({ out: draftsText("ADMIN", [NEWER]) });
    const ended = new AbortController();
    ended.abort();
    expect(await refusal(readDrafts({ ...cli, ended: ended.signal }))).toBe("gh api graphql did not start: it was ended before it started");
    expect(noted()).toEqual([]);
  });
});
