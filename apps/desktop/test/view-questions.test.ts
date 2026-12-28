// layer: logic
import { describe, expect, it } from "vitest";
import { approvalPlaces } from "../src/renderer/view/approval-line";
import { viewFacts } from "../src/renderer/view/facts";
import { inboxGroups, inboxLine, inboxSummary, stateWithAge, workItemEntries } from "../src/renderer/view/line";
import { batchWait } from "../src/shared/line-state";
import { batchNotifications, parkNotifications } from "../src/shared/notices";
import { ANSWER_AFTER_MERGE_SAYS, answerAfterMergeSays, answersFor, askedSection, batchAnswers, batchSection, questionKey, questionsCount, questionScreen } from "../src/renderer/view/questions";
import { parkedWith } from "../src/shared/work-item-reads";
import { requestBatch } from "../src/shared/batch";
import type { Look } from "../src/shared/protocol";
import type { Chain } from "../src/shared/protocol-chain";
import type { Question } from "../src/shared/protocol-decisions";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { KINDS, LOGIN, SEARCH, session, lineAge, secondRow } from "./view-fixtures";

describe("a work item parked with its questions", () => {
  const MINUTE = 60_000;
  const NOW = 100 * MINUTE;
  const BASE: Question = { id: 1, asks: "Which base does the branch start from?", grounds: "No document names the base of a hotfix.", by: "inspector", options: [{ label: "main", implies: "The release's fixes are not in it." }, { label: "release/v0.0.2", implies: "It merges after the release." }], default: "release/v0.0.2", answer: null, since: NOW - 12 * MINUTE };
  const FREE: Question = { id: 2, asks: "What should the screen be called?", grounds: "No document names it.", by: "inspector", options: [], default: null, answer: null, since: NOW - 10 * MINUTE };
  const OPEN: Question = { id: 3, asks: "Squash or merge?", grounds: "The repository's config names neither.", by: null, options: [{ label: "squash", implies: "" }, { label: "merge", implies: "Every commit stays." }], default: null, answer: null, since: null };
  const TYPED = "둘 다 아니고, 세 번째 방법으로";
  const ANSWERED: Question[] = [{ ...BASE, answer: "main", since: NOW - 4 * MINUTE }, { ...FREE, answer: TYPED, since: NOW - 3 * MINUTE }];
  const PARKED: WorkItem = { ...LOGIN, questions: [BASE, FREE] };
  const DONE: WorkItem = { ...LOGIN, questions: ANSWERED };
  /** A work item whose record holds two answered questions and one that a later park added. */
  const AGAIN: WorkItem = { ...LOGIN, questions: [...ANSWERED, { ...OPEN, since: NOW - MINUTE }] };
  const working = session(2, { state: "working", stateSince: NOW - 40 * MINUTE, stateText: "Running the tests" });
  /** A work item as a daemon of a build before the questions sends it. */
  const { questions: _questions, unread: _unread, ...BEFORE } = LOGIN;
  const EARLIER = BEFORE as WorkItem;

  it("gives a parked work item's line the state waiting, whatever its panes say, so that the inbox's sentence counts it among those that need the person and it stands in that group, and the state its panes give once it is answered", () => {
    for (const sessions of [[], [working], [session(2, { state: "finished" })], [session(2, { state: "waiting" })]]) {
      expect(inboxLine(PARKED, sessions, KINDS).state).toBe("waiting");
      expect(inboxLine(DONE, sessions, KINDS)).toEqual(inboxLine(LOGIN, sessions, KINDS));
      // One open question beside the answered ones parks the work item again.
      expect(inboxLine(AGAIN, sessions, KINDS).state).toBe("waiting");
    }
    const entries = workItemEntries([SEARCH, PARKED], [working, session(3, { workItemId: 2, state: "working" })], KINDS);
    expect(inboxSummary(entries.map((entry) => entry.line))).toBe("1 needs you, 1 working");
    expect(inboxGroups(entries).map((group) => [group.heading, group.entries.map((entry) => entry.workItem.id)])).toEqual([["Needs you", [1]], ["Working", [2]]]);
    expect(inboxSummary(workItemEntries([SEARCH, DONE], [working, session(3, { workItemId: 2, state: "working" })], KINDS).map((entry) => entry.line))).toBe("2 working");
  });

  it("says a parked work item's first question in its line's second row, with how many more it waits on, before what its agent says, and what the line said before once it is answered or while a search is typed", () => {
    expect(secondRow(PARKED, working, false)).toEqual({ says: "question", text: "Which base does the branch start from? (and 1 more question)" });
    expect(secondRow({ ...LOGIN, questions: [BASE, FREE, OPEN] }, undefined, false)).toEqual({ says: "question", text: "Which base does the branch start from? (and 2 more questions)" });
    expect(secondRow({ ...LOGIN, questions: [{ ...FREE, id: 1 }] }, working, false)).toEqual({ says: "question", text: "What should the screen be called?" });
    expect(secondRow(DONE, working, false)).toEqual({ says: "state", text: "Running the tests" });
    // The answered questions are not counted among the ones it waits on.
    expect(secondRow(AGAIN, working, false)).toEqual({ says: "question", text: "Squash or merge?" });
    expect(secondRow(PARKED, working, true)).toEqual({ says: "branch", text: "owlery/fix-the-login-bug" });
  });

  it("counts a parked work item's age from the earliest time among its open questions, the answered ones' and a question with no time left out, and the age of any other from its pane's state", () => {
    expect(lineAge(PARKED, working)).toBe(NOW - 12 * MINUTE);
    expect(lineAge({ ...LOGIN, questions: [OPEN, FREE, BASE] }, working)).toBe(NOW - 12 * MINUTE);
    expect(lineAge(AGAIN, working)).toBe(NOW - MINUTE);
    expect(lineAge({ ...LOGIN, questions: [OPEN] }, working)).toBeNull();
    expect(lineAge(PARKED, undefined)).toBe(NOW - 12 * MINUTE);
    expect(lineAge(DONE, working)).toBe(NOW - 40 * MINUTE);
    expect(lineAge(LOGIN, working)).toBe(NOW - 40 * MINUTE);
    expect([lineAge(DONE, undefined), lineAge(LOGIN, session(2))]).toEqual([null, null]);
    expect(stateWithAge(inboxLine(PARKED, [working], KINDS).state, lineAge(PARKED, working), NOW)).toBe("Needs you, 12 min");
  });

  it("gives the section of a parked work item its head and how long ago the first question was asked, and every question with who asked where the record says it, its grounds, its options, what each implies, the mark of its default and the default as the option chosen", () => {
    expect(askedSection({ ...LOGIN, questions: [BASE, FREE, OPEN] }, NOW, null)).toEqual({
      head: "Waiting for your answer",
      age: "Asked 12 min ago",
      parked: true,
      key: "1:open:1,2,3",
      questions: [
        { id: 1, asks: "Which base does the branch start from?", by: "Asked by inspector", grounds: "Grounds: No document names the base of a hotfix.", options: [{ label: "main", implies: "The release's fixes are not in it.", mark: "" }, { label: "release/v0.0.2", implies: "It merges after the release.", mark: "Default" }], chosen: 1, answer: null },
        { id: 2, asks: "What should the screen be called?", by: "Asked by inspector", grounds: "Grounds: No document names it.", options: [], chosen: null, answer: null },
        { id: 3, asks: "Squash or merge?", by: "", grounds: "Grounds: The repository's config names neither.", options: [{ label: "squash", implies: "", mark: "" }, { label: "merge", implies: "Every commit stays.", mark: "" }], chosen: null, answer: null },
      ],
    });
    // A look does not end a park: the open questions are listed whatever the look holds.
    expect(askedSection(PARKED, NOW, { at: 1000, sessions: [], workItems: [PARKED] })?.key).toBe("1:open:1,2");
    expect(askedSection(PARKED, NOW, { at: 1000, sessions: [], workItems: [DONE] })?.key).toBe("1:open:1,2");
  });

  it("says by the press of a merged work item's open questions that no settle reads the answers, where a question that still keeps a directory is answered and which commit is read there, and says it before no merge, of no answered question and in no repository without a settle (#2023, S7)", () => {
    const of = (questions: Question[], state: "open" | "merged") => ({ ...LOGIN, questions, pullRequest: { state } as WorkItem["pullRequest"] });
    expect(answerAfterMergeSays(of([BASE], "merged"), true)).toBe(ANSWER_AFTER_MERGE_SAYS);
    expect(ANSWER_AFTER_MERGE_SAYS).toBe("The work item has merged, and no settle reads an answer given here. A question that still keeps a directory is answered in \"Settle the records…\" of the repository's menu, which reads the commit the main checkout stands at.");
    expect([answerAfterMergeSays(of([BASE], "open"), true), answerAfterMergeSays(of([{ ...BASE, answer: "main" }], "merged"), true), answerAfterMergeSays(of([BASE], "merged"), false)]).toEqual(["", "", ""]);
  });

  it("lists an answered question until the look holds it as answered for its work item: every one while the window holds no look, the ones the look holds open or not at all otherwise, and no section once the look holds each as answered", () => {
    const look = (...workItems: WorkItem[]): Look => ({ at: 1000, sessions: [], workItems });
    const shown = (held: Look | null) => askedSection(DONE, NOW, held)?.questions.map(({ id }) => id) ?? null;
    expect(shown(null)).toEqual([1, 2]);
    // The look was recorded while the work item was parked, or before it was, or does not hold the work item.
    expect(shown(look(PARKED))).toEqual([1, 2]);
    expect(shown(look(LOGIN))).toEqual([1, 2]);
    expect(shown(look(SEARCH))).toEqual([1, 2]);
    // The look holds one of the two as answered: the other alone is listed, and the age is its own.
    const half = look({ ...LOGIN, questions: [ANSWERED[0]!, FREE] });
    expect(askedSection(DONE, NOW, half)).toMatchObject({ head: "Answered", age: "Answered 3 min ago", key: "1:answered:2", questions: [{ id: 2, answer: TYPED }] });
    expect(askedSection(DONE, NOW, look({ ...LOGIN, questions: [BASE, ANSWERED[1]!] }))).toMatchObject({ age: "Answered 4 min ago", key: "1:answered:1" });
    expect(shown(look(DONE))).toBeNull();
    // The look holds a question under its work item's id, so another work item's answered question of the same id ends nothing.
    expect(shown(look({ ...SEARCH, questions: ANSWERED }))).toEqual([1, 2]);
    // A look written before the questions holds none as answered.
    expect(shown(look(EARLIER))).toEqual([1, 2]);
  });

  it("gives the section of an answered record the head Answered, how long ago the last answer was given, and each question with its answer, no option, no asker and no grounds, and gives no section for a work item that never was parked", () => {
    expect(askedSection(DONE, NOW, null)).toEqual({
      head: "Answered",
      age: "Answered 3 min ago",
      parked: false,
      key: "1:answered:1,2",
      questions: [
        { id: 1, asks: "Which base does the branch start from?", by: "", grounds: "", options: [], chosen: null, answer: "main" },
        { id: 2, asks: "What should the screen be called?", by: "", grounds: "", options: [], chosen: null, answer: TYPED },
      ],
    });
    expect(askedSection(LOGIN, NOW, null)).toBeNull();
    // While one question of the record is open, the section holds the open ones alone, and names an asker only where the question's block says one.
    expect(askedSection(AGAIN, NOW, null)).toMatchObject({ head: "Waiting for your answer", age: "Asked 1 min ago", parked: true, key: "1:open:3", questions: [{ id: 3, by: "", answer: null }] });
    // A question the daemon has no time for gives the section no age, and the age is counted from the earliest time among the others.
    expect(askedSection({ ...LOGIN, questions: [OPEN] }, NOW, null)?.age).toBe("");
    expect(askedSection({ ...LOGIN, questions: [OPEN, FREE] }, NOW, null)).toMatchObject({ age: "Asked 10 min ago", questions: [{ by: "" }, { by: "Asked by inspector" }] });
    // A default that names no option of its question chooses none.
    expect(askedSection({ ...LOGIN, questions: [{ ...BASE, default: "develop" }] }, NOW, null)?.questions.map(({ chosen, options }) => [chosen, options.map(({ mark }) => mark)])).toEqual([[null, ["", ""]]]);
    // The key differs between two work items, two sets of questions of one, and a park and its answer, so the section is drawn again at each.
    const keys = [askedSection(PARKED, NOW, null), askedSection(DONE, NOW, null), askedSection({ ...PARKED, id: 2 }, NOW, null), askedSection(AGAIN, NOW, null)].map((section) => section?.key);
    expect(new Set(keys).size).toBe(4);
  });

  it("gives each question of the section the answer the person chose: an option's label, or the words they typed as another answer, and an empty answer for a question with nothing chosen, which the daemon refuses", () => {
    const questions = askedSection({ ...LOGIN, questions: [BASE, FREE, OPEN] }, NOW, null)!.questions;
    expect(answersFor(questions, [0, "other", 1], ["ignored", TYPED, ""])).toEqual([{ questionId: 1, answer: "main" }, { questionId: 2, answer: TYPED }, { questionId: 3, answer: "merge" }]);
    expect(answersFor(questions, ["other", null, null], [" trunk ", "typed and not chosen", ""])).toEqual([{ questionId: 1, answer: " trunk " }, { questionId: 2, answer: "" }, { questionId: 3, answer: "" }]);
    // A choice that names no option of its question gives no answer.
    expect(answersFor(questions, [5, 0, null], ["", "", ""])).toEqual([{ questionId: 1, answer: "" }, { questionId: 2, answer: "" }, { questionId: 3, answer: "" }]);
  });

  it("notifies of a work item that is parked now and was not before, titled with the work item's title, and of none that is muted, whose view is in front, that the window already held as parked, or that is archived", () => {
    const told = { workItemId: 1, title: "Fix the login bug", body: "Waiting for your answer" };
    expect(parkNotifications([LOGIN, SEARCH], [PARKED, SEARCH], undefined)).toEqual([told]);
    expect(parkNotifications([DONE], [PARKED], undefined)).toEqual([told]);
    // A work item the window did not hold at all was not held as parked.
    expect(parkNotifications([SEARCH], [SEARCH, PARKED], undefined)).toEqual([told]);
    expect(parkNotifications([LOGIN, SEARCH], [PARKED, { ...SEARCH, questions: [BASE, FREE] }], 2)).toEqual([told]);
    expect(parkNotifications([LOGIN, SEARCH], [PARKED, { ...SEARCH, questions: [BASE, FREE] }], undefined)).toEqual([told, { workItemId: 2, title: "Speed up search", body: "Waiting for your answer" }]);
    expect(parkNotifications([LOGIN], [{ ...PARKED, muted: true }], undefined)).toEqual([]);
    expect(parkNotifications([LOGIN], [PARKED], 1)).toEqual([]);
    expect(parkNotifications([PARKED], [PARKED], undefined)).toEqual([]);
    // An archived work item stands in no list of work items, and one restored while parked was held as parked among the archived.
    expect(parkNotifications([LOGIN], [], undefined)).toEqual([]);
    expect(parkNotifications([{ ...PARKED, archivedAt: 50 }], [PARKED], undefined)).toEqual([]);
    expect(parkNotifications([PARKED], [DONE], undefined)).toEqual([]);
    expect(parkNotifications([LOGIN], [LOGIN], undefined)).toEqual([]);
  });

  it("reads a work item of a daemon of an earlier build, which sends no record, as one that never was parked, and throws at none", () => {
    expect(inboxLine(EARLIER, [working], KINDS)).toEqual(inboxLine(LOGIN, [working], KINDS));
    expect(secondRow(EARLIER, working, false)).toEqual(secondRow(LOGIN, working, false));
    expect(lineAge(EARLIER, working)).toBe(NOW - 40 * MINUTE);
    expect(askedSection(EARLIER, NOW, null)).toBeNull();
    expect(askedSection(EARLIER, NOW, { at: 1000, sessions: [], workItems: [EARLIER] })).toBeNull();
    expect(parkNotifications([EARLIER], [EARLIER], undefined)).toEqual([]);
    expect(parkNotifications([EARLIER], [PARKED], undefined)).toHaveLength(1);
  });
});

describe("the batch of a request", () => {
  const ROUTE_QUESTION: Question = { id: 1, asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", asked: "batch", sets: "route", options: [{ label: "Whole Owl Chain", implies: "" }, { label: "Inspection only", implies: "" }], default: "Whole Owl Chain", answer: null, since: 10 };
  const FRAMERS: Question = { id: 2, asks: "Does the screen keep a draft?", grounds: "The issue says nothing of a draft.", by: "framer", asked: "batch", sets: null, options: [], default: null, answer: null, since: 10 };
  const PARK: Question = { id: 3, asks: "May the run push?", grounds: "No document grants it.", by: "inspector", options: [], default: null, answer: null, since: 20 };
  const STOPPED_CHAIN: Chain = { state: "stopped", says: "The frame stage failed.", since: 30, stages: [] };
  /** A work item of the request given, with the id, the questions and the fields given. */
  const of = (id: number, fields: Partial<WorkItem>, request: number | null = 7): WorkItem => ({ ...LOGIN, id, title: `Work item ${String(id)}`, request, ...fields });

  it("is ready once each of its work items holds its batch, a question of it or `batch: none`, and a question of it is open, and counts the open questions of the batch alone", () => {
    const asked = of(4, { questions: [ROUTE_QUESTION, FRAMERS, PARK] });
    const none = of(2, { noBatch: "The person chose the route in the form, and the route runs no design stage." });
    const other = of(3, { questions: [{ ...FRAMERS, answer: null }] }, 8);
    expect(requestBatch([asked, other, none, LOGIN], 7)).toEqual({ request: 7, workItems: [none, asked], framing: [], open: 2, ready: true });
  });

  it("is not ready while a work item of it holds no batch yet, and names that work item as being framed", () => {
    const asked = of(1, { questions: [ROUTE_QUESTION] });
    const framing = of(2, { questions: [PARK] });
    expect(requestBatch([asked, framing], 7)).toEqual({ request: 7, workItems: [asked, framing], framing: [framing], open: 1, ready: false });
  });

  it("leaves out a work item that is archived, so it holds no other, and reads no chain's state: a work item that still names the request is one of it, stopped or not", () => {
    const asked = of(1, { questions: [ROUTE_QUESTION] });
    // A work item whose chain stopped before its batch names a request of its own from that stop on (`daemon-chain-start.ts#ChainStartSubject.chainSet`), so one that still names this request is framing in it.
    const stopped = of(2, { chain: STOPPED_CHAIN });
    const archived = of(3, { archivedAt: 40, questions: [FRAMERS] });
    const stoppedAfter = of(4, { chain: STOPPED_CHAIN, questions: [FRAMERS] });
    expect(requestBatch([asked, stopped, archived, stoppedAfter], 7)).toEqual({ request: 7, workItems: [asked, stopped, stoppedAfter], framing: [stopped], open: 2, ready: false });
    expect(requestBatch([asked, archived, stoppedAfter], 7)).toEqual({ request: 7, workItems: [asked, stoppedAfter], framing: [], open: 2, ready: true });
  });

  it("is not ready where every question of its batch is answered, nor where it holds no work item, and reads a work item and a question of an earlier daemon, which send neither the request nor where a question was asked, as of no request and parked", () => {
    const answered = of(1, { questions: [{ ...ROUTE_QUESTION, answer: "Inspection only" }] });
    const none = of(2, { noBatch: "None." });
    expect(requestBatch([answered, none], 7)).toEqual({ request: 7, workItems: [answered, none], framing: [], open: 0, ready: false });
    expect(requestBatch([answered], 9)).toEqual({ request: 9, workItems: [], framing: [], open: 0, ready: false });
    const { asked: _asked, sets: _sets, ...earlier } = FRAMERS;
    const { request: _request, ...unasked } = of(3, { questions: [earlier] });
    expect(requestBatch([unasked as WorkItem], 7).workItems).toEqual([]);
    expect(requestBatch([of(3, { questions: [earlier] })], 7)).toMatchObject({ framing: [{ id: 3 }], open: 0, ready: false });
  });
  /** A route question of the batch, and a framer's, each of the work item whose id is given. */
  const routeOf7 = (id: number, fields: Partial<Question> = {}): Question => ({ ...ROUTE_QUESTION, id, ...fields });
  const framersOf = (id: number, fields: Partial<Question> = {}): Question => ({ ...FRAMERS, id, options: [{ label: "Default", implies: "No draft is kept." }], default: "Default", ...fields });

  it("reads no question of the batch as a park: the park's questions, its form, its notification and the approval line take the questions without `asked: batch` alone (scenario 7)", () => {
    const both = of(1, { questions: [ROUTE_QUESTION, FRAMERS, PARK], recorded: { framed: true, rounds: 0, gate: null, verdict: null } });
    expect(parkedWith(both)?.map(({ id }) => id)).toEqual([3]);
    expect(parkedWith(of(2, { questions: [ROUTE_QUESTION, FRAMERS] }))).toBeNull();
    expect(askedSection(both, 100, null)?.questions.map(({ id }) => id)).toEqual([3]);
    // After the park's answer, the section lists the park's answered question and none of the batch's.
    const answered = of(1, { questions: [{ ...ROUTE_QUESTION, answer: "Inspection only" }, { ...PARK, answer: "No" }] });
    expect(askedSection(answered, 100, null)).toMatchObject({ head: "Answered", questions: [{ id: 3, answer: "No" }] });
    expect(askedSection(of(1, { questions: [{ ...ROUTE_QUESTION, answer: "Inspection only" }] }), 100, null)).toBeNull();
    expect(parkNotifications([], [of(2, { questions: [ROUTE_QUESTION] })], undefined)).toEqual([]);
    expect(approvalPlaces(of(2, { questions: [{ ...FRAMERS, by: "framer" }], recorded: both.recorded }))?.some(({ label }) => label === "Needs you")).toBe(false);
  });

  it("gives a line of a ready request \"Waiting for answers\" with its own count, or that it waits for its request's answers, and makes it wait with the age of its own questions; a request not ready says that it is still being framed and leaves the state to the rest (scenario 7)", () => {
    const one = of(1, { questions: [routeOf7(1, { since: 50 })] });
    const two = of(2, { questions: [framersOf(1, { since: 40 }), routeOf7(2, { since: 60 })] });
    const none = of(3, { noBatch: "The routing declares the work item's route, and the route runs no design stage." });
    const all = [one, two, none];
    expect(all.map((workItem) => batchWait(workItem, all))).toEqual([{ ready: true, open: 1 }, { ready: true, open: 2 }, { ready: true, open: 0 }]);
    const said = (workItem: WorkItem, workItems: readonly WorkItem[]) => secondRow(workItem, undefined, false, null, workItems).text;
    expect(all.map((workItem) => said(workItem, all))).toEqual(["Waiting for answers (1 question)", "Waiting for answers (2 questions)", "Waiting for its request's answers"]);
    const entries = workItemEntries(all, [], KINDS);
    expect(entries.map(({ line }) => line.state)).toEqual(["waiting", "waiting", "waiting"]);
    expect(entries.map(({ line }) => line.since)).toEqual([50, 40, null]);
    // A line that waits on the others' questions alone takes no age from its pane.
    expect(lineAge(none, session(9, { workItemId: 3, state: "finished", stateSince: 77 }), all)).toBeNull();
    // A work item archived from a ready request has left it, and its line takes nothing of it.
    const archived = { ...one, archivedAt: 5 };
    expect(batchWait(archived, [archived, two, none])).toBeNull();
    // A search shows the branch, as it does for a park.
    expect(secondRow(one, undefined, true, null, all).says).toBe("branch");
    // A work item of the request still being framed holds the request back: each line says so, and works while it is framed.
    const framing = of(4, {});
    const notReady = [one, none, framing];
    expect(notReady.map((workItem) => said(workItem, notReady))).toEqual(["Its request is still being framed", "Its request is still being framed", "Its request is still being framed"]);
    expect(workItemEntries(notReady, [], KINDS).map(({ line }) => line.state)).toEqual(["working", "working", "working"]);
    // A request whose questions are all answered gives the line nothing, and neither does a work item of no request.
    const done = [of(1, { questions: [routeOf7(1, { answer: "Whole Owl Chain" })] }), none];
    expect(done.map((workItem) => batchWait(workItem, done))).toEqual([null, null]);
    expect(batchWait(LOGIN, [LOGIN])).toBeNull();
    expect(workItemEntries([LOGIN], [], KINDS)[0]).not.toHaveProperty("waits");
  });

  it("lists on the question screen each ready request, the first ready first, with each work item that holds an open question of its batch, its issue, and each question with its default chosen and a field for another answer but where it sets the route; the sidebar counts the ready requests (scenario 7)", () => {
    const issue = { number: 7, title: "Start from an issue", url: "https://github.com/owner/project/issues/7" };
    const later = [of(1, { questions: [routeOf7(1, { since: 9 * 60_000 })], issue }), of(2, { questions: [framersOf(1, { since: 8 * 60_000 })] })];
    const earlier = [of(3, { questions: [framersOf(1, { since: 2 * 60_000 })] }, 8), of(4, { noBatch: "None." }, 8)];
    const notReady = [of(5, { questions: [framersOf(1)] }, 9), of(6, {}, 9)];
    const all = [...later, ...earlier, ...notReady, LOGIN];
    const screen = questionScreen(all, 12 * 60_000);
    expect(screen.head).toBe("3 questions for 3 work items");
    expect(screen.requests.map(({ request, head }) => [request, head])).toEqual([[8, "Asked 10 min ago"], [7, "Asked 3 min ago"]]);
    const [, seven] = screen.requests;
    expect(seven?.workItems.map(({ id, title, issue: number }) => [id, title, number])).toEqual([[1, "Work item 1", "#7"], [2, "Work item 2", ""]]);
    expect(seven?.workItems[0]?.questions).toEqual([
      { id: 1, asks: "Which route does this work item take?", by: "Asked by orchestrator", grounds: "Grounds: The person left the route to the orchestrator.", options: [{ label: "Whole Owl Chain", implies: "", mark: "Default" }, { label: "Inspection only", implies: "", mark: "" }], chosen: 0, answer: null, other: false },
    ]);
    expect(seven?.workItems[1]?.questions).toMatchObject([{ id: 1, options: [{ label: "Default", implies: "No draft is kept.", mark: "Default" }], chosen: 0, other: true }]);
    // A question of a model sets the routing's `Models` row by an option's label, so it takes no field either (#129, scenario 12).
    const model = routeOf7(2, { asks: 'Which model does "Review rounds" run on?', sets: "model round", options: ["Fable", "Opus", "Sonnet", "Haiku"].map((label) => ({ label, implies: label === "Sonnet" ? "The orchestrator's recommendation for this work item." : "" })), default: "Sonnet" });
    expect(questionScreen([{ ...later[0]!, questions: [routeOf7(1), model] }], 0).requests[0]?.workItems[0]?.questions.map(({ id, chosen, other }) => [id, chosen, other])).toEqual([
      [1, 0, false],
      [2, 2, false],
    ]);
    // The key differs with the request's questions, and not with the time.
    expect(questionScreen(all, 20 * 60_000).requests.map(({ key }) => key)).toEqual(screen.requests.map(({ key }) => key));
    expect(questionScreen([later[0]!, { ...later[1]!, questions: [framersOf(1, { answer: "Default" })] }], 0).requests.map(({ key }) => key)).not.toEqual([seven?.key]);
    expect(questionsCount(all)).toBe("2");
    expect([questionsCount(notReady), questionScreen(notReady, 0)]).toEqual(["", { head: "No question waits for you.", requests: [] }]);
    expect(questionScreen([of(1, { questions: [routeOf7(1, { since: null })] })], 0).requests[0]?.head).toBe("Asked");
    expect(questionScreen([of(1, { questions: [routeOf7(1)] })], 0).head).toBe("1 question for 1 work item");
  });

  it("gives an answerBatch one answer for each open question of a request, from the options chosen and the words typed", () => {
    const [request] = questionScreen([of(1, { questions: [routeOf7(1)] }), of(2, { questions: [framersOf(1), framersOf(2, { asks: "Is a draft kept for a day?" })] })], 0).requests;
    expect(batchAnswers(request!, [[1], ["other", 0]], [[""], [" 날짜는 한국 시간으로 ", ""]])).toEqual([
      { workItemId: 1, questionId: 1, answer: "Inspection only" },
      { workItemId: 2, questionId: 1, answer: " 날짜는 한국 시간으로 " },
      { workItemId: 2, questionId: 2, answer: "Default" },
    ]);
  });

  it("raises one notification for a request when it becomes ready, titled with its first work item and how many more, and none for a request it already gave one for nor for one whose work items are all muted (scenario 7)", () => {
    const framing = [of(1, { questions: [routeOf7(1)] }), of(2, {})];
    const ready = [framing[0]!, of(2, { noBatch: "None." }), of(3, { questions: [framersOf(1)] })];
    expect(batchNotifications(framing, ready)).toEqual([{ request: 7, title: "Work item 1 and 2 more", body: "Waiting for answers" }]);
    expect(batchNotifications(ready, ready)).toEqual([]);
    expect(batchNotifications([], [of(1, { questions: [routeOf7(1)] }, 8)])).toEqual([{ request: 8, title: "Work item 1", body: "Waiting for answers" }]);
    expect(batchNotifications(framing, ready.map((workItem) => ({ ...workItem, muted: true })))).toEqual([]);
    expect(batchNotifications(framing, ready.map((workItem) => ({ ...workItem, muted: workItem.id !== 3 })))).toHaveLength(1);
  });

  it("lists the questions of a work item's batch in its view without fields, with the request to open the screen at while the request is ready, then each with its answer until the look holds it, and says in its facts where the batch held none (scenario 7)", () => {
    const asked = of(1, { questions: [routeOf7(1), PARK] });
    const framing = of(2, {});
    expect(batchSection(asked, [asked], null)).toEqual({ head: "Waiting for your answers", waiting: true, opens: 7, questions: [{ id: 1, asks: "Which route does this work item take?", answer: null }] });
    expect(batchSection(asked, [asked, framing], null)?.opens).toBeNull();
    const answered = of(1, { questions: [routeOf7(1, { answer: "Inspection only" }), PARK] });
    expect(batchSection(answered, [answered], null)).toEqual({ head: "Answered in the batch", waiting: false, opens: null, questions: [{ id: 1, asks: "Which route does this work item take?", answer: "Inspection only" }] });
    const look: Look = { at: 1, sessions: [], workItems: [answered] };
    expect(batchSection(answered, [answered], look)).toBeNull();
    expect(batchSection(of(3, { questions: [PARK] }), [], null)).toBeNull();
    const none = of(4, { noBatch: "The routing declares the work item's route, and the route runs no design stage." });
    const [entry] = workItemEntries([none], [], KINDS);
    expect(viewFacts(entry!, KINDS, 2000).find(({ label }) => label === "Questions")).toEqual({ label: "Questions", value: "None needed you. The routing declares the work item's route, and the route runs no design stage." });
    expect(viewFacts(workItemEntries([LOGIN], [], KINDS)[0]!, KINDS, 2000).some(({ label }) => label === "Questions")).toBe(false);
  });

  it("sends at ⌘Return, moves to the next question at Return in a field and at Tab on an option, leaves Tab on \"Another answer\" to the page, and reads no key during a composition (scenario 9)", () => {
    const key = (fields: Partial<Parameters<typeof questionKey>[0]>): Parameters<typeof questionKey>[0] => ({ key: "Enter", shift: false, ctrl: false, alt: false, meta: false, isComposing: false, keyCode: 13, ...fields });
    expect(questionKey(key({ meta: true }), "option", true)).toBe("send");
    expect(questionKey(key({ meta: true }), null, true)).toBe("send");
    expect(questionKey(key({ ctrl: true }), "field", false)).toBe("send");
    expect(questionKey(key({ ctrl: true }), "field", true)).toBeNull();
    expect(questionKey(key({ meta: true, shift: true }), "field", true)).toBeNull();
    expect(questionKey(key({}), "field", true)).toBe("next");
    expect(questionKey(key({}), "option", true)).toBeNull();
    expect(questionKey(key({ key: "Tab", keyCode: 9 }), "option", true)).toBe("next");
    expect(questionKey(key({ key: "Tab", keyCode: 9 }), "other", true)).toBeNull();
    expect(questionKey(key({ key: "Tab", keyCode: 9, shift: true }), "option", true)).toBeNull();
    // During a composition neither Return nor ⌘Return is the screen's, whichever of the two signs the event carries.
    expect([key({ isComposing: true }), key({ keyCode: 229 }), key({ meta: true, isComposing: true }), key({ meta: true, keyCode: 229 })].map((pressed) => questionKey(pressed, "field", true))).toEqual([null, null, null, null]);
  });
});
