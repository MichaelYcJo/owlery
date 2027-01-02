// layer: process
// That no text Owlery makes of a work item's records for others to read says a
// word of a finding put off as `exposes` (#2088 S30, `src/daemon/public-records.ts`):
// one work item in which a role or a person tells of the finding in every
// record they write (`put-off-findings.ts#commitToldEverywhere`), and each text
// made of it. That no composer of such a text reads a record past the one place
// that withholds stands in `public-text-composers.test.ts`, and what each single
// record gives in the place of such words in `withheld-findings.test.ts`. No case starts an agent.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { pullRequestBody, withSections } from "../src/daemon/github";
import { ledgerDocument } from "../src/daemon/ledger-export";
import { PublicRecords } from "../src/daemon/public-records";
import { clearedBody } from "../src/daemon/pull-request-send";
import { composeNote } from "../src/daemon/release-note";
import { numberParagraph, renameLine } from "../src/daemon/release-number";
import { settleBody } from "../src/daemon/release-settle";
import { judgedBody } from "../src/daemon/release-settle-judgment";
import { listMarkdown, readSettle } from "../src/daemon/settle";
import { readRemoval } from "../src/daemon/settle-removal";
import { DIRECTORY, cleanups, read } from "./chain-command-cases";
import { commandOn, commandWorld } from "./chain-command-run";
import { clean, givenInspection, givenRound, runSection } from "./chain-roles";
import { head } from "./chain-work-item";
import { PLANTED, commitReversedWeighing, commitToldBlocks, commitToldEverywhere } from "./put-off-findings";
import { git } from "./repositories";
import { world } from "./worlds";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The repository on the command's branch, built once for the file. */
const greetWork = world(() => commandWorld());

/** The words of the finding a text says, which is none for each text that can be public. */
const says = (text: string): string[] => [...new Set(text.match(PLANTED) ?? [])];

describe("a work item whose put-off finding is told of in every record a role or a person writes", () => {
  it("is told of in no text that can be public: a pull request's body, opened and rewritten, with its drawing, the chain command's body, the copied ledger, the list of a release, the body of a settle's pull request with a settler's account, and a release's note, its number's grounds and its milestone (#2088 S30)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const given = givenRound(read((await on.said(["owed"])).prompt));
    await on.said(["round", on.answer("round-1.md", clean(given))]);
    commitToldEverywhere(on.repo, DIRECTORY, given.target);
    await on.said(["gate"]);
    await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(read((await on.said(["owed"])).prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);

    const at = head(on.repo);
    const held = git(on.repo, "grep", "--no-index", "-ohE", PLANTED.source, "--", `${DIRECTORY}/`).split("\n");
    expect(new Set(held).size).toBeGreaterThan(30);
    const { records, back } = await clearedBody(on.repo, join(on.repo, DIRECTORY), at, { entries: [], unread: 0 }, null, null, { baseBranch: "main", baseCommit: on.main });
    const opened = pullRequestBody(records, back);
    // Each part stands, so none is silent for want of its record.
    for (const part of ["### Heavy decisions\n\n- Decision 2 tells of", "### Steps left for you\n\n- Step ", "- 1. This finding is put off", "Question 5 tells of", "Question 7 tells of", "Question 9 tells of", "This question tells of", "## Decided without asking", "- This part tells of", "## The page\n\nThe page greets."]) expect(opened).toContain(part);
    const command = read((await on.said<{ body: string }>(["body"])).body);
    expect(command).toContain("Question 5 tells of");
    const ledger = ledgerDocument([{ entries: [], records: { read: true, directory: DIRECTORY, commit: at, records: await (await PublicRecords.read(on.repo, DIRECTORY, at)).back() } }], 0).markdown;
    const reading = await readSettle(on.repo);
    const settle = async (): Promise<string> => settleBody({ version: "0.1.0", branch: "main" }, [], (await readRemoval(on.repo, head(on.repo), null)).keeps);
    const texts: Record<string, string> = { opened, rewritten: withSections(opened, records, back), command, ledger, list: listMarkdown(reading), settle: await settle() };
    git(on.repo, "tag", "v0.1.0");
    texts.note = (await composeNote(async (args) => git(on.repo, ...args), "v0.1.0")).note;
    commitReversedWeighing(on.repo, DIRECTORY);
    texts.settleReversed = await settle();
    texts.listReversed = listMarkdown(await readSettle(on.repo));
    commitToldBlocks(on.repo, DIRECTORY);
    const blocks = await clearedBody(on.repo, join(on.repo, DIRECTORY), head(on.repo), { entries: [], unread: 0 }, null, null, { baseBranch: "main", baseCommit: on.main });
    texts.blocks = pullRequestBody(blocks.records, blocks.back);
    for (const key of ["model", "on-base"]) expect(texts.blocks).toContain(`\n${key}: This line tells of`);
    texts.settleUnread = await settle();
    expect(texts.settleUnread).toContain("`This line tells of a finding that the person reads in Owlery.");
    texts.account = judgedBody({ release: { version: "0.1.0", branch: "main" }, account: read(join(on.repo, DIRECTORY, "changelog.md")), left: [], policyRoot: null, removes: [], keeps: [] });
    const grounds = "planted-number grounds, since round-1#1 is open.";
    texts.number = numberParagraph({ version: "0.1.0", numberTaken: { planned: "0.1.0", proposed: "0.1.0", grounds, says: null, word: null } as never }) ?? "";
    texts.milestone = renameLine({ from: "0.0.9", to: "0.1.0", version: "0.1.0", proposed: "0.1.0", grounds, word: false }, 0);
    for (const part of ["decision 1 is reversed", "decision 12 is reversed", "row 1 of"]) expect(texts.settleReversed).toContain(part);
    expect(texts.note).toContain("The page greets.");
    expect(Object.fromEntries(Object.entries(texts).map(([text, words]) => [text, says(words)]))).toEqual(Object.fromEntries(Object.keys(texts).map((text) => [text, []])));
  });
});
