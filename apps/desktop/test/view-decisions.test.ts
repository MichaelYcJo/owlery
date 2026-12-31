// layer: logic
import { describe, expect, it } from "vitest";
import { branchOwedSays, decisionLines, decisionMark, DECISIONS_HEAD, LATE_SAYS, LATE_UNKNOWN_SAYS, NO_PASS_SAYS, RETURNED_AFTER_MERGE_SAYS, routeOwedSays, stepLines, STEPS_HEAD, TAKEN_AFTER_MERGE_SAYS, takenAfterMergeSays, UNANSWERED_SAYS, unreadLines, wordOwedMark, wordOwedSays } from "../src/renderer/view/decisions";
import { inboxGroups, inboxLine, inboxSummary, workItemEntries } from "../src/renderer/view/line";
import { matchWorkItems } from "../src/renderer/view/lists";
import { FILES_OUTSIDE_OPENS, UNRULED_OPENS } from "../src/shared/finding-step";
import type { Look } from "../src/shared/protocol";
import { returnedGrounds } from "../src/shared/returned-step";
import type { Decision, LeftStep } from "../src/shared/protocol-decisions";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { KINDS, LOGIN, SEARCH, session, secondRow } from "./view-fixtures";

describe("the decisions made without asking", () => {
  const MINUTE = 60_000;
  const NOW = 100 * MINUTE;
  function decision(id: number, fields: Partial<Decision> = {}): Decision {
    return { id, kind: "default", says: "Start from main.", grounds: "frame/questions.md Q1 states main as its default.", by: null, state: "decided", reversal: null, landed: null, since: NOW - 12 * MINUTE, ...fields };
  }
  /** What a decision a person reversed holds beside what it held as made: the state, the message, and the time the daemon first read it as reversed. */
  const REVERSAL = { state: "reversed", reversal: "기본값 말고 main에서 시작해 주세요", since: NOW - 3 * MINUTE } as const;
  /** A work item as a daemon of a build before the decisions sends it. */
  const { decisions: _decisions, ...BEFORE } = LOGIN;
  const EARLIER = BEFORE as WorkItem;

  it("marks a line with how many decisions made without asking the person has not seen, the look not holding them, and with how many reversals wait for a stage, as a count with one word after it and its whole words to a pointer, an applied and a carried decision in neither count, and with nothing where both are zero", () => {
    const APPLIED = { ...REVERSAL, state: "applied", landed: "abc1234" } as const;
    const four = { ...LOGIN, decisions: [decision(1), decision(2, REVERSAL), decision(3), decision(4, APPLIED)] };
    const NONE = { text: "", title: "" };
    // No look is recorded, so the person has seen none.
    expect(decisionMark(four, null)).toEqual({ text: "2 decided, 1 reversed", title: "2 decisions without asking, 1 reversed" });
    expect(decisionMark({ ...LOGIN, decisions: [decision(1)] }, null)).toEqual({ text: "1 decided", title: "1 decision without asking" });
    expect(decisionMark({ ...LOGIN, decisions: [decision(2, REVERSAL)] }, null)).toEqual({ text: "1 reversed", title: "1 reversed" });
    expect(decisionMark({ ...LOGIN, decisions: [decision(2, REVERSAL), decision(5, REVERSAL)] }, null)).toEqual({ text: "2 reversed", title: "2 reversed" });
    expect(decisionMark({ ...LOGIN, decisions: [decision(4, APPLIED), decision(3, { ...REVERSAL, state: "carried", landed: "#53" })] }, null)).toEqual(NONE);
    expect(decisionMark(LOGIN, null)).toEqual(NONE);
    // A decision the look holds for the work item is one the person has seen, and a reversal waits whether or not the look holds it.
    const seen = (decisions: Decision[], other: WorkItem[] = []): Look => ({ at: 1000, sessions: [], workItems: [...other, { ...LOGIN, decisions }] });
    expect(decisionMark(four, seen([decision(1)]))).toEqual({ text: "1 decided, 1 reversed", title: "1 decision without asking, 1 reversed" });
    expect(decisionMark(four, seen([decision(1), decision(2), decision(3)]))).toEqual({ text: "1 reversed", title: "1 reversed" });
    expect(decisionMark({ ...LOGIN, decisions: [decision(1), decision(3)] }, seen([decision(1), decision(3)]))).toEqual(NONE);
    // The look holds a decision under its work item's id: another work item's decision of the same id is not this one's, and a look that does not hold the work item holds none of its decisions.
    expect(decisionMark(four, seen([], [{ ...SEARCH, decisions: [decision(1), decision(3)] }]))).toEqual({ text: "2 decided, 1 reversed", title: "2 decisions without asking, 1 reversed" });
    expect(decisionMark(four, { at: 1000, sessions: [], workItems: [{ ...SEARCH, decisions: [decision(1), decision(3)] }] })).toEqual({ text: "2 decided, 1 reversed", title: "2 decisions without asking, 1 reversed" });
    // An archived work item's line carries the mark its line carried before the archive.
    expect(decisionMark({ ...four, archivedAt: 50 }, seen([decision(1)]))).toEqual(decisionMark(four, seen([decision(1)])));
  });

  /** A step left for the person, as the daemon reads it in the work item's record, but for the fields given. */
  const step = (id: number, fields: Partial<LeftStep> = {}): LeftStep => ({ id, does: "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.", how: "Open `site/index.html` and read the hero's two lines.", grounds: "Done is the person's eye.", by: "orchestrator", state: "left", ...fields });

  it("puts first on a line how many steps are left for the person, of one and of several, before the decided count, and counts no step taken", () => {
    expect(decisionMark({ ...LOGIN, steps: [step(5)], decisions: [decision(1)] }, null)).toEqual({ text: "1 step for you, 1 decided", title: "1 step for you, 1 decision without asking" });
    expect(decisionMark({ ...LOGIN, steps: [step(5), step(6), step(7, { state: "taken" })], decisions: [decision(2, REVERSAL)] }, null)).toEqual({ text: "2 steps for you, 1 reversed", title: "2 steps for you, 1 reversed" });
    expect(decisionMark({ ...LOGIN, steps: [step(7, { state: "taken" })] }, null)).toEqual({ text: "", title: "" });
    // A daemon of an earlier build sends no steps, which reads as none.
    expect(decisionMark({ ...LOGIN, decisions: [decision(1)] }, null)).toEqual({ text: "1 decided", title: "1 decision without asking" });
  });

  it("puts first on a line how many heavy decisions the person has not read, before the steps and the decided count, which counts them no more; a heavy decision marked read, whatever the look holds (#548, S7), or one that no longer stands as made, is in no count (#55, Scope item 10, scenario 9)", () => {
    const HEAVY = { kind: "chosen", heavy: "A record format that a later build reads." } as const;
    expect(decisionMark({ ...LOGIN, decisions: [decision(1, HEAVY)] }, null)).toEqual({ text: "1 heavy", title: "1 heavy decision" });
    expect(decisionMark({ ...LOGIN, steps: [step(5)], decisions: [decision(1, HEAVY), decision(2, HEAVY), decision(3)] }, null)).toEqual({ text: "2 heavy, 1 step for you, 1 decided", title: "2 heavy decisions, 1 step for you, 1 decision without asking" });
    const seen: Look = { at: 1000, sessions: [], workItems: [{ ...LOGIN, decisions: [decision(1, HEAVY)] }] };
    // A look that listed it reads nothing of it, and neither does a daemon of an earlier build, which sends no mark.
    for (const mark of [{}, { read: false }]) expect(decisionMark({ ...LOGIN, decisions: [decision(1, { ...HEAVY, ...mark })] }, seen)).toEqual({ text: "1 heavy", title: "1 heavy decision" });
    for (const look of [seen, null]) expect(decisionMark({ ...LOGIN, decisions: [decision(1, { ...HEAVY, read: true }), decision(2, { ...HEAVY, ...REVERSAL, read: false })] }, look)).toEqual({ text: "1 reversed", title: "1 reversed" });
    // A daemon of an earlier build sends no weight, which reads as none.
    expect(decisionMark({ ...LOGIN, decisions: [decision(1, { heavy: undefined })] }, null)).toEqual({ text: "1 decided", title: "1 decision without asking" });
  });

  it("lists every step left for the person under its head, in the record's order: what it asks, how, the grounds, and whether it is taken", () => {
    expect(STEPS_HEAD).toBe("Steps for you");
    expect(stepLines({ ...LOGIN, steps: [step(4), step(9, { state: "taken", how: "Read the footer." })] })).toEqual([
      { id: 4, does: step(4).does, how: "Open `site/index.html` and read the hero's two lines.", grounds: "Grounds: Done is the person's eye.", taken: false },
      { id: 9, does: step(4).does, how: "Read the footer.", grounds: "Grounds: Done is the person's eye.", taken: true },
    ]);
    expect(stepLines(LOGIN)).toEqual([]);
  });

  it("says by the press of a step that files an issue, once the work item merged, that no settle reads its mark, where a step that still keeps a directory is marked and which commit is read there, and says it of no other step, no step taken, before no merge and in no repository without a settle (#2023, S7)", () => {
    const files = { does: `${FILES_OUTSIDE_OPENS}The archive loses a line.` };
    const steps = [step(1, files), step(2, { ...files, state: "taken" }), step(3)];
    const says = (state: "open" | "merged", settles = true): string[] => steps.map(({ id }) => takenAfterMergeSays({ ...LOGIN, steps, pullRequest: { state } as WorkItem["pullRequest"] }, id, settles));
    expect(says("merged")).toEqual([TAKEN_AFTER_MERGE_SAYS, "", ""]);
    expect(TAKEN_AFTER_MERGE_SAYS).toBe("The work item has merged, and no settle reads a mark made here. A step that still keeps a directory is marked taken in \"Settle the records…\" of the repository's menu, which reads the commit the main checkout stands at.");
    expect([says("open"), says("merged", false)]).toEqual([["", "", ""], ["", "", ""]]);
    expect(takenAfterMergeSays({ ...LOGIN, steps }, 1, true)).toBe("");
    // The step beside a returned decision keeps a directory too, and its words name a pass that comes no more (#2048 S10).
    const returned = [step(1, { grounds: returnedGrounds(4, "No key of yours stands here.") })];
    expect(takenAfterMergeSays({ ...LOGIN, steps: returned, pullRequest: { state: "merged" } as WorkItem["pullRequest"] }, 1, true)).toBe(RETURNED_AFTER_MERGE_SAYS);
    expect(RETURNED_AFTER_MERGE_SAYS).toBe(`${TAKEN_AFTER_MERGE_SAYS} No fix pass gets a reversal said again after the merge. Where you say it in other words, the decision's row then offers to carry it to an issue.`);
  });

  it("says of the step over a question nothing ruled on, once the work item merged and while the step is left, where that question is answered for a settle and what an answer there does here, and counts the step on the line (#2013, S17)", () => {
    const asked = step(1, { does: `${UNRULED_OPENS}Which store holds the drafts?`, by: "owlery" });
    const merged = { ...LOGIN, pullRequest: { state: "merged" } as WorkItem["pullRequest"] };
    const says = (steps: LeftStep[], settles = true): string => takenAfterMergeSays({ ...merged, steps }, 1, settles);
    expect(says([asked])).toBe("No settle reads a mark made here. Where the question still keeps a directory, answer it in \"Settle the records…\" of the repository's menu: an answer there marks this step taken too, where the worktree still stands on its branch with no merge or rebase under way.");
    expect([says([{ ...asked, state: "taken" }]), says([{ ...asked, by: "crafter" }]), says([asked], false), takenAfterMergeSays({ ...LOGIN, steps: [asked] }, 1, true)]).toEqual(["", "", "", ""]);
    // No settle asks the question of an inspector, so the view names none.
    expect(says([{ ...asked, grounds: "On the inspector's question of run 1: the inspector asked it." }])).toBe("");
    expect(decisionMark({ ...merged, steps: [asked] }, null)?.text).toBe("1 step for you");
  });

  it("leaves a line's state and its group as its panes give them, whatever was decided for the work item", () => {
    const decided = { ...LOGIN, decisions: [decision(1), decision(2, REVERSAL)] };
    for (const sessions of [[], [session(2, { state: "working" })], [session(2, { state: "waiting" })], [session(2, { state: "finished" })]]) {
      expect(inboxLine(decided, sessions, KINDS)).toEqual(inboxLine(LOGIN, sessions, KINDS));
      expect(inboxGroups(workItemEntries([decided], sessions, KINDS)).map((group) => group.heading)).toEqual(inboxGroups(workItemEntries([LOGIN], sessions, KINDS)).map((group) => group.heading));
      expect(inboxSummary([inboxLine(decided, sessions, KINDS)])).toBe(inboxSummary([inboxLine(LOGIN, sessions, KINDS)]));
    }
  });

  it("lists every decision under its head, the last of the record first: the kind in words, what was decided, the grounds, who decided where the record says it, how long it has been in its state, and for one that no longer stands as made that it was reversed, applied in a commit or carried to a home, with the message; a decision with no time has no age", () => {
    expect(DECISIONS_HEAD).toBe("Decided without asking");
    const decisions = [
      decision(1, { kind: "route", says: "Build it with no framer.", grounds: "The issue names one file.", since: NOW - 3 * 60 * MINUTE }),
      decision(2, REVERSAL),
      decision(3, { kind: "scope", says: "Leave the phone's screen out.", grounds: "docs/roadmap.md, Milestones, row 3.", by: "orchestrator", since: NOW - 5 * MINUTE }),
      decision(4, { kind: "answered", says: "The base is main.", grounds: "agentory/config.json names no other.", since: NOW }),
      decision(5, { ...REVERSAL, state: "applied", landed: "abc1234", since: null }),
      decision(6, { ...REVERSAL, state: "carried", landed: "#53", since: NOW - 2 * MINUTE }),
      decision(7, { kind: "fold", says: "Round 1's open findings change no design.", grounds: "Each is a fix in the code.", by: "orchestrator", since: NOW }),
    ];
    const DEFAULT = { kind: "Default taken", says: "Start from main.", grounds: "Grounds: frame/questions.md Q1 states main as its default.", by: "", heavy: "", read: "" };
    /** What the line of a decision the person reversed holds whatever became of the reversal. */
    const WORDS = { message: "기본값 말고 main에서 시작해 주세요", says: "", stands: false };
    expect(decisionLines({ ...LOGIN, decisions }, NOW)).toEqual([
      { id: 7, kind: "Fold judged", says: "Round 1's open findings change no design.", grounds: "Grounds: Each is a fix in the code.", by: "Decided by orchestrator", heavy: "", read: "", age: "less than a minute", reversed: null, reversible: true, late: null },
      { id: 6, ...DEFAULT, age: "2 min", reversed: { ...WORDS, head: "Carried to #53" }, reversible: false, late: null },
      { id: 5, ...DEFAULT, age: "", reversed: { ...WORDS, head: "Applied in abc1234" }, reversible: false, late: null },
      { id: 4, kind: "Answered from the tree", says: "The base is main.", grounds: "Grounds: agentory/config.json names no other.", by: "", heavy: "", read: "", age: "less than a minute", reversed: null, reversible: true, late: null },
      { id: 3, kind: "Scope chosen", says: "Leave the phone's screen out.", grounds: "Grounds: docs/roadmap.md, Milestones, row 3.", by: "Decided by orchestrator", heavy: "", read: "", age: "5 min", reversed: null, reversible: true, late: null },
      { id: 2, ...DEFAULT, age: "3 min", reversed: { ...WORDS, head: "Reversed", says: UNANSWERED_SAYS }, reversible: false, late: null },
      { id: 1, kind: "Route", says: "Build it with no framer.", grounds: "Grounds: The issue names one file.", by: "", heavy: "", read: "", age: "3 h", reversed: null, reversible: true, late: null },
    ]);
    expect(decisionLines(LOGIN, NOW)).toEqual([]);
  });

  it("says of a reversal not carried out why, with the decision not struck through, and that no fix pass has answered one, which it no longer says once the work merged (#2048 S11)", () => {
    const says = (workItem: WorkItem) => decisionLines(workItem, NOW).map(({ reversed }) => reversed && [reversed.head, reversed.says, reversed.stands]);
    const decisions = [decision(1, REVERSAL), decision(2, { ...REVERSAL, state: "returned", why: "This session holds no key of yours." })];
    const returned = ["Reversed, and not carried out", "Why: This session holds no key of yours.", true];
    expect(says({ ...LOGIN, decisions })).toEqual([returned, ["Reversed", UNANSWERED_SAYS, false]]);
    expect(says({ ...LOGIN, decisions, pullRequest: { state: "merged" } as WorkItem["pullRequest"] })).toEqual([returned, ["Reversed", "", false]]);
    // The step beside a returned one counts for the person, and the decision itself in neither count.
    expect(decisionMark({ ...LOGIN, decisions }, null).text).toBe("1 reversed");
  });

  it("offers \"Reverse\" on a decision that stands as made and on one whose reversal was not carried out, once the work merged too, and on none that waits for a pass, was applied or was carried (#2048 S10, S11)", () => {
    const states = ["decided", "reversed", "returned", "applied", "carried"] as const;
    const decisions = states.map((state, at) => decision(at + 1, state === "decided" ? {} : { ...REVERSAL, state }));
    for (const pullRequest of [null, { state: "merged" } as WorkItem["pullRequest"]]) expect(decisionLines({ ...LOGIN, decisions, pullRequest }, NOW).map(({ id, reversible }) => [states[id - 1], reversible]).reverse()).toEqual([["decided", true], ["reversed", false], ["returned", true], ["applied", false], ["carried", false]]);
  });

  it("says of a reversal on a route with no review that no fix pass answers it, and how one comes to, and on every other route, one the branch's head does not tell among them, that none has yet (#2048)", () => {
    const says = (route: WorkItem["route"]) => decisionLines({ ...LOGIN, decisions: [decision(1, REVERSAL)], route }, NOW)[0]?.reversed?.says;
    expect(["whole", "review", "orchestrator", "inspection", "direct"].map((route) => says({ ...LOGIN.route, route } as WorkItem["route"]))).toEqual([UNANSWERED_SAYS, UNANSWERED_SAYS, UNANSWERED_SAYS, NO_PASS_SAYS, NO_PASS_SAYS]);
    expect(says(null)).toBe(UNANSWERED_SAYS);
  });

  it("says of a heavy decision that stands as made whether the person read it, and nothing of one that does not stand, one that is not heavy or one a daemon of an earlier build sends with no mark (#548, round 1)", () => {
    const heavy = { heavy: "A record format." } as const;
    const decisions = [decision(1, { ...heavy, read: false }), decision(2, { ...heavy, read: true }), decision(3, heavy), decision(4, { ...heavy, read: false, state: "reversed" }), decision(5)];
    expect(decisionLines({ ...LOGIN, decisions }, NOW).map(({ id, read }) => [id, read])).toEqual([[4, ""], [3, ""], [2, "Read"], [1, "Not read yet"], [5, ""]]);
  });

  it("says on the row of a reversal the merged commit does not hold that nothing that merged takes it in and no settle reads it, or that Owlery cannot tell where the clone lacks that commit, with the directory its carry names, and nothing on any other decision or from a daemon of an earlier build (S1, S3, S21 of #1842)", () => {
    const directory = "agentory/threads/1-login";
    const decisions = [decision(1), decision(2, REVERSAL), decision(3, REVERSAL), decision(4, { ...REVERSAL, state: "carried", landed: "#53" })];
    const late = (lateReversals?: WorkItem["lateReversals"]) => decisionLines({ ...LOGIN, decisions, lateReversals }, NOW).map((line) => [line.id, line.late]);
    expect(LATE_SAYS).toBe("The commit that merged does not hold this reversal, so nothing that merged takes it in and no settle reads it.");
    expect(LATE_UNKNOWN_SAYS).toBe("This clone does not hold the commit that merged, so Owlery cannot tell whether a settle reads this reversal. Where one does, the dialog of the settle offers to carry it too.");
    // The list can name a decision whose newer state the record already gave.
    expect(late({ directory, decisions: [2, 4], known: true })).toEqual([[4, null], [3, null], [2, { says: LATE_SAYS, directory }], [1, null]]);
    expect(late({ directory, decisions: [2, 3], known: false })).toEqual([[4, null], [3, { says: LATE_UNKNOWN_SAYS, directory }], [2, { says: LATE_UNKNOWN_SAYS, directory }], [1, null]]);
    expect(late()).toEqual([[4, null], [3, null], [2, null], [1, null]]);
  });

  it("lists the heavy decisions first, the last of the record first among them, each with Heavy: and why it is costly to undo, and names the kinds chosen and local in words, a local one with no such line as an answer that was not committed (#55, Scope item 10, scenario 9)", () => {
    const decisions = [
      decision(1, { kind: "chosen", says: "Keep the key optional.", heavy: "A record format.", since: NOW }),
      decision(2, { kind: "scope", says: "Leave the phone out.", since: NOW }),
      decision(3, { kind: "local", says: "The build of phase 1 ended with `.env` made since Owlery read the worktree before it; git ignores it, so no commit carries it.", heavy: "An edit of `.env` is marked heavy by the owner's rule of 2026-11-29.", by: "owlery", since: NOW }),
      decision(4, { kind: "chosen", says: "Start from main.", since: NOW }),
      decision(5, { kind: "local", says: "Review round 1 runs again whole, since its first answer was not committed.", by: "owlery", since: NOW }),
    ];
    expect(decisionLines({ ...LOGIN, decisions }, NOW).map(({ id, kind, heavy }) => [id, kind, heavy])).toEqual([
      [3, "Changed on the machine", "Heavy: An edit of `.env` is marked heavy by the owner's rule of 2026-11-29."],
      [1, "Chosen, easiest to undo", "Heavy: A record format."],
      [5, "Answer not committed", ""],
      [4, "Chosen, easiest to undo", ""],
      [2, "Scope chosen", ""],
    ]);
  });

  it("names each line of the record that was not read, by its number and the reader's reason, in the order given, and none where the record was read whole", () => {
    expect(unreadLines({ ...LOGIN, unread: [{ line: 4, why: "the block holds no id" }, { line: 19, why: "a fence opens like an inspection block and is not one" }] })).toEqual([
      "Line 4 of decisions.md was not read: the block holds no id",
      "Line 19 of decisions.md was not read: a fence opens like an inspection block and is not one",
    ]);
    expect(unreadLines(LOGIN)).toEqual([]);
  });

  it("names a `route` block of the routing that was not read by its line of `routing.md`, after the record's lines, and a line that names no file as one of `decisions.md`", () => {
    const why = "a block above opens with `route:` too: a routing holds one, so neither is read";
    expect(unreadLines({ ...LOGIN, unread: [{ line: 4, why: "the block holds no id" }, { line: 24, why, file: "routing.md" }] })).toEqual([
      "Line 4 of decisions.md was not read: the block holds no id",
      `Line 24 of routing.md was not read: ${why}`,
    ]);
  });

  it("reads a work item of a daemon of an earlier build, which sends no decisions and no unread line, as one with none, in the lists and in the look, and throws at none", () => {
    const { decisions: _d, questions: _q, unread: _u, ...bare } = LOGIN;
    const BARE = bare as WorkItem;
    expect(decisionMark(EARLIER, null)).toEqual({ text: "", title: "" });
    expect(decisionMark(BARE, { at: 1000, sessions: [], workItems: [BARE] })).toEqual({ text: "", title: "" });
    // A look written before the decisions holds none, so each decision is one the person has not seen.
    expect(decisionMark({ ...LOGIN, decisions: [decision(1)] }, { at: 1000, sessions: [], workItems: [BARE] })).toEqual({ text: "1 decided", title: "1 decision without asking" });
    expect(unreadLines(BARE)).toEqual([]);
    expect(matchWorkItems(workItemEntries([BARE], [], KINDS), "", "decided")).toEqual([]);
    expect(decisionLines(EARLIER, NOW)).toEqual([]);
    expect(inboxLine(EARLIER, [session(2, { state: "working" })], KINDS)).toEqual(inboxLine(LOGIN, [session(2, { state: "working" })], KINDS));
    expect(secondRow(EARLIER, undefined, false)).toEqual(secondRow(LOGIN, undefined, false));
  });
});

describe("a word of the person's that no commit holds", () => {
  it("says above the decisions what the commit of the word waits for: for a working session or a running chain, its why and that Owlery commits it once that has ended, not as a failure; for a failed commit, git's reason and that Owlery tries again, as a failure", () => {
    expect(wordOwedSays({ ...LOGIN, wordOwed: { waits: "session", why: "a session of the work item, or an agent it started, is working" } })).toEqual({
      text: "The record holds a word of yours that no commit holds yet: a session of the work item, or an agent it started, is working. Owlery commits it once that has ended.",
      failed: false,
    });
    expect(wordOwedSays({ ...LOGIN, wordOwed: { waits: "session", why: "the work item's chain is running" } })).toEqual({
      text: "The record holds a word of yours that no commit holds yet: the work item's chain is running. Owlery commits it once that has ended.",
      failed: false,
    });
    expect(wordOwedSays({ ...LOGIN, wordOwed: { waits: "retry", why: "the hook says no" } })).toEqual({
      text: "The record holds a word of yours that was not committed: the hook says no. Owlery tries again.",
      failed: true,
    });
  });

  it("marks the line with the words after the count of the decisions where the commit failed, and with nothing while the word waits for a session", () => {
    expect(wordOwedMark({ ...LOGIN, wordOwed: { waits: "retry", why: "the hook says no" } })).toBe("word not committed");
    expect(wordOwedMark({ ...LOGIN, wordOwed: { waits: "session", why: "a session of the work item, or an agent it started, is working" } })).toBe("");
    // The line's mark joins those words after its count, to the eye and to a pointer alike, and says them alone where nothing is counted.
    const retry = { waits: "retry", why: "the hook says no" } as const;
    const decided: Decision = { id: 1, kind: "default", says: "Start from main.", grounds: "frame/questions.md Q1.", by: null, state: "decided", reversal: null, landed: null, since: null };
    const reversed: Decision = { ...decided, id: 2, state: "reversed", reversal: "main에서 시작해 주세요" };
    expect(decisionMark({ ...LOGIN, decisions: [decided, { ...decided, id: 3 }, reversed], wordOwed: retry }, null)).toEqual({ text: "2 decided, 1 reversed, word not committed", title: "2 decisions without asking, 1 reversed, word not committed" });
    expect(decisionMark({ ...LOGIN, decisions: [reversed], wordOwed: retry }, null)).toEqual({ text: "1 reversed, word not committed", title: "1 reversed, word not committed" });
    expect(decisionMark({ ...LOGIN, wordOwed: retry }, null)).toEqual({ text: "word not committed", title: "word not committed" });
    expect(decisionMark({ ...LOGIN, decisions: [decided], wordOwed: { waits: "session", why: "a session of the work item, or an agent it started, is working" } }, null)).toEqual({ text: "1 decided", title: "1 decision without asking" });
  });

  it("says of the branch's new name, where it is all that waits, that no commit holds it, why, and what Owlery does, and marks no line with it, after a failed commit neither", () => {
    const refused = { waits: "retry", why: "the hook says no", of: "branch" } as const;
    expect(wordOwedSays({ ...LOGIN, wordOwed: refused })).toEqual({ text: "The branch's new name in routing.md was not committed: the hook says no. Owlery tries again.", failed: true });
    expect(wordOwedSays({ ...LOGIN, wordOwed: { waits: "session", why: "a session of the work item, or an agent it started, is working", of: "branch" } })).toEqual({
      text: "The branch's new name in routing.md is in no commit yet: a session of the work item, or an agent it started, is working. Owlery commits it once that has ended.",
      failed: false,
    });
    expect([wordOwedMark({ ...LOGIN, wordOwed: refused }), decisionMark({ ...LOGIN, wordOwed: refused }, null)]).toEqual(["", { text: "", title: "" }]);
  });

  it("says nothing and marks nothing where nothing is owed, and reads a work item of a daemon of an earlier build, which sends no such field, as one that owes nothing", () => {
    expect(wordOwedSays({ ...LOGIN, wordOwed: null })).toBeNull();
    expect(wordOwedMark({ ...LOGIN, wordOwed: null })).toBe("");
    expect("wordOwed" in LOGIN).toBe(false);
    expect(wordOwedSays(LOGIN)).toBeNull();
    expect(wordOwedMark(LOGIN)).toBe("");
  });
});

describe("the person's change of the route that no commit holds", () => {
  it("says what the commit of the change waits for, its why and that Owlery commits it once that has ended or at the next step a pane's session asks for, not as a failure; for a failed commit, git's reason and that Owlery tries again, as a failure; and nothing where no change is owed or the daemon sends no such field (#393 scenario 5)", () => {
    expect(routeOwedSays({ ...LOGIN, routeOwed: { waits: "session", why: "a session of the work item, or an agent it started, is working" } })).toEqual({
      text: "Your change of the route is not in routing.md yet: a session of the work item, or an agent it started, is working. Owlery commits it once that has ended, or sooner, when a session in a pane asks for its next step of the Owl Chain and nothing else holds the commit.",
      failed: false,
    });
    expect(routeOwedSays({ ...LOGIN, routeOwed: { waits: "retry", why: "the hook says no" } })).toEqual({
      text: "Your change of the route was not committed: the hook says no. Owlery tries again.",
      failed: true,
    });
    expect(routeOwedSays({ ...LOGIN, routeOwed: null })).toBeNull();
    expect("routeOwed" in LOGIN).toBe(false);
    expect(routeOwedSays(LOGIN)).toBeNull();
    // A word of the person's that waits says nothing of the route, and the change of the route says nothing of a word.
    expect(routeOwedSays({ ...LOGIN, wordOwed: { waits: "retry", why: "the hook says no" } })).toBeNull();
    expect(wordOwedSays({ ...LOGIN, routeOwed: { waits: "retry", why: "the hook says no" } })).toBeNull();
  });
});

describe("a branch that is gone", () => {
  it("says the daemon's sentence as it came, in place of what git had not finished of its making, and nothing where none is due or a daemon of an earlier build sends no such field (#1937, S10, S14)", () => {
    const gone = "The branch owlery/login is gone, and git's log tells of a branch owlery/login that was renamed to owlery/sign-in.";
    expect(branchOwedSays({ ...LOGIN, branch: "owlery/login", branchGone: gone, branchUnfinished: "git switch was ended." })).toBe(gone);
    expect([branchOwedSays({ ...LOGIN, branchGone: null }), "branchGone" in LOGIN, branchOwedSays(LOGIN)]).toEqual([null, false, null]);
  });
});

describe("a branch git did not finish making", () => {
  it("says why the branch was not made at the first commit and when Owlery tries again, and nothing where none is owed or a daemon of an earlier build sends no such field (G1)", () => {
    expect(branchOwedSays({ ...LOGIN, branch: null, branchOwed: "git switch did not end in 600 seconds and was ended" })).toBe("The work item's branch was not made: git switch did not end in 600 seconds and was ended. Owlery tries again at the next commit and when you rename the work item with its branch.");
    expect([branchOwedSays({ ...LOGIN, branchOwed: null }), branchOwedSays(LOGIN)]).toEqual([null, null]);
  });

  it("says that the branch was made and what git had not finished, and nothing where git finished (H1)", () => {
    expect(branchOwedSays({ ...LOGIN, branch: "owlery/login", branchOwed: null, branchUnfinished: "git switch did not end in 600 seconds and was ended." })).toBe("The branch owlery/login was made, but git did not say that it finished: git switch did not end in 600 seconds and was ended.");
    expect(branchOwedSays({ ...LOGIN, branch: "owlery/login", branchOwed: null, branchUnfinished: null })).toBeNull();
  });
});
