// layer: daemon
// What a closing release leaves out while it holds the merges into its branch,
// and the delegated work it waits for in that time or once its own pull
// request is open (`src/daemon/daemon-release-close.ts`, #1739's
// `frame/design.md` A4, A5 and H2, and #1837's A1 to A8 and A14). What a branch's and
// a worktree's routings answer in the states no daemon has to show stands in
// `release-left-out.test.ts`. Every daemon runs on the fake adapter, on a
// copy of the world of `release-settle-world.ts`, whose stand-in for the
// person's `gh` answers, so no case reaches GitHub. Cases that begin and lift
// the hold stand in `daemon-release-settle.test.ts` and
// `daemon-release-close.test.ts`.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BRANCH, CLOSING, NOW, OWLERY, T, WORK, addWork, named, openInto, pullLine, refusingGit, routing, settling, write } from "./release-settle-world";
import { git } from "./repositories";
import { standIn } from "./stand-ins";

/** What the close says while it waits for the work item 2 of `addWork`. */
const WAITS_2 = "Waits for the work to merge: a work item with no issue (feat/work-2) has its pull request #1002 open.";

/** The routing `addWork` commits for the work item 2, in its worktree and at its branch's head. */
const ROUTING = `${T}/2-more/routing.md`;

/** Commits a routing of the branch given, whose row `Merge` holds the answer, in one more directory of the records on the branch the worktree stands on. */
function addRouting(worktree: string, directory: string, branch: string, merge: "Owlery" | "the person"): void {
  write(worktree, `${T}/${directory}/routing.md`, `${routing(branch)}| Merge | ${merge} |\n`);
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "-m", "docs: one more routing");
}

type World = Awaited<ReturnType<typeof settling>>;

describe("the settle the daemon starts in a release's close", () => {
  it("leaves out, while the release holds, the delegated work and its pull request, of the release and of none, and waits for the work whose merge the person kept, in the window or in the routing its branch commits, which it names (#1739's A4, A5, H2)", async () => {
    const w = await settling({ release: { ...OWLERY, close: { ...CLOSING.close!, pullRequest: null, holdsSince: NOW - 1 } } });
    addWork(w, { id: 2, destination: "merge", merge: "Owlery" });
    // Its branch also holds the records of other work, whose routing says nothing of this one.
    addRouting(join(w.root, "work-2"), "9-other", "feat/other", "the person");
    addWork(w, { id: 3, destination: "merge", createdAt: NOW - 60_000 });
    addWork(w, { id: 4, destination: "pull-request" });
    addWork(w, { id: 5, destination: "merge", merge: "the person" });
    openInto(w, 1002, 1003, 1004, 1005);
    const run = await w.start();
    await run.release((release) => release.close?.says?.startsWith("Waits for") === true);
    expect(run.said()).toEqual(["Waits for the work to merge: a work item with no issue (feat/work-4) has its pull request #1004 open and a work item with no issue (feat/work-5) has its pull request #1005 open."]);
    expect(w.opened(w.settle)).toEqual([]);
    // The person merges #1004 and #1005, and the other two stay open while the release settles, merges and is tagged.
    for (const number of [1004, 1005]) {
      w.set(`merged-${String(number)}`, w.tip);
      w.closePull(number, true);
    }
    await run.release((release) => release.state === "closed");
    expect(w.calls().filter((call) => call.startsWith("merged "))).toEqual(["merged 91", "merged 92"]);
  });

  it.each<[string, (worktree: string, routing: string) => void]>([
    ["whose worktree lacks the routing, deleted and not committed", (worktree, file) => rmSync(join(worktree, file))],
    ["whose worktree's folder is gone", (worktree) => rmSync(worktree, { recursive: true })],
    ["whose worktree stands on another commit", (worktree) => git(worktree, "switch", "--quiet", "--detach", "main")],
    [
      "whose branch commits a second routing for its name that gives Owlery the merge and whose worktree's folder is gone",
      (worktree) => {
        addRouting(worktree, "3-again", "feat/work-2", "Owlery");
        rmSync(worktree, { recursive: true });
      },
    ],
  ])("merges nothing of a release beside delegated work whose branch commits a routing that keeps its merge with the person, %s (#1739's H2)", async (_, change) => {
    const w = await settling({ release: { ...OWLERY, close: { ...CLOSING.close!, pullRequest: null, holdsSince: NOW - 1 } } });
    addWork(w, { id: 2, destination: "merge", merge: "the person" });
    openInto(w, 1002);
    change(join(w.root, "work-2"), `${T}/2-more/routing.md`);
    const run = await w.start();
    // The first sentence the close keeps is the one of its wait, or the case would read a release that went on.
    const first = await run.release((release) => typeof release.close?.says === "string");
    expect(first.close?.says).toBe(WAITS_2);
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 2 ? true : undefined));
    expect(run.said()).toEqual([WAITS_2]);
    expect(w.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("pr create"))).toEqual([]);
  });

  describe("on a closing release whose own pull request is open and whose tip is settled, which Owlery merges at the next read that owes it (#1739's H2)", () => {
    /** That release beside the delegated work item 2, whose branch commits a routing with the answer given, or none where that is "no routing", or which has no branch and no pull request yet where that is null, on a daemon whose `git` refuses what the case says (`refusingGit`). `before` changes the copy of the world before the daemon starts. */
    async function besideWork(merge: "Owlery" | "the person" | "no routing" | null, before: (w: World) => void = () => undefined) {
      const w = await settling({ release: { ...OWLERY, state: "closing", close: { ...CLOSING.close!, holdsSince: NOW - 1 } } });
      git(w.repo, "switch", "--quiet", BRANCH);
      git(w.repo, "rm", "--quiet", "-r", `${T}/1-a`);
      git(w.repo, "commit", "--quiet", "-m", "chore: settle");
      git(w.repo, "push", "--quiet", "origin", BRANCH);
      git(w.repo, "switch", "--quiet", "main");
      w.set("branch-92", BRANCH);
      addWork(w, { id: 2, destination: "merge", ...(merge === null || merge === "no routing" ? {} : { merge }) });
      if (merge === null) {
        git(join(w.root, "work-2"), "switch", "--quiet", "--detach");
        git(w.repo, "branch", "--quiet", "-D", "feat/work-2");
        const stored = join(w.base, "run", "repositories.json");
        const store = JSON.parse(readFileSync(stored, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
        Object.assign(store.repositories[0]!.workItems[1]!, { branch: null, pullRequest: null });
        writeFileSync(stored, JSON.stringify(store), { mode: 0o600 });
      } else openInto(w, 1002);
      before(w);
      const { fail } = refusingGit(w);
      const run = await w.start();
      const shipped = () => w.calls().filter((call) => call.startsWith("merged ") || call.startsWith("pr create"));
      /** Waits for three more reads of the close. */
      const readsMore = async (): Promise<void> => {
        const reads = w.reads();
        await run.c.until(() => (w.reads() >= reads + 3 ? true : undefined));
      };
      return { w, run, shipped, readsMore, fail };
    }
    type Beside = Awaited<ReturnType<typeof besideWork>>;
    /** Removes the work item's worktree and then its branch, as a person clears both by hand. */
    const branchGone = ({ w }: Pick<Beside, "w">): void => {
      git(w.repo, "worktree", "remove", "--force", join(w.root, "work-2"));
      git(w.repo, "branch", "--quiet", "-D", "feat/work-2");
    };
    afterEach(() => vi.unstubAllEnvs());

    it.each<[string, (beside: Beside) => void]>([
      ["git cannot list what the branch's head commits", ({ w, fail }) => fail(`ls-tree .*${git(w.repo, "rev-parse", "feat/work-2").trim()}`)],
      ["git cannot read the objects of the routings at that head", ({ fail }) => fail("cat-file --batch$")],
      ["git cannot read the routing found at that head", ({ fail }) => fail(`:${T}/2-more/routing\\.md$`)],
      ["git cannot read the branch's head", ({ fail }) => fail("rev-parse .*refs/heads/feat/work-2")],
      ["the branch and its worktree are gone", branchGone],
    ])("waits for the delegated work whose committed routing keeps its merge with the person, names it and merges nothing, where its worktree lacks the routing and %s (#1837's A7)", async (_, change) => {
      const beside = await besideWork("the person");
      await beside.run.release((release) => release.close?.says === WAITS_2);
      // The worktree's routing would keep the merge before git is asked, so the wait would show nothing of the call that fails.
      rmSync(join(beside.w.root, "work-2", ROUTING));
      change(beside);
      await beside.readsMore();
      expect([beside.run.said(), beside.shipped()]).toEqual([[WAITS_2], []]);
    });

    it("ships beside the delegated work whose committed routing gives Owlery the merge, and leaves its pull request open", async () => {
      const { run, shipped } = await besideWork("Owlery");
      await run.release((release) => release.state === "closed");
      expect(shipped()).toEqual(["merged 92"]);
    });

    /** What the close says while it waits for the work item 2 once `renamed` gave its branch another name. */
    const WAITS_RENAMED = WAITS_2.replace("feat/work-2", "owlery/kept-work");
    /** Has the window rename the work item's branch where a `pre-commit` hook refuses the commit of the new name, and returns once the hook has refused it. */
    async function renamed({ w, run }: Beside): Promise<void> {
      const refused = join(w.base, "refused");
      standIn(join(w.repo, ".git", "hooks", "pre-commit"), `: > '${refused}'\nexit 1`);
      run.c.send({ type: "renameWorkItem", requestId: 1, id: 2, title: "Kept work", branch: true });
      await run.c.message("done", (m) => m.requestId === 1);
      await run.c.until(() => (existsSync(refused) ? true : undefined));
      expect(readFileSync(join(w.root, "work-2", ROUTING), "utf8")).toContain("| Branch | owlery/kept-work |");
      expect(git(w.repo, "show", `owlery/kept-work:${ROUTING}`)).toContain("| Branch | feat/work-2 |");
    }

    it.each<[string, (worktree: string) => void]>([
      ["and its worktree's routing holds the new name", () => undefined],
      ["and its worktree's folder is gone", (worktree) => rmSync(worktree, { recursive: true })],
      ["and its worktree lacks the routing", (worktree) => rmSync(join(worktree, ROUTING))],
      ["and its worktree stands on another commit", (worktree) => git(worktree, "switch", "--quiet", "--force", "--detach", "main")],
    ])("waits for the delegated work whose routing keeps its merge with the person and names it by its new branch, once the window renamed that branch and a hook refused the commit of the name, %s (#1837's A1, A2)", async (_, change) => {
      const beside = await besideWork("the person");
      await beside.run.release((release) => release.close?.says === WAITS_2);
      await renamed(beside);
      change(join(beside.w.root, "work-2"));
      await beside.run.release((release) => release.close?.says === WAITS_RENAMED);
      await beside.readsMore();
      expect([beside.run.said(), beside.shipped()]).toEqual([[WAITS_2, WAITS_RENAMED], []]);
    });

    it("waits for the delegated work that the uncommitted routing of its worktree alone keeps for the person, under a renamed branch whose commit was refused (#1837's A3)", async () => {
      // The release waits for its checks until the rename and the edit are made.
      const beside = await besideWork("Owlery", (w) => w.set("pending-92", ""));
      await renamed(beside);
      const file = join(beside.w.root, "work-2", ROUTING);
      writeFileSync(file, readFileSync(file, "utf8").replace("| Merge | Owlery |", "| Merge | the person |"));
      beside.w.drop("pending-92");
      await beside.run.release((release) => release.close?.says === WAITS_RENAMED);
      await beside.readsMore();
      expect(beside.shipped()).toEqual([]);
    });

    it("ships beside the delegated work whose branch was renamed and whose commit was refused, where each routing gives Owlery the merge (#1837's A4)", async () => {
      const beside = await besideWork("Owlery", (w) => w.set("pending-92", ""));
      await renamed(beside);
      beside.w.drop("pending-92");
      // A read under way at the rename finds no branch of the name it began with and waits, and the next read goes on, so the case holds no sentence.
      await beside.run.release((release) => release.state === "closed");
      expect(beside.shipped()).toEqual(["merged 92"]);
    });

    it.each<[string, (worktree: string) => void]>([
      ["was cut from the release's branch", (worktree) => git(worktree, "reset", "--quiet", "--hard", BRANCH)],
      ["took the release's branch by a merge", (worktree) => git(worktree, "merge", "--quiet", "--no-edit", BRANCH)],
    ])("ships beside the delegated work with no routing of its own whose branch %s and so holds the routing of other work that keeps the merge with the person (#1837's A5)", async (_, take) => {
      const commit = (folder: string, path: string, text: string): void => {
        write(folder, path, text);
        git(folder, "add", "--all");
        git(folder, "commit", "--quiet", "-m", "feat: one more file");
      };
      const { run, shipped } = await besideWork("no routing", (w) => {
        const worktree = join(w.root, "work-2");
        commit(worktree, "own.txt", "its own\n");
        // The directory `2-b` holds an open question, so the settle keeps it and the close does not wait for it.
        git(w.repo, "switch", "--quiet", BRANCH);
        commit(w.repo, `${T}/2-b/routing.md`, `${routing("feat/other")}| Merge | the person |\n`);
        git(w.repo, "push", "--quiet", "origin", BRANCH);
        take(worktree);
        commit(worktree, "more.txt", "its own too\n");
        // The release's branch goes on, so its tip is not the commit the two share.
        commit(w.repo, "later.txt", "later work\n");
        git(w.repo, "push", "--quiet", "origin", BRANCH);
        git(w.repo, "switch", "--quiet", "main");
      });
      await run.release((release) => release.state === "closed");
      expect([run.said().filter((says) => says.startsWith("Waits for the work")), shipped()]).toEqual([[], ["merged 92"]]);
    });

    it("ships beside the delegated work that has no branch yet", async () => {
      const { run, shipped } = await besideWork(null);
      await run.release((release) => release.state === "closed");
      expect([run.said().filter((says) => says.startsWith("Waits for the work")), shipped()]).toEqual([[], ["merged 92"]]);
    });

    /** The work item 2 as the newest lists carry it once its pull request reads merged there. */
    const listedMerged = ({ run }: Beside) =>
      run.c.until(() => {
        const lists = run.c.messages.filter((m) => m.type === "inbox").at(-1);
        return lists?.workItems.find(({ id, pullRequest }) => id === 2 && pullRequest?.state === "merged");
      });

    /** What the close says while it waits for the work item 2 once the watch stored its pull request closed. */
    const WAITS_CLOSED = WAITS_2.replace("#1002 open", "#1002 closed without a merge");

    it.each<[string, (beside: Beside) => void]>([
      ["worktree's folder is gone", ({ w }) => rmSync(join(w.root, "work-2"), { recursive: true })],
      ["worktree and branch are gone", branchGone],
    ])("stores the pull request of work whose %s closed once GitHub reads it closed without a merge, names it so and waits, until the person archives the work (#1837's A14)", async (_, gone) => {
      const beside = await besideWork("the person");
      const { w, run, shipped, readsMore } = beside;
      await run.release((release) => release.close?.says === WAITS_2);
      gone(beside);
      w.set("closed-1002", "");
      w.closePull(1002, false);
      await run.release((release) => release.close?.says === WAITS_CLOSED);
      await readsMore();
      expect([run.said(), shipped()]).toEqual([[WAITS_2, WAITS_CLOSED], []]);
      run.c.send({ type: "archiveWorkItem", requestId: 1, id: 2, running: { panes: [], headless: [] } });
      await run.release((release) => release.state === "closed");
      expect(shipped()).toEqual(["merged 92"]);
    });

    it.each<[string, (beside: Beside) => void]>([
      ["worktree's folder is gone", ({ w }) => rmSync(join(w.root, "work-2"), { recursive: true })],
      ["worktree and branch are gone", branchGone],
    ])("ends its wait for work whose %s once the watch stored its pull request merged (#1837's A14)", async (_, gone) => {
      const beside = await besideWork("the person");
      const { w, run, shipped, readsMore } = beside;
      await run.release((release) => release.close?.says === WAITS_2);
      gone(beside);
      await readsMore();
      expect(shipped()).toEqual([]);
      // GitHub's list still names it open, so the watch alone stores the merge.
      w.set("merged-1002", w.tip);
      await listedMerged(beside);
      w.closePull(1002, true);
      await run.release((release) => release.state === "closed");
      expect(shipped()).toEqual(["merged 92"]);
    });

    /** Changes the work item 2 the run folder's store holds. */
    function changeStored(w: World, change: (item: { route: { destination: string }; pullRequest: { state: string } }) => void): void {
      const stored = join(w.base, "run", "repositories.json");
      const store = JSON.parse(readFileSync(stored, "utf8")) as { repositories: { workItems: (Parameters<typeof change>[0] & { id: number })[] }[] };
      change(store.repositories[0]!.workItems.find(({ id }) => id === 2)!);
      writeFileSync(stored, JSON.stringify(store), { mode: 0o600 });
    }

    it.each<[string, (w: World) => void]>([
      ["in its routing", () => undefined],
      ["in the window", (w) => changeStored(w, (item) => (item.route.destination = "pull-request"))],
    ])("ends its wait for work whose merge the person kept %s and whose pull request, stored closed, was opened again and merged between two looks of the watch, and stores it merged (#1837's A14)", async (_, before) => {
      const beside = await besideWork("the person", before);
      const { w, run, shipped } = beside;
      await run.release((release) => release.close?.says === WAITS_2);
      w.set("closed-1002", "");
      w.closePull(1002, false);
      await run.release((release) => release.close?.says === WAITS_CLOSED);
      const merged = JSON.parse(pullLine(1002, "feat: work 1002", "closed", "2026-12-16T09:00:00Z")) as object;
      w.set(`pulls-${named(BRANCH)}`, `${WORK}\n${JSON.stringify({ ...merged, merge_commit_sha: w.tip })}\n`);
      await run.release((release) => release.state === "closed");
      expect(shipped()).toEqual(["merged 92"]);
      expect((await listedMerged(beside)).pullRequest).toMatchObject({ number: 1002, mergeCommit: w.tip });
    });

    it("stores the merge GitHub lists for delegated work the hold leaves out, stored closed, and sends it to the window though what the close says does not change (#1837's A14)", async () => {
      const beside = await besideWork("Owlery", (w) => {
        // Pull request #85, which nobody gave Owlery to merge, holds the close throughout.
        w.set(`pulls-${named(BRANCH)}`, `${WORK}\n${pullLine(85, "feat: more work", "open")}\n${pullLine(1002, "feat: work 1002", "closed")}\n`);
        changeStored(w, (item) => (item.pullRequest.state = "closed"));
      });
      await beside.run.release((release) => typeof release.close?.says === "string");
      await beside.readsMore();
      beside.w.closePull(1002, true);
      await listedMerged(beside);
      expect(beside.run.said()).toHaveLength(1);
    });

    it("ends its wait for work whose merge the person kept once GitHub lists its pull request merged, where the watch still reads it open (#1837's A14)", async () => {
      const { w, run, shipped } = await besideWork("the person");
      await run.release((release) => release.close?.says === WAITS_2);
      w.closePull(1002, true);
      await run.release((release) => release.state === "closed");
      expect(shipped()).toEqual(["merged 92"]);
    });
  });
});
