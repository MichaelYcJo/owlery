// layer: daemon
// The build stage of a work item's chain (#54) and the heavy runs a crafter's
// prompt names (#472), as the daemon runs them from `Daemon#startChain`, which
// each case calls through its client. Every session runs on the fake adapter,
// on a temporary repository, and no case starts an agent. What a build left
// that Owlery refuses or commits, and the prompts of a build and a fix pass,
// which the stage's functions decide, stand in `build-stages.test.ts`.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { reviewedSays, stoppedSays, unplannedSays } from "../src/daemon/chain/says";
import type { ChainStage } from "../src/shared/protocol-chain";
import { builds, clean, crafterRouting, fixes, framedForBuild, noted, phaseOf, phaseRecord, planOf, proofs, roles } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TRAILER, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { branchOf, git } from "./repositories";
import { shellQuote } from "../src/daemon/hooks";
import { world } from "./worlds";
import { adds, library, put } from "./submodule-worktrees";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

describe("a work item's chain", () => {
  /** A stage as a chain lists one that ended. */
  const ended = (kind: ChainStage["kind"], round: number, headlessId: number, more: Partial<ChainStage> = {}): ChainStage => ({ kind, round, state: "finished", failure: null, startedAt: NOW, endedAt: NOW, headlessId, refusals: 0, gate: null, ...more });

  describe("the build stage (#54)", () => {
    it("runs a fresh crafter session for each phase in the worktree, follows each with Owlery's commit of the phase's record and its Status cell with the session's id in the trailer, enters each stage in the ledger as the crafter at the build with its phase, ends each process before the records are read, and owes round 1 once every phase is closed (scenarios 2, 3 and 6)", async () => {
      const { adapter, events, started } = noted(roles({ proofer: clean, crafter: builds, crafterSays: () => "The phase is built." }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a);

      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toEqual({ state: "rested", says: reviewedSays(1), since: NOW, stages: [ended("build", 1, 1), ended("build", 2, 2), ended("round", 1, 3)], atEnd: true });
      const plan = `${DIRECTORY}/frame/plan.md`;
      expect(commitsAfterMain(a.worktree).map(({ subject, body, paths }) => [subject, body, paths])).toEqual([
        ["chore: record the frame of the work item", "", [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/frame/design.md`, plan, `${DIRECTORY}/frame/questions.md`, `${DIRECTORY}/routing.md`]],
        ["feat: build part 1", "", ["src/part-1.ts"]],
        ["chore: record phase 1 of the build", `${TRAILER}\nAICD-Built-By: fake-1`, [plan, phaseRecord(1)]],
        ["feat: build part 2", "", ["src/part-2.ts"]],
        ["chore: record phase 2 of the build", `${TRAILER}\nAICD-Built-By: fake-2`, [plan, phaseRecord(2)]],
        ["chore: record review round 1", TRAILER, [`${DIRECTORY}/trail/rounds/round-1.md`]],
      ]);
      // Each Status cell holds the commit the phase's build ended at, and no other line of the plan moved.
      const [first, second] = [git(a.worktree, "rev-parse", "HEAD~4").trim(), git(a.worktree, "rev-parse", "HEAD~2").trim()];
      expect(git(a.worktree, "show", `HEAD~3:${plan}`)).toBe(planOf([`\`${first.slice(0, 8)}\``, ""]));
      expect(git(a.worktree, "show", `HEAD:${plan}`)).toBe(planOf([`\`${first.slice(0, 8)}\``, `\`${second.slice(0, 8)}\``]));
      expect(status(a.worktree)).toEqual([]);
      // Each phase was a session of its own, launched as the crafter at the build in the worktree, and its prompt names its phase, the frame, the decisions and the phase before it.
      expect(started.map(({ role, cwd }) => [role, cwd])).toEqual([
        [{ role: "crafter", stage: "build" }, a.worktree],
        [{ role: "crafter", stage: "build" }, a.worktree],
        [{ role: "proofer", stage: "round" }, a.worktree],
      ]);
      for (const said of ["- The phase: 1 of 2\n", `- The frame: \`${DIRECTORY}/frame/design.md\``, `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``, "- Earlier phase records: none, this is the first phase\n"]) expect(started[0]?.prompt, said).toContain(said);
      for (const said of ["- The phase: 2 of 2, the plan's last\n", `- The phase starts after: \`${first.slice(0, 8)}\`\n`, `- Earlier phase records: \`${phaseRecord(1)}\`\n`]) expect(started[1]?.prompt, said).toContain(said);
      // Each stage's process was stopped and had exited before the next stage started.
      expect(events).toEqual(["start crafter 1", "stop crafter 1", "exit crafter 1", "start crafter 2", "stop crafter 2", "exit crafter 2", "start proofer 3", "stop proofer 3", "exit proofer 3"]);
      const ledger = await c.asked({ type: "readLedger", requestId: 3, workItemId: a.id });
      expect(ledger.type === "ledger" ? ledger.entries.map(({ stage, chain }) => [stage, chain]) : ledger).toEqual([
        [{ role: "crafter", stage: "build" }, { kind: "build", round: 1 }],
        [{ role: "crafter", stage: "build" }, { kind: "build", round: 2 }],
        [{ role: "proofer", stage: "round" }, { kind: "round", round: 1 }],
      ]);
    });

    it("counts each call a build stage's rule refused on its stage, and commits its row, `build N`, in trail/refusals.md with the phase's record (Scope items 1 and 7 of #54)", async () => {
      // The path resolves against the session's working folder, the worktree, so the grant refuses it as outside the worktree.
      const outside = { tool: "Write", action: "write" as const, path: "../outside.txt", text: "../outside.txt" };
      const adapter = roles({ proofer: clean, crafter: builds, crafterSays: () => "The phase is built." }, { asks: (_prompt, role) => (role?.stage === "build" ? [outside] : []) });
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a);

      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(chain.stages.map(({ kind, round, refusals }) => [kind, round, refusals])).toEqual([["build", 1, 1], ["build", 2, 1], ["round", 1, 0]]);
      const refusals = `${DIRECTORY}/trail/refusals.md`;
      const text = readFileSync(join(a.worktree, refusals), "utf8");
      expect(text.split("\n").slice(4)).toEqual(["| build 1 | crafter | Write | writes a file | outside-worktree |", "| build 2 | crafter | Write | writes a file | outside-worktree |", ""]);
      expect(text).not.toContain("outside.txt");
      const plan = `${DIRECTORY}/frame/plan.md`;
      expect(commitsAfterMain(a.worktree).filter(({ subject }) => subject.startsWith("chore: record phase ")).map(({ paths }) => paths)).toEqual([[plan, phaseRecord(1), refusals].sort(), [plan, phaseRecord(2), refusals].sort()]);
    });

    it("fails a phase whose build left a change outside the directory, with the sentence, commits nothing, and at the next start lets the start through and builds the same phase again with the commit it starts after and the draft named; the same change is refused at a start where no failed build is the newest stage, a failed round among them (scenario 8)", async () => {
      let builds_ = 0;
      const leaves = (cwd: string, prompt: string): void => {
        builds_ += 1;
        if (builds_ > 1) {
          git(cwd, "add", "--", "src/draft.ts");
          git(cwd, "commit", "--quiet", "-m", "feat: keep the draft");
          write(cwd, phaseRecord(phaseOf(prompt)), `# Phase 1: ${NAME}\n\n## What this phase found\n\nThe draft holds.\n`);
          return;
        }
        builds(cwd, prompt);
        write(cwd, "src/draft.ts", "export const draft = 1;\n");
      };
      // The proofer answers with no record, so round 1 fails and is the newest stage at the last start.
      const { adapter, started } = noted(roles({ proofer: () => "I read the branch.", crafter: leaves }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a, planOf([""]));
      write(a.worktree, "src/draft.ts", "export const draft = 0;\n");
      expect(await c.startChain(a.id)).toBe("The worktree holds a change no commit holds, at src/draft.ts. A round reads a committed tree: commit the change or remove it first.");
      rmSync(join(a.worktree, "src", "draft.ts"));

      expect(await c.startChain(a.id)).toBe("done");
      const says = stoppedSays("build", 1, "the worktree holds a change no commit holds outside the work item's directory, at src/draft.ts");
      expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says, stages: [{ kind: "build", round: 1, state: "failed" }] });
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject)).toEqual(["chore: record the frame of the work item", "feat: build part 1"]);
      expect(status(a.worktree)).toEqual(["?? src/draft.ts", `?? ${phaseRecord(1)}`].sort());

      expect(await c.startChain(a.id)).toBe("done");
      const stopped = await c.chain(a.id, "stopped");
      expect(stopped.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["build", 1, "failed"], ["build", 1, "finished"], ["round", 1, "failed"]]);
      // The daemon's base is the branch `main`, and the phase starts after the commit the branch last shared with it, whole.
      expect(started[1]?.prompt).toContain([`- The phase starts after: \`${git(a.worktree, "merge-base", "HEAD", "main").trim()}\``, ""].join("\n"));
      // The failed stage's commit is the phase's too, and the next stage is told of it beside the paths it left.
      const part = git(a.worktree, "rev-parse", "HEAD~2").trim();
      expect(started[1]?.prompt).toContain(`\n- \`${part.slice(0, 8)}\` feat: build part 1\n`);
      expect(started[1]?.prompt).toContain(["These paths held a change no commit holds before this stage began. An earlier stage may have left them, and so may the person, and no party has read them. Read each. Keep the change where it belongs to this stage's work, and undo it where it is plainly an earlier stage's draft you do not keep. Leave any other as it stands: undo no change and delete no file you cannot tell is an earlier stage's, and name each you left in your final message. Owlery commits no record of this stage while one outside the work item's directory is left, and the chain then stops on it for the person.", `- \`${phaseRecord(1)}\``, "- `src/draft.ts`"].join("\n"));
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject)).toEqual(["chore: record the frame of the work item", "feat: build part 1", "feat: keep the draft", "chore: record phase 1 of the build"]);
      expect(status(a.worktree)).toEqual([]);
      // Once a stage other than a failed build is the newest, a failed round here, a change no commit holds is refused again.
      write(a.worktree, "src/draft.ts", "export const draft = 2;\n");
      expect(await c.startChain(a.id)).toBe("The worktree holds a change no commit holds, at src/draft.ts. A round reads a committed tree: commit the change or remove it first.");
    });

    it("ends a build that left a new file in a submodule with the command that has the chain pass over it, builds the phase again at each start until that command was run, and then records it (C1 of #2066)", async () => {
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({
        proofer: clean,
        crafter: (cwd, prompt) => {
          if (!existsSync(join(cwd, "src/part-1.ts"))) builds(cwd, prompt);
          put(cwd, "sub/build/x.o");
        },
      }) });
      const a = workItems[0]!;
      framedForBuild(a, planOf([""]));
      adds(a.worktree, library(cleanups));
      const run = async (end: "stopped" | "rested") => {
        expect(await c.startChain(a.id)).toBe("done");
        const { says, stages } = await c.chain(a.id, end);
        return { says, stages: stages.map(({ kind, round, state }) => `${kind} ${String(round)} ${state}`) };
      };
      const command = "git config submodule.sub.ignore untracked";
      const says = stoppedSays("build", 1, `the worktree holds a change no commit holds outside the work item's directory, at sub/build/x.o. It stands in the submodule sub: commit it there. Or run \`${command}\`, and the chain passes over each file git does not track in sub, your own among them, in every work item of the repository`);
      expect(await run("stopped")).toEqual({ says, stages: ["build 1 failed"] });
      expect(await run("stopped")).toEqual({ says, stages: ["build 1 failed", "build 1 failed"] });
      execFileSync("/bin/sh", ["-c", /`(git config [^`]*)`/u.exec(says)?.[1] ?? ""], { cwd: a.worktree });
      expect(await run("rested")).toEqual({ says: reviewedSays(1), stages: ["build 1 failed", "build 1 failed", "build 1 finished", "round 1 finished"] });
    });

    it("rests `unplanned` and runs no stage where the routing names a crafter and the head holds no plan and no build (scenario 10)", async () => {
      const { adapter, started } = noted(roles({ proofer: clean }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
      write(a.worktree, `${DIRECTORY}/routing.md`, crafterRouting(branchOf(a)));
      commitAll(a.worktree, "chore: declare the routing");
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toEqual({ state: "rested", says: unplannedSays(), since: NOW, stages: [] });
      expect(started).toEqual([]);
    });
  });

  describe("the heavy runs a crafter's prompt names (#472)", () => {
    const CONFIG = "agentory/config.json";
    it("names the command of `Tests reading paths` to the crafter of a build and of a fix pass, and the daemon starts it for neither, where a stage before them can have written it (S13 of #314)", async () => {
      const { adapter, started } = noted(roles({ proofer: proofs, crafter: (cwd, prompt) => (prompt.startsWith("The build ") ? builds(cwd, prompt) : fixes(cwd, prompt)) }));
      const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a, planOf([""]));
      // What a program of the worktree would leave once it started.
      const mark = join(made.base, "ran");
      const lister = `touch ${shellQuote(mark)};`;
      write(a.worktree, CONFIG, `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Tests reading paths": lister }, null, 2)}\n`);
      // Paths outside the work item's directory changed since the branch left its base, the file the fix pass fixes among them.
      write(a.worktree, "feature.txt", "A greeting\n");
      commitAll(a.worktree, "chore: name the listing of the test files that read given paths");

      expect(await c.startChain(a.id)).toBe("done");
      expect((await c.chain(a.id, "rested")).stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["build", 1, "finished"], ["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"]]);
      const crafters = started.filter(({ role }) => role?.role === "crafter");
      expect(crafters.map(({ role }) => role?.stage)).toEqual(["build", "fix-pass"]);
      for (const { prompt } of crafters) expect(prompt).toContain(`\`${lister}\`, the command \`Tests reading paths\` of \`${CONFIG}\` names, lists them, and you run it.`);
      expect(existsSync(mark)).toBe(false);
    });
  });
});
