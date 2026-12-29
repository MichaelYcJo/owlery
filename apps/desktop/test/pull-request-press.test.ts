// layer: logic
// A person's press that opens a work item's pull request, decided from what
// the press's subject reads (`src/daemon/pull-request-press.ts`): whether the
// press is refused before its first read of git, and, from the branch's head,
// the inspection there and the base's hotfix prefix, whether it is refused or
// what it sends under and from which base. Each case gives the functions what
// the subject reads, notes each read a function asks for, and reads what they
// answer; none starts a command. The cases that run the press end to end
// through a daemon, and the order of its reads, its push, its calls of `gh`
// and its store, stand in `daemon-open-pull-request.test.ts` and
// `daemon-open-pull-request-pane.test.ts`.
import { describe, expect, it } from "vitest";
import type { Inspection } from "../src/shared/protocol-chain";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { type HotfixPrefix, hotfixPrefix } from "../src/daemon/hotfix-prefix";
import { type PlanReads, type PressedItem, type TurnReads, pressPlan, pressSays, pressTurn, sendFailedSays } from "../src/daemon/pull-request-press";
import { LOGIN } from "./view-fixtures";

const BRANCH = "owlery/login";
const HEAD = "c".repeat(40);
const LAPSED_BY = "d".repeat(40);
const DIRECTORY = "/worktrees/login/agentory/threads/1795925900-login";
const ITEM: PressedItem = { id: 7, branch: BRANCH, worktree: "/worktrees/login", baseBranch: "main", baseCommit: "b".repeat(40), pullRequest: null };
const CLEARED: Inspection = { state: "cleared", commit: HEAD, why: null };
const LAPSED: Inspection = { state: "lapsed", commit: HEAD, why: "`x` changed after the cleared commit `ccccccc`." };
/** A base whose `config.json` names no hotfix prefix the branch starts with, read as `hotfix-prefix.ts#hotfixPrefix` reads it. */
const NO_PREFIX: HotfixPrefix = { is: "none" };
/** The sentence the offer refuses a head with where it holds no inspection and #66's control offers no way back. */
const NO_INSPECTION = "The head commit holds no inspection, so the pull request does not open. The work item's pane takes the inspection through its chain.";

/** What the press reads before git, as the subject would read it, with each read it asks for noted in `read` by its name. */
const turnReads = (read: string[], given: { item?: Partial<PressedItem> | null; whyNoRun?: string | null; chainRuns?: boolean; paneStage?: object | null } = {}): TurnReads<{ item: PressedItem }> => ({
  workItem: (id) => (read.push("workItem"), given.item === null || id !== ITEM.id ? undefined : { item: { ...ITEM, ...given.item } }),
  whyNoRun: () => (read.push("whyNoRun"), given.whyNoRun ?? null),
  chainRuns: () => (read.push("chainRuns"), given.chainRuns ?? false),
  paneStage: () => (read.push("paneStage"), given.paneStage ?? null),
});

/** What the press reads once it was taken, as the subject would read it, each read noted in `read` by its name. */
const planReads = (read: string[], given: { head?: string | null; inspection?: Inspection | null; prefix?: HotfixPrefix; reading?: { head: string; marks: { commit: string; by: "lapse" }[] }; listed?: Partial<WorkItem>; directory?: string | null; routing?: () => Promise<string | null>; named?: string | null } = {}): PlanReads => ({
  head: async () => (read.push("head"), given.head === undefined ? HEAD : given.head),
  inspection: async (at) => (read.push(`inspection ${at}`), given.inspection === undefined ? CLEARED : given.inspection),
  prefix: async () => (read.push("prefix"), given.prefix ?? NO_PREFIX),
  reading: () => (read.push("reading"), given.reading),
  listed: () => (read.push("listed"), { ...LOGIN, branch: BRANCH, pullRequest: null, archivedAt: null, ...given.listed }),
  directory: () => (read.push("directory"), given.directory === undefined ? DIRECTORY : given.directory),
  routing: async (directory, at) => (read.push(`routing ${directory} ${at}`), given.routing === undefined ? `| Axis | Answer |\n|---|---|\n| Branch | ${BRANCH} |\n` : given.routing()),
  commitNamed: async (name) => (read.push(`commitNamed ${name}`), given.named === undefined ? "a".repeat(40) : given.named),
});

describe("whether the press goes on to read git", () => {
  it("refuses a work item the daemon does not keep, with the press's sentence, and reads nothing after the store", () => {
    const read: string[] = [];
    expect(pressTurn(9, turnReads(read))).toEqual({ refused: "The pull request does not open: no work item 9." });
    expect(pressTurn(ITEM.id, turnReads(read, { item: null }))).toEqual({ refused: `The pull request does not open: no work item ${String(ITEM.id)}.` });
    expect(read).toEqual(["workItem", "workItem"]);
  });

  it("refuses a work item where nothing can run with the reason the work items give, as an archived one, and reads nothing after that reason", () => {
    const read: string[] = [];
    expect(pressTurn(ITEM.id, turnReads(read, { whyNoRun: "work item 7 is archived, restore it first" }))).toEqual({ refused: "The pull request does not open: work item 7 is archived, restore it first." });
    expect(read).toEqual(["workItem", "whyNoRun"]);
  });

  it("refuses a work item with no branch before it reads whether a chain runs", () => {
    const read: string[] = [];
    expect(pressTurn(ITEM.id, turnReads(read, { item: { branch: null } }))).toEqual({ refused: "The pull request does not open: work item 7 has no branch yet." });
    expect(read).toEqual(["workItem", "whyNoRun"]);
  });

  it("refuses while the daemon's chain of the work item runs, since its pull request stage opens the pull request, before it reads a pane's stage", () => {
    const read: string[] = [];
    expect(pressTurn(ITEM.id, turnReads(read, { chainRuns: true }))).toEqual({ refused: "The pull request does not open: the chain of work item 7 runs, and its pull request stage opens the pull request." });
    expect(read).toEqual(["workItem", "whyNoRun", "chainRuns"]);
  });

  it("refuses while a stage of a pane's chain stands in the work item, since that chain opens the pull request", () => {
    const read: string[] = [];
    expect(pressTurn(ITEM.id, turnReads(read, { paneStage: { kind: "inspection", round: 1, since: 0 } }))).toEqual({ refused: "The pull request does not open: a stage of a pane's chain stands in work item 7, and that chain opens the pull request." });
    expect(read).toEqual(["workItem", "whyNoRun", "chainRuns", "paneStage"]);
  });

  it("takes the press where nothing holds it, with the work item and its branch", () => {
    const read: string[] = [];
    expect(pressTurn(ITEM.id, turnReads(read))).toEqual({ held: { item: ITEM }, branch: BRANCH });
    expect(read).toEqual(["workItem", "whyNoRun", "chainRuns", "paneStage"]);
  });
});

describe("whether the press sends, and what, once it was taken", () => {
  it("refuses a branch that is gone, and reads neither the inspection nor the prefix", async () => {
    const read: string[] = [];
    expect(await pressPlan(ITEM, BRANCH, planReads(read, { head: null }))).toEqual({ refused: `The pull request does not open: the branch ${BRANCH} is gone.` });
    expect(read).toEqual(["head"]);
  });

  it("sends a cleared head with its records' directory, reading the inspection at the head it read and the prefix before the reading and the listed work item, and then the directory, its routing at that head and the base", async () => {
    const read: string[] = [];
    expect(await pressPlan(ITEM, BRANCH, planReads(read))).toEqual({ head: HEAD, from: "main", under: "cleared", directory: DIRECTORY });
    expect(read).toEqual(["head", `inspection ${HEAD}`, "prefix", "reading", "listed", "directory", `routing ${DIRECTORY} ${HEAD}`, "commitNamed main"]);
  });

  it("sends a hotfix branch with its prefix where the head holds no cleared inspection, though the worktree holds no directory of its records", async () => {
    const read: string[] = [];
    const sends = await pressPlan(ITEM, BRANCH, planReads(read, { inspection: null, prefix: { is: "set", prefix: "owlery/" }, directory: null }));
    expect(sends).toEqual({ head: HEAD, from: "main", under: "hotfix", prefix: "owlery/" });
    expect(read).toEqual(["head", `inspection ${HEAD}`, "prefix", "reading", "listed", "directory", "commitNamed main"]);
  });

  it("refuses a head that holds no cleared inspection on a branch that is no hotfix branch with the offer's sentence, where the base names no prefix, names it as null, names a value that does not read or a prefix the branch does not start with, and reads neither the directory nor the base (acceptance rows 3 and 5)", async () => {
    const prefixes = [NO_PREFIX, hotfixPrefix(JSON.stringify({ "Hotfix prefix": null })), hotfixPrefix(JSON.stringify({ "Hotfix prefix": 1 })), { is: "set", prefix: "hotfix/" } as const];
    for (const prefix of prefixes) {
      const read: string[] = [];
      expect(await pressPlan(ITEM, BRANCH, planReads(read, { inspection: null, prefix }))).toEqual({ refused: NO_INSPECTION });
      expect(read).toEqual(["head", `inspection ${HEAD}`, "prefix", "reading", "listed"]);
    }
  });

  it("refuses a press an earlier window sends on a route that takes no inspection with the sentence that says how the pull request opens there, and reads neither the directory nor the base (#2064, S19)", async () => {
    const lead = "The work item's route takes no inspection, so Owlery opens no pull request on it.";
    for (const [route, says] of [
      [{ route: "direct", destination: null }, "The pane's agent or you open it with `gh` or on GitHub, and Owlery shows it here once it is open from a branch of the same name in this repository. The check `inspection` does not judge it."],
      [{ route: "review", destination: "stop" }, "One you open by hand fails the check `inspection` where the branch holds the work item's records. \"Route…\" in the work item's menu gives the work item a route that takes an inspection."],
    ] as const) {
      const read: string[] = [];
      expect(await pressPlan(ITEM, BRANCH, planReads(read, { inspection: null, listed: { route, built: true } }))).toEqual({ refused: `${lead} ${says}` });
      expect(read).toEqual(["head", `inspection ${HEAD}`, "prefix", "reading", "listed"]);
    }
  });

  it("takes the inspection and the hotfix reading it read at the press over those the daemon lists, and the commits the daemon's last reading of the branch names only where that reading stands at the head it read (H5, acceptance row 3)", async () => {
    const marks = [{ commit: LAPSED_BY, by: "lapse" as const }];
    const lapsed = `The inspection cleared at \`ccccccc\` lapsed at \`ddddddd\`, so the pull request does not open. ${LAPSED.why ?? ""}`;
    // The daemon still lists the head as cleared, on a hotfix branch, with a lapse at another commit; the head the press read holds the lapsed inspection, and its base names no prefix.
    const listed: Partial<WorkItem> = { inspection: CLEARED, hotfix: { prefix: "owlery/" }, commitMarks: [{ commit: "f".repeat(40), by: "lapse" }] };
    expect(await pressPlan(ITEM, BRANCH, planReads([], { inspection: LAPSED, listed, reading: { head: HEAD, marks } }))).toEqual({ refused: lapsed });
    expect(await pressPlan(ITEM, BRANCH, planReads([], { inspection: LAPSED, listed, reading: { head: "e".repeat(40), marks } }))).toEqual({ refused: `The inspection cleared at \`ccccccc\` lapsed, so the pull request does not open. ${LAPSED.why ?? ""}` });
    expect(await pressPlan(ITEM, BRANCH, planReads([], { inspection: LAPSED, listed }))).toEqual({ refused: `The inspection cleared at \`ccccccc\` lapsed, so the pull request does not open. ${LAPSED.why ?? ""}` });
    // The daemon lists no inspection, and the head the press read holds a cleared one.
    expect(await pressPlan(ITEM, BRANCH, planReads([], { inspection: CLEARED, listed: { inspection: null } }))).toMatchObject({ under: "cleared" });
  });

  it("refuses where the offer gives nothing, naming the stored pull request that is open or merged, and otherwise that the work item offers none, and reads neither the directory nor the base", async () => {
    for (const state of ["open", "merged"]) {
      const read: string[] = [];
      const stored = { number: 3, state };
      const listed = { pullRequest: { number: 3, url: "https://github.com/owner/project/pull/3", state, head: HEAD, pushed: HEAD, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false } } as Partial<WorkItem>;
      expect(await pressPlan({ ...ITEM, pullRequest: stored }, BRANCH, planReads(read, { listed }))).toEqual({ refused: `The pull request does not open: pull request #3 of work item 7 is ${state}.` });
      expect(read).toEqual(["head", `inspection ${HEAD}`, "prefix", "reading", "listed"]);
    }
    // The work item was archived after the press was taken, so the lists offer nothing, and the work item stores no pull request.
    const read: string[] = [];
    expect(await pressPlan(ITEM, BRANCH, planReads(read, { listed: { archivedAt: 1 } }))).toEqual({ refused: "The pull request does not open: work item 7 offers no pull request." });
    expect(read).toEqual(["head", `inspection ${HEAD}`, "prefix", "reading", "listed"]);
  });

  it("refuses with the sentence that the work item offers no pull request where it offers its stopped pull request stage again, with none stored or a closed one, and reads neither the directory nor the base (#1374, S10)", async () => {
    const stage = { kind: "pull-request" as const, round: 1, state: "failed" as const, failure: "git push to origin failed: refused", startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null };
    const chain = { state: "stopped" as const, says: "The pull request stage failed: git push to origin failed: refused.", stages: [stage], since: 2 };
    const closed = { number: 3, url: "https://github.com/owner/project/pull/3", state: "closed" as const, head: HEAD, pushed: HEAD, checks: "none" as const, list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
    for (const [stored, listed] of [[null, null], [{ number: 3, state: "closed" }, closed]] as const) {
      const read: string[] = [];
      expect(await pressPlan({ ...ITEM, pullRequest: stored }, BRANCH, planReads(read, { listed: { chain, pullRequest: listed } }))).toEqual({ refused: "The pull request does not open: work item 7 offers no pull request." });
      expect(read).toEqual(["head", `inspection ${HEAD}`, "prefix", "reading", "listed"]);
    }
  });

  it("refuses a cleared head whose worktree holds no one directory of its records for the branch, and reads no base", async () => {
    const read: string[] = [];
    expect(await pressPlan(ITEM, BRANCH, planReads(read, { directory: null }))).toEqual({ refused: `The pull request does not open: work item 7's worktree holds no directory of its records for the branch ${BRANCH}.` });
    expect(read).toEqual(["head", `inspection ${HEAD}`, "prefix", "reading", "listed", "directory"]);
  });

  it("sends from the base branch where git names a commit for it, otherwise from the base commit, otherwise from the head, and asks git nothing of a work item with no base branch", async () => {
    const from = async (item: Partial<PressedItem>, named: string | null, read: string[] = []): Promise<unknown> => ((sends) => ("from" in sends ? sends.from : sends))(await pressPlan({ ...ITEM, ...item }, BRANCH, planReads(read, { named })));
    expect(await from({}, "a".repeat(40))).toBe("main");
    expect(await from({}, null)).toBe(ITEM.baseCommit);
    expect(await from({ baseCommit: null }, null)).toBe(HEAD);
    const read: string[] = [];
    expect(await from({ baseBranch: null }, "a".repeat(40), read)).toBe(ITEM.baseCommit);
    expect(read).not.toContain("commitNamed main");
    expect(read.at(-1)).toBe(`routing ${DIRECTORY} ${HEAD}`);
  });

  /** A `routing.md` that names the branch given. */
  const naming = (branch: string) => async (): Promise<string> => `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${branch} |\n`;
  const PATH = "agentory/threads/1795925900-login/routing.md";

  it("refuses a head whose routing names another branch, names the file and the old branch, asks for the name's commit, and says what lets a pull request through: a new inspection at a cleared head, and a second press on a hotfix branch; it reads no base (#1959, H4)", async () => {
    const read: string[] = [];
    expect(await pressPlan(ITEM, BRANCH, planReads(read, { routing: naming("owlery/old") }))).toEqual({ refused: `The pull request does not open: ${PATH} at the branch's head still names the old branch owlery/old. Owlery now tries to commit the new name: that commit lapses the cleared inspection, so the pull request opens after a new inspection.`, nameWaits: true });
    expect(read.at(-1)).toBe(`routing ${DIRECTORY} ${HEAD}`);
    expect(await pressPlan(ITEM, BRANCH, planReads([], { inspection: null, prefix: { is: "set", prefix: "owlery/" }, routing: naming("owlery/old") }))).toEqual({ refused: `The pull request does not open: ${PATH} at the branch's head still names the old branch owlery/old. Owlery now tries to commit the new name: press again once a commit holds it.`, nameWaits: true });
  });

  it("says to press again on a hotfix branch whose head is cleared too, since the name's commit lapses that inspection and the branch then opens with none (#1959, round 1 finding 2)", async () => {
    expect(await pressPlan(ITEM, BRANCH, planReads([], { prefix: { is: "set", prefix: "owlery/" }, routing: naming("owlery/old") }))).toEqual({ refused: `The pull request does not open: ${PATH} at the branch's head still names the old branch owlery/old. Owlery now tries to commit the new name: press again once a commit holds it.`, nameWaits: true });
  });

  it("refuses with git's reason, and asks for no commit, where git cannot read the routing at the head, and sends a head that holds no routing or one that names the branch (#1959, P4)", async () => {
    expect(await pressPlan(ITEM, BRANCH, planReads([], { routing: () => Promise.reject(new Error("fatal: bad object cccc")) }))).toEqual({ refused: "The pull request does not open: fatal: bad object cccc." });
    for (const routing of [naming(BRANCH), () => Promise.resolve(null)]) expect(await pressPlan(ITEM, BRANCH, planReads([], { routing }))).toMatchObject({ under: "cleared" });
  });
});

describe("the press's sentence", () => {
  it("opens each refusal with the press's words and ends it with one full stop, and gives the first line of git's or gh's refusal without the full stops it ends with", () => {
    expect(pressSays("the daemon closed")).toBe("The pull request does not open: the daemon closed.");
    expect(sendFailedSays(new Error("git push to origin failed: pushes are closed..."))).toBe("The pull request does not open: git push to origin failed: pushes are closed.");
    expect(sendFailedSays(new Error("no gh stands on the PATH of the login shell"))).toBe("The pull request does not open: no gh stands on the PATH of the login shell.");
    expect(sendFailedSays("a refusal that is no error.")).toBe("The pull request does not open: a refusal that is no error.");
  });
});
