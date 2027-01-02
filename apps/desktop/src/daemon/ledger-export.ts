// The ledger's export: one Markdown document of a repository's ledger, which
// a person copies out of the app to publish (#76, H1). One section stands for
// each work item an entry of the repository names, and one for the entries of
// the sessions the daemon began for the repository and no work item, in the
// order of each one's first entry, and each section reads whole alone, so a
// place may take any of them apart. A section is composed by the function that composes the
// inspection sheet (`../shared/inspection-sheet#composeBack`) and written as
// the pull request's body writes it (`github.ts#backBlocks`), so the window,
// the body and the document show one sum. A role's words are quieted there as
// in the body, since a person publishes the document and a reference or a
// mention in it would act where GitHub draws it. The document names a work
// item by its branch and its directory, and holds no folder of the machine,
// no session's id, no account's name and no title from the app, since the
// body's writing of the sheet holds none of them either.
//
// It reads no file, no git and no clock: the daemon hands it one reading of
// the ledger's file and what it read of each work item's records
// (`daemon-ledger-export.ts`).
import type { BackRecords } from "../shared/protocol-back-records";
import type { LedgerEntry } from "../shared/protocol-ledger";
import { NO_WORK_ITEM } from "../shared/protocol-sessions";
import { composeBack } from "../shared/inspection-sheet";
import { backBlocks } from "./github";

/** One section of the document before its records are read: the work item's number, whether the daemon lists it, and its entries in the ledger's order. */
export interface LedgerSection {
  workItemId: number;
  listed: boolean;
  entries: LedgerEntry[];
}

/** What was read of a section's records: the work item's directory from the repository's top with the commit they were read at and what they say, as a public text gives it (`withheld-findings.ts#backTold`), or the sentence that says why they were not read. */
export type SectionRecords = { read: true; directory: string; commit: string; records: BackRecords } | { read: false; why: string };

/** Why a section's records were not read, one sentence for each cause the daemon tells apart. */
export const NOT_READ = {
  unlisted: "Owlery no longer lists this work item, so its records were not read.",
  noWorktree: "Its worktree is gone, so its records were not read.",
  noDirectory: "Its worktree holds no directory of its own, so its records were not read.",
  noHead: "Owlery could not read the head of its branch, so its records were not read.",
  refused: "git did not read its records, so they were not read.",
  outside: "Owlery asked these judgments for the repository outside any work item, so no work item's records stand beside them.",
} as const;

/** The paragraph under the document's title, which says what each section holds. */
const OPENING =
  "Each section below is one work item of this repository that Owlery's ledger holds a stage of, headed by its branch, or the judgments Owlery asked for the repository outside any work item, headed Outside any work item, in the order its first stage ended. It sets the findings of each review round that the work item's committed records hold beside one table of the stages Owlery's daemon ran for it, with what each cost, and it reads whole without the others.";

/**
 * The document's sections, in the order of each one's first entry. A work
 * item the daemon lists, by its `createdAt` in `listed`, takes the entries of
 * its number from its creation on, as the window's sheet reads them; an entry
 * of its number that started before its creation, and every entry of a number
 * the daemon does not list, stand in a section of a work item the daemon no
 * longer lists, one for each number. The entries of `NO_WORK_ITEM`, which no
 * work item carries, stand in one such section of their own, which
 * `outsideAny` tells apart.
 */
export function ledgerSections(entries: readonly LedgerEntry[], listed: ReadonlyMap<number, number>): LedgerSection[] {
  const sections = new Map<string, LedgerSection>();
  for (const entry of entries) {
    const createdAt = listed.get(entry.workItemId);
    const own = createdAt !== undefined && entry.startedAt >= createdAt;
    const key = `${own ? "listed" : "unlisted"} ${String(entry.workItemId)}`;
    const section = sections.get(key) ?? { workItemId: entry.workItemId, listed: own, entries: [] };
    section.entries.push(entry);
    sections.set(key, section);
  }
  return [...sections.values()];
}

/** Whether a section's entries are those of the sessions the daemon began for the repository and no work item, which all carry `NO_WORK_ITEM`. */
export function outsideAny(entries: readonly LedgerEntry[]): boolean {
  return entries[0]?.workItemId === NO_WORK_ITEM;
}

/** The records of a section that holds no record: no round, no verdict and no stage the records name. */
const NO_RECORDS: BackRecords = { head: "", record: null, lapsedBy: null, rounds: [], refusals: [], unreadRefusals: 0, left: [] };

/**
 * One section's text: its heading, the line that says where its records were
 * read or why they were not, and the back's blocks as the body writes them.
 * Where the records were not read, the back holds no head and no round's
 * part, which would say what records it did not read, and each round's
 * stages stand in the table where the body stands them, between the stages
 * before the rounds and those after them.
 */
function sectionText(entries: readonly LedgerEntry[], records: SectionRecords): string {
  const branch = entries.findLast((entry) => entry.branch !== null)?.branch ?? null;
  const heading = outsideAny(entries) ? "## Outside any work item" : branch === null ? "## Work item with no branch" : `## \`${branch}\``;
  if (!records.read) {
    const back = composeBack(NO_RECORDS, entries, 0);
    return [heading, records.why, ...backBlocks({ ...back, head: [], before: [...back.before, ...back.rounds.flatMap(({ stages }) => stages)], rounds: [] }, "")].join("\n\n");
  }
  const where = `Its records were read in \`${records.directory}\` at \`${records.commit.slice(0, 7)}\`.`;
  return [heading, where, ...backBlocks(composeBack(records.records, entries, 0), records.directory)].join("\n\n");
}

/**
 * The document of H1: the title, the paragraph, the count of the ledger's
 * lines not read where there are any, and one section for each item of
 * `sections` with what was read of its records, in the order given, one empty
 * line between two blocks and one line break at its end; with the count of
 * its sections of a work item, which leaves out the section of the sessions
 * of no work item (`outsideAny`).
 */
export function ledgerDocument(sections: readonly { entries: readonly LedgerEntry[]; records: SectionRecords }[], unread: number): { markdown: string; workItems: number } {
  const count = unread === 0 ? [] : [`${String(unread)} ${unread === 1 ? "line" : "lines"} of the ledger ${unread === 1 ? "was" : "were"} not read.`];
  const blocks = ["# Ledger", OPENING, ...count, ...sections.map(({ entries, records }) => sectionText(entries, records))];
  return { markdown: `${blocks.join("\n\n")}\n`, workItems: sections.filter(({ entries }) => !outsideAny(entries)).length };
}
