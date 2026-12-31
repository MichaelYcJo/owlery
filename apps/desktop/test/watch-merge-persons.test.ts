// layer: daemon
// The holds of a merge the person gave Owlery that take more than the values
// of one read (*Scope* items 1 and 3 of #2016; the rows `head`, `several`,
// `body`, `check` and `queue` of H1, S5, S10 and S11), on a daemon over real
// clones: a pull request at another commit than the branch, a second pull
// request of the branch, a body Owlery cannot write into, a check that judges nothing or that GitHub does not list, a workflow
// that waits for an approval, and a merge GitHub took and then let go; and two
// sentences that said something untrue of such a merge, an inspection git
// failed to read and the records of a hotfix that never had one. The stand-in
// for `gh` is `watch-merge-cases.ts`'s, so nothing reaches GitHub. What each
// hold is, from values alone, stands in `pull-request-owed.test.ts`,
// `merge-holds.test.ts` and `merge-queue.test.ts`, what a failed read keeps of
// it in `pull-request-watch.test.ts`, and what is told of it in
// `merge-left.test.ts`.
import { mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PR_FILE } from "../src/daemon/chain/record-names";
import { bodyRefusedSays, severalSays } from "../src/daemon/chain/says";
import { SECTION_CLOSE, SECTION_OPEN } from "../src/daemon/github";
import { approvalSays } from "../src/daemon/head-runs";
import { LET_GO_SAYS, TOOK_SAYS } from "../src/daemon/merge-end";
import { NEXT_READ_SAYS } from "../src/daemon/merge-waits";
import { READS_AGAIN } from "../src/daemon/pull-request-watch";
import { LAST_READ_FAILED } from "../src/shared/merge-left";
import type { PullRequest } from "../src/shared/protocol-github";
import { client } from "./chain-run";
import { commitAll, head, write } from "./chain-work-item";
import { noticeStandIn } from "./notice-stand-in";
import { branchOf, git } from "./repositories";
import { pause, until } from "./waits";
import { QUEUE, checkRun, cleanups, failingGit, urlOf, watching } from "./watch-merge-cases";

type World = Awaited<ReturnType<typeof watching>>;
/** An answer to `readLists` then waits until the reads it asked for have ended, however long a loaded machine takes, and not five seconds at most. */
const WHOLE = { listsWaitMs: 60_000 };

/** The first work item's pull request and state, as the newest lists carry them: what the line and the build that waits read. */
const line = ({ c, first }: Pick<World, "c" | "first">) => {
  const item = c.workItem(first.id)!;
  const { held, personHold, heldForPerson } = item.pullRequest!;
  return { held, personHold, heldForPerson, why: item.state?.why };
};
/** Has the daemon read each pull request again, and gives what the lists hold once that turn ended. */
async function readAgain(w: Pick<World, "c" | "first">, requestId: number): Promise<ReturnType<typeof line>> {
  w.c.send({ type: "readLists", requestId });
  await w.c.message("done", (m) => m.requestId === requestId);
  return line(w);
}
const merged = (w: World) => w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
/** Waits until a read of the first work item's pull request judged its merge. */
const firstRead = (w: World) => w.c.until(() => ([undefined, NEXT_READ_SAYS].includes(w.c.workItem(w.first.id)?.pullRequest?.held ?? undefined) ? undefined : true));
/** The calls of the first work item's merge. */
const merges = (w: World): string[] => w.callsIn(w.first).filter((call) => call.startsWith("pr merge"));
/** The answer of the runs of a head whose one run is of the workflow `inspection`, as it stands. */
const runsOf = (status: string, conclusion: string | null): string => JSON.stringify({ total_count: 1, workflow_runs: [{ id: 1, workflow_id: 1, name: "inspection", event: "pull_request", status, conclusion, run_attempt: 1, created_at: "2026-12-27T10:00:00Z" }] });
/** The first work item's pull request as `gh pr list` gives it, or another of the branch. */
const listed = (w: World, number: number, body = ""): Record<string, unknown> => ({ number, url: urlOf(number), headRefOid: head(w.first.worktree), body, isCrossRepository: false });
/** Commits a closing record of the work item, its report, which leaves its inspection cleared, and gives the commit. */
function recordCommit(w: World, words: string): string {
  const inspection = git(w.first.worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/inspection.md"))!;
  write(w.first.worktree, join(inspection, "..", PR_FILE), `${words}\n`);
  commitAll(w.first.worktree, `docs: ${words}`);
  return head(w.first.worktree);
}

describe("a pull request at another commit than the branch (H1's head, S5)", () => {
  const apart = (from: string, to: string): string => `The pull request's head ${from.slice(0, 7)} is not the branch's head ${to.slice(0, 7)}, so Owlery does not merge it until the two are one commit.`;

  it("waits for nobody while GitHub still names an older commit of the branch than the one Owlery pushed, and is the person's once the branch or the pull request moved past it with nothing at work, until the two are one commit", async () => {
    const w = await watching((gh) => (gh.set("running-1"), gh.set("running-2"), gh.set("behind", "0")), {}, null, true, WHOLE);
    await firstRead(w);
    // The commit Owlery pushed last, as the store names it (`pushed`), and the one before it, which GitHub goes on naming.
    const [sent, old] = git(w.first.worktree, "rev-parse", "HEAD", "HEAD~1").trim().split("\n") as [string, string];
    git(w.first.worktree, "push", "--quiet", "origin", `${sent}:refs/heads/${branchOf(w.first)}`);
    expect(w.c.workItem(w.first.id)?.pullRequest?.pushed).toBe(sent);
    w.gh.set("head-1", old);
    w.gh.unset("running-1");
    for (const requestId of [2, 3]) expect(await readAgain(w, requestId)).toMatchObject({ held: apart(old, sent), personHold: undefined, heldForPerson: undefined });
    // A commit nobody pushed: nothing here pushes it by itself.
    const mine = recordCommit(w, "a second note");
    w.gh.set("head-1", sent);
    expect(await readAgain(w, 4)).toEqual({ held: apart(sent, mine), personHold: "head", heldForPerson: true, why: "merge" });
    // A commit made elsewhere, which the clone does not hold.
    w.gh.set("head-1", "b".repeat(40));
    expect(await readAgain(w, 5)).toEqual({ held: apart("b".repeat(40), mine), personHold: "head", heldForPerson: true, why: "merge" });
    expect(merges(w)).toEqual([]);
    w.gh.unset("head-1");
    w.gh.set("list", JSON.stringify([listed(w, 1)]));
    w.c.send({ type: "readLists", requestId: 6 });
    await merged(w);
  });
});

describe("a second pull request of the branch (H1's several)", () => {
  it("is the person's, through a list that fails, until GitHub lists one again", async () => {
    // A list that failed is asked again only after a rest wait, so the waits between two reads are cut to moments.
    const w = await watching((gh) => (gh.set("running-1"), gh.set("running-2"), gh.set("behind", "0")), {}, null, true, { ...WHOLE, prPollMs: 50, prRestPollMs: 50 });
    await firstRead(w);
    w.gh.set("list", JSON.stringify([listed(w, 1), listed(w, 7)]));
    recordCommit(w, "a note");
    w.gh.unset("running-1");
    const several = { held: severalSays, personHold: "several", heldForPerson: true, why: "merge" };
    expect(await readAgain(w, 1)).toEqual(several);
    w.gh.set("list-fails");
    expect(await readAgain(w, 2)).toEqual(several);
    expect(merges(w)).toEqual([]);
    w.gh.unset("list-fails");
    w.gh.set("list", JSON.stringify([listed(w, 1)]));
    await merged(w);
  });
});

describe("a body whose marker lines the person doubled (H1's body)", () => {
  it("is the person's, with why the body was not written beside it, through a list that fails, until they put the lines right, and the merge then goes on with no press", async () => {
    const w = await watching((gh) => (gh.set("running-1"), gh.set("running-2"), gh.set("behind", "0")), {}, null, true, { ...WHOLE, prPollMs: 50, prRestPollMs: 50 });
    await firstRead(w);
    const section = `${SECTION_OPEN}\nThe inspection.\n${SECTION_CLOSE}\n`;
    w.gh.set("list", JSON.stringify([listed(w, 1, `${section}\n${section}`)]));
    recordCommit(w, "a note");
    w.gh.unset("running-1");
    const refused = { held: bodyRefusedSays, personHold: "body", heldForPerson: true, why: "merge" };
    expect(await readAgain(w, 1)).toEqual(refused);
    const why = () => w.c.workItem(w.first.id)?.pullRequest?.rewriteFailure;
    const doubled = expect.stringContaining(`the body of pull request #1 holds 2 \`${SECTION_OPEN}\` lines, and Owlery replaces one inspection section`) as string;
    expect(why()).toEqual(doubled);
    w.gh.set("list-fails");
    expect(await readAgain(w, 2)).toEqual(refused);
    expect(why()).toEqual(doubled);
    expect(merges(w)).toEqual([]);
    w.gh.unset("list-fails");
    w.gh.set("list", JSON.stringify([listed(w, 1, section)]));
    await merged(w);
  });
});

describe("a check the merge needs that will not judge (H1's check)", () => {
  it("is the person's at the read that finds it judged nothing, and ends at the read that finds it passed", async () => {
    const w = await watching((gh) => (gh.set("checks-1", JSON.stringify([checkRun("inspection", "NEUTRAL")])), gh.set("running-2"), gh.set("behind", "0")), {}, null, true, WHOLE);
    await firstRead(w);
    expect(line(w)).toEqual({ held: "The check inspection on the pull request's head judged nothing, as a draft's or a hotfix branch's result does, so Owlery does not merge it until a run of it judges the work.", personHold: "check", heldForPerson: true, why: "merge" });
    w.gh.unset("checks-1");
    w.c.send({ type: "readLists", requestId: 1 });
    await merged(w);
  });

  it.each([
    ["still runs, which a workflow that waits for an approval may never end", (gh) => gh.set("running-1")],
    ["is not listed, at the first read that finds it so", (gh) => gh.set("checks-1", JSON.stringify([checkRun("lint", "SUCCESS")]))],
  ] as [string, (gh: World["gh"]) => void][])("is the person's where the check inspection %s, and GitHub waits for an approval of its workflow, through a read of the runs that says nothing (S9), until that is given", async (_, sets) => {
    const w = await watching((gh) => (sets(gh), gh.set("runs", runsOf("completed", "action_required")), gh.set("running-2"), gh.set("behind", "0")), {}, null, true, WHOLE);
    await firstRead(w);
    const asks = { held: approvalSays("inspection"), personHold: "check", heldForPerson: true, why: "merge" };
    expect(line(w)).toEqual(asks);
    w.gh.set("runs", "no JSON");
    expect(await readAgain(w, 1)).toEqual(asks);
    // Once approved, the workflow runs, which ends by itself.
    w.gh.set("runs", runsOf("in_progress", null));
    expect(await readAgain(w, 2)).toMatchObject({ personHold: undefined });
    expect(merges(w)).toEqual([]);
    for (const flag of ["runs", "running-1", "checks-1"]) w.gh.unset(flag);
    w.c.send({ type: "readLists", requestId: 3 });
    await merged(w);
  });

  it("is the person's where GitHub does not list it, once a read a rest wait later finds the same with no run left to end, stays so at a daemon that starts again, and ends once GitHub lists it", async () => {
    const REST = 200;
    const w = await watching((gh) => (gh.set("checks-1", JSON.stringify([checkRun("lint", "SUCCESS")])), gh.set("runs", runsOf("in_progress", null)), gh.set("running-2"), gh.set("behind", "0")), {}, null, true, { ...WHOLE, prRestPollMs: REST });
    await firstRead(w);
    const held = "GitHub lists no check inspection that concluded SUCCESS on the pull request's head, so Owlery does not merge it until one does.";
    const waits = { held, personHold: undefined, heldForPerson: true };
    expect(line(w)).toMatchObject(waits);
    await pause(REST, "a rest wait, after which a check GitHub has not listed may wait for the person");
    // A run of the head may list the check yet.
    expect(await readAgain(w, 1)).toMatchObject(waits);
    w.gh.set("runs", runsOf("completed", "success"));
    const persons = { held, personHold: "check", heldForPerson: true, why: "merge" };
    expect(await readAgain(w, 2)).toEqual(persons);
    await w.d.close();
    const again = await client(await w.start({ ...WHOLE, gh: w.gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await again.message("ready");
    const next = { ...w, c: again };
    expect(await readAgain(next, 3)).toEqual(persons);
    expect(merges(w)).toEqual([]);
    w.gh.unset("checks-1");
    again.send({ type: "readLists", requestId: 4 });
    await merged(next);
  });
});

describe("a merge GitHub took (H1's queue, S10, S11)", () => {
  const ALL = { held: TOOK_SAYS, personHold: undefined, heldForPerson: undefined };
  const LET_GO = { held: LET_GO_SAYS, personHold: "queue", heldForPerson: true, why: "merge" };

  it("stays as it was taken while a queue holds it, it is set to merge by itself or the read of the queue fails, and is the person's once GitHub let it go, told once, through a daemon that starts again and a queue that takes it back, with one merge asked in all", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-merge-persons-"));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    const program = noticeStandIn(folder);
    const options = { ...WHOLE, prPollMs: 100, prRestPollMs: 100, noticeGatherMs: 100, noticeApartMs: 0, notifier: program.notifier };
    const w = await watching((gh) => (gh.set("took-1"), gh.set("running-2"), gh.set("behind", "0")), {}, null, true, options);
    await firstRead(w);
    expect(line(w)).toMatchObject(ALL);
    let requestId = 0;
    const reads = (from: Pick<World, "c" | "first">) => readAgain(from, (requestId += 1));
    expect(await reads(w)).toMatchObject(ALL);
    w.gh.set("queue", QUEUE.auto);
    expect(await reads(w)).toMatchObject(ALL);
    w.gh.set("queue-fails");
    w.gh.set("queue", QUEUE.letGo);
    expect(await reads(w)).toMatchObject(ALL);
    // With no window connected, the daemon tells the person.
    const left = new Promise<void>((resolve) => w.c.socket.once("close", () => resolve()));
    w.c.socket.close();
    await left;
    w.gh.unset("queue-fails");
    await until(() => (program.said().flat().length > 0 ? true : undefined), "the notice that the queue let the merge go");
    await w.d.close();
    const c = await client(await w.start({ gh: w.gh.gh, ...options }), cleanups);
    await c.message("ready");
    const next = { ...w, c };
    expect(await reads(next)).toEqual(LET_GO);
    // A read of the queue that fails leaves it the person's, and one that finds it back in the queue does not.
    w.gh.set("queue-fails");
    expect(await reads(next)).toEqual(LET_GO);
    w.gh.unset("queue-fails");
    w.gh.set("queue", QUEUE.holds);
    await c.until(() => (line(next).held === TOOK_SAYS ? true : undefined));
    expect(line(next)).toMatchObject(ALL);
    expect(program.said().flat()).toEqual([{ title: "First work", body: "GitHub's merge queue let the pull request go" }]);
    expect(merges(w)).toHaveLength(1);
  });

  it("is asked no second time where a workflow run of the head began since and stands among the checks the lists hold, by a daemon that starts again either, whether the queue holds it or let it go (#2128 A22)", async () => {
    const w = await watching((gh) => (gh.set("took-1"), gh.set("running-2"), gh.set("behind", "0")), {}, null, true, WHOLE);
    await firstRead(w);
    expect([line(w).held, merges(w).length]).toEqual([TOOK_SAYS, 1]);
    w.gh.set("runs", runsOf("in_progress", null));
    expect(await readAgain(w, 1)).toMatchObject(ALL);
    expect(w.c.workItem(w.first.id)?.pullRequest).toMatchObject({ checks: "pending", listCount: 2 });
    /** Has another daemon start on what the one before stored, and read each pull request once. */
    const restarted = async (d: World["d"]) => {
      await d.close();
      const begun = await w.start({ gh: w.gh.gh, prPollMs: 60_000, prRestPollMs: 60_000, ...WHOLE });
      const next = { ...w, ...begun, c: await client(begun, cleanups) };
      await next.c.message("ready");
      return { next, gives: await readAgain(next, 1) };
    };
    const { next, gives } = await restarted(w.d);
    expect(gives).toMatchObject(ALL);
    w.gh.set("queue", QUEUE.letGo);
    expect(await readAgain(next, 2)).toMatchObject({ ...LET_GO, why: expect.any(String) as string });
    expect((await restarted(next.d)).gives).toMatchObject({ held: LET_GO_SAYS, personHold: "queue" });
    expect(merges(w)).toHaveLength(1);
  });

  it("ends as the person's once they merged the pull request on GitHub, and the line then says that it merged", async () => {
    const w = await watching((gh) => (gh.set("took-1"), gh.set("queue", QUEUE.letGo), gh.set("running-2"), gh.set("behind", "0")), {}, null, true, WHOLE);
    await firstRead(w);
    expect(await readAgain(w, 1)).toEqual(LET_GO);
    w.gh.set("merged-1");
    expect(await readAgain(w, 2)).toEqual({ held: undefined, personHold: undefined, heldForPerson: undefined, why: "merged" });
    expect(w.c.workItem(w.first.id)?.state?.is).toBe("finished");
    expect(merges(w)).toHaveLength(1);
  });

  it("asks again by itself after GitHub let it go only where the head or the checks changed", async () => {
    const w = await watching((gh) => (gh.set("took-1"), gh.set("queue", QUEUE.letGo), gh.set("running-2"), gh.set("behind", "0")), {}, null, true, WHOLE);
    await firstRead(w);
    expect(await readAgain(w, 1)).toEqual(LET_GO);
    expect(await readAgain(w, 2)).toEqual(LET_GO);
    expect(merges(w)).toHaveLength(1);
    w.gh.set("checks-1", JSON.stringify([checkRun("inspection", "SUCCESS"), checkRun("lint", "SUCCESS")]));
    w.gh.unset("took-1");
    w.c.send({ type: "readLists", requestId: 4 });
    await merged(w);
    expect(merges(w)).toHaveLength(2);
  });
});

describe("two sentences that said something untrue of the merge", () => {
  it("says that git failed where it fails at the inspection, and not that none is cleared, keeps the hold that stood, and counts the read as failed", async () => {
    const w = await watching((gh) => (gh.set("draft-1"), gh.set("running-2"), gh.set("behind", "0")), {}, null, true, WHOLE);
    await firstRead(w);
    const draft = "The pull request is a draft, and Owlery merges none until it is marked ready for review.";
    expect(line(w)).toMatchObject({ held: draft, personHold: "draft" });
    // The first read kept what the head holds of the records (`commit-files.ts`). A `.git` file of another time is another worktree to it, so the reads below ask git for the list again, which fails, as does each call that names the inspection.
    utimesSync(join(w.first.worktree, ".git"), 1, 1);
    const end = failingGit(w.made.base, 'case "$*" in "ls-tree -r -t "*|*inspection.md*) fails ;; esac; if [ "$*" = "cat-file --batch" ]; then given=$(cat); case "$given" in *inspection.md*) fails ;; esac; printf \'%s\\n\' "$given" | "$real" "$@"; exit; fi');
    const unread = `Owlery could not read the clone for the merge, so it does not merge the pull request: fatal: the disk is gone. ${READS_AGAIN}`;
    expect(await readAgain(w, 1)).toMatchObject({ held: `${draft}${LAST_READ_FAILED}${unread}`, personHold: "draft" });
    w.gh.unset("draft-1");
    expect(await readAgain(w, 2)).toMatchObject({ held: unread, personHold: undefined, heldForPerson: undefined });
    expect(merges(w)).toEqual([]);
    end();
    w.c.send({ type: "readLists", requestId: 3 });
    await merged(w);
  });

  it("waits for an inspection, and asks for no records to be put right, at a head with no directory of the work item that a hotfix press sent, and asks for them where the pull request was opened otherwise", async () => {
    const w = await watching((gh) => (gh.set("running-1"), gh.set("running-2"), gh.set("behind", "0")), {}, null, true, WHOLE);
    await firstRead(w);
    await w.d.close();
    git(w.first.worktree, "rm", "-r", "--quiet", "agentory/threads");
    git(w.first.worktree, "commit", "--quiet", "--message", "fix: a hotfix with no records");
    const sent = head(w.first.worktree);
    const started = async (hotfixPullRequests: { workItemId: number; branch: string; number: number; url: string; at: number }[]) => {
      const store = JSON.parse(readFileSync(w.file, "utf8")) as { repositories: { hotfixPullRequests?: unknown; workItems: { id: number; pullRequest: PullRequest }[] }[] };
      const repository = store.repositories[0]!;
      const pull = repository.workItems.find(({ id }) => id === w.first.id)!;
      pull.pullRequest = { ...pull.pullRequest, head: sent, pushed: sent };
      writeFileSync(w.file, JSON.stringify({ ...store, repositories: [{ ...repository, hotfixPullRequests }] }), { mode: 0o600 });
      const d = await w.start({ ...WHOLE, gh: w.gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 });
      const c = await client(d, cleanups);
      await c.message("ready");
      const read = await readAgain({ ...w, c }, 1);
      await d.d.close();
      return read;
    };
    expect(await started([{ workItemId: w.first.id, branch: branchOf(w.first), number: 1, url: urlOf(1), at: 1 }])).toMatchObject({ held: "No inspection is cleared at the pull request's head, so Owlery does not merge it until one is.", personHold: undefined, heldForPerson: undefined });
    expect(await started([])).toMatchObject({ held: expect.stringMatching(/holds no directory/u) as string, personHold: "record" });
  });
});
