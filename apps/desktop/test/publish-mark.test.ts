// layer: process
// The mark a repository publishes its workflows and inspector modules by
// (`src/daemon/publish-mark.ts`): the GitHub topic of H1 of #793's frame, the
// `<owner>/<repo>` of a GitHub address, the reader of what
// `gh repo view --json repositoryTopics` prints, called with text, and the
// read and the setting on a stand-in for `gh` that notes their arguments
// (acceptance row 7 of #793). No case reaches GitHub.
import { afterEach, describe, expect, it } from "vitest";
import { MARK_TOPIC, gitHubNameOf, markedOf, readMark, setMark } from "../src/daemon/publish-mark";
import { githubStandIn } from "./github-stand-in";
import { temporaryRepository } from "./repositories";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** What `gh repo view --json repositoryTopics` prints for a repository with these topics. */
const topics = (...names: string[]) => JSON.stringify({ repositoryTopics: names.map((name) => ({ name })) });

describe("the mark", () => {
  it("is the topic owlery-workflow, H1", () => {
    expect(MARK_TOPIC).toBe("owlery-workflow");
  });

  it("names a GitHub address's owner and repository, and none of an address on another host or of a file", () => {
    expect(gitHubNameOf("https://github.com/someone/flows")).toBe("someone/flows");
    expect(gitHubNameOf("https://gitlab.com/someone/flows")).toBeNull();
    expect(gitHubNameOf("https://github.com/someone")).toBeNull();
    expect(gitHubNameOf("https://github.com/someone/flows/tree/main")).toBeNull();
    expect(gitHubNameOf("file:///tmp/flows")).toBeNull();
  });

  it("reads the mark among the repository's topics, none where it has no topic or another, and refuses a text with no topics", () => {
    expect(markedOf(topics("cli", MARK_TOPIC))).toBe(true);
    expect(markedOf(topics("cli", "owlery-workflows"))).toBe(false);
    expect(markedOf(JSON.stringify({ repositoryTopics: null }))).toBe(false);
    expect(() => markedOf("{}")).toThrow("gh repo view printed no topics Owlery reads");
    expect(() => markedOf("To get started with GitHub CLI")).toThrow("gh repo view printed no topics Owlery reads");
  });
});

describe("the calls of gh repo", () => {
  /** A temporary repository and a stand-in `gh` in it. */
  function standing() {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    return githubStandIn(made.base, made.repo);
  }

  it("reads the mark of the repository by its owner and name, and sets it with --add-topic and no other topic", async () => {
    const gh = standing();
    gh.answer("repo view", { out: topics(MARK_TOPIC) });
    expect(await readMark(gh.cli(), "me/mine")).toBe(true);
    await setMark(gh.cli(), "me/mine");
    expect(gh.calls()).toEqual(["repo view me/mine --json repositoryTopics", `repo edit me/mine --add-topic ${MARK_TOPIC}`]);
  });

  it("says why a setting failed: gh not logged in, or gh's first line, and reads no rate limit", async () => {
    const gh = standing();
    gh.answer("repo edit", { err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
    await expect(setMark(gh.cli(), "me/mine")).rejects.toThrow("gh is not logged in to GitHub, so Owlery cannot set the mark: run `gh auth login` in a terminal, then set it again");
    gh.answer("repo edit", { err: "HTTP 403: Must have admin rights to Repository. (https://api.github.com/repos/me/mine/topics)\n", exit: 1 });
    await expect(setMark(gh.cli(), "me/mine")).rejects.toThrow("gh repo edit exited with code 1: HTTP 403: Must have admin rights to Repository.");
    gh.answer("repo view", { err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
    await expect(readMark(gh.cli(), "me/mine")).rejects.toThrow("gh is not logged in to GitHub, so Owlery cannot read whether the repository carries the mark: run `gh auth login` in a terminal, then open the dialog again");
    expect(gh.calls().filter((call) => call.startsWith("api"))).toEqual([]);
  });
});
