// layer: daemon
// A role session, which the daemon runs headless
// (`src/daemon/daemon-role-sessions.ts`): its start in the work item's
// worktree, the places it may write and its scratch folder, the pair and the
// model it is launched as, and what every client is told of its run and its
// failure. Each work item is created with no kind of pane, so no case starts
// one: the ids counted apart from a pane's stand in
// `daemon-role-sessions-panes.test.ts`. Every daemon runs on a
// temporary repository, on the fake adapter but in the case of a signal,
// whose CLI is a stand-in, and no case starts an agent.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { CREDENTIAL_NAMES, CREDENTIAL_PLACES } from "../src/daemon/credential-places";
import { commandPlaces } from "../src/daemon/role-grants";
import type { ServerMessage } from "../src/shared/protocol";
import { ROLE_STAGES, pairKey } from "../src/shared/protocol-roles";
import type { Usage } from "../src/shared/protocol-ledger";
import { ANSWERS_A_LOOK, SHELL_SIGNATURE } from "./claude-look-cases";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";
import { cleanups, client, daemon, PROOFER, proofersAnswer, withScratch } from "./daemon-run";
import { BUNDLE, told, withWorkItem, withFramedWorkItem, watched } from "./daemon-role-sessions-cases";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";

describe("headless sessions", () => {
  // The daemon reads these names of its own environment, so the machine's are kept out of every case.
  beforeEach(() => {
    for (const name of Object.keys(CREDENTIAL_NAMES)) vi.stubEnv(name, undefined);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  /** The places the first session's commands read nothing of, but for the patterns of the `.env` files. */
  const placesOf = (adapter: ReturnType<typeof fakeAdapter>): string[] => (adapter.starts[0]?.commands?.unread ?? []).filter((place) => !place.includes("**"));

  type Headless = Extract<ServerMessage, { type: "headless" }>;

  it("starts no session at a message of a client: a client that sends what a window of an earlier build sent to start one is refused as a request the daemon does not know, and the daemon lists no session", async () => {
    const { adapter, seen } = watched();
    const { c, url, workItem } = await withWorkItem({ roleAdapter: adapter });
    c.send({ type: "ask", requestId: 1, workItemId: workItem.id, prompt: "Q" });
    c.send({ type: "ask", requestId: 2, workItemId: workItem.id, prompt: "Q", role: PROOFER });
    // A message the daemon refuses: every message it sent for the two before has then arrived.
    c.send({ type: "stopHeadless", requestId: 3, id: 99 });
    await c.message("error", (m) => m.requestId === 3);
    // A wait that measures time on purpose: a message for the two requests before, or a headless session, would have arrived within it.
    await pause(100, "no message for the two requests");
    expect(c.messages.filter((m) => "requestId" in m && (m.requestId === 1 || m.requestId === 2))).toEqual([1, 2].map((requestId) => ({ type: "error", requestId, unknown: true, message: `This daemon does not know the request "ask".` })));
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    expect(seen.started).toEqual([]);
    expect((await (await client(url)).message("ready")).headless).toEqual([]);
  });

  it("runs a session against the fake adapter: every client sees it working, its text as it grows, then finished with the whole answer", async () => {
    const { daemon: d, clients, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ pieces: () => ["A barn ", "owl."] }) }, 2);
    const working = { id: 1, workItemId: workItem.id, prompt: "Which owl?", state: "working", answer: "", error: null, usage: null, startedAt: 1234, errorOutput: "", stopped: null, role: PROOFER, accountId: 0 };
    expect(await d.startRoleSession(workItem.id, "Which owl?", PROOFER)).toEqual(working);
    for (const c of clients) {
      await c.message("headless", (m) => m.headless.state === "finished");
      expect(told(c)).toEqual([working, { ...working, answer: "A barn " }, { ...working, answer: "A barn owl." }, { ...working, state: "finished", answer: "A barn owl." }]);
    }
  });

  it("launches a stage on the person's default that `setStageModel` set, and on its workflow's model where none is set; `ready` and the `stageModels` sent to every client after each change carry the defaults, which `stage-models.json` keeps; a stage or a model the daemon does not take is refused with a sentence and changes nothing (scenario 4)", async () => {
    const runDir = mkdtempSync(join(tmpdir(), "owlery-stage-models-"));
    cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
    const adapter = fakeAdapter();
    const { daemon: d, url, clients, c, workItem } = await withWorkItem({ roleAdapter: adapter, runDir, bundleDir: BUNDLE }, 2);
    const shipped = { stages: ROLE_STAGES.map((pair) => ({ pair, personal: null, workflow: "opus", lowest: null, highest: null })) };
    expect((await c.message("ready")).stageModels).toEqual(shipped);
    const launched = async (count: number): Promise<unknown> => {
      await c.until(() => (adapter.starts.length >= count ? true : undefined));
      return adapter.starts[count - 1]?.model;
    };
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    expect(await launched(1)).toBe("opus");

    c.send({ type: "setStageModel", requestId: 1, stage: "round", model: "sonnet" });
    await c.message("done", (m) => m.requestId === 1);
    const set = { stages: shipped.stages.map((each) => (each.pair.stage === "round" ? { ...each, personal: "sonnet" } : each)) };
    for (const each of clients) expect((await each.message("stageModels")).stageModels).toEqual(set);
    expect(readFileSync(join(runDir, "stage-models.json"), "utf8")).toBe('{"round":"sonnet"}');
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    expect(await launched(2)).toBe("sonnet");
    // The default is the round's alone: a fix pass runs on the workflow's model.
    await d.startRoleSession(workItem.id, "Q", { role: "crafter", stage: "fix-pass" });
    expect(await launched(3)).toBe("opus");
    expect((await (await client(url)).message("ready")).stageModels).toEqual(set);

    c.send({ type: "setStageModel", requestId: 2, stage: "gate", model: "opus" });
    c.send({ type: "setStageModel", requestId: 3, stage: "round", model: "gpt" });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe('There is no stage "gate": the stages are frame, build, round, fix-pass, inspection, judgment and settle.');
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe('A stage runs on fable, opus, sonnet or haiku, and "gpt" is none of them.');
    c.send({ type: "setStageModel", requestId: 4, stage: "round", model: null });
    await c.message("done", (m) => m.requestId === 4);
    // One message for each change, and none for a refusal.
    expect(c.messages.filter((m) => m.type === "stageModels").map((m) => (m.type === "stageModels" ? m.stageModels : null))).toEqual([set, shipped]);
    expect(readFileSync(join(runDir, "stage-models.json"), "utf8")).toBe("{}");
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    expect(await launched(4)).toBe("opus");
    // Each session's entry of the ledger names the model it was launched on, in the order the sessions ended.
    const ledger = join(runDir, "ledger.jsonl");
    const models = await c.until(() => {
      const lines = existsSync(ledger) ? readFileSync(ledger, "utf8").trim().split("\n") : [];
      return lines.length === 4 ? lines.map((line) => (JSON.parse(line) as { stage: { stage: string }; model: unknown })).map(({ stage, model }) => [stage.stage, model]) : undefined;
    });
    expect(models).toEqual([["round", "opus"], ["round", "sonnet"], ["fix-pass", "opus"], ["round", "opus"]]);
  });

  it("keeps a stage's range that `setStageModel` set beside its default in `stage-ranges.json`, sends it to every client, launches the stage on the range's nearest end where its model in force stands outside it, and refuses a range that cannot hold, an end that is no model and a default outside the stored range with a sentence, changing nothing; a message with no end keeps the stored range (scenarios 2 and 5 of #699)", async () => {
    const runDir = mkdtempSync(join(tmpdir(), "owlery-stage-ranges-"));
    cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
    const adapter = fakeAdapter();
    const { daemon: d, url, c, workItem } = await withWorkItem({ roleAdapter: adapter, runDir, bundleDir: BUNDLE });
    const shipped = { stages: ROLE_STAGES.map((pair) => ({ pair, personal: null, workflow: "opus", lowest: null, highest: null })) };
    expect((await c.message("ready")).stageModels).toEqual(shipped);
    const launched = async (count: number): Promise<unknown> => {
      await c.until(() => (adapter.starts.length >= count ? true : undefined));
      return adapter.starts[count - 1]?.model;
    };

    // A default and a range in one message, which holds the default.
    c.send({ type: "setStageModel", requestId: 1, stage: "round", model: "sonnet", lowest: "sonnet", highest: "opus" });
    await c.message("done", (m) => m.requestId === 1);
    const set = { stages: shipped.stages.map((each) => (each.pair.stage === "round" ? { ...each, personal: "sonnet", lowest: "sonnet", highest: "opus" } : each)) };
    expect((await c.message("stageModels")).stageModels).toEqual(set);
    expect(readFileSync(join(runDir, "stage-ranges.json"), "utf8")).toBe('{"round":{"lowest":"sonnet","highest":"opus"}}');
    expect(readFileSync(join(runDir, "stage-models.json"), "utf8")).toBe('{"round":"sonnet"}');

    // Each refusal names what refused it and changes nothing.
    c.send({ type: "setStageModel", requestId: 2, stage: "round", model: "sonnet", lowest: "opus", highest: "sonnet" });
    c.send({ type: "setStageModel", requestId: 3, stage: "round", model: "sonnet", lowest: "gpt" });
    c.send({ type: "setStageModel", requestId: 4, stage: "round", model: "haiku" });
    c.send({ type: "setStageModel", requestId: 5, stage: "build", model: null, lowest: "fable" });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe('The lowest model of "Review rounds", Opus, stands above its highest, Sonnet.');
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe('A stage runs on fable, opus, sonnet or haiku, and "gpt" is none of them.');
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe('"Review rounds" runs on Haiku, outside its range, Sonnet to Opus: choose its model inside the range, or widen the range.');
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe('"Builds" runs on Opus, outside its range, Fable and above: choose its model inside the range, or widen the range.');
    expect(readFileSync(join(runDir, "stage-ranges.json"), "utf8")).toBe('{"round":{"lowest":"sonnet","highest":"opus"}}');

    // A default alone, as a client of an earlier build sends it, keeps the stored range.
    c.send({ type: "setStageModel", requestId: 6, stage: "round", model: "opus" });
    await c.message("done", (m) => m.requestId === 6);
    expect(readFileSync(join(runDir, "stage-ranges.json"), "utf8")).toBe('{"round":{"lowest":"sonnet","highest":"opus"}}');
    expect((await (await client(url)).message("ready")).stageModels).toEqual({ stages: set.stages.map((each) => (each.pair.stage === "round" ? { ...each, personal: "opus" } : each)) });

    // A range of one model below the workflow's runs the stage on it; the round's default inside its range runs as it is.
    c.send({ type: "setStageModel", requestId: 7, stage: "fix-pass", model: "haiku", lowest: "haiku", highest: "haiku" });
    await c.message("done", (m) => m.requestId === 7);
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    expect(await launched(1)).toBe("opus");
    await d.startRoleSession(workItem.id, "Q", { role: "crafter", stage: "fix-pass" });
    expect(await launched(2)).toBe("haiku");
    const ledger = join(runDir, "ledger.jsonl");
    const models = await c.until(() => {
      const lines = existsSync(ledger) ? readFileSync(ledger, "utf8").trim().split("\n") : [];
      return lines.length === 2 ? lines.map((line) => (JSON.parse(line) as { stage: { stage: string }; model: unknown })).map(({ stage, model }) => [stage.stage, model]) : undefined;
    });
    expect(models).toEqual([["round", "opus"], ["fix-pass", "haiku"]]);
  });

  it("launches a stage on the nearest end of a range its stored default stands outside, as a range written beside a default by another build leaves it, and names the end in the ledger (scenario 2 of #699)", async () => {
    const runDir = mkdtempSync(join(tmpdir(), "owlery-stage-ranges-"));
    cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
    writeFileSync(join(runDir, "stage-models.json"), JSON.stringify({ round: "haiku" }));
    writeFileSync(join(runDir, "stage-ranges.json"), JSON.stringify({ round: { lowest: "sonnet", highest: "opus" }, inspection: { highest: "sonnet" } }));
    const adapter = fakeAdapter();
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter, runDir, bundleDir: BUNDLE });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await d.startRoleSession(workItem.id, "Q", { role: "inspector", stage: "inspection" });
    await c.until(() => (adapter.starts.length === 2 ? true : undefined));
    expect(adapter.starts.map(({ model }) => model)).toEqual(["sonnet", "sonnet"]);
  });

  it("reads no workflow where it is given no bundle: `ready` names no stage's workflow model, and a stage with no default is launched with no model, so the adapter reads its stage's", async () => {
    const adapter = fakeAdapter();
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
    expect((await c.message("ready")).stageModels).toEqual({ stages: ROLE_STAGES.map((pair) => ({ pair, personal: null, workflow: null, lowest: null, highest: null })) });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.until(() => (adapter.starts.length === 1 ? true : undefined));
    expect("model" in (adapter.starts[0] ?? {})).toBe(false);
    c.send({ type: "setStageModel", requestId: 1, stage: "round", model: "haiku" });
    await c.message("done", (m) => m.requestId === 1);
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.until(() => (adapter.starts.length === 2 ? true : undefined));
    expect(adapter.starts[1]?.model).toBe("haiku");
  });

  it("launches a session from its stage in the workflow the key `Workflow` names, read at the worktree's head: the stage's documents, one of the workflow's own folder as the head commit holds it and not as an edit no commit holds, and the stage's model, which the entry of the ledger names; a key that names no file refuses the session with the file's sentence and starts nothing (acceptance rows 1, 4 and 5 of #347)", async () => {
    const runDir = mkdtempSync(join(tmpdir(), "owlery-workflow-"));
    cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
    const adapter = fakeAdapter();
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter, runDir, bundleDir: BUNDLE });
    const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as Record<string, unknown> & { stages: Record<string, Record<string, unknown>> };
    const guide = "agentory/workflows/mine/guide.md";
    const put = (path: string, text: string): void => {
      mkdirSync(dirname(join(workItem.worktree, path)), { recursive: true });
      writeFileSync(join(workItem.worktree, path), text);
    };
    put("agentory/config.json", JSON.stringify({ Workflow: "mine" }));
    put("agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, documents: ["skills/code-review/SKILL.md", "./guide.md"], model: "haiku" } } }));
    put(guide, "# The guide of mine\n");
    git(workItem.worktree, "add", "--all");
    git(workItem.worktree, "commit", "--quiet", "-m", "chore: run the work items under the workflow mine");
    put(guide, "# An edit no commit holds\n");
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.until(() => (adapter.starts.length === 1 ? true : undefined));
    const [start] = adapter.starts;
    expect([start?.model, start?.stage?.documents, start?.stage?.own?.get(guide), start?.stage?.agent]).toEqual(["haiku", ["skills/code-review/SKILL.md", guide], "# The guide of mine\n", "agents/proofer.md"]);
    const ledger = join(runDir, "ledger.jsonl");
    const entry = await c.until(() => (existsSync(ledger) ? (JSON.parse(readFileSync(ledger, "utf8").trim()) as { model: unknown; given: unknown }) : undefined));
    expect([entry.model, entry.given]).toEqual(["haiku", { agent: "agents/proofer.md", documents: ["skills/code-review/SKILL.md", guide] }]);

    put("agentory/config.json", JSON.stringify({ Workflow: "gone" }));
    git(workItem.worktree, "commit", "--quiet", "-m", "chore: name a workflow with no file", "--", "agentory/config.json");
    await expect(d.startRoleSession(workItem.id, "Q", PROOFER)).rejects.toThrow("The workflow gone that the key `Workflow` of agentory/config.json names has no file: the work item's commit holds no agentory/workflows/gone.json.");
    expect(adapter.starts).toHaveLength(1);
  });

  /** Waits until `folder` is gone. */
  const gone = (folder: string, whose: string): Promise<true> => until(() => (existsSync(folder) ? undefined : true), `the scratch folder of ${whose} gone`);

  it("starts the session in the work item's worktree, with the prompt and the role it was given", async () => {
    const { adapter, seen } = watched();
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
    await d.startRoleSession(workItem.id, "Where am I?", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    expect(seen.started).toEqual([expect.objectContaining({ prompt: withScratch("Where am I?", seen.started[0]?.scratch ?? ""), cwd: workItem.worktree, role: PROOFER })]);
  });

  it("gives each role's session the places its commands write and are refused, as real paths: a crafter the worktree, the git folder less the places that decide what git runs, and a new scratch folder of its own, a framer, a proofer, an inspector and a settler a new scratch folder of their own alone, each under the run folder, named by the session's id, empty and readable by the person alone, and refused the worktree and the repository's git folder, and the orchestrator no place, refused the same two, and every role no file of the run folder to read but its scratch folder, none of the places of the person's credentials under the home, each by its real path, and no `.env` file but its own, with the worktree and the git folder named as the session's own (scenarios 1 to 4 of #127, scenario 4 of #310, C1 and C4 of #285, S9 of #2011)", async () => {
    // The run folder is reached through a link the case makes, so its path is not its real one, whatever `TMPDIR` the suite runs with.
    const runs = realpathSync(mkdtempSync(join(tmpdir(), "owlery-scratch-run-")));
    cleanups.push(() => removeFolder(runs));
    mkdirSync(join(runs, "run"));
    symlinkSync(join(runs, "run"), join(runs, "via"));
    const runDir = join(runs, "via");
    // The worktrees are made through a link, so the worktree's path is not its real one, and outside the run folder, as the daemon's are.
    const roots = mkdtempSync(join(tmpdir(), "owlery-scratch-roots-"));
    cleanups.push(() => removeFolder(roots));
    mkdirSync(join(roots, "roots"));
    symlinkSync(join(roots, "roots"), join(roots, "via"));
    // The person's home, a stand-in of the case's own, whose `.aws` is a link; no other place stands in it.
    mkdirSync(join(roots, "home"));
    mkdirSync(join(roots, "aws"));
    symlinkSync(join(roots, "aws"), join(roots, "home", ".aws"));
    const { adapter, seen } = watched(fakeAdapter({ delayMs: 60_000 }));
    const { daemon: d, c, workItem, repo } = await withFramedWorkItem({ roleAdapter: adapter, runDir, worktreesRoot: join(roots, "via"), homeFolder: join(roots, "home") });
    const worktree = realpathSync(workItem.worktree);
    expect(worktree).not.toBe(workItem.worktree);
    const common = realpathSync(join(repo, ".git"));
    const home = join(realpathSync(roots), "home");
    // The `.env` files under the home, in the folder of worktrees and in the main checkout are refused, and those of the worktree and of the session's scratch folder and each example read again (S9 of #2011).
    const env = (folder: string): string[] => [`${folder}/**/.env`, `${folder}/**/.env.*`];
    const kept = [home, join(realpathSync(roots), "roots"), realpathSync(repo)];
    const unread = [realpathSync(runDir), ...CREDENTIAL_PLACES.map((place) => (place === ".aws" ? join(realpathSync(roots), "aws") : join(home, place))), ...kept.flatMap(env)];
    const again = (...scratch: string[]): string[] => [...[worktree, ...scratch].flatMap((folder) => [...env(folder), ...env(folder).map((file) => `${file}/**/*`)]), ...kept.flatMap((folder) => ["example", "sample", "template", "dist"].map((kind) => `${folder}/**/.env.${kind}`))];
    const own = [worktree, common];
    // Which places a crafter is refused is `role-grants.test.ts`'s; here, that they are those of this worktree, of its own git directory and of the repository's git folder.
    const directory = realpathSync(git(worktree, "rev-parse", "--path-format=absolute", "--git-dir").trim());
    expect(dirname(directory)).toBe(join(common, "worktrees"));
    const { refuse: control } = commandPlaces({ role: "crafter", stage: "build" }, { worktree, gitFolder: common, gitDirectory: directory, unread, configured: [] }, () => "").commands;
    for (const pair of ROLE_STAGES) await d.startRoleSession(workItem.id, "Q", pair);
    await c.until(() => (seen.started.length === ROLE_STAGES.length ? true : undefined));
    // Keyed by the pair, since the crafter holds two: the build and the fix pass (scenario 5 of #54).
    const byPair = new Map(seen.started.map((started) => [started.role === undefined ? undefined : pairKey(started.role), started]));
    const scratches = join(realpathSync(runDir), "scratch");
    expect(scratches.startsWith(runDir)).toBe(false);
    const framers = byPair.get("framer at frame")?.scratch ?? "";
    const builders = byPair.get("crafter at build")?.scratch ?? "";
    const proofers = byPair.get("proofer at round")?.scratch ?? "";
    const crafters = byPair.get("crafter at fix-pass")?.scratch ?? "";
    const inspectors = byPair.get("inspector at inspection")?.scratch ?? "";
    const settlers = byPair.get("settler at settle")?.scratch ?? "";
    expect([dirname(framers), dirname(builders), dirname(proofers), dirname(crafters), dirname(inspectors), dirname(settlers)]).toEqual([scratches, scratches, scratches, scratches, scratches, scratches]);
    expect(basename(framers)).toMatch(/^1-[A-Za-z0-9]{6}$/u);
    expect(basename(builders)).toMatch(/^2-[A-Za-z0-9]{6}$/u);
    expect(basename(proofers)).toMatch(/^3-[A-Za-z0-9]{6}$/u);
    expect(basename(crafters)).toMatch(/^4-[A-Za-z0-9]{6}$/u);
    expect(basename(inspectors)).toMatch(/^5-[A-Za-z0-9]{6}$/u);
    expect(basename(settlers)).toMatch(/^7-[A-Za-z0-9]{6}$/u);
    expect(byPair.get("framer at frame")).toEqual({ prompt: withScratch("Q", framers), cwd: workItem.worktree, role: { role: "framer", stage: "frame" }, commands: { write: [framers], refuse: [worktree, common], unread, again: again(framers), own }, scratch: framers });
    expect(byPair.get("crafter at build")).toEqual({ prompt: withScratch("Q", builders, "worktree"), cwd: workItem.worktree, role: { role: "crafter", stage: "build" }, commands: { write: [worktree, common, builders], refuse: control, unread, again: again(builders), own }, scratch: builders });
    expect(byPair.get("proofer at round")).toEqual({ prompt: withScratch("Q", proofers), cwd: workItem.worktree, role: PROOFER, commands: { write: [proofers], refuse: [worktree, common], unread, again: again(proofers), own }, scratch: proofers });
    expect(byPair.get("crafter at fix-pass")).toEqual({ prompt: withScratch("Q", crafters, "worktree"), cwd: workItem.worktree, role: { role: "crafter", stage: "fix-pass" }, commands: { write: [worktree, common, crafters], refuse: control, unread, again: again(crafters), own }, scratch: crafters });
    expect(byPair.get("inspector at inspection")).toEqual({ prompt: withScratch("Q", inspectors), cwd: workItem.worktree, role: { role: "inspector", stage: "inspection" }, commands: { write: [inspectors], refuse: [worktree, common], unread, again: again(inspectors), own }, scratch: inspectors });
    expect(byPair.get("orchestrator at judgment")).toEqual({ prompt: "Q", cwd: workItem.worktree, role: { role: "orchestrator", stage: "judgment" }, commands: { write: [], refuse: [worktree, common], unread, again: again(), own } });
    // The settler edits the documents through its tools, and its commands write in its scratch folder alone.
    expect(byPair.get("settler at settle")).toEqual({ prompt: withScratch("Q", settlers), cwd: workItem.worktree, role: { role: "settler", stage: "settle" }, commands: { write: [settlers], refuse: [worktree, common], unread, again: again(settlers), own }, scratch: settlers });
    // A scratch folder for each session that writes in one, and for none other, each empty.
    expect(readdirSync(scratches).sort()).toEqual([basename(framers), basename(builders), basename(proofers), basename(crafters), basename(inspectors), basename(settlers)].sort());
    for (const folder of [framers, builders, proofers, crafters, inspectors, settlers]) {
      expect(readdirSync(folder)).toEqual([]);
      expect(statSync(folder).mode & 0o777).toBe(0o700);
    }
  });

  it("names the credential places under the home as it is written where the home does not stand, and names them where the daemon has no run folder, and the session starts (C10 of #285)", async () => {
    const adapter = fakeAdapter();
    const homeFolder = join(tmpdir(), "owlery-home-that-does-not-stand");
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter, homeFolder });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    expect(placesOf(adapter)).toEqual(CREDENTIAL_PLACES.map((place) => join(homeFolder, place)));
  });

  it("names what a name of the daemon's environment moves among what a session's commands read nothing of: Codex's sign-in files in the folder `CODEX_HOME` names, and the history `HISTFILE` names (H1 of #285, S4 of #2011)", async () => {
    const adapter = fakeAdapter();
    const codex = join(realpathSync(tmpdir()), "owlery-codex-that-does-not-stand");
    vi.stubEnv("CODEX_HOME", codex);
    vi.stubEnv("HISTFILE", join(codex, "history"));
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    expect(placesOf(adapter).slice(CREDENTIAL_PLACES.length)).toEqual([join(codex, "history"), join(codex, "auth.json"), join(codex, ".credentials.json")]);
  });

  it("refuses the `.env` files of each work item's worktree the daemon keeps where it stands under neither the home, a main checkout nor today's folder of worktrees, and of each repository's main checkout, and gives back the session's own (S9 of #2011)", async () => {
    const runDir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-env-run-")));
    cleanups.push(() => removeFolder(runDir));
    // Two work items of two repositories, each made where the folder of worktrees was another one than the daemon's now.
    const first = await withWorkItem({ runDir });
    const second = temporaryRepository();
    cleanups.push(second.remove);
    first.c.send({ type: "createWorkItem", requestId: 101, repo: second.repo, title: "The other", cols: 80, rows: 24 });
    const { workItem: other } = await first.c.message("workItemCreated", (m) => m.requestId === 101);
    await first.daemon.close();
    const adapter = fakeAdapter();
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: join(runDir, "trees"), roleAdapter: adapter });
    const c = await client(url);
    await c.message("ready");
    await d.startRoleSession(first.workItem.id, "Q", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    const env = (folder: string): string[] => [`${folder}/**/.env`, `${folder}/**/.env.*`];
    const commands = adapter.starts[0]?.commands;
    const patterns = (commands?.unread ?? []).filter((place) => place.includes("**"));
    expect(patterns.slice(4).sort()).toEqual([first.repo, first.workItem.worktree, second.repo, other.worktree].flatMap((folder) => env(realpathSync(folder))).sort());
    expect(commands?.again.slice(0, 2)).toEqual(env(realpathSync(first.workItem.worktree)));
  });

  it("names the folder of each account the daemon keeps among what a session's commands read nothing of, by its real path, the session's own account's and another's alike (H1 of #285)", async () => {
    const adapter = fakeAdapter();
    const folders = realpathSync(mkdtempSync(join(tmpdir(), "owlery-accounts-")));
    cleanups.push(() => removeFolder(folders));
    for (const name of ["work", "other"]) mkdirSync(join(folders, name));
    symlinkSync(join(folders, "other"), join(folders, "via"));
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
    c.send({ type: "addAccount", requestId: 1, folder: join(folders, "work") });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ type: "addAccount", requestId: 2, folder: join(folders, "via") });
    await c.message("done", (m) => m.requestId === 2);
    await d.startRoleSession(workItem.id, "Q", PROOFER, 1);
    await c.message("headless", (m) => m.headless.state === "finished");
    expect(placesOf(adapter).slice(CREDENTIAL_PLACES.length)).toEqual([join(folders, "work"), join(folders, "other")]);
  });

  it("ends the prompt a framer's, a proofer's, a crafter's and an inspector's session give the adapter with one paragraph that names the session's scratch folder, says by the grant's place what goes there, that the system refuses a framer's, a proofer's and an inspector's write to the worktree, that a command binds a Unix socket in that folder alone and runs a test that binds one with `TMPDIR` quoted to it, and that the folder goes once the process has ended; the orchestrator's prompt holds none, and every session lists the prompt it was started with (scenario 7 of #127, scenarios 4 and 5 of #310)", async () => {
    const { adapter, seen } = watched(fakeAdapter({ delayMs: 60_000 }));
    // A run folder whose path holds a space, as the daemon's under `Application Support` does, so the `TMPDIR` form quotes the folder.
    const runDir = mkdtempSync(join(tmpdir(), "owlery scratch run-"));
    cleanups.push(() => removeFolder(runDir));
    const { daemon: d, c, workItem } = await withFramedWorkItem({ roleAdapter: adapter, runDir });
    const prompt = "Review it.\n\nThe paths:\n- `a.ts`\n";
    const listed: string[] = [];
    for (const pair of ROLE_STAGES) listed.push((await d.startRoleSession(workItem.id, prompt, pair)).prompt);
    await c.until(() => (seen.started.length === ROLE_STAGES.length ? true : undefined));
    expect(listed).toEqual(ROLE_STAGES.map(() => prompt));
    const given = new Map(seen.started.map((started) => [started.role === undefined ? undefined : pairKey(started.role), started]));
    for (const role of ["framer at frame", "proofer at round", "inspector at inspection"] as const) {
      const scratch = given.get(role)?.scratch ?? "";
      expect(scratch, role).toContain(" ");
      expect(given.get(role)?.prompt, role).toBe(
        `Review it.\n\nThe paths:\n- \`a.ts\`\n\nYour scratch folder is \`${scratch}\`, made new for this session. Write with your commands only there: put a clone, a probe and what they print in it, since the system refuses a write to the worktree. Clone the repository with \`git clone --shared\`, which copies none of its objects. A command binds and reaches a Unix socket in that folder and nowhere else. The system sets each command's \`TMPDIR\` to Claude Code's own temporary folder, so run a test that binds a socket as \`TMPDIR='${scratch}' <command>\`. Owlery removes the folder once this session's process has ended, so a path in it that your answer names is gone after the session.\n`,
      );
    }
    // The crafter's two pairs, the build and the fix pass, are given the paragraph of a grant that writes the worktree (scenario 5 of #54).
    for (const role of ["crafter at build", "crafter at fix-pass"] as const) {
      const crafters = given.get(role)?.scratch ?? "";
      expect(given.get(role)?.prompt, role).toBe(
        `Review it.\n\nThe paths:\n- \`a.ts\`\n\nYour scratch folder is \`${crafters}\`, made new for this session. Your commands write there as well as in the worktree and its repository's git folder: put a probe and what it prints in it. A command binds and reaches a Unix socket in that folder and nowhere else. The system sets each command's \`TMPDIR\` to Claude Code's own temporary folder, so run a test that binds a socket as \`TMPDIR='${crafters}' <command>\`. Owlery removes the folder once this session's process has ended, so a path in it that your answer names is gone after the session.\n`,
      );
    }
    expect(given.get("orchestrator at judgment")?.prompt).toBe(prompt);
  });

  it("removes a session's scratch folder once the session's process has ended: one that finished, one whose result failed, one that exited without a result, one whose start the adapter refused, and one stopped; and makes it under the system's temporary folder where it has no run folder (scenario 4 of #127)", async () => {
    const temporary = realpathSync(tmpdir());
    for (const fail of [undefined, "result", "exit", "start"] as const) {
      const held: boolean[] = [];
      const adapter = fakeAdapter({ ...(fail === undefined ? {} : { fail }), work: () => void held.push(existsSync(adapter.starts.at(-1)?.scratch ?? "")) });
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      await d.startRoleSession(workItem.id, "Q", PROOFER);
      await c.message("headless", (m) => m.headless.state !== "working");
      const scratch = adapter.starts[0]?.scratch ?? "";
      expect(scratch.startsWith(join(temporary, "owlery-scratch-")), String(fail)).toBe(true);
      await gone(scratch, `the session ${fail === undefined ? "that finished" : `whose ${fail} failed`}`);
      // The finished session's work saw its folder.
      if (fail === undefined) expect(held).toEqual([true]);
    }
    const adapter = fakeAdapter({ delayMs: 60_000 });
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
    const headless = await d.startRoleSession(workItem.id, "Q", { role: "inspector", stage: "inspection" });
    await c.until(() => (adapter.starts.length === 1 ? true : undefined));
    const scratch = adapter.starts[0]?.scratch ?? "";
    expect(existsSync(scratch)).toBe(true);
    c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
    await c.message("headless", (m) => m.headless.state === "failed");
    await gone(scratch, "the stopped session");
  });

  it("starts no role's session where git names no repository's folder for its worktree, and says so (#127)", async () => {
    const adapter = fakeAdapter();
    const { daemon: d, c, workItem } = await withFramedWorkItem({ roleAdapter: adapter });
    rmSync(join(workItem.worktree, ".git"));
    // The sentence of each grant is a call (`role-grants.test.ts`); one role's session stays, listed and then failed.
    for (const pair of ROLE_STAGES.filter((stage) => stage.role === "proofer")) {
      const started = await d.startRoleSession(workItem.id, "Q", pair);
      const { headless } = await c.message("headless", (m) => m.headless.id === started.id && m.headless.state !== "working");
      const bound = "cannot be refused the repository's git folder";
      expect([headless.state, headless.error?.startsWith(`git named no repository's folder for the worktree, so the ${pair.role}'s commands ${bound}: `)], pair.role).toEqual(["failed", true]);
    }
    expect(adapter.starts).toEqual([]);
  });

  it("launches a role: the session starts as the pair it is given, every `headless` and a later `ready` carry the pair, and the answer names it", async () => {
    const { adapter, seen } = watched();
    const { daemon: d, clients, url, workItem } = await withWorkItem({ roleAdapter: adapter }, 2);
    const role = { role: "crafter", stage: "fix-pass" } as const;
    expect(await d.startRoleSession(workItem.id, "Which owl?", role)).toEqual({ id: 1, workItemId: workItem.id, prompt: "Which owl?", state: "working", answer: "", error: null, usage: null, startedAt: 1234, errorOutput: "", stopped: null, role, accountId: 0 });
    for (const c of clients) {
      const { headless } = await c.message("headless", (m) => m.headless.state === "finished");
      expect(headless.answer).toBe(`As the crafter at the stage fix-pass, you asked: "${withScratch("Which owl?", seen.started[0]?.scratch ?? "", "worktree")}"`);
      expect(told(c).map((h) => h.role)).toEqual([role, role, role]);
    }
    expect(seen.started).toEqual([expect.objectContaining({ prompt: withScratch("Which owl?", seen.started[0]?.scratch ?? "", "worktree"), cwd: workItem.worktree, role })]);
    expect((await (await client(url)).message("ready")).headless.map((h) => h.role)).toEqual([role]);
  });

  it("launches each pair the protocol lists", async () => {
    const { adapter, seen } = watched();
    const { daemon: d, c, workItem } = await withFramedWorkItem({ roleAdapter: adapter });
    expect(ROLE_STAGES).toEqual([
      { role: "framer", stage: "frame" },
      { role: "crafter", stage: "build" },
      { role: "proofer", stage: "round" },
      { role: "crafter", stage: "fix-pass" },
      { role: "inspector", stage: "inspection" },
      { role: "orchestrator", stage: "judgment" },
      { role: "settler", stage: "settle" },
    ]);
    for (const pair of ROLE_STAGES) expect((await d.startRoleSession(workItem.id, "Q", pair)).role).toEqual(pair);
    // Each run starts once git has named the repository's folder its commands write in or are refused, so the runs start in no set order.
    await c.until(() => (seen.started.length === ROLE_STAGES.length ? true : undefined));
    expect(seen.started.map((started) => started.role)).toEqual(expect.arrayContaining([...ROLE_STAGES]));
  });

  it("holds a role session to its limit and to a client's stop as any other", async () => {
    const { adapter, seen } = watched(fakeAdapter({ delayMs: 60_000 }));
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter, headlessLimitMs: 150 });
    const role = { role: "inspector", stage: "inspection" } as const;
    await d.startRoleSession(workItem.id, "Q", role);
    const limited = (await c.message("headless", (m) => m.headless.id === 1 && m.headless.state === "failed")).headless;
    expect([limited.stopped, limited.error, limited.role]).toEqual(["limit", "the session reached its time limit and was stopped", role]);
    // The session a request stops works on a daemon with no limit of the case's, which could end it before the request comes.
    const asked = await withWorkItem({ roleAdapter: adapter });
    const headless = await asked.daemon.startRoleSession(asked.workItem.id, "Q", role);
    asked.c.send({ type: "stopHeadless", requestId: 3, id: headless.id });
    const stopped = (await asked.c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed")).headless;
    expect([stopped.stopped, stopped.role]).toEqual(["request", role]);
    // The stop can arrive while git still names the repository's folder the inspector's commands are refused, before the run has started; the run is stopped once it starts.
    await until(() => (seen.stopped === 2 ? true : undefined), "both runs stopped", { read: () => seen.stopped });
  });

  it("carries the usage the adapter reports, takes the result's text as the whole answer, and nothing after it", async () => {
    const usage: Usage = { costUsd: 0.25, converted: false, models: [{ model: "owl-1", inputTokens: 10, outputTokens: 20, cacheReadTokens: null, cacheWriteTokens: 0, costUsd: 0.25 }] };
    const roleAdapter: RoleAdapter = {
      name: "priced",
      features: ["role-tools", "permission-requests"],
      notice: () => Promise.resolve(null),
      start: (_options, listener) => {
        setTimeout(() => {
          listener({ type: "text", text: "Let me look. " });
          listener({ type: "text", text: "An owl." });
          listener({ type: "result", text: "An owl.", isError: false, usage });
          listener({ type: "text", text: " And more." });
          listener({ type: "exit", exitCode: 0, errorOutput: "" });
        }, 0);
        return Promise.resolve({ stop: () => Promise.resolve(), answer: () => {} });
      },
    };
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    const { headless } = await c.message("headless", (m) => m.headless.state === "finished");
    expect(headless).toMatchObject({ answer: "An owl.", usage, error: null });
    // A wait that measures time on purpose: the result closes the answer, and the text that arrives after it, within this wait, changes nothing.
    await pause(100, "the text after the result");
    expect(told(c).map((h) => h.answer)).toEqual(["", "Let me look. ", "Let me look. An owl.", "An owl."]);
  });

  it("keeps the id and the model a session's adapter reports on its own record of the session, sends the id in the ledger's entry of the session alone, and the model in no message: not with the session, not in the ledger, and not in the lists of a client that connects later", async () => {
    const { daemon: d, url, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ session: () => ({ id: "s-kept-7f3", model: "owl-judge-9" }) }) });
    await d.startRoleSession(workItem.id, "Q", { role: "inspector", stage: "inspection" });
    const { headless } = await c.message("headless", (m) => m.headless.state === "finished");
    // No message carries the model the adapter reported, so the case reads the daemon's own record: the inspection's stage writes both values into the verdict block.
    const kept = (d as unknown as { headless: Map<number, { named: { id: string; model: string | null } | null }> }).headless.get(headless.id)?.named;
    expect(kept).toEqual({ id: "s-kept-7f3", model: "owl-judge-9" });
    const late = await client(url);
    expect((await late.message("ready")).headless.map((each) => each.id)).toEqual([headless.id]);
    const sent = JSON.stringify([...c.messages, ...late.messages]);
    for (const word of ["s-kept-7f3", "owl-judge-9"]) expect(sent, word).not.toContain(word);
    c.send({ type: "readLedger", requestId: 2, workItemId: workItem.id });
    const ledger = await c.message("ledger");
    expect(ledger.entries.map(({ session }) => session)).toEqual(["s-kept-7f3"]);
    expect(JSON.stringify(ledger)).not.toContain("owl-judge-9");
  });

  it("says a session failed, with the adapter's message, where the adapter does not start", async () => {
    const { daemon: d, clients, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ fail: "start" }) }, 2);
    expect((await d.startRoleSession(workItem.id, "Q", PROOFER)).state).toBe("working");
    for (const c of clients) {
      const { headless } = await c.message("headless", (m) => m.headless.state !== "working");
      expect(headless).toMatchObject({ id: 1, state: "failed", answer: "", error: "the fake adapter was told not to start", usage: null });
    }
  });

  it("says a session failed, with the result's text, where the result is an error", async () => {
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ fail: "result" }) });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    const { headless } = await c.message("headless", (m) => m.headless.state !== "working");
    expect(headless).toMatchObject({ state: "failed", answer: "", error: "the fake adapter was told to fail" });
    // A wait that measures time on purpose: the exit that follows the result changes nothing, and a message that told it would have arrived within it.
    await pause(100, "no message for the exit after the result");
    expect(told(c).map((h) => h.state)).toEqual(["working", "failed"]);
  });

  it("says a session failed, with the exit code, where the process exits without a result", async () => {
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ fail: "exit" }) });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    const { headless } = await c.message("headless", (m) => m.headless.state !== "working");
    expect(headless).toMatchObject({ state: "failed", answer: "", error: "the session exited with code 1 and gave no result" });
  });

  it("says a session failed, with the signal and no exit code, where a signal ended the process of its CLI before a result", async () => {
    const kept = realpathSync(mkdtempSync(join(tmpdir(), "owlery-role-signal-")));
    cleanups.push(() => removeFolder(kept));
    const cli = standIn(join(kept, "cli"), `${ANSWERS_A_LOOK}\nkill -KILL $$`);
    const shell = standIn(join(kept, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${cli}' '/usr/bin:/bin'`);
    const { daemon: d, c, workItem } = await withWorkItem({ bundleDir: BUNDLE, roleAdapter: claudeAdapter({ SHELL: shell, HOME: kept }, { bundleDir: BUNDLE, rulesDir: join(kept, "roles"), signature: SHELL_SIGNATURE }) });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    const { headless } = await c.message("headless", (m) => m.headless.state !== "working");
    expect(headless).toMatchObject({ state: "failed", answer: "", error: "the signal SIGKILL ended the session before it gave a result" });
  });

  it("tells nobody of the exit that follows a result", async () => {
    const { daemon: d, c, workItem } = await withWorkItem();
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    // A wait that measures time on purpose: a state told after `finished` would have arrived within it.
    await pause(100, "no state after finished");
    expect(told(c).map((h) => h.state)).toEqual(["working", "working", "finished"]);
  });

  it("lists a finished session, with its answer, to a client that connects later", async () => {
    const adapter = fakeAdapter();
    const { daemon: d, c, url, workItem } = await withWorkItem({ roleAdapter: adapter });
    await d.startRoleSession(workItem.id, "Remembered?", PROOFER);
    const { headless } = await c.message("headless", (m) => m.headless.state === "finished");
    c.socket.close();
    const later = await client(url);
    expect((await later.message("ready")).headless).toEqual([headless]);
    expect(headless).toEqual({ id: 1, workItemId: workItem.id, prompt: "Remembered?", state: "finished", answer: proofersAnswer(withScratch("Remembered?", adapter.starts[0]?.scratch ?? "")), error: null, usage: null, startedAt: 1234, errorOutput: "", stopped: null, role: PROOFER, accountId: 0 });
  });

  it("carries only the fields the protocol names, the adapter's name not among them, and a usage only with its mark", async () => {
    const usage: Usage = { costUsd: 0.5, converted: true, models: [{ model: "owl-1", inputTokens: 1, outputTokens: 2, cacheReadTokens: 3, cacheWriteTokens: 4, costUsd: 0.5 }] };
    const { daemon: d, c, url, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ usage: () => usage }) });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    const changed = await c.message("headless", (m) => m.headless.state === "finished");
    const ready = await (await client(url)).message("ready");
    const fields = ["accountId", "answer", "error", "errorOutput", "id", "prompt", "role", "startedAt", "state", "stopped", "usage", "workItemId"];
    expect(Object.keys(changed).sort()).toEqual(["headless", "type"]);
    for (const info of [...told(c), ready.headless[0]!]) expect(Object.keys(info).sort()).toEqual(fields);
    // The cost travels with whether it is a value converted at API prices, and nothing else of the agent's travels beside it.
    for (const info of [changed.headless, ready.headless[0]!]) {
      expect(info.usage).toEqual(usage);
      expect(Object.keys(info.usage!).sort()).toEqual(["converted", "costUsd", "models"]);
      expect(Object.keys(info.usage!.models[0]!).sort()).toEqual(["cacheReadTokens", "cacheWriteTokens", "costUsd", "inputTokens", "model", "outputTokens"]);
    }
    expect(JSON.stringify([changed, ...told(c), ready.headless])).not.toContain("fake");
  });

  it("refuses a session it cannot start with a sentence, and starts nothing", async () => {
    const { adapter, seen } = watched();
    const { daemon: d, c, url, workItem } = await withWorkItem({ roleAdapter: adapter });
    // The refusals of an account not kept and a gone folder are calls (`daemon-accounts.ts#AccountsSubject.accountSetting`, `work-item-start.test.ts`); the work item not listed and the empty prompt stay, with nothing started.
    await expect(d.startRoleSession(42, "Q", PROOFER)).rejects.toThrow("no work item 42");
    await expect(d.startRoleSession(workItem.id, " \n", PROOFER)).rejects.toThrow("asking needs a work item and a prompt");
    expect(seen.started).toEqual([]);
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    expect((await (await client(url)).message("ready")).headless).toEqual([]);
  });
});
