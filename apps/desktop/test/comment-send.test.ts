// layer: logic
// The send of a work item's pending line comments, decided from what the
// subject of the line comments reads (`src/daemon/comment-send.ts`): why a
// send is refused, from the comments pending, what runs, the records, the
// worktree, the changes no commit holds, the workflow and the batches the
// head holds open; what runs, as the worktree's turn reads it again; and the
// next batch's number. Each case gives the functions what the subject reads,
// notes each read a function asks for, and reads what they answer; none
// starts a command. The cases that run the send end to end through a daemon
// stand in `daemon-line-comments.test.ts`; where the worktree stands is
// `worktree-stands.test.ts`'s, and the batch's record `comment-batch.test.ts`'s.
import { describe, expect, it } from "vitest";
import type { PaneStage } from "../src/shared/protocol-work-item";
import { ChainStop } from "../src/daemon/chain/says";
import { CHAIN_RUNS, DIRECT_ROUTE, NOTHING_PENDING, NO_RECORDS, type RunsReads, SESSION_WORKS, type SendReads, batchOpenSays, looseSays, nextBatch, noFixPassSays, paneStageSays, runsSays, sendRefused } from "../src/daemon/comment-send";
import { WorkflowRefusal } from "../src/daemon/workflow";

const WORKTREE = "/worktrees/commented";
const BRANCH = "owlery/commented";
const INSIDE = "agentory/threads/1796000000-commented";
const DIRECTORY = `${WORKTREE}/${INSIDE}`;
const HEAD = "a1b2c3d";
const ITEM = { worktree: WORKTREE, branch: BRANCH as string | null, route: { route: "whole" } as { route: string } | null, pullRequest: null as { number: number; state: string } | null };
const ROUND: PaneStage = { kind: "round", round: 1, since: 0 };
const GATE: PaneStage = { kind: "gate", round: 0, since: 0 };

/** What runs, as the subject would read it, with each read asked for noted in `read` by its name. */
const runsReads = (read: string[], given: { gone?: string | null; chain?: boolean; works?: boolean; stage?: PaneStage | null } = {}): RunsReads => ({
  whyNoRun: () => {
    read.push("whyNoRun");
    return given.gone ?? null;
  },
  chainRuns: () => {
    read.push("chainRuns");
    return given.chain ?? false;
  },
  works: () => {
    read.push("works");
    return given.works ?? false;
  },
  paneStage: () => {
    read.push("paneStage");
    return given.stage ?? null;
  },
});

/** What a send reads before the worktree's turn, as the subject would read it, with each read asked for noted in `read` by its name and what it was handed. */
const sendReads = (
  read: string[],
  given: Parameters<typeof runsReads>[1] & { directory?: string | null; stands?: string | null; loose?: string[]; skeleton?: "rounds-then-inspection" | "inspection-alone" | null; workflowThrows?: Error; open?: number | null; openThrows?: Error; over?: string | null } = {},
): SendReads => ({
  ...runsReads(read, given),
  directory: () => {
    read.push("directory");
    return given.directory === undefined ? DIRECTORY : given.directory;
  },
  whyNoCommit: (branch) => {
    read.push(`whyNoCommit ${branch}`);
    return Promise.resolve(given.stands ?? null);
  },
  uncommittedPaths: () => {
    read.push("uncommittedPaths");
    return Promise.resolve(given.loose ?? []);
  },
  insideSays: (path) => Promise.resolve(path.startsWith("sub/") ? ` Inside, at ${path}.` : ""),
  head: () => {
    read.push("head");
    return Promise.resolve(HEAD);
  },
  workflow: (directory, head) => {
    read.push(`workflow ${directory} ${head}`);
    if (given.workflowThrows !== undefined) return Promise.reject(given.workflowThrows);
    return Promise.resolve(given.skeleton === undefined || given.skeleton === null ? null : { skeleton: given.skeleton });
  },
  batchesOwed: (head, inside) => {
    read.push(`batchesOwed ${head} ${inside}`);
    if (given.openThrows !== undefined) return Promise.reject(given.openThrows);
    return Promise.resolve(given.open === undefined || given.open === null ? null : { batch: given.open });
  },
  looseBatch: (head, inside) => {
    read.push(`looseBatch ${head} ${inside}`);
    return Promise.resolve(given.over ?? null);
  },
});

const EVERY_READ = ["whyNoRun", "chainRuns", "works", "paneStage", "directory", `whyNoCommit ${BRANCH}`, "uncommittedPaths", "head", `workflow ${DIRECTORY} ${HEAD}`, `batchesOwed ${HEAD} ${INSIDE}`, `looseBatch ${HEAD} ${INSIDE}`];

describe("what runs, as a send reads it", () => {
  it("refuses nothing where nothing runs, after reading each of what runs once", () => {
    const read: string[] = [];
    expect(runsSays(runsReads(read))).toBeNull();
    expect(read).toEqual(["whyNoRun", "chainRuns", "works", "paneStage"]);
  });

  it("refuses with the first of an archive or a delete under way, the chain, a working session and a pane's stage or the broad gate, and reads nothing after it", () => {
    const cases: [Parameters<typeof runsReads>[1], string, string[]][] = [
      [{ gone: "work item 7 is archived, restore it first", chain: true, works: true, stage: GATE }, "work item 7 is archived, restore it first", ["whyNoRun"]],
      [{ chain: true, works: true, stage: GATE }, CHAIN_RUNS, ["whyNoRun", "chainRuns"]],
      [{ works: true, stage: GATE }, SESSION_WORKS, ["whyNoRun", "chainRuns", "works"]],
      [{ stage: ROUND }, "A pane of the work item is running a stage of its chain. Send the comments once the stage has ended.", ["whyNoRun", "chainRuns", "works", "paneStage"]],
      [{ stage: GATE }, "The worktree's broad gate is running, or waits for its turn. Send the comments once it has ended.", ["whyNoRun", "chainRuns", "works", "paneStage"]],
    ];
    for (const [given, says, reads] of cases) {
      const read: string[] = [];
      expect(runsSays(runsReads(read, given)), says).toBe(says);
      expect(read, says).toEqual(reads);
    }
    expect([paneStageSays(ROUND), paneStageSays({ kind: "fix-pass", round: 2, since: 0 }), paneStageSays({ kind: "inspection", round: 2, since: 0 }), paneStageSays(GATE)]).toEqual([
      "A pane of the work item is running a stage of its chain. Send the comments once the stage has ended.",
      "A pane of the work item is running a stage of its chain. Send the comments once the stage has ended.",
      "A pane of the work item is running a stage of its chain. Send the comments once the stage has ended.",
      "The worktree's broad gate is running, or waits for its turn. Send the comments once it has ended.",
    ]);
  });
});

describe("why a send is refused before the worktree's turn", () => {
  it("refuses nothing where each check passes, after each read in its order, each handed what the reads before it gave", async () => {
    const read: string[] = [];
    expect(await sendRefused(ITEM, 3, sendReads(read, { skeleton: "rounds-then-inspection", loose: [`${INSIDE}/notes.txt`, INSIDE] }))).toBeNull();
    expect(read).toEqual(EVERY_READ);
    // A workflow that names none runs the Owl Chain's skeleton, which holds a fix pass.
    expect(await sendRefused(ITEM, 1, sendReads([], { skeleton: null }))).toBeNull();
  });

  it("refuses a send with no comment pending, and reads nothing", async () => {
    const read: string[] = [];
    expect(await sendRefused(ITEM, 0, sendReads(read, { gone: "work item 7 is archived, restore it first" }))).toBe(NOTHING_PENDING);
    expect(read).toEqual([]);
  });

  it("refuses a send of a work item whose pull request merged before anything of the records or of git, and takes one whose pull request is open (#1842)", async () => {
    const read: string[] = [];
    expect(await sendRefused({ ...ITEM, pullRequest: { number: 7, state: "merged" } }, 1, sendReads(read, { directory: null }))).toBe("The work item's pull request #7 merged, so no pass of a crafter's takes the comments in. They stay here unsent: copy what still holds into a new work item or an issue.");
    expect(read).toEqual(["whyNoRun", "chainRuns", "works", "paneStage"]);
    expect(await sendRefused({ ...ITEM, pullRequest: { number: 7, state: "open" } }, 1, sendReads([]))).toBeNull();
  });

  it("refuses for what runs before anything of the records or of git, in what runs' own sentence", async () => {
    for (const [given, says] of [
      [{ gone: "work item 7 is archived, restore it first" }, "work item 7 is archived, restore it first"],
      [{ chain: true }, CHAIN_RUNS],
      [{ works: true }, SESSION_WORKS],
      [{ stage: GATE }, paneStageSays(GATE)],
    ] as const) {
      const read: string[] = [];
      expect(await sendRefused(ITEM, 1, sendReads(read, { ...given, directory: null, stands: "a merge is under way in the worktree" })), says).toBe(says);
      expect(read.includes("directory"), says).toBe(false);
    }
  });

  it("refuses a work item with no directory or no branch, with the direct route's own sentence where its stored route is direct, and reads no git", async () => {
    const cases: [typeof ITEM, string | null, string][] = [
      [ITEM, null, NO_RECORDS],
      [{ ...ITEM, branch: null }, DIRECTORY, NO_RECORDS],
      [{ ...ITEM, route: null }, null, NO_RECORDS],
      [{ ...ITEM, route: { route: "direct" } }, null, DIRECT_ROUTE],
      [{ ...ITEM, branch: null, route: { route: "direct" } }, DIRECTORY, DIRECT_ROUTE],
    ];
    for (const [item, directory, says] of cases) {
      const read: string[] = [];
      expect(await sendRefused(item, 1, sendReads(read, { directory, stands: "a merge is under way in the worktree" })), says).toBe(says);
      expect(read, says).toEqual(["whyNoRun", "chainRuns", "works", "paneStage", "directory"]);
    }
    expect(NO_RECORDS).toBe("The work item keeps no records in its worktree, so a batch of comments has nowhere to stand. Set up the records in the repository, and bring them onto this branch.");
    expect(DIRECT_ROUTE).toBe("The work item is on the direct route, which keeps no records for a batch of comments to stand in.");
  });

  it("refuses where the worktree cannot take a commit on the branch, with its reason, and reads nothing of the paths after", async () => {
    for (const stands of ["the worktree is not on the branch owlery/commented", "a merge is under way in the worktree"]) {
      const read: string[] = [];
      expect(await sendRefused(ITEM, 1, sendReads(read, { stands, loose: ["stray.txt"] }))).toBe(`Owlery cannot commit the batch in the worktree now: ${stands}.`);
      expect(read.at(-1)).toBe(`whyNoCommit ${BRANCH}`);
    }
  });

  it("refuses a change or an untracked file outside the work item's directory, naming the first and counting the rest, with what a path inside a submodule adds, and takes the directory's own", async () => {
    const refused = async (loose: string[]): Promise<string | null> => sendRefused(ITEM, 1, sendReads([], { loose, skeleton: "inspection-alone" }));
    expect(await refused(["stray.txt"])).toBe(looseSays(["stray.txt"]));
    expect(await refused([`${INSIDE}/notes.txt`, "feature.txt"])).toBe(looseSays(["feature.txt"]));
    expect(await refused(["feature.txt", `${INSIDE}-other/notes.txt`, `${INSIDE}/notes.txt`])).toBe("The worktree holds a change no commit holds, at feature.txt and 1 more. Commit it or remove it before you send, so the crafter's pass starts from a committed tree.");
    expect(looseSays(["stray.txt"])).toBe("The worktree holds a change no commit holds, at stray.txt. Commit it or remove it before you send, so the crafter's pass starts from a committed tree.");
    expect(await refused([`${INSIDE}/notes.txt`, "sub/a.txt", "feature.txt"])).toBe(`${looseSays(["sub/a.txt", "feature.txt"])} Inside, at sub/a.txt.`);
    // The directory's own paths pass on to the workflow's check, which this skeleton refuses.
    expect(await refused([`${INSIDE}/notes.txt`])).toBe(noFixPassSays("inspection-alone"));
  });

  it("refuses a workflow whose skeleton holds no fix pass, reading no batch after it", async () => {
    const read: string[] = [];
    expect(await sendRefused(ITEM, 1, sendReads(read, { skeleton: "inspection-alone", open: 1 }))).toBe("The work item's workflow runs the skeleton inspection-alone, which holds no fix pass to run the comments' pass as.");
    expect(read).toEqual(EVERY_READ.slice(0, -2));
  });

  it("refuses a batch the head holds open, by its number", async () => {
    expect(await sendRefused(ITEM, 1, sendReads([], { open: 2 }))).toBe(batchOpenSays(2));
    expect(batchOpenSays(2)).toBe("Batch 2 of the work item's comments stands open: its pass has not closed every comment. Send the next batch once it has.");
  });

  it("refuses a file no commit holds where the next batch's record is written, with the sentence it is given, after a batch the head holds open (L8 of #2054)", async () => {
    const over = "No commit holds the record trail/comments/batch-1.md as the worktree has it.";
    expect(await sendRefused(ITEM, 1, sendReads([], { over }))).toBe(over);
    const read: string[] = [];
    expect(await sendRefused(ITEM, 1, sendReads(read, { over, open: 2 }))).toBe(batchOpenSays(2));
    expect(read).toEqual(EVERY_READ.slice(0, -1));
  });

  it("refuses with the sentence of a workflow that does not read or of a batch the order's reader refuses, and throws any other failure of a read", async () => {
    expect(await sendRefused(ITEM, 1, sendReads([], { workflowThrows: new WorkflowRefusal("The workflow does not read.") }))).toBe("The workflow does not read.");
    expect(await sendRefused(ITEM, 1, sendReads([], { openThrows: new ChainStop("The batch's record does not read.") }))).toBe("The batch's record does not read.");
    await expect(sendRefused(ITEM, 1, sendReads([], { workflowThrows: new Error("git failed") }))).rejects.toThrow("git failed");
    await expect(sendRefused(ITEM, 1, sendReads([], { openThrows: new Error("git failed") }))).rejects.toThrow("git failed");
  });
});

describe("the next batch's number", () => {
  it("is one past the highest batch the head's comments folder holds by a record's name, or 1 where it holds none", () => {
    const folder = `${INSIDE}/trail/comments`;
    expect(nextBatch([])).toBe(1);
    expect(nextBatch([`${folder}/batch-1.md`])).toBe(2);
    expect(nextBatch([`${folder}/batch-3.md`, `${folder}/batch-1.md`, `${folder}/notes.md`, `${folder}/batch-02.md`, `${folder}/batch-0.md`, `${folder}/batch-9.txt`])).toBe(4);
    expect(nextBatch([`${folder}/notes.md`])).toBe(1);
  });
});
