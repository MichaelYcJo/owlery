// layer: pty
// The inspection of a work item's chain, which the daemon runs once the
// broad gate passed. Every session runs on the fake adapter, on a temporary
// repository, and no case starts an agent.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { routingText } from "../src/daemon/chain/routing";
import { carriedOf } from "../src/daemon/chain/carried";
import { stoppedSays } from "../src/daemon/chain/says";
import { UNDECIDED_CEILING } from "../src/daemon/chain/step";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { inspectionText, sectionOf } from "../src/daemon/inspection-records";
import type { Chain } from "../src/shared/protocol-chain";
import { builds, deferBlock, framedForBuild, judges, phaseOf, planOf, clean, commitFix, gateRecord, givenInspection, givenQuestions, givenRound, inspectionRecord, noted, roles, roundRecord, rulingBlock, runSection, withOwleryLines } from "./chain-roles";
import { PULL_REQUEST_URL, client, standing, stageWorld } from "./chain-run";
import { A, B, type Cleanups, DIRECTORY, HEADING, NAME, TODAY, TRAILER, commitAll, commitsAfterMain, head, status, write, VERSION } from "./chain-work-item";
import { branchOf, git } from "./repositories";
import { pause } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));
/** The work item `Cleared work` built in a world whose records root sets no `Small change`, so the fake fix pass is small by its defaults. */
const smallWork = world(() => stageWorld("built", ["Cleared work"], { bound: null }));
/** The same work item once its broad gate passed, so a chain started on it runs the inspection first, and the inspector is the case's first session. */
const gatedWork = world(() => stageWorld("gated"));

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
    const first = withOwleryLines(runSection({ heading: "## Run 1", target: `${gate} against main` }, `withheld reason: ${REASON}`), "the session", "fake-1");
    expect(inspectionAt(a.worktree)).toBe(inspectionRecord(NAME, [first]));
    expect(commitsAfterMain(a.worktree).at(-1)).toEqual(INSPECTION_COMMIT);
    expect(status(a.worktree)).toEqual([]);
    // A wait that measures time on purpose: nothing starts by itself after the verdict, and a stage that did would have started within it.
    await pause(150, "a stage started by itself after the verdict");
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector"]);

    // The person's start is the word for another run: the head is the same, so no round and no gate run.
    withholds = false;
    const cleared = await again(c, a.id, "rested");
    expect(stagesOf(cleared)).toEqual([["inspection", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(cleared.says).toBe("Pull request #1 is open.");
    expect(givenInspection(started[1]?.prompt ?? "")).toEqual({ run: 2, heading: "## Run 2", target: `${gate} against main`, owed: [] });
    const second = withOwleryLines(runSection({ heading: "## Run 2", target: `${gate} against main` }), "the session", "fake-2");
    expect(inspectionAt(a.worktree)).toBe(inspectionRecord(NAME, [first, second]));
    expect(subjects(a.worktree).slice(-3)).toEqual(["chore: record the broad gate's run", "chore: record the inspector's verdict", "chore: record the inspector's verdict"]);
  });

  it("writes no verdict where the inspecting session built the work: an inspector whose session names the id of the fix pass's session is given no verdict block and no commit, whatever its verdict reads, the chain says so, and an inspector of another id is named beside the builders", async () => {
    let judge = "s-1";
    const session = (_prompt: string, role?: { role: string }): { id: string; model: string | null } => ({ id: role?.role === "crafter" ? "s-1" : role?.role === "inspector" ? judge : "p-1", model: "owl-large" });
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({}, { session }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says).toBe("The inspector's session failed: the inspecting session, s-1, is one of the sessions that built the work, and a session that built gives no verdict.");
    expect(stopped.stages.at(-1)).toMatchObject({ kind: "inspection", round: 2, state: "failed", failure: "the inspecting session, s-1, is one of the sessions that built the work, and a session that built gives no verdict" });
    expect(inspectionAt(a.worktree)).toBeNull();
    expect(existsSync(join(a.worktree, INSPECTION))).toBe(false);
    expect(subjects(a.worktree).at(-1)).toBe("chore: record the broad gate's run");
    expect(commitsAfterMain(a.worktree).find(({ subject }) => subject === "chore: record the fix pass of round 1")?.body).toBe(`${TRAILER}\nIADD-Built-By: s-1`);
    expect(status(a.worktree)).toEqual([]);

    judge = "s-2";
    await again(c, a.id, "rested");
    expect(inspectionAt(a.worktree)).toContain("\nVerdict: cleared\nbuilt-by: the session, s-1\ninspected-by: s-2\nmodel: owl-large\nrules: owlery 0.0.2\nworkflow: owl-chain\ninspector: owl-chain\n```\n");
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

  it("writes no verdict where the daemon cannot name who judged or under which rules, or who built: a session that named no id, one that named no model, a daemon given no version, and a routing whose implementer is a crafter on a branch no fix pass's commit names", async () => {
    // The session's own name is the adapter's to report, and one adapter of the case reports none for an inspector.
    const inner = roles({ proofer: clean }, { session: (_prompt, role) => ({ id: `${role?.role ?? "none"}-1`, model: role?.role === "inspector" ? null : "owl-large" }) });
    const unnamed: RoleAdapter = { ...inner, start: (options, listener) => inner.start(options, (event) => (event.type === "session" && options.role?.role === "inspector" ? undefined : listener(event))) };
    const cases: [Partial<NonNullable<Parameters<typeof standing>[2]>>, string, ((worktree: string, branch: string) => void)?][] = [
      [{ roleAdapter: unnamed }, "its session named no id of its own, and a verdict names the session that inspected"],
      [{ roleAdapter: inner }, "its session named no model, and a verdict names the model that inspected"],
      [{ roleAdapter: roles({ proofer: clean }), version: undefined }, "this daemon was given no version of Owlery, and a verdict names the version of the rules it was inspected under"],
      [
        { roleAdapter: roles({ proofer: clean }) },
        "no session is named as having built the work, and a verdict names one or more",
        (worktree, branch) => {
          write(worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branch, TODAY).replace("| Implementation | the session |", "| Implementation | crafter |"));
          commitAll(worktree, "chore: declare the work item's routing");
        },
      ],
    ];
    for (const [options, why, prepare] of cases) {
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, ...options });
      const a = workItems[0]!;
      prepare?.(a.worktree, branchOf(a));
      expect(await c.startChain(a.id)).toBe("done");
      expect((await c.chain(a.id, "stopped")).says, why).toBe(`The inspector's session failed: ${why}.`);
      // The routing's commit is no path of the gate's input, so the inspection is owed on it with no gate before it.
      expect([inspectionAt(a.worktree), existsSync(join(a.worktree, INSPECTION)), subjects(a.worktree).at(-1), status(a.worktree)], why).toEqual([null, false, prepare === undefined ? "chore: record the broad gate's run" : "chore: declare the work item's routing", []]);
    }
  });

  it("writes no verdict where the tree moved under the inspector: a commit that landed on the branch during the inspection, and a file the inspector's session left outside the work item's directory, each with a sentence that names the two commits or the path", async () => {
    const landed = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: roles({ proofer: clean }, { work: (cwd, _prompt, role) => (role?.role === "inspector" ? void commitFix(cwd) : undefined) }) });
    const a = landed.workItems[0]!;
    expect(await landed.c.startChain(a.id)).toBe("done");
    const moved = await landed.c.chain(a.id, "stopped");
    const [after = "", before = ""] = git(a.worktree, "log", "-2", "--format=%h").trim().split("\n");
    expect(moved.says).toBe(`The inspector's session failed: the worktree's head moved during the inspection, from ${before} to ${after}, so the broad gate no longer holds at the head the inspector read.`);
    expect([inspectionAt(a.worktree), existsSync(join(a.worktree, INSPECTION))]).toEqual([null, false]);

    const left = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: roles({ proofer: clean }, { work: (cwd, _prompt, role) => (role?.role === "inspector" ? write(cwd, "notes.txt", "a note\n") : undefined) }) });
    const b = left.workItems[0]!;
    expect(await left.c.startChain(b.id)).toBe("done");
    expect((await left.c.chain(b.id, "stopped")).says).toBe("The inspector's session failed: the worktree holds a change no commit holds outside the work item's directory, at notes.txt.");
    expect([inspectionAt(b.worktree), existsSync(join(b.worktree, INSPECTION)), subjects(b.worktree).at(-1)]).toEqual([null, false, "chore: record the broad gate's run"]);
  });

  it("refuses an inspector's write by the inspector's grant and allows its command, which the sandbox bounds: the inspection's stage counts one refused call, trail/refusals.md holds its row in the commit that carries the inspection, and nothing is written (#127)", async () => {
    const asks = (_prompt: string, role?: { role: string }) => (role?.role === "inspector" ? [{ tool: "Write", action: "write" as const, path: "notes.md", text: "notes.md" }, { tool: "Bash", action: "run" as const, path: null, text: "pnpm -r run check" }] : []);
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: roles({ proofer: clean }, { asks }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(chain.stages.map(({ kind, refusals }) => [kind, refusals])).toEqual([["inspection", 1], ["pull-request", 0]]);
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
    expect(chain.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["inspection", 1, "finished"], ["ruling", 1, "finished"], ["inspection", 1, "finished"], ["pull-request", 1, "finished"]]);
    expect(started.map(({ role }) => role)).toEqual([{ role: "inspector", stage: "inspection" }, { role: "orchestrator", stage: "judgment" }, { role: "inspector", stage: "inspection" }]);
    expect(started[1]?.prompt.split("\n")[0]).toBe(`The judgment after review round 1 of the work item \`${NAME}\`, in its worktree \`${a.worktree}\`. Every path below is from that worktree's top.`);
    expect(started[1]?.prompt).toContain(`- Who asks: the inspector, in the inspector's session\n\nIts question:\n\n1. ${QUESTION}\n   - Why the inspector cannot answer it: The inspector asked it in place of a verdict, in run 1 of inspection.md.\n`);
    expect(commitsAfterMain(a.worktree).slice(3)).toEqual([
      { subject: "chore: record the broad gate's run", body: TRAILER, paths: [`${DIRECTORY}/trail/gate.md`] },
      INSPECTION_COMMIT,
      { subject: "chore: record the orchestrator's ruling on the inspector's question", body: TRAILER, paths: [DECISIONS] },
      INSPECTION_COMMIT,
    ]);
    expect(readDecisionRecord(readFileSync(join(a.worktree, DECISIONS), "utf8"))).toMatchObject({ decisions: [{ id: 1, kind: "answered", decided: "Item 4 covers a renamed branch.", grounds: "Read in `frame/design.md`.", by: "orchestrator", state: { is: "decided" } }], questions: [] });
    // The second verdict names the commit that holds the decision, and its prompt names the gate's one run, at the commit before it.
    const ruled = git(a.worktree, "rev-parse", "HEAD~1").trim();
    const gated = git(a.worktree, "rev-parse", "HEAD~4").trim();
    expect(givenInspection(started[2]?.prompt ?? "")).toEqual({ run: 2, heading: "## Run 2", target: `${ruled} against main`, owed: [] });
    expect(started[2]?.prompt).toContain(`\n- The broad gate's newest run passed on \`${gated}\`, a commit before your target,`);
    expect(started[0]?.prompt).not.toContain("newest run passed on");
    expect(started[0]?.prompt).not.toContain("decisions.md");
    expect(started[2]?.prompt).toContain(`- The decisions and the answers to hold to: \`${DECISIONS}\`\n`);
    const inspection = inspectionAt(a.worktree) ?? "";
    expect(inspection).toContain(`\nVerdict: undecided question: ${QUESTION}\nbuilt-by: the session\ninspected-by: fake-1\n`);
    expect(inspection).toContain(`\n## Run 2\n`);
    expect(inspection).toContain(`\ntarget: ${ruled} against main\nVerdict: cleared\nbuilt-by: the session\ninspected-by: fake-3\n`);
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
    expect(stagesOf(chain)).toEqual([["inspection", "finished"], ["ruling", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(readDecisionRecord(readFileSync(join(a.worktree, DECISIONS), "utf8"))).toMatchObject({
      decisions: [],
      questions: [],
      steps: [{ id: 1, does: "Push the branch to `origin`.", how: "`git push origin HEAD`", grounds: "A push to a branch the person merges leaves the machine.", by: "orchestrator", state: "left" }],
    });
    expect(subjects(a.worktree).slice(-3)).toEqual(["chore: record the inspector's verdict", "chore: record the orchestrator's ruling on the inspector's question", "chore: record the inspector's verdict"]);
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector", "orchestrator", "inspector"]);
    expect(status(a.worktree)).toEqual([]);
  });

  it("counts the undecided verdicts alone toward the ceiling of rulings: a verdict that withheld is none of them, so with a ceiling of 1 the first two undecided verdicts are ruled on, the second with `defer` offered, and the third inspection is offered `cleared` and `withheld` alone (#538, scenarios 12 to 15)", async () => {
    const inspector = (given: Given): string => runSection(given, given.run === 1 ? "withheld reason: the changelog is missing" : `undecided question: Does run ${String(given.run)} read the frame as the build does?`);
    const { adapter, started } = noted(roles({ proofer: clean, inspector }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter, undecidedCeiling: 1 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "stopped");
    const stopped = await again(c, a.id, "stopped");
    // The withheld verdict stopped the chain. The first question after it was ruled on, which owed the inspection again and no gate, the second was ruled on with `defer` offered, and the inspector's next verdict, an `undecided` one where none was offered, failed its stage.
    expect(stagesOf(stopped)).toEqual([["inspection", "finished"], ["inspection", "finished"], ["ruling", "finished"], ["inspection", "finished"], ["ruling", "finished"], ["inspection", "failed"]]);
    expect(stopped.says).toBe("The inspector's session failed: its verdict is `undecided`, and this inspection offered `cleared` and `withheld` alone, since the ceiling of rulings is past.");
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector", "inspector", "orchestrator", "inspector", "orchestrator", "inspector"]);
    expect(started.filter(({ role }) => role?.role === "orchestrator").map(({ prompt }) => prompt.includes("step or defer>"))).toEqual([false, true]);
    // Nothing of the failed run is written, and the inspector's prompts offered no `undecided` after the ceiling.
    expect(inspectionAt(a.worktree)?.match(/^## Run \d+$/gmu)).toEqual(["## Run 1", "## Run 2", "## Run 3"]);
    expect(started.map(({ role, prompt }) => (role?.role === "inspector" ? prompt.includes("verdict is `Verdict: cleared` or `Verdict: withheld reason: <reason>` alone") : null))).toEqual([false, false, null, false, null, true]);
    expect(commitsAfterMain(a.worktree).at(-1)).toEqual({ subject: "chore: record the orchestrator's ruling on the inspector's question", body: TRAILER, paths: [DECISIONS] });
    expect(readDecisionRecord(readFileSync(join(a.worktree, DECISIONS), "utf8"))).toMatchObject({ decisions: [{ id: 1, kind: "answered", by: "orchestrator" }, { id: 2, kind: "answered", by: "orchestrator" }], questions: [] });
    expect(status(a.worktree)).toEqual([]);
  });

  it("counts no verdict but one a commit holds, and builds the inspection on the file as the head holds it: an inspection the worktree holds and no commit does leaves the inspection owed, and is not committed with the daemon's section", async () => {
    let withholds = true;
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: roles({ proofer: clean, inspector: (given) => runSection(given, withholds ? "withheld reason: the changelog is missing" : "cleared") }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "stopped");
    const committed = inspectionAt(a.worktree) ?? "";
    const target = `${git(a.worktree, "rev-parse", "HEAD~2").trim()} against main`;
    // An inspection of the gate's commit that the person wrote by hand, in the worktree alone.
    writeFileSync(join(a.worktree, INSPECTION), `${committed}\n${withOwleryLines(runSection({ heading: "## Run 2", target }), "the session", "by-hand")}`);
    withholds = false;
    const cleared = await again(c, a.id, "rested");
    expect(stagesOf(cleared)).toEqual([["inspection", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    const now = inspectionAt(a.worktree);
    expect(now).toBe(`${committed}\n${withOwleryLines(runSection({ heading: "## Run 2", target }), "the session", "fake-2")}`);
    expect([readFileSync(join(a.worktree, INSPECTION), "utf8"), status(a.worktree)]).toEqual([now, []]);
  });

  /** The orchestrator that rules `answered` on each question, and `defer` where its prompt offers it. */
  const defers = (prompt: string): string => (prompt.includes("step or defer>") ? deferBlock(1, "Neither the frame nor a policy says whether the build may read the frame so.") : judges(prompt));

  it("rules on the first two undecided verdicts of an inspection where the daemon's options name no ceiling, carries the third's question to the person under a heavy decision, and offers the later inspection `cleared` and `withheld` alone, naming the decision, so the chain rests at the pull request (#538, scenarios 12 to 14)", async () => {
    const question = (run: number): string => `Does run ${String(run)} read the frame as the build does?`;
    const inspector = (given: Given): string => runSection(given, given.run <= 3 ? `undecided question: ${question(given.run)}` : "cleared");
    const { adapter, started } = noted(roles({ proofer: clean, inspector, orchestrator: defers }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(UNDECIDED_CEILING).toBe(2);
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(stagesOf(chain)).toEqual([["inspection", "finished"], ["ruling", "finished"], ["inspection", "finished"], ["ruling", "finished"], ["inspection", "finished"], ["ruling", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector", "orchestrator", "inspector", "orchestrator", "inspector", "orchestrator", "inspector"]);
    // The first two rulings are offered the kinds of today alone, and the third `defer` besides.
    expect(started.filter(({ role }) => role?.role === "orchestrator").map(({ prompt }) => prompt.includes("step or defer>"))).toEqual([false, false, true]);
    const record = readDecisionRecord(readFileSync(join(a.worktree, DECISIONS), "utf8"));
    expect(record.decisions.map(({ id, kind, by }) => [id, kind, by])).toEqual([[1, "answered", "orchestrator"], [2, "answered", "orchestrator"], [3, "route", "orchestrator"]]);
    expect(record.decisions[2]).toMatchObject({ decided: `The inspector's question is carried to the person: ${question(3)}`, grounds: "Neither the frame nor a policy says whether the build may read the frame so.", heavy: "The question stands unanswered in the merged code unless the person acts on it: neither the code nor a policy settles it." });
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
    expect(rested.says).toBe("Pull request #1 is open.");
    expect(started.filter(({ role }) => role?.role === "inspector").map(({ prompt }) => givenInspection(prompt).run)).toEqual([1, 2, 3, 4, 4]);
  });

  it("runs the ruling on the newest verdict's question at the next start, before another inspection, where a chain was cut between the verdict's commit and the ruling's: the ruling's stage failed, which leaves the records a cut leaves (#538, scenario 16)", async () => {
    let refuses = true;
    const orchestrator = (prompt: string): string => (refuses && prompt.includes("step or defer>") ? "I read the records, and I rule on nothing." : defers(prompt));
    const inspector = (given: Given): string => runSection(given, given.run <= 3 ? `undecided question: Does run ${String(given.run)} read the frame as the build does?` : "cleared");
    const { adapter, started } = noted(roles({ proofer: clean, inspector, orchestrator }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stagesOf(stopped).slice(-2)).toEqual([["inspection", "finished"], ["ruling", "failed"]]);
    // The third verdict stands and its ruling does not.
    expect(subjects(a.worktree).at(-1)).toBe("chore: record the inspector's verdict");
    expect(inspectionAt(a.worktree)?.match(/^## Run \d+$/gmu)).toEqual(["## Run 1", "## Run 2", "## Run 3"]);
    refuses = false;
    started.length = 0;
    const rested = await again(c, a.id, "rested");
    expect(rested.says).toBe("Pull request #1 is open.");
    // The ruling comes first, and the inspector that follows it is run 4.
    expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator", "inspector"]);
    expect(givenInspection(started[1]?.prompt ?? "").run).toBe(4);
    expect(started[1]?.prompt).toContain("\n- Decision 3: Does run 3 read the frame as the build does?\n");
  });

  /** A chain cut between its one `undecided` verdict and the ruling on it, the ruling's stage having failed. The orchestrator rules on the question once the case says so. */
  async function cutBeforeRuling(question: string) {
    let refuses = true;
    const orchestrator = (prompt: string): string => (refuses ? "I read the records, and I rule on nothing." : givenQuestions(prompt) === 1 ? rulingBlock(1, "answered", "The frame's item 4 covers it.", "Read in `frame/design.md`.") : judges(prompt));
    const inspector = (given: Given): string => runSection(given, given.run === 1 ? `undecided question: ${question}` : "cleared");
    const { adapter, started } = noted(roles({ proofer: clean, inspector, orchestrator }));
    const { made, c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stagesOf(stopped).slice(-2)).toEqual([["inspection", "finished"], ["ruling", "failed"]]);
    expect(subjects(a.worktree).at(-1)).toBe("chore: record the inspector's verdict");
    refuses = false;
    started.length = 0;
    return { made, c, a, started, owed: stopped.stages.length };
  }
  const QUESTION = "Does the frame's item 4 cover a renamed branch?";

  it("runs the ruling on the verdict's question before another inspection where a merge of the base that git made stands between the verdict and the ruling: the merge brings a path of the gate's input, so the gate runs first and no round, and the merge's subject hides neither the verdict nor the ruling (#538, scenario 20)", async () => {
    const { made, c, a, started, owed } = await cutBeforeRuling(QUESTION);
    write(made.repo, "on-main.txt", "on main\n");
    commitAll(made.repo, "feat: on main");
    git(a.worktree, "merge", "--no-ff", "--quiet", "-m", "chore: merge main", "main");
    expect(git(a.worktree, "rev-list", "--parents", "-n", "1", "HEAD").trim().split(" ")).toHaveLength(3);
    const rested = await again(c, a.id, "rested");
    expect(rested.says).toBe("Pull request #1 is open.");
    expect(stagesOf(rested).slice(owed)).toEqual([["gate", "finished"], ["ruling", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator", "inspector"]);
    expect(started[0]?.prompt).toContain(`1. ${QUESTION}\n`);
    expect(givenInspection(started[1]?.prompt ?? "").run).toBe(2);
  });

  it("runs the round and the gate before the ruling where the merge of the base between the verdict and the ruling carries a resolution a party wrote outside the work item's directory, and then the ruling before the inspection (#538, scenario 20, with #536's H3)", async () => {
    const { made, c, a, started, owed } = await cutBeforeRuling(QUESTION);
    write(made.repo, "on-main.txt", "on main\n");
    commitAll(made.repo, "feat: on main");
    // The resolution holds a file that neither parent holds, as a hand resolution of a conflict does.
    git(a.worktree, "merge", "--no-ff", "--no-commit", "--quiet", "main");
    write(a.worktree, "resolved.txt", "Written by hand in the merge\n");
    git(a.worktree, "add", "resolved.txt");
    git(a.worktree, "commit", "--quiet", "-m", "chore: merge main, by hand");
    const rested = await again(c, a.id, "rested");
    expect(rested.says).toBe("Pull request #1 is open.");
    expect(stagesOf(rested).slice(owed)).toEqual([["round", "finished"], ["gate", "finished"], ["ruling", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "orchestrator", "inspector"]);
    expect(started[1]?.prompt).toContain(`1. ${QUESTION}\n`);
  });

  it("names no session a verdict block cannot name, and gives the inspector the frame, the phase records, the changelog and the record of the issue the work item was picked from where the directory holds them: a fix pass whose session named an id of two words is recorded with the routing's trailer alone, a trailer written by hand with such a value is passed over, and one with an id is taken", async () => {
    const session = (_prompt: string, role?: { role: string }): { id: string; model: string | null } => ({ id: role?.role === "crafter" ? "two words" : `${role?.role ?? "none"}-1`, model: "owl-large" });
    const { adapter, started } = noted(roles({}, { session }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY));
    write(a.worktree, `${DIRECTORY}/frame/design.md`, "# Design\n");
    write(a.worktree, `${DIRECTORY}/trail/phases/phase-1.md`, "# Phase 1\n");
    write(a.worktree, `${DIRECTORY}/changelog.md`, "- A greeting.\n");
    write(a.worktree, `${DIRECTORY}/issue.md`, "# Issue #7: A greeting\n");
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing", "-m", "IADD-Built-By: s-7\nIADD-Built-By: by hand, twice");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(commitsAfterMain(a.worktree).find(({ subject }) => subject === "chore: record the fix pass of round 1")?.body).toBe(TRAILER);
    expect(inspectionAt(a.worktree)).toContain("\nVerdict: cleared\nbuilt-by: the session, s-7\ninspected-by: inspector-1\nmodel: owl-large\n");
    expect(started.at(-1)?.prompt).toContain(`- The broad gate's record: \`${DIRECTORY}/trail/gate.md\`\n- The frame: \`${DIRECTORY}/frame/\`\n- The phase records: \`${DIRECTORY}/trail/phases/\`\n- The changelog fragment: \`${DIRECTORY}/changelog.md\`\n- The issue the work item was picked from, as \`gh\` gave it at the work item's creation: \`${DIRECTORY}/issue.md\`\n`);
  });

  it("names as the builders of a work item whose routing names a crafter each build stage's session and the fix pass's, and no `the session`, and writes no verdict whose inspecting session built a phase (scenario 4 of #54)", async () => {
    let judge = "b-2";
    const session = (prompt: string, role?: { role: string }): { id: string; model: string | null } => ({ id: role?.role === "crafter" ? (phaseOf(prompt) === 0 ? "f-1" : `b-${String(phaseOf(prompt))}`) : role?.role === "inspector" ? judge : "p-1", model: "owl-large" });
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ crafter: builds }, { session }) });
    const a = workItems[0]!;
    framedForBuild(a, planOf(["", ""]), { route: "whole", destination: "stop", answered: TODAY });
    // The line the proofer's finding names, which the fix pass ends.
    write(a.worktree, "feature.txt", "Hello\n");
    commitAll(a.worktree, "feat: greet");
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stagesOf(stopped)).toEqual([["build", "finished"], ["build", "finished"], ["round", "finished"], ["fix-pass", "finished"], ["round", "finished"], ["gate", "finished"], ["inspection", "failed"]]);
    expect(stopped.says).toBe("The inspector's session failed: the inspecting session, b-2, is one of the sessions that built the work, and a session that built gives no verdict.");
    expect(inspectionAt(a.worktree)).toBeNull();

    judge = "i-1";
    await again(c, a.id, "rested");
    expect(inspectionAt(a.worktree)).toContain("\nVerdict: cleared\nbuilt-by: b-1, b-2, f-1\ninspected-by: i-1\nmodel: owl-large\n");
  });

  it("names a fix pass's session that a commit written before the rename carries in the trailer `Seal-Built-By:`, which no commit can rewrite, beside one the trailer `IADD-Built-By:` names, in the order of their commits", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({}) });
    const a = workItems[0]!;
    write(a.worktree, "earlier.txt", "A pass before the rename\n");
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "fix: a pass recorded before the rename", "-m", "Seal-Built-By: s-8");
    write(a.worktree, "later.txt", "A pass after the rename\n");
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "fix: a pass recorded after the rename", "-m", "IADD-Built-By: s-9");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(inspectionAt(a.worktree)).toContain("\nVerdict: cleared\nbuilt-by: the session, s-8, s-9, fake-2\ninspected-by: ");
  });

  it("names no session of another work item whose fix pass's commit a rebase onto the base put on the branch's own line", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({}) });
    const a = workItems[0]!;
    write(made.repo, "other.txt", "Another work item\n");
    git(made.repo, "add", "other.txt");
    git(made.repo, "commit", "--quiet", "-m", "fix: another work item's fix pass", "-m", "IADD-Routing: 1795388600-other-work\nIADD-Built-By: s-other");
    git(a.worktree, "rebase", "--quiet", "main");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(inspectionAt(a.worktree)).toContain("\nVerdict: cleared\nbuilt-by: the session, fake-2\ninspected-by: ");
  });

  it("stops where the reader refuses a line of the inspection the head holds, with the file and the line, and leaves the file as it is", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const file = join(a.worktree, INSPECTION);
    const unread = `${readFileSync(file, "utf8")}\n<!-- a note of the person's -->\n`;
    writeFileSync(file, unread);
    commitAll(a.worktree, "docs: note the inspection");
    const stopped = await again(c, a.id, "stopped");
    expect(stopped.says).toMatch(new RegExp(`^The chain stopped: the reader refuses line \\d+ of ${DIRECTORY}/inspection\\.md: the line begins with \`<!--\``, "u"));
    expect(stagesOf(stopped)).toEqual([["inspection", "finished"], ["pull-request", "finished"]]);
    expect(started).toHaveLength(1);
    expect([readFileSync(file, "utf8"), git(a.worktree, "show", `HEAD:${INSPECTION}`), status(a.worktree)]).toEqual([unread, unread, []]);
  });

  it("reads a chain an earlier build stored as reviewed as no chain: the daemon lists every repository and every work item of the file, and a start runs the step the records owe", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const stood = await standing(cleanups, ["Cleared work", "Other work"], { roleAdapter: adapter });
    const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
    // The records of a branch whose chain an earlier build rested: one round and the gate's run, and no inspection.
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY));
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
    expect([chain.says, stagesOf(chain)]).toEqual(["Pull request #1 is open.", [["inspection", "finished"], ["pull-request", "finished"]]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector"]);
  });

  it("reads a chain an earlier build of this release stored as sealed as no chain: the daemon lists every repository and every work item of the file, keeps the work item's pull request, and a start on the head that pull request was pushed at runs no stage and opens no pull request", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const stood = await standing(cleanups, ["Cleared work", "Other work"], { roleAdapter: adapter });
    const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
    expect(await stood.c.startChain(a.id)).toBe("done");
    const rested = await stood.c.chain(a.id, "rested");
    // The store's file holds the chain that rests, and the case gives it the state an earlier build wrote.
    await stood.d.close();
    const file = join(stood.runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain?: { state: string } | null }[] }[] };
    const item = stored.repositories[0]?.workItems.find(({ id }) => id === a.id);
    expect(item?.chain).toMatchObject({ state: "rested", says: rested.says });
    Object.assign(item?.chain ?? {}, { state: "sealed" });
    writeFileSync(file, JSON.stringify(stored));
    const c = await client(await stood.start(), cleanups);
    const ready = await c.message("ready");
    expect([ready.repositories.length, ready.workItems.map(({ id, chain }) => [id, chain])]).toEqual([1, [[a.id, null], [b.id, null]]]);
    expect(ready.workItems.find(({ id }) => id === a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", pushed: head(a.worktree) });
    // Nothing is owed at the head, and the stored pull request carries it.
    const writes = (): string[] => stood.gh.calls().flatMap((call) => (call[1] === "view" ? [] : [call[1] ?? ""]));
    expect(writes()).toEqual(["list", "create"]);
    expect(await c.startChain(a.id)).toBe("done");
    const again = await c.chain(a.id, "rested");
    expect([again.says, again.stages]).toEqual(["Pull request #1 is open.", []]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "inspector"]);
    expect(writes()).toEqual(["list", "create"]);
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

  /** The chain once it rests with as many stages as given, read from the newest lists, so a list sent before the start is passed over. */
  const restedWith = (c: Client, id: number, stages: number): Promise<Chain> =>
    c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.state === "rested" && chain.stages.length === stages ? chain : undefined;
    });

  it("hands the inspector that follows a lapsed inspection the part that changed since the cleared commit: a commit after the inspection owes a verifying round on the commits after round 1's target, the gate and the inspection, whose prompt names run 1 and its cleared commit and holds the paths that differ since that commit and no other path of the source, and the second verdict names the new gate's commit against the base, where the inspection holds again and the pull request the first start opened carries it", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    // The routing the daemon writes sends the work to a pull request, so the first start rests after the stage that opens it.
    expect(stagesOf(await restedWith(c, a.id, 2))).toEqual([["inspection", "finished"], ["pull-request", "finished"]]);
    const cleared = git(a.worktree, "rev-parse", "HEAD~2").trim();
    // The stand-in for gh lists that pull request open from here on, with the body the stage created.
    gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: head(a.worktree), body: gh.bodies()[1] ?? "" }]) });
    // A commit of a source file the branch did not change before the inspection lapses it.
    write(a.worktree, "later.txt", "Said later\n");
    const lapsedBy = commitAll(a.worktree, "feat: say more");
    expect(await c.until(() => (c.workItem(a.id)?.inspection?.state === "lapsed" ? c.workItem(a.id)?.inspection : undefined))).toMatchObject({ commit: cleared });

    expect(await c.startChain(a.id)).toBe("done");
    const chain = await restedWith(c, a.id, 6);
    expect(stagesOf(chain).slice(2)).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    // The stage is no session, so the sessions started are the two inspections and the round between them.
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector", "proofer", "inspector"]);
    // Round 1 read the commit of the routing, the one before the cleared commit, and round 2 reads the commits after it.
    const routed = git(a.worktree, "rev-parse", `${cleared}~1`).trim();
    expect(givenRound(started[1]?.prompt ?? "")).toMatchObject({ round: 2, target: `${lapsedBy}, fixes ${routed}..${lapsedBy}` });
    const base = a.baseBranch ?? a.baseCommit ?? "";
    const gate = git(a.worktree, "rev-parse", "HEAD~2").trim();
    const prompt = started[2]?.prompt ?? "";
    expect(givenInspection(prompt)).toEqual({ run: 2, heading: "## Run 2", target: `${gate} against ${base}`, owed: [] });
    expect(prompt).toContain(`\n- The inspection this run follows: run 1 of \`${DIRECTORY}/inspection.md\` cleared \`${cleared}\`, and a commit after it lapsed that inspection\n`);
    // Git lists the paths in their order, and `agentory/` comes before `later.txt`.
    expect(prompt).toContain(`\nThe branch changed these paths since the commit run 1 cleared:\n- \`${DIRECTORY}/inspection.md\`\n- \`${DIRECTORY}/trail/gate.md\`\n- \`${DIRECTORY}/trail/rounds/round-2.md\`\n- \`later.txt\`\n\nTheir diff:\n\ndiff --git a/${DIRECTORY}/inspection.md b/${DIRECTORY}/inspection.md\n`);
    expect(prompt).toContain("\ndiff --git a/later.txt b/later.txt\n");
    // The branch changed `feature.txt` before the inspection, and nothing of it since.
    expect(prompt).not.toContain("- `feature.txt`");
    expect(prompt).not.toContain("diff --git a/feature.txt");
    expect(inspectionAt(a.worktree)).toContain(`\n## Run 2\n`);
    expect(inspectionAt(a.worktree)).toContain(`\ntarget: ${gate} against ${base}\nVerdict: cleared\n`);
    expect(chain.says).toBe(`Pull request #1 carries the inspection at ${gate.slice(0, 7)}.`);
    expect(await c.until(() => (c.workItem(a.id)?.inspection?.commit === gate ? c.workItem(a.id)?.inspection : undefined))).toEqual({ state: "cleared", commit: gate, why: null });
  });

  it("hands the inspector the whole branch since its base where the commit the newest inspection names is no ancestor of the gate's commit: a rebase onto a base that gained a commit leaves the cleared commit off the branch, in a work item whose routing stops before the pull request", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { made, c, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    // With the routing the daemon writes, the second start would stop at the pull request stage: the rebase replaced the head the first stage pushed, and the stage never forces a push.
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY).replace("| Destination | open the pull request |", "| Destination | stop before the pull request |"));
    commitAll(a.worktree, "chore: declare the work item's routing");
    expect(await c.startChain(a.id)).toBe("done");
    // The routing's commit is no path of the gate's input, so it owes the inspection on it again, and no gate and no round.
    expect(stagesOf(await restedWith(c, a.id, 1))).toEqual([["inspection", "finished"]]);
    const cleared = git(a.worktree, "rev-parse", "HEAD~1").trim();
    write(made.repo, "on-main.txt", "on main\n");
    commitAll(made.repo, "feat: on main");
    git(a.worktree, "rebase", "--quiet", "main");
    expect(git(a.worktree, "cat-file", "-t", cleared).trim()).toBe("commit");

    expect(await c.startChain(a.id)).toBe("done");
    await restedWith(c, a.id, 4);
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector", "proofer", "inspector"]);
    const prompt = started[2]?.prompt ?? "";
    expect(givenInspection(prompt).run).toBe(2);
    expect(prompt).not.toContain("The inspection this run follows");
    expect(prompt).toMatch(/\nThe branch changed these paths since it left its base:\n(?:- `[^`\n]+`\n)*- `feature\.txt`\n/u);
    expect(prompt).toMatch(/\nTheir diff:\n\n(?:[^\n]*\n)*?diff --git a\/feature\.txt b\/feature\.txt\n/u);
    expect(prompt).not.toContain("on-main.txt");
    expect(gh.calls()).toEqual([]);
  });

  it("runs the gate and the inspection after a last fix pass small by count, with no round 2: the prompt names `round-1#1`, the verdict confirms it with the daemon's lines below, and the chain rests cleared; a commit of the records after it lapses it, and the next inspection names the finding again (S1, S13)", async () => {
    const { adapter, started } = noted(roles());
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: smallWork, roleAdapter: adapter });
    const a = workItems[0]!;
    const rested = await again(c, a.id, "rested");
    expect(stagesOf(rested)).toEqual([["round", "finished"], ["fix-pass", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "crafter", "inspector"]);
    expect(givenInspection(started[2]?.prompt ?? "")).toMatchObject({ run: 1, owed: ["round-1#1"] });
    expect(existsSync(join(a.worktree, DIRECTORY, "trail/rounds/round-2.md"))).toBe(false);
    expect(inspectionAt(a.worktree)).toMatch(/\nconfirms: round-1#1\nVerdict: cleared\nbuilt-by: the session, fake-2\ninspected-by: fake-3\n/u);
    // S13: a note in the records after the verdict lapses it, and the next run confirms the same close again, since the check reads the newest block.
    write(a.worktree, `${DIRECTORY}/notes.md`, "A note.\n");
    commitAll(a.worktree, "docs: note the work item");
    await again(c, a.id, "rested");
    expect(givenInspection(started[3]?.prompt ?? "")).toMatchObject({ run: 2, owed: ["round-1#1"] });
    expect(inspectionAt(a.worktree)?.match(/\nconfirms: round-1#1\n/gu)).toHaveLength(2);
  });

  it("stops at a withheld verdict that leaves the owed finding unconfirmed, and owes round 2 on the commits after round 1's target at the next start, which answers it, then the inspection with none owed (S4)", async () => {
    let withholds = true;
    const { adapter, started } = noted(roles({ inspector: (given) => (withholds ? runSection(given, "withheld reason: `round-1#1` is not fixed at `feature.txt:1`") : runSection(given, "cleared", given.owed)) }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: smallWork, roleAdapter: adapter });
    const a = workItems[0]!;
    const stopped = await again(c, a.id, "stopped");
    expect(stopped.says).toBe("The inspector withheld its verdict: `round-1#1` is not fixed at `feature.txt:1`.");
    withholds = false;
    await again(c, a.id, "rested");
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "crafter", "inspector", "proofer", "inspector"]);
    // Round 2 reads the commits after round 1's target, the fix pass's among them.
    const round1 = /^target: ([0-9a-f]{40}) against main$/mu.exec(readFileSync(join(a.worktree, DIRECTORY, "trail/rounds/round-1.md"), "utf8"))?.[1] ?? "none";
    expect(givenRound(started[3]?.prompt ?? "")).toMatchObject({ round: 2 });
    expect(givenRound(started[3]?.prompt ?? "").target).toMatch(new RegExp(`^[0-9a-f]{40}, fixes ${round1}\\.\\.[0-9a-f]{40}$`, "u"));
    expect(givenInspection(started[4]?.prompt ?? "")).toMatchObject({ run: 2, owed: [] });
  });

  it("writes no cleared verdict that leaves a finding owed a confirmation unconfirmed, nor one whose confirms line names no finding of the last record closed fixed, and the stage stops naming it (S6)", async () => {
    let answer: (given: Given & { owed: string[] }) => string = (given) => runSection(given);
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: smallWork, roleAdapter: roles({ inspector: (given) => answer(given) }) });
    const a = workItems[0]!;
    const unconfirmed = await again(c, a.id, "stopped");
    expect(unconfirmed.says).toContain("The inspector's session failed: its verdict reads `cleared` and holds no `confirms:` line for `round-1#1`, which the prompt named as owed a confirmation");
    expect([inspectionAt(a.worktree), subjects(a.worktree).at(-1)]).toEqual([null, "chore: record the broad gate's run"]);
    answer = (given) => runSection(given, "cleared", ["round-1#1", "round-1#2"]);
    const stray = await again(c, a.id, "stopped");
    expect(stray.says).toContain("The inspector's session failed: its verdict block's `confirms: round-1#2` line names no finding of the last round record closed `fixed`");
    expect(inspectionAt(a.worktree)).toBeNull();
  });
});
