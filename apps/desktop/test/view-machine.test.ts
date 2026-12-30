// layer: logic
import { describe, expect, it } from "vitest";
import { capChanges, type CapRow, heavyQueue, heavyRanRows, keepAwakeControl, leftWorktreeRows, machineAhead, machineDialog, machineQueue, queuedAhead, queueLabel, stageAhead, stageDiskSays } from "../src/renderer/view/machine";
import { chainSays } from "../src/renderer/view/facts";
import { type HeadlessInfo, NO_WORK_ITEM } from "../src/shared/protocol-sessions";
import { OPENED } from "../src/renderer/view/release";
import { asked, proposalSays } from "../src/renderer/view/release-proposal";
import type { ChainStage } from "../src/shared/protocol-chain";
import type { Cap, Machine } from "../src/shared/protocol-machine";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { EARLIER_MACHINE, headless, LOGIN, MACHINE, SEARCH, secondRow } from "./view-fixtures";

describe("keepAwakeControl", () => {
  it("shows the daemon's choice, named in the words the control offers it in", () => {
    expect(keepAwakeControl({ choice: "working", held: false })).toEqual({ choice: "working", title: "Keep awake: While an agent works" });
    expect(keepAwakeControl({ choice: "always", held: true })).toEqual({ choice: "always", title: "Keep awake: Always" });
    expect(keepAwakeControl({ choice: "never", held: false })).toEqual({ choice: "never", title: "Keep awake: Never" });
  });

  it("shows nothing against a daemon that sent no `keepAwake`: one of an earlier build, or one that can hold nothing", () => {
    expect(keepAwakeControl(null)).toBeNull();
  });
});

describe("machineDialog", () => {
  /** The owner's Mac as the framer's probe read it, with one work item standing and nothing measured. */
  it("states the reading in one sentence, and gives each cap a row with its value, its default's sentence and whether it follows the default (scenario 1)", () => {
    expect(machineDialog(MACHINE)).toEqual({
      reading: "36 GB of memory, 12 cores of which 6 are performance cores, a load of 3.9, and 25 GB free of 494.4 GB on the worktrees' disk.",
      rows: [
        { cap: "agents", label: "Agents at once", value: 6, proposed: 6, isDefault: true, says: "The default is 6: the 6 performance cores, fewer than the 27 that half of 36 GB holds at 679 MB an agent (not measured on this Mac yet)." },
        { cap: "worktrees", label: "Worktrees", value: null, proposed: null, isDefault: true, says: "Nothing is proposed until a worktree is measured on this Mac." },
        { cap: "panes", label: "Panes side by side", value: 8, proposed: 8, isDefault: true, says: "The default is 8, for 36 GB of memory: 4 under 16 GB, 6 from 16 GB and 8 from 32 GB." },
        { cap: "scrollback", label: "Scrollback lines", value: 5000, proposed: 5000, isDefault: true, says: "The default is 5,000 lines for each pane. A pane on screen holds 12 bytes for each column of a line, about 6 MB at 5,000 lines of 100 columns, and the daemon keeps up to 256 characters of output for each line." },
        { cap: "heavyCommands", label: "Heavy commands at once", value: 1, proposed: 1, isDefault: true, says: "The default is 1: one for each 8 cores gives 1, one for each 16 GB gives 2, and the fewer is taken." },
      ],
    });
  });

  it("draws no scrollback row against a daemon of an earlier build, which sends no scrollback (scenario B3)", () => {
    expect(machineDialog(EARLIER_MACHINE)?.rows.map(({ cap }) => cap)).toEqual(["agents", "worktrees", "panes", "heavyCommands"]);
  });

  it("shows the scrollback a person set in place of its default, with \"Use the default\" offered (scenario B2)", () => {
    expect(machineDialog({ ...MACHINE, scrollback: { proposed: 5000, set: 20_000 } })?.rows[3]).toMatchObject({ cap: "scrollback", value: 20_000, proposed: 5000, isDefault: false });
  });

  it("shows the limit on heavy commands a person set in place of its default, with \"Use the default\" offered (scenario E)", () => {
    const rows = machineDialog({ ...MACHINE, heavy: { ...MACHINE.heavy, set: 2 } })?.rows;
    expect(rows?.at(-1)).toMatchObject({ cap: "heavyCommands", value: 2, proposed: 1, isDefault: false });
  });

  it("shows the value a person set in place of the proposal, and the row no longer follows the default (scenario 3)", () => {
    const rows = machineDialog({ ...MACHINE, agents: { ...MACHINE.agents, set: 3 }, worktrees: { ...MACHINE.worktrees, set: 40 } })?.rows;
    expect(rows?.map(({ cap, value, isDefault }) => ({ cap, value, isDefault }))).toEqual([
      { cap: "agents", value: 3, isDefault: false },
      { cap: "worktrees", value: 40, isDefault: false },
      { cap: "panes", value: 8, isDefault: true },
      { cap: "scrollback", value: 5000, isDefault: true },
      { cap: "heavyCommands", value: 1, isDefault: true },
    ]);
    // The sentence still states the default, which "Use the default" returns to.
    expect(rows?.[0]?.says).toMatch(/^The default is 6: /);
  });

  it("does not follow the default where a person set a cap to the value of its proposal, so \"Use the default\" is offered (scenario 3)", () => {
    const rows = machineDialog({ ...MACHINE, agents: { ...MACHINE.agents, set: 6 }, panes: { ...MACHINE.panes, set: 8 } })?.rows;
    expect(rows?.map(({ cap, value, isDefault }) => ({ cap, value, isDefault }))).toEqual([
      { cap: "agents", value: 6, isDefault: false },
      { cap: "worktrees", value: null, isDefault: true },
      { cap: "panes", value: 8, isDefault: false },
      { cap: "scrollback", value: 5000, isDefault: true },
      { cap: "heavyCommands", value: 1, isDefault: true },
    ]);
  });

  it("gives the share at which runs are held its row last, \"Hold runs at usage\", with its default's sentence and the share a person set, and draws none against a daemon that sends no `usageHold` (S14, H3, S13)", () => {
    const rows = machineDialog({ ...MACHINE, usageHold: { proposed: 90, set: null } })?.rows;
    expect(rows?.map(({ cap }) => cap)).toEqual(["agents", "worktrees", "panes", "scrollback", "heavyCommands", "usageHold"]);
    expect(rows?.at(-1)).toEqual({ cap: "usageHold", label: "Hold runs at usage", value: 90, proposed: 90, isDefault: true, says: "The default is 90%. A chain's next stage that runs a session waits while a window of its account's usage limit has used this share, until the window resets." });
    expect(machineDialog({ ...MACHINE, usageHold: { proposed: 90, set: 100 } })?.rows.at(-1)).toMatchObject({ cap: "usageHold", value: 100, proposed: 90, isDefault: false });
    expect(machineDialog(MACHINE)?.rows.map(({ cap }) => cap)).not.toContain("usageHold");
  });

  it("gives the disk kept free its row after the limit on heavy commands, in whole gigabytes, with the number a person set, 0 among them, and draws none against a daemon that sends no `diskKeptFree`, whose worktrees' sentence says 10 GB (N1, N4)", () => {
    const measured: Machine = { ...MACHINE, worktrees: { ...MACHINE.worktrees, proposed: 35, perWorktreeBytes: 440_000_000 } };
    const rows = machineDialog({ ...measured, diskKeptFree: { proposed: 10, set: null }, usageHold: { proposed: 90, set: null } })?.rows;
    expect(rows?.map(({ cap }) => cap)).toEqual(["agents", "worktrees", "panes", "scrollback", "heavyCommands", "diskKeptFree", "usageHold"]);
    expect(rows?.[5]).toEqual({ cap: "diskKeptFree", label: "Disk kept free", value: 10, proposed: 10, isDefault: true, says: expect.stringMatching(/^The default is 10 GB\. /) as unknown as string });
    expect(machineDialog({ ...measured, diskKeptFree: { proposed: 10, set: 0 } })?.rows.at(-1)).toMatchObject({ cap: "diskKeptFree", value: 0, proposed: 10, isDefault: false });
    const older = machineDialog(measured)?.rows;
    expect(older?.map(({ cap }) => cap)).not.toContain("diskKeptFree");
    expect(older?.[1]?.says).toMatch(/, with 10 GB kept free\.$/);
  });

  it("shows nothing against a daemon that sent no `machine`: one of an earlier build, or one given no reader, and the Machine button is then hidden (scenario 10)", () => {
    expect(machineDialog(null)).toBeNull();
  });
});

describe("the ready worktrees the daemon could not remove", () => {
  const BY_HAND = "Once you remove this folder by hand, the daemon's next start stops naming it and, where it can read the repository, removes any record git still keeps of it.";
  const left = (entries: { folder: string; why: string }[]): Machine => ({ ...MACHINE, worktrees: { ...MACHINE.worktrees, left: entries } });

  it("lists each by its folder and, on the line under it, why it was not removed and that once the person removes the folder by hand the daemon's next start stops naming it and removes any record git still keeps where it can read the repository, in the order the daemon sent them (scenario Said in the Machine dialog)", () => {
    expect(
      leftWorktreeRows(
        left([
          { folder: "/wts/repo/.owlery-ready-a1b2c3", why: "fatal: validation failed, cannot remove working tree: '/wts/repo/.owlery-ready-a1b2c3/.git' is not a .git file, error code 10" },
          { folder: "/wts/repo/.owlery-ready-d4e5f6", why: "git no longer lists it as a worktree of /repo, and its folder still stands." },
        ]),
      ),
    ).toEqual([
      { title: "/wts/repo/.owlery-ready-a1b2c3", detail: `fatal: validation failed, cannot remove working tree: '/wts/repo/.owlery-ready-a1b2c3/.git' is not a .git file, error code 10. ${BY_HAND}` },
      { title: "/wts/repo/.owlery-ready-d4e5f6", detail: `git no longer lists it as a worktree of /repo, and its folder still stands. ${BY_HAND}` },
    ]);
  });

  it("lists none where the daemon sent none, sent no `left` as a daemon of an earlier build does, or sent no `machine`, and the dialog then shows no caption (scenario Older builds)", () => {
    expect(leftWorktreeRows(left([]))).toEqual([]);
    expect(leftWorktreeRows(MACHINE)).toEqual([]);
    expect(MACHINE.worktrees.left).toBeUndefined();
    expect(leftWorktreeRows(null)).toEqual([]);
  });
});

describe("the queue of the agents", () => {
  const ROUND: ChainStage = { kind: "round", round: 2, state: "working", failure: null, startedAt: 1, endedAt: null, headlessId: 8, refusals: 0, gate: null };
  const CHAINED: WorkItem = { ...SEARCH, chain: { state: "running", says: "Review round 2 is running.", since: 1, stages: [ROUND] } };
  // Session 7 is a crafter's whose chain lists no stage of it yet, and session 9 one with no role, as a daemon before release 0.0.5 started at a person's request.
  const HEADLESS = [headless(7, { state: "queued", prompt: "Which file?", role: { role: "crafter", stage: "fix-pass" } }), headless(8, { workItemId: 2, state: "queued" }), headless(9, { state: "queued", prompt: "And the tests?", role: null }), headless(3)];
  const QUEUED: Machine = { ...MACHINE, agents: { ...MACHINE.agents, running: 6, queue: [8, 7, 9] } };

  it("lists under the agent row each session that waits, in the order they start, by its work item's title and what it waits to run: a chain's stage by its name, a session whose chain lists no stage of it yet by its role and stage, and one with no role by its number, never by its prompt (scenario 4)", () => {
    expect(machineQueue(QUEUED, HEADLESS, [LOGIN, CHAINED])).toEqual([
      { title: "Speed up search", waits: "Proofer, round 2" },
      { title: "Fix the login bug", waits: "Crafter, fix pass" },
      { title: "Fix the login bug", waits: "Session 9" },
    ]);
    // A session the window holds no line of yet is listed as the daemon gave it, by its number.
    expect(machineQueue({ ...QUEUED, agents: { ...QUEUED.agents, queue: [11] } }, HEADLESS, [LOGIN])).toEqual([{ title: "", waits: "Session 11" }]);
    expect(machineQueue(MACHINE, HEADLESS, [LOGIN, CHAINED])).toEqual([]);
    expect(machineQueue(null, HEADLESS, [LOGIN, CHAINED])).toEqual([]);
  });

  it("says that a session waits for disk space while the daemon says the disk holds the queue, whatever its place and whatever the cap leaves, in the line, at the foot and over the dialog's list, and says the machine where the daemon says so or is of an earlier build (D2, D6 of #1258)", () => {
    const low = { ...QUEUED, reading: { ...QUEUED.reading, disk: { freeBytes: 9_960_000_000, totalBytes: 494_384_795_648 } } };
    const held: Machine = { ...low, diskKeptFree: { proposed: 10, set: null, holds: true } };
    expect([queuedAhead(1, HEADLESS, held), queuedAhead(3, HEADLESS, held)]).toEqual(["disk", null]);
    expect(secondRow(LOGIN, undefined, false, machineAhead(LOGIN, HEADLESS, held))).toEqual({ says: "machine", text: "Waiting for disk space" });
    // The person may have to end the wait for the disk, so it is said before a heavy command that waited first.
    expect(machineAhead({ ...LOGIN, machineWait: { name: "test", since: 1, ahead: 2 } }, HEADLESS.map((info) => ({ ...info, queuedAt: 5 })), held)).toBe("disk");
    expect(queueLabel(held)).toBe("Waiting for disk space");
    // The free disk is rounded down, so the foot never says that what is kept free is free.
    const says = 'Waiting for disk space: 9.9 GB of the worktrees\' disk is free, not counting what macOS can clear by itself, and 10 GB is kept free. Free some space, or lower "Disk kept free" in the Machine dialog, and the stage starts with no other press.';
    expect(chainSays(CHAINED, stageAhead(CHAINED, held), stageDiskSays(CHAINED, held))).toBe(says);
    for (const machine of [low, { ...low, diskKeptFree: { proposed: 10, set: null, holds: false } }]) {
      expect([queuedAhead(1, HEADLESS, machine), queueLabel(machine), stageDiskSays(CHAINED, machine)]).toEqual([1, "Waiting for the machine", null]);
      expect(chainSays(CHAINED, stageAhead(CHAINED, machine), stageDiskSays(CHAINED, machine))).toBe("Waiting for the machine");
    }
    // A chain whose stage works says its stage, though another session waits for the disk.
    const working: Machine = { ...held, agents: { ...held.agents, queue: [7] } };
    expect(chainSays(CHAINED, stageAhead(CHAINED, working), stageDiskSays(CHAINED, working))).toBe("Review round 2 is running.");
  });

  it("says for a session of a release what the foot says for a stage, to the ask or the release it was begun for alone, and nothing where it works, where the cap alone holds it, and of a daemon of an earlier build (D11 of #1258)", () => {
    const begun = (id: number, releaseId: number | null, state: HeadlessInfo["state"] = "queued") => headless(id, { workItemId: NO_WORK_ITEM, state, begunFor: { repositoryId: 1, releaseId } });
    // An earlier ask of the same repository ended, and is listed first.
    const sessions = [begun(6, null, "finished"), begun(7, null), begun(8, 4), begun(9, 5, "working"), headless(3, { workItemId: NO_WORK_ITEM, state: "queued" })];
    const held: Machine = { ...QUEUED, reading: { ...QUEUED.reading, disk: { freeBytes: 8.2e9, totalBytes: 494_384_795_648 } }, agents: { ...QUEUED.agents, queue: [3, 8, 7] }, diskKeptFree: { proposed: 10, set: null, holds: true } };
    const says = (repositoryId: number, releaseId: number | null, machine: Machine | null = held) => stageDiskSays({ repositoryId, releaseId }, machine, sessions);
    const words = stageDiskSays(CHAINED, held)?.replace("the stage starts", "the session starts");
    expect(words).toContain("Waiting for disk space: 8.2 GB");
    expect([says(1, null), says(1, 4)]).toEqual([words, words]);
    expect([says(1, 5), says(1, 6), says(2, null), says(2, 4), says(1, null, null)]).toEqual([null, null, null, null, null]);
    expect(says(1, null, { ...held, diskKeptFree: { proposed: 10, set: null, holds: false } })).toBeNull();
    // The dialog says them in the place of what says that the session works.
    expect(proposalSays(asked(OPENED, 21), says(1, null))).toEqual({ says: words, refusal: false });
    expect(proposalSays(OPENED, says(1, null)).says).not.toBe(words);
  });

  it("counts how many go before a work item's first session that waits, and gives null for a work item none of whose sessions waits and against a daemon that keeps no cap", () => {
    expect(queuedAhead(1, HEADLESS, QUEUED)).toBe(1);
    expect(queuedAhead(2, HEADLESS, QUEUED)).toBe(0);
    expect(queuedAhead(3, HEADLESS, QUEUED)).toBeNull();
    expect(queuedAhead(1, HEADLESS, null)).toBeNull();
  });
});

describe("the heavy commands in the Machine dialog", () => {
  const AT = 1_000_000_000_000;
  const outside = "/Users/someone/scratch";
  const HEAVY: Machine = {
    ...MACHINE,
    heavy: {
      ...MACHINE.heavy,
      queue: [
        { workItemId: 2, folder: SEARCH.worktree, name: "Broad gate", place: "gate", state: "running", since: AT - 4 * 60_000 },
        { workItemId: 1, folder: LOGIN.worktree, name: "Broad gate", place: "gate", state: "waiting", since: AT - 2 * 60_000 },
        { workItemId: 1, folder: LOGIN.worktree, name: "test", place: "review", state: "waiting", since: AT - 30_000 },
        { workItemId: 9, folder: "/w/project/gone", name: "test", place: "build", state: "waiting", since: AT - 6 * 60_000 },
        { workItemId: null, folder: outside, name: "install", place: "outside", state: "waiting", since: AT - 60 * 60_000 },
        { workItemId: null, folder: "/w/project/.owlery-ready-1", name: "Ready worktree", place: "ready", state: "waiting", since: AT - 10 * 60_000 },
      ],
    },
  };

  it("lists the heavy commands that run and wait in the queue's order, each with its state, its command, the reason for the place of one that waits, and its age, under its work item's title or the last part of its folder (scenario K)", () => {
    expect(heavyQueue(HEAVY, [LOGIN, SEARCH], AT)).toEqual([
      { title: "Speed up search", detail: "Running · Broad gate · 4 min" },
      { title: "Fix the login bug", detail: "Waiting · Broad gate · one step from its inspection · 2 min" },
      { title: "Fix the login bug", detail: "Waiting · test · under review · less than a minute" },
      { title: "gone", detail: "Waiting · test · still being built · 6 min" },
      { title: "scratch", detail: "Waiting · install · in no work item · 1 h" },
      { title: ".owlery-ready-1", detail: "Waiting · Ready worktree · set up ahead, after every other · 10 min" },
    ]);
    expect(heavyQueue(MACHINE, [LOGIN], AT)).toEqual([]);
    expect(heavyQueue(null, [LOGIN], AT)).toEqual([]);
  });

  it("gives one row for each command of each repository that ran, with how many runs, the longest, the most memory and the highest load, and says where no reading was made (scenario I)", () => {
    expect(
      heavyRanRows([
        { repo: "/r/project", repoName: "project", name: "Broad gate", runs: 9, longestMs: 14 * 60_000, mostMemory: 9.2 * 1024 ** 3, highestLoad: 13.14 },
        { repo: null, repoName: "scratch", name: "test", runs: 1, longestMs: 20_000, mostMemory: null, highestLoad: null },
      ]),
    ).toEqual([
      { title: "project · Broad gate", detail: "9 runs · longest 14 min · most memory 9.2 GB · highest load 13.1" },
      { title: "scratch · test", detail: "1 run · longest less than a minute · most memory not read · highest load not read" },
    ]);
  });

  it("says a memory under 1 GB in whole megabytes, so the little that a short command was found with never reads as 0 (S6 of #1670)", () => {
    const row = { repo: "/r/project", repoName: "project", name: "lint", runs: 1, longestMs: 3_000, highestLoad: 2 };
    const says = (bytes: number): string | undefined => /most memory (.+?) ·/u.exec(heavyRanRows([{ ...row, mostMemory: bytes }])[0]?.detail ?? "")?.[1];
    const MIB = 1024 ** 2;
    expect([MIB / 4, 1.6 * MIB, 412.4 * MIB, 1023.4 * MIB, 1023.6 * MIB, 1024 * MIB].map(says)).toEqual(["less than 1 MB", "2 MB", "412 MB", "1023 MB", "1 GB", "1 GB"]);
  });
});

describe("the line of a work item whose heavy command waits for the machine", () => {
  const WAITS: WorkItem = { ...LOGIN, machineWait: { name: "test", since: 5_000, ahead: 2 } };

  it("says in #32's words that a heavy command of the work item waits, with how many go before it (scenario A)", () => {
    expect(machineAhead(WAITS, [], MACHINE)).toBe(2);
    expect(secondRow(WAITS, undefined, false, machineAhead(WAITS, [], MACHINE))).toEqual({ says: "machine", text: "Waiting for the machine (2 ahead)" });
    expect(machineAhead({ ...WAITS, machineWait: { name: "test", since: 5_000, ahead: 0 } }, [], null)).toBe(0);
    expect(machineAhead(LOGIN, [], MACHINE)).toBeNull();
    expect(machineAhead({ ...LOGIN, machineWait: null }, [], MACHINE)).toBeNull();
  });

  it("shows the wait that began first where a session of the work item waits for the agent cap too", () => {
    const queued = (queuedAt: number) => [headless(7, { state: "queued", queuedAt }), headless(8, { workItemId: 2, state: "queued", queuedAt: 1 })];
    const machine: Machine = { ...MACHINE, agents: { ...MACHINE.agents, queue: [8, 7] } };
    // The session waits from 4,000, before the heavy command's 5,000: its count of 1 is shown.
    expect(machineAhead(WAITS, queued(4_000), machine)).toBe(1);
    // It waits from 6,000, after the heavy command: the heavy command's count of 2 is shown.
    expect(machineAhead(WAITS, queued(6_000), machine)).toBe(2);
    // A session of the work item alone.
    expect(machineAhead(LOGIN, queued(6_000), machine)).toBe(1);
  });
});

describe("capChanges", () => {
  const rows = (set: { agents?: number; worktrees?: number }): CapRow[] => [
    { cap: "agents", label: "Agents at once", value: set.agents ?? 6, proposed: 6, isDefault: set.agents === undefined, says: "" },
    { cap: "worktrees", label: "Worktrees", value: set.worktrees ?? null, proposed: null, isDefault: set.worktrees === undefined, says: "" },
    { cap: "panes", label: "Panes side by side", value: 8, proposed: 8, isDefault: true, says: "" },
  ];
  const fields = (text: Partial<Record<Cap, string>>, toDefault: Cap[] = []) => ({
    agents: { text: text.agents ?? "6", toDefault: toDefault.includes("agents") },
    worktrees: { text: text.worktrees ?? "", toDefault: toDefault.includes("worktrees") },
    panes: { text: text.panes ?? "8", toDefault: toDefault.includes("panes") },
    heavyCommands: { text: text.heavyCommands ?? "1", toDefault: toDefault.includes("heavyCommands") },
    scrollback: { text: text.scrollback ?? "5000", toDefault: toDefault.includes("scrollback") },
    diskKeptFree: { text: text.diskKeptFree ?? "10", toDefault: toDefault.includes("diskKeptFree") },
    usageHold: { text: text.usageHold ?? "90", toDefault: toDefault.includes("usageHold") },
  });

  it("sends the value a person typed, and nothing of a row that still shows its proposal untouched (scenario 3)", () => {
    expect(capChanges(rows({}), fields({}))).toEqual({ caps: {} });
    expect(capChanges(rows({}), fields({ agents: " 3 " }))).toEqual({ caps: { agents: 3 } });
    expect(capChanges(rows({}), fields({ worktrees: "40", panes: "12" }))).toEqual({ caps: { worktrees: 40, panes: 12 } });
  });

  it("returns a row a person set to its proposal where they pressed \"Use the default\" or emptied its field, and sends nothing of a row that already follows it", () => {
    const set = rows({ agents: 3, worktrees: 40 });
    expect(capChanges(set, fields({ agents: "6", worktrees: "40" }, ["agents"]))).toEqual({ caps: { agents: null } });
    expect(capChanges(set, fields({ agents: "3", worktrees: "" }))).toEqual({ caps: { worktrees: null } });
    expect(capChanges(rows({}), fields({ agents: "" }, ["panes"]))).toEqual({ caps: {} });
  });

  it("refuses, with the daemon's sentence and before anything is sent, a value that is no whole number from 1, or over 16 for the panes", () => {
    expect(capChanges(rows({}), fields({ agents: "2.5" }))).toEqual({ refusal: "The cap on agents at once is a whole number from 1." });
    expect(capChanges(rows({}), fields({ worktrees: "many" }))).toEqual({ refusal: "The cap on worktrees is a whole number from 1." });
    // Text a number is read from in another notation is no whole number as a person types one.
    expect(capChanges(rows({}), fields({ agents: "1e1" }))).toEqual({ refusal: "The cap on agents at once is a whole number from 1." });
    expect(capChanges(rows({}), fields({ panes: "17" }))).toEqual({ refusal: "The cap on panes side by side is a whole number from 1 to 16." });
  });

  it("sends the disk kept free a person typed, 0 among them, and refuses any other text in the daemon's sentence, with nothing of the Save sent (N3)", () => {
    const kept: CapRow[] = [...rows({}), { cap: "diskKeptFree", label: "Disk kept free", value: 10, proposed: 10, isDefault: true, says: "" }];
    expect(capChanges(kept, fields({ diskKeptFree: "0" }))).toEqual({ caps: { diskKeptFree: 0 } });
    expect(capChanges(kept, fields({ diskKeptFree: "1000" }))).toEqual({ caps: { diskKeptFree: 1000 } });
    for (const text of ["-1", "2.5", "10 GB", "9".repeat(400)]) expect(capChanges(kept, fields({ agents: "3", diskKeptFree: text })), text).toEqual({ refusal: "The disk kept free is a whole number of gigabytes from 0." });
  });

  it("sends the limit on heavy commands a person typed, and refuses one over the machine's cores in the daemon's sentence", () => {
    const heavy: CapRow[] = [...rows({}), { cap: "heavyCommands", label: "Heavy commands at once", value: 1, proposed: 1, isDefault: true, says: "" }];
    const typed = (text: string) => ({ ...fields({}), heavyCommands: { text, toDefault: false } });
    expect(capChanges(heavy, typed("2"), 12)).toEqual({ caps: { heavyCommands: 2 } });
    expect(capChanges(heavy, typed("13"), 12)).toEqual({ refusal: "The limit on heavy commands at once is a whole number from 1 to 12." });
  });
});
