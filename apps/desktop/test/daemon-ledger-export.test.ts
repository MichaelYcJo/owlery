// layer: daemon
// The daemon's answer to a client's `exportLedger` (`src/daemon/daemon-ledger-export.ts`,
// #76 H2): the document of a repository's ledger, read from the ledger's
// file of the run folder and from the records each listed work item's branch
// holds, on a repository made with git; its refusals; that it writes and
// sends nothing else; its order with the daemon's close; and two exports at
// once. Every daemon runs on the fake adapter and starts no agent. What a
// section holds, by a call on values, stands in `ledger-export.test.ts`.
import { appendFileSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import type WebSocket from "ws";
import { describe, expect, it } from "vitest";
import { LedgerExportSubject } from "../src/daemon/daemon-ledger-export";
import { NOT_READ } from "../src/daemon/ledger-export";
import type { StoredRepository } from "../src/daemon/repositories";
import type { ServerMessage } from "../src/shared/protocol";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { NO_WORK_ITEM } from "../src/shared/protocol-sessions";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { commitClearedAfterAFix, commitInspection } from "./chain-roles";
import { client, heldGit, standing, standingWorld } from "./chain-run";
import { cleanups, watchedGit } from "./daemon-run";
import { HIDDEN, PUT_OFF_LINES, commitPutOff } from "./put-off-findings";
import { branchOf, git } from "./repositories";
import { until } from "./waits";
import { world } from "./worlds";

const TITLES = ["Greeting work", "Farewell work", "Folderless work"];
const GREETING = "1797646415-greeting-work";
const FAREWELL = "1797646416-farewell-work";

/**
 * Three work items on one repository, built once for this file: the first
 * cleared after round 1's finding was fixed, the second cleared with no
 * finding, each with its records committed on its branch, and the third with
 * no directory of its own.
 */
const three = world(async () => {
  const built = await standingWorld(TITLES);
  const [greeting, farewell] = built.workItems as [(typeof built.workItems)[number], (typeof built.workItems)[number]];
  commitClearedAfterAFix(greeting.worktree, { workItem: GREETING, branch: branchOf(greeting), base: greeting.baseCommit });
  commitInspection(farewell.worktree, { workItem: FAREWELL, branch: branchOf(farewell), base: farewell.baseCommit });
  return built;
});

/** A usage of one model, converted or charged. */
const usage = (cost: number, converted: boolean): LedgerEntry["usage"] => ({ costUsd: cost, converted, models: [{ model: "fake", inputTokens: 12_300, outputTokens: 2_100, cacheReadTokens: 48_000, cacheWriteTokens: 9_200, costUsd: cost }] });

/** An entry of a chain's stage of the work item, as the daemon enters one, with what a launch under an account names: a session's id, an account's name and the paths it was given. */
function stage(item: Pick<WorkItem, "id" | "repo" | "branch">, kind: NonNullable<LedgerEntry["chain"]>["kind"], round: number, at: number, cost: number | null, converted = true): LedgerEntry {
  return {
    workItemId: item.id,
    repo: item.repo,
    branch: item.branch,
    stage: kind === "gate" ? { role: null, stage: "gate" } : null,
    chain: { kind, round },
    startedAt: at,
    endedAt: at + 4 * 60_000,
    state: "finished",
    stopped: null,
    usage: cost === null ? null : usage(cost, converted),
    account: kind === "gate" ? null : { id: 2, name: "person@example.com" },
    session: kind === "gate" ? null : `session-${String(item.id)}-${kind}-${String(round)}`,
    given: kind === "gate" ? null : { agent: "agents/proofer.md", documents: ["/Users/person/notes.md"] },
  };
}

/** Appends entries to the ledger's file of the run folder, as the daemon appends a stage's when it ends. */
function enter(runDir: string, entries: readonly LedgerEntry[]): void {
  appendFileSync(join(runDir, "ledger.jsonl"), entries.map((entry) => `${JSON.stringify(entry)}\n`).join(""));
}

/**
 * A daemon on a copy of the three work items, once the lists carry the
 * inspection of the first two as their branches' heads hold it, so the
 * daemon's own reads at its start have ended; and the work items as the
 * lists carry them, with the store's folder of their repository.
 */
async function started() {
  const stood = await standing(cleanups, TITLES, { world: three, commitPollMs: 60_000 });
  const { c, workItems } = stood;
  const lists = await c.until(() => {
    const listed = workItems.map(({ id }) => c.workItem(id));
    return listed.slice(0, 2).every((item) => item?.inspection?.state === "cleared") ? (listed as WorkItem[]) : undefined;
  });
  const [greeting, farewell, folderless] = lists as [WorkItem, WorkItem, WorkItem];
  return { ...stood, greeting, farewell, folderless };
}

/** The entries of the three work items, each started after all three were created, and of a work item the daemon does not list, interleaved as stages end, a charged cost among them. */
function entriesOf(greeting: WorkItem, farewell: WorkItem, folderless: WorkItem): LedgerEntry[] {
  const gone = { id: 99, repo: greeting.repo, branch: "feat/gone-work" };
  const from = Math.max(greeting.createdAt, farewell.createdAt, folderless.createdAt);
  return [
    stage(greeting, "round", 1, from + 10, 0.28),
    stage(farewell, "round", 1, from + 20, 0.1),
    stage(greeting, "fix-pass", 1, from + 30, 0.41, false),
    stage(folderless, "build", 1, from + 40, 0.3, false),
    stage(greeting, "round", 2, from + 50, 0.19),
    stage(gone, "round", 1, from + 60, 0.05),
    stage(greeting, "gate", 2, from + 70, null),
    stage(greeting, "inspection", 2, from + 80, 0.22),
  ];
}

/** The test `heldGit` is given for the first read of a work item's records at a head, which lists all the head holds of them (`commit-files.ts`). */
const listsIn = (worktree: string): string => `[ "$1 $2 $3" = "ls-tree -r -t" ] && [ "$(pwd -P)" = '${worktree}' ]`;

/** Moves the head of a worktree by a commit that changes no file, so the daemon, which keeps what a commit holds of the records, has not read them at it yet. */
const movesHead = (worktree: string): void => void git(worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: move the head");

/** The sections of a document, each from its heading on. */
const sectionsOf = (markdown: string): string[] => markdown.split(/\n\n(?=## )/u).slice(1);

describe("a repository's ledger as one document", () => {
  it("answers an `exportLedger` with one section for each work item the ledger names, in the order of its first entry: a listed work item's findings at its branch's head beside its stages' costs, a converted cost apart from a charged one, and the stages alone of a work item with no directory, of one the daemon no longer lists and of an entry of a listed number from before its creation, with nothing of a folder, a session, an account, a launch or a title (A1, A3, A4, A5, A7)", async () => {
    const { c, runDir, made, greeting, farewell, folderless } = await started();
    // An entry of the greeting's number that started before the greeting was created is an earlier work item's that had the number.
    enter(runDir, [...entriesOf(greeting, farewell, folderless), stage(greeting, "round", 1, greeting.createdAt - 1, 0.02)]);
    const answer = await c.asked({ type: "exportLedger", requestId: 1, repoId: greeting.repoId });
    if (answer.type !== "ledgerExport") throw new Error(`the daemon answered ${JSON.stringify(answer)}`);
    expect(answer).toMatchObject({ requestId: 1, repoId: greeting.repoId, workItems: 5 });
    const [first, second, third, fourth, fifth] = sectionsOf(answer.markdown) as [string, string, string, string, string];
    expect([first, second, third, fourth, fifth].map((section) => section.split("\n")[0])).toEqual([`## \`${branchOf(greeting)}\``, `## \`${branchOf(farewell)}\``, `## \`${branchOf(folderless)}\``, "## `feat/gone-work`", `## \`${branchOf(greeting)}\``]);
    expect(fifth.split("\n\n").slice(1, 2)).toEqual([NOT_READ.unlisted]);
    expect(fifth).toContain("The chain's stages cost $0.02 converted.");

    const head = git(made.repo, "rev-parse", `refs/heads/${branchOf(greeting)}`).trim();
    const fix = git(greeting.worktree, "log", "--format=%H", "-1", "--grep=fix: end the greeting").trim();
    expect(first).toContain(`Its records were read in \`agentory/threads/${GREETING}\` at \`${head.slice(0, 7)}\`.`);
    expect(first).toContain("The review rounds caught 1 defect that was fixed before the inspection. Findings by round: 1, 0.");
    expect(first).toContain(`- 1. The greeting of line 1 misses its full stop. \`feature.txt:1\`. must. Fixed in \`${fix.slice(0, 7)}\`.`);
    expect(first).toContain("| Round 1 | | | 4 min | 12,300 / 2,100 | 48,000 / 9,200 | $0.28 converted | |");
    expect(first).toContain("| Fix pass on round 1 | | | 4 min | 12,300 / 2,100 | 48,000 / 9,200 | $0.41 | |");
    expect(first).toContain("The chain's stages cost $0.69 converted and $0.41 charged. A converted cost is the usage priced at API prices, and it is not a charge.");
    expect(second).toContain(`Its records were read in \`agentory/threads/${FAREWELL}\``);
    expect(second).toContain("The review rounds caught nothing.");
    expect(third.split("\n\n").slice(1, 2)).toEqual([NOT_READ.noDirectory]);
    expect(third).toContain("| Build of phase 1 | | | 4 min | 12,300 / 2,100 | 48,000 / 9,200 | $0.30 | |");
    expect(third).not.toContain("converted");
    expect(fourth.split("\n\n").slice(1, 2)).toEqual([NOT_READ.unlisted]);
    expect(fourth).toContain("The chain's stages cost $0.05 converted.");

    for (const held of [greeting.repo, made.base, "session-", "person@example.com", "agents/proofer.md", "notes.md", ...TITLES]) expect(answer.markdown).not.toContain(held);
  });

  it("gives no word of a finding put off as `exposes`, since the document is written to be published (#2088 S30)", async () => {
    const { c, runDir, greeting, farewell, folderless } = await started();
    commitPutOff(farewell.worktree, `agentory/threads/${FAREWELL}`, 3, `${farewell.baseCommit} against main`);
    enter(runDir, entriesOf(greeting, farewell, folderless));
    const answer = await c.asked({ type: "exportLedger", requestId: 1, repoId: greeting.repoId });
    if (answer.type !== "ledgerExport") throw new Error(`the daemon answered ${JSON.stringify(answer)}`);
    expect(answer.markdown).toContain(`\n${PUT_OFF_LINES.join("\n")}\n`);
    for (const hidden of HIDDEN) expect(answer.markdown).not.toContain(hidden);
  });

  it("says that the records of a listed work item whose worktree is gone were not read because the worktree is gone, and holds its stages, as an archive that removes the folder leaves the work item (A5, Scope out 3)", async () => {
    const { c, runDir, greeting, farewell, folderless } = await started();
    rmSync(folderless.worktree, { recursive: true, force: true });
    enter(runDir, entriesOf(greeting, farewell, folderless));
    const answer = await c.asked({ type: "exportLedger", requestId: 1, repoId: greeting.repoId });
    if (answer.type !== "ledgerExport") throw new Error(`the daemon answered ${JSON.stringify(answer)}`);
    const third = sectionsOf(answer.markdown)[2] ?? "";
    expect(third.split("\n")[0]).toBe(`## \`${branchOf(folderless)}\``);
    expect(third.split("\n\n").slice(1, 2)).toEqual([NOT_READ.noWorktree]);
    expect(third).toContain("| Build of phase 1 | | | 4 min | 12,300 / 2,100 | 48,000 / 9,200 | $0.30 | |");
  });

  it("sets the entries of the sessions of no work item in a section of their own headed Outside any work item, with the sentence that Owlery asked them for the repository, and counts no work item for them (#1237 A8)", async () => {
    const { c, runDir, greeting, farewell, folderless } = await started();
    const from = Math.max(greeting.createdAt, farewell.createdAt, folderless.createdAt);
    const judged = (at: number): LedgerEntry => ({ ...stage(greeting, "round", 1, at, 0.07), workItemId: NO_WORK_ITEM, branch: null, stage: { role: "orchestrator", stage: "judgment" }, chain: null });
    enter(runDir, [judged(from + 1), ...entriesOf(greeting, farewell, folderless), judged(from + 90)]);
    const answer = await c.asked({ type: "exportLedger", requestId: 1, repoId: greeting.repoId });
    if (answer.type !== "ledgerExport") throw new Error(`the daemon answered ${JSON.stringify(answer)}`);
    expect(answer.workItems).toBe(4);
    const [outside] = sectionsOf(answer.markdown) as [string];
    expect(outside.split("\n\n").slice(0, 2)).toEqual(["## Outside any work item", NOT_READ.outside]);
    expect(outside).toContain("2 sessions asked outside the chain cost $0.14 converted.");
    expect(answer.markdown.split(NOT_READ.unlisted)).toHaveLength(2);
  });

  it("refuses an id it keeps no repository under and a repository no entry of the ledger names with a sentence that says which, and sends no document (A8)", async () => {
    const { c, runDir, greeting } = await started();
    // An entry of another folder, which names no repository the daemon keeps.
    enter(runDir, [{ ...stage(greeting, "round", 1, 10, 0.28), repo: "/elsewhere/project" }]);
    expect(await c.asked({ type: "exportLedger", requestId: 1, repoId: greeting.repoId })).toEqual({ type: "error", requestId: 1, message: "The ledger holds no stage of this repository yet, so there is nothing to copy." });
    expect(await c.asked({ type: "exportLedger", requestId: 2, repoId: 42 })).toEqual({ type: "error", requestId: 2, message: "Owlery keeps no repository under the id 42, so it has no ledger to copy." });
    expect(c.messages.some((message) => message.type === "ledgerExport")).toBe(false);
  });

  it("sends the document to the client that asked and to no other, and leaves the run folder's files, the repository's files and its git state as they were (A11)", async () => {
    const { c, d, url, runDir, made, greeting, farewell, folderless } = await started();
    enter(runDir, entriesOf(greeting, farewell, folderless));
    const other = await client({ url, d }, cleanups);
    await other.message("ready");
    const folders = [runDir, made.repo, greeting.worktree, farewell.worktree, folderless.worktree];
    const state = (): string[] => [
      ...folders.flatMap((folder) =>
        readdirSync(folder, { recursive: true, encoding: "utf8" })
          .filter((path) => !path.split("/").includes(".git"))
          .sort()
          .map((path) => {
            const file = join(folder, path);
            return statSync(file).isFile() ? `${file} ${readFileSync(file, "utf8")}` : file;
          }),
      ),
      git(made.repo, "for-each-ref", "--format=%(refname) %(objectname)"),
      ...[made.repo, greeting.worktree, farewell.worktree, folderless.worktree].map((folder) => git(folder, "status", "--porcelain=v1", "--ignored")),
    ];
    const before = state();
    expect((await c.asked({ type: "exportLedger", requestId: 1, repoId: greeting.repoId })).type).toBe("ledgerExport");
    expect(state()).toEqual(before);
    // An answer the daemon sent this client too would have reached it before the answer to its own later request.
    await other.asked({ type: "readLedger", requestId: 2, workItemId: greeting.id });
    expect(other.messages.some((message) => message.type === "ledgerExport")).toBe(false);
  });

  it("answers two exports asked at once each with its own document, each of one reading of the ledger's file, while a stage that ends after the first reading enters only the second (A14)", async () => {
    const { c, runDir, made, greeting, farewell, folderless } = await started();
    enter(runDir, entriesOf(greeting, farewell, folderless));
    const held = heldGit(cleanups, made.base, listsIn(greeting.worktree));
    movesHead(greeting.worktree);
    c.send({ type: "exportLedger", requestId: 1, repoId: greeting.repoId });
    await until(() => (held.waiting() ? true : undefined), "the first export's read of the greeting's round records");
    enter(runDir, [stage({ id: 77, repo: greeting.repo, branch: "feat/late-work" }, "round", 1, 90, 0.07)]);
    c.send({ type: "exportLedger", requestId: 2, repoId: greeting.repoId });
    held.release();
    const first = await c.message("ledgerExport", (message) => message.requestId === 1);
    const second = await c.message("ledgerExport", (message) => message.requestId === 2);
    expect([first.workItems, second.workItems]).toEqual([4, 5]);
    expect(first.markdown).not.toContain("feat/late-work");
    expect(sectionsOf(second.markdown).at(-1)?.split("\n")[0]).toBe("## `feat/late-work`");
  });
});

describe("an export under way when the daemon closes", () => {
  /**
   * Holds the git `when` names, sends an export, and closes the daemon while
   * that git is held; gives whether the close resolved before the git was let
   * go, and each call of git made from the hold on.
   */
  async function closedDuring(when: (greeting: WorkItem) => string) {
    const { c, d, runDir, made, greeting, farewell, folderless } = await started();
    enter(runDir, entriesOf(greeting, farewell, folderless));
    // Every git notes its call through a stand-in that stays on the path after the hold is let go, and the held one is noted once it runs.
    const watched = watchedGit(made.base);
    const held = heldGit(cleanups, made.base, when(greeting));
    movesHead(greeting.worktree);
    c.send({ type: "exportLedger", requestId: 1, repoId: greeting.repoId });
    await until(() => (held.waiting() ? true : undefined), "the export's held git");
    const from = watched.noted().length;
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: the close must not resolve while the export's git is held, and nothing else ends the hold.
    await new Promise((resolve) => setTimeout(resolve, 300));
    const before = closed;
    held.release();
    await closing;
    const calls = watched.noted().slice(from);
    // The held call runs once it is let go, so the calls hold it: a stand-in that noted nothing after the hold would pass every case below.
    expect(calls.length).toBeGreaterThan(0);
    return { before, calls, greeting, farewell };
  }

  it("waits for the read of a work item's head under way, and then starts no read of its records (A12)", async () => {
    const { before, calls } = await closedDuring((greeting) => `[ "$1" = rev-parse ] && case "$*" in *"refs/heads/${branchOf(greeting)}"*) true ;; *) false ;; esac`);
    expect(before).toBe(false);
    // The first read of a work item's records at a head lists all the head holds of them, and names no directory (`commit-files.ts`).
    expect(calls.filter((call) => call.includes(GREETING) || call.startsWith("ls-tree -r -t"))).toEqual([]);
  });

  it("waits for the read of a work item's records under way, and then starts no read of a further work item (A12)", async () => {
    const { before, calls, farewell } = await closedDuring((greeting) => listsIn(greeting.worktree));
    expect(before).toBe(false);
    expect(calls.filter((call) => call.includes(FAREWELL) || call.includes(`refs/heads/${branchOf(farewell)}`))).toEqual([]);
  });

  it("sends no answer once the daemon closed during the export (A12)", async () => {
    const built = await three.copy(cleanups);
    const [greeting] = built.workItems as [(typeof built.workItems)[number]];
    const item = { ...greeting, pinned: false, muted: false, groupId: null, archivedAt: null, setup: null, chain: null, pullRequest: null, accountId: null, worktreeSize: null, route: null, routeChange: null, request: null, ports: null };
    const repository: StoredRepository = { id: 1, folder: built.made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems: [item], accountId: null, personMerges: null };
    const entries = [stage({ id: greeting.id, repo: built.made.repo, branch: greeting.branch }, "round", 1, 10, 0.28)];
    let closed = false;
    const sent: ServerMessage[] = [];
    const subject = new LedgerExportSubject({ store: { repository: () => repository }, ledger: { settled: () => undefined, readRepository: () => ({ entries, unread: 0 }) }, isClosed: () => closed, send: (_socket, message) => sent.push(message) });
    const held = heldGit(cleanups, built.base, listsIn(greeting.worktree));
    subject.exportLedger({} as WebSocket, { type: "exportLedger", requestId: 1, repoId: 1 });
    await until(() => (held.waiting() ? true : undefined), "the export's read of the greeting's round records");
    closed = true;
    held.release();
    await subject.close();
    expect(sent).toEqual([]);
  });
});
