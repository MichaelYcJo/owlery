// The repository an issue of a checkout goes to: the one its remote `origin`
// names, read through the person's `gh`, with whether it takes issues. A
// carry's draft asks it, and its press again (`daemon-carry.ts`).
//
// An `origin` that SSH reads can name a host alias of the person's SSH
// configuration, which `gh` resolves in a remote of the folder it runs in and
// not in an argument (issue #1857). So `gh` reads such an address in a
// temporary repository whose one remote it is, so that no other remote can
// answer in its place: not one of the checkout's, not one of the person's
// global or system git configuration, which git and `gh` do not read there, and
// not one a `GIT_` or `GH_REPO` variable of the environment
// points at. The repository is removed once `gh` ended, however it ended, and
// at the moment the daemon's close fires the signal that ends `gh`, since that
// close does not wait for a draft's read. A daemon that is killed leaves a
// repository with no commit in the system's temporary folder. Every other
// address is handed to `gh` as an argument, in the checkout.
import { mkdtempSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { join } from "node:path";
import type { CarryDraft } from "../shared/protocol-carry";
import { type GitHubCli, ghCall, runProcess, whyFailed } from "./github";
import { git } from "./records-place";

/** What `gh repo view` is asked for. */
const FIELDS = ["--json", "url,hasIssuesEnabled"] as const;

/** An address SSH reads: an `ssh` address, or `[user@]host:path`. `host::address` names a helper of git's, and no SSH host. */
const overSsh = (address: string): boolean => /^(?:ssh|git\+ssh|ssh\+git):\/\//iu.test(address) || (!address.includes("://") && !/^[^/:]*::/u.test(address));

/** The environment in which git and `gh` see no remote but the one of the repository they run in: no variable that names another repository or a configuration, and no configuration of the person's or of the system. */
function alone(env: Record<string, string>): Record<string, string> {
  const kept = Object.entries(env).filter(([name]) => !name.startsWith("GIT_") && name !== "GH_REPO");
  return { ...Object.fromEntries(kept), GIT_CONFIG_GLOBAL: devNull, GIT_CONFIG_NOSYSTEM: "1" };
}

/** What `gh repo view` prints for an address SSH reads, run in a temporary repository whose one remote, `origin`, holds it. */
async function viewedAlone(cli: GitHubCli, address: string): Promise<string> {
  // No folder is made after the close: the process can exit before it would be removed.
  if (cli.ended?.aborted) throw new Error("it was ended before it started");
  const folder = mkdtempSync(join(tmpdir(), "owlery-origin-"));
  const remove = (): void => rmSync(folder, { recursive: true, force: true, maxRetries: 3 });
  cli.ended?.addEventListener("abort", remove, { once: true });
  try {
    const env = alone(cli.env);
    for (const args of [["init", "--quiet"], ["remote", "add", "origin", address]]) {
      const why = whyFailed(`git ${args[0] ?? ""}`, await runProcess("git", args, { cwd: folder, env, limitMs: cli.limitMs, ended: cli.ended }), cli.limitMs);
      if (why !== null) throw new Error(why);
    }
    return await ghCall({ ...cli, env, cwd: folder }, "repo", "view", FIELDS);
  } finally {
    cli.ended?.removeEventListener("abort", remove);
    remove();
  }
}

/** The repository an issue of the checkout in `folder` goes to, which its remote `origin` names, as `gh` answers it now, and why it takes no issue, or null. `githubCli` gives the person's `gh`, asked for only where `origin` names a place `gh` can read, and what it throws blocks the draft as a failed read does. */
export async function originRepository(folder: string, githubCli: () => Promise<GitHubCli>): Promise<Pick<CarryDraft, "repository" | "blocked">> {
  const no = (blocked: string): Pick<CarryDraft, "repository" | "blocked"> => ({ repository: null, blocked });
  const origin = await git(folder, ["remote", "get-url", "origin"]);
  if (origin.code !== 0) return no("This checkout has no remote `origin`, and a carry's issue goes to the repository it names. Add it with `git remote add origin`, and open this again.");
  // A login in an `https` address reaches neither the arguments of `gh`, which other processes can read, nor the window.
  const address = origin.stdout.trim().replace(/^(https?:\/\/)[^/]*@/iu, "$1");
  // `gh` reads a path such as `team/project` as a repository on GitHub, so a remote in a folder is told apart here.
  if (!/^[^-/\s:][^/\s:]*:/u.test(address)) return no(`This checkout's remote \`origin\` is ${address}, which is no repository on GitHub, so there is no place to open the issue in.`);
  try {
    const cli = await githubCli();
    const printed = overSsh(address) ? await viewedAlone(cli, address) : await ghCall(cli, "repo", "view", [address, ...FIELDS]);
    const { url, hasIssuesEnabled } = JSON.parse(printed) as { url?: unknown; hasIssuesEnabled?: unknown };
    if (typeof url !== "string" || typeof hasIssuesEnabled !== "boolean") throw new Error("gh repo view printed no address, or not whether its issues are on");
    return { repository: url, blocked: hasIssuesEnabled ? null : `${url} has its issues turned off, so no issue can be opened there. Turn them on in the repository's settings on GitHub, and open this again.` };
  } catch (error) {
    return no(`Owlery could not read ${address}, the repository this checkout's remote \`origin\` names, so it cannot carry the decision there: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}.`);
  }
}
