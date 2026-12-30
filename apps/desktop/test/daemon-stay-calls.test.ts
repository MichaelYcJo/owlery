// layer: daemon
// How many calls of `gh` one read of each wait makes that keeps a daemon with
// no client (`src/daemon/stay.ts`, #2049 S21), which
// `measurements/daemon-stay.md` publishes with what they come to in an hour.
// A read here is the daemon's own last read of what it waits for
// (`daemon-clients.ts#ClientsSubject.readsLast`), which reads each pull
// request, release and build as its timed read does. The daemon runs over real
// git with a stand-in for `gh`, and every other read of it stands further off
// than a case lasts.
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PR_POLL_MS, PR_REST_POLL_MS } from "../src/daemon/github";
import type { Daemon } from "../src/daemon/daemon";
import { RELEASE_CLOSE_EVERY_MS } from "../src/daemon/daemon-release-close";
import type { Wait } from "../src/daemon/stay";
import { NO_WRITING, OPEN_ISSUE, PULL_REQUEST_URL } from "./chain-run";
import { write } from "./chain-work-item";
import { issueText } from "./daemon-archive-cases";
import { daemon } from "./daemon-run";
import { viewWith } from "./open-pull-request-world";
import { commitRoot, routing } from "./pr-check-cases";
import { CLOSING, NOW, OWLERY, settling } from "./release-settle-world";
import { git, writeStore } from "./repositories";
import { BODY, standIn } from "./stand-ins";
import { RUNS } from "./stay-merges";
import { until } from "./waits";
import { cleanups, watching } from "./watch-merge-cases";

/** A time between two reads that no case reaches, so the only reads are the ones a case asks for. */
const NO_READ = 600_000;
const APART = { prPollMs: NO_READ, prRestPollMs: NO_READ, releaseCloseMs: NO_READ, idleExitMs: NO_READ };

/** What each call of `gh` asks GitHub for, by the words its arguments hold, the first that fits. */
const ASKS: readonly (readonly [says: string, words: RegExp])[] = [
  ["the pull request", /^pr view \S+ --json number,/u],
  ["the base again", /^pr view \S+ --json baseRefName/u],
  ["the repository", /^repo view/u],
  ["the reviews", /query MergeReviews\(/u],
  ["the comments", /reviewThreads/u],
  ["the issue", /query IssueDone|timelineItems/u],
  ["the rules on the base", /\/rules\/branches\//u],
  ["the workflow runs", /\/actions\/runs\?/u],
  ["the comparison with the base", /\/compare\//u],
  ["the pull requests into the branch", /\/pulls\?/u],
  ["the pull requests from the settle's branch", /^pr list --head/u],
];

/**
 * Puts a stand-in that notes every call before the one at `gh`, which goes on
 * answering them. A `pr view` that names no `updatedAt` is given the one the
 * comments read answers with (`chain-run.ts#NO_WRITING`), as GitHub gives the
 * same one to both while nobody writes on the pull request.
 */
function counted(gh: string): { calls: () => string[]; forget: () => void } {
  const [answers, noted] = [`${gh}-answers`, `${gh}-noted`];
  renameSync(gh, answers);
  try {
    renameSync(`${gh}${BODY}`, `${answers}${BODY}`);
  } catch (error) {
    // A stand-in on another volume than the run's wrapper is written whole, with no text beside it.
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  writeFileSync(noted, "");
  // The arguments stand in one line each call, since a query of GraphQL holds line breaks, and each line is one write, since a merge's reads run at once.
  standIn(gh, [`line=$(printf '%s ' "$@" | tr '\\n' ' '); printf '%s\\n' "$line" >> '${noted}'`, `if [ "$1 $2" = "pr view" ]; then '${answers}' "$@" | sed 's/^{"number"/{"updatedAt":"2026-12-16T09:00:00Z","number"/'; else exec '${answers}' "$@"; fi`].join("\n"));
  return { calls: () => readFileSync(noted, "utf8").split("\n").filter((line) => line !== ""), forget: () => writeFileSync(noted, "") };
}

/** What the daemon asks GitHub at one read of what it waits for, with each wait standing as `waits` says: the first read that asks what the read before it asked, since the first ones also open a release's pull requests and read what was written on one. */
async function oneRead(d: Daemon, gh: ReturnType<typeof counted>, waits: readonly Wait[]): Promise<string[]> {
  const subject = d["parts"].clientsSubject;
  await until(() => (d["clients"].size === 0 ? true : undefined), "the daemon's end of the connection");
  const read = async (): Promise<string[]> => {
    gh.forget();
    await subject["readsLast"]();
    // The comments read, which no read of the watch waits for, runs on after it.
    await d["parts"].pullRequest["comments"].reading;
    return gh.calls().map((call) => ASKS.find(([, words]) => words.test(call))?.[0] ?? call).sort();
  };
  for (let before = await read(); ; ) {
    const asked = await read();
    if (JSON.stringify(asked) === JSON.stringify(before)) {
      expect(subject["waits"]()).toEqual(waits);
      return asked;
    }
    before = asked;
  }
}

/** A daemon on two work items: the first with the pull request #1, whose check `build` is as `checks` says and whose head has the workflow runs `runs` answers, and the second, whose build waits for it where `waits` says, and which rests on nothing otherwise. */
async function followed(checks: "SUCCESS" | null, waits: boolean, runs = '{"total_count":0,"workflow_runs":[]}') {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "owlery-stay-calls-")));
  cleanups.push(() => rmSync(base, { recursive: true, force: true }));
  const [repo, runDir] = [join(base, "repo"), join(base, "run")];
  mkdirSync(runDir);
  git(base, "init", "--quiet", "--initial-branch=main", repo);
  commitRoot(repo);
  const places = [1, 2].map((id) => {
    const [branch, worktree, directory] = [`owlery/${String(id)}`, join(base, String(id)), `agentory/threads/${String(id)}-work`];
    git(repo, "worktree", "add", "--quiet", "-b", branch, worktree, "main");
    write(worktree, `${directory}/routing.md`, routing(`${String(id)}-work`, branch));
    write(worktree, `${directory}/issue.md`, issueText(6 + id));
    if (id === 2) write(worktree, `${directory}/frame/plan.md`, "# Plan\n\n```iadd\nbuild-after: #7\n```\n");
    git(worktree, "add", "--", "agentory");
    git(worktree, "commit", "--quiet", "-m", "docs: the records");
    return { id, title: `Work ${String(id)}`, createdAt: NOW, worktree, baseCommit: git(repo, "rev-parse", "main").trim(), baseBranch: "main", branch, ownsBranch: true };
  });
  writeStore(runDir, repo, places);
  const file = join(runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  const at = git(join(base, "1"), "rev-parse", "HEAD").trim();
  Object.assign(store.repositories[0]!.workItems[0]!, { pullRequest: { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "pending", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false } });
  if (waits) Object.assign(store.repositories[0]!.workItems[1]!, { chain: { state: "rested", says: "The build waits.", stages: [], since: 1, waits: "prerequisites", waitsFor: [] } });
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  const answers = standIn(join(base, "gh"), [`case "$1 $2 $*" in "pr view "*) echo '${viewWith(at, [["build", checks]])}' ;; *reviewThreads*) echo '${NO_WRITING}' ;; "api graphql"*) echo '${OPEN_ISSUE}' ;; *"/actions/runs?"*) echo '${runs}' ;; *) exit 97 ;; esac`].join("\n"));
  const gh = counted(answers);
  const { daemon: d } = await daemon({ runDir, worktreesRoot: join(base, "worktrees"), gh: [answers], now: () => NOW, releaseClose: true, ...APART });
  return { d, gh };
}

/** How many reads an hour holds that stand the time given apart: at most, for a pull request, whose time counts from the end of the read before, and as many for a release's timed reads, which begin that far apart. */
const hourly = (everyMs: number): number => (60 * 60_000) / everyMs;

describe("the calls of gh one read of each wait makes, by which a staying daemon's cost is published (#2049, S21)", () => {
  it("asks for the pull request alone where a check runs", async () => {
    const { d, gh } = await followed(null, false);
    expect(await oneRead(d, gh, [{ is: "checks", workItemId: 1 }])).toEqual(["the pull request"]);
    expect(hourly(PR_POLL_MS)).toBe(120);
  });

  it("asks for the pull request and the runs of its last commit where a workflow run alone goes on, as often as for a check that runs (#2128)", async () => {
    const { d, gh } = await followed("SUCCESS", false, RUNS);
    expect(await oneRead(d, gh, [{ is: "checks", workItemId: 1 }])).toEqual(["the pull request", "the workflow runs"]);
  });

  it("asks for the pull request a build waits for, for the runs of its last commit once its checks passed, and for that one's issue", async () => {
    const { d, gh } = await followed("SUCCESS", true);
    expect(await oneRead(d, gh, [{ is: "build", workItemId: 2 }])).toEqual(["the issue", "the pull request", "the workflow runs"]);
    expect(hourly(PR_REST_POLL_MS)).toBe(12);
  });

  it.each([
    ["a check runs", ["the pull request", "the repository"]],
    ["its checks passed and a workflow run goes on", ["the comparison with the base", "the pull request", "the repository", "the reviews", "the rules on the base", "the workflow runs"]],
  ] as const)("asks for a merge given to Owlery, while %s, no more than what it judges the merge by then", async (while_, asks) => {
    let gh: ReturnType<typeof counted> | undefined;
    const w = await watching(
      (made) => {
        made.set("runs", RUNS);
        // The second pull request reads closed, so the first alone is followed.
        made.set("closed-2");
        if (while_ === "a check runs") made.set("running-1");
        gh = counted(made.gh[0]);
      },
      {},
      null,
      true,
      APART,
    );
    w.c.socket.close();
    const merge = { is: "merge", workItemId: w.first.id } as const;
    // A workflow run that goes on is a check that runs too, so either way the next read comes at the short time (#2128).
    expect(await oneRead(w.d, gh!, [{ is: "checks", workItemId: w.first.id }, merge])).toEqual(asks);
  });

  it.each([
    ["the settle's pull request", ["the pull request", "the pull requests from the settle's branch", "the pull requests into the branch"]],
    ["the release's pull request", ["the pull request", "the pull requests into the branch"]],
  ] as const)("asks for a release Owlery closes, while a check of %s runs", async (of, asks) => {
    const w = await settling({ release: OWLERY });
    const gh = counted(join(w.folder, "gh"));
    w.set("pending-91", "");
    w.set("pending-92", "");
    const run = await w.start(APART);
    if (of === "the release's pull request") w.drop("pending-91");
    run.c.socket.close();
    expect(await oneRead(run.d, gh, [{ is: "release", releaseId: 1 }])).toEqual(asks);
    expect(run.d["parts"].releases.releases.release(1)?.close?.says).toContain(`A check on the head of ${of} #`);
    expect(hourly(RELEASE_CLOSE_EVERY_MS)).toBe(30);
  });
});
