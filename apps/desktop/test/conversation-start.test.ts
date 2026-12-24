// layer: logic
// Whether an agent starts again on a conversation it keeps
// (`src/daemon/conversation-start.ts`): which panes start again on their
// conversation, which keep a record, what an ended pane offers, what a
// resume, a bring-in and a change of account ask before anything is read of
// their place, the account a bring-in takes, the live pane that runs a
// conversation, the folders the agent's live listing is asked under and its
// refusals, the checks after that listing, and the checks of a change of
// account after the old process's exit. Each case hands the function
// stand-ins for its reads, notes each read it asks for, and reads what it
// returns or the sentence it refuses with; none starts a command, a pane or a
// daemon. Each act end to end through a daemon, and the order of its checks
// against its awaits, stands in `daemon-resume.test.ts`,
// `daemon-conversations.test.ts`, `daemon-conversations-no-pane.test.ts` and
// `daemon-panes-claude.test.ts`.
import { describe, expect, it } from "vitest";
import { type AfterListing, type ConversationPane, type Place, bringInAccount, bringInAsked, changeAfterExit, changeAsked, checkAfterListing, checkListing, checkNoLivePane, checkSameConversations, goneBranchSays, listingFailedSays, listingFolders, livePane, notKeptSays, recordKept, resumeAsked, resumeOffer, startsAgain } from "../src/daemon/conversation-start";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import type { PaneKindInfo } from "../src/shared/protocol-sessions";

const CONVERSATION = "a99099b6-accd-47d0-853b-547820b31e6d";

/** A Claude Code pane of work item 4 whose process ended, on the conversation, under account 1, with what `changes` gives in place of any of it. */
function pane(changes: { info?: Partial<ConversationPane["info"]>; conversation?: string | undefined; replacing?: boolean } = {}): ConversationPane {
  return { info: { id: 7, kind: "claude", alive: false, workItemId: 4, accountId: 1, signsIn: null, ...changes.info }, conversation: "conversation" in changes ? changes.conversation : CONVERSATION, replacing: changes.replacing ?? false };
}

/** What the sentence of an error a call throws says, or what the call returns. */
function outcome(call: () => unknown): unknown {
  try {
    return call();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

describe("which panes start again on their conversation", () => {
  it("starts a pane of a kind that declares `resumes` again, and no pane of a kind that declares none or that the daemon does not offer", () => {
    expect(startsAgain(PANE_KINDS, "claude")).toBe(true);
    expect(startsAgain(PANE_KINDS, "shell")).toBe(false);
    expect(startsAgain(PANE_KINDS.filter((offered) => offered.kind === "shell"), "claude")).toBe(false);
    expect(startsAgain(PANE_KINDS.map((offered) => ({ ...offered, resumes: false })), "claude")).toBe(false);
  });

  it("keeps a record of a pane of a work item whose agent named its conversation, with both, and of no pane in no work item, no sign-in pane, none whose agent named none, and none of a kind that starts on none again", () => {
    expect(recordKept(pane(), PANE_KINDS)).toEqual({ workItemId: 4, conversation: CONVERSATION });
    expect(recordKept(pane({ info: { signsIn: undefined } }), PANE_KINDS)).toEqual({ workItemId: 4, conversation: CONVERSATION });
    expect(recordKept(pane({ info: { workItemId: null } }), PANE_KINDS)).toBeNull();
    expect(recordKept(pane({ info: { signsIn: 2 } }), PANE_KINDS)).toBeNull();
    expect(recordKept(pane({ conversation: undefined }), PANE_KINDS)).toBeNull();
    expect(recordKept(pane({ info: { kind: "shell" } }), PANE_KINDS)).toBeNull();
  });
});

/** What an ended pane offers with the store, the folder, the place and the record given, and each read it asked for in its order; the store holds work item 4, in its worktree, not archived, unless `stored` says otherwise, no archive is under way for it unless `archiving` says so, and no delete of it or removal of its repository unless `leaving` does. */
function offered(of: ConversationPane, given: { stored?: { archivedAt: number | null; worktree: string } | null; archiving?: boolean; leaving?: boolean; gone?: boolean; place?: Place; working?: boolean } = {}): { offer: unknown; read: string[] } {
  const read: string[] = [];
  const offer = resumeOffer(of, PANE_KINDS, {
    workItem: (workItemId) => {
      read.push(`work item ${String(workItemId)}`);
      return given.stored === null ? undefined : (given.stored ?? { archivedAt: null, worktree: "/work/four" });
    },
    archiving: (workItemId) => {
      read.push(`archiving ${String(workItemId)}`);
      return given.archiving === true;
    },
    leaving: (workItemId) => {
      read.push(`leaving ${String(workItemId)}`);
      return given.leaving === true;
    },
    folderStands: (folder) => {
      read.push(`folder ${folder}`);
      return given.gone !== true;
    },
    place: given.place,
    working: () => {
      read.push("record");
      return given.working === true;
    },
  });
  return { offer, read };
}

describe("what an ended pane offers", () => {
  it("offers a resume of a pane whose place stands, cut where its record says its agent was working, and reads the store, the archives, the deletes and the removals under way, the folder and the record in that order", () => {
    expect(offered(pane(), { working: true })).toEqual({ offer: { can: true, cut: true }, read: ["work item 4", "archiving 4", "leaving 4", "folder /work/four", "record"] });
    expect(offered(pane(), { place: { branchGone: false, conversationGone: false } })).toEqual({ offer: { can: true, cut: false }, read: ["work item 4", "archiving 4", "leaving 4", "folder /work/four", "record"] });
  });

  it("offers nothing on a pane whose process runs, one in no work item, one whose agent named no conversation and a shell, and reads nothing", () => {
    for (const of of [pane({ info: { alive: true } }), pane({ info: { workItemId: null } }), pane({ conversation: undefined }), pane({ info: { kind: "shell" } })]) expect(offered(of)).toEqual({ offer: null, read: [] });
  });

  it("offers nothing on a pane of a work item the store does not hold, and reads no folder", () => {
    expect(offered(pane(), { stored: null })).toEqual({ offer: null, read: ["work item 4"] });
  });

  it("offers no resume of an archived work item, before its folder, which it reads not", () => {
    expect(offered(pane(), { stored: { archivedAt: 1_700_000_000_000, worktree: "/work/four" }, gone: true })).toEqual({ offer: { can: false, why: "archived" }, read: ["work item 4"] });
  });

  it("offers no resume of a work item an archive is under way for, which the store does not hold as archived yet, before its folder, which it reads not (#1788)", () => {
    expect(offered(pane(), { archiving: true, gone: true, working: true })).toEqual({ offer: { can: false, why: "archived" }, read: ["work item 4", "archiving 4"] });
  });

  it("offers nothing on a pane of a work item that is being deleted or whose repository is being removed, before its folder, which it reads not, and says archived where the work item is archived or being archived (#1952)", () => {
    expect(offered(pane(), { leaving: true, gone: true, working: true })).toEqual({ offer: null, read: ["work item 4", "archiving 4", "leaving 4"] });
    expect(offered(pane(), { leaving: true, stored: { archivedAt: 1_700_000_000_000, worktree: "/work/four" } }).offer).toEqual({ can: false, why: "archived" });
    expect(offered(pane(), { leaving: true, archiving: true }).offer).toEqual({ can: false, why: "archived" });
  });

  it("offers no resume where the folder is gone, before what the place last read found, and reads no record", () => {
    expect(offered(pane(), { gone: true, place: { branchGone: true, conversationGone: true } })).toEqual({ offer: { can: false, why: "folder-gone" }, read: ["work item 4", "archiving 4", "leaving 4", "folder /work/four"] });
  });

  it("offers no resume where the place last read found the branch gone, before the conversation no longer kept, and none where it found the conversation alone gone, reading no record", () => {
    expect(offered(pane(), { place: { branchGone: true, conversationGone: true } })).toEqual({ offer: { can: false, why: "branch-gone" }, read: ["work item 4", "archiving 4", "leaving 4", "folder /work/four"] });
    expect(offered(pane(), { place: { branchGone: false, conversationGone: true } })).toEqual({ offer: { can: false, why: "conversation-gone" }, read: ["work item 4", "archiving 4", "leaving 4", "folder /work/four"] });
  });
});

describe("what a resume asks before its place is read", () => {
  const resumed = (id: unknown, of: ConversationPane | undefined, resuming: number[] = []): unknown => outcome(() => resumeAsked(id, of, new Set(resuming), PANE_KINDS));

  it("takes a resume of an ended pane of a work item whose agent named its conversation, with the pane, the work item and the conversation", () => {
    const of = pane();
    const taken = resumeAsked(7, of, new Set([8]), PANE_KINDS);
    expect(taken).toEqual({ pane: of, workItemId: 4, conversation: CONVERSATION });
    expect(taken.pane).toBe(of);
  });

  it("refuses, in this order, a pane the daemon does not list by the id asked, one a resume waits for, one whose account is being changed, one whose process runs, a pane in no work item or of a kind that starts on none again, and one whose agent named no conversation", () => {
    expect(resumed("x", undefined)).toBe("No pane x is open.");
    expect(resumed(7, pane({ info: { alive: true }, replacing: true }), [7])).toBe("A resume of the pane waits already.");
    expect(resumed(7, pane({ info: { alive: true }, replacing: true }))).toBe("The pane's account is being changed, and its agent starts again once it has.");
    expect(resumed(7, pane({ info: { alive: true, kind: "shell" } }))).toBe("The pane's process runs, so it has nothing to resume.");
    expect(resumed(7, pane({ info: { workItemId: null }, conversation: undefined }))).toBe("A pane of this kind does not start again on its conversation. Open a new pane.");
    expect(resumed(7, pane({ info: { kind: "shell" }, conversation: undefined }))).toBe("A pane of this kind does not start again on its conversation. Open a new pane.");
    expect(resumed(7, pane({ conversation: undefined }))).toBe("The pane's agent named no conversation, so there is none to resume.");
  });
});

describe("what a bring-in asks before its place is read", () => {
  const asked = (message: Record<string, unknown>, kinds: readonly PaneKindInfo[] = PANE_KINDS, bringing: string[] = []): unknown => outcome(() => bringInAsked(message, kinds, new Set(bringing)));
  const message = { workItemId: 4, conversation: CONVERSATION, cols: 100, rows: 30 };

  it("takes a bring-in that names the work item, a conversation's id in either case and the size, with the first kind that starts on a conversation again", () => {
    expect(asked(message, PANE_KINDS, ["11111111-1111-4111-8111-111111111111"])).toEqual({ workItemId: 4, conversation: CONVERSATION, cols: 100, rows: 30, kind: "claude" });
    expect(asked({ ...message, conversation: CONVERSATION.toUpperCase() })).toEqual({ workItemId: 4, conversation: CONVERSATION.toUpperCase(), cols: 100, rows: 30, kind: "claude" });
    const second: PaneKindInfo = { kind: "shell", label: "Another", reportsState: false, continues: false, resumes: true };
    expect(asked(message, [...PANE_KINDS.filter((offered) => offered.kind === "shell"), second, ...PANE_KINDS.filter((offered) => offered.kind === "claude")])).toEqual({ ...message, kind: "shell" });
  });

  it("refuses a message that names no work item or no size before a conversation that is no id", () => {
    for (const field of ["workItemId", "cols", "rows"]) expect(asked({ ...message, [field]: "4", conversation: "no id" }), field).toBe("A bring-in names the work item and the size of its pane.");
  });

  it("refuses a text that is no conversation's id, a path that holds one among them, and a value that is no text, a list that holds an id among them, before a daemon with no kind that starts on a conversation", () => {
    for (const conversation of [`../${CONVERSATION}`, `${CONVERSATION} `, CONVERSATION.slice(1), 7, undefined, [CONVERSATION]]) expect(asked({ ...message, conversation }, [], [CONVERSATION]), String(conversation)).toBe("A conversation is named by its id.");
  });

  it("refuses a daemon with no kind of pane that starts on a conversation, before a bring-in that waits", () => {
    expect(asked(message, PANE_KINDS.filter((offered) => offered.kind === "shell"), [CONVERSATION])).toBe("No kind of pane of this daemon starts on a conversation.");
  });

  it("refuses a conversation a bring-in waits for already", () => {
    expect(asked(message, PANE_KINDS, [CONVERSATION])).toBe("A bring-in of the conversation waits already.");
  });
});

describe("the sentences of a place that refuses", () => {
  it("names the gone branch and the work item, and what the act does not do", () => {
    expect(goneBranchSays("resume", "taken-by-hand", 4)).toBe("The branch taken-by-hand of work item 4 is gone, so the pane's conversation is not resumed in its worktree.");
    expect(goneBranchSays("bring-in", "taken-by-hand", 4)).toBe("The branch taken-by-hand of work item 4 is gone, so no conversation is brought into its worktree.");
  });

  it("names the account whose folder no longer keeps a resumed pane's conversation", () => {
    expect(notKeptSays("System default")).toBe(`"System default" no longer keeps the pane's conversation, so it cannot be resumed.`);
  });
});

describe("the account a bring-in takes", () => {
  /** The account taken, or the refusal, with the accounts `keeps` was asked of, where the folders of `keeping` keep the conversation. */
  const taken = (given: number, listed: number[], keeping: number[]): { account: unknown; asked: number[] } => {
    const asked: number[] = [];
    const account = outcome(() =>
      bringInAccount(given, listed, (id) => {
        asked.push(id);
        return keeping.includes(id);
      }),
    );
    return { account, asked };
  };

  it("takes the work item's account where its folder keeps the conversation, and asks no other", () => {
    expect(taken(2, [0, 1, 2], [1, 2])).toEqual({ account: 2, asked: [2] });
  });

  it("takes otherwise the first kept account whose folder keeps it, asking each in order until one does", () => {
    expect(taken(0, [0, 1, 2], [2, 1])).toEqual({ account: 1, asked: [0, 0, 1] });
  });

  it("refuses where no kept account's folder keeps the conversation, having asked each", () => {
    expect(taken(0, [0, 1], [])).toEqual({ account: "No kept account's folder keeps the conversation, so it is not brought in.", asked: [0, 0, 1] });
  });
});

describe("the live pane that runs a conversation", () => {
  const ended = pane({ info: { id: 1 } });
  const other = pane({ info: { id: 2, alive: true }, conversation: "0f3c2a51-5b7e-4d0e-9c1a-2b8d7e6f5a40" });
  const running = pane({ info: { id: 3, alive: true } });
  const again = pane({ info: { id: 4, alive: true } });

  it("finds the first live pane on the conversation, of no other conversation and none whose process ended, other than the one excepted", () => {
    expect(livePane([ended, other, running, again], CONVERSATION)?.info.id).toBe(3);
    expect(livePane([ended, other, running, again], CONVERSATION, running)?.info.id).toBe(4);
    expect(livePane([ended, other, running], CONVERSATION, running)).toBeUndefined();
    expect(livePane([], CONVERSATION)).toBeUndefined();
  });

  it("refuses a resume or a bring-in where one runs it, naming the pane, and lets it go on where none does", () => {
    expect(outcome(() => checkNoLivePane("resume", running))).toBe("Pane 3 runs the conversation already, so it is not resumed in a second.");
    expect(outcome(() => checkNoLivePane("bring-in", running))).toBe("Pane 3 runs the conversation already, so it is not brought in a second.");
    expect(outcome(() => checkNoLivePane("resume", undefined))).toBeUndefined();
  });
});

describe("the folders the live listing is asked under", () => {
  const ACCOUNTS = [
    { id: 0, name: "System default" },
    { id: 1, name: "Work" },
    { id: 2, name: "Other" },
    { id: 3, name: "Linked" },
  ];
  /** The folders the listing is asked under, or the refusal, with each read asked for in its order: the folders of `kept` keep the conversations its value names, and each account's folder is `/c/<id>` but where `unknown` names it. */
  const folders = (account: number | null, given: { kept?: Record<number, string | null>; unknown?: number[]; dirs?: Record<number, string>; offers?: boolean } = {}): { folders: unknown; read: string[] } => {
    const read: string[] = [];
    const listing = (): Promise<[]> => Promise.resolve([]);
    const result = outcome(
      () =>
        listingFolders("resume", account, given.offers === false ? undefined : listing, {
          accounts: () => {
            read.push("accounts");
            return ACCOUNTS;
          },
          conversationsOf: (id) => {
            read.push(`conversations ${String(id)}`);
            return given.kept?.[id] ?? null;
          },
          configDirOf: (id) => {
            read.push(`folder ${String(id)}`);
            return given.unknown?.includes(id) === true ? null : (given.dirs?.[id] ?? `/c/${String(id)}`);
          },
        }).folders,
    );
    return { folders: result, read };
  };

  it("asks under the account's folder and each kept account's whose folder keeps the same conversations, once each, in the accounts' order", () => {
    expect(folders(1, { kept: { 0: "shared", 1: "shared", 2: "own", 3: "shared" }, dirs: { 3: "/c/0" } })).toEqual({ folders: ["/c/0", "/c/1"], read: ["conversations 1", "accounts", "conversations 0", "folder 0", "folder 1", "conversations 2", "conversations 3", "folder 3"] });
  });

  it("asks under the account's folder alone where its folder names no conversations, reading no other account's", () => {
    expect(folders(2, { kept: { 0: null, 1: null } })).toEqual({ folders: ["/c/2"], read: ["conversations 2", "accounts", "folder 2"] });
  });

  it("reads System default's conversations for a start under no account, and asks under no folder of its own beyond those", () => {
    expect(folders(null, { kept: { 0: "shared", 1: "shared" } })).toEqual({ folders: ["/c/0", "/c/1"], read: ["conversations 0", "accounts", "conversations 0", "folder 0", "conversations 1", "folder 1", "conversations 2", "conversations 3"] });
  });

  it("refuses where the adapter offers no listing, and reads nothing", () => {
    expect(folders(1, { offers: false })).toEqual({ folders: "Owlery cannot tell whether another process runs the pane's conversation, so it does not start a second on it: the agent offers no list of its running sessions.", read: [] });
    expect(outcome(() => listingFolders("bring-in", 1, undefined, { accounts: () => [], conversationsOf: () => null, configDirOf: () => null }))).toBe("Owlery cannot tell whether another process runs the conversation, so it does not start a second on it: the agent offers no list of its running sessions.");
  });

  it("refuses where a folder it asks under is not known yet, naming the account, and reads no account after it", () => {
    expect(folders(1, { kept: { 0: "shared", 1: "shared" }, unknown: [0] })).toEqual({ folders: `Owlery cannot tell whether another process runs the pane's conversation, so it does not start a second on it: the folder of "System default" is not known yet.`, read: ["conversations 1", "accounts", "conversations 0", "folder 0"] });
  });

  it("gives the listing it was handed with the folders", () => {
    const listing = (): Promise<[]> => Promise.resolve([]);
    expect(listingFolders("resume", 0, listing, { accounts: () => [{ id: 0, name: "System default" }], conversationsOf: () => null, configDirOf: () => "/c/0" })).toEqual({ running: listing, folders: ["/c/0"] });
  });
});

describe("what the live listing refuses", () => {
  it("refuses where the listing under a folder names the conversation, naming the process where it gives its id, and lets the act go on where it names another", () => {
    expect(outcome(() => checkListing("resume", "/c/0", [{ conversation: CONVERSATION, pid: 4242 }], CONVERSATION))).toBe("Another process (4242) runs the pane's conversation under /c/0, so it is not resumed in a second. End that session first.");
    expect(outcome(() => checkListing("bring-in", "/c/1", [{ conversation: "other", pid: 1 }, { conversation: CONVERSATION, pid: null }], CONVERSATION))).toBe("Another process runs the conversation under /c/1, so it is not brought in a second. End that session first.");
    expect(outcome(() => checkListing("resume", "/c/0", [{ conversation: "other", pid: 4242 }], CONVERSATION))).toBeUndefined();
    expect(outcome(() => checkListing("resume", "/c/0", [], CONVERSATION))).toBeUndefined();
  });

  it("says it cannot tell whether another process runs the conversation where the listing failed, with the listing's error", () => {
    expect(listingFailedSays("resume", new Error("claude agents --json printed no JSON."))).toBe("Owlery cannot tell whether another process runs the pane's conversation, so it does not start a second on it: claude agents --json printed no JSON.");
    expect(listingFailedSays("bring-in", "exit 1")).toBe("Owlery cannot tell whether another process runs the conversation, so it does not start a second on it: exit 1");
  });
});

describe("the checks after the live listing", () => {
  /** The refusal, or undefined where the act goes on, with each read asked for in its order, where `found` gives what changed while the listing ran. */
  const after = (act: "resume" | "bring-in", account: number | null, found: { ended?: boolean; why?: string; started?: ConversationPane; removed?: boolean } = {}): { refusal: unknown; read: string[] } => {
    const read: string[] = [];
    const reads: AfterListing<ConversationPane> = {
      ended: () => {
        read.push("ended");
        return found.ended === true;
      },
      whyNoRun: () => {
        read.push("whyNoRun");
        return found.why ?? null;
      },
      started: () => {
        read.push("started");
        return found.started;
      },
      holds: (id) => {
        read.push(`holds ${String(id)}`);
        return found.removed !== true;
      },
    };
    return { refusal: outcome(() => checkAfterListing(act, account, reads)), read };
  };

  it("lets the act go on where nothing changed, having read each in order", () => {
    expect(after("resume", 2)).toEqual({ refusal: undefined, read: ["ended", "whyNoRun", "started", "holds 2"] });
  });

  it("asks a start under no account whether its account is kept not at all", () => {
    expect(after("resume", null, { removed: true })).toEqual({ refusal: undefined, read: ["ended", "whyNoRun", "started"] });
  });

  it("refuses a start that ended first, and reads nothing after", () => {
    expect(after("resume", 2, { ended: true, why: "gone", removed: true })).toEqual({ refusal: "The pane was closed before it resumed.", read: ["ended"] });
    expect(after("bring-in", 2, { ended: true }).refusal).toBe("The daemon closed before the conversation was brought in.");
  });

  it("refuses with why nothing starts in the work item next, before a pane started on the conversation", () => {
    expect(after("bring-in", 2, { why: "work item 4 is archived, restore it first", started: pane({ info: { alive: true } }) })).toEqual({ refusal: "work item 4 is archived, restore it first", read: ["ended", "whyNoRun"] });
  });

  it("refuses where a pane started on the conversation, naming it, before an account removed", () => {
    expect(after("resume", 2, { started: pane({ info: { id: 9, alive: true } }), removed: true })).toEqual({ refusal: "Pane 9 runs the conversation already, so it is not resumed in a second.", read: ["ended", "whyNoRun", "started"] });
  });

  it("refuses where the account was removed, by the act", () => {
    expect(after("resume", 2, { removed: true }).refusal).toBe("Owlery keeps no such account, so the pane's conversation is not resumed.");
    expect(after("bring-in", 0, { removed: true }).refusal).toBe("Owlery keeps no such account, so the conversation is not brought in.");
  });
});

describe("what a change of account asks before the pane's process ends", () => {
  /** The change taken, or the refusal, with each read asked for in its order: the daemon lists `listed` as pane 7, the store holds work item 4 alone, and keeps accounts 0 to 2. */
  const changed = (message: Record<string, unknown>, listed: ConversationPane | undefined = pane({ info: { alive: true } }), kinds: readonly PaneKindInfo[] = PANE_KINDS): { taken: unknown; read: string[] } => {
    const read: string[] = [];
    const taken = outcome(() =>
      changeAsked(message, {
        pane: (id) => {
          read.push(`pane ${String(id)}`);
          return id === 7 ? listed : undefined;
        },
        kinds,
        holdsWorkItem: (workItemId) => {
          read.push(`work item ${String(workItemId)}`);
          return workItemId === 4;
        },
        accountSetting: (value) => {
          read.push(`account ${String(value)}`);
          if (typeof value !== "number" || value > 2) throw new Error("Owlery keeps no such account.");
          return value;
        },
        accountNamed: (id) => ["System default", "Work", "Other"][id] ?? `account ${String(id)}`,
      }),
    );
    return { taken, read };
  };

  it("takes a change of a running Claude Code pane of a work item to another kept account, with the pane, its account and the new one", () => {
    const listed = pane({ info: { alive: true } });
    const { taken, read } = changed({ id: 7, accountId: 2, headless: false }, listed);
    expect(taken).toEqual({ pane: listed, from: 1, to: 2 });
    expect((taken as { pane: unknown }).pane).toBe(listed);
    expect(read).toEqual(["pane 7", "work item 4", "account 2"]);
    expect(changed({ id: 7, accountId: 0 }, pane({ info: { alive: true, signsIn: undefined } })).taken).toEqual({ pane: expect.objectContaining({ info: expect.objectContaining({ id: 7 }) }), from: 1, to: 0 });
  });

  it("refuses a message that names no pane or no account, before a headless session, and reads nothing", () => {
    for (const message of [{ accountId: 2 }, { id: "7", accountId: 2 }, { id: 7 }, { id: 7, accountId: "2", headless: true }]) expect(changed(message), JSON.stringify(message)).toEqual({ taken: "A change of account names the pane and the account.", read: [] });
  });

  it("refuses a headless session, and reads no pane", () => {
    expect(changed({ id: 7, accountId: 2, headless: true })).toEqual({ taken: "A headless session keeps the account it started under.", read: [] });
  });

  it("refuses a pane the daemon does not list, naming its id", () => {
    expect(changed({ id: 9, accountId: 2 })).toEqual({ taken: "No pane 9 is open.", read: ["pane 9"] });
  });

  it("refuses, in this order, a sign-in pane, a pane whose kind starts on no conversation again, and one that runs under no account or in no work item the store holds", () => {
    expect(changed({ id: 7, accountId: 2 }, pane({ info: { alive: true, signsIn: 1, kind: "shell", accountId: null } })).taken).toBe("A sign-in pane runs under the account it signs in.");
    expect(changed({ id: 7, accountId: 2 }, pane({ info: { alive: true, kind: "shell", accountId: null } })).taken).toBe("A shell keeps the environment it started with, so its account is not changed. Open a new pane under the other account.");
    expect(changed({ id: 7, accountId: 2 }, pane({ info: { alive: true } }), PANE_KINDS.map(({ resumes: _resumes, ...kind }) => kind)).taken).toBe("A shell keeps the environment it started with, so its account is not changed. Open a new pane under the other account.");
    expect(changed({ id: 7, accountId: 2 }, pane({ info: { accountId: null } }))).toEqual({ taken: "The pane runs under no account.", read: ["pane 7", "work item 4"] });
    expect(changed({ id: 7, accountId: 2 }, pane({ info: { accountId: undefined } })).taken).toBe("The pane runs under no account.");
    expect(changed({ id: 7, accountId: 2 }, pane({ info: { workItemId: 5 } }))).toEqual({ taken: "The pane runs under no account.", read: ["pane 7", "work item 5"] });
    expect(changed({ id: 7, accountId: 2 }, pane({ info: { workItemId: null } }))).toEqual({ taken: "The pane runs under no account.", read: ["pane 7"] });
  });

  it("refuses, in this order, a pane whose process ended, one whose account a change moves already, an account the accounts refuse, and the account the pane runs under, naming it", () => {
    expect(changed({ id: 7, accountId: 9 }, pane({ replacing: true })).taken).toBe("The pane's process has ended, so it has nothing to move to another account.");
    expect(changed({ id: 7, accountId: 9 }, pane({ info: { alive: true }, replacing: true }))).toEqual({ taken: "The pane's account is being changed already.", read: ["pane 7", "work item 4"] });
    expect(changed({ id: 7, accountId: 9 })).toEqual({ taken: "Owlery keeps no such account.", read: ["pane 7", "work item 4", "account 9"] });
    expect(changed({ id: 7, accountId: 1 }).taken).toBe(`The pane runs under "Work" already.`);
  });
});

describe("whether the two accounts of a change keep the same conversations", () => {
  const NAMES = ["System default", "Same", "Other", "Bare"];
  /** The refusal, or undefined, with the accounts whose conversations were read, where each account's folder keeps those `kept` names. */
  const same = (from: number, to: number, kept: (string | null)[]): { refusal: unknown; read: number[] } => {
    const read: number[] = [];
    const refusal = outcome(() =>
      checkSameConversations(
        from,
        to,
        (id) => {
          read.push(id);
          return kept[id] ?? null;
        },
        (id) => NAMES[id] ?? "",
      ),
    );
    return { refusal, read };
  };

  it("lets the change go on where both folders keep the same conversations", () => {
    expect(same(0, 1, ["shared", "shared"])).toEqual({ refusal: undefined, read: [0, 1] });
  });

  it("refuses where the new account's folder keeps others, naming both accounts", () => {
    expect(same(1, 2, [null, "shared", "own"])).toEqual({ refusal: `"Same" and "Other" do not keep the same conversations, so the pane's conversation would not be found under "Other".`, read: [1, 2] });
  });

  it("refuses where the old account's folder names no conversations, though the new one's names none either, and reads the new one's not", () => {
    expect(same(3, 2, [null, null, null, null])).toEqual({ refusal: `"Bare" and "Other" do not keep the same conversations, so the pane's conversation would not be found under "Other".`, read: [3] });
  });
});

describe("what a change of account finds once the old process was waited for", () => {
  /** What the change finds, with each read asked for in its order. */
  const found = (inTime: boolean, ended: boolean, kept: boolean): { found: unknown; read: string[] } => {
    const read: string[] = [];
    const result = changeAfterExit(2, {
      inTime,
      ended: () => {
        read.push("ended");
        return ended;
      },
      holds: (id) => {
        read.push(`holds ${String(id)}`);
        return kept;
      },
    });
    return { found: result, read };
  };

  it("starts the agent under the new account where the process exited in time, the pane stands and the account is kept", () => {
    expect(found(true, false, true)).toEqual({ found: null, read: ["ended", "holds 2"] });
  });

  it("refuses a process that did not exit in time, and reads nothing", () => {
    expect(found(false, true, false)).toEqual({ found: { refusal: "The pane's process did not end in time, so its account was not changed. The pane ends once its process exits.", says: null }, read: [] });
  });

  it("refuses a pane that ended while its process ended, and asks no account", () => {
    expect(found(true, true, false)).toEqual({ found: { refusal: "The pane was closed before its account changed.", says: null }, read: ["ended"] });
  });

  it("refuses an account removed while the process ended, with the line the ended pane prints", () => {
    expect(found(true, false, false)).toEqual({ found: { refusal: "Owlery keeps no such account.", says: "\r\n[the pane could not start: Owlery keeps no such account]\r\n" }, read: ["ended", "holds 2"] });
  });
});
