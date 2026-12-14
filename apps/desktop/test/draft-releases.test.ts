// layer: process
// The read of a repository's draft releases through the person's `gh`
// (`src/daemon/draft-releases.ts`, #811): the call, the reader of its answer
// and the sentence of each failure, run on a stand-in for `gh` in a
// temporary repository. No case reaches GitHub. The daemon's arrangement of
// the reads, and what it holds of them, are `daemon-drafts.test.ts`'s.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { DRAFTS_ARGS, DRAFTS_QUERY, RELEASES_READ, draftsOf, readDrafts } from "../src/daemon/draft-releases";
import { draftsText, releaseNode } from "./github-stand-in";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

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
    expect(draftsOf(draftsText("ADMIN", [OLDER, PUBLISHED, NEWER]))).toEqual({
      permission: "ADMIN",
      drafts: [
        { name: "", tag: "v0.7.0", url: "https://github.com/owner/project/releases/tag/untagged-v0.7.0", createdAt: "2026-12-10T10:00:00Z" },
        { name: "Owlery v0.5.0", tag: "v0.5.0", url: "https://github.com/owner/project/releases/tag/untagged-v0.5.0", createdAt: "2026-11-20T10:00:00Z" },
      ],
    });
    expect(draftsOf(draftsText("ADMIN", [PUBLISHED])).drafts).toEqual([]);
  });

  it("keeps a draft where the permission is WRITE, MAINTAIN or ADMIN, and none where it is READ, TRIAGE or none, since GitHub shows a draft to a caller who can push alone (D6)", () => {
    for (const permission of ["WRITE", "MAINTAIN", "ADMIN"]) expect(draftsOf(draftsText(permission, [NEWER])).drafts).toHaveLength(1);
    for (const permission of ["READ", "TRIAGE", null]) expect(draftsOf(draftsText(permission, [NEWER]))).toEqual({ permission, drafts: [] });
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
  /** A temporary repository and a stand-in for `gh` in it that notes the folder it ran in and its arguments one to a line, sleeps `sleep` seconds, prints `out`, writes `err` and exits with `exit`; with `onStop` it exits with that code at the signal that ends it. */
  function calling(answer: { out?: string; err?: string; exit?: number; sleep?: number; onStop?: number }, limitMs = 20_000) {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = join(made.base, "gh");
    const noted = join(made.base, "gh-calls.txt");
    writeFileSync(join(made.base, "out"), answer.out ?? "");
    writeFileSync(join(made.base, "err"), answer.err ?? "");
    standIn(gh, [`{ pwd -P; printf '%s\\n' "$@"; } > '${noted}'`, answer.sleep === undefined ? "" : `${answer.onStop === undefined ? "" : `trap 'exit ${String(answer.onStop)}' TERM\n`}sleep ${String(answer.sleep)} & wait $!`, `cat '${join(made.base, "out")}'`, `cat '${join(made.base, "err")}' >&2`, `exit ${String(answer.exit ?? 0)}`].join("\n"));
    return { ...made, cli: { gh: [gh] as [string], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: made.repo, limitMs }, noted: () => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "") : []) };
  }

  it("runs gh api graphql once in the repository's folder with the owner and the name as gh's own placeholders and the query of the newest 100 releases and the person's permission, and gives the drafts it read (H2, D1, D8)", async () => {
    const { cli, noted, repo } = calling({ out: draftsText("ADMIN", [OLDER, NEWER]) });
    expect((await readDrafts(cli)).drafts.map((draft) => draft.tag)).toEqual(["v0.7.0", "v0.5.0"]);
    expect(noted()).toEqual([repo, ...DRAFTS_ARGS]);
    expect(DRAFTS_ARGS.slice(0, 6)).toEqual(["api", "graphql", "-F", "owner={owner}", "-F", "name={repo}"]);
    // The newest releases by when they were made, as many as the read's bound names, and no more.
    expect(DRAFTS_QUERY).toContain(`releases(first: ${String(RELEASES_READ)}, orderBy: {field: CREATED_AT, direction: DESC})`);
    expect(RELEASES_READ).toBe(100);
    expect(DRAFTS_QUERY).toContain("viewerPermission");
    // The one call of gh about a release reads: Owlery publishes, edits and deletes none. The stand-ins' guards compare the call by its arguments joined by a space, so the query holds no newline.
    expect(DRAFTS_QUERY.startsWith("query(")).toBe(true);
    expect(DRAFTS_QUERY).not.toContain("\n");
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
