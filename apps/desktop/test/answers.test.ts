// layer: logic
// Which of the daemon's messages wait for the end of a press, and in which
// order they are then taken (src/renderer/answers.ts), with the window's own
// hold of a press and of an open menu (src/renderer/press.ts) over a stand-in
// for the window's pointer events. The built app's press, with the daemon's
// own answers, is `held-dialogs.test.ts` and `held-answers.test.ts`.
import { describe, expect, it } from "vitest";
import { AT_ONCE, type Handlers, IN_TWO_PARTS, intake } from "../src/renderer/answers";
import { BLUR_HOLD_MS, holdDraws, holdMenus, MENU_ASK_MS } from "../src/renderer/press";
import { answerWaits } from "../src/renderer/view/connection";
import type { ServerMessage } from "../src/shared/protocol";

type Kind = ServerMessage["type"];

/** Every kind the window's table of handlers holds, whose type asks for each: a kind added to the protocol does not compile here or there without an entry. */
const KINDS: Record<Kind, null> = {
  ready: null, inbox: null, accounts: null, stageModels: null, budgets: null, keepAwake: null, heavyRuns: null, machine: null, agentNotice: null, addEnded: null, started: null, workItemCreated: null, workItemPlan: null, issues: null, issue: null, foundIssues: null, baseFetched: null, renamePlan: null, recordsPlan: null, settlePlan: null, carryDraft: null, carried: null, workItemLoss: null, archivePlan: null, restorePlan: null, pullRequestMerged: null, done: null, headless: null, pullRequestOpened: null, inspectionStarted: null, gateOutput: null, checkOutput: null, pullRequestComments: null, pullRequestCommentsChanged: null, backRecords: null, path: null, recordFile: null, diffFiles: null, diffFile: null, fileAt: null, folder: null, worktreeFile: null, lineComments: null, lineCommentsSent: null, lineCommentsChanged: null, indexChanged: null, committed: null, pushed: null, worktreeFileSaved: null, unsavedEditKept: null, unsavedEditDropped: null, unsavedEdit: null, workflowDraft: null, conversations: null, ledger: null, ledgerExport: null, headlessDropped: null, error: null, replay: null, output: null, exit: null, agent: null, sourceListing: null, adoptions: null, adoptionPlan: null, sharedFound: null, sourceUsers: null, publishMark: null, milestones: null, milestoneRead: null, milestoneIssues: null, releasePlan: null, releaseOpened: null, releaseProposal: null, releaseNoteComposed: null, draftReleasePublished: null,
};
/** The kinds the window takes whole during a press, as issue #2072's frame lists them. */
const WHOLE = ["ready", "inbox", "accounts", "machine", "headless", "headlessDropped", "replay", "output", "exit", "agent"];

/** A message of a kind, with nothing of it but its kind and the id it is told apart by. */
const message = (type: string, requestId = 1): ServerMessage => ({ type, requestId }) as unknown as ServerMessage;

/** The intake over the window's own hold, with what each handler took, the pointer's events, the page's later tasks and its timers in the case's hands. */
function world(takes: (type: string, message: { requestId?: number }) => void = () => undefined) {
  const page = new EventTarget();
  const tasks: (() => void)[] = [];
  const timers = new Set<{ ms: number; run: () => void }>();
  const after = (ms: number, run: () => void): (() => void) => {
    const timer = { ms, run };
    timers.add(timer);
    return () => void timers.delete(timer);
  };
  const taken: string[] = [];
  const errors: unknown[] = [];
  const menu = { open: false };
  const refused: unknown[] = [];
  const waits = answerWaits({ after, refuse: (error) => refused.push(error) });
  const take = (type: string) => (each: ServerMessage) => {
    const { requestId } = each as { requestId?: number };
    taken.push(`${type} ${String(requestId)}`);
    takes(type, { requestId });
  };
  const handlers = Object.fromEntries(Object.keys(KINDS).map((type) => [type, type in IN_TWO_PARTS ? { joins: take(`${type}, joined,`), takes: take(type) } : take(type)])) as unknown as Handlers;
  const hold = holdMenus(holdDraws(page, (run) => tasks.push(run), after), () => menu.open, after, (error) => errors.push(error));
  return {
    arrives: intake(handlers, hold, (each) => waits.answered(each)),
    fire: (type: string, more: { button?: number; buttons?: number } = {}) => void page.dispatchEvent(Object.assign(new Event(type), more)),
    /** Runs the later tasks of the page. */
    later: () => tasks.splice(0).forEach((run) => run()),
    /** Runs each timer of that span that still waits. */
    passes: (ms: number) => [...timers].filter((timer) => timer.ms === ms).forEach((timer) => { timers.delete(timer); timer.run(); }),
    spans: () => [...timers].map(({ ms }) => ms),
    taken, errors, menu, waits, refused,
  };
}

describe("intake", () => {
  it("runs the handler of every kind it does not name once, after the release and not before it, and of each kind it names at once (#2072, S5)", () => {
    expect(Object.keys(AT_ONCE).sort()).toEqual([...WHOLE].sort());
    expect(Object.keys(IN_TWO_PARTS).sort()).toEqual(["started", "workItemCreated"]);
    for (const type of Object.keys(KINDS)) {
      const { arrives, fire, later, taken } = world();
      fire("pointerdown", { button: 0 });
      arrives(message(type));
      const during = WHOLE.includes(type) ? [`${type} 1`] : type in IN_TWO_PARTS ? [`${type}, joined, 1`] : [];
      expect(taken, `${type}, during the press`).toEqual(during);
      fire("pointerup", { button: 0 });
      expect(taken, `${type}, at the release, before the click`).toEqual(during);
      later();
      expect(taken, `${type}, after the release`).toEqual(WHOLE.includes(type) ? during : [...during, `${type} 1`]);
    }
  });

  it("takes every kind at once where no press is held and no menu stands open, both parts of one of two in their order, and lets a kind it does not know go", () => {
    const { arrives, taken } = world();
    for (const type of ["done", "inbox", "started", "a kind of a later daemon"]) arrives(message(type));
    expect(taken).toEqual(["done 1", "inbox 1", "started, joined, 1", "started 1"]);
  });

  it("takes the answers of one press once each in the order they came, before one that comes after the release, and reports an error of one with none of the others lost (#2072, S6)", () => {
    const { arrives, fire, later, taken, errors } = world((_, { requestId }) => {
      if (requestId === 2) throw new Error("the second answer's handling");
    });
    fire("pointerdown", { button: 0 });
    for (const [type, requestId] of [["folder", 1], ["error", 2], ["renamePlan", 3]] as const) arrives(message(type, requestId));
    fire("pointerup", { button: 0 });
    // It arrives after the click, before the task that takes the kept ones.
    arrives(message("done", 4));
    const all = ["folder 1", "error 2", "renamePlan 3", "done 4"];
    expect(taken).toEqual(all);
    later();
    expect(taken).toEqual(all);
    expect(errors).toEqual([new Error("the second answer's handling")]);
  });

  it("takes a kept answer whichever way the press ends: a release, one outside the window that the page hears as such, a cancel, a menu that took the pointer once it closes, the first move or the next press's release where no release came, and ten seconds after the focus went (#2072, S14 to S16)", () => {
    const ends: Record<string, (of: ReturnType<typeof world>) => void> = {
      "a release": ({ fire }) => fire("pointerup", { button: 0 }),
      "a cancel, as where the system or a drag takes the pointer": ({ fire }) => fire("pointercancel"),
      "the pointer back in the window with no button down": ({ fire }) => fire("pointermove", { buttons: 0 }),
      "a new press, let go": ({ fire }) => {
        fire("pointerdown", { button: 0 });
        fire("pointerup", { button: 0 });
      },
      "ten seconds after the window lost the focus, a key held or not": ({ fire, later, passes, spans, taken }) => {
        fire("keydown");
        fire("blur");
        later();
        expect(taken).toEqual([]);
        expect(spans()).toEqual([BLUR_HOLD_MS]);
        passes(BLUR_HOLD_MS);
      },
      "a menu the press opened, which takes the release, once it closes": ({ fire, later, passes, menu, taken }) => {
        menu.open = true;
        fire("pointercancel");
        later();
        expect(taken).toEqual([]);
        menu.open = false;
        passes(MENU_ASK_MS);
      },
    };
    for (const [how, end] of Object.entries(ends)) {
      const of = world();
      of.fire("pointerdown", { button: 0 });
      of.arrives(message("done"));
      expect(of.taken, `before ${how}`).toEqual([]);
      end(of);
      of.later();
      expect(of.taken, how).toEqual(["done 1"]);
      // Nothing of the press is left to hold what comes next, or to end a later press.
      of.arrives(message("done", 2));
      expect(of.taken, `after ${how}`).toEqual(["done 1", "done 2"]);
      expect(of.spans(), how).toEqual([]);
    }
  });

  it("holds nothing while a key alone is down, so an answer that comes as the window goes away under it is taken at once", () => {
    const { arrives, fire, taken } = world();
    fire("keydown");
    fire("blur");
    arrives(message("done"));
    expect(taken).toEqual(["done 1"]);
  });

  it("counts an answer as come when it arrives, so the window's wait on an earlier build's daemon says nothing where the press outlasts it (#2072, S8)", () => {
    const { arrives, fire, later, passes, spans, taken, waits, refused } = world();
    waits.ready({});
    waits.sent({ type: "planRename", requestId: 1, id: 1, title: "A name" });
    const [wait] = spans();
    expect(wait).toBeGreaterThan(0);
    fire("pointerdown", { button: 0 });
    arrives(message("renamePlan"));
    passes(wait as number);
    fire("pointerup", { button: 0 });
    later();
    expect(taken).toEqual(["renamePlan 1"]);
    expect(refused).toEqual([]);
  });
});
