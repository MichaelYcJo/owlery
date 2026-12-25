// The approval of a repository's setup command (#1094) for a case of the built
// app that needs the command to run: a second client of the app's own daemon
// sends it, as the repository's settings do, and waits for the answer. The
// daemon's own cases approve through `daemon-run.ts#approveSetup`.
import { join } from "node:path";
import WebSocket from "ws";
import { readDiscovery } from "../src/daemon/discovery";
import type { ServerMessage } from "../src/shared/protocol";

/** Approves `command` as the setup command of the repository `id` in the daemon of the app whose user data stands in `userData`. */
export async function approveInApp(userData: string, id: number, command: string): Promise<void> {
  const discovery = readDiscovery(join(userData, "run"));
  if (!discovery) throw new Error("the daemon wrote no discovery file");
  const other = new WebSocket(`ws://127.0.0.1:${String(discovery.port)}`);
  try {
    await new Promise<void>((resolve, reject) => {
      other.on("message", (raw) => {
        const message = JSON.parse(String(raw)) as ServerMessage;
        if (message.type === "done") resolve();
        if (message.type === "error") reject(new Error(message.message));
      });
      other.once("close", () => reject(new Error("the daemon closed the connection before it answered")));
      other.once("error", reject);
      other.once("open", () => {
        other.send(JSON.stringify({ type: "hello", token: discovery.token }));
        other.send(JSON.stringify({ type: "setRepository", requestId: 1, id, setupApproved: command }));
      });
    });
  } finally {
    other.close();
  }
}
