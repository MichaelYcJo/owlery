// What the files of the check a base names in `Test runner` share: the commit
// that has a branch's `config.json` name a check, and the entry of that check
// as `gh pr view` lists it.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { TEST_RUNNER_KEY } from "../src/daemon/test-runner";
import { commitAll, write } from "./chain-work-item";
import { git } from "./repositories";

/** Commits on the branch `base` of the repository, a `config.json` that names the check given, or none for null, the other keys as they stand, and leaves the checkout on the branch it stood on. */
export function baseNames(repo: string, base: string, check: string | null): void {
  const stood = git(repo, "branch", "--show-current").trim();
  git(repo, "checkout", "--quiet", base);
  const { [TEST_RUNNER_KEY]: _, ...config } = JSON.parse(readFileSync(join(repo, "agentory", "config.json"), "utf8")) as Record<string, unknown>;
  write(repo, "agentory/config.json", `${JSON.stringify({ ...config, ...(check === null ? {} : { [TEST_RUNNER_KEY]: check }) }, null, 2)}\n`);
  commitAll(repo, "chore: change the check that runs the suite");
  git(repo, "checkout", "--quiet", stood);
}

/** The check run `suite` at the head, as `gh pr view` lists it. */
export const suite = (conclusion: string) => ({ __typename: "CheckRun", name: "suite", status: "COMPLETED", conclusion, detailsUrl: null });
