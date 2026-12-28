// layer: logic
// The document of a repository's ledger that a person copies out of the app
// (`src/daemon/ledger-export.ts`, #76 H1): its sections in the order of each
// work item's first entry, each composed by the inspection sheet's
// composition and written as the pull request's body writes it, and what it
// leaves out. Each case hands the functions the entries and what was read of
// the records, and reads what they give. The daemon's reading of the ledger
// and the records, on a repository made with git, stands in
// `daemon-ledger-export.test.ts`.
import { describe, expect, it } from "vitest";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { backSection } from "../src/daemon/github";
import { NOT_READ, type SectionRecords, ledgerDocument, ledgerSections } from "../src/daemon/ledger-export";
import { NO_WORK_ITEM } from "../src/shared/protocol-sessions";
import { BACK, DIRECTORY, ENTRIES, GATE, RECORDS, entry } from "./pull-request-cases";

/** What was read of the records of `pull-request-cases.ts`, at its gate's commit. */
const READ: SectionRecords = { read: true, directory: DIRECTORY, commit: GATE, records: RECORDS };

/** The sections of a document, each from its heading to the block before the next heading, by the lines that open with `## `. */
function sectionsOf(markdown: string): string[] {
  return markdown.split(/\n\n(?=## )/u).slice(1);
}

/** An entry of the work item given, on its branch, with what else a case gives it. */
function of(workItemId: number, branch: string | null, more: Partial<LedgerEntry> = {}): LedgerEntry {
  return { ...entry("round", 1, 4, 0.28), workItemId, branch, ...more };
}

describe("the document of a repository's ledger", () => {
  it("writes a listed work item's section as its branch's heading, the line that names its directory and the commit its records were read at, and then the blocks the pull request's body writes for the same records and entries between its heading and its closing marker, with each round's findings listed (A2)", () => {
    const { markdown, workItems } = ledgerDocument([{ entries: ENTRIES, records: READ }], 0);
    const body = backSection(BACK, DIRECTORY).split("\n");
    // The body's section without its opening marker and heading, the empty line after them, and its closing marker.
    const blocks = body.slice(3, -1).join("\n");
    expect(markdown.endsWith(`\n\n## \`feat\`\n\nIts records were read in \`${DIRECTORY}\` at \`aaaaaaa\`.\n\n${blocks}\n`)).toBe(true);
    expect(blocks).toContain("- 1. The greeting misses its full stop. `feature.txt:1`. must. Fixed in `bbbbbbb`.");
    expect(markdown).not.toContain("Inspection sheet");
    expect(markdown).not.toContain("owlery:back");
    expect(workItems).toBe(1);
  });

  it("quiets what a finding's words name on GitHub, as the body does, since a person publishes the document and nobody it names asked for it (#2063)", () => {
    const [round] = RECORDS.rounds;
    const [finding] = round!.findings;
    const { markdown } = ledgerDocument([{ entries: ENTRIES, records: { ...READ, records: { ...RECORDS, rounds: [{ ...round!, findings: [{ ...finding!, says: "It fixes #12 of @name" }] }] } } }], 0);
    expect(markdown).toContain("It fixes #<b></b>12 of @<b></b>name.");
  });

  it("opens with the title and one paragraph, sets one empty line between two blocks, and ends with one line break", () => {
    const { markdown } = ledgerDocument([{ entries: ENTRIES, records: READ }, { entries: [of(2, "feat/y")], records: { read: false, why: NOT_READ.unlisted } }], 0);
    const blocks = markdown.split("\n\n");
    expect(blocks[0]).toBe("# Ledger");
    expect(blocks[1]).toMatch(/^Each section below is one work item of this repository/u);
    expect(blocks[2]).toBe("## `feat`");
    expect(markdown).not.toMatch(/\n\n\n/u);
    expect(markdown.endsWith(".\n")).toBe(true);
    expect(markdown.endsWith("\n\n")).toBe(false);
  });

  it("holds no folder of the machine, no session's id, no account's name and no path a launch was given, which the entries hold, and names the work item by its branch and its directory (A3)", () => {
    const secret: Partial<LedgerEntry> = { repo: "/Users/person/projects/secret", session: "session-7f3a", account: { id: 2, name: "person@example.com" }, given: { agent: "agents/proofer.md", documents: ["/Users/person/notes.md"] }, model: "sonnet", head: "d".repeat(40) };
    const entries = ENTRIES.map((each) => ({ ...each, ...secret }));
    const { markdown } = ledgerDocument([{ entries, records: READ }, { entries: [of(7, "feat/gone", secret)], records: { read: false, why: NOT_READ.unlisted } }], 0);
    for (const held of ["/Users/person", "session-7f3a", "person@example.com", "agents/proofer.md", "notes.md"]) expect(markdown).not.toContain(held);
    expect(markdown).toContain(`## \`feat\`\n\nIts records were read in \`${DIRECTORY}\``);
    expect(markdown).toContain("## `feat/gone`");
  });

  it("writes a converted cost with the word `converted` and the sentence that says it is no charge, sums it apart from a charged one, and writes neither in a section with no converted cost (A4)", () => {
    const charged = { costUsd: 0.41, converted: false, models: [{ model: "fake", inputTokens: 10, outputTokens: 2, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0.41 }] };
    const mixed = [entry("round", 1, 4, 0.28), entry("fix-pass", 1, 6, null, { usage: charged })];
    const plain = [{ ...entry("round", 1, 3, null, { usage: { ...charged, costUsd: 0.19, models: [] } }), workItemId: 2, branch: "feat/y" }];
    const [first, second] = sectionsOf(ledgerDocument([{ entries: mixed, records: READ }, { entries: plain, records: { read: false, why: NOT_READ.unlisted } }], 0).markdown) as [string, string];
    expect(first).toContain("| $0.28 converted |");
    expect(first).toContain("| $0.41 |");
    expect(first).toContain("The chain's stages cost $0.28 converted and $0.41 charged. A converted cost is the usage priced at API prices, and it is not a charge.");
    expect(second).toContain("The chain's stages cost $0.19 charged.");
    expect(second).not.toContain("converted");
  });

  it("writes the words of a guess in the section that holds one, on the stage's line and in the sums with the sentence that says what a guess is, and none in a section that holds none (S4 of #141)", () => {
    const usage = { costUsd: 0.3, converted: true, guessed: true, models: [] } as const;
    const gone = { read: false, why: NOT_READ.unlisted } as const;
    const [first, second] = sectionsOf(ledgerDocument([{ entries: [of(7, "feat/gone"), of(7, "feat/gone", { usage: { ...usage, models: [] } })], records: gone }, { entries: [of(8, "feat/y")], records: gone }], 0).markdown) as [string, string];
    expect(first).toContain("| $0.30 converted (a guess) |");
    expect(first).toContain("The chain's stages cost $0.58 converted ($0.30 of it a guess). A converted cost is the usage priced at API prices, and it is not a charge. A cost marked as a guess is one the agent had no price for, so the amount is what the agent assumed.");
    expect(second).not.toContain("a guess");
  });

  it("writes, for a work item whose records were not read, the sentence that says why under its heading, then the table of its stages and the sums and no sentence of rounds, and leaves every other section as it is without it (A5)", () => {
    const gone = [of(7, "feat/gone"), of(7, "feat/gone", { chain: { kind: "inspection", round: 1 }, usage: null })];
    const alone = ledgerDocument([{ entries: ENTRIES, records: READ }], 0).markdown;
    for (const why of Object.values(NOT_READ)) {
      const { markdown, workItems } = ledgerDocument([{ entries: ENTRIES, records: READ }, { entries: gone, records: { read: false, why } }], 0);
      const [listed, unread] = sectionsOf(markdown) as [string, string];
      expect(`${listed}\n`).toBe(sectionsOf(alone)[0]);
      expect(unread.split("\n\n").slice(0, 2)).toEqual(["## `feat/gone`", why]);
      expect(unread).toContain("| Round 1 | | | 4 min | 12,300 / 2,100 | 48,000 / 9,200 | $0.28 converted | |");
      expect(unread).toContain("| Inspector | | | 4 min | | | No cost reported | |");
      expect(unread).toContain("The chain's stages cost $0.28 converted. 1 stage reported no cost.");
      expect(unread).not.toMatch(/review round|### Round/u);
      expect(workItems).toBe(2);
    }
  });

  it("reads an entry that lacks a field a later build added as the sheet reads it, and sets a session outside the chain in its sentence and in no row of the table (A6)", () => {
    // An entry as a build before the model, the head, the session, what a launch was given, the windows and the account were entered wrote it.
    const earlier = entry("round", 1, 4, 0.28);
    expect(["model", "head", "session", "given", "windows", "account"].filter((field) => field in earlier)).toEqual([]);
    const outside = { ...entry("round", 1, 1, 0.05), chain: null, stage: null };
    const [section] = sectionsOf(ledgerDocument([{ entries: [earlier, outside], records: { read: false, why: NOT_READ.unlisted } }], 0).markdown) as [string];
    expect(section).toContain("| Round 1 | | | 4 min | 12,300 / 2,100 | 48,000 / 9,200 | $0.28 converted | |");
    expect(section.split("\n").filter((line) => line.startsWith("| ") && !line.startsWith("| Stage "))).toHaveLength(1);
    expect(section).toContain("1 session asked outside the chain cost $0.05 converted.");
  });

  it("heads a section with the branch the newest of its entries that names one names, or says that it has no branch, and gives two work items on one branch a section each (A7)", () => {
    const named = [of(1, "feat/old"), of(1, "feat/new"), of(1, null)];
    const { markdown, workItems } = ledgerDocument(
      [
        { entries: named, records: { read: false, why: NOT_READ.unlisted } },
        { entries: [of(2, null)], records: { read: false, why: NOT_READ.unlisted } },
        { entries: [of(3, "feat/x")], records: { read: false, why: NOT_READ.unlisted } },
        { entries: [of(4, "feat/x")], records: { read: false, why: NOT_READ.unlisted } },
      ],
      0,
    );
    expect(sectionsOf(markdown).map((section) => section.split("\n")[0])).toEqual(["## `feat/new`", "## Work item with no branch", "## `feat/x`", "## `feat/x`"]);
    expect(workItems).toBe(4);
  });

  it("heads the section of the sessions of no work item Outside any work item, under it the sentence that says Owlery asked them for the repository and no sentence that a work item is no longer listed, sets their cost in the sentence of the sessions outside the chain, and counts no work item for it (#1237 A8)", () => {
    const judged = { ...of(NO_WORK_ITEM, null), stage: { role: "orchestrator", stage: "judgment" }, chain: null } as const;
    const { markdown, workItems } = ledgerDocument([{ entries: ENTRIES, records: READ }, { entries: [judged, judged], records: { read: false, why: NOT_READ.outside } }], 0);
    const [, outside] = sectionsOf(markdown) as [string, string];
    expect(outside.split("\n\n").slice(0, 2)).toEqual(["## Outside any work item", NOT_READ.outside]);
    expect(NOT_READ.outside).toBe("Owlery asked these judgments for the repository outside any work item, so no work item's records stand beside them.");
    expect(outside).toContain("2 sessions asked outside the chain cost $0.56 converted.");
    expect(markdown).not.toContain("no longer lists");
    expect(markdown).not.toContain("Work item with no branch");
    expect(markdown.split("\n\n")[1]).toContain("or the judgments Owlery asked for the repository outside any work item, headed Outside any work item, in the order its first stage ended.");
    expect(workItems).toBe(1);
  });

  it("says once, above the first section, how many lines of the ledger were not read, and no section says it (A9)", () => {
    for (const [unread, says] of [
      [3, "3 lines of the ledger were not read."],
      [1, "1 line of the ledger was not read."],
    ] as const) {
      const { markdown } = ledgerDocument([{ entries: ENTRIES, records: READ }, { entries: [of(7, "feat/gone")], records: { read: false, why: NOT_READ.unlisted } }], unread);
      expect(markdown.split("\n\n")[2]).toBe(says);
      expect(markdown.split("of the ledger").length).toBe(2);
    }
    expect(ledgerDocument([{ entries: ENTRIES, records: READ }], 0).markdown).not.toContain("of the ledger");
  });
});

describe("the sections of a repository's entries", () => {
  it("stands the sections in the order of each work item's first entry, gives a listed work item the entries of its number from its creation on, and stands an entry of its number from before its creation, and each number the daemon does not list, in a section of its own (A7)", () => {
    const at = (workItemId: number, startedAt: number): LedgerEntry => of(workItemId, `feat/${String(workItemId)}`, { startedAt });
    const [two, one, early, twoAgain, late, five] = [at(2, 10), at(1, 20), at(3, 30), at(2, 40), at(3, 150), at(5, 160)];
    const sections = ledgerSections([two, one, early, twoAgain, late, five], new Map([[1, 0], [2, 0], [3, 100]]));
    expect(sections).toEqual([
      { workItemId: 2, listed: true, entries: [two, twoAgain] },
      { workItemId: 1, listed: true, entries: [one] },
      { workItemId: 3, listed: false, entries: [early] },
      { workItemId: 3, listed: true, entries: [late] },
      { workItemId: 5, listed: false, entries: [five] },
    ]);
  });

  it("stands every entry of no work item in one section of its own, in the order of its first entry, apart from every work item's (#1237 A8)", () => {
    const at = (workItemId: number, startedAt: number): LedgerEntry => of(workItemId, workItemId === NO_WORK_ITEM ? null : `feat/${String(workItemId)}`, { startedAt });
    const [one, judged, oneAgain, judgedAgain] = [at(1, 10), at(NO_WORK_ITEM, 20), at(1, 30), at(NO_WORK_ITEM, 40)];
    expect(ledgerSections([one, judged, oneAgain, judgedAgain], new Map([[1, 0]]))).toEqual([
      { workItemId: 1, listed: true, entries: [one, oneAgain] },
      { workItemId: NO_WORK_ITEM, listed: false, entries: [judged, judgedAgain] },
    ]);
  });
});
