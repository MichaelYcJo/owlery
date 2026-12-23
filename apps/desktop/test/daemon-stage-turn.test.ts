// layer: daemon
// The turn of a base a delegated work item takes at the end of its pull
// request stage (`src/daemon/daemon-bring-up.ts#BringUpSubject.onStage`,
// #1081's H2): a work item whose merge Owlery owes takes the turn of its
// pull request's base once its stage left the pull request open, and holds it
// while its checks run, so the daemon brings no other work item of that base
// up beside it; the turn is freed as a work item brought up frees it, and kept
// at a read of its pull request that GitHub does not answer (#1894). The
// stage itself waits for no turn: each pull request opens as before. On a
// world of two delegated work items of one base, a remote's branch that moved
// so neither branch holds its tip, and the stand-in `turnGh`, which opens a
// pull request at `gh pr create` and gives its checks running, passed or
// failed. Every daemon runs on the fake adapter, so no case reaches GitHub
// and none starts an agent or a pane. Whether a work item takes the turn,
// from values, stands in `base-bring-up.test.ts`.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { behindSays } from "../src/daemon/base-bring-up";
import type { PullRequest } from "../src/shared/protocol-github";
import { BASE, TIP, baseMoved, broughtCleared, turnGh, urlOf } from "./bring-up-world";
import { client, standing } from "./chain-run";
import { type Cleanups, NOW, head } from "./chain-work-item";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The titles of the world: the work item that takes the turn at its stage, made first, and the one that waits. */
const TWO = ["Taking work", "Waiting work"];
const twoWork = world(() => broughtCleared(TWO));
/** The titles of a world whose work item that waits is made first, and whose work item that takes the turn at its stage keeps the merge with the person in its routing. */
const KEPT = ["Waiting work", "Taking work"];
const keptWork = world(() => broughtCleared(KEPT, [], [1]));

/** The hold of the waiting work item while the taking one holds the turn: the tip's sentence for a head that lacks one commit, and the one that names the taking work item. */
const BEHIND = `${TIP} ${behindSays(BASE, TWO[0]!)}`;

/** Which of the world's two work items store an open pull request at the daemon's start, and whose checks run there. */
interface Given {
  /** Whether the taking work item stores an open pull request at its branch's head, pushed there, as after a stage; otherwise it stores none, and GitHub opens its pull request at the next `gh pr create`. */
  takingOpen?: boolean;
  /** Whether the waiting work item stores an open pull request at its branch's head, pushed there; otherwise it stores none, and GitHub opens its pull request at the next `gh pr create`. */
  waitingOpen?: boolean;
  /** Whether the taking work item's checks run at GitHub from the start; the waiting one's do. */
  takingPending?: boolean;
  /** Whether the world is the one whose waiting work item is made first and whose taking one's routing keeps the merge with the person; otherwise the taking one is made first and every routing gives Owlery the merge. */
  kept?: boolean;
}

/**
 * The world's two work items on a copy, as `given` states them: each work
 * item's pull request, open or opened, is numbered by its id and goes into
 * `release/x`; the remote's `release/x` moved by a commit no gate's input
 * holds, which the clone has not fetched; and a daemon started on them with
 * the stand-in `turnGh`, whose broad gate fails at any run, whose watch reads
 * each pull request at its start and again only after a minute, or at a
 * `readLists`; and a client of it. The store gives each work item the merge
 * by the person's choice in the window, whatever its routing says.
 */
async function started(given: Given = {}) {
  const { takingOpen = false, waitingOpen = true, takingPending = true, kept = false } = given;
  const stood = await standing(cleanups, kept ? KEPT : TWO, { world: kept ? keptWork : twoWork, gateCommand: "false" });
  await stood.d.close();
  type Made = (typeof stood.workItems)[number] & { branch: string };
  const [first, second] = stood.workItems as [Made, Made];
  const [a, c] = kept ? [second, first] : [first, second];
  const gh = turnGh(stood.made.base);
  const folder = join(stood.made.base, "turn-gh");
  const file = join(stood.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: ({ id: number; worktree: string; pullRequest: PullRequest | null } & Record<string, unknown>)[] }[] };
  for (const item of store.repositories[0]!.workItems) {
    item.route = { route: "inspection", destination: "merge", answeredAt: NOW };
    const open = item.id === a.id ? takingOpen : waitingOpen;
    if (!open) {
      writeFileSync(join(folder, `opens-${basename(item.worktree)}`), String(item.id));
      continue;
    }
    const at = head(item.worktree);
    git(item.worktree, "push", "--quiet", "origin", "HEAD");
    writeFileSync(join(folder, `pr-${basename(item.worktree)}`), String(item.id));
    item.pullRequest = { number: item.id, url: urlOf(item.id), state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
  }
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  gh.set(`pending-${String(c.id)}`);
  if (takingPending) gh.set(`pending-${String(a.id)}`);
  const at = { a: head(a.worktree), c: head(c.worktree) };
  const moved = baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
  const begin = () => stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 });
  const daemon = await begin();
  const cl = await client(daemon, cleanups);
  await cl.message("ready");
  /** Ends the checks' run of the work item given at GitHub, so they read passed. */
  const passes = (item: { id: number }): void => rmSync(join(folder, `pending-${String(item.id)}`), { force: true });
  /** The parents of the commit the worktree of the work item given stands at, where it is a merge, and undefined otherwise, to wait on. */
  const merged = (item: { worktree: string }): string[] | undefined => {
    const parents = git(item.worktree, "log", "-1", "--format=%P", "HEAD").trim().split(" ");
    return parents.length === 2 ? parents : undefined;
  };
  /** The kinds of the calls of `gh` the work item given made, each as its first two words, in their order. */
  const callsOf = (item: { worktree: string }): string[] => gh.calls().filter((call) => call.startsWith(`${basename(item.worktree)} `)).map((call) => call.split(" ").slice(1, 3).join(" "));
  let asks = 100;
  /** Has the watch read every pull request it follows again. */
  const readAll = (): void => cl.send({ type: "readLists", requestId: (asks += 1) });
  return { ...stood, daemon, begin, c: cl, gh, folder, a, w: c, at, moved, passes, merged, callsOf, readAll };
}

/** Runs the taking work item's chain from its cleared head, the pull request stage alone, and gives the chain once it rests. */
async function staged(s: Awaited<ReturnType<typeof started>>) {
  expect(await s.c.startChain(s.a.id)).toBe("done");
  return s.c.chain(s.a.id, "rested");
}

describe("the turn a delegated work item takes at the end of its pull request stage", () => {
  it("is taken once the stage opened the pull request as before, holds back the bring-up of the other work item of the base while its checks run, with the sentence that names it, and is freed once its pull request merged, when the other's chain merges the base (A1, A2, A3)", async () => {
    const s = await started();
    const rested = await staged(s);
    expect(rested.stages.map(({ kind, state }) => `${kind} ${state}`).at(-1)).toBe("pull-request finished");
    expect(s.callsOf(s.a).filter((call) => call.startsWith("pr ") && call !== "pr view")).toEqual(["pr list", "pr create"]);
    expect([s.c.workItem(s.a.id)?.pullRequest?.state, git(s.remote, "rev-parse", `refs/heads/${s.a.branch}`).trim()]).toEqual(["open", s.at.a]);
    s.passes(s.w);
    s.readAll();
    await s.c.until(() => (s.c.workItem(s.w.id)?.pullRequest?.held === BEHIND ? true : undefined));
    expect([head(s.w.worktree), s.c.workItem(s.w.id)?.chain ?? null]).toEqual([s.at.c, null]);
    s.gh.set(`merged-${String(s.a.id)}`);
    s.readAll();
    await s.c.until(() => (s.c.workItem(s.a.id)?.pullRequest?.state === "merged" ? true : undefined));
    // The other's read in the same turn may have come before the holder's.
    s.readAll();
    await s.c.until(() => s.merged(s.w));
    expect(s.merged(s.w)).toEqual([s.at.c, s.moved]);
  });

  it("is freed at the read that finds a check of the holder's head failed, and the other's chain merges the base at that read or the next (A4)", async () => {
    const s = await started();
    await staged(s);
    s.passes(s.w);
    s.readAll();
    await s.c.until(() => (s.c.workItem(s.w.id)?.pullRequest?.held === BEHIND ? true : undefined));
    s.passes(s.a);
    s.gh.set(`failing-${String(s.a.id)}`);
    s.readAll();
    await s.c.until(() => (s.c.workItem(s.a.id)?.pullRequest?.checks === "failed" ? true : undefined));
    s.readAll();
    await s.c.until(() => s.merged(s.w));
    expect([s.merged(s.w), s.c.workItem(s.a.id)?.pullRequest?.state]).toEqual([[s.at.c, s.moved], "open"]);
  });

  it("is taken by no second work item whose stage opens its pull request while the first holds the turn, so the first is brought up once its checks passed (A5)", async () => {
    const s = await started({ waitingOpen: false });
    await staged(s);
    expect(await s.c.startChain(s.w.id)).toBe("done");
    await s.c.chain(s.w.id, "rested");
    expect([s.c.workItem(s.w.id)?.pullRequest?.state, s.callsOf(s.w).filter((call) => call === "pr create")]).toEqual(["open", ["pr create"]]);
    s.passes(s.a);
    s.readAll();
    await s.c.until(() => s.merged(s.a));
    expect([s.merged(s.a), head(s.w.worktree)]).toEqual([[s.at.a, s.moved], s.at.c]);
  });

  it("is taken at the stage a press of \"Retry pull request\" runs after the stage failed (A8)", async () => {
    const s = await started();
    // GitHub refuses the first create.
    const opens = join(s.folder, `opens-${basename(s.a.worktree)}`);
    rmSync(opens);
    expect(await s.c.startChain(s.a.id)).toBe("done");
    const stopped = await s.c.chain(s.a.id, "stopped");
    expect(stopped.stages.map(({ kind, state }) => `${kind} ${state}`).at(-1)).toBe("pull-request failed");
    writeFileSync(opens, String(s.a.id));
    expect((await s.c.asked({ type: "startPullRequestStage", requestId: 7, workItemId: s.a.id })).type).toBe("done");
    await s.c.chain(s.a.id, "rested");
    s.passes(s.w);
    s.readAll();
    await s.c.until(() => (s.c.workItem(s.w.id)?.pullRequest?.held === BEHIND ? true : undefined));
    expect(head(s.w.worktree)).toBe(s.at.c);
  });

  it("is taken by no pull request a press of \"Open pull request\" opened, so the other work item is brought up beside it (A8)", async () => {
    const s = await started();
    expect(await s.c.asked({ type: "openPullRequest", requestId: 7, workItemId: s.a.id })).toMatchObject({ type: "pullRequestOpened", number: s.a.id, opened: true });
    expect(s.c.workItem(s.a.id)?.pullRequest?.state).toBe("open");
    s.passes(s.w);
    s.readAll();
    await s.c.until(() => s.merged(s.w));
    expect(s.merged(s.w)).toEqual([s.at.c, s.moved]);
  });

  it("is held by no daemon that starts again, so the other work item is brought up beside the open pull request at the new daemon's first read (A9)", async () => {
    const s = await started();
    await staged(s);
    s.passes(s.w);
    s.readAll();
    await s.c.until(() => (s.c.workItem(s.w.id)?.pullRequest?.held === BEHIND ? true : undefined));
    await s.daemon.d.close();
    const again = await client(await s.begin(), cleanups);
    await again.message("ready");
    await again.until(() => s.merged(s.w));
    expect([s.merged(s.w), again.workItem(s.a.id)?.pullRequest?.state]).toEqual([[s.at.c, s.moved], "open"]);
  });

  it("stays one turn held by a work item brought up, whose own stage pushes its merged head to its open pull request, so the other waits while the holder's checks run (A7, A10)", async () => {
    const s = await started({ takingOpen: true, takingPending: false });
    await s.c.chain(s.a.id, "rested");
    const brought = head(s.a.worktree);
    expect([s.merged(s.a), git(s.remote, "rev-parse", `refs/heads/${s.a.branch}`).trim(), s.callsOf(s.a).includes("pr create")]).toEqual([[s.at.a, s.moved], brought, false]);
    s.gh.set(`pending-${String(s.a.id)}`);
    s.passes(s.w);
    s.readAll();
    await s.c.until(() => (s.c.workItem(s.w.id)?.pullRequest?.held === BEHIND ? true : undefined));
    expect(head(s.w.worktree)).toBe(s.at.c);
  });

  it("is kept at a read of the holder's pull request that GitHub does not answer, so the other work item waits behind it at its own next read (#1894 S5)", async () => {
    const s = await started();
    await staged(s);
    s.passes(s.w);
    s.readAll();
    await s.c.until(() => (s.c.workItem(s.w.id)?.pullRequest?.held === BEHIND ? true : undefined));
    s.gh.set(`view-fails-${String(s.a.id)}`);
    s.readAll();
    await s.c.until(() => s.c.workItem(s.a.id)?.pullRequest?.failure ?? undefined);
    // The watch's turns run one after another, and in each the waiting work item's read takes the base after the holder's, so once GitHub is asked a second time for the waiting work item's pull request, a read of it after the holder's failed read has ended.
    const views = (): number => s.callsOf(s.w).filter((call) => call === "pr view").length;
    for (let turn = 0; turn < 2; turn += 1) {
      const before = views();
      s.readAll();
      // A waiting work item brought up is read no more while its chain runs, so its merge ends the wait too.
      await s.c.until(() => s.merged(s.w) ?? (views() > before ? true : undefined));
    }
    expect([head(s.w.worktree), s.c.workItem(s.w.id)?.chain ?? null, s.c.workItem(s.w.id)?.pullRequest?.held]).toEqual([s.at.c, null, BEHIND]);
  });

  it("is taken by no work item whose routing keeps the merge with the person, though the person's choice in the window gives it to Owlery, so the other is brought up at a read of the watch that reads none of the holder's routing (#1081 H2, A14)", async () => {
    const s = await started({ kept: true });
    await staged(s);
    expect([s.c.workItem(s.a.id)?.pullRequest?.state, s.callsOf(s.a).filter((call) => call === "pr create")]).toEqual(["open", ["pr create"]]);
    // GitHub answers no read of the work item's pull request, so no read of the watch reaches its routing, which would free a turn it held.
    s.gh.set(`view-fails-${String(s.a.id)}`);
    s.passes(s.w);
    s.readAll();
    // The other's read either brings it up or holds it behind the work item that took the turn.
    const read = await s.c.until(() => s.merged(s.w) ?? (s.c.workItem(s.w.id)?.pullRequest?.held === BEHIND ? BEHIND : undefined));
    expect(read).toEqual([s.at.c, s.moved]);
  });
});
