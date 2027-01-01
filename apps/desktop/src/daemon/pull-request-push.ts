// The push of a pull request's branch: where it starts, by what no review read
// of the worktree (`unread-work.ts`), and what Owlery says of the repository's
// push hook (#2086). A push with no hook sends no object that the hook
// uploads, so the hook runs at each push. Where a review read everything that
// stands in the worktree, the push starts there, and the hook checks the
// branch's files. Where something is unread, it starts in the repository's main
// checkout, which no session writes, and the work item says so. A hook there, or
// a program of git's configuration, can be named by a path that leads into the
// worktree all the same, and the main checkout's file then stands for it
// (`apart`). Both sendings of `pull-request-send.ts` push through this module.
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { listedWords } from "./chain/says";
import { ConfigurationLed, HooksUnread, type OwnPlace, apartFrom, ledFrom, ownPlace, withSetting } from "./git-hooks";
import { asConfigured, quoted } from "./git-programs";
import { type Ended, type GitHubCli, PushFailed, pushCommit, runProcess } from "./github";
import { hookStands, runs } from "./hook-stands";
import { type IgnoredReads, writingStages } from "./ignored-reads";
import type { Held, RepositoryStore } from "./repositories";
import { pathSaid } from "./taken-back-copies";
import { type RemoteAsks, type UnreadWork, allRead, unreadWork } from "./unread-work";
import { closed } from "./worktree-git";

/** The hook git runs at a push. */
const PUSH_HOOK = "pre-push";

/** How many unread paths a sentence names, the rest being counted. */
const PATHS_NAMED = 3;

/** The most characters a sentence holds of what a hook printed, the last ones, where a check says what failed. */
const HOOK_SAID = 500;

/** What a push for a pull request asks of the daemon right before it starts, what no review read of the worktree, and what it tells it once the commit stands on the remote: that commit, and what `pushFrom` says of the hook, or null. */
export interface PushHooks {
  unread: (asks: RemoteAsks) => Promise<UnreadWork>;
  pushed: (commit: string, says: string | null) => void;
}

/** What `pushHooks` takes of the daemon: the store, and the reads of the files git ignores (`ignored-reads.ts`). */
export interface PushHooksUses {
  store: Pick<RepositoryStore, "workItem" | "hookRan">;
  ignored: Pick<IgnoredReads, "said">;
}

/** What the pushes of `head` for the work item's pull request ask and tell, `directory` being the folder of its records in its worktree, or null where it has none. */
export function pushHooks({ store, ignored }: PushHooksUses, item: Held["item"], directory: string | null, head: string): PushHooks {
  const { id, createdAt, worktree, baseBranch, baseCommit } = item;
  return {
    unread: async (asks) => unreadWork({ worktree, directory, head, baseBranch, baseCommit }, await ignored.said({ id, createdAt, worktree }, writingStages(store.workItem(id)?.item.chain?.stages ?? [])), asks),
    pushed: (commit, says) => store.hookRan(id, says === null ? null : { commit, says }),
  };
}

/** What the lists say of the hook beside the work item's pull request: what the last push kept says of it, while the pull request is open at the commit that push sent, and null otherwise. */
export function hookShown({ hookRan, pullRequest }: Pick<Held["item"], "hookRan" | "pullRequest">): string | null {
  return hookRan !== undefined && pullRequest?.state === "open" && pullRequest.head === hookRan.commit ? hookRan.says : null;
}

/** Where a push starts, and, where that is not the worktree since something there is unread, the sentences on what is. */
export interface PushPlace extends OwnPlace {
  unread: string | null;
}

/** What is unread, as sentences. */
function unreadSays({ paths, since, baseUnread, ignored }: UnreadWork): string {
  const rest = paths.length - PATHS_NAMED;
  const named = listedWords([...paths.slice(0, PATHS_NAMED).map(pathSaid), ...(rest > 0 ? [`${String(rest)} more`] : [])]);
  const files = paths.length === 0 ? "" : since === null ? `No round and no inspection read what the branch changed: ${named}.` : `These changed after ${since} read the branch: ${named}.`;
  return [files, baseUnread, ignored].filter((each) => each !== "").join(" ");
}

/** Where a push from the worktree `cli.cwd` starts: there, where a review read everything that stands in it, and otherwise at the repository's own place (`git-hooks.ts#OwnPlace`). Where what a review read cannot be told, it counts as unread. */
export async function pushPlace(cli: GitHubCli, unread: PushHooks["unread"]): Promise<PushPlace> {
  let says: string;
  try {
    const found = await unread(cli);
    if (allRead(found)) return { folder: cli.cwd, is: "the folder", shares: null, unread: null };
    says = unreadSays(found);
  } catch (error) {
    says = `Owlery could not tell what of the worktree a review read: ${closed(error instanceof Error ? error.message : String(error))}`;
  }
  const at = await ownPlace(cli.cwd, cli.env, { limitMs: cli.limitMs, ended: cli.ended });
  return { ...at, unread: at.is === "the folder" ? null : says };
}

/** The place as a sentence names it. */
const placeSaid = ({ is }: PushPlace): string => ({ "the folder": "the work item's worktree", "the main checkout": "the repository's main checkout", "the git directory": "the repository's git folder" })[is];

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

/** The way on after a push that did not go from outside the worktree. */
const BY_HAND = "Push the branch from the Changes tab, where the hook runs in the worktree, and then have Owlery go on";

/** Why no push went where the hook refused it, as the second half of a sentence: where it ran, what it printed, and the way on. Where it refused in the worktree, a push from the Changes tab would meet it again. */
function refusedSays(place: PushPlace, ended: Ended): string {
  const printed = printedBy(ended);
  const ran = `the repository's push hook refused the push. It ran in ${placeSaid(place)}, \`${place.folder}\`${place.unread === null ? "" : `, and ${ELSEWHERE}. ${place.unread.replace(/\.$/u, "")}`}`;
  return `${ran}. ${printed === "" ? "It printed nothing" : `It printed: ${closed(printed)}`.replace(/\.$/u, "")}. ${place.unread === null ? "Once what it refused is settled, have Owlery go on, which runs the hook again" : BY_HAND}`;
}

/** What a push from outside the worktree starts with, and what takes away the folder made for it. */
interface Apart {
  env: Record<string, string>;
  over: () => void;
}

/**
 * The environment of a push from outside the worktree: `apartFrom`'s, with the
 * hooks of the hooks folder read by the same rule. Where that folder comes to
 * a linked worktree, it is the main checkout's folder at that place. Where a
 * hook in it does, by a link, git is given a folder made for this push, in
 * which each hook starts the main checkout's file by its own path. A hook whose
 * place the main checkout does not hold is then none. All hooks are read so,
 * since a push runs `reference-transaction` beside `pre-push`.
 */
async function apart(place: PushPlace, cli: GitHubCli): Promise<Apart> {
  const bounds = { limitMs: cli.limitMs, ended: cli.ended };
  const env = (await apartFrom(place, cli.env, bounds)) as Record<string, string>;
  const asked = await runProcess("git", ["rev-parse", "--path-format=absolute", "--git-path", "hooks"], { hooks: "kept", cwd: place.folder, env, ...bounds });
  if (asked.code !== 0) throw new HooksUnread(`git did not say where its hooks stand: ${asked.error ?? asked.err}`, asked.code);
  const named = asked.out.replace(/\n$/u, "");
  const there = (await ledFrom(place, [named], bounds)).get(named);
  const folder = there === undefined ? named : there;
  const hooks = folder === null ? [] : namesAt(folder).map((name) => ({ name, file: `${folder}/${name}` }));
  const led = await ledFrom(place, hooks.map(({ file }) => file), bounds);
  const over = (): void => undefined;
  if (led.size === 0) return { env: there === undefined ? env : withSetting(env, "core.hooksPath", folder ?? "/dev/null"), over };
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

/** What `apart` gives, or a throw of why the push did not start, as the second half of a sentence. */
async function startsApart(place: PushPlace, cli: GitHubCli, remote: string): Promise<Apart> {
  try {
    return await apart(place, cli);
  } catch (error) {
    const why = closed(error instanceof Error ? error.message : String(error)).replace(/\.$/u, "");
    throw new Error(`git push to ${remote} did not start: ${why}${error instanceof ConfigurationLed ? `. ${(place.unread ?? "").replace(/\.$/u, "")}. ${BY_HAND}` : ""}`);
  }
}

/**
 * Pushes the commit to the branch `as` of the remote from the place, and gives
 * what the work item says of the push: that the hook ran outside the worktree
 * and checked the files there, or that none ran where the worktree alone holds
 * one, each with what was unread. It is null where the push started in the
 * worktree and where no hook stands in either. It throws as
 * `github.ts#pushCommit` does, and a sentence of its own where the hook refused
 * the push (`refusedSays`) and where the push could not start apart from the
 * worktree (`startsApart`).
 */
export async function pushFrom(place: PushPlace, cli: GitHubCli, remote: string, commit: string, as: string): Promise<string | null> {
  // `starts` is asked for the push alone: what is read of the hook after it writes nothing.
  const { starts, ...inWorktree } = cli;
  const { env, over } = place.unread === null ? { env: cli.env, over: () => undefined } : await startsApart(place, cli, remote);
  const here = { ...inWorktree, cwd: place.folder, env };
  try {
    await pushCommit({ ...here, starts }, remote, commit, as).catch(async (error: unknown) => {
      if (!(error instanceof PushFailed) || !endedBefore(error.ended) || !(await hookStands(here, PUSH_HOOK))) throw error instanceof Error ? new Error(asConfigured(error.message)) : error;
      throw new Error(refusedSays(place, error.ended));
    });
    if (place.unread === null) return null;
    const sent = `Owlery pushed \`${commit.slice(0, 7)}\``;
    const further = `${place.unread} To have it check this branch's files, push from the Changes tab, where the hook runs in the worktree.`;
    if (await hookStands(here, PUSH_HOOK)) return `The repository's push hook ran in ${placeSaid(place)} when ${sent}, and ${ELSEWHERE}. ${further}`;
    return (await hookStands(inWorktree, PUSH_HOOK)) ? `No push hook ran when ${sent}: the one that runs in the work item's worktree did not, since ${placeSaid(place)} holds no hook for it or lacks a file its command names. ${further}` : null;
  } finally {
    over();
  }
}
