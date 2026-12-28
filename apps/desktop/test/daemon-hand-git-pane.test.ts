// layer: pty
// The person's own git acts refused while a pane of the work item works or
// runs a stage (`src/daemon/daemon-hand-git.ts`): staging, unstaging and the
// commit, with the daemon's sentence for each. Each case starts a pane whose
// agent says it works, which the daemon keeps only while the pane runs, so it
// needs this layer; the acts and refusals with no pane stand in
// `daemon-hand-git.test.ts`, and the sentence of each hold in each act's
// words is `hand-git-act.test.ts`'s. Every daemon runs on the fake adapter,
// on a temporary repository, and no case starts an agent.
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { Daemon } from "../src/daemon/daemon";
import { bareRemote } from "./chain-run";
import { type Client, PROOFER } from "./daemon-run";
import { changed, committed, inIndex, nextRequestId, pushed, withTwoHunks } from "./hand-git-cases";
import { git } from "./repositories";

/** A pane of the work item whose agent says it is working, and its session's id. */
async function workingPane(d: Daemon, c: Client, workItemId: number): Promise<number> {
  const requestId = nextRequestId();
  c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId });
  const { session } = await c.message("started", (m) => m.requestId === requestId);
  d.agentEvent(session.id, "UserPromptSubmit", {});
  return session.id;
}

describe("the index acts while a pane of the work item works", () => {
  it("refuses staging while a live pane of the work item works, while a headless session of it works, while a pane's stage stands and while the worktree's broad gate holds its turn, and unstaging while the pane works, naming which, and changes nothing (scenario 7)", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const { d, c, a, first } = await withTwoHunks({ roleAdapter: fakeAdapter({ work: () => held }) });
    const refusals: string[] = [];
    // Each hold with one act reads that member of what runs as the daemon builds it, and the unstaging under one hold reads the act's words; the sentence of each hold with each act is `hand-git-act.test.ts`'s.
    const refused = async (): Promise<void> => {
      refusals.push(String(await changed(c, a.id, "stage", "two.txt", first)));
    };
    const pane = await workingPane(d, c, a.id);
    await refused();
    refusals.push(String(await changed(c, a.id, "unstage", "two.txt", null)));
    // The session asks the person for a permission in the middle of the round, so it is not working, and its stage stands.
    d.stageTold({ is: "stage", folder: a.worktree, pane, kind: "round", round: 1, model: null });
    d.agentEvent(pane, "PermissionRequest", { tool_name: "Bash" });
    await refused();
    d.stageTold({ is: "stage-ended", folder: a.worktree });
    const gate = await d.turnGiver().ask({ folder: a.worktree, name: "the broad gate", place: "gate", alone: true }).turn;
    await refused();
    gate?.end();
    await d.startRoleSession(a.id, "Quick?", PROOFER);
    await refused();
    release();
    expect(refusals).toEqual([
      "Nothing was staged: a session of the work item, or an agent it started, is working. Stage it once that has ended.",
      "Nothing was unstaged: a session of the work item, or an agent it started, is working. Unstage it once that has ended.",
      "Nothing was staged: a pane of the work item is running a stage of its chain. Stage it once that has ended.",
      "Nothing was staged: the worktree's broad gate is running or waits for its turn. Stage it once that has ended.",
      "Nothing was staged: a session of the work item, or an agent it started, is working. Stage it once that has ended.",
    ]);
    expect(inIndex(a.worktree)).toBe("");
  });
});

describe("the commit and the push while a pane of the work item works", () => {
  it("refuses a commit while a pane of the work item works and while the worktree's broad gate holds its turn, naming which, and pushes under both (rows 4 and 7)", async () => {
    const { d, c, a, made, first } = await withTwoHunks();
    bareRemote(made.base, made.repo);
    expect(await changed(c, a.id, "stage", "two.txt", first)).toMatchObject({ type: "indexChanged" });
    const head = git(a.worktree, "rev-parse", "HEAD").trim();
    const pane = await workingPane(d, c, a.id);
    expect(await committed(c, a.id, "Held")).toBe("Nothing was committed: a session of the work item, or an agent it started, is working. Commit once that has ended.");
    expect(await pushed(c, a.id)).toMatchObject({ type: "pushed", commit: head, upToDate: false });
    d.agentEvent(pane, "Stop", {});
    const gate = await d.turnGiver().ask({ folder: a.worktree, name: "the broad gate", place: "gate", alone: true }).turn;
    expect(await committed(c, a.id, "Held")).toBe("Nothing was committed: the worktree's broad gate is running or waits for its turn. Commit once that has ended.");
    expect(await pushed(c, a.id)).toMatchObject({ type: "pushed", commit: head, upToDate: true });
    gate?.end();
    expect(git(a.worktree, "rev-parse", "HEAD").trim()).toBe(head);
    expect(inIndex(a.worktree)).toContain("+line 2, changed\n");
  });
});
