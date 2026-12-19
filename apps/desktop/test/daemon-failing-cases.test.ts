// layer: daemon
// The daemon's reads of the cases that fail on this machine
// (`src/daemon/daemon-failing-cases.ts`, #1587): what it sends with each
// repository at a client's hello and at a `readLists`, and a record written
// while a client stays connected, which reaches the client's lists with no
// `readLists`. Every daemon runs on the fake adapter, on a repository the
// case makes, whose clone's shared git folder holds records that the suite's
// own writer `scripts/kept-failures.mjs#keep` kept for failed gate runs in
// worktrees on branches of their own. The reader of the records stands in
// `kept-runs.test.ts`, and which cases they name in `failing-cases.test.ts`.
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { keep } from "../scripts/kept-failures.mjs";
import type { DaemonOptions } from "../src/daemon/daemon";
import type { ServerMessage } from "../src/shared/protocol";
import type { FailingCase, Repository } from "../src/shared/protocol-repository";
import { cleanups, client, daemon, watchedGit } from "./daemon-run";
import { git, temporaryRepository } from "./repositories";
import { pause } from "./waits";

type Connected = Awaited<ReturnType<typeof client>>;

const HOME = "/Users/someone";
const FILE = "apps/desktop/test/a.test.ts";
const CASE = "a group > fails";
const T = Date.UTC(2026, 11, 19, 10, 0, 0);

/** A repository the case makes, with a worktree on each branch `branches` names, beside the main checkout. */
function repositoryWith(branches: string[]) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const head = git(made.repo, "rev-parse", "HEAD").trim();
  const worktrees = Object.fromEntries(
    branches.map((branch, index) => {
      const worktree = join(made.base, `worktree-${index}`);
      git(made.repo, "worktree", "add", "--quiet", "-b", branch, worktree);
      return [branch, worktree];
    }),
  );
  return { ...made, head, worktrees };
}

/** Keeps, as the suite's launcher does, the record of a failed gate run started `at` in `worktree`, which failed the case of `FILE` with a message that names the home folder. */
function keptGate(worktree: string, at: number): void {
  const kept = keep({ folder: worktree, started: at, pid: 1, words: ["--all"] }, { gate: true, reason: "failed", unhandled: [], files: [{ file: FILE, errors: [], cases: [{ name: CASE, errors: [`ENOENT: ${HOME}/x.json\n    at read`] }] }] });
  expect(kept).toHaveProperty("path");
}

/** A daemon with the reads of the failing cases on and the home folder `HOME`, with the options the case gives. */
const reading = (options: Partial<DaemonOptions> = {}) => daemon({ failingCases: true, homeFolder: HOME, commitPollMs: 60_000, ...options });

/** Adds a repository by its folder, and waits for the answer. */
async function add(c: Connected, folder: string, requestId = 1): Promise<void> {
  c.send({ type: "addRepository", requestId, folder });
  await c.message("done", (m) => m.requestId === requestId);
}

/** The first repository of the newest lists the client got. */
const firstOf = (c: Connected): Repository | undefined => (c.messages.filter((m): m is Extract<ServerMessage, { type: "ready" | "inbox" }> => m.type === "ready" || m.type === "inbox").at(-1)?.repositories ?? [])[0] as Repository | undefined;

/** The failing cases of the client's newest lists once they satisfy `test`, and waits for them. */
const casesWhere = (c: Connected, test: (cases: FailingCase[]) => boolean): Promise<FailingCase[]> =>
  c.until(() => {
    const cases = firstOf(c)?.failingCases;
    return cases !== undefined && test(cases) ? cases : undefined;
  });

/** The case of `FILE` as the lists carry it, with the branches given, the newest first, each at the repository's commit. */
const standing = (head: string, branches: [string, number][]): FailingCase => ({ file: FILE, name: CASE, branches: branches.map(([branch, startedAt]) => ({ branch, head, startedAt })), message: "ENOENT: ~/x.json" });

describe("the daemon's reads of the cases that fail on this machine", () => {
  it("sends a repository with no kept records no case, and at a client's hello and at a `readLists` the cases the gate runs of two branches failed, each branch with its newest run, the newest first (S2, S7, S8)", async () => {
    const made = repositoryWith(["feat/one", "feat/two", "feat/three"]);
    // The timed listings wait longer than the case, so only the hello and the `readLists` read.
    const { url } = await reading({ keptRunsPollMs: 600_000 });
    const first = await client(url);
    await first.message("ready");
    await add(first, made.repo);
    expect(await casesWhere(first, () => true)).toEqual([]);
    first.socket.close();
    keptGate(made.worktrees["feat/one"]!, T);
    keptGate(made.worktrees["feat/two"]!, T + 60_000);
    keptGate(made.worktrees["feat/one"]!, T + 120_000);
    const second = await client(url);
    await second.message("ready");
    expect(await casesWhere(second, (cases) => cases.length > 0)).toEqual([standing(made.head, [["feat/one", T + 120_000], ["feat/two", T + 60_000]])]);
    keptGate(made.worktrees["feat/three"]!, T + 180_000);
    second.send({ type: "readLists", requestId: 2 });
    await second.message("done", (m) => m.requestId === 2);
    expect(await casesWhere(second, (cases) => cases[0]?.branches.length === 3)).toEqual([standing(made.head, [["feat/three", T + 180_000], ["feat/one", T + 120_000], ["feat/two", T + 60_000]])]);
  });

  it("sends a client that stays connected the case once a gate run of a second branch keeps its record, with no `readLists` (S8)", async () => {
    const made = repositoryWith(["feat/one", "feat/two"]);
    keptGate(made.worktrees["feat/one"]!, T);
    const { url } = await reading({ keptRunsPollMs: 50 });
    const c = await client(url);
    await c.message("ready");
    await add(c, made.repo);
    expect(await casesWhere(c, () => true)).toEqual([]);
    keptGate(made.worktrees["feat/two"]!, T + 60_000);
    expect(await casesWhere(c, (cases) => cases.length > 0)).toEqual([standing(made.head, [["feat/two", T + 60_000], ["feat/one", T]])]);
    expect(c.messages.some((m) => m.type === "done" && m.requestId !== 1)).toBe(false);
  });

  it("lists the kept folders on the timer only while a client is connected, so with none connected it reads nothing, and a timed listing asks git nothing (S8)", async () => {
    const made = repositoryWith([]);
    const watched = watchedGit(made.base);
    const asked = () => watched.noted().filter((line) => line.includes("--git-common-dir")).length;
    // An interval no other timer of the daemon takes, so the spy counts the listings' timer alone.
    const every = 47;
    const arranged = vi.spyOn(globalThis, "setTimeout");
    cleanups.push(() => arranged.mockRestore());
    const listings = () => arranged.mock.calls.filter(([, ms]) => ms === every).length;
    const { url } = await reading({ keptRunsPollMs: every });
    const c = await client(url);
    await c.message("ready");
    await add(c, made.repo);
    await casesWhere(c, () => true);
    const askedAtAdding = asked();
    // A wait that measures time on purpose: the listings run on the timer while the client is connected.
    await pause(every * 10, "the timer lists while a client is connected");
    expect([askedAtAdding > 0, listings() > 2, asked()]).toEqual([true, true, askedAtAdding]);
    c.socket.close();
    await c.until(() => c.closed());
    const atClose = listings();
    // A wait that measures time on purpose: a timer that ran on with no client would be arranged again within ten intervals.
    await pause(every * 10, "no timer lists while no client is connected");
    expect(listings() - atClose).toBeLessThanOrEqual(1);
  });

  it("reads no record in a daemon whose options do not turn the reads on, at an adding, a hello, a `readLists` or on the timer, and sends no field of the failing cases, as a daemon of an earlier build sends none (S12)", async () => {
    const made = repositoryWith(["feat/one", "feat/two"]);
    keptGate(made.worktrees["feat/one"]!, T);
    keptGate(made.worktrees["feat/two"]!, T + 60_000);
    const { url } = await daemon({ commitPollMs: 60_000, keptRunsPollMs: 50 });
    const c = await client(url);
    await c.message("ready");
    await add(c, made.repo);
    c.send({ type: "readLists", requestId: 2 });
    await c.message("done", (m) => m.requestId === 2);
    const second = await client(url);
    await second.message("ready");
    // A wait that measures time on purpose: a read at the adding, the hello or the `readLists`, or a timer that ran, would send the field within ten intervals.
    await pause(500, "no read sends the failing cases where the daemon reads no record");
    const lists = [...c.messages, ...second.messages].filter((m): m is Extract<ServerMessage, { type: "ready" | "inbox" }> => m.type === "ready" || m.type === "inbox");
    expect(lists.flatMap((m) => m.repositories).filter((repository) => "failingCases" in repository)).toEqual([]);
    expect(lists.at(-1)?.repositories).toHaveLength(1);
  });
});
