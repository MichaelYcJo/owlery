// The push of a pull request's branch: where it starts, by what no review read
// of the worktree (`unread-work.ts`), and what Owlery says of the repository's
// push hook (#2086). A push with no hook sends no object that the hook
// uploads, so the hook runs at each push. Where a review read everything that
// stands in the worktree, the push starts there, and the hook checks the
// branch's files. Where something is unread, it starts in the repository's main
// checkout, which no session writes, so nothing of the worktree runs, and the
// work item says so. Both sendings of `pull-request-send.ts` push through it.
import { listedWords } from "./chain/says";
import { type OwnPlace, ownPlace } from "./git-hooks";
import { type Ended, type GitHubCli, PushFailed, pushCommit } from "./github";
import { hookStands } from "./hook-stands";
import { type IgnoredReads, writingStages } from "./ignored-reads";
import type { Held, RepositoryStore } from "./repositories";
import { pathSaid } from "./taken-back-copies";
import { type UnreadWork, allRead, unreadWork } from "./unread-work";
import { closed } from "./worktree-git";

/** The hook git runs at a push. */
const PUSH_HOOK = "pre-push";

/** How many unread paths a sentence names, the rest being counted. */
const PATHS_NAMED = 3;

/** The most characters a sentence holds of what a hook printed, the last ones, where a check says what failed. */
const HOOK_SAID = 500;

/** What a push for a pull request asks of the daemon right before it starts, what no review read of the worktree, and what it tells it once the commit stands on the remote: that commit, and the sentence on the hook where it ran outside the worktree, or null. */
export interface PushHooks {
  unread: () => Promise<UnreadWork>;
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
    unread: async () => unreadWork({ worktree, directory, head, baseBranch, baseCommit }, await ignored.said({ id, createdAt, worktree }, writingStages(store.workItem(id)?.item.chain?.stages ?? []))),
    pushed: (commit, says) => store.hookRan(id, says === null ? null : { commit, says }),
  };
}

/** What the lists say of the hook beside the work item's pull request: what the last push kept says of it, while the pull request is open at the commit that push sent, and null otherwise. */
export function hookShown({ hookRan, pullRequest }: Pick<Held["item"], "hookRan" | "pullRequest">): string | null {
  return hookRan !== undefined && pullRequest?.state === "open" && pullRequest.head === hookRan.commit ? hookRan.says : null;
}

/** Where a push starts, and, where that is not the worktree since something there is unread, the sentences on what is. */
export interface PushPlace {
  cwd: string;
  is: OwnPlace["is"];
  unread: string | null;
}

/** What is unread, as sentences. */
function unreadSays({ paths, since, ignored }: UnreadWork): string {
  const rest = paths.length - PATHS_NAMED;
  const named = listedWords([...paths.slice(0, PATHS_NAMED).map(pathSaid), ...(rest > 0 ? [`${String(rest)} more`] : [])]);
  const files = paths.length === 0 ? "" : since === null ? `No round and no inspection read what the branch changed: ${named}.` : `These changed after ${since} read the branch: ${named}.`;
  return [files, ignored].filter((each) => each !== "").join(" ");
}

/** Where a push from the worktree `cli.cwd` starts: there, where a review read everything that stands in it, and otherwise at the repository's own place (`git-hooks.ts#OwnPlace`). Where what a review read cannot be told, it counts as unread. */
export async function pushPlace(cli: GitHubCli, unread: PushHooks["unread"]): Promise<PushPlace> {
  let says: string;
  try {
    const found = await unread();
    if (allRead(found)) return { cwd: cli.cwd, is: "the folder", unread: null };
    says = unreadSays(found);
  } catch (error) {
    says = `Owlery could not tell what of the worktree a review read: ${closed(error instanceof Error ? error.message : String(error))}`;
  }
  const { folder, is } = await ownPlace(cli.cwd, cli.env, { limitMs: cli.limitMs, ended: cli.ended });
  return { cwd: folder, is, unread: is === "the folder" ? null : says };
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

/** Why no push went where the hook refused it, as the second half of a sentence: where it ran, what it printed, and the way on. */
function refusedSays(place: PushPlace, ended: Ended): string {
  const printed = printedBy(ended);
  const ran = `the repository's push hook refused the push. It ran in ${placeSaid(place)}, \`${place.cwd}\`${place.unread === null ? "" : `, and ${ELSEWHERE}. ${place.unread.replace(/\.$/u, "")}`}`;
  return `${ran}. ${printed === "" ? "It printed nothing" : `It printed: ${closed(printed)}`.replace(/\.$/u, "")}. Push the branch from the Changes tab, where the hook runs in the worktree, and then have Owlery go on`;
}

/**
 * Pushes the commit to the branch `as` of the remote from the place, and gives
 * what the work item says of the push: that the hook ran outside the worktree
 * and checked the files there, with what was unread, or null where the push
 * started in the worktree or no hook stands. It throws as
 * `github.ts#pushCommit` does, and a sentence of its own where the hook refused
 * the push (`refusedSays`).
 */
export async function pushFrom(place: PushPlace, cli: GitHubCli, remote: string, commit: string, as: string): Promise<string | null> {
  // `starts` is asked for the push alone: what is read of the hook after it writes nothing.
  const { starts: _, ...here } = { ...cli, cwd: place.cwd };
  try {
    await pushCommit({ ...here, starts: cli.starts }, remote, commit, as);
  } catch (error) {
    if (!(error instanceof PushFailed) || !endedBefore(error.ended) || !(await hookStands(here, PUSH_HOOK))) throw error;
    throw new Error(refusedSays(place, error.ended));
  }
  if (place.unread === null || !(await hookStands(here, PUSH_HOOK))) return null;
  return `The repository's push hook ran in ${placeSaid(place)} when Owlery pushed \`${commit.slice(0, 7)}\`, and ${ELSEWHERE}. ${place.unread} To have it check this branch's files, push from the Changes tab, where the hook runs in the worktree.`;
}
