// layer: daemon
// What the watch's merge of a delegated pull request reads of GitHub, and the
// order of the merges into one base (`src/daemon/daemon-pull-request.ts`,
// #918's H1, H3, H4 and H5, and #1359's *Scope* items 2 and 3): no review's
// request for changes standing, the method the base's rules allow, every run of
// the head ended and passed, the head at the base's tip, where the world's
// base, a branch of the clone, leaves the daemon no base to merge into the
// branch (#683 H2's fourth case), the pull request's base read again as the
// last read of GitHub and still the base judged, with the branch's head read
// after it (`src/daemon/base-again.ts`), and one merge into a base at a time,
// the watch's and a person's press of "Merge"
// (`src/daemon/daemon-merge-pull-request.ts`) alike, the work item made first
// going first; and the hold of a release that closes on that base, which
// stands before each of those reads and is read again right before the merge
// (#1739's `frame/design.md` H1 and H3). Every daemon runs on the fake adapter, on a world of two work
// items of one repository whose chains cleared with the merge delegated into
// `release/x`, with a stand-in for `gh` of this file that answers each pull
// request by its number and each read by the worktree it runs in, so no case
// reaches GitHub and none starts an agent or a pane. What each read gives
// from an answer stands in `merge-reviews.test.ts`, `merge-method.test.ts`,
// `head-runs.test.ts`, `base-tip.test.ts` and `base-again.test.ts`, which arm holds the merge in `pull-request-owed.test.ts`,
// the turns in `merge-turns.test.ts`, and the watch's merge of one work item
// end to end, a merge GitHub refused among it, in `chain-pull-request.test.ts`.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { localBaseSays } from "../src/daemon/base-bring-up";
import { Daemon } from "../src/daemon/daemon";
import { VIEW_FIELDS } from "../src/daemon/github";
import { changesHeldSays, reviewsArgs } from "../src/daemon/merge-reviews";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import type { PullRequest } from "../src/shared/protocol-github";
import type { Release } from "../src/shared/protocol-release";
import { clean, roles } from "./chain-roles";
import { NO_REVIEWS, NO_WRITING, type StandingWorld, TOKEN, client, standing, standingWorld } from "./chain-run";
import { type Cleanups, NOW, VERSION, head } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { HELD, closeOf, heldRelease, latestRelease, writeRelease } from "./held-release";
import { git, writeStore } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";
import { pause } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const TITLES = ["First work", "Second work"];
const BASE = "release/x";
const urlOf = (number: number): string => `https://github.com/owner/project/pull/${String(number)}`;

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

/**
 * A stand-in for the person's `gh`, in a folder of its own under `base`, that
 * notes each call as the name of the folder it runs in and its arguments, and
 * answers from files the case writes there. `pr view` gives the pull request
 * of the address's number, open into `release/x`, or into the base
 * `base-<number>` holds, until a `pr merge` of it
 * went through, at the head of the worktree it runs in, its check
 * `inspection` passed, or running where `running-<number>` stands, and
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
 * `merged <number>`. `repo view` gives every method allowed and merge as the
 * person's default; the rules on a branch allow a squash alone, or say what
 * `rules` holds; the workflow runs of a head are none, or what `runs` holds;
 * and the head lacks as many commits of the base as `behind` holds, or as
 * many as went through `pr merge`, as GitHub's base moves with each merge;
 * the comparison that gives it holds while `compare-held` stands until
 * `compare-released` does, and reads that count after the hold;
 * and the reviews read of a pull request (`src/daemon/merge-reviews.ts`)
 * gives what `reviews` holds, or no review (`chain-run.ts#NO_REVIEWS`).
 * The comments read of a pull request (`src/daemon/pull-request-comments.ts`),
 * told from the read of the draft releases by its query's text, answers that
 * nothing was written (`chain-run.ts#NO_WRITING`) and is noted nowhere, as
 * `chain-run.ts`'s stand-in leaves it out of its calls: the watch owes it
 * after each first read, at the end of its turn, so it would come among the
 * calls a case lists after a merge as late as the turn's end.
 */
function mergeGh(base: string) {
  const folder = join(base, "merge-gh");
  const gh = join(folder, "gh");
  mkdirSync(folder);
  standIn(
    gh,
    [
      `d='${folder}'`,
      `if [ "$1 $2" = "api graphql" ]; then case "$*" in *reviewThreads*) echo '${NO_WRITING}'; exit 0 ;; esac; fi`,
      // A read's flags are read before the call is noted, so a case that waits for the note and then sets a flag sets it for the next call.
      'h=0; f=0; if [ "$1 $2" = "pr view" ]; then n=${3##*/}; if [ -e "$d/view-held-$n" ]; then h=1; fi; if [ -e "$d/view-fails-$n" ]; then f=1; fi; fi',
      'printf \'%s %s\\n\' "$(basename "$PWD")" "$*" >> "$d/calls"',
      'case "$1 $2" in',
      '  "repo view") echo \'{"defaultBranchRef":{"name":"main"},"squashMergeAllowed":true,"mergeCommitAllowed":true,"rebaseMergeAllowed":true,"viewerDefaultMergeMethod":"MERGE"}\' ;;',
      '  "pr view") n=${3##*/}',
      '    if [ "$5" = baseRefName ]; then',
      '      if [ -e "$d/base-again-held" ]; then while [ ! -e "$d/base-again-released" ] && [ -e "$0" ]; do sleep 0.02; done; fi',
      '      if [ -e "$d/base-again-commit-$n" ]; then rm -f "$d/base-again-commit-$n"; git commit -q --no-verify --allow-empty -m landed && printf \'landed %s\\n\' "$n" >> "$d/calls"; fi',
      '      if [ -e "$d/base-again-fails-$n" ]; then rm -f "$d/base-again-fails-$n"; echo "HTTP 502" >&2; exit 1; fi',
      '      if [ -e "$d/base-again-$n" ]; then printf \'{"baseRefName":"%s"}\\n\' "$(cat "$d/base-again-$n")"; rm -f "$d/base-again-$n"; exit 0; fi',
      '    fi',
      '    if [ "$h" = 1 ]; then while [ ! -e "$d/view-released-$n" ] && [ -e "$0" ]; do sleep 0.02; done; fi',
      '    if [ "$f" = 1 ]; then echo "HTTP 502" >&2; exit 1; fi',
      '    s=OPEN; [ ! -e "$d/merged-$n" ] || s=MERGED',
      `    b=${BASE}; [ ! -e "$d/base-$n" ] || b=$(cat "$d/base-$n")`,
      `    r='"status":"COMPLETED","conclusion":"SUCCESS"'; [ ! -e "$d/running-$n" ] || r='"status":"IN_PROGRESS","conclusion":null'`,
      `    printf '{"number":%s,"url":"%s","state":"%s","isDraft":false,"headRefOid":"%s","baseRefName":"%s","mergedAt":null,"statusCheckRollup":[{"__typename":"CheckRun","name":"inspection",%s,"detailsUrl":null,"workflowName":"inspection"}]}\\n' "$n" "$3" "$s" "$(git rev-parse HEAD)" "$b" "$r" ;;`,
      '  "pr merge") n=${3##*/}',
      '    if mkdir "$d/merge-taken" 2>/dev/null && [ -e "$d/merge-held" ]; then while [ ! -e "$d/merge-released" ] && [ -e "$0" ]; do sleep 0.02; done; fi',
      '    touch "$d/merged-$n"; printf \'merged %s\\n\' "$n" >> "$d/calls" ;;',
      '  "pr list") echo "[]" ;;',
      `  "api graphql") case "$*" in *"query MergeReviews("*) if [ -e "$d/reviews" ]; then cat "$d/reviews"; else echo '${NO_REVIEWS}'; fi ;; *) echo '{"data":{"repository":{"viewerPermission":"READ","releases":{"nodes":[]}}}}' ;; esac ;;`,
      '  "api "*) case "$2" in',
      '    */rules/branches/*) if [ -e "$d/rules" ]; then cat "$d/rules"; else echo \'[{"type":"pull_request","parameters":{"allowed_merge_methods":["squash"]}}]\'; fi ;;',
      '    */actions/runs\\?*) if [ -e "$d/runs" ]; then cat "$d/runs"; else echo \'{"total_count":0,"workflow_runs":[]}\'; fi ;;',
      '    */compare/*) if [ -e "$d/compare-held" ]; then while [ ! -e "$d/compare-released" ] && [ -e "$0" ]; do sleep 0.02; done; fi; if [ -e "$d/behind" ]; then b=$(cat "$d/behind"); else b=$(ls "$d" | grep -c "^merged-"); fi; printf \'{"behind_by":%s}\\n\' "$b" ;;',
      "    *) exit 97 ;;",
      "  esac ;;",
      "  *) exit 97 ;;",
      "esac",
    ].join("\n"),
  );
  const calls = (): string[] => (existsSync(join(folder, "calls")) ? readFileSync(join(folder, "calls"), "utf8").split("\n").filter((line) => line !== "") : []);
  return { gh: [gh] as [string], calls, set: (name: string, text = ""): void => writeFileSync(join(folder, name), text), unset: (name: string): void => rmSync(join(folder, name), { force: true }) };
}

/**
 * The world's two work items, each storing an open pull request into
 * `release/x` at its branch's head, or into the base `stored` names for its
 * id, numbered by its id, and a daemon started
 * on them with the stand-in `mergeGh` after `before` wrote its files, whose
 * watch reads every pull request at its start and again only after a minute,
 * or at a `readLists`; and a client of that daemon. Where the case gives a
 * `release`, `releases.json` holds it, and the daemon runs the close of
 * releases, whose first read comes at its start, unless `closes` is false.
 */
async function watching(before: (gh: ReturnType<typeof mergeGh>) => void = () => undefined, stored: Record<number, string> = {}, release: Release | null = null, closes = true) {
  const stood = await standing(cleanups, TITLES, { world: delegatedWork });
  await stood.d.close();
  const gh = mergeGh(stood.made.base);
  const file = join(stood.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; worktree: string; pullRequest: PullRequest | null }[] }[] };
  for (const item of store.repositories[0]!.workItems) {
    const at = head(item.worktree);
    item.pullRequest = { number: item.id, url: urlOf(item.id), state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: stored[item.id] ?? BASE, draft: false };
  }
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  if (release !== null) writeRelease(stood.runDir, release);
  before(gh);
  const started = await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000, ...(release === null || !closes ? {} : { releaseClose: true }) });
  const c = await client(started, cleanups);
  await c.message("ready");
  const [first, second] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
  /** The calls the stand-in noted in the worktree of the work item given, each without the folder's name. */
  const callsIn = (item: { worktree: string }): string[] => gh.calls().flatMap((line) => (line.startsWith(`${basename(item.worktree)} `) ? [line.slice(basename(item.worktree).length + 1)] : []));
  return { ...stood, ...started, c, gh, first, second, callsIn };
}

const REPO_VIEW = "repo view --json defaultBranchRef,squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,viewerDefaultMergeMethod";
const RULES_PATH = `api repos/{owner}/{repo}/rules/branches/${BASE}`;
const runsPath = (at: string): string => `api repos/{owner}/{repo}/actions/runs?head_sha=${at}&per_page=100`;
const comparePath = (at: string): string => `api repos/{owner}/{repo}/compare/${BASE}...${at}`;
/** The reviews read of the pull request of this number, as the stand-in notes it. */
const reviewsCall = (number: number): string => ["api", "graphql", ...reviewsArgs(urlOf(number), number, null)].join(" ");
/** An answer of the reviews read that holds a review for each login, state and minute given, on one page. */
const reviewsOf = (...reviews: [string, string, number][]): string => JSON.stringify({ data: { repository: { pullRequest: { reviews: { pageInfo: { hasNextPage: false, endCursor: null }, nodes: reviews.map(([login, state, minute]) => ({ databaseId: minute, state, submittedAt: `2026-12-17T10:0${String(minute)}:00Z`, author: { login } })) } } } } });
/** The read of the pull request's base again, the last read of GitHub before its merge, as the stand-in notes it. */
const baseAgain = (number: number): string => `pr view ${urlOf(number)} --json baseRefName`;
/** The hold of a merge on the base's tip where the head lacks the count given of the base's commits: the tip's sentence, then why Owlery merges nothing into the branch, since the world's base is a branch of the clone (#683 H2's fourth case). */
const lacks = (count: number): string => `The pull request's head lacks ${String(count)} ${count === 1 ? "commit" : "commits"} of ${BASE}, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them. ${localBaseSays(BASE)}`;

describe("the watch's merge of a delegated pull request", () => {
  it("merges with a squash where the base's rules allow it alone, against the person's default of merge, after it read the reviews, the rules, the runs of the head and the base's tip, and holds the next work item into that base, which lacks the commit the merge made (A1, A9)", async () => {
    const w = await watching();
    const one = head(w.first.worktree);
    const two = head(w.second.worktree);
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === lacks(1) ? true : undefined));
    const calls = w.callsIn(w.first);
    expect([calls.slice(0, 2), calls.slice(2, 6).sort(), calls.slice(6)]).toEqual([[`pr view ${urlOf(1)} --json ${VIEW_FIELDS}`, REPO_VIEW], [reviewsCall(1), RULES_PATH, runsPath(one), comparePath(one)].sort(), [baseAgain(1), `pr merge ${urlOf(1)} --squash --match-head-commit ${one}`, `pr view ${urlOf(1)} --json ${VIEW_FIELDS}`]]);
    expect(w.callsIn(w.second).filter((call) => call.startsWith("pr merge"))).toEqual([]);
    expect(w.callsIn(w.second)).toContain(comparePath(two));
    // GitHub reads the first pull request merged once its merge went through.
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
  });

  it("reads each pull request's base again as the last call of gh before its merge, the second's after the first's merge ended, in its own turn of the base (A1, A6)", async () => {
    const w = await watching((gh) => gh.set("behind", "0"));
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.state === "merged" ? true : undefined));
    const calls = w.gh.calls();
    const at = (item: { worktree: string }, call: string): number => calls.indexOf(`${basename(item.worktree)} ${call}`);
    const merges = [`pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`, `pr merge ${urlOf(2)} --squash --match-head-commit ${head(w.second.worktree)}`];
    // The stand-in notes every call of gh in one list, so no call of gh stands between each read of the base and its merge.
    expect([at(w.first, merges[0]!) - at(w.first, baseAgain(1)), at(w.second, merges[1]!) - at(w.second, baseAgain(2))]).toEqual([1, 1]);
    expect(at(w.second, baseAgain(2))).toBeGreaterThan(calls.indexOf("merged 1"));
  });

  it("asks no merge where a commit lands on the branch while GitHub answers the read of the base again, since the branch's head is read after that read (A1)", async () => {
    const w = await watching((gh) => {
      gh.set("behind", "0");
      gh.set("base-again-commit-1");
    });
    // The second's merge waits for its turn of the base until the first's merge read has ended, so it comes after any merge of the first that read asked.
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(w.gh.calls().filter((call) => call === "landed 1" || call.includes(` pr merge ${urlOf(1)} `))).toEqual(["landed 1"]);
  });

  it("asks no merge where GitHub gives the default branch as the base at the read again, holds it with a sentence that names both bases, and merges at the next read, where the base is the one judged again (A2, A4)", async () => {
    const w = await watching((gh) => {
      gh.set("behind", "0");
      gh.set("base-again-1", "main");
    });
    const says = `The pull request's base on GitHub is now main, and Owlery judged its merge into ${BASE}, so it does not merge it.`;
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === says ? true : undefined));
    expect(w.callsIn(w.first).filter((call) => call.startsWith("pr merge"))).toEqual([]);
    // The second's merge into the base went in that turn, and the hold is no merge asked, so the next read asks the first's at the same head and checks.
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.state === "merged" ? true : undefined));
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(w.callsIn(w.first).filter((call) => call.startsWith("pr merge"))).toEqual([`pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`]);
  });

  it("asks no merge where the read of the base again fails, holds it with a sentence that says so with gh's first line, and merges at the next read (A3)", async () => {
    const w = await watching((gh) => {
      gh.set("behind", "0");
      gh.set("base-again-fails-1");
    });
    const says = `Owlery could not read the pull request's base again before its merge into ${BASE}, so it does not merge it: gh pr view exited with code 1: HTTP 502.`;
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === says ? true : undefined));
    expect(w.callsIn(w.first).filter((call) => call.startsWith("pr merge"))).toEqual([]);
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
  });

  it("asks no merge and stores nothing where the daemon closes during the read of the base again (A5)", async () => {
    const w = await watching((gh) => {
      gh.set("behind", "0");
      gh.set("base-again-held");
    });
    await w.c.until(() => (w.callsIn(w.first).includes(baseAgain(1)) ? true : undefined));
    await w.d.close();
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
    const store = JSON.parse(readFileSync(join(w.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; pullRequest: PullRequest | null }[] }[] };
    // The pull request stands as the case stored it: no read of the watch stored over it, and no hold.
    const stored = store.repositories[0]!.workItems.find(({ id }) => id === w.first.id)?.pullRequest;
    expect([stored?.state, stored?.readAt, stored?.held]).toEqual(["open", 1, undefined]);
  });

  it("refuses a person's press of Merge, with the sentence that names both bases and no merge asked, where the base read again in the press's turn is another than the one read at the press, and merges at the next press", async () => {
    // A review that requests changes holds the watch's merges, and does not hold a press.
    const w = await watching((gh) => gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1])));
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.changesHold?.[0] === "dana" ? true : undefined));
    w.gh.set("base-again-1", "main");
    const says = `The pull request's base on GitHub is now main, and Owlery judged its merge into ${BASE}, so it does not merge it.`;
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toEqual({ type: "error", requestId: 1, message: says });
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 2, workItemId: w.first.id })).toMatchObject({ type: "pullRequestMerged", requestId: 2, workItemId: w.first.id });
    const calls = w.callsIn(w.first);
    expect(calls[calls.indexOf(`pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`) - 1]).toBe(baseAgain(1));
  });

  it.each([
    ["stands", false],
    ["is gone too", true],
  ])("says that the worktree's folder is gone and that the merge on GitHub is the person's, and merges nothing, where the work item's branch %s (#1837's *Scope* item 5)", async (_, branchGone) => {
    const w = await watching((gh) => ["running-1", "running-2"].forEach((name) => gh.set(name)));
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held?.startsWith("A check on the pull request's head still runs") === true ? true : undefined));
    git(w.made.repo, "worktree", "remove", "--force", w.first.worktree);
    if (branchGone) git(w.made.repo, "branch", "--quiet", "-D", w.c.workItem(w.first.id)!.branch!);
    w.gh.unset("running-1");
    w.c.send({ type: "readLists", requestId: 7 });
    const says = "The folder of the work item's worktree is gone, where Owlery reads the work item's records, so Owlery does not merge the pull request. Merging it on GitHub is left to you.";
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === says ? true : undefined));
    expect(w.c.workItem(w.first.id)?.pullRequest).toMatchObject({ state: "open", failure: null });
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
  });

  it("holds the merge with a sentence that names the base where the rules on it do not read, and a press of Merge is refused with that sentence (A2)", async () => {
    const w = await watching((gh) => gh.set("rules", '{"message":"Not Found"}'));
    const says = `Owlery could not read the rules for ${BASE}, so it merges nothing into it: gh api printed no rules Owlery reads.`;
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.held === says ? true : undefined));
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toEqual({ type: "error", requestId: 1, message: says });
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
  });

  it("holds the merge while a workflow run of the head has not ended, naming the workflow, and merges at the first read after it ended and passed (A5)", async () => {
    const run = (status: string, conclusion: string | null) => JSON.stringify({ total_count: 1, workflow_runs: [{ id: 9, workflow_id: 3, event: "pull_request", name: "check", status, conclusion, run_started_at: "2026-12-16T10:00:00Z" }] });
    const w = await watching((gh) => gh.set("runs", run("in_progress", null)));
    const says = "The workflow check is in_progress on the pull request's head, and Owlery merges once every run has ended and none has failed, so a run GitHub skipped lets the merge go.";
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.held === says ? true : undefined));
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
    w.gh.set("runs", run("completed", "success"));
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(w.callsIn(w.first).filter((call) => call.startsWith("pr merge"))).toEqual([`pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`]);
  });

  it("holds the merge while a review requests changes, naming its author in the hold and in whose request holds it, before the base's tip, asks GitHub no merge, and merges at the first read after that author approved, where neither the hold nor its author stands any more (#1359 S1, S2, S11)", async () => {
    const w = await watching((gh) => {
      gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1], ["dana", "COMMENTED", 2]));
      gh.set("behind", "2");
    });
    const says = changesHeldSays(["dana"]);
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.held === says ? true : undefined));
    expect(w.c.workItem(w.first.id)?.pullRequest?.changesHold).toEqual(["dana"]);
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
    w.gh.unset("behind");
    w.gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1], ["dana", "APPROVED", 3]));
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === lacks(1) ? true : undefined));
    expect([w.c.workItem(w.first.id)?.pullRequest?.held, w.c.workItem(w.first.id)?.pullRequest?.changesHold, w.c.workItem(w.second.id)?.pullRequest?.changesHold]).toEqual([undefined, undefined, undefined]);
    expect(w.callsIn(w.first).filter((call) => call === reviewsCall(1))).toHaveLength(2);
  });

  it("merges at a person's press of Merge over a request for changes that holds the watch's merge, and drops whose request held it with the hold (#1359 Scope item 3)", async () => {
    const w = await watching((gh) => gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1])));
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.changesHold?.[0] === "dana" ? true : undefined));
    const from = w.gh.calls().length;
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect([w.c.workItem(w.first.id)?.pullRequest?.held, w.c.workItem(w.first.id)?.pullRequest?.changesHold]).toEqual([undefined, undefined]);
    expect(w.gh.calls().slice(from).filter((call) => call.includes(" pr merge "))).toEqual([`${basename(w.first.worktree)} pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`]);
  });

  it("stores the pull request merged with no request for changes where the press's read after the merge fails, though the watch's merge read stored one once the press's turn of the base ended (#1359 Scope item 3, S4 of #1342)", async () => {
    // The press's merge is held, so its turn of release/x stands while the watch reads the pull request again.
    const w = await watching((gh) => {
      gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1]));
      gh.set("merge-held");
    });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.changesHold?.[0] === "dana" ? true : undefined));
    const viewsOf = (): number => w.callsIn(w.first).filter((call) => call.startsWith("pr view")).length;
    const answer = w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.callsIn(w.first).some((call) => call.startsWith("pr merge")) ? true : undefined));
    expect(w.c.workItem(w.first.id)?.pullRequest?.changesHold).toBeUndefined();
    // The press's first write dropped the hold, and the watch reads the pull request while the merge is asked: its read views the pull request, then waits for the press's turn.
    const repoViewsOf = (): number => w.callsIn(w.first).filter((call) => call.startsWith("repo view")).length;
    const [viewed, repoViewed] = [viewsOf(), repoViewsOf()];
    w.c.send({ type: "readLists", requestId: 8 });
    // The watch's `repo view` follows the answer of its `pr view`, so the flags below are set once that view has answered.
    await w.c.until(() => (viewsOf() > viewed && repoViewsOf() > repoViewed ? true : undefined));
    // The press's read after the merge is held and fails, until the watch stored the request again once the turn ended.
    w.gh.set("view-held-1");
    w.gh.set("view-fails-1");
    w.gh.set("merge-released");
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.changesHold?.[0] === "dana" ? true : undefined));
    const before = w.c.workItem(w.first.id)?.pullRequest;
    w.gh.set("view-released-1");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    const { held: _, changesHold: _changes, ...kept } = before!;
    expect(w.c.workItem(w.first.id)?.pullRequest).toEqual({ ...kept, state: "merged" });
  });

  it("holds the merge while the head lacks commits of the base, saying how many, and merges at the first read after the head holds the base's tip (A7)", async () => {
    const w = await watching((gh) => gh.set("behind", "2"));
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.held === lacks(2) ? true : undefined));
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
    w.gh.unset("behind");
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === lacks(1) ? true : undefined));
  });

  it("asks the merge of the work item made first first where both are owed in one turn, though the other's read reached its turn first, and reads the other's tip after that merge ended (A9)", async () => {
    // The first work item's read of its pull request is held, so the second's read reaches the merge first.
    const w = await watching((gh) => gh.set("view-held-1"));
    await w.c.until(() => (w.callsIn(w.second).some((call) => call.startsWith("repo view")) ? true : undefined));
    // A wait that measures time on purpose: the second's read waits for the first's turn, so it asks GitHub nothing more in this time.
    await pause(500, "the second's read waits for the first's turn");
    expect(w.callsIn(w.second).filter((call) => call.startsWith("api ") || call.startsWith("pr merge"))).toEqual([]);
    w.gh.set("view-released-1");
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === lacks(1) ? true : undefined));
    const calls = w.gh.calls();
    const merged = calls.indexOf("merged 1");
    const compared = calls.indexOf(`${basename(w.second.worktree)} ${comparePath(head(w.second.worktree))}`);
    expect([merged >= 0, compared > merged]).toEqual([true, true]);
    expect(calls.filter((call) => call.includes(" pr merge "))).toEqual([`${basename(w.first.worktree)} pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`]);
  });

  it("asks a person's press of Merge into a base after the watch's merge into it under way has ended (A10)", async () => {
    // The watch's merge of the first work item is held, so its turn of release/x stands while the person presses Merge on the second.
    const w = await watching((gh) => gh.set("merge-held"));
    await w.c.until(() => (w.callsIn(w.first).some((call) => call.startsWith("pr merge")) ? true : undefined));
    const answer = w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.second.id });
    await w.c.until(() => (w.callsIn(w.second).includes(RULES_PATH) ? true : undefined));
    // A wait that measures time on purpose: the press waits for the watch's turn, so it asks no merge in this time.
    await pause(500, "the press waits for the watch's turn");
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toHaveLength(1);
    w.gh.set("merge-released");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.second.id });
    const calls = w.gh.calls();
    expect(calls.indexOf(`${basename(w.second.worktree)} pr merge ${urlOf(2)} --squash --match-head-commit ${head(w.second.worktree)}`)).toBeGreaterThan(calls.indexOf("merged 1"));
  });

  it("ends the turn it took of the base GitHub names where the store named another, once that read's merge has ended, so a later press into that base merges", async () => {
    // The store names another base for the first pull request, as before GitHub's base changed, so the watch takes its turn of release/x only at the merge, behind the second's.
    const w = await watching(undefined, { 1: "release/old" });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === lacks(1) ? true : undefined));
    // The press reads no tip of the base, so it merges where the watch holds.
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.first.id });
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([`${basename(w.second.worktree)} pr merge ${urlOf(2)} --squash --match-head-commit ${head(w.second.worktree)}`, `${basename(w.first.worktree)} pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`]);
  });

  it("ends the turn of the base the store named once the read takes the base GitHub names, so a press into the stored base does not wait for that read's merge", async () => {
    // The first pull request is stored into release/old and GitHub names release/x, and its merge is held. The second merges into release/old on GitHub, and its check runs, so the watch owes it no merge and the person presses Merge on it.
    const w = await watching((gh) => {
      gh.set("merge-held");
      gh.set("base-2", "release/old");
      gh.set("running-2");
    }, { 1: "release/old" });
    await w.c.until(() => (w.callsIn(w.first).some((call) => call.startsWith("pr merge")) ? true : undefined));
    // The press reads which check runs the suite at release/old too, a base the store does not name, so the clone holds a copy of that branch.
    git(w.second.worktree, "update-ref", "refs/remotes/origin/release/old", "main");
    // The press into release/old merges while the watch's merge into release/x is still held.
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.second.id })).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.second.id });
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([`${basename(w.first.worktree)} pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`, `${basename(w.second.worktree)} pr merge ${urlOf(2)} --squash --match-head-commit ${head(w.second.worktree)}`]);
    w.gh.set("merge-released");
  });

  it("asks a person's press of Merge and the watch's merge into one base one after the other: the press merges with the base's method, and the watch reads the base's tip after the press's merge ended (A1, A10)", async () => {
    const run = (status: string, conclusion: string | null) => JSON.stringify({ total_count: 1, workflow_runs: [{ id: 9, workflow_id: 3, event: "pull_request", name: "check", status, conclusion, run_started_at: "2026-12-16T10:00:00Z" }] });
    // The watch holds both merges on a run of the head until the press has taken its turn, and the press's merge is held.
    const w = await watching((gh) => {
      gh.set("runs", run("in_progress", null));
      gh.set("merge-held");
    });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held?.startsWith("The workflow check") === true ? true : undefined));
    const answer = w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.callsIn(w.first).some((call) => call.startsWith("pr merge")) ? true : undefined));
    w.gh.set("runs", run("completed", "success"));
    const from = w.gh.calls().length;
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.gh.calls().slice(from).includes(`${basename(w.second.worktree)} ${REPO_VIEW}`) ? true : undefined));
    // A wait that measures time on purpose: the watch's reads wait for the press's turn, so neither reads the base's tip in this time.
    await pause(500, "the watch's reads wait for the press's turn");
    expect(w.gh.calls().slice(from).filter((call) => call.includes("/compare/"))).toEqual([]);
    w.gh.set("merge-released");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.first.id, under: "cleared" });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === lacks(1) ? true : undefined));
    const calls = w.gh.calls();
    expect(calls.lastIndexOf(`${basename(w.second.worktree)} ${comparePath(head(w.second.worktree))}`)).toBeGreaterThan(calls.indexOf("merged 1"));
    expect(calls.filter((call) => call.includes(" pr merge "))).toEqual([`${basename(w.first.worktree)} pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)}`]);
  });
});

describe("the hold of a release that closes, on the merges a person gave Owlery into its branch (#1739)", () => {
  /** An open release on `release/x` that holds the merges into it, as the read that began its settle left it. */
  const holding = heldRelease({ state: "open", close: closeOf({ pullRequest: null, holdsSince: NOW }) });
  /** Each hold the lists the client got gave the pull request of the work item, in their order. */
  const saidOf = (w: Awaited<ReturnType<typeof watching>>, workItemId: number): string[] => w.c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems.flatMap(({ id, pullRequest }) => (id === workItemId && pullRequest?.held ? [pullRequest.held] : [])) : []));

  it("holds each merge with the release's sentence and version, asks GitHub for no review, rule, run or comparison of it, and keeps the hold though the read of the close fails; a press of Merge goes through, and a merge on GitHub is recorded, each with no hold left (A1, A3, A7)", async () => {
    const w = await watching(undefined, {}, holding);
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.held === HELD && w.c.workItem(id)?.pullRequest?.releaseHold === "0.8.0" ? true : undefined));
    const failed = await w.c.until(() => (latestRelease(w.c.messages)?.close?.says?.includes("exited with code 97") === true ? latestRelease(w.c.messages) : undefined));
    expect(failed).toMatchObject({ state: "open", close: { holdsSince: NOW } });
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.message("done", (m) => m.requestId === 7);
    expect(w.c.workItem(w.first.id)?.pullRequest).toMatchObject({ state: "open", held: HELD, releaseHold: "0.8.0" });
    expect(w.gh.calls().filter((call) => call.includes(" pr merge ") || call.includes("/compare/") || call.includes("/rules/") || call.includes("/actions/runs") || call.includes("query MergeReviews("))).toEqual([]);
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    w.gh.set("merged-2");
    w.c.send({ type: "readLists", requestId: 8 });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect([w.first, w.second].map(({ id }) => w.c.workItem(id)?.pullRequest).map((pull) => [pull?.held, pull?.releaseHold])).toEqual([[undefined, undefined], [undefined, undefined]]);
    expect(w.gh.calls().filter((call) => call.startsWith("merged "))).toEqual(["merged 1"]);
  });

  it("stores the pull request merged with no hold where the press's read after the merge fails, though the watch stored the release's hold while the merge was asked (H3)", async () => {
    const w = await watching((gh) => gh.set("merge-held"), {}, holding);
    const held = () => w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.releaseHold === "0.8.0" ? true : undefined));
    await held();
    const answer = w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.callsIn(w.first).some((call) => call.startsWith("pr merge")) ? true : undefined));
    expect(w.c.workItem(w.first.id)?.pullRequest?.releaseHold).toBeUndefined();
    w.c.send({ type: "readLists", requestId: 7 });
    await held();
    w.gh.set("view-fails-1");
    w.gh.set("merge-released");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, workItemId: w.first.id });
    const merged = await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? w.c.workItem(w.first.id)?.pullRequest : undefined));
    expect([merged?.held, merged?.releaseHold]).toEqual([undefined, undefined]);
  });

  it("holds no merge into another branch of the repository than the release's (A15)", async () => {
    const w = await watching((gh) => gh.set("behind", "0"), {}, { ...holding, branch: "release/old" });
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(latestRelease(w.c.messages)).toMatchObject({ branch: "release/old", state: "open", close: { holdsSince: NOW } });
  });

  it("holds no merge where the daemon's options do not turn the close of releases on, since no close would end the hold (A12)", async () => {
    const w = await watching((gh) => gh.set("behind", "0"), {}, holding, false);
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(latestRelease(w.c.messages)?.close?.holdsSince).toBe(NOW);
  });

  it("holds the merge with the release's sentence, and says no hold of the base's tip its head lacks, where the hold is stored while GitHub compares the head with the base, before the read of the base again (A10)", async () => {
    // The hold begins as the case below begins it, at the closed pull request #80 that reads open again.
    const w = await watching(
      (gh) => {
        gh.set("behind", "2");
        gh.set("compare-held");
        gh.set("view-held-80");
      },
      {},
      heldRelease({ close: closeOf({ holdsSince: null, liftedBy: "release" }) }),
    );
    await w.c.until(() => (w.callsIn(w.first).includes(comparePath(head(w.first.worktree))) ? true : undefined));
    expect(latestRelease(w.c.messages)?.close?.holdsSince).toBeNull();
    w.gh.set("view-released-80");
    await w.c.until(() => (typeof latestRelease(w.c.messages)?.close?.holdsSince === "number" ? true : undefined));
    w.gh.set("compare-released");
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === HELD ? true : undefined));
    expect(w.c.workItem(w.first.id)?.pullRequest?.releaseHold).toBe("0.8.0");
    // A later read holds the pull request on the release before it compares anything, so what this read said is read in each of the lists the daemon sent.
    expect([...new Set(saidOf(w, w.first.id))]).toEqual([HELD]);
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
  });

  it("asks no merge where the hold is stored while GitHub answers the read of the base again, the last read before the merge, and gives the next work item of that turn the release's hold and not the base's tip its head lacks (A10)", async () => {
    // The hold of this release was lifted at its closed pull request #80, which reads open again once the case lets that view go, so the hold begins there.
    const w = await watching(
      (gh) => {
        gh.set("behind", "0");
        gh.set("base-again-held");
        gh.set("view-held-80");
      },
      {},
      heldRelease({ close: closeOf({ holdsSince: null, liftedBy: "release" }) }),
    );
    await w.c.until(() => (w.callsIn(w.first).includes(baseAgain(1)) ? true : undefined));
    expect(latestRelease(w.c.messages)?.close?.holdsSince).toBeNull();
    w.gh.set("view-released-80");
    await w.c.until(() => (typeof latestRelease(w.c.messages)?.close?.holdsSince === "number" ? true : undefined));
    // The second work item's turn of the base comes after the first's, so where it waits for that turn, its reads of GitHub find a head that lacks commits, after the hold was stored. Where its pull request is read only after the hold was stored, it is held at once and its head is compared with nothing (#1707).
    w.gh.set("behind", "2");
    w.gh.set("base-again-released");
    for (const { id } of [w.first, w.second]) await w.c.until(() => (w.c.workItem(id)?.pullRequest?.held === HELD ? true : undefined));
    expect([w.first, w.second].map(({ id }) => w.c.workItem(id)?.pullRequest?.releaseHold)).toEqual(["0.8.0", "0.8.0"]);
    // The daemon reads both again at once after this turn, as the client came while GitHub was asked, so the sentence is read in each of the lists it sent.
    expect([...new Set(saidOf(w, w.second.id))]).toEqual([HELD]);
    expect(w.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
  });
});
