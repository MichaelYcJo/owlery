// layer: pty
// The build stage of a work item's chain (#54) and the heavy runs a crafter's
// prompt names (#472), as the daemon runs them from `Daemon#startChain`, which
// each case calls through its client. Every session runs on the fake adapter,
// on a temporary repository, and no case starts an agent.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { ChainBase } from "../src/daemon/chain/standing";
import { ChainStop, chainStoppedSays, reviewedSays, stoppedSays, unplannedSays } from "../src/daemon/chain/says";
import type { Standing } from "../src/daemon/chain/step";
import { ROUTE_CHANGE_SUBJECT } from "../src/daemon/chain/record-names";
import { changedInView } from "../src/daemon/chain/routing";
import type { ChainStage } from "../src/shared/protocol-chain";
import { builds, crafterRouting, framedFiles, framedForBuild, phaseOf, phaseRecord, planOf, askBlock, clean, noted, roles } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, TRAILER, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { branchOf, git, temporaryRepository } from "./repositories";
import { type Lists, buildStage, fixPassStage, recordBuild, runsSince } from "../src/daemon/build-stages";
import { runListing } from "../src/daemon/gate";
import { shellQuote } from "../src/daemon/hooks";
import { world } from "./worlds";
import { standIn } from "./stand-ins";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

const HEAD = "c".repeat(40);

const NOTHING: Standing = { rounds: [], openQuestion: false, reversals: [], head: HEAD, base: "main", changed: [], resolved: [], recordsOnly: [], count: null, directory: DIRECTORY, checks: [{ name: "broad gate", command: { config: "Broad gate" } }], beyond: [], gateCommit: null, sinceGate: [], droppedSinceGate: [], inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, verdictCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: null, implementation: null, phases: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], atThird: [], unruled: false, carried: [], built: false, comments: null, batchesAfter: [] };

/** The base a chain reads a branch against, as a commit, the way the daemon reads a work item's base commit. */
const baseAt = (commit: string): ChainBase => ({ named: commit, commit, reads: commit, branch: null });
/** A runner of the listing for a stage whose records root names no listing: a call of it fails the case. */
const NO_LISTING: Lists = () => Promise.reject(new Error("the stage ran a listing its records root names none of"));

// Each chain is some tens of git commands and three or more sessions, beside the rest of the suite.
describe("a work item's chain", { timeout: 60_000 }, () => {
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
        ["chore: record phase 1 of the build", `${TRAILER}\nIADD-Built-By: fake-1`, [plan, phaseRecord(1)]],
        ["feat: build part 2", "", ["src/part-2.ts"]],
        ["chore: record phase 2 of the build", `${TRAILER}\nIADD-Built-By: fake-2`, [plan, phaseRecord(2)]],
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

    it("commits nothing where Owlery refuses what a build left, each with the sentence that names which: no id, no commit of the phase, a head that left the prompt's, a change outside the directory, no phase record or one with no heading, a commit of the phase or a change no commit holds that touches a record the build does not write, `issue.md` among them, whether the stage asks or not and whichever stage of the phase made the commit; and commits a phase whose answer asks and whose record stands, and gives its questions, and gives them with only the records checked where it left no record (scenario 7)", async () => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const worktree = made.repo;
      // The base the phase's line is read from: the commit before the frame's.
      const base = head(worktree);
      write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main"));
      for (const [file, text] of Object.entries(framedFiles(planOf(["", ""])))) write(worktree, `${DIRECTORY}/${file}`, text);
      write(worktree, `${DIRECTORY}/issue.md`, "# Issue #54: a role session builds what the design says\n");
      const at = commitAll(worktree, "chore: record the frame of the work item");
      const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
      const given: Standing = { ...NOTHING, head: at, base, implementation: "crafter", phases: [{ phase: 1, open: true, commit: null }, { phase: 2, open: true, commit: null }] };
      const step = { is: "build" as const, phase: 1, of: 2, last: false };
      const FOUND = `# Phase 1: ${NAME}\n\n## What this phase found\n\nNothing.\n`;
      const refusal = async (answer = "The phase is built.", builtBy: string | null = "s-1"): Promise<string> => {
        try {
          const { asks } = await recordBuild(place, given, step, { answer, builtBy });
          return asks.length === 0 ? "committed" : `committed, asking ${String(asks.length)}`;
        } catch (error) {
          return `${error instanceof ChainStop ? "ChainStop" : "Error"}: ${error instanceof Error ? error.message : String(error)}`;
        }
      };
      /** A commit of the stage's own, of one file of code alone. */
      const code = (file = "src/part.ts"): string => {
        write(worktree, file, "export {};\n");
        git(worktree, "add", "--", file);
        git(worktree, "commit", "--quiet", "-m", "feat: build the part");
        return head(worktree);
      };
      const asked = `I cannot build past one question.\n\n${askBlock({ asks: "Which greeting?", grounds: "The frame names none." })}`;
      // The stage's prompt is refused before any session where a change no commit holds touches a record the build does not write, as the record's commit would be.
      write(worktree, `${DIRECTORY}/routing.md`, "# Rewritten\n");
      await expect(buildStage(place, given, step, baseAt(base), NO_LISTING)).rejects.toThrow(new ChainStop(`the worktree holds a change no commit holds to a record the build does not write, at ${DIRECTORY}/routing.md`));
      git(worktree, "checkout", "--quiet", "--", ".");
      // A records root that names no listing has none run, and the prompt says so (S5 of #472).
      const first = (await buildStage(place, given, step, baseAt(base), NO_LISTING)).shown;
      expect(first).toContain(`- The phase starts after: \`${base}\`\n`);
      expect(first).toContain("\nNo command lists the test files that read given paths: `Tests reading paths` of `agentory/config.json` names none.\n");
      // A Status cell that names a commit the branch's line does not follow with that phase's record commit stops the build before any session, since the phase after it has no start to be read from.
      const closedByHand: Standing = { ...given, phases: [{ phase: 1, open: false, commit: at.slice(0, 8) }, { phase: 2, open: true, commit: null }] };
      await expect(buildStage(place, closedByHand, { ...step, phase: 2, last: true }, baseAt(base), NO_LISTING)).rejects.toThrow(new ChainStop(`the Status cell of phase 1 in ${DIRECTORY}/frame/plan.md names \`${at.slice(0, 8)}\`, and the branch's line holds no \`chore: record phase 1 of the build\` right after it`));
      // A question with no phase record is given back once the records are checked: the phase is owed again after the ruling.
      expect(await refusal(asked, null)).toBe("committed, asking 1");
      expect(head(worktree)).toBe(at);
      write(worktree, phaseRecord(1), FOUND);
      expect(await refusal("The phase is built.", null)).toBe("ChainStop: its session named no id a verdict block can name, and the phase's record commit names the session that built it");
      expect(await refusal("The phase is built.", "two words")).toBe("ChainStop: its session named no id a verdict block can name, and the phase's record commit names the session that built it");
      // The phase starts at the base: the frame's commit wrote the routing beside the plan, so it is no start, and its subject leaves it out of the phase's commits as Owlery's.
      expect(await refusal()).toBe(`ChainStop: the phase holds no commit of the build after ${base.slice(0, 7)}, where it starts`);
      // A commit that carries a subject of Owlery's and changes a path outside the directory is the crafter's, and the next stage's prompt names it among the phase's commits.
      write(worktree, "src/own.ts", "export {};\n");
      git(worktree, "add", "--", "src/own.ts");
      git(worktree, "commit", "--quiet", "-m", "chore: record the person's answers");
      const own = head(worktree);
      expect((await buildStage(place, { ...given, head: own }, step, baseAt(base), NO_LISTING)).shown).toContain(`\n- \`${own.slice(0, 8)}\` chore: record the person's answers\n`);
      git(worktree, "reset", "--quiet", "--hard", at);
      // A stage that commits its code and a change to the plan is refused for that commit, though the plan's newest commit is then its own: the stage's own commits are the phase's whatever the start (round 1, finding 2, as the fold after its fix pass settles it).
      write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["", "", ""]));
      git(worktree, "add", "--", `${DIRECTORY}/frame/plan.md`);
      git(worktree, "commit", "--quiet", "-m", "feat: plan a third part");
      code("src/planned.ts");
      expect(await refusal()).toBe(`ChainStop: a commit of the phase changed a record the build does not write, at ${DIRECTORY}/frame/plan.md`);
      git(worktree, "reset", "--quiet", "--hard", at);
      // A stage that commits one change to the plan and to the routing is refused for it, and so is every later stage of the phase, before its session and at its record: a commit of the plan beside another record is no start, so it stays among the phase's commits (round 2, finding 1).
      write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["", "", ""]));
      write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main").replace("| Review | through the review chain |", "| Review | straight to the PR |"));
      git(worktree, "add", "--", `${DIRECTORY}/frame/plan.md`, `${DIRECTORY}/routing.md`);
      git(worktree, "commit", "--quiet", "-m", "feat: plan a third part and skip the rounds");
      const planAndRoute = `a commit of the phase changed a record the build does not write, at ${DIRECTORY}/frame/plan.md and 1 more`;
      expect(await refusal()).toBe(`ChainStop: ${planAndRoute}`);
      const next: Standing = { ...given, head: head(worktree) };
      await expect(buildStage(place, next, step, baseAt(base), NO_LISTING)).rejects.toThrow(new ChainStop(planAndRoute));
      code("src/next.ts");
      await expect(recordBuild(place, next, step, { answer: "The phase is built.", builtBy: "s-2" })).rejects.toThrow(new ChainStop(planAndRoute));
      git(worktree, "reset", "--quiet", "--hard", at);
      // A head on another line than the prompt's, from the commit before it.
      git(worktree, "checkout", "--quiet", "-b", "aside", `${at}~1`);
      const aside = code("src/aside.ts");
      expect(await refusal()).toBe(`ChainStop: the worktree's head ${aside.slice(0, 7)} does not descend from ${at.slice(0, 7)}, the head its prompt named`);
      git(worktree, "checkout", "--quiet", "main");
      code();
      write(worktree, "src/loose.ts", "export {};\n");
      expect(await refusal()).toBe("ChainStop: the worktree holds a change no commit holds outside the work item's directory, at src/loose.ts");
      rmSync(join(worktree, "src", "loose.ts"));
      rmSync(join(worktree, phaseRecord(1)));
      expect(await refusal()).toBe(`ChainStop: the build left no ${phaseRecord(1)}`);
      write(worktree, phaseRecord(1), `# Phase 1: ${NAME}\n\n\`\`\`\n## What this phase found\n\`\`\`\n`);
      expect(await refusal()).toBe(`ChainStop: ${phaseRecord(1)} holds no heading \`## What this phase found\``);
      write(worktree, phaseRecord(1), FOUND);
      for (const file of ["routing.md", "decisions.md", "issue.md", "frame/plan.md", "trail/rounds/round-1.md"]) {
        write(worktree, `${DIRECTORY}/${file}`, "# Rewritten\n");
        expect(await refusal(), file).toBe(`ChainStop: the worktree holds a change no commit holds to a record the build does not write, at ${DIRECTORY}/${file}`);
        git(worktree, "checkout", "--quiet", "--", ".");
        git(worktree, "clean", "--quiet", "-f", "--", `${DIRECTORY}/trail/rounds`);
      }
      const before = head(worktree);
      write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main").replace("| Review | through the review chain |", "| Review | straight to the PR |"));
      commitAll(worktree, "chore: skip the rounds");
      const changedRouting = `a commit of the phase changed a record the build does not write, at ${DIRECTORY}/routing.md`;
      expect(await refusal()).toBe(`ChainStop: ${changedRouting}`);
      // A stage that asks is refused where the phase changed such a record, and so is a later stage of the phase, whose prompt names the head after that commit (round 1, finding 2).
      rmSync(join(worktree, phaseRecord(1)));
      expect(await refusal(asked, null)).toBe(`ChainStop: ${changedRouting}`);
      const later: Standing = { ...given, head: head(worktree) };
      await expect(buildStage(place, later, step, baseAt(base), NO_LISTING)).rejects.toThrow(new ChainStop(changedRouting));
      code("src/later.ts");
      write(worktree, phaseRecord(1), FOUND);
      await expect(recordBuild(place, later, step, { answer: "The phase is built.", builtBy: "s-2" })).rejects.toThrow(new ChainStop(changedRouting));
      git(worktree, "reset", "--quiet", "--hard", before);
      // No refusal committed anything, and the record of phase 1 stands uncommitted.
      expect(git(worktree, "log", "-1", "--format=%s").trim()).toBe("feat: build the part");
      write(worktree, phaseRecord(1), FOUND);
      write(worktree, `${DIRECTORY}/frame/keep-1.txt`, "a kept line\n");
      expect(await refusal(asked)).toBe("committed, asking 1");
      expect(git(worktree, "show", "--name-only", "--format=%s%n%b", "HEAD").trim().split("\n").filter(Boolean)).toEqual(["chore: record phase 1 of the build", TRAILER, "IADD-Built-By: s-1", `${DIRECTORY}/frame/keep-1.txt`, `${DIRECTORY}/frame/plan.md`, phaseRecord(1)]);
      expect(git(worktree, "show", `HEAD:${DIRECTORY}/frame/plan.md`)).toBe(planOf([`\`${before.slice(0, 8)}\``, ""]));
      expect(status(worktree)).toEqual([]);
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
      expect(started[1]?.prompt).toContain(["- The phase starts after: `main`", ""].join("\n"));
      // The failed stage's commit is the phase's too, and the next stage is told of it beside the paths it left.
      const part = git(a.worktree, "rev-parse", "HEAD~2").trim();
      expect(started[1]?.prompt).toContain(`\n- \`${part.slice(0, 8)}\` feat: build part 1\n`);
      expect(started[1]?.prompt).toContain(["An earlier stage of this phase left these paths uncommitted. They are a draft no party has read: read it, then keep or undo each.", `- \`${phaseRecord(1)}\``, "- `src/draft.ts`"].join("\n"));
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject)).toEqual(["chore: record the frame of the work item", "feat: build part 1", "feat: keep the draft", "chore: record phase 1 of the build"]);
      expect(status(a.worktree)).toEqual([]);
      // Once a stage other than a failed build is the newest, a failed round here, a change no commit holds is refused again.
      write(a.worktree, "src/draft.ts", "export const draft = 2;\n");
      expect(await c.startChain(a.id)).toBe("The worktree holds a change no commit holds, at src/draft.ts. A round reads a committed tree: commit the change or remove it first.");
    });

    it("closes a phase whose code an earlier stage of it committed: a stage that committed the code and failed for want of its record is followed by one that writes the record alone, whose prompt names the earlier commit, and the Status cell names that commit (scenario 8, round 1 finding 2)", async () => {
      let stages = 0;
      const crafter = (cwd: string, prompt: string): void => {
        stages += 1;
        if (stages === 1) {
          write(cwd, "src/part-1.ts", "export const part = 1;\n");
          git(cwd, "add", "--", "src/part-1.ts");
          git(cwd, "commit", "--quiet", "-m", "feat: build part 1");
          return;
        }
        write(cwd, phaseRecord(phaseOf(prompt)), `# Phase 1: ${NAME}\n\n## What this phase found\n\nThe earlier stage's commit holds the part.\n`);
      };
      const { adapter, started } = noted(roles({ proofer: clean, crafter }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a, planOf([""]));
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says: stoppedSays("build", 1, `the build left no ${phaseRecord(1)}`) });
      const part = head(a.worktree);
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toMatchObject({ state: "rested", says: reviewedSays(1) });
      expect(started[1]?.prompt).toContain(`\n- \`${part.slice(0, 8)}\` feat: build part 1\n`);
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject)).toEqual(["chore: record the frame of the work item", "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
      expect(git(a.worktree, "show", `HEAD~1:${DIRECTORY}/frame/plan.md`)).toBe(planOf([`\`${part.slice(0, 8)}\``]));
    });

    it("reads the commit of the person's change of the route in the work item's view, made between two stages of one phase, as Owlery's: the next stage is let through, its prompt names the earlier stage's commit among the phase's and not that one, and the phase's record follows that commit (row 14 of #393's User scenarios)", async () => {
      let stages = 0;
      const crafter = (cwd: string, prompt: string): void => {
        stages += 1;
        if (stages === 1) {
          write(cwd, "src/part-1.ts", "export const part = 1;\n");
          git(cwd, "add", "--", "src/part-1.ts");
          git(cwd, "commit", "--quiet", "-m", "feat: build part 1");
          return;
        }
        write(cwd, phaseRecord(phaseOf(prompt)), `# Phase 1: ${NAME}\n\n## What this phase found\n\nThe earlier stage's commit holds the part.\n`);
      };
      const { adapter, started } = noted(roles({ proofer: clean, crafter }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a, planOf([""]), { route: "whole", destination: "stop", answered: TODAY });
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "stopped")).toMatchObject({ state: "stopped", says: stoppedSays("build", 1, `the build left no ${phaseRecord(1)}`) });
      const part = head(a.worktree);
      // The person changes the route to "Review only" in the work item's view, and Owlery commits `routing.md` alone under the change's subject (`daemon-route.ts#RouteSubject.commitRouteChange`).
      const routing = `${DIRECTORY}/routing.md`;
      write(a.worktree, routing, changedInView(readFileSync(join(a.worktree, routing), "utf8"), { route: "review", destination: "stop" }, "The diff is one file of copy.", TODAY));
      git(a.worktree, "add", "--", routing);
      git(a.worktree, "commit", "--quiet", "-m", ROUTE_CHANGE_SUBJECT);
      const routed = head(a.worktree);
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toMatchObject({ state: "rested", says: reviewedSays(1) });
      expect(started[1]?.prompt).toContain(`\n- \`${part.slice(0, 8)}\` feat: build part 1\n`);
      expect(started[1]?.prompt).not.toContain(ROUTE_CHANGE_SUBJECT);
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject)).toEqual(["chore: record the frame of the work item", "feat: build part 1", ROUTE_CHANGE_SUBJECT, "chore: record phase 1 of the build", "chore: record review round 1"]);
      // The Status cell names the head the phase's record follows, the change's commit, so the next phase starts after it.
      expect(git(a.worktree, "show", `HEAD~1:${DIRECTORY}/frame/plan.md`)).toBe(planOf([`\`${routed.slice(0, 8)}\``]));
    });

    it("rests `unplanned` and runs no stage where the routing names a crafter and the head holds no plan and no build, stops on a plan that does not read with the file and the line, owes round 1 on a branch built with no plan, and reads no plan once the head holds a round record (scenario 10)", async () => {
      const { adapter, started } = noted(roles({ proofer: clean }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
      write(a.worktree, `${DIRECTORY}/routing.md`, crafterRouting(branchOf(a)));
      commitAll(a.worktree, "chore: declare the routing");
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toEqual({ state: "rested", says: unplannedSays(), since: NOW, stages: [] });
      expect(started).toEqual([]);
      // A plan whose Status cell holds other text stops the chain, which reads it under a crafter alone.
      write(a.worktree, `${DIRECTORY}/frame/plan.md`, planOf(["done"]));
      commitAll(a.worktree, "chore: record a plan by hand");
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "stopped")).toEqual({ state: "stopped", says: chainStoppedSays(`the reader refuses line 7 of ${DIRECTORY}/frame/plan.md: phase 1's Status cell reads "done", where it is empty, a commit between backticks or \`deferred #<issue>\``), since: NOW, stages: [] });
      // A branch built with no plan owes round 1, as a branch a person built.
      git(a.worktree, "rm", "--quiet", "--", `${DIRECTORY}/frame/plan.md`);
      write(a.worktree, "feature.txt", "A greeting\n");
      commitAll(a.worktree, "feat: greet, with no plan");
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toMatchObject({ state: "rested", says: reviewedSays(1), stages: [{ kind: "round", round: 1, state: "finished" }] });
      expect(started.map(({ role }) => role)).toEqual([{ role: "proofer", stage: "round" }]);
      // Once the head holds a round record the plan is read no more: a Status cell another builder wrote with no backticks stops nothing, and the order owes what the round record owes (round 1, finding 3).
      write(a.worktree, `${DIRECTORY}/frame/plan.md`, planOf(["456b0af7"]));
      commitAll(a.worktree, "chore: record a plan a pane's session closed");
      expect(await c.startChain(a.id)).toBe("done");
      expect(await c.chain(a.id, "rested")).toMatchObject({ state: "rested", says: reviewedSays(1), stages: [{ kind: "round", round: 1, state: "finished" }] });
      expect(started.map(({ role }) => role)).toEqual([{ role: "proofer", stage: "round" }]);
    });
  });

  describe("the heavy runs a crafter's prompt names (#472)", () => {
    const CONFIG = "agentory/config.json";
    /**
     * A repository whose `main` holds the records root's `config.json` with
     * `config` after its first commit, and whose branch `work` holds the
     * routing, then a commit of code and the record commit of phase 1 and of
     * phase 2, then a merge of `main` after `main` changed
     * `src/renderer/view.ts`. It gives each commit by its name.
     */
    const twoPhases = (config: object): { worktree: string; place: { worktree: string; branch: string; directory: string }; commits: Record<"base" | "routing" | "phase1" | "phase2" | "merge", string> } => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const worktree = made.repo;
      write(worktree, CONFIG, `${JSON.stringify(config)}\n`);
      write(worktree, "src/renderer/view.ts", "export {};\n");
      const base = commitAll(worktree, "chore: hold the records root's config");
      git(worktree, "checkout", "--quiet", "-b", "work");
      write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("work"));
      const routing = commitAll(worktree, "chore: declare the work item's routing");
      const phase = (n: number): string => {
        write(worktree, `src/part-${String(n)}.ts`, "export {};\n");
        commitAll(worktree, `feat: build part ${String(n)}`);
        write(worktree, phaseRecord(n), `# Phase ${String(n)}\n\n## What this phase found\n\nNothing.\n`);
        return commitAll(worktree, `chore: record phase ${String(n)} of the build`);
      };
      const phase1 = phase(1);
      const phase2 = phase(2);
      git(worktree, "checkout", "--quiet", "main");
      write(worktree, "src/renderer/view.ts", "export const view = 1;\n");
      commitAll(worktree, "feat: draw the view");
      git(worktree, "checkout", "--quiet", "work");
      git(worktree, "merge", "--quiet", "--no-ff", "-m", "Merge branch 'main' into work", "main");
      return { worktree, place: { worktree, branch: "work", directory: join(worktree, DIRECTORY) }, commits: { base, routing, phase1, phase2, merge: head(worktree) } };
    };
    const FIX_PASS = { is: "fix-pass" as const, round: 1, open: [1], reversals: [] };
    const MAIN: ChainBase = { named: "main", commit: null, reads: "main", branch: "main" };
    /**
     * A branch `pane` of `twoPhases`'s repository, cut at the routing's commit
     * as a pane's build leaves it: one commit of code and no record of a
     * building stage, then a merge of `main`, which changed
     * `src/renderer/view.ts` after the branch left it. It gives the merge.
     */
    const paneMerged = (worktree: string, routing: string): string => {
      git(worktree, "checkout", "--quiet", "-b", "pane", routing);
      write(worktree, "src/pane.ts", "export {};\n");
      commitAll(worktree, "feat: build in a pane");
      git(worktree, "merge", "--quiet", "--no-ff", "-m", "Merge branch 'main' into pane", "main");
      return head(worktree);
    };

    it("reads the newest building stage's end from the subjects of Owlery's record commits on the branch's own line, the fix pass's after a phase's, and the commit where the branch left its base where none stands (S4)", async () => {
      const { worktree, commits } = twoPhases({});
      const at = (commit: string): Standing => ({ ...NOTHING, head: commit, base: "main" });
      expect(await runsSince(worktree, at(commits.merge), MAIN)).toEqual({ commit: commits.phase2, stage: { phase: 2 } });
      expect(await runsSince(worktree, at(commits.phase1), MAIN)).toEqual({ commit: commits.phase1, stage: { phase: 1 } });
      write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, "# Review round 1\n");
      const passed = commitAll(worktree, "chore: record the fix pass of round 1");
      // A later commit of the crafter's is no stage's end.
      write(worktree, "src/part-3.ts", "export {};\n");
      const fixed = commitAll(worktree, "fix: end the part");
      expect(await runsSince(worktree, at(fixed), MAIN)).toEqual({ commit: passed, stage: { round: 1 } });
      // The pass of a batch of the person's line comments ends a building stage too (#65, design H6).
      write(worktree, `${DIRECTORY}/trail/comments/batch-2.md`, "# Line comments, batch 2\n");
      const commented = commitAll(worktree, "chore: record the fix pass of line comments, batch 2");
      expect(await runsSince(worktree, at(commented), MAIN)).toEqual({ commit: commented, stage: { batch: 2 } });
      // A branch with no record of a building stage, as a pane's build leaves it, reads from where it left its base.
      expect(await runsSince(worktree, at(commits.routing), MAIN)).toEqual({ commit: commits.base, stage: null });
      // Once such a branch has merged its base, the commit it shares with the base is the merged tip, and the branch still left its base at the commit it was cut at.
      expect(await runsSince(worktree, at(paneMerged(worktree, commits.routing)), MAIN)).toEqual({ commit: commits.base, stage: null });
      // A base whose branch is gone, as round 1's record may still name it, is read as the chain reads the branch: by the commit it was cut at.
      const gone: Standing = { ...at(commits.routing), base: "gone-branch" };
      expect(await runsSince(worktree, gone, { named: "gone-branch", commit: null, reads: commits.base, branch: null })).toEqual({ commit: commits.base, stage: null });
      // Where the chain reads the branch against nothing it shares a commit with, the stage stops before its session and says why.
      const none = runsSince(worktree, gone, { named: "gone-branch", commit: null, reads: "gone-branch", branch: null });
      await expect(none).rejects.toBeInstanceOf(ChainStop);
      await expect(none).rejects.toThrow("the branch and its base gone-branch share no commit, so no commit stands to read the heavy runs since");
    });

    it("names in a fix pass's prompt each heavy command's input that a merge of the base changed since phase 2's record, what no path of it changed where no merge followed, and every path outside the directory as the input of a command whose pathspec git refuses, with git's words, each entry no command takes, and the paths a merge of the base brought to a branch with no record of a building stage, read from where the branch left its base (S1, S2 and S6)", async () => {
      const { place, commits } = twoPhases({ "Heavy commands": { screenshots: "pnpm run screenshots", "test:app": "pnpm run test:app", install: "pnpm install" }, "Check inputs": { "Broad gate": ["src/"], screenshots: ["src/renderer/"], "test:app": [":(bogus)src/"], install: "src/", lint: ["src/"] } });
      const at = (commit: string): Standing => ({ ...NOTHING, head: commit, base: "main" });
      const merged = (await fixPassStage(place, at(commits.merge), FIX_PASS, MAIN, NO_LISTING)).prompt.shown;
      expect(merged).toContain(`\nHeavy runs since \`${commits.phase2.slice(0, 8)}\`, where the build of phase 2 was recorded:\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`: its input changed in \`src/renderer/view.ts\`. The work item commits no file of it in \`${DIRECTORY}/screenshots/\`.\n`);
      expect(merged).toMatch(/\n- `test:app` \(`pnpm run test:app`\), whose input is every path outside the work item's directory, since git refuses a pathspec of `test:app` of `Check inputs` \([^\n]*bogus[^\n]*\): its input changed in `src\/renderer\/view\.ts`\. /u);
      // An entry that holds no list of pathspecs takes every path outside the directory too, so it costs a run and skips none.
      expect(merged).toContain("\n- `install` (`pnpm install`), whose input is every path outside the work item's directory, since `install` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone: its input changed in `src/renderer/view.ts`. ");
      expect(merged).toContain("\n- `lint` of `Check inputs` names neither `Broad gate` nor a command of `Heavy commands`, so no command takes its paths.\nRun each command whose input changed");
      const unmerged = (await fixPassStage(place, at(commits.phase2), FIX_PASS, MAIN, NO_LISTING)).prompt.shown;
      expect(unmerged).toContain("\n- `screenshots` (`pnpm run screenshots`), whose input is `src/renderer/`: no path of its input changed.");
      expect(unmerged).toContain(", and each one whose input your own change touches,");
      // A branch with no record of a building stage that merged its base names the paths that merge brought, read from where it left its base.
      const pane = (await fixPassStage(place, at(paneMerged(place.worktree, commits.routing)), FIX_PASS, MAIN, NO_LISTING)).prompt.shown;
      expect(pane).toContain(`\nHeavy runs since \`${commits.base.slice(0, 8)}\`, where the branch left its base:\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`: its input changed in \`src/renderer/view.ts\`. `);
    });

    it("runs the command of `Tests reading paths` once in the worktree over the paths changed outside the directory since the newest stage's end, each one word, names each file it prints that the worktree holds, runs nothing where no such path changed, says how it failed where it exits with another code than 0, and names the shots the work item commits in its folder named as the command (S3 and S5)", async () => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const worktree = made.repo;
      // The stand-in writes each argument it was given on a line of its own, and prints a path the worktree holds twice and one it does not.
      const lister = standIn(join(made.base, "lists"), 'printf \'%s\\n\' "$@" >> "$0.args"\nif [ -f "$0.fail" ]; then echo "no graph here" >&2; exit 3; fi\nprintf \'src/part.ts\\nsrc/gone.ts\\nsrc/part.ts\\n\'');
      write(worktree, CONFIG, `${JSON.stringify({ "Heavy commands": { screenshots: "pnpm run screenshots" }, "Check inputs": { screenshots: ["src/renderer/"] }, "Tests reading paths": shellQuote(lister) })}\n`);
      const base = commitAll(worktree, "chore: hold the records root's config");
      git(worktree, "checkout", "--quiet", "-b", "work");
      write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("work"));
      for (const [file, text] of Object.entries(framedFiles(planOf(["", ""])))) write(worktree, `${DIRECTORY}/${file}`, text);
      commitAll(worktree, "chore: record the frame of the work item");
      write(worktree, "src/part.ts", "export {};\n");
      const code = commitAll(worktree, "feat: build part 1");
      const shots = [`${DIRECTORY}/screenshots/night-watch-dark-build.png`, `${DIRECTORY}/screenshots/night-watch-light-build.png`];
      write(worktree, phaseRecord(1), "# Phase 1\n\n## What this phase found\n\nNothing.\n");
      for (const shot of shots) write(worktree, shot, "png");
      const recorded = commitAll(worktree, "chore: record phase 1 of the build");
      const place = { worktree, branch: "work", directory: join(worktree, DIRECTORY) };
      const lists: Lists = (command, paths, cwd) => runListing({ command, paths, cwd, env: { PATH: process.env.PATH ?? "" } });
      const at = (commit: string): Standing => ({ ...NOTHING, head: commit, base, implementation: "crafter", phases: [{ phase: 1, open: false, commit: code.slice(0, 8) }, { phase: 2, open: true, commit: null }] });
      const step = { is: "build" as const, phase: 2, of: 2, last: true };
      const args = `${lister}.args`;

      // Nothing changed outside the directory since phase 1's record: the listing is not run.
      const still = (await buildStage(place, at(recorded), step, baseAt(base), lists)).shown;
      expect(still).toContain(`\nHeavy runs since \`${recorded.slice(0, 8)}\`, where the build of phase 1 was recorded:\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`: no path of its input changed. The work item commits \`${shots[0] ?? ""}\`, \`${shots[1] ?? ""}\` of it.\n`);
      expect(still).toContain("\nNo path outside the work item's directory changed since then, so no test file is listed. List the paths your own change touches with ");
      expect(existsSync(args)).toBe(false);

      write(worktree, "src/renderer/view.ts", "export {};\n");
      write(worktree, "src/my part.ts", "export {};\n");
      const drawn = commitAll(worktree, "feat: draw the view");
      const listed = (await buildStage(place, at(drawn), step, baseAt(base), lists)).shown;
      expect(readFileSync(args, "utf8")).toBe("src/my part.ts\nsrc/renderer/view.ts\n");
      expect(listed).toContain(`\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`: its input changed in \`src/renderer/view.ts\`. The work item commits \`${shots[0] ?? ""}\`, \`${shots[1] ?? ""}\` of it.\n`);
      expect(listed).toContain(`\nThe test files that read the paths changed outside the work item's directory since then, as \`${shellQuote(lister)}\` lists them: \`src/part.ts\`. List the paths your own change touches with the same command before you hand back.\n`);

      writeFileSync(`${lister}.fail`, "");
      const failed = (await buildStage(place, at(drawn), step, baseAt(base), lists)).shown;
      expect(failed).toContain(`\nThe command \`${shellQuote(lister)}\`, which lists the test files that read the paths changed outside the work item's directory since then, failed: it exited with code 3: no graph here. This prompt names no test file.`);
    });

    it("starts no crafter's session where the daemon closes while its chain runs the command of `Tests reading paths`: the close ends the command, and the build stage ends with the close before its session", async () => {
      const { adapter, started } = noted(roles({ proofer: clean, crafter: builds, crafterSays: () => "The phase is built." }));
      const { c, d, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitCloseWaitMs: 0 });
      const a = workItems[0]!;
      framedForBuild(a);
      // The listing notes that it started, then waits until it is ended.
      const lister = standIn(join(made.base, "lists"), 'touch "$0.started"\nexec sleep 30');
      write(a.worktree, CONFIG, `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Tests reading paths": shellQuote(lister) }, null, 2)}\n`);
      // A path outside the work item's directory changed since the branch left its base, so the build stage runs the listing.
      commitAll(a.worktree, "chore: name the listing of the test files that read given paths");

      expect(await c.startChain(a.id)).toBe("done");
      await c.until(() => (existsSync(`${lister}.started`) ? true : undefined));
      await d.close();
      expect(started).toEqual([]);
    });
  });
});
