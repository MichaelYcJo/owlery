// layer: logic
// Whether something starts in a work item now (`src/daemon/work-item-start.ts`):
// why nothing starts there, from the stored work item, the archives, the
// deletes and the removals of a repository under way and whether its folder
// stands, and whether a pane's
// `start` is taken, from the message, the kinds that continue, the account
// and that reason. Each case hands the function stand-ins for its reads,
// notes each read it asks for, and reads what it returns or the sentence it
// refuses with; none starts a command or reads a folder. The start's refused
// arm end to end through a daemon stands in `daemon-creation.test.ts`, and
// its taken arm, which opens a pane in the work item's worktree, in
// `daemon-creation-panes.test.ts`.
import { describe, expect, it } from "vitest";
import { type StartMessage, type StartingWorkItem, startAsked, whyNothingStarts } from "../src/daemon/work-item-start";

const ITEM: StartingWorkItem = { id: 4, archivedAt: null, worktree: "/work/project/four" };

/** Why nothing starts in `workItem`, with the archives, the deletes and the removals of a repository under way given, and the folders read, each noted in `read`; the folder stands unless `gone`. */
function nothingStarts(workItem: StartingWorkItem | undefined, under: { archiving?: number[]; deleting?: number[]; removing?: number[]; gone?: boolean } = {}): { why: string | null; read: string[] } {
  const read: string[] = [];
  const why = whyNothingStarts(4, workItem, {
    archiving: new Set(under.archiving ?? []),
    deleting: new Set(under.deleting ?? []),
    removing: new Set(under.removing ?? []),
    folderStands: (folder) => {
      read.push(folder);
      return under.gone !== true;
    },
  });
  return { why, read };
}

describe("why nothing starts in a work item", () => {
  it("lets something start in a work item the store holds, no archive or delete is under way for, whose repository is not being removed and whose folder stands, and reads the folder last", () => {
    expect(nothingStarts(ITEM, { archiving: [5], deleting: [6], removing: [7] })).toEqual({ why: null, read: ["/work/project/four"] });
  });

  it("names a work item the store does not hold by the id asked, and reads no folder", () => {
    expect(nothingStarts(undefined)).toEqual({ why: "no work item 4", read: [] });
  });

  it("refuses an archived work item and one an archive is under way for alike, before a delete under way, and reads no folder", () => {
    expect(nothingStarts({ ...ITEM, archivedAt: 1_700_000_000_000 })).toEqual({ why: "work item 4 is archived, restore it first", read: [] });
    expect(nothingStarts(ITEM, { archiving: [4] })).toEqual({ why: "work item 4 is archived, restore it first", read: [] });
    expect(nothingStarts({ ...ITEM, archivedAt: 1_700_000_000_000 }, { deleting: [4] }).why).toBe("work item 4 is archived, restore it first");
  });

  it("refuses a work item a delete is under way for, and reads no folder", () => {
    expect(nothingStarts(ITEM, { deleting: [4] })).toEqual({ why: "work item 4 is being deleted", read: [] });
  });

  it("refuses a work item whose repository is being removed with its work items kept, after an archive and a delete, and reads no folder (#1952)", () => {
    expect(nothingStarts(ITEM, { removing: [4], gone: true })).toEqual({ why: "the repository of work item 4 is being removed", read: [] });
    expect(nothingStarts({ ...ITEM, archivedAt: 1_700_000_000_000 }, { removing: [4] }).why).toBe("work item 4 is archived, restore it first");
    expect(nothingStarts(ITEM, { deleting: [4], removing: [4] }).why).toBe("work item 4 is being deleted");
  });

  it("refuses a work item whose folder is gone, naming the folder", () => {
    expect(nothingStarts(ITEM, { gone: true })).toEqual({ why: "the folder of work item 4 is gone: /work/project/four", read: ["/work/project/four"] });
  });
});

/** What a start takes for a message, or the sentence it refuses it with, and the reads it asked for in their order; the shell continues no conversation and Claude Code does, the accounts keep account 3 alone, and `why` is the reason nothing starts in work item 4. */
function started(message: StartMessage, why: string | null = null): { taken: unknown; read: string[] } {
  const read: string[] = [];
  try {
    const taken = startAsked(message, {
      continues: (kind) => {
        read.push(`continues ${kind}`);
        return kind === "claude";
      },
      accountSetting: (value) => {
        read.push(`account ${String(value)}`);
        if (value === undefined || value === null) return value;
        if (value !== 3) throw new Error("Owlery keeps no such account.");
        return 3;
      },
      whyNoRun: (workItemId) => {
        read.push(`whyNoRun ${String(workItemId)}`);
        return why;
      },
    });
    return { taken, read };
  } catch (error) {
    return { taken: error instanceof Error ? error.message : String(error), read };
  }
}

describe("whether a pane's start is taken", () => {
  it("takes a start in a work item something can start in, with no account named as none, and reads the account before why nothing starts", () => {
    expect(started({ kind: "shell", workItemId: 4 })).toEqual({ taken: { workItemId: 4, continueLatest: false, own: null }, read: ["account undefined", "whyNoRun 4"] });
    expect(started({ kind: "shell", workItemId: 4, accountId: null }).taken).toEqual({ workItemId: 4, continueLatest: false, own: null });
    expect(started({ kind: "shell", workItemId: 4, accountId: 3 }).taken).toEqual({ workItemId: 4, continueLatest: false, own: 3 });
  });

  it("refuses a start that names no work item, one that asks to continue among them, and reads nothing", () => {
    for (const workItemId of [undefined, "4", null]) {
      expect(started({ kind: "shell", workItemId }), String(workItemId)).toEqual({ taken: "a pane opens in a work item", read: [] });
      expect(started({ kind: "claude", workItemId, continueLatest: true }), String(workItemId)).toEqual({ taken: "a pane opens in a work item", read: [] });
    }
  });

  it("continues the latest conversation where the start asks it with true of a kind that continues, and asks no kind where it does not ask", () => {
    expect(started({ kind: "claude", workItemId: 4, continueLatest: true })).toEqual({ taken: { workItemId: 4, continueLatest: true, own: null }, read: ["continues claude", "account undefined", "whyNoRun 4"] });
    for (const continueLatest of [undefined, false, "true", 1]) expect(started({ kind: "shell", workItemId: 4, continueLatest }), String(continueLatest)).toEqual({ taken: { workItemId: 4, continueLatest: false, own: null }, read: ["account undefined", "whyNoRun 4"] });
  });

  it("refuses a start that asks a kind that continues no conversation to continue, and reads no account and no work item", () => {
    expect(started({ kind: "shell", workItemId: 4, continueLatest: true, accountId: 3 })).toEqual({ taken: "a pane of kind shell continues no conversation", read: ["continues shell"] });
  });

  it("refuses an account the accounts refuse with their sentence, and reads no work item", () => {
    expect(started({ kind: "shell", workItemId: 4, accountId: 9 })).toEqual({ taken: "Owlery keeps no such account.", read: ["account 9"] });
  });

  it("refuses a start in a work item nothing starts in with the reason, after the account", () => {
    expect(started({ kind: "shell", workItemId: 4, accountId: 3 }, "work item 4 is being deleted")).toEqual({ taken: "work item 4 is being deleted", read: ["account 3", "whyNoRun 4"] });
  });
});
