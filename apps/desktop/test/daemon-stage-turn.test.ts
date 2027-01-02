// layer: daemon
// The turn of a base a delegated work item takes at the end of its pull
// request stage (`src/daemon/daemon-bring-up.ts#BringUpSubject.onStage`,
// #1081's H2): a work item whose merge Owlery owes takes the turn of its
// pull request's base once its stage left the pull request open, and holds it
// while its checks run, so the daemon brings no other work item of that base
// up beside it, and takes it as well once Owlery sent marks of steps taken to
// the open pull request (#2097); the turn is freed as a work item brought up frees it, and kept
// at one read of its pull request that GitHub does not answer (#1894). Two
// reads in a row that find no check or get no answer, and checks that do not
// end, pass the holder over, and its pull request says so (#1903). The
// stage itself waits for no turn: each pull request opens as before. On a
// world of two delegated work items of one base, a remote's branch that moved
// so neither branch holds its tip, and the stand-in `turnGh`, which opens a
// pull request at `gh pr create` and gives its checks running, passed or
// failed, or lists none. Every daemon runs on the fake adapter, so no case reaches GitHub
// and none starts an agent or a pane. Whether a work item takes the turn,
// from values, stands in `base-bring-up.test.ts`, and what the bring-up keeps
// of a holder's reads in `base-turn-reads.test.ts`.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { behindSays, conflictSays, passedOverSays } from "../src/daemon/base-bring-up";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withStep } from "../src/daemon/decision-record-text";
import { INSPECTION_FILE } from "../src/daemon/inspection-records";
import { CHAIN_WAIT_SAYS } from "../src/daemon/merge-waits";
import type { PullRequest } from "../src/shared/protocol-github";
import { BASE, TIP, baseMoved, broughtCleared, routingOf, turnGh, urlOf } from "./bring-up-world";
import { client, standing } from "./chain-run";
import { type Cleanups, NOW, head } from "./chain-work-item";
import { git } from "./repositories";
import { signsThrough } from "./signing-program";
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
  /** Whether the taking work item's record holds a step left for the person, in the commit its verdict names. */
  takingStep?: boolean;
  /** Whether the taking work item's checks run at GitHub from the start; the waiting one's do. */
  takingPending?: boolean;
  /** Whether the world is the one whose waiting work item is made first and whose taking one's routing keeps the merge with the person; otherwise the taking one is made first and every routing gives Owlery the merge. */
  kept?: boolean;
  /** `daemon.ts#DaemonOptions.checksLimitMs` of each daemon of the copy, six hours where none is given. */
  checksLimitMs?: number;
  /** `daemon.ts#DaemonOptions.commitPollMs` of each daemon of the copy, its own where none is given. */
  commitPollMs?: number;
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
  const { takingStep = false, takingOpen = false, waitingOpen = true, takingPending = true, kept = false, checksLimitMs, commitPollMs } = given;
  const stood = await standing(cleanups, kept ? KEPT : TWO, { world: kept ? keptWork : twoWork, gateCommand: "false" });
  await stood.d.close();
  type Made = (typeof stood.workItems)[number] & { branch: string };
  const [first, second] = stood.workItems as [Made, Made];
  const [a, c] = kept ? [second, first] : [first, second];
  if (takingStep) {
    const record = join(a.worktree, dirname(routingOf(a.worktree)), RECORD_FILE);
    writeFileSync(record, withStep(existsSync(record) ? readFileSync(record, "utf8") : "", { does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter" }));
    git(a.worktree, "add", "--", record);
    git(a.worktree, "commit", "--quiet", "-m", "docs: record a step");
    const verdict = join(dirname(record), INSPECTION_FILE);
    writeFileSync(verdict, readFileSync(verdict, "utf8").replace(/^target: [0-9a-f]+/mu, `target: ${head(a.worktree)}`));
    git(a.worktree, "commit", "--quiet", "-m", "docs: record the verdict", "--", verdict);
  }
  const gh = turnGh(cleanups, stood.made.base);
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
  const begin = () => stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000, listsWaitMs: 60_000, checksLimitMs, commitPollMs });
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
  /** Has the watch read every pull request it follows once more, and waits until those reads have ended. */
  const readOnce = async (of = cl): Promise<void> => {
    expect((await of.asked({ type: "readLists", requestId: (asks += 1) })).type).toBe("done");
  };
  /** Takes a mark of the stand-in away. */
  const unset = (name: string): void => rmSync(join(folder, name));
  return { ...stood, daemon, begin, c: cl, gh, folder, a, w: c, at, moved, passes, merged, callsOf, readAll, readOnce, unset };
}

/** The hold of a pull request for which GitHub lists no check. */
const NO_CHECK = "GitHub lists no check inspection that concluded SUCCESS on the pull request's head, so Owlery does not merge it until one does.";

/** The holds of the taking and the waiting work item, as the client given holds them. */
const holds = (s: Awaited<ReturnType<typeof started>>, of = s.c): (string | null | undefined)[] => [s.a, s.w].map(({ id }) => of.workItem(id)?.pullRequest?.held);

/** The hold of the taking work item's pull request, as the store holds it. */
const storedHold = (s: Awaited<ReturnType<typeof started>>): string | null | undefined => (JSON.parse(readFileSync(join(s.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; pullRequest: PullRequest | null }[] }[] }).repositories[0]!.workItems.find(({ id }) => id === s.a.id)?.pullRequest?.held;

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
    expect(s.callsOf(s.a).filter((call) => call.startsWith("pr ") && call !== "pr view")).toEqual(["pr list", "pr list", "pr create"]);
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

  it("is taken as well once Owlery sent the mark of a step taken to the open pull request, whose checks run anew (#2097)", async () => {
    const s = await started({ takingOpen: true, takingStep: true });
    expect(await s.c.asked({ type: "markStepTaken", requestId: 1, workItemId: s.a.id, stepId: 1 })).toMatchObject({ type: "done" });
    await s.c.until(() => {
      const at = s.c.workItem(s.a.id)?.pullRequest?.head;
      return at !== undefined && at !== s.at.a && at === head(s.a.worktree) ? true : undefined;
    });
    expect(git(s.remote, "rev-parse", `refs/heads/${s.a.branch}`).trim()).toBe(head(s.a.worktree));
    s.passes(s.w);
    s.readAll();
    // The other's read either brings it up or holds it behind the work item that took the turn.
    expect(await s.c.until(() => s.merged(s.w) ?? (s.c.workItem(s.w.id)?.pullRequest?.held === BEHIND ? BEHIND : undefined))).toBe(BEHIND);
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

  it("is kept at a read of the holder's pull request that GitHub does not answer, and at another after a read it answered with checks that run, so the other work item waits behind it (#1894 S5, #1903 S7)", async () => {
    const s = await started();
    await staged(s);
    s.passes(s.w);
    const fails = `view-fails-${String(s.a.id)}`;
    for (const answered of [false, true, false]) {
      if (answered) s.unset(fails);
      else s.gh.set(fails);
      await s.readOnce();
      expect([s.c.workItem(s.a.id)?.pullRequest?.failure === null, holds(s)[1], s.c.workItem(s.w.id)?.chain ?? null]).toEqual([answered, BEHIND, null]);
    }
  });

  it("is kept while GitHub answers for neither work item, since no other's answered read tells the holder's failure from the network's (#1903 S7)", async () => {
    const s = await started();
    await staged(s);
    s.passes(s.w);
    for (const { id } of [s.a, s.w]) s.gh.set(`view-fails-${String(id)}`);
    for (let read = 0; read < 3; read += 1) await s.readOnce();
    s.unset(`view-fails-${String(s.w.id)}`);
    await s.readOnce();
    expect([holds(s)[1], s.c.workItem(s.w.id)?.chain ?? null, holds(s)[0]?.includes("no longer holds that turn") ?? false]).toEqual([BEHIND, null, false]);
  });

  it("goes on at the second read in a row that finds no check listed for the holder, whose pull request says so once after its hold; once the holder's checks passed the sentence is gone, and it waits behind the other and is brought up after that one merged (#1903 S4, S10, S11)", async () => {
    const s = await started();
    await staged(s);
    s.passes(s.w);
    s.gh.set(`none-${String(s.a.id)}`);
    await s.readOnce();
    expect(holds(s)).toEqual([NO_CHECK, BEHIND]);
    const passedOver = `${NO_CHECK} ${passedOverSays(BASE, "none")}`;
    await s.readOnce();
    s.gh.set(`pending-${String(s.w.id)}`);
    expect(holds(s)[0]).toBe(passedOver);
    // The other's read of that turn finds the turn free.
    await s.c.chain(s.w.id, "rested");
    expect(s.merged(s.w)).toEqual([s.at.c, s.moved]);
    await s.readOnce();
    expect(holds(s)[0]).toBe(passedOver);
    s.unset(`none-${String(s.a.id)}`);
    s.passes(s.a);
    await s.readOnce();
    expect([holds(s)[0], head(s.a.worktree)]).toEqual([`${TIP} ${behindSays(BASE, TWO[1]!)}`, s.at.a]);
    s.passes(s.w);
    s.readAll();
    await s.c.until(() => (s.c.workItem(s.w.id)?.pullRequest?.state === "merged" ? true : undefined));
    s.readAll();
    await s.c.until(() => s.merged(s.a));
    expect(s.merged(s.a)?.[0]).toBe(s.at.a);
  });

  it("is kept while a workflow run of the holder's head that listed no check has not ended (#1903 S5)", async () => {
    const s = await started();
    await staged(s);
    s.passes(s.w);
    s.gh.set(`none-${String(s.a.id)}`);
    s.gh.set(`running-${String(s.a.id)}`);
    for (let read = 0; read < 3; read += 1) await s.readOnce();
    expect(holds(s)).toEqual([NO_CHECK, BEHIND]);
    // The stand-in answers for any commit, so the call is read for the head it names.
    expect(s.callsOf(s.a)).toContain(`api repos/{owner}/{repo}/actions/runs?head_sha=${s.at.a}&per_page=100`);
  });

  it("goes on at the second read in a row that GitHub does not answer for the holder while it answers for the other, whose chain merges the base, and the holder's pull request says so after the hold of its last answered read (#1903 S6, S10)", async () => {
    const s = await started();
    await staged(s);
    s.passes(s.w);
    await s.readOnce();
    const [held] = holds(s);
    s.gh.set(`view-fails-${String(s.a.id)}`);
    await s.readOnce();
    expect(holds(s)).toEqual([held, BEHIND]);
    for (let read = 0; read < 2; read += 1) {
      await s.readOnce();
      expect(holds(s)[0]).toBe(`${held ?? ""} ${passedOverSays(BASE, "unanswered")}`);
    }
    await s.c.until(() => s.merged(s.w));
    expect(s.merged(s.w)).toEqual([s.at.c, s.moved]);
  });

  it("goes on at a read that finds the holder's check running as long after the first that did as the limit says, and the holder's pull request says so (#1903 S8, S10)", async () => {
    const s = await started({ checksLimitMs: 1 });
    await staged(s);
    s.passes(s.w);
    await s.readOnce();
    const [held, waits] = holds(s);
    expect([held?.startsWith("A check on the pull request's head still runs"), waits]).toEqual([true, BEHIND]);
    await s.readOnce();
    expect(holds(s)[0]).toBe(`${held ?? ""} ${passedOverSays(BASE, "running")}`);
    await s.c.until(() => s.merged(s.w));
    expect(s.merged(s.w)).toEqual([s.at.c, s.moved]);
  });

  it("is said lost no more once a read gives it back to the holder it passed over, before the holder's chain has merged the base (#1903 S11)", async () => {
    const s = await started({ checksLimitMs: 1, commitPollMs: 60_000 });
    await staged(s);
    await s.readOnce();
    const [held] = holds(s);
    await s.readOnce();
    expect(holds(s)[0]).toBe(`${held ?? ""} ${passedOverSays(BASE, "running")}`);
    // The program that signs commits holds the chain in its merge of the base, and another client's hello has the pull requests read, whose answer this one is not sent. No timed read of the commits sends the lists either, so what this one reads there came of the take.
    const go = join(s.folder, "go");
    cleanups.push(() => writeFileSync(go, ""));
    signsThrough(s.made.repo, `while [ ! -e "${go}" ]; do sleep 0.05; done`);
    s.passes(s.a);
    await (await client(s.daemon, cleanups)).message("ready");
    // The lists say that the merge waits for the chain while it runs, so the hold the read left is the store's.
    await s.c.until(() => (s.c.workItem(s.a.id)?.chain?.state === "running" && holds(s)[0] === CHAIN_WAIT_SAYS ? true : undefined));
    expect(storedHold(s)).toBe(held);
    expect(head(s.a.worktree)).toBe(s.at.a);
    writeFileSync(go, "");
    await s.c.chain(s.a.id, "rested");
    expect(s.merged(s.a)).toEqual([s.at.a, s.moved]);
  });

  it("stays the holder's at a read with no check that hands it the merge of the base, though the read before gave nothing either, and its reads count from none again after the merged head is pushed (#1903 S1, H1)", async () => {
    const s = await started();
    await staged(s);
    s.passes(s.w);
    s.gh.set(`none-${String(s.a.id)}`);
    await s.readOnce();
    expect(holds(s)).toEqual([NO_CHECK, BEHIND]);
    s.gh.set(`conflicting-${String(s.a.id)}`);
    await s.readOnce();
    await s.c.until(() => s.merged(s.a));
    await s.c.chain(s.a.id, "rested");
    // GitHub still calls the merged head conflicting, so each read below goes on to the base's tip, which that head holds, and is held on the missing check there.
    expect([s.merged(s.a), holds(s)[1]]).toEqual([[s.at.a, s.moved], BEHIND]);
    await s.readOnce();
    expect([holds(s), head(s.w.worktree)]).toEqual([[NO_CHECK, BEHIND], s.at.c]);
    await s.readOnce();
    expect(holds(s)[0]).toBe(`${NO_CHECK} ${passedOverSays(BASE, "none")}`);
  });

  it("is freed with no sentence that says so, at a read with no check whose merge of the base git cannot make and the chain hands to nobody, though the read before gave nothing either (#1903 H1)", async () => {
    const s = await started();
    await staged(s);
    s.passes(s.w);
    s.gh.set(`none-${String(s.a.id)}`);
    await s.readOnce();
    expect(holds(s)).toEqual([NO_CHECK, BEHIND]);
    baseMoved(s.made, s.remote, { "feature.txt": "Another greeting\n" });
    s.gh.set(`conflicting-${String(s.a.id)}`);
    await s.readOnce();
    const [held] = holds(s);
    expect([held?.startsWith(conflictSays(BASE, ["feature.txt"])), held?.includes("no longer holds that turn"), head(s.a.worktree)]).toEqual([true, false, s.at.a]);
  });

  it("starts no count from the reads of the daemon before: after a restart no work item holds the turn, so the first read of the one that had one empty read passes nothing over, and the other is brought up (#1903 S12)", async () => {
    const s = await started();
    await staged(s);
    s.passes(s.w);
    s.gh.set(`none-${String(s.a.id)}`);
    await s.readOnce();
    expect(holds(s)).toEqual([NO_CHECK, BEHIND]);
    await s.daemon.d.close();
    const again = await client(await s.begin(), cleanups);
    await again.message("ready");
    await s.readOnce(again);
    await s.readOnce(again);
    await again.until(() => s.merged(s.w));
    expect([holds(s, again)[0], s.merged(s.w)]).toEqual([NO_CHECK, [s.at.c, s.moved]]);
  });

  it("leaves no sentence of the daemon before on the pull request it passed over, at the first read of a daemon that starts again, one GitHub does not answer among them (#1903 S12)", async () => {
    const s = await started();
    await staged(s);
    s.passes(s.w);
    s.gh.set(`none-${String(s.a.id)}`);
    await s.readOnce();
    await s.readOnce();
    expect(holds(s)[0]).toBe(`${NO_CHECK} ${passedOverSays(BASE, "none")}`);
    await s.c.chain(s.w.id, "rested");
    await s.daemon.d.close();
    s.gh.set(`view-fails-${String(s.a.id)}`);
    const again = await client(await s.begin(), cleanups);
    await again.message("ready");
    await s.readOnce(again);
    expect([holds(s, again)[0], again.workItem(s.a.id)?.pullRequest?.failure === null]).toEqual([NO_CHECK, false]);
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
