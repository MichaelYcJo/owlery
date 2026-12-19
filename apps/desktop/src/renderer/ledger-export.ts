// The press of "Copy ledger as Markdown" on a repository's menu (#76): it
// asks the daemon for the repository's ledger as one Markdown document
// (`exportLedger`, `../daemon/daemon-ledger-export.ts`), puts the answer's
// document on the clipboard through the main process, and has the status
// line say what was copied, or why nothing was. Nothing but this press asks
// for the document. What the status line says is ./view/ledger-export's.
import type { ServerMessage } from "../shared/protocol";
import { request, send } from "./shared";
import { tell } from "./sidebar";
import { ledgerCopiedSays, ledgerReadingSays, ledgerRefusedSays } from "./view/ledger-export";

// The presses the daemon has not answered yet: the name of each one's repository as the press read it, by the press's request.
const pressed = new Map<number, string>();

/** Asks the daemon for the ledger of the repository `repositoryId`, whose name is `name`, and says in the status line that it reads. */
export function copyLedger(repositoryId: number, name: string): void {
  const requestId = request();
  pressed.set(requestId, name);
  tell(ledgerReadingSays(name));
  send({ type: "exportLedger", requestId, repoId: repositoryId });
}

/** Takes the daemon's document: where it answers a press, puts the document on the clipboard, and once it stands there, says so in the status line. An answer to no press of this window is let go. */
export function takeLedgerExport(message: Extract<ServerMessage, { type: "ledgerExport" }>): void {
  const name = pressed.get(message.requestId);
  if (name === undefined) return;
  pressed.delete(message.requestId);
  void window.owlery.copyText(message.markdown).then(() => tell(ledgerCopiedSays(name, message.workItems)));
}

/** Takes the daemon's refusal of a request, and answers whether it refused a press of the entry, whose sentence the status line then says. The clipboard is not written. */
export function takeLedgerExportRefusal(refusal: Extract<ServerMessage, { type: "error" }>): boolean {
  if (!pressed.delete(refusal.requestId)) return false;
  tell(ledgerRefusedSays(refusal));
  return true;
}
