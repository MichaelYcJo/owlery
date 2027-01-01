// The window's connection to the daemon: the socket, its hello, and what the
// window does where no daemon answers and once the daemon goes away. What the
// status line says of the daemon is ./view/connection's.
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import { releaseConnectionClosed } from "./release-dialog";
import { connectedBy, held } from "./shared";
import { tell } from "./sidebar";
import { daemonNotice } from "./view/connection";

/** Finds or starts the daemon through the main process, connects to it, and hands `onMessage` each message it sends. */
export async function connect(onMessage: (message: ServerMessage) => void): Promise<void> {
  const answer = await window.owlery.daemon();
  if ("error" in answer) {
    // No daemon to reach: the status line says why, and stays until the person starts the app again.
    tell(answer.error);
    return;
  }
  const { url, token } = answer;
  // Said in the status line from the socket's opening on, in place of the daemon's state, until a restart replaces the daemon and the window loads again.
  held.daemonNotice = daemonNotice(answer.otherBuild);
  const ws = new WebSocket(url);
  connectedBy(ws);
  ws.addEventListener("open", () => {
    tell("");
    ws.send(JSON.stringify({ type: "hello", token } satisfies ClientMessage));
  });
  ws.addEventListener("message", (event) => onMessage(JSON.parse(String(event.data)) as ServerMessage));
  ws.addEventListener("close", () => {
    // The daemon went away: reload, which finds or starts it again and opens as any load does.
    tell("Reconnecting to the daemon…");
    // The daemon stops the session of an ask whose connection closed and answers it nowhere, so the dialog "Open a release" says the proposal did not arrive.
    releaseConnectionClosed();
    setTimeout(() => window.location.reload(), 1000);
  });
}
