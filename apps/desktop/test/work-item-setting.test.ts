// layer: logic
// What a person sets on a work item and its rename, decided from what the
// work items' subject reads (`src/daemon/work-item-setting.ts`): whether a
// `setWorkItem` is taken and what it stores, whether a `planRename` and a
// `renameWorkItem` are taken and which of git's plans they ask for, what a
// plan git answered gives the rename, and what the commit of a routing a
// rename rewrote does at its turn. Each case gives the functions what the
// subject reads, notes each read a function asks for, and reads what they
// answer; none starts a command. The cases that run the setting and the
// rename end to end through a daemon stand in `daemon-work-items.test.ts`
// and `daemon-word.test.ts`.
import { describe, expect, it } from "vitest";
import { CHAIN_RUNS_SAYS, RENAMED_ROUTING_SUBJECT, type SetHeld, branchPlanned, noWorkItemSays, planAsked, planRenameTaken, renameTaken, routingCommitTurn, settingStored, settingTaken } from "../src/daemon/work-item-setting";

const REPO = "/repositories/made";
const WORKTREE = "/worktrees/first-name";
const BRANCH = "owlery/first-name";
/** A work item on a branch Owlery made, in a repository with the groups 1 and 2. */
const HELD: SetHeld = { repository: { folder: REPO, groups: [{ id: 1 }, { id: 2 }] }, item: { branch: BRANCH, ownsBranch: true, worktree: WORKTREE } };
/** The same work item with no branch yet. */
const UNBRANCHED: SetHeld = { ...HELD, item: { ...HELD.item, branch: null, ownsBranch: false } };

/** What a setting reads, with each read it asks for noted in `read` by its name; the account is the one the message gives, or the refusal `refuses` throws. */
const settingReads = (read: string[], given: { held?: SetHeld | undefined; refuses?: string } = {}) => ({
  workItem: (id: number) => {
    read.push(`workItem ${String(id)}`);
    return "held" in given ? given.held : HELD;
  },
  accountSetting: (value: unknown) => {
    read.push("accountSetting");
    if (given.refuses !== undefined) throw new Error(given.refuses);
    return value as number | null | undefined;
  },
});

describe("what a `setWorkItem` stores", () => {
  it("stores the pin, the mute, the group and the account the message gives, each left out where the message leaves it out, after it read the work item and then the account", () => {
    const read: string[] = [];
    expect(settingTaken({ id: 7, pinned: true, muted: false, groupId: 2, accountId: 3 }, settingReads(read))).toEqual({ fields: { pinned: true, muted: false, groupId: 2, accountId: 3 } });
    expect(read).toEqual(["workItem 7", "accountSetting"]);
    expect(settingTaken({ id: 7, groupId: null }, settingReads([]))).toEqual({ fields: { pinned: undefined, muted: undefined, groupId: null, accountId: undefined } });
    expect(settingTaken({ id: 7, pinned: true }, settingReads([]))).toEqual({ fields: { pinned: true, muted: undefined, groupId: undefined, accountId: undefined } });
  });

  it("refuses a pin or a mute that is no boolean, and a group that is neither a number nor null, before it reads anything", () => {
    for (const fields of [{ pinned: "yes" }, { muted: 1 }, { pinned: true, muted: null }]) {
      const read: string[] = [];
      expect(settingTaken({ id: 7, ...fields }, settingReads(read))).toEqual({ refused: "a work item's pin and its mute are each true or false" });
      expect(read).toEqual([]);
    }
    for (const groupId of ["1", true]) {
      const read: string[] = [];
      expect(settingTaken({ id: 7, groupId, pinned: true }, settingReads(read))).toEqual({ refused: "a work item's group is a group's id, or null for none" });
      expect(read).toEqual([]);
    }
  });

  it("refuses a group no group of the work item's repository bears, a group of another repository and one no repository holds alike, before it asks the account", () => {
    for (const groupId of [3, 9]) {
      const read: string[] = [];
      expect(settingTaken({ id: 7, groupId, pinned: true, accountId: 3 }, settingReads(read))).toEqual({ refused: `Group ${String(groupId)} is no group of the work item's repository.` });
      expect(read).toEqual(["workItem 7"]);
    }
  });

  it("leaves a group of a work item the daemon does not keep to the store's answer, and asks the account all the same", () => {
    const read: string[] = [];
    expect(settingTaken({ id: 9, groupId: 3 }, settingReads(read, { held: undefined }))).toEqual({ fields: { pinned: undefined, muted: undefined, groupId: 3, accountId: undefined } });
    expect(read).toEqual(["workItem 9", "accountSetting"]);
  });

  it("lets the account's refusal through as `accountSetting` throws it", () => {
    expect(() => settingTaken({ id: 7, groupId: 1, accountId: 4 }, settingReads([], { refuses: "Owlery keeps no such account." }))).toThrow("Owlery keeps no such account.");
  });

  it("answers the store's write with whether the work item changed, and refuses where the store keeps no work item of the id", () => {
    expect(settingStored(7, true)).toEqual({ changed: true });
    expect(settingStored(7, false)).toEqual({ changed: false });
    expect(settingStored(9, undefined)).toEqual({ refused: "no work item 9" });
    expect(noWorkItemSays(9)).toBe("no work item 9");
  });
});

describe("which plan a rename asks git for", () => {
  it("asks the branch's rename, with whether Owlery made it, for a work item on a branch, and the branch a rename makes for one with no branch yet", () => {
    expect(planAsked(HELD, "Second name")).toEqual({ making: false, repo: REPO, branch: BRANCH, title: "Second name", owned: true });
    expect(planAsked({ ...HELD, item: { ...HELD.item, branch: "picked", ownsBranch: false } }, "Second name")).toEqual({ making: false, repo: REPO, branch: "picked", title: "Second name", owned: false });
    expect(planAsked(UNBRANCHED, "Fix the login bug")).toEqual({ making: true, repo: REPO, worktree: WORKTREE, title: "Fix the login bug" });
  });

  it("takes a `planRename` with the title as the message gives it, and refuses a title that is no string before it reads the work item, and a work item the daemon does not keep", () => {
    const read: number[] = [];
    const workItem = (id: number): SetHeld | undefined => {
      read.push(id);
      return id === 7 ? HELD : undefined;
    };
    expect(planRenameTaken({ id: 7, title: " Second name " }, workItem)).toEqual({ asked: { making: false, repo: REPO, branch: BRANCH, title: " Second name ", owned: true } });
    expect(planRenameTaken({ id: 7, title: 7 }, workItem)).toEqual({ refused: "a rename's plan needs the work item's new name" });
    expect(planRenameTaken({ id: 9, title: "Second name" }, workItem)).toEqual({ refused: "no work item 9" });
    expect(read).toEqual([7, 9]);
  });
});

describe("whether a `renameWorkItem` is taken", () => {
  /** What a rename reads, with each read noted in `read`; the chain runs where `running` says so, and `held` null is a work item the daemon does not keep. */
  const renameReads = (read: string[], running = false, held: SetHeld | null = HELD) => ({
    workItem: (id: number) => {
      read.push(`workItem ${String(id)}`);
      return held ?? undefined;
    },
    chainRuns: (id: number) => {
      read.push(`chainRuns ${String(id)}`);
      return running;
    },
  });

  it("takes a rename of the name alone with the name trimmed and no plan, and reads no chain", () => {
    const read: string[] = [];
    expect(renameTaken({ id: 7, title: "  Second name ", branch: false }, renameReads(read, true))).toEqual({ held: HELD, title: "Second name", asked: null });
    expect(read).toEqual(["workItem 7"]);
  });

  it("takes a rename of the branch with the plan of the trimmed name, the branch's rename or its making, once it read that no chain runs", () => {
    const read: string[] = [];
    expect(renameTaken({ id: 7, title: " Second name", branch: true }, renameReads(read))).toEqual({ held: HELD, title: "Second name", asked: { making: false, repo: REPO, branch: BRANCH, title: "Second name", owned: true } });
    expect(read).toEqual(["workItem 7", "chainRuns 7"]);
    expect(renameTaken({ id: 7, title: "Fix the login bug", branch: true }, renameReads([], false, UNBRANCHED))).toEqual({ held: UNBRANCHED, title: "Fix the login bug", asked: { making: true, repo: REPO, worktree: WORKTREE, title: "Fix the login bug" } });
  });

  it("refuses a rename of the branch while the work item's chain runs, and takes a rename of its name alone meanwhile", () => {
    expect(renameTaken({ id: 7, title: "Second name", branch: true }, renameReads([], true))).toEqual({ refused: CHAIN_RUNS_SAYS });
    expect(CHAIN_RUNS_SAYS).toBe("The work item's chain is running, and it finds the work item's records by the branch's name. Rename the branch once the chain rests.");
    expect(renameTaken({ id: 7, title: "Second name", branch: false }, renameReads([], true))).toEqual({ held: HELD, title: "Second name", asked: null });
  });

  it("refuses an empty name and a name of white space, a name that is no string and a branch choice that is neither true nor false before it reads anything, and a work item the daemon does not keep before it reads the chain", () => {
    for (const message of [{ title: "", branch: true }, { title: "  \t ", branch: false }]) {
      const read: string[] = [];
      expect(renameTaken({ id: 7, ...message }, renameReads(read))).toEqual({ refused: "Give the work item a name." });
      expect(read).toEqual([]);
    }
    for (const message of [{ title: 7, branch: false }, { title: "Second name", branch: undefined }, { title: "Second name", branch: "yes" }]) {
      const read: string[] = [];
      expect(renameTaken({ id: 7, ...message }, renameReads(read))).toEqual({ refused: "a rename needs the work item's new name, and whether its branch is renamed too" });
      expect(read).toEqual([]);
    }
    const read: string[] = [];
    expect(renameTaken({ id: 9, title: "Second name", branch: true }, renameReads(read, true, null))).toEqual({ refused: "no work item 9" });
    expect(read).toEqual(["workItem 9"]);
  });
});

describe("what a plan git answered gives the rename", () => {
  it("gives the branch the plan names where nothing blocks it", () => {
    expect(branchPlanned({ branch: "owlery/second-name-2", blocked: null })).toEqual({ branch: "owlery/second-name-2" });
  });

  it("refuses the whole rename with the plan's reason where the plan is blocked, the reason of a branch with an upstream, of one a remote holds and of one Owlery did not make among them, and with its own where the name names no branch", () => {
    for (const blocked of ["The branch owlery/first-name has an upstream, origin/owlery/first-name, so it keeps its name.", "The remote origin holds a branch owlery/first-name, so the branch keeps its name.", "The branch picked is not one Owlery made, so it keeps its name."]) {
      expect(branchPlanned({ branch: "owlery/second-name", blocked })).toEqual({ refused: blocked });
    }
    expect(branchPlanned({ branch: null, blocked: null })).toEqual({ refused: "The name names no branch." });
    expect(branchPlanned({ branch: null, blocked: "The worktree is on the branch fix/x, which becomes the work item's at Owlery's next read." })).toEqual({ refused: "The worktree is on the branch fix/x, which becomes the work item's at Owlery's next read." });
  });
});

describe("the commit of a routing a rename rewrote, at its turn", () => {
  const DIRECTORY = `${WORKTREE}/agentory/threads/1795388700-renamed`;
  /** What the turn reads, with each read noted in `read`. */
  const turnReads = (read: string[], given: { chain?: boolean; works?: boolean } = {}) => ({
    chainRuns: () => {
      read.push("chainRuns");
      return given.chain ?? false;
    },
    works: () => {
      read.push("works");
      return given.works ?? false;
    },
  });

  it("is due on the work item's branch, of its routing alone by its path in the worktree, under the subject that says so and the trailer that names the directory, where nothing runs", () => {
    const read: string[] = [];
    expect(routingCommitTurn({ worktree: WORKTREE, branch: "owlery/second-name" }, DIRECTORY, turnReads(read))).toEqual({ is: "due", branch: "owlery/second-name", paths: ["agentory/threads/1795388700-renamed/routing.md"], subject: "chore: name the renamed branch in the work item's routing", trailers: ["AICD-Routing: 1795388700-renamed"] });
    expect(RENAMED_ROUTING_SUBJECT).toBe("chore: name the renamed branch in the work item's routing");
    expect(read).toEqual(["chainRuns", "works"]);
  });

  it("is held where the chain runs, reading no session, where a session works, and where the work item has no branch", () => {
    const read: string[] = [];
    expect(routingCommitTurn({ worktree: WORKTREE, branch: BRANCH }, DIRECTORY, turnReads(read, { chain: true, works: true }))).toEqual({ is: "held" });
    expect(read).toEqual(["chainRuns"]);
    expect(routingCommitTurn({ worktree: WORKTREE, branch: BRANCH }, DIRECTORY, turnReads([], { works: true }))).toEqual({ is: "held" });
    expect(routingCommitTurn({ worktree: WORKTREE, branch: null }, DIRECTORY, turnReads([]))).toEqual({ is: "held" });
  });
});
