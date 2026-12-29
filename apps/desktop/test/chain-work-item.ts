// The work item and the clock the chain's cases name, and what a case writes and commits in a worktree. The daemon a case runs on stands in `chain-run.ts`, and what the fake roles answer with in `chain-roles.ts`.
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { git } from "./repositories";
import { standIn } from "./stand-ins";

/** The daemon's clock in the cases: a directory the daemon makes is named `1795388700-<slug>`. */
export const NOW = 1_795_388_700_000;

/** The day of the daemon's clock in the cases, as the machine's own time zone has it, which a routing the daemon writes is answered on. */
export const TODAY = ((at: Date): string => `${String(at.getFullYear())}-${String(at.getMonth() + 1).padStart(2, "0")}-${String(at.getDate()).padStart(2, "0")}`)(new Date(NOW));

/** The name of the directory the daemon makes for the work item `Cleared work` at the cases' clock. */
export const NAME = "1795388700-cleared-work";

/** That work item's directory, from the worktree's top. */
export const DIRECTORY = `agentory/threads/${NAME}`;

/** The trailer each commit of the daemon's in that work item carries. */
export const TRAILER = `AICD-Routing: ${NAME}`;

/** The heading of the record of a round of that work item. */
export const HEADING = (round: number): string => `# Review round ${String(round)}: ${NAME}`;

/** Two commits no repository of a case holds. */
export const A = "a".repeat(40);
export const B = "b".repeat(40);

/** The version the cases' daemons are given, which a verdict block's `rules:` line names. */
export const VERSION = "0.0.2";

export type Cleanups = (() => Promise<void> | void)[];

/**
 * The bound of `Small change` a case's world sets where the case names
 * none: one line, which every fake fix pass is over, since it changes two
 * lines of `feature.txt` (`chain-roles.ts#commitFix`). So a case whose fact
 * is the verifying round after a fix pass keeps that round, and a case of a
 * small pass the inspection confirms names a world that sets no key
 * (docs/aicd.md, "The inspection and its check").
 */
export const WORLD_BOUND = 1;

/** The `Small change` key of a world's config.json for a bound, and none for null. */
export function smallChangeKey(bound: number | null): Record<string, unknown> {
  return bound === null ? {} : { "Small change": { lines: bound } };
}

/** Writes a file in a folder, with the folders above it. */
export function write(folder: string, path: string, text: string): void {
  mkdirSync(dirname(join(folder, path)), { recursive: true });
  writeFileSync(join(folder, path), text);
}

/** Commits everything in the folder, and gives the commit. */
export function commitAll(folder: string, subject: string): string {
  git(folder, "add", "--all");
  git(folder, "commit", "--quiet", "-m", subject);
  return git(folder, "rev-parse", "HEAD").trim();
}

/** The commits of the folder's branch after `main`, the oldest first: each one's subject, the rest of its message, and the paths it changed. */
export function commitsAfterMain(folder: string): { subject: string; body: string; paths: string[] }[] {
  return git(folder, "log", "--reverse", "--format=%H", "main..HEAD")
    .split("\n")
    .filter((hash) => hash !== "")
    .map((hash) => ({
      subject: git(folder, "log", "-1", "--format=%s", hash).trim(),
      body: git(folder, "log", "-1", "--format=%b", hash).trim(),
      paths: git(folder, "show", "--name-only", "--format=", hash).trim().split("\n"),
    }));
}

export const head = (folder: string): string => git(folder, "rev-parse", "HEAD").trim();

/** What git says of the folder's changes, a line for each path. */
export const status = (folder: string): string[] => git(folder, "status", "--porcelain", "--untracked-files=all").split("\n").filter((line) => line !== "").sort();


/** Installs a `commit-msg` hook that refuses the first commit whose subject is `subject`, once, after it runs `also`, a line of `sh`, where one is given. */
export function refuseOnce(worktree: string, subject: string, also = ""): void {
  const hooks = git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim();
  const marker = join(hooks, "refuse-once");
  const wanted = join(hooks, "refuse-subject");
  writeFileSync(marker, "x");
  writeFileSync(wanted, `${subject}\n`);
  const hook = join(hooks, "commit-msg");
  writeFileSync(hook, `#!/bin/sh\nif [ -f "${marker}" ] && head -n 1 "$1" | grep -qxFf "${wanted}"; then rm -f "${marker}"; ${also === "" ? "" : `${also}; `}echo "the hook refuses" >&2; exit 1; fi\nexit 0\n`);
  chmodSync(hook, 0o755);
}

/**
 * Has git refuse each commit whose subject `subjects` matches whole, as `grep`
 * reads it, or ends that for null. The signing program fails, so the refusal
 * stands where git runs no hook of the repository's. Every other commit is
 * signed by that stand-in meanwhile, with a signature nothing here reads.
 */
export function refusesToSign(worktree: string, subjects: string | null): void {
  git(worktree, "config", "commit.gpgsign", String(subjects !== null));
  if (subjects === null) return;
  const folder = git(worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim();
  writeFileSync(join(folder, "refused-subjects"), `${subjects}\n`);
  git(worktree, "config", "gpg.program", standIn(join(folder, "signs"), `if sed '1,/^$/d' | head -n 1 | grep -qxf '${join(folder, "refused-subjects")}'; then echo "the signer refuses" >&2; exit 1; fi\necho "[GNUPG:] SIG_CREATED " >&2\necho "a stand-in's signature"`));
}
