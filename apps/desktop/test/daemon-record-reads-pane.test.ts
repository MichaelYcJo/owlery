// layer: pty
// A decision made without asking, written while the work items' panes run
// (`src/daemon/daemon-record.ts`): the panes and the other work item's
// headless session stay as they were. The case starts a shell pane for each
// work item and reads that the lists keep them, so it needs this layer; the
// other reads and writes of a work item's record stand in
// `daemon-record-reads.test.ts`. The daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { client, listsRead, PROOFER, withWorkItems, withDirectory, recordIn, itemOf } from "./daemon-run";

describe("the decisions made without asking", () => {
  const DEFAULT = { kind: "default", says: "Start from main.", grounds: "frame/questions.md Q1 states main as its default." } as const;
  const ROUTE = { kind: "route", says: "Build it with no framer.", grounds: "The issue names one file, apps/desktop/src/renderer/view.ts." } as const;
  /** A decision as the daemon sends one that stands as made. */
  const made = (id: number, decision: { kind: string; says: string; grounds: string }, since: number, by: string | null = null) => ({ id, ...decision, by, state: "decided", reversal: null, landed: null, since });

  it("writes a decision into the record of one work item and tells every client: that work item holds it with the id 1, the texts given and the daemon's time, the other holds none, no session changes, and the other's headless session finishes; a second decision takes the id 2", async () => {
    // The session of the other work item stays at work until the case has read what the decision sent.
    let goesOn = (): void => {};
    const read = new Promise<void>((resolve) => (goesOn = resolve));
    // The daemon's own read of git stays away, since its lists would carry the decision too.
    const { d, url, c, workItems, sessions } = await withWorkItems(["Decided for", "Goes on"], { now: () => 1234, commitPollMs: 60_000, roleAdapter: fakeAdapter({ work: () => read }) });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    withDirectory(b);
    const other = await client(url);
    await other.message("ready");
    // What the daemon's read of git at this client's hello sends has come, so the lists after the messages are cleared are the decision's.
    await listsRead(other);
    const headless = await d.startRoleSession(b.id, "Still there?", PROOFER);
    await c.message("headless", (m) => m.headless.id === headless.id);
    c.messages.length = 0;
    other.messages.length = 0;
    const decision = d.decided(a.id, DEFAULT);
    // It returned at once, while the session it left alone works.
    expect(decision).toEqual(made(1, DEFAULT, 1234));
    expect(recordIn(directory)).toMatchObject({ decisions: [{ id: 1, kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds, by: null, state: { is: "decided" } }], questions: [], refusals: [], notices: [] });
    for (const told of [c, other]) {
      const inbox = await told.message("inbox");
      // The headless session of `b` works, so a hand act there is held, which the lists sent before it started did not say.
      expect(inbox.workItems).toEqual([{ ...a, decisions: [decision] }, { ...b, handHeld: "A session of the work item, or an agent it started, is working." }]);
      expect(inbox.sessions).toEqual(sessions);
      // Nothing but the lists is sent for it, and no headless session was told as changed by it.
      expect(told.messages.filter((m) => m.type !== "headless").map((m) => m.type)).toEqual(["inbox"]);
    }
    goesOn();
    expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state !== "working")).headless).toMatchObject({ workItemId: b.id, state: "finished", stopped: null });
    expect(d.decided(a.id, { ...ROUTE, by: "orchestrator" })).toEqual(made(2, ROUTE, 1234, "orchestrator"));
    const later = await (await client(url)).message("ready");
    expect([itemOf(later, a.id)?.decisions, itemOf(later, b.id)?.decisions, later.sessions]).toEqual([[decision, made(2, ROUTE, 1234, "orchestrator")], [], sessions]);
    expect(recordIn(directory)?.decisions.map(({ id, by }) => [id, by])).toEqual([[1, null], [2, "orchestrator"]]);
  });
});
