// What the status line says of a copy of a repository's ledger (#76), apart
// from the page that says it: while the daemon reads, once the document is
// on the clipboard, and where the daemon refused it. The press and the
// clipboard are ../ledger-export. Like every module of this folder, it
// draws nothing.

/** What the status line says while the daemon reads the ledger of the repository `name`. */
export function ledgerReadingSays(name: string): string {
  return `Reading the ledger of ${name}.`;
}

/** What the status line says once the document is on the clipboard: whose ledger it is, and of how many work items its sections are. */
export function ledgerCopiedSays(name: string, workItems: number): string {
  return `The ledger of ${name} is on the clipboard as Markdown, with ${String(workItems)} work item${workItems === 1 ? "" : "s"}.`;
}

/**
 * What the status line says where the daemon refused the document: the
 * daemon's sentence, or, where the daemon does not know the request
 * (`unknown`), the window's, which names the menu's entry that replaces the
 * daemon; then that the clipboard was not written.
 */
export function ledgerRefusedSays(refusal: { message: string; unknown?: true }): string {
  const said = refusal.unknown === true ? `Owlery's background process is from another build and copies no ledger. Choose "Restart Daemon…" from the menu to replace it.` : refusal.message;
  return `${said} The clipboard holds what it held before.`;
}
