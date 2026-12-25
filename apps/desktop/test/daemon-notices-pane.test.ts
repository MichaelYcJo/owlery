// layer: pty
// A pane whose agent begins to wait for the person while no window is
// connected, as a running daemon tells it (`src/daemon/daemon-notices.ts`,
// #1266 N2). The pane's process is a shell that prints nothing, and its
// agent's events are the case's.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { cleanups, client, daemonWithWorkItem, listsRead, paneWorkWorld, silent } from "./daemon-run";
import { START, stateOf } from "./daemon-inbox-cases";
import { noticeStandIn } from "./notice-stand-in";
import { until } from "./waits";
import { world } from "./worlds";

const paneWork = world(paneWorkWorld);

it("hands on that a pane's agent began to wait while no window was connected, with the pane as what a click opens, and not the turn a window saw end", async () => {
  const folder = mkdtempSync(join(tmpdir(), "owlery-notices-pane-"));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  const program = noticeStandIn(folder);
  const { daemon: d, url } = await daemonWithWorkItem(paneWork, { commandFor: silent, notifier: program.notifier, noticeGatherMs: 0 });
  const c = await client(url);
  await c.message("ready");
  c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
  const { session } = await c.message("started");
  await listsRead(c);
  d.agentEvent(session.id, "UserPromptSubmit", {});
  d.agentEvent(session.id, "Stop", {});
  await c.message("inbox", (m) => stateOf(m, session.id) === "finished");
  const closed = new Promise<void>((resolve) => c.socket.once("close", () => resolve()));
  c.socket.close();
  await closed;
  // The daemon may hear that the connection ended after the client does, and tells nothing of what happens before, so the agent works and waits again until the program ran.
  await until(() => (d.agentEvent(session.id, "UserPromptSubmit", {}), d.agentEvent(session.id, "PermissionRequest", {}), program.runs().length > 0 ? true : undefined), "the program's run");
  expect(program.said()[0]).toEqual([{ title: "Pane work", body: "Needs you" }]);
  expect(program.runs()[0]![0]!.id).toMatch(new RegExp(`:work-item/1/pane/${String(session.id)}$`, "u"));
});
