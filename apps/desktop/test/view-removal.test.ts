// layer: logic
import { describe, expect, it } from "vitest";
import { archivalOf, archiveAsks, archiveDialog, archiveRequest, daemonEnding, daemonSilent, daemonWaits, deleteChoice, deleteSays, deletionOf, keptFolderPlan, keptWords, lossSections, removalChoice, removalOf, runningSessions, sameValues, sessionSections, silentBehindDialog, sizeWords } from "../src/renderer/view/removal";
import { UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import type { ArchivePlan, WorkItem, WorkItemLoss } from "../src/shared/protocol-work-item";
import { headless, KINDS, LOGIN, PROJECT, RUNNING_SETUP, SEARCH, session } from "./view-fixtures";

describe("removalOf", () => {
  const DOCS: WorkItem = { ...LOGIN, id: 3, title: "Write the guide", repoId: 2 };
  const SHELVED: WorkItem = { ...LOGIN, id: 4, title: "Shelved", archivedAt: 50 };

  it("names each work item the repository holds, the archived among them, and none of another repository", () => {
    expect(removalOf(PROJECT, [LOGIN, DOCS, SEARCH], [SHELVED, { ...SHELVED, id: 5, repoId: 2 }], [], [], KINDS)).toEqual({
      workItems: [
        { id: 1, title: "Fix the login bug", archived: false },
        { id: 2, title: "Speed up search", archived: false },
        { id: 4, title: "Shelved", archived: true },
      ],
      sessions: { running: [], queued: [] },
      running: { panes: [], headless: [] },
    });
    expect(removalOf(PROJECT, [DOCS], [], [], [], KINDS)).toEqual({ workItems: [], sessions: { running: [], queued: [] }, running: { panes: [], headless: [] } });
  });

  it("names each running session of those work items, a pane by its tab's label and a headless session by its stage, never by its prompt, and gives their ids: no pane that exited, no headless session that ended, and none of another repository's work item", () => {
    const sessions = [session(5, { kind: "shell" }), session(6, { kind: "shell", alive: false }), session(7, { kind: "shell" }), session(8, { workItemId: 3 }), session(9, { workItemId: 4 }), session(10, { workItemId: null })];
    const stages = [headless(1), headless(2, { state: "finished" }), headless(3, { state: "failed" }), headless(4, { workItemId: 3 }), headless(5, { workItemId: 2, prompt: "Where is the index built?", role: { role: "inspector", stage: "inspection" } })];
    expect(removalOf(PROJECT, [LOGIN, DOCS, SEARCH], [SHELVED], sessions, stages, KINDS)).toMatchObject({
      sessions: { running: ["Shell 1 in Fix the login bug", "Shell 3 in Fix the login bug", "Claude Code in Shelved", "Proofer, round in Fix the login bug", "Inspector, verdict in Speed up search"], queued: [] },
      running: { panes: [5, 7, 9], headless: [1, 5] },
    });
  });

  it("names a headless session that waits for the machine apart from the running ones, by its stage and its work item, and gives its id among those the removal sends (scenario 9)", () => {
    const stages = [headless(1, { state: "queued" }), headless(2, { prompt: "Where is the index built?", role: { role: "inspector", stage: "inspection" } }), headless(3, { workItemId: 2, state: "queued", prompt: "Who asked?", role: { role: "crafter", stage: "fix-pass" } })];
    expect(removalOf(PROJECT, [LOGIN, SEARCH], [], [session(5, { kind: "shell" })], stages, KINDS)).toMatchObject({
      sessions: { running: ["Shell in Fix the login bug", "Inspector, verdict in Fix the login bug"], queued: ["Proofer, round in Fix the login bug", "Crafter, fix pass in Speed up search"] },
      running: { panes: [5], headless: [2, 1, 3] },
    });
  });
});

describe("what a delete dialog says of a loss", () => {
  const NOTHING: WorkItemLoss = { branch: null, worktree: null, commits: [], commitCount: 0, uncommitted: [], uncommittedCount: 0, untracked: [], untrackedCount: 0, ignored: [], ignoredCount: 0, blocked: null, unreachable: false, stamp: "s" };
  const CLEAN: WorkItemLoss = { ...NOTHING, branch: "owlery/fix-the-login-bug", worktree: "/w/project/fix-the-login-bug", ignored: [".env", "node_modules/"], ignoredCount: 2 };
  const HOLDS: WorkItemLoss = { ...CLEAN, commits: [{ hash: "abc1234", subject: "add the form" }], commitCount: 1, uncommitted: ["README.md"], uncommittedCount: 1, untracked: ["newdir/deep/u.txt"], untrackedCount: 1 };

  it("names the branch and the folder a delete removes, each commit by its hash and its subject apart, and each file by its path, under a heading for each kind that counts one in the singular, and leaves out a kind the loss holds none of", () => {
    expect(lossSections(HOLDS)).toEqual([
      { caption: "The branch and the folder removed from disk", rows: [{ path: "owlery/fix-the-login-bug" }, { path: "/w/project/fix-the-login-bug" }], more: "" },
      { caption: "1 commit no other branch, no remote and no tag holds", rows: [{ hash: "abc1234", subject: "add the form" }], more: "" },
      { caption: "1 file with changes that are not committed", rows: [{ path: "README.md" }], more: "" },
      { caption: "1 untracked file", rows: [{ path: "newdir/deep/u.txt" }], more: "" },
      { caption: "2 ignored files and folders, which go with the folder", rows: [{ path: ".env" }, { path: "node_modules/" }], more: "" },
    ]);
    expect(lossSections({ ...CLEAN, ignored: [".env"], ignoredCount: 1 }).map(({ caption }) => caption)).toEqual(["The branch and the folder removed from disk", "1 ignored file or folder, which goes with the folder"]);
    expect(lossSections({ ...NOTHING, branch: "owlery/gone-folder" })).toEqual([{ caption: "The branch removed from disk", rows: [{ path: "owlery/gone-folder" }], more: "" }]);
    expect(lossSections({ ...NOTHING, worktree: "/w/project/detached" })).toEqual([{ caption: "The folder removed from disk", rows: [{ path: "/w/project/detached" }], more: "" }]);
    expect(lossSections({ ...NOTHING, unreachable: true })).toEqual([]);
  });

  it("names the submodules that go with the folder under a head of their own before the ignored files, which make no delete a forced one, and nothing of them where a daemon of an earlier build sends none (D7)", () => {
    const one: WorkItemLoss = { ...CLEAN, submodules: ["libs/sub"], submoduleCount: 1 };
    expect(lossSections(one).slice(1).map(({ caption }) => caption)).toEqual(["1 submodule, which goes with the folder", "2 ignored files and folders, which go with the folder"]);
    expect(lossSections({ ...one, submoduleCount: 2 })[1]).toEqual({ caption: "2 submodules, which go with the folder", rows: [{ path: "libs/sub" }], more: "and 1 more" });
    expect(deleteChoice(one, false)).toEqual({ forceShown: false, enabled: true });
    expect(lossSections({ ...one, submodules: [], submoduleCount: 0 })).toEqual(lossSections(CLEAN));
  });

  it("names the archive's folder among what a delete removes, where an archive removed the work item's folder, and says that the delete removes it in the place of the worktree", () => {
    const ARCHIVED: WorkItemLoss = { ...NOTHING, branch: "owlery/fix-the-login-bug", archive: "/run/archives/4", ignored: [".env"], ignoredCount: 1 };
    expect(lossSections(ARCHIVED)[0]).toEqual({ caption: "The branch and the archive's folder removed from disk", rows: [{ path: "owlery/fix-the-login-bug" }, { path: "/run/archives/4" }], more: "" });
    expect(lossSections({ ...ARCHIVED, branch: null })[0]?.caption).toBe("The archive's folder removed from disk");
    // A restore the daemon's end cut left a worktree beside the store.
    expect(lossSections({ ...ARCHIVED, worktree: "/w/project/fix-the-login-bug" })[0]?.caption).toBe("The branch, the folder and the archive's folder removed from disk");
    expect(deleteSays({ ...ARCHIVED, worktree: "/w/project/fix-the-login-bug" })).toBe("A delete removes the work item's worktree and its local branch, and takes the work item off Owlery's lists.");
    expect(deleteSays(ARCHIVED)).toBe("A delete removes the folder its archive kept its files in and its local branch, and takes the work item off Owlery's lists.");
    expect(deleteSays({ ...ARCHIVED, branch: null })).toBe("A delete removes the folder its archive kept its files in, and takes the work item off Owlery's lists.");
    expect(deleteSays({ ...ARCHIVED, untracked: ["notes.txt"], untrackedCount: 1 })).toBe("A delete would lose the work named below. It runs only with Force delete checked.");
  });

  it("names the archive's folder as staying on disk, and among nothing a delete removes, where git reads nothing in the repository's folder", () => {
    const UNREACHABLE: WorkItemLoss = { ...NOTHING, archive: "/run/archives/4", unreachable: true };
    expect(lossSections(UNREACHABLE)).toEqual([]);
    expect(deleteSays(UNREACHABLE, { branch: "feature", ownsBranch: false })).toBe("Git reads nothing in the repository's folder. A delete takes the work item off Owlery's lists, and the files its archive kept stay on disk, in /run/archives/4.");
  });

  it("counts in each heading what the loss counts, and not the entries it lists, and says how many more there are where a list is cut, of each kind by its own count", () => {
    const cut = lossSections({ ...HOLDS, commitCount: 501, uncommittedCount: 2, untrackedCount: 1, ignoredCount: 14 });
    expect(cut.map(({ caption }) => caption)).toEqual([
      "The branch and the folder removed from disk",
      "501 commits no other branch, no remote and no tag holds",
      "2 files with changes that are not committed",
      "1 untracked file",
      "14 ignored files and folders, which go with the folder",
    ]);
    expect(cut.map(({ more }) => more)).toEqual(["", "and 500 more", "and 1 more", "", "and 12 more"]);
    expect(lossSections({ ...NOTHING, untracked: ["a.txt", "b.txt"], untrackedCount: 2 })[0]?.caption).toBe("2 untracked files");
  });

  it("offers Force delete only where a commit, a changed file or an untracked file would be lost, and turns Delete on once the loss has arrived, unless the delete is blocked or would lose work and is not forced", () => {
    expect(deleteChoice(null, false)).toEqual({ forceShown: false, enabled: false });
    expect(deleteChoice(null, true)).toEqual({ forceShown: false, enabled: false });
    // The ignored files are named and need no force.
    expect(deleteChoice(CLEAN, false)).toEqual({ forceShown: false, enabled: true });
    expect(deleteChoice(HOLDS, false)).toEqual({ forceShown: true, enabled: false });
    expect(deleteChoice(HOLDS, true)).toEqual({ forceShown: true, enabled: true });
    for (const lost of [{ commitCount: 1 }, { uncommittedCount: 1 }, { untrackedCount: 1 }]) expect(deleteChoice({ ...CLEAN, ...lost }, false)).toEqual({ forceShown: true, enabled: false });
    expect(deleteChoice({ ...CLEAN, blocked: "The worktree is locked." }, false)).toEqual({ forceShown: false, enabled: false });
    expect(deleteChoice({ ...HOLDS, blocked: "The worktree is locked." }, true)).toEqual({ forceShown: true, enabled: false });
    expect(deleteChoice({ ...NOTHING, unreachable: true }, false)).toEqual({ forceShown: false, enabled: true });
  });

  it("says before the lists what the delete does: that it is being read, why it cannot run, that work would be lost, that the folder stays where git reads nothing, or what it removes", () => {
    expect(deleteSays(null)).toBe("Reading what a delete would remove.");
    expect(deleteSays({ ...HOLDS, blocked: "The worktree /w is locked, so git does not remove it." })).toBe("The worktree /w is locked, so git does not remove it.");
    expect(deleteSays(HOLDS)).toBe("A delete would lose the work named below. It runs only with Force delete checked.");
    expect(deleteSays(CLEAN)).toBe("A delete removes the work item's worktree and its local branch, and takes the work item off Owlery's lists.");
    expect(deleteSays({ ...NOTHING, unreachable: true })).toBe("Git reads nothing in the repository's folder. A delete takes the work item off Owlery's lists, and its folder stays on disk.");
  });

  it("says that a delete removes the worktree alone where the loss names no branch, and that a branch Owlery did not make stays, where the delete can run", () => {
    const worktreeAlone: WorkItemLoss = { ...CLEAN, branch: null };
    const none = { branch: null, ownsBranch: false };
    const picked = { branch: "feature", ownsBranch: false };
    expect([deleteSays(worktreeAlone), deleteSays(worktreeAlone, none)]).toEqual(Array(2).fill("A delete removes the work item's worktree, and takes the work item off Owlery's lists."));
    expect(deleteSays(worktreeAlone, picked)).toBe("A delete removes the work item's worktree, and takes the work item off Owlery's lists. The branch feature stays, since Owlery did not make it.");
    expect(deleteSays({ ...HOLDS, branch: null }, picked)).toBe("A delete would lose the work named below. It runs only with Force delete checked. The branch feature stays, since Owlery did not make it.");
    // Where the delete cannot run, or removes nothing on disk, nothing is said of the branch.
    expect(deleteSays({ ...worktreeAlone, blocked: "The worktree /w is locked, so git does not remove it." }, picked)).toBe("The worktree /w is locked, so git does not remove it.");
    expect(deleteSays({ ...NOTHING, unreachable: true }, picked)).toBe("Git reads nothing in the repository's folder. A delete takes the work item off Owlery's lists, and its folder stays on disk.");
    // A branch Owlery made, and one a daemon of an earlier build made, which sends no such field, is the loss's to name.
    expect([deleteSays(CLEAN, { branch: "owlery/fix-the-login-bug", ownsBranch: true }), deleteSays(CLEAN, { branch: "owlery/fix-the-login-bug" })]).toEqual(Array(2).fill("A delete removes the work item's worktree and its local branch, and takes the work item off Owlery's lists."));
  });

  describe("removalChoice", () => {
    const NEITHER = "Owlery will no longer list the repository or its work items. Nothing on disk is removed: the repository's folder, each worktree's folder and each branch stay where they are.";

    it("shows the choice to delete the work items only where the repository holds one, and turns the Trash's choice on where it holds none or the work items are deleted", () => {
      expect(removalChoice(0, false, false, [], false)).toEqual({ deleteShown: false, trashEnabled: true, forceShown: false, enabled: true, says: NEITHER });
      expect(removalChoice(2, false, false, [], false)).toEqual({ deleteShown: true, trashEnabled: false, forceShown: false, enabled: true, says: NEITHER });
      expect(removalChoice(2, true, false, [CLEAN, CLEAN], false)).toMatchObject({ deleteShown: true, trashEnabled: true, forceShown: false, enabled: true });
    });

    it("turns Remove off, where the work items are deleted, until every loss has arrived, while one is blocked, and while one would lose work and Force delete is not checked", () => {
      expect(removalChoice(2, true, false, [CLEAN, undefined], false)).toMatchObject({ forceShown: false, enabled: false });
      expect(removalChoice(2, true, false, [CLEAN, { ...CLEAN, blocked: "locked" }], true)).toMatchObject({ forceShown: false, enabled: false });
      expect(removalChoice(2, true, false, [CLEAN, HOLDS], false)).toMatchObject({ forceShown: true, enabled: false });
      expect(removalChoice(2, true, false, [CLEAN, HOLDS], true)).toMatchObject({ forceShown: true, enabled: true });
      // With the choice not taken, a loss decides nothing.
      expect(removalChoice(2, false, false, [HOLDS, undefined], false)).toMatchObject({ forceShown: false, enabled: true });
    });

    it("says what the removal does on disk for each choice", () => {
      expect(removalChoice(2, true, false, [], false).says).toBe("Owlery will no longer list the repository or its work items. Each work item's worktree, and the local branch Owlery made for it, are deleted, as named below. The repository's folder stays, and nothing on a remote is removed.");
      expect(removalChoice(0, false, true, [], false).says).toBe("Owlery will no longer list the repository. Its folder moves to the Trash, whole, and nothing in it is erased.");
      expect(removalChoice(2, true, true, [], false).says).toBe("Owlery will no longer list the repository or its work items. Each work item's worktree, and the local branch Owlery made for it, are deleted, as named below, and the repository's folder then moves to the Trash, whole. Nothing on a remote is removed.");
      // The Trash's choice counts only where it can be taken.
      expect(removalChoice(2, false, true, [], false).says).toBe(NEITHER);
    });

    it("names, where the work items are not deleted, the folder each archive that removed a work item's folder kept its files in, which stays on disk", () => {
      const archived = (archive: string): WorkItemLoss => ({ ...CLEAN, worktree: null, archive });
      expect(removalChoice(3, false, false, [archived("/run/archives/4"), undefined, archived("/run/archives/9")], false).says).toBe(`${NEITHER} The files an archive kept when it removed a work item's folder stay too, in /run/archives/4, /run/archives/9.`);
      expect(removalChoice(2, false, false, [CLEAN, undefined], false).says).toBe(NEITHER);
    });
  });

  it("gives a removal that deletes the stamp of each work item's loss, by the work item's id, and whether it is forced", () => {
    expect(deletionOf([1, 4], new Map([[1, CLEAN], [4, { ...HOLDS, stamp: "t" }], [9, HOLDS]]), true)).toEqual({ stamps: { 1: "s", 4: "t" }, force: true });
    // A work item whose loss has not arrived has no stamp, and the daemon refuses the removal.
    expect(deletionOf([1, 4], new Map([[1, CLEAN]]), false)).toStrictEqual({ stamps: { 1: "s" }, force: false });
  });
});

describe("archivalOf", () => {
  it("names each running session of the work item, a pane by its tab's label and a headless session by its stage, never by its prompt, and gives their ids: no pane that exited, no headless session that ended, and none of another work item", () => {
    const sessions = [session(5, { kind: "shell" }), session(6, { kind: "shell", alive: false }), session(7, { kind: "shell" }), session(8, { workItemId: 2 }), session(9), session(10, { workItemId: null })];
    const stages = [headless(1), headless(2, { state: "finished" }), headless(3, { state: "failed" }), headless(4, { workItemId: 2 })];
    expect(archivalOf(LOGIN, sessions, stages, KINDS)).toEqual({
      sessions: { running: ["Shell 1", "Shell 3", "Claude Code", "Proofer, round"], queued: [] },
      running: { panes: [5, 7, 9], headless: [1] },
    });
  });

  it("names a headless session that waits for the machine apart from the running ones, by its stage, and gives its id among those the archive sends (scenario 9)", () => {
    expect(archivalOf(LOGIN, [session(5, { kind: "shell" })], [headless(1, { state: "queued" }), headless(2, { prompt: "Where is the index built?", role: { role: "inspector", stage: "inspection" } })], KINDS)).toEqual({
      sessions: { running: ["Shell", "Inspector, verdict"], queued: ["Proofer, round"] },
      running: { panes: [5], headless: [2, 1] },
    });
    expect(archivalOf(LOGIN, [], [headless(1, { state: "queued" })], KINDS)).toEqual({ sessions: { running: [], queued: ["Proofer, round"] }, running: { panes: [], headless: [1] } });
  });

  it("names the pane the work item's setup names Setup, as its tab does", () => {
    const setting: WorkItem = { ...LOGIN, setup: { ...RUNNING_SETUP, paneId: 5 } };
    expect(archivalOf(setting, [session(5, { kind: "shell" }), session(7, { kind: "shell" })], [], KINDS).sessions.running).toEqual(["Setup", "Shell"]);
    expect(removalOf(PROJECT, [setting], [], [session(5, { kind: "shell" }), session(7, { kind: "shell" })], [], KINDS).sessions.running).toEqual(["Setup in Fix the login bug", "Shell in Fix the login bug"]);
  });

  it("says beside a pane's name that an agent its session started is still working where the session's own turn does not run, in the dialog of an archive and a delete, of a repository's removal, and of the daemon's end, and names a pane whose session works by its name alone (S10 of #2076)", () => {
    const sessions = [session(5, { state: "finished", agentWorks: true }), session(6, { state: "working", agentWorks: true }), session(7, { state: "finished" }), session(9, { workItemId: null, state: "waiting", agentWorks: true })];
    const note = "(an agent it started is still working)";
    expect(archivalOf(LOGIN, sessions, [], KINDS).sessions.running).toEqual([`Claude Code 1 ${note}`, "Claude Code 2", "Claude Code 3"]);
    const inItem = [`Claude Code 1 in Fix the login bug ${note}`, "Claude Code 2 in Fix the login bug", "Claude Code 3 in Fix the login bug"];
    expect(removalOf(PROJECT, [LOGIN], [], sessions, [], KINDS).sessions.running).toEqual(inItem);
    expect(runningSessions([LOGIN], [], sessions, [], KINDS).running).toEqual([...inItem, `Claude Code ${note}`]);
  });

  it("names none where no session of the work item runs or waits, so its sessions give its archive no cause to ask first", () => {
    expect(archivalOf(LOGIN, [session(6, { alive: false }), session(8, { workItemId: 2 })], [headless(2, { state: "finished" })], KINDS)).toEqual({ sessions: { running: [], queued: [] }, running: { panes: [], headless: [] } });
  });
});

describe("sessionSections", () => {
  const RUNS = "Running sessions that end";
  const WAITS = "Sessions waiting for the machine that leave the queue";

  it("gives a section of the sessions that run, headed as what ends, and under it a section of the sessions that wait for the machine, headed as what leaves the queue, each with its lines in their order", () => {
    expect(sessionSections({ running: ["Shell", "Inspector, verdict"], queued: ["Proofer, round 1", "Crafter, fix pass 1"] })).toEqual([
      { caption: RUNS, lines: ["Shell", "Inspector, verdict"] },
      { caption: WAITS, lines: ["Proofer, round 1", "Crafter, fix pass 1"] },
    ]);
  });

  it("gives no section for a kind that holds no line, so a dialog whose only session waits shows the queue's section alone, and one with no session shows none", () => {
    expect(sessionSections({ running: [], queued: ["Proofer, round 1"] })).toEqual([{ caption: WAITS, lines: ["Proofer, round 1"] }]);
    expect(sessionSections({ running: ["Shell"], queued: [] })).toEqual([{ caption: RUNS, lines: ["Shell"] }]);
    expect(sessionSections({ running: [], queued: [] })).toEqual([]);
  });
});

describe("sameValues", () => {
  const loss = { stamp: "a" };

  it("answers the same for lists that hold the same values in the same places, an object by its identity, so a dialog's part drawn from one is left as it is for the other", () => {
    expect(sameValues([7, "Renamed here", loss], [7, "Renamed here", loss])).toBe(true);
    expect(sameValues([], [])).toBe(true);
  });

  it("answers not the same where one value differs, an object read again among them, and where one list holds the other and more, so a section or a line added at the end is drawn", () => {
    expect(sameValues([loss], [{ stamp: "a" }])).toBe(false);
    expect(sameValues(["Running sessions that end", 1, "Shell"], ["Running sessions that end", 1, "Shell in First item"])).toBe(false);
    expect(sameValues(["Running sessions that end", 1, "Shell"], ["Running sessions that end", 1, "Shell", "Sessions waiting for the machine that leave the queue", 1, "Proofer, round 1"])).toBe(false);
    expect(sameValues(["Shell", "Proofer, round 1"], ["Shell"])).toBe(false);
  });
});

describe("daemonEnding", () => {
  it("words the dialog before a restart: its head, what a restart ends, that it can cut what is under way, what stays, and its button", () => {
    expect(daemonEnding("restart")).toEqual({
      head: "Restart the daemon",
      says: "A restart ends every running session and starts Owlery's background process again, from this build. The panes' tabs and what the chain's sessions answered go with the old process. If Owlery is in the middle of something, such as making a work item, that can be stopped before it is done, so check it afterwards. Every other work item, its folder and its branch stay as they are.",
      button: "Restart",
    });
  });

  it("words the dialog before a complete quit: its head, what the quit ends, that it can cut what is under way, what stays, and its button", () => {
    expect(daemonEnding("quit")).toEqual({
      head: "Quit Owlery completely",
      says: "This ends every running session, stops Owlery's background process and quits Owlery. The panes' tabs and what the chain's sessions answered go with the process. If Owlery is in the middle of something, such as making a work item, that can be stopped before it is done, so check it afterwards. Every other work item, its folder and its branch stay as they are.",
      button: "Quit",
    });
  });
});

describe("daemonSilent", () => {
  it.each([
    ["restart", "End It and Restart", true, ", and Owlery starts a new one."],
    ["quit", "End It and Quit", false, ". If your work items do not appear then, quit Owlery and open it again to start a new one."],
  ] as const)("words the dialog once the daemon did not hear a %s: the process, what can hold it, what a person can do instead and who starts a new one then, what an end by force loses, what it can leave running and what stays, and its button (S26)", (chosen, button, connected, after) => {
    expect(daemonSilent(chosen, 4242, connected)).toEqual({
      head: "Owlery's background process does not answer",
      says: `Owlery asked its background process, process 4242, to stop, and got no answer. A disk or a network folder that does not answer can hold the process up. If you know which one it is, press Cancel and eject or disconnect it. The process then stops by itself, which ends the running sessions too${after}`,
      loses: "You can also end the process now, by force. That cuts the running sessions, though on a Mac too busy to list its programs an agent can go on working unseen. It also cuts whatever Owlery is in the middle of, such as making a work item, and loses any unsaved edit the process did not take. Every other work item, its folder and its branch stay as they are.",
      button,
    });
  });
});

describe("daemonWaits", () => {
  it("says from the press until the answer what Owlery waits for, that closing the dialog takes nothing back, and where a process that does not answer is told then", () => {
    expect(daemonWaits(false)).toBe("Owlery is asking its background process to stop and waits for it. Closing this dialog does not take that back. Where the process does not answer, Owlery then says so in the status line.");
    expect(daemonWaits(true)).toBe("Owlery is ending its background process and waits until it is gone. Closing this dialog does not take that back. Where the process does not answer, Owlery then says so in the status line.");
  });
});

describe("silentBehindDialog", () => {
  it("names in the status line the process that did not hear a restart or a quit whose dialog was closed, what did not come of it, and the entry that offers its end", () => {
    expect(silentBehindDialog("restart", 4242)).toBe("Owlery's background process, process 4242, does not answer, so Owlery did not restart it. Choose \"Restart Daemon…\" again to end the process.");
    expect(silentBehindDialog("quit", 4242)).toBe("Owlery's background process, process 4242, does not answer, so Owlery did not quit. Choose \"Quit Owlery Completely…\" again to end the process.");
  });
});

describe("runningSessions", () => {
  const SHELVED: WorkItem = { ...LOGIN, id: 4, title: "Shelved", archivedAt: 50 };

  it("names every running session the window holds: each live pane of a listed work item, archived or not, by its tab's label and the work item, then a live pane of no listed work item by its kind's label, then each working headless session by its work item and its prompt, and no pane that exited, no headless session that ended and none that waits", () => {
    const sessions = [
      session(5, { kind: "shell" }),
      session(6, { kind: "shell", alive: false }),
      session(7, { workItemId: 4 }),
      session(8, { workItemId: 4, alive: false }),
      session(9, { kind: "shell", workItemId: null }),
      session(10, { workItemId: 99 }),
      session(11, { kind: "shell", workItemId: null, alive: false }),
    ];
    // The session of work item 99 has no role, as one a daemon before release 0.0.5 started at a person's request.
    const stages = [headless(1), headless(2, { state: "finished" }), headless(3, { workItemId: 4, prompt: "Where is the index built?", role: { role: "crafter", stage: "fix-pass" } }), headless(4, { workItemId: 4, state: "failed" }), headless(5, { workItemId: 99, prompt: "Who asked?", role: null }), headless(6, { workItemId: 99, state: "finished" })];
    expect(runningSessions([LOGIN], [SHELVED], sessions, stages, KINDS)).toEqual({
      running: [
        "Shell 1 in Fix the login bug",
        "Claude Code 1 in Shelved",
        "Shell",
        "Claude Code",
        "Proofer, round in Fix the login bug",
        "Crafter, fix pass in Shelved",
        "Session 5",
      ],
      queued: [],
    });
  });

  it("names each headless session that waits for the machine apart from the running ones, of a listed work item by its stage and the work item and of none by its stage alone (scenario 9)", () => {
    expect(runningSessions([LOGIN], [SHELVED], [], [headless(1, { state: "queued" }), headless(3, { workItemId: 4, prompt: "Where is the index built?", role: { role: "crafter", stage: "fix-pass" } }), headless(5, { workItemId: 99, prompt: "Who asked?", state: "queued", role: { role: "orchestrator", stage: "judgment" } })], KINDS)).toEqual({
      running: ["Crafter, fix pass in Shelved"],
      queued: ["Proofer, round in Fix the login bug", "Orchestrator, judgment"],
    });
  });

  it("names a session outside the chain's list by its pair, so the crafter at a build, the crafter at a fix pass and the framer at the frame each read apart (scenario 13 of #54)", () => {
    const pairs = [
      { role: "framer", stage: "frame" },
      { role: "crafter", stage: "build" },
      { role: "crafter", stage: "fix-pass" },
    ] as const;
    expect(runningSessions([], [], [], pairs.map((role, index) => headless(index + 1, { workItemId: 99, prompt: "Who asked?", role })), KINDS)).toEqual({ running: ["Framer, frame", "Crafter, build", "Crafter, fix pass"], queued: [] });
  });

  it("names none where no session runs or waits", () => {
    expect(runningSessions([LOGIN], [SHELVED], [session(6, { alive: false })], [headless(2, { state: "finished" })], KINDS)).toEqual({ running: [], queued: [] });
    expect(runningSessions([], [], [], [], KINDS)).toEqual({ running: [], queued: [] });
  });
});

describe("the archive dialog", () => {
  const PLAN: ArchivePlan = { linked: true, removable: null, kept: { changed: 3, deleted: 0, staged: 1, untracked: 1, ignored: 2 }, leftOut: [{ path: "node_modules/", kilobytes: 435_260 }, { path: "dist/", kilobytes: null }], leftOutCount: 2, freesKilobytes: 440_000, chain: false, stamp: "plan" };
  const NONE = { running: [], queued: [] };

  it("says how many files of each kind an archive keeps, each kind it keeps none of left out, and sizes in the units a person reads", () => {
    expect(keptWords(PLAN.kept)).toBe("3 changed files, 1 staged change, 1 untracked file and 2 ignored files");
    expect(keptWords({ changed: 1, deleted: 2, staged: 0, untracked: 0, ignored: 0 })).toBe("1 changed file and 2 deleted files");
    expect(keptWords({ changed: 0, deleted: 0, staged: 0, untracked: 0, ignored: 1 })).toBe("1 ignored file");
    expect(keptWords({ changed: 0, deleted: 0, staged: 0, untracked: 0, ignored: 0 })).toBe("");
    expect([sizeWords(12), sizeWords(500), sizeWords(4276), sizeWords(435_260), sizeWords(29_220_000)]).toEqual(["12 KB", "512 KB", "4.4 MB", "446 MB", "30 GB"]);
  });

  it("chooses Remove the folder at its opening, names what it keeps, each ignored folder it leaves out with its size, and what it frees; a folder kept counts among the ignored files and frees nothing", () => {
    expect(archiveDialog(PLAN, true, new Set(), NONE)).toEqual({
      lead: "An archive ends the work item's running sessions and keeps its work in Owlery's run folder, then removes its folder to free the disk. Its branch stays, and a restore puts the folder back as it was and runs the setup again.",
      removable: true,
      removes: true,
      unremovable: null,
      keeps: "Keeps 3 changed files, 1 staged change, 1 untracked file and 2 ignored files.",
      leftOut: [
        { path: "node_modules/", size: "446 MB", kept: false },
        { path: "dist/", size: "size not read", kept: false },
      ],
      more: "",
      frees: "Frees about 451 MB.",
      sessions: NONE,
      enabled: true,
    });
    const keeping = archiveDialog(PLAN, true, new Set(["node_modules/"]), NONE);
    expect([keeping.keeps, keeping.leftOut.map(({ kept }) => kept), keeping.frees]).toEqual(["Keeps 3 changed files, 1 staged change, 1 untracked file and 3 ignored files.", [true, false], "Frees about 4.9 MB."]);
    expect(archiveDialog({ ...PLAN, kept: { changed: 0, deleted: 0, staged: 0, untracked: 0, ignored: 0 }, freesKilobytes: null }, true, new Set(), NONE)).toMatchObject({ keeps: "Keeps no file: each one the folder holds is committed, or an ignored folder left out.", frees: "" });
    // The folders past the first 500 are kept.
    expect(archiveDialog({ ...PLAN, leftOutCount: 502 }, true, new Set(), NONE).more).toBe("and 500 more ignored folders, which the archive keeps");
    expect(archiveDialog({ ...PLAN, leftOutCount: 3 }, true, new Set(), NONE).more).toBe("and 1 more ignored folder, which the archive keeps");
  });

  it("says, where Keep the folder is chosen or the folder cannot be removed, that the folder and the branch stay, and why the folder cannot be removed in the place of the first choice", () => {
    const keepsFolder = "An archive ends the work item's running sessions. Its folder and its branch stay where they are, and a restore brings the work item back.";
    expect(archiveDialog(PLAN, false, new Set(), NONE)).toMatchObject({ lead: keepsFolder, removable: true, removes: false, enabled: true });
    const locked = archiveDialog({ ...PLAN, removable: "The worktree /w is locked, so git does not remove it." }, true, new Set(), NONE);
    expect(locked).toMatchObject({ lead: keepsFolder, removable: false, removes: false, unremovable: "The worktree /w is locked, so git does not remove it.", enabled: true });
    expect(archiveDialog(null, true, new Set(), NONE)).toMatchObject({ lead: "Reading what the archive keeps.", removable: false, removes: false, enabled: false });
  });

  it("names the running chain after the running sessions, and sends what the dialog named: the folders kept, the stamp, and that the person was told of the chain", () => {
    const named = { running: ["Shell"], queued: ["Proofer, round 2"] };
    expect(archiveDialog({ ...PLAN, chain: true }, true, new Set(), named).sessions).toEqual({ running: ["Shell", "The work item's chain"], queued: ["Proofer, round 2"] });
    const running = { panes: [5], headless: [2] };
    expect(archiveRequest({ ...PLAN, chain: true }, true, new Set(["dist/", "src/"]), running)).toEqual({ running, removeFolder: { stamp: "plan", keep: ["dist/"] }, chain: true });
    expect(archiveRequest(PLAN, false, new Set(["dist/"]), running)).toEqual({ running });
    expect(archiveRequest({ ...PLAN, removable: "locked" }, true, new Set(), running)).toEqual({ running });
  });

  it("opens where git lists the folder as a linked worktree, where the chain runs and where a session runs or waits, and archives at once otherwise", () => {
    const unlisted = { ...PLAN, linked: false, removable: "/w is no worktree git lists, so the archive keeps the folder." };
    expect([archiveAsks(PLAN, NONE), archiveAsks(unlisted, NONE), archiveAsks({ ...unlisted, chain: true }, NONE), archiveAsks(unlisted, { running: [], queued: ["Proofer, round"] })]).toEqual([true, false, true, true]);
  });

  it("reads, where a daemon of an earlier build does not know the plan, one that keeps the folder for the window's sentence: it archives at once where nothing runs, asks where a session runs, and sends no removal and no chain, as that daemon archives", () => {
    const plan = keptFolderPlan(UNKNOWN_REQUEST_SAYS);
    const shell = { running: ["Shell"], queued: [] };
    expect([archiveAsks(plan, NONE), archiveAsks(plan, shell)]).toEqual([false, true]);
    const running = { panes: [5], headless: [] };
    expect(archiveRequest(plan, true, new Set(["node_modules/"]), running)).toEqual({ running });
    expect(archiveDialog(plan, true, new Set(), shell)).toMatchObject({ lead: "An archive ends the work item's running sessions. Its folder and its branch stay where they are, and a restore brings the work item back.", removable: false, removes: false, unremovable: UNKNOWN_REQUEST_SAYS, leftOut: [], frees: "", sessions: shell, enabled: true });
  });
});
