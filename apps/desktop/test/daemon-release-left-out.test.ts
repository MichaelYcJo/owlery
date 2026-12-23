// layer: daemon
// What a closing release leaves out while it holds the merges into its branch,
// and the delegated work it waits for in that time or once its own pull
// request is open (`src/daemon/daemon-release-close.ts`, #1739's
// `frame/design.md` A4, A5 and H2). Every daemon runs on the fake adapter, on a
// copy of the world of `release-settle-world.ts`, whose stand-in for the
// person's `gh` answers, so no case reaches GitHub. Cases that begin and lift
// the hold stand in `daemon-release-settle.test.ts` and
// `daemon-release-close.test.ts`.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BRANCH, CLOSING, NOW, OWLERY, T, addWork, openInto, routing, settling, write } from "./release-settle-world";
import { git } from "./repositories";
import { standIn } from "./stand-ins";

/** What the close says while it waits for the work item 2 of `addWork`. */
const WAITS_2 = "Waits for the work to merge: a work item with no issue (feat/work-2) has its pull request #1002 open.";

/** Commits a routing of the branch given, whose row `Merge` holds the answer, in one more directory of the records on the branch the worktree stands on. */
function addRouting(worktree: string, directory: string, branch: string, merge: "Owlery" | "the person"): void {
  write(worktree, `${T}/${directory}/routing.md`, `${routing(branch)}| Merge | ${merge} |\n`);
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "-m", "docs: one more routing");
}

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
    ["whose branch commits a second routing for its name that gives Owlery the merge", (worktree) => addRouting(worktree, "3-again", "feat/work-2", "Owlery")],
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
    /** That release beside the delegated work item 2, whose branch commits a routing with the answer given, or which has no branch and no pull request yet where that is null, on a daemon that has a `git` before the person's own, which fails each call the file `failing` holds a pattern of. */
    async function besideWork(merge: "Owlery" | "the person" | null) {
      const w = await settling({ release: { ...OWLERY, state: "closing", close: { ...CLOSING.close!, holdsSince: NOW - 1 } } });
      git(w.repo, "switch", "--quiet", BRANCH);
      git(w.repo, "rm", "--quiet", "-r", `${T}/1-a`);
      git(w.repo, "commit", "--quiet", "-m", "chore: settle");
      git(w.repo, "push", "--quiet", "origin", BRANCH);
      git(w.repo, "switch", "--quiet", "main");
      w.set("branch-92", BRANCH);
      addWork(w, { id: 2, destination: "merge", ...(merge === null ? {} : { merge }) });
      if (merge === null) {
        git(join(w.root, "work-2"), "switch", "--quiet", "--detach");
        git(w.repo, "branch", "--quiet", "-D", "feat/work-2");
        const stored = join(w.base, "run", "repositories.json");
        const store = JSON.parse(readFileSync(stored, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
        Object.assign(store.repositories[0]!.workItems[1]!, { branch: null, pullRequest: null });
        writeFileSync(stored, JSON.stringify(store), { mode: 0o600 });
      } else openInto(w, 1002);
      const bin = join(w.base, "bin");
      mkdirSync(bin);
      const failing = join(w.base, "failing");
      const path = process.env.PATH ?? "";
      const own = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
      standIn(join(bin, "git"), `if [ -e '${failing}' ] && printf '%s\\n' "$*" | grep -q -E -f '${failing}'; then echo "fatal: refused" >&2; exit 128; fi\nPATH='${path}' exec '${own}' "$@"`);
      vi.stubEnv("PATH", `${bin}:${path}`);
      const run = await w.start();
      const shipped = () => w.calls().filter((call) => call.startsWith("merged ") || call.startsWith("pr create"));
      /** Waits for three more reads of the close. */
      const readsMore = async (): Promise<void> => {
        const reads = w.reads();
        await run.c.until(() => (w.reads() >= reads + 3 ? true : undefined));
      };
      return { w, run, shipped, readsMore, fail: (pattern: string) => writeFileSync(failing, `${pattern}\n`) };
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
    ])("waits for the delegated work whose committed routing keeps its merge with the person, names it and merges nothing, where %s", async (_, change) => {
      const beside = await besideWork("the person");
      await beside.run.release((release) => release.close?.says === WAITS_2);
      change(beside);
      await beside.readsMore();
      expect([beside.run.said(), beside.shipped()]).toEqual([[WAITS_2], []]);
    });

    it("ships beside the delegated work whose committed routing gives Owlery the merge, and leaves its pull request open", async () => {
      const { run, shipped } = await besideWork("Owlery");
      await run.release((release) => release.state === "closed");
      expect(shipped()).toEqual(["merged 92"]);
    });

    it("ships beside the delegated work that has no branch yet", async () => {
      const { run, shipped } = await besideWork(null);
      await run.release((release) => release.state === "closed");
      expect([run.said().filter((says) => says.startsWith("Waits for the work")), shipped()]).toEqual([[], ["merged 92"]]);
    });

    it.each<[string, (beside: Beside) => Promise<void> | void]>([
      ["GitHub lists its pull request merged", ({ w }) => w.closePull(1002, true)],
      [
        "its pull request is closed without a merge and the person archives it",
        async ({ w, run, shipped, readsMore }) => {
          w.closePull(1002, false);
          await readsMore();
          expect(shipped()).toEqual([]);
          run.c.send({ type: "archiveWorkItem", requestId: 1, id: 2, running: { panes: [], headless: [] } });
        },
      ],
    ])("ends its wait for work whose branch and worktree are gone once %s", async (_, change) => {
      const beside = await besideWork("the person");
      await beside.run.release((release) => release.close?.says === WAITS_2);
      branchGone(beside);
      await beside.readsMore();
      await change(beside);
      await beside.run.release((release) => release.state === "closed");
      expect(beside.shipped()).toEqual(["merged 92"]);
    });
  });
});
