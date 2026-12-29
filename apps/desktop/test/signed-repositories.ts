// What the cases of a role's unsigned commits run on (#2008): a repository
// whose own config signs with an SSH key the case made, the git settings a
// role's launch gives its commands, and a process with none of them inherited.
// The cases of a release's settle and tag that sign (#2065) take the
// repository's key from here.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { afterAll, beforeAll } from "vitest";
import { signingOff } from "../src/daemon/role-signing";
import { git } from "./repositories";
import { withEnvironment } from "./with-environment";

/** Takes the settings that turn signing off out of this process while the file's cases run: a suite run inside a role session inherits them, and the daemon of a case reads this process's environment. */
export function inheritsNoSigning(): void {
  const inherited = Object.entries(process.env).filter(([name]) => /^GIT_CONFIG_(?:COUNT|KEY_\d+|VALUE_\d+)$/u.test(name));
  beforeAll(() => inherited.forEach(([name]) => delete process.env[name]));
  afterAll(() => inherited.forEach(([name, value]) => (process.env[name] = value)));
}

/** What a crafter's session does in its worktree, with the git settings a role's launch gives its commands. */
export const asRole = <T>(work: () => T): T => withEnvironment(signingOff(), work);

/** Turns signing on in the repository's own config, with a key made beside its git folder, in place of the `commit.gpgsign = false` each temporary repository holds. */
export function signs(worktree: string): void {
  const folder = git(worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim();
  const key = join(folder, "..", "..", "sign");
  execFileSync("ssh-keygen", ["-q", "-t", "ed25519", "-N", "", "-C", "test@owlery.invalid", "-f", key]);
  for (const [name, value] of [["gpg.format", "ssh"], ["user.signingkey", `${key}.pub`], ["commit.gpgsign", "true"]] as const) git(worktree, "config", name, value);
}

/** Commits in the worktree with no signature and no file, as a person who turned signing off for one commit. */
export const commitsUnsigned = (worktree: string): void => void git(worktree, "-c", "commit.gpgsign=false", "commit", "--quiet", "--allow-empty", "-m", "chore: the person's own");
