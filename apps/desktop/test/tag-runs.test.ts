// layer: process
// The read of the runs at a repository's newest tags through the person's
// `gh` (`src/daemon/tag-runs.ts`, #1260): the call and the sentence of each
// failure, run on a stand-in for `gh` in a temporary repository. No case
// reaches GitHub. The reader of the answer, which judges the failed tags, is
// `tag-runs-text.test.ts`'s; when the daemon reads, and what it holds of the
// reads, are `daemon-drafts.test.ts`'s.
import { afterEach, describe, expect, it } from "vitest";
import { RELEASES_READ } from "../src/daemon/draft-releases";
import { SUITES_READ, TAGS_ARGS, TAGS_QUERY, TAGS_READ, readFailedTags } from "../src/daemon/tag-runs";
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
