// layer: daemon
// The path of a work item as a client asks a running daemon for it
// (`readPath`, `src/daemon/daemon-reads.ts`, #724's `frame/design.md` H1):
// the answer, the null of a work item with no records, what is refused, and
// the path of a work item whose worktree's folder is gone. What the path
// holds is `work-path.test.ts`'s and `work-path-reads.test.ts`'s, and a folder
// that goes while the daemon runs is `daemon-gone-reads.test.ts`'s.
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import { commitInspection, roundRecord } from "./chain-roles";
import { client as chainClient, stageWorld, standing } from "./chain-run";
import { write } from "./chain-work-item";
import { cleanups, daemonWithoutBranch, noBranchWorld } from "./daemon-run";
import { gitThat } from "./hanging-hook";
import { shown } from "./path-records";
import { branchOf, git } from "./repositories";
import { pause, until } from "./waits";
import { world } from "./worlds";

/** The world of `daemonWithoutBranch`, built once for this file. */
const noBranch = world(() => noBranchWorld());
/** The work items the cases ask for, built once for this file. */
const TITLES = ["Cleared work", "No directory", "Gone branch"];
const threeWork = world(() => stageWorld("built", TITLES));

describe("the path of a work item", () => {
  const NAME = "1795400731-cleared-work";
  const STEPS = ["Route: Whole Owl Chain", "Review 1: no problem", "Tests: passed", "Inspection: cleared"];
  const steps = (answer: ServerMessage): string[] | null => (answer.type === "path" && answer.path !== null ? shown(answer.path.steps) : null);

  it("answers a `readPath` with the steps the committed records of the head give, with null for a work item with no directory, and with an error for an id it lists no work item under and for a branch whose head it cannot read (S24, S8)", async () => {
    const { made, c, workItems } = await standing(cleanups, TITLES, { world: threeWork, commitPollMs: 60_000 });
    const [a, b, gone] = workItems as [(typeof workItems)[number], (typeof workItems)[number], (typeof workItems)[number]];
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    // A record the worktree alone holds is no step of the path.
    write(a.worktree, `agentory/threads/${NAME}/trail/rounds/round-2.md`, roundRecord("# Review round 2: x", `${a.baseCommit} against main`));
    const answer = await c.asked({ type: "readPath", requestId: 1, workItemId: a.id });
    expect(answer).toMatchObject({ type: "path", requestId: 1, path: { head: git(a.worktree, "rev-parse", "HEAD").trim(), unread: [], unplaced: [] } });
    expect(steps(answer)).toEqual(STEPS);
    // A lane of the board is answered with the same path, in its own turn.
    expect(await c.asked({ type: "readBoardPath", requestId: 11, workItemId: a.id })).toEqual({ ...answer, requestId: 11 });
    expect(await c.asked({ type: "readPath", requestId: 2, workItemId: b.id })).toEqual({ type: "path", requestId: 2, path: null });
    expect(await c.asked({ type: "readPath", requestId: 3, workItemId: 99 })).toEqual({ type: "error", requestId: 3, message: "no work item 99" });
    expect(await c.asked({ type: "readBoardPath", requestId: 12, workItemId: 99 })).toEqual({ type: "error", requestId: 12, message: "no work item 99" });
    git(made.repo, "update-ref", "-d", `refs/heads/${gone.branch}`);
    expect(await c.asked({ type: "readPath", requestId: 4, workItemId: gone.id })).toMatchObject({ type: "error", requestId: 4, message: expect.stringContaining(branchOf(gone)) });
  });

  it("begins the read of no work item that still waits for its turn once the daemon closes, of three a board shows (S34)", async () => {
    const { made, d, c, workItems } = await standing(cleanups, TITLES, { world: threeWork, commitPollMs: 60_000 });
    for (const item of workItems) commitInspection(item.worktree, { workItem: NAME, branch: branchOf(item), base: item.baseCommit });
    // Each read of a path stands at the order of its commits, which the stand-in notes by the head it was asked from. A read whose git was killed is made once more where a folder above the worktree changed meanwhile, so the gits say nothing of how many work items are read.
    const asked = join(made.base, "asked.txt");
    const reads = gitThat(cleanups, made.base, `case "$*" in *"--date-order --reverse"*) echo "$*" >> '${asked}' ;; *) false ;; esac`, "hang");
    const heads = workItems.map(({ worktree }) => git(worktree, "rev-parse", "HEAD").trim());
    const begun = (): number[] => heads.flatMap((head, at) => (existsSync(asked) && readFileSync(asked, "utf8").includes(head) ? [at] : []));
    for (const [at, { id }] of workItems.entries()) c.send({ type: "readBoardPath", requestId: 20 + at, workItemId: id });
    await until(() => reads.hung().length === 2 || undefined, "two reads under way", { read: reads.hung });
    expect(begun()).toEqual([0, 1]);
    const closed = d.close();
    for (const pid of reads.hung()) process.kill(pid, "SIGKILL");
    await closed;
    await pause(500, "a read that began after the close would reach its git in this time");
    expect(begun()).toEqual([0, 1]);
  });

  it("is null for a work item with no branch yet", async () => {
    const { c } = await daemonWithoutBranch(noBranch);
    c.send({ type: "readPath", requestId: 1, workItemId: 1 });
    expect(await c.message("path", (m) => m.requestId === 1)).toEqual({ type: "path", requestId: 1, path: null });
  });

  it("is read in the repository's main checkout while the worktree's folder is gone, and refused in the words that name the branch once that is gone too (S33, S8)", async () => {
    const stood = await standing(cleanups, TITLES, { world: threeWork, commitPollMs: 60_000 });
    const a = stood.workItems[0]!;
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    await stood.d.close();
    rmSync(a.worktree, { recursive: true });
    const c = await chainClient(await stood.start(), cleanups);
    expect(steps(await c.asked({ type: "readPath", requestId: 1, workItemId: a.id }))).toEqual(STEPS);
    git(stood.made.repo, "worktree", "prune");
    git(stood.made.repo, "update-ref", "-d", `refs/heads/${a.branch}`);
    expect(await c.asked({ type: "readPath", requestId: 2, workItemId: a.id })).toMatchObject({ type: "error", message: expect.stringContaining(branchOf(a)) });
  });
});
