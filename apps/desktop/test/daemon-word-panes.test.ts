// layer: pty
// The commit of a person's word while a pane of the work item works
// (`src/daemon/daemon-word.ts`): the word waits for the pane's turn to end,
// its interruption or its process's exit. Each case starts a Claude Code
// pane and has its agent say it works, which the daemon keeps only while the
// pane runs, so it needs this layer; the other cases of the commit of a word
// stand in `daemon-word.test.ts`. Every daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { interruptToolCall, sessionLog } from "./interrupted-turn";
import { git } from "./repositories";
import { cleanups, client, watchedGit, PROOFER, silent, withStoredWorkItems, storedWorlds, withDirectory, recordIn, parkedByHand } from "./daemon-run";
import { DEFAULT, WHO, QUICK, RECORD, WORKING, commitsIn, newest, carried, rests, reversal } from "./daemon-word-cases";
import { pause } from "./waits";

/** The work items a case starts from, in a world this file builds once for each list of titles, with no pane: each case starts its own. */
const stored = storedWorlds(["Worked in", "Quiet"], ["Carried"], ["Both"], ["Interrupted", "Quiet"], ["Exited"]);

describe("the commit of a person's word", () => {
  type Client = Awaited<ReturnType<typeof client>>;
  /** A pane of the work item whose agent says it is working, and its session's id. */
  const workingPane = async (d: Daemon, c: Client, requestId: number, workItemId: number): Promise<number> => {
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId });
    const { session } = await c.message("started", (m) => m.requestId === requestId);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    return session.id;
  };

  it("leaves the record written and not committed while a headless session of the work item is working, and while a pane of it is, with `wordOwed` saying so, and commits it within a turn of the pass once the session has stopped working, with no word sent after: a commit of the record alone with the subject and the trailer of the reversal, and `wordOwed` null; the other work item's word is committed meanwhile", async () => {
    // The daemon reads the branches 30 ms apart, so the lists that say no word is owed after each commit come at once and not up to 3 s after it: the case asserts no interval of that read.
    const { d, c, workItems } = await withStoredWorkItems(stored(["Worked in", "Quiet"]), { ...QUICK, roleAdapter: fakeAdapter({ delayMs: 400 }), commitPollMs: 30 });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    withDirectory(b);
    for (const says of ["One.", "Two."]) d.decided(a.id, { ...DEFAULT, says });
    for (const says of ["One.", "Two."]) d.decided(b.id, { ...DEFAULT, says });

    // A headless session works in the first work item, and none in the second.
    await d.startRoleSession(a.id, "Quick?", PROOFER);
    const from = c.messages.length;
    await reversal(c, 2, a.id, 1);
    await carried(c, a.id, WORKING, from);
    await reversal(c, 3, b.id, 1);
    await c.until(() => (commitsIn(b.worktree) === 2 ? true : undefined));
    expect(newest(b.worktree).subject).toBe("chore: record the person's reversal of decision 1");
    expect(commitsIn(a.worktree)).toBe(1);
    await c.message("headless", (m) => m.headless.state === "finished");
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);

    // A pane of the first work item says it is working, and then that its turn has ended, while its process stays.
    const pane = await workingPane(d, c, 4, a.id);
    const later = c.messages.length;
    await reversal(c, 5, a.id, 2);
    await carried(c, a.id, WORKING, later);
    await reversal(c, 6, b.id, 2);
    await c.until(() => (commitsIn(b.worktree) === 3 ? true : undefined));
    expect(commitsIn(a.worktree)).toBe(2);
    d.agentEvent(pane, "Stop", {});
    await c.until(() => (commitsIn(a.worktree) === 3 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 2", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    expect(git(a.worktree, "show", `HEAD:${RECORD}`)).toBe(readFileSync(join(directory, RECORD_FILE), "utf8"));
    await rests(c, a.id, null);
  });

  it("makes no commit of a word left for a working pane where a commit made in the worktree meanwhile carried it: once the pane has stopped working, `wordOwed` is null, no `git add` of a path runs at the turns of the pass, and the branch holds the worktree's commit alone", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["Carried"]), QUICK);
    const a = workItems[0]!;
    withDirectory(a);
    d.decided(a.id, DEFAULT);
    const watched = watchedGit(made.base);
    const pane = await workingPane(d, c, 1, a.id);
    const from = c.messages.length;
    await reversal(c, 2, a.id, 1);
    await carried(c, a.id, WORKING, from);
    // The session's own commit carries the record.
    git(a.worktree, "add", RECORD);
    git(a.worktree, "commit", "--quiet", "-m", "the session's commit");
    // The word's commit adds its paths by name; the snapshot that ends the pane's turn adds the whole worktree to the daemon's own index (`worktree-snapshot.ts`), which commits nothing.
    const addsOfPaths = (): number => watched.noted().filter((line) => line.startsWith("add -- ")).length;
    const adds = addsOfPaths();
    d.agentEvent(pane, "Stop", {});
    await rests(c, a.id, null);
    // A wait that measures time on purpose: each turn of the pass within it would try a word still owed.
    await pause(20 * QUICK.wordPassMs, "twenty turns of the pass");
    expect(addsOfPaths()).toBe(adds);
    expect(git(a.worktree, "log", "--format=%s").trim().split("\n")).toEqual(["the session's commit", "first"]);
  });

  it("names the commit of a reversal and an answer owed together the person's word: a pane works while a decision is reversed and a question is answered, and once its turn has ended one commit carries both", async () => {
    const { d, c, workItems } = await withStoredWorkItems(stored(["Both"]), QUICK);
    const a = workItems[0]!;
    const directory = withDirectory(a);
    d.decided(a.id, DEFAULT);
    await parkedByHand(c, a.id, directory, { by: "inspector", questions: [{ asks: "May the session push?", grounds: "A push needs the person's approval." }] });
    const pane = await workingPane(d, c, 1, a.id);
    await reversal(c, 2, a.id, 1);
    c.send({ type: "answerQuestions", requestId: 3, workItemId: a.id, answers: [{ questionId: 2, answer: "Yes, push." }] });
    await c.message("done", (m) => m.requestId === 3);
    expect(commitsIn(a.worktree)).toBe(1);
    d.agentEvent(pane, "Stop", {});
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's word", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    const committed = readDecisionRecord(git(a.worktree, "show", `HEAD:${RECORD}`));
    expect([committed.decisions[0]?.state.is, committed.questions[0]?.state.is]).toEqual(["reversed", "answered"]);
    expect(recordIn(directory)).toEqual(committed);
  });

  it("commits a word left while the work item's pane worked once the person interrupted the pane's turn, read from its session log, within a turn of the pass and with no word sent after", async () => {
    const { d, c, workItems } = await withStoredWorkItems(stored(["Interrupted", "Quiet"]), QUICK);
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    withDirectory(b);
    d.decided(a.id, DEFAULT);
    d.decided(b.id, DEFAULT);

    // A Claude Code pane of the first work item works.
    const pane = await workingPane(d, c, 1, a.id);
    await reversal(c, 2, a.id, 1);
    await reversal(c, 3, b.id, 1);
    await c.until(() => (commitsIn(b.worktree) === 2 ? true : undefined));
    expect(commitsIn(a.worktree)).toBe(1);

    // The person presses Esc during the pane's Bash call, and the pane's process stays.
    await interruptToolCall(d, pane, sessionLog(cleanups));
    await c.message("inbox", (m) => m.sessions.some((each) => each.id === pane && each.alive && each.state === "waiting"));
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree).subject).toBe("chore: record the person's reversal of decision 1");
    expect(recordIn(directory)).toEqual(readDecisionRecord(git(a.worktree, "show", `HEAD:${RECORD}`)));
  });

  it("commits a word left for a working pane once the pane's process exits while the pane still says it is working, within a turn of the pass: a pane that is not alive holds no word", async () => {
    // A pane of the kind that reports its state ends by itself after a second and a half, and every other pane stays.
    const commandFor = (kind: string) => (kind === "claude" ? { command: "/bin/sh", args: ["-c", "sleep 1.5"], env: {} } : silent());
    const { d, c, workItems } = await withStoredWorkItems(stored(["Exited"]), { ...QUICK, commandFor });
    const a = workItems[0]!;
    withDirectory(a);
    d.decided(a.id, DEFAULT);
    const pane = await workingPane(d, c, 1, a.id);
    const from = c.messages.length;
    await reversal(c, 2, a.id, 1);
    await carried(c, a.id, WORKING, from);
    expect(commitsIn(a.worktree)).toBe(1);
    // The exit leaves the pane's state as its agent last said it, working.
    await c.message("exit", (m) => m.id === pane);
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);
  });
});
