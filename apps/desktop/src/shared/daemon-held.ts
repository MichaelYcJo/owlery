// What a person is told of an end of the daemon that the daemon did not hear,
// where no dialog that asked for it stands open: the window says it at its own
// press (src/renderer/removal.ts), and the main process to a page that was
// loaded while a complete quit waited (src/main/daemon-look.ts).
import type { DaemonEnd } from "./ipc";

/** The process, what did not come of the press, and the entry that offers the end by force. */
export function silentBehindDialog(chosen: DaemonEnd, pid: number): string {
  const [not, entry] = chosen === "restart" ? ["restart it", "Restart Daemon…"] : ["quit", "Quit Owlery Completely…"];
  return `Owlery's background process, process ${String(pid)}, does not answer, so Owlery did not ${not}. Choose "${entry}" again to end the process.`;
}
