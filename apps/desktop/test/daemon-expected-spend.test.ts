// layer: daemon
// The expected spend in the daemon (`src/daemon/daemon-expected-spend.ts`):
// its reading of the ledger and of the record of the cleared work items only
// after one of them changed, the unit of each work item's account, and the
// statement each work item of the lists carries, sent again at a change of
// the budgets. What is expected, and what passes, stands in
// `expected-spend.test.ts`. Every daemon runs on the fake adapter, and no
// case starts an agent.
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { ExpectedSpendSubject } from "../src/daemon/daemon-expected-spend";
import { Ledger } from "../src/daemon/ledger";
import { type ModelOutcome, ModelOutcomes } from "../src/daemon/model-outcomes";
import { createWorktree } from "../src/daemon/worktrees";
import { type Budgets, noBudgets } from "../src/shared/budgets";
import type { ServerMessage } from "../src/shared/protocol";
import { type Account, accountFor } from "../src/shared/protocol-accounts";
import type { LedgerEntry, Usage } from "../src/shared/protocol-ledger";
import type { LineIs, WorkItem } from "../src/shared/protocol-work-item";
import { type Client, cleanups, client, daemon, PROOFER } from "./daemon-run";
import { withWorkItem } from "./daemon-role-sessions-cases";
import { temporaryRepository, writeStore } from "./repositories";
import { world } from "./worlds";

const REPO = "/work/owl";
const OTHER = "/work/other";

/** A run folder of the case's own. */
function runFolder(): string {
  const runDir = mkdtempSync(join(tmpdir(), "owlery-expected-run-"));
  cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
  return runDir;
}

/** A usage of one model that counts `tokens` tokens, all of them input, and costs `usd`, billed as `converted` says. */
function spent(tokens: number, usd: number | null, converted = true): Usage {
  return { costUsd: usd, converted, models: [{ model: "owl-1", inputTokens: tokens, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: usd }] };
}

/** A review round's entry of the ledger of the work item, with the usage given. */
function entry(workItemId: number, usage: Usage | null, repo = REPO): LedgerEntry {
  return { workItemId, repo, branch: `owl-${workItemId}`, stage: { role: "proofer", stage: "round" }, chain: { kind: "round", round: 1 }, startedAt: 1, endedAt: 2, state: "finished", stopped: null, usage, account: null, model: null, head: null, session: null, given: null };
}

/** The line of the record that says the work item cleared. */
function cleared(workItemId: number, repo = REPO, at = workItemId): ModelOutcome {
  return { workItemId, repo, branch: `owl-${workItemId}`, commit: `c${workItemId}`, at, rounds: 1, model: null };
}

/** Appends each value as one line of the run folder's file. */
function append(runDir: string, file: string, values: readonly object[]): void {
  appendFileSync(join(runDir, file), values.map((value) => `${JSON.stringify(value)}\n`).join(""));
}

/** A history of three cleared work items of the repository, numbered from `first`, whose one review round each spent the tokens and the dollars given. */
function history(runDir: string, repo: string, first: number, spends: readonly [number, number][]): void {
  append(runDir, "ledger.jsonl", spends.map(([tokens, usd], index) => entry(first + index, spent(tokens, usd), repo)));
  append(runDir, "model-outcomes.jsonl", spends.map((_, index) => cleared(first + index, repo)));
}

/** The budgets of each work item and of the review rounds, as the case gives them. */
function budgets(workItem: Partial<Budgets["workItem"]>, round: Partial<Budgets["workItem"]> = {}): Budgets {
  const none = noBudgets();
  return { stages: { ...none.stages, round: { ...none.stages.round, ...round } }, workItem: { ...none.workItem, ...workItem } };
}

/** An account as the store lists it, billed as `keyed` says. */
function account(id: number, keyed: boolean | null): Account {
  return { id, name: `Account ${id}`, made: false, folder: null, signedIn: null, loginEndsAt: null, limits: [], refresh: null, keyed };
}

/** A work item of the lists, of the repository, with the account, the line's state, the archive and the route, skeleton and roles given. */
function listed(id: number, repo: string, accountId: number | null, is: LineIs | null = null, archivedAt: number | null = null, runs: Pick<WorkItem, "route" | "skeleton" | "roles"> = {}): { workItem: WorkItem; repository: { accountId: number | null } } {
  const workItem = { id, repo, accountId, archivedAt, state: { is, why: null, since: null }, ...runs } as Partial<WorkItem> as WorkItem;
  return { workItem, repository: { accountId: null } };
}

/** The subject on the run folder, the readers it reads through, which count their reads, and the budgets it is given, which a case sets. */
function subject(runDir: string | undefined, accounts: Account[] = [account(0, false)]) {
  const ledger = new Ledger(runDir);
  const outcomes = new ModelOutcomes(runDir);
  const held = { budgets: noBudgets(), reads: 0 };
  const read = new ExpectedSpendSubject(
    { runDir, roleAdapter: { features: ["accounts"] } },
    {
      ledger: { readRepository: (repo) => (held.reads++, ledger.readRepository(repo)) },
      outcomes: { ofRepository: (repo) => (held.reads++, outcomes.ofRepository(repo)) },
      accounts: { listed: () => accounts },
      accountsSubject: { accountFor: (own, workItem, repository) => accountFor(own, workItem, repository, 0) },
      budgets: () => held.budgets,
    },
  );
  return { read, held, ledger, outcomes };
}

describe("the daemon's reading of the expected spend", () => {
  it("reads nothing where no budget is set, then each repository's files once while neither changes and again after a line is added to either, and gives each work item its statement in the unit of its own account, and none to a line that finished or cleared or an archived work item (S3, S6, S7, S8, S11)", () => {
    const runDir = runFolder();
    history(runDir, REPO, 1, [[1000, 2], [2000, 4], [3000, 6]]);
    const { read, held } = subject(runDir, [account(0, false), account(5, true)]);
    const lists = [listed(10, REPO, null), listed(11, REPO, 5), listed(12, OTHER, null), listed(13, REPO, null, "finished"), listed(14, REPO, null, "cleared"), listed(15, REPO, null, "waiting", 7)];
    const statements = () => read.withExpected(lists).map(({ id, expected }) => [id, expected ?? null]);

    expect(statements()).toEqual(lists.map(({ workItem }) => [workItem.id, null]));
    expect(held.reads).toBe(0);

    held.budgets = budgets({ tokens: 1999, usd: 3.99 });
    expect(statements()).toEqual([
      [10, { unit: "tokens", from: 3, past: [{ limit: "work-item", expected: 2000, budget: 1999 }] }],
      [11, { unit: "usd", from: 3, past: [{ limit: "work-item", expected: 4, budget: 3.99 }] }],
      [12, null],
      [13, null],
      [14, null],
      [15, null],
    ]);
    // One read of each file for each of the two repositories.
    expect(held.reads).toBe(4);
    read.withExpected(lists);
    expect(held.reads).toBe(4);

    // A line of the record is read again, and counts nothing while its work item holds no entry; the ledger's line then counts it, and its sum moves the median.
    append(runDir, "model-outcomes.jsonl", [cleared(4)]);
    expect(read.withExpected(lists)[0]?.expected).toMatchObject({ from: 3 });
    expect(held.reads).toBe(8);
    append(runDir, "ledger.jsonl", [entry(4, spent(9000, 9))]);
    expect(read.withExpected(lists)[0]?.expected).toMatchObject({ from: 4, past: [{ expected: 2500 }] });
    expect(held.reads).toBe(12);
  });

  it("gives no statement where neither file stands, skips a line either reader does not read and an entry of an earlier build as the ledger reads it, and reads a line cut part way once its file next changes (S10, S11)", () => {
    const runDir = runFolder();
    const { read, held } = subject(runDir);
    held.budgets = budgets({ tokens: 1 });
    const lists = [listed(10, REPO, null)];
    expect(read.withExpected(lists)[0]?.expected).toBeUndefined();

    // An entry written before entries named their account, model, commit, session and launch.
    const { account: _account, model: _model, head: _head, session: _session, given: _given, ...older } = entry(1, spent(1000, 1));
    appendFileSync(join(runDir, "ledger.jsonl"), `${JSON.stringify(older)}\n{not an entry\n${JSON.stringify(entry(2, spent(2000, 2)))}\n`);
    const third = JSON.stringify(entry(3, spent(3000, 3)));
    appendFileSync(join(runDir, "ledger.jsonl"), third.slice(0, 40));
    appendFileSync(join(runDir, "model-outcomes.jsonl"), `${[1, 2, 3].map((id) => JSON.stringify(cleared(id))).join("\n")}\n{"workItemId":4}\n`);
    expect(read.withExpected(lists)[0]?.expected).toBeUndefined();

    appendFileSync(join(runDir, "ledger.jsonl"), `${third.slice(40)}\n`);
    expect(read.withExpected(lists)[0]?.expected).toEqual({ unit: "tokens", from: 3, past: [{ limit: "work-item", expected: 2000, budget: 1 }] });
  });

  it("weighs only the budgets of the stages each work item runs, by the route, skeleton and roles it is given at each call, and gives none to a work item on the person's direct route (S8, S14)", () => {
    const runDir = runFolder();
    history(runDir, REPO, 1, [[1000, 1], [2000, 2], [3000, 3]]);
    const { read, held } = subject(runDir);
    held.budgets = budgets({ tokens: 1 }, { tokens: 999 });
    const inspectionOnly = { route: { route: "inspection", destination: "pull-request" } } as const;
    const lists = [
      listed(10, REPO, null),
      listed(11, REPO, null, null, null, inspectionOnly),
      listed(12, REPO, null, null, null, { route: { route: "direct", destination: null } }),
      listed(13, REPO, null, null, null, { route: { route: "left", destination: "pull-request" }, skeleton: "inspection-alone" }),
    ];
    const statements = () => read.withExpected(lists).map(({ id, expected }) => [id, expected ?? null]);
    // The counted work items spent only on review rounds, so a work item that runs none is expected to spend nothing.
    expect(statements()).toEqual([[10, { unit: "tokens", from: 3, past: [{ limit: "work-item", expected: 2000, budget: 1 }, { limit: "round", expected: 2000, budget: 999 }] }], [11, null], [12, null], [13, null]]);

    // The person's change of the route to the whole Owl Chain, as the next lists carry it.
    const changed = lists[1];
    if (changed !== undefined) changed.workItem = { ...changed.workItem, route: { route: "whole", destination: "pull-request" } };
    expect(statements()[1]).toEqual([11, { unit: "tokens", from: 3, past: [{ limit: "work-item", expected: 2000, budget: 1 }, { limit: "round", expected: 2000, budget: 999 }] }]);
  });

  it("reads the ledger and the record at each call where no run folder holds them, as held in memory, and where the change of a file cannot be read", () => {
    const { read, held, ledger, outcomes } = subject(undefined);
    held.budgets = budgets({ tokens: 1 });
    for (const id of [1, 2, 3]) {
      ledger.add(entry(id, spent(1000 * id, id)));
      outcomes.noteCleared({ workItemId: id, repo: REPO, branch: `owl-${id}` }, `c${id}`, [entry(id, spent(1000 * id, id))], id);
    }
    expect(read.withExpected([listed(10, REPO, null)])[0]?.expected).toMatchObject({ from: 3 });
    read.withExpected([listed(10, REPO, null)]);
    expect(held.reads).toBe(4);

    // A run folder that is a file: neither file can be read, nor can its change.
    const notAFolder = join(runFolder(), "not-a-folder");
    writeFileSync(notAFolder, "");
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => log.mockRestore());
    const unread = subject(notAFolder);
    unread.held.budgets = budgets({ tokens: 1 });
    unread.read.withExpected([listed(10, REPO, null)]);
    unread.read.withExpected([listed(10, REPO, null)]);
    expect(unread.held.reads).toBe(4);
  });
});

/** The work items of the newest lists the client was sent. */
const newestLists = (c: { messages: ServerMessage[] }) => c.messages.findLast((m): m is Extract<ServerMessage, { type: "inbox" } | { type: "ready" }> => m.type === "inbox" || m.type === "ready");

let nextRequest = 700;

/** Asks the daemon for the lists, and gives its work items with what each is expected to pass. */
async function readLists(c: Client): Promise<[number, unknown][]> {
  const requestId = nextRequest++;
  c.send({ type: "readLists", requestId });
  await c.message("done", (m) => m.requestId === requestId);
  const lists = newestLists(c);
  return [...(lists?.workItems ?? []), ...(lists?.archived ?? [])].map(({ id, expected }) => [id, expected ?? null]);
}

/** Sets the budgets at the daemon, as the Settings dialog does, and gives the work items of the lists the change sent right after its `budgets`, with what each is expected to pass. */
async function setBudgets(c: Client, set: Budgets): Promise<[number, unknown][]> {
  const requestId = nextRequest++;
  c.send({ type: "setBudgets", requestId, budgets: set });
  await c.message("done", (m) => m.requestId === requestId);
  const done = c.messages.findIndex((m) => m.type === "done" && m.requestId === requestId);
  const sent = await c.until(() => {
    const at = c.messages.findIndex((m, index) => index > done && m.type === "budgets");
    return at === -1 || c.messages.length <= at + 1 ? undefined : c.messages[at + 1];
  });
  if (sent.type !== "inbox") throw new Error(`the budgets were followed by \`${sent.type}\`, not by the lists`);
  return [...sent.workItems, ...sent.archived].map(({ id, expected }) => [id, expected ?? null]);
}

/** A repository whose store lists an open work item, 1, and an archived one, 2, before the daemon that reads it. */
const twoWorkItems = world(async () => {
  const made = temporaryRepository();
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  const places = [];
  for (const title of ["Open work", "Archived work"]) {
    const { repo: _repo, ...place } = await createWorktree({ folder: made.repo, title, root: made.root });
    places.push({ id: places.length + 1, title, createdAt: 1, ...place });
  }
  writeStore(runDir, made.repo, places);
  const store = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { archivedAt: number | null }[] }[] };
  const archived = store.repositories[0]?.workItems[1];
  if (archived !== undefined) archived.archivedAt = 5;
  writeFileSync(join(runDir, "repositories.json"), JSON.stringify(store), { mode: 0o600 });
  return { base: made.base, repo: made.repo, root: made.root, runDir };
});

describe("the expected spend in the daemon's lists", () => {
  it("sends it in `ready` from the files of the run folder the daemon starts on, sends the lists again at each change of the budgets, and follows a line added to the files at the next lists, never on an archived work item (S1, S3, S7, S8)", async () => {
    const { repo, root, runDir } = await twoWorkItems.copy(cleanups);
    history(runDir, repo, 7, [[2000, 2], [3000, 3], [4000, 4]]);
    writeFileSync(join(runDir, "budgets.json"), JSON.stringify({ stages: {}, workItem: { tokens: 1000, usd: null } }));
    const { url } = await daemon({ runDir, worktreesRoot: root });
    const c = await client(url);
    const ready = await c.message("ready");
    expect(ready.workItems.map(({ id, expected }) => [id, expected ?? null])).toEqual([[1, { unit: "tokens", from: 3, past: [{ limit: "work-item", expected: 3000, budget: 1000 }] }]]);
    expect(ready.archived.map(({ id, expected }) => [id, expected ?? null])).toEqual([[2, null]]);

    // A budget at the expectation is not passed, and the change of the budgets sends the lists.
    expect(await setBudgets(c, budgets({ tokens: 3000 }))).toEqual([[1, null], [2, null]]);

    // Another cleared work item that spent more moves the median past the budget, at the next lists.
    history(runDir, repo, 10, [[9000, 9]]);
    expect(await readLists(c)).toEqual([[1, { unit: "tokens", from: 4, past: [{ limit: "work-item", expected: 3500, budget: 3000 }] }], [2, null]]);
  });

  it("sends none in `ready` for a work item the person put on the direct route, which runs no stage a budget holds, from the route the store keeps (S14)", async () => {
    const { repo, root, runDir } = await twoWorkItems.copy(cleanups);
    const stored = join(runDir, "repositories.json");
    const store = JSON.parse(readFileSync(stored, "utf8")) as { repositories: { workItems: { route: object | null }[] }[] };
    const open = store.repositories[0]?.workItems[0];
    if (open !== undefined) open.route = { route: "direct", destination: null, answeredAt: 1 };
    writeFileSync(stored, JSON.stringify(store), { mode: 0o600 });
    history(runDir, repo, 7, [[2000, 2], [3000, 3], [4000, 4]]);
    writeFileSync(join(runDir, "budgets.json"), JSON.stringify({ stages: {}, workItem: { tokens: 1000, usd: null } }));
    const { url } = await daemon({ runDir, worktreesRoot: root });
    const ready = await (await client(url)).message("ready");
    expect(ready.workItems.map(({ id, route, expected }) => [id, route?.route, expected ?? null])).toEqual([[1, "direct", null]]);
  });

  it("starts and runs a work item whose line carries it as one that carries none, and says it in dollars at the next lists once the account's turn is billed for each token (S6, S9)", async () => {
    const runDir = runFolder();
    const fake = fakeAdapter({ calls: () => [], usage: () => spent(4, 0.02, false), pieces: () => ["An owl."] });
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fake, runDir });
    history(runDir, workItem.repo, 50, [[1000, 1], [1000, 1], [1000, 1]]);
    expect(await setBudgets(c, budgets({}, { tokens: 999, usd: 0.99 }))).toEqual([[workItem.id, { unit: "tokens", from: 3, past: [{ limit: "round", expected: 1000, budget: 999 }] }]]);

    const headless = await d.startRoleSession(workItem.id, "Which owl?", PROOFER);
    const ended = await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state !== "working");
    expect(ended.headless).toMatchObject({ state: "finished", stopped: null, answer: "An owl." });
    expect(await readLists(c)).toEqual([[workItem.id, { unit: "usd", from: 3, past: [{ limit: "round", expected: 1, budget: 0.99 }] }]]);
  });
});
