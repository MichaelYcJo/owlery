// layer: daemon
// What a running daemon answers where git does not finish making a work
// item's branch: at a rename, at the first commit in the worktree, which the
// read of the branch makes it at, and in a creation from an issue, on real
// git with a real hook that does not end or that refuses; and each at the
// daemon's close. What is left of each state git can leave is
// `branch-making.test.ts`'s, and how the window shows it
// `branch-owed-window.test.ts`'s. No case starts a pane or an agent.
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { create, picking } from "./creation-issues-cases";
import type { Client } from "./daemon-run";
import { cleanups, client, daemon, daemonWithoutBranch, listsRead, logged, noBranchWorld } from "./daemon-run";
import { at, gitThat, hangingHook, hangingProgram, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { commitFile, git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

/** The world of `daemonWithoutBranch`, built once for this file: a work item number 1, "No branch yet". */
const noBranch = world(() => noBranchWorld());

const MADE = "owlery/no-branch-yet";
/** The test of `hangingHook` that holds as the switch points the worktree's `HEAD` at the branch. */
const AT_HEAD = at("prepared", `ref:refs/heads/${MADE} HEAD`);
const CLOSED = "git switch was ended as Owlery's daemon closed";

const headOf = (worktree: string): string => git(worktree, "rev-parse", "--abbrev-ref", "HEAD").trim();
/** The work item number 1 in the first list that holds it as `test` says. */
const listed = (c: Client, test: (workItem: WorkItem) => boolean) => c.until(() => c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter((w) => w.id === 1 && test(w)) : []))[0]);
/** The work item number 1 as a daemon started again on the run folder lists it. */
async function storedIn(runDir: string, root: string): Promise<WorkItem | undefined> {
  return (await (await client((await daemon({ runDir, worktreesRoot: root, commitPollMs: 60_000 })).url)).message("ready")).workItems[0];
}

describe("a rename that makes the branch, which git did not finish", () => {
  for (const hangs of [true, false]) {
    it(`is carried out where the worktree is on the branch, and \`done\` says what git left: a \`post-checkout\` hook ${hangs ? "that does not end" : "that refuses"} (D1)`, async () => {
      const { c, made, worktree } = await daemonWithoutBranch(noBranch, { gitLimitMs: SHORT_LIMIT_MS, commitPollMs: 60_000 });
      const hook = join(made.repo, ".git", "hooks", "post-checkout");
      if (hangs) hangingProgram(cleanups, hook, join(made.base, "hung.txt"));
      else standIn(hook, 'echo "refused by the hook" >&2\nexit 3');
      c.send({ type: "renameWorkItem", requestId: 1, id: 1, title: "No branch yet", branch: true });
      expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1, said: `The branch ${MADE} was made, but git did not say that it finished: ${hangs ? notEnded("switch") : "refused by the hook"}.` });
      expect(await listed(c, ({ branch }) => branch !== null)).toMatchObject({ branch: MADE, ownsBranch: true, branchOwed: null });
      expect(headOf(worktree)).toBe(MADE);
    });
  }

  it("is refused with the command and the limit where the worktree is not on the branch, which is taken away again (D2)", async () => {
    const { c, made, worktree, branches } = await daemonWithoutBranch(noBranch, { gitLimitMs: SHORT_LIMIT_MS, commitPollMs: 60_000 });
    const before = branches();
    const { ended } = hangingHook(cleanups, made.repo, AT_HEAD);
    c.send({ type: "renameWorkItem", requestId: 1, id: 1, title: "No branch yet", branch: true });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: notEnded("switch") });
    expect([branches(), headOf(worktree), await ended()]).toEqual([before, "HEAD", 1]);
  });
});

describe("the branch of a first commit that git did not finish making", () => {
  it("is the work item's own where the worktree is on it, and the lists and the log say what git had not finished, the lists until the next commit (D4)", async () => {
    const said = logged();
    const { c, made, worktree } = await daemonWithoutBranch(noBranch, { gitLimitMs: SHORT_LIMIT_MS, commitPollMs: 20 });
    const { ended } = hangingProgram(cleanups, join(made.repo, ".git", "hooks", "post-checkout"), join(made.base, "hung.txt"));
    commitFile(worktree, "first.txt");
    expect(await listed(c, ({ branchUnfinished }) => typeof branchUnfinished === "string")).toMatchObject({ branch: MADE, ownsBranch: true, branchOwed: null, branchUnfinished: `${notEnded("switch")}.` });
    expect(said).toContain(`the branch of work item 1: The branch ${MADE} was made, but git did not say that it finished: ${notEnded("switch")}.`);
    expect(await ended()).toBe(1);
    // The work item's branch is made, so the lists say what git left while the worktree stands at that commit alone.
    const next = commitFile(worktree, "next.txt");
    expect(await c.until(() => c.messages.findLast((m) => m.type === "inbox")?.workItems.find((w) => w.id === 1 && w.branchHead === next))).toMatchObject({ branch: MADE, branchUnfinished: null });
  });

  it("says what git had not finished in the lists too where a commit landed in the worktree while git switched, which the branch then holds (D4)", async () => {
    const { c, made, worktree } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    const hooks = join(made.repo, ".git", "hooks");
    // The first hook makes the commit once the branch stands and before HEAD points at it, and the second refuses the switch then.
    standIn(join(hooks, "reference-transaction"), `if [ "$1" = preparing ]; then case "$(cat)" in *" ref:refs/heads/${MADE} HEAD") git -c core.hooksPath=/dev/null commit --quiet --allow-empty -m meanwhile ;; esac; fi\nexit 0`);
    standIn(join(hooks, "post-checkout"), 'echo "refused by the hook" >&2\nexit 3');
    commitFile(worktree, "first.txt");
    const branched = await listed(c, ({ branch }) => branch !== null);
    const [tip, subject] = git(made.repo, "log", "-1", "--format=%H %s", MADE).trim().split(" ");
    expect([branched.branch, subject]).toEqual([MADE, "meanwhile"]);
    expect(await listed(c, ({ branch, branchHead }) => branch !== null && branchHead === tip)).toMatchObject({ branch: MADE, branchUnfinished: "refused by the hook." });
  });

  it("is the work item's own with what git had not finished where git does not say which commit the worktree stands at then (D4)", async () => {
    const { c, made, worktree } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    standIn(join(made.repo, ".git", "hooks", "post-checkout"), 'echo "refused by the hook" >&2\nexit 3');
    gitThat(cleanups, made.base, `[ "$3" = 'HEAD^{commit}' ] && [ -e '${join(made.repo, ".git", "refs", "heads", MADE)}' ]`, "refuse");
    commitFile(worktree, "first.txt");
    expect(await listed(c, ({ branchUnfinished }) => typeof branchUnfinished === "string")).toMatchObject({ branch: MADE, ownsBranch: true, branchUnfinished: "refused by the hook." });
  });

  it("is owed where git was ended with the worktree not on it: the lists say why, git is asked no more at that commit, nothing is owed once the worktree stands at another, and a commit after it has the branch made (D4)", async () => {
    const { c, made, worktree, branches } = await daemonWithoutBranch(noBranch, { gitLimitMs: SHORT_LIMIT_MS, commitPollMs: 20 });
    const before = branches();
    const hook = hangingHook(cleanups, made.repo, AT_HEAD);
    commitFile(worktree, "first.txt");
    expect(await listed(c, ({ branchOwed }) => typeof branchOwed === "string")).toMatchObject({ branch: null, branchOwed: notEnded("switch") });
    // The reads go on, and what they queued has run once a creation behind it has. A second try would have hung once more by then.
    await listsRead(c);
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Behind it", cols: 80, rows: 24 });
    await c.message("workItemCreated", (m) => m.requestId === 2);
    expect([branches(), hook.hung().length]).toEqual([before, 1]);
    // Back at the base there is nothing to make a branch of, so nothing is owed either.
    git(worktree, "checkout", "--quiet", "--detach", "HEAD~1");
    await c.until(() => c.messages.findLast((m) => m.type === "inbox")?.workItems.find((w) => w.id === 1 && w.branchOwed === null));
    rmSync(join(made.repo, ".git", "hooks", "reference-transaction"));
    const next = commitFile(worktree, "next.txt");
    expect(await listed(c, ({ branch }) => branch !== null)).toMatchObject({ branch: MADE, ownsBranch: true, branchOwed: null });
    expect(git(made.repo, "rev-parse", MADE).trim()).toBe(next);
  });

  it("is owed no more, and nothing of the ended try is said, once a rename made it at the commit git was ended at (D4)", async () => {
    const { c, made, worktree } = await daemonWithoutBranch(noBranch, { gitLimitMs: SHORT_LIMIT_MS, commitPollMs: 20 });
    hangingHook(cleanups, made.repo, AT_HEAD);
    commitFile(worktree, "first.txt");
    await listed(c, ({ branchOwed }) => typeof branchOwed === "string");
    rmSync(join(made.repo, ".git", "hooks", "reference-transaction"));
    c.send({ type: "renameWorkItem", requestId: 1, id: 1, title: "No branch yet", branch: true });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    expect(await listed(c, ({ branch }) => branch !== null)).toMatchObject({ branch: MADE, branchOwed: null, branchUnfinished: null });
  });

  it("is not owed where git refused by itself: the next read tries again (D4)", async () => {
    const { c, made, worktree } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    const tries = join(made.base, "tries");
    // The third try passes.
    standIn(join(made.repo, ".git", "hooks", "reference-transaction"), `if ${AT_HEAD.replace('"$refs"', '"$(cat)"')}; then echo x >> '${tries}'; [ "$(wc -l < '${tries}')" -ge 3 ] || exit 1; fi\nexit 0`);
    commitFile(worktree, "first.txt");
    expect(await listed(c, ({ branch }) => branch !== null)).toMatchObject({ branch: MADE, ownsBranch: true });
    expect(c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.map((w) => w.branchOwed) : [])).filter((owed) => typeof owed === "string")).toEqual([]);
  });
});

describe("the making of a branch at the daemon's close", () => {
  it("is ended at a first commit and answered by what stands: the work item has the branch the worktree is on, and none where it was taken away again (E1)", async () => {
    for (const on of [true, false]) {
      const { d, made, runDir, worktree } = await daemonWithoutBranch(noBranch, { commitPollMs: 20, commitCloseWaitMs: 100 });
      const hook = on ? hangingProgram(cleanups, join(made.repo, ".git", "hooks", "post-checkout"), join(made.base, "hung.txt")) : hangingHook(cleanups, made.repo, AT_HEAD);
      commitFile(worktree, "first.txt");
      await until(() => (hook.hung().length === 1 ? true : undefined), "the hook that hangs");
      await d.close();
      expect([git(made.repo, "branch", "--list", MADE).trim(), headOf(worktree), await hook.ended()]).toEqual(on ? [`+ ${MADE}`, MADE, 1] : ["", "HEAD", 1]);
      rmSync(join(made.repo, ".git", "hooks"), { recursive: true });
      expect(await storedIn(runDir, made.root)).toMatchObject(on ? { branch: MADE, ownsBranch: true } : { branch: null, ownsBranch: false });
    }
  });

  it("is ended in a creation from an issue at the limit and at the close, and the creation is undone though the worktree was on the branch: no folder, no branch and no work item stands (D5, E1)", async () => {
    for (const closes of [false, true]) {
      const { base, repo, root, c, d } = await picking(true, closes ? { commitCloseWaitMs: 100 } : { gitLimitMs: SHORT_LIMIT_MS });
      // The worktree's checkout hands the hook an old head of zeros, and the switch hands it one commit twice.
      const hook = hangingProgram(cleanups, join(repo, ".git", "hooks", "post-checkout"), join(base, "hung.txt"), { when: '[ "$1" = "$2" ]' });
      c.send(create(repo, 1));
      if (closes) {
        await until(() => (hook.hung().length === 1 ? true : undefined), "the hook that hangs");
        await d.close();
      } else {
        expect((await c.message("error", (m) => m.requestId === 1)).message).toBe(notEnded("switch"));
      }
      expect([existsSync(join(root, "project", "start-from-an-issue")), git(repo, "branch", "--list", "owlery/*").trim(), await hook.ended()]).toEqual([false, "", 1]);
    }
  });

  it("does not begin where its turn comes after the close's wait, and is told in the log where a rename asked for it (E5)", async () => {
    const said = logged();
    const { c, d, made, worktree, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 60_000, commitCloseWaitMs: 100 });
    const before = branches();
    const hook = hangingHook(cleanups, made.repo, AT_HEAD);
    c.send({ type: "renameWorkItem", requestId: 1, id: 1, title: "No branch yet", branch: true });
    c.send({ type: "renameWorkItem", requestId: 2, id: 1, title: "Another name", branch: true });
    await until(() => (hook.hung().length === 1 ? true : undefined), "the hook that hangs");
    await d.close();
    expect([branches(), headOf(worktree), hook.hung().length]).toEqual([before, "HEAD", 1]);
    expect(said).toContain(`work item 1, at the daemon's close: ${CLOSED}`);
  });
});
