// layer: pty
// How many of a work item's commits are not the records' alone, as the
// daemon sends it in the work item's `buildCommits`
// (`src/daemon/daemon-reads.ts`): read once for each head, at the head's
// commit, with one git process, from the commits the tree's own writers
// made. Every daemon runs on the fake adapter, on a temporary repository,
// and no case starts an agent. The rule each commit is judged by is
// `records-commits.test.ts`'s, and the git that reads the paths is
// `branch-since-base.test.ts`'s.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { judgedRoutingText, routeQuestion, routingText } from "../src/daemon/chain/routing";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withBatchQuestion } from "../src/daemon/decision-record-text";
import { ISSUE_FILE, issueRecordText } from "../src/daemon/issue-record";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { TODAY, commitAll, write } from "./chain-work-item";
import { READ_OF_THE_BRANCHES, cleanups, client, daemon, heldGit, logged, watchedGit } from "./daemon-run";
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

describe("the build's commits", () => {
  /** A daemon on a copy of the world, and a client of it once its `ready` came. */
  async function started(options: { commitPollMs?: number } = {}, change?: (copy: Awaited<ReturnType<typeof handedOver.copy>>) => void) {
    const copy = await handedOver.copy(cleanups);
    change?.(copy);
    const { url } = await daemon({ runDir: copy.runDir, worktreesRoot: copy.root, commitPollMs: options.commitPollMs ?? 20, readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    /** The first work item a list carries that holds the fact `where` asks. */
    const listed = (where: (item: WorkItem) => boolean) => c.until(() => c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems : [])).find(where));
    return { ...copy, c, listed };
  }

  it("counts none of a hand-over's two commits before its frame, the routing with `issue.md` and the route's judgment, though `newCommits` counts both (scenario 1)", async () => {
    const { listed } = await started();
    const read = await listed((item) => item.buildCommits !== undefined);
    expect(read).toMatchObject({ newCommits: 2, buildCommits: 0, roles: { planning: "framer", implementation: "crafter" } });
  });

  it("counts a commit of code beside the records', the base's commit and the merge that brought it, and no commit of the records made after them (scenarios 3 and 4)", async () => {
    const { c, listed, worktree, repo } = await started();
    await listed((item) => item.buildCommits === 0);
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    commitAll(worktree, "feat: read the person's time zone");
    expect(await listed((item) => item.newCommits === 3)).toMatchObject({ buildCommits: 1 });
    write(repo, "main.txt", "main\n");
    commitAll(repo, "chore: on main");
    git(worktree, "merge", "--quiet", "--no-ff", "-m", "Merge main", "main");
    expect(await listed((item) => item.newCommits === 5)).toMatchObject({ buildCommits: 3 });
    write(worktree, `${DIRECTORY}/trail/phases/phase-1.md`, "# Phase 1\n");
    commitAll(worktree, "docs: record phase 1");
    expect(await listed((item) => item.newCommits === 6)).toMatchObject({ buildCommits: 3 });
    expect(c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems.map((item) => item.buildCommits) : [])).filter((count) => count !== undefined)).not.toContain(2);
  });

  it("gives every commit where the worktree holds no records root, as `newCommits` counts them (scenario 5)", async () => {
    const { listed } = await started({}, ({ worktree }) => rmSync(join(worktree, "agentory", "README.md")));
    expect(await listed((item) => item.buildCommits !== undefined)).toMatchObject({ newCommits: 2, buildCommits: 2 });
  });

  it("reads the count with no git process where the head stayed, and with one where it moved, at the head's commit and not at the branch's name (scenario 8)", async () => {
    const { c, listed, base, worktree, baseCommit } = await started({ commitPollMs: 60_000 });
    await listed((item) => item.buildCommits === 0);
    const watched = watchedGit(base);
    /** The git processes a `readLists` started, each as its arguments joined by spaces. */
    let requestId = 1;
    const readOnce = async (): Promise<string[]> => {
      const from = watched.noted().length;
      c.send({ type: "readLists", requestId });
      await c.message("done", (m) => m.requestId === requestId);
      requestId++;
      return watched.noted().slice(from);
    };
    expect(await readOnce()).toEqual([expect.stringMatching(/^for-each-ref --format=.*%\(ahead-behind:/u)]);
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    const head = commitAll(worktree, "feat: read the person's time zone");
    const moved = await readOnce();
    expect(moved.filter((line) => line.startsWith("log ") && line.includes(" --name-only "))).toEqual([`log -z --no-show-signature --no-renames --name-only --diff-merges=first-parent --format=%x00%H ${baseCommit}..${head} --`]);
    expect(await listed((item) => item.newCommits === 3)).toMatchObject({ buildCommits: 1 });
    expect((await readOnce()).filter((line) => line.startsWith("log ") && line.includes(" --name-only "))).toEqual([]);
  });

  it("sends the count of a head that moved only with the reading of that head, though another change tells the clients while the reading waits on git (A8)", async () => {
    const { c, listed, base, worktree } = await started({ commitPollMs: 60_000 });
    await listed((item) => item.buildCommits === 0);
    write(worktree, "src/dates.ts", "export const zone = 'local';\n");
    commitAll(worktree, "feat: read the person's time zone");
    // The log of the paths alone is the reading of the new head that gives `buildCommits`, and it waits here while the pin tells every client.
    const held = heldGit(base, '[ "$1" = log ] && [ "$2" = -z ]');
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
      standIn(join(base, "old-bin", "git"), `if ${READ_OF_THE_BRANCHES}; then exit 1; fi\nif [ "$1" = rev-list ] && [ "$2" = --count ] && [ -e '${refusal}' ]; then exit 128; fi\nPATH='${path}' exec git "$@"`);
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

  it("gives a null count where git cannot give the commits' paths, says why in the log, and keeps the other facts it read at the head (scenario 10)", async () => {
    const said = logged();
    const { listed } = await started({}, ({ runDir }) => {
      const file = join(runDir, "repositories.json");
      writeFileSync(file, readFileSync(file, "utf8").replace(/"baseCommit":"[0-9a-f]{40}"/u, `"baseCommit":"${"0".repeat(40)}"`));
    });
    const read = await listed((item) => item.buildCommits !== undefined);
    expect(read).toMatchObject({ buildCommits: null, roles: { planning: "framer", implementation: "crafter" } });
    expect(said.filter((line) => line.startsWith("the build's commits of work item 1 were not read:"))).toEqual([expect.stringContaining("0".repeat(40))]);
  });

  it("gives a null count, and not the count of every commit, where git counts the commits and refuses their paths (scenario 10)", async () => {
    const said = logged();
    const path = process.env.PATH ?? "";
    const { listed } = await started({}, ({ base }) => {
      // A git first on the path that refuses the log of the paths alone, as git refuses one past the daemon's bound, and runs every other command.
      mkdirSync(join(base, "refusing-bin"));
      standIn(join(base, "refusing-bin", "git"), `if [ "$1" = log ] && [ "$2" = -z ]; then echo "fatal: the case's git refuses the log" >&2; exit 128; fi\nPATH='${path}' exec git "$@"`);
      process.env.PATH = `${join(base, "refusing-bin")}:${path}`;
      cleanups.push(() => {
        process.env.PATH = path;
      });
    });
    expect(await listed((item) => item.buildCommits !== undefined)).toMatchObject({ newCommits: 2, buildCommits: null });
    expect(said.filter((line) => line.startsWith("the build's commits of work item 1 were not read:"))).toEqual([expect.stringContaining("the case's git refuses the log")]);
  });
});
