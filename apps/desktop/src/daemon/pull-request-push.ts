// The push of a pull request's branch: where it starts, and what Owlery says of
// the repository's push hook (#2086). A push with no hook sends no object that
// the hook uploads, so the hook runs at each push. A session writes the
// worktree, and can write what git says of it, so the push starts in the
// repository's main checkout, which no session writes, whatever a review read,
// and the work item says so. A hook there, or a program of git's configuration, can be named by a path
// that leads into the worktree all the same, and the main checkout's file then
// stands for it (`git-hooks.ts#apartFrom`, `withHooks`). Both sendings of
// `pull-request-send.ts` push through this module, and ask the remote from the
// same place before it, since an ask starts the same programs.
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ConfigurationLed, HooksUnread, type OwnPlace, apartFrom, ledFrom, ownPlace, withSetting } from "./git-hooks";
import { asConfigured, quoted } from "./git-programs";
import { type Ended, type GitHubCli, PushFailed, pushCommit, runProcess } from "./github";
import { hookStands, runs } from "./hook-stands";
import type { Held, HookRan } from "./repositories";
import { closed } from "./worktree-git";

/** The hook git runs at a push. */
const PUSH_HOOK = "pre-push";

/** The most characters a sentence holds of what a hook printed, the last ones, where a check says what failed. */
const HOOK_SAID = 500;

/** What the lists say of the hook beside the work item's pull request: what the last push kept says of it, while the pull request is open at the commit that push sent, and null otherwise. */
export function hookShown({ hookRan, pullRequest }: Pick<Held["item"], "hookRan" | "pullRequest">): string | null {
  return hookRan !== undefined && pullRequest?.state === "open" && pullRequest.head === hookRan.commit ? hookRan.says : null;
}

/** Where a push for a pull request starts, and the ask of the remote before it: the repository's own place, and what that ask starts with there, in the environment `apartFrom` gives. The push reads its own (`withHooks`). */
export interface PushPlace extends OwnPlace {
  cli: GitHubCli;
}

/** What `read` gives of a push to the remote, or a throw of why that push did not start, as the second half of a sentence. */
async function beforePush<T>(remote: string, read: () => Promise<T>): Promise<T> {
  try {
    return await read();
  } catch (error) {
    const why = closed((error instanceof Error ? error.message : String(error)).trimEnd()).replace(/\.$/u, "");
    throw new Error(`git push to ${remote} did not start: ${why}${error instanceof ConfigurationLed ? ". Owlery can go on once git's configuration takes no settings from a file of a linked worktree" : ""}`);
  }
}

/** The place of a push to the remote for the worktree `cli.cwd`. It throws, with the second half of a sentence, where git's configuration cannot be read or takes settings from a file of a linked worktree. */
export const pushPlace = (cli: GitHubCli, remote: string): Promise<PushPlace> =>
  beforePush(remote, async () => {
    const bounds = { limitMs: cli.limitMs, ended: cli.ended };
    const at = await ownPlace(cli.cwd, cli.env, bounds);
    return { ...at, cli: { ...cli, cwd: at.folder, env: (await apartFrom(at, cli.env, bounds)) as Record<string, string> } };
  });

/** The place as a sentence names it, for one that is not the folder of the work item. */
const placeSaid = ({ is }: PushPlace): string => (is === "the git directory" ? "the repository's git folder" : "the repository's main checkout");

/** What a sentence says further of a hook that ran outside the worktree. */
const ELSEWHERE = "checked the files there and not this branch's";

/** What the hook printed, on one line: both streams of git but the last line of its errors, git's own word that the push failed. */
function printedBy({ out, err }: Ended): string {
  const lines = (text: string): string[] => text.split(/\r\n|\r|\n/u).map((line) => line.trim()).filter((line) => line !== "");
  const printed = [...lines(out), ...lines(err).slice(0, -1)].join(" / ");
  return printed.length <= HOOK_SAID ? printed : `…${printed.slice(-HOOK_SAID)}`;
}

/** Whether a push ended before git asked the remote to take the commit, as where its hook failed: git exits with 1 there as where the remote refuses, and prints a line of the branch's own only for the second. */
const endedBefore = ({ code, err }: Ended): boolean => code === 1 && !/^ ! \[/mu.test(err);

/** Why no push went where the hook refused it, as the second half of a sentence: where it ran, what it printed, and the way on, with what the caller has the person do after it (`then`). */
function refusedSays(place: PushPlace, ended: Ended, then: string): string {
  const printed = printedBy(ended);
  return `the repository's push hook refused the push. It ran in ${placeSaid(place)}, \`${place.folder}\`, and ${ELSEWHERE}. ${printed === "" ? "It printed nothing" : `It printed: ${closed(printed)}`.replace(/\.$/u, "")}. Push the branch from the Changes tab, where the hook runs in the worktree${then}`;
}

/**
 * The environment of a push from the place, and what takes away the folder made
 * for it: the one `apartFrom` gives, with the hooks of the hooks folder read by
 * its rule. Git's configuration is read anew here, since the remote was asked
 * since `pushPlace` read it, which can take a minute. Where that folder comes
 * to a linked worktree, it is the main checkout's folder at that place. Where a
 * hook in it does, by a link, git is given a folder made for this push, in
 * which each hook starts the main checkout's file by its own path. A hook whose
 * place the main checkout does not hold is then none. All hooks are read so,
 * since a push runs `reference-transaction` beside `pre-push`.
 */
async function withHooks(place: PushPlace, cli: GitHubCli): Promise<{ env: Record<string, string>; over: () => void }> {
  const bounds = { limitMs: cli.limitMs, ended: cli.ended };
  const env = (await apartFrom(place, cli.env, bounds)) as Record<string, string>;
  const asked = await runProcess("git", ["rev-parse", "--path-format=absolute", "--git-path", "hooks"], { hooks: "kept", cwd: place.folder, env, ...bounds });
  if (asked.code !== 0) throw new HooksUnread(`git did not say where its hooks stand: ${asked.error ?? asked.err}`, asked.code);
  const named = asked.out.replace(/\n$/u, "");
  const there = (await ledFrom(place, [named], bounds)).get(named);
  const folder = there === undefined ? named : there;
  const hooks = folder === null ? [] : namesAt(folder).map((name) => ({ name, file: `${folder}/${name}` }));
  const led = await ledFrom(place, hooks.map(({ file }) => file), bounds);
  if (led.size === 0) return { env: there === undefined ? env : withSetting(env, "core.hooksPath", folder ?? "/dev/null"), over: () => undefined };
  const made = mkdtempSync(join(tmpdir(), "owlery-hooks-"));
  for (const { name, file } of hooks) {
    const at = led.has(file) ? led.get(file) : file;
    if (typeof at === "string" && runs(at)) writeFileSync(join(made, name), `#!/bin/sh\nexec ${quoted(at)} "$@"\n`, { mode: 0o700 });
  }
  return { env: withSetting(env, "core.hooksPath", made), over: () => rmSync(made, { recursive: true, force: true }) };
}

/** The names in a folder, none where it cannot be read. */
function namesAt(folder: string): string[] {
  try {
    return readdirSync(folder);
  } catch {
    return [];
  }
}

/**
 * Pushes the commit to the branch `as` of the remote from the place, and gives
 * what the work item keeps of the push: that the hook ran outside the worktree
 * `worktree.cwd` and checked the files there, or that none ran where one runs
 * in the worktree. It is null where no hook stands in either, and where the
 * work item's folder is no linked worktree and so is the place itself.
 * `worktree.starts` is asked right before git's push starts. It throws as
 * `github.ts#pushCommit` does, and a sentence of its own where the hook refused
 * the push (`refusedSays`, which ends in `then`) and where the push could not
 * start.
 */
export async function pushFrom(place: PushPlace, worktree: GitHubCli, remote: string, commit: string, as: string, then = ""): Promise<HookRan | null> {
  const { env, over } = await beforePush(remote, () => withHooks(place, worktree));
  // `starts` is asked for the push alone: what is read of the hook after it writes nothing.
  const { starts, ...inWorktree } = worktree;
  const here = { ...inWorktree, cwd: place.folder, env };
  const apart = place.is !== "the folder";
  try {
    await pushCommit({ ...here, starts }, remote, commit, as).catch(async (error: unknown) => {
      if (apart && error instanceof PushFailed && endedBefore(error.ended) && (await hookStands(here, PUSH_HOOK))) throw new Error(refusedSays(place, error.ended, then));
      throw error instanceof Error ? new Error(asConfigured(error.message)) : error;
    });
    if (!apart) return null;
    const sent = `Owlery pushed \`${commit.slice(0, 7)}\``;
    const further = "To have it check this branch's files, push from the Changes tab, where the hook runs in the worktree.";
    if (await hookStands(here, PUSH_HOOK)) return { commit, says: `The repository's push hook ran in ${placeSaid(place)} when ${sent}, and ${ELSEWHERE}. ${further}` };
    return (await hookStands(inWorktree, PUSH_HOOK)) ? { commit, says: `No push hook ran when ${sent}: the one that runs in the work item's worktree did not, since ${placeSaid(place)} holds no hook for it or lacks a file its command names. ${further}` } : null;
  } finally {
    over();
  }
}
