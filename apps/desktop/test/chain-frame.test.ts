// layer: daemon
// The frame stage of a work item's chain (#52), as the daemon runs it from
// `Daemon#startChain`, which each case calls through its client. Every
// session runs on the fake adapter, on a temporary repository, and no case
// starts an agent. The frame's commit, its prompt and the reframe, which the
// stage's functions decide, stand in `stages-before-build.test.ts`, and the
// framer's mark, the frame's batch and the work items its prompt names beside
// the work item (`src/daemon/stages-before-build.ts#workItemsBeside`) in
// `frame-batch.test.ts`.
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { PARKED_SAYS, chainStoppedSays, framedSays, stoppedSays } from "../src/daemon/chain/says";
import { routingText } from "../src/daemon/chain/routing";
import { TAKES_NO_UNMERGED_WORK } from "../src/daemon/chain/prompts";
import { issueRecordText } from "../src/daemon/issue-record";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import { BUNDLE } from "./chain-command-run";
import { noted } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, TRAILER, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { branchOf, git } from "./repositories";
import { removeFolder } from "./remove-folder";
import { adds, library, put } from "./submodule-worktrees";
import { STATE_MS } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));
/** The work items `Cleared work` and `Other work`, built once for the file. */
const pairWork = world(() => stageWorld("built", ["Cleared work", "Other work"]));

describe("a work item's chain", () => {
  /** A stage as a chain lists one that ended. */
  const ended = (kind: ChainStage["kind"], round: number, headlessId: number, more: Partial<ChainStage> = {}): ChainStage => ({ kind, round, state: "finished", failure: null, startedAt: NOW, endedAt: NOW, headlessId, refusals: 0, gate: null, ...more });

  describe("the frame stage (#52)", () => {
    /** The routing a first start writes, with `Planning` `framer`, as the handover to the daemon's chain writes it. */
    const framerRouting = (branch: string): string => routingText(NAME, branch, TODAY).replace("| Planning | the session |", "| Planning | framer |");
    /** The design a framer writes, with its mark as its last line unless `mark` gives another. */
    const design = (mark = "Framed 2026-11-29 by framer, before the build."): string => `# Design: cleared work\n\n## Rule changes\n\n- nothing\n  why: the work changes no rule.\n\n${mark}\n`;
    /** A framer that writes the frame's files given into the `frame/` folder of the work item's directory in its worktree, then answers with a short report. */
    const framer = (files: Record<string, string>) =>
      noted(fakeAdapter({ pieces: (_prompt, role) => [role?.role === "framer" ? "The frame is written." : "The fix pass is done."], work: (cwd, _prompt, role) => (role?.role === "framer" ? Object.entries(files).forEach(([file, text]) => write(cwd, `${DIRECTORY}/frame/${file}`, text)) : undefined) }));
    const FRAME = { "design.md": design(), "plan.md": "# Implementation Plan: cleared work\n", "questions.md": "# Questions for the planner: cleared work\n" };
    /** The work item at its base again, with its routing naming a framer and the issue it was picked from committed, and no build: the branch as a handover leaves it. */
    function unbuilt(a: { worktree: string; baseCommit?: string | null; branch?: string | null }): void {
      git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
      write(a.worktree, `${DIRECTORY}/routing.md`, framerRouting(branchOf(a as { branch: string | null })));
      write(a.worktree, `${DIRECTORY}/issue.md`, "# Issue #52: a role session frames the work\n");
      commitAll(a.worktree, "chore: declare the routing of the work item made from issue #52, and record the issue");
    }

    it("goes on from the orchestrator's judgment of a route left to it, made with nothing built, to the frame where the routing names a framer, with no rest between them, and parks on the frame's batch, which asks the route judged (#55, Scope item 3)", async () => {
      const judgment = "```aicd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n";
      const { adapter, started } = noted(fakeAdapter({ pieces: (_prompt, role) => [role?.role === "orchestrator" ? judgment : "The frame is written."], work: (cwd, _prompt, role) => (role?.role === "framer" ? Object.entries(FRAME).forEach(([file, text]) => write(cwd, `${DIRECTORY}/frame/${file}`, text)) : undefined) }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, request: 1 });
      const a = workItems[0]!;
      unbuilt(a);
      write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "stop", answered: TODAY }, 52).replace("| Planning | the session |", "| Planning | framer |"));
      commitAll(a.worktree, "chore: leave the route to the orchestrator");
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "parked");
      expect([chain.says, chain.stages.map(({ kind, round, state }) => [kind, round, state])]).toEqual([PARKED_SAYS, [["route", 0, "finished"], ["frame", 0, "finished"]]]);
      expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator", "framer"]);
      expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/decisions.md`)).toContain("\nasks: Which route does this work item take?\n");
    });

    it("runs a framer session in the worktree, commits the frame it left in one commit with the trailer, enters the stage in the ledger as the framer at the frame, round 0, and rests where the frame is committed and nothing is built; a second start runs no stage (scenarios 2, 4, 7 and 9)", async () => {
      const { adapter, events, started } = framer(FRAME);
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, request: 1 });
      const a = workItems[0]!;
      unbuilt(a);

      expect(await c.startChain(a.id)).toBe("done");
      const rested: Chain = { state: "rested", says: framedSays(), since: NOW, stages: [ended("frame", 0, 1)] };
      expect(await c.chain(a.id, "rested")).toEqual(rested);
      expect(commitsAfterMain(a.worktree).map(({ subject, body, paths }) => [subject, body, paths])).toEqual([
        ["chore: declare the routing of the work item made from issue #52, and record the issue", "", [`${DIRECTORY}/issue.md`, `${DIRECTORY}/routing.md`]],
        ["chore: record the frame of the work item", TRAILER, [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/frame/design.md`, `${DIRECTORY}/frame/plan.md`, `${DIRECTORY}/frame/questions.md`]],
      ]);
      expect(status(a.worktree)).toEqual([]);
      for (const [file, text] of Object.entries(FRAME)) expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/frame/${file}`), file).toBe(text);
      // The work item was handed over from an issue, and its framer left no question for the person, so the frame's commit holds a batch that held none.
      expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/decisions.md`)).toContain("\n```aicd\nbatch: none\ngrounds: The framer left no question for the person, and the routing holds no judgment of the route to ask about.\n```\n");
      // The session was launched as the framer at the frame, in the worktree, and its prompt names the issue's record, the directory and the frame/ folder.
      expect(started.map(({ role, cwd }) => [role, cwd])).toEqual([[{ role: "framer", stage: "frame" }, a.worktree]]);
      for (const said of [`- The work item's directory: \`${DIRECTORY}\``, `- The folder you write the frame in: \`${DIRECTORY}/frame/\``, `- The issue: \`${DIRECTORY}/issue.md\``, "The folder holds no file an earlier frame stage left."]) expect(started[0]?.prompt, said).toContain(said);
      // The stage's process was stopped and had exited before the chain rested.
      expect(events).toEqual(["start framer 1", "stop framer 1", "exit framer 1"]);
      const ledger = await c.asked({ type: "readLedger", requestId: 3, workItemId: a.id });
      expect(ledger.type === "ledger" ? ledger.entries.map(({ stage, chain }) => [stage, chain]) : ledger).toEqual([[{ role: "framer", stage: "frame" }, { kind: "frame", round: 0 }]]);

      // The frame is committed and nothing is built, so a second start rests again and starts no session.
      const at = head(a.worktree);
      const before = c.messages.length;
      expect(await c.startChain(a.id)).toBe("done");
      await c.until(() => (c.messages.slice(before).some((m) => m.type === "inbox" && m.workItems[0]?.chain?.state === "running") ? true : undefined));
      expect(await c.chain(a.id, "rested")).toEqual(rested);
      expect([head(a.worktree), started.length]).toEqual([at, 1]);
    });

    it("commits nothing where the design ends with no framer's mark: the stage fails with the sentence, the files stay in the worktree, and the next start's prompt names them as a draft and says why (scenario 5)", async () => {
      const { adapter, started } = framer({ ...FRAME, "design.md": design("Drafted, and not marked.") });
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      unbuilt(a);
      const at = head(a.worktree);

      expect(await c.startChain(a.id)).toBe("done");
      const says = stoppedSays("frame", 0, `${DIRECTORY}/frame/design.md does not end with the framer's mark, \`Framed <date> by framer, before the build.\``);
      expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says, stages: [{ kind: "frame", round: 0, state: "failed" }] });
      expect(head(a.worktree)).toBe(at);
      const drafts = ["design.md", "plan.md", "questions.md"].map((file) => `${DIRECTORY}/frame/${file}`);
      expect(status(a.worktree)).toEqual(drafts.map((file) => `?? ${file}`));
      for (const file of drafts) expect(existsSync(join(a.worktree, file)), file).toBe(true);

      expect(await c.startChain(a.id)).toBe("done");
      await c.until(() => (started.length === 2 ? true : undefined));
      // The first is told of no stage before it, and the second why the first's frame was refused (#2059).
      expect(started.map(({ prompt }) => prompt.split("\n").filter((line) => line.startsWith("- The chain's last frame stage stopped: ")))).toEqual([[], [`- The chain's last frame stage stopped: ${DIRECTORY}/frame/design.md does not end with the framer's mark, \`Framed <date> by framer, before the build.\`. Read why before you hand back your answer.`]]);
      expect(started[1]?.prompt).toContain(["An earlier frame stage left these files uncommitted. They are a draft no party read: read it, and rewrite it.", ...drafts.map((file) => `- \`${file}\``)].join("\n"));
    });

    it("tells the next framer why a frame was refused over a new file in a submodule, without the command that has the chain pass over the file, which is the person's to run (#2059, #2066)", async () => {
      // The first framer alone leaves the file.
      const { adapter, started } = noted(fakeAdapter({ pieces: () => ["The frame is written."], work: (cwd) => {
        for (const [file, text] of Object.entries(FRAME)) write(cwd, `${DIRECTORY}/frame/${file}`, text);
        if (started.length === 1) put(cwd, "sub/x.o");
      } }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      // The base holds the submodule, so its commit is no build of the branch.
      git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
      adds(a.worktree, library(cleanups));
      git(a.worktree, "update-ref", "refs/heads/main", "HEAD");
      unbuilt({ ...a, baseCommit: "main" });
      expect(await c.startChain(a.id)).toBe("done");
      const { says } = await c.chain(a.id, "stopped");
      const refused = `the worktree holds a change no commit holds outside the frame/ folder, at sub/x.o. It stands in the submodule sub: commit it there`;
      expect(says).toContain(`${refused}. Or run \`git config submodule.sub.ignore untracked\`, and `);
      rmSync(join(a.worktree, "sub/x.o"));
      expect(await c.startChain(a.id)).toBe("done");
      await c.until(() => (started.length === 2 ? true : undefined));
      expect(started[1]?.prompt.split("\n").filter((line) => line.startsWith("- The chain's last frame stage stopped: "))).toEqual([`- The chain's last frame stage stopped: ${refused}. Read why before you hand back your answer.`]);
      expect(started[1]?.prompt).not.toContain("git config");
    });

    it("keeps, shows and hands the next framer no key of the person's shell files where the login shell gives no claude a session starts from: the stage fails with the lookup's sentence, which the daemon's files, its messages and the next prompt carry without the alias's text and without what the shell printed (H2 of #2099)", async () => {
      const home = realpathSync(mkdtempSync(join(tmpdir(), "owlery-frame-shell-")));
      cleanups.push(() => removeFolder(home));
      const { adapter, started } = noted(claudeAdapter({ SHELL: "/bin/zsh", HOME: home, PATH: "/usr/bin:/bin" }, { bundleDir: BUNDLE, rulesDir: join(home, "roles"), lookupTimeoutMs: STATE_MS }));
      const { c, d, runDir, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      unbuilt(a);
      const failures: string[] = [];
      for (const [file, says] of [
        ["alias claude='claude --api-key sk-SECRET'", "answers claude with an alias that Owlery cannot read as the path of one file, as `type claude` in a terminal shows"],
        ["set -x\nexport ANTHROPIC_API_KEY=sk-SECRET\nexit 3", "It ended with the exit code 3. Run `echo | /bin/zsh -l -i -c 'echo ok' | cat` in a terminal"],
        // The Mac's own files put /usr/local/bin on a login shell's PATH, where a claude of the machine may stand.
        ["export PATH=/usr/bin:/bin", "claude was not found by the login shell (/bin/zsh)"],
      ] as const) {
        writeFileSync(join(home, ".zshrc"), `${file}\n`);
        expect(await c.startChain(a.id)).toBe("done");
        const stage = await c.until(() => {
          const chain = c.messages.flatMap((m) => (m.type === "inbox" ? [m.workItems[0]?.chain] : [])).at(-1);
          return chain?.state === "stopped" && chain.stages.at(-1)?.failure?.includes(says) ? chain.stages.at(-1) : undefined;
        });
        failures.push(stage?.failure ?? "");
      }
      // The second and the third framer are told why the one before them stopped.
      expect(started.map(({ prompt }) => failures.map((failure) => prompt.includes(`- The chain's last frame stage stopped: ${failure}`)))).toEqual([[false, false, false], [true, false, false], [false, true, false]]);
      expect(JSON.stringify([c.messages, started])).not.toContain("sk-SECRET");
      await d.close();
      const kept = readdirSync(runDir, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => readFileSync(join(entry.parentPath, entry.name), "utf8"));
      expect(kept.some((text) => text.includes("answers claude with an alias"))).toBe(true);
      expect(kept.filter((text) => text.includes("sk-SECRET"))).toEqual([]);
    });

    it("starts no framer where the worktree holds a change no commit holds in the work item's directory outside the frame/ folder that the frame's commit would refuse: the chain lists no stage, commits nothing, and stops with the commit's sentence (scenario 13)", async () => {
      const { adapter, started } = framer(FRAME);
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      unbuilt(a);
      const at = head(a.worktree);
      write(a.worktree, `${DIRECTORY}/gaps.md`, "# Closing memo\n");

      expect(await c.startChain(a.id)).toBe("done");
      const says = chainStoppedSays(`the worktree holds a change no commit holds outside the frame/ folder, at ${DIRECTORY}/gaps.md`);
      expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says, stages: [] });
      expect(started).toEqual([]);
      expect(head(a.worktree)).toBe(at);
      expect(status(a.worktree)).toEqual([`?? ${DIRECTORY}/gaps.md`]);
      const ledger = await c.asked({ type: "readLedger", requestId: 3, workItemId: a.id });
      expect(ledger.type === "ledger" ? ledger.entries : ledger).toEqual([]);
    });

    it("names in the frame stage's prompt the other work items of the repository with the work item's base branch: the branch, and the directory with the issue its record names and whether its head holds a frame, where the branch's head holds that directory's routing (scenario 2, under Q1's default; P2 of #917)", async () => {
      const { adapter, started } = framer(FRAME);
      const { c, workItems } = await standing(cleanups, ["Cleared work", "Other work"], { world: pairWork, roleAdapter: adapter });
      const [a, other] = [workItems[0]!, workItems[1]!];
      unbuilt(a);
      const otherDirectory = "agentory/threads/1795388800-other-work";
      write(other.worktree, `${otherDirectory}/routing.md`, routingText("1795388800-other-work", branchOf(other), TODAY));
      write(other.worktree, `${otherDirectory}/frame/design.md`, design());
      write(other.worktree, `${otherDirectory}/issue.md`, issueRecordText({ number: 12, url: "https://github.com/owner/repo/issues/12", title: "Read the plan", state: "open", labels: [], assignees: [], updatedAt: "", body: "", author: null, createdAt: "2026-12-14T10:00:00Z", comments: [] }, NOW));
      commitAll(other.worktree, "chore: frame the other work item");
      expect(await c.startChain(a.id)).toBe("done");
      await c.chain(a.id, "rested");
      expect(started[0]?.prompt).toContain(`The other work items of this repository whose base branch is this work item's:\n- \`${branchOf(other)}\`: issue #12, its directory \`${otherDirectory}\`, with \`frame/design.md\`\n${TAKES_NO_UNMERGED_WORK}\n`);
    });
  });
});
