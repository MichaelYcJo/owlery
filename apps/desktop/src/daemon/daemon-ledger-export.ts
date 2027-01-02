// The ledger's export, one subject of the daemon: the answer to a client's
// `exportLedger`, the document of a repository's ledger that a person copies
// out of the app (#76, H2). It reads the repository's entries in one reading
// of the ledger's file, reads the records of each work item it lists among
// them at its branch's head, as the window's sheet reads them
// (`inspection-sheet-records.ts#backRecords`), and hands both to
// `ledger-export.ts`, which writes the document. It writes no file, keeps
// nothing, and sends the document to the client that asked alone. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`LedgerExportUses`).
import { existsSync } from "node:fs";
import { relative } from "node:path";
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import { recordsHead } from "./daemon-reads";
import { fileAt } from "./commit-reads";
import { RECORD_FILE, workItemDirectory } from "./decision-record";
import { readDecisionRecord } from "./decision-record-text";
import { backRecords, withheldAt } from "./inspection-sheet-records";
import type { Ledger } from "./ledger";
import { NOT_READ, type SectionRecords, ledgerDocument, ledgerSections, outsideAny } from "./ledger-export";
import type { Held, RepositoryStore } from "./repositories";
import { backTold } from "./withheld-findings";

/** The state of the daemon the export reads that other subjects share, and the acts of other subjects it calls, each by name. */
export interface LedgerExportUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "repository">;
  /** The cost ledger, read once for each export, once the entries on their way there stand. */
  ledger: Pick<Ledger, "readRepository" | "settled">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
}

/**
 * What was read of a listed work item's records for its section, or null
 * where the daemon closed before the read of its records started. A
 * worktree whose folder is gone is told apart from one that holds no
 * directory of the work item. Its directory is the one `decision-record.ts#workItemDirectory` finds for its
 * branch in its worktree, and its records are read at the head the window's
 * sheet reads them at (`daemon-reads.ts#recordsHead`). Each cause that keeps
 * them from being read gives its sentence, and the log says what git said.
 * The document is written to be published, so the records come without the
 * words on a finding that was put off while it `exposes` something
 * (`withheld-findings.ts#backTold`).
 */
async function sectionRecords(held: Held, isClosed: () => boolean): Promise<SectionRecords | null> {
  const { item } = held;
  // An archive that removes the folder leaves the work item listed at the folder's path, and so does a removal outside Owlery. A link to nothing reads as gone too.
  if (!existsSync(item.worktree)) return { read: false, why: NOT_READ.noWorktree };
  const directory = workItemDirectory(item.worktree, item.branch);
  if (directory === null) return { read: false, why: NOT_READ.noDirectory };
  let head: string;
  try {
    head = await recordsHead(held);
  } catch (error) {
    console.error(`the head of work item ${String(item.id)} was not read for the ledger's export: ${error instanceof Error ? error.message : String(error)}`);
    return { read: false, why: NOT_READ.noHead };
  }
  if (isClosed()) return null;
  try {
    const place = relative(item.worktree, directory).split("\\").join("/");
    const { decisions } = readDecisionRecord((await fileAt(item.worktree, head, `${place}/${RECORD_FILE}`)) ?? "");
    const records = backTold(await backRecords(item.worktree, directory, head, null), await withheldAt(item.worktree, head, place, decisions));
    return { read: true, directory: place, commit: head, records };
  } catch (error) {
    console.error(`the records of work item ${String(item.id)} were not read for the ledger's export: ${error instanceof Error ? error.message : String(error)}`);
    return { read: false, why: NOT_READ.refused };
  }
}

export class LedgerExportSubject {
  // The exports under way, which the daemon's close waits for, so it leaves no git of theirs at work.
  private readonly exporting = new Set<Promise<void>>();
  private readonly store: LedgerExportUses["store"];
  private readonly ledger: LedgerExportUses["ledger"];
  private readonly isClosed: LedgerExportUses["isClosed"];
  private readonly send: LedgerExportUses["send"];

  constructor(uses: LedgerExportUses) {
    this.store = uses.store;
    this.ledger = uses.ledger;
    this.isClosed = uses.isClosed;
    this.send = uses.send;
  }

  /**
   * Answers a client's `exportLedger` with the document of the repository's
   * ledger, or with an `error` whose sentence says why there is none. A
   * request that arrives after the daemon's close reads nothing, a work
   * item's read that would start after it starts no git, and no answer is
   * sent after it.
   */
  exportLedger(socket: WebSocket, message: Extract<ClientMessage, { type: "exportLedger" }>): void {
    if (this.isClosed()) return;
    const answered = (async () => {
      try {
        const document = await this.document(message.repoId);
        if (document !== null && !this.isClosed()) this.send(socket, { type: "ledgerExport", requestId: message.requestId, repoId: message.repoId, ...document });
      } catch (error) {
        if (!this.isClosed()) this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    })();
    this.exporting.add(answered);
    void answered.finally(() => this.exporting.delete(answered));
  }

  /** The document of the repository's ledger, from one reading of the ledger's file, or null where the daemon closed before it was written. It throws the sentence of a repository the store does not keep and of one no entry names. */
  private async document(repoId: number): Promise<{ markdown: string; workItems: number } | null> {
    const repository = this.store.repository(repoId);
    if (repository === undefined) throw new Error(`Owlery keeps no repository under the id ${String(repoId)}, so it has no ledger to copy.`);
    await this.ledger.settled();
    const { entries, unread } = this.ledger.readRepository(repository.folder);
    if (entries.length === 0) throw new Error("The ledger holds no stage of this repository yet, so there is nothing to copy.");
    const listed = new Map(repository.workItems.map((item) => [item.id, item]));
    const sections: { entries: typeof entries; records: SectionRecords }[] = [];
    for (const section of ledgerSections(entries, new Map([...listed].map(([id, item]) => [id, item.createdAt])))) {
      if (this.isClosed()) return null;
      const item = section.listed ? listed.get(section.workItemId) : undefined;
      // The entries of the sessions of no work item have no records to read, and no work item that Owlery stopped listing.
      const records = item === undefined ? { read: false as const, why: outsideAny(section.entries) ? NOT_READ.outside : NOT_READ.unlisted } : await sectionRecords({ repository, item }, this.isClosed);
      if (records === null) return null;
      sections.push({ entries: section.entries, records });
    }
    return ledgerDocument(sections, unread);
  }

  /** The end of every export under way, which the daemon's close waits for. */
  close(): Promise<void> {
    return Promise.all([...this.exporting]).then(() => undefined);
  }
}
