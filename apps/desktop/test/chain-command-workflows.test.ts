// layer: process
// The chain command under the workflow a work item runs
// (`src/daemon/chain-command-stages.ts`, `src/daemon/chain-command-here.ts`):
// each stage handed from the workflow the head's key `Workflow` names, the
// Owl Chain's or the repository's own, the inspection and the broad gate
// under the inspector module that workflow names, the models in force, and
// the workflow's and the module's names on the verdict block, and the
// refusal of a step where the list of accepted inspectors on the base leaves
// that module out or does not read. Each case calls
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
import { ACCEPTED_KEY, refusalSays } from "../src/daemon/accepted-inspectors";
import { clean, givenRound, givenInspection, proofs, runSection } from "./chain-roles";
import { VERSION, commitAll, head, write } from "./chain-work-item";
import { BRANCH, BUNDLE, MODULE_M, bundleCopy, commandOn, commandWorld, moduleOnMain } from "./chain-command-run";
import { DIRECTORY, cleanups, read } from "./chain-command-cases";
import { sharedWorld } from "./worlds";
import { git } from "./repositories";

/** The repository on `BRANCH` every case starts from, built once for a run and shared by its files (`worlds.ts#sharedWorld`), whose broad gate is `true`. */
const greetWork = sharedWorld("chain-command-run.ts", commandWorld);
/** The same work item in a world whose records root sets no `Small change`, so a one-line change is small by the key's defaults. */
const smallGreetWork = sharedWorld("chain-command-run.ts", commandWorld, "true", null);
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("the chain command under the work item's workflow", () => {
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
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `The workflow file ${file} is refused at \`skeleton\`: it names "rounds-alone", and the skeletons of this version are rounds-then-inspection and inspection-alone.\n` });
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

  it("runs each check of the module the work item's workflow names, one at each call of `gate`, in the module's order, and hands the inspection once both hold: `owed` names the check, a check whose command config.json does not name is refused before any command starts, naming the check and the key, a failed check commits nothing and is refused with what it printed, a passed one commits a block that names it, and the broad gate's block names none; the inspection's prompt names the check and the commit of its run (acceptance rows 1, 3, 4 and 8 of #768)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const lint = { name: "lint", command: { config: "lint" } };
    moduleOnMain(on, {}, { ...MODULE_M, checks: [lint, ...MODULE_M.checks] });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const settled = head(on.repo);
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 1, head: settled, check: "lint" });
    expect(await on.run(["gate"])).toEqual({ code: 1, out: "", err: `The check lint did not run: the worktree's config.json names no command under "lint" of "Heavy commands", which the check lint of the inspector module runs.\n` });
    // A merge of the base that names the command owes no round, and the check is owed at the merge.
    git(on.repo, "checkout", "--quiet", "main");
    write(on.repo, "agentory/config.json", JSON.stringify({ ...(JSON.parse(read(join(on.repo, "agentory/config.json"))) as object), "Heavy commands": { lint: 'test -n "$LINT_PASSES" || { echo lint is red; exit 3; }' } }));
    commitAll(on.repo, "chore: name lint's command");
    git(on.repo, "checkout", "--quiet", BRANCH);
    git(on.repo, "merge", "--quiet", "--no-edit", "main");
    const merged = head(on.repo);
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 1, head: merged, check: "lint" });
    expect(await on.run(["gate"])).toEqual({ code: 1, out: "", err: "The check lint failed: the command exited with code 3.\nlint is red\n" });
    expect(head(on.repo)).toBe(merged);
    expect(await on.said(["gate"], { LINT_PASSES: "1" })).toEqual({ recorded: "gate", round: 1, check: "lint", commit: merged });
    const gateFile = join(on.repo, DIRECTORY, "trail/gate.md");
    expect(read(gateFile)).toMatch(new RegExp(`\n\`\`\`iadd\nrun: ${merged} against [0-9a-f]{40}\ncheck: lint\n\`\`\`\n$`, "u"));
    const linted = head(on.repo);
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 1, head: linted, check: "broad gate" });
    expect(await on.said(["gate"])).toEqual({ recorded: "gate", round: 1, check: "broad gate", commit: linted });
    expect(read(gateFile)).toMatch(new RegExp(`\n\`\`\`iadd\nrun: ${linted} against [0-9a-f]{40}\n\`\`\`\n$`, "u"));
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", run: 1, commit: linted });
    expect(read(inspection.prompt)).toContain(`\n- The check \`lint\` of the work item's inspector module, whose runs are the blocks of the gate's record with the line \`check: lint\`: its newest run passed on \`${merged}\`, a commit before your target, and no path of its input differs between that commit and your target\n`);
    expect(read(inspection.prompt)).not.toContain("values of `agentory/config.json`");
    expect(await on.run(["inspect", on.answer("inspection-1.md", runSection(givenInspection(read(inspection.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"])).toMatchObject({ code: 0 });
    expect(await workItemInspection({ worktree: on.repo, branch: BRANCH, baseBranch: "main", baseCommit: on.main }, head(on.repo))).toEqual({ state: "cleared", commit: linted, why: null });
  });

  it("tells, in the inspection's prompt, a check the module orders after the broad gate from one it orders before: the check's run is on a commit after the target, which the closing records alone follow it by, and the prompt says so and does not call that commit one before the target (#768 review round 1)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    moduleOnMain(on, { "Heavy commands": { lint: "true" } }, { ...MODULE_M, checks: [...MODULE_M.checks, { name: "lint", command: { config: "lint" } }] });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const settled = head(on.repo);
    expect(await on.said(["owed"])).toMatchObject({ step: "gate", check: "broad gate" });
    await on.said(["gate"]);
    const gated = head(on.repo);
    expect(await on.said(["owed"])).toMatchObject({ step: "gate", check: "lint", head: gated });
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", commit: settled });
    const line = read(inspection.prompt).split("\n").find((said) => said.startsWith("- The check `lint`"));
    expect(line).toBe(`- The check \`lint\` of the work item's inspector module, whose runs are the blocks of the gate's record with the line \`check: lint\`: its newest run passed on \`${gated}\`, a commit after your target that differs from it in the work item's closing records alone`);
    expect(gated).not.toBe(settled);
  });

  it("refuses the check owed where another check's command is missing, and names in the inspection's prompt the command the branch gave it, and no commit of a check's run where the check ran on the commit the inspection is owed on: under the inspection alone, a change of `lint`'s input alone owes `lint` alone (acceptance row 4, H5 of #768)", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: '{"route":"inspection","destination":"pull-request","answered":"2026-12-04"}' } });
    // `lint` reads `src/` alone and the broad gate every path outside it.
    moduleOnMain(on, { "Heavy commands": { lint: "true" }, "Check inputs": { "Broad gate": [":(exclude)src/"], lint: ["src/"] } }, { ...MODULE_M, checks: [{ name: "lint", command: { config: "lint" } }, ...MODULE_M.checks] });
    await on.said(["start"]);
    const config = JSON.parse(read(join(on.repo, "agentory/config.json"))) as Record<string, unknown>;
    const broadGate = (command: string): string => {
      write(on.repo, "agentory/config.json", JSON.stringify({ ...config, "Broad gate": command }));
      return commitAll(on.repo, "chore: change the broad gate's command");
    };
    broadGate(" ");
    expect(await on.run(["gate"])).toEqual({ code: 1, out: "", err: `The check lint did not run: the worktree's config.json names no command under "Broad gate".\n` });
    const started = broadGate("echo the broad gate ran");
    // With no daemon to ask, the check runs at once, and the sentence names the entry its turn is asked under.
    expect(await on.said(["gate"])).toMatchObject({ check: "lint", commit: started });
    expect(on.told.at(-1)).toBe("No daemon of Owlery answered, so lint runs now without waiting its turn on the machine.");
    expect(await on.said(["gate"])).toMatchObject({ check: "broad gate" });
    const line = "\n- The check `lint` of the work item's inspector module, whose runs are the blocks of the gate's record with the line `check: lint`";
    const first = read((await on.said(["owed"])).prompt);
    expect(first).toContain(`${line}: its newest run passed on \`${started}\`, a commit before your target,`);
    expect(first).toContain(`\n- The check \`broad gate\`, \`Broad gate\`: \`${JSON.stringify(config["Broad gate"])}\` at that commit, \`"echo the broad gate ran"\` at your target\n`);
    write(on.repo, "src/a.ts", "export const a = 1;\n");
    const changed = commitAll(on.repo, "feat: a");
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 0, head: changed, check: "lint" });
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", commit: changed });
    expect(read(inspection.prompt)).toContain(`${line}\n`);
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

  it("refuses `owed` at a stage it hands and at `cleared`, `gate`, `inspect` and `body`, writing nothing, where the list of accepted inspectors on the base leaves out the module the work item's workflow names, naming the file, the key, the module and the base; a commit of the branch that adds the module does not lift it, and a commit of the base that adds it does, from the next step (acceptance rows 2, 3, 7 and 10 of #352, H2 and H5)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    moduleOnMain(on, { [ACCEPTED_KEY]: ["owl-chain"] });
    /** Writes the list into `config.json` on the branch the repository stands on, and gives the commit. */
    const listed = (names: string[], subject: string): string => {
      write(on.repo, "agentory/config.json", JSON.stringify({ ...(JSON.parse(read(join(on.repo, "agentory/config.json"))) as object), [ACCEPTED_KEY]: names }));
      return commitAll(on.repo, subject);
    };
    const onMain = (names: string[]): string => {
      git(on.repo, "checkout", "--quiet", "main");
      const commit = listed(names, "chore: the list of accepted inspectors on the base");
      git(on.repo, "checkout", "--quiet", BRANCH);
      return commit;
    };
    const refused = (names: string[]) => ({ code: 1, out: "", err: `${String(refusalSays({ is: "listed", names }, "m", `main at ${git(on.repo, "rev-parse", "--short=7", "main").trim()}`))}\n` });
    await on.said(["start"]);
    const stages = join(on.runDir, "chain", "1795388700-greet");
    expect(await on.run(["owed"])).toEqual(refused(["owl-chain"]));
    expect(existsSync(stages) ? readdirSync(stages) : []).toEqual([]);
    listed(["owl-chain", "m"], "chore: accept m on the branch");
    expect(await on.run(["owed"])).toEqual(refused(["owl-chain"]));
    onMain(["owl-chain", "m"]);
    const round = await on.said(["owed"]);
    expect(round).toMatchObject({ step: "round", round: 1, agent: "owlery:proofer" });
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    onMain(["owl-chain"]);
    expect(await on.run(["gate"])).toEqual(refused(["owl-chain"]));
    expect(existsSync(join(on.repo, DIRECTORY, "trail/gate.md"))).toBe(false);
    onMain(["m"]);
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    onMain([]);
    expect(await on.run(["owed"])).toEqual(refused([]));
    const answer = on.answer("inspection-1.md", runSection(givenInspection(read(inspection.prompt))));
    expect(await on.run(["inspect", answer, "--inspected-by", "agent-inspector", "--model", "owl-large"])).toEqual(refused([]));
    expect(existsSync(join(on.repo, DIRECTORY, "inspection.md"))).toBe(false);
    // The opening of the pull request is a step after the inspection: once the base leaves the module out, `owed` refuses at `cleared` and `body` writes no body.
    onMain(["m"]);
    await on.said(["inspect", answer, "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared" });
    onMain(["owl-chain"]);
    expect(await on.run(["owed"])).toEqual(refused(["owl-chain"]));
    expect(await on.run(["body"])).toEqual(refused(["owl-chain"]));
    expect(existsSync(join(stages, "pull-request-body.md"))).toBe(false);
  });

  it("refuses `owed` at the judgment of the route of a work item that runs the Owl Chain where the base's list names another module alone, and of every work item where the base's list does not read, naming why; and hands the judgment where the base holds no list (acceptance rows 1, 4 and 6 of #352, H5)", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: '{"route":"left","destination":"pull-request","answered":"2026-11-29"}' } });
    const onMain = (text: string): string => {
      git(on.repo, "checkout", "--quiet", "main");
      write(on.repo, "agentory/config.json", text);
      commitAll(on.repo, "chore: the list of accepted inspectors on the base");
      git(on.repo, "checkout", "--quiet", BRANCH);
      return `main at ${git(on.repo, "rev-parse", "--short=7", "main").trim()}`;
    };
    const config = JSON.parse(read(join(on.repo, "agentory/config.json"))) as object;
    await on.said(["start"]);
    expect(await on.said(["owed"])).toMatchObject({ step: "route", agent: "owlery:orchestrator" });
    let at = onMain(JSON.stringify({ ...config, [ACCEPTED_KEY]: ["m"] }));
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `${String(refusalSays({ is: "listed", names: ["m"] }, "owl-chain", at))}\n` });
    at = onMain(JSON.stringify({ ...config, [ACCEPTED_KEY]: ["m", 1] }));
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `The list of accepted inspectors does not read as ${at} holds it: \`Accepted inspectors\` of \`agentory/config.json\` holds a JSON number among its members, and each member is a module's name. Owlery starts no stage of this repository's work items until the list on the base reads.\n` });
    onMain(JSON.stringify(config));
    expect(await on.said(["owed"])).toMatchObject({ step: "route", agent: "owlery:orchestrator" });
    // A choice of a workflow that does not read is refused with the choice's own sentence where a list reads, as where none stands.
    onMain(JSON.stringify({ ...config, [ACCEPTED_KEY]: ["owl-chain"] }));
    write(on.repo, `${DIRECTORY}/routing.md`, read(join(on.repo, DIRECTORY, "routing.md")).replace("| Branch |", "| Workflow | Mine |\n| Branch |"));
    commitAll(on.repo, "docs: name the work item's workflow by no workflow's name");
    const listed = await on.run(["owed"]);
    onMain(JSON.stringify(config));
    expect(listed).toEqual(await on.run(["owed"]));
    expect([listed.code, listed.err]).toEqual([1, expect.stringContaining("`Mine` is no workflow's name") as unknown]);
  });

  it("refuses `gate`, `owed` at the inspection and `inspect` with the workflow's own sentence, writing nothing, where the head's workflow does not read, and refuses all three beside no role bundle: the steps that run under an inspector module read the workflow once, before the module is looked at", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const keyed = (name: string): void => write(on.repo, "agentory/config.json", JSON.stringify({ ...(JSON.parse(read(join(on.repo, "agentory/config.json"))) as object), Workflow: name }));
    keyed("gone");
    commitAll(on.repo, "chore: name a workflow with no file");
    const noFile = { code: 1, out: "", err: "The workflow gone that the key `Workflow` of agentory/config.json names has no file: the work item's commit holds no agentory/workflows/gone.json.\n" };
    expect(await on.run(["gate"])).toEqual(noFile);
    expect(existsSync(join(on.repo, DIRECTORY, "trail/gate.md"))).toBe(false);
    // The commit that names it is dropped, so the round it would owe is not.
    git(on.repo, "reset", "--quiet", "--hard", "HEAD~1");
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    const given = givenInspection(read(inspection.prompt));
    keyed("gone");
    const named = commitAll(on.repo, "chore: name a workflow with no file after the gate");
    expect(await on.run(["owed"])).toEqual(noFile);
    const inspect = (): Promise<{ code: number; out: string; err: string }> => on.run(["inspect", on.answer("inspection-1.md", runSection({ ...given, target: `${named} against main` })), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(await inspect()).toEqual(noFile);
    expect(existsSync(join(on.repo, DIRECTORY, "inspection.md"))).toBe(false);
    const noBundle = { code: 1, out: "", err: "The chain command stands beside no role bundle, so it has no rules to hand the role.\n" };
    for (const args of [["gate"], ["owed"], ["inspect", on.answer("inspection-2.md", "x\n"), "--inspected-by", "agent-inspector", "--model", "owl-large"]]) expect(await on.run(args, {}, "", on.repo, null)).toEqual(noBundle);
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
    // The step is read under the skeleton of the workflow the head chooses, so the choice's refusal comes before the step is read, as at `owed`.
    const says = `The row \`Workflow\` of ${DIRECTORY}/routing.md does not read: \`Mine\` is no workflow's name. It holds one workflow's name, lower-case letters and digits in parts joined by single hyphens, as \`owl-chain\` or the name of a file of agentory/workflows/.`;
    expect(await on.run(["inspect", on.answer("inspection-1.md", answer), "--inspected-by", "agent-inspector", "--model", "owl-large"])).toEqual({ code: 1, out: "", err: `${says}\n` });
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
