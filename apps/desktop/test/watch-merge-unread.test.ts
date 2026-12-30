// layer: daemon
// A merge the person gave Owlery that no read could judge for an hour (S21 and
// H7 of #2016), on a daemon over a real clone whose waits between two reads
// are cut to moments: the work items whose `gh` fails are told of once each,
// by the daemon with no window connected; the hold stands over later failures
// and another daemon's start, ends at the first read that comes through, and
// is told again after another hour; a git that fails at the base's `Test
// runner` makes the same hour with git's words; a hold the person ended while
// the reads fail gives way to the hour, one on the record and one a review
// held; the hour after a merge Owlery asked for says so; and a draft, and a
// work item with no cleared inspection, wait with no such hold. The count
// itself is held by `read-failures.test.ts`, what is stored of a failed read
// by `pull-request-watch.test.ts`, and one failed read by
// `watch-merge-waits.test.ts`. The stand-in for `gh` is
// `watch-merge-cases.ts`'s, so nothing reaches GitHub.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { expect, it } from "vitest";
import { RECORD_FILE, workItemDirectory } from "../src/daemon/decision-record";
import { withDecision, withStep } from "../src/daemon/decision-record-text";
import { UNKNOWN_SAYS } from "../src/daemon/merge-end";
import { READS_FAILED } from "../src/daemon/read-failures";
import type { PullRequest } from "../src/shared/protocol-github";
import { client } from "./chain-run";
import { commitAll, write } from "./chain-work-item";
import { noticeStandIn } from "./notice-stand-in";
import { branchOf, git } from "./repositories";
import { standIn } from "./stand-ins";
import { STATE_MS, pause, until } from "./waits";
import { BASE, cleanups, failingGit, reviewsOf, watching } from "./watch-merge-cases";

const SAYS = "For an hour Owlery could not read what the merge needs";
/** What a case waits for a hand that must not come: several gatherings. */
const NO_HAND = 600;
/** The limit of a case, past the bounds of the waits the longest case takes in turn (`docs/testing.md` *Waits*), so a wait that hangs ends at its own bound and names itself: the reads of four hours of failures and three more, and at most twelve waits beside them, a start and a connection among those. */
const HOUR = { timeout: (4 * READS_FAILED + 3 + 12) * STATE_MS };

/** The daemon on the two cleared work items, whose flags the case sets in the stand-in, with a read of each every 30 ms, each of them a rest wait after the last, and a stand-in for the program that shows the daemon's notices. */
async function reading(...flags: string[]) {
  const folder = mkdtempSync(join(tmpdir(), "owlery-merge-unread-"));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  const program = noticeStandIn(folder);
  const options = { prPollMs: 30, prRestPollMs: 30, noticeGatherMs: 100, noticeApartMs: 0, notifier: program.notifier };
  const w = await watching((gh) => (gh.set("behind", "0"), flags.forEach((flag) => gh.set(flag))), {}, null, true, options);
  const stored = (id: number): PullRequest => (JSON.parse(readFileSync(w.file, "utf8")) as { repositories: { workItems: { id: number; pullRequest: PullRequest }[] }[] }).repositories[0]!.workItems.find((each) => each.id === id)!.pullRequest;
  /** Waits until `count` further reads of the first pull request were asked, each within the bound of one wait, since a read takes seconds where the machine is loaded; and asks for none further once `over` gives true. */
  const reads = async (count: number, over: () => boolean = () => false): Promise<void> => {
    const asked = (): number => w.callsIn(w.first).filter((call) => call.startsWith("pr view")).length;
    for (let read = 1; read <= count && !over(); read += 1) {
      const from = asked();
      await until(() => (asked() > from ? true : undefined), `read ${String(read)} of ${String(count)} further reads of the first pull request`);
    }
  };
  /** Waits for the hour of the work item's failed reads, through the reads that make it, and gives the pull request then stored. */
  const unread = async (id: number): Promise<PullRequest> => {
    const hour = (): PullRequest | undefined => (stored(id).personHold === "unread" ? stored(id) : undefined);
    await reads(READS_FAILED, () => hour() !== undefined);
    return until(hour, `the hour of work item ${String(id)}'s failed reads`);
  };
  const told = () => program.said().flat();
  /** Closes the window, and is over once its connection ended. */
  const leaves = async (): Promise<void> => {
    const closed = new Promise<void>((resolve) => w.c.socket.once("close", () => resolve()));
    w.c.socket.close();
    await closed;
  };
  /** Starts another daemon on what the one before stored, once that one closed. */
  const restarted = async () => {
    await w.d.close();
    return w.start({ gh: w.gh.gh, ...options });
  };
  return { ...w, stored, reads, told, leaves, restarted, unread };
}

it("tells of each work item whose reads failed for the hour once, keeps the hold over later failures and another daemon's start, takes it away at the read that comes through, and tells again after another hour (S21)", HOUR, async () => {
  const w = await reading("running-1", "running-2");
  await w.c.until(() => ([w.first, w.second].every(({ id }) => w.c.workItem(id)?.pullRequest?.held?.startsWith("A check on") === true) ? true : undefined));
  await w.leaves();
  // One cause for both, as a `gh` that is signed out.
  for (const flag of ["view-fails-1", "view-fails-2"]) w.gh.set(flag);
  const [one, two] = [await w.unread(w.first.id), await w.unread(w.second.id)];
  await until(() => (w.told().length >= 2 ? true : undefined), "both notices");
  const notices = [{ title: "First work", body: SAYS }, { title: "Second work", body: SAYS }];
  expect(w.told()).toHaveLength(2);
  expect(w.told()).toEqual(expect.arrayContaining(notices));
  // The failed read's own words stand in the pull request's `failure`, so the hold does not say them a second time.
  expect(one).toMatchObject({ heldForPerson: true, failure: "gh pr view exited with code 1: HTTP 502" });
  expect(one.held).toMatch(new RegExp(`^${SAYS}, so it does not merge the pull request\\. Owlery goes on reading, `, "u"));
  expect([one.unreadSince, two.unreadSince].map((since) => typeof since)).toEqual(["number", "number"]);

  // Another daemon finds the hold, counts from nothing and keeps it from its first failed read on.
  const again = await w.restarted();
  await w.reads(READS_FAILED + 3);
  expect(w.stored(w.first.id)).toMatchObject({ personHold: "unread", unreadSince: one.unreadSince });
  await pause(NO_HAND, "no second hand of the hold");
  expect(w.told()).toHaveLength(2);

  // A window that connects meanwhile reads the line as the person's.
  const c = await client(again.url, cleanups);
  await c.until(() => (c.workItem(w.first.id)?.state?.why === "merge" ? true : undefined));
  expect(c.workItem(w.first.id)?.state?.is).toBe("waiting");
  const closed = new Promise<void>((resolve) => c.socket.once("close", () => resolve()));
  c.socket.close();
  await closed;

  w.gh.unset("view-fails-1");
  await until(() => (w.stored(w.first.id).personHold === undefined ? true : undefined), "the hold gone at the read that came through");
  expect(w.stored(w.first.id)).toMatchObject({ failure: null, held: expect.stringMatching(/^A check on the pull request's head still runs/u) as string });
  expect(w.stored(w.first.id)).not.toHaveProperty("unreadSince");
  // The read that came through ended the count, so the next hour begins at a failure after it and not at one of the hour before.
  const from = Date.now();
  w.gh.set("view-fails-1");
  expect((await w.unread(w.first.id)).unreadSince).toBeGreaterThanOrEqual(from);
  await until(() => (w.told().length >= 3 ? true : undefined), "the notice of another hour");
  expect(w.told().slice(2)).toEqual([notices[0]]);
});

it("makes the hour of a git that fails at the base's Test runner, with git's own words, and merges once git reads it, though the key's value there does not read, which means the local run (S21)", HOUR, async () => {
  const w = await reading("running-1", "running-2");
  const { repo } = w.made;
  await until(() => (w.stored(w.first.id).held?.startsWith("A check on") === true ? true : undefined), "the first read of the merge");
  // The base gains a commit whose `config.json` holds a value of the key that Owlery cannot take.
  const base = (args: string[], input?: string): string => execFileSync("git", args, { cwd: repo, encoding: "utf8", input, env: { ...process.env, GIT_INDEX_FILE: join(w.made.base, "base-index") } }).trim();
  const config = JSON.parse(git(repo, "show", `${BASE}:agentory/config.json`)) as Record<string, unknown>;
  const blob = base(["hash-object", "-w", "--stdin"], JSON.stringify({ ...config, "Test runner": 7 }));
  base(["read-tree", BASE]);
  base(["update-index", "--cacheinfo", `100644,${blob},agentory/config.json`]);
  base(["update-ref", `refs/heads/${BASE}`, base(["commit-tree", base(["write-tree"]), "-p", BASE, "-m", "chore: a key that does not read"])]);
  const end = failingGit(w.made.base, `if [ "$*" = "cat-file --batch" ]; then given=$(cat); case "$given" in *"${BASE}^{commit}:agentory/config.json"*) fails ;; esac; printf '%s\\n' "$given" | "$real" "$@"; exit; fi`);
  w.gh.unset("running-1");
  const { held, heldForPerson, failure } = await w.unread(w.first.id);
  expect([heldForPerson, failure]).toEqual([true, null]);
  expect(held).toMatch(new RegExp(`^${SAYS}, so it does not merge the pull request\\. Owlery could not read \`Test runner\` of \`agentory/config\\.json\` at the work item's base, .+: fatal: the disk is gone\\. Owlery goes on reading, `, "u"));
  expect(w.callsIn(w.first).filter((call) => call.startsWith("pr merge"))).toEqual([]);
  end();
  await until(() => (w.stored(w.first.id).state === "merged" ? true : undefined), "the merge once git reads the base");
});

/** The records that hold the first work item's merge for the person, each with the act that ends it, sent as a window sends it, what the person is told before the hour once they did it, and the call of `gh` that fails meanwhile, for the second work item too where it is the repository's. */
type Ends = { record: string; acts: (w: Awaited<ReturnType<typeof reading>>) => void; before: string[] };
const RECORDS: [string, "read" | "step", string, Ends][] = [
  ["a heavy decision they then read", "read", "repo-fails", {
    record: withDecision("", { kind: "local", decided: "The drafts go to a file.", grounds: "The frame names no store.", heavy: "A later change moves every draft.", by: "crafter" }),
    acts: (w) => w.c.send({ type: "decisionsRead", workItemId: w.first.id, decisions: w.c.workItem(w.first.id)!.decisions.map(({ id, says, heavy }) => ({ id, says, heavy })) }),
    before: [],
  }],
  ["a step they then mark taken, whose commit a hook refuses", "step", "view-fails-1", {
    record: withStep("", { does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter" }),
    // The commit of the mark would lapse the inspection, whose line then says that.
    acts: (w) => {
      const hook = resolve(w.first.worktree, git(w.first.worktree, "rev-parse", "--git-path", "hooks/pre-commit").trim());
      mkdirSync(dirname(hook), { recursive: true });
      standIn(hook, "exit 1");
      w.c.send({ type: "markStepTaken", requestId: 1, workItemId: w.first.id, stepId: 1 });
    },
    // The lists say the refusal at once, before a read of GitHub counts the mark, so the person is told of it too.
    before: ["A commit the merge waits for was refused"],
  }],
];

it.each(RECORDS)("makes the hour of a merge the person ended the hold of, %s, while the reads fail, and tells of it once (S21)", HOUR, async (_, hold, flag, { record, acts, before }) => {
  const w = await reading("running-1", "running-2");
  await until(() => (w.stored(w.first.id).held?.startsWith("A check on") === true ? true : undefined), "the first read of the merge");
  writeFileSync(join(workItemDirectory(w.first.worktree, branchOf(w.first))!, RECORD_FILE), record);
  w.gh.unset("running-1");
  const lists = () => w.c.workItem(w.first.id)?.pullRequest?.personHold;
  await w.c.until(() => (lists() === hold ? true : undefined));
  w.gh.set(flag);
  await w.reads(2);
  expect([w.stored(w.first.id).personHold, lists()]).toEqual([hold, hold]);
  acts(w);
  await w.c.until(() => (lists() !== hold ? true : undefined));
  await w.leaves();
  expect((await w.unread(w.first.id)).held?.startsWith(`${SAYS}, so it does not merge the pull request.`)).toBe(true);
  const told = () => w.told().filter(({ title }) => title === "First work");
  await until(() => (told().some(({ body }) => body === SAYS) ? true : undefined), "the notice of the hour");
  await w.reads(3);
  expect(told()).toEqual([...before, SAYS].map((body) => ({ title: "First work", body })));
  expect(w.callsIn(w.first).filter((call) => call.startsWith("pr merge"))).toEqual([]);
  w.gh.unset(flag);
  await until(() => (w.stored(w.first.id).personHold === undefined ? true : undefined), "the hour gone at the read that came through");
});

it("follows a branch renamed while the reads fail and no window is connected, so a head brought to GitHub's ends its hold, and a commit of code after the rename leaves the hour with no hold the line waits on (S21, #1937)", HOUR, async () => {
  const w = await reading("running-1", "running-2");
  await w.c.until(() => ([w.first, w.second].every(({ id }) => w.c.workItem(id)?.pullRequest?.held?.startsWith("A check on") === true) ? true : undefined));
  // The commit of a new name is refused, so each branch stays where the case leaves it.
  const hook = resolve(w.first.worktree, git(w.first.worktree, "rev-parse", "--git-path", "hooks/pre-commit").trim());
  const code = (worktree: string): string => (write(worktree, "feature.txt", "Hello again.\n"), commitAll(worktree, "feat: greet again"), git(worktree, "rev-parse", "HEAD").trim());
  // GitHub stands at a commit the branch does not hold, as one pushed from elsewhere.
  const pushed = code(w.first.worktree);
  git(w.first.worktree, "reset", "--quiet", "--hard", "HEAD~1");
  w.gh.set("head-1", pushed);
  await until(() => (w.stored(w.first.id).personHold === "head" ? true : undefined), "the hold on the head");
  w.gh.set("view-fails-1");
  await w.reads(2);
  await w.leaves();
  mkdirSync(dirname(hook), { recursive: true });
  /** Has the next read of the work item, which fails, wait at GitHub while `act` runs, so none before that end follows the rename it makes. */
  const during = async (item: typeof w.first, act: () => void): Promise<void> => {
    for (const flag of ["view-fails", "view-held"]) w.gh.set(`${flag}-${String(item.id)}`);
    const views = (): number => w.callsIn(item).filter((call) => call.startsWith("pr view")).length;
    const from = views();
    await until(() => (views() > from ? true : undefined), "a read that waits");
    act();
    w.gh.set(`view-released-${String(item.id)}`);
  };
  await during(w.first, () => {
    standIn(hook, "exit 1");
    git(w.first.worktree, "reset", "--quiet", "--hard", pushed);
    git(w.first.worktree, "branch", "-m", "first-by-hand");
  });
  // The hold ends at the read that follows the rename, and not only with the hour.
  await until(() => (w.stored(w.first.id).personHold === undefined && w.stored(w.first.id).held?.startsWith(SAYS) !== true ? true : undefined), "the hold gone before the hour");
  rmSync(hook);
  await during(w.second, () => {
    code(w.second.worktree);
    standIn(hook, "exit 1");
    git(w.second.worktree, "branch", "-m", "second-by-hand");
  });
  for (const { id } of [w.first, w.second]) {
    const { personHold, heldForPerson } = await until(() => (w.stored(id).held?.startsWith(SAYS) === true ? w.stored(id) : undefined), `the hour of work item ${String(id)}`, { ms: READS_FAILED * STATE_MS });
    expect([personHold, heldForPerson]).toEqual([undefined, true]);
  }
});

it("lets a request for changes go that its author took back by an approval while another read of the merge fails for good, and makes the hour in its place (S4, S21)", HOUR, async () => {
  const w = await reading("running-1", "running-2");
  w.gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1]));
  w.gh.unset("running-1");
  await until(() => (w.stored(w.first.id).changesHold !== undefined ? true : undefined), "the hold for the changes requested");
  // The runs read no more, as with a token that may not read Actions, so the request keeps the line until it is taken back.
  w.gh.set("runs", "no JSON");
  await w.reads(2);
  expect(w.stored(w.first.id)).toMatchObject({ changesHold: ["dana"], held: expect.stringContaining("the changes dana requested stand") as string });
  w.gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1], ["dana", "APPROVED", 3]));
  const { held, changesHold } = await w.unread(w.first.id);
  expect([changesHold, held]).toEqual([undefined, expect.stringMatching(new RegExp(`^${SAYS}, .+Owlery could not read the workflow runs`, "u"))]);
  w.gh.unset("runs");
  await until(() => (w.stored(w.first.id).state === "merged" ? true : undefined), "the merge once the runs read");
});

it("says after the hour that Owlery asked for a merge whose end no read has told, which GitHub made, and reads it as merged once a read comes through (S21)", HOUR, async () => {
  const w = await reading("lost-1", "running-2");
  await until(() => (w.stored(w.first.id).held?.startsWith(`${UNKNOWN_SAYS}, since its read after the merge failed`) === true ? true : undefined), "the merge whose end no read told");
  const { held, heldForPerson } = await w.unread(w.first.id);
  expect([held?.startsWith(`For an hour Owlery could not read the pull request, whose merge it asked GitHub for. ${UNKNOWN_SAYS}. Owlery goes on reading. Look at the pull request on GitHub`), heldForPerson]).toEqual([true, true]);
  w.gh.unset("lost-1");
  w.gh.unset("view-fails-1");
  await until(() => (w.stored(w.first.id).state === "merged" ? true : undefined), "the merge GitHub made");
  expect(w.callsIn(w.first).filter((call) => call.startsWith("pr merge"))).toHaveLength(1);
});

it("leaves a draft's hold in its place through an hour of failed reads, and gives a work item with no cleared inspection the sentence with no hold the line waits on (S21)", HOUR, async () => {
  const w = await reading("draft-1", "running-2");
  await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.personHold === "draft" ? true : undefined));
  write(w.second.worktree, "feature.txt", "Hello again.\n");
  commitAll(w.second.worktree, "feat: greet again");
  await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held?.startsWith("No inspection is cleared") === true ? true : undefined));
  w.gh.set("repo-fails");
  const hour = () => w.stored(w.second.id).held?.startsWith(SAYS) === true;
  await w.reads(READS_FAILED, hour);
  await until(() => (hour() ? true : undefined), "the sentence of the second's hour");
  await w.reads(READS_FAILED);
  expect(w.stored(w.second.id)).toMatchObject({ heldForPerson: true });
  expect(w.stored(w.second.id)).not.toHaveProperty("personHold");
  expect(w.stored(w.first.id)).toMatchObject({ personHold: "draft", held: expect.stringMatching(/^The pull request is a draft, and Owlery merges none until it is marked ready for review\. Owlery's last read of what the merge needs failed/u) as string });
  expect(w.stored(w.first.id)).not.toHaveProperty("unreadSince");
});
