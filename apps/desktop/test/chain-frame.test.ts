// layer: pty
// The frame stage of a work item's chain (#52), as the daemon runs it from
// `Daemon#startChain`, which each case calls through its client. Every
// session runs on the fake adapter, on a temporary repository, and no case
// starts an agent.
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { ChainStop, PARKED_SAYS, chainStoppedSays, framedSays, stoppedSays } from "../src/daemon/chain/says";
import type { Standing } from "../src/daemon/chain/step";
import { isRecordSubject, frameFoot, reframeSubject } from "../src/daemon/chain/record-names";
import { routingText, judgedRoutingText } from "../src/daemon/chain/routing";
import { reframePrompt, TAKES_NO_UNMERGED_WORK } from "../src/daemon/chain/prompts";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import { noted, proofs, roles } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, TRAILER, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { branchOf, git, temporaryRepository } from "./repositories";
import { frameMarkOf, recordFrame, reframeStage } from "../src/daemon/stages-before-build";
import { world } from "./worlds";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { BUNDLE, writeAlone } from "./chain-command-run";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

const HEAD = "c".repeat(40);

const NOTHING: Standing = { rounds: [], openQuestion: false, reversals: [], head: HEAD, base: "main", changed: [], resolved: [], recordsOnly: [], count: null, directory: DIRECTORY, checks: [{ name: "broad gate", command: { config: "Broad gate" } }], beyond: [], gateCommit: null, sinceGate: [], droppedSinceGate: [], inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, verdictCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: null, implementation: null, phases: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], atThird: [], unruled: false, carried: [], built: false, comments: null, batchesAfter: [] };

// Each chain is some tens of git commands and three or more sessions, beside the rest of the suite.
describe("a work item's chain", { timeout: 60_000 }, () => {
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
      const judgment = "```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n";
      const { adapter, started } = noted(fakeAdapter({ pieces: (_prompt, role) => [role?.role === "orchestrator" ? judgment : "The frame is written."], work: (cwd, _prompt, role) => (role?.role === "framer" ? Object.entries(FRAME).forEach(([file, text]) => write(cwd, `${DIRECTORY}/frame/${file}`, text)) : undefined) }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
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

    it("writes under a workflow of the skeleton inspection-alone the frame's batch with the route question of the routes the skeleton holds alone (acceptance row 5)", async () => {
      const judgment = "```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n";
      const { adapter } = noted(fakeAdapter({ pieces: (_prompt, role) => [role?.role === "orchestrator" ? judgment : "The frame is written."], work: (cwd, _prompt, role) => (role?.role === "framer" ? Object.entries(FRAME).forEach(([file, text]) => write(cwd, `${DIRECTORY}/frame/${file}`, text)) : undefined) }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
      const a = workItems[0]!;
      // The workflow's files stand on the base, so the branch holds no build.
      writeAlone(a.repo);
      commitAll(a.repo, "chore: run the repository's work under the workflow alone");
      git(a.worktree, "reset", "--quiet", "--hard", "main");
      write(a.worktree, `${DIRECTORY}/issue.md`, "# Issue #52: a role session frames the work\n");
      write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "stop", answered: TODAY }, 52).replace("| Planning | the session |", "| Planning | framer |"));
      commitAll(a.worktree, "chore: leave the route to the orchestrator under the workflow alone");
      expect(await c.startChain(a.id)).toBe("done");
      await c.chain(a.id, "parked");
      const record = readDecisionRecord(git(a.worktree, "show", `HEAD:${DIRECTORY}/decisions.md`));
      expect(record.questions.map(({ options }) => options.map(({ label }) => label))).toEqual([["Inspection only"]]);
    });

    it("runs a framer session in the worktree, commits the frame it left in one commit with the trailer, enters the stage in the ledger as the framer at the frame, round 0, and rests where the frame is committed and nothing is built; a second start runs no stage (scenarios 2, 4, 7 and 9)", async () => {
      const { adapter, events, started } = framer(FRAME);
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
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
      // The work item was made from an issue, and its framer left no question for the person, so the frame's commit holds a batch that held none.
      expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/decisions.md`)).toContain("\n```iadd\nbatch: none\ngrounds: The framer left no question for the person, and the routing holds no judgment of the route to ask about.\n```\n");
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

    it("commits nothing where the design ends with no framer's mark: the stage fails with the sentence, the files stay in the worktree, and the next start's prompt names them as a draft (scenario 5)", async () => {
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
      expect(started[1]?.prompt).toContain(["An earlier frame stage left these files uncommitted. They are a draft no party read: read it, and rewrite it.", ...drafts.map((file) => `- \`${file}\``)].join("\n"));
    });

    it("commits with the frame of a work item made from an issue its batch, a question for each open row of frame/questions.md a person answers, and the chain parks on it; a row that does not read refuses the frame with its line, and the files stay as the next stage's draft (scenario 3)", async () => {
      const table = (row: string): string => `# Questions for the planner: cleared work\n\n| # | Question | Who can answer | Options & what each implies | Default until answered | Status |\n|---|---|---|---|---|---|\n${row}\n`;
      const asked = { ...FRAME, "questions.md": table("| Q1 | Does the screen keep a draft? | a person | (a) No. (b) Yes. | (a) | open |") };
      const { adapter } = framer(asked);
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      unbuilt(a);
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "parked")).toMatchObject({ state: "parked", stages: [{ kind: "frame", round: 0, state: "finished" }] });
      expect(commitsAfterMain(a.worktree).at(-1)?.paths).toEqual([`${DIRECTORY}/decisions.md`, `${DIRECTORY}/frame/design.md`, `${DIRECTORY}/frame/plan.md`, `${DIRECTORY}/frame/questions.md`]);
      expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/decisions.md`)).toContain(["question: 1", "asks: Does the screen keep a draft?", "grounds: (a) No. (b) Yes.", "by: framer", "asked: batch", "option: `Default` (a)", "default: `Default`", "state: open"].join("\n"));

      const torn = framer({ ...FRAME, "questions.md": table("| Q1 | Does the screen keep a draft? | a person | (a) | open |") });
      const other = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: torn.adapter });
      const b = other.workItems[0]!;
      unbuilt(b);
      const at = head(b.worktree);
      expect(await other.c.startChain(b.id)).toBe("done");
      const says = stoppedSays("frame", 0, `${DIRECTORY}/frame/questions.md does not give the batch its questions: line 5 holds 5 cells, and the table's head 6`);
      expect(await other.c.chain(b.id, "stopped")).toMatchObject({ state: "stopped", says, stages: [{ kind: "frame", round: 0, state: "failed" }] });
      expect(head(b.worktree)).toBe(at);
      expect(status(b.worktree)).toEqual(["design.md", "plan.md", "questions.md"].map((file) => `?? ${DIRECTORY}/frame/${file}`));
    });

    it("refuses the frame of a work item whose judged routing holds a `recommends:` line a hand wrote that names no stage after the batch, with a sentence that names the routing and its line, and commits nothing (#129, round 1 finding 4)", async () => {
      const { adapter } = framer(FRAME);
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      unbuilt(a);
      // The route was left to the orchestrator, which judged it and recommended a model for the rounds; a hand then moved the recommendation to the frame.
      const left = routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }).replace("| Planning | the session |", "| Planning | framer |");
      const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, TODAY, [{ stage: "round", model: "sonnet", grounds: "Small." }]).replace("recommends: round sonnet", "recommends: frame opus");
      write(a.worktree, `${DIRECTORY}/routing.md`, judged);
      commitAll(a.worktree, "chore: record the judgment of the route, edited by hand");
      const at = head(a.worktree);
      const line = judged.split("\n").findIndex((each) => each.startsWith("recommends:")) + 1;
      expect(await c.startChain(a.id)).toBe("done");
      const says = stoppedSays("frame", 0, `${DIRECTORY}/routing.md does not give the batch its questions of a model: line ${String(line)} of the routing recommends a model for \`frame\`, and the orchestrator recommends one for a stage of build, round, fix-pass, inspection or judgment`);
      expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says, stages: [{ kind: "frame", round: 0, state: "failed" }] });
      expect(head(a.worktree)).toBe(at);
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

    it("names in the frame stage's prompt the other work items of the repository with the work item's base branch: the branch, and the directory with whether its head holds a frame, where the branch's head holds that directory's routing (scenario 2, under Q1's default)", async () => {
      const { adapter, started } = framer(FRAME);
      const { c, workItems } = await standing(cleanups, ["Cleared work", "Other work"], { roleAdapter: adapter });
      const [a, other] = [workItems[0]!, workItems[1]!];
      unbuilt(a);
      const otherDirectory = "agentory/threads/1795388800-other-work";
      write(other.worktree, `${otherDirectory}/routing.md`, routingText("1795388800-other-work", branchOf(other), TODAY));
      write(other.worktree, `${otherDirectory}/frame/design.md`, design());
      commitAll(other.worktree, "chore: frame the other work item");
      expect(await c.startChain(a.id)).toBe("done");
      await c.chain(a.id, "rested");
      expect(started[0]?.prompt).toContain(`The other work items of this repository whose base branch is this work item's:\n- \`${branchOf(other)}\`: its directory \`${otherDirectory}\`, with \`frame/design.md\`\n${TAKES_NO_UNMERGED_WORK}\n`);
    });

    it("refuses, with nothing committed, a frame whose mark names another party, one with no mark under its Reframed lines, one that lacks frame/plan.md, one beside a change outside the frame/ folder, and one whose head moved, each with the sentence that names which; and commits a frame whose mark stands above its Reframed lines, with the record of decisions beside it (scenario 5)", async () => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const worktree = made.repo;
      write(worktree, `${DIRECTORY}/routing.md`, framerRouting("main"));
      const at = commitAll(worktree, "chore: declare the routing");
      const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
      const given: Standing = { ...NOTHING, head: at, planning: "framer" };
      const frame = (more: Record<string, string> = {}): void => {
        for (const [file, text] of Object.entries({ ...FRAME, ...more })) write(worktree, `${DIRECTORY}/frame/${file}`, text);
      };
      const refusal = async (): Promise<string> => {
        try {
          await recordFrame(place, given);
          return "committed";
        } catch (error) {
          return `${error instanceof ChainStop ? "ChainStop" : "Error"}: ${error instanceof Error ? error.message : String(error)}`;
        }
      };
      frame({ "design.md": design("Framed 2026-11-29 by the session, before the build.") });
      expect(await refusal()).toBe(`ChainStop: ${DIRECTORY}/frame/design.md's mark names the session, and the routing names the framer as the work item's planner`);
      frame({ "design.md": `${design("Reframed 2026-11-30 by framer, after round 1.")}` });
      expect(await refusal()).toBe(`ChainStop: ${DIRECTORY}/frame/design.md does not end with the framer's mark, \`Framed <date> by framer, before the build.\``);
      frame();
      rmSync(join(worktree, DIRECTORY, "frame", "plan.md"));
      expect(await refusal()).toBe(`ChainStop: the frame stage left no ${DIRECTORY}/frame/plan.md`);
      frame();
      write(worktree, "src/a.ts", "export {};\n");
      expect(await refusal()).toBe("ChainStop: the worktree holds a change no commit holds outside the frame/ folder, at src/a.ts");
      rmSync(join(worktree, "src"), { recursive: true });
      // No refusal so far committed anything.
      expect(head(worktree)).toBe(at);
      write(worktree, "notes.txt", "moved\n");
      git(worktree, "add", "notes.txt");
      git(worktree, "commit", "--quiet", "-m", "chore: move the head");
      expect(await refusal()).toBe(`ChainStop: the worktree's head moved during the frame stage, from ${at.slice(0, 7)} to ${head(worktree).slice(0, 7)}, so the frame stands on another tree than the one its prompt named`);
      git(worktree, "reset", "--quiet", "--hard", at);
      frame({ "design.md": `${design()}\nReframed 2026-11-30 by framer, after round 1.\n` });
      write(worktree, `${DIRECTORY}/decisions.md`, "# Decisions\n");
      expect(await refusal()).toBe("committed");
      // The head holds no issue's record, so the work item was handed over in no request, and its frame writes no batch.
      expect(git(worktree, "show", `HEAD:${DIRECTORY}/decisions.md`)).toBe("# Decisions\n");
      expect(git(worktree, "show", "--name-only", "--format=%s%n%b", "HEAD").trim().split("\n").filter(Boolean)).toEqual(["chore: record the frame of the work item", TRAILER, `${DIRECTORY}/decisions.md`, `${DIRECTORY}/frame/design.md`, `${DIRECTORY}/frame/plan.md`, `${DIRECTORY}/frame/questions.md`]);
      expect(status(worktree)).toEqual([]);
    });

    it("reads the framer's mark as the pull request check reads it: the last line that is not empty and no Reframed line", () => {
      expect(frameMarkOf(design())).toEqual({ when: "2026-11-29", who: "framer" });
      expect(frameMarkOf(`${design()}\r\nReframed 2026-11-30 by framer, after round 2.\r\n\r\n`)).toEqual({ when: "2026-11-29", who: "framer" });
      expect(frameMarkOf("  Framed 2026-11-29   by   framer,   before the build.  ")).toEqual({ when: "2026-11-29", who: "framer" });
      for (const text of ["", "\n\n", design("Framed 2026-11-29 by framer."), design("Framed by framer, before the build."), `${design()}\nA line after the mark.\n`]) expect(frameMarkOf(text), JSON.stringify(text)).toBeNull();
    });

    it("reads the foot of a design as the pull request check does: the framer's mark, and each `Reframed` line under it with its round, the first first, and none above the mark (#55, Scope item 7)", () => {
      const design = ["# Design", "", "Reframed 2026-11-01 by framer, after round 9.", "", "Framed 2026-11-30 by framer, before the build.", "Reframed 2026-12-01 by framer, after round 1.", "", "Reframed 2026-12-02 by framer, after round 3.", ""].join("\n");
      expect(frameFoot(design)).toEqual({
        mark: { when: "2026-11-30", who: "framer" },
        reframes: [
          { when: "2026-12-01", who: "framer", round: "1" },
          { when: "2026-12-02", who: "framer", round: "3" },
        ],
      });
      expect(frameFoot("# Design\n\nReframed 2026-12-01 by framer, after round 1.\n")).toEqual({ mark: null, reframes: [{ when: "2026-12-01", who: "framer", round: "1" }] });
    });

    it("commits a reframe after a round only where the design holds a `Reframed` line by the framer after that round under its mark, with a subject of its own (#55, Scope item 7)", async () => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const worktree = made.repo;
      write(worktree, `${DIRECTORY}/routing.md`, framerRouting("main"));
      for (const [file, text] of Object.entries(FRAME)) write(worktree, `${DIRECTORY}/frame/${file}`, text);
      const at = commitAll(worktree, "chore: declare the routing and frame the work item");
      const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
      const given: Standing = { ...NOTHING, head: at, planning: "framer", framed: true };
      const reframe = async (foot: string): Promise<string> => {
        write(worktree, `${DIRECTORY}/frame/design.md`, `${design()}${foot}`);
        try {
          await recordFrame(place, given, undefined, undefined, 1);
          return "committed";
        } catch (error) {
          return `${error instanceof ChainStop ? "ChainStop" : "Error"}: ${error instanceof Error ? error.message : String(error)}`;
        }
      };
      const missing = `ChainStop: ${DIRECTORY}/frame/design.md holds no \`Reframed <date> by framer, after round 1.\` line under the framer's mark, so the reframe after round 1 is not committed`;
      expect(await reframe("")).toBe(missing);
      expect(await reframe("Reframed 2026-12-01 by framer, after round 2.\n")).toBe(missing);
      expect(await reframe("Reframed 2026-12-01 by the session, after round 1.\n")).toBe(missing);
      expect(head(worktree)).toBe(at);
      expect(await reframe("Reframed 2026-12-01 by framer, after round 1.\n")).toBe("committed");
      expect(git(worktree, "show", "--name-only", "--format=%s%n%b", "HEAD").trim().split("\n").filter(Boolean)).toEqual([reframeSubject(1), TRAILER, `${DIRECTORY}/frame/design.md`]);
      expect([reframeSubject(1), isRecordSubject(reframeSubject(3))]).toEqual(["chore: record the reframe after round 1", true]);
    });

    it("gives the reframe its prompt for the fold, and starts no framer where the worktree holds a change no commit holds outside the frame/ folder that the reframe's commit would refuse (#55, Scope item 7)", async () => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const worktree = made.repo;
      write(worktree, `${DIRECTORY}/routing.md`, framerRouting("main"));
      const at = commitAll(worktree, "chore: declare the routing");
      const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
      const given: Standing = { ...NOTHING, head: at, planning: "framer", framed: true };
      const fold = { round: 2, findings: [1], grounds: "Finding 1 needs a record the frame does not hold." };
      expect((await reframeStage(place, given, fold)).shown).toBe(reframePrompt({ round: 2, worktree, directory: DIRECTORY, findings: [1], grounds: fold.grounds }).shown);
      write(worktree, "src/a.ts", "export {};\n");
      await expect(reframeStage(place, given, fold)).rejects.toThrow("the worktree holds a change no commit holds outside the frame/ folder, at src/a.ts");
    });

    it("owes round 1 and runs no framer where the routing names a framer and the branch holds a build (scenario 10)", async () => {
      const answers: string[] = [];
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: (given) => (answers.push(proofs(given)), answers.at(-1) ?? "") }) });
      const a = workItems[0]!;
      write(a.worktree, `${DIRECTORY}/routing.md`, framerRouting(branchOf(a)));
      commitAll(a.worktree, "chore: declare the work item's routing");
      expect(await c.startChain(a.id)).toBe("done");
      await c.until(() => (answers.length > 0 ? true : undefined));
      expect(c.workItem(a.id)?.chain?.stages[0]).toMatchObject({ kind: "round", round: 1 });
    });
  });
});
