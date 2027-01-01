// layer: daemon
// The inspection of a work item's chain, which the daemon runs once the
// broad gate passed. Every session runs on the fake adapter, on a temporary
// repository, and no case starts an agent. The verdict Owlery writes or
// refuses and the builders it names, which the inspection's stage functions
// decide, stand in `stage-records.test.ts`, and the inspection the head holds
// as the standing reads it in `chain-standing.test.ts`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { carriedOf } from "../src/daemon/chain/carried";
import { clearedSays, stoppedSays } from "../src/daemon/chain/says";
import { UNDECIDED_CEILING } from "../src/daemon/chain/step";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { inspectionText, sectionOf } from "../src/daemon/inspection-records";
import type { Chain } from "../src/shared/protocol-chain";
import { WHOLE_TO_BRANCH, deferBlock, judges, clean, gateRecord, givenInspection, givenQuestions, inspectionRecord, noted, roles, roundRecord, rulingBlock, runSection, withOwleryLines } from "./chain-roles";
import { client, standing, stageWorld } from "./chain-run";
import { A, B, type Cleanups, DIRECTORY, HEADING, NAME, TODAY, TRAILER, commitAll, commitsAfterMain, head, status, write, VERSION } from "./chain-work-item";
import { openLaterPart } from "./later-part";
import { branchOf, git } from "./repositories";
import { pause } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

// A chain of these worlds takes the whole chain up to the branch, so it rests at the cleared inspection: what the inspection writes and refuses ends before the pull request stage, whose cases stand in `chain-pull-request.test.ts`.
/** The work item `Cleared work` once its broad gate passed, so a chain started on it runs the inspection first, and the inspector is the case's first session. */
const gatedWork = world(() => stageWorld("gated", undefined, { route: WHOLE_TO_BRANCH }));
/** The work item with its build alone, which a case makes the later part of a work item. */
const builtWork = world(() => stageWorld("built"));
/** The work items `Cleared work` and `Other work` as `standing` builds them, built once for the file. */
const pairWork = world(() => stageWorld("built", ["Cleared work", "Other work"]));

// A chain that starts from the gated world runs the inspection first, and one that starts from the built world runs a round and a gate's command before it, beside the rest of the suite.
describe("the inspection of a work item's chain", () => {
  const INSPECTION = `${DIRECTORY}/inspection.md`;
  const DECISIONS = `${DIRECTORY}/decisions.md`;
  const INSPECTION_COMMIT = { subject: "chore: record the inspector's verdict", body: TRAILER, paths: [INSPECTION] };
  const subjects = (worktree: string): string[] => commitsAfterMain(worktree).map(({ subject }) => subject);
  const stagesOf = (chain: Chain): [string, string][] => chain.stages.map(({ kind, state }) => [kind, state]);
  type Client = Awaited<ReturnType<typeof client>>;
  type Given = { run: number; heading: string; target: string };
  /** Starts the chain again and gives it once it rests in the state, read from the messages after the start alone. */
  async function again(c: Client, id: number, state: Chain["state"]): Promise<Chain> {
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    return c.chain(id, state);
  }
  /** The inspection as the branch's head holds it, or null where it holds none. */
  const inspectionAt = (worktree: string): string | null => (git(worktree, "ls-tree", "-r", "--name-only", "HEAD").split("\n").includes(INSPECTION) ? git(worktree, "show", `HEAD:${INSPECTION}`) : null);

  it("stops the chain where the inspector withholds: the inspection is committed with the inspector's block and the daemon's lines, the chain's sentence holds the reason, no stage follows, and a start on the same head runs a second inspector whose section stands below the first, which is unchanged", async () => {
    const REASON = "the changelog names `gone.ts`, which the tree does not hold";
    let withholds = true;
    const { adapter, started } = noted(roles({ proofer: clean, inspector: (given) => runSection(given, withholds ? `withheld reason: ${REASON}` : "cleared") }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    // The inspection's stage finished: the daemon wrote and committed the verdict, and the verdict stops the chain.
    expect([stopped.says, stagesOf(stopped)]).toEqual([`The inspector withheld its verdict: ${REASON}.`, [["inspection", "finished"]]]);
    const gate = git(a.worktree, "rev-parse", "HEAD~2").trim();
    const first = withOwleryLines(runSection({ heading: "## Run 1", target: `${gate} against main@${git(a.worktree, "rev-parse", "main").trim()}` }, `withheld reason: ${REASON}`), "the session", "fake-1");
    expect(inspectionAt(a.worktree)).toBe(inspectionRecord(NAME, [first]));
    expect(commitsAfterMain(a.worktree).at(-1)).toEqual(INSPECTION_COMMIT);
    expect(status(a.worktree)).toEqual([]);
    // A wait that measures time on purpose: nothing starts by itself after the verdict, and a stage that did would have started within it.
    await pause(150, "a stage started by itself after the verdict");
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector"]);

    // The person's start is the word for another run: the head is the same, so no round and no gate run.
    withholds = false;
    const cleared = await again(c, a.id, "rested");
    expect(stagesOf(cleared)).toEqual([["inspection", "finished"], ["inspection", "finished"]]);
    expect(cleared.says).toBe(clearedSays(1, gate));
    expect(givenInspection(started[1]?.prompt ?? "")).toEqual({ run: 2, heading: "## Run 2", target: `${gate} against main@${git(a.worktree, "rev-parse", "main").trim()}`, owed: [] });
    const second = withOwleryLines(runSection({ heading: "## Run 2", target: `${gate} against main@${git(a.worktree, "rev-parse", "main").trim()}` }), "the session", "fake-2");
    expect(inspectionAt(a.worktree)).toBe(inspectionRecord(NAME, [first, second]));
    expect(subjects(a.worktree).slice(-3)).toEqual(["chore: record the broad gate's run", "chore: record the inspector's verdict", "chore: record the inspector's verdict"]);
  });

  it("writes no verdict of an answer it cannot take, and says which: a target other than the prompt's, two verdict blocks, a line Owlery writes, a line the reader refuses, no section, and a section of another run", async () => {
    let answer: (given: Given) => string = (given) => runSection(given);
    const { adapter, started } = noted(roles({ proofer: clean, inspector: (given) => answer(given) }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    const block = (target: string, ...more: string[]): string => ["```iadd", `target: ${target}`, "Verdict: cleared", ...more, "```", ""].join("\n");
    const refused: [(given: Given) => string, string][] = [
      [(given) => runSection({ ...given, target: `${A} against main` }), `its verdict's target line reads \`${A} against main\`, and the run was given \``],
      [(given) => `${runSection(given)}\n${block(given.target)}`, "its section holds 2 verdict blocks, and a run's section holds one"],
      [(given) => `${given.heading}\n\n${block(given.target, "inspected-by: s-9")}`, "its verdict block holds a `inspected-by:` line, which Owlery writes and an inspector does not"],
      [(given) => `${given.heading}\n\n${block(given.target, "gate: passed")}`, "its section holds a line Owlery cannot read, line 6: "],
      [() => "I read the branch, and it holds.", "its answer holds no section of the inspection: no line of it reads `## Run 1`"],
      [(given) => runSection({ ...given, heading: "## Run 2" }), "its section is headed `## Run 2`, and the run was given `## Run 1`"],
    ];
    // The first refused answer runs the inspection end to end: the chain stops with the sentence, and no verdict is written or committed.
    const [[first, firstWhy], ...rest] = refused as [[(given: Given) => string, string], ...[(given: Given) => string, string][]];
    answer = first;
    const stopped = await again(c, a.id, "stopped");
    expect(stopped.says).toContain(`The inspector's session failed: ${firstWhy}`);
    expect(stopped.stages.at(-1)).toMatchObject({ kind: "inspection", round: 1, state: "failed" });
    expect([inspectionAt(a.worktree), existsSync(join(a.worktree, INSPECTION)), subjects(a.worktree).at(-1), status(a.worktree)]).toEqual([null, false, "chore: record the broad gate's run", []]);
    expect(started.map(({ role, prompt }) => [role?.role, givenInspection(prompt).run])).toEqual([["inspector", 1]]);
    // Each other answer is read by the calls the inspection's stage makes of it (`stage-records.ts#recordVerdict`), with the sentence the chain stops with.
    const given = { run: 1, heading: "## Run 1", target: `${B} against main` };
    const refusedSays = (text: string): string => {
      try {
        inspectionText(null, NAME, sectionOf(text, given), { builtBy: ["the session"], inspectedBy: "fake-1", model: "fake", version: VERSION, workflow: "owl-chain", inspector: "owl-chain" });
      } catch (error) {
        return stoppedSays("inspection", 1, error instanceof Error ? error.message : String(error));
      }
      return "taken";
    };
    for (const [says, why] of rest) expect(refusedSays(says(given)), why).toContain(`The inspector's session failed: ${why}`);
    // An inspector's block may hold the `original:` line, which both grammars take and no line of the daemon's is.
    answer = (given) => `${given.heading}\n\n${["```iadd", `target: ${given.target}`, `original: ${B}`, "Verdict: cleared", "```", ""].join("\n")}`;
    await again(c, a.id, "rested");
    expect(inspectionAt(a.worktree)).toContain(`\noriginal: ${B}\nVerdict: cleared\nbuilt-by: the session\n`);
  });

  it("writes no verdict where the daemon was given no version of Owlery, which a verdict names as the version of the rules it was inspected under", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: roles({ proofer: clean }), version: undefined });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toBe("The inspector's session failed: this daemon was given no version of Owlery, and a verdict names the version of the rules it was inspected under.");
    expect([inspectionAt(a.worktree), existsSync(join(a.worktree, INSPECTION)), subjects(a.worktree).at(-1), status(a.worktree)]).toEqual([null, false, "chore: record the broad gate's run", []]);
  });

  it("refuses an inspector's write by the inspector's grant and allows its command, which the sandbox bounds: the inspection's stage counts one refused call, trail/refusals.md holds its row in the commit that carries the inspection, and nothing is written (#127)", async () => {
    const asks = (_prompt: string, role?: { role: string }) => (role?.role === "inspector" ? [{ tool: "Write", action: "write" as const, path: "notes.md", text: "notes.md" }, { tool: "Bash", action: "run" as const, path: null, text: "pnpm -r run check" }] : []);
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: roles({ proofer: clean }, { asks }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(chain.stages.map(({ kind, refusals }) => [kind, refusals])).toEqual([["inspection", 1]]);
    const refusals = `${DIRECTORY}/trail/refusals.md`;
    expect(git(a.worktree, "show", `HEAD:${refusals}`).split("\n")).toEqual([`# Refused calls: ${NAME}`, "", "| Stage | Role | Tool | What the call does | Rule |", "|---|---|---|---|---|", "| inspection 1 | inspector | Write | writes a file | no-write |", ""]);
    expect(commitsAfterMain(a.worktree).at(-1)).toEqual({ ...INSPECTION_COMMIT, paths: [INSPECTION, refusals] });
    expect(existsSync(join(a.worktree, "notes.md"))).toBe(false);
    expect(status(a.worktree)).toEqual([]);
    // Both files of the verdict's commit are closing records, so the gate holds at the head and nothing more is owed.
    expect(stagesOf(await again(c, a.id, "rested"))).toEqual(stagesOf(chain));
  });

  it("has the question of an undecided verdict ruled on by the orchestrator: the inspection and then the decision are committed, the inspection runs again on the head that holds the decision with no gate, since the decision is no path of the gate's input, and the second inspector's prompt names the record of decisions and the gate's run at its earlier commit", async () => {
    const QUESTION = "Does the frame's item 4 cover a renamed branch?";
    const inspector = (given: Given): string => runSection(given, given.run === 1 ? `undecided question: ${QUESTION}` : "cleared");
    const orchestrator = (prompt: string): string => {
      expect(givenQuestions(prompt)).toBe(1);
      return rulingBlock(1, "answered", "Item 4 covers a renamed branch.", "Read in `frame/design.md`.");
    };
    const { adapter, started } = noted(roles({ proofer: clean, inspector, orchestrator }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(chain.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["inspection", 1, "finished"], ["ruling", 1, "finished"], ["inspection", 1, "finished"]]);
    expect(started.map(({ role }) => role)).toEqual([{ role: "inspector", stage: "inspection" }, { role: "orchestrator", stage: "judgment" }, { role: "inspector", stage: "inspection" }]);
    expect(started[1]?.prompt.split("\n")[0]).toBe(`The judgment after review round 1 of the work item \`${NAME}\`, in its worktree \`${a.worktree}\`. Every path below is from that worktree's top.`);
    expect(started[1]?.prompt).toContain(`- Who asks: the inspector, in the inspector's session\n\nIts question:\n\n1. ${QUESTION}\n   - Why the inspector cannot answer it: The inspector asked it in place of a verdict, in run 1 of inspection.md.\n`);
    expect(commitsAfterMain(a.worktree).slice(3)).toEqual([
      { subject: "chore: record the broad gate's run", body: TRAILER, paths: [`${DIRECTORY}/trail/gate.md`] },
      INSPECTION_COMMIT,
      { subject: "chore: record the orchestrator's ruling on the inspector's question", body: TRAILER, paths: [DECISIONS] },
      INSPECTION_COMMIT,
    ]);
    expect(readDecisionRecord(readFileSync(join(a.worktree, DECISIONS), "utf8"))).toMatchObject({ decisions: [{ id: 1, kind: "answered", decided: "Item 4 covers a renamed branch.", grounds: `On the inspector's question of run 1, inspection.md at blob ${git(a.worktree, "rev-parse", `HEAD~1:${DIRECTORY}/inspection.md`).slice(0, 12)}: Read in \`frame/design.md\`.`, by: "orchestrator", state: { is: "decided" } }], questions: [] });
    // The second verdict names the commit that holds the decision, and its prompt names the gate's one run, at the commit before it.
    const ruled = git(a.worktree, "rev-parse", "HEAD~1").trim();
    const gated = git(a.worktree, "rev-parse", "HEAD~4").trim();
    expect(givenInspection(started[2]?.prompt ?? "")).toEqual({ run: 2, heading: "## Run 2", target: `${ruled} against main@${git(a.worktree, "rev-parse", "main").trim()}`, owed: [] });
    expect(started[2]?.prompt).toContain(`\n- The broad gate's newest run passed on \`${gated}\`, a commit before your target,`);
    expect(started[0]?.prompt).not.toContain("newest run passed on");
    expect(started[0]?.prompt).not.toContain("decisions.md");
    expect(started[2]?.prompt).toContain(`- The decisions and the answers to hold to: \`${DECISIONS}\`\n`);
    const inspection = inspectionAt(a.worktree) ?? "";
    expect(inspection).toContain(`\nVerdict: undecided question: ${QUESTION}\nbuilt-by: the session\ninspected-by: fake-1\n`);
    expect(inspection).toContain(`\n## Run 2\n`);
    expect(inspection).toContain(`\ntarget: ${ruled} against main@${git(a.worktree, "rev-parse", "main").trim()}\nVerdict: cleared\nbuilt-by: the session\ninspected-by: fake-3\n`);
  });

  it("leaves the step the orchestrator rules on an inspector's question for the person and goes on: the record holds the step left by orchestrator and no question, its commit is the ruling's, and the inspection runs again with no gate (#55, Scope item 11)", async () => {
    const QUESTION = "May the run push the branch to `origin`?";
    const inspector = (given: Given): string => runSection(given, given.run === 1 ? `undecided question: ${QUESTION}` : "cleared");
    const orchestrator = (): string => rulingBlock(1, "step", null, "A push to a branch the person merges leaves the machine.", { does: "Push the branch to `origin`.", how: "`git push origin HEAD`" });
    const { adapter, started } = noted(roles({ proofer: clean, inspector, orchestrator }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(stagesOf(chain)).toEqual([["inspection", "finished"], ["ruling", "finished"], ["inspection", "finished"]]);
    expect(readDecisionRecord(readFileSync(join(a.worktree, DECISIONS), "utf8"))).toMatchObject({
      decisions: [],
      questions: [],
      steps: [{ id: 1, does: "Push the branch to `origin`.", how: "`git push origin HEAD`", grounds: expect.stringMatching(/^On the inspector's question of run 1, inspection\.md at blob [0-9a-f]{12}: A push to a branch the person merges leaves the machine\.$/u) as string, by: "orchestrator", state: "left" }],
    });
    expect(subjects(a.worktree).slice(-3)).toEqual(["chore: record the inspector's verdict", "chore: record the orchestrator's ruling on the inspector's question", "chore: record the inspector's verdict"]);
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector", "orchestrator", "inspector"]);
    expect(status(a.worktree)).toEqual([]);
  });

  /** The orchestrator that rules `answered` on each question, and `defer` where its prompt offers it. */
  const defers = (prompt: string): string => (prompt.includes("step or defer>") ? deferBlock(1, "Neither the frame nor a policy says whether the build may read the frame so.") : judges(prompt));

  it("rules on the first two undecided verdicts of an inspection where the daemon's options name no ceiling, carries the third's question to the person under a heavy decision, and offers the later inspection `cleared` and `withheld` alone, naming the decision, so the chain rests at the cleared inspection (#538, scenarios 12 to 14)", async () => {
    const question = (run: number): string => `Does run ${String(run)} read the frame as the build does?`;
    const inspector = (given: Given): string => runSection(given, given.run <= 3 ? `undecided question: ${question(given.run)}` : "cleared");
    const { adapter, started } = noted(roles({ proofer: clean, inspector, orchestrator: defers }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(UNDECIDED_CEILING).toBe(2);
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(stagesOf(chain)).toEqual([["inspection", "finished"], ["ruling", "finished"], ["inspection", "finished"], ["ruling", "finished"], ["inspection", "finished"], ["ruling", "finished"], ["inspection", "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector", "orchestrator", "inspector", "orchestrator", "inspector", "orchestrator", "inspector"]);
    // The first two rulings are offered the kinds of today alone, and the third `defer` besides.
    expect(started.filter(({ role }) => role?.role === "orchestrator").map(({ prompt }) => prompt.includes("step or defer>"))).toEqual([false, false, true]);
    const record = readDecisionRecord(readFileSync(join(a.worktree, DECISIONS), "utf8"));
    expect(record.decisions.map(({ id, kind, by }) => [id, kind, by])).toEqual([[1, "answered", "orchestrator"], [2, "answered", "orchestrator"], [3, "route", "orchestrator"]]);
    expect(record.decisions[2]).toMatchObject({ decided: `The inspector's question is carried to the person: ${question(3)}`, grounds: expect.stringMatching(/^On the inspector's question of run 3, inspection\.md at blob [0-9a-f]{12}: Neither the frame nor a policy says whether the build may read the frame so\.$/u) as string, heavy: "The question stands unanswered in the merged code unless the person acts on it: neither the code nor a policy settles it." });
    expect(carriedOf(record.decisions)).toEqual([{ id: 3, question: question(3) }]);
    // The inspection after the carried question names its decision and offers `cleared` and `withheld` alone, and the ones before it say nothing of that.
    const alone = "verdict is `Verdict: cleared` or `Verdict: withheld reason: <reason>` alone";
    const inspections = started.filter(({ role }) => role?.role === "inspector").map(({ prompt }) => prompt);
    expect(inspections.map((prompt) => prompt.includes(alone))).toEqual([false, false, false, true]);
    expect(inspections[3]).toContain(`\n- Decision 3: ${question(3)}\n`);
    expect(inspections[2]).not.toContain("Decision ");
    expect(subjects(a.worktree).slice(-3)).toEqual(["chore: record the inspector's verdict", "chore: record the orchestrator's ruling on the inspector's question", "chore: record the inspector's verdict"]);
    expect(status(a.worktree)).toEqual([]);
  });

  it("rules on the first two undecided verdicts of a later part whatever the part before it was asked, and carries the third's question to the person (S18 of #2010)", async () => {
    const inspector = (given: Given): string => runSection(given, given.run <= 6 ? `undecided question: Does run ${String(given.run)} read the frame as the build does?` : "cleared");
    // The part's one round confirms the close the earlier part's last round left, and finds nothing.
    const proofer = ({ heading, target }: { heading: string; target: string }): string => roundRecord(heading, target, [], ["round-2#1"]);
    const { adapter, started } = noted(roles({ proofer, inspector, orchestrator: defers }));
    const { c, workItems, made } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    const sections = ["undecided question: Is the first read so?", "undecided question: Is the second?", "cleared"].map((verdict, index) => runSection({ heading: `## Run ${String(index + 1)}`, target: `${A} against main` }, verdict));
    openLaterPart(made.repo, a, { "routing.md": routingText(NAME, branchOf(a), TODAY, null, WHOLE_TO_BRANCH), "inspection.md": inspectionRecord(NAME, sections) });
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(started.filter(({ role }) => role?.role === "inspector").map(({ prompt }) => givenInspection(prompt).run)).toEqual([4, 5, 6, 7]);
    expect(started.filter(({ role }) => role?.role === "orchestrator").map(({ prompt }) => prompt.includes("step or defer>"))).toEqual([false, false, true]);
  });

  it("fails the stage of an inspector that answers `undecided` where none was offered, writes nothing of that run, and says so; the next start offers it `cleared` and `withheld` alone again (#538, scenario 15)", async () => {
    let asks = true;
    const inspector = (given: Given): string => runSection(given, asks && given.run <= 4 ? `undecided question: Does run ${String(given.run)} read the frame as the build does?` : "cleared");
    const { adapter, started } = noted(roles({ proofer: clean, inspector, orchestrator: defers }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says).toBe("The inspector's session failed: its verdict is `undecided`, and this inspection offered `cleared` and `withheld` alone, since the ceiling of rulings is past.");
    expect(stopped.stages.at(-1)).toMatchObject({ kind: "inspection", round: 1, state: "failed" });
    expect(inspectionAt(a.worktree)?.match(/^## Run \d+$/gmu)).toEqual(["## Run 1", "## Run 2", "## Run 3"]);
    expect(subjects(a.worktree).at(-1)).toBe("chore: record the orchestrator's ruling on the inspector's question");
    expect(status(a.worktree)).toEqual([]);
    asks = false;
    const rested = await again(c, a.id, "rested");
    expect(stagesOf(rested).at(-1)).toEqual(["inspection", "finished"]);
    expect(started.filter(({ role }) => role?.role === "inspector").map(({ prompt }) => givenInspection(prompt).run)).toEqual([1, 2, 3, 4, 4]);
  });

  it("reads a chain an earlier build stored as reviewed as no chain: the daemon lists every repository and every work item of the file, and a start runs the step the records owe", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const stood = await standing(cleanups, ["Cleared work", "Other work"], { world: pairWork, roleAdapter: adapter });
    const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
    // The records of a branch whose chain an earlier build rested: one round and the gate's run, and no inspection.
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, WHOLE_TO_BRANCH));
    const target = commitAll(a.worktree, "chore: declare the work item's routing");
    write(a.worktree, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${target} against main`));
    const read = commitAll(a.worktree, "chore: record review round 1");
    write(a.worktree, `${DIRECTORY}/trail/gate.md`, gateRecord(NAME, [[read, a.baseCommit ?? ""]]));
    const gated = commitAll(a.worktree, "chore: record the broad gate's run");
    // A change of a work item has the store write its file, which the case then gives the chain of the earlier build.
    expect((await stood.c.asked({ type: "setWorkItem", requestId: 9, id: b.id, pinned: true })).type).toBe("done");
    await stood.d.close();
    const file = join(stood.runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain?: unknown }[] }[] };
    const item = stored.repositories[0]?.workItems.find(({ id }) => id === a.id);
    expect(item).toBeDefined();
    Object.assign(item ?? {}, { chain: { state: "reviewed", says: `The review rounds settled at ${gated.slice(0, 7)}, after round 1.`, reviewedAt: gated, since: 3, stages: [{ kind: "round", round: 1, state: "finished", failure: null, startedAt: 1, endedAt: 2, headlessId: 1, refusals: 0 }] } });
    writeFileSync(file, JSON.stringify(stored));
    const c = await client(await stood.start(), cleanups);
    const ready = await c.message("ready");
    expect([ready.repositories.length, ready.workItems.map(({ id, chain }) => [id, chain])]).toEqual([1, [[a.id, null], [b.id, null]]]);
    // The records owe the inspection alone: the gate holds at the head, and no verdict stands.
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect([chain.says, stagesOf(chain)]).toEqual([clearedSays(1, read), [["inspection", "finished"]]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector"]);
  });

  it("sends the inspection its stages committed once the chain rests, with no wait of one interval of the read of the branches", async () => {
    // One read of the branches at the hello, and the next a minute later, three times the case's wait.
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: roles({ proofer: clean }), commitPollMs: 60_000 });
    const a = workItems[0]!;
    // The hello's read gives the head no inspection; a `ready` sent before that read ended carries no `inspection`, and the inbox after it carries the null.
    expect(await c.until(() => {
      const item = c.workItem(a.id);
      return item !== undefined && "inspection" in item ? item.inspection : undefined;
    })).toBeNull();
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(subjects(a.worktree).slice(-2)).toEqual(["chore: record the broad gate's run", "chore: record the inspector's verdict"]);
    const gate = git(a.worktree, "rev-parse", "HEAD~2").trim();
    expect(await c.until(() => c.workItem(a.id)?.inspection ?? undefined)).toEqual({ state: "cleared", commit: gate, why: null });
  });
});
