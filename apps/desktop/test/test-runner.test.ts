// layer: process
// Which check runs a repository's suite (`src/daemon/test-runner.ts`): the
// key `Test runner` of the records root's `config.json`, read to the answer
// each input of `./test-runner-cases.ts` gives, the value this repository's
// own file holds, and the read of the key as a work item's stored base holds
// it and never at the branch's head. The cases of the reader call it with
// their input, and the cases of the base read a repository's commits with git.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { TEST_RUNNER_KEY, baseTestRunner, namedCheck, testRunner } from "../src/daemon/test-runner";
import { configWith } from "./accepted-inspectors-cases";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { ownFile } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { RUNNER_INPUTS } from "./test-runner-cases";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const CONFIG = "agentory/config.json";

/** A repository whose `main` names the check `suite` in its second commit, and whose checked out branch `work` names `mine` in its own. */
const runnerWorld = world(() => {
  const made = temporaryRepository();
  write(made.repo, CONFIG, configWith({ [TEST_RUNNER_KEY]: "suite" }));
  commitAll(made.repo, "chore: name the check that runs the suite");
  git(made.repo, "checkout", "--quiet", "-b", "work");
  write(made.repo, CONFIG, configWith({ [TEST_RUNNER_KEY]: "mine" }));
  commitAll(made.repo, "chore: name another check on the branch");
  return { base: made.base, repo: made.repo };
});

describe("the check a repository names in `Test runner`", () => {
  it("reads each input as the local run, as the check it names byte for byte, or as a value that does not read, with the case it is and a sentence that names the file and the key (acceptance rows 1 to 3 of #1795, H1)", () => {
    for (const { is, text, name, unread } of RUNNER_INPUTS) {
      const read = testRunner(text);
      expect({ name: namedCheck(read), unread: read.is === "unread" ? read.unread : null }, is).toEqual({ name, unread });
      if (read.is === "unread") expect([read.says.includes("`agentory/config.json`"), read.says.includes("`Test runner`")], is).toEqual([true, true]);
    }
    const says = (value: unknown): string => {
      const read = testRunner(configWith({ [TEST_RUNNER_KEY]: value }));
      return read.is === "unread" ? read.says : read.is;
    };
    // The sentence says the value it did not read.
    expect(says(" test")).toBe('`Test runner` of `agentory/config.json` holds " test", which has a blank at an end, and its value is `local` or the name of one check, as GitHub lists it on a pull request');
    expect(says("inspection")).toBe("`Test runner` of `agentory/config.json` holds `inspection`, Owlery's own check, which runs no suite, and its value is `local` or the name of one check, as GitHub lists it on a pull request");
  });

  it("reads this repository's own config.json as the local run, since it names no check (acceptance row 34 of #1795)", () => {
    expect(testRunner(readFileSync(ownFile(CONFIG, __filename), "utf8"))).toEqual({ is: "local" });
  });

  it("takes the base's answer for a work item whose branch changes the key: at the base branch as git resolves it, at the commit the work starts from where the name gives none, and never at the branch's head (acceptance row 4 of #1795, H1)", async () => {
    const { repo } = await runnerWorld.copy(cleanups);
    const at = (name: string): string => git(repo, "rev-parse", name).trim();
    expect(testRunner(git(repo, "show", `HEAD:${CONFIG}`))).toEqual({ is: "named", name: "mine" });
    // The branch is moved past its base commit by the base's own later commit, so the name wins over the commit.
    expect(await baseTestRunner({ worktree: repo, baseBranch: "main", baseCommit: at("main~1") })).toEqual({ is: "named", name: "suite" });
    expect(await baseTestRunner({ worktree: repo, baseBranch: "main~1", baseCommit: null })).toEqual({ is: "local" });
    expect(await baseTestRunner({ worktree: repo, baseBranch: "gone", baseCommit: at("main") })).toEqual({ is: "named", name: "suite" });
    expect(await baseTestRunner({ worktree: repo, baseBranch: null, baseCommit: at("main") })).toEqual({ is: "named", name: "suite" });
    expect(await baseTestRunner({ worktree: repo, baseBranch: null, baseCommit: null })).toEqual({ is: "local" });
  });

  it("says the base cannot be read, and not that it names no check, where git gives no commit for the stored base or fails (#1795, H1)", async () => {
    const { repo, base } = await runnerWorld.copy(cleanups);
    const opens = "Owlery could not read `Test runner` of `agentory/config.json` at the work item's base, so it cannot tell which check runs the repository's suite and does not merge the pull request: ";
    const lost = "1".repeat(40);
    const gone = await baseTestRunner({ worktree: repo, baseBranch: "gone", baseCommit: lost });
    expect(gone).toEqual({ is: "unreadable", says: `${opens}git gives no commit for gone or ${lost}.` });
    expect(namedCheck(gone)).toBeNull();
    const failed = await baseTestRunner({ worktree: join(base, "no-folder"), baseBranch: "main", baseCommit: null });
    expect(failed).toMatchObject({ is: "unreadable", says: expect.stringMatching(/^Owlery could not read .*[^.]\.$/u) as string });
  });
});
