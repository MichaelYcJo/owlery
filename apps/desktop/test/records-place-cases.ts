// What the test files of the records place share: the path of Owlery's
// workflow and the version a case plans for, that workflow as a build before
// #1122 wrote it, the step of AgenticSeal's
// check, the refusals a plan names, the writes and commits of a case, its
// reads of a repository's head, status and tree, and the temporary
// repository each case takes, with the cleanups each file runs after a case.
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { workflowText } from "../src/daemon/records-place";
import { git, temporaryRepository } from "./repositories";

export const WORKFLOW = ".github/workflows/owlery-inspection.yml";
export const VERSION = "1.2.3";

/**
 * Owlery's workflow as a build before #1122 wrote it for `version`: its clone
 * step falls back to the branch named for that version, spelt here, in place
 * of Owlery's integration branch, and the rest of the text is this build's.
 * It throws where this build's text holds no fallback to that branch to
 * respell, so no case reads this build's spelling under that name.
 */
export function earlierWorkflow(version: string): string {
  const now = workflowText(version);
  const earlier = now.replace("--branch release/next \\\n", `--branch release/v${version} \\\n`);
  if (earlier === now) throw new Error(`the workflow written for ${version} holds no fallback to release/next to spell as a build before #1122 did`);
  return earlier;
}
/** The step of AgenticSeal's `hygiene.yml` that runs the check, as its 0.38.4 template writes it. */
export const PLUGIN_CHECK = 'jobs:\n  hygiene:\n    steps:\n      - run: |\n          python3 "$RUNNER_TEMP/agentic/skills/code-review/scripts/chain_check.py" \\\n            --baseline "origin/${{ github.base_ref }}"\n';
/** The refusal of a plan where the checkout does not hold a path of the place as the commit does. */
/** The refusal of a plan where the project keeps something of its own at the root's name. */
export const OWN = "agentory/ holds something of this repository's own, so Owlery has no folder to keep work records in. Rename that folder in a commit, and open this again.";
export const differs = (names: string): string =>
  `This checkout does not hold ${names} as the commit it stands at does. Owlery plans the records place from the commit, which is what a clone and the check on GitHub get. Commit what is named or put it back as the commit has it, widening a sparse checkout that leaves it out, and open this again.`;

/** Writes a file in a repository, with the folders above it. */
export function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

export function commitAll(repo: string, subject: string): void {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
}

export const head = (repo: string): string => git(repo, "rev-parse", "HEAD").trim();
export const status = (repo: string): string => git(repo, "status", "--porcelain=v1", "--untracked-files=all");
/** Every file and folder of the repository's working tree, without git's own folder. */
export const tree = (repo: string): string[] =>
  (readdirSync(repo, { recursive: true }) as string[]).filter((path) => path !== ".git" && !path.startsWith(".git/")).sort();

/** What each case pushes to be done at its end; each test file's `afterEach` runs it. */
export const cleanups: (() => void)[] = [];

/** A temporary repository with one commit on `main`, removed when the case ends. */
export const repository = (): string => {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  return made.repo;
};
