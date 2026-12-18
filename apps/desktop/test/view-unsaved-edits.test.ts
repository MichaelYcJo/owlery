// layer: logic
// The window's keeping of a work item's unsaved edit at the daemon, apart
// from the page (`src/renderer/view/unsaved-edits.ts`): which hand-over goes
// now, whether the daemon's lists mark the tab "Files", whether the disk
// still holds the bytes a kept edit started from, what the file's head
// says where the daemon refused a hand-over, and when an end the person asks
// for in the window goes on after the hand-overs (`frame/design.md` of #1205).
import { describe, expect, it } from "vitest";
import { ARCHIVED_SAYS, tooLargeSays } from "../src/daemon/daemon-unsaved-edits";
import { beforeEnd, changedSinceKept, HAND_OVER_BEFORE_END_MS, handOverDoes, handOverRefusalSays, listsMark } from "../src/renderer/view/unsaved-edits";

const READ = "a".repeat(64);
const EDIT = { path: "notes.txt", text: "the first line typed\n", read: READ };
const FREE = { unknown: false, onItsWay: false, kept: null };

describe("which hand-over of an unsaved edit goes now", () => {
  it("sends an edit where no hand-over of the work item is on its way, and waits with the next while one is, so one goes at a time (U8)", () => {
    expect(handOverDoes(EDIT, FREE)).toBe("send");
    expect(handOverDoes(EDIT, { ...FREE, onItsWay: true })).toBe("wait");
  });

  it("sends nothing where the daemon already keeps the same path, text and read, and sends an edit that differs in any of the three", () => {
    expect(handOverDoes(EDIT, { ...FREE, kept: { ...EDIT } })).toBeNull();
    expect(handOverDoes({ ...EDIT, text: "another text\n" }, { ...FREE, kept: EDIT })).toBe("send");
    expect(handOverDoes({ ...EDIT, path: "other.txt" }, { ...FREE, kept: EDIT })).toBe("send");
    expect(handOverDoes({ ...EDIT, read: "b".repeat(64) }, { ...FREE, kept: EDIT })).toBe("send");
  });

  it("sends nothing to a daemon that answered a hand-over as a request it does not know, so the edit stays in the page as before (U11)", () => {
    expect(handOverDoes(EDIT, { ...FREE, unknown: true })).toBeNull();
  });
});

describe('whether the daemon\'s lists mark the tab "Files"', () => {
  it("marks it where the lists name the file of an edit the daemon keeps, and not while the window lets that edit go, so the mark leaves at the person's act (U1, U7)", () => {
    expect(listsMark({ unsavedEdit: "notes.txt" }, false)).toBe(true);
    expect(listsMark({ unsavedEdit: "notes.txt" }, true)).toBe(false);
    expect(listsMark({ unsavedEdit: null }, false)).toBe(false);
  });

  it("does not mark it from a daemon of an earlier build, whose lists carry no such field (U11)", () => {
    expect(listsMark({}, false)).toBe(false);
  });
});

describe("whether the disk still holds the bytes a kept edit started from", () => {
  it("holds them where the read names the same bytes as the kept edit's read (U1)", () => {
    expect(changedSinceKept({ edit: { read: READ, readOnly: null, commits: true } }, EDIT)).toBe(false);
  });

  it("holds them no more where the bytes changed, or the file is gone, binary or past the bound, which a read gives with no text and no word on editing (U4)", () => {
    expect(changedSinceKept({ edit: { read: "b".repeat(64), readOnly: null, commits: true } }, EDIT)).toBe(true);
    expect(changedSinceKept({ edit: null }, EDIT)).toBe(true);
    expect(changedSinceKept({}, EDIT)).toBe(true);
  });
});

describe("what the file's head says where the daemon refused a hand-over", () => {
  it("says the daemon's own sentence, as for a text past its bound or an archived work item (U12)", () => {
    expect(handOverRefusalSays({ message: tooLargeSays(3_000_000) })).toBe(tooLargeSays(3_000_000));
    expect(handOverRefusalSays({ message: ARCHIVED_SAYS })).toBe("Owlery kept no copy of the unsaved edit: the work item is archived.");
  });

  it("says nothing where the daemon does not know the hand-over, as a daemon of an earlier build answers it (U11)", () => {
    expect(handOverRefusalSays({ message: "Unknown request type: keepUnsavedEdit", unknown: true })).toBeNull();
  });
});

describe("the wait before an end the person asks for in the window", () => {
  /** A wait before an end over hand-overs the case answers, with the timer it armed, and whether it settled once the page's queued work ran. */
  const waited = (): { answer: () => void; timer: () => { ms: number; run: () => void } | null; settled: () => Promise<boolean> } => {
    let answer = (): void => {};
    let timer: { ms: number; run: () => void } | null = null;
    let settled = false;
    void beforeEnd(new Promise<void>((done) => (answer = done)), (ms, run) => (timer = { ms, run })).then(() => (settled = true));
    return {
      answer: () => answer(),
      timer: () => timer,
      settled: async () => {
        await new Promise((done) => setImmediate(done));
        return settled;
      },
    };
  };

  it("lets the end go once the daemon answered every hand-over, before the wait has passed, and not before the answers (U10)", async () => {
    const wait = waited();
    expect(await wait.settled()).toBe(false);
    wait.answer();
    expect(await wait.settled()).toBe(true);
  });

  it("lets the end go once the wait has passed where the daemon answers no hand-over (U10)", async () => {
    const wait = waited();
    expect(wait.timer()?.ms).toBe(HAND_OVER_BEFORE_END_MS);
    expect(await wait.settled()).toBe(false);
    wait.timer()?.run();
    expect(await wait.settled()).toBe(true);
  });
});
