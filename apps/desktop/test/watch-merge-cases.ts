// What the files of the watch's merge and of the last look before a merge
// share: the cleanups of their cases and the `afterEach` that runs them, the
// world of two work items whose cleared pull requests the person delegated the
// merge of, the stand-in for `gh` that answers each pull request by its number
// and each read by the worktree it runs in, and a daemon on that world with a
// client of it. A file that imports this module has its `afterEach` stand in
// that file.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach } from "vitest";
import { Daemon, type DaemonOptions } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import type { PullRequest } from "../src/shared/protocol-github";
import type { Release } from "../src/shared/protocol-release";
import { clean, roles } from "./chain-roles";
import { NO_REVIEWS, NO_WRITING, type StandingWorld, TOKEN, client, standing, standingWorld } from "./chain-run";
import { type Cleanups, NOW, VERSION, head } from "./chain-work-item";
import { RELEASE_PULL_REQUEST, writeRelease } from "./held-release";
import { messageAnswer } from "./merge-message-answer";
import { removeFolder } from "./remove-folder";
import { git, writeStore } from "./repositories";
import { reviewsIn } from "./reviews-answer";
import { GOES_TO_THE_WORK, NOT_TOLD, nothingUntold, standIn } from "./stand-ins";
import { world } from "./worlds";

export const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const TITLES = ["First work", "Second work"];
export const BASE = "release/x";
export const urlOf = (number: number): string => `https://github.com/owner/project/pull/${String(number)}`;

/**
 * Two work items of one repository whose stored route is the inspection
 * alone with the merge into `release/x`, a branch the default patterns do
 * not match, and whose chains the daemon's own chain ran on the fake
 * adapter, the two at once: each cleared, wrote `Merge` `Owlery` into its
 * routing, and stopped at the pull request stage, which found no `gh`. The
 * run folder then holds the store as it was before the chains, so a case's
 * daemon starts with no chain and reads the cleared inspection from the
 * records. No case reads a review round, so the route runs none, and the
 * chains run at once, as no case reads their order: on 2026-12-16, in a run
 * of this file alone under `OWLERY_TEST_SLOW=1`, the build of the whole
 * chain run one work item after the other took 9.6 s, 8 s of it in the two
 * chains, where Vitest's hook limit is 10 s, and this build 4.5 s.
 */
async function delegatedCleared(): Promise<StandingWorld> {
  const built = await standingWorld(TITLES);
  const ends: Cleanups = [];
  try {
    git(built.made.repo, "branch", BASE, "main");
    rmSync(join(built.runDir, "work-items.json"), { force: true });
    writeStore(built.runDir, built.made.repo, built.workItems);
    const file = join(built.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => ({ ...item, baseBranch: BASE, route: { route: "inspection", destination: "merge", answeredAt: NOW } }));
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    const kept = readFileSync(file);
    const d = new Daemon({ token: TOKEN, paneKinds: PANE_KINDS, roleAdapter: roles({ proofer: clean }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), runDir: built.runDir, worktreesRoot: built.made.root, now: () => NOW, version: VERSION, gateEnv: { PATH: "/bin" } });
    const port = await d.listen(0);
    ends.push(() => d.close());
    const c = await client({ url: `ws://127.0.0.1:${String(port)}`, d }, ends);
    await c.message("ready");
    for (const { id } of built.workItems) if ((await c.startChain(id)) !== "done") throw new Error(`The chain of work item ${String(id)} did not start.`);
    for (const { id } of built.workItems) {
      const says = (await c.chain(id, "stopped")).says;
      if (!says.startsWith("The pull request stage failed: no gh stands on the PATH")) throw new Error(`The chain of work item ${String(id)} stopped with "${says}", and the world's chains stop at the pull request stage.`);
    }
    for (const end of ends.splice(0).reverse()) await end();
    for (const { worktree } of built.workItems) if (!git(worktree, "show", "HEAD:" + routingOf(worktree)).includes("| Merge | Owlery |")) throw new Error(`The routing of ${worktree} does not delegate the merge.`);
    for (const name of readdirSync(built.runDir)) removeFolder(join(built.runDir, name));
    writeFileSync(file, kept, { mode: 0o600 });
    return built;
  } catch (error) {
    for (const end of ends.splice(0).reverse()) await end();
    removeFolder(built.base);
    throw error;
  }
}

/** The path of the work item's `routing.md` at its worktree's head, from the worktree's top. */
const routingOf = (worktree: string): string => git(worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";

const delegatedWork = world(delegatedCleared);

/** GitHub's answers for an open pull request whose merge it took: in its merge queue, set to merge by itself, and neither, as where the queue let it go. */
export const QUEUE = Object.fromEntries(
  Object.entries({ holds: [true, null], auto: [false, { enabledAt: "2026-12-27T10:00:00Z" }], letGo: [false, null] }).map(([name, [isInMergeQueue, autoMergeRequest]]) => [name, JSON.stringify({ data: { repository: { pullRequest: { state: "OPEN", isInMergeQueue, autoMergeRequest } } } })]),
) as Record<"holds" | "auto" | "letGo", string>;

/** An answer of the reviews read that holds a review for each login, state and minute given, on one page. */
export const reviewsOf = (...reviews: [string, string, number][]): string => reviewsIn("2026-12-17T10", ...reviews);

/** An ended check run of the name and conclusion given, as `checks-<number>` lists it. */
export const checkRun = (name: string, conclusion: string): Record<string, unknown> => ({ __typename: "CheckRun", name, status: "COMPLETED", conclusion, detailsUrl: null, workflowName: name });

/**
 * A stand-in for the person's `gh`, in a folder of its own under `base`, that
 * notes each call as the name of the worktree it is about, where it then runs
 * (`stand-ins.ts#GOES_TO_THE_WORK`), and its arguments, and
 * answers from files the case writes there. `pr view` gives the pull request
 * of the address's number, open into `release/x`, or into the base
 * `base-<number>` holds, a draft where `draft-<number>` stands, until a `pr merge` of it
 * went through, or closed where `closed-<number>` stands, at the head of its work item's worktree, or at the one
 * `head-<number>` holds, or, while `remote` stands, at the one the remote
 * `origin` holds the worktree's branch at, or where that is not to be read, as
 * once the worktree is gone, at the one the read before gave, and is refused (`stand-ins.ts#NOT_TOLD`) where none did, its check
 * `inspection` passed, or running where `running-<number>` stands, or its
 * whole list of checks as `checks-<number>` holds it (`checkRun`), and
 * holds while `view-held-<number>` stands until
 * `view-released-<number>` does, and fails with exit 1 while `view-fails-<number>` stands, after that hold. The read of
 * the base alone (`pr view <address> --json baseRefName`) holds while
 * `base-again-held` stands until `base-again-released` does, commits once in
 * the worktree it runs in and notes `landed <number>` where
 * `base-again-commit-<number>` stands, as a commit that lands while GitHub
 * answers, then fails once
 * with exit 1 where `base-again-fails-<number>` stands, or gives once the base
 * `base-again-<number>` holds where it stands, taking the file away either
 * way. `pr merge` holds while `merge-held` stands,
 * the first call taking it, until `merge-released` does, then notes
 * `merged <number>`; but it fails with the words `refuse-<number>` holds and
 * merges nothing where that stands, ends well with nothing merged where
 * `took-<number>` stands, and fails though it merged where `cut-<number>`
 * stands, and where `lost-<number>` stands each `pr view` of the number fails
 * from then on, until `view-fails-<number>` is taken away. A merge GitHub took
 * stands in its merge queue (`src/daemon/merge-queue.ts`), or in what `queue`
 * holds (`QUEUE`), and that read fails while `queue-fails` stands. `pr list`
 * gives no open pull request of the branch, or those `list` holds, or fails
 * while `list-fails` stands, once the hold of `list-held` ended, which stands until `list-released` does, and no merged one; the look's list of
 * the repository's open ones is empty, or what `found` holds, once the same hold ended; and `pr edit` keeps the body it was given in
 * `body-<number>`, or fails while `edit-fails` stands. `repo view` gives every method allowed and merge as the
 * person's default, or fails with exit 1 while `repo-fails` stands, and holds
 * while `repo-held` stands until `repo-released` does; the rules on a branch allow a squash alone, or say what
 * `rules` holds; the workflow runs of a head are none, or what `runs` holds, and the pull requests of a commit what `pulls` holds, or a failed call;
 * and the head lacks as many commits of the base as `behind` holds, or as
 * many as went through `pr merge`, as GitHub's base moves with each merge;
 * the comparison that gives it holds while `compare-held` stands until
 * `compare-released` does, and reads that count after the hold;
 * and the reviews read of a pull request (`src/daemon/merge-reviews.ts`)
 * gives what `reviews` holds, or no review (`chain-run.ts#NO_REVIEWS`); and
 * the read of a merge's message (`src/daemon/merge-message.ts`) gives what
 * `message` holds, or one that closes no issue (`merge-message-answer.ts#messageAnswer`),
 * or fails once where `message-fails` stands. The body a `pr merge` is given
 * on its standard input is kept as `merge-body`.
 * The comments read of a pull request (`src/daemon/pull-request-comments.ts`),
 * told from the read of the draft releases by its query's text, answers that
 * nothing was written (`chain-run.ts#NO_WRITING`) and is noted nowhere, as
 * `chain-run.ts`'s stand-in leaves it out of its calls: the watch owes it
 * after each first read, at the end of its turn, so it would come among the
 * calls a case lists after a merge as late as the turn's end.
 */
export function mergeGh(ends: Cleanups, base: string) {
  const folder = join(base, "merge-gh");
  const gh = join(folder, "gh");
  mkdirSync(folder);
  standIn(
    gh,
    [
      `d='${folder}'`,
      `if [ "$1 $2" = "api graphql" ]; then case "$*" in *reviewThreads*) echo '${NO_WRITING}'; exit 0 ;; esac; fi`,
      GOES_TO_THE_WORK,
      NOT_TOLD,
      // A read's flags are read before the call is noted, so a case that waits for the note and then sets a flag sets it for the next call.
      'h=0; f=0; if [ "$1 $2" = "pr view" ]; then n=${3##*/}; if [ -e "$d/view-held-$n" ]; then h=1; fi; if [ -e "$d/view-fails-$n" ]; then f=1; fi; fi',
      'printf \'%s %s\\n\' "$(basename "$PWD")" "$*" >> "$d/calls"',
      'case "$1 $2" in',
      '  "repo view") if [ -e "$d/repo-held" ]; then while [ ! -e "$d/repo-released" ] && [ -e "$0" ]; do sleep 0.02; done; fi; if [ -e "$d/repo-fails" ]; then echo "HTTP 502" >&2; exit 1; fi; echo \'{"defaultBranchRef":{"name":"main"},"squashMergeAllowed":true,"mergeCommitAllowed":true,"rebaseMergeAllowed":true,"viewerDefaultMergeMethod":"MERGE"}\' ;;',
      '  "pr view") n=${3##*/}',
      '    if [ "$5" = baseRefName ]; then',
      '      if [ -e "$d/base-again-held" ]; then while [ ! -e "$d/base-again-released" ] && [ -e "$0" ]; do sleep 0.02; done; fi',
      '      if [ -e "$d/base-again-commit-$n" ]; then rm -f "$d/base-again-commit-$n"; git -c commit.gpgsign=false commit -q --no-verify --allow-empty -m landed && printf \'landed %s\\n\' "$n" >> "$d/calls"; fi',
      '      if [ -e "$d/base-again-fails-$n" ]; then rm -f "$d/base-again-fails-$n"; echo "HTTP 502" >&2; exit 1; fi',
      '      if [ -e "$d/base-again-$n" ]; then printf \'{"baseRefName":"%s"}\\n\' "$(cat "$d/base-again-$n")"; rm -f "$d/base-again-$n"; exit 0; fi',
      '    fi',
      '    if [ "$h" = 1 ]; then while [ ! -e "$d/view-released-$n" ] && [ -e "$0" ]; do sleep 0.02; done; fi',
      '    if [ "$f" = 1 ]; then echo "HTTP 502" >&2; exit 1; fi',
      '    s=OPEN; [ ! -e "$d/merged-$n" ] || s=MERGED; [ ! -e "$d/closed-$n" ] || s=CLOSED; dr=false; [ ! -e "$d/draft-$n" ] || dr=true',
      '    o=; if [ -e "$d/head-$n" ]; then o=$(cat "$d/head-$n"); elif [ -d "$of_w" ]; then if [ -e "$d/remote" ]; then o=$(git ls-remote origin "refs/heads/$(git rev-parse --abbrev-ref HEAD)" | cut -f1); else o=$(git rev-parse HEAD); fi; fi; if [ -n "$o" ]; then echo "$o" > "$d/last-$n"; elif [ -e "$d/last-$n" ]; then o=$(cat "$d/last-$n"); fi; [ -n "$o" ] || not_told "$3"',
      `    b=${BASE}; [ ! -e "$d/base-$n" ] || b=$(cat "$d/base-$n")`,
      `    r='"status":"COMPLETED","conclusion":"SUCCESS"'; [ ! -e "$d/running-$n" ] || r='"status":"IN_PROGRESS","conclusion":null'`,
      '    l="[{\\"__typename\\":\\"CheckRun\\",\\"name\\":\\"inspection\\",$r,\\"detailsUrl\\":null,\\"workflowName\\":\\"inspection\\"}]"; [ ! -e "$d/checks-$n" ] || l=$(cat "$d/checks-$n")',
      `    printf '{"number":%s,"url":"%s","state":"%s","isDraft":%s,"headRefOid":"%s","baseRefName":"%s","mergedAt":null,"statusCheckRollup":%s}\\n' "$n" "$3" "$s" "$dr" "$o" "$b" "$l" ;;`,
      '  "pr merge") n=${3##*/}; case "$*" in *"--body-file -") cat > "$d/merge-body" ;; esac',
      '    if mkdir "$d/merge-taken" 2>/dev/null && [ -e "$d/merge-held" ]; then while [ ! -e "$d/merge-released" ] && [ -e "$0" ]; do sleep 0.02; done; fi',
      '    [ ! -e "$d/lost-$n" ] || touch "$d/view-fails-$n"',
      '    if [ -e "$d/refuse-$n" ]; then cat "$d/refuse-$n" >&2; exit 1; fi; [ ! -e "$d/took-$n" ] || exit 0',
      '    touch "$d/merged-$n"; printf \'merged %s\\n\' "$n" >> "$d/calls"; if [ -e "$d/cut-$n" ]; then echo "the call was cut" >&2; exit 1; fi ;;',
      '  "pr list") case "$*" in *"--head "*"--state open"*) if [ -e "$d/list-held" ]; then while [ ! -e "$d/list-released" ] && [ -e "$0" ]; do sleep 0.02; done; fi; if [ -e "$d/list-fails" ]; then echo "HTTP 502" >&2; exit 1; elif [ -e "$d/list" ]; then cat "$d/list"; else echo "[]"; fi ;; *"--state open"*) if [ -e "$d/list-held" ]; then while [ ! -e "$d/list-released" ] && [ -e "$0" ]; do sleep 0.02; done; fi; if [ -e "$d/found" ]; then cat "$d/found"; else echo "[]"; fi ;; *) echo "[]" ;; esac ;;',
      '  "pr edit") if [ -e "$d/edit-fails" ]; then echo "HTTP 502" >&2; exit 1; fi; cp "$5" "$d/body-${3##*/}" ;;',
      `  "api graphql") case "$*" in *"query MergeQueue("*) if [ -e "$d/queue-fails" ]; then echo "HTTP 502" >&2; exit 1; elif [ -e "$d/queue" ]; then cat "$d/queue"; else echo '${QUEUE.holds}'; fi ;; *"query MergeMessage("*) if [ -e "$d/message-fails" ]; then rm -f "$d/message-fails"; echo "HTTP 502" >&2; exit 1; elif [ -e "$d/message" ]; then cat "$d/message"; else echo '${messageAnswer()}'; fi ;; *"query MergeReviews("*) if [ -e "$d/reviews" ]; then cat "$d/reviews"; else echo '${NO_REVIEWS}'; fi ;; *) echo '{"data":{"repository":{"viewerPermission":"READ","releases":{"nodes":[]}}}}' ;; esac ;;`,
      '  "api "*) case "$2" in',
      '    */rules/branches/*) if [ -e "$d/rules" ]; then cat "$d/rules"; else echo \'[{"type":"pull_request","parameters":{"allowed_merge_methods":["squash"]}}]\'; fi ;;',
      '    */actions/runs\\?*) if [ -e "$d/runs" ]; then cat "$d/runs"; else echo \'{"total_count":0,"workflow_runs":[]}\'; fi ;;',
      '    */commits/*/pulls\\?*) if [ -e "$d/pulls" ]; then cat "$d/pulls"; else echo "HTTP 502" >&2; exit 1; fi ;;',
      '    */compare/*) if [ -e "$d/compare-held" ]; then while [ ! -e "$d/compare-released" ] && [ -e "$0" ]; do sleep 0.02; done; fi; if [ -e "$d/behind" ]; then b=$(cat "$d/behind"); else b=$(ls "$d" | grep -c "^merged-"); fi; printf \'{"behind_by":%s}\\n\' "$b" ;;',
      "    *) exit 97 ;;",
      "  esac ;;",
      "  *) exit 97 ;;",
      "esac",
    ].join("\n"),
  );
  const calls = (): string[] => {
    nothingUntold(folder);
    return existsSync(join(folder, "calls")) ? readFileSync(join(folder, "calls"), "utf8").split("\n").filter((line) => line !== "") : [];
  };
  ends.push(() => nothingUntold(folder));
  /** What a file of the stand-in's folder holds, or null where none stands. */
  const holds = (name: string): string | null => (existsSync(join(folder, name)) ? readFileSync(join(folder, name), "utf8") : null);
  return { gh: [gh] as [string], calls, holds, mergeBody: (): string => readFileSync(join(folder, "merge-body"), "utf8"), set: (name: string, text = ""): void => writeFileSync(join(folder, name), text), unset: (name: string): void => rmSync(join(folder, name), { force: true }) };
}

/**
 * The world's two work items on a copy, with no daemon running: each stores
 * an open pull request into `release/x` at its branch's head, or into the
 * base `stored` names for its id, numbered by its id, and `before` wrote the
 * files of the stand-in `mergeGh`. `file` is the store.
 */
export async function delegated(before: (gh: ReturnType<typeof mergeGh>) => void = () => undefined, stored: Record<number, string> = {}) {
  const stood = await standing(cleanups, TITLES, { world: delegatedWork });
  await stood.d.close();
  const gh = mergeGh(cleanups, stood.made.base);
  // The release's own pull request is no work item's, and GitHub has it at a commit the clone lacks.
  gh.set(`head-${String(RELEASE_PULL_REQUEST.number)}`, "e".repeat(40));
  const file = join(stood.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; worktree: string; pullRequest: PullRequest | null }[] }[] };
  for (const item of store.repositories[0]!.workItems) {
    const at = head(item.worktree);
    gh.set(`of-${String(item.id)}`, item.worktree);
    item.pullRequest = { number: item.id, url: urlOf(item.id), state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: stored[item.id] ?? BASE, draft: false };
  }
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  before(gh);
  return { ...stood, gh, file };
}

/**
 * The work items of `delegated`, and a daemon started on them, whose watch
 * reads every pull request at its start and again only after a minute, or at
 * a `readLists`; and a client of that daemon. Where the case gives a
 * `release`, `releases.json` holds it, and the daemon runs the close of
 * releases, whose first read comes at its start, unless `closes` is false.
 * `more` gives the daemon's further options.
 */
export async function watching(before: (gh: ReturnType<typeof mergeGh>) => void = () => undefined, stored: Record<number, string> = {}, release: Release | null = null, closes = true, more: Partial<DaemonOptions> = {}) {
  const stood = await delegated(before, stored);
  const { gh } = stood;
  if (release !== null) writeRelease(stood.runDir, release);
  const started = await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000, ...(release === null || !closes ? {} : { releaseClose: true }), ...more });
  const c = await client(started, cleanups);
  await c.message("ready");
  const [first, second] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
  /** The calls the stand-in noted in the worktree of the work item given, or in the main checkout (`made.repo`) for those about the repository alone, each without the folder's name. */
  const callsIn = (item: { worktree: string }): string[] => gh.calls().flatMap((line) => (line.startsWith(`${basename(item.worktree)} `) ? [line.slice(basename(item.worktree).length + 1)] : []));
  return { ...stood, ...started, c, first, second, callsIn };
}

/** Puts a `git` before the real one on the process's `PATH`, until the end given is called: it runs `before`, lines of the shell that call `fails` where the command is to fail with git's words for a disk that is gone, and hands every other command to the real one, whose path it gives as `$real`. */
export function failingGit(base: string, before: string): () => void {
  const bin = join(base, "failing-bin");
  const path = process.env.PATH ?? "";
  mkdirSync(bin);
  standIn(join(bin, "git"), `real=$(PATH='${path}' command -v git)\nfails() { echo "fatal: the disk is gone" >&2; exit 128; }\n${before}\nexec "$real" "$@"`);
  process.env.PATH = `${bin}:${path}`;
  const end = (): void => void (process.env.PATH = path);
  cleanups.push(end);
  return end;
}

/** The read of the pull request's base again, the last read of GitHub before its merge, as the stand-in notes it. */
export const baseAgain = (number: number): string => `pr view ${urlOf(number)} --json baseRefName`;
