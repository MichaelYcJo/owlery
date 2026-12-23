// layer: process
// The reading of a draft of a workflow file or an inspector module file
// (`src/daemon/workflow-draft.ts`): which path of a worktree is one, and what
// the loaders read of a text put in the place of the file at a commit, or
// their refusal with the file and the key it names, and the values a stage
// and a workflow may name there. The cases read the
// commits of a repository with git, and the workflow's refusals are compared
// with what the reading of a work item's workflow says at a commit that holds
// the same text (`src/daemon/workflow-choice.ts#workItemWorkflow`). What a
// daemon answers of a reading is `daemon-workflow-drafts.test.ts`'s.
import { readFileSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import { OWL_CHAIN } from "../src/daemon/workflow";
import { workItemWorkflow } from "../src/daemon/workflow-choice";
import { draftNamed, draftReading } from "../src/daemon/workflow-draft";
import type { DraftNamed } from "../src/shared/protocol-workflow-draft";
import { OWL_CHAIN_SKELETON } from "../src/shared/protocol-skeletons";
import { BUNDLE } from "./chain-command-run";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const FILE = "agentory/workflows/team.json";
const BROKEN = "agentory/inspectors/broken.json";
const MODULE = "agentory/inspectors/m.json";
const TEAM: DraftNamed = { kind: "workflow", name: "team" };
const M: DraftNamed = { kind: "inspector", name: "m" };

const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as Record<string, unknown> & { stages: Record<string, Record<string, unknown>> };

/** The text of the workflow `team`: the Owl Chain's with the round changed by `round` and the file's top by `top`. */
const team = (round: object = {}, top: object = {}): string => `${JSON.stringify({ ...owlChain, workflow: "team", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, documents: [], model: "sonnet", ...round } }, ...top }, null, 2)}\n`;

/** The text of the module `m`, with its stage changed by `stage` and its top by `top`. */
const module = (stage: object = {}, top: object = {}): string => `${JSON.stringify({ inspector: "m", checks: [{ name: "broad gate", command: { config: "Broad gate" } }], stage: { role: "inspector", agent: "agents/inspector.md", documents: [], provider: "claude", model: "sonnet", ...stage }, record: "templates/records/sdd-inspection.md", ...top }, null, 2)}\n`;

/** A repository whose commit holds `team`, which the key `Workflow` names and which names no file of its own folder, a definition and a refused definition in that folder, the module `m` with a guide it names nowhere, and the module `broken`, which the loaders refuse. */
const committed = world(() => {
  const made = temporaryRepository();
  write(made.repo, "agentory/config.json", JSON.stringify({ Workflow: "team" }));
  write(made.repo, FILE, team());
  write(made.repo, "agentory/workflows/team/reviewer.md", "---\nname: proofer\n---\nRead the round.\n");
  write(made.repo, "agentory/workflows/team/refused.md", "---\nname: crafter\n---\nBuild.\n");
  write(made.repo, MODULE, module());
  write(made.repo, "agentory/inspectors/m/guide.md", "# The guide of m\n");
  write(made.repo, BROKEN, module({ model: "gpt" }, { inspector: "broken" }));
  return { base: made.base, repo: made.repo, head: commitAll(made.repo, "feat: the team's workflow") };
});

/** What the reading of the work item's workflow says where a commit on top of `head` holds `text` as the workflow's file, or null where it reads, with the repository then back at `head`. */
async function saidAtCommit(repo: string, head: string, text: string): Promise<string | null> {
  write(repo, FILE, text);
  git(repo, "commit", "--quiet", "--allow-empty", "-m", "chore: the draft", "--", FILE);
  const says = await workItemWorkflow(repo, null, git(repo, "rev-parse", "HEAD").trim(), BUNDLE).then(() => null, (error: unknown) => (error as Error).message);
  git(repo, "reset", "--quiet", "--hard", head);
  return says;
}

/** What a stage and a workflow may name at the commit `committed` holds. */
const CHOICES = { providers: ["claude"], models: ["fable", "opus", "sonnet", "haiku"], inspectors: [OWL_CHAIN, "broken", "m"] };
const refused = (head: string, says: string, file: string | null, key: string | null) => ({ head, refusal: { says, file, key }, reads: null, unread: null, choices: CHOICES });

describe("the path of a draft", () => {
  it("is a file of the workflows' folder or the inspectors', directly in it, by a name of the grammar, `owl-chain` among the names, and no other file (S8)", () => {
    expect(draftNamed(FILE)).toEqual(TEAM);
    expect(draftNamed(MODULE)).toEqual(M);
    expect(draftNamed("agentory/workflows/owl-chain.json")).toEqual({ kind: "workflow", name: OWL_CHAIN });
    expect(draftNamed("agentory/inspectors/owl-chain.json")).toEqual({ kind: "inspector", name: OWL_CHAIN });
    for (const path of ["agentory/workflows/team/guide.json", "agentory/workflows/Team.json", "agentory/workflows/my team.json", "agentory/workflows/.json", "agentory/workflows/team.md", "agentory/workflows/team", "docs/agentory/workflows/team.json", "agentory/workflows-team.json", "agentory/inspectors-m.json", "agentory/inspectors/m/checks.json", "agentory/config.json"]) expect(draftNamed(path), path).toBeNull();
  });
});

describe("the reading of a workflow file's draft", () => {
  it("gives the loader's sentence whole, the one the work item's workflow is refused with at a commit that holds the same text, with the file and the key the sentence names (S1, S3, S4, S5, S9, S10)", async () => {
    const { repo, head } = await committed.copy(cleanups);
    const { round: _round, ...others } = owlChain.stages;
    const at = (key: string, reason: string): string => `The workflow file ${FILE} is refused at \`${key}\`: ${reason}.`;
    const past = "x".repeat(REPOSITORY_FILE_BYTES + 1);
    const cases: { draft: string; says: string; file: string; key: string | null }[] = [
      { draft: team({ model: "gpt" }), says: at("stages.round.model", 'it names "gpt", and a stage of a repository\'s workflow runs on fable, opus, sonnet or haiku'), file: FILE, key: "stages.round.model" },
      { draft: team({}, { stages: others }), says: at("stages.round", `it is missing, and the skeleton ${OWL_CHAIN_SKELETON} holds the stage round`), file: FILE, key: "stages.round" },
      { draft: "[]", says: `The workflow file ${FILE} is refused at its top: it holds no object.`, file: FILE, key: "" },
      { draft: "", says: `The workflow file ${FILE} holds no JSON: Unexpected end of JSON input.`, file: FILE, key: null },
      { draft: past, says: `The workflow file ${FILE} is refused at its top: it holds ${String(past.length)} bytes, and Owlery reads at most ${String(REPOSITORY_FILE_BYTES)} of a file of a person's repository.`, file: FILE, key: "" },
      { draft: team({}, { inspector: "gone" }), says: at("inspector", "it names the module gone, and the commit holds no agentory/inspectors/gone.json"), file: FILE, key: "inspector" },
      { draft: team({}, { inspector: "broken" }), says: `The inspector module ${BROKEN} is refused at \`stage.model\`: it names "gpt", and a stage of a repository's inspector module runs on fable, opus, sonnet or haiku.`, file: BROKEN, key: "stage.model" },
      { draft: team({ documents: ["./guide.md"] }), says: at("stages.round.documents.0", "the commit holds no plain file agentory/workflows/team/guide.md"), file: FILE, key: "stages.round.documents.0" },
      { draft: team({ agent: "./refused.md" }), says: at("stages.round.agent", 'the key `name` of agentory/workflows/team/refused.md is "crafter", and the stage runs as the proofer'), file: FILE, key: "stages.round.agent" },
    ];
    for (const { draft, says, file, key } of cases) {
      expect(await saidAtCommit(repo, head, draft), says).toBe(says);
      // The worktree holds what the draft names and no commit does, and a definition in another form than the commit's.
      write(repo, "agentory/workflows/team/guide.md", "# The guide\n");
      write(repo, "agentory/inspectors/gone.json", module({}, { inspector: "gone" }));
      write(repo, "agentory/workflows/team/refused.md", "---\nname: proofer\n---\nRead.\n");
      expect(await draftReading(repo, head, TEAM, draft, BUNDLE), says).toEqual(refused(head, says, file, key));
    }
  });

  it("gives what the loaders read of a draft that holds to the form, a definition of the workflow's folder that the draft alone names read as the commit holds it, and a workflow whose file no commit holds (S2, S10)", async () => {
    const { repo, head } = await committed.copy(cleanups);
    // Neither the committed file nor the disk's is read: the draft stands in the place of both.
    write(repo, FILE, "{ not json");
    write(repo, "agentory/workflows/team/reviewer.md", "no definition\n");
    const read = await draftReading(repo, head, TEAM, team({ agent: "./reviewer.md" }, { inspector: "m" }), BUNDLE);
    expect(read).toMatchObject({ head, refusal: null, unread: null, reads: { kind: "workflow", skeleton: OWL_CHAIN_SKELETON, inspector: "m" } });
    expect(read.reads?.kind === "workflow" ? read.reads.stages.find(({ stage }) => stage === "round") : null).toEqual({ stage: "round", role: "proofer", agent: "agentory/workflows/team/reviewer.md", model: "sonnet", documents: [] });
    expect(await draftReading(repo, head, { kind: "workflow", name: "fresh" }, team({}, { workflow: "fresh" }), BUNDLE)).toMatchObject({ refusal: null, reads: { kind: "workflow", inspector: OWL_CHAIN } });
  });
});

describe("the reading of an inspector module's draft", () => {
  it("reads the module alone, a guide of its folder that the draft alone names among what it reads, and gives its refusal with the module's file and key (S6, S9)", async () => {
    const { repo, head } = await committed.copy(cleanups);
    expect(await draftReading(repo, head, M, module({ documents: ["./guide.md"] }), BUNDLE)).toEqual({ head, refusal: null, unread: null, choices: CHOICES, reads: { kind: "inspector", checks: ["broad gate"], stage: { model: "sonnet", documents: ["agentory/inspectors/m/guide.md"] }, record: "templates/records/sdd-inspection.md" } });
    const says = `The inspector module ${MODULE} is refused at \`stage.role\`: it names "proofer", and the skeleton ${OWL_CHAIN_SKELETON} runs the stage inspection as the inspector.`;
    expect(await draftReading(repo, head, M, module({ role: "proofer" }), BUNDLE)).toEqual(refused(head, says, MODULE, "stage.role"));
    expect((await draftReading(repo, head, M, "x".repeat(REPOSITORY_FILE_BYTES + 1), BUNDLE)).refusal).toMatchObject({ file: MODULE, key: "" });
  });
});

describe("the values a draft may name", () => {
  it("are the providers and the models the loaders take of a stage, and `owl-chain` with each module file the head's commit holds as a plain file, by its name in the order of the names, and none that the worktree or the index alone holds (S21)", async () => {
    const { repo, head } = await committed.copy(cleanups);
    const { choices } = await draftReading(repo, head, TEAM, team(), BUNDLE);
    expect(choices).toEqual(CHOICES);
    // Each model offered is one the loaders read, and each module offered but the refused one.
    for (const model of choices?.models ?? []) expect((await draftReading(repo, head, TEAM, team({ model }), BUNDLE)).refusal, model).toBeNull();
    for (const provider of choices?.providers ?? []) expect((await draftReading(repo, head, TEAM, team({ provider }), BUNDLE)).refusal, provider).toBeNull();
    // The worktree and the index hold a module no commit holds, and the next commit one whose file's name sorts before the shorter name's, a link and a folder of a module's file's name.
    write(repo, "agentory/inspectors/fresh.json", module({}, { inspector: "fresh" }));
    git(repo, "add", "--all");
    expect((await draftReading(repo, head, TEAM, team(), BUNDLE)).choices).toEqual(CHOICES);
    git(repo, "reset", "--quiet", "--hard", head);
    write(repo, "agentory/inspectors/m-2.json", module({}, { inspector: "m-2" }));
    write(repo, "agentory/inspectors/folder.json/guide.md", "# No module\n");
    write(repo, "agentory/inspectors/Upper.json", module());
    symlinkSync("m.json", join(repo, "agentory", "inspectors", "link.json"));
    const next = commitAll(repo, "feat: another module");
    for (const [named, draft] of [[TEAM, "no json"], [M, module()]] as const) expect((await draftReading(repo, next, named, draft, BUNDLE)).choices?.inspectors, named.kind).toEqual([OWL_CHAIN, "broken", "m", "m-2"]);
    // The commit asked for is the one read, and not where the branch's head stands since.
    expect((await draftReading(repo, head, TEAM, team(), BUNDLE)).choices).toEqual(CHOICES);
  });
});

describe("a file of the name owl-chain", () => {
  it("refuses its draft in either folder, and each other draft while the commit holds one, with the sentence a stage stops with, which names no file and no key (S7)", async () => {
    const { repo, head } = await committed.copy(cleanups);
    const says = (file: string): string => `The work item's commit holds ${file}, and the name owl-chain is the Owl Chain's, which Owlery ships, so Owlery starts no stage of the work item while that file stands. Rename the file or remove it, and commit the change.`;
    const files = { workflow: "agentory/workflows/owl-chain.json", inspector: "agentory/inspectors/owl-chain.json" };
    for (const kind of ["workflow", "inspector"] as const) expect(await draftReading(repo, head, { kind, name: OWL_CHAIN }, "{}", BUNDLE), kind).toEqual(refused(head, says(files[kind]), null, null));
    write(repo, files.inspector, "{}\n");
    const held = commitAll(repo, "chore: hold a file of the name owl-chain");
    await expect(workItemWorkflow(repo, null, held, BUNDLE)).rejects.toThrow(says(files.inspector));
    for (const [named, draft] of [[TEAM, team()], [M, module()]] as const) expect(await draftReading(repo, held, named, draft, BUNDLE), named.kind).toEqual(refused(held, says(files.inspector), null, null));
  });
});
