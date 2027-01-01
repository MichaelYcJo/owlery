// layer: logic
// The person's change of a work item's route, decided from what the route's
// subject reads (`src/daemon/route-change.ts`): whether a change in the work
// item's view is taken, what the commit of a stored change does at its turn
// and what it writes, whether a pane's answer is kept, and what a change
// waits for as the lists carry it. Each case gives the functions what the
// subject reads, notes each read a function asks for, and reads what they
// answer; none starts a command. The cases that run the route end to end
// through a daemon stand in `daemon-route-commit.test.ts`,
// `daemon-route-commit-panes.test.ts`, `daemon-route-work-item.test.ts`,
// `daemon-route-work-item-panes.test.ts` and `chain-pane.test.ts`.
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { changedInView, dayOf, routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord, withAnswer, withBatchQuestion } from "../src/daemon/decision-record-text";
import type { RouteChange, StoredRoute } from "../src/daemon/repositories";
import { declaredBranch, routeRows, withBranch, withRouteJudgment } from "../src/daemon/routing-declaration";
import { type ChangeReads, type ChangedHeld, type RoutedItem, type RunsBeside, type TurnReads, changeTaken, commitPlan, commitTurn, heldSays, noRouteKeptSays, paneAnswerTaken, routeOwed, sameRoute, takenBack } from "../src/daemon/route-change";
import type { WhatRuns } from "../src/daemon/word-tries";

const NOW = Date.UTC(2026, 10, 30, 12);
const DAY = dayOf(NOW);
const WORKTREE = "/worktrees/routed";
const BRANCH = "owlery/routed";
const NAME = "1795925900-routed";
const PLACE = `agentory/threads/${NAME}`;
const DIRECTORY = join(WORKTREE, PLACE);
const FILE = join(DIRECTORY, "routing.md");
/** A routing that declares the whole Owl Chain and "Open the pull request", as a first chain start writes it. */
const ROUTED = routingText(NAME, BRANCH, DAY, null, { route: "whole", destination: "pull-request", answered: DAY });
const WHOLE: StoredRoute = { route: "whole", destination: "pull-request", answeredAt: 0 };
const ITEM: RoutedItem = { id: 7, archivedAt: null, branch: BRANCH, worktree: WORKTREE, pullRequest: null, route: WHOLE, routeChange: null };
const INSPECTION = { route: "inspection", destination: "pull-request" } as const;
const CHANGE: RouteChange = { grounds: "One file of copy.", at: NOW };
/** The sentence of a choice that names no route, as the view's change is refused with it. */
const namesNoRoute = (route: unknown): string => `${JSON.stringify(route)} names no route of a work item, so the route was not changed.`;

/** What a change's decision reads, as the subject would read it, with each read it asks for noted in `read` by its name. */
const changeReads = (read: string[], given: { item?: Partial<RoutedItem> | null; onOwlChain?: boolean; directories?: string[]; questions?: string; text?: string | null; goneByHand?: boolean } = {}): ChangeReads<ChangedHeld> => {
  const directories = given.directories ?? [DIRECTORY];
  return {
    workItem: (id) => {
      read.push("workItem");
      return given.item === null || id !== ITEM.id ? undefined : { item: { ...ITEM, ...given.item }, repository: { folder: "/repo" } };
    },
    goneByHand: () => (read.push("goneByHand"), given.goneByHand ?? false),
    onOwlChain: () => (read.push("onOwlChain"), given.onOwlChain ?? true),
    directories: () => (read.push("directories"), directories),
    directory: () => (read.push("directory"), directories.length === 1 ? directories[0]! : null),
    record: () => (read.push("record"), given.questions === undefined ? null : readDecisionRecord(given.questions)),
    fileText: (file) => (read.push(`fileText ${file}`), given.text === undefined ? ROUTED : given.text),
    now: () => (read.push("now"), NOW),
  };
};
/** The person's change of the route as the view sends it. */
const message = (route: unknown, grounds: unknown = "One file of copy.", workItemId: unknown = ITEM.id) => ({ workItemId, route, grounds });

describe("whether the person's change of the route in the work item's view is taken", () => {
  it("refuses a message of another shape and a choice that names no route, and grounds that are empty once trimmed, before it reads the work item", () => {
    const read: string[] = [];
    for (const route of [{ route: "chain", destination: "stop" }, { route: "review", destination: "pull-request" }, { route: "direct", destination: "stop" }, "whole"]) {
      expect(changeTaken(message(route), changeReads(read))).toEqual({ refused: namesNoRoute(route) });
    }
    expect(changeTaken(message(INSPECTION, "g", "7"), changeReads(read))).toEqual({ refused: namesNoRoute(INSPECTION) });
    expect(changeTaken(message(INSPECTION, "  \n "), changeReads(read))).toEqual({ refused: "Say why the route changes." });
    expect(changeTaken(message(INSPECTION, 3), changeReads(read))).toEqual({ refused: "Say why the route changes." });
    expect(read).toEqual([]);
  });

  it("refuses a work item the daemon keeps not, an archived one and one with no branch, reading nothing after the work item", () => {
    const refusals = [
      [null, "no work item 7"],
      [{ archivedAt: 1 }, "Work item 7 is archived. Restore it to change its route."],
      [{ branch: null }, "Nothing was written: the work item has no branch yet."],
    ] as const;
    for (const [item, says] of refusals) {
      const read: string[] = [];
      expect(changeTaken(message(INSPECTION), changeReads(read, { item }))).toEqual({ refused: says });
      expect(read).toEqual(["workItem"]);
    }
  });

  it("refuses a work item whose folder is gone by hand with the folder's name, before it reads the repository (#1922, C1)", () => {
    const read: string[] = [];
    expect(changeTaken(message(INSPECTION), changeReads(read, { goneByHand: true }))).toEqual({ refused: `Nothing was written into the work item, since its folder ${WORKTREE} is gone. Once its worktree stands there again on its branch, send again what was not written.` });
    expect(read).toEqual(["workItem", "goneByHand"]);
  });

  it("refuses a repository off the Owl Chain, and a work item whose pull request merged, before it reads the worktree's records", () => {
    const off: string[] = [];
    expect(changeTaken(message(INSPECTION), changeReads(off, { onOwlChain: false }))).toEqual({ refused: "The repository is not on the Owl Chain, so the work item has no route to change." });
    const merged: string[] = [];
    expect(changeTaken(message(INSPECTION), changeReads(merged, { item: { pullRequest: { state: "merged", number: 4 } } }))).toEqual({ refused: "The work item's pull request #4 merged, so no step of its route is left to run." });
    expect([off, merged]).toEqual([["workItem", "goneByHand", "onOwlChain"], ["workItem", "goneByHand", "onOwlChain"]]);
    expect(changeTaken(message(INSPECTION), changeReads([], { item: { pullRequest: { state: "open", number: 4 } } }))).toMatchObject({ route: INSPECTION });
  });

  it("refuses the direct route where the records stand, and two directories that name the branch, naming them, before it reads the record", () => {
    const direct: string[] = [];
    expect(changeTaken(message({ route: "direct", destination: null }), changeReads(direct))).toEqual({ refused: `The work item's records stand in ${PLACE}, and the direct route makes none, so Owlery does not change it to the direct route.` });
    const earlier = join(WORKTREE, "agentory", "threads", "1795000000-earlier");
    const two: string[] = [];
    expect(changeTaken(message(INSPECTION), changeReads(two, { directories: [earlier, DIRECTORY] }))).toEqual({ refused: `Two directories of the worktree's records name the branch ${BRANCH}: agentory/threads/1795000000-earlier and ${PLACE}. Owlery cannot tell which is the work item's, so it does not change its route.` });
    expect([direct, two]).toEqual([["workItem", "goneByHand", "onOwlChain", "directories"], ["workItem", "goneByHand", "onOwlChain", "directories"]]);
  });

  it("refuses where the record holds an open question of the batch that sets the route, which the person answers there, before it reads the routing, and takes the change once that question stands answered", () => {
    const question = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [{ label: "Whole Owl Chain", implies: "" }, { label: "Inspection only", implies: "" }], default: "Whole Owl Chain" };
    const read: string[] = [];
    expect(changeTaken(message(INSPECTION), changeReads(read, { questions: withBatchQuestion("", question) }))).toEqual({ refused: "The work item's batch asks its route. Answer it there." });
    expect(read).toEqual(["workItem", "goneByHand", "onOwlChain", "directories", "directory", "record"]);
    // A question of the batch that sets something else is no refusal.
    expect(changeTaken(message(INSPECTION), changeReads([], { questions: withBatchQuestion("", { ...question, sets: null }) }))).toMatchObject({ route: INSPECTION });
    // The batch's answer took the question, so the person's change of the view is the next word on the route.
    expect(changeTaken(message(INSPECTION), changeReads([], { questions: withAnswer(withBatchQuestion("", question), 1, "Whole Owl Chain") }))).toMatchObject({ route: INSPECTION });
  });

  it("refuses a routing in the worktree the writer cannot rewrite, with the writer's reason", () => {
    const twice = ROUTED.replace("| Merge | the person |\n", "| Merge | the person |\n| Merge | Owlery |\n");
    expect(changeTaken(message(INSPECTION), changeReads([], { text: twice }))).toEqual({ refused: `${PLACE}/routing.md cannot take the change: the routing's rows cannot be rewritten to the route: a row is written twice, or stands where a renderer hides it.` });
  });

  it("refuses a choice whose rows, `route` block and destination the routing holds already, with the merge granted in the stored route as the choice grants it (#393 scenario 30)", () => {
    expect(changeTaken(message({ route: "whole", destination: "pull-request" }), changeReads([]))).toEqual({ refused: 'The work item\'s route is already "Whole Owl Chain" and "Open the pull request".' });
    // A route left to the orchestrator holds the block that waits for the judgment, so once written the same change again is none.
    const left = changedInView(ROUTED, { route: "left", destination: "pull-request" }, "The orchestrator reads the diff.", DAY);
    expect(changeTaken(message({ route: "left", destination: "pull-request" }), changeReads([], { text: left }))).toEqual({ refused: 'The work item\'s route is already "Leave it to the orchestrator" and "Open the pull request".' });
    // A judged block is never the same as the one the change writes, which asks the judgment again.
    const judged = withRouteJudgment(left, { review: "through the review chain", inspection: "the inspector" }, { day: DAY, read: "0123456789abcdef0123456789abcdef01234567", by: "orchestrator", grounds: "One heading's words change." });
    expect(changeTaken(message({ route: "left", destination: "pull-request" }), changeReads([], { text: judged }))).toMatchObject({ route: { route: "left" } });
    // The view's writer never writes a judged block, so only two readings that each hold one show that such a block is never the same.
    expect([sameRoute(routeRows(judged), routeRows(judged)), sameRoute(routeRows(left), routeRows(left)), sameRoute(null, routeRows(left))]).toEqual([false, true, false]);
    // The merge reads the stored answer alone: the same rows are a change where the stored route does not grant what the choice grants.
    const merging = changedInView(ROUTED, { route: "whole", destination: "merge" }, "Merge once it clears.", DAY);
    const toMerge = message({ route: "whole", destination: "merge" });
    expect(changeTaken(toMerge, changeReads([], { text: merging, item: { route: { ...WHOLE, destination: "merge" } } }))).toEqual({ refused: 'The work item\'s route is already "Whole Owl Chain" and "Merge into the work item\'s base".' });
    expect(changeTaken(toMerge, changeReads([], { text: merging }))).toMatchObject({ route: { destination: "merge" } });
    // Where the run opens the pull request, a `Merge` row the routing holds otherwise is a change, whatever the stored route grants.
    expect(changeTaken(toMerge, changeReads([], { item: { route: { ...WHOLE, destination: "merge" } } }))).toMatchObject({ route: { destination: "merge" } });
  });

  it("takes a choice the routing holds already while an earlier change waits for its commit, as where the person takes that change back, since the commit would write the change over it (issue #2200)", () => {
    const waiting = { route: { ...WHOLE, ...INSPECTION }, routeChange: CHANGE };
    expect(changeTaken(message({ route: "whole", destination: "pull-request" }, "No, the whole chain."), changeReads([], { item: waiting }))).toMatchObject({ route: { route: "whole", destination: "pull-request" }, said: "No, the whole chain." });
    // With no directory the stored route is compared, which is the change that waits.
    expect(changeTaken(message({ route: "whole", destination: "pull-request" }), changeReads([], { directories: [], item: waiting }))).toMatchObject({ route: { route: "whole" } });
    expect(changeTaken(message(INSPECTION), changeReads([], { directories: [], item: waiting }))).toEqual({ refused: 'The work item\'s route is already "Inspection only" and "Open the pull request".' });
  });

  it("refuses where no directory stands a choice the stored route holds already, the direct route named by its label alone, and takes the same route with another destination", () => {
    const none: string[] = [];
    expect(changeTaken(message({ route: "whole", destination: "pull-request" }), changeReads(none, { directories: [] }))).toEqual({ refused: 'The work item\'s route is already "Whole Owl Chain" and "Open the pull request".' });
    expect(none).toEqual(["workItem", "goneByHand", "onOwlChain", "directories", "directory", "record"]);
    expect(changeTaken(message({ route: "direct", destination: null }), changeReads([], { directories: [], item: { route: { route: "direct", destination: null, answeredAt: 0 } } }))).toEqual({ refused: 'The work item\'s route is already "Direct, no records".' });
    expect(changeTaken(message(INSPECTION), changeReads([], { directories: [] }))).toMatchObject({ route: INSPECTION });
    expect(changeTaken(message(INSPECTION), changeReads([], { directories: [], item: { route: null } }))).toMatchObject({ route: INSPECTION });
    expect(changeTaken(message({ route: "whole", destination: "stop" }), changeReads([], { directories: [] }))).toMatchObject({ route: { route: "whole", destination: "stop" } });
  });

  it("takes a change, with the work item and the grounds trimmed, after reading the routing of the work item's directory and the clock", () => {
    const read: string[] = [];
    const taken = changeTaken(message(INSPECTION, "  One file of copy.\n "), changeReads(read));
    expect(taken).toEqual({ held: { item: ITEM, repository: { folder: "/repo" } }, route: INSPECTION, said: "One file of copy." });
    expect(read).toEqual(["workItem", "goneByHand", "onOwlChain", "directories", "directory", "record", `fileText ${FILE}`, "now"]);
  });
});

describe("what the commit's turn does before git says where the worktree stands", () => {
  const OWED: RoutedItem = { ...ITEM, routeChange: CHANGE };
  const IDLE: WhatRuns = { chain: false, works: false, paneStage: null };
  /** What the turn reads, with each read it asks for noted in `read` by its name. */
  const turnReads = (read: string[], item: RoutedItem | undefined, given: { closing?: boolean; whyNoRun?: string | null; runs?: Partial<WhatRuns> } = {}): TurnReads<{ item: RoutedItem }> => ({
    held: item === undefined ? undefined : { item },
    closing: () => (read.push("closing"), given.closing ?? false),
    whyNoRun: () => (read.push("whyNoRun"), given.whyNoRun ?? null),
    runs: () => (read.push("runs"), { ...IDLE, ...given.runs }),
  });

  it("owes nothing where the store holds no work item or no change of it, reading nothing more", () => {
    const read: string[] = [];
    expect([commitTurn(turnReads(read, undefined), false), commitTurn(turnReads(read, ITEM), false)]).toEqual([{ is: "owed-none" }, { is: "owed-none" }]);
    expect(read).toEqual([]);
  });

  it("leaves the change where the daemon's close began, without asking why nothing runs, and where nothing starts in the work item, an archived one among them", () => {
    const closing: string[] = [];
    expect(commitTurn(turnReads(closing, OWED, { closing: true }), false)).toEqual({ is: "left" });
    const archived: string[] = [];
    expect(commitTurn(turnReads(archived, { ...OWED, archivedAt: 1 }, { whyNoRun: "Work item 7 is archived." }), false)).toEqual({ is: "left" });
    expect([closing, archived]).toEqual([["closing"], ["closing", "whyNoRun"]]);
  });

  it("drops a change whose pull request merged at the change's clock, before it reads what runs", () => {
    const read: string[] = [];
    expect(commitTurn(turnReads(read, { ...OWED, pullRequest: { state: "merged", number: 4 } }), false)).toEqual({ is: "dropped", at: NOW });
    expect(read).toEqual(["closing", "whyNoRun"]);
  });

  it("leaves a change of a work item with no branch or no route, which no taken change stores", () => {
    expect([commitTurn(turnReads([], { ...OWED, branch: null }), false), commitTurn(turnReads([], { ...OWED, route: null }), false)]).toEqual([{ is: "left" }, { is: "left" }]);
  });

  it("holds the change where a session of the work item works, where a pane's stage stands, and where the chain runs outside the chain's own turn", () => {
    for (const runs of [{ works: true }, { paneStage: { kind: "gate", round: 1, since: 0 } as const }, { chain: true }]) {
      expect(commitTurn(turnReads([], OWED, { runs }), false)).toEqual({ is: "held" });
    }
  });

  it("is due where nothing holds it, and at the chain's own turn while the chain runs, with the work item and its change", () => {
    const read: string[] = [];
    const due = { is: "due", held: { item: OWED }, branch: BRANCH, route: WHOLE, change: CHANGE };
    expect(commitTurn(turnReads(read, OWED), false)).toEqual(due);
    expect(commitTurn(turnReads([], OWED, { runs: { chain: true } }), true)).toEqual(due);
    expect(read).toEqual(["closing", "whyNoRun", "runs"]);
  });
});

describe("what the commit of a change that is due writes", () => {
  const DUE = { worktree: WORKTREE, branch: BRANCH, route: INSPECTION };
  /** What the plan reads in the worktree, with each read it asks for noted in `read`. */
  const planReads = (read: string[], text: string | null | Error = ROUTED, directories: string[] = []) => ({
    fileText: (file: string) => {
      read.push(`fileText ${file}`);
      if (text instanceof Error) throw text;
      return text;
    },
    directories: () => (read.push("directories"), directories),
  });
  const NONE = { is: "none" } as const;
  /** What the routing holds beside the head's, as `own-routing.ts#routingStands` gives it for the text. */
  const holds = (is: "same" | "own" | "other", text: string) => ({ is, head: is === "same" ? text : ROUTED, text });
  const WRITTEN = "| Review | straight to the PR |\n| Destination | open the pull request |\n| Inspection | the inspector |\n";
  const SAID = `Changed ${DAY} by the person, in the work item's view: "Inspection only" and "Open the pull request". Grounds: One file of copy.\n`;

  it("fails with git's reason the worktree takes no commit, reading nothing of it", () => {
    const read: string[] = [];
    expect(commitPlan(DUE, CHANGE, DIRECTORY, "a rebase is under way in the worktree", NONE, null, planReads(read))).toEqual({ is: "failed", said: "a rebase is under way in the worktree" });
    expect(read).toEqual([]);
  });

  it("writes nothing for the direct route, which makes no records, where a directory stands and where none does", () => {
    const read: string[] = [];
    const direct = { ...DUE, route: { route: "direct", destination: null } as const };
    expect([commitPlan(direct, CHANGE, DIRECTORY, null, NONE, null, planReads(read)), commitPlan(direct, CHANGE, null, null, NONE, null, planReads(read))]).toEqual([{ is: "none" }, { is: "none" }]);
    expect(read).toEqual([]);
  });

  it("writes the change over the routing as the worktree holds it, a rename's `Branch` row that no commit holds staying under it, with the text before, the subject and the trailer that names the directory (#393 scenario 19)", () => {
    const read: string[] = [];
    const renamed = withBranch(ROUTED, "owlery/second-name");
    const plan = commitPlan(DUE, CHANGE, DIRECTORY, null, holds("own", renamed), null, planReads(read, renamed));
    expect(plan).toMatchObject({ is: "write", file: FILE, before: renamed, path: `${PLACE}/routing.md`, subject: "chore: record the person's change of the work item's route", trailer: `AICD-Routing: ${NAME}` });
    const text = plan.is === "write" ? plan.text : "";
    expect([text.includes("| Branch | owlery/second-name |\n"), text.includes(WRITTEN), text.includes(`\n\n${SAID}`)]).toEqual([true, true, true]);
    expect(read).toEqual([`fileText ${FILE}`]);
  });

  it("fails with a sentence that names the file where the routing holds a change Owlery did not write, and where the file holds another text than git was asked about (#2037 S18)", () => {
    const edited = `${ROUTED}A note the person wrote.\n`;
    const waits = { is: "failed", said: `${PLACE}/routing.md holds a change Owlery did not write: commit the file, or take out that change alone, since the file can also hold what Owlery wrote there for you` };
    expect(commitPlan(DUE, CHANGE, DIRECTORY, null, holds("other", edited), null, planReads([], edited))).toEqual(waits);
    expect(commitPlan(DUE, CHANGE, DIRECTORY, null, holds("same", ROUTED), null, planReads([], edited))).toEqual(waits);
  });

  it("writes the change over a routing a pane declared with the old answer while the change waited, naming the change's day and grounds (#393 scenario 27)", () => {
    const declaredByPane = routingText(NAME, BRANCH, DAY, null, { route: "whole", destination: "pull-request", answered: DAY, in: "pane" });
    const plan = commitPlan(DUE, { grounds: CHANGE.grounds, at: NOW + 86_400_000 }, DIRECTORY, null, NONE, null, planReads([], declaredByPane));
    const text = plan.is === "write" ? plan.text : "";
    expect([text.includes(WRITTEN), text.includes(`Changed ${dayOf(NOW + 86_400_000)} by the person, in the work item's view: "Inspection only" and "Open the pull request". Grounds: One file of copy.\n`)]).toEqual([true, true]);
  });

  it("gives a routing that holds the change already, left by a failed commit during which the file was edited, no second line of it once the edit is taken out or committed, and one that holds the same route for other grounds its line (#1936, W2, #2037 S18)", () => {
    const first = commitPlan(DUE, CHANGE, DIRECTORY, null, holds("same", ROUTED), null, planReads([], ROUTED));
    const held = first.is === "write" ? first.text : "";
    expect(commitPlan(DUE, CHANGE, DIRECTORY, null, holds("own", held), null, planReads([], held))).toMatchObject({ is: "write", before: held, text: held });
    const edited = `${held}A note the person wrote.\n`;
    expect(commitPlan(DUE, CHANGE, DIRECTORY, null, holds("same", edited), null, planReads([], edited))).toMatchObject({ is: "write", before: edited, text: edited });
    const other = commitPlan(DUE, { ...CHANGE, grounds: "Two files." }, DIRECTORY, null, holds("same", edited), null, planReads([], edited));
    expect(other.is === "write" ? other.text : "").toBe(`${edited}\n${SAID.replace("One file of copy.", "Two files.")}`);
  });

  it("fails where the writer cannot rewrite the routing the worktree holds, and where its read throws, with the writer's or the read's reason", () => {
    const twice = ROUTED.replace("| Merge | the person |\n", "| Merge | the person |\n| Merge | the person |\n");
    expect(commitPlan(DUE, CHANGE, DIRECTORY, null, NONE, null, planReads([], twice))).toEqual({ is: "failed", said: `${PLACE}/routing.md cannot take the change: the routing's rows cannot be rewritten to the route: a row is written twice, or stands where a renderer hides it.` });
    expect(commitPlan(DUE, CHANGE, DIRECTORY, null, NONE, null, planReads([], new Error("the file is a link.\n")))).toEqual({ is: "failed", said: `${PLACE}/routing.md cannot take the change: the file is a link.` });
  });

  it("fails where no one directory names the branch and two do, which a directory written after the change was stored makes (#393 round 1, finding 2)", () => {
    const read: string[] = [];
    expect(commitPlan(DUE, CHANGE, null, null, NONE, null, planReads(read, ROUTED, [DIRECTORY, `${DIRECTORY}-again`]))).toEqual({ is: "failed", said: `two directories of the worktree's records name the branch ${BRANCH}` });
    expect(read).toEqual(["directories"]);
  });

  it("declares the directory where none names the branch, with the new answer given in the view on the change's day and its grounds", () => {
    const read: string[] = [];
    expect(commitPlan(DUE, CHANGE, null, null, NONE, null, planReads(read))).toEqual({ is: "declare", answer: { route: "inspection", destination: "pull-request", answered: DAY, in: "view" }, grounds: "One file of copy." });
    expect(read).toEqual(["directories"]);
  });
});

describe("what a failed commit of a change writes back", () => {
  const NEW = "owlery/second-name";
  const plan = commitPlan({ worktree: WORKTREE, branch: BRANCH, route: INSPECTION }, CHANGE, DIRECTORY, null, { is: "none" }, null, { fileText: () => ROUTED, directories: () => [] });
  const written = plan.is === "write" ? plan.text : "";

  it("is the text before the change where the file stands as the change wrote it, and that text with the branch's new name where a rename wrote it meanwhile (#1936, W1)", () => {
    expect(written).not.toBe(ROUTED);
    expect([takenBack(ROUTED, written, written), takenBack(ROUTED, written, withBranch(written, NEW))]).toEqual([ROUTED, withBranch(ROUTED, NEW)]);
  });

  it("is the text before the change too where a hook changed white space alone: a line wrapped, blank lines, line ends and the end of the file, with a rename beside it or without, and nothing where it joined two words (#1248)", () => {
    const formatted = `\n${written.replaceAll("\n", "\r\n").replace("by the person, in", "by the person,\r\n  in")}\r\n\r\n`;
    expect(formatted).toContain("by the person,\r\n  in");
    expect([formatted, withBranch(formatted, NEW), written.replace("the person", "theperson")].map((now) => takenBack(ROUTED, written, now))).toEqual([ROUTED, withBranch(ROUTED, NEW), null]);
    // A row broken across lines names no branch any more, and the words are still the change's own.
    const broken = written.replace("| Branch |", "| Branch\n|");
    expect([declaredBranch(broken), takenBack(ROUTED, written, broken)]).toEqual([null, ROUTED]);
    // A plan names no branch, and one a branch's row was written into was edited otherwise.
    expect([takenBack("a\nb: #7\n", "a\nb: none\n", "a\n\nb:  none"), takenBack("a\nb: #7\n", "a\nb: none\n", "a\nc\nb: none\n"), takenBack("a\nb: #7\n", "a\nb: none\n", ROUTED)]).toEqual(["a\nb: #7\n", null, null]);
  });

  it("is nothing where the file was edited otherwise, with a rename beside the edit or without, no longer reads as a routing, is gone or cannot be read (W2)", () => {
    const edited = `${written}A note the person wrote.\n`;
    expect([edited, withBranch(edited, NEW), ROUTED, "A note.\n", null].map((now) => takenBack(ROUTED, written, now))).toEqual([null, null, null, null, null]);
  });
});

describe("whether a pane's answer is kept as the work item's route", () => {
  it("refuses a choice that names no route, whether or not a route stands, and the merge, which only Owlery's window grants (scenario 5)", () => {
    expect(paneAnswerTaken(null, { route: "review", destination: "pull-request" })).toEqual({ refused: '{"route":"review","destination":"pull-request"} names no route of a work item, so no route is kept.' });
    expect(paneAnswerTaken(WHOLE, { route: "chain", destination: "stop" })).toEqual({ refused: '{"route":"chain","destination":"stop"} names no route of a work item, so no route is kept.' });
    expect(paneAnswerTaken(null, { route: "whole", destination: "merge" })).toEqual({ refused: "Owlery merges a pull request only where the person chose it in Owlery's window, so a pane keeps no merge." });
    expect(noRouteKeptSays({ route: "whole", destination: "stop" })).toBe('{"route":"whole","destination":"stop"} names no route of a work item, so no route is kept.');
  });

  it("refuses where a route stands, naming it by its label and the menu's \"Route…\" (scenario 5)", () => {
    expect(paneAnswerTaken({ route: "review", destination: "stop", answeredAt: 0, in: "pane" }, { route: "whole", destination: "pull-request" })).toEqual({ refused: 'The work item\'s route stands: "Review only". The person changes it with "Route…" in the work item\'s menu.' });
    expect(paneAnswerTaken({ route: "direct", destination: null, answeredAt: 0 }, { route: "inspection", destination: "stop" })).toEqual({ refused: 'The work item\'s route stands: "Direct, no records". The person changes it with "Route…" in the work item\'s menu.' });
  });

  it("keeps the choice where no route stands", () => {
    expect(paneAnswerTaken(null, { route: "review", destination: "stop" })).toEqual({ choice: { route: "review", destination: "stop" } });
    expect(paneAnswerTaken(null, { route: "direct", destination: null })).toEqual({ choice: { route: "direct", destination: null } });
  });
});

describe("what a change of the route waits for, as the lists carry it", () => {
  const REFUSED: RouteChange = { ...CHANGE, refused: "the hook says no" };
  const IDLE: WhatRuns = { chain: false, works: false, paneStage: null };

  it("waits for nothing where no change is owed and where the work item is archived, reading nothing of what runs (#393 scenario 33)", () => {
    const runs = (): WhatRuns => {
      throw new Error("what runs was read");
    };
    expect([routeOwed({ archivedAt: null, routeChange: null }, runs), routeOwed({ archivedAt: 1, routeChange: REFUSED }, runs)]).toEqual([null, null]);
  });

  it("waits for a session while one works, for the reason the store keeps of the last failed try, and for nothing before a try failed", () => {
    const [owed, refused] = [CHANGE, REFUSED].map((routeChange) => ({ archivedAt: null, routeChange })) as [Parameters<typeof routeOwed>[0], Parameters<typeof routeOwed>[0]];
    expect(routeOwed(refused, () => ({ ...IDLE, works: true }))).toEqual({ waits: "session", why: "a session of the work item, or an agent it started, is working" });
    expect(routeOwed(owed, () => ({ ...IDLE, chain: true }))).toEqual({ waits: "session", why: "a stage of the work item's chain is running" });
    expect(routeOwed(refused, () => IDLE)).toEqual({ waits: "retry", why: "the hook says no" });
    expect(routeOwed(owed, () => IDLE)).toBeNull();
  });
});

describe("what the session of a pane that asks for the commit is told holds it", () => {
  const IDLE: RunsBeside = { chain: false, works: false, paneStage: null, own: false };
  const stage = (kind: "gate" | "round") => ({ paneStage: { kind, round: 1, since: 0 } });

  it("is the first of what holds the commit, in whole sentences: why nothing runs, the daemon's chain, an agent of the session's own with what the session does, another session, the gate, another pane's stage, records left unfinished, and the reason the last try failed for (issue #2200, S15, S16)", () => {
    expect([
      heldSays("its folder is gone. ", { ...IDLE, chain: true }, null),
      heldSays(null, { ...IDLE, chain: true, works: true, own: true }, null),
      heldSays(null, { ...IDLE, works: true, own: true, ...stage("gate") }, null),
      heldSays(null, { ...IDLE, works: true, ...stage("gate") }, null),
      heldSays(null, { ...IDLE, ...stage("gate"), recordsLeft: true }, null),
      heldSays(null, { ...IDLE, ...stage("round"), recordsLeft: true }, null),
      heldSays(null, { ...IDLE, recordsLeft: true }, "the hook says no"),
      heldSays(null, IDLE, "the hook says no.\n"),
      heldSays(null, IDLE, null),
    ]).toEqual([
      "Nothing runs in the work item now: its folder is gone.",
      "Owlery itself runs a stage of the work item's chain, outside your session.",
      "An agent that your session started has not ended. Wait until it has, and record its answer first where it is a stage's.",
      "Another session of the work item, or an agent it started, is working.",
      "The worktree's broad gate is running or waits for its turn.",
      "Another pane of the work item runs a stage of its chain.",
      "The last stage of the chain that Owlery runs itself left the work item's records unfinished, and Owlery puts them right first, once the person starts that chain again in Owlery.",
      "The commit failed: the hook says no.",
      "Owlery could not commit it, and tries again by itself.",
    ]);
  });
});
