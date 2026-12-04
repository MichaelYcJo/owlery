// layer: process
// The chain command under the workflow a work item runs
// (`src/daemon/chain-command-stages.ts`, `src/daemon/chain-command-here.ts`):
// each stage handed from the workflow the head's key `Workflow` names, the
// Owl Chain's or the repository's own, a stage that runs a definition of the
// workflow's own folder among them, the inspection and the broad gate
// under the inspector module that workflow names, the models in force, and
// the workflow's and the module's names on the verdict block. Each case calls
// the subcommands in a temporary repository, in the case's own process, and
// reads the commits they made. No case starts an agent or reaches a remote.
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { stoppedSays } from "../src/daemon/chain/says";
import { TEMPLATE_SAYS } from "../src/daemon/adapters/claude-roles";
import { moduleChangedSays } from "../src/daemon/inspector-repository";
import { STAGE_MODELS_FILE } from "../src/daemon/stage-models";
import { workItemInspection } from "../src/daemon/inspection-state";
import { clean, givenRound, givenInspection, proofs, runSection } from "./chain-roles";
import { VERSION, commitAll, head, write } from "./chain-work-item";
import { BRANCH, BUNDLE, bundleCopy, commandOn, commandWorld, moduleOnMain } from "./chain-command-run";
import { DIRECTORY, cleanups, read } from "./chain-command-cases";
import { world } from "./worlds";
import { git } from "./repositories";

/** The repository on `BRANCH` every case starts from, built once, whose broad gate is `true`. */
const greetWork = world(() => commandWorld());
/** The same work item in a world whose records root sets no `Small change`, so a one-line change is small by the key's defaults. */
const smallGreetWork = world(() => commandWorld("true", null));
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("the chain command under the work item's workflow", { timeout: 60_000 }, () => {
  it("hands each stage of a work item that runs the Owl Chain as the bundle's workflow names it, and refuses a stage where the loader refuses the workflow, naming the file and the key, with no prompt written", async () => {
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

  it("hands each stage of the workflow the head's key `Workflow` names from the repository's own file, the bundle's agent of the stage's role on the file's model with the documents of its own folder as the head holds them, and `models` prints the file's models; it refuses `owed` and `models`, with no prompt written, where the key names a workflow whose file the head does not hold and where the head holds the file of `owl-chain`, naming the file (acceptance rows 2, 4, 5, 7, 12 and 13 of #347)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const owlChain = JSON.parse(read(join(BUNDLE, "workflows", "owl-chain.json"))) as { stages: Record<string, object> };
    const mine = { ...owlChain, workflow: "mine", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, documents: ["skills/code-review/SKILL.md", "./guide.md"], model: "sonnet" }, judgment: { ...owlChain.stages.judgment, model: "haiku" } } };
    const keyed = (name: string): void => write(on.repo, "agentory/config.json", JSON.stringify({ ...(JSON.parse(read(join(on.repo, "agentory/config.json"))) as object), Workflow: name }));
    write(on.repo, "agentory/workflows/mine.json", JSON.stringify(mine));
    write(on.repo, "agentory/workflows/mine/guide.md", "# The guide of mine\n");
    keyed("mine");
    commitAll(on.repo, "feat: run the repository's own workflow");
    await on.said(["start"]);
    // An edit no commit holds changes nothing the stage is handed.
    write(on.repo, "agentory/workflows/mine/guide.md", "# An edit no commit holds\n");
    const round = await on.said(["owed"]);
    expect(round).toMatchObject({ step: "round", round: 1, agent: "owlery:proofer", model: "sonnet", from: "workflow" });
    expect(read(round.rules)).toContain("\n- `skills/code-review/SKILL.md`\n- `agentory/workflows/mine/guide.md`, the repository's own, as the work item's commit holds it\n");
    expect(read(round.rules).endsWith("===== agentory/workflows/mine/guide.md =====\n\n# The guide of mine\n")).toBe(true);
    const models = await on.said<{ stages: { stage: string; model: string | null; from: string }[] }>(["models"]);
    expect(models.stages.map(({ stage, model, from }) => `${stage}: ${String(model)} from ${from}`)).toEqual(["frame: opus from workflow", "build: opus from workflow", "round: sonnet from workflow", "fix-pass: opus from workflow", "inspection: opus from workflow", "judgment: haiku from workflow"]);
    git(on.repo, "checkout", "--quiet", "--", "agentory/workflows/mine/guide.md");
    const prompt = round.prompt ?? "";
    writeFileSync(prompt, "stale\n");
    keyed("gone");
    commitAll(on.repo, "chore: name a workflow with no file");
    const noFile = { code: 1, out: "", err: "The workflow gone that the key `Workflow` of agentory/config.json names has no file: the work item's commit holds no agentory/workflows/gone.json.\n" };
    expect(await on.run(["owed"])).toEqual(noFile);
    expect(await on.run(["models"])).toEqual(noFile);
    keyed("mine");
    write(on.repo, "agentory/workflows/owl-chain.json", JSON.stringify(owlChain));
    commitAll(on.repo, "chore: commit a file of the Owl Chain's name");
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: "The work item's commit holds agentory/workflows/owl-chain.json, and the name owl-chain is the Owl Chain's, which Owlery ships, so Owlery starts no stage of the work item while that file stands. Rename the file or remove it, and commit the change.\n" });
    expect(read(prompt)).toBe("stale\n");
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

  it("names in the round's and the inspection's prompt the files of the workflow the head's key `Workflow` names that the branch changed, and writes the workflow's name on the verdict block's `workflow:` line, which the daemon's reader then reads as cleared (acceptance rows 11 and 15 of #347)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const owlChain = JSON.parse(read(join(BUNDLE, "workflows", "owl-chain.json"))) as { stages: Record<string, object> };
    write(on.repo, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, documents: ["./guide.md"], model: "sonnet" } } }));
    write(on.repo, "agentory/workflows/mine/guide.md", "# The guide of mine\n");
    write(on.repo, "agentory/config.json", JSON.stringify({ ...(JSON.parse(read(join(on.repo, "agentory/config.json"))) as object), Workflow: "mine" }));
    commitAll(on.repo, "feat: run the repository's own workflow");
    const changed = "The branch changed these files of the workflow `mine` the work item runs, since the commit it last shared with its base. They name the documents and the models the work item's stages are launched with, and a session of the branch can change them, so read each change as a claim to check:\n- `agentory/workflows/mine.json`\n- `agentory/workflows/mine/guide.md`\n";
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    expect(read(round.prompt)).toContain(`\n${changed}`);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const gate = await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    expect(read(inspection.prompt)).toContain(`\n${changed}`);
    await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(read(inspection.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(read(join(on.repo, DIRECTORY, "inspection.md"))).toContain(["Verdict: cleared", "built-by: the session", "inspected-by: agent-inspector", "model: owl-large", `rules: owlery ${VERSION}`, "workflow: mine", "inspector: owl-chain", "```"].join("\n"));
    expect(await workItemInspection({ worktree: on.repo, branch: BRANCH, baseBranch: "main", baseCommit: on.main }, head(on.repo))).toEqual({ state: "cleared", commit: gate.commit, why: null });
  });

  it("hands the inspection of a work item whose workflow names a repository's own module from the module as the head holds it: the bundle's inspector on the module's model, which `models` prints too, with a rules file that holds the module's documents, then the line that says what its record template stands in place of and the template; an answer in another form than Owlery's is refused as under the Owl Chain, and the verdict block names the module (acceptance rows 2, 3, 9, 10 and 11, H6, H7 of #348)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    moduleOnMain(on);
    await on.said(["start"]);
    const models = await on.said<{ stages: { stage: string; model: string | null; from: string }[] }>(["models"]);
    expect(models.stages.map(({ stage, model, from }) => `${stage}: ${String(model)} from ${from}`)).toContain("inspection: sonnet from workflow");
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const gate = await on.said(["gate"]);
    // An edit no commit holds changes nothing the inspection is handed.
    write(on.repo, "agentory/inspectors/m/guide.md", "# An edit no commit holds\n");
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", run: 1, agent: "owlery:inspector", model: "sonnet", from: "workflow" });
    const rules = read(inspection.rules);
    expect(rules).toContain("\n- `skills/agent-contract/SKILL.md`\n- `skills/verify/SKILL.md`\n- `agentory/inspectors/m/guide.md`, the repository's own, as the work item's commit holds it\n- `agentory/inspectors/m/record.md`, the repository's own, as the work item's commit holds it, the template of your answer\n\n");
    expect(rules.endsWith(`===== agentory/inspectors/m/guide.md =====\n\n# The guide of m\n\n${TEMPLATE_SAYS}\n\n===== agentory/inspectors/m/record.md =====\n\n# The record of m: answer with a heading of your own and the module's name in the block\n`)).toBe(true);
    git(on.repo, "checkout", "--quiet", "--", "agentory/inspectors/m/guide.md");
    // The template asks for another form, and the reader of the answer is Owlery's whatever it asks.
    const given = givenInspection(read(inspection.prompt));
    const inspect = (answer: string) => on.run(["inspect", on.answer("inspection-1.md", answer), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(await inspect("# The inspection under m\n\nVerdict: cleared\n")).toEqual({ code: 1, out: "", err: `${stoppedSays("inspection", 1, "its answer holds no section of the inspection: no line of it reads `## Run 1`")}\n` });
    expect(await inspect(runSection(given).replace("Verdict: cleared", "Verdict: cleared\ninspector: m"))).toEqual({ code: 1, out: "", err: `${stoppedSays("inspection", 1, "its verdict block holds a `inspector:` line, which Owlery writes and an inspector does not")}\n` });
    expect(existsSync(join(on.repo, DIRECTORY, "inspection.md"))).toBe(false);
    expect(await inspect(runSection(given))).toMatchObject({ code: 0 });
    expect(read(join(on.repo, DIRECTORY, "inspection.md"))).toContain(["Verdict: cleared", "built-by: the session", "inspected-by: agent-inspector", "model: owl-large", `rules: owlery ${VERSION}`, "workflow: mine", "inspector: m", "```"].join("\n"));
    expect(await workItemInspection({ worktree: on.repo, branch: BRANCH, baseBranch: "main", baseCommit: on.main }, head(on.repo))).toEqual({ state: "cleared", commit: gate.commit, why: null });
  });

  it("refuses `gate`, `owed` at the inspection and `inspect`, naming each path and writing nothing, where the branch changed the module its workflow names since the commit it last shared with its base, and runs the round; a commit that takes the change back is followed from the next step, and a commit that holds the module file of `owl-chain` refuses every stage (acceptance rows 6, 8 and 12, H4, H5 of #348)", async () => {
    // A one-line change of the guide is small by the key `Small change`'s defaults, so it owes no new round, and the gate's input leaves out the records root, so it owes no new run of the gate: the step owed after it is the one the module's change stops.
    const on = await commandOn(cleanups, { world: smallGreetWork });
    moduleOnMain(on, { "Check inputs": { "Broad gate": [":(exclude)agentory/"] } });
    await on.said(["start"]);
    const guide = (text: string, subject: string): string => {
      write(on.repo, "agentory/inspectors/m/guide.md", text);
      return commitAll(on.repo, subject);
    };
    guide("# The guide of m, as the branch would have it\n", "docs: change m's guide on the branch");
    const changed = `${moduleChangedSays("m", ["agentory/inspectors/m/guide.md"])}\n`;
    const round = await on.said(["owed"]);
    expect(round).toMatchObject({ step: "round", round: 1, agent: "owlery:proofer" });
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    expect(await on.said(["owed"])).toMatchObject({ step: "gate" });
    expect(await on.run(["gate"])).toEqual({ code: 1, out: "", err: changed });
    expect(existsSync(join(on.repo, DIRECTORY, "trail/gate.md"))).toBe(false);
    guide("# The guide of m\n", "docs: take the change of m's guide back");
    expect(await on.said(["owed"])).toMatchObject({ step: "gate" });
    expect(await on.said(["gate"])).toMatchObject({ recorded: "gate" });
    guide("# The guide of m, changed after the gate\n", "docs: change m's guide after the gate");
    const before = readdirSync(join(on.runDir, "chain", "1795388700-greet"));
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: changed });
    expect(readdirSync(join(on.runDir, "chain", "1795388700-greet"))).toEqual(before);
    const answer = runSection({ heading: "## Run 1", target: `${head(on.repo)} against main` });
    expect(await on.run(["inspect", on.answer("inspection-1.md", answer), "--inspected-by", "agent-inspector", "--model", "owl-large"])).toEqual({ code: 1, out: "", err: changed });
    expect(existsSync(join(on.repo, DIRECTORY, "inspection.md"))).toBe(false);
    guide("# The guide of m\n", "docs: take the second change back");
    expect(await on.said(["owed"])).toMatchObject({ step: "inspection", run: 1, model: "sonnet" });
    write(on.repo, "agentory/inspectors/owl-chain.json", "{}\n");
    commitAll(on.repo, "chore: commit a module file of the Owl Chain's name");
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: "The work item's commit holds agentory/inspectors/owl-chain.json, and the name owl-chain is the Owl Chain's, which Owlery ships, so Owlery starts no stage of the work item while that file stands. Rename the file or remove it, and commit the change.\n" });
  });

  it("writes no verdict, with the sentence of the choice's refusal, where the routing of the inspected commit names a workflow by no name, as a commit of the work item's records after `owed` handed the inspection can make it (acceptance row 5 of #347, H6)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    const routingFile = join(on.repo, DIRECTORY, "routing.md");
    write(on.repo, `${DIRECTORY}/routing.md`, read(routingFile).replace("| Branch |", "| Workflow | Mine |\n| Branch |"));
    const renamed = commitAll(on.repo, "docs: name the work item's workflow");
    const answer = runSection({ ...givenInspection(read(inspection.prompt)), target: `${renamed} against main` });
    const why = `its verdict names the workflow the inspected commit chooses, and the row \`Workflow\` of ${DIRECTORY}/routing.md does not read: \`Mine\` is no workflow's name. It holds one workflow's name, lower-case letters and digits in parts joined by single hyphens, as \`owl-chain\` or the name of a file of agentory/workflows/`;
    expect(await on.run(["inspect", on.answer("inspection-1.md", answer), "--inspected-by", "agent-inspector", "--model", "owl-large"])).toEqual({ code: 1, out: "", err: `${stoppedSays("inspection", 1, why)}\n` });
    expect([head(on.repo), existsSync(join(on.repo, DIRECTORY, "inspection.md"))]).toEqual([renamed, false]);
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
});
