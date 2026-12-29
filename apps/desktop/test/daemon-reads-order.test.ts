// layer: process
// The order of the reads of one work item's branch that cross
// (`src/daemon/daemon-reads.ts#ReadsSubject.readBranch`): what a read that
// began earlier writes where one that began later ended before it. Each case
// runs the reads' own code over a temporary repository, with no daemon and
// no client, and holds a read by the workflow it asks for at a head, which
// the case answers when it wants that read to end.
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ReadsSubject, type ReadsUses } from "../src/daemon/daemon-reads";
import type { BranchReading } from "../src/daemon/daemon-work-items";
import { type RecordPlace, worktreePlace } from "../src/daemon/record-source";
import type { Held } from "../src/daemon/repositories";
import { MARKER } from "../src/shared/protocol-repository";
import { commitFile, git, temporaryRepository } from "./repositories";

let made: ReturnType<typeof temporaryRepository> | undefined;
afterEach(() => made?.remove());

/** A work item on the branch `work` of a repository, whose routing names that branch, and the reads over it, which have read the branch once. */
async function crossing() {
  made = temporaryRepository();
  const { repo } = made;
  const baseCommit = git(repo, "rev-parse", "HEAD").trim();
  git(repo, "switch", "--quiet", "-c", "work");
  const directory = join(repo, "agentory", "threads", "1-work");
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(repo, "agentory", "README.md"), `${MARKER}\n`);
  writeFileSync(join(directory, "routing.md"), "| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | work |\n");
  git(repo, "add", "--all");
  const first = commitFile(repo, "first.txt");
  const held = { repository: { folder: repo }, item: { id: 1, title: "Work", worktree: repo, branch: "work", baseCommit, baseBranch: "main", archivedAt: null } } as unknown as Held;
  const [branches, commitCounts, aheadCounts] = [new Map<number, BranchReading>(), new Map<number, number | null>(), new Map<number, { ahead: number; behind: number } | null>()];
  const renaming = new Set<number>();
  const waits = new Map<string, Promise<void>>();
  const asked = new Set<string>();
  const told: (string | undefined)[] = [];
  /** Where the records of the work item are, which a case puts another place in. */
  const records = { place: (): RecordPlace | null => worktreePlace(held.item) };
  const uses: Partial<ReadsUses> = {
    store: { workItem: () => held } as unknown as ReadsUses["store"],
    record: { placeOf: () => records.place(), judgeAtHead: () => undefined } as unknown as ReadsUses["record"],
    branchFollow: { read: () => undefined },
    sinceMerge: { read: () => Promise.resolve(null) },
    renaming,
    branches,
    branchOwed: new Map(),
    ending: new AbortController(),
    commitCounts,
    aheadCounts,
    branchReads: new Set(),
    isClosed: () => false,
    broadcastInbox: () => told.push(branches.get(1)?.head),
    workflowOf: async (_worktree, _directory, head) => {
      asked.add(head);
      const wait = waits.get(head);
      waits.delete(head);
      await wait;
      return null;
    },
  };
  const reads = new ReadsSubject({}, uses as ReadsUses);
  /** Reads the branch as the end of a chain does, and gives the end of that read. */
  const readNow = (): Promise<void> => {
    reads.readBranchNow(1);
    return [...uses.branchReads!].at(-1)!;
  };
  /** Has the next read at `head` wait until the function it gives is called. */
  const holdAt = (head: string): (() => void) => {
    let go = (): void => {};
    waits.set(head, new Promise((resolve) => (go = resolve)));
    return go;
  };
  /** Waits until a read asked for the workflow at `head`. */
  const waitingAt = async (head: string): Promise<void> => {
    while (!asked.has(head)) await new Promise((resolve) => setImmediate(resolve));
  };
  await readNow();
  expect(told).toEqual([first]);
  return { repo, directory, branches, records, first, renaming, told, readNow, holdAt, waitingAt, keeps: () => [branches.get(1)?.head, commitCounts.get(1), aheadCounts.get(1)?.ahead] };
}

describe("two reads of a work item's branch that cross", () => {
  it("keeps the reading of the read that began later, and tells no client the one that began earlier and ended after it (B1)", async () => {
    const { repo, told, first, readNow, holdAt, waitingAt, keeps } = await crossing();
    const second = commitFile(repo, "second.txt");
    const go = holdAt(second);
    const slow = readNow();
    await waitingAt(second);
    const third = commitFile(repo, "third.txt");
    await readNow();
    expect(keeps()).toEqual([third, 3, 3]);
    go();
    await slow;
    expect(keeps()).toEqual([third, 3, 3]);
    expect(told).toEqual([first, third]);
  });

  it("keeps what is held where the later read found that nothing changed, or that the branch is gone, before the earlier one ended (B1 and B2)", async () => {
    const { repo, told, first, readNow, holdAt, waitingAt, keeps } = await crossing();
    const second = commitFile(repo, "second.txt");
    const go = holdAt(second);
    const slow = readNow();
    await waitingAt(second);
    git(repo, "reset", "--quiet", "--hard", first);
    await readNow();
    go();
    await slow;
    expect(keeps()).toEqual([first, 1, 1]);
    expect(told).toEqual([first]);

    const third = commitFile(repo, "third.txt");
    const goOn = holdAt(third);
    const last = readNow();
    await waitingAt(third);
    git(repo, "switch", "--quiet", "--detach");
    git(repo, "branch", "--quiet", "-D", "work");
    await readNow();
    goOn();
    await last;
    expect(keeps()).toEqual([undefined, null, undefined]);
    expect(told).toEqual([first, undefined]);
  });

  it("lets a read write though a later one was dropped, and later ones though git failed in one and another never ends", async () => {
    const { repo, renaming, readNow, holdAt, waitingAt, keeps } = await crossing();
    const second = commitFile(repo, "second.txt");
    const go = holdAt(second);
    const slow = readNow();
    await waitingAt(second);
    // A read that ends while the branch is renamed is dropped.
    renaming.add(1);
    await readNow();
    renaming.delete(1);
    go();
    await slow;
    expect(keeps()).toEqual([second, 2, 2]);

    renameSync(join(repo, ".git"), join(repo, "away"));
    await readNow();
    renameSync(join(repo, "away"), join(repo, ".git"));
    expect(keeps()).toEqual([undefined, null, undefined]);
    await readNow();
    expect(keeps()).toEqual([second, 2, 2]);

    const third = commitFile(repo, "third.txt");
    holdAt(third);
    void readNow();
    await waitingAt(third);
    const fourth = commitFile(repo, "fourth.txt");
    await readNow();
    expect(keeps()).toEqual([fourth, 4, 4]);
    const fifth = commitFile(repo, "fifth.txt");
    await readNow();
    expect(keeps()).toEqual([fifth, 5, 5]);
  });

  it("reads a head again that was read without the work item's directory, also after an earlier read that found the directory ended behind a later one that did not", async () => {
    const { repo, directory, branches, readNow, holdAt, waitingAt, keeps } = await crossing();
    const away = join(repo, "away");
    /** Whether the reading held gives the route the routing names, and the directory it says it was read by. */
    const routed = () => [branches.get(1)?.route != null, branches.get(1)?.directory];
    const [READ, WITHOUT] = [[true, "agentory/threads/1-work"], [false, null]];
    expect(routed()).toEqual(READ);
    const second = commitFile(repo, "second.txt");
    renameSync(directory, away);
    await readNow();
    expect(keeps()).toEqual([second, 2, 2]);
    expect(routed()).toEqual(WITHOUT);

    renameSync(away, directory);
    const go = holdAt(second);
    const slow = readNow();
    await waitingAt(second);
    renameSync(directory, away);
    await readNow();
    renameSync(away, directory);
    go();
    await slow;
    expect(routed()).toEqual(WITHOUT);
    await readNow();
    expect(routed()).toEqual(READ);
  });

  it("keeps the facts read by the directory the worktree that stands again names, where a read of the same head by the one the branch gave began earlier and ended after it, and reads them again no more (#1922, R5)", async () => {
    const { repo, branches, records, readNow, holdAt, waitingAt, keeps } = await crossing();
    const gave = join(repo, "agentory", "threads", "2-other");
    mkdirSync(gave);
    writeFileSync(join(gave, "routing.md"), "| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | stop before the pull request |\n| Branch | other |\n");
    git(repo, "add", "--all");
    const second = commitFile(repo, "second.txt");
    /** The directory the reading held was read by, and the destination its routing names. */
    const read = () => [branches.get(1)?.directory, branches.get(1)?.route?.destination];
    records.place = () => ({ folder: repo, directory: gave });
    const go = holdAt(second);
    const slow = readNow();
    await waitingAt(second);
    records.place = () => worktreePlace({ worktree: repo, branch: "work" });
    await readNow();
    const own = ["agentory/threads/1-work", "pull-request"];
    expect([keeps(), read()]).toEqual([[second, 2, 2], own]);
    const reading = branches.get(1);
    go();
    await slow;
    expect(read()).toEqual(own);
    await readNow();
    expect(branches.get(1)).toBe(reading);
  });

  it("reads a head again whose read by the worktree ended once the worktree was gone (#1922)", async () => {
    const { repo, branches, first, readNow, holdAt, waitingAt } = await crossing();
    const second = commitFile(repo, "second.txt");
    const go = holdAt(second);
    const slow = readNow();
    await waitingAt(second);
    renameSync(join(repo, ".git"), join(repo, "away"));
    go();
    await slow;
    renameSync(join(repo, "away"), join(repo, ".git"));
    expect([branches.get(1)?.head, branches.get(1)?.directory]).toEqual([second, null]);
    await readNow();
    expect([branches.get(1)?.directory, branches.get(1)?.route != null, first === second]).toEqual(["agentory/threads/1-work", true, false]);
  });
});
