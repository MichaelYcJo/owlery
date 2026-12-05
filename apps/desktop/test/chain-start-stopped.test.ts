// layer: pty
// A work item's chain that stops: a stage that fails or is stopped, and a
// start the daemon refuses, each through `Daemon#startChain`, which the case
// calls through its client. Every session runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { BASE_NAMED_IN_A_PANE, takenWorkSays } from "../src/daemon/chain/standing";
import { routingText } from "../src/daemon/chain/routing";
import { withBatchQuestion, withDecision, withNoBatch, withQuestion } from "../src/daemon/decision-record-text";
import { STAGE_RANGES_FILE } from "../src/daemon/stage-ranges";
import { builds, planOf, clean, judges, roles } from "./chain-roles";
import { client, standing } from "./chain-run";
import { type Cleanups, NOW, TODAY, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { interruptToolCall, sessionLog } from "./interrupted-turn";
import { branchOf, git, writeStore } from "./repositories";
import { requestBatch } from "../src/shared/batch";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

// Each chain is some tens of git commands and three or more sessions, beside the rest of the suite.
describe("a work item's chain", { timeout: 60_000 }, () => {
  describe("a stage that fails or is stopped", () => {
    /** Two work items whose chains run side by side: the first one's round 1 goes as `first` has it, and the second one's chain is the plain one. */
    const beside = async (options: Parameters<typeof standing>[2]) => {
      const stood = await standing(cleanups, ["Stopped here", "Goes on"], options);
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      return { ...stood, a, b };
    };
    const nameOf = (slug: string): string => `1795388700-${slug}`;
    /** Whether the worktree's branch holds a round record, committed or written. */
    const noRecord = (worktree: string, slug: string): void => {
      expect(existsSync(join(worktree, "agentory", "threads", nameOf(slug), "trail"))).toBe(false);
      expect(commitsAfterMain(worktree).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing"]);
      expect(status(worktree)).toEqual([]);
    };

    it("stops its one chain where a round's session fails: the chain says that round 1 failed and why, no record is written, the other work item's chain is cleared, and a later start runs round 1 again", async () => {
      let failing = true;
      const inner = roles();
      const failed = fakeAdapter({ fail: "result" });
      const { c, a, b } = await beside({ roleAdapter: { ...inner, start: (options, listener) => (failing && options.cwd.endsWith("stopped-here") ? failed.start(options, listener) : inner.start(options, listener)) } });
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.startChain(b.id)).toBe("done");
      const stopped = await c.chain(a.id, "stopped");
      expect(stopped).toEqual({ state: "stopped", says: "Review round 1 failed: the fake adapter was told to fail.", since: NOW, stages: [{ kind: "round", round: 1, state: "failed", failure: "the fake adapter was told to fail", startedAt: NOW, endedAt: NOW, headlessId: stopped.stages[0]?.headlessId, refusals: 0, gate: null }] });
      noRecord(a.worktree, "stopped-here");
      expect((await c.chain(b.id, "rested")).stages.map(({ state }) => state)).toEqual(["finished", "finished", "finished", "finished", "finished", "finished"]);
      failing = false;
      expect(await c.startChain(a.id)).toBe("done");
      const again = await c.chain(a.id, "rested");
      // The stages of the first start stay, and the chain went on from the records: round 1 again.
      expect(again.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["round", 1, "failed"], ["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["gate", 2, "finished"], ["inspection", 2, "finished"], ["pull-request", 2, "finished"]]);
    });

    it("stops its one chain where a client stops a round's session: the chain names the round and what stopped it, no record is written, and the other work item's chain runs to its end", async () => {
      const slow = roles({}, { delayMs: 150 });
      const quick = roles();
      const { c, a, b } = await beside({ roleAdapter: { ...quick, start: (options, listener) => (options.cwd.endsWith("stopped-here") ? slow : quick).start(options, listener) } });
      expect(await c.startChain(a.id)).toBe("done");
      const { headless } = await c.message("headless", (m) => m.headless.workItemId === a.id);
      c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
      expect((await c.chain(a.id, "stopped")).says).toBe("Review round 1 failed: the session was stopped at a request before it finished.");
      noRecord(a.worktree, "stopped-here");
      // The other work item's chain was not started, stopped or refused by it.
      expect(await c.startChain(b.id)).toBe("done");
      await c.chain(b.id, "rested");
    });

    it("stops the chain where a round's session reaches its time limit", async () => {
      const { c, workItems } = await standing(cleanups, ["Stopped here"], { headlessLimitMs: 60, roleAdapter: roles({}, { delayMs: 300 }) });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "stopped");
      expect(chain.says).toBe("Review round 1 failed: the session reached its time limit and was stopped.");
      expect(chain.stages.map(({ state, failure }) => [state, failure])).toEqual([["failed", "the session reached its time limit and was stopped"]]);
      noRecord(a.worktree, "stopped-here");
    });

    it("stops the chain where a round's answer holds no record, and where an archive ends the round's session", async () => {
      let answer = "I read the branch and have nothing to add.";
      const { c, workItems } = await standing(cleanups, ["Stopped here"], { roleAdapter: roles({ proofer: () => answer }, { delayMs: 60 }) });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "stopped");
      expect(chain.says).toBe(`Review round 1 failed: its answer holds no round record: no line of it reads \`# Review round 1: ${nameOf("stopped-here")}\`.`);
      // The session itself finished: it is the stage that failed.
      expect(c.messages.flatMap((m) => (m.type === "headless" && m.headless.id === chain.stages[0]?.headlessId ? [m.headless.state] : [])).at(-1)).toBe("finished");
      noRecord(a.worktree, "stopped-here");

      answer = "still nothing";
      expect(await c.startChain(a.id)).toBe("done");
      const { headless } = await c.message("headless", (m) => m.headless.id !== chain.stages[0]?.headlessId && m.headless.state === "working");
      c.send({ type: "archiveWorkItem", requestId: 3, id: a.id, running: { panes: [], headless: [headless.id] }, chain: true });
      await c.message("done", (m) => m.requestId === 3);
      const archived = await c.until(() => {
        const found = c.workItem(a.id);
        return found?.archivedAt != null && found.chain?.state === "stopped" && found.chain.stages.length === 2 ? found.chain : undefined;
      });
      expect(archived.says).toBe("Review round 1 failed: ended when the work item was archived.");
    });
  });

  describe("a start that is refused", () => {
    /** Asserts that the start was refused with the sentence, and that it started no session and wrote and committed nothing. */
    const refusedWith = async (stood: Awaited<ReturnType<typeof standing>>, id: number, says: string | RegExp, before: { status: string[]; head: string }): Promise<void> => {
      const { c, workItems } = stood;
      const answer = await c.startChain(id);
      if (typeof says === "string") expect(answer).toBe(says);
      else expect(answer).toMatch(says);
      const item = workItems.find((each) => each.id === id);
      if (item === undefined || !existsSync(item.worktree)) return;
      expect({ status: status(item.worktree), head: head(item.worktree) }).toEqual(before);
    };
    const stands = (worktree: string) => ({ status: status(worktree), head: head(worktree) });

    it("refuses a work item it does not list, an archived one and one whose folder is gone", async () => {
      const stood = await standing(cleanups, ["Archived", "Gone"]);
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      await refusedWith(stood, 77, "no work item 77", stands(a.worktree));
      stood.c.send({ type: "archiveWorkItem", requestId: 2, id: a.id, running: { panes: [], headless: [] } });
      await stood.c.message("done", (m) => m.requestId === 2);
      await refusedWith(stood, a.id, `work item ${String(a.id)} is archived, restore it first`, stands(a.worktree));
      rmSync(b.worktree, { recursive: true });
      await refusedWith(stood, b.id, `the folder of work item ${String(b.id)} is gone: ${b.worktree}`, { status: [], head: "" });
      expect(stood.c.messages.some((m) => m.type === "headless")).toBe(false);
    });

    it("refuses a second start while the chain runs, and a start while a headless session of the work item is working or a pane of it says it is working", async () => {
      const stood = await standing(cleanups, ["Busy", "Asked in"], { roleAdapter: roles({}, { delayMs: 200 }) });
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      const { c, d } = stood;
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.startChain(a.id)).toBe(`The chain of work item ${String(a.id)} is already running.`);

      const before = stands(b.worktree);
      await d.startRoleSession(b.id, "Still there?", { role: "proofer", stage: "round" });
      const working = `A session of work item ${String(b.id)} is working, and a round reads a tree nothing is changing. Its chain can start once the session has finished.`;
      await refusedWith(stood, b.id, working, before);
      await c.message("headless", (m) => m.headless.workItemId === b.id && m.headless.state === "finished");
      c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 5, workItemId: b.id });
      const { session } = await c.message("started");
      d.agentEvent(session.id, "UserPromptSubmit", {});
      await c.until(() => (c.messages.some((m) => m.type === "inbox" && m.sessions.some((each) => each.id === session.id && each.state === "working")) ? true : undefined));
      await refusedWith(stood, b.id, working, before);
      // Only the session the case started and the first chain's stages ever started.
      expect(new Set(c.messages.flatMap((m) => (m.type === "headless" && m.headless.workItemId === b.id ? [m.headless.id] : []))).size).toBe(1);
      expect(c.workItem(b.id)?.chain).toBeNull();
    });

    it("starts the chain of a work item whose one working pane's turn the person interrupted, read from its session log, where the start was refused while the pane worked", async () => {
      const stood = await standing(cleanups, ["Interrupted"], { roleAdapter: roles() });
      const a = stood.workItems[0]!;
      const { c, d } = stood;
      c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 1, workItemId: a.id });
      const { session } = await c.message("started");
      const paneIs = (state: string) => c.until(() => (c.messages.some((m) => m.type === "inbox" && m.sessions.some((each) => each.id === session.id && each.state === state)) ? true : undefined));
      d.agentEvent(session.id, "UserPromptSubmit", {});
      await paneIs("working");
      await refusedWith(stood, a.id, `A session of work item ${String(a.id)} is working, and a round reads a tree nothing is changing. Its chain can start once the session has finished.`, stands(a.worktree));
      // The person presses Esc during the pane's Bash call, and the pane's process stays.
      await interruptToolCall(d, session.id, sessionLog(cleanups));
      await paneIs("waiting");
      expect(await c.startChain(a.id)).toBe("done");
    });

    it("refuses a work item with no branch yet, with what makes one, and writes nothing", async () => {
      const stood = await standing(cleanups, ["No branch yet"], { branchless: true });
      const a = stood.workItems[0]!;
      await refusedWith(stood, a.id, "The work item has no branch yet. Owlery makes one at the first commit in its worktree, or when it is renamed.", stands(a.worktree));
    });

    it("refuses a worktree that is not on the work item's branch, and one with a merge under way", async () => {
      const stood = await standing(cleanups, ["Detached"]);
      const a = stood.workItems[0]!;
      git(a.worktree, "checkout", "--quiet", "--detach");
      await refusedWith(stood, a.id, `Owlery cannot commit a record in the worktree now: the worktree is not on the branch ${a.branch}.`, stands(a.worktree));
      git(a.worktree, "checkout", "--quiet", branchOf(a));
      writeFileSync(join(git(a.worktree, "rev-parse", "--absolute-git-dir").trim(), "MERGE_HEAD"), `${head(a.worktree)}\n`);
      await refusedWith(stood, a.id, "Owlery cannot commit a record in the worktree now: a merge is under way in the worktree.", stands(a.worktree));
    });

    it("refuses a worktree that holds a tracked file with a change no commit holds, or an untracked file, outside the work item's directory, and takes one whose only such file is inside it", async () => {
      const stood = await standing(cleanups, ["Changed"], { roleAdapter: roles() });
      const a = stood.workItems[0]!;
      writeFileSync(join(a.worktree, "feature.txt"), "A greeting, changed\n");
      await refusedWith(stood, a.id, "The worktree holds a change no commit holds, at feature.txt. A round reads a committed tree: commit the change or remove it first.", stands(a.worktree));
      writeFileSync(join(a.worktree, "notes.txt"), "notes\n");
      await refusedWith(stood, a.id, "The worktree holds a change no commit holds, at feature.txt and 1 more. A round reads a committed tree: commit the change or remove it first.", stands(a.worktree));
      git(a.worktree, "checkout", "--quiet", "--", "feature.txt");
      await refusedWith(stood, a.id, "The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first.", stands(a.worktree));
      rmSync(join(a.worktree, "notes.txt"));
      // With no directory of the work item yet, a file under the records root is outside it too.
      write(a.worktree, "agentory/threads/9-other/notes.md", "notes\n");
      await refusedWith(stood, a.id, /^The worktree holds a change no commit holds, at agentory\/threads\/9-other\/notes\.md\./u, stands(a.worktree));
      rmSync(join(a.worktree, "agentory/threads/9-other"), { recursive: true });
      // Inside the work item's directory a file no commit holds refuses nothing.
      write(a.worktree, "agentory/threads/1795388700-changed/routing.md", routingText("1795388700-changed", branchOf(a), TODAY));
      commitAll(a.worktree, "chore: declare the routing by hand");
      write(a.worktree, "agentory/threads/1795388700-changed/notes.md", "notes\n");
      expect(await stood.c.startChain(a.id)).toBe("done");
      await stood.c.chain(a.id, "rested");
    });

    it("refuses a worktree with no records root, and one in which two directories name the branch", async () => {
      const bare = await standing(cleanups, ["Rootless"], { root: false });
      const a = bare.workItems[0]!;
      await refusedWith(bare, a.id, "The worktree holds no place for work records, so a round's record has nowhere to stand. Set up the records in the repository, and bring them onto this branch.", stands(a.worktree));

      const stood = await standing(cleanups, ["Twice named"]);
      const b = stood.workItems[0]!;
      write(b.worktree, "agentory/threads/1-one/routing.md", routingText("1-one", branchOf(b), TODAY));
      write(b.worktree, "agentory/threads/2-two/routing.md", routingText("2-two", branchOf(b), TODAY));
      commitAll(b.worktree, "chore: declare the routing twice");
      await refusedWith(stood, b.id, `Two directories of the worktree's records name the branch ${b.branch}: agentory/threads/1-one and agentory/threads/2-two. Owlery cannot tell which is the work item's.`, stands(b.worktree));
    });

    it("refuses a worktree whose records stand in the earlier form, a root of it in place of the records root or the work item's own directory under one, with the sentence that names the chain command's `migrate`", async () => {
      const migrate = "The chain command's `migrate` moves them to IADD's forms in one commit on this branch; run it in the worktree, and commit nothing else with it. An inspection cleared before the move lapses at the move's commit, since the move changes paths outside each work item's closing records, and a work item inspected on the move's commit is cleared.";
      const bare = await standing(cleanups, ["Earlier root"], { root: false });
      const a = bare.workItems[0]!;
      write(a.worktree, "seal/README.md", "# What AgenticSeal maintains in seal/\n");
      write(a.worktree, "seal/config.json", '{ "Broad gate": "true" }\n');
      commitAll(a.worktree, "chore: the plugin's root");
      await refusedWith(bare, a.id, `The worktree's work records stand in seal/, in the form the AgenticSeal plugin wrote, which Owlery reads no record of. ${migrate}`, stands(a.worktree));

      const stood = await standing(cleanups, ["Kept under the earlier root"]);
      const b = stood.workItems[0]!;
      write(b.worktree, "seal/threads/1-kept/routing.md", routingText("1-kept", branchOf(b), TODAY));
      commitAll(b.worktree, "chore: the routing a merge left under the earlier root");
      await refusedWith(stood, b.id, `This work item's records stand in seal/threads/1-kept/, in the form the AgenticSeal plugin wrote, and the branch's records root is agentory/. ${migrate}`, stands(b.worktree));
    });

    it("refuses a work item with no base commit, and one whose branch holds no commit after its base", async () => {
      const stood = await standing(cleanups, ["No base", "Nothing new"]);
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      // The run folder as a build before the base commit was recorded wrote it, read by a second daemon.
      await stood.d.close();
      writeFileSync(join(stood.runDir, "work-items.json"), JSON.stringify(stood.workItems.map(({ baseCommit: _baseCommit, ...item }, index) => (index === 0 ? item : { ...item, baseCommit: head(b.worktree) }))));
      rmSync(join(stood.runDir, "repositories.json"), { force: true });
      const c = await client(await stood.start(), cleanups);
      await c.message("ready");
      const second = { ...stood, c };
      await refusedWith(second, a.id, "The work item records no commit its branch was cut at, so a round has no base to read the branch against.", stands(a.worktree));
      await refusedWith(second, b.id, "The branch holds no commit after its base, so a round has nothing to read.", stands(b.worktree));
    });

    it("refuses a work item whose branch left its base, with a sentence that names the commit it was cut at and says how a base is named, and writes nothing: a branch reset onto a line that does not hold that commit", async () => {
      const stood = await standing(cleanups, ["Moved"]);
      const a = stood.workItems[0]!;
      // Another line from the repository's first commit, with the records root brought onto it, which does not hold the commit the work item's branch was cut at.
      git(stood.made.repo, "checkout", "--quiet", "-b", "aside", "main~1");
      git(stood.made.repo, "checkout", "--quiet", "main", "--", "agentory");
      write(stood.made.repo, "aside.txt", "Aside\n");
      const aside = commitAll(stood.made.repo, "feat: aside");
      git(stood.made.repo, "checkout", "--quiet", "main");
      git(a.worktree, "reset", "--quiet", "--hard", aside);
      write(a.worktree, "feature.txt", "A greeting\n");
      commitAll(a.worktree, "feat: greet again");
      await refusedWith(stood, a.id, `The branch no longer holds ${a.baseCommit.slice(0, 7)}, the commit its chain reads it against, so a round has no base to read the branch against. ${BASE_NAMED_IN_A_PANE}`, stands(a.worktree));
    });

    it("refuses a work item whose branch merged another work item's branch that the base does not hold, with the sentence that names the merge, the commit it took and its work item, and writes nothing (scenario 6 of #457)", async () => {
      const stood = await standing(cleanups, ["Took"]);
      const a = stood.workItems[0]!;
      // The work item's routing, committed with its own trailer, which names no other work item.
      write(a.worktree, `agentory/threads/1795388700-took/routing.md`, routingText("1795388700-took", branchOf(a), TODAY));
      git(a.worktree, "add", "agentory");
      git(a.worktree, "commit", "--quiet", "-m", "chore: declare the routing by hand", "-m", "IADD-Routing: 1795388700-took");
      // Another work item's branch from `main`, whose commit carries its routing trailer.
      git(stood.made.repo, "checkout", "--quiet", "-b", "other", "main");
      write(stood.made.repo, "other.txt", "Other\n");
      git(stood.made.repo, "add", "other.txt");
      // Committed a minute after the work item's own commit, so that commit is the oldest the reading lists, as it is where a branch is merged after it was made.
      execFileSync("git", ["commit", "--quiet", "-m", "feat: other", "-m", "IADD-Routing: 1795388800-other"], { cwd: stood.made.repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } });
      const taken = head(stood.made.repo);
      git(stood.made.repo, "checkout", "--quiet", "main");
      git(a.worktree, "merge", "--quiet", "--no-ff", "-m", "merge other", "other");
      const merge = head(a.worktree);
      await refusedWith(stood, a.id, takenWorkSays({ at: merge, commit: taken, workItem: "1795388800-other" }), stands(a.worktree));
    });

    it("refuses where the adapter does not declare both features of a role, and where the work item's record holds an open question", async () => {
      const lacking = await standing(cleanups, ["No role"], { roleAdapter: fakeAdapter({ features: ["role-tools"] }) });
      const a = lacking.workItems[0]!;
      await refusedWith(lacking, a.id, "the fake adapter cannot launch a role: it does not declare permission-requests", stands(a.worktree));

      const stood = await standing(cleanups, ["Parked"], { roleAdapter: roles() });
      const b = stood.workItems[0]!;
      const directory = "agentory/threads/1795388700-parked";
      write(b.worktree, `${directory}/routing.md`, routingText("1795388700-parked", branchOf(b), TODAY));
      commitAll(b.worktree, "chore: declare the routing by hand");
      write(b.worktree, `${directory}/decisions.md`, withQuestion("", { asks: "May the pass change the protocol?", grounds: "The frame names no such change.", by: "crafter" }));
      await refusedWith(stood, b.id, "The work item waits for the answers to its open questions. Answer them first.", stands(b.worktree));
      // A record that stands and cannot be read refuses the start with the reader's own reason.
      rmSync(join(b.worktree, directory, "decisions.md"));
      symlinkSync(join(b.worktree, "feature.txt"), join(b.worktree, directory, "decisions.md"));
      await refusedWith(stood, b.id, /decisions\.md is a link, and Owlery reads it only as a file of its own/u, stands(b.worktree));
      expect(stood.c.messages.some((m) => m.type === "headless")).toBe(false);
      expect(stood.c.workItem(b.id)?.chain).toBeNull();
    });

    it("refuses a work item whose record holds an open question of its batch, and one whose request's other work item holds one, each with its sentence, and neither once the batch is answered", async () => {
      const stood = await standing(cleanups, ["Asked", "Handed over with it", "Apart"], { roleAdapter: roles() });
      const [a, b, apart] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      const route = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [{ label: "Whole Owl Chain", implies: "" }, { label: "Inspection only", implies: "" }], default: "Whole Owl Chain" };
      for (const [item, name] of [[a, "1795388700-asked"], [b, "1795388701-handed-over-with-it"], [apart, "1795388702-apart"]] as const) {
        write(item.worktree, `agentory/threads/${name}/routing.md`, routingText(name, branchOf(item), TODAY));
        commitAll(item.worktree, "chore: declare the routing by hand");
      }
      // The record of the batch stands written and not committed, as a creation's daemon leaves it until the commit of its turn.
      write(a.worktree, "agentory/threads/1795388700-asked/decisions.md", withBatchQuestion("", route));
      write(b.worktree, "agentory/threads/1795388701-handed-over-with-it/decisions.md", withNoBatch("", "The person chose the route in the form, and the route runs no design stage."));
      // The third holds an open question of the batch in a request of its own, so it holds neither of the two.
      write(apart.worktree, "agentory/threads/1795388702-apart/decisions.md", withBatchQuestion("", route));
      // The run folder as a creation of the first two from two issues leaves it, read by a second daemon.
      await stood.d.close();
      writeStore(stood.runDir, stood.made.repo, stood.workItems.map(({ id, title, createdAt, worktree, baseCommit, baseBranch, branch }) => ({ id, title, createdAt, worktree, baseCommit, baseBranch, branch, ownsBranch: true, request: id === apart.id ? 2 : 1 })));
      const c = await client(await stood.start(), cleanups);
      await c.message("ready");
      const second = { ...stood, c };
      await refusedWith(second, a.id, "The work item waits for the answers of its batch, on the question screen.", stands(a.worktree));
      await refusedWith(second, b.id, "The work item waits for its request's answers: Asked.", stands(b.worktree));
      // The lists carry the grounds of a batch that held no question, and nothing of it for a work item whose batch held one.
      expect([c.workItem(b.id)?.noBatch, c.workItem(a.id)?.noBatch]).toEqual(["The person chose the route in the form, and the route runs no design stage.", undefined]);
      c.send({ type: "answerBatch", requestId: 50, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: "Whole Owl Chain" }] });
      await c.message("done", (m) => m.requestId === 50);
      // The route answered is the one the routing holds, and no block leaves it to the orchestrator, so the routing is the one it was.
      expect(readFileSync(join(a.worktree, "agentory/threads/1795388700-asked/routing.md"), "utf8")).toBe(routingText("1795388700-asked", branchOf(a), TODAY));
      expect(await c.startChain(b.id)).toBe("done");
      expect(await c.startChain(a.id)).toBe("done");
      // Each holds its batch and the batch holds no open question, so neither waits for the other, and each runs its round.
      for (const item of [a, b]) {
        const ended = await c.until(() => {
          const chain = c.workItem(item.id)?.chain;
          return chain !== null && chain !== undefined && chain.state !== "running" ? chain : undefined;
        });
        expect(ended.stages.map(({ kind, round }) => [kind, round]), item.title).toContainEqual(["round", 1]);
      }
    });

    /** Two work items of one request, each with a routing committed by hand and the record given, written and not committed, read by a second daemon from a run folder that holds the request, and the person's ranges given where `ranges` names any. */
    const handedOver = async (roleAdapter: ReturnType<typeof roles>, given: { routing: (name: string, branch: string) => string; issue: boolean; record: string | null }[], ranges: object | null = null) => {
      const stood = await standing(cleanups, ["Framed first", "Still framing"], { roleAdapter });
      const names = ["1795388700-framed-first", "1795388701-still-framing"];
      for (const [at, item] of stood.workItems.entries()) {
        const { routing, issue, record } = given[at]!;
        const name = names[at]!;
        write(item.worktree, `agentory/threads/${name}/routing.md`, routing(name, branchOf(item)));
        if (issue) write(item.worktree, `agentory/threads/${name}/issue.md`, "# Issue #7: start from an issue\n");
        commitAll(item.worktree, "chore: declare the routing by hand");
        if (record !== null) write(item.worktree, `agentory/threads/${name}/decisions.md`, record);
      }
      await stood.d.close();
      writeStore(stood.runDir, stood.made.repo, stood.workItems.map(({ id, title, createdAt, worktree, baseCommit, baseBranch, branch }) => ({ id, title, createdAt, worktree, baseCommit, baseBranch, branch, ownsBranch: true, request: 1 })));
      if (ranges !== null) writeFileSync(join(stood.runDir, STAGE_RANGES_FILE), JSON.stringify(ranges));
      const c = await client(await stood.start({ roleAdapter }), cleanups);
      await c.message("ready");
      return { ...stood, c, names };
    };
    const NONE = withNoBatch("", "The person chose the route in the form, and the route runs no design stage.");
    const plain = (name: string, branch: string): string => routingText(name, branch, TODAY);

    it("refuses a work item that holds its batch while another of its request holds none yet, with the third sentence, and runs the other's judgment of its route meanwhile, whose commit writes its route question, as it does while the first holds an open question of its batch (scenario 14), and after it the question of the model the judgment recommends from the stages' models the daemon gave it (#129, scenario 12)", async () => {
      let asked = "";
      const orchestrator = (prompt: string): string => {
        if (!prompt.startsWith("The judgment of the route")) return judges(prompt);
        asked = prompt;
        return "```iadd\nroute: whole\ngrounds: The issue names a change of the protocol.\n```\n\n```iadd\nrecommend: round\nmodel: sonnet\ngrounds: The rounds read one heading.\n```\n";
      };
      const left = (name: string, branch: string): string => routingText(name, branch, TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }, 7);
      const stood = await handedOver(roles({ orchestrator }), [
        { routing: plain, issue: true, record: NONE },
        // A record that holds a decision and no batch is still no batch.
        { routing: left, issue: true, record: withDecision("", { kind: "scope", decided: "The issue's words stand.", grounds: "The issue names them." }) },
      ], { judgment: { highest: "sonnet" } });
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      await refusedWith(stood, a.id, "The work item waits for its request's other work items to be framed: Still framing.", stands(a.worktree));
      // The first now waits on an open question of its own batch, and the second, which holds none, is refused by neither.
      write(a.worktree, `agentory/threads/${stood.names[0]!}/decisions.md`, withBatchQuestion("", { asks: "Does the screen keep a draft?", grounds: "The issue says nothing of a draft.", by: "framer" }));
      await refusedWith(stood, a.id, "The work item waits for the answers of its batch, on the question screen.", stands(a.worktree));
      expect(await stood.c.startChain(b.id)).toBe("done");
      const judged = await stood.c.chain(b.id, "parked");
      expect(judged.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["route", 0, "finished"]]);
      const record = git(b.worktree, "show", `HEAD:agentory/threads/${stood.names[1]!}/decisions.md`);
      expect(record).toContain("\nasks: Which route does this work item take?\ngrounds: The issue names a change of the protocol.\nby: orchestrator\nasked: batch\nsets: route\n");
      expect(record).toContain("\ndefault: `Whole Owl Chain`\nstate: open\n");
      expect(asked).toContain("\n- `round`, the proofer's: ");
      // The person's range reaches the stages' models the daemon gives the judgment (#699).
      expect(asked).toContain("\n- `judgment`, the orchestrator's: `sonnet`, the nearest end of the person's range for the stage, which the default stood outside; its range is Sonnet and below, so your choice is applied\n");
      expect(record).toContain('\nasks: Which model does "Review rounds" run on?\ngrounds: The rounds read one heading.\nby: orchestrator\nasked: batch\nsets: model round\n');
    });

    it("gives a work item whose chain stops before its batch a request of its own, so once it starts again its judgment and its open route question hold no work item of the request it left, and its batch is ready in its own request; a work item whose chain stops after its batch keeps its request (scenario 14)", async () => {
      // The orchestrator first names no route it chooses among, which stops the judgment, and then the whole Owl Chain.
      let named = "none";
      const orchestrator = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? `\`\`\`iadd\nroute: ${named}\ngrounds: The issue names a change of the protocol.\n\`\`\`\n` : judges(prompt));
      const left = (name: string, branch: string): string => routingText(name, branch, TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }, 7);
      // The proofer leaves no round record, so the first's round fails and its chain stops after its batch.
      const stood = await handedOver(roles({ orchestrator, proofer: () => "The round is read." }), [
        { routing: plain, issue: true, record: NONE },
        { routing: left, issue: true, record: null },
      ]);
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      expect(await stood.c.startChain(b.id)).toBe("done");
      expect((await stood.c.chain(b.id, "stopped")).stages.map(({ kind, state }) => [kind, state])).toEqual([["route", "failed"]]);
      // The stop gave the second a request of its own, and the first keeps the request they were handed over in.
      const own = stood.c.workItem(b.id)?.request ?? null;
      expect(stood.c.workItem(a.id)?.request).toBe(1);
      expect(own).not.toBeNull();
      expect(own).not.toBe(1);
      // The second starts again: its judgment writes its route question, which stands open in its own request.
      named = "whole";
      expect(await stood.c.startChain(b.id)).toBe("done");
      await stood.c.chain(b.id, "parked");
      expect(stood.c.workItem(b.id)?.request).toBe(own);
      // The first is held by nothing of the second, and runs its round. Its chain stops there, after its batch, which is part of its request's answers, so it keeps its request.
      expect(await stood.c.startChain(a.id)).toBe("done");
      const ended = await endedOf(stood.c, a.id);
      expect([ended.state, ended.stages.map(({ kind, round, state }) => [kind, round, state])]).toEqual(["stopped", [["round", 1, "failed"]]]);
      expect(stood.c.workItem(a.id)?.request).toBe(1);
      // The lists carry the second's question once the daemon has read its record again.
      const listed = (): NonNullable<ReturnType<typeof stood.c.workItem>>[] => [a, b].flatMap(({ id }) => stood.c.workItem(id) ?? []);
      await stood.c.until(() => (requestBatch(listed(), own ?? 0).ready ? true : undefined));
      expect(requestBatch(listed(), own ?? 0)).toMatchObject({ workItems: [{ id: b.id }], framing: [], open: 1, ready: true });
      expect(requestBatch(listed(), 1)).toMatchObject({ workItems: [{ id: a.id }], open: 0, ready: false });
    });

    it("gives a work item whose chain was stored stopped in its request and holds no batch a request of its own at the next daemon's start, before any client reads it, so the request it left holds no other work item for it, and a later start gives it no other; one that holds its batch and one archived keep theirs (scenario 14)", async () => {
      const stood = await standing(cleanups, ["Framed first", "Still framing", "Archived"], { roleAdapter: roles() });
      const [a, b, archived] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      const left = (name: string, branch: string): string => routingText(name, branch, TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }, 7);
      for (const [item, name, routing] of [[a, "1795388700-framed-first", plain], [b, "1795388701-still-framing", left], [archived, "1795388702-archived", plain]] as const) {
        write(item.worktree, `agentory/threads/${name}/routing.md`, routing(name, branchOf(item)));
        write(item.worktree, `agentory/threads/${name}/issue.md`, "# Issue #7: start from an issue\n");
        commitAll(item.worktree, "chore: declare the routing by hand");
      }
      write(a.worktree, "agentory/threads/1795388700-framed-first/decisions.md", NONE);
      // A store whose three work items stand in one request, each chain stored stopped. The first holds its batch, and the third, which holds none, is archived. A chain stored running keeps its request, since the daemon's end cut it and the next daemon starts it again (#55, Scope item 8): `chain-handover-cut.test.ts` holds that.
      await stood.d.close();
      writeStore(stood.runDir, stood.made.repo, stood.workItems.map(({ id, title, createdAt, worktree, baseCommit, baseBranch, branch }) => ({ id, title, createdAt, worktree, baseCommit, baseBranch, branch, ownsBranch: true, request: 1 })));
      const file = join(stood.runDir, "repositories.json");
      const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain: unknown; archivedAt: number | null }[] }[] };
      for (const item of store.repositories[0]?.workItems ?? []) {
        item.chain = { state: "stopped", says: "The chain stopped: the orchestrator's judgment of the route failed.", since: NOW, stages: [] };
        if (item.id === archived.id) item.archivedAt = NOW;
      }
      writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
      const requestsIn = (): Record<number, number | null> => Object.fromEntries((JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; request: number | null }[] }[] }).repositories[0]?.workItems.map(({ id, request }) => [id, request]) ?? []);
      const first = await stood.start({ roleAdapter: roles() });
      // The first lists a client reads already hold the second in a request of its own, as the store does.
      const c = await client(first, cleanups);
      const ready = await c.message("ready");
      const own = ready.workItems.find(({ id }) => id === b.id)?.request ?? null;
      expect([ready.workItems.find(({ id }) => id === a.id)?.request, own === null || own === 1, ready.workItems.find(({ id }) => id === b.id)?.chain?.state]).toEqual([1, false, "stopped"]);
      expect(requestsIn()).toEqual({ [a.id]: 1, [b.id]: own, [archived.id]: 1 });
      // The first is held by nothing of the second, and runs its round.
      expect(await c.startChain(a.id)).toBe("done");
      expect((await endedOf(c, a.id)).stages.map(({ kind, round }) => [kind, round])).toContainEqual(["round", 1]);
      // A later daemon on the same store finds the second alone in its request, and gives it no other.
      await first.d.close();
      const later = await client(await stood.start({ roleAdapter: roles() }), cleanups);
      expect((await later.message("ready")).workItems.find(({ id }) => id === b.id)?.request).toBe(own);
      expect(requestsIn()).toEqual({ [a.id]: 1, [b.id]: own, [archived.id]: 1 });
    });

    /** The batch the daemon writes before the build, as `decisions.md` holds it. */
    const BEFORE_BUILD = "\n```iadd\nbatch: none\ngrounds: No step before the build asked the person: the records owed no judgment of the route and no frame.\n```\n";
    /** The chain of a work item once it no longer runs. */
    const endedOf = (c: Awaited<ReturnType<typeof client>>, id: number) =>
      c.until(() => {
        const chain = c.workItem(id)?.chain;
        return chain !== null && chain !== undefined && chain.state !== "running" ? chain : undefined;
      });

    it("writes before its round the batch of a work item of a request whose records owe no step that writes one, in a commit of its record alone, and rests with the hold's sentence while the other work item holds no batch, which then refuses each start of it; the other's start is not refused for it, and once the other holds its batch with no open question, the first starts with no word and runs round 1 (scenario 14; #55, Scope item 4)", async () => {
      const stood = await handedOver(roles(), [
        { routing: plain, issue: true, record: null },
        { routing: plain, issue: false, record: null },
      ]);
      const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
      const [first, second] = stood.names as [string, string];
      const at = head(a.worktree);
      expect(await stood.c.startChain(a.id)).toBe("done");
      expect(await stood.c.chain(a.id, "rested")).toMatchObject({ says: "The work item waits for its request's other work items to be framed: Still framing.", stages: [] });
      // One commit after the head the start read, of the record alone, which holds the batch with its grounds.
      expect(git(a.worktree, "log", "--format=%s", `${at}..HEAD`).trim().split("\n")).toEqual(["chore: record that no step before the build asked the person"]);
      expect(commitsAfterMain(a.worktree).at(-1)?.paths).toEqual([`agentory/threads/${first}/decisions.md`]);
      expect(git(a.worktree, "show", `HEAD:agentory/threads/${first}/decisions.md`)).toContain(BEFORE_BUILD);
      await refusedWith(stood, a.id, "The work item waits for its request's other work items to be framed: Still framing.", stands(a.worktree));
      // The first holds its batch now, so the second's start is not refused for it; its own chain writes its batch, finds nothing of its request open, and runs round 1.
      expect(await stood.c.startChain(b.id)).toBe("done");
      expect((await endedOf(stood.c, b.id)).stages.map(({ kind, round }) => [kind, round])).toContainEqual(["round", 1]);
      expect(git(b.worktree, "show", `HEAD:agentory/threads/${second}/decisions.md`)).toContain(BEFORE_BUILD);
      // The second's batch was the last of the request's, so the first, which rested on the hold, starts by itself (`daemon-chain-start.ts#ChainStartSubject.startRequest`).
      expect(await stood.c.until(() => (stood.c.workItem(a.id)?.chain?.stages.some(({ kind, round }) => kind === "round" && round === 1) ? true : undefined))).toBe(true);
      expect((await endedOf(stood.c, a.id)).stages.map(({ kind, round }) => [kind, round])).toContainEqual(["round", 1]);
    });

    it("writes before its round the batch of a work item that holds none and owes a round where its request holds no other work item, and runs round 1, since nothing of the request waits on it", async () => {
      const stood = await standing(cleanups, ["Alone"], { roleAdapter: roles() });
      const a = stood.workItems[0]!;
      write(a.worktree, "agentory/threads/1795388700-alone/routing.md", plain("1795388700-alone", branchOf(a)));
      commitAll(a.worktree, "chore: declare the routing by hand");
      await stood.d.close();
      writeStore(stood.runDir, stood.made.repo, stood.workItems.map(({ id, title, createdAt, worktree, baseCommit, baseBranch, branch }) => ({ id, title, createdAt, worktree, baseCommit, baseBranch, branch, ownsBranch: true, request: 1 })));
      const c = await client(await stood.start(), cleanups);
      await c.message("ready");
      expect(await c.startChain(a.id)).toBe("done");
      expect((await endedOf(c, a.id)).stages.map(({ kind, round }) => [kind, round])).toContainEqual(["round", 1]);
      const subjects = commitsAfterMain(a.worktree).map(({ subject }) => subject);
      expect(subjects.indexOf("chore: record that no step before the build asked the person")).toBe(subjects.indexOf("chore: record review round 1") - 1);
      expect(git(a.worktree, "show", "HEAD:agentory/threads/1795388700-alone/decisions.md")).toContain(BEFORE_BUILD);
    });

    it("writes before a phase's build the batch of a work item that holds none and whose routing names a crafter, and builds the phase after it, on a branch whose plan a person committed after a commit outside the directory, which is the phase's start (Scope items 7 and 10 of #54)", async () => {
      const stood = await standing(cleanups, ["Alone"], { roleAdapter: roles({ proofer: clean, crafter: builds }) });
      const a = stood.workItems[0]!;
      write(a.worktree, "agentory/threads/1795388700-alone/routing.md", plain("1795388700-alone", branchOf(a)).replace("| Implementation | the session |", "| Implementation | crafter |"));
      commitAll(a.worktree, "chore: declare the routing by hand");
      // The plan in a commit of its own, which changes nothing outside the frame's folder, so it is the phase's start.
      write(a.worktree, "agentory/threads/1795388700-alone/frame/plan.md", planOf([""]));
      commitAll(a.worktree, "chore: record the plan by hand");
      await stood.d.close();
      writeStore(stood.runDir, stood.made.repo, stood.workItems.map(({ id, title, createdAt, worktree, baseCommit, baseBranch, branch }) => ({ id, title, createdAt, worktree, baseCommit, baseBranch, branch, ownsBranch: true, request: 1 })));
      const c = await client(await stood.start(), cleanups);
      await c.message("ready");
      expect(await c.startChain(a.id)).toBe("done");
      expect((await endedOf(c, a.id)).stages.map(({ kind, round }) => [kind, round]).slice(0, 2)).toEqual([["build", 1], ["round", 1]]);
      const subjects = commitsAfterMain(a.worktree).map(({ subject }) => subject);
      const batch = subjects.indexOf("chore: record that no step before the build asked the person");
      expect(subjects.slice(batch, batch + 4)).toEqual(["chore: record that no step before the build asked the person", "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
    });
  });
});
