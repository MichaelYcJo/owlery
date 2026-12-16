// layer: logic
import { describe, expect, it } from "vitest";
import { type InboxLine } from "../src/renderer/view/line";
import { bellSays, changedSet, changedSetAfter, changesOf, changesSince, type InspectionSince, inspectionSinceLook, summaryControls, summaryCount, summaryHead, summarySentence } from "../src/renderer/view/summary";
import type { Look } from "../src/shared/protocol";
import type { Chain, Inspection, Recorded } from "../src/shared/protocol-chain";
import type { Decision, Question } from "../src/shared/protocol-decisions";
import type { PullRequest } from "../src/shared/protocol-github";
import type { SessionInfo } from "../src/shared/protocol-sessions";
import type { LineState, WorkItem } from "../src/shared/protocol-work-item";
import { KINDS, LOGIN, SEARCH, session } from "./view-fixtures";

describe("changesSince", () => {
  function look(workItems: WorkItem[], sessions: SessionInfo[] = []): Look {
    return { at: 1000, sessions, workItems };
  }

  it("gives a work item whose state and count of new commits both moved, with its present line and what changed in one sentence", () => {
    const before = look([{ ...LOGIN, newCommits: 1 }], [session(3, { state: "working" })]);
    const now = { ...LOGIN, newCommits: 3 };
    const waits = session(3, { state: "waiting", stateSince: 5000 });
    const changes = changesSince(before, [now], [waits], KINDS);
    expect(changes).toEqual([
      {
        workItem: now,
        line: { title: "Fix the login bug", branch: "owlery/fix-the-login-bug", state: "waiting", why: "pane", since: 5000, commits: "3 new commits" },
        session: waits,
        sentence: "Needs you. 2 new commits since you were last here.",
        decided: 0,
        inspectionSince: null,
      },
    ]);
    expect(summarySentence(changes)).toBe("1 needs you");
  });

  it("gives no change where the lists are as the look holds them", () => {
    const workItems = [{ ...LOGIN, newCommits: 2 }, { ...SEARCH, newCommits: 0 }];
    const sessions = [session(3, { state: "working" }), session(4, { kind: "shell", workItemId: 2 })];
    expect(changesSince(look(workItems, sessions), workItems, sessions, KINDS)).toEqual([]);
  });

  it("names no work item as changed for who plans and who builds: a look that an earlier build stored without them, and a look taken before the rows changed (#558 S8)", () => {
    const recorded: Recorded = { framed: false, rounds: 0, gate: null, verdict: null };
    const present: WorkItem[] = [{ ...LOGIN, newCommits: 1, recorded, inspection: null, route: { route: "whole", destination: "pull-request" }, roles: { planning: "framer", implementation: "crafter" } }, { ...SEARCH, newCommits: 0, recorded, inspection: null, roles: { planning: "the session", implementation: "the session" } }];
    const { roles: _login, ...loginBefore } = present[0]!;
    const { roles: _search, ...searchBefore } = present[1]!;
    for (const before of [[loginBefore, searchBefore], [{ ...loginBefore, roles: { planning: "the session" as const, implementation: "the session" as const } }, { ...searchBefore, roles: null }]]) {
      expect(changesSince(look(before), present, [], KINDS)).toEqual([]);
      expect(changedSet(look(before), present, [], KINDS).ids).toEqual([]);
    }
  });

  it("says a work item the look does not hold is new, and names no rise for it", () => {
    const changes = changesSince(look([{ ...LOGIN, newCommits: 0 }]), [{ ...LOGIN, newCommits: 0 }, { ...SEARCH, newCommits: 2 }], [session(5, { workItemId: 2, state: "finished" })], KINDS);
    expect(changes.map((change) => [change.workItem.id, change.sentence])).toEqual([[2, "Finished. New since you were last here."]]);
  });

  it("opens the sentence with the present state, in the words of each state and of none", () => {
    const before = look([LOGIN]);
    const sentence = (state: SessionInfo["state"]) => changesSince(before, [LOGIN], [session(3, { state })], KINDS)[0]?.sentence;
    expect(sentence("waiting")).toBe("Needs you.");
    expect(sentence("working")).toBe("Is working.");
    expect(sentence("finished")).toBe("Finished.");
    // The agent's pane went away since the look.
    expect(changesSince(look([LOGIN], [session(3, { state: "working" })]), [LOGIN], [], KINDS)[0]?.sentence).toBe("Asleep.");
  });

  it("says the rise of the new commits, of one and of several, where the state stayed", () => {
    const before = look([{ ...LOGIN, newCommits: 2 }, { ...SEARCH, newCommits: 0 }]);
    const changes = changesSince(before, [{ ...LOGIN, newCommits: 3 }, { ...SEARCH, newCommits: 4 }], [], KINDS);
    expect(changes.map((change) => change.sentence)).toEqual(["Asleep. 1 new commit since you were last here.", "Asleep. 4 new commits since you were last here."]);
    // The rise counts every commit, a commit of the records among them, whatever the count of the build's commits (#570 S7).
    const records = changesSince(look([{ ...LOGIN, newCommits: 2, buildCommits: 1 }]), [{ ...LOGIN, newCommits: 5, buildCommits: 1 }], [], KINDS);
    expect(records.map((change) => change.sentence)).toEqual(["Asleep. 3 new commits since you were last here."]);
  });

  it("names a work item changed where its count of every commit rose since a look, which keeps no count of the build's commits, and never for that count's sake (#570 S9)", () => {
    const before = look([{ ...LOGIN, newCommits: 2 }]);
    expect(changesSince(before, [{ ...LOGIN, newCommits: 2, buildCommits: 0 }], [], KINDS)).toEqual([]);
    expect(changesSince(before, [{ ...LOGIN, newCommits: 2, buildCommits: 2 }], [], KINDS)).toEqual([]);
    expect(changesSince(before, [{ ...LOGIN, newCommits: 3, buildCommits: 0 }], [], KINDS).map((change) => change.sentence)).toEqual(["Asleep. 1 new commit since you were last here."]);
  });

  it("gives a work item whose count fell as changed, and names no rise", () => {
    const changes = changesSince(look([{ ...LOGIN, newCommits: 3 }]), [{ ...LOGIN, newCommits: 1 }], [], KINDS);
    expect(changes.map((change) => change.sentence)).toEqual(["Asleep."]);
  });

  it("reads a count the daemon did not give, in the look or now, as no difference in the count", () => {
    const sessions = [session(3, { state: "working" })];
    expect(changesSince(look([{ ...LOGIN, newCommits: 3 }], sessions), [{ ...LOGIN, newCommits: null }], sessions, KINDS)).toEqual([]);
    expect(changesSince(look([{ ...LOGIN, newCommits: null }], sessions), [{ ...LOGIN, newCommits: 3 }], sessions, KINDS)).toEqual([]);
    // The state still counts, and no rise is named beside it.
    const waits = changesSince(look([{ ...LOGIN, newCommits: null }], sessions), [{ ...LOGIN, newCommits: 3 }], [session(3, { state: "waiting" })], KINDS);
    expect(waits.map((change) => change.sentence)).toEqual(["Needs you."]);
  });

  it("matches no session of the look to a present session: the same id is another pane after the daemon started again", () => {
    const before = look([LOGIN, SEARCH], [session(1, { workItemId: 1, state: "working" })]);
    const changes = changesSince(before, [LOGIN, SEARCH], [session(1, { workItemId: 2, state: "waiting" })], KINDS);
    expect(changes.map((change) => [change.workItem.id, change.sentence])).toEqual([
      [2, "Needs you."],
      [1, "Asleep."],
    ]);
  });

  it("gives each change the pane its state is read from, and none where the work item has no agent", () => {
    const finished = session(4, { workItemId: 2, state: "finished", stateSince: 7000 });
    const changes = changesSince(look([]), [LOGIN, SEARCH], [session(3, { kind: "shell" }), finished], KINDS);
    expect(changes.map((change) => [change.workItem.id, change.session])).toEqual([
      [2, finished],
      [1, undefined],
    ]);
  });

  it("reads a look that keeps no inspection as holding the inspection the work item holds now, so an inspection changes no line of the summary, and shows the present line with its inspection", () => {
    const lapsed: Inspection = { state: "lapsed", commit: "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c", why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." };
    const holds: Inspection = { state: "cleared", commit: lapsed.commit, why: null };
    for (const inspection of [lapsed, holds]) expect(changesSince(look([LOGIN]), [{ ...LOGIN, inspection }], [], KINDS), inspection.state).toEqual([]);
    // A change the look shows for another reason carries the line the inspection gives now.
    const changes = changesSince(look([{ ...LOGIN, newCommits: 0 }]), [{ ...LOGIN, newCommits: 1, inspection: lapsed }], [], KINDS);
    expect(changes.map((change) => [change.line.state, change.sentence])).toEqual([["lapsed", "Inspection lapsed. 1 new commit since you were last here."]]);
  });

  it("puts the changes in the order a person acts on them, the ones with no state last, and keeps the given order inside a state", () => {
    const third: WorkItem = { ...LOGIN, id: 3, title: "Third" };
    const fourth: WorkItem = { ...LOGIN, id: 4, title: "Fourth" };
    const sessions = [session(5, { workItemId: 2, state: "finished" }), session(6, { workItemId: 3, state: "waiting" }), session(7, { workItemId: 4, state: "waiting" })];
    const changes = changesSince(look([]), [LOGIN, SEARCH, third, fourth], sessions, KINDS);
    expect(changes.map((change) => change.workItem.id)).toEqual([3, 4, 2, 1]);
  });

  describe("the inspection since the look", () => {
    const COMMIT = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
    const OTHER = "9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d";
    const WHY = "`src/app.ts` changed after the cleared commit `3f2a9c1`.";
    const clearedAt = (commit: string): Inspection => ({ state: "cleared", commit, why: null });
    const lapsedAt = (commit: string): Inspection => ({ state: "lapsed", commit, why: WHY });
    const TWO_ROUNDS: Recorded = { framed: true, rounds: 2, gate: COMMIT, verdict: { is: "cleared", commit: COMMIT, says: null } };
    const MERGED: PullRequest = { number: 12, url: "https://github.com/o/r/pull/12", state: "merged", head: COMMIT, pushed: COMMIT, checks: "passed", list: [], listCount: 0, readAt: 10, failure: null };

    it("gives a work item whose inspection was given since the look as the one change, its sentence opening with the cleared commit in short and how many review rounds came before it, of one and of several, with the commit alone where the daemon sent no count or the count is 0, and what follows as before", () => {
      const before = look([{ ...LOGIN, inspection: null, newCommits: 1 }]);
      const cleared = (fields: Partial<WorkItem>) => changesSince(before, [{ ...LOGIN, inspection: clearedAt(COMMIT), newCommits: 1, ...fields }], [], KINDS);
      expect(cleared({ recorded: TWO_ROUNDS }).map((change) => [change.workItem.id, change.inspectionSince, change.sentence])).toEqual([[1, "cleared", "Cleared at 3f2a9c1 after 2 review rounds."]]);
      expect(cleared({ recorded: { ...TWO_ROUNDS, rounds: 1 } })[0]?.sentence).toBe("Cleared at 3f2a9c1 after 1 review round.");
      expect(cleared({})[0]?.sentence).toBe("Cleared at 3f2a9c1.");
      expect(cleared({ recorded: { ...TWO_ROUNDS, rounds: 0 } })[0]?.sentence).toBe("Cleared at 3f2a9c1.");
      // The new commits and the decisions follow the inspection's words as they follow a state's.
      expect(cleared({ recorded: TWO_ROUNDS, newCommits: 3 })[0]?.sentence).toBe("Cleared at 3f2a9c1 after 2 review rounds. 2 new commits since you were last here.");
    });

    it("gives a work item whose inspection lapsed since the look as the one change, its sentence opening with Inspection lapsed and then the inspection's own sentence as the daemon sent it, and with Inspection lapsed alone where it sent none", () => {
      const before = look([{ ...LOGIN, inspection: clearedAt(COMMIT) }]);
      const changes = changesSince(before, [{ ...LOGIN, inspection: lapsedAt(COMMIT) }], [], KINDS);
      expect(changes.map((change) => [change.workItem.id, change.inspectionSince, change.sentence])).toEqual([[1, "lapsed", "Inspection lapsed. `src/app.ts` changed after the cleared commit `3f2a9c1`."]]);
      expect(changesSince(before, [{ ...LOGIN, inspection: { ...lapsedAt(COMMIT), why: null } }], [], KINDS)[0]?.sentence).toBe("Inspection lapsed.");
    });

    it("answers each pair of the look's inspection and the present one by the table: given where the present inspection holds and the look did not hold it at that commit, lapsed where it is lapsed and the look did not hold it lapsed at that commit, and nothing of the inspection otherwise, a work item the look does not hold counting its inspection as since the look, and a lapsed inspection under a merged pull request saying nothing", () => {
      const rows: [Inspection | null, Inspection | null, InspectionSince | null][] = [
        [null, clearedAt(COMMIT), "cleared"],
        [null, lapsedAt(COMMIT), "lapsed"],
        [null, null, null],
        [clearedAt(COMMIT), clearedAt(COMMIT), null],
        [clearedAt(COMMIT), lapsedAt(COMMIT), "lapsed"],
        [clearedAt(COMMIT), null, null],
        [clearedAt(OTHER), clearedAt(COMMIT), "cleared"],
        [clearedAt(OTHER), lapsedAt(COMMIT), "lapsed"],
        [clearedAt(OTHER), null, null],
        [lapsedAt(COMMIT), clearedAt(COMMIT), "cleared"],
        [lapsedAt(COMMIT), lapsedAt(COMMIT), null],
        [lapsedAt(COMMIT), null, null],
        [lapsedAt(OTHER), clearedAt(COMMIT), "cleared"],
        [lapsedAt(OTHER), lapsedAt(COMMIT), "lapsed"],
        [lapsedAt(OTHER), null, null],
      ];
      for (const [then, now, answer] of rows) {
        const row = `${then ? `${then.state} at ${then.commit.slice(0, 1)}` : "null"} to ${now ? `${now.state} at ${now.commit.slice(0, 1)}` : "null"}`;
        expect(changesSince(look([{ ...LOGIN, inspection: then }]), [{ ...LOGIN, inspection: now }], [], KINDS)[0]?.inspectionSince ?? null, row).toBe(answer);
        expect(inspectionSinceLook({ ...LOGIN, inspection: then }, { ...LOGIN, inspection: now }), row).toBe(answer);
      }
      // A work item the look does not hold.
      expect(inspectionSinceLook(undefined, { ...LOGIN, inspection: clearedAt(COMMIT) })).toBe("cleared");
      expect(inspectionSinceLook(undefined, { ...LOGIN, inspection: lapsedAt(COMMIT) })).toBe("lapsed");
      expect(inspectionSinceLook(undefined, { ...LOGIN, inspection: null })).toBeNull();
      const fresh = changesSince(look([]), [{ ...LOGIN, inspection: clearedAt(COMMIT), recorded: TWO_ROUNDS }], [], KINDS);
      expect(fresh.map((change) => [change.inspectionSince, change.sentence])).toEqual([["cleared", "Cleared at 3f2a9c1 after 2 review rounds. New since you were last here."]]);
      // A merged pull request says more than a lapsed inspection on the line, and so in the summary.
      expect(inspectionSinceLook({ ...LOGIN, inspection: clearedAt(COMMIT), pullRequest: MERGED }, { ...LOGIN, inspection: lapsedAt(COMMIT), pullRequest: MERGED })).toBeNull();
      const merged = changesSince(look([{ ...LOGIN, inspection: clearedAt(COMMIT), pullRequest: MERGED, newCommits: 0 }]), [{ ...LOGIN, inspection: lapsedAt(COMMIT), pullRequest: MERGED, newCommits: 1 }], [], KINDS);
      expect(merged.map((change) => [change.inspectionSince, change.sentence])).toEqual([[null, "Finished. 1 new commit since you were last here."]]);
    });

    it("counts no lapse the person's hand of what came back made, and stands such a work item in its line's state, and names what came back beside the cleared commit and its rounds once the way back cleared again, and not of an earlier way back (#72, W7 and W8)", () => {
      const check = { kind: "check" as const, name: "records", batch: 1, close: "open" as const };
      const before = look([{ ...LOGIN, inspection: clearedAt(OTHER), newCommits: 1 }]);
      const handed = { ...LOGIN, inspection: lapsedAt(OTHER), cameBack: { events: [check], cleared: null }, newCommits: 2 };
      expect(inspectionSinceLook(before.workItems[0], handed)).toBeNull();
      const lapsedNow = changesSince(before, [handed], [], KINDS);
      expect(lapsedNow.map((change) => [change.inspectionSince, change.line.state, change.sentence])).toEqual([[null, "lapsed", "Inspection lapsed. 1 new commit since you were last here."]]);
      expect(summarySentence(lapsedNow)).toBe("1 inspection lapsed");
      // A lapse with no handed section, as a commit by hand, is a lapse since the look as before.
      expect(inspectionSinceLook(before.workItems[0], { ...handed, cameBack: null })).toBe("lapsed");
      const again = { ...LOGIN, inspection: clearedAt(COMMIT), recorded: TWO_ROUNDS, newCommits: 2, cameBack: { events: [{ ...check, close: "fixed" as const }, { kind: "comment" as const, name: "lee", batch: 1, close: "rejected" as const }], cleared: COMMIT } };
      expect(changesSince(before, [again], [], KINDS).map((change) => [change.inspectionSince, change.sentence])).toEqual([["cleared", "Cleared at 3f2a9c1 after 2 review rounds. Check records came back (and 1 more). 1 new commit since you were last here."]]);
      // What came back on the way back to another cleared commit is no word of this one.
      expect(changesSince(before, [{ ...again, cameBack: { ...again.cameBack, cleared: OTHER } }], [], KINDS)[0]?.sentence).toBe("Cleared at 3f2a9c1 after 2 review rounds. 1 new commit since you were last here.");
    });

    it("reads a side that carries no inspection with the other side's inspection, so a daemon that has read no branch yet and a look written before the look kept the inspection change nothing of the inspection, and a pane that moved still changes the work item, with no word of the inspection", () => {
      const cleared = { ...LOGIN, inspection: clearedAt(COMMIT) };
      expect(changesSince(look([cleared]), [LOGIN], [], KINDS)).toEqual([]);
      expect(changesSince(look([LOGIN]), [cleared], [], KINDS)).toEqual([]);
      expect(inspectionSinceLook(cleared, LOGIN)).toBeNull();
      expect(inspectionSinceLook(LOGIN, cleared)).toBeNull();
      // The change's line is the present one: a pane that finished its turn, and an inspection that holds where the work item holds one.
      for (const [then, now, said] of [
        [cleared, LOGIN, "Finished."],
        [LOGIN, cleared, "Cleared."],
      ] as const) {
        const changes = changesSince(look([then], [session(3, { state: "working" })]), [now], [session(3, { state: "finished" })], KINDS);
        expect(changes.map((change) => [change.inspectionSince, change.sentence])).toEqual([[null, said]]);
      }
    });

    it("puts the work items whose inspection was given first and the ones whose inspection lapsed next, each in the daemon's order, then the others in the order of the inbox's groups, and counts each once, the inspections first", () => {
      const ids = (id: number, title: string, inspection: Inspection | null): WorkItem => ({ ...LOGIN, id, title, inspection });
      const before = look([ids(1, "Waits", null), ids(2, "Works", null), ids(3, "Lapses", clearedAt(COMMIT)), ids(4, "Given", null), ids(5, "Given first", null)]);
      const now = [ids(1, "Waits", null), ids(2, "Works", null), ids(5, "Given first", clearedAt(COMMIT)), ids(3, "Lapses", lapsedAt(COMMIT)), ids(4, "Given", clearedAt(OTHER))];
      const changes = changesSince(before, now, [session(6, { workItemId: 1, state: "waiting" }), session(7, { workItemId: 2, state: "working" })], KINDS);
      expect(changes.map((change) => [change.workItem.id, change.inspectionSince])).toEqual([
        [5, "cleared"],
        [4, "cleared"],
        [3, "lapsed"],
        [1, null],
        [2, null],
      ]);
      expect(summarySentence(changes)).toBe("2 cleared, 1 inspection lapsed, 1 needs you, 1 working");
    });
  });

  describe("the decisions made without asking since the look", () => {
    function decision(id: number, fields: Partial<Decision> = {}): Decision {
      return { id, kind: "default", says: "Start from main.", grounds: "frame/questions.md Q1 states main as its default.", by: null, state: "decided", reversal: null, landed: null, since: 2000, ...fields };
    }
    const ASKED: Question = { id: 1, asks: "Which base does the branch start from?", grounds: "No document names it.", by: "inspector", options: [], default: null, answer: null, since: 3000 };
    const THIRD: WorkItem = { ...LOGIN, id: 3, title: "Third", newCommits: 1 };

    it("gives a parked work item, one that gained decisions alone and one that gained a commit and a decision as changed, the parked one first, counts the decisions apart from the one that waits, and opens the parked one", () => {
      const before = look([SEARCH, THIRD, LOGIN]);
      const changes = changesSince(before, [{ ...SEARCH, decisions: [decision(1), decision(2, { kind: "route" })] }, { ...THIRD, newCommits: 2, decisions: [decision(3)] }, { ...LOGIN, questions: [ASKED] }], [], KINDS);
      expect(changes.map((change) => [change.workItem.id, change.sentence, change.decided])).toEqual([
        [1, "Needs you.", 0],
        [2, "Asleep. 2 decisions made without asking.", 2],
        [3, "Asleep. 1 new commit since you were last here. 1 decision made without asking.", 1],
      ]);
      expect(summarySentence(changes)).toBe("1 needs you. 3 decisions made without asking.");
      expect(summaryHead(true, changes)).toBe("1 needs you. 3 decisions made without asking.");
      expect(summaryControls(changes).main).toEqual({ label: "Answer the first question", opens: 1 });
    });

    it("counts a decision by its id: one the look already holds adds nothing, whether or not it was reversed since, and one it does not hold counts beside it", () => {
      const held = { ...LOGIN, decisions: [decision(1), decision(2)] };
      const reversed = { ...LOGIN, decisions: [decision(1), decision(2, { state: "reversed", reversal: "main에서 시작해 주세요", since: 4000 })] };
      expect(changesSince(look([held]), [held], [], KINDS)).toEqual([]);
      expect(changesSince(look([held]), [reversed], [], KINDS)).toEqual([]);
      const gained = changesSince(look([held]), [{ ...reversed, decisions: [...reversed.decisions, decision(5)] }], [], KINDS);
      expect(gained.map((change) => [change.sentence, change.decided])).toEqual([["Asleep. 1 decision made without asking.", 1]]);
      // A decision recorded since the look and already reversed is one the look does not hold.
      const both = changesSince(look([LOGIN]), [reversed], [], KINDS);
      expect(both.map((change) => change.decided)).toEqual([2]);
    });

    it("counts every decision of a work item the look does not hold, after the words that it is new", () => {
      const changes = changesSince(look([]), [{ ...LOGIN, decisions: [decision(1), decision(2)] }], [], KINDS);
      expect(changes.map((change) => [change.sentence, change.decided])).toEqual([["Asleep. New since you were last here. 2 decisions made without asking.", 2]]);
    });

    it("says an answered work item's state as its panes give it again, and names no decision for it", () => {
      const answered = { ...LOGIN, questions: [{ ...ASKED, answer: "main", since: 5000 }] };
      const changes = changesSince(look([{ ...LOGIN, questions: [ASKED] }]), [answered], [session(3, { state: "working" })], KINDS);
      expect(changes.map((change) => [change.sentence, change.decided])).toEqual([["Is working.", 0]]);
      expect(changesSince(look([{ ...LOGIN, questions: [ASKED] }]), [{ ...LOGIN, questions: [ASKED] }], [session(3, { state: "working" })], KINDS)).toEqual([]);
    });

    it("reads a work item without the fields, in a look written before them and from a daemon of an earlier build, as one with no decision and no record, and throws at none", () => {
      const { decisions: _decisions, questions: _questions, unread: _unread, ...before } = LOGIN;
      const EARLIER = before as WorkItem;
      expect(changesSince(look([EARLIER]), [EARLIER], [], KINDS)).toEqual([]);
      expect(changesSince(look([LOGIN]), [EARLIER], [], KINDS)).toEqual([]);
      // Every decision is one a look written before the decisions does not hold.
      const changes = changesSince(look([EARLIER]), [{ ...LOGIN, decisions: [decision(1)] }], [], KINDS);
      expect(changes.map((change) => change.decided)).toEqual([1]);
      expect(changesSince(look([]), [EARLIER], [], KINDS).map((change) => change.decided)).toEqual([0]);
      expect(summaryControls(changesSince(look([]), [EARLIER], [], KINDS)).main.opens).toBe("inbox");
    });
  });
});

describe("the changed set of a load", () => {
  const COMMIT = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
  const CLEARED: Inspection = { state: "cleared", commit: COMMIT, why: null };
  const LAPSED: Inspection = { state: "lapsed", commit: COMMIT, why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." };
  function look(workItems: WorkItem[], sessions: SessionInfo[] = []): Look {
    return { at: 1000, sessions, workItems };
  }

  it("keeps the work items the load changed, and works out what each says from the present lists: an inspection that lapsed since the load says so and counts as a lapsed inspection, one nothing of which differs from the look any more says its state alone, one the lists no longer hold has no line, and a work item outside the set has none", () => {
    const before = look([{ ...LOGIN, inspection: null }, { ...SEARCH, inspection: null }]);
    const set = changedSet(before, [{ ...LOGIN, inspection: CLEARED }, { ...SEARCH, inspection: null }], [session(4, { workItemId: 2, state: "working" })], KINDS);
    expect(set.ids).toEqual([1, 2]);
    const later = [{ ...LOGIN, inspection: LAPSED }, { ...SEARCH, inspection: null }];
    const changes = changesOf(before, set.ids, later, [], KINDS);
    expect(changes.map((change) => [change.workItem.id, change.inspectionSince, change.sentence])).toEqual([
      [1, "lapsed", "Inspection lapsed. `src/app.ts` changed after the cleared commit `3f2a9c1`."],
      [2, null, "Asleep."],
    ]);
    expect(summarySentence(changes)).toBe("1 inspection lapsed");
    expect(changesOf(before, set.ids, [later[0] as WorkItem], [], KINDS).map((change) => change.workItem.id)).toEqual([1]);
    const third: WorkItem = { ...LOGIN, id: 3, title: "Third", inspection: null };
    const withThird = changesOf(look([...before.workItems, third]), set.ids, [...later, third], [session(5, { workItemId: 3, state: "waiting" })], KINDS);
    expect(withThird.map((change) => change.workItem.id)).toEqual([1, 2]);
  });

  it("names the work items the load carried without an inspection reading, and lets one join the set once, at the first lists that carry its reading, where its inspection was given or lapsed since the look, and no other", () => {
    const before = look([{ ...LOGIN, inspection: null }, { ...SEARCH, inspection: null }]);
    const load = [LOGIN, { ...SEARCH, inspection: null }];
    const set = changedSet(before, load, [], KINDS);
    expect(set).toEqual({ ids: [], unread: [1] });
    // Lists that still carry no reading leave the set as it was.
    expect(changedSetAfter(before, set, load)).toEqual(set);
    const cleared = [{ ...LOGIN, inspection: CLEARED }, { ...SEARCH, inspection: CLEARED }];
    const joined = changedSetAfter(before, set, cleared);
    expect(joined).toEqual({ ids: [1], unread: [] });
    expect(changesOf(before, joined.ids, cleared, [], KINDS).map((change) => [change.workItem.id, change.inspectionSince, change.sentence])).toEqual([[1, "cleared", "Cleared at 3f2a9c1."]]);
    expect(changedSetAfter(before, set, [{ ...LOGIN, inspection: LAPSED }, { ...SEARCH, inspection: null }])).toEqual({ ids: [1], unread: [] });
    // Read with no inspection, it joins nothing, then or at an inspection given later.
    const read = changedSetAfter(before, set, [{ ...LOGIN, inspection: null }, { ...SEARCH, inspection: null }]);
    expect(read).toEqual({ ids: [], unread: [] });
    expect(changedSetAfter(before, read, cleared)).toEqual({ ids: [], unread: [] });
    // A look written before the look kept the inspection has no reading to measure against.
    expect(changedSetAfter(look([LOGIN, SEARCH]), set, cleared)).toEqual({ ids: [], unread: [] });
    // A work item new since the look is in the set already, and is named in it once.
    const fresh = changedSet(look([]), [LOGIN], [], KINDS);
    expect(fresh).toEqual({ ids: [1], unread: [1] });
    expect(changedSetAfter(look([]), fresh, [{ ...LOGIN, inspection: CLEARED }])).toEqual({ ids: [1], unread: [] });
  });
});

describe("summarySentence", () => {
  function change(state: InboxLine["state"], decided = 0, inspectionSince: InspectionSince | null = null): { line: InboxLine; decided: number; inspectionSince: InspectionSince | null } {
    return { line: { title: "Fix the login bug", branch: "owlery/fix-the-login-bug", state, why: null, since: null, commits: "" }, decided, inspectionSince };
  }

  it("counts the changed work items by their present state, in the inbox's order and words, and leaves out the ones with no state", () => {
    expect(summarySentence([change("finished"), change("waiting"), change(null)])).toBe("1 needs you, 1 finished");
    expect(summarySentence([change("working"), change("working")])).toBe("2 working");
  });

  it("counts each changed work item once, in the order Cleared, Inspection lapsed, Needs you, Working, Finished: an inspection given since the look and a line that is cleared under one count, and a lapse since the look and a lapsed line under another (scenario 12)", () => {
    expect(summarySentence([change("cleared", 0, "cleared"), change("cleared"), change("lapsed", 0, "lapsed"), change("waiting")])).toBe("2 cleared, 1 inspection lapsed, 1 needs you");
    expect(summarySentence([change("finished"), change("working"), change("waiting"), change("lapsed"), change("lapsed", 0, "lapsed")])).toBe("2 inspections lapsed, 1 needs you, 1 working, 1 finished");
  });

  it("says how many work items changed where none of them has a state", () => {
    expect(summarySentence([change(null)])).toBe("1 work item changed");
    expect(summarySentence([change(null), change(null)])).toBe("2 work items changed");
  });

  it("adds after a full stop how many decisions were made without asking, the sum over the changed work items, of one and of several, and nothing where the sum is zero", () => {
    expect(summarySentence([change("waiting"), change(null, 2), change("finished", 1)])).toBe("1 needs you, 1 finished. 3 decisions made without asking.");
    expect(summarySentence([change("working", 1)])).toBe("1 working. 1 decision made without asking.");
    expect(summarySentence([change(null, 2), change(null)])).toBe("2 work items changed. 2 decisions made without asking.");
    expect(summarySentence([change("waiting", 0), change("waiting")])).toBe("2 need you");
  });

  it("counts the work items whose inspection was given as cleared and the ones whose inspection lapsed as lapsed inspections, before the states, each work item once, of one and of several", () => {
    expect(summarySentence([change("waiting", 0, "lapsed")])).toBe("1 inspection lapsed");
    expect(summarySentence([change("waiting", 0, "lapsed"), change("waiting", 0, "lapsed")])).toBe("2 inspections lapsed");
    expect(summarySentence([change("finished", 0, "cleared"), change("waiting", 0, "cleared"), change("waiting")])).toBe("2 cleared, 1 needs you");
    expect(summarySentence([change("finished", 3, "cleared")])).toBe("1 cleared. 3 decisions made without asking.");
    // A work item with no state beside an inspection is left out of the count, as beside a state.
    expect(summarySentence([change(null, 0, "cleared"), change(null)])).toBe("1 cleared");
  });
});

describe("summaryControls", () => {
  function change(id: number, state: InboxLine["state"], fields: Partial<WorkItem> = {}, pane?: SessionInfo): { workItem: WorkItem; line: InboxLine; session: SessionInfo | undefined } {
    return { workItem: { ...LOGIN, id, ...fields }, line: { title: "Fix the login bug", branch: "owlery/fix-the-login-bug", state, why: null, since: null, commits: "" }, session: pane };
  }
  const ASKED: Question = { id: 1, asks: "Which base does the branch start from?", grounds: "No document names it.", by: "inspector", options: [], default: null, answer: null, since: 3000 };
  const LAPSED: Inspection = { state: "lapsed", commit: "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c", why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." };
  const STOPPED: Chain = { state: "stopped", says: "Review round 2 failed: the session ended.", since: 80, stages: [] };

  it("makes answering the first work item that waits on a question or a pane that waits the main control, with the inbox beside it and a hint that names the question, past a line before it that waits for another reason", () => {
    const answer = (opens: number) => ({ main: { label: "Answer the first question", opens }, second: { label: "Open the inbox", opens: "inbox" }, hint: "Enter opens the first question." });
    expect(summaryControls([change(4, "finished"), change(7, "waiting", { questions: [ASKED] }), change(9, "waiting", { questions: [ASKED] })])).toEqual(answer(7));
    expect(summaryControls([change(3, "lapsed", { inspection: LAPSED }), change(7, "waiting", { questions: [ASKED] })])).toEqual(answer(7));
    expect(summaryControls([change(3, "waiting", { chain: STOPPED }), change(8, "waiting", { questions: [ASKED] })])).toEqual(answer(8));
    expect(summaryControls([change(3, "lapsed", { inspection: LAPSED }), change(9, "waiting", {}, session(5, { workItemId: 9, state: "waiting" }))])).toEqual(answer(9));
  });

  it("opens the first work item that waits for another reason, a lapsed inspection, a stopped chain or a failed check, saying so, where none waits on a question, a call or a pane, with the inbox beside it", () => {
    const first = (opens: number) => ({ main: { label: "Open the first that needs you", opens }, second: { label: "Open the inbox", opens: "inbox" }, hint: "Enter opens the first that needs you." });
    expect(summaryControls([change(4, "finished"), change(3, "lapsed", { inspection: LAPSED }), change(5, "waiting", { chain: STOPPED })])).toEqual(first(3));
    expect(summaryControls([change(5, "waiting", { chain: STOPPED })])).toEqual(first(5));
    const failed: PullRequest = { number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: "3f2a9c1", pushed: "3f2a9c1", checks: "failed", list: [{ name: "inspection", state: "failed", link: null }], listCount: 1, readAt: 10, failure: null };
    expect(summaryControls([change(4, "working"), change(2, "waiting", { pullRequest: failed })])).toEqual(first(2));
    // A pane that finished is no pane that waits.
    expect(summaryControls([change(6, "lapsed", { inspection: LAPSED }, session(5, { workItemId: 6, state: "finished" }))])).toEqual(first(6));
  });

  it("makes the inbox the main control and the only one where no changed work item waits, or none changed", () => {
    const alone = { main: { label: "Open the inbox", opens: "inbox" }, second: null, hint: "Enter opens it." };
    expect(summaryControls([change(4, "finished"), change(5, "working"), change(6, null)])).toEqual(alone);
    expect(summaryControls([])).toEqual(alone);
  });
});

describe("summaryHead", () => {
  const waits = [{ line: { title: "Fix the login bug", branch: "owlery/fix-the-login-bug", state: "waiting", why: "question", since: null, commits: "" } satisfies InboxLine, decided: 0, inspectionSince: null }];

  it("is the summary's sentence where a work item changed", () => {
    expect(summaryHead(true, waits)).toBe("1 needs you");
  });

  it("says that nothing changed where a look is recorded and no work item changed", () => {
    expect(summaryHead(true, [])).toBe("Nothing changed since you were last here.");
  });

  it("says that no look is recorded where none is", () => {
    expect(summaryHead(false, [])).toBe("No earlier look is recorded.");
  });
});

describe("bellSays", () => {
  it("says how many work items need the person and how many inspections lapsed, each in its state's own words as they agree with the count, and what a press does", () => {
    expect(bellSays(1, 0)).toBe("1 needs you. Show them alone.");
    expect(bellSays(2, 0)).toBe("2 need you. Show them alone.");
    expect(bellSays(0, 1)).toBe("1 inspection lapsed. Show them alone.");
    expect(bellSays(1, 2)).toBe("1 needs you, 2 inspections lapsed. Show them alone.");
  });

  it("says what a press does where no work item needs the person and no inspection lapsed", () => {
    expect(bellSays(0, 0)).toBe("Show the work items that need you or whose inspection lapsed alone.");
  });
});

describe("summaryCount", () => {
  it("says how many work items changed, and nothing where none did", () => {
    expect(summaryCount(3)).toBe("3 new");
    expect(summaryCount(1)).toBe("1 new");
    expect(summaryCount(0)).toBe("");
  });
});

describe("the summary against the look's state (H2)", () => {
  const COMMIT = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
  const CLEARED: Inspection = { state: "cleared", commit: COMMIT, why: null };
  const LAPSED: Inspection = { state: "lapsed", commit: COMMIT, why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." };
  const look = (workItems: WorkItem[]): Look => ({ at: 1000, sessions: [], workItems });
  const ASKED: Question = { id: 1, asks: "Which base does the branch start from?", grounds: "No document names it.", by: "inspector", options: [], default: null, answer: null, since: 3000 };
  const item = (id: number, fields: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, id, title: `Work item ${id}`, inspection: null, ...fields });

  it("counts four changed work items once each, one cleared since the look, one whose state went from working to cleared on the same inspection, one lapsed since the look and one that now waits, and opens the one that waits on an answer (scenario 12)", () => {
    const before = look([item(1), item(2, { inspection: CLEARED, state: { is: "working", why: "pane", since: 10 } }), item(3, { inspection: CLEARED }), item(4)]);
    const now = [item(1, { inspection: CLEARED }), item(2, { inspection: CLEARED }), item(3, { inspection: LAPSED }), item(4, { questions: [ASKED] })];
    const changes = changesSince(before, now, [], KINDS);
    expect(summarySentence(changes)).toBe("2 cleared, 1 inspection lapsed, 1 needs you");
    expect(summaryControls(changes).main).toEqual({ label: "Answer the first question", opens: 4 });
  });

  it("lists a work item whose state moved since the look, read from the state the look kept, and none whose state the look kept and nothing else changed (scenario 13)", () => {
    const moved = changesSince(look([item(1, { state: { is: "working", why: "pane", since: 10 } })]), [item(1, { state: { is: "finished", why: "pane", since: 20 } })], [], KINDS);
    expect(moved.map((change) => [change.workItem.id, change.sentence])).toEqual([[1, "Finished."]]);
    expect(changesSince(look([item(1, { state: { is: "finished", why: "pane", since: 20 } })]), [item(1, { state: { is: "finished", why: "pane", since: 20 } })], [], KINDS)).toEqual([]);
    // The look's copy keeps no stage a pane runs, so the rule over the copy would read the line asleep: the state the look kept is what it compares.
    const kept = { is: "working", why: "pane-stage", since: 10 } as const;
    expect(changesSince(look([item(1, { state: kept })]), [item(1, { paneStage: { kind: "round", round: 1, since: 10 }, state: kept })], [], KINDS)).toEqual([]);
  });

  describe("just after the daemon starts, before it reads a branch, so the present work items carry no inspection", () => {
    /** A work item as the daemon sends it before it read its branch: no `inspection`, `took` or `reviewed`. */
    const unread = (id: number, fields: Partial<WorkItem> = {}): WorkItem => {
      const { inspection: _inspection, ...rest } = item(id, fields);
      return rest as WorkItem;
    };
    /** A work item as the look keeps it: with its inspection reading and its kept state, and no request, no stage a pane runs, no taken commit and no `reviewed`, as `last-look.ts#lookOf` writes it. */
    const looked = (id: number, state: LineState, fields: Partial<WorkItem> = {}): WorkItem => {
      const { request: _request, paneStage: _paneStage, took: _took, reviewed: _reviewed, ...rest } = item(id, { ...fields, state });
      return rest as WorkItem;
    };
    const BATCH: Question = { ...ASKED, id: 2, asked: "batch", since: 3000 };

    it("lists no work item whose state the look kept and whose present work item gives it again: waiting on its request's questions, and a pane's stage, which the look's copy does not keep", () => {
      const request = { is: "waiting", why: "request", since: null } as const;
      const asking = { is: "waiting", why: "batch", since: 3000 } as const;
      const before = look([looked(1, asking, { questions: [BATCH] }), looked(2, request, { questions: [{ ...BATCH, answer: "Yes" }] })]);
      const now = [unread(1, { request: 7, questions: [BATCH], state: asking }), unread(2, { request: 7, questions: [{ ...BATCH, answer: "Yes" }], state: request })];
      expect(changesSince(before, now, [], KINDS)).toEqual([]);
      const stage = { is: "working", why: "pane-stage", since: 10 } as const;
      expect(changesSince(look([looked(3, stage)]), [unread(3, { paneStage: { kind: "round", round: 1, since: 10 }, state: stage })], [], KINDS)).toEqual([]);
    });

    it("keeps a state the look kept from the rows only the branch's reading gives, a commit taken from another work item's branch while its pull request has not merged and a head that owes `reviewed`", () => {
      const took = { is: "waiting", why: "took", since: null } as const;
      expect(changesSince(look([looked(4, took)]), [unread(4, { state: { is: null, why: null, since: null } })], [], KINDS)).toEqual([]);
      // The pull request is sent before the branch is read, so one that merged since the look ends the wait on the taken commit.
      const merged: PullRequest = { number: 12, url: "https://github.com/o/r/pull/12", state: "merged", head: "3f2a9c1", pushed: "3f2a9c1", checks: "passed", list: [], listCount: 0, readAt: 10, failure: null };
      const tookOpen = { ...looked(6, took), pullRequest: { ...merged, state: "open" as const } };
      expect(changesSince(look([tookOpen]), [unread(6, { pullRequest: merged, state: { is: "finished", why: "merged", since: null } })], [], KINDS).map((change) => change.sentence)).toEqual(["Finished."]);
      const reviewed = { is: "finished", why: "reviewed", since: null } as const;
      expect(changesSince(look([looked(5, reviewed)]), [unread(5, { state: { is: null, why: null, since: null } })], [], KINDS)).toEqual([]);
    });
  });
});
