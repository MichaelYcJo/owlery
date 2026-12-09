// layer: logic
// What an archive, a restore and a delete of a work item refuse, decided from
// what the archive's and the work items' subjects read
// (`src/daemon/archive-delete.ts`): whether a `deleteWorkItem`, an
// `archiveWorkItem` and a `restoreWorkItem` are taken, what a loss read for a
// delete gives it, which running session a request was not told of, what a
// plan read for an archive that removes the folder gives it, what a
// restore's plan gives it, and what the store's answer gives a restore of a
// folder an archive kept. Each case gives the functions what the subjects
// read, notes each read a function asks for, and reads what they answer; none
// starts a command. The cases that run the archive, the restore and the
// delete end to end through a daemon stand in `daemon-archive.test.ts`,
// `daemon-archive-panes.test.ts`, `daemon-work-items-archive.test.ts` and
// `daemon-work-items-archive-panes.test.ts`.
import { describe, expect, it } from "vitest";
import { ARCHIVE_CHANGED, CHAIN_RUNS, DELETE_FIELDS_SAYS, LOSS_CHANGED_SAYS, RESTORE_CHANGED, SESSION_STARTED_SAYS, UNFORCED_SAYS, archivePlanChecked, archiveTaken, deleteTaken, keptRestored, lossChecked, restorePlanChecked, restoreTaken, untoldSays } from "../src/daemon/archive-delete";

const TOLD = { panes: [3], headless: [4] };

describe("whether a `deleteWorkItem` is taken", () => {
  it("takes the stamp of the loss the person read, whether it is forced, and the running sessions the person was told of", () => {
    expect(deleteTaken({ stamp: "read", force: false, running: TOLD })).toEqual({ stamp: "read", force: false, running: TOLD });
    expect(deleteTaken({ stamp: "", force: true, running: { panes: [], headless: [] } })).toEqual({ stamp: "", force: true, running: { panes: [], headless: [] } });
  });

  it("refuses a stamp that is no string, a force that is no boolean, and running sessions that are not two lists of ids", () => {
    for (const fields of [{ stamp: 7, force: true, running: TOLD }, { force: true, running: TOLD }, { stamp: "read", force: "yes", running: TOLD }, { stamp: "read", running: TOLD }, { stamp: "read", force: true }, { stamp: "read", force: true, running: null }, { stamp: "read", force: true, running: { panes: [3] } }, { stamp: "read", force: true, running: { panes: "all", headless: [] } }, { stamp: "read", force: true, running: { panes: [3], headless: ["4"] } }]) {
      expect(deleteTaken(fields)).toEqual({ refused: DELETE_FIELDS_SAYS });
    }
    expect(DELETE_FIELDS_SAYS).toBe("a delete names the stamp of the loss the person read, whether it is forced, and the work item's running sessions");
  });
});

describe("what a loss read for a delete gives it", () => {
  /** A loss whose stamp the person read, that git does not block, that names no work, and where git reads the repository's folder. */
  const LOSS = { stamp: "read", blocked: null, unreachable: false, commitCount: 0, uncommittedCount: 0, untrackedCount: 0 };

  it("gives whether git reads nothing in the repository's folder, where the stamp is the one the person read and the loss names no work, forced or not", () => {
    expect(lossChecked(LOSS, "read", false)).toEqual({ unreachable: false });
    expect(lossChecked({ ...LOSS, unreachable: true }, "read", false)).toEqual({ unreachable: true });
    expect(lossChecked(LOSS, "read", true)).toEqual({ unreachable: false });
  });

  it("refuses a loss whose stamp is another than the person read, which the force does not stand in for, before it reads the block or the work", () => {
    expect(lossChecked({ ...LOSS, stamp: "since", blocked: "The worktree is locked.", commitCount: 1 }, "read", true)).toEqual({ refused: LOSS_CHANGED_SAYS });
    expect(LOSS_CHANGED_SAYS).toBe("What the delete would remove has changed. Read it again.");
  });

  it("refuses a loss git blocks with git's reason, forced or not, before it reads the work", () => {
    for (const force of [false, true]) expect(lossChecked({ ...LOSS, blocked: "The worktree /w is locked, so git does not remove it.", untrackedCount: 1 }, "read", force)).toEqual({ refused: "The worktree /w is locked, so git does not remove it." });
  });

  it("refuses a delete that is not forced where the loss names a commit, an uncommitted file or an untracked file, and takes it forced", () => {
    for (const work of [{ commitCount: 1 }, { uncommittedCount: 1 }, { untrackedCount: 2 }]) {
      expect(lossChecked({ ...LOSS, ...work }, "read", false)).toEqual({ refused: UNFORCED_SAYS });
      expect(lossChecked({ ...LOSS, ...work }, "read", true)).toEqual({ unreachable: false });
    }
    expect(UNFORCED_SAYS).toBe("The work item holds work a delete would lose. Check Force delete to delete it anyway.");
  });
});

describe("which running session a request was not told of", () => {
  it("refuses where a pane or a headless session runs that the request does not name, and takes the sessions it names, more than run among them", () => {
    expect(untoldSays({ panes: [3], headless: [4] }, TOLD)).toBeNull();
    expect(untoldSays({ panes: [], headless: [] }, TOLD)).toBeNull();
    expect(untoldSays({ panes: [3], headless: [] }, { panes: [3, 5], headless: [4] })).toBeNull();
    expect(untoldSays({ panes: [3, 5], headless: [4] }, TOLD)).toBe(SESSION_STARTED_SAYS);
    expect(untoldSays({ panes: [], headless: [6] }, TOLD)).toBe(SESSION_STARTED_SAYS);
    expect(SESSION_STARTED_SAYS).toBe("A session started since you looked. Read it again.");
  });
});

describe("whether an `archiveWorkItem` is taken at its turn", () => {
  type Held = { item: { id: number; archivedAt: number | null } };
  const HELD: Held = { item: { id: 7, archivedAt: null } };
  /** What an archive reads, with each read noted in `read` by its name; `held` undefined is a work item the daemon does not keep. */
  const archiveReads = (read: string[], given: { held?: Held | undefined; deleting?: boolean; archiving?: boolean; chain?: boolean } = {}) => ({
    workItem: (id: number) => {
      read.push(`workItem ${String(id)}`);
      return "held" in given ? given.held : HELD;
    },
    deleting: (id: number) => {
      read.push(`deleting ${String(id)}`);
      return given.deleting ?? false;
    },
    archiving: (id: number) => {
      read.push(`archiving ${String(id)}`);
      return given.archiving ?? false;
    },
    chainRuns: (id: number) => {
      read.push(`chainRuns ${String(id)}`);
      return given.chain ?? false;
    },
  });

  it("takes an archive that keeps the folder with no removal, and one that removes it with the stamp and the folders it keeps, once it read the work item, the delete, the archiving and the chain in that order", () => {
    const read: string[] = [];
    expect(archiveTaken({ id: 7, running: TOLD }, archiveReads(read))).toEqual({ held: HELD, running: TOLD, removal: null });
    expect(read).toEqual(["workItem 7", "deleting 7", "archiving 7", "chainRuns 7"]);
    const removal = { stamp: "planned", keep: ["node_modules/"] };
    expect(archiveTaken({ id: 7, running: TOLD, removeFolder: removal }, archiveReads([]))).toEqual({ held: HELD, running: TOLD, removal });
  });

  it("refuses running sessions that are not two lists of ids, a `chain` that is not true, and a `removeFolder` that names no stamp and list of folders, before it reads anything", () => {
    for (const running of [undefined, null, { panes: [1] }, { panes: "all", headless: [] }]) {
      const read: string[] = [];
      expect(archiveTaken({ id: 7, running }, archiveReads(read))).toEqual({ refused: "an archive names the work item's running sessions" });
      expect(read).toEqual([]);
    }
    for (const chain of [false, "yes"]) {
      const read: string[] = [];
      expect(archiveTaken({ id: 7, running: TOLD, chain }, archiveReads(read))).toEqual({ refused: "an archive says the person was told of the running chain with true" });
      expect(read).toEqual([]);
    }
    for (const removeFolder of [null, "planned", { stamp: 7, keep: [] }, { stamp: "planned" }, { stamp: "planned", keep: ["src/", 2] }]) {
      const read: string[] = [];
      expect(archiveTaken({ id: 7, running: TOLD, removeFolder }, archiveReads(read))).toEqual({ refused: "an archive that removes the folder names the stamp of the plan the person read and the ignored folders it keeps" });
      expect(read).toEqual([]);
    }
  });

  it("refuses an id of no work item the daemon keeps, and one that is no number without reading the store", () => {
    const read: string[] = [];
    expect(archiveTaken({ id: 9, running: TOLD }, archiveReads(read, { held: undefined }))).toEqual({ refused: "no work item 9" });
    expect(read).toEqual(["workItem 9"]);
    const none: string[] = [];
    expect(archiveTaken({ id: "7", running: TOLD }, archiveReads(none))).toEqual({ refused: "no work item 7" });
    expect(none).toEqual([]);
  });

  it("refuses an archive while a delete of the work item is under way, before it reads the archiving", () => {
    const read: string[] = [];
    expect(archiveTaken({ id: 7, running: TOLD }, archiveReads(read, { deleting: true, archiving: true }))).toEqual({ refused: "work item 7 is being deleted" });
    expect(read).toEqual(["workItem 7", "deleting 7"]);
  });

  it("is done with nothing more for a work item that is archived, reading no archiving and no chain, and for one another archive is under way for", () => {
    const read: string[] = [];
    expect(archiveTaken({ id: 7, running: TOLD }, archiveReads(read, { held: { item: { id: 7, archivedAt: 77 } }, chain: true }))).toEqual({ done: true });
    expect(read).toEqual(["workItem 7", "deleting 7"]);
    const under: string[] = [];
    expect(archiveTaken({ id: 7, running: TOLD }, archiveReads(under, { archiving: true, chain: true }))).toEqual({ done: true });
    expect(under).toEqual(["workItem 7", "deleting 7", "archiving 7"]);
  });

  it("refuses an archive where the work item's chain runs and the request does not say the person was told of it, and takes one that says so with true", () => {
    expect(archiveTaken({ id: 7, running: TOLD }, archiveReads([], { chain: true }))).toEqual({ refused: CHAIN_RUNS });
    expect(CHAIN_RUNS).toBe("The work item's chain is running, and the archive ends it. Read what the archive ends again.");
    expect(archiveTaken({ id: 7, running: TOLD, chain: true }, archiveReads([], { chain: true }))).toEqual({ held: HELD, running: TOLD, removal: null });
  });
});

describe("what a plan read for an archive that removes the folder gives it", () => {
  const PLAN = { removable: null, stamp: "planned", leftOut: [{ path: "node_modules/", kilobytes: 12 }, { path: "dist/", kilobytes: null }] };

  it("refuses nothing where the folder can go, the stamp is the person's and each kept folder is one the plan leaves out", () => {
    expect(archivePlanChecked(PLAN, { stamp: "planned", keep: [] })).toBeNull();
    expect(archivePlanChecked(PLAN, { stamp: "planned", keep: ["dist/", "node_modules/"] })).toBeNull();
  });

  it("refuses a folder git cannot remove with git's reason, before the stamp; a stamp another than the person read, before the kept folders; and the first kept folder the plan does not leave out", () => {
    expect(archivePlanChecked({ ...PLAN, removable: "The worktree /w is locked, so git does not remove it.", stamp: "since" }, { stamp: "planned", keep: ["src/"] })).toBe("The worktree /w is locked, so git does not remove it.");
    expect(archivePlanChecked({ ...PLAN, stamp: "since" }, { stamp: "planned", keep: ["src/"] })).toBe(ARCHIVE_CHANGED);
    expect(ARCHIVE_CHANGED).toBe("What the archive keeps has changed since you read it. Read it again.");
    expect(archivePlanChecked(PLAN, { stamp: "planned", keep: ["node_modules/", "src/", "lib/"] })).toBe("src/ is no ignored folder the archive leaves out.");
  });
});

describe("whether a `restoreWorkItem` of a removed folder is taken, and what its plan gives it", () => {
  it("takes a restore that names a stamp and a pane's size, and one that names neither, each left undefined", () => {
    expect(restoreTaken({ stamp: "planned", cols: 100, rows: 30 })).toEqual({ stamp: "planned", cols: 100, rows: 30 });
    expect(restoreTaken({})).toEqual({ stamp: undefined, cols: undefined, rows: undefined });
  });

  it("refuses a stamp that is no string and a pane's size that is no number", () => {
    for (const fields of [{ stamp: 7 }, { cols: "80" }, { rows: null }]) {
      expect(restoreTaken(fields)).toEqual({ refused: "a restore names the stamp of the plan the person read, and the size of the setup's pane, each where it names one" });
    }
  });

  const PLAN = { blocked: null, moved: null, stamp: "planned" };

  it("refuses nothing where the plan is not blocked and its stamp is the person's, or where the request names no stamp and the branch did not move", () => {
    expect(restorePlanChecked(PLAN, "planned")).toBeNull();
    expect(restorePlanChecked(PLAN, undefined)).toBeNull();
    expect(restorePlanChecked({ ...PLAN, moved: { from: "a1", to: "b2" } }, "planned")).toBeNull();
  });

  it("refuses a blocked plan with its reason, before the stamp; a stamp another than the plan's; and, where the request names no stamp, a branch that moved or is gone", () => {
    expect(restorePlanChecked({ ...PLAN, blocked: "/w holds a file or folder now, so the worktree cannot come back there." }, "since")).toBe("/w holds a file or folder now, so the worktree cannot come back there.");
    expect(restorePlanChecked(PLAN, "since")).toBe(RESTORE_CHANGED);
    expect(RESTORE_CHANGED).toBe("What the restore puts back has changed since you read it. Read it again.");
    expect(restorePlanChecked({ ...PLAN, moved: { from: "a1", to: "b2" } }, undefined)).toBe(RESTORE_CHANGED);
    expect(restorePlanChecked({ ...PLAN, moved: { from: "a1", to: null } }, undefined)).toBe(RESTORE_CHANGED);
  });

  it("answers the store's write of a restore of a kept folder with whether the work item changed, and refuses where the store keeps no work item of the id", () => {
    expect(keptRestored(7, true)).toEqual({ changed: true });
    expect(keptRestored(7, false)).toEqual({ changed: false });
    expect(keptRestored(9, undefined)).toEqual({ refused: "no work item 9" });
  });
});
