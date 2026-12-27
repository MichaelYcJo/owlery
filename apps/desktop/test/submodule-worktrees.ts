// What the test files of a submodule inside a worktree share
// (`src/daemon/submodule-look.ts`, `submodule-loss.ts`): a repository that
// holds a submodule, a submodule made ready in a worktree, and the programs a
// submodule's configuration can name, each of which leaves a mark where a git
// ran it.
import { existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

/** The submodule's path in the cases' repositories. */
export const SUB = "sub";

/** Writes a file under a folder, and the folders on the way to it. */
export function put(folder: string, path: string, text = `${path}\n`): void {
  mkdirSync(dirname(join(folder, path)), { recursive: true });
  writeFileSync(join(folder, path), text);
}

/** Commits everything a folder holds, and gives the commit. */
export function commits(folder: string, subject: string): string {
  git(folder, "add", "--all");
  git(folder, "-c", "user.name=Owl", "-c", "user.email=owl@owlery.invalid", "commit", "--quiet", "--allow-empty", "-m", subject);
  return git(folder, "rev-parse", "HEAD").trim();
}

/** Makes the repository the cases' submodule is a clone of: `a.txt`, `filtered.txt`, which `.gitattributes` sends through the filter `shout`, and a `.gitignore` of `out/`. */
export function library(cleanups: (() => unknown)[], files: Record<string, string> = {}): string {
  const made = temporaryRepository("lib");
  cleanups.push(made.remove);
  for (const [path, text] of Object.entries({ "a.txt": "a\n", "filtered.txt": "quiet\n", ".gitattributes": "filtered.txt filter=shout\n", ".gitignore": "out/\n", ...files })) put(made.repo, path, text);
  commits(made.repo, "the library's files");
  return made.repo;
}

/** Adds the repository `from` as a submodule of the checkout at `repo`, checked out, in a commit. */
export function adds(repo: string, from: string, path = SUB, ...options: string[]): void {
  git(repo, "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", ...options, from, path);
  commits(repo, `the submodule ${path}`);
}

/** The ways a submodule's commit comes to stand on no branch of a clone of its repository, though the repository gives it by its hash. */
export const UNREACHED = ["a clone git made shallow", "a branch deleted in its repository since"] as const;

/** Adds the repository `from` as the submodule `sub` of the checkout at `repo`, at a commit that a worktree's own clone of it holds on no branch, for one of `UNREACHED`. */
export function addsUnreached(repo: string, from: string, how: (typeof UNREACHED)[number]): void {
  git(from, "checkout", "--quiet", "-b", "pinned");
  commits(from, "the pinned commit");
  // A clone by a path takes no depth, and one by a URL does.
  adds(repo, `file://${from}`);
  if (how === "a clone git made shallow") {
    git(repo, "config", "--file", ".gitmodules", `submodule.${SUB}.shallow`, "true");
    commits(repo, "a shallow submodule");
    commits(from, "a later commit of the same branch");
  } else {
    git(from, "checkout", "--quiet", "-");
    git(from, "branch", "--quiet", "-D", "pinned");
  }
}

/** Has git make every submodule of the worktree ready, those inside another among them, as a person's command does. */
export const initializes = (worktree: string): string => git(worktree, "-c", "protocol.file.allow=always", "submodule", "--quiet", "update", "--init", "--recursive");

/** The git directory of a folder's checkout. */
export const gitDirectory = (folder: string): string => git(folder, "rev-parse", "--absolute-git-dir").trim();

/** Has the configuration of the submodule at a folder name a program as its monitor of files and as the `clean` of the filter `shout`, and its hooks hold one, and gives which of them git has run since the last ask. */
export function plants(cleanups: (() => unknown)[], sub: string): () => string[] {
  const folder = mkdtempSync(join(tmpdir(), "owlery-planted-"));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  const marks = ["monitor", "filter", "hook"];
  const program = (name: string, body: string): string => standIn(join(folder, `run-${name}`), `: > '${join(folder, name)}'\n${body}`);
  git(sub, "config", "core.fsmonitor", program("monitor", "exit 1"));
  git(sub, "config", "filter.shout.clean", program("filter", "exec cat"));
  const hooks = join(gitDirectory(sub), "hooks");
  mkdirSync(hooks, { recursive: true });
  standIn(join(hooks, "post-index-change"), `: > '${join(folder, "hook")}'`);
  const ran = (): string[] => {
    const has = marks.filter((name) => existsSync(join(folder, name)));
    for (const name of marks) rmSync(join(folder, name), { force: true });
    return has;
  };
  ran();
  return ran;
}
