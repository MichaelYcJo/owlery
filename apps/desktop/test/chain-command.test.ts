// layer: process
// The chain command, which a pane's session runs the owl chain through
// (`src/daemon/chain-command.ts`): each case calls its subcommands in a
// temporary repository, in the case's own process, and reads the commits
// they made. No case starts an agent or reaches a remote.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { BASE_RECORDED, ROUNDS_CEILING, earlierRunSays, routeQuestions, routingText, stoppedSays, takenWorkSays, twiceFailedWhy } from "../src/daemon/chain";
import { BASE_OPTION, BUILD_IN_A_PANE, FRAME_IN_A_PANE, NO_DAEMON_ROUTE_SAYS, NO_DEFAULT, USAGE, ceilingRefusesSays, noDaemonSays, waitingSays } from "../src/daemon/chain-command";
import { DIRECT_SAYS } from "../src/daemon/pane-chain";
import type { DestinationChoice, RouteName } from "../src/shared/protocol";
import { BROAD_GATE_NAME, MachineTurns } from "../src/daemon/machine-turns";
import { inside } from "../src/daemon/hooks";
import { NO_ROUTES_SAYS, type RouteLine, type RouteReply, type StageLine, type StoredAnswer, TURN_SOCKET, TurnServer, turnGiver } from "../src/daemon/turn-socket";
import { readDecisionRecord, routeRows, routingAnswer } from "../src/daemon/decision-record";
import { rulesText } from "../src/daemon/adapters/claude-roles";
import { loadWorkflow, stageFor } from "../src/daemon/workflow";
import { STAGE_MODELS_FILE } from "../src/daemon/stage-models";
import { BACK_OPEN, SECTION_OPEN } from "../src/daemon/github";
import { workItemInspection } from "../src/daemon/inspection-state";
import { type Cleanups, TODAY, VERSION, clean, closeFinding, commitAll, commitFix, commitsAfterMain, givenFix, givenRound, givenInspection, head, proofs, roundRecord, runSection, status, until, write } from "./chain-run";
import { BRANCH, BUNDLE, type Owed, bundleCopy, commandOn, commandWorld, inspectThrough } from "./chain-command-run";
import { world } from "./worlds";
import { git, traced } from "./repositories";

const cleanups: Cleanups = [];
/** The repository on `BRANCH` every case starts from, built once, whose broad gate is `true`. A case that names a gate of its own builds its repository. */
const greetWork = world(() => commandWorld());
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The directory the command declares for the cases' branch, from the daemon's clock in the cases. */
const DIRECTORY = "agentory/threads/1795388700-greet";

const read = (file: string | undefined): string => readFileSync(file ?? "", "utf8");


/** The JSON a `PreToolUse` hook's command is handed on its input for an `AskUserQuestion` call that asks these questions. */
const asked = (...questions: string[]): string =>
  JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "AskUserQuestion", tool_input: { questions: questions.map((question) => ({ question, header: "Choice", options: [{ label: "One", description: "The first." }, { label: "Other", description: "The second." }], multiSelect: false })) } });

/** How `ask` ends where it lets the call through. */
const LET_THROUGH = { code: 0, out: "", err: "" };

/** A round record of the cases' work item, by its path from the repository's top. */
const recordOf = (round: number): string => `${DIRECTORY}/trail/rounds/round-${String(round)}.md`;

/** A proofer's answer that raises one finding, and after round 1 confirms the fix of the round before. */
const finds = (given: { round: number; heading: string; target: string }): string => roundRecord(given.heading, given.target, [1], given.round === 1 ? [] : [`round-${String(given.round - 1)}#1`]);

/** A fix pass on a round's record: a commit of the fix, and the record's one finding closed `fixed` with it, which no commit holds. */
const closesFixed = (repo: string, round: number): void => {
  closeFinding(repo, recordOf(round), 1, `fixed ${commitFix(repo)}`);
};

/** Runs the chain through the command to the record of round `last`, each round raising one finding and each fix pass before it, which `owed` hands with no word, closing that finding and recorded by the session. `start` takes `options`. */
async function findingTo(on: Awaited<ReturnType<typeof commandOn>>, last: number, options: string[] = []): Promise<void> {
  await on.said(["start", ...options]);
  for (let round = 1; ; round += 1) {
    const owed = await on.said(["owed"]);
    await on.said(["round", on.answer(`round-${String(round)}.md`, finds(givenRound(read(owed.prompt))))]);
    if (round === last) return;
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round, open: [1] });
    closesFixed(on.repo, round);
    await on.said(["fix-pass", "--by", "the session"]);
  }
}

/** A daemon's turn socket in the run folder of the command's repository, which gives each ask its turn and keeps each stage line the command tells it, in the order it read them; `count` waits until it has read that many. */
async function stagesTold(on: Awaited<ReturnType<typeof commandOn>>): Promise<{ told: StageLine[]; count: (lines: number) => Promise<StageLine[]> }> {
  const told: StageLine[] = [];
  const server = await TurnServer.listen(join(on.runDir, TURN_SOCKET), turnGiver(new MachineTurns({ limit: 1 }), { cores: null, load: () => null }), (line) => told.push(line));
  cleanups.push(() => server.close());
  return { told, count: (lines) => until(() => (told.length >= lines ? told : undefined)) };
}

/**
 * A daemon's turn socket in the run folder of the command's repository that
 * keeps the work item's route as the daemon's store does: it answers `route`
 * with what `keeper.stored` holds, `stored` to begin with, keeps a pane's
 * answer once where it holds none, and refuses with `keeper.refuses` where
 * that names a sentence. `kept` holds each `keep-route` line it read.
 */
async function routesKept(on: Awaited<ReturnType<typeof commandOn>>, stored: StoredAnswer | null = null): Promise<{ kept: RouteLine[]; keeper: { stored: StoredAnswer | null; refuses: string | null } }> {
  const kept: RouteLine[] = [];
  const keeper: { stored: StoredAnswer | null; refuses: string | null } = { stored, refuses: null };
  const server = await TurnServer.listen(join(on.runDir, TURN_SOCKET), turnGiver(new MachineTurns({ limit: 1 }), { cores: null, load: () => null }), () => {}, {
    asked: (): RouteReply => (keeper.refuses === null ? { is: "route", stands: keeper.stored } : { is: "refused", why: keeper.refuses }),
    kept: (line): RouteReply => {
      kept.push(line);
      if (keeper.refuses !== null) return { is: "refused", why: keeper.refuses };
      if (keeper.stored !== null) return { is: "refused", why: "The work item's route stands." };
      keeper.stored = { route: line.route as RouteName, destination: line.destination as DestinationChoice | null, answered: TODAY, in: "pane" };
      return { is: "route", stands: keeper.stored };
    },
  });
  cleanups.push(() => server.close());
  return { kept, keeper };
}

/** The `--answer` options of `choose-route` for the labels a person chose. */
const answers = (...labels: string[]): string[] => ["choose-route", ...labels.flatMap((label) => ["--answer", label])];

describe("the chain command", { timeout: 60_000 }, () => {
  it("runs a chain to an inspection in the order `owed` names: it declares the routing, hands each role its prompt and rules, commits the round's record, the gate's run and the verdict, and the daemon's reader then reads the head as cleared", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.said(["owed"])).toEqual({ step: "start" });
    expect(await on.said(["start"])).toMatchObject({ step: "start", directory: DIRECTORY, declared: true });
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toContain("| Implementation | the session |");

    const round = await on.said(["owed"]);
    const routed = head(on.repo);
    // The round's stage names the shipped model, and no person's default stands in the run folder, so the subagent runs on the workflow's.
    expect(round).toMatchObject({ step: "round", round: 1, target: `${routed} against main`, agent: "owlery:proofer", model: "opus", from: "workflow" });
    expect(round.prompt?.startsWith(join(on.runDir, "chain", "1795388700-greet"))).toBe(true);
    expect(givenRound(read(round.prompt))).toEqual({ round: 1, heading: "# Review round 1: 1795388700-greet", target: `${routed} against main` });
    expect(read(round.prompt)).toContain("- `feature.txt`");
    expect(read(round.rules)).toContain("# Owlery role session: proofer, round");
    // The rules are a pane's subagent's: its head names the person's permission settings, and no answer of the daemon.
    expect(read(round.rules)).toBe(rulesText(BUNDLE, stageFor(loadWorkflow(BUNDLE), { role: "proofer", stage: "round" }), "pane"));
    expect(read(round.rules)).toContain("The person's own permission settings answer every call that asks for permission.");
    expect(await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))])).toMatchObject({ recorded: "round", round: 1, asks: [] });

    const gate = await on.said(["owed"]);
    expect(gate).toEqual({ step: "gate", round: 1, head: head(on.repo) });
    expect(await on.said(["gate"])).toEqual({ recorded: "gate", round: 1, commit: gate.head });
    expect(read(join(on.repo, DIRECTORY, "trail/gate.md"))).toContain(`run: ${gate.head ?? ""} against ${on.main}`);

    const inspection = await on.said(["owed"]);
    // The inspector's stage names its model in the Owl Chain's inspector module, which the session starts the subagent on.
    expect(inspection).toMatchObject({ step: "inspection", round: 1, run: 1, commit: gate.head, target: `${gate.head ?? ""} against main`, agent: "owlery:inspector", model: "opus", from: "workflow" });
    expect(givenInspection(read(inspection.prompt))).toEqual({ run: 1, heading: "## Run 1", target: `${gate.head ?? ""} against main` });
    expect(await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(read(inspection.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"])).toEqual({ recorded: "inspection", run: 1, verdict: "cleared", says: null, commit: gate.head });

    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record review round 1", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);
    expect(commitsAfterMain(on.repo).slice(1).map(({ body }) => body)).toEqual(Array.from({ length: 4 }, () => "IADD-Routing: 1795388700-greet"));
    expect(read(join(on.repo, DIRECTORY, "inspection.md"))).toContain(["Verdict: cleared", "built-by: the session", "inspected-by: agent-inspector", "model: owl-large", `rules: owlery ${VERSION}`, "workflow: owl-chain", "inspector: owl-chain", "```"].join("\n"));
    expect(await on.said(["owed"])).toEqual({ step: "cleared", round: 1, commit: gate.head });
    expect(await workItemInspection({ worktree: on.repo, branch: BRANCH, baseBranch: "main", baseCommit: on.main }, head(on.repo))).toEqual({ state: "cleared", commit: gate.head, why: null });
    expect(status(on.repo)).toEqual([]);
  });

  it("prints the inspection on a commit of the work item's records after a cleared one, and no gate, since the commit changed no path of the gate's input; the inspector's prompt names the gate's run at its earlier commit (S9)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const gate = await on.said(["owed"]);
    await on.said(["gate"]);
    const first = await on.said(["owed"]);
    await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(read(first.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    write(on.repo, `${DIRECTORY}/notes.md`, "A note of the person's.\n");
    const noted = commitAll(on.repo, "docs: note the work");
    const owed = await on.said(["owed"]);
    expect(owed).toMatchObject({ step: "inspection", round: 1, run: 2, commit: noted, target: `${noted} against main` });
    expect(read(owed.prompt)).toContain(`- The broad gate's newest run passed on \`${gate.head ?? ""}\`, a commit before your target, and no path of the gate's input, as \`Check inputs\` of \`agentory/config.json\` names it, differs between that commit and your target`);
    expect(commitsAfterMain(on.repo).filter(({ subject }) => subject === "chore: record the broad gate's run")).toHaveLength(1);
  });

  it("hands each stage as the bundle's workflow names it, and refuses a stage where the loader refuses the workflow, naming the file and the key, with no prompt written", async () => {
    const bundle = bundleCopy(cleanups);
    const file = join(bundle, "workflows", "owl-chain.json");
    const workflow = JSON.parse(read(file)) as { stages: Record<string, Record<string, unknown>> };
    workflow.stages.round = { ...workflow.stages.round, model: "sonnet", documents: ["docs/forms/the-round-record.md"] };
    writeFileSync(file, JSON.stringify(workflow));
    const on = await commandOn(cleanups, { world: greetWork, bundleDir: bundle });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    expect(round).toMatchObject({ step: "round", round: 1, agent: "owlery:proofer", model: "sonnet", from: "workflow" });
    expect(read(round.rules)).toContain("- `docs/forms/the-round-record.md`\n");
    expect(read(round.rules)).not.toContain("===== skills/code-review/SKILL.md =====");
    writeFileSync(file, read(file).replace('"rounds-then-inspection"', '"rounds-alone"'));
    const prompt = round.prompt ?? "";
    writeFileSync(prompt, "stale\n");
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `The workflow file ${file} is refused at \`skeleton\`: it names "rounds-alone", and the one skeleton of this version is rounds-then-inspection.\n` });
    expect(read(prompt)).toBe("stale\n");
  });

  it("hands each stage on the model in force: the person's default from `stage-models.json` of the run folder over the workflow's, with the rung each came from, and the workflow's where the file names none for the stage or holds no object (scenario 6, its rung of the person)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    writeFileSync(join(on.runDir, STAGE_MODELS_FILE), JSON.stringify({ "fix-pass": "sonnet", round: "gpt" }));
    await on.said(["start"]);
    const first = await on.said(["owed"]);
    expect(first).toMatchObject({ step: "round", round: 1, agent: "owlery:proofer", model: "opus", from: "workflow" });
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt))))]);
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round: 1, agent: "owlery:crafter", model: "sonnet", from: "person" });
    writeFileSync(join(on.runDir, STAGE_MODELS_FILE), "[]");
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round: 1, agent: "owlery:crafter", model: "opus", from: "workflow" });
  });

  /** The sentence a `Models` row that does not read is refused with, naming the part. */
  const modelsRefused = (part: string): string => `The routing's row \`Models\` does not read: ${part}. It names each stage as \`<stage>: <model>\`, joined by \`, \`, with a stage of frame, build, round, fix-pass, inspection or judgment and a model of fable, opus, sonnet or haiku.`;

  it("writes the `Models` row `start --models` names before the `Branch` row, and hands each stage on the work item's choice over the person's default, with the rung each came from (scenarios 6 and 8)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    writeFileSync(join(on.runDir, STAGE_MODELS_FILE), JSON.stringify({ "fix-pass": "sonnet", round: "haiku" }));
    expect(await on.said(["start", "--models", "round: fable"])).toMatchObject({ step: "start", directory: DIRECTORY, declared: true });
    const routing = read(join(on.repo, DIRECTORY, "routing.md"));
    expect(routing).toBe(routingText("1795388700-greet", BRANCH, TODAY, null, null, null, new Map([["round", "fable"]])));
    expect(routing).toContain("| Implementation | the session |\n| Models | round: fable |\n| Branch | feat/greet |\n");
    expect(git(on.repo, "show", `HEAD:${DIRECTORY}/routing.md`)).toBe(routing);
    const first = await on.said(["owed"]);
    expect(first).toMatchObject({ step: "round", round: 1, agent: "owlery:proofer", model: "fable", from: "routing" });
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt))))]);
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round: 1, agent: "owlery:crafter", model: "sonnet", from: "person" });
    // A start on a routing that stands passes the choice it holds, and is refused another.
    expect(await on.said(["start", "--models", "round: fable"])).toMatchObject({ declared: false });
    expect(await on.run(["start", "--models", "round: opus"])).toEqual({ code: 1, out: "", err: `${DIRECTORY}/routing.md stands and chooses \`round: fable\` in its \`Models\` row, and \`start\` writes a routing only where none names the branch. Change the row in that file and commit it.\n` });
    expect(status(on.repo)).toEqual([]);
  });

  it("refuses a `start --models` whose value does not read, with the row's sentence and the usage, and writes nothing (scenario 8)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run(["start", "--models", "round: gpt"])).toEqual({ code: 1, out: "", err: `${modelsRefused("`round: gpt`")}\n${USAGE}` });
    expect(await on.run(["start", "--models", ""])).toEqual({ code: 1, out: "", err: `${modelsRefused("it holds no stage")}\n${USAGE}` });
    expect(existsSync(join(on.repo, "agentory/threads"))).toBe(false);
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet"]);
  });

  it("refuses to hand a stage where the committed `Models` row does not read, with the row's sentence and no prompt written, and reads the row the head holds and not one edited and not committed (scenario 7)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const file = join(on.repo, DIRECTORY, "routing.md");
    const routed = read(file);
    writeFileSync(file, routed.replace("| Branch |", "| Models | round: gpt |\n| Branch |"));
    // The row is not committed, so the head's routing chooses nothing.
    expect(await on.said(["owed"])).toMatchObject({ step: "round", model: "opus", from: "workflow" });
    commitAll(on.repo, "chore: choose a model for the rounds");
    const folder = join(on.runDir, "chain", "1795388700-greet");
    rmSync(folder, { recursive: true, force: true });
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `${modelsRefused("`round: gpt`")}\n` });
    expect(existsSync(join(folder, "round-1.prompt.md"))).toBe(false);
    expect(await on.run(["models"])).toEqual({ code: 1, out: "", err: `${modelsRefused("`round: gpt`")}\n` });
  });

  it("prints with `models` each stage's model in force with its rung, and the record of the repository's ledger: a line for each stage and model, and how many entries named no model (scenario 9)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    writeFileSync(join(on.runDir, STAGE_MODELS_FILE), JSON.stringify({ "fix-pass": "sonnet" }));
    const top = git(on.repo, "rev-parse", "--show-toplevel").trim();
    const entry = (workItemId: number, stage: { role: string; stage: string }, round: number, model: string | undefined, costUsd: number | null, more: Record<string, unknown> = {}) => ({
      workItemId,
      repo: top,
      branch: BRANCH,
      stage,
      chain: { kind: stage.stage, round },
      startedAt: 1000,
      endedAt: 2000,
      state: "finished",
      stopped: null,
      usage: costUsd === null ? null : { costUsd, converted: true, models: [] },
      account: null,
      ...(model === undefined ? {} : { model }),
      ...more,
    });
    const PROOFER = { role: "proofer", stage: "round" };
    const lines = [
      entry(1, PROOFER, 1, "opus", 0.5),
      entry(1, PROOFER, 2, "opus", 0.7),
      entry(2, PROOFER, 1, "sonnet", 0.1),
      entry(3, { role: "crafter", stage: "fix-pass" }, 1, "opus", null, { state: "failed", stopped: "limit" }),
      // A line an earlier build wrote names no model.
      entry(3, PROOFER, 1, undefined, 0.2),
      // Another repository's entry is not this one's record.
      entry(4, PROOFER, 1, "opus", 9, { repo: "/elsewhere" }),
    ];
    writeFileSync(join(on.runDir, "ledger.jsonl"), `${lines.map((line) => JSON.stringify(line)).join("\n")}\n`);
    const record = [
      { stage: "round", model: "opus", runs: 2, stopped: 0, meanCostUsd: 0.6, converted: true, workItems: 1, meanRounds: 2 },
      { stage: "round", model: "sonnet", runs: 1, stopped: 0, meanCostUsd: 0.1, converted: true, workItems: 1, meanRounds: 1 },
      { stage: "fix-pass", model: "opus", runs: 1, stopped: 1, meanCostUsd: null, converted: false },
    ];
    const stages = (round: { model: string; from: string }) => [
      { role: "framer", stage: "frame", model: "opus", from: "workflow" },
      { role: "crafter", stage: "build", model: "opus", from: "workflow" },
      { role: "proofer", stage: "round", ...round },
      { role: "crafter", stage: "fix-pass", model: "sonnet", from: "person" },
      { role: "inspector", stage: "inspection", model: "opus", from: "workflow" },
      { role: "orchestrator", stage: "judgment", model: "opus", from: "workflow" },
    ];
    // Before `start` no routing chooses, so the stages stand on the person's defaults and the workflow's models.
    expect(await on.said(["models"])).toEqual({ stages: stages({ model: "opus", from: "workflow" }), record, unnamed: 1 });
    await on.said(["start", "--models", "round: haiku"]);
    expect(await on.said(["models"])).toEqual({ stages: stages({ model: "haiku", from: "routing" }), record, unnamed: 1 });
    expect(await on.run(["models", "--base", "main"])).toEqual({ code: 1, out: "", err: `The subcommand takes no option --base.\n${USAGE}` });
  });

  it("names in a stage's prompt the worktree it is run in, by the top git gives, whatever folder the pane stands in: run below the top of a linked worktree while `PWD` and `OLDPWD` name the repository's other worktree, the round's prompt opens with the linked worktree's top and names no path of the other", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    // The pane stands in the repository's first worktree, and its session made a linked one for the branch.
    git(on.repo, "checkout", "--quiet", "main");
    const linked = join(on.folder, "linked");
    git(on.repo, "worktree", "add", "--quiet", linked, BRANCH);
    const below = join(linked, "agentory");
    const pane = { PWD: on.repo, OLDPWD: on.repo };
    expect((await on.run(["start"], pane, "", below)).code).toBe(0);
    const owed = await on.run(["owed"], pane, "", below);
    const round = JSON.parse(owed.out.split("\n")[0] ?? "") as Owed;
    const top = git(below, "rev-parse", "--show-toplevel").trim();
    const prompt = read(round.prompt);
    expect(prompt.split("\n")[0]).toBe(`Review round 1 of the work item \`1795388700-greet\`, in its worktree \`${top}\`. Every path below is from that worktree's top.`);
    expect(prompt).not.toContain(on.repo);
  });

  it("writes the pull request body's inspection section and the back's section into the run folder, the back saying that the stages ran outside the daemon, and refuses a branch with no verdict", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const none = await on.run(["body"]);
    expect(none).toMatchObject({ code: 1, out: "" });
    expect(none.err).toBe(`${DIRECTORY}/inspection.md holds no verdict block at the head commit, so the body has no inspection to carry.\n`);
    await git(on.repo, "reset", "--quiet", "--hard", on.built);
    const cleared = await inspectThrough(on);
    const { body } = await on.said<{ body: string }>(["body"]);
    expect(body).toBe(join(on.runDir, "chain", "1795388700-greet", "pull-request-body.md"));
    const text = read(body);
    expect(text.startsWith(`${SECTION_OPEN}\n## Inspection\n`)).toBe(true);
    expect(text).toContain(`target: ${cleared} against main`);
    expect(text).toContain(`${BACK_OPEN}\n## Inspection sheet`);
    expect(text).toContain("ran outside Owlery's daemon");
  });

  it("hands a pane's fix pass the prompt that names the heavy runs the records root declares, the paths of their input changed since the branch left its base, and the test files its listing prints for the paths changed outside the directory, run in the pane's worktree (S7 of #472)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const config = JSON.parse(read(join(on.repo, "agentory/config.json"))) as Record<string, unknown>;
    write(on.repo, "agentory/config.json", `${JSON.stringify({ ...config, "Heavy commands": { screenshots: "pnpm run screenshots" }, "Check inputs": { screenshots: ["feature.txt"] }, "Tests reading paths": "printf '%s\\n'" }, null, 2)}\n`);
    commitAll(on.repo, "chore: name the heavy runs");
    await on.said(["start"]);
    const first = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt))))]);
    const pass = await on.said(["owed"]);
    expect(pass).toMatchObject({ step: "fix-pass", round: 1 });
    const prompt = read(pass.prompt);
    const fork = git(on.repo, "merge-base", "HEAD", "main").trim();
    expect(prompt).toContain(`\nHeavy runs since \`${fork.slice(0, 8)}\`, where the branch left its base:\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`feature.txt\`: its input changed in \`feature.txt\`. The work item commits no file of it in \`${DIRECTORY}/screenshots/\`.\n`);
    expect(prompt).toContain("\nThe test files that read the paths changed outside the work item's directory since then, as `printf '%s\\n'` lists them: `agentory/config.json`, `feature.txt`. List the paths your own change touches with the same command before you hand back.\n");
  });

  it("records a fix pass's close blocks with the pass's session in the `IADD-Built-By` trailer, owes the verifying round, and names that session among the builders of the verdict, which a judging id that is a builder's or `the session` is refused for", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const first = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt))))]);
    const pass = await on.said(["owed"]);
    expect(pass).toMatchObject({ step: "fix-pass", round: 1, open: [1], agent: "owlery:crafter", model: "opus", from: "workflow" });
    const { record, open } = givenFix(read(pass.prompt));
    const fix = commitFix(on.repo);
    for (const finding of open) closeFinding(on.repo, record, finding, `fixed ${fix}`);
    const unnamed = await on.run(["fix-pass"]);
    expect(unnamed.code).toBe(1);
    expect(unnamed.err).toContain("`fix-pass` takes `--by` with the id of the subagent that made the pass");
    expect(await on.said(["fix-pass", "--by", "agent-crafter"])).toMatchObject({ recorded: "fix-pass", round: 1, open: [] });
    expect(commitsAfterMain(on.repo).at(-1)).toMatchObject({ subject: "chore: record the fix pass of round 1", body: "IADD-Routing: 1795388700-greet\nIADD-Built-By: agent-crafter" });

    const second = await on.said(["owed"]);
    expect(second).toMatchObject({ step: "round", round: 2, agent: "owlery:proofer" });
    await on.said(["round", on.answer("round-2.md", proofs(givenRound(read(second.prompt))))]);
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    const answer = on.answer("inspection-1.md", runSection(givenInspection(read(inspection.prompt))));
    const before = head(on.repo);
    const builder = await on.run(["inspect", answer, "--inspected-by", "agent-crafter", "--model", "owl-large"]);
    expect(builder).toEqual({ code: 1, out: "", err: "The inspector's session failed: the inspecting session, agent-crafter, is one of the sessions that built the work, and a session that built gives no verdict.\n" });
    const session = await on.run(["inspect", answer, "--inspected-by", "the session", "--model", "owl-large"]);
    expect(session).toEqual({ code: 1, out: "", err: "The inspector's session failed: the inspecting session is named `the session`, which names the session that built the work, and a session that built gives no verdict.\n" });
    expect(head(on.repo)).toBe(before);
    expect(status(on.repo)).toEqual([]);
    await on.said(["inspect", answer, "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(read(join(on.repo, DIRECTORY, "inspection.md"))).toContain("built-by: the session, agent-crafter\ninspected-by: agent-inspector\n");
  });

  it("stops at the ceiling of rounds where a round leaves a finding open, in a run that answers `Automation` `yes` too: `owed` prints the step `ceiling`, writes no prompt and commits nothing, the person's word for that round hands its one fix pass, which `fix-pass` records on the same word, and a word for another round passes no stop (issue #246)", async () => {
    const on = await commandOn(cleanups, { world: greetWork, roundsCeiling: 2 });
    // Below the ceiling, `owed` hands round 1's fix pass with no word, and `fix-pass` records it.
    await findingTo(on, 2, ["--automation", "yes"]);
    const before = head(on.repo);
    const stop = { step: "ceiling", round: 2, ceiling: 2, open: [1] };
    expect(await on.run(["owed"])).toEqual({ code: 0, out: `${JSON.stringify(stop)}\n`, err: "" });
    expect(existsSync(join(on.runDir, "chain", "1795388700-greet", "fix-pass-2.prompt.md"))).toBe(false);
    expect(await on.said(["owed", "--persons-word", "1"])).toEqual(stop);
    expect(head(on.repo)).toBe(before);
    expect(status(on.repo)).toEqual([]);

    const pass = await on.said(["owed", "--persons-word", "2"]);
    expect(pass).toMatchObject({ step: "fix-pass", round: 2, open: [1], agent: "owlery:crafter", prompt: join(on.runDir, "chain", "1795388700-greet", "fix-pass-2.prompt.md") });
    expect(givenFix(read(pass.prompt))).toEqual({ record: recordOf(2), open: [1] });
    expect(read(pass.rules)).toBe(rulesText(BUNDLE, stageFor(loadWorkflow(BUNDLE), { role: "crafter", stage: "fix-pass" }), "pane"));
    closesFixed(on.repo, 2);
    expect(await on.said(["fix-pass", "--by", "agent-crafter", "--persons-word", "2"])).toMatchObject({ recorded: "fix-pass", round: 2, open: [] });

    // Round 3 leaves a finding open, and the word for round 2 passes no stop of round 3's.
    const third = await on.said(["owed", "--persons-word", "2"]);
    expect(third).toMatchObject({ step: "round", round: 3 });
    await on.said(["round", on.answer("round-3.md", finds(givenRound(read(third.prompt))))]);
    expect(await on.said(["owed", "--persons-word", "2"])).toEqual({ ...stop, round: 3 });
    expect(status(on.repo)).toEqual([]);
  });

  it("refuses a fix pass the ceiling stops, with its sentence and with nothing committed, leaves the pass's commits and close blocks in the worktree, and records them with the person's word for that round (issue #246)", async () => {
    const on = await commandOn(cleanups, { world: greetWork, roundsCeiling: 2 });
    await findingTo(on, 2);
    closesFixed(on.repo, 2);
    const before = head(on.repo);
    const refused = { code: 1, out: "", err: `${ceilingRefusesSays(2, 2)}\n` };
    expect(ceilingRefusesSays(2, 2)).toBe("Review round 2 left a finding open, and the chain stops for the person from round 2 on, so `fix-pass` records no fix pass of round 2. Once the person has said to go on, the same call with `--persons-word 2` records it.");
    expect(await on.run(["fix-pass", "--by", "the session"])).toEqual(refused);
    expect(await on.run(["fix-pass", "--by", "the session", "--persons-word", "1"])).toEqual(refused);
    expect(head(on.repo)).toBe(before);
    expect(status(on.repo)).toEqual([` M ${recordOf(2)}`]);
    expect(await on.said(["fix-pass", "--by", "the session", "--persons-word", "2"])).toMatchObject({ recorded: "fix-pass", round: 2, open: [] });
    expect(commitsAfterMain(on.repo).at(-1)).toMatchObject({ subject: "chore: record the fix pass of round 2" });
    expect(status(on.repo)).toEqual([]);
  });

  it("stops at the daemon's ceiling of rounds where the command's context names none, as the built command runs, and hands each fix pass below it (issue #246)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await findingTo(on, ROUNDS_CEILING);
    expect(await on.said(["owed"])).toEqual({ step: "ceiling", round: ROUNDS_CEILING, ceiling: ROUNDS_CEILING, open: [1] });
  });

  it("refuses what the daemon's chain refuses, each with its sentence and with nothing committed: a record the reader refuses, a subcommand for a step the records do not owe, a head that moved after the prompt was handed, and a change outside the work item's directory", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    const given = givenRound(read(round.prompt));
    const before = head(on.repo);
    const refused = async (args: string[], says: string): Promise<void> => {
      const end = await on.run(args);
      expect(end, args.join(" ")).toEqual({ code: 1, out: "", err: `${says}\n` });
      expect(head(on.repo), args.join(" ")).toBe(before);
    };

    await refused(["round", on.answer("headed.md", roundRecord("# Review round 2: 1795388700-greet", given.target))], "Review round 1 failed: its record is headed `# Review round 2: 1795388700-greet`, and the round was given `# Review round 1: 1795388700-greet`.");
    await refused(["round", on.answer("none.md", "I found nothing.\n")], "Review round 1 failed: its answer holds no round record: no line of it reads `# Review round 1: 1795388700-greet`.");
    await refused(["gate"], "The records owe review round 1, and `gate` records the broad gate. Ask `owed` for the step.");
    await refused(["inspect", on.answer("early.md", runSection({ heading: "## Run 1", target: given.target })), "--inspected-by", "agent-inspector", "--model", "owl-large"], "The records owe review round 1, and `inspect` records the inspection. Ask `owed` for the step.");
    await refused(["fix-pass", "--by", "the session"], "The records owe review round 1, and `fix-pass` records a fix pass. Ask `owed` for the step.");

    // A file no commit holds, outside the work item's directory.
    writeFileSync(join(on.repo, "loose.txt"), "loose\n");
    await refused(["round", on.answer("clean.md", clean(given))], "Review round 1 failed: the worktree holds a change no commit holds outside the work item's directory, at loose.txt.");
    expect(existsSync(join(on.repo, DIRECTORY, "trail"))).toBe(false);

    // The head moved after `owed` handed the round its target: the record names the tree the proofer read, and the round now owed is another's.
    const moved = commitAll(on.repo, "feat: loose");
    const late = await on.run(["round", on.answer("clean.md", clean(given))]);
    expect(late).toEqual({ code: 1, out: "", err: `Review round 1 failed: its record's target line reads \`${given.target}\`, and the round was given \`${moved} against main\`.\n` });
    expect(head(on.repo)).toBe(moved);
    expect(status(on.repo)).toEqual([]);
  });

  it("refuses a broad gate that fails, with the gate's sentence and what the command printed, and commits no run", async () => {
    const on = await commandOn(cleanups, { gate: "echo the suite is red; exit 3" });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const before = head(on.repo);
    expect(await on.run(["gate"])).toEqual({ code: 1, out: "", err: "The broad gate failed: the command exited with code 3.\nthe suite is red\n" });
    expect(head(on.repo)).toBe(before);
    expect(existsSync(join(on.repo, DIRECTORY, "trail/gate.md"))).toBe(false);
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 1, head: before });
  });

  it("asks the daemon for a turn on the machine before it runs the broad gate: it says it waits while another heavy command holds the turn and starts the command once that ends, and where no daemon answers it runs the gate at once and says so", async () => {
    const owesGate = async (on: Awaited<ReturnType<typeof commandOn>>): Promise<void> => {
      await on.said(["start"]);
      const round = await on.said(["owed"]);
      await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    };
    const alone = await commandOn(cleanups, { gate: 'touch "$HOME/gate.ran"' });
    await owesGate(alone);
    expect(await alone.said(["gate"])).toMatchObject({ recorded: "gate", round: 1 });
    expect(alone.told).toEqual([noDaemonSays(BROAD_GATE_NAME)]);

    const on = await commandOn(cleanups, { gate: 'touch "$HOME/gate.ran"' });
    await owesGate(on);
    const turns = new MachineTurns({ limit: 1 });
    const server = await TurnServer.listen(join(on.runDir, TURN_SOCKET), turnGiver(turns, { cores: null, load: () => null }));
    cleanups.push(() => server.close());
    const held = turns.ask({ folder: on.folder, name: "test", place: "build" });
    const gate = on.run(["gate"]);
    await until(() => (on.told.length > 0 ? true : undefined));
    expect(on.told).toEqual([waitingSays(BROAD_GATE_NAME, 0)]);
    expect(turns.queue()).toEqual([
      { folder: on.folder, name: "test", place: "build", since: expect.any(Number), state: "running" },
      { folder: on.repo, name: BROAD_GATE_NAME, place: "gate", since: expect.any(Number), state: "waiting" },
    ]);
    expect(existsSync(join(on.folder, "gate.ran"))).toBe(false);
    (await held.turn)?.end();
    expect(JSON.parse((await gate).out)).toMatchObject({ recorded: "gate", round: 1 });
    expect(existsSync(join(on.folder, "gate.ran"))).toBe(true);
    // The gate's turn ended with its command.
    expect(turns.queue()).toEqual([]);
  });

  it("tells the daemon on the turn socket the stage `owed` hands, with the pane's id, its kind and its round, and that the stage ended once `round`, `fix-pass` or `inspect` recorded the role's answer or `owed` handed no stage; a refused call tells nothing (issue #223)", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_PANE_ID: "7" } });
    const { told, count } = await stagesTold(on);
    const stage = (kind: string, round: number): StageLine => ({ is: "stage", folder: on.repo, pane: 7, kind, round }) as StageLine;
    const ended: StageLine = { is: "stage-ended", folder: on.repo };
    const lines: StageLine[] = [];
    /** Runs a subcommand, and waits until the daemon has read the line it tells, or none. */
    const step = async (args: string[], line: StageLine | null): Promise<Owed> => {
      const said = await on.said(args);
      if (line !== null) lines.push(line);
      await count(lines.length);
      return said;
    };
    expect(await step(["owed"], ended)).toEqual({ step: "start" });
    await step(["start"], null);
    const first = await step(["owed"], stage("round", 1));
    expect(await on.run(["round", on.answer("none.md", "I found nothing.\n")])).toMatchObject({ code: 1 });
    await step(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt))))], ended);
    const pass = await step(["owed"], stage("fix-pass", 1));
    const fix = commitFix(on.repo);
    for (const finding of givenFix(read(pass.prompt)).open) closeFinding(on.repo, recordOf(1), finding, `fixed ${fix}`);
    await step(["fix-pass", "--by", "the session"], ended);
    const second = await step(["owed"], stage("round", 2));
    await step(["round", on.answer("round-2.md", proofs(givenRound(read(second.prompt))))], ended);
    expect(await step(["owed"], ended)).toMatchObject({ step: "gate", round: 2 });
    await step(["gate"], null);
    const inspection = await step(["owed"], stage("inspection", 2));
    const answer = on.answer("inspection-1.md", runSection(givenInspection(read(inspection.prompt))));
    expect(await on.run(["inspect", answer, "--inspected-by", "the session", "--model", "owl-large"])).toMatchObject({ code: 1 });
    await step(["inspect", answer, "--inspected-by", "agent-inspector", "--model", "owl-large"], ended);
    expect(await step(["owed"], ended)).toMatchObject({ step: "cleared" });
    // A refused call told nothing, so the daemon read each line the calls told and no other.
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(told).toEqual(lines);
  });

  it("tells no stage where `OWLERY_PANE_ID` holds no whole number, and still tells that the stage ended, and an `owed` the ceiling of rounds stops tells that it ended (issue #223)", async () => {
    const on = await commandOn(cleanups, { world: greetWork, roundsCeiling: 1 });
    const { told, count } = await stagesTold(on);
    await on.said(["start"]);
    for (const pane of [undefined, "", "seven", "-1", "1.5", "7 "]) expect(await on.said(["owed"], { OWLERY_PANE_ID: pane })).toMatchObject({ step: "round", round: 1 });
    const first = await on.said(["owed"], { OWLERY_PANE_ID: "nine" });
    await on.said(["round", on.answer("round-1.md", finds(givenRound(read(first.prompt))))]);
    expect(await on.said(["owed"], { OWLERY_PANE_ID: "nine" })).toEqual({ step: "ceiling", round: 1, ceiling: 1, open: [1] });
    const ended: StageLine = { is: "stage-ended", folder: on.repo };
    await count(2);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(told).toEqual([ended, ended]);
  });

  it("prints what it prints with no daemon where the turn socket closes each connection at once, as a daemon of an earlier build closes a line that is no ask, and where the socket's path holds a file that is no socket (issue #223)", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_PANE_ID: "7" } });
    await on.said(["start"]);
    const alone = await on.run(["owed"]);
    expect(alone).toMatchObject({ code: 0, err: "" });
    const socketPath = join(on.runDir, TURN_SOCKET);
    const earlier = createServer((socket) => socket.destroy());
    await new Promise<void>((resolve) => inside(dirname(socketPath), () => earlier.listen(basename(socketPath), resolve)));
    expect(await on.run(["owed"])).toEqual(alone);
    await new Promise((resolve) => inside(dirname(socketPath), () => earlier.close(resolve)));
    writeFileSync(socketPath, "");
    expect(await on.run(["owed"])).toEqual(alone);
  });

  it("runs a broad gate that failed while the machine was over its load once more, alone, and commits the pass with the earlier run's sentence, refuses one that failed twice with a sentence that names both runs, and runs one that failed with the machine calm once (scenarios F, G and H)", async () => {
    const load = { now: 9 };
    const answering = async (on: Awaited<ReturnType<typeof commandOn>>, waitMs: number): Promise<MachineTurns> => {
      await on.said(["start"]);
      const round = await on.said(["owed"]);
      await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
      const turns = new MachineTurns({ limit: 1, load: () => load.now });
      const server = await TurnServer.listen(join(on.runDir, TURN_SOCKET), turnGiver(turns, { cores: 4, load: () => load.now, calm: { waitMs, pollMs: 20 } }));
      cleanups.push(() => server.close());
      return turns;
    };
    // The gate runs in this process with no daemon to stop it, so its wait for `go` also ends once the cleanup has removed `$HOME`.
    const once = await commandOn(cleanups, { gate: 'if [ -e "$HOME/gate.failed" ]; then exit 0; fi; touch "$HOME/gate.failed"; while [ -d "$HOME" ] && [ ! -e "$HOME/go" ]; do sleep 0.05; done; exit 3' });
    const turns = await answering(once, 20_000);
    const gate = once.run(["gate"]);
    await until(() => (existsSync(join(once.folder, "gate.failed")) ? true : undefined));
    // A command that asks while the first run runs takes the turn after it, and the second run waits for it to end and then for the load.
    const other = turns.ask({ folder: once.folder, name: "test", place: "build" });
    writeFileSync(join(once.folder, "go"), "");
    await until(() => (once.told.length > 0 ? true : undefined));
    expect(once.told).toEqual([waitingSays(BROAD_GATE_NAME, 0)]);
    expect(turns.queue().map(({ name, state }) => [name, state])).toEqual([
      ["test", "running"],
      [BROAD_GATE_NAME, "waiting"],
    ]);
    (await other.turn)?.end();
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(existsSync(join(once.repo, DIRECTORY, "trail/gate.md"))).toBe(false);
    load.now = 3;
    const end = await gate;
    expect(end.code, end.err).toBe(0);
    const record = read(join(once.repo, DIRECTORY, "trail/gate.md"));
    const commit = /run: ([0-9a-f]+) against/u.exec(record)?.[1] ?? "";
    expect(record).toContain(`${earlierRunSays({ commit, ended: "exit code 3", load: 9, cores: 4, beside: 0 })}\n\n`);

    load.now = 9;
    const twice = await commandOn(cleanups, { gate: "echo the suite is red; exit 3" });
    await answering(twice, 200);
    const before = head(twice.repo);
    expect(await twice.run(["gate"])).toEqual({ code: 1, out: "", err: `${stoppedSays("gate", 1, twiceFailedWhy("the command exited with code 3", "the command exited with code 3"))}\nthe suite is red\n` });
    expect(head(twice.repo)).toBe(before);

    // The machine calm, a load at the cores or under and nothing beside the run: a gate that failed runs once (scenario G).
    load.now = 1;
    const calm = await commandOn(cleanups, { gate: 'touch "$HOME/gate.$$"; echo the suite is red; exit 3' });
    await answering(calm, 200);
    expect(await calm.run(["gate"])).toEqual({ code: 1, out: "", err: `${stoppedSays("gate", 1, "the command exited with code 3")}\nthe suite is red\n` });
    expect(readdirSync(calm.folder).filter((name) => name.startsWith("gate."))).toHaveLength(1);
  });

  it("refuses to start on a branch that left its base, naming the commit or the base and how another is named, and writes nothing: a branch reset onto a line that does not hold the commit it was read against, and a base that shares no commit with the branch", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    // The commit the branch was cut at, on a line of its own, and another line from `main` that does not hold it, which the branch is reset onto.
    git(on.repo, "checkout", "--quiet", "-b", "release", on.main);
    write(on.repo, "release.txt", "Release\n");
    const cut = commitAll(on.repo, "feat: release");
    git(on.repo, "checkout", "--quiet", "-b", "aside", on.main);
    write(on.repo, "aside.txt", "Aside\n");
    const aside = commitAll(on.repo, "feat: aside");
    git(on.repo, "checkout", "--quiet", BRANCH);
    git(on.repo, "reset", "--quiet", "--hard", aside);
    const left = await on.run(["start"], { OWLERY_BASE: cut });
    expect(left).toEqual({ code: 1, out: "", err: `The branch no longer holds ${cut.slice(0, 7)}, the commit its chain reads it against, so a round has no base to read the branch against. ${BASE_OPTION}\n` });
    // A branch with a history of its own.
    git(on.repo, "checkout", "--quiet", "--orphan", "elsewhere");
    commitAll(on.repo, "feat: elsewhere");
    git(on.repo, "checkout", "--quiet", BRANCH);
    expect(await on.run(["start", "--base", "elsewhere"])).toEqual({ code: 1, out: "", err: `The branch and its base elsewhere share no commit, so a round has no base to read the branch against. ${BASE_OPTION}\n` });
    expect(await on.run(["start", "--base", "nowhere"])).toEqual({ code: 1, out: "", err: `The repository holds no branch and no commit named nowhere, so a round has no base to read the branch against. ${BASE_OPTION}\n` });
    expect((await on.run(["start"], { OWLERY_BASE: undefined })).err).toBe("Nothing names the base the branch is read against: the pane's environment holds no OWLERY_BASE. Name it with `--base <branch or commit>`.\n");
    expect(existsSync(join(on.repo, "agentory/threads"))).toBe(false);
    expect(head(on.repo)).toBe(aside);
    // The base named anew starts the chain.
    expect(await on.said(["start", "--base", "main"])).toMatchObject({ declared: true });
  });

  it("refuses `owed` on a branch that merged another work item's branch the base does not hold, with the sentence that names the merge, the commit it took and its work item, and commits nothing (scenario 6 of #457)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    // A commit of the work item's own, with its own trailer, which names no other work item.
    write(on.repo, "own.txt", "Own\n");
    git(on.repo, "add", "own.txt");
    git(on.repo, "commit", "--quiet", "-m", "feat: own", "-m", `IADD-Routing: ${basename(DIRECTORY)}`);
    // Another work item's branch from `main`, whose commit carries its routing trailer.
    git(on.repo, "checkout", "--quiet", "-b", "other", on.main);
    write(on.repo, "other.txt", "Other\n");
    git(on.repo, "add", "other.txt");
    // Committed a minute after the work item's own commit, so that commit is the oldest the reading lists, as it is where a branch is merged after it was made.
    execFileSync("git", ["commit", "--quiet", "-m", "feat: other", "-m", "IADD-Routing: 1795388800-other"], { cwd: on.repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } });
    const taken = head(on.repo);
    git(on.repo, "checkout", "--quiet", BRANCH);
    git(on.repo, "merge", "--quiet", "--no-ff", "-m", "merge other", "other");
    const merge = head(on.repo);
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `${takenWorkSays({ at: merge, commit: taken, workItem: "1795388800-other" })}\n` });
    expect(head(on.repo)).toBe(merge);
  });

  it("refuses a branch that left the commit round 1's record names as its base, with the record's sentence, and commits nothing", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "checkout", "--quiet", "-b", "release", on.main);
    write(on.repo, "release.txt", "Release\n");
    const cut = commitAll(on.repo, "feat: release");
    git(on.repo, "checkout", "--quiet", BRANCH);
    git(on.repo, "rebase", "--quiet", "release");
    const env = { OWLERY_BASE: cut };
    await on.said(["start"], env);
    const first = await on.said(["owed"], env);
    expect(first.target).toBe(`${head(on.repo)} against ${cut}`);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(first.prompt))))], env);
    // The branch, its records with it, moved onto a line that does not hold the recorded commit.
    git(on.repo, "checkout", "--quiet", "-b", "aside", on.main);
    write(on.repo, "aside.txt", "Aside\n");
    commitAll(on.repo, "feat: aside");
    git(on.repo, "checkout", "--quiet", BRANCH);
    git(on.repo, "rebase", "--quiet", "--onto", "aside", cut, BRANCH);
    const moved = head(on.repo);
    expect(await on.run(["owed"], env)).toEqual({ code: 1, out: "", err: `The branch no longer holds ${cut.slice(0, 7)}, the commit its chain reads it against, so a round has no base to read the branch against. ${BASE_RECORDED}\n` });
    expect(head(on.repo)).toBe(moved);
  });

  it("refuses a start the daemon's chain refuses, each with the daemon's sentence and with no directory made: a records root that names no broad gate, a change no commit holds, a branch with no commit after its base, and a worktree whose HEAD names no branch yet, with what makes one", async () => {
    const gateless = await commandOn(cleanups, { gate: " " });
    expect(await gateless.run(["start"])).toEqual({ code: 1, out: "", err: 'agentory/config.json of the worktree names no command under "Broad gate", so no broad gate can run on this branch and no inspection can be given. Name the repository\'s check there, and commit it.\n' });
    const on = await commandOn(cleanups, { world: greetWork });
    writeFileSync(join(on.repo, "loose.txt"), "loose\n");
    expect(await on.run(["start"])).toEqual({ code: 1, out: "", err: "The worktree holds a change no commit holds, at loose.txt. A round reads a committed tree: commit the change or remove it first.\n" });
    git(on.repo, "clean", "--quiet", "-f");
    expect(await on.run(["start", "--base", BRANCH])).toEqual({ code: 1, out: "", err: "The branch holds no commit after its base, so a round has nothing to read.\n" });
    const detached = await commandOn(cleanups, { world: greetWork });
    git(detached.repo, "checkout", "--quiet", "--detach");
    expect(await detached.run(["start"])).toEqual({ code: 1, out: "", err: "The worktree's HEAD names no branch yet. Owlery makes the work item's branch at its first commit, within a few seconds while Owlery's window is open; run the command again once it has.\n" });
    for (const { repo } of [gateless, on, detached]) expect(existsSync(join(repo, "agentory/threads"))).toBe(false);
  });

  it("reads the branch and the head with the commands of before where the one read of where the worktree stands fails, as on a branch with no commit: `owed` and `start` stop at git's own words for the head, and `migrate` finds nothing to move", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "checkout", "--quiet", "--orphan", "owlery/unborn");
    const stopped = { code: 1, out: "", err: "The chain stopped: fatal: Needed a single revision.\n" };
    expect(await on.run(["owed"])).toEqual(stopped);
    expect(await on.run(["start"])).toEqual(stopped);
    expect(await on.run(["migrate"])).toEqual({ code: 1, out: "", err: "No work record of the worktree stands in the earlier form, so `migrate` has nothing to move.\n" });
    expect(existsSync(join(on.repo, "agentory/threads"))).toBe(false);
  });

  it("follows the base round 1's record names, whatever the pane's environment names afterwards: the verifying round and the inspection are read against it, and the inspection's target names it", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "branch", "release/x", on.main);
    await on.said(["start", "--base", "release/x"]);
    const first = await on.said(["owed", "--base", "release/x"]);
    expect(first.target).toBe(`${head(on.repo)} against release/x`);
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt)))), "--base", "release/x"]);
    // From here nothing names `release/x` but the record: the environment names `main`, which is removed.
    git(on.repo, "branch", "--quiet", "-D", "main");
    const pass = await on.said(["owed"]);
    const { record, open } = givenFix(read(pass.prompt));
    const fix = commitFix(on.repo);
    for (const finding of open) closeFinding(on.repo, record, finding, `fixed ${fix}`);
    await on.said(["fix-pass", "--by", "the session"]);
    const second = await on.said(["owed"]);
    expect(second).toMatchObject({ step: "round", round: 2 });
    await on.said(["round", on.answer("round-2.md", proofs(givenRound(read(second.prompt))))]);
    await on.said(["gate"]);
    const inspection = await on.said<Owed>(["owed"]);
    expect(inspection.target).toBe(`${inspection.commit ?? ""} against release/x`);
    expect(read(inspection.prompt)).toMatch(/\nThe branch changed these paths since it left its base:\n(?:- `[^`\n]+`\n)*- `feature\.txt`\n/u);
  });

  it("goes on where the base branch round 1's record names gained a commit the branch does not hold, reading the branch from the commit the two last shared", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "branch", "release/x", on.main);
    await on.said(["start", "--base", "release/x"]);
    const first = await on.said(["owed", "--base", "release/x"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(first.prompt)))), "--base", "release/x"]);
    // Another pull request merges into the base branch after round 1, and this branch does not take it.
    git(on.repo, "checkout", "--quiet", "release/x");
    write(on.repo, "other.txt", "Another work item\n");
    commitAll(on.repo, "feat: another work item");
    git(on.repo, "checkout", "--quiet", BRANCH);
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 1, head: head(on.repo) });
    await on.said(["gate"]);
    const inspection = await on.said<Owed>(["owed"]);
    expect(inspection.target).toBe(`${inspection.commit ?? ""} against release/x`);
    expect(read(inspection.prompt)).not.toContain("other.txt");
  });

  it("asks git each question about the base once for a command, where `--base` and round 1's record both name it, and reads where the worktree stands with no `symbolic-ref`", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await findingTo(on, 1);
    closesFixed(on.repo, 1);
    await on.said(["fix-pass", "--by", "the session"]);
    const second = await on.said(["owed"]);
    expect(second).toMatchObject({ step: "round", round: 2 });
    const at = head(on.repo);
    const answer = on.answer("round-2.md", finds(givenRound(read(second.prompt))));
    const started = await traced(async () => {
      expect(await on.said(["round", answer, "--base", "main"])).toMatchObject({ recorded: "round", round: 2 });
    });
    const asked = (...args: string[]): number => started.filter((each) => each.join(" ") === args.join(" ")).length;
    expect([asked("rev-parse", "--verify", "--quiet", "main^{commit}"), asked("for-each-ref", "--format=%(refname) %(symref)", "refs/heads/main", "refs/remotes/main"), asked("merge-base", "main", at)]).toEqual([1, 1, 1]);
    expect(started.filter((args) => args[0] === "symbolic-ref")).toEqual([]);
  });

  it("writes the routing's `Automation` row with the answer `start` is given and none where it is given none, and refuses an answer other than `yes` and `no` and an answer a standing routing does not hold", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run(["start", "--automation", "maybe"])).toEqual({ code: 1, out: "", err: "`start` takes `--automation` with `yes` or `no`: whether the run goes on without stopping for a question.\n" });
    expect(existsSync(join(on.repo, "agentory/threads"))).toBe(false);
    expect(await on.said(["start", "--automation", "yes"])).toMatchObject({ step: "start", directory: DIRECTORY, declared: true });
    const routing = read(join(on.repo, DIRECTORY, "routing.md"));
    expect(routing).toContain("| Implementation | the session |\n| Automation | yes |\n| Branch | feat/greet |\n");
    expect(routing).toContain("The session that started the chain gave the answer on `Automation`.");
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing"]);
    // A routing that stands is written by no start: the answer it holds passes, and another is refused.
    const before = head(on.repo);
    expect(await on.said(["start", "--automation", "yes"])).toMatchObject({ declared: false });
    expect(await on.run(["start", "--automation", "no"])).toEqual({ code: 1, out: "", err: `${DIRECTORY}/routing.md stands and answers \`Automation\` \`yes\`, and \`start\` writes a routing only where none names the branch. Change the row in that file and commit it.\n` });

    const plain = await commandOn(cleanups, { world: greetWork });
    await plain.said(["start"]);
    expect(routingAnswer(read(join(plain.repo, DIRECTORY, "routing.md")), "Automation")).toBeNull();
    expect(read(join(plain.repo, DIRECTORY, "routing.md"))).not.toContain("Automation");
    expect(await plain.run(["start", "--automation", "yes"])).toEqual({ code: 1, out: "", err: `${DIRECTORY}/routing.md stands and holds no \`Automation\` row, and \`start\` writes a routing only where none names the branch. Change the row in that file and commit it.\n` });
    const no = await commandOn(cleanups, { world: greetWork });
    await no.said(["start", "--automation", "no"]);
    expect(routingAnswer(read(join(no.repo, DIRECTORY, "routing.md")), "Automation")).toBe("no");
    expect(head(on.repo)).toBe(before);
    for (const { repo } of [on, plain, no]) expect(status(repo)).toEqual([]);
  });

  it("writes the route `OWLERY_ROUTE` names, with the person's answer and its day, and `owed` follows it: under the review alone it prints `reviewed` once the rounds hold and tells the daemon the stage ended, and `gate` is refused there", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: '{"route":"review","destination":"stop","answered":"2026-11-29"}' } });
    const { told, count } = await stagesTold(on);
    expect(await on.said(["start"])).toMatchObject({ step: "start", directory: DIRECTORY, declared: true });
    const routing = read(join(on.repo, DIRECTORY, "routing.md"));
    expect(routing).toBe(routingText("1795388700-greet", BRANCH, TODAY, null, { route: "review", destination: "stop", answered: "2026-11-29" }));
    expect(routing).toContain("| Inspection | none |");
    expect(routing).toContain('Answered 2026-11-29 by the person, in the "New work item" form of Owlery\'s window.');
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    // With no pane named, `owed` tells no stage it hands: the one line so far is the end `round` told.
    const ended: StageLine = { is: "stage-ended", folder: on.repo };
    expect(await count(1)).toEqual([ended]);
    expect(await on.said(["owed"])).toEqual({ step: "reviewed", round: 1 });
    expect(await count(2)).toEqual([ended, ended]);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(told).toEqual([ended, ended]);
    expect(await on.run(["gate"])).toEqual({ code: 1, out: "", err: "The records owe nothing more: the work item's route takes no inspection, and `gate` records the broad gate. Ask `owed` for the step.\n" });
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record review round 1"]);
    expect(status(on.repo)).toEqual([]);
  });

  it("follows the inspection alone that `OWLERY_ROUTE` names: `owed` prints the gate first, after round 0, and the inspection's prompt names no round record, and the head is then cleared after round 0", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: '{"route":"inspection","destination":"pull-request","answered":"2026-11-29"}' } });
    await on.said(["start"]);
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toContain("| Review | straight to the PR |\n| Destination | open the pull request |\n| Inspection | the inspector |\n| Merge | the person |\n");
    const gate = await on.said(["owed"]);
    expect(gate).toEqual({ step: "gate", round: 0, head: head(on.repo) });
    expect(await on.said(["gate"])).toEqual({ recorded: "gate", round: 0, commit: gate.head });
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", round: 0, run: 1, commit: gate.head });
    expect(read(inspection.prompt)).toContain("\n- The round records: none, since the work item's route takes no review round\n");
    await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(read(inspection.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(await on.said(["owed"])).toEqual({ step: "cleared", round: 0, commit: gate.head });
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);
  });

  it("hands the judgment of a route left to the orchestrator to the orchestrator's subagent: `start` writes the block, `owed` prints the step `route` with its prompt and rules, `route` commits the judged routing, and `owed` then prints the gate; `route` refuses an answer that names none of the four routes and records that owe another step", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: '{"route":"left","destination":"pull-request","answered":"2026-11-29"}' } });
    await on.said(["start"]);
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toContain("\n```iadd\nroute: left to the orchestrator\n```\n");
    const owed = await on.said(["owed"]);
    expect(owed).toMatchObject({ step: "route", built: true, agent: "owlery:orchestrator", model: "opus", from: "workflow" });
    const prompt = read(owed.prompt);
    expect(prompt.split("\n")[0]).toBe(`The judgment of the route of the work item \`${basename(DIRECTORY)}\`, in its worktree \`${on.repo}\`. Every path below is from that worktree's top.`);
    expect(prompt).toContain("\nOwlery read no cost of this repository's earlier work items: the chain runs in a pane.\n");
    expect(prompt).toContain("- `feature.txt`: 1 added, 0 removed\n");
    // The destination is read from the routing's rows at the head.
    expect(prompt).toContain('\nThe person chose "Open the pull request". A route with no inspection ends at the branch whatever the destination');
    expect(read(owed.rules).length).toBeGreaterThan(0);
    const at = head(on.repo);
    const refused = on.answer("route-none.md", "```iadd\nroute: none\ngrounds: The rounds alone.\n```\n");
    expect(await on.run(["route", refused])).toEqual({ code: 1, out: "", err: "The orchestrator's judgment of the route failed: the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, and the answer named `none`.\n" });
    expect(head(on.repo)).toBe(at);
    const judged = await on.said<{ recorded: string; route: string; commit: string; says: string }>(["route", on.answer("route.md", "```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n")]);
    expect(judged).toEqual({ recorded: "route", route: "inspection", commit: head(on.repo), says: "The orchestrator judged the route: the inspection alone." });
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record the orchestrator's judgment of the work item's route"]);
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toContain(`| Review | straight to the PR |`);
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 0, head: head(on.repo) });
    expect(await on.run(["route", refused])).toEqual({ code: 1, out: "", err: "The records owe the broad gate, and `route` records the orchestrator's judgment of the route. Ask `owed` for the step.\n" });
    expect(status(on.repo)).toEqual([]);
  });

  it("writes, with the judgment `route` commits for a work item made from an issue, the route question of its batch, as the daemon's chain does, and `owed` then prints the park (scenario 3)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(basename(DIRECTORY), BRANCH, TODAY, null, { route: "left", destination: "pull-request", answered: "2026-11-29" }, 7));
    write(on.repo, `${DIRECTORY}/issue.md`, "# Issue #7: start from an issue\n");
    commitAll(on.repo, "chore: declare the routing of the work item made from issue #7, and record the issue");
    expect(await on.said(["owed"])).toMatchObject({ step: "route" });
    const judged = await on.said<{ says: string }>(["route", on.answer("route.md", "```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n")]);
    // The sentence the daemon's chain rests parked with, since the commit asks the route in the batch.
    expect(judged.says).toBe("The orchestrator judged the route: the inspection alone. The route is asked in the work item's batch, on the question screen.");
    expect(commitsAfterMain(on.repo).at(-1)).toMatchObject({ subject: "chore: record the orchestrator's judgment of the work item's route", paths: [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/routing.md`] });
    const record = git(on.repo, "show", `HEAD:${DIRECTORY}/decisions.md`);
    expect(record).toContain("\nasks: Which route does this work item take?\ngrounds: One file's greeting changes.\nby: orchestrator\nasked: batch\nsets: route\n");
    expect(record).toContain("\ndefault: `Inspection only`\nstate: open\n");
    expect(await on.said(["owed"])).toEqual({ step: "parked" });
    expect(status(on.repo)).toEqual([]);
  });

  it("gives the judgment of the route of a work item made from an issue the stages' models in force from the run folder, and `route` writes its recommendation into the judged block and its question of a model after the route question, as the daemon's chain does (scenario 15)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    writeFileSync(join(on.runDir, STAGE_MODELS_FILE), JSON.stringify({ "fix-pass": "sonnet" }));
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(basename(DIRECTORY), BRANCH, TODAY, null, { route: "left", destination: "pull-request", answered: "2026-11-29" }, 7));
    write(on.repo, `${DIRECTORY}/issue.md`, "# Issue #7: start from an issue\n");
    commitAll(on.repo, "chore: declare the routing of the work item made from issue #7, and record the issue");
    const owed = await on.said<{ prompt: string }>(["owed"]);
    const prompt = read(owed.prompt);
    expect(prompt).toContain("\n- `round`, the proofer's: `opus`, the workflow's\n- `fix-pass`, the crafter's: `sonnet`, the person's default\n");
    expect(prompt).toContain("\nOwlery's ledger names the model of no stage this repository ran.\n");
    await on.said(["route", on.answer("route.md", "```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n\n```iadd\nrecommend: inspection\nmodel: haiku\ngrounds: One file's greeting changes, and the record holds no run.\n```\n")]);
    expect(git(on.repo, "show", `HEAD:${DIRECTORY}/routing.md`)).toContain("\nrecommends: inspection haiku: One file's greeting changes, and the record holds no run.\n");
    const record = git(on.repo, "show", `HEAD:${DIRECTORY}/decisions.md`);
    expect(record).toContain('\nquestion: 2\nasks: Which model does "Inspection" run on?\ngrounds: One file\'s greeting changes, and the record holds no run.\nby: orchestrator\nasked: batch\nsets: model inspection\noption: `Fable`\noption: `Opus`\noption: `Sonnet`\noption: `Haiku` The orchestrator\'s recommendation for this work item.\ndefault: `Haiku`\nstate: open\n');
  });

  it("commits a judgment of direct on a built branch with the step of the person's look in the same commit, and `owed` then prints `reviewed` with no round; a judgment of the review alone commits its two rows and no record, and `owed` then prints round 1", async () => {
    const LEFT = '{"route":"left","destination":"pull-request","answered":"2026-11-29"}';
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: LEFT } });
    await on.said(["start"]);
    const judged = await on.said(["route", on.answer("route.md", "```iadd\nroute: direct\ngrounds: Done is the person's eye.\nlook: Read the greeting in `feature.txt`.\n```\n")]);
    expect(judged).toEqual({ recorded: "route", route: "direct", commit: head(on.repo), says: "The orchestrator judged the route: direct, and your look decides that the work is done." });
    expect(commitsAfterMain(on.repo).at(-1)).toMatchObject({ subject: "chore: record the orchestrator's judgment of the work item's route", paths: [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/routing.md`] });
    expect(routeRows(read(join(on.repo, DIRECTORY, "routing.md")))).toMatchObject({ review: "straight to the PR", inspection: "none", destination: "open the pull request" });
    expect(readDecisionRecord(read(join(on.repo, DIRECTORY, "decisions.md"))).steps).toEqual([
      { id: 1, does: "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.", how: "Read the greeting in `feature.txt`.", grounds: "Done is the person's eye.", by: "orchestrator", state: "left" },
    ]);
    expect(await on.said(["owed"])).toEqual({ step: "reviewed", round: 0 });
    expect(status(on.repo)).toEqual([]);

    const review = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: LEFT } });
    await review.said(["start"]);
    await review.said(["route", review.answer("route.md", "```iadd\nroute: review\ngrounds: A reviewer's reading of the greeting decides it.\n```\n")]);
    expect(commitsAfterMain(review.repo).at(-1)).toMatchObject({ subject: "chore: record the orchestrator's judgment of the work item's route", paths: [`${DIRECTORY}/routing.md`] });
    expect(routeRows(read(join(review.repo, DIRECTORY, "routing.md")))).toMatchObject({ review: "through the review chain", inspection: "none" });
    expect(existsSync(join(review.repo, DIRECTORY, "decisions.md"))).toBe(false);
    expect(await review.said(["owed"])).toMatchObject({ step: "round", round: 1 });
  });

  it("records a judgment of the whole Owl Chain made with nothing built as read on nothing built, says that the chain goes on once the work is built, and does not wait for the build: the next `owed` prints round 1, which the pane's skill tells the session to build before", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "reset", "--quiet", "--hard", "HEAD~1");
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(basename(DIRECTORY), BRANCH, TODAY, null, { route: "left", destination: "pull-request", answered: "2026-11-29" }));
    commitAll(on.repo, "chore: declare the work item's routing");
    expect(await on.said(["owed"])).toMatchObject({ step: "route", built: false });
    const judged = await on.said<{ says: string }>(["route", on.answer("route.md", "```iadd\nroute: whole\ngrounds: The issue names a change of the protocol.\n```\n")]);
    expect(judged.says).toBe("The orchestrator judged the route: the whole Owl Chain. The chain goes on once the work is built.");
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toContain("\nread: nothing built\n");
    expect(await on.said(["owed"])).toMatchObject({ step: "round", round: 1 });
  });

  it("prints the step `frame` where the routing names a framer and the branch holds no frame and no build, and `framed` once a frame stands, each with its sentence, and hands no stage: no prompt and no rules file is written, the daemon is told that the stage ended, and `round` refuses at either step (scenario 11 of #52)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const { told, count } = await stagesTold(on);
    git(on.repo, "reset", "--quiet", "--hard", "HEAD~1");
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(basename(DIRECTORY), BRANCH, TODAY).replace("| Planning | the session |", "| Planning | framer |"));
    commitAll(on.repo, "chore: declare the work item's routing");
    const prompts = (): string[] => (existsSync(on.runDir) ? readdirSync(on.runDir, { recursive: true, encoding: "utf8" }).filter((path) => path.endsWith(".md")) : []);
    expect(await on.said(["owed"])).toEqual({ step: "frame", says: FRAME_IN_A_PANE.frame });
    expect(FRAME_IN_A_PANE.frame).toContain("the daemon's chain frames the work, and a pane hands no framer");
    const refused = on.answer("round-1.md", "# Review round 1\n");
    expect(await on.run(["round", refused])).toEqual({ code: 1, out: "", err: "The records owe the frame, which the daemon's chain draws, and `round` records a review round. Ask `owed` for the step.\n" });
    write(on.repo, `${DIRECTORY}/frame/design.md`, "# Design\n\nFramed 2026-11-29 by framer, before the build.\n");
    commitAll(on.repo, "chore: record the frame of the work item");
    expect(await on.said(["owed"])).toEqual({ step: "framed", says: FRAME_IN_A_PANE.framed });
    expect(await on.run(["round", refused])).toEqual({ code: 1, out: "", err: "The records owe the build of the frame that stands, and `round` records a review round. Ask `owed` for the step.\n" });
    expect(prompts()).toEqual([]);
    expect((await count(2)).map(({ is }) => is)).toEqual(["stage-ended", "stage-ended"]);
    expect(told).toHaveLength(2);
    // Once the branch holds a build, `owed` hands round 1 as before.
    write(on.repo, "feature.txt", "A greeting\n");
    commitAll(on.repo, "feat: greet");
    expect(await on.said(["owed"])).toMatchObject({ step: "round", round: 1 });
  });

  it("prints the step `unplanned` where the routing names a crafter and the head holds no plan and no build, and `build` with the phase and the plan's phases once a plan of an open phase stands, each with its sentence, and hands no stage: no prompt and no rules file is written, the daemon is told that the stage ended, and `round` refuses at either step (scenario 12 of #54)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const { told, count } = await stagesTold(on);
    git(on.repo, "reset", "--quiet", "--hard", "HEAD~1");
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(basename(DIRECTORY), BRANCH, TODAY).replace("| Implementation | the session |", "| Implementation | crafter |"));
    commitAll(on.repo, "chore: declare the work item's routing");
    const prompts = (): string[] => (existsSync(on.runDir) ? readdirSync(on.runDir, { recursive: true, encoding: "utf8" }).filter((path) => path.endsWith(".md")) : []);
    expect(await on.said(["owed"])).toEqual({ step: "unplanned", says: BUILD_IN_A_PANE.unplanned });
    const refused = on.answer("round-1.md", "# Review round 1\n");
    expect(await on.run(["round", refused])).toEqual({ code: 1, out: "", err: "The records owe a frame/plan.md for the crafter the routing names to build to, and `round` records a review round. Ask `owed` for the step.\n" });
    write(on.repo, `${DIRECTORY}/frame/plan.md`, "# Plan\n\n## Phases\n\n| Phase | Delivers | Status |\n|---|---|---|\n| 1 | The greeting | `0123abcd` |\n| 2 | Its full stop |  |\n");
    commitAll(on.repo, "chore: record the frame of the work item");
    expect(await on.said(["owed"])).toEqual({ step: "build", phase: 2, of: 2, says: BUILD_IN_A_PANE.build });
    expect(BUILD_IN_A_PANE.build).toContain("the daemon's chain builds the plan's phases, and a pane hands no build");
    expect(await on.run(["round", refused])).toEqual({ code: 1, out: "", err: "The records owe the build of phase 2, which the daemon's chain runs, and `round` records a review round. Ask `owed` for the step.\n" });
    expect(prompts()).toEqual([]);
    expect((await count(2)).map(({ is }) => is)).toEqual(["stage-ended", "stage-ended"]);
    expect(told).toHaveLength(2);
    // Once every phase is closed, `owed` hands round 1 as before.
    write(on.repo, `${DIRECTORY}/frame/plan.md`, "# Plan\n\n## Phases\n\n| Phase | Delivers | Status |\n|---|---|---|\n| 1 | The greeting | `0123abcd` |\n| 2 | Its full stop | deferred #7 |\n");
    write(on.repo, "feature.txt", "A greeting\n");
    commitAll(on.repo, "feat: greet");
    expect(await on.said(["owed"])).toMatchObject({ step: "round", round: 1 });
  });

  it("refuses a start under the direct route, under a value of `OWLERY_ROUTE` that does not read, naming it, and under `--automation no` where the person left the route to the orchestrator, each with nothing written, and writes today's routing where the environment names no route", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const direct = '{"route":"direct","destination":null,"answered":"2026-11-29"}';
    expect(await on.run(["start"], { OWLERY_ROUTE: direct })).toEqual({ code: 1, out: "", err: "This work item's route makes no IADD records, so no chain runs for it.\n" });
    const unread = '{"route":"review","destination":"pull-request","answered":"2026-11-29"}';
    expect(await on.run(["start"], { OWLERY_ROUTE: unread })).toEqual({ code: 1, out: "", err: `OWLERY_ROUTE holds ${unread}, which names no route of a work item, so \`start\` writes no routing. A pane Owlery opens for a work item names the route the person chose there.\n` });
    const left = '{"route":"left","destination":"pull-request","answered":"2026-11-29"}';
    expect(await on.run(["start", "--automation", "no"], { OWLERY_ROUTE: left })).toEqual({ code: 1, out: "", err: "The person left this work item's route to the orchestrator, whose run goes on without stopping for a question, so `start` takes no `--automation no`.\n" });
    expect(existsSync(join(on.repo, "agentory/threads"))).toBe(false);
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet"]);
    // Where the environment holds the variable empty, the start is today's.
    await on.said(["start"], { OWLERY_ROUTE: "" });
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toBe(routingText("1795388700-greet", BRANCH, TODAY));
    // A routing that stands is written by no start, whatever route the environment names.
    const at = head(on.repo);
    expect(await on.said(["start"], { OWLERY_ROUTE: '{"route":"review","destination":"stop","answered":"2026-11-29"}' })).toMatchObject({ declared: false });
    expect(head(on.repo)).toBe(at);
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toBe(routingText("1795388700-greet", BRANCH, TODAY));
  });

  it("prints the pane's question where no route stands, no routing, no `OWLERY_ROUTE` and a daemon that stores none, in a worktree on its branch and in one whose HEAD names no branch, and refuses where no daemon answers, before any question (scenario 2)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run(["choose-route"])).toEqual({ code: 1, out: "", err: `${NO_DAEMON_ROUTE_SAYS}\n` });
    await routesKept(on);
    const question = { step: "choose-route", stands: null, ...routeQuestions() };
    expect(await on.said(["choose-route"])).toEqual(question);
    git(on.repo, "checkout", "--quiet", "--detach");
    expect(await on.said(["choose-route"])).toEqual(question);
    expect(await on.run(["choose-route", "--answer"])).toEqual({ code: 1, out: "", err: `The option --answer names nothing.\n${USAGE}` });
    expect(await on.run(["choose-route", "--automation", "yes"])).toEqual({ code: 1, out: "", err: `The subcommand takes no option --automation.\n${USAGE}` });
    expect(USAGE).toContain("\n  choose-route [--answer <label>]...  ");
  });

  it("prints the route that stands and asks nothing: the route the daemon stores with where it was answered, the route `OWLERY_ROUTE` names, and the routing that names the branch over both, a judged direct as direct by its judged words (scenario 3)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const { keeper } = await routesKept(on, { route: "review", destination: "stop", answered: "2026-11-29", in: "pane" });
    expect(await on.said(["choose-route"])).toEqual({ step: "choose-route", stands: { route: "review", destination: "stop", from: "pane" } });
    keeper.stored = { route: "direct", destination: null, answered: "2026-11-29", in: "form" };
    expect(await on.said(["choose-route"])).toEqual({ step: "choose-route", stands: { route: "direct", destination: null, from: "form" } });
    expect(await on.said(["choose-route"], { OWLERY_ROUTE: '{"route":"inspection","destination":"pull-request","answered":"2026-11-29"}' })).toEqual({ step: "choose-route", stands: { route: "inspection", destination: "pull-request", from: "form" } });
    expect(await on.said(["choose-route"], { OWLERY_ROUTE: '{"route":"left","destination":"stop","answered":"2026-11-29","in":"pane"}' })).toEqual({ step: "choose-route", stands: { route: "left", destination: "stop", from: "pane" } });
    await on.said(["start"], { OWLERY_ROUTE: '{"route":"inspection","destination":"stop","answered":"2026-11-29"}' });
    expect(await on.said(["choose-route"], { OWLERY_ROUTE: '{"route":"whole","destination":"pull-request","answered":"2026-11-29"}' })).toEqual({ step: "choose-route", stands: { route: "inspection", destination: "stop", from: "routing" } });
    const left = await commandOn(cleanups, { world: greetWork });
    const leftRoute = '{"route":"left","destination":"pull-request","answered":"2026-11-29","in":"pane"}';
    await left.said(["start"], { OWLERY_ROUTE: leftRoute });
    // A routing whose `route` block holds no judgment yet stands as the route the person left, as `routeAt` sends `left` for it.
    expect(await left.said(["choose-route"], { OWLERY_ROUTE: leftRoute })).toEqual({ step: "choose-route", stands: { route: "left", destination: "pull-request", from: "routing" } });
    expect(await left.run(["choose-route", "--answer", "Inspection only"], { OWLERY_ROUTE: leftRoute })).toEqual({ code: 1, out: "", err: 'The work item\'s route stands: "Leave it to the orchestrator". The person changes it with "Route…" in the work item\'s menu.\n' });
    // Once the orchestrator has judged it, the routing stands as the route judged.
    await left.said(["owed"], { OWLERY_ROUTE: leftRoute });
    await left.said(["route", left.answer("route.md", "```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n")], { OWLERY_ROUTE: leftRoute });
    expect(await left.said(["choose-route"], { OWLERY_ROUTE: leftRoute })).toEqual({ step: "choose-route", stands: { route: "inspection", destination: "pull-request", from: "routing" } });
    // A judged direct stands as direct with the routing's destination, the person's, and is named by its judged words, never as the inspection alone or the direct route the person chooses.
    const direct = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: leftRoute } });
    await direct.said(["start"]);
    await direct.said(["route", direct.answer("route.md", "```iadd\nroute: direct\ngrounds: Done is the person's eye.\nlook: Read the greeting in `feature.txt`.\n```\n")]);
    expect(await direct.said(["choose-route"])).toEqual({ step: "choose-route", stands: { route: "direct", destination: "pull-request", from: "routing" } });
    expect(await direct.run(["choose-route", "--answer", "Inspection only"])).toEqual({ code: 1, out: "", err: 'The work item\'s route stands: "Direct, left to your look". The person changes it with "Route…" in the work item\'s menu.\n' });
    // The person steps in by an edit that removes the block and keeps the rows: the routing still keeps the records, so it is not named as the direct route the person chooses.
    const routing = join(direct.repo, DIRECTORY, "routing.md");
    writeFileSync(routing, read(routing).replace(/\n```iadd\nroute: left to the orchestrator\n[\s\S]*?```\n/u, "\n"));
    expect(routeRows(read(routing))).toMatchObject({ left: null, review: "straight to the PR", inspection: "none" });
    expect(await direct.run(["choose-route", "--answer", "Inspection only"])).toEqual({ code: 1, out: "", err: 'The work item\'s route stands: "Direct, left to your look". The person changes it with "Route…" in the work item\'s menu.\n' });
  });

  it("keeps the labels the person chose as the work item's route through the daemon and prints the route kept: a route and where its run ends in either order, the form's default where none is chosen, the branch under the review alone, and the direct route with the direct head's sentence (scenario 4)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const { kept, keeper } = await routesKept(on);
    const cases: [string[], { route: RouteName; destination: DestinationChoice | null }][] = [
      [["Inspection only", "Stop at the branch"], { route: "inspection", destination: "stop" }],
      [["Stop at the branch", "Whole Owl Chain"], { route: "whole", destination: "stop" }],
      [["Leave it to the orchestrator"], { route: "left", destination: "pull-request" }],
      [["Review only"], { route: "review", destination: "stop" }],
      [["Review only", "Open the pull request"], { route: "review", destination: "stop" }],
      [["Direct, no records"], { route: "direct", destination: null }],
      [["Open the pull request", "Direct, no records"], { route: "direct", destination: null }],
      // The person who chose the option of the two routes outside IADD then chose one of `apart`'s, and the session passes every label chosen.
      [["Review only, or direct", "Stop at the branch", "Review only"], { route: "review", destination: "stop" }],
      [["Direct, no records", "Review only, or direct"], { route: "direct", destination: null }],
    ];
    for (const [labels, choice] of cases) {
      keeper.stored = null;
      kept.splice(0);
      expect(await on.said(answers(...labels)), labels.join(" ")).toEqual({ step: "choose-route", stands: { ...choice, from: "pane" }, ...(choice.route === "direct" ? { direct: DIRECT_SAYS } : {}) });
      expect(kept, labels.join(" ")).toEqual([{ is: "keep-route", folder: on.repo, ...choice }]);
    }
  });

  it("refuses an answer with its sentence and keeps nothing: the label of the two routes outside IADD, a label `choose-route` did not print, two routes' labels, two destinations', no route's, a route that stands, a value of `OWLERY_ROUTE` that does not read, no daemon, and the daemon's own refusal, which it passes on unchanged (scenario 4)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run(answers("Inspection only"))).toEqual({ code: 1, out: "", err: `${NO_DAEMON_ROUTE_SAYS}\n` });
    const { kept, keeper } = await routesKept(on);
    const refused = (err: string) => ({ code: 1, out: "", err: `${err}\n` });
    expect(await on.run(answers("Review only, or direct"))).toEqual(refused('"Review only, or direct" names two routes. Put the call `apart` names, and pass the label the person chose there.'));
    // Beside a destination's label and no label of `apart`, the group's label is refused the same way.
    expect(await on.run(answers("Review only, or direct", "Stop at the branch"))).toEqual(refused('"Review only, or direct" names two routes. Put the call `apart` names, and pass the label the person chose there.'));
    expect(await on.run(answers("Merge into main"))).toEqual(refused('"Merge into main" is none of the labels `choose-route` printed: "Whole Owl Chain", "Leave it to the orchestrator", "Inspection only", "Review only, or direct", "Open the pull request", "Stop at the branch", "Review only", "Direct, no records". Pass the label the person chose, as it was printed.'));
    expect(await on.run(answers("Whole Owl Chain", "Review only"))).toEqual(refused('`choose-route --answer` takes one route\'s label and at most one label of where the run ends, as `choose-route` printed them, and was given "Whole Owl Chain", "Review only".'));
    expect(await on.run(answers("Inspection only", "Stop at the branch", "Open the pull request"))).toEqual(refused('`choose-route --answer` takes one route\'s label and at most one label of where the run ends, as `choose-route` printed them, and was given "Inspection only", "Stop at the branch", "Open the pull request".'));
    expect(await on.run(answers("Stop at the branch"))).toEqual(refused('`choose-route --answer` takes one route\'s label and at most one label of where the run ends, as `choose-route` printed them, and was given "Stop at the branch".'));
    expect(await on.run(answers("Inspection only"), { OWLERY_ROUTE: '{"route":"review","destination":"merge","answered":"2026-11-29"}' })).toEqual(refused('OWLERY_ROUTE holds {"route":"review","destination":"merge","answered":"2026-11-29"}, which names no route of a work item. A pane Owlery opens for a work item names the route the person chose there.'));
    expect(await on.run(answers("Inspection only"), { OWLERY_ROUTE: '{"route":"whole","destination":"merge","answered":"2026-11-29"}' })).toEqual(refused('The work item\'s route stands: "Whole Owl Chain". The person changes it with "Route…" in the work item\'s menu.'));
    // A route stored in Owlery's window, by the form or by the work item's view, which the daemon answers as the form's, stands, and the refusal names the menu's "Route…" (#393 scenarios 7 and 31).
    keeper.stored = { route: "review", destination: "stop", answered: "2026-11-29", in: "form" };
    expect(await on.run(answers("Inspection only"))).toEqual(refused('The work item\'s route stands: "Review only". The person changes it with "Route…" in the work item\'s menu.'));
    expect(kept).toEqual([]);
    keeper.stored = null;
    keeper.refuses = "The daemon's own sentence.";
    expect(await on.run(["choose-route"])).toEqual(refused("The daemon's own sentence."));
    expect(await on.run(answers("Inspection only"))).toEqual(refused("The daemon's own sentence."));
    expect(kept).toEqual([{ is: "keep-route", folder: on.repo, route: "inspection", destination: "pull-request" }]);
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet"]);
    expect(status(on.repo)).toEqual([]);
  });

  it("passes on the refusal of a daemon that keeps no route on its socket", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await stagesTold(on);
    expect(await on.run(["choose-route"])).toEqual({ code: 1, out: "", err: `${NO_ROUTES_SAYS}\n` });
  });

  it("reads as no daemon a socket that closes with no answer, as a daemon of an earlier build does, and an answer that does not read, and `start` then writes today's routing (scenario 2)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const socketPath = join(on.runDir, TURN_SOCKET);
    const answered = { reply: "" };
    const server = createServer((socket) => (answered.reply === "" ? socket.destroy() : socket.end(answered.reply)));
    await new Promise<void>((resolve) => inside(dirname(socketPath), () => server.listen(basename(socketPath), resolve)));
    cleanups.push(() => {
      server.close();
    });
    for (const reply of ["", '{"is":"route","stands":{"route":"whole","destination":"stop","answered":"2026-11-29","in":"window"}}\n', '{"is":"route","stands":{"route":"review","destination":"pull-request","answered":"2026-11-29","in":"pane"}}\n', '{"is":"refused","why":""}\n']) {
      answered.reply = reply;
      expect(await on.run(["choose-route"]), reply).toEqual({ code: 1, out: "", err: `${NO_DAEMON_ROUTE_SAYS}\n` });
      expect(await on.run(answers("Inspection only")), reply).toEqual({ code: 1, out: "", err: `${NO_DAEMON_ROUTE_SAYS}\n` });
    }
    answered.reply = "";
    await on.said(["start"]);
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toBe(routingText("1795388700-greet", BRANCH, TODAY));
  });

  it("writes the route the daemon stores from a pane where `OWLERY_ROUTE` names none, with the pane's answered line and *Why this way*, `Automation` `yes` under a route left to the orchestrator, and refuses the direct route stored (scenario 6)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await routesKept(on, { route: "inspection", destination: "stop", answered: "2026-11-29", in: "pane" });
    expect(await on.said(["start"])).toMatchObject({ step: "start", directory: DIRECTORY, declared: true });
    const routing = read(join(on.repo, DIRECTORY, "routing.md"));
    expect(routing).toBe(routingText("1795388700-greet", BRANCH, TODAY, null, { route: "inspection", destination: "stop", answered: "2026-11-29", in: "pane" }));
    expect(routing).toContain("\nAnswered 2026-11-29 by the person, in a Claude Code pane of Owlery.\n");
    const left = await commandOn(cleanups, { world: greetWork });
    await routesKept(left, { route: "left", destination: "pull-request", answered: "2026-11-29", in: "pane" });
    await left.said(["start"]);
    const leftRouting = read(join(left.repo, DIRECTORY, "routing.md"));
    expect(routingAnswer(leftRouting, "Automation")).toBe("yes");
    expect(leftRouting).toContain("\nAnswered 2026-11-29 by the person, who left the route to the orchestrator in a Claude Code pane of Owlery.\n");
    const direct = await commandOn(cleanups, { world: greetWork });
    await routesKept(direct, { route: "direct", destination: null, answered: "2026-11-29", in: "pane" });
    expect(await direct.run(["start"])).toEqual({ code: 1, out: "", err: "This work item's route makes no IADD records, so no chain runs for it.\n" });
    expect(commitsAfterMain(direct.repo).map(({ subject }) => subject)).toEqual(["feat: greet"]);
  });

  it("runs each route a pane answered as the form's: `start` writes its rows and `owed` follows it, a round first under the whole Owl Chain, the orchestrator's judgment first under a route left to it, the gate at round 0 under the inspection alone, and `reviewed` after round 1 under the review alone (scenario 7)", async () => {
    for (const [label, first] of [["Whole Owl Chain", "round"], ["Leave it to the orchestrator", "route"], ["Inspection only", "gate"], ["Review only", "round"]] as const) {
      const on = await commandOn(cleanups, { world: greetWork });
      await routesKept(on);
      await on.said(answers(label));
      await on.said(["start"]);
      expect(read(join(on.repo, DIRECTORY, "routing.md")), label).toContain(label === "Leave it to the orchestrator" ? "who left the route to the orchestrator in a Claude Code pane of Owlery." : `The person chose the route "${label}"`);
      const owed = await on.said(["owed"]);
      expect(owed.step, label).toBe(first);
      if (first === "gate") expect(owed.round, label).toBe(0);
      if (label !== "Review only") continue;
      await on.said(["round", on.answer("round-1.md", clean(givenRound(read(owed.prompt))))]);
      expect(await on.said(["owed"])).toEqual({ step: "reviewed", round: 1 });
    }
  });

  it("refuses an `AskUserQuestion` call where the work item's routing answers `Automation` `yes`, with exit code 2 and the reason on its error output, lets a call through where one of its questions opens with `No default can be taken: ` and a reason, and decides nothing on an input it cannot read", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start", "--automation", "yes"]);
    const before = head(on.repo);
    const refused = {
      code: 2,
      out: "",
      err: `${DIRECTORY}/routing.md answers \`Automation\` \`yes\`, so this run does not stop for a question. Go on with the question's default, and write the question with that default as a row of ${DIRECTORY}/frame/questions.md. Where no default can be taken, ask again with the question opening \`${NO_DEFAULT}\` and the reason after those words.\n`,
    };
    expect(await on.run(["ask"], {}, asked("Which base does the round read the branch against?"))).toEqual(refused);
    expect(await on.run(["ask"], {}, asked("Which base?", "Which model judges?"))).toEqual(refused);
    // The form: one question of the call that opens with the words and gives a reason.
    expect(NO_DEFAULT).toBe("No default can be taken: ");
    expect(await on.run(["ask"], {}, asked("Which base?", `${NO_DEFAULT}a push needs the person's approval, and no document gives it. May the branch be pushed?`))).toEqual(LET_THROUGH);
    // The words with no reason after them, and the words after the question's opening, are not the form.
    expect(await on.run(["ask"], {}, asked(`${NO_DEFAULT} `))).toEqual(refused);
    expect(await on.run(["ask"], {}, asked(`May the branch be pushed? ${NO_DEFAULT}a push needs the person's approval.`))).toEqual(refused);
    // An input that is no event of the call is named as not read, with a code that refuses nothing.
    for (const input of ["", "not JSON", JSON.stringify({ tool_name: "AskUserQuestion", tool_input: { questions: "Which base?" } }), JSON.stringify({ tool_input: { questions: [{ header: "Choice" }] } })]) {
      expect(await on.run(["ask"], {}, input), input).toEqual({ code: 1, out: "", err: "The input of `ask` is not the event of an `AskUserQuestion` call, a JSON object whose `tool_input.questions` holds each question's text, so `ask` decides nothing on it.\n" });
    }
    expect(head(on.repo)).toBe(before);
    expect(status(on.repo)).toEqual([]);
  });

  it("lets an `AskUserQuestion` call through where no directory names the branch, where the routing holds no `Automation` row, where the row reads `no`, where two directories name the branch, where the worktree's HEAD names no branch, and outside every worktree", async () => {
    const question = asked("Which base does the round read the branch against?");
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run(["ask"], {}, question)).toEqual(LET_THROUGH);
    await on.said(["start"]);
    expect(await on.run(["ask"], {}, question)).toEqual(LET_THROUGH);

    const no = await commandOn(cleanups, { world: greetWork });
    await no.said(["start", "--automation", "no"]);
    expect(await no.run(["ask"], {}, question)).toEqual(LET_THROUGH);

    const yes = await commandOn(cleanups, { world: greetWork });
    await yes.said(["start", "--automation", "yes"]);
    expect((await yes.run(["ask"], {}, question)).code).toBe(2);
    expect(await yes.run(["ask"], {}, question, yes.folder)).toEqual(LET_THROUGH);
    git(yes.repo, "checkout", "--quiet", "--detach");
    expect(await yes.run(["ask"], {}, question)).toEqual(LET_THROUGH);
    git(yes.repo, "checkout", "--quiet", BRANCH);
    write(yes.repo, "agentory/threads/2-twin/routing.md", read(join(yes.repo, DIRECTORY, "routing.md")));
    expect(await yes.run(["ask"], {}, question)).toEqual(LET_THROUGH);
  });

  it("refuses an `AskUserQuestion` call before `start` where the person left the route to the orchestrator, in the daemon's store or in `OWLERY_ROUTE`, in a worktree on its branch or one whose HEAD names no branch, saying where the question's row goes once the directory stands, and lets through a call that opens with `No default can be taken: `, and every call under another route, under none and with no daemon (scenario 8)", async () => {
    const question = asked("Which file holds the greeting?");
    const refused = {
      code: 2,
      out: "",
      err: "The person left this work item's route to the orchestrator, so this run does not stop for a question. Go on with the question's default, and once `start` has made the work item's directory, write the question with that default as a row of its frame/questions.md. Where no default can be taken, ask again with the question opening `No default can be taken: ` and the reason after those words.\n",
    };
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run(["ask"], {}, question)).toEqual(LET_THROUGH);
    const { keeper } = await routesKept(on);
    expect(await on.run(["ask"], {}, question)).toEqual(LET_THROUGH);
    keeper.stored = { route: "left", destination: "pull-request", answered: "2026-11-29", in: "pane" };
    expect(await on.run(["ask"], {}, question)).toEqual(refused);
    expect(await on.run(["ask"], {}, asked(`${NO_DEFAULT}the person alone names the greeting.`))).toEqual(LET_THROUGH);
    git(on.repo, "checkout", "--quiet", "--detach");
    expect(await on.run(["ask"], {}, question)).toEqual(refused);
    git(on.repo, "checkout", "--quiet", BRANCH);
    for (const route of ["whole", "inspection"] as const) {
      keeper.stored = { route, destination: "pull-request", answered: "2026-11-29", in: "pane" };
      expect(await on.run(["ask"], {}, question), route).toEqual(LET_THROUGH);
    }
    keeper.stored = null;
    expect(await on.run(["ask"], { OWLERY_ROUTE: '{"route":"left","destination":"stop","answered":"2026-11-29"}' }, question)).toEqual(refused);
    expect(await on.run(["ask"], { OWLERY_ROUTE: '{"route":"review","destination":"stop","answered":"2026-11-29"}' }, question)).toEqual(LET_THROUGH);
    // Once a routing names the branch, its `Automation` row decides, as before.
    await on.said(["start"], { OWLERY_ROUTE: '{"route":"left","destination":"stop","answered":"2026-11-29"}' });
    expect((await on.run(["ask"], {}, question)).err).toContain(`${DIRECTORY}/routing.md answers \`Automation\` \`yes\``);
  });

  it("refuses every subcommand of the chain in a worktree whose own records stand under the earlier root beside IADD's, naming `migrate`, which moves them in one commit that `owed` then reads, and refuses a second `migrate` with nothing to move", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const earlier = "seal/threads/1795388700-greet";
    write(on.repo, `${earlier}/routing.md`, ["# Routing: 1795388700-greet", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Destination | open the pull request |", "| Implementation | the session |", `| Branch | ${BRANCH} |`, ""].join("\n"));
    commitAll(on.repo, "chore: declare the routing under the earlier root");
    const before = head(on.repo);
    const says = `This work item's records stand in ${earlier}/, in the form the AgenticSeal plugin wrote, and the branch's records root is agentory/. The chain command's \`migrate\` moves them to IADD's forms in one commit on this branch; run it in the worktree, and commit nothing else with it. An inspection cleared before the move lapses at the move's commit, since the move changes paths outside each work item's closing records, and a work item inspected on the move's commit is cleared.\n`;
    const answer = on.answer("answer.md", "# An answer\n");
    for (const args of [["owed"], ["start"], ["round", answer], ["fix-pass", "--by", "the session"], ["gate"], ["inspect", answer, "--inspected-by", "x", "--model", "y"], ["body"]]) expect(await on.run(args), args[0]).toEqual({ code: 1, out: "", err: says });
    expect(head(on.repo)).toBe(before);
    const moved = await on.said<{ migrated: string; moved: number; removed: string[]; written: string[]; commit: string }>(["migrate"]);
    expect(moved).toEqual({ migrated: "seal", moved: 1, removed: [], written: [".github/workflows/owlery-inspection.yml"], commit: head(on.repo) });
    expect(git(on.repo, "log", "-1", "--format=%s").trim()).toBe("chore: move the work records and the pull request check to IADD's forms");
    expect(git(on.repo, "show", "--name-status", "--no-renames", "--format=", "HEAD").trim().split("\n").sort()).toEqual(["A\t.github/workflows/owlery-inspection.yml", `A\t${DIRECTORY}/routing.md`, `D\t${earlier}/routing.md`].sort());
    expect(await on.said(["owed"])).toMatchObject({ step: "round", round: 1 });
    expect(await on.run(["migrate"])).toEqual({ code: 1, out: "", err: "No work record of the worktree stands in the earlier form, so `migrate` has nothing to move.\n" });
    expect(await on.run(["migrate", "--all", "yes"])).toEqual({ code: 1, out: "", err: `The subcommand takes no option --all.\n${USAGE}` });
  });

  it("refuses every subcommand of the chain in a worktree whose records root is in the earlier form alone, naming `migrate`, which moves the root to agentory/ in IADD's forms", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "rm", "--quiet", "-r", "agentory");
    write(on.repo, "seal/README.md", "# What AgenticSeal maintains in seal/\n");
    write(on.repo, "seal/config.json", `${JSON.stringify({ "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
    commitAll(on.repo, "chore: the plugin's root");
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: "The worktree's work records stand in seal/, in the form the AgenticSeal plugin wrote, which Owlery reads no record of. The chain command's `migrate` moves them to IADD's forms in one commit on this branch; run it in the worktree, and commit nothing else with it. An inspection cleared before the move lapses at the move's commit, since the move changes paths outside each work item's closing records, and a work item inspected on the move's commit is cleared.\n" });
    expect(await on.said(["migrate"])).toMatchObject({ migrated: "seal", moved: 2, written: [".github/workflows/owlery-inspection.yml"] });
    expect(read(join(on.repo, "agentory/README.md")).split("\n")[0]).toBe("# What IADD keeps in agentory/");
    expect(existsSync(join(on.repo, "seal"))).toBe(false);
    expect(await on.said(["owed"])).toEqual({ step: "start" });
  });

  it("refuses a run with no subcommand, an unknown one, an option the subcommand does not take and a person's word that names no round, each with the usage, which names the word on `owed` and `fix-pass`", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run([])).toEqual({ code: 1, out: "", err: `The chain command takes a subcommand.\n${USAGE}` });
    expect(await on.run(["press"])).toEqual({ code: 1, out: "", err: `The chain command has no subcommand press.\n${USAGE}` });
    expect(await on.run(["gate", "--force", "yes"])).toEqual({ code: 1, out: "", err: `The subcommand takes no option --force.\n${USAGE}` });
    const noRound = { code: 1, out: "", err: `\`--persons-word\` takes the number of the round whose stop the person passed, in digits.\n${USAGE}` };
    for (const word of ["soon", "0", "2nd", ""]) {
      expect(await on.run(["owed", "--persons-word", word]), word).toEqual(noRound);
      expect(await on.run(["fix-pass", "--by", "the session", "--persons-word", word]), word).toEqual(noRound);
    }
    expect(await on.run(["round", "answer.md", "--persons-word", "2"])).toEqual({ code: 1, out: "", err: `The subcommand takes no option --persons-word.\n${USAGE}` });
    expect(USAGE).toContain("\n  owed [--base <base>] [--persons-word <round>]  ");
    expect(USAGE).toContain("\n  fix-pass --by <session> [--persons-word <round>]  ");
  });
});
