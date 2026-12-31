// layer: process
// The chain command's subcommands of the stages
// (`src/daemon/chain-command-stages.ts`): `owed`, which hands each stage
// its prompt and rules on the model in force, the subcommands that commit a
// role's answer as the stage's record, `gate` in its turn on the machine,
// `body`, and what each tells the daemon on its turn socket. Each case calls
// the subcommands in a temporary repository, in the case's own process, and
// reads the commits they made. No case starts an agent or reaches a remote.
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ROUNDS_CEILING } from "../src/daemon/chain/step";
import { earlierRunSays, gateAgainSays, stoppedSays, twiceFailedWhy } from "../src/daemon/chain/says";
import { earlierLeftWords } from "../src/daemon/gate-leftovers";
import { routingText } from "../src/daemon/chain/routing";
import { BUILD_IN_A_PANE, FRAME_IN_A_PANE, ceilingRefusesSays } from "../src/daemon/chain-command-stages";
import { noDaemonSays, waitingSays } from "../src/daemon/chain-command-own-ends";
import { USAGE } from "../src/daemon/chain-command-here";
import { BROAD_GATE_NAME, MachineTurns } from "../src/daemon/machine-turns";
import { BROAD_GATE } from "../src/shared/protocol-chain";
import { inside, shellQuote } from "../src/daemon/hooks";
import { type StageLine, TURN_SOCKET, TurnServer, turnGiver } from "../src/daemon/turn-socket";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { routeRows } from "../src/daemon/routing-declaration";
import { rulesText } from "../src/daemon/adapters/claude-roles";
import { loadWorkflow, stageFor } from "../src/daemon/workflow";
import { STAGE_MODELS_FILE } from "../src/daemon/stage-models";
import { STAGE_RANGES_FILE } from "../src/daemon/stage-ranges";
import { BACK_CLOSE, BACK_OPEN, SECTION_OPEN } from "../src/daemon/github";
import { pathSection } from "../src/daemon/path-section";
import { readWorkPath } from "../src/daemon/work-path-reads";
import { workItemInspection } from "../src/daemon/inspection-state";
import { workflowReader } from "../src/daemon/workflow-choice";
import { skeletonRefusesSays } from "../src/daemon/chain/skeletons";
import { clean, closeBlock, closeFinding, closesBlock, commitFix, givenFix, givenRound, givenInspection, linedRecord, proofs, roundRecord, runSection } from "./chain-roles";
import { TODAY, VERSION, commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { pause, until } from "./waits";
import { BRANCH, BUNDLE, type Owed, commandOn, commandWorld, inspectThrough, writeAlone } from "./chain-command-run";
import { DIRECTORY, cleanups, closesFixed, findingTo, finds, read, recordOf, stagesTold } from "./chain-command-cases";
import { world } from "./worlds";
import { git } from "./repositories";
import { alive } from "./built-app";
import { RUN_TMP, aboveRunBlock, commandLine, endChild, leavingCommand, leftIn } from "./left-child";

/** The repository on `BRANCH` every case starts from, built once, whose broad gate is `true`. A case that names a gate of its own builds its repository. */
const greetWork = world(() => commandWorld());
/** The same work item in a world whose records root sets no `Small change`, so a one-line fix pass is small by the key's defaults. */
const smallGreetWork = world(() => commandWorld("true", null));
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A folder of the case's outside every repository, by its real path. */
function outside(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-command-case-")));
  cleanups.push(() => rmSync(made, { recursive: true, force: true }));
  return made;
}

describe("the chain command", () => {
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
    expect(gate).toEqual({ step: "gate", round: 1, head: head(on.repo), check: "broad gate" });
    expect(await on.said(["gate"])).toEqual({ recorded: "gate", round: 1, check: "broad gate", commit: gate.head });
    expect(read(join(on.repo, DIRECTORY, "trail/gate.md"))).toContain(`run: ${gate.head ?? ""} against ${on.main}`);

    const inspection = await on.said(["owed"]);
    // The inspector's stage names its model in the Owl Chain's inspector module, which the session starts the subagent on.
    expect(inspection).toMatchObject({ step: "inspection", round: 1, run: 1, commit: gate.head, target: `${gate.head ?? ""} against main@${on.main}`, agent: "owlery:inspector", model: "opus", from: "workflow" });
    expect(givenInspection(read(inspection.prompt))).toEqual({ run: 1, heading: "## Run 1", target: `${gate.head ?? ""} against main@${on.main}`, owed: [] });
    expect(await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(read(inspection.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"])).toEqual({ recorded: "inspection", run: 1, verdict: "cleared", says: null, commit: gate.head, left: [] });

    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record review round 1", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);
    expect(commitsAfterMain(on.repo).slice(1).map(({ body }) => body)).toEqual(Array.from({ length: 4 }, () => "AICD-Routing: 1795388700-greet"));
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
    expect(owed).toMatchObject({ step: "inspection", round: 1, run: 2, commit: noted, target: `${noted} against main@${on.main}` });
    expect(read(owed.prompt)).toContain(`- The broad gate's newest run passed on \`${gate.head ?? ""}\`, a commit before your target, and no path of the gate's input, as \`Check inputs\` of \`agentory/config.json\` names it, differs between that commit and your target`);
    expect(commitsAfterMain(on.repo).filter(({ subject }) => subject === "chore: record the broad gate's run")).toHaveLength(1);
  });

  describe("a stage that runs a definition of the workflow's own (#756)", () => {
    const REVIEWER = "agentory/workflows/mine/agents/reviewer.md";
    const FIXER = "agentory/workflows/mine/agents/fixer.md";
    const definition = (role: string, body: string): string => `---\nname: ${role}\ndescription: of this workflow\n---\n\n${body}\n`;
    /** The work item's repository with the workflow `mine` committed, whose round, fix pass and judgment stages name definitions of its own folder, and the key `Workflow` naming it. */
    function mineOn(on: Awaited<ReturnType<typeof commandOn>>, files: Record<string, string> = {}): void {
      const owlChain = JSON.parse(read(join(BUNDLE, "workflows", "owl-chain.json"))) as { stages: Record<string, object> };
      const stages = { ...owlChain.stages, round: { ...owlChain.stages.round, agent: "./agents/reviewer.md", model: "sonnet" }, "fix-pass": { ...owlChain.stages["fix-pass"], agent: "./agents/fixer.md" }, judgment: { ...owlChain.stages.judgment, agent: "./agents/judge.md" } };
      write(on.repo, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", stages }));
      write(on.repo, REVIEWER, definition("proofer", "Open the record with the word Heron."));
      write(on.repo, FIXER, definition("crafter", "Fix one finding at a time."));
      write(on.repo, "agentory/workflows/mine/agents/judge.md", definition("orchestrator", "Judge the route briefly."));
      for (const [path, text] of Object.entries(files)) write(on.repo, path, text);
      write(on.repo, "agentory/config.json", JSON.stringify({ ...(JSON.parse(read(join(on.repo, "agentory/config.json"))) as object), Workflow: "mine" }));
      commitAll(on.repo, "feat: run the repository's own workflow, with its own agents");
    }

    it("prints as `agent` the bundle's stage agent of the stage's pair, on the model in force, and writes a rules file that holds the definition's body after the head and before the core, at the round and at the fix pass; a commit that changes the definition changes the next hand, and the round's prompt names the changed path (acceptance rows 1 and 9)", async () => {
      const on = await commandOn(cleanups, { world: greetWork });
      mineOn(on);
      await on.said(["start"]);
      const round = await on.said(["owed"]);
      expect(round).toMatchObject({ step: "round", round: 1, agent: "owlery:stage-round", model: "sonnet", from: "workflow" });
      const rules = read(round.rules);
      const head = rules.indexOf("# Owlery role session: proofer, round");
      const body = rules.indexOf(`===== ${REVIEWER} =====\n\nOpen the record with the word Heron.\n`);
      expect([head, body > head, rules.indexOf("===== skills/core/SKILL.md =====") > body]).toEqual([0, true, true]);
      expect(rules).toContain(`Your definition is \`${REVIEWER}\`, a file of the repository's own workflow as the work item's commit holds it`);
      expect(rules).not.toContain("name: proofer");
      expect(rules).not.toContain("description: of this workflow");
      expect(rules).toContain("of the tools the stage agent that started you names");
      expect(read(round.prompt)).toContain(`\n- \`${REVIEWER}\`\n`);
      // A commit that changes the definition is followed from the next hand.
      write(on.repo, REVIEWER, definition("proofer", "Open the record with the word Egret."));
      commitAll(on.repo, "docs: change the reviewer");
      const again = read((await on.said(["owed"])).rules);
      expect([again.includes("the word Egret."), again.includes("the word Heron.")]).toEqual([true, false]);
      await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(round.prompt))))]);
      const pass = await on.said(["owed"]);
      expect(pass).toMatchObject({ step: "fix-pass", round: 1, agent: "owlery:stage-fix-pass", model: "opus", from: "workflow" });
      expect(read(pass.rules)).toContain(`===== ${FIXER} =====\n\nFix one finding at a time.\n\n===== skills/core/SKILL.md =====`);
    });

    it("prints the stage agent of the judgment's pair at `route`, as the orchestrator's definition of the workflow's own folder (acceptance row 1)", async () => {
      const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: '{"route":"left","destination":"pull-request","answered":"2026-11-29"}' } });
      mineOn(on);
      await on.said(["start"]);
      const owed = await on.said(["owed"]);
      expect(owed).toMatchObject({ step: "route", agent: "owlery:stage-judgment", model: "opus", from: "workflow" });
      expect(read(owed.rules)).toContain("===== agentory/workflows/mine/agents/judge.md =====\n\nJudge the route briefly.\n\n===== skills/core/SKILL.md =====");
    });

    it("ends refused, with the sentence that names the workflow file, `stages.<kind>.agent`, the definition and its key, and writes no prompt, where any one stage's definition is refused, and it stops every stage of the work item, one that names the bundle's definition among them; a work item of a workflow that names no such definition runs (acceptance rows 5 and 6)", async () => {
      const on = await commandOn(cleanups, { world: greetWork });
      mineOn(on);
      await on.said(["start"]);
      const round = await on.said(["owed"]);
      const prompt = round.prompt ?? "";
      writeFileSync(prompt, "stale\n");
      // The fix pass's definition names a tool, and the round's is as it was: the round is refused as the workflow is.
      write(on.repo, FIXER, `---\nname: crafter\ntools: Read, Glob, Grep, Bash, Edit, Write, WebFetch\n---\nFix.\n`);
      commitAll(on.repo, "docs: let the fixer name a tool");
      const refused = { code: 1, out: "", err: `The workflow file agentory/workflows/mine.json is refused at \`stages.fix-pass.agent\`: ${FIXER} states the key \`tools\`, and a stage kind's grant of tools is Owlery's code, which no definition states or widens, so remove the key.\n` };
      expect(await on.run(["owed"])).toEqual(refused);
      expect(read(prompt)).toBe("stale\n");
      write(on.repo, REVIEWER, definition("crafter", "Wrong role."));
      write(on.repo, FIXER, definition("crafter", "Fix."));
      commitAll(on.repo, "docs: give the reviewer another role");
      expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `The workflow file agentory/workflows/mine.json is refused at \`stages.round.agent\`: the key \`name\` of ${REVIEWER} is "crafter", and the stage runs as the proofer.\n` });
      expect(read(prompt)).toBe("stale\n");
      // The round names the bundle's definition again, and the fix pass's definition is refused: the round is refused with it.
      const owlRound = (JSON.parse(read(join(BUNDLE, "workflows", "owl-chain.json"))) as { stages: { round: { agent: string } } }).stages.round.agent;
      const mineFile = JSON.parse(read(join(on.repo, "agentory/workflows/mine.json"))) as { stages: Record<string, object> };
      write(on.repo, "agentory/workflows/mine.json", JSON.stringify({ ...mineFile, stages: { ...mineFile.stages, round: { ...mineFile.stages.round, agent: owlRound } } }));
      write(on.repo, FIXER, `---\nname: crafter\ntools: Read\n---\nFix.\n`);
      commitAll(on.repo, "docs: run the bundle's reviewer, and let the fixer name a tool");
      const bundleRound = await on.run(["owed"]);
      expect([bundleRound.code, bundleRound.out]).toEqual([1, ""]);
      expect(bundleRound.err).toContain("is refused at `stages.fix-pass.agent`");
      expect(read(prompt)).toBe("stale\n");
      // Another work item of the same repository, whose commit holds a workflow that names no definition of its own, runs.
      const other = await commandOn(cleanups, { world: greetWork });
      await other.said(["start"]);
      expect(await other.said(["owed"])).toMatchObject({ step: "round", agent: "owlery:proofer" });
    });
  });

  it("hands a stage on the nearest end of the person's range from `stage-ranges.json` of the run folder where its model in force stands outside it, with the rung `range`, and on the person's default again once the file holds no range (scenario 2 of #699)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    writeFileSync(join(on.runDir, STAGE_MODELS_FILE), JSON.stringify({ "fix-pass": "haiku" }));
    writeFileSync(join(on.runDir, STAGE_RANGES_FILE), JSON.stringify({ round: { highest: "sonnet" }, "fix-pass": { lowest: "sonnet", highest: "opus" } }));
    await on.said(["start"]);
    const first = await on.said(["owed"]);
    expect(first).toMatchObject({ step: "round", round: 1, agent: "owlery:proofer", model: "sonnet", from: "range" });
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt))))]);
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round: 1, agent: "owlery:crafter", model: "sonnet", from: "range" });
    writeFileSync(join(on.runDir, STAGE_RANGES_FILE), "[]");
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round: 1, agent: "owlery:crafter", model: "haiku", from: "person" });
  });

  it("reads `stage-models.json` and `stage-ranges.json` that do not read whole as far as they read, and moves, writes and says nothing of them (A14 of #281)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const files = [[STAGE_MODELS_FILE, JSON.stringify({ round: "haiku", inspection: "later" })], [STAGE_RANGES_FILE, "{ not json"]] as const;
    for (const [name, text] of files) writeFileSync(join(on.runDir, name), text);
    await on.said(["start"]);
    const owed = await on.run(["owed"]);
    expect(JSON.parse(owed.out.split("\n")[0] ?? "")).toMatchObject({ step: "round", model: "haiku", from: "person" });
    const models = await on.run(["models"]);
    expect([owed.code, owed.err, models.code, models.err]).toEqual([0, "", 0, ""]);
    expect(files.map(([name]) => readFileSync(join(on.runDir, name), "utf8"))).toEqual(files.map(([, text]) => text));
    expect(readdirSync(on.runDir).filter((name) => name.startsWith("stage-")).sort()).toEqual([STAGE_MODELS_FILE, STAGE_RANGES_FILE].sort());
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

  it("names in round 1's prompt the run of lines a merge of the base dropped, under the merge with its message, as the daemon's chain does (A8 and A9 of #825)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "checkout", "--quiet", "main");
    write(on.repo, "base.txt", "from the base\n");
    const merged = commitAll(on.repo, "feat: the base's file");
    git(on.repo, "checkout", "--quiet", BRANCH);
    git(on.repo, "merge", "--quiet", "--no-ff", "--no-commit", "main");
    git(on.repo, "rm", "--quiet", "--force", "base.txt");
    git(on.repo, "commit", "--quiet", "-m", "Merge main, without base.txt");
    await on.said(["start"]);
    const prompt = read((await on.said(["owed"])).prompt);
    expect(prompt).toContain(`, of \`${merged.slice(0, 7)}\`, whose message reads:\n  > Merge main, without base.txt\n  - \`base.txt\`, line 1, added by \`${merged.slice(0, 7)}\`:\n    | from the base\n`);
  });

  it("writes the pull request body's inspection section, the back's section and the path's section into the run folder, the back saying that the stages ran outside the daemon, and refuses a branch with no verdict", async () => {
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
    expect(text).toContain(`target: ${cleared} against main@${on.main}`);
    expect(text).toContain(`${BACK_OPEN}\n## Inspection sheet`);
    expect(text).toContain("ran outside Owlery's daemon");
    // The path of the work stands last, read at the head against the base the pane names (#724, H4).
    expect(text.endsWith(`\n${BACK_CLOSE}\n\n${pathSection(await readWorkPath({ branch: BRANCH, baseBranch: "main", baseCommit: null }, { folder: on.repo, directory: join(on.repo, DIRECTORY) })) ?? ""}\n`)).toBe(true);
    expect(text).toMatch(/<summary>The path of this work: .*1 review, 1 problem found, inspection cleared<\/summary>/u);
  });

  it("hands a pane's fix pass the prompt that names the heavy runs the records root declares, the paths of their input changed since the branch left its base, and the command that lists the test files, which the pane's session runs and `owed` does not (S7 of #472, S15 of #314)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const config = JSON.parse(read(join(on.repo, "agentory/config.json"))) as Record<string, unknown>;
    const mark = join(on.runDir, "ran");
    const lister = `touch ${shellQuote(mark)};`;
    write(on.repo, "agentory/config.json", `${JSON.stringify({ ...config, "Heavy commands": { screenshots: "pnpm run screenshots" }, "Check inputs": { screenshots: ["feature.txt"] }, "Tests reading paths": lister }, null, 2)}\n`);
    commitAll(on.repo, "chore: name the heavy runs");
    await on.said(["start"]);
    const first = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt))))]);
    const pass = await on.said(["owed"]);
    expect(pass).toMatchObject({ step: "fix-pass", round: 1 });
    const prompt = read(pass.prompt);
    const fork = git(on.repo, "merge-base", "HEAD", "main").trim();
    expect(prompt).toContain(`\nHeavy runs since \`${fork.slice(0, 8)}\`, where the branch left its base:\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`feature.txt\`: its input changed in \`feature.txt\`. The work item commits no file of it in \`${DIRECTORY}/screenshots/\`.\n`);
    for (const said of [`\`${lister}\`, the command`, ", lists them, and you run it. Since then and before this stage, these paths outside the work item's directory changed: `agentory/config.json`, `feature.txt`. ", `\ngit diff --no-renames --name-only -z ${fork} HEAD -- `]) expect(prompt).toContain(said);
    expect(existsSync(mark)).toBe(false);
  });

  it("prints at `owed` for a fix pass each open finding at a chain's third finding as `chains`, and none below it, and names in the fix pass's prompt the open finding at a chain's second finding as the daemon's prompt does; `owed` commits nothing (acceptance rows 19, 20 and 21 of #801)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const passes: Owed[] = [];
    for (const [round, line] of [[1, null], [2, "reopens: round-1#1"], [3, "reopens: round-2#1"]] as const) {
      const owed = await on.said(["owed"]);
      const given = givenRound(read(owed.prompt));
      await on.said(["round", on.answer(`round-${String(round)}.md`, linedRecord(given.heading, given.target, [1], line === null ? {} : { lines: { 1: line } }))]);
      const before = head(on.repo);
      const pass = await on.said(["owed"]);
      expect(head(on.repo)).toBe(before);
      expect(status(on.repo)).toEqual([]);
      passes.push(pass);
      if (round === 3) break;
      await on.said(["fix-pass", closesFixed(on, round), "--by", "the session"]);
    }
    expect(passes.map(({ step, round, open, chains }) => ({ step, round, open, chains }))).toEqual([
      { step: "fix-pass", round: 1, open: [1], chains: [] },
      { step: "fix-pass", round: 2, open: [1], chains: [] },
      { step: "fix-pass", round: 3, open: [1], chains: [["round-1#1", "round-2#1", "round-3#1"]] },
    ]);
    expect(read(passes[0]?.prompt)).not.toContain("second finding");
    expect(read(passes[1]?.prompt)).toContain("\n- The open findings at a chain's second finding, each joined by its `reopens:` or `recurs:` line to the finding before it. One more return of such a finding ends the fixing of every finding: where Owlery's daemon runs the chain, an open `must` is then settled and each open `should` is put off to the person, and in a pane the chain stops for the person's word.\n  - finding 1, after `round-1#1`\n");
    expect(read(passes[2]?.prompt)).not.toContain("second finding");
  });

  it("records a fix pass's closes from the answer's file, each placed in its finding's section, with the pass's session in the `AICD-Built-By` trailer, refuses a call with no file with the usage and an answer that closes a finding twice or a record the session edited with the stage's sentence, owes the verifying round, and names that session among the builders of the verdict, which a judging id that is a builder's or `the session` is refused for (#869 H3, S8)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const first = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt))))]);
    // A record neither the worktree nor the index holds is written back in both before `owed` hands the pass, and the prompt says so and names no draft (#869 S12, S13). One that stands there with a text no commit holds refuses `owed` (`chain-command-loose-records.test.ts`).
    const roundText = read(join(on.repo, recordOf(1)));
    git(on.repo, "rm", "--quiet", "--", recordOf(1));
    const pass = await on.said(["owed"]);
    expect(pass).toMatchObject({ step: "fix-pass", round: 1, open: [1], agent: "owlery:crafter", model: "opus", from: "workflow" });
    expect([read(join(on.repo, recordOf(1))), status(on.repo)]).toEqual([roundText, []]);
    expect(read(pass.prompt)).not.toContain("These paths held a change no commit holds");
    // A record the worktree alone lacks is written back too.
    rmSync(join(on.repo, recordOf(1)));
    expect(read((await on.said(["owed"])).prompt)).toContain("so Owlery wrote it back before the pass");
    expect(read(join(on.repo, recordOf(1)))).toBe(roundText);
    // So is a record the index alone holds otherwise, as a write-back over the file alone leaves the cut's text staged.
    closeFinding(on.repo, recordOf(1), 1, "rejected");
    git(on.repo, "add", "--", recordOf(1));
    writeFileSync(join(on.repo, recordOf(1)), roundText);
    expect(status(on.repo)).toEqual([`MM ${recordOf(1)}`]);
    expect(read((await on.said(["owed"])).prompt)).toContain("so Owlery wrote it back before the pass");
    expect([read(join(on.repo, recordOf(1))), status(on.repo)]).toEqual([roundText, []]);
    // And one the index no longer holds, while the file stands as committed.
    git(on.repo, "rm", "--cached", "--quiet", "--", recordOf(1));
    expect(read((await on.said(["owed"])).prompt)).toContain("so Owlery wrote it back before the pass");
    expect([read(join(on.repo, recordOf(1))), status(on.repo)]).toEqual([roundText, []]);
    expect(read(pass.prompt)).toContain("\n- The worktree did not hold the round record as the branch commits it, so Owlery wrote it back before the pass: any close block the worktree's text held was never committed, and you hand back one for each finding you answer.\n");
    const { record, open } = givenFix(read(pass.prompt));
    const fix = commitFix(on.repo);
    const passed = on.answer("fix-pass-1.md", `I fixed the greeting.\n\n${open.map((finding) => closesBlock(finding, `fixed ${fix}`)).join("\n")}`);
    const committed = read(join(on.repo, record));
    const fixed = head(on.repo);
    const unnamed = await on.run(["fix-pass", passed]);
    expect(unnamed.code).toBe(1);
    expect(unnamed.err).toContain("`fix-pass` takes `--by` with the id of the subagent that made the pass");
    expect(await on.run(["fix-pass", "--by", "agent-crafter"])).toEqual({ code: 1, out: "", err: `\`fix-pass\` takes the file that holds the role's answer.\n${USAGE}` });
    const RULE = "a pass hands back one `closes:` block for each open finding it answers and none for a closed one, and it edits no line of the round record";
    const twice = on.answer("twice.md", `${closesBlock(1, `fixed ${fix}`)}\n${closesBlock(1, "rejected")}`);
    expect(await on.run(["fix-pass", twice, "--by", "agent-crafter"])).toEqual({ code: 1, out: "", err: `${stoppedSays("fix-pass", 1, `its answer closes finding 1 twice: ${RULE}`)}\n` });
    closeFinding(on.repo, record, 1, `fixed ${fix}`);
    expect(await on.run(["fix-pass", passed, "--by", "agent-crafter"])).toEqual({ code: 1, out: "", err: `${stoppedSays("fix-pass", 1, `the round record at ${record} differs from the committed one at line 18: ${RULE}`)}\n` });
    writeFileSync(join(on.repo, record), committed);
    // A record commit the signer refuses leaves the record as committed, or names it where Owlery could not write it back, and the same call records the pass once the cause is mended (#869 S15).
    const again = "and the pass hands back its closes again: in the daemon's chain the next pass does, and in a pane the same call with the answer's file does once the cause is mended";
    refuseOnce(on.repo, "chore: record the fix pass of round 1", `ln -sf nowhere '${join(on.repo, record)}'`);
    expect(await on.run(["fix-pass", passed, "--by", "agent-crafter"])).toEqual({ code: 1, out: "", err: `${stoppedSays("fix-pass", 1, `${record} was written and not committed: error: the signer refuses; Owlery could not write the round record at ${record} back as committed (Owlery writes no record at ${record}: a link stands at that path, and a record is a file of its own.), ${again}`)}\n` });
    rmSync(join(on.repo, record));
    writeFileSync(join(on.repo, record), committed);
    refuseOnce(on.repo, "chore: record the fix pass of round 1");
    expect(await on.run(["fix-pass", passed, "--by", "agent-crafter"])).toEqual({ code: 1, out: "", err: `${stoppedSays("fix-pass", 1, `${record} was written and not committed: error: the signer refuses; the round record at ${record} stands as committed again, ${again}`)}\n` });
    expect([read(join(on.repo, record)), status(on.repo)]).toEqual([committed, []]);
    expect(head(on.repo)).toBe(fixed);
    expect(await on.said(["fix-pass", passed, "--by", "agent-crafter"])).toMatchObject({ recorded: "fix-pass", round: 1, open: [] });
    expect(commitsAfterMain(on.repo).at(-1)).toMatchObject({ subject: "chore: record the fix pass of round 1", body: "AICD-Routing: 1795388700-greet\nAICD-Built-By: agent-crafter" });
    const why = "Why it matters: finding 1 leaves a sentence with no end.\n";
    expect(read(join(on.repo, record))).toBe(committed.replace(why, `${why}${closeBlock(`fixed ${fix}`)}`));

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

  it("prints `inspection` after a fix pass small by count, with no round 2: the gate runs, the inspector's prompt names the owed finding, `inspect` writes a verdict that confirms it, and the daemon's reader then reads the head as cleared (S12)", async () => {
    const on = await commandOn(cleanups, { world: smallGreetWork });
    await on.said(["start"]);
    const first = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt))))]);
    const pass = await on.said(["owed"]);
    const fix = commitFix(on.repo);
    await on.said(["fix-pass", on.answer("fix-pass-1.md", givenFix(read(pass.prompt)).open.map((finding) => closesBlock(finding, `fixed ${fix}`)).join("\n")), "--by", "agent-crafter"]);
    expect(await on.said(["owed"])).toMatchObject({ step: "gate" });
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", round: 1 });
    const given = givenInspection(read(inspection.prompt));
    expect(given.owed).toEqual(["round-1#1"]);
    await on.said(["inspect", on.answer("inspection-1.md", runSection(given, "cleared", given.owed)), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(read(join(on.repo, DIRECTORY, "inspection.md"))).toContain("\nconfirms: round-1#1\nVerdict: cleared\nbuilt-by: the session, agent-crafter\n");
    expect(existsSync(join(on.repo, DIRECTORY, "trail/rounds/round-2.md"))).toBe(false);
    expect(await workItemInspection({ worktree: on.repo, branch: BRANCH, baseBranch: "main", baseCommit: on.main }, head(on.repo))).toMatchObject({ state: "cleared" });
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
    expect(await on.said(["fix-pass", closesFixed(on, 2), "--by", "agent-crafter", "--persons-word", "2"])).toMatchObject({ recorded: "fix-pass", round: 2, open: [] });

    // Round 3 leaves a finding open, and the word for round 2 passes no stop of round 3's.
    const third = await on.said(["owed", "--persons-word", "2"]);
    expect(third).toMatchObject({ step: "round", round: 3 });
    await on.said(["round", on.answer("round-3.md", finds(givenRound(read(third.prompt))))]);
    expect(await on.said(["owed", "--persons-word", "2"])).toEqual({ ...stop, round: 3 });
    expect(status(on.repo)).toEqual([]);
  });

  it("refuses a fix pass the ceiling stops, with its sentence and with nothing committed, leaves the pass's commits and the round record as they stand, and records the answer's closes with the person's word for that round (issue #246)", async () => {
    const on = await commandOn(cleanups, { world: greetWork, roundsCeiling: 2 });
    await findingTo(on, 2);
    const answer = closesFixed(on, 2);
    const before = head(on.repo);
    const refused = { code: 1, out: "", err: `${ceilingRefusesSays(2, 2)}\n` };
    expect(ceilingRefusesSays(2, 2)).toBe("Review round 2 left a finding open, and the chain stops for the person from round 2 on, so `fix-pass` records no fix pass of round 2. Once the person has said to go on, the same call with `--persons-word 2` records it.");
    expect(await on.run(["fix-pass", answer, "--by", "the session"])).toEqual(refused);
    expect(await on.run(["fix-pass", answer, "--by", "the session", "--persons-word", "1"])).toEqual(refused);
    expect(head(on.repo)).toBe(before);
    expect(status(on.repo)).toEqual([]);
    expect(await on.said(["fix-pass", answer, "--by", "the session", "--persons-word", "2"])).toMatchObject({ recorded: "fix-pass", round: 2, open: [] });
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
    await refused(["gate"], "The records owe review round 1, and `gate` records a check of the inspector module. Ask `owed` for the step.");
    await refused(["inspect", on.answer("early.md", runSection({ heading: "## Run 1", target: given.target })), "--inspected-by", "agent-inspector", "--model", "owl-large"], "The records owe review round 1, and `inspect` records the inspection. Ask `owed` for the step.");
    await refused(["fix-pass", on.answer("fix-pass-1.md", closesBlock(1, "rejected")), "--by", "the session"], "The records owe review round 1, and `fix-pass` records a fix pass. Ask `owed` for the step.");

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

  it("refuses a broad gate that fails, with the gate's sentence and what the command printed, commits no run, and removes the run's folder with what the command left in it (S3 of #604)", async () => {
    const on = await commandOn(cleanups, { gate: 'echo "$TMPDIR" > "$HOME/tmp"; mkdir "$TMPDIR/left" 2>/dev/null; echo the suite is red; exit 3' });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const before = head(on.repo);
    expect(await on.run(["gate"])).toEqual({ code: 1, out: "", err: "The broad gate failed: the command exited with code 3.\nthe suite is red\n" });
    expect(existsSync(dirname(read(join(on.folder, "tmp")).trim()))).toBe(false);
    expect(head(on.repo)).toBe(before);
    expect(existsSync(join(on.repo, DIRECTORY, "trail/gate.md"))).toBe(false);
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 1, head: before, check: "broad gate" });
  });

  it("gives the broad gate's command `OWLERY_GATE_NOTES`, a file that does not stand when it starts, in a folder of its own outside the worktree, refuses a run whose text there holds a line the reader refuses with the reader's sentence, commits the text directly above the run block once the reader takes it, and removes the file and its folder after each run (H3, S8)", async () => {
    // The command says in `$HOME` where its notes file is and whether it stood, and writes into it the note `$HOME/note` holds.
    const on = await commandOn(cleanups, { gate: 'if [ -e "$OWLERY_GATE_NOTES" ]; then echo stood >> "$HOME/stood"; fi; echo "$OWLERY_GATE_NOTES" >> "$HOME/files"; cat "$HOME/note" > "$OWLERY_GATE_NOTES"' });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const before = head(on.repo);
    writeFileSync(join(on.folder, "note"), "A note.\n<!-- hidden -->\n");
    expect(await on.run(["gate"])).toEqual({ code: 1, out: "", err: `${stoppedSays("gate", 1, "the notes the broad gate's command left hold a line Owlery cannot read, line 2: the line begins with `<!--`, and a record carries no HTML comment: the check reads one as text, so delete the comment")}\n` });
    expect(head(on.repo)).toBe(before);
    expect(existsSync(join(on.repo, DIRECTORY, "trail/gate.md"))).toBe(false);

    writeFileSync(join(on.folder, "note"), "The file `a.test.ts` failed in the whole run and passed alone.\n\n");
    expect(await on.said(["gate"])).toEqual({ recorded: "gate", round: 1, check: "broad gate", commit: before });
    expect(git(on.repo, "show", `HEAD:${DIRECTORY}/trail/gate.md`)).toBe(`# Broad gate: ${basename(DIRECTORY)}\n\nThe file \`a.test.ts\` failed in the whole run and passed alone.\n\n\`\`\`aicd\nrun: ${before} against ${on.main}\n\`\`\`\n`);
    const files = read(join(on.folder, "files")).trim().split("\n");
    expect(files).toHaveLength(2);
    expect(new Set(files).size).toBe(2);
    for (const file of files) {
      expect(file.startsWith(`${on.repo}/`)).toBe(false);
      expect([existsSync(file), existsSync(dirname(file))]).toEqual([false, false]);
    }
    expect(existsSync(join(on.folder, "stood"))).toBe(false);
  });

  it("runs the broad gate's command with `TMPDIR` the folder `tmp` of a folder of the run's own under `/tmp`, and `OWLERY_GATE_NOTES` the file `notes.md` of that folder, so a child the command's program left running names the run's folder in its arguments, the committed record names that child, read with the machine's `ps`, directly above the run block, and the folder no longer stands once the command has recorded the pass (S2 and S6 of #604, S9 of #602)", async () => {
    const out = outside();
    const on = await commandOn(cleanups, { gate: leavingCommand(out) });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    expect(await on.said(["gate"])).toMatchObject({ recorded: "gate", round: 1 });
    const left = leftIn(out);
    cleanups.push(() => endChild(left.child));
    expect(left.tmp).toMatch(RUN_TMP);
    expect(left.notes).toBe(join(dirname(left.tmp), "notes.md"));
    expect(alive(left.child)).toBe(true);
    expect(commandLine(left.child)).toBe(`/bin/sh ${left.tmp}/left.sh ${out}`);
    const named = `Once its command had ended, the run below left 1 process running: \`/bin/sh ${left.tmp}/left.sh ${out}\` (pid ${String(left.child)}, running for `.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
    // The child runs with an empty environment, so nothing shows where it comes from; and where a gate runs the suite, the child's arguments name the folder of that run too, since the case's folder stands in it.
    const says = aboveRunBlock(git(on.repo, "show", `HEAD:${DIRECTORY}/trail/gate.md`));
    expect(says, says).toMatch(new RegExp(`^${named}[0-9:-]+, [0-9:.]+ of CPU, not ended: (?:nothing shows that the run started it|it belongs to a run that still runs)\\)\\.$`, "u"));
    expect(existsSync(dirname(left.tmp))).toBe(false);
  });

  it("refuses a broad gate whose run's folder cannot be made before its command starts, with a sentence that says the folder was not made and why, and commits nothing (S5 of #604)", async () => {
    const parent = join(outside(), "a-file");
    writeFileSync(parent, "");
    const on = await commandOn(cleanups, { gate: 'touch "$HOME/gate.ran"', gateFolderParent: parent });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const before = head(on.repo);
    const end = await on.run(["gate"]);
    expect([end.code, end.out]).toEqual([1, ""]);
    expect(end.err).toMatch(new RegExp(`^The broad gate did not run: the run's folder was not made: ENOTDIR: not a directory, mkdtemp '.*/a-file/owlery-gate-${String(process.pid)}-XXXXXX'\\.\n$`, "u"));
    expect(existsSync(join(on.folder, "gate.ran"))).toBe(false);
    expect(head(on.repo)).toBe(before);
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
    const server = await TurnServer.listen(join(on.runDir, TURN_SOCKET), turnGiver(turns, { cores: null }));
    cleanups.push(() => server.close());
    const held = turns.ask({ folder: on.folder, name: "test", place: "build" });
    const gate = on.run(["gate"]);
    await until(() => (on.told.length > 0 ? true : undefined), "a stage line the gate told", { read: () => on.told });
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
    writeFileSync(join(on.runDir, STAGE_MODELS_FILE), JSON.stringify({ "fix-pass": "sonnet", inspection: "haiku" }));
    // The line carries the model `owed` printed for the stage, which the case reads from what `owed` printed.
    const stage = (kind: string, round: number) => (said: Owed): StageLine => ({ is: "stage", folder: on.repo, pane: 7, kind, round, model: said.model ?? null }) as StageLine;
    const ended: StageLine = { is: "stage-ended", folder: on.repo };
    const lines: StageLine[] = [];
    /** Runs a subcommand, and waits until the daemon has read the line it tells, or none. */
    const step = async (args: string[], line: StageLine | ((said: Owed) => StageLine) | null): Promise<Owed> => {
      const said = await on.said(args);
      if (line !== null) lines.push(typeof line === "function" ? line(said) : line);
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
    await step(["fix-pass", on.answer("fix-pass-1.md", givenFix(read(pass.prompt)).open.map((finding) => closesBlock(finding, `fixed ${fix}`)).join("\n")), "--by", "the session"], ended);
    const second = await step(["owed"], stage("round", 2));
    await step(["round", on.answer("round-2.md", proofs(givenRound(read(second.prompt))))], ended);
    expect(await step(["owed"], ended)).toMatchObject({ step: "gate", round: 2 });
    await step(["gate"], null);
    const inspection = await step(["owed"], stage("inspection", 2));
    const answer = on.answer("inspection-1.md", runSection(givenInspection(read(inspection.prompt))));
    expect(await on.run(["inspect", answer, "--inspected-by", "the session", "--model", "owl-large"])).toMatchObject({ code: 1 });
    await step(["inspect", answer, "--inspected-by", "agent-inspector", "--model", "owl-large"], ended);
    expect(await step(["owed"], ended)).toMatchObject({ step: "cleared" });
    // A refused call told nothing, so the daemon read each line the calls told and no other: a line a refused call told stands before the last ones.
    await until(() => (told.length >= lines.length ? true : undefined), "each line the calls told", { read: () => told });
    expect(told).toEqual(lines);
    // Each stage line names the model `owed` printed for its stage: the workflow's for a round, and the person's default for the fix pass and the inspection.
    expect(told.filter((line) => line.is === "stage").map((line) => (line as Extract<StageLine, { is: "stage" }>).model)).toEqual(["opus", "sonnet", "opus", "haiku"]);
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
    // A wait that measures time on purpose: a stage line an `owed` told for a pane that names no whole number would have come within it.
    await pause(200, "no stage line for a pane with no number");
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

  it("names the signal that ended a broad gate's command and the time limit that stopped it, refuses each with its sentence, and commits no run, a command that takes the stop's signal and exits with 0 among them", async () => {
    const signalled = await commandOn(cleanups, { gate: "kill -KILL $$" });
    await signalled.said(["start"]);
    const round = await signalled.said(["owed"]);
    await signalled.said(["round", signalled.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const before = head(signalled.repo);
    expect(await signalled.run(["gate"])).toEqual({ code: 1, out: "", err: `${stoppedSays("gate", 1, "the signal SIGKILL ended the command")}\n` });
    expect(head(signalled.repo)).toBe(before);

    const limited = await commandOn(cleanups, { gate: `echo "$TMPDIR" > "$HOME/tmp"; mkdir "$TMPDIR/left" 2>/dev/null; trap 'exit 0' TERM; while [ -d "$HOME" ]; do sleep 0.05; done`, gateLimitMs: 300 });
    await limited.said(["start"]);
    const second = await limited.said(["owed"]);
    await limited.said(["round", limited.answer("round-1.md", clean(givenRound(read(second.prompt))))]);
    const held = head(limited.repo);
    // What the stopped shell printed follows the sentence, so the sentence is read from the start.
    const end = await limited.run(["gate"]);
    expect(end.code).toBe(1);
    expect(end.err.startsWith(`${stoppedSays("gate", 1, "the command reached its time limit and was stopped")}\n`)).toBe(true);
    // The run's folder went with what the command left in it (S3 of #604).
    expect(existsSync(dirname(read(join(limited.folder, "tmp")).trim()))).toBe(false);
    expect(head(limited.repo)).toBe(held);
    expect(existsSync(join(limited.repo, DIRECTORY, "trail/gate.md"))).toBe(false);
  });

  it("runs a broad gate that failed while the machine was over its load once more, alone, and commits the pass with the earlier run's sentence, refuses one that failed twice with a sentence that names both runs, and runs one that failed with the machine calm once (scenarios F, G and H)", async () => {
    const load = { now: 9 };
    const answering = async (on: Awaited<ReturnType<typeof commandOn>>): Promise<MachineTurns> => {
      await on.said(["start"]);
      const round = await on.said(["owed"]);
      await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
      const turns = new MachineTurns({ limit: 1, load: () => load.now });
      const server = await TurnServer.listen(join(on.runDir, TURN_SOCKET), turnGiver(turns, { cores: 4 }));
      cleanups.push(() => server.close());
      return turns;
    };
    // The gate runs in this process with no daemon to stop it, so its wait for `go` also ends once the cleanup has removed `$HOME`.
    // Each run's folder is made in a folder of the case's own, so no process another run on the machine left counts among the leftovers of earlier runs.
    const none = earlierLeftWords({ left: [] });
    const once = await commandOn(cleanups, { gate: 'if [ -e "$HOME/gate.failed" ]; then echo "The second run passed over a file." > "$OWLERY_GATE_NOTES"; exit 0; fi; echo "The first run failed." > "$OWLERY_GATE_NOTES"; touch "$HOME/gate.failed"; while [ -d "$HOME" ] && [ ! -e "$HOME/go" ]; do sleep 0.05; done; exit 3', gateFolderParent: outside() });
    const turns = await answering(once);
    const gate = once.run(["gate"]);
    await until(() => (existsSync(join(once.folder, "gate.failed")) ? true : undefined), "the mark of the gate's first, failed run");
    // A command that asks while the first run runs takes the turn after it, and the second run waits for it to end and for nothing else.
    const other = turns.ask({ folder: once.folder, name: "test", place: "build" });
    writeFileSync(join(once.folder, "go"), "");
    await until(() => (once.told.length > 1 ? true : undefined), "the line of the run again and a stage line the gate's second run told", { read: () => once.told });
    expect(once.told).toEqual([gateAgainSays(BROAD_GATE, none), waitingSays(BROAD_GATE_NAME, 0)]);
    expect(turns.queue().map(({ name, state }) => [name, state])).toEqual([
      ["test", "running"],
      [BROAD_GATE_NAME, "waiting"],
    ]);
    (await other.turn)?.end();
    const end = await gate;
    expect(end.code, end.err).toBe(0);
    const record = read(join(once.repo, DIRECTORY, "trail/gate.md"));
    const commit = /run: ([0-9a-f]+) against/u.exec(record)?.[1] ?? "";
    // The second run's note stands between the earlier run's sentence and the run block, and the first run's, which failed, is dropped.
    expect(record).toContain(`${earlierRunSays({ commit, ended: "exit code 3", load: 9, cores: 4, beside: 0, left: none })}\n\nThe second run passed over a file.\n\n\`\`\`aicd\nrun: `);
    expect(record).not.toContain("The first run failed.");

    load.now = 9;
    const twice = await commandOn(cleanups, { gate: "echo the suite is red; exit 3", gateFolderParent: outside() });
    await answering(twice);
    const before = head(twice.repo);
    expect(await twice.run(["gate"])).toEqual({ code: 1, out: "", err: `${stoppedSays("gate", 1, twiceFailedWhy("the command exited with code 3", "the command exited with code 3", none))}\nthe suite is red\n` });
    expect(head(twice.repo)).toBe(before);

    // The machine calm, a load at the cores or under and nothing beside the run: a gate that failed runs once (scenario G).
    load.now = 1;
    const calm = await commandOn(cleanups, { gate: 'touch "$HOME/gate.$$"; echo the suite is red; exit 3' });
    await answering(calm);
    expect(await calm.run(["gate"])).toEqual({ code: 1, out: "", err: `${stoppedSays("gate", 1, "the command exited with code 3")}\nthe suite is red\n` });
    expect(readdirSync(calm.folder).filter((name) => name.startsWith("gate."))).toHaveLength(1);
  });

  it("follows the inspection alone that `OWLERY_ROUTE` names: `owed` prints the gate first, after round 0, and the inspection's prompt names no round record, and the head is then cleared after round 0", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: '{"route":"inspection","destination":"pull-request","answered":"2026-11-29"}' } });
    await on.said(["start"]);
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toContain("| Review | straight to the PR |\n| Destination | open the pull request |\n| Inspection | the inspector |\n| Merge | the person |\n");
    const gate = await on.said(["owed"]);
    expect(gate).toEqual({ step: "gate", round: 0, head: head(on.repo), check: "broad gate" });
    expect(await on.said(["gate"])).toEqual({ recorded: "gate", round: 0, check: "broad gate", commit: gate.head });
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", round: 0, run: 1, commit: gate.head });
    expect(read(inspection.prompt)).toContain("\n- The round records: none, since the work item's route takes no review round\n");
    await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(read(inspection.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(await on.said(["owed"])).toEqual({ step: "cleared", round: 0, commit: gate.head });
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);
  });

  it("runs a work item whose workflow names the skeleton `inspection-alone` in the order it owes: `models` prints its stages alone, `owed` hands the gate and then the inspection and never a round, `round` and `fix-pass` are refused as steps the records do not owe, the verdict's `workflow:` line names the workflow, and the window's reading of that workflow reads the head as cleared; a routing that names the review chain is then refused at `owed` with the skeleton's sentence and nothing written (acceptance rows 2, 4, 7 and 9); a workflow that does not read lapses it too", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: '{"route":"inspection","destination":"pull-request","answered":"2026-11-29"}' } });
    writeAlone(on.repo);
    commitAll(on.repo, "feat: run the workflow alone");
    await on.said(["start"]);
    const models = await on.said<{ stages: { stage: string }[] }>(["models"]);
    expect(models.stages.map(({ stage }) => stage)).toEqual(["frame", "build", "inspection", "judgment"]);
    const before = head(on.repo);
    const refused = async (args: string[], says: string): Promise<void> => {
      expect(await on.run(args), args.join(" ")).toEqual({ code: 1, out: "", err: `${says}\n` });
      expect(head(on.repo), args.join(" ")).toBe(before);
    };
    const gate = await on.said(["owed"]);
    expect(gate).toEqual({ step: "gate", round: 0, head: before, check: "broad gate" });
    await refused(["round", on.answer("round-1.md", "# Review round 1: 1795388700-greet\n")], "The records owe the broad gate, and `round` records a review round. Ask `owed` for the step.");
    await refused(["fix-pass", on.answer("fix-pass-0.md", closesBlock(1, "rejected")), "--by", "the session"], "The records owe the broad gate, and `fix-pass` records a fix pass. Ask `owed` for the step.");
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", round: 0, run: 1, commit: gate.head, agent: "owlery:inspector" });
    await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(read(inspection.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(read(join(on.repo, DIRECTORY, "inspection.md"))).toContain(["Verdict: cleared", "built-by: the session", "inspected-by: agent-inspector", "model: owl-large", `rules: owlery ${VERSION}`, "workflow: alone", "inspector: owl-chain", "```"].join("\n"));
    expect(await on.said(["owed"])).toEqual({ step: "cleared", round: 0, commit: gate.head });
    const item = { worktree: on.repo, branch: BRANCH, baseBranch: "main", baseCommit: on.main };
    expect(await workItemInspection(item, head(on.repo), workflowReader(BUNDLE))).toEqual({ state: "cleared", commit: gate.head, why: null });
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet", "feat: run the workflow alone", "chore: declare the work item's routing", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);

    // The person's route names the review chain: every step but a park is refused, and the window reads the cleared inspection as lapsed with the same sentence.
    const routing = join(on.repo, DIRECTORY, "routing.md");
    writeFileSync(routing, read(routing).replace("| Review | straight to the PR |", "| Review | through the review chain |"));
    const routed = commitAll(on.repo, "chore: route the work through the review chain");
    const says = skeletonRefusesSays("inspection-alone", { directory: DIRECTORY, review: "through the review chain" });
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `The chain stopped: ${says}.\n` });
    expect(head(on.repo)).toBe(routed);
    expect(status(on.repo)).toEqual([]);
    expect(await workItemInspection(item, routed, workflowReader(BUNDLE))).toMatchObject({ state: "lapsed" });
    expect((await workItemInspection(item, routed, workflowReader(BUNDLE)))?.why).toContain(says);
    // The Owl Chain's reading, given no workflow, owes round 1 on the same records.
    expect(await workItemInspection(item, routed)).toMatchObject({ state: "lapsed" });
    // A workflow that does not read lapses the inspection with the choice's sentence.
    writeFileSync(routing, read(routing).replace("| Review | through the review chain |", "| Review | straight to the PR |"));
    write(on.repo, "agentory/config.json", JSON.stringify({ ...(JSON.parse(read(join(on.repo, "agentory/config.json"))) as object), Workflow: "gone" }));
    const gone = commitAll(on.repo, "chore: name a workflow with no file");
    expect((await workItemInspection(item, gone, workflowReader(BUNDLE)))?.why).toContain("The workflow gone that the key `Workflow` of agentory/config.json names has no file");
  });

  it("hands the judgment of a route left to the orchestrator to the orchestrator's subagent: `start` writes the block, `owed` prints the step `route` with its prompt and rules, `route` commits the judged routing, and `owed` then prints the gate; `route` refuses an answer that names none of the four routes and records that owe another step", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: '{"route":"left","destination":"pull-request","answered":"2026-11-29"}' } });
    await on.said(["start"]);
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toContain("\n```aicd\nroute: left to the orchestrator\n```\n");
    const owed = await on.said(["owed"]);
    expect(owed).toMatchObject({ step: "route", built: true, agent: "owlery:orchestrator", model: "opus", from: "workflow" });
    const prompt = read(owed.prompt);
    expect(prompt.split("\n")[0]).toBe(`The judgment of the route of the work item \`${basename(DIRECTORY)}\`, in its worktree \`${on.repo}\`. Every path below is from that worktree's top.`);
    expect(prompt).toContain("\nOwlery read no cost of this repository's earlier work items: the chain runs in a pane.\n");
    expect(prompt).toContain("- `feature.txt`: 1 added, 0 removed\n");
    // The count of `Small change` is read as the head holds the key, whose bound of 1 line the one line meets (S8 in a pane).
    expect(prompt).toContain("\nBy the count of `Small change`, as the pull request check makes it, the commits from `main` to the head are not small: outside the tests and the work item's directory they change `feature.txt`, 1 line in all, where a small change holds one such path or none and fewer lines than the key's bound of 1.\n");
    // The destination is read from the routing's rows at the head.
    expect(prompt).toContain('\nThe person chose "Open the pull request". A route with no inspection ends at the branch whatever the destination');
    expect(read(owed.rules).length).toBeGreaterThan(0);
    const at = head(on.repo);
    const refused = on.answer("route-none.md", "```aicd\nroute: none\ngrounds: The rounds alone.\n```\n");
    expect(await on.run(["route", refused])).toEqual({ code: 1, out: "", err: "The orchestrator's judgment of the route failed: the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, and the answer named `none`.\n" });
    expect(head(on.repo)).toBe(at);
    // A work item made from no issue lists no stage's model to the orchestrator's choice, whatever the person's ranges.
    writeFileSync(join(on.runDir, STAGE_RANGES_FILE), JSON.stringify({ frame: { lowest: "sonnet", highest: "fable" } }));
    const framed = on.answer("route-frame.md", "```aicd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n\n```aicd\nrecommend: frame\nmodel: opus\ngrounds: The frame is short.\n```\n");
    expect(await on.run(["route", framed])).toEqual({ code: 1, out: "", err: "The orchestrator's judgment of the route failed: a `recommend:` block names `frame`, and the orchestrator recommends a model for a stage of build, round, fix-pass, inspection or judgment.\n" });
    expect(head(on.repo)).toBe(at);
    const judged = await on.said<{ recorded: string; route: string; commit: string; says: string }>(["route", on.answer("route.md", "```aicd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n")]);
    expect(judged).toEqual({ recorded: "route", route: "inspection", commit: head(on.repo), says: "The orchestrator judged the route: the inspection alone.", left: [] });
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record the orchestrator's judgment of the work item's route"]);
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toContain(`| Review | straight to the PR |`);
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 0, head: head(on.repo), check: "broad gate" });
    expect(await on.run(["route", refused])).toEqual({ code: 1, out: "", err: "The records owe the broad gate, and `route` records the orchestrator's judgment of the route. Ask `owed` for the step.\n" });
    expect(status(on.repo)).toEqual([]);
  });

  it("hands the judgment of the route of a work item made from an issue from the workflow the head's key `Workflow` names: the orchestrator's stage on the file's model, and a prompt that lists the stages' models in force from the file (acceptance rows 4 and 12 of #347)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const owlChain = JSON.parse(read(join(BUNDLE, "workflows", "owl-chain.json"))) as { stages: Record<string, object> };
    write(on.repo, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, model: "sonnet" }, judgment: { ...owlChain.stages.judgment, model: "haiku" } } }));
    write(on.repo, "agentory/config.json", JSON.stringify({ ...(JSON.parse(read(join(on.repo, "agentory/config.json"))) as object), Workflow: "mine" }));
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(basename(DIRECTORY), BRANCH, TODAY, null, { route: "left", destination: "pull-request", answered: "2026-11-29" }, 7));
    write(on.repo, `${DIRECTORY}/issue.md`, "# Issue #7: start from an issue\n");
    commitAll(on.repo, "chore: run the repository's own workflow, declare the routing of the work item made from issue #7, and record the issue");
    const owed = await on.said(["owed"]);
    expect(owed).toMatchObject({ step: "route", agent: "owlery:orchestrator", model: "haiku", from: "workflow" });
    expect(read(owed.prompt)).toContain("\n- `round`, the proofer's: `sonnet`, the workflow's; it has no range, so the batch asks your choice\n");
  });

  it("hands the judgment of a route left to the orchestrator, under the skeleton `inspection-alone`, a prompt that offers the inspection alone and direct, and `route` refuses an answer that names the whole Owl Chain, with nothing committed (acceptance row 5)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    writeAlone(on.repo);
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(basename(DIRECTORY), BRANCH, TODAY, null, { route: "left", destination: "pull-request", answered: "2026-11-29" }));
    commitAll(on.repo, "chore: declare the routing under the workflow alone");
    const owed = await on.said(["owed"]);
    expect(owed).toMatchObject({ step: "route" });
    expect(read(owed.prompt)).toContain("\nroute: <inspection or direct>\n");
    const before = head(on.repo);
    expect(await on.run(["route", on.answer("route.md", "```aicd\nroute: whole\ngrounds: One file's greeting changes.\n```\n")])).toMatchObject({ code: 1 });
    expect(head(on.repo)).toBe(before);
  });

  it("writes, with the judgment `route` commits for a work item made from an issue, the route question of its batch, as the daemon's chain does, and `owed` then prints the park (scenario 3)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(basename(DIRECTORY), BRANCH, TODAY, null, { route: "left", destination: "pull-request", answered: "2026-11-29" }, 7));
    write(on.repo, `${DIRECTORY}/issue.md`, "# Issue #7: start from an issue\n");
    commitAll(on.repo, "chore: declare the routing of the work item made from issue #7, and record the issue");
    expect(await on.said(["owed"])).toMatchObject({ step: "route" });
    const judged = await on.said<{ says: string }>(["route", on.answer("route.md", "```aicd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n")]);
    // The sentence the daemon's chain rests parked with, since the commit asks the route in the batch.
    expect(judged.says).toBe("The orchestrator judged the route: the inspection alone. The route is asked in the work item's batch, on the question screen.");
    expect(commitsAfterMain(on.repo).at(-1)).toMatchObject({ subject: "chore: record the orchestrator's judgment of the work item's route", paths: [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/routing.md`] });
    const record = git(on.repo, "show", `HEAD:${DIRECTORY}/decisions.md`);
    expect(record).toContain("\nasks: Which route does this work item take?\ngrounds: One file's greeting changes.\nby: orchestrator\nasked: batch\nsets: route\n");
    expect(record).toContain("\ndefault: `Inspection only`\nstate: open\n");
    expect(await on.said(["owed"])).toEqual({ step: "parked" });
    expect(status(on.repo)).toEqual([]);
  });

  it("gives the judgment of the route of a work item made from an issue the stages' models in force from the run folder, the person's ranges among them, and `route` writes its recommendation for a stage with no range into the judged block and its question of a model after the route question, and applies its choice for a stage with a range in the `Models` row with an `applies:` line, by the ranges the prompt listed and not those the run folder holds at the answer, as the daemon's chain does (scenario 15, and scenarios 7 and 14 of #699)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    writeFileSync(join(on.runDir, STAGE_MODELS_FILE), JSON.stringify({ "fix-pass": "sonnet" }));
    writeFileSync(join(on.runDir, STAGE_RANGES_FILE), JSON.stringify({ judgment: { highest: "sonnet" } }));
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(basename(DIRECTORY), BRANCH, TODAY, null, { route: "left", destination: "pull-request", answered: "2026-11-29" }, 7));
    write(on.repo, `${DIRECTORY}/issue.md`, "# Issue #7: start from an issue\n");
    commitAll(on.repo, "chore: declare the routing of the work item made from issue #7, and record the issue");
    const owed = await on.said<{ prompt: string }>(["owed"]);
    const prompt = read(owed.prompt);
    expect(prompt).toContain("\n- `round`, the proofer's: `opus`, the workflow's; it has no range, so the batch asks your choice\n- `fix-pass`, the crafter's: `sonnet`, the person's default; it has no range, so the batch asks your choice\n");
    expect(prompt).toContain("\n- `judgment`, the orchestrator's: `sonnet`, the nearest end of the person's range for the stage, which the default stood outside; its range is Sonnet and below, so your choice is applied\n");
    expect(prompt).toContain("\nOwlery's ledger names the model of no stage this repository ran.\n");
    // The person drops the range while the orchestrator answers: the answer is read by the range its prompt listed.
    writeFileSync(join(on.runDir, STAGE_RANGES_FILE), JSON.stringify({}));
    await on.said(["route", on.answer("route.md", "```aicd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n\n```aicd\nrecommend: inspection\nmodel: haiku\ngrounds: One file's greeting changes, and the record holds no run.\n```\n\n```aicd\nrecommend: judgment\nmodel: haiku\ngrounds: The judgments weigh one file.\n```\n")]);
    const routing = git(on.repo, "show", `HEAD:${DIRECTORY}/routing.md`);
    expect(routing).toContain("\nrecommends: inspection haiku: One file's greeting changes, and the record holds no run.\napplies: judgment haiku: The judgments weigh one file.\n");
    expect(routing).toContain("\n| Models | judgment: haiku |\n");
    const record = git(on.repo, "show", `HEAD:${DIRECTORY}/decisions.md`);
    expect(record).toContain('\nquestion: 2\nasks: Which model does "Inspection" run on?\ngrounds: One file\'s greeting changes, and the record holds no run.\nby: orchestrator\nasked: batch\nsets: model inspection\noption: `Fable`\noption: `Opus`\noption: `Sonnet`\noption: `Haiku` The orchestrator\'s recommendation for this work item.\ndefault: `Haiku`\nstate: open\n');
    expect(record).not.toContain("sets: model judgment");
  });

  it("gives the judgment of the route the record of the models with what the repository's cleared work items took, from the run folder's ledger and its record of the work items that cleared (issue #420)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const repo = realpathSync(on.repo);
    const entry = (round: number) => ({ workItemId: 90, repo, branch: "owlery/earlier", stage: { role: "proofer", stage: "round" }, chain: { kind: "round", round }, startedAt: 1, endedAt: 2, state: "finished", stopped: null, usage: null, account: null, model: "sonnet", head: null, session: null, given: null });
    writeFileSync(join(on.runDir, "ledger.jsonl"), [entry(1), entry(2), entry(3)].map((each) => `${JSON.stringify(each)}\n`).join(""));
    writeFileSync(join(on.runDir, "model-outcomes.jsonl"), `${JSON.stringify({ workItemId: 90, repo, branch: "owlery/earlier", commit: "c1", at: 3, rounds: 3, model: "sonnet" })}\n`);
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(basename(DIRECTORY), BRANCH, TODAY, null, { route: "left", destination: "pull-request", answered: "2026-11-29" }, 7));
    write(on.repo, `${DIRECTORY}/issue.md`, "# Issue #7: start from an issue\n");
    commitAll(on.repo, "chore: declare the routing of the work item made from issue #7, and record the issue");
    const prompt = read((await on.said<{ prompt: string }>(["owed"])).prompt);
    expect(prompt).toContain("\n- `round` on `sonnet`: 3 runs, 0 failed or stopped, no cost reported; 1 work item ran every round on it, 3 rounds on average; 1 work item cleared with every round on it, 3 rounds on average, 0 of them above that mean\n");
  });

  it("commits a judgment of direct on a built branch with the step of the person's look in the same commit, and `owed` then prints `reviewed` with no round; a judgment of the review alone commits its two rows and no record, and `owed` then prints round 1", async () => {
    const LEFT = '{"route":"left","destination":"pull-request","answered":"2026-11-29"}';
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: LEFT } });
    await on.said(["start"]);
    const judged = await on.said(["route", on.answer("route.md", "```aicd\nroute: direct\ngrounds: Done is the person's eye.\nlook: Read the greeting in `feature.txt`.\n```\n")]);
    expect(judged).toEqual({ recorded: "route", route: "direct", commit: head(on.repo), says: "The orchestrator judged the route: direct, and your look decides that the work is done.", left: [] });
    expect(commitsAfterMain(on.repo).at(-1)).toMatchObject({ subject: "chore: record the orchestrator's judgment of the work item's route", paths: [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/routing.md`] });
    expect(routeRows(read(join(on.repo, DIRECTORY, "routing.md")))).toMatchObject({ review: "straight to the PR", inspection: "none", destination: "open the pull request" });
    expect(readDecisionRecord(read(join(on.repo, DIRECTORY, "decisions.md"))).steps).toMatchObject([
      { id: 1, does: "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.", how: "Read the greeting in `feature.txt`.", grounds: "Done is the person's eye.", by: "orchestrator", state: "left" },
    ]);
    expect(await on.said(["owed"])).toEqual({ step: "reviewed", round: 0 });
    expect(status(on.repo)).toEqual([]);

    const review = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: LEFT } });
    await review.said(["start"]);
    await review.said(["route", review.answer("route.md", "```aicd\nroute: review\ngrounds: A reviewer's reading of the greeting decides it.\n```\n")]);
    expect(commitsAfterMain(review.repo).at(-1)).toMatchObject({ subject: "chore: record the orchestrator's judgment of the work item's route", paths: [`${DIRECTORY}/routing.md`] });
    expect(routeRows(read(join(review.repo, DIRECTORY, "routing.md")))).toMatchObject({ review: "through the review chain", inspection: "none" });
    expect(existsSync(join(review.repo, DIRECTORY, "decisions.md"))).toBe(false);
    expect(await review.said(["owed"])).toMatchObject({ step: "round", round: 1 });
  });

  it("records a judgment of the whole Owl Chain made with nothing built as read on nothing built, says to run `owed` again once the work is built, and does not wait for the build: the next `owed` prints round 1, which the pane's skill tells the session to build before", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    git(on.repo, "reset", "--quiet", "--hard", "HEAD~1");
    write(on.repo, `${DIRECTORY}/routing.md`, routingText(basename(DIRECTORY), BRANCH, TODAY, null, { route: "left", destination: "pull-request", answered: "2026-11-29" }));
    commitAll(on.repo, "chore: declare the work item's routing");
    expect(await on.said(["owed"])).toMatchObject({ step: "route", built: false });
    const judged = await on.said<{ says: string }>(["route", on.answer("route.md", "```aicd\nroute: whole\ngrounds: The issue names a change of the protocol.\n```\n")]);
    expect(judged.says).toBe("The orchestrator judged the route: the whole Owl Chain. Once the work is built and committed, run `owed` again.");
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
});
