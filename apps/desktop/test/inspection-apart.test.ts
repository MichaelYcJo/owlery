// layer: logic
// Whether the daemon's reading of a work item's inspection and GitHub's check
// `inspection` stand apart at its pull request's head
// (`src/renderer/view/inspection-apart.ts`, #1387 S1 to S5, S7 and S9), and
// what each surface of the window says where they do (#1542 S1 to S13, S15 to
// S17), from the values the daemon sends alone. The merge that stays offered
// there stands in `merge-offer.test.ts`, its press in
// `daemon-merge-pull-request.test.ts`, and the surfaces the built app draws in
// `pull-request-comments-view.test.ts`.
import { describe, expect, it } from "vitest";
import { checkFailedSays, inspectionApartSays } from "../src/renderer/view/inspection-apart";
import { approvalPlaces, placeWords } from "../src/renderer/view/approval-line";
import { placeShown } from "../src/renderer/view/inspection";
import { inboxLine } from "../src/renderer/view/line";
import { mergeShown } from "../src/renderer/view/merge-pull-request";
import { pullRequestNotifications } from "../src/renderer/view/notifications";
import { changesSince, summarySentence } from "../src/renderer/view/summary";
import { STAGE_STOPPED_SAYS } from "../src/shared/merge-offer";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import type { FailedCheck, PullRequest, PullRequestCheck } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { KINDS, LOGIN, NOW, SEARCH, secondRow, session } from "./view-fixtures";

const HEAD = "3f2a9c1e5b7d9f01a2c4e6f8091b3d5f7a9c1e3b";
const POSTED = "https://github.com/owner/project/runs/153371347421";
const TITLE = "Inspection of the Owl Chain lapsed: the branch or its base changed after b61c80d";
/** The failed-check event of `inspection` at the head, its output read with the title given, at the address given. */
const event = (title: FailedCheck["title"], link = POSTED, more: Partial<FailedCheck> = {}): FailedCheck => ({ name: "inspection", link, head: HEAD, since: 5, output: "kept", ...(title === undefined ? {} : { title }), ...more });
/** A work item whose branch's head the daemon read cleared at HEAD, whose open pull request's head on GitHub is HEAD, and whose last read found the newest run of `inspection` failed at POSTED, with the events given. */
const apart = (events: FailedCheck[] = [event(TITLE)], pullRequest: Partial<PullRequest> = {}, item: Partial<WorkItem> = {}): WorkItem => ({
  ...LOGIN,
  inspection: { state: "cleared", commit: HEAD, why: null },
  branchHead: HEAD,
  pullRequest: { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: HEAD, pushed: HEAD, checks: "failed", list: [{ name: "inspection", state: "failed", link: POSTED }], listCount: 1, readAt: 1, failure: null, failedChecks: events, inspectionCheck: { state: "failed", link: POSTED }, ...pullRequest },
  ...item,
});
const NO_TITLE = `The check "inspection" failed on GitHub at the pull request's head, and Owlery holds no title of that run.`;

describe("the sentence of GitHub's check inspection at a cleared head", () => {
  it("names the check, says it failed on GitHub at the pull request's head, and gives the title GitHub gave that run (S1)", () => {
    expect(inspectionApartSays(apart())).toBe(`The check "inspection" failed on GitHub at the pull request's head: ${TITLE}`);
    expect(checkFailedSays(null)).toBe(NO_TITLE);
  });

  it("says Owlery holds no title where the event's output is unread, its title is null, empty or absent, its event stands at another address than the newest run's or at another head, or no event stands (S2)", () => {
    for (const events of [[event(undefined, POSTED, { output: "unread" })], [event(null)], [event("  ")], [event(undefined)], [event(TITLE, "https://github.com/owner/project/runs/1")], [event(TITLE, POSTED, { head: "b".repeat(40) })], [event(TITLE, POSTED, { name: "records" })], []]) expect(inspectionApartSays(apart(events)), JSON.stringify(events)).toBe(NO_TITLE);
    expect(inspectionApartSays(apart(undefined, { failedChecks: undefined }))).toBe(NO_TITLE);
  });

  it("says nothing where only one answer stands or both say the same: a lapsed inspection, none, no reading of the branch, a run that passed, is pending, neutral or skipped, no run read, a failed run read as running while it waits for a rerun, a merged or closed pull request, or none (S3)", () => {
    const silent: WorkItem[] = [
      apart(undefined, undefined, { inspection: { state: "lapsed", commit: HEAD, why: "A commit landed after it." } }),
      apart(undefined, undefined, { inspection: null }),
      apart(undefined, undefined, { inspection: undefined }),
      ...(["passed", "pending", "neutral", "skipped"] as const).map((state) => apart(undefined, { inspectionCheck: { state, link: POSTED } })),
      apart(undefined, { inspectionCheck: undefined }),
      // A failed run that waits for a rerun, since no hosted runner took its job: Owlery reads the checks as running (#1542 S16).
      apart(undefined, { checks: "pending", list: [{ name: "inspection", state: "pending", link: POSTED }] }),
      apart(undefined, { state: "merged" }),
      apart(undefined, { state: "closed" }),
      apart(undefined, undefined, { pullRequest: null }),
    ];
    for (const workItem of silent) expect(inspectionApartSays(workItem), JSON.stringify([workItem.inspection, workItem.pullRequest?.state, workItem.pullRequest?.inspectionCheck])).toBeNull();
  });

  it("says nothing where the branch's head the daemon read is not the pull request's head on GitHub, or the daemon sends no head of the branch (S4)", () => {
    expect(inspectionApartSays(apart(undefined, undefined, { branchHead: "c".repeat(40) }))).toBeNull();
    expect(inspectionApartSays(apart(undefined, { head: "c".repeat(40) }))).toBeNull();
    expect(inspectionApartSays(apart(undefined, undefined, { branchHead: undefined }))).toBeNull();
  });

  it("follows the newest run the read stored: a later run that passed takes the sentence away, and a later run that failed at another address names no title until its own output is read (S5, S7)", () => {
    expect(inspectionApartSays(apart([event(TITLE)], { inspectionCheck: { state: "passed", link: "https://github.com/owner/project/runs/2" } }))).toBeNull();
    const later = "https://github.com/owner/project/runs/2";
    expect(inspectionApartSays(apart([event(undefined, later, { output: "unread" })], { inspectionCheck: { state: "failed", link: later } }))).toBe(NO_TITLE);
    expect(inspectionApartSays(apart([event("Inspection of the Owl Chain lapsed: a later refusal", later)], { inspectionCheck: { state: "failed", link: later } }))).toBe(`The check "inspection" failed on GitHub at the pull request's head: Inspection of the Owl Chain lapsed: a later refusal`);
  });

  it("reads the newest run by its address among the listed ones, and stands on the last listed check where the cut list does not hold it (#1542 S16)", () => {
    const earlier = { name: "inspection", link: "https://github.com/owner/project/runs/1" };
    expect(inspectionApartSays(apart(undefined, { list: [{ ...earlier, state: "failed" }, { name: "inspection", state: "pending", link: POSTED }], listCount: 2 }))).toBeNull();
    expect(inspectionApartSays(apart(undefined, { list: [{ name: "inspection", state: "failed", link: POSTED }, { ...earlier, state: "pending" }], listCount: 2 }))).not.toBeNull();
    expect(inspectionApartSays(apart(undefined, { list: [{ name: "build", state: "failed", link: null }], listCount: 51 }))).not.toBeNull();
  });

  it("stands on the stored fields of a read that failed after them, which keeps the facts of the read before (S9)", () => {
    expect(inspectionApartSays(apart(undefined, { failure: "gh pr view failed: HTTP 502" }))).toBe(`The check "inspection" failed on GitHub at the pull request's head: ${TITLE}`);
  });
});

describe("each surface of a work item whose cleared inspection's check failed at the same head", () => {
  const LINE = "Check failed: inspection, though Owlery reads it cleared";
  const PLACE = 'Cleared at 3f2a9c1, but the check "inspection" failed on GitHub';
  const SENTENCE = `The check "inspection" failed on GitHub at the pull request's head: ${TITLE}`;
  const FAILED: PullRequestCheck = { name: "inspection", state: "failed", link: POSTED };
  const BUILD: PullRequestCheck = { name: "build", state: "failed", link: "https://github.com/owner/project/runs/7" };
  const BUILD_EVENT = event(undefined, BUILD.link ?? "", { name: "build" });
  const RECORDED = { recorded: { framed: true, rounds: 2, gate: HEAD, verdict: null }, newCommits: 1 };
  const base = { base: "main", draft: false };
  /** The work item whose two answers stand apart, with what its records say and a pull request that names its base. */
  const item = (pullRequest: Partial<PullRequest> = {}, more: Partial<WorkItem> = {}, events: FailedCheck[] = [event(TITLE)]): WorkItem => apart(events, { ...base, ...pullRequest }, { ...RECORDED, ...more });
  /** The same work item before the check failed: its checks passed. */
  const passed = (more: Partial<WorkItem> = {}): WorkItem => item({ checks: "passed", list: [{ ...FAILED, state: "passed" }], inspectionCheck: { state: "passed", link: POSTED }, failedChecks: undefined }, more);
  const line = (workItem: WorkItem): (string | null)[] => [inboxLine(workItem, [], KINDS).state, secondRow(workItem, undefined, false).text];
  const inspector = (workItem: WorkItem): (string | null)[] => {
    const place = approvalPlaces(workItem)?.find(({ role }) => role === "inspector");
    return place === undefined ? [] : [place.state, place.note, placeWords(place, NOW), place.under];
  };
  const merges = (workItem: WorkItem): string | undefined => mergeShown(workItem, { pressing: false, refusal: null })?.says;
  const MERGES = "Merges pull request #12 into main through your gh, at the head where the inspection is cleared.";
  const told = (before: WorkItem[], now: WorkItem[], inFront?: number): string[] => pullRequestNotifications(before, now, [], KINDS, inFront).map(({ body }) => body);
  const stage = (kind: ChainStage["kind"], state: ChainStage["state"], failure: string | null = null): ChainStage => ({ kind, round: 1, state, failure, startedAt: NOW, endedAt: state === "working" ? null : NOW, headlessId: null, refusals: 0, gate: null });
  const chain = (state: Chain["state"], ...stages: ChainStage[]): Chain => ({ state, says: "The chain stopped.", stages, since: NOW });
  const ASKS = { id: 1, asks: "Which base?", grounds: "None names it.", by: "inspector", options: [], default: null, answer: null, since: NOW };

  it("makes the line wait and say that the check failed though Owlery reads the inspection cleared, before another failed check that GitHub lists first (#1542 S1, S2)", () => {
    expect(line(passed())).toEqual(["cleared", "Cleared"]);
    expect(line(item())).toEqual(["waiting", LINE]);
    expect(line(item({ list: [BUILD, FAILED], listCount: 2 }, {}, [BUILD_EVENT, event(TITLE)]))).toEqual(["waiting", LINE]);
    // Another check that failed alone is named as before.
    expect(line(item({ list: [BUILD], inspectionCheck: { state: "passed", link: POSTED } }, {}, [BUILD_EVENT]))).toEqual(["waiting", "Check failed: build"]);
  });

  it("raises one notification of the failed inspection with the line's words, each other failed check with its own, and none again for the event it told, whatever its title reads by then (#1542 S2, S4)", () => {
    const failed = item({}, {}, [event(undefined, POSTED, { output: "unread" })]);
    expect(pullRequestNotifications([passed()], [failed], [], KINDS, undefined)).toEqual([{ workItemId: 1, title: LOGIN.title, body: LINE }]);
    expect(told([failed], [item()])).toEqual([]);
    expect(told([passed()], [item({ list: [BUILD, FAILED], listCount: 2 }, {}, [BUILD_EVENT, event(TITLE)])])).toEqual(["Check failed: build", LINE]);
  });

  it("raises it again for a later failure of the check at the same head and at a new head and for a work item a later list adds, and none for a pass between them (#1542 S5)", () => {
    const later = item({}, {}, [event(TITLE, POSTED, { since: 9 })]);
    expect(told([item()], [later])).toEqual([LINE]);
    expect(told([item()], [passed()]).filter((body) => body.startsWith("Check failed"))).toEqual([]);
    const next = "c".repeat(40);
    const moved = item({ head: next, pushed: next }, { branchHead: next, inspection: { state: "cleared", commit: next, why: null } }, [event(TITLE, POSTED, { head: next })]);
    expect(told([item()], [moved])).toEqual([LINE]);
    expect(told([], [item()])).toEqual([LINE]);
  });

  it("raises none for a muted work item, the one in front of a focused window or an archived one, and says the check alone, once, where the daemon had not read the branch yet (#1542 S6)", () => {
    expect(told([passed({ muted: true })], [item({}, { muted: true })])).toEqual([]);
    expect(told([passed()], [item()], 1)).toEqual([]);
    expect(told([passed()], [])).toEqual([]);
    const unread = item({}, { inspection: undefined, branchHead: undefined });
    expect(told([passed()], [unread])).toEqual(["Check failed: inspection"]);
    expect(told([unread], [item()])).toEqual([]);
    expect(line(item())[1]).toBe(LINE);
  });

  it("says at the inspection's place, still lit, that the check failed on GitHub, and leaves a lapsed place and an unread one as they were (#1542 S7)", () => {
    expect(placeShown(item())).toEqual({ state: "cleared", words: PLACE, why: "" });
    expect(placeShown(passed()).words).toBe("Cleared at 3f2a9c1");
    expect(placeShown(item({}, { inspection: { state: "lapsed", commit: HEAD, why: "A commit landed." } })).words).toBe("Inspection lapsed, cleared at 3f2a9c1");
    expect(placeShown({ ...LOGIN, route: { route: "review", destination: null } }).state).toBe("untaken");
  });

  it("makes the inspector's place of the approval line wait, say Check failed and give the check's sentence with its title under the places (#1542 S8, S15)", () => {
    expect(inspector(passed())).toEqual(["finished", "Cleared", "Inspector: Cleared at 3f2a9c1", null]);
    expect(inspector(item())).toEqual(["waiting", "Check failed", `Inspector: ${PLACE}`, `Inspector: ${SENTENCE}`]);
    expect(inspector(item({}, {}, []))[3]).toBe(`Inspector: ${NO_TITLE}`);
  });

  it("leaves the line to a row that comes before a failed check, an open question, a stopped chain, a pane that waits or works and a request for changes, while the inspection's place, the approval line and the merge say theirs (#1542 S3)", () => {
    const asked = item({}, { questions: [{ ...ASKS, by: "crafter" }] });
    const stopped = item({}, { chain: chain("stopped", stage("gate", "finished"), stage("round", "failed", "no")) });
    const wants = item({ comments: [{ kind: "review", id: 1, author: "dana", bot: false, review: "changes-requested", place: null, url: "", written: "2026-12-15T09:00:00Z", since: 1, words: true, taken: null }] });
    expect([asked, stopped, wants].map((workItem) => line(workItem)[1])).toEqual(["Which base?", "The chain stopped.", "dana wrote on the pull request"]);
    for (const state of ["waiting", "working"] as const) {
      const pane = session(3, { state, stateText: "Runs it." });
      expect([inboxLine(item(), [pane], KINDS).state, secondRow(item(), pane, false).text]).toEqual([state, "Runs it."]);
    }
    for (const workItem of [asked, stopped, wants]) {
      expect(placeShown(workItem).words).toBe(PLACE);
      expect(inspector(workItem).slice(0, 2)).toEqual(["waiting", "Check failed"]);
      expect(merges(workItem)).toContain(`${SENTENCE}.`);
    }
    // What the inspector asks, and a stage of the inspector that runs or failed, keep its place.
    expect(inspector(item({}, { questions: [ASKS] })).slice(0, 2)).toEqual(["waiting", "Needs you"]);
    expect(inspector(item({}, { chain: chain("running", stage("inspection", "working")) }))[1]).toBe("Judging");
    expect(inspector(item({}, { chain: chain("stopped", stage("inspection", "failed", "no")) })).slice(0, 2)).toEqual(["failed", "Failed"]);
  });

  it("says a change whose inspection cleared since the look with the check's sentence before what came back, and counts and orders it by its line's state (#1542 S10)", () => {
    const now = item({}, { cameBack: { events: [{ kind: "check", name: "records", batch: 1, close: "fixed" }], cleared: HEAD } });
    const look = { at: 1, sessions: [], workItems: [{ ...passed(), inspection: null }, { ...SEARCH, inspection: null }] };
    const other: WorkItem = { ...SEARCH, inspection: { state: "cleared", commit: HEAD, why: null } };
    const changes = changesSince(look, [now, other], [], KINDS);
    expect(changes.map((change) => [change.workItem.id, change.sentence])).toEqual([
      [2, "Cleared at 3f2a9c1."],
      [1, `Cleared at 3f2a9c1 after 2 review rounds. The check "inspection" failed on GitHub at the pull request's head. Check records came back.`],
    ]);
    expect(summarySentence(changes)).toBe("1 cleared, 1 needs you");
    // A work item whose inspection had cleared at the look is listed for its line, which now waits.
    expect(changesSince({ ...look, workItems: [passed()] }, [item()], [], KINDS).map(({ sentence }) => sentence)).toEqual(["Needs you."]);
  });

  it("keeps Merge pressable and puts the check's sentence after what a press does, ended with a full stop where the title ends with none, before GitHub's sentence and the one on requested changes (#1542 S11, S12, S15)", () => {
    expect(mergeShown(item(), { pressing: false, refusal: null })).toMatchObject({ label: "Merge", disabled: false, says: `${MERGES} ${SENTENCE}.` });
    for (const title of ["It lapsed.", "Which one?", "Stop!"]) expect(merges(item({}, {}, [event(title)]))).toBe(`${MERGES} The check "inspection" failed on GitHub at the pull request's head: ${title}`);
    expect(merges(item({}, {}, []))).toBe(`${MERGES} ${NO_TITLE}`);
    const blocked = item({ mergeState: { mergeable: "MERGEABLE", status: "BLOCKED" }, comments: [{ kind: "review", id: 1, author: "dana", bot: false, review: "changes-requested", place: null, url: "", written: "2026-12-15T09:00:00Z", since: 1, words: true, taken: null }] });
    expect(merges(blocked)).toBe(`${MERGES} ${SENTENCE}. GitHub reports that the rules of main block the merge. It merges over the changes dana requested.`);
    expect(merges(passed())).toBe(MERGES);
  });

  it("gives a button that is refused for another reason that reason alone (#1542 S13)", () => {
    expect(mergeShown(item({}, { chain: chain("stopped", stage("pull-request", "failed", "no")) }), { pressing: false, refusal: null })).toMatchObject({ disabled: true, says: STAGE_STOPPED_SAYS });
    for (const refused of [{ draft: true }, { pushed: "d".repeat(40) }, { testRunner: { name: "gate", state: "pending" as const } }]) {
      const shown = mergeShown(item(refused), { pressing: false, refusal: null });
      expect(shown?.disabled).toBe(true);
      expect(shown?.says).not.toContain('"inspection"');
    }
  });

  it("says what it said before on every surface once the newest run passed, runs again, was neutral or skipped, or waits for a rerun, the pull request merged, closed or moved, or the daemon sends no reading (#1542 S9, S16, S17)", () => {
    const others: WorkItem[] = [
      passed(),
      ...(["pending", "neutral", "skipped"] as const).map((state) => item({ checks: state === "pending" ? "pending" : "passed", list: [{ ...FAILED, state }], inspectionCheck: { state, link: POSTED }, failedChecks: undefined })),
      // The job no hosted runner took: the newest run failed, and the checks read as running until its rerun's time is over.
      item({ checks: "pending", list: [{ ...FAILED, state: "pending" }] }),
      // The same job while another check failed, so the checks together read failed.
      item({ list: [BUILD, { ...FAILED, state: "pending" }], listCount: 2 }, {}, [BUILD_EVENT]),
      // The same job left out of a list that is cut, while no check reads failed.
      item({ checks: "pending", list: [{ ...BUILD, state: "pending" }], listCount: 51 }),
      // The same job left out of a list that is cut among the checks that wait, while another check failed.
      item({ list: [BUILD, { ...BUILD, name: "unit", state: "pending" }], listCount: 51 }, {}, [BUILD_EVENT]),
      item({ state: "merged" }),
      item({ state: "closed" }),
      item({ head: "d".repeat(40) }),
      item({}, { branchHead: undefined }),
      item({ inspectionCheck: undefined }),
    ];
    for (const workItem of others) {
      const which = JSON.stringify([workItem.pullRequest, workItem.branchHead]);
      expect(inspectionApartSays(workItem), which).toBeNull();
      expect(line(workItem)[1], which).not.toContain("Owlery reads it cleared");
      expect(placeShown(workItem).words, which).toBe("Cleared at 3f2a9c1");
      expect(inspector(workItem).slice(0, 2), which).toEqual(["finished", "Cleared"]);
      expect(merges(workItem) ?? "", which).not.toContain('"inspection"');
      expect(changesSince({ at: 1, sessions: [], workItems: [{ ...workItem, inspection: null }] }, [workItem], [], KINDS)[0], which).toMatchObject({ sentence: "Cleared at 3f2a9c1 after 2 review rounds.", inspectionSince: "cleared" });
    }
    // A read that failed keeps the facts of the read before it.
    expect([line(item({ failure: "gh pr view failed: HTTP 502" }))[1], placeShown(item({ failure: "HTTP 502" })).words]).toEqual([LINE, PLACE]);
  });
});
