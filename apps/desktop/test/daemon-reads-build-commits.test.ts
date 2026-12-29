// layer: daemon
// How many commits of its own a work item's branch holds that change a path
// outside its records, as the daemon sends it in the work item's
// `buildCommits` beside `built` (`src/daemon/daemon-reads.ts`), and the
// crafter's place the two give: read for each head, at the head's commit, and
// again where the base moved. The hand-over's commits hold what the tree's
// own writers write. Every daemon runs on the fake adapter, on a temporary repository,
// and no case starts a pane or an agent. Which commits count at a head is
// `branch-since-base.test.ts`'s, and the words of the place are
// `view-approval-line.test.ts`'s.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { judgedRoutingText, routeQuestion, routingText } from "../src/daemon/chain/routing";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withBatchQuestion, withStep } from "../src/daemon/decision-record-text";
import { ISSUE_FILE, issueRecordText } from "../src/daemon/issue-record";
import { pastSettings } from "../src/daemon/git-past-settings";
import { namingPointers } from "../src/daemon/submodule-pointers";
import { approvalPlaces } from "../src/renderer/view/approval-line";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { planOf } from "./chain-roles";
import { TODAY, commitAll, write } from "./chain-work-item";
import { answerTo } from "./daemon-archive-cases";
import { type Client, NONE_RUNNING, READ_OF_THE_BRANCHES, cleanups, client, daemon, heldGit, itemOf, logged, watchedGit } from "./daemon-run";
import { gitThat } from "./hanging-hook";
import { branchedWorktree, git, temporaryRepository, writeStore } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const RECORDS = "1796125400-show-the-dates-in-the-persons-time-zone";
const DIRECTORY = `agentory/threads/${RECORDS}`;

/**
 * A repository whose `main` holds the records root, and one work item handed
 * over from an issue before its frame: its branch holds the hand-over's
 * commit, the routing that names the framer and the crafter and `issue.md`,
 * and the commit of the route's judgment, the routing judged and the
 * record of the route's question, each written by the tree's own writers,
 * as the screenshot scene's request writes them.
 */
const handedOver = world(async () => {
  const made = temporaryRepository();
  write(made.repo, "agentory/README.md", `${MARKER}\n`);
  commitAll(made.repo, "chore: add the place for work records");
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  const at = await branchedWorktree({ folder: made.repo, title: "Show the dates", root: made.root });
  const routing = routingText(RECORDS, at.branch, TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }, 46, new Map(), null, true);
  write(at.worktree, `${DIRECTORY}/routing.md`, routing);
  const issue = { number: 46, title: "Show the dates in the person's time zone", url: "https://github.com/owner/project/issues/46", labels: [], assignees: [], updatedAt: "2026-11-28T11:00:00Z", state: "open" as const, author: "dana", createdAt: "2026-11-27T10:00:00Z", body: "The dates read the server's clock.", comments: [] };
  write(at.worktree, `${DIRECTORY}/${ISSUE_FILE}`, issueRecordText(issue, 1_795_388_700_000));
  commitAll(at.worktree, "chore: hand over the issue");
  const judged = judgedRoutingText(routing, { route: "whole", grounds: "The change reaches the dates of every list.", look: null }, null, TODAY);
  const asked = routeQuestion(judged);
  if (asked === null) throw new Error("the judged routing asks no route question");
  write(at.worktree, `${DIRECTORY}/routing.md`, judged);
  write(at.worktree, `${DIRECTORY}/${RECORD_FILE}`, withBatchQuestion("", asked));
  commitAll(at.worktree, "chore: record the judgment of the route");
  writeStore(runDir, made.repo, [{ id: 1, title: "Show the dates", createdAt: 1, worktree: at.worktree, baseCommit: at.baseCommit, baseBranch: at.baseBranch, branch: at.branch, ownsBranch: true }]);
  return { base: made.base, repo: made.repo, root: made.root, runDir, worktree: at.worktree, branch: at.branch, baseCommit: at.baseCommit };
});

/** The test `heldGit` and a stand-in are given for the walk that counts a build's commits (`commit-reads.ts#commitsOutside`), whatever options the rules every git of the daemon's is started under add before its own. */
const THE_COUNT = 'case "$*" in "log "*" --full-history --no-merges --reverse "*) true ;; *) false ;; esac';
/** A git command as `bounded-git.ts` starts it, with the options its two rules add. */
const asStarted = (...args: string[]): string => pastSettings(namingPointers(args)).join(" ");
/** The walks among git's commands that count a build's commits. */
const counts = (lines: readonly string[]): string[] => lines.filter((line) => /^log .* --full-history --no-merges --reverse /u.test(line));
/** The note of the crafter's place the window draws of the work item. */
const crafterNote = (item: WorkItem | undefined): string | undefined => (item === undefined ? undefined : approvalPlaces(item)?.find(({ role }) => role === "crafter")?.note);

/** Has the daemon read the branches now, and gives work item 1 as its newest lists then carry it. */
async function readNow(c: Client): Promise<WorkItem> {
  expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
  const item = itemOf(c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? [m] : [])).at(-1)!, 1);
  if (item === undefined) throw new Error("the lists carry no work item 1");
  return item;
}

describe("the build's commits", () => {
  /** A daemon on a copy of the world, and a client of it once its `ready` came. */
  async function started(options: { commitPollMs?: number } = {}, change?: (copy: Awaited<ReturnType<typeof handedOver.copy>>) => void) {
    const copy = await handedOver.copy(cleanups);
    change?.(copy);
    const { daemon: d, url } = await daemon({ runDir: copy.runDir, worktreesRoot: copy.root, commitPollMs: options.commitPollMs ?? 20, readyWaitMs: 60_000, listsWaitMs: 60_000 });
    const c = await client(url);
    await c.message("ready");
    /** The first work item a list carries that holds the fact `where` asks. */
    const listed = (where: (item: WorkItem) => boolean) => c.until(() => c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems : [])).find(where));
    return { ...copy, d, c, listed };
  }

  it("counts none of a hand-over's two commits before its frame, the routing with `issue.md` and the route's judgment, though `newCommits` counts both (scenario 1)", async () => {
    const { listed } = await started();
    const read = await listed((item) => item.buildCommits !== undefined);
    expect(read).toMatchObject({ newCommits: 2, buildCommits: 0, roles: { planning: "framer", implementation: "crafter" } });
  });

  it("counts the records' commits too where the worktree holds no records root, since no directory is the work item's (scenario 5)", async () => {
    const { listed } = await started({}, ({ worktree }) => rmSync(join(worktree, "agentory", "README.md")));
    expect(await listed((item) => item.buildCommits !== undefined)).toMatchObject({ newCommits: 2, buildCommits: 2 });
  });

  it("reads the count with no git process where nothing moved, with one where the head or the base did, and with three where the base holds the head, at the head's commit and not at the branch's name (scenario 8; S9 of #590)", async () => {
    const { c, base, repo, worktree, branch, baseCommit } = await started({ commitPollMs: 60_000 });
    expect(await readNow(c)).toMatchObject({ buildCommits: 0, built: false });
    const watched = watchedGit(base);
    /** Work item 1 once a pass read, and the git commands that pass ran. */
    const passed = async (): Promise<{ item: WorkItem; ran: string[] }> => {
      const from = watched.noted().length;
      const item = await readNow(c);
      return { item, ran: watched.noted().slice(from) };
    };
    const outside = `:(top,exclude,literal)${DIRECTORY}`;
    const walk = (head: string, left: string): string => asStarted("log", "--full-history", "--no-merges", "--reverse", "--format=%H", `${baseCommit}..${head}`, `^${left}`, "--", outside);
    expect((await passed()).ran).toEqual([expect.stringMatching(/^for-each-ref --format=.*%\(ahead-behind:/u)]);
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    const head = commitAll(worktree, "feat: read the person's time zone");
    const moved = await passed();
    expect([moved.item.buildCommits, counts(moved.ran), moved.ran.filter((line) => line.startsWith("rev-list "))]).toEqual([1, [walk(head, baseCommit)], []]);
    // The base moves while the head stays.
    write(repo, "main.txt", "The base's own\n");
    const onMain = commitAll(repo, "feat: the base moves");
    const based = await passed();
    expect([based.item.buildCommits, counts(based.ran), based.ran.filter((line) => line.startsWith("rev-list "))]).toEqual([1, [walk(head, onMain)], []]);
    // The base takes the branch by a merge commit: what it held before is what it stood at then.
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", branch);
    const merge = git(repo, "rev-parse", "HEAD").trim();
    const taken = await passed();
    expect(taken.item).toMatchObject({ aheadOfBase: 0, built: false, buildCommits: 1 });
    expect([counts(taken.ran), taken.ran.filter((line) => line.startsWith("rev-list "))]).toEqual([[walk(head, onMain)], [asStarted("rev-list", "--ancestry-path", "--parents", `${head}..${merge}`, "--"), asStarted("rev-list", "--first-parent", "--parents", `${baseCommit}..${head}`, `^${onMain}`, "--")]]);
    expect((await passed()).ran.map((line) => line.split(" ")[0])).toEqual(["for-each-ref"]);
  });

  it("says the crafter's place Not started on records and a merge of the base, counts the build's own commits across merges of the base, and keeps the count once the base took the branch by a merge commit, for a daemon started after that merge too (S1, S2, S4, S9 of #590)", async () => {
    const { d, c, repo, runDir, root, worktree, branch } = await started({ commitPollMs: 60_000 });
    let moves = 0;
    const mergeBase = (): void => {
      moves += 1;
      write(repo, `main-${String(moves)}.txt`, "The base's own\n");
      commitAll(repo, "feat: the base moves");
      git(worktree, "merge", "--quiet", "--no-edit", "main");
    };
    mergeBase();
    const merged = await readNow(c);
    // Two commits of records, the base's own and the merge that brought it.
    expect([merged.newCommits, merged.buildCommits, merged.built, crafterNote(merged)]).toEqual([4, 0, false, "Not started"]);
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    commitAll(worktree, "feat: read the person's time zone");
    expect(crafterNote(await readNow(c))).toBe("1 commit");
    mergeBase();
    write(worktree, "src/hours.ts", "export const hours = 24;\n");
    commitAll(worktree, "feat: read the hours");
    expect(crafterNote(await readNow(c))).toBe("2 commits");
    mergeBase();
    expect(crafterNote(await readNow(c))).toBe("2 commits");
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", branch);
    const taken = await readNow(c);
    expect([taken.built, taken.aheadOfBase, crafterNote(taken)]).toEqual([false, 0, "2 commits"]);
    write(repo, "after.txt", "The base's own\n");
    commitAll(repo, "feat: the base moves on");
    expect(crafterNote(await readNow(c))).toBe("2 commits");
    // A second daemon over the same run folder has read nothing before the merge.
    await d.close();
    const again = await client((await daemon({ runDir, worktreesRoot: root, commitPollMs: 60_000, readyWaitMs: 60_000, listsWaitMs: 60_000 })).url);
    await again.message("ready");
    expect(crafterNote(await readNow(again))).toBe("2 commits");
  });

  it("keeps the count at the crafter's place where a commit of records follows the merge that took the branch, as a step marked taken makes one, beside a round (S4 of #590)", async () => {
    const { c, repo, worktree, branch } = await started({ commitPollMs: 60_000 });
    for (const file of ["dates", "hours"]) {
      write(worktree, `src/${file}.ts`, `export const name = "${file}";\n`);
      commitAll(worktree, `feat: read the ${file}`);
    }
    write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, "# Round 1\n");
    commitAll(worktree, "docs: round 1");
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", branch);
    expect(crafterNote(await readNow(c))).toBe("2 commits");
    write(worktree, `${DIRECTORY}/left.md`, "taken\n");
    commitAll(worktree, "docs: a step is taken");
    const after = await readNow(c);
    expect([after.built, after.aheadOfBase, after.buildCommits, crafterNote(after)]).toEqual([false, 1, 2, "2 commits"]);
  });

  it("keeps the count at the crafter's place on a direct route, where nothing is ever recorded of a review, once the person merged the branch by hand and marked the look at the work taken: after a merge commit, and after a fast-forward where the commits' trailers name the work item (S4, S6 of #590)", async () => {
    for (const [how, trailer] of [["--no-ff", ""], ["--ff-only", `\n\nAICD-Routing: ${RECORDS}`]] as const) {
      const { d, c, repo, worktree, branch } = await started({ commitPollMs: 60_000 }, ({ worktree: at, branch: own }) => {
        const routing = routingText(RECORDS, own, TODAY, null, { route: "left", destination: "stop", answered: TODAY }, 46, new Map(), null, true);
        write(at, `${DIRECTORY}/routing.md`, judgedRoutingText(routing, { route: "direct", grounds: "Done is the person's eye.", look: "Open the list and read its dates." }, null, TODAY));
        write(at, `${DIRECTORY}/${RECORD_FILE}`, withStep("", { does: "Look at the work.", how: "Open the list and read its dates.", grounds: "Done is the person's eye.", by: "orchestrator" }));
        commitAll(at, "chore: record the judgment");
      });
      write(worktree, "src/dates.ts", "export const zone = 'local';\n");
      commitAll(worktree, `feat: read the person's time zone${trailer}`);
      const built = await readNow(c);
      expect([built.route?.route, built.buildTaken, crafterNote(built)]).toEqual(["direct", false, "1 commit"]);
      git(repo, "merge", "--quiet", how, ...(how === "--no-ff" ? ["--no-edit"] : []), branch);
      const merged = await readNow(c);
      expect([merged.aheadOfBase, merged.buildTaken, crafterNote(merged)], how).toEqual([0, true, "1 commit"]);
      const step = merged.steps?.find(({ state }) => state === "left");
      expect(await answerTo(c, { type: "markStepTaken", workItemId: 1, stepId: step!.id })).toMatchObject({ type: "done" });
      // The daemon commits the mark after its answer.
      await c.until(() => (git(worktree, "rev-parse", "HEAD").trim() === merged.branchHead ? undefined : true));
      const marked = await readNow(c);
      expect([marked.aheadOfBase, marked.built, marked.buildCommits, marked.buildTaken, crafterNote(marked)], how).toEqual([1, false, 1, true, "1 commit"]);
      await d.close();
    }
  });

  it("counts none of the base's commits for a work item whose branch git refuses to make, once its detached worktree merged the base", async () => {
    const { c, repo, worktree } = await started({ commitPollMs: 60_000 }, ({ base, runDir, worktree: at, branch }) => {
      git(at, "switch", "--quiet", "--detach");
      const file = join(runDir, "repositories.json");
      writeFileSync(file, readFileSync(file, "utf8").replace(`"branch":"${branch}"`, '"branch":null'));
      gitThat(cleanups, base, '[ "$1" = switch ]', "refuse");
    });
    // No routing names the directory of a work item with no branch, so its records count too.
    expect(await readNow(c)).toMatchObject({ branch: null, buildCommits: 2 });
    write(repo, "main.txt", "The base's own\n");
    commitAll(repo, "feat: the base moves");
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    commitAll(worktree, "feat: read the person's time zone");
    git(worktree, "merge", "--quiet", "--no-edit", "main");
    expect(await readNow(c)).toMatchObject({ branch: null, newCommits: 5, buildCommits: 3 });
  });

  it("says the crafter's place Not started of code that was taken back, though its commit and its revert count, and Built where a merge of the base alone holds a file of the branch's own (S3, S8 of #590)", async () => {
    const { c, repo, worktree } = await started({ commitPollMs: 60_000 });
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    commitAll(worktree, "feat: read the person's time zone");
    git(worktree, "revert", "--no-edit", "HEAD");
    const back = await readNow(c);
    expect([back.built, back.buildCommits, crafterNote(back)]).toEqual([false, 2, "Not started"]);
    git(worktree, "reset", "--quiet", "--hard", "HEAD~2");
    write(repo, "main.txt", "The base's own\n");
    commitAll(repo, "feat: the base moves");
    git(worktree, "merge", "--quiet", "--no-commit", "--no-ff", "main");
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    commitAll(worktree, "chore: take the base, with a file");
    const merged = await readNow(c);
    expect([merged.built, merged.buildCommits, crafterNote(merged)]).toEqual([true, 0, "Built"]);
  });

  it("reads the crafter's place not finished while the plan at the head has an open phase, or holds no table of phases, and finished once each phase names the commit that closed it (S10 of #590)", async () => {
    const { c, worktree } = await started({ commitPollMs: 60_000 });
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    const built = commitAll(worktree, "feat: read the person's time zone");
    const crafterWith = async (plan: string): Promise<[boolean | undefined, string | undefined]> => {
      write(worktree, `${DIRECTORY}/frame/plan.md`, plan);
      commitAll(worktree, "docs: the plan");
      const item = await readNow(c);
      return [item.buildOwed, approvalPlaces(item)?.find(({ role }) => role === "crafter")?.label];
    };
    expect(await crafterWith(planOf([`\`${built.slice(0, 8)}\``, ""]))).toEqual([true, "1 commit, not finished"]);
    expect(await crafterWith("# Plan\n\nThe work is one phase.\n")).toEqual([true, "1 commit, not finished"]);
    expect(await crafterWith(planOf([`\`${built.slice(0, 8)}\``]))).toEqual([false, "1 commit"]);
  });

  it("keeps the count its directory was read by where the worktree holds that directory no more and the base moves", async () => {
    const { c, repo, worktree, branch } = await started({ commitPollMs: 60_000 });
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    commitAll(worktree, "feat: read the person's time zone");
    expect(await readNow(c)).toMatchObject({ newCommits: 3, buildCommits: 1, behindBase: 0 });
    rmSync(join(worktree, DIRECTORY), { recursive: true });
    write(repo, "main.txt", "The base's own\n");
    commitAll(repo, "feat: the base moves");
    expect(await readNow(c)).toMatchObject({ newCommits: 3, buildCommits: 1, built: true, behindBase: 1 });
    // So does what the base took, once it took the branch.
    git(worktree, "checkout", "--quiet", "--", DIRECTORY);
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", branch);
    expect(await readNow(c)).toMatchObject({ buildCommits: 1, buildTaken: true });
    rmSync(join(worktree, DIRECTORY), { recursive: true });
    write(repo, "main.txt", "The base's own, again\n");
    commitAll(repo, "feat: the base moves on");
    expect(await readNow(c)).toMatchObject({ buildCommits: 1, buildTaken: true, behindBase: 3 });
  });

  it("carries no reading of an archived work item's branch once the daemon started again, whose crafter's place is Not read, and Built where its records hold a round (S12 of #590)", async () => {
    const { d, c, runDir, root, worktree } = await started({ commitPollMs: 60_000 });
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    commitAll(worktree, "feat: read the person's time zone");
    expect(crafterNote(await readNow(c))).toBe("1 commit");
    expect(await answerTo(c, { type: "archiveWorkItem", id: 1, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    await d.close();
    /** The crafter's note of the archived work item, as a daemon that starts again sends it. */
    const restarted = async (): Promise<[number | undefined, boolean, string | undefined]> => {
      const { daemon: next, url } = await daemon({ runDir, worktreesRoot: root, commitPollMs: 60_000, readyWaitMs: 60_000, listsWaitMs: 60_000 });
      const ready = await (await client(url)).message("ready");
      await next.close();
      const item = ready.archived.find(({ id }) => id === 1);
      return [item?.recorded?.rounds, item !== undefined && "built" in item, crafterNote(item)];
    };
    expect(await restarted()).toEqual([0, false, "Not read"]);
    write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, "# Round 1\n");
    expect(await restarted()).toEqual([1, false, "Built"]);
  });

  it("sends the count of a head that moved only with the reading of that head, though another change tells the clients while the reading waits on git (A8)", async () => {
    const { c, listed, base, worktree } = await started({ commitPollMs: 60_000 });
    await listed((item) => item.buildCommits === 0);
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    commitAll(worktree, "feat: read the person's time zone");
    // The walk of the count is the reading of the new head that gives `buildCommits`, and it waits here while the pin tells every client.
    const held = heldGit(base, THE_COUNT);
    c.send({ type: "readLists", requestId: 1 });
    await c.until(() => held.waiting() || undefined);
    c.send({ type: "setWorkItem", requestId: 2, id: 1, pinned: true });
    const pinned = await c.message("inbox", (m) => m.workItems.some((item) => item.id === 1 && item.pinned));
    expect(pinned.workItems.find((item) => item.id === 1)).toMatchObject({ newCommits: 2, buildCommits: 0 });
    held.release();
    await c.message("done", (m) => m.requestId === 1);
    expect(await listed((item) => item.newCommits === 3)).toMatchObject({ buildCommits: 1 });
    expect(c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems : [])).filter((item) => item.newCommits === 3 && item.buildCommits !== 1)).toEqual([]);
  });

  it("tells every client at once of a count of every commit that changed while the head stayed, beside what it read at that head (A8)", async () => {
    const path = process.env.PATH ?? "";
    let refusal = "";
    const { c, listed } = await started({}, ({ base }) => {
      // A git first on the path that knows no `ahead-behind`, as one older than 2.41, so each count of every commit is a `rev-list --count` of its own, which it refuses while `refuse-count` stands.
      refusal = join(base, "refuse-count");
      writeFileSync(refusal, "");
      mkdirSync(join(base, "old-bin"));
      standIn(join(base, "old-bin", "git"), `if ${READ_OF_THE_BRANCHES}; then exit 1; fi\nif [ -e '${refusal}' ] && case "$*" in "rev-list --encoding=UTF-8 --count "*) true ;; *) false ;; esac; then exit 128; fi\nPATH='${path}' exec git "$@"`);
      process.env.PATH = `${join(base, "old-bin")}:${path}`;
      cleanups.push(() => {
        process.env.PATH = path;
      });
    });
    expect(await listed((item) => item.buildCommits !== undefined)).toMatchObject({ newCommits: null, buildCommits: 0 });
    rmSync(refusal);
    const counted = await c.message("inbox", (m) => m.workItems.some((item) => item.id === 1 && item.newCommits !== null));
    expect(counted.workItems.find((item) => item.id === 1)).toMatchObject({ newCommits: 2, buildCommits: 0 });
  });

  it("gives a null count where git cannot give the commits, says why in the log, and keeps the other facts it read at the head (scenario 10)", async () => {
    const said = logged();
    const { listed } = await started({}, ({ runDir }) => {
      const file = join(runDir, "repositories.json");
      writeFileSync(file, readFileSync(file, "utf8").replace(/"baseCommit":"[0-9a-f]{40}"/u, `"baseCommit":"${"0".repeat(40)}"`));
    });
    const read = await listed((item) => item.buildCommits !== undefined);
    expect(read).toMatchObject({ buildCommits: null, roles: { planning: "framer", implementation: "crafter" } });
    expect(said.filter((line) => line.startsWith("the build's commits of work item 1 were not read:"))).toEqual([expect.stringContaining("0".repeat(40))]);
  });

  it("gives a null count and a null build where git refuses to say either, says why in the log, and draws Not read at the crafter's place until the base moved and git answers (S11 of #590)", async () => {
    const said = logged();
    const path = process.env.PATH ?? "";
    let refusal = "";
    const { c, repo, worktree } = await started({ commitPollMs: 60_000 }, ({ base }) => {
      // A git first on the path that refuses the walk of the count and the list of the paths a head changed, which says whether a build stands (`commit-reads.ts#pathsSinceFork`), as git refuses a repository it cannot read whole, while `refuses` stands, and runs every other command.
      refusal = join(base, "refuses");
      writeFileSync(refusal, "");
      mkdirSync(join(base, "refusing-bin"));
      standIn(join(base, "refusing-bin", "git"), `if [ -e '${refusal}' ] && { { ${THE_COUNT}; } || { [ "$1" = diff ] && case "$*" in *" --name-only "*) true ;; *) false ;; esac; }; }; then echo "fatal: the case's git refuses" >&2; exit 128; fi\nPATH='${path}' exec git "$@"`);
      process.env.PATH = `${join(base, "refusing-bin")}:${path}`;
      cleanups.push(() => {
        process.env.PATH = path;
      });
    });
    const unread = await readNow(c);
    expect([unread.newCommits, unread.buildCommits, unread.buildTaken, unread.built, crafterNote(unread)]).toEqual([2, null, false, null, "Not read"]);
    for (const why of ["the build's commits of work item 1 were not read:", "whether work item 1 holds a build was not read:"]) expect(said.filter((line) => line.startsWith(why))).toEqual([expect.stringContaining("the case's git refuses")]);
    rmSync(refusal);
    // Nothing moved, so nothing is read again.
    expect(crafterNote(await readNow(c))).toBe("Not read");
    write(repo, "main.txt", "The base's own\n");
    commitAll(repo, "feat: the base moves");
    expect(crafterNote(await readNow(c))).toBe("Not started");
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    commitAll(worktree, "feat: read the person's time zone");
    expect(crafterNote(await readNow(c))).toBe("1 commit");
  });
});
