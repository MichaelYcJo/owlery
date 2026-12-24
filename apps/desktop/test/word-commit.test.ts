// layer: logic
// The commit of the person's words and of the branch's new name in the work
// item's `routing.md`, decided from what the word's subject reads
// (`src/daemon/word-commit.ts`): whether the name is owed, what the commit's turn does before the record
// is read and after it, what the chain's turn does with the name, and what the commit writes: its paths, its subject and
// its trailer. Each case gives the functions what the subject reads, notes
// each read a function asks for, and reads what they answer; none starts a
// command. The cases that run the commit end to end through a daemon stand in
// `daemon-word.test.ts`, `daemon-word-panes.test.ts`,
// `daemon-branch-name.test.ts` and `chain-branch-name.test.ts`.
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { OwedWords } from "../src/daemon/decision-record-text";
import { nameOwed, nameRefusedSays, nameTurn, RENAMED_ROUTING_SUBJECT, wordCommit, wordSubject, wordTurn, wordTurnOpens } from "../src/daemon/word-commit";
import type { WhatRuns } from "../src/daemon/word-tries";

const WORKTREE = "/worktrees/worded";
const BRANCH = "owlery/worded";
const NAME = "1795330500-worded";
const PLACE = `agentory/threads/${NAME}`;
const DIRECTORY = join(WORKTREE, PLACE);
/** The words a record owes, none unless given. */
const owed = (given: Partial<OwedWords> = {}): OwedWords => ({ reversed: [], answered: [], taken: [], ...given });

describe("whether the branch's new name is owed", () => {
  /** A `routing.md` that names the branch given. */
  const routing = (branch: string): string => `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${branch} |\n`;

  it("is owed where the routing HEAD holds names another branch, and not where it names the work item's", () => {
    expect([nameOwed(routing("owlery/old-name"), BRANCH), nameOwed(routing(BRANCH), BRANCH)]).toEqual([true, false]);
  });

  it("is not owed where HEAD holds no routing, where the one it holds declares no branch, and for a work item with no branch", () => {
    expect([nameOwed(null, BRANCH), nameOwed("| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n", BRANCH), nameOwed(routing("owlery/old-name"), null)]).toEqual([false, false, false]);
  });
});

describe("what the commit's turn does before the record is read", () => {
  const ITEM = { item: { archivedAt: null } };
  /** Why nothing starts in the work item, with each ask noted in `read`. */
  const whyNoRun = (read: string[], why: string | null = null) => () => (read.push("whyNoRun"), why);

  it("does nothing where the store holds no work item, and for an archived one, without asking why nothing starts in it", () => {
    const read: string[] = [];
    expect([wordTurnOpens(undefined, whyNoRun(read)), wordTurnOpens({ item: { archivedAt: 1 } }, whyNoRun(read))]).toEqual([null, null]);
    expect(read).toEqual([]);
  });

  it("does nothing where nothing starts in the work item, and reads what is owed of it otherwise", () => {
    const refused: string[] = [];
    expect(wordTurnOpens(ITEM, whyNoRun(refused, "The work item's worktree is gone."))).toBeNull();
    const read: string[] = [];
    expect(wordTurnOpens(ITEM, whyNoRun(read))).toBe(ITEM);
    expect([refused, read]).toEqual([["whyNoRun"], ["whyNoRun"]]);
  });
});

describe("what the commit's turn does once it read what the record owes", () => {
  const IDLE: WhatRuns = { chain: false, works: false, paneStage: null };
  const READ = { text: "the record", words: owed({ reversed: [1] }) };
  /** What runs in the work item, with each read noted in `read`. */
  const runs = (read: string[], given: Partial<WhatRuns> = {}) => () => (read.push("runs"), { ...IDLE, ...given });

  it("does nothing where nothing is owed, where the work item has no directory of its own, and where it has no branch yet, without reading what runs", () => {
    const read: string[] = [];
    expect([wordTurn(null, BRANCH, DIRECTORY, runs(read)), wordTurn(READ, BRANCH, null, runs(read)), wordTurn(READ, null, DIRECTORY, runs(read))]).toEqual([{ is: "none" }, { is: "none" }, { is: "none" }]);
    expect(read).toEqual([]);
  });

  it("holds the words, and the branch's new name where it alone is owed, where the work item's chain runs and where a session of it works", () => {
    const name = { text: "the routing", words: owed() };
    for (const read of [READ, name]) expect([wordTurn(read, BRANCH, DIRECTORY, runs([], { chain: true })), wordTurn(read, BRANCH, DIRECTORY, runs([], { works: true }))]).toEqual([{ is: "held" }, { is: "held" }]);
  });

  it("is due where nothing holds the words, a pane's stage or a gate of the worktree among what does not, with the reading, the directory and the branch", () => {
    const read: string[] = [];
    const due = { is: "due", read: READ, directory: DIRECTORY, branch: BRANCH };
    expect(wordTurn(READ, BRANCH, DIRECTORY, runs(read))).toEqual(due);
    expect(wordTurn(READ, BRANCH, DIRECTORY, runs([], { paneStage: { kind: "gate", round: 1, since: 0 } }))).toEqual(due);
    expect(read).toEqual(["runs"]);
  });
});

describe("what the chain does at the top of its turn with the branch's new name", () => {
  const runs = (read: string[], works: boolean) => () => (read.push("runs"), { chain: true, works, paneStage: null });

  it("goes on where no name is owed, or the work item has no directory of its own or no branch, without reading what runs", () => {
    const read: string[] = [];
    expect([nameTurn(false, BRANCH, DIRECTORY, runs(read, true)), nameTurn(true, BRANCH, null, runs(read, true)), nameTurn(true, null, DIRECTORY, runs(read, true))]).toEqual([{ is: "goes on" }, { is: "goes on" }, { is: "goes on" }]);
    expect(read).toEqual([]);
  });

  it("commits the name though the chain itself runs, and turns to wait where a session of the work item began to work, with no stop and no stage (#1959, C6)", () => {
    expect(nameTurn(true, BRANCH, DIRECTORY, runs([], false))).toEqual({ is: "due", directory: DIRECTORY, branch: BRANCH });
    expect(nameTurn(true, BRANCH, DIRECTORY, runs([], true))).toEqual({ is: "turns" });
  });

  it("names the `routing.md` and what git said where the commit failed (#1959, C2)", () => {
    expect(nameRefusedSays(WORKTREE, DIRECTORY, "the hook says no")).toBe(`the branch's new name in ${PLACE}/routing.md was not committed: the hook says no`);
  });
});

describe("what the commit of the owed words writes", () => {
  it("commits the directory's `routing.md` alone where no word is owed, under the subject of a renamed branch and with the trailer that names the directory", () => {
    expect(wordCommit(WORKTREE, DIRECTORY, owed(), false)).toEqual({ paths: [`${PLACE}/routing.md`], subject: "chore: name the renamed branch in the work item's routing", trailer: `AICD-Routing: ${NAME}` });
    expect(RENAMED_ROUTING_SUBJECT).toBe("chore: name the renamed branch in the work item's routing");
  });

  it("commits the record alone where the routing is not owed, and the record and then the routing where it is, with the trailer that names the directory", () => {
    expect(wordCommit(WORKTREE, DIRECTORY, owed({ answered: [2] }), false)).toEqual({ paths: [`${PLACE}/decisions.md`], subject: "chore: record the person's answers", trailer: `AICD-Routing: ${NAME}` });
    expect(wordCommit(WORKTREE, DIRECTORY, owed({ answered: [2] }), true)).toEqual({ paths: [`${PLACE}/decisions.md`, `${PLACE}/routing.md`], subject: "chore: record the person's answers and the work item's routing", trailer: `AICD-Routing: ${NAME}` });
  });

  it("commits the frame's `questions.md` last where the rows of a framer's answers were written, with the routing before it where that is owed too, under the subject the words give", () => {
    expect(wordCommit(WORKTREE, DIRECTORY, owed({ answered: [2] }), false, true)).toEqual({ paths: [`${PLACE}/decisions.md`, `${PLACE}/frame/questions.md`], subject: "chore: record the person's answers", trailer: `AICD-Routing: ${NAME}` });
    expect(wordCommit(WORKTREE, DIRECTORY, owed({ answered: [2] }), true, true).paths).toEqual([`${PLACE}/decisions.md`, `${PLACE}/routing.md`, `${PLACE}/frame/questions.md`]);
  });
});

describe("the subject of the commit of the owed words", () => {
  const WORD = "chore: record the person's word";

  it("names the decision of one reversal alone, and is the person's word for two reversals, for a reversal beside an answer or a step, and for one with the routing", () => {
    expect(wordSubject(owed({ reversed: [3] }))).toBe("chore: record the person's reversal of decision 3");
    expect([owed({ reversed: [1, 3] }), owed({ reversed: [1], answered: [2] }), owed({ reversed: [1], taken: [4] })].map((words) => wordSubject(words))).toEqual([WORD, WORD, WORD]);
    expect(wordSubject(owed({ reversed: [3] }), true)).toBe(WORD);
  });

  it("is the person's answers for answers alone, one or more, and names the routing where the commit holds it too", () => {
    expect([wordSubject(owed({ answered: [2] })), wordSubject(owed({ answered: [2, 3] }))]).toEqual(["chore: record the person's answers", "chore: record the person's answers"]);
    expect(wordSubject(owed({ answered: [2, 3] }), true)).toBe("chore: record the person's answers and the work item's routing");
  });

  it("names the step of one step taken alone, and is the person's word for two steps, for a step beside an answer, and for one with the routing", () => {
    expect(wordSubject(owed({ taken: [4] }))).toBe("chore: record that the person took step 4");
    expect([owed({ taken: [4, 5] }), owed({ taken: [4], answered: [2] })].map((words) => wordSubject(words))).toEqual([WORD, WORD]);
    expect(wordSubject(owed({ taken: [4] }), true)).toBe(WORD);
  });
});
