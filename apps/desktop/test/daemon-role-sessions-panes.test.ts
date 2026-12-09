// layer: pty
// The ids of role sessions beside a pane of the work item
// (`src/daemon/daemon-role-sessions.ts`): the daemon counts headless sessions
// apart from the panes. The case's work item holds the shell pane its
// creation opens, whose id the headless sessions do not take, so it needs
// this layer; the other cases of a role session stand in
// `daemon-role-sessions.test.ts`. The daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { describe, expect, it } from "vitest";
import { client, PROOFER } from "./daemon-run";
import { withWorkItem } from "./daemon-role-sessions-cases";

describe("headless sessions", () => {
  it("lists no headless session where none was started, and counts them apart from the panes", async () => {
    const { daemon: d, c, url, workItem } = await withWorkItem({}, 1, undefined, "shell");
    // The work item's pane already holds the pane id 1.
    expect((await (await client(url)).message("ready")).headless).toEqual([]);
    expect((await d.startRoleSession(workItem.id, "One", PROOFER)).id).toBe(1);
    expect((await d.startRoleSession(workItem.id, "Two", PROOFER)).id).toBe(2);
    await c.message("headless", (m) => m.headless.id === 2 && m.headless.state === "finished");
    expect((await (await client(url)).message("ready")).headless.map((h) => [h.id, h.prompt, h.state])).toEqual([[1, "One", "finished"], [2, "Two", "finished"]]);
  });
});
