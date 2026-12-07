// layer: pty
// A work item's chain under a repository's own workflow, as the daemon runs
// it from `Daemon#startChain` (`src/daemon/daemon-chain-stage.ts#ChainStageSubject.launchReads`
// and `src/daemon/workflow-choice.ts`): each stage launched from the
// workflow the routing's row or the config's key names, read at the
// worktree's head, the stage that stops where the choice or the file does
// not read, two work items under different workflows, a change between two
// stages and a chain the daemon's end cut; the same under a workflow of
// the skeleton `inspection-alone`, whose order runs no review round and
// refuses a routing that names one; and the inspection and the broad
// gate under the inspector module the workflow names, a repository's own
// among them (`src/daemon/daemon-chain-stage.ts#ChainStageSubject.inspectorUnchanged`);
// and each step stopped where the list of accepted inspectors on the base
// leaves that module out or does not read
// (`src/daemon/daemon-chain-stage.ts#ChainStageSubject.inspectorAccepted`).
// Every session runs on the fake adapter, on a temporary repository, the
// gate's command is a stand-in, and no case starts an agent.
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type FakeAdapter, fakeAdapter } from "../src/daemon/adapters/fake";
import { type RouteAnswer, routingText } from "../src/daemon/chain/routing";
import { routeRows } from "../src/daemon/routing-declaration";
import { moduleChangedSays } from "../src/daemon/inspector-repository";
import { ACCEPTED_KEY, refusalSays } from "../src/daemon/accepted-inspectors";
import { reviewedSays } from "../src/daemon/chain/says";
import { loadWorkflow, stageFor } from "../src/daemon/workflow";
import type { Chain } from "../src/shared/protocol-chain";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import type { RoleStage } from "../src/shared/protocol-roles";
import { SKELETON_NAMES, SKELETONS, type SkeletonName } from "../src/shared/protocol-skeletons";
import { builds, clean, crafterRouting, fixes, framedForBuild, givenInspection, judges, noted, planOf, roles, runSection } from "./chain-roles";
import { MODULE_M, writeAlone } from "./chain-command-run";
import { skeletonRefusesSays } from "../src/daemon/chain/skeletons";
import { chainStoppedSays } from "../src/daemon/chain/says";
import { client, stageWorld, standing, standingWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, write } from "./chain-work-item";
import { BUNDLE } from "./daemon-role-sessions-cases";
import { removeFolder } from "./remove-folder";
import { branchOf, git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

const PROOFER: RoleStage = { role: "proofer", stage: "round" };
const INSPECTOR: RoleStage = { role: "inspector", stage: "inspection" };
const GUIDE = "agentory/workflows/mine/guide.md";
const WHOLE: RouteAnswer = { route: "whole", destination: "stop", answered: TODAY };
const REVIEW: RouteAnswer = { route: "review", destination: "stop", answered: TODAY };
const INSPECTION: RouteAnswer = { route: "inspection", destination: "stop", answered: TODAY };

/** What a round's and an inspection's prompt say of a branch that added the file of the workflow `mine` and its guide. */
const CHANGED_MINE = `The branch changed these files of the workflow \`mine\` the work item runs, since the commit it last shared with its base. They name the documents and the models the work item's stages are launched with, and a session of the branch can change them, so read each change as a claim to check:\n- \`agentory/workflows/mine.json\`\n- \`${GUIDE}\`\n`;

/** The Owl Chain's workflow file of the bundle, which each case's workflow copies. */
const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as Record<string, unknown> & { stages: Record<string, Record<string, unknown>> };

/** Writes into a worktree the workflow `mine`, the Owl Chain's with the round naming the code review skill and the guide of its folder on `model`, and that guide. */
function writeMine(worktree: string, model = "sonnet", guide = "# The guide of mine\n", ownAgent = false): void {
  write(worktree, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, ...(ownAgent ? { agent: "./agents/reviewer.md" } : {}), documents: ["skills/code-review/SKILL.md", "./guide.md"], model } } }));
  write(worktree, GUIDE, guide);
}

/** The definition of the workflow `mine`'s round that `writeMine` names with `ownAgent`, by its path from the repository's top. */
const REVIEWER = "agentory/workflows/mine/agents/reviewer.md";

/** A definition of a person's own for the round, whose body is `body`. */
const definitionOf = (body: string): string => `---\nname: proofer\ndescription: The reviewer of mine\n---\n${body}`;

/** The routing of a world's work item under `answer`, with a row `Workflow` that names `name` where one is given. */
function routing(item: { branch: string | null }, answer: RouteAnswer, name?: string): string {
  const text = routingText(NAME, branchOf(item), TODAY, null, answer);
  return name === undefined ? text : text.replace("| Branch |", `| Workflow | ${name} |\n| Branch |`);
}

/** Writes the worktree's `agentory/config.json` with the key `Workflow` naming `name`, beside the keys it holds, or without that key for null. */
function keyed(worktree: string, name: string | null): void {
  const file = join(worktree, "agentory", "config.json");
  const { Workflow: _was, ...kept } = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  writeFileSync(file, `${JSON.stringify(name === null ? kept : { ...kept, Workflow: name }, null, 2)}\n`);
}

/** What each start of the adapter was launched from: its pair, its model, its stage's documents and the text of each of its own. */
const launched = (adapter: FakeAdapter) => adapter.starts.map(({ role, model, stage }) => ({ role, model, documents: stage?.documents, own: stage?.own === undefined ? null : Object.fromEntries(stage.own) }));

/** The Owl Chain's stage of the pair as a launch reads it. */
const owlStage = (pair: RoleStage) => stageFor(loadWorkflow(BUNDLE), pair);

// Each chain is some tens of git commands and one or more sessions, beside the rest of the suite.
describe("a work item's chain under a repository's own workflow", { timeout: 60_000 }, () => {
  it("launches each stage of the workflow the routing's row names from its file, with its documents, the document of its own folder as the head commit holds it, and its model as the workflow's rung, names them in the stage's ledger entry, launches the inspection from the Owl Chain's module, names in the round's and the inspection's prompt the workflow's files the branch changed, and writes the workflow's name on the verdict block's `workflow:` line (acceptance rows 1, 4, 11 and 15 of #347)", async () => {
    const adapter = roles({ proofer: clean }) as FakeAdapter;
    const { c, runDir, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
    const a = workItems[0]!;
    writeMine(a.worktree);
    // The key names another workflow, and the row wins.
    keyed(a.worktree, "other");
    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, WHOLE, "mine"));
    commitAll(a.worktree, "chore: run the work item under the workflow mine");

    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(launched(adapter)).toEqual([
      { role: PROOFER, model: "sonnet", documents: ["skills/code-review/SKILL.md", GUIDE], own: { [GUIDE]: "# The guide of mine\n" } },
      { role: INSPECTOR, model: owlStage(INSPECTOR).model, documents: [...owlStage(INSPECTOR).documents], own: null },
    ]);
    const entries = readFileSync(join(runDir, "ledger.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as LedgerEntry);
    expect(entries.filter(({ stage }) => stage?.role !== null).map(({ stage, model, given }) => ({ stage, model, given }))).toEqual([
      { stage: PROOFER, model: "sonnet", given: { agent: "agents/proofer.md", documents: ["skills/code-review/SKILL.md", GUIDE] } },
      { stage: INSPECTOR, model: owlStage(INSPECTOR).model, given: { agent: owlStage(INSPECTOR).agent, documents: [...owlStage(INSPECTOR).documents] } },
    ]);
    // The branch's own commit added the workflow's file and its document, which each prompt that reads the branch names.
    for (const { prompt } of adapter.starts) expect(prompt).toContain(`\n${CHANGED_MINE}`);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/inspection.md`)).toMatch(/\nrules: owlery \S+\nworkflow: mine\ninspector: owl-chain\n```\n/u);
  });

  it("stops before a stage, with no session started and the refusal's sentence, where the row does not read, where the key names a workflow whose file the head commit does not hold, where that file does not hold to the form, and where the commit holds the file of the name `owl-chain`, which also refuses a role session the view starts (acceptance rows 5 and 7 of #347)", async () => {
    const adapter = roles({ proofer: clean }) as FakeAdapter;
    const { c, d, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
    const a = workItems[0]!;
    const stopsWith = async (says: string): Promise<void> => {
      expect(await c.startChain(a.id)).toBe("done");
      expect((await c.chain(a.id, "stopped")).says).toBe(says);
      expect(adapter.starts).toEqual([]);
    };
    const nameSays = "It holds one workflow's name, lower-case letters and digits in parts joined by single hyphens, as `owl-chain` or the name of a file of agentory/workflows/.";
    writeMine(a.worktree);
    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, REVIEW, "Mine"));
    commitAll(a.worktree, "chore: name a workflow by no name");
    await stopsWith(`The row \`Workflow\` of ${DIRECTORY}/routing.md does not read: \`Mine\` is no workflow's name. ${nameSays}`);

    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, REVIEW));
    keyed(a.worktree, "gone");
    commitAll(a.worktree, "chore: name a workflow with no file");
    await stopsWith("The workflow gone that the key `Workflow` of agentory/config.json names has no file: the work item's commit holds no agentory/workflows/gone.json.");

    keyed(a.worktree, "mine");
    write(a.worktree, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", skeleton: "rounds-alone" }));
    commitAll(a.worktree, "chore: name a workflow the loader refuses");
    await stopsWith('The workflow file agentory/workflows/mine.json is refused at `skeleton`: it names "rounds-alone", and the skeletons of this version are rounds-then-inspection and inspection-alone.');

    writeMine(a.worktree);
    write(a.worktree, "agentory/workflows/owl-chain.json", JSON.stringify(owlChain));
    commitAll(a.worktree, "chore: hold a file of the name owl-chain");
    const held = "The work item's commit holds agentory/workflows/owl-chain.json, and the name owl-chain is the Owl Chain's, which Owlery ships, so Owlery starts no stage of the work item while that file stands. Rename the file or remove it, and commit the change.";
    await stopsWith(held);
    await expect(d.startRoleSession(a.id, "Which workflow?", PROOFER)).rejects.toThrow(held);
    expect(adapter.starts).toEqual([]);
  });

  it("starts while a registered repository's commits hold a workflow file the loader refuses, and runs at once two work items of that repository that name another workflow and none, each stage from its own, the round's prompt naming the changed files of the work item's own workflow and none of the Owl Chain's (acceptance rows 8 and 15 of #347)", async () => {
    const built = await standingWorld(["First", "Second"]);
    cleanups.push(() => removeFolder(built.base));
    const [first, second] = built.workItems as [(typeof built.workItems)[number], (typeof built.workItems)[number]];
    for (const [item, name] of [[first, "mine"], [second, undefined]] as const) {
      writeMine(item.worktree);
      write(item.worktree, "agentory/workflows/broken.json", "{ not json");
      write(item.worktree, `${DIRECTORY}/routing.md`, routing(item, REVIEW, name));
      commitAll(item.worktree, "chore: hold a refused workflow beside the one the work item runs");
    }
    const adapter = roles({ proofer: clean }) as FakeAdapter;
    const { c, workItems } = await standing(cleanups, ["First", "Second"], { world: { copy: () => Promise.resolve(built) }, roleAdapter: adapter, bundleDir: BUNDLE });
    const [a, b] = workItems as [(typeof workItems)[number], (typeof workItems)[number]];
    expect(await Promise.all([c.startChain(a.id), c.startChain(b.id)])).toEqual(["done", "done"]);
    await c.chain(a.id, "rested");
    await c.chain(b.id, "rested");
    const of = (worktree: string) => adapter.starts.filter(({ cwd }) => cwd === worktree).map(({ model, stage }) => ({ model, documents: stage?.documents }));
    expect([of(a.worktree), of(b.worktree)]).toEqual([[{ model: "sonnet", documents: ["skills/code-review/SKILL.md", GUIDE] }], [{ model: owlStage(PROOFER).model, documents: [...owlStage(PROOFER).documents] }]]);
    // The work item that runs the Owl Chain is told of no workflow's files, though its branch changed those of `mine` (acceptance row 15 of #347).
    expect(Object.fromEntries(adapter.starts.map(({ cwd, prompt }) => [cwd, prompt.includes(CHANGED_MINE)]))).toEqual({ [a.worktree]: true, [b.worktree]: false });
  });

  it("follows a commit between two stages that changes the workflow's file and its document, from the next stage launched, while the stage launched before it keeps what it was launched with (acceptance row 9 of #347)", async () => {
    // The fix pass commits a change of the workflow before its fix.
    const crafter = (cwd: string, prompt: string): string => {
      writeMine(cwd, "haiku", "# The guide, changed\n");
      commitAll(cwd, "chore: change the workflow mine");
      return fixes(cwd, prompt);
    };
    const adapter = roles({ crafter }) as FakeAdapter;
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
    const a = workItems[0]!;
    writeMine(a.worktree);
    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, REVIEW, "mine"));
    commitAll(a.worktree, "chore: run the work item under the workflow mine");

    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(launched(adapter).filter(({ role }) => role?.role === "proofer")).toEqual([
      { role: PROOFER, model: "sonnet", documents: ["skills/code-review/SKILL.md", GUIDE], own: { [GUIDE]: "# The guide of mine\n" } },
      { role: PROOFER, model: "haiku", documents: ["skills/code-review/SKILL.md", GUIDE], own: { [GUIDE]: "# The guide, changed\n" } },
    ]);
  });

  it("launches a stage whose agent is a definition of the workflow's own folder with the definition's body and its path from the repository's top, the inspection's launch read unchanged, names the path in the stage's ledger entry, and follows a commit that changes the definition from the next stage launched, the round's prompt naming its file (acceptance rows 3, 7 and 9 of #756)", async () => {
    // The fix pass commits a change of the definition before its fix.
    const crafter = (cwd: string, prompt: string): string => {
      write(cwd, REVIEWER, definitionOf("The reviewer, changed.\n"));
      commitAll(cwd, "chore: change the definition of the round");
      return fixes(cwd, prompt);
    };
    const adapter = roles({ crafter }) as FakeAdapter;
    const { c, runDir, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
    const a = workItems[0]!;
    writeMine(a.worktree, "sonnet", "# The guide of mine\n", true);
    write(a.worktree, REVIEWER, definitionOf("The reviewer.\n"));
    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, WHOLE, "mine"));
    commitAll(a.worktree, "chore: run the work item under the workflow mine, whose round runs a definition of its own");

    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const proofers = adapter.starts.filter(({ role }) => role?.role === "proofer");
    expect(proofers.map(({ model, stage }) => ({ model, agent: stage?.agent, agentName: stage?.agentName, definition: stage?.definition }))).toEqual([
      { model: "sonnet", agent: REVIEWER, agentName: "proofer", definition: "The reviewer.\n" },
      { model: "sonnet", agent: REVIEWER, agentName: "proofer", definition: "The reviewer, changed.\n" },
    ]);
    // The inspection stage names the bundle's definition still, with no body of a person's.
    const inspection = adapter.starts.find(({ role }) => role?.role === "inspector");
    expect(inspection?.stage?.agent).toBe(owlStage(INSPECTOR).agent);
    expect(inspection?.stage?.definition).toBeUndefined();
    const entries = readFileSync(join(runDir, "ledger.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as LedgerEntry);
    expect(entries.filter(({ stage }) => stage?.role === "proofer").map(({ given }) => given?.agent)).toEqual([REVIEWER, REVIEWER]);
    expect(entries.filter(({ stage }) => stage?.role === "inspector").map(({ given }) => given?.agent)).toEqual([owlStage(INSPECTOR).agent]);
    // The branch's own commit added the definition, which the first round's prompt names beside the workflow's files.
    expect(proofers[0]?.prompt).toContain(`\n- \`${REVIEWER}\`\n`);
  });

  it("refuses the work item whose workflow's definition holds a key a definition may not, before any stage starts and with the sentence that names the definition and the key, while work items of the same repository that run no such definition run, each from its own commit's definition (acceptance rows 3 and 6 of #756)", async () => {
    const built = await standingWorld(["First", "Second", "Third"]);
    cleanups.push(() => removeFolder(built.base));
    const [first, second, third] = built.workItems as [(typeof built.workItems)[number], (typeof built.workItems)[number], (typeof built.workItems)[number]];
    for (const [item, definition] of [[first, "---\nname: proofer\ntools: Read, Glob, Grep, Bash, Edit\n---\nThe first.\n"], [second, definitionOf("The second.\n")], [third, null]] as const) {
      if (definition !== null) {
        writeMine(item.worktree, "sonnet", "# The guide of mine\n", true);
        write(item.worktree, REVIEWER, definition);
      }
      write(item.worktree, `${DIRECTORY}/routing.md`, routing(item, REVIEW, definition === null ? undefined : "mine"));
      commitAll(item.worktree, "chore: run the work item under a definition of its own");
    }
    const adapter = roles({ proofer: clean }) as FakeAdapter;
    const { c, workItems } = await standing(cleanups, ["First", "Second", "Third"], { world: { copy: () => Promise.resolve(built) }, roleAdapter: adapter, bundleDir: BUNDLE });
    const [a, b, d] = workItems as [(typeof workItems)[number], (typeof workItems)[number], (typeof workItems)[number]];
    expect(await Promise.all([c.startChain(a.id), c.startChain(b.id), c.startChain(d.id)])).toEqual(["done", "done", "done"]);
    expect((await c.chain(a.id, "stopped")).says).toBe(`The workflow file agentory/workflows/mine.json is refused at \`stages.round.agent\`: ${REVIEWER} states the key \`tools\`, and a stage kind's grant of tools is Owlery's code, which no definition states or widens, so remove the key.`);
    await c.chain(b.id, "rested");
    await c.chain(d.id, "rested");
    const of = (worktree: string) => adapter.starts.filter(({ cwd }) => cwd === worktree).map(({ stage }) => stage?.definition);
    expect([of(a.worktree), of(b.worktree), of(d.worktree)]).toEqual([[], ["The second.\n"], [undefined]]);
  });

  it("reads the choice and the workflow's file again at the head a stage the daemon's end cut starts again at (acceptance row 9 of #347)", async () => {
    // The first daemon's round works until the daemon ends.
    const held = fakeAdapter({ work: () => new Promise<void>(() => undefined) });
    const { c, d, runDir, start, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: held, bundleDir: BUNDLE });
    const a = workItems[0]!;
    writeMine(a.worktree);
    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, REVIEW, "mine"));
    commitAll(a.worktree, "chore: run the work item under the workflow mine");
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (held.starts.length === 1 && c.workItem(a.id)?.chain?.stages.at(-1)?.state === "working" ? true : undefined));
    expect(held.starts[0]?.model).toBe("sonnet");

    // The store as a daemon left it that the machine's end stopped, with the chain stored running.
    const store = join(runDir, "repositories.json");
    const kept = readFileSync(store, "utf8");
    const ledger = join(runDir, "ledger.jsonl");
    const ledgerKept = existsSync(ledger) ? readFileSync(ledger, "utf8") : null;
    await d.close();
    writeFileSync(store, kept);
    if (ledgerKept === null) rmSync(ledger, { force: true });
    else writeFileSync(ledger, ledgerKept);
    writeMine(a.worktree, "haiku");
    commitAll(a.worktree, "chore: run the rounds of mine on haiku");

    const next = roles({ proofer: clean }) as FakeAdapter;
    const started = await start({ roleAdapter: next });
    const again = await client(started, cleanups);
    await again.message("ready");
    await again.chain(a.id, "rested");
    expect(launched(next)).toEqual([{ role: PROOFER, model: "haiku", documents: ["skills/code-review/SKILL.md", GUIDE], own: { [GUIDE]: "# The guide of mine\n" } }]);
  });

  it("gives the judgment of a route left to the orchestrator the stages' models in force with the workflow's rung read from the work item's workflow (acceptance row 12 of #347)", async () => {
    const judgesInspection = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "I read the issue and the diff.\n\n```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n" : judges(prompt));
    const noting = noted(roles({ orchestrator: judgesInspection }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noting.adapter, bundleDir: BUNDLE });
    const a = workItems[0]!;
    // Nothing is built, and the judged route is asked in the work item's batch, so the chain parks once the route is judged.
    git(a.worktree, "reset", "--quiet", "--hard", "HEAD~1");
    writeMine(a.worktree);
    keyed(a.worktree, "mine");
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
    // A work item handed over from an issue, whose batch is still to be written, is the one whose judgment is given the models.
    write(a.worktree, `${DIRECTORY}/issue.md`, "# Issue #7: run under the workflow mine\n");
    commitAll(a.worktree, "chore: leave the route to the orchestrator under the workflow mine");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "parked");
    const prompt = noting.started[0]?.prompt ?? "";
    expect(prompt.startsWith("The judgment of the route")).toBe(true);
    expect(prompt).toContain("\n- `round`, the proofer's: `sonnet`, the workflow's; it has no range, so the batch asks your choice\n");
    expect(prompt).toContain("\n- `build`, the crafter's: `opus`, the workflow's; it has no range, so the batch asks your choice\n");
  });

  describe("under a workflow of the skeleton `inspection-alone`", () => {
    /** The sentence of a chain the skeleton refuses for a routing that names the review chain. */
    const refusedSays = skeletonRefusesSays("inspection-alone", { directory: DIRECTORY, review: "through the review chain" });
    /** The routing of a world's work item under `answer`, naming a framer and a crafter and the workflow `alone`. */
    const aloneRouting = (item: { branch: string | null }, answer: RouteAnswer): string => crafterRouting(branchOf(item), answer).replace("| Planning | the session |", "| Planning | framer |").replace("| Branch |", "| Workflow | alone |\n| Branch |");
    /** A framer that writes a frame of one open phase into the work item's `frame/` folder. */
    const frames = (cwd: string): void => {
      write(cwd, `${DIRECTORY}/frame/design.md`, "# Design: cleared work\n\nFramed 2026-12-04 by framer, before the build.\n");
      write(cwd, `${DIRECTORY}/frame/plan.md`, planOf([""]));
      write(cwd, `${DIRECTORY}/frame/questions.md`, "# Questions for the planner: cleared work\n");
    };

    /** The work item at its base again, where the base's `main` holds the workflow `alone` and the key that names it, so the branch holds no build. */
    const onBase = (a: { worktree: string; repo: string }, skeleton?: SkeletonName): void => {
      writeAlone(a.repo, skeleton);
      commitAll(a.repo, "chore: run the repository's work under the workflow alone");
      git(a.worktree, "reset", "--quiet", "--hard", "main");
    };
    /** The roles of a chain under the skeleton: a framer that writes `frames`'s frame, a crafter that builds each phase, the inspector that clears, and a proofer and an orchestrator that fail the case where the skeleton runs them. */
    const aloneRoles = () =>
      noted(
        fakeAdapter({
          pieces: (prompt, role) => (role?.role === "framer" ? ["The frame is written."] : role?.role === "crafter" ? ["The phase is built."] : role?.role === "inspector" ? [runSection(givenInspection(prompt))] : [`no ${String(role?.role)} runs under inspection-alone`]),
          work: (cwd, prompt, role) => (role?.role === "framer" ? frames(cwd) : role?.role === "crafter" ? void builds(cwd, prompt) : undefined),
        }),
      );

    it.each(SKELETON_NAMES.filter((name) => SKELETONS[name].routes.includes("inspection")))("runs the frame, the build of each phase, the broad gate, the inspection and, where the routing sends the work to a pull request, the pull request stage, and no review round, fix pass or judgment, and the verdict block names a judge none of the builders, the model, the rules, the workflow and the inspector, under each skeleton of the table that holds the route \"Inspection only\": %s (acceptance rows 1 and 8, invariants 1 and 6)", async (skeleton) => {
      const { adapter, started } = aloneRoles();
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
      const a = workItems[0]!;
      onBase(a, skeleton);
      write(a.worktree, `${DIRECTORY}/routing.md`, aloneRouting(a, { ...INSPECTION, destination: "pull-request" }));
      commitAll(a.worktree, "chore: declare the work item's routing");

      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(chain.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["frame", 0, "finished"], ["build", 1, "finished"], ["gate", 0, "finished"], ["inspection", 0, "finished"], ["pull-request", 0, "finished"]]);
      expect(started.map(({ role }) => role)).toEqual([{ role: "framer", stage: "frame" }, { role: "crafter", stage: "build" }, INSPECTOR]);
      const block = /\nVerdict: cleared\n([\s\S]*?)```/u.exec(git(a.worktree, "show", `HEAD:${DIRECTORY}/inspection.md`))?.[1] ?? "";
      const lines = Object.fromEntries(block.trim().split("\n").filter((line) => line.includes(": ")).map((line) => [line.slice(0, line.indexOf(": ")), line.slice(line.indexOf(": ") + 2)]));
      expect(Object.keys(lines)).toEqual(expect.arrayContaining(["built-by", "inspected-by", "model", "rules", "workflow", "inspector"]));
      expect([lines.workflow, lines.inspector]).toEqual(["alone", "owl-chain"]);
      expect(lines["inspected-by"]).toMatch(/^fake-\d+$/u);
      expect(lines["built-by"]).toMatch(/fake-\d+/u);
      expect(lines["built-by"]?.split(", ")).not.toContain(lines["inspected-by"]);
    });

    it("stops before any session starts, with the skeleton's sentence, where the routing names the review chain, and the view's sentence names the routing, the row, the skeleton and the routes it holds (acceptance row 4)", async () => {
      const { adapter, started } = aloneRoles();
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
      const a = workItems[0]!;
      writeAlone(a.worktree);
      write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, WHOLE));
      commitAll(a.worktree, "chore: run the work item under the workflow alone");
      expect(await c.startChain(a.id)).toBe("done");
      expect((await c.chain(a.id, "stopped")).says).toBe(chainStoppedSays(refusedSays));
      expect(started).toEqual([]);
    });

    /** The routing of a work item whose route is left to the orchestrator, which the chain's first stage then judges. */
    const leftRouting = (item: { branch: string | null }): string => routingText(NAME, branchOf(item), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY });
    /** The work item `Cleared work` under the workflow `alone` with its route left to the orchestrator, whose answers to a judgment of the route name `route`. */
    const judged = async (route: string) => {
      const answer = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? `\`\`\`iadd\nroute: ${route}\ngrounds: One file's greeting changes.\n\`\`\`\n` : judges(prompt));
      const noting = noted(roles({ orchestrator: answer }));
      const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noting.adapter, bundleDir: BUNDLE });
      const a = stood.workItems[0]!;
      writeAlone(a.worktree);
      write(a.worktree, `${DIRECTORY}/routing.md`, leftRouting(a));
      commitAll(a.worktree, "chore: leave the route to the orchestrator under the workflow alone");
      expect(await stood.c.startChain(a.id)).toBe("done");
      return { ...stood, a, started: noting.started };
    };

    it("offers the judgment of a route left to the orchestrator the inspection alone and direct, and stops the stage on an answer that names the whole Owl Chain or the review alone, with the routing as it stood (acceptance row 5)", async () => {
      for (const route of ["whole", "review"]) {
        const { c, a, started } = await judged(route);
        const chain = await c.chain(a.id, "stopped");
        expect(chain.stages.map(({ kind, state }) => [kind, state]), route).toEqual([["route", "failed"]]);
        expect(chain.says, route).toContain(`the orchestrator chooses the inspection alone or direct under the skeleton inspection-alone, and the answer named \`${route}\``);
        const [prompt] = started;
        expect(prompt?.prompt, route).toContain("Choose one, by the rule of your definition: `inspection`, the broad gate and the inspection, with no review round; `direct`,");
        expect(prompt?.prompt, route).toContain("\nroute: <inspection or direct>\n");
        expect(readFileSync(join(a.worktree, DIRECTORY, "routing.md"), "utf8"), route).toBe(leftRouting(a));
      }
    });

    it("writes a judgment of the inspection alone into the routing of a work item left to the orchestrator under the skeleton, which then runs the broad gate and the inspection with no round (acceptance row 5)", async () => {
      const { c, a } = await judged("inspection");
      const chain = await c.chain(a.id, "rested");
      expect(chain.stages.map(({ kind, state }) => [kind, state])).toEqual([["route", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
      expect(routeRows(readFileSync(join(a.worktree, DIRECTORY, "routing.md"), "utf8"))).toMatchObject({ review: "straight to the PR", inspection: "the inspector" });
    });

    it("writes where nobody chose a route, at the chain's first start under the skeleton, a routing of the inspection alone, and the chain runs under it with no refusal of the routing (acceptance row 5)", async () => {
      const { adapter } = aloneRoles();
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
      const a = workItems[0]!;
      onBase(a);
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      const [directory] = readdirSync(join(a.worktree, "agentory", "threads"));
      const written = readFileSync(join(a.worktree, "agentory", "threads", directory ?? "", "routing.md"), "utf8");
      expect(routeRows(written)).toMatchObject({ review: "straight to the PR", inspection: "the inspector" });
      expect(written).toContain("which runs no review round, so the routing holds the inspection alone");
      expect(chain.stages.map(({ kind }) => kind)).not.toContain("round");
    });

    it("follows a commit between two stages that changes the workflow's skeleton from the next step read, while the stage that made it ends as it started (acceptance row 10)", async () => {
      // The fix pass of the Owl Chain's round commits the workflow alone, whose skeleton runs no round, before its fix.
      const crafter = (cwd: string, prompt: string): string => {
        writeAlone(cwd);
        commitAll(cwd, "chore: run the work item under the workflow alone");
        return fixes(cwd, prompt);
      };
      const adapter = roles({ crafter }) as FakeAdapter;
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
      const a = workItems[0]!;
      writeMine(a.worktree);
      keyed(a.worktree, "mine");
      write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, WHOLE));
      commitAll(a.worktree, "chore: run the work item under the workflow mine");

      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "stopped");
      expect(chain.says).toBe(chainStoppedSays(refusedSays));
      expect(chain.stages.filter(({ kind }) => kind !== "judgment").map(({ kind, round, state }) => [kind, round, state])).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"]]);
      expect(launched(adapter).map(({ role }) => role?.role).filter((role) => role !== "orchestrator")).toEqual(["proofer", "crafter"]);
    });

    it("starts a chain the daemon's end cut again from the records under the skeleton read at the head it starts at, and runs no round (acceptance row 10)", async () => {
      // The first daemon's build works until the daemon ends.
      const held = fakeAdapter({ work: () => new Promise<void>(() => undefined) });
      const { c, d, runDir, start, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: held, bundleDir: BUNDLE });
      const a = workItems[0]!;
      onBase(a);
      framedForBuild({ worktree: a.worktree, branch: a.branch, baseCommit: null }, planOf([""]), INSPECTION);
      expect(await c.startChain(a.id)).toBe("done");
      await c.until(() => (held.starts.length === 1 && c.workItem(a.id)?.chain?.stages.at(-1)?.state === "working" ? true : undefined));
      expect(held.starts[0]?.role).toEqual({ role: "crafter", stage: "build" });

      // The store as a daemon left it that the machine's end stopped, with the chain stored running.
      const store = join(runDir, "repositories.json");
      const kept = readFileSync(store, "utf8");
      const ledger = join(runDir, "ledger.jsonl");
      const ledgerKept = existsSync(ledger) ? readFileSync(ledger, "utf8") : null;
      await d.close();
      writeFileSync(store, kept);
      if (ledgerKept === null) rmSync(ledger, { force: true });
      else writeFileSync(ledger, ledgerKept);

      const next = aloneRoles();
      const started = await start({ roleAdapter: next.adapter });
      const again = await client(started, cleanups);
      await again.message("ready");
      await again.chain(a.id, "rested");
      expect(next.started.map(({ role }) => role)).toEqual([{ role: "crafter", stage: "build" }, INSPECTOR]);
    });

    it("runs at once two work items of one repository under different skeletons, each step from its own: the one under `inspection-alone` stops at a routing of the review alone, and the Owl Chain's runs its round (acceptance row 11)", async () => {
      const built = await standingWorld(["First", "Second"]);
      cleanups.push(() => removeFolder(built.base));
      const [first, second] = built.workItems as [(typeof built.workItems)[number], (typeof built.workItems)[number]];
      for (const [item, name] of [[first, undefined], [second, "owl-chain"]] as const) {
        writeAlone(item.worktree);
        write(item.worktree, `${DIRECTORY}/routing.md`, routing(item, REVIEW, name));
        commitAll(item.worktree, "chore: run the repository's work under the workflow alone");
      }
      const adapter = roles({ proofer: clean }) as FakeAdapter;
      const { c, workItems } = await standing(cleanups, ["First", "Second"], { world: { copy: () => Promise.resolve(built) }, roleAdapter: adapter, bundleDir: BUNDLE });
      const [a, b] = workItems as [(typeof workItems)[number], (typeof workItems)[number]];
      expect(await Promise.all([c.startChain(a.id), c.startChain(b.id)])).toEqual(["done", "done"]);
      expect((await c.chain(a.id, "stopped")).says).toBe(chainStoppedSays(refusedSays));
      await c.chain(b.id, "rested");
      expect(adapter.starts.map(({ cwd, role }) => [cwd, role])).toEqual([[b.worktree, PROOFER]]);
    });
  });
});

const GUIDE_M = "agentory/inspectors/m/guide.md";
const RECORD_M = "agentory/inspectors/m/record.md";
/** The module `n`: the module `m` on haiku. */
const MODULE_N = { ...MODULE_M, inspector: "n", stage: { ...MODULE_M.stage, model: "haiku" } };

/** The record template of each module these cases write, which asks for another form than Owlery's. */
const recordOf = (name: string): string => `# The record of ${name}: answer with a heading of your own and the module's name in the block\n`;

/** What the inspection is launched with under the module `name` of these cases, on `model`, with its guide's text as the head commit holds it. */
const underModule = (name: string, model: string, guide = `# The guide of ${name}\n`) => {
  const [guideFile, recordFile] = [`agentory/inspectors/${name}/guide.md`, `agentory/inspectors/${name}/record.md`];
  return { model, documents: ["skills/verify/SKILL.md", guideFile], template: recordFile, own: { [guideFile]: guide, [recordFile]: recordOf(name) } };
};

/** What each inspection the adapter started was launched with: its model, its stage's documents and template, and the text of each of its own. */
const inspected = (adapter: FakeAdapter) => adapter.starts.filter(({ role }) => role?.role === "inspector").map(({ model, stage }) => ({ model, documents: stage?.documents, template: stage?.template, own: stage?.own === undefined ? null : Object.fromEntries(stage.own) }));

/** The entries of the run folder's ledger. */
const ledgerOf = (runDir: string): LedgerEntry[] => readFileSync(join(runDir, "ledger.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as LedgerEntry);

/** The verdict block's lines Owlery writes last in its newest run, as the head's inspection of the work item at `directory` holds them, the work item `Cleared work`'s where none is given. */
const namedLines = (worktree: string, directory = DIRECTORY): string | undefined => /\nworkflow: \S+\ninspector: \S+\n/u.exec(git(worktree, "show", `HEAD:${directory}/inspection.md`).split("## Run").at(-1) ?? "")?.[0];

/**
 * Commits on the main checkout `repo` each workflow of `workflows`, the Owl
 * Chain's naming the module given, each module of `modules` with a guide and
 * the record template of its own folder, and `config`'s keys in
 * `agentory/config.json`, and merges the main branch into each worktree, so
 * no branch changed a module's file since the commit it last shared with its
 * base. It gives the main branch's name.
 */
function onMain(repo: string, worktrees: readonly string[], modules: Record<string, object>, workflows: Record<string, string> = { mine: "m" }, config: object = {}): string {
  for (const [name, inspector] of Object.entries(workflows)) write(repo, `agentory/workflows/${name}.json`, JSON.stringify({ ...owlChain, workflow: name, inspector }));
  for (const [name, module] of Object.entries(modules)) {
    write(repo, `agentory/inspectors/${name}.json`, JSON.stringify(module));
    write(repo, `agentory/inspectors/${name}/guide.md`, `# The guide of ${name}\n`);
    write(repo, `agentory/inspectors/${name}/record.md`, recordOf(name));
  }
  const file = join(repo, "agentory", "config.json");
  writeFileSync(file, `${JSON.stringify({ ...(JSON.parse(readFileSync(file, "utf8")) as object), ...config }, null, 2)}\n`);
  commitAll(repo, "feat: the repository's own inspector modules");
  const main = git(repo, "symbolic-ref", "--short", "HEAD").trim();
  for (const worktree of worktrees) git(worktree, "merge", "--quiet", "--no-edit", main);
  return main;
}

// Each chain is some tens of git commands and one or more sessions, and some cases run a chain several times.
describe("a work item's chain under a repository's own inspector module", { timeout: 120_000 }, () => {
  /** Starts the chain again and gives it once it rests in the state, read from the messages after the start alone. */
  async function again(c: Awaited<ReturnType<typeof client>>, id: number, state: Chain["state"]): Promise<Chain> {
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    return c.chain(id, state);
  }

  it("launches the inspection of a work item whose workflow names a repository's own module from the module as the head commit holds it, on the module's model with its documents and then its record template, names each in the stage's ledger entry, refuses an answer in the template's form and the verdict of a session that built as under the Owl Chain, names the module on the verdict block's `inspector:` line, and launches a role session the view starts from the module's committed text and not an edit no commit holds (acceptance rows 1, 3, 9 and 10 of #348, H6 and H7)", async () => {
    let judge = "s-2";
    let form: "template" | "owlery" = "template";
    const session = (_prompt: string, role?: RoleStage): { id: string; model: string } => ({ id: role?.role === "crafter" ? "s-1" : role?.role === "inspector" ? judge : "p-1", model: "owl-large" });
    const adapter = roles({ inspector: (given) => (form === "template" ? "# The inspection under m\n\nVerdict: cleared\n" : runSection(given, "cleared", given.owed)) }, { session }) as FakeAdapter;
    const { c, d, made, runDir, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
    const a = workItems[0]!;
    onMain(made.repo, [a.worktree], { m: MODULE_M });
    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, WHOLE, "mine"));
    commitAll(a.worktree, "chore: run the work item under the workflow mine");

    const failed = async (): Promise<string | null | undefined> => (await again(c, a.id, "stopped")).stages.at(-1)?.failure;
    expect(await failed()).toBe("its answer holds no section of the inspection: no line of it reads `## Run 1`");
    form = "owlery";
    judge = "s-1";
    expect(await failed()).toBe("the inspecting session, s-1, is one of the sessions that built the work, and a session that built gives no verdict");
    judge = "s-2";
    await again(c, a.id, "rested");
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/inspection.md`)).toMatch(/\nbuilt-by: [^\n]*s-1\ninspected-by: s-2\nmodel: owl-large\nrules: owlery \S+\nworkflow: mine\ninspector: m\n```\n/u);
    expect(inspected(adapter)).toEqual([underModule("m", "sonnet"), underModule("m", "sonnet"), underModule("m", "sonnet")]);
    const given = { agent: "agents/inspector.md", documents: ["skills/verify/SKILL.md", GUIDE_M, RECORD_M] };
    expect(ledgerOf(runDir).filter(({ stage }) => stage?.role === "inspector").map(({ model, given }) => ({ model, given }))).toEqual([{ model: "sonnet", given }, { model: "sonnet", given }, { model: "sonnet", given }]);

    write(a.worktree, GUIDE_M, "# An edit no commit holds\n");
    const before = adapter.starts.length;
    await d.startRoleSession(a.id, "Read the module m.", INSPECTOR);
    await c.until(() => (adapter.starts.length > before ? true : undefined));
    expect(inspected(adapter).at(-1)).toEqual(underModule("m", "sonnet"));
  });

  it("starts while a registered repository's commits hold an inspector module the loader refuses, stops the broad gate's step of a work item whose workflow names it before the gate's command starts, with the refusal's sentence, refuses a role session of it, and runs at once two work items of that repository whose workflows name another module and the Owl Chain's, each inspection from its own (acceptance row 7 of #348)", async () => {
    // Round 1 of each work item is recorded, so each owes the broad gate, which a merge of the base and a commit of the routing alone do not move.
    const built = await stageWorld("settled", ["First", "Second", "Third"]);
    cleanups.push(() => removeFolder(built.base));
    const items = built.workItems;
    onMain(built.made.repo, items.map(({ worktree }) => worktree), { m: MODULE_M, bad: { ...MODULE_M, inspector: "bad", stage: { ...MODULE_M.stage, model: "gpt" } } }, { mine: "m", broken: "bad" });
    const directories = items.map(({ worktree }) => git(worktree, "ls-tree", "-d", "--name-only", "HEAD", "agentory/threads/").trim());
    for (const [index, name] of (["broken", "mine"] as const).entries()) {
      const { worktree } = items[index]!;
      const file = join(worktree, directories[index]!, "routing.md");
      writeFileSync(file, readFileSync(file, "utf8").replace("| Branch |", `| Workflow | ${name} |\n| Branch |`));
      commitAll(worktree, "chore: name the work item's workflow");
    }
    const adapter = roles() as FakeAdapter;
    const { c, d, runDir, workItems } = await standing(cleanups, ["First", "Second", "Third"], { world: { copy: () => Promise.resolve(built) }, roleAdapter: adapter, bundleDir: BUNDLE });
    const [first, second, third] = workItems as [(typeof workItems)[number], (typeof workItems)[number], (typeof workItems)[number]];
    expect(await Promise.all([c.startChain(first.id), c.startChain(second.id), c.startChain(third.id)])).toEqual(["done", "done", "done"]);
    const refused = 'The inspector module agentory/inspectors/bad.json is refused at `stage.model`: it names "gpt", and a stage of a repository\'s inspector module runs on fable, opus, sonnet or haiku.';
    const stopped = await c.chain(first.id, "stopped");
    expect(stopped.says).toBe(refused);
    expect(stopped.stages.filter(({ kind }) => kind === "gate")).toEqual([]);
    await c.chain(second.id, "rested");
    await c.chain(third.id, "rested");
    expect(ledgerOf(runDir).filter(({ stage }) => stage?.stage === "gate").map(({ workItemId }) => workItemId).sort()).toEqual([second.id, third.id]);
    await expect(d.startRoleSession(first.id, "Which module?", PROOFER)).rejects.toThrow(refused);
    const of = (worktree: string) => inspected({ starts: adapter.starts.filter(({ cwd }) => cwd === worktree) } as FakeAdapter).map(({ model, documents }) => ({ model, documents }));
    expect([of(first.worktree), of(second.worktree), of(third.worktree)]).toEqual([[], [{ model: "sonnet", documents: ["skills/verify/SKILL.md", GUIDE_M] }], [{ model: owlStage(INSPECTOR).model, documents: [...owlStage(INSPECTOR).documents] }]]);
    expect([namedLines(second.worktree, directories[1]), namedLines(third.worktree, directories[2])]).toEqual(["\nworkflow: mine\ninspector: m\n", "\nworkflow: owl-chain\ninspector: owl-chain\n"]);
  });

  it("stops the broad gate's step and the inspection's, naming the path, where the branch changed the module its workflow names since the commit it last shared with its base, and runs the round; follows a commit that takes the change back, a merge of the base that changes the module, which stops nothing, and a commit that names another module the base holds unchanged, each from the next step (acceptance rows 8 and 12 of #348, H4 and H5)", async () => {
    let answers = 0;
    // The first inspection's answer is refused, so the chain stops between the gate and the inspection.
    const adapter = roles({ proofer: clean, inspector: (given) => (++answers === 1 ? "# The inspection under m\n" : runSection(given, "cleared", given.owed)) }) as FakeAdapter;
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
    const a = workItems[0]!;
    // The gate's input leaves out the records root, so a change of a module's file owes no new run of the gate.
    const main = onMain(made.repo, [a.worktree], { m: MODULE_M, n: MODULE_N }, { mine: "m" }, { "Check inputs": { "Broad gate": [":(exclude)agentory/"] } });
    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, WHOLE, "mine"));
    commitAll(a.worktree, "chore: run the work item under the workflow mine");
    const guide = (text: string, subject: string): void => {
      write(a.worktree, GUIDE_M, text);
      commitAll(a.worktree, subject);
    };
    const changed = moduleChangedSays("m", [GUIDE_M]);

    guide("# The guide of m, as the branch would have it\n", "docs: change m's guide on the branch");
    const atGate = await again(c, a.id, "stopped");
    expect([atGate.says, atGate.stages.map(({ kind }) => kind)]).toEqual([changed, ["round"]]);
    expect(adapter.starts.map(({ role }) => role?.role)).toEqual(["proofer"]);
    guide("# The guide of m\n", "docs: take the change of m's guide back");
    expect((await again(c, a.id, "stopped")).stages.slice(-2).map(({ kind, state }) => [kind, state])).toEqual([["gate", "finished"], ["inspection", "failed"]]);
    guide("# The guide of m, changed after the gate\n", "docs: change m's guide after the gate");
    expect((await again(c, a.id, "stopped")).says).toBe(changed);
    expect(inspected(adapter)).toEqual([underModule("m", "sonnet")]);
    guide("# The guide of m\n", "docs: take the second change back");
    // A merge of the base alone changes the module's guide, which stops nothing, and the inspection owed is launched with it.
    write(made.repo, GUIDE_M, "# The guide of m, as the base has it now\n");
    commitAll(made.repo, "docs: change m's guide on the base");
    git(a.worktree, "merge", "--quiet", "--no-edit", main);
    await again(c, a.id, "rested");
    expect([inspected(adapter).at(-1), namedLines(a.worktree)]).toEqual([underModule("m", "sonnet", "# The guide of m, as the base has it now\n"), "\nworkflow: mine\ninspector: m\n"]);

    // The branch names another module, which the base holds unchanged.
    write(a.worktree, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", inspector: "n" }));
    commitAll(a.worktree, "chore: run the work item under the module n");
    await again(c, a.id, "rested");
    expect([inspected(adapter).at(-1), namedLines(a.worktree)]).toEqual([underModule("n", "haiku"), "\nworkflow: mine\ninspector: n\n"]);
  });

  it("stops each step of a work item whose module the base's list of accepted inspectors leaves out before any session starts, and none of the rests `reviewed`, `framed` and `unplanned`, with the sentence that names the file, the key, the module and the base; a commit of the branch that adds the module lifts nothing, a commit of the base that adds it lets the next step run, and a commit of the base made while a step runs leaves that step running and stops the next (acceptance rows 3, 7 and 10 of #352, H2 and H5)", async () => {
    let duringRound: (() => void) | null = null;
    const adapter = roles({
      proofer: (given) => {
        duringRound?.();
        duringRound = null;
        return clean(given);
      },
    }) as FakeAdapter;
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
    const a = workItems[0]!;
    const main = onMain(made.repo, [a.worktree], { m: MODULE_M }, { mine: "m" }, { [ACCEPTED_KEY]: ["owl-chain"] });
    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, WHOLE, "mine"));
    commitAll(a.worktree, "chore: run the work item under the workflow mine");
    const listOn = (folder: string, names: string[], subject: string): void => {
      const file = join(folder, "agentory", "config.json");
      writeFileSync(file, `${JSON.stringify({ ...(JSON.parse(readFileSync(file, "utf8")) as object), [ACCEPTED_KEY]: names }, null, 2)}\n`);
      commitAll(folder, subject);
    };
    const refused = (names: string[]): string | null => refusalSays({ is: "listed", names }, "m", `${main} at ${git(made.repo, "rev-parse", "--short=7", main).trim()}`);

    expect([(await again(c, a.id, "stopped")).says, adapter.starts.length]).toEqual([refused(["owl-chain"]), 0]);
    listOn(a.worktree, ["owl-chain", "m"], "chore: accept m on the branch");
    expect([(await again(c, a.id, "stopped")).says, adapter.starts.length]).toEqual([refused(["owl-chain"]), 0]);
    listOn(made.repo, ["owl-chain", "m"], "chore: accept m on the base");
    duringRound = () => listOn(made.repo, ["owl-chain"], "chore: leave m out on the base while the round runs");
    const afterRound = await again(c, a.id, "stopped");
    expect([afterRound.says, afterRound.stages.at(-1)?.kind, afterRound.stages.at(-1)?.state, adapter.starts.map(({ role }) => role?.role)]).toEqual([refused(["owl-chain"]), "round", "finished", ["proofer"]]);
    // A rest starts nothing, so the list stops none: the route that takes no inspection rests on the round's review under the same list.
    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, { route: "review", destination: "stop", answered: TODAY }, "mine"));
    commitAll(a.worktree, "chore: take the route that takes no inspection");
    expect((await again(c, a.id, "rested")).says).toBe(reviewedSays(1));
  });

  it("stops the step `cleared` before the pull request opens where a commit of the base made while the inspection runs leaves the work item's module out, with the sentence that names the file, the key, the module and the base (acceptance row 10 of #352, H5)", async () => {
    let duringInspection: (() => void) | null = null;
    const adapter = roles({
      proofer: clean,
      inspector: (given) => {
        duringInspection?.();
        duringInspection = null;
        return runSection(given, "cleared", given.owed);
      },
    }) as FakeAdapter;
    const { c, made, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
    const a = workItems[0]!;
    const main = onMain(made.repo, [a.worktree], { m: MODULE_M }, { mine: "m" }, { [ACCEPTED_KEY]: ["owl-chain", "m"] });
    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, { route: "whole", destination: "pull-request", answered: TODAY }, "mine"));
    commitAll(a.worktree, "chore: run the work item under the workflow mine to a pull request");
    duringInspection = () => {
      const file = join(made.repo, "agentory", "config.json");
      writeFileSync(file, `${JSON.stringify({ ...(JSON.parse(readFileSync(file, "utf8")) as object), [ACCEPTED_KEY]: ["owl-chain"] }, null, 2)}\n`);
      commitAll(made.repo, "chore: leave m out on the base while the inspection runs");
    };
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    const ended = await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain !== null && chain !== undefined && chain.state !== "running" ? chain : undefined;
    });
    const at = `${main} at ${git(made.repo, "rev-parse", "--short=7", main).trim()}`;
    expect([ended.state, ended.says, ended.stages.at(-1)?.kind, ended.stages.at(-1)?.state]).toEqual(["stopped", refusalSays({ is: "listed", names: ["owl-chain"] }, "m", at), "inspection", "finished"]);
    expect(gh.calls().filter(([, call]) => call === "create")).toEqual([]);
  });

  it("stops the first step of a work item that runs the Owl Chain where the base's list names another module alone, and of a work item of a repository whose list on the base does not read, naming why, with no session started; and stops a work item whose choice of a workflow does not read with the choice's own sentence where a list reads, as where none stands (acceptance rows 4 and 6 of #352, H5)", async () => {
    const adapter = roles() as FakeAdapter;
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, bundleDir: BUNDLE });
    const a = workItems[0]!;
    const main = onMain(made.repo, [a.worktree], {}, {}, { [ACCEPTED_KEY]: ["m"] });
    const at = (): string => `${main} at ${git(made.repo, "rev-parse", "--short=7", main).trim()}`;
    expect((await again(c, a.id, "stopped")).says).toBe(refusalSays({ is: "listed", names: ["m"] }, "owl-chain", at()));
    const { [ACCEPTED_KEY]: _listed, ...config } = JSON.parse(readFileSync(join(made.repo, "agentory", "config.json"), "utf8")) as Record<string, unknown>;
    write(made.repo, "agentory/config.json", "{ \"Broad gate\": \"true\",\n");
    commitAll(made.repo, "chore: a config.json that does not parse");
    expect((await again(c, a.id, "stopped")).says).toBe(`The list of accepted inspectors does not read as ${at()} holds it: \`agentory/config.json\` does not parse as JSON, so \`Accepted inspectors\` cannot be read. Owlery starts no stage of this repository's work items until the list on the base reads.`);
    write(made.repo, "agentory/config.json", JSON.stringify({ ...config, [ACCEPTED_KEY]: ["owl-chain"] }));
    commitAll(made.repo, "chore: a list that accepts the Owl Chain");
    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, WHOLE, "Mine"));
    commitAll(a.worktree, "chore: name the work item's workflow by no workflow's name");
    const listed = (await again(c, a.id, "stopped")).says;
    write(made.repo, "agentory/config.json", JSON.stringify(config));
    commitAll(made.repo, "chore: take the list away");
    expect([listed, adapter.starts]).toEqual([(await again(c, a.id, "stopped")).says, []]);
    expect(listed).toContain("`Mine` is no workflow's name");
  });

  it("keeps what an inspection was launched with while a commit names another module, and reads the module again at the head an inspection the daemon's end cut starts again at (acceptance row 12 of #348)", async () => {
    // The first daemon's inspection works until the daemon ends.
    const held = roles({ proofer: clean }, { work: (_cwd, _prompt, role) => (role?.role === "inspector" ? new Promise<void>(() => undefined) : undefined) }) as FakeAdapter;
    const { c, d, made, runDir, start, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: held, bundleDir: BUNDLE });
    const a = workItems[0]!;
    onMain(made.repo, [a.worktree], { m: MODULE_M, n: MODULE_N });
    write(a.worktree, `${DIRECTORY}/routing.md`, routing(a, WHOLE, "mine"));
    commitAll(a.worktree, "chore: run the work item under the workflow mine");
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (inspected(held).length === 1 && c.workItem(a.id)?.chain?.stages.at(-1)?.state === "working" ? true : undefined));
    write(a.worktree, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", inspector: "n" }));
    commitAll(a.worktree, "chore: run the work item under the module n");
    expect(inspected(held)).toEqual([underModule("m", "sonnet")]);

    // The store as a daemon left it that the machine's end stopped, with the chain stored running.
    const store = join(runDir, "repositories.json");
    const kept = readFileSync(store, "utf8");
    const ledger = join(runDir, "ledger.jsonl");
    const ledgerKept = existsSync(ledger) ? readFileSync(ledger, "utf8") : null;
    await d.close();
    writeFileSync(store, kept);
    if (ledgerKept === null) rmSync(ledger, { force: true });
    else writeFileSync(ledger, ledgerKept);

    const next = roles({ proofer: clean }) as FakeAdapter;
    const started = await start({ roleAdapter: next });
    const later = await client(started, cleanups);
    await later.message("ready");
    await later.chain(a.id, "rested");
    expect([inspected(next), namedLines(a.worktree)]).toEqual([[underModule("n", "haiku")], "\nworkflow: mine\ninspector: n\n"]);
  });

  it("gives the judgment of a route left to the orchestrator the inspection's model in force from the module the work item's workflow names (acceptance row 11 of #348)", async () => {
    const judgesInspection = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "I read the issue and the diff.\n\n```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n" : judges(prompt));
    const noting = noted(roles({ orchestrator: judgesInspection }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noting.adapter, bundleDir: BUNDLE });
    const a = workItems[0]!;
    // Nothing is built, and the judged route is asked in the work item's batch, so the chain parks once the route is judged.
    git(a.worktree, "reset", "--quiet", "--hard", "HEAD~1");
    write(a.worktree, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", inspector: "m" }));
    write(a.worktree, "agentory/inspectors/m.json", JSON.stringify(MODULE_M));
    write(a.worktree, GUIDE_M, "# The guide of m\n");
    write(a.worktree, RECORD_M, recordOf("m"));
    keyed(a.worktree, "mine");
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
    write(a.worktree, `${DIRECTORY}/issue.md`, "# Issue #7: run under the module m\n");
    commitAll(a.worktree, "chore: leave the route to the orchestrator under the module m");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "parked");
    const prompt = noting.started[0]?.prompt ?? "";
    expect(prompt.startsWith("The judgment of the route")).toBe(true);
    expect(prompt).toContain("\n- `inspection`, the inspector's: `sonnet`, the workflow's; it has no range, so the batch asks your choice\n");
  });
});
