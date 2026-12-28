// layer: logic
// What the dialog that carries a reversed decision to an issue says of the
// draft the daemon answered with (`src/renderer/view/carry.ts`, issue #139):
// what the carry does and in which repository, of a decision and of another row
// that keeps a directory (issue #2023), a draft not read yet, refused and blocked, when its
// button is on and which of the two it is, which issue the fields name, what
// the fields hold where the person already typed for the decision, and the
// sentences of a carry's answers. The draft and the carry are the daemon's,
// held by `decision-carry.test.ts`, `kept-row-draft.test.ts` and
// `daemon-carry.test.ts`, and the dialog's page by `carry-dialog.test.ts`.
import { describe, expect, it } from "vitest";
import { UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import { CARRIES, carriable, carriedSays, carryDialog, type CarryState, carryTo, CHANGED_SAYS, fieldsOf, ISSUE_SAYS, issueNumber, notCarriedSays, OPENS, READING_SAYS, unwrittenSays } from "../src/renderer/view/carry";
import type { CarryDraft, Carried } from "../src/shared/protocol-carry";
import type { CarriedRow } from "../src/shared/protocol-settle";

const OLD = "a".repeat(40);
const NEW = "b".repeat(40);
const DIRECTORY = "agentory/threads/3-y";
const TARGET = { repositoryId: 1, directory: DIRECTORY, decision: 1 };
const DRAFT: CarryDraft = { directory: DIRECTORY, decision: 1, commit: OLD, title: "Take in the reversal", body: `The record at commit ${OLD}`, repository: "https://github.com/owner/project", blocked: null };
const STATE: CarryState = { target: TARGET, drafted: DRAFT, fields: { title: DRAFT.title, body: DRAFT.body, issue: "" }, carrying: false, refused: "", changed: false };
/** The dialog's target and its draft for a row of the directory. */
const rowOf = (row: CarriedRow) => ({ target: { repositoryId: 1, directory: DIRECTORY, row }, drafted: { directory: DIRECTORY, row, commit: OLD, branch: "work", title: DRAFT.title, body: DRAFT.body, repository: DRAFT.repository, blocked: null } });
const CARRIED: Carried = { type: "carried", requestId: 1, issue: 12, title: "It exists", url: "https://github.com/owner/project/issues/12", unwritten: null };

describe("the dialog of a carry", () => {
  it("is headed by the directory and the decision, says what the carry does, and offers to open the issue once the draft is read (A2)", () => {
    const words = carryDialog(STATE);
    expect(words.head).toBe("Carry to an issue: agentory/threads/3-y, decision 1");
    expect(words.scope).toBe("Owlery opens an issue in owner/project under your GitHub account, or takes the one there that you name below, and writes the decision as carried to it in one commit in the main checkout, which it does not push; after that, the settle no longer keeps the directory for this decision.");
    // Made in a work item's worktree, its commit lands on that branch, which no settle reads (#1842).
    expect(carryDialog({ ...STATE, target: { ...TARGET, workItemId: 4 } }).scope).toBe("Owlery opens an issue in owner/project under your GitHub account, or takes the one there that you name below, and writes the decision as carried to it in one commit on the work item's branch, which it does not push.");
    expect(ISSUE_SAYS).toBe("Owlery adds nothing to that issue, neither the title nor the body above.");
    expect([words.reading, words.fields, words.above, words.takes, words.refusal, words.submit]).toEqual(["", "drawn", "", true, "", { label: "Open the issue and carry", enabled: true }]);
  });

  it("names the row it is open on, the branch its commit lands on, what is written there and what the settle then does, and of the plan that a later part is built from the directory's records (#2023, S13, S14)", () => {
    const opens = "Owlery opens an issue in owner/project under your GitHub account, or takes the one there that you name below, and ";
    const ends = (holds: string): string => `Once no other row keeps the directory, "Settle" removes it, and the issue's own text and the repository's history are then what holds ${holds}.`;
    const rows: [CarriedRow, string, string, string][] = [
      [{ is: "question", id: 5 }, "question 5", "writes the question as carried to it in one commit on the branch work, which it does not push. ", ends("the question")],
      [{ is: "ask", id: 6 }, "the stage's question 6", "writes the question as carried to it in one commit on the branch work, which it does not push. ", ends("the question")],
      [{ is: "memo", id: 2 }, "row 2 of gaps.md", "closes the row as carried to it in one commit on the branch work, which it does not push. ", ends("what the row names")],
      [{ is: "plan" }, "the plan's open phases", 'writes "deferred" and its number into the Status cell of each open phase in one commit on the branch work, which it does not push. A later part of the work is built from the directory\'s records. ', ends("what is left to build")],
    ];
    for (const [row, name, writes, then] of rows) {
      const words = carryDialog({ ...STATE, ...rowOf(row) });
      expect([words.head, words.scope, words.submit.enabled]).toEqual([`Carry to an issue: ${DIRECTORY}, ${name}`, `${opens}${writes}${then}`, true]);
      expect(carryDialog({ ...STATE, ...rowOf(row), carrying: true }).waits).toContain(`Owlery is carrying ${name}. Closing this dialog does not stop it, and Owlery says here or in the settle's dialog how it ended.`);
    }
    const plan = rowOf({ is: "plan" });
    for (const drafted of [null, { ...plan.drafted, branch: null }]) expect(carryDialog({ ...STATE, target: plan.target, drafted }).scope).toContain("in one commit on the branch the main checkout stands on, which");
  });

  it("is offered on a row the daemon says a carry ends, and on no step, no row of an earlier build's daemon and none it gives no carry (#2023, S17)", () => {
    expect(carriable({ row: { is: "plan" }, does: ["carry"] })).toEqual({ is: "plan" });
    expect(carriable({ row: { is: "question", id: 5 }, does: ["answer", "carry"] })).toEqual({ is: "question", id: 5 });
    expect([carriable(undefined), carriable({ row: { is: "question", id: 5 }, does: ["answer"] }), carriable({ row: { is: "step", id: 5 }, does: ["take", "carry"] })]).toEqual([null, null, null]);
  });

  it("keeps the fields' room and its button off until the draft is read, and draws no field where it could not be read, whose place says why", () => {
    const coming = carryDialog({ ...STATE, drafted: null });
    expect(coming.scope).toContain("Owlery opens an issue in the repository this checkout's remote origin names under your GitHub account, ");
    expect(carryDialog({ ...STATE, drafted: { ...DRAFT, repository: null, blocked: "No remote." } }).scope).toBe(coming.scope);
    expect([coming.reading, coming.fields, coming.submit.enabled]).toEqual([READING_SAYS, "coming", false]);
    const refused = (refusal: { message: string; unknown?: true }) => carryDialog({ ...STATE, drafted: { refusal } });
    const gone = refused({ message: "no repository 1" });
    expect([gone.reading, gone.fields, gone.submit.enabled]).toEqual(["no repository 1", "none", false]);
    expect(refused({ message: "unknown message type: draftCarry", unknown: true }).reading).toBe(UNKNOWN_REQUEST_SAYS);
  });

  it("says above the fields why the draft is blocked, with its button off for a new issue and for one that exists (A5)", () => {
    const drafted = { ...DRAFT, blocked: "No branch is checked out here." };
    for (const issue of ["", "12"]) {
      const words = carryDialog({ ...STATE, drafted, changed: true, fields: { ...STATE.fields, issue } });
      expect([words.above, words.fields, words.submit.enabled]).toEqual(["No branch is checked out here.", "drawn", false]);
    }
  });

  it("carries to the issue named while its field holds a number, with or without a title, and to a new one otherwise, and carries nowhere with an empty title or a text that is no issue's number, which must open none", () => {
    const button = (fields: Partial<CarryState["fields"]>) => carryDialog({ ...STATE, fields: { ...STATE.fields, ...fields } }).submit;
    const to = (fields: Partial<CarryState["fields"]>) => carryTo({ ...STATE.fields, ...fields });
    expect([button({ issue: " #12 " }), to({ issue: " #12 " })]).toEqual([{ label: CARRIES, enabled: true }, { issue: 12 }]);
    expect(CARRIES).toBe("Carry to this issue");
    expect([button({ issue: "12", title: "" }).enabled, to({ title: "" })]).toEqual([true, null]);
    expect(button({ title: " " })).toEqual({ label: OPENS, enabled: false });
    for (const issue of ["twelve", "0", "1.5", "-1", "12 13", "https://github.com/owner/project/issues/12", "9".repeat(20)]) expect([issueNumber(issue), button({ issue }), to({ issue })], issue).toEqual([undefined, { label: OPENS, enabled: false }, null]);
    expect(to({ body: "Mine" })).toEqual({ title: DRAFT.title, body: "Mine" });
  });

  it("says that the carry is under way and that a close does not stop it (A15), takes no text, offers no second press and no longer calls its close a cancel while the answer is awaited, and then shows the refusal", () => {
    const waits = carryDialog({ ...STATE, carrying: true, refused: "gh is not logged in" });
    expect([waits.fields, waits.takes, waits.refusal, waits.submit, waits.close]).toEqual(["drawn", false, "", { label: OPENS, enabled: false }, "Close"]);
    expect(waits.waits).toBe("Owlery is carrying the decision. Closing this dialog does not stop it, and Owlery says here or in the settle's dialog how it ended.");
    expect(carryDialog({ ...STATE, target: { ...TARGET, workItemId: 4 }, carrying: true }).waits).toBe("Owlery is carrying the decision. Closing this dialog does not stop it, and Owlery says here or in the status line how it ended.");
    const refused = carryDialog({ ...STATE, refused: "gh is not logged in" });
    expect(refused.waits).toBe("");
    expect([refused.takes, refused.refusal, refused.submit.enabled, refused.close]).toEqual([true, "gh is not logged in", true, "Cancel"]);
  });
});

describe("what the fields hold where the dialog opens on a decision again", () => {
  const next: CarryDraft = { ...DRAFT, commit: NEW, body: `The record at commit ${NEW}` };
  const from = { title: DRAFT.title, body: DRAFT.body };

  it("is the draft at the first opening, and at a later one the draft in place of each text the person left as drafted or emptied, with the number they typed", () => {
    expect(fieldsOf(undefined, DRAFT)).toEqual({ fields: STATE.fields, from, changed: false });
    expect(fieldsOf({ draft: DRAFT, from, fields: { ...from, title: "", issue: "12" }, opened: "" }, next)).toEqual({ fields: { title: next.title, body: next.body, issue: "12" }, from: { title: next.title, body: next.body }, changed: false });
  });

  it("is the person's text, naming the commit the new draft was read at, where the checkout moved and the record did not", () => {
    const again = fieldsOf({ draft: DRAFT, from, fields: { title: "Mine", body: `${DRAFT.body}, and more`, issue: "" }, opened: "" }, next);
    expect(again).toEqual({ fields: { title: "Mine", body: `The record at commit ${NEW}, and more`, issue: "" }, from: { title: next.title, body: next.body }, changed: false });
  });

  it("is the person's text, with a sentence that asks to read it again, at each opening after the record's own text changed under it, and not under a text the person did not type", () => {
    const rewritten = { ...next, body: "Another reversal" };
    const again = fieldsOf({ draft: DRAFT, from, fields: { title: DRAFT.title, body: "Mine", issue: "" }, opened: "" }, rewritten);
    expect(again).toEqual({ fields: { title: DRAFT.title, body: "Mine", issue: "" }, from: { title: DRAFT.title, body: next.body }, changed: true });
    expect(fieldsOf({ draft: rewritten, ...again, opened: "" }, rewritten).changed).toBe(true);
    expect(carryDialog({ ...STATE, ...again }).above).toBe(CHANGED_SAYS);
    expect(CHANGED_SAYS).toBe("The record changed since you wrote the text below, so read it against the record again. A field you leave empty holds the record's own text when you open this again.");
    expect(fieldsOf({ draft: DRAFT, from, fields: { ...from, issue: "" }, opened: "" }, rewritten).changed).toBe(false);
  });
});

describe("the sentences of a carry's answers", () => {
  it("name the issue by its number, its repository and its title once the commit was made (A4)", () => {
    expect(carriedSays(TARGET, CARRIED)).toBe('Decision 1 of agentory/threads/3-y was carried to #12 of owner/project, "It exists".');
    expect(carriedSays(rowOf({ is: "ask", id: 6 }).target, CARRIED)).toBe('The stage\'s question 6 of agentory/threads/3-y was carried to #12 of owner/project, "It exists".');
    expect(carriedSays(rowOf({ is: "plan" }).target, CARRIED)).toBe('The plan\'s open phases of agentory/threads/3-y were carried to #12 of owner/project, "It exists".');
    expect(notCarriedSays(rowOf({ is: "plan" }).target, "gh is not logged in.")).toBe("The plan's open phases of agentory/threads/3-y were not carried: gh is not logged in.");
  });

  it("name the issue Owlery opened with its address, or the one the person named with its title, and why the record was not written (A8)", () => {
    const hook = "the hook refused it.";
    expect(unwrittenSays(CARRIED, hook, true)).toBe("Issue #12 was opened, https://github.com/owner/project/issues/12, and the record was not written as carried to it: the hook refused it.");
    expect(unwrittenSays(CARRIED, hook, false)).toBe('The record was not written as carried to #12, "It exists": the hook refused it.');
    expect(notCarriedSays(TARGET, "gh is not logged in.")).toBe("Decision 1 of agentory/threads/3-y was not carried: gh is not logged in.");
  });
});
