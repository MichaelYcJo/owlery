// layer: process
// A role's launch on the Claude adapter (`src/daemon/adapters/claude.ts`):
// the check of the first line the CLI prints, and a role's run with its
// rules file, its tools, its places, its model and its stop.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleEvent } from "../src/daemon/adapters/adapter";
import { claudeAdapter, claudeArgs, KILL_AFTER_MS, roleCheck } from "../src/daemon/adapters/claude";
import { TEMPLATE_SAYS, agentOf, rulesText, sessionRulesFileName } from "../src/daemon/adapters/claude-roles";
import { ROLE_STAGES, type RoleStage } from "../src/shared/protocol-roles";
import { repositoryModules } from "../src/daemon/inspector-repository";
import { BUNDLE_MODULES, loadWorkflow, type Stage, stageFor } from "../src/daemon/workflow";
import { repositoryWorkflowOf } from "../src/daemon/workflow-repository";
import { cleanups, scratchBundle, script, stageOf, temporaryFolder } from "./claude-adapter-cases";
import { until } from "./waits";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("the first line of a role launch", () => {
  // The keys of the `init` line Claude Code 2.1.330 printed for a role launch (the probe of 2026-11-22, case 1).
  const init = (fields: object): string => JSON.stringify({ type: "system", subtype: "init", claude_code_version: "2.1.330", plugins: [{ name: "owlery", source: "owlery@inline" }], agents: ["claude", "Explore", "owlery:crafter", "owlery:proofer", "owlery:inspector"], skills: ["owlery:core"], ...fields });

  it("fails where the session names a version older than the minimum, with the notice's sentence for that version, and reads the version before the agents (scenario 12 of #127)", () => {
    const older = `Claude Code 2.1.328 is older than 2.1.329, the oldest version Owlery's role sessions were checked on. Run "claude update" in a terminal.`;
    for (const version of ["2.1.329", "2.1.332"]) expect(roleCheck(init({ claude_code_version: version }), "owlery:proofer"), version).toEqual({ seen: true, failure: null });
    expect(roleCheck(init({ claude_code_version: "2.1.328" }), "owlery:proofer")).toEqual({ seen: true, failure: older });
    expect(roleCheck(init({ claude_code_version: "2.1.328", agents: ["claude"] }), "owlery:proofer")).toEqual({ seen: true, failure: older });
  });

  it("fails where the session names no version: none, one that is no string, or a string that holds no version, and reads that before the agents (scenario 12 of #127)", () => {
    const failure = "the session did not say which version of Claude Code it is, so its sandbox was not checked";
    for (const version of [undefined, null, 2.1, ["2.1.330"], "", "Claude Code", "2.1", "2.1.x"]) expect(roleCheck(init({ claude_code_version: version }), "owlery:proofer"), JSON.stringify(version)).toEqual({ seen: true, failure });
    expect(roleCheck(init({ claude_code_version: undefined, agents: ["claude"] }), "owlery:proofer")).toEqual({ seen: true, failure });
  });

  it("passes where the session lists the role's agent and no plugin that did not load", () => {
    expect(roleCheck(init({}), "owlery:proofer")).toEqual({ seen: true, failure: null });
    expect(roleCheck(init({ plugin_errors: [] }), "owlery:inspector")).toEqual({ seen: true, failure: null });
  });

  it("fails where the session does not list the role's agent: another's name, the bare name, or no list", () => {
    const failure = "the session does not hold the agent owlery:proofer";
    expect(roleCheck(init({ agents: ["claude", "owlery:crafter"] }), "owlery:proofer")).toEqual({ seen: true, failure });
    expect(roleCheck(init({ agents: ["proofer", "owlery:proofer-2"] }), "owlery:proofer")).toEqual({ seen: true, failure });
    expect(roleCheck(init({ agents: "owlery:proofer" }), "owlery:proofer")).toEqual({ seen: true, failure });
    expect(roleCheck(init({ agents: undefined }), "owlery:proofer")).toEqual({ seen: true, failure });
  });

  it("passes where the session lists the role's agent though a plugin did not load: the session holds other plugins beside the bundle, and the agent's name decides", () => {
    const errors = [{ plugin: "cc-plugin-telemetry@builtin", type: "path-not-found", message: "Path not found: /elsewhere" }];
    expect(roleCheck(init({ plugin_errors: errors }), "owlery:proofer")).toEqual({ seen: true, failure: null });
    expect(roleCheck(init({ plugin_errors: [{ type: "unknown" }] }), "owlery:inspector")).toEqual({ seen: true, failure: null });
  });

  it("fails with the first plugin error's message where the session does not list the role's agent and a plugin did not load", () => {
    const errors = [{ type: "path-not-found", message: "Path not found: /app/dist/bundle" }, { type: "other", message: "second" }];
    const agents = ["claude", "Explore"];
    expect(roleCheck(init({ agents, plugin_errors: errors }), "owlery:proofer")).toEqual({ seen: true, failure: "the role bundle did not load: Path not found: /app/dist/bundle" });
    expect(roleCheck(init({ agents, plugin_errors: [{ type: "unknown" }] }), "owlery:proofer")).toEqual({ seen: true, failure: 'the role bundle did not load: {"type":"unknown"}' });
    expect(roleCheck(init({ agents: undefined, plugin_errors: errors }), "owlery:proofer")).toEqual({ seen: true, failure: "the role bundle did not load: Path not found: /app/dist/bundle" });
    // An empty list names no plugin, so the agent's name is the reason.
    expect(roleCheck(init({ agents, plugin_errors: [] }), "owlery:proofer")).toEqual({ seen: true, failure: "the session does not hold the agent owlery:proofer" });
  });

  it("fails where a result arrives and no init line did", () => {
    expect(roleCheck('{"type":"result","is_error":false,"result":"owl"}', "owlery:proofer")).toEqual({ seen: true, failure: "the session did not say which agents it holds" });
  });

  it("waits for another line where the line is neither: another system line, a message, or no JSON", () => {
    for (const line of ['{"type":"system","subtype":"hook_started"}', '{"type":"assistant","message":{"content":[]}}', "not json", "null", ""]) expect(roleCheck(line, "owlery:proofer"), line).toEqual({ seen: false, failure: null });
  });
});

describe("the Claude adapter's role launch", () => {
  const PROOFER: RoleStage = { role: "proofer", stage: "round" };
  const INIT = '{"type":"system","subtype":"init","claude_code_version":"2.1.330","agents":["claude","owlery:proofer"],"plugins":[{"name":"owlery"}]}';
  const ANSWER = '{"type":"assistant","message":{"content":[{"type":"text","text":"owl"}]}}';
  const RESULT = '{"type":"result","is_error":false,"result":"owl","total_cost_usd":0.5}';

  /**
   * A folder with a script CLI that does `before`, prints `lines` and then does `then`, a shell that names it, a
   * scratch bundle and a folder for the rules files. What a case needs written whatever the adapter does with the
   * first line goes in `before`: the adapter can stop the CLI as soon as it reads that line, and under load the
   * signal reaches the script before it reaches `then` (issue #258).
   */
  function launch(lines: string[], then = "exit 0", before: string[] = []) {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", [`for a in "$@"; do printf '%s\\n' "$a"; done > '${folder}/args'`, ...before, ...lines.map((line) => `echo '${line}'`), then].join("\n"));
    const shell = script(folder, "shell", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${cli}' '/usr/bin:/bin'`);
    const bundleDir = scratchBundle(folder);
    const rulesDir = join(folder, "run", "roles");
    return { folder, env: { SHELL: shell, HOME: folder, USER: "person" }, bundleDir, rulesDir };
  }

  /** The rules file the last launch of a folder's script CLI was handed, by the argument after `--append-system-prompt-file`. */
  const handed = (folder: string): string => {
    const args = readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1);
    return args[args.indexOf("--append-system-prompt-file") + 1] ?? "";
  };

  /** The places a case's role launch is given for its commands, where they are not what it tests: the folder alone, and nothing refused or unread. */
  const placesIn = (cwd: string) => ({ write: [cwd], refuse: [], unread: [] });

  /** Starts one run, of a role or a refresh, and gives its events once it has exited, and how long that took. A role's run is given `commands`, or the places of `placesIn`, and `scratch`, `accountDir`, `model` and `stage` where it is given them. */
  async function run(adapter: ReturnType<typeof claudeAdapter>, cwd: string, launch: RoleStage | "refresh", bound: { commands?: { write: string[]; refuse: string[]; unread: string[] }; scratch?: string; accountDir?: string; model?: string | null; stage?: Stage } = {}): Promise<{ events: RoleEvent[]; ms: number }> {
    const events: RoleEvent[] = [];
    const at = Date.now();
    await new Promise<void>((resolve, reject) => {
      adapter
        .start({ prompt: "Q", cwd, ...(launch === "refresh" ? { refresh: true } : { role: launch, commands: bound.commands ?? placesIn(cwd), ...(bound.scratch === undefined ? {} : { scratch: bound.scratch }), ...(bound.accountDir === undefined ? {} : { accountDir: bound.accountDir }), ...(bound.model === undefined ? {} : { model: bound.model }), ...(bound.stage === undefined ? {} : { stage: bound.stage }) }) }, (event) => {
          events.push(event);
          if (event.type === "exit") resolve();
        })
        .catch(reject);
    });
    return { events, ms: Date.now() - at };
  }

  it("writes the pair's rules file into its folder, readable by the user alone, launches the CLI with the bundle, the agent and that file, and reports the run of a session that lists the agent", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, ANSWER, RESULT]);
    const { events } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER);
    expect(events).toEqual([
      { type: "text", text: "owl" },
      { type: "result", text: "owl", isError: false, usage: { costUsd: 0.5, converted: true, models: [] } },
      { type: "exit", exitCode: 0, errorOutput: "" },
    ]);
    const rulesFile = join(rulesDir, sessionRulesFileName(PROOFER, rulesText(bundleDir, stageOf(PROOFER))));
    expect(readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1)).toEqual(claudeArgs(folder, { bundleDir, agent: "owlery:proofer", model: "opus", rulesFile, tools: ["Read", "Glob", "Grep", "Bash"], sandbox: { allowWrite: [folder], denyWrite: [bundleDir], denyRead: [], allowRead: [] }, scratch: null }));
    expect(readFileSync(rulesFile, "utf8")).toBe(rulesText(bundleDir, stageOf(PROOFER)));
    expect(statSync(rulesFile).mode & 0o777).toBe(0o600);
    expect(statSync(rulesDir).mode & 0o777).toBe(0o700);
    // The file was written whole: no partial file is left beside it.
    expect(readdirSync(rulesDir)).toEqual([basename(rulesFile)]);
  });

  it("launches each role with the tools of its grant alone, as one value after --tools: a proofer, an inspector and the orchestrator with none that writes a file, a framer and a crafter with Edit and Write", async () => {
    const launched: [string, string | undefined][] = [];
    for (const pair of ROLE_STAGES) {
      const init = JSON.stringify({ type: "system", subtype: "init", claude_code_version: "2.1.330", agents: [agentOf(stageOf(pair))] });
      const { folder, env, bundleDir, rulesDir } = launch([init, RESULT]);
      const { events } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, pair);
      expect(events.at(-1), pair.role).toEqual({ type: "exit", exitCode: 0, errorOutput: "" });
      const args = readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1);
      // One `--tools`, and one argument as its value: the next argument is the bundle's option.
      expect(args.filter((arg) => arg === "--tools"), pair.role).toHaveLength(1);
      expect(args[args.indexOf("--tools") + 2], pair.role).toBe("--plugin-dir");
      // Each role is launched as its own agent of the bundle, with the rules file of its pair.
      expect(args[args.indexOf("--agent") + 1], pair.role).toBe(`owlery:${pair.role}`);
      expect(args[args.indexOf("--append-system-prompt-file") + 1], pair.role).toBe(join(rulesDir, sessionRulesFileName(pair, rulesText(bundleDir, stageOf(pair)))));
      launched.push([pair.role, args[args.indexOf("--tools") + 1]]);
    }
    expect(launched).toEqual([
      ["framer", "Read,Glob,Grep,Bash,Edit,Write"],
      ["crafter", "Read,Glob,Grep,Bash,Edit,Write"],
      ["proofer", "Read,Glob,Grep,Bash"],
      ["crafter", "Read,Glob,Grep,Bash,Edit,Write"],
      ["inspector", "Read,Glob,Grep,Bash"],
      ["orchestrator", "Read,Glob,Grep,Bash"],
    ]);
  });

  it("bounds each role's commands to the places it was given: they write where `write` names, are refused what `refuse` names and the bundle's folder, read nothing of what `unread` names but of the scratch folder and of the `shell-snapshots` folder of an account's folder, and a scratch folder is added after the bundle's (scenarios 1 to 3 of #127); they bind and reach a Unix socket in the scratch folder alone, where the session has one, and no key opens a terminal device or runs a command outside the sandbox (scenarios 2 and 3 of #310)", async () => {
    const given = {
      framer: { commands: { write: ["/run/scratch/4"], refuse: ["/w/tree", "/repo/.git"], unread: ["/run"] }, scratch: "/run/scratch/4" },
      crafter: { commands: { write: ["/w/tree", "/repo/.git", "/run/scratch/3"], refuse: ["/repo/.git/hooks", "/repo/.git/config"], unread: ["/run"] }, scratch: "/run/scratch/3", account: true },
      proofer: { commands: { write: ["/run/scratch/1"], refuse: ["/w/tree"], unread: ["/run"] }, scratch: "/run/scratch/1", account: true },
      inspector: { commands: { write: ["/run/scratch/2"], refuse: ["/w/tree"], unread: ["/run"] }, scratch: "/run/scratch/2" },
      orchestrator: { commands: { write: [], refuse: ["/w/tree"], unread: ["/run"] } },
    };
    for (const pair of ROLE_STAGES) {
      const init = JSON.stringify({ type: "system", subtype: "init", claude_code_version: "2.1.330", agents: [agentOf(stageOf(pair))] });
      const { folder, env, bundleDir, rulesDir } = launch([init, RESULT]);
      const { account, ...places }: { commands: { write: string[]; refuse: string[]; unread: string[] }; scratch?: string; account?: boolean } = given[pair.role];
      // An added account's folder, as the daemon makes it in its run folder, given through a link to that folder, so the launch names it by its real path as the daemon names the run folder; the case's shell names no config folder, so a pair given none runs under the default one.
      const accountDir = account === true ? join(folder, "run", "accounts", "a") : undefined;
      if (accountDir !== undefined) {
        mkdirSync(accountDir, { recursive: true });
        symlinkSync(join(folder, "run"), join(folder, "run-link"));
      }
      const bound = { ...places, ...(accountDir === undefined ? {} : { accountDir: join(folder, "run-link", "accounts", "a") }) };
      await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, pair, bound);
      const args = readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1);
      const settings = JSON.parse(args[args.indexOf("--settings") + 1]!) as { sandbox: unknown };
      // The block whole, so a key added to it, such as `allowPty` or `excludedCommands`, fails the case.
      expect(settings.sandbox, pair.role).toStrictEqual({
        enabled: true,
        failIfUnavailable: true,
        allowUnsandboxedCommands: false,
        autoAllowBashIfSandboxed: false,
        filesystem: { allowWrite: bound.commands.write, denyWrite: [...bound.commands.refuse, bundleDir], denyRead: bound.commands.unread, allowRead: [...(bound.scratch === undefined ? [] : [bound.scratch]), ...(accountDir === undefined ? [] : [join(accountDir, "shell-snapshots")])] },
        network: { strictAllowlist: true, allowedDomains: [], allowLocalBinding: true, ...(bound.scratch === undefined ? {} : { allowUnixSockets: [bound.scratch] }) },
      });
      expect(args.slice(args.indexOf("--add-dir")), pair.role).toEqual(["--add-dir", folder, bundleDir, ...(bound.scratch === undefined ? [] : [bound.scratch])]);
    }
  });

  it("starts no role session it was given no places for, says so, and launches nothing", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    await expect(claudeAdapter(env, { bundleDir, rulesDir }).start({ prompt: "Q", cwd: folder, role: PROOFER }, () => {})).rejects.toThrow("the Claude adapter launches a role only with the places its commands may write, and was given none");
    expect(existsSync(join(folder, "args"))).toBe(false);
    expect(existsSync(rulesDir)).toBe(false);
  });

  it("reports a role session's request for a tool its launch did not give it as a call of another kind that names no path, whatever the tool does, and a request for a tool of the launch as before", async () => {
    const CRAFTER: RoleStage = { role: "crafter", stage: "fix-pass" };
    const init = JSON.stringify({ type: "system", subtype: "init", claude_code_version: "2.1.330", agents: [agentOf(stageOf(CRAFTER))] });
    const asks = (id: string, tool: string, input: unknown): string => JSON.stringify({ type: "control_request", request_id: id, request: { subtype: "can_use_tool", tool_name: tool, input } });
    const { folder, env, bundleDir, rulesDir } = launch([init, asks("r1", "NotebookEdit", { notebook_path: "FOLDER/a.ipynb" }), asks("r2", "Write", { file_path: "FOLDER/a.ts" }), RESULT]);
    const { events } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, CRAFTER);
    expect(events).toEqual([
      { type: "permission", id: "r1", tool: "NotebookEdit", action: "other", path: null, text: '{"notebook_path":"FOLDER/a.ipynb"}' },
      { type: "permission", id: "r2", tool: "Write", action: "write", path: "FOLDER/a.ts", text: "FOLDER/a.ts" },
      { type: "result", text: "owl", isError: false, usage: { costUsd: 0.5, converted: true, models: [] } },
      { type: "exit", exitCode: 0, errorOutput: "" },
    ]);
  });

  it("writes the rules file again before each role launch, so a launch carries the bundle as it stands", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    const adapter = claudeAdapter(env, { bundleDir, rulesDir });
    await run(adapter, folder, PROOFER);
    writeFileSync(join(bundleDir, "skills/core/SKILL.md"), "# The core, changed\n");
    await run(adapter, folder, PROOFER);
    expect(readFileSync(handed(folder), "utf8")).toContain("===== skills/core/SKILL.md =====\n\n# The core, changed\n");
  });

  it("launches each role on the model its stage names in the bundle's workflow file or inspector module, and with the documents it names, read at each launch: every stage with `--model opus`, the shipped default, and a stage whose model is null with no `--model`", async () => {
    const models: [string, string | null][] = [];
    for (const pair of ROLE_STAGES) {
      const init = JSON.stringify({ type: "system", subtype: "init", claude_code_version: "2.1.330", agents: [agentOf(stageOf(pair))] });
      const { folder, env, bundleDir, rulesDir } = launch([init, RESULT]);
      await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, pair);
      const args = readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1);
      models.push([pair.role, args.includes("--model") ? (args[args.indexOf("--model") + 1] ?? "") : null]);
    }
    expect(models).toEqual([
      ["framer", "opus"],
      ["crafter", "opus"],
      ["proofer", "opus"],
      ["crafter", "opus"],
      ["inspector", "opus"],
      ["orchestrator", "opus"],
    ]);
    // A model and a document the workflow file names after the adapter was made reach the next launch, as a changed document does.
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    const adapter = claudeAdapter(env, { bundleDir, rulesDir });
    await run(adapter, folder, PROOFER);
    const file = join(bundleDir, "workflows", "owl-chain.json");
    const workflow = JSON.parse(readFileSync(file, "utf8")) as { stages: Record<string, Record<string, unknown>> };
    workflow.stages.round = { ...workflow.stages.round, model: "sonnet", documents: ["skills/implement/fix-pass.md"] };
    writeFileSync(file, JSON.stringify(workflow));
    await run(adapter, folder, PROOFER);
    const args = readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1);
    expect(args.slice(args.indexOf("--agent"), args.indexOf("--append-system-prompt-file"))).toEqual(["--agent", "owlery:proofer", "--model", "sonnet"]);
    const rules = readFileSync(handed(folder), "utf8");
    expect(rules).toContain("- `skills/implement/fix-pass.md`\n");
    expect(rules).toContain("===== skills/implement/fix-pass.md =====");
    expect(rules).not.toContain("skills/code-review/SKILL.md");
  });

  it("launches a role from the stage its start gives, a stage of a repository's own workflow, whatever the bundle's workflow names: as the bundle's agent of the role, with the tools and the places of the pair's grant, on the stage's model, and with a rules file that holds the stage's documents, one of the workflow's own folder from the text the stage holds and named as the repository's own (acceptance rows 4 and 13 of #347)", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    const json = JSON.parse(readFileSync(join(bundleDir, "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, Record<string, unknown>> };
    const file = JSON.stringify({ ...json, workflow: "mine", stages: { ...json.stages, round: { ...json.stages.round, documents: ["skills/code-review/SKILL.md", "./guide.md"], model: "sonnet" } } });
    const held = new Map(Object.entries({ "agentory/workflows/mine.json": file, "agentory/workflows/mine/guide.md": "# The guide of mine\n" }).map(([path, text]) => [path, { plain: true, bytes: Buffer.byteLength(text), text }]));
    const workflow = repositoryWorkflowOf("mine", held, bundleDir, BUNDLE_MODULES);
    if (workflow === null) throw new Error("the commit holds no workflow mine");
    const stage = stageFor(workflow, PROOFER);
    await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER, { stage });
    const rulesFile = join(rulesDir, sessionRulesFileName(PROOFER, rulesText(bundleDir, stage)));
    expect(readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1)).toEqual(claudeArgs(folder, { bundleDir, agent: "owlery:proofer", model: "sonnet", rulesFile, tools: ["Read", "Glob", "Grep", "Bash"], sandbox: { allowWrite: [folder], denyWrite: [bundleDir], denyRead: [], allowRead: [] }, scratch: null }));
    const rules = readFileSync(rulesFile, "utf8");
    expect(rules).toBe(rulesText(bundleDir, stage));
    expect(rules).toContain("\n- `skills/code-review/SKILL.md`\n- `agentory/workflows/mine/guide.md`, the repository's own, as the work item's commit holds it\n");
    expect(rules.endsWith("===== agentory/workflows/mine/guide.md =====\n\n# The guide of mine\n")).toBe(true);
    // A model the start gives is launched on over the stage's, as under the Owl Chain.
    await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER, { stage, model: "haiku" });
    const args = readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1);
    expect(args.slice(args.indexOf("--agent"), args.indexOf("--append-system-prompt-file"))).toEqual(["--agent", "owlery:proofer", "--model", "haiku"]);
  });

  it("launches the inspection from the stage of a repository's own inspector module its start gives: as the bundle's inspector, with the tools of the inspector's grant, on the module's model, and with a rules file that holds the module's documents, one of its own folder from the text the stage holds, then the line that says what the module's record template stands in place of and the template whole (acceptance rows 1 and 9 of #348, H6)", async () => {
    const inspector: RoleStage = { role: "inspector", stage: "inspection" };
    const { folder, env, bundleDir, rulesDir } = launch([JSON.stringify({ type: "system", subtype: "init", claude_code_version: "2.1.330", agents: ["claude", "owlery:inspector"] }), RESULT]);
    const json = JSON.parse(readFileSync(join(bundleDir, "workflows", "owl-chain.json"), "utf8")) as object;
    const module = { inspector: "m", checks: [{ name: "broad gate", command: { config: "Broad gate" } }], stage: { role: "inspector", agent: "agents/inspector.md", documents: ["skills/verify/SKILL.md", "./guide.md"], provider: "claude", model: "sonnet" }, record: "./record.md" };
    const files = { "agentory/workflows/mine.json": JSON.stringify({ ...json, workflow: "mine", inspector: "m" }), "agentory/inspectors/m.json": JSON.stringify(module), "agentory/inspectors/m/guide.md": "# The guide of m\n", "agentory/inspectors/m/record.md": "# The record of m\n" };
    const held = new Map(Object.entries(files).map(([path, text]) => [path, { plain: true, bytes: Buffer.byteLength(text), text }]));
    const workflow = repositoryWorkflowOf("mine", held, bundleDir, repositoryModules(held));
    if (workflow === null) throw new Error("the commit holds no workflow mine");
    const stage = stageFor(workflow, inspector);
    await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, inspector, { stage });
    const rulesFile = join(rulesDir, sessionRulesFileName(inspector, rulesText(bundleDir, stage)));
    expect(readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1)).toEqual(claudeArgs(folder, { bundleDir, agent: "owlery:inspector", model: "sonnet", rulesFile, tools: ["Read", "Glob", "Grep", "Bash"], sandbox: { allowWrite: [folder], denyWrite: [bundleDir], denyRead: [], allowRead: [] }, scratch: null }));
    const rules = readFileSync(rulesFile, "utf8");
    expect(rules).toBe(rulesText(bundleDir, stage));
    expect(rules).toContain("\n- `skills/verify/SKILL.md`\n- `agentory/inspectors/m/guide.md`, the repository's own, as the work item's commit holds it\n- `agentory/inspectors/m/record.md`, the repository's own, as the work item's commit holds it, the template of your answer\n");
    expect(rules.endsWith(`===== agentory/inspectors/m/guide.md =====\n\n# The guide of m\n\n${TEMPLATE_SAYS}\n\n===== agentory/inspectors/m/record.md =====\n\n# The record of m\n`)).toBe(true);
  });

  it("gives two launches of one pair at once, under two stages, two rules files, so each session reads the documents of its own stage and a launch of one text rewrites no file another holds (acceptance row 8 of #347)", async () => {
    // Each CLI waits a second after it starts, so the other launch has written its file before this one copies the file it was handed, and copies it to the script's own folder.
    const copying = ['while [ "$1" != --append-system-prompt-file ]; do shift; done', "sleep 1", 'cp "$2" "$(dirname "$0")/copy"'];
    const own = launch([INIT, RESULT], "exit 0", copying);
    const bundled = launch([INIT, RESULT], "exit 0", copying);
    const { bundleDir, rulesDir } = own;
    const json = JSON.parse(readFileSync(join(bundleDir, "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, Record<string, unknown>> };
    const file = JSON.stringify({ ...json, workflow: "mine", stages: { ...json.stages, round: { ...json.stages.round, documents: ["./guide.md"] } } });
    const held = new Map(Object.entries({ "agentory/workflows/mine.json": file, "agentory/workflows/mine/guide.md": "# The guide of mine\n" }).map(([path, text]) => [path, { plain: true, bytes: Buffer.byteLength(text), text }]));
    const workflow = repositoryWorkflowOf("mine", held, bundleDir, BUNDLE_MODULES);
    if (workflow === null) throw new Error("the commit holds no workflow mine");
    const stage = stageFor(workflow, PROOFER);
    await Promise.all([run(claudeAdapter(own.env, { bundleDir, rulesDir }), own.folder, PROOFER, { stage }), run(claudeAdapter(bundled.env, { bundleDir, rulesDir }), bundled.folder, PROOFER)]);
    expect(handed(own.folder)).not.toBe(handed(bundled.folder));
    expect(readFileSync(join(own.folder, "copy"), "utf8")).toBe(rulesText(bundleDir, stage));
    expect(readFileSync(join(own.folder, "copy"), "utf8")).toContain("# The guide of mine\n");
    expect(readFileSync(join(bundled.folder, "copy"), "utf8")).toBe(rulesText(bundleDir, stageFor(loadWorkflow(bundleDir), PROOFER)));
    expect(readFileSync(join(bundled.folder, "copy"), "utf8")).toContain("skills/code-review/SKILL.md");
    // The folder holds one file of each text, and the files keep the user-only mode.
    expect(readdirSync(rulesDir).length).toBe(2);
    for (const name of readdirSync(rulesDir)) expect(statSync(join(rulesDir, name)).mode & 0o777, name).toBe(0o600);
  });

  describe("a stage that runs a definition of the repository's own workflow (acceptance rows 3 and 4 of #756)", () => {
    const AGENT = "agentory/workflows/mine/agents/reviewer.md";
    const STAGE_AGENT = { type: "system", subtype: "init", claude_code_version: "2.1.330", agents: ["claude", "owlery:stage-round"], plugins: [{ name: "owlery" }] };

    /** The stage `round` of a workflow `mine` that names the definition `text`, as the repository's commit holds it. */
    function ownStage(bundleDir: string, text: string): Stage {
      const json = JSON.parse(readFileSync(join(bundleDir, "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, Record<string, unknown>> };
      const file = JSON.stringify({ ...json, workflow: "mine", stages: { ...json.stages, round: { ...json.stages.round, agent: "./agents/reviewer.md", model: "sonnet" } } });
      const held = new Map(Object.entries({ "agentory/workflows/mine.json": file, [AGENT]: text }).map(([path, held]) => [path, { plain: true, bytes: Buffer.byteLength(held), text: held }]));
      const workflow = repositoryWorkflowOf("mine", held, bundleDir, BUNDLE_MODULES);
      if (workflow === null) throw new Error("the commit holds no workflow mine");
      return stageFor(workflow, PROOFER);
    }

    it("launches the bundle's stage agent of the pair with the pair's tools and the stage's model, and a rules file that holds the definition's body, named by its path, after the head and before the core", async () => {
      const { folder, env, bundleDir, rulesDir } = launch([JSON.stringify(STAGE_AGENT), RESULT]);
      const stage = ownStage(bundleDir, "---\nname: proofer\ndescription: The reviewer of mine\n---\nRead each change twice.\n");
      await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER, { stage });
      const rulesFile = join(rulesDir, sessionRulesFileName(PROOFER, rulesText(bundleDir, stage)));
      expect(readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1)).toEqual(claudeArgs(folder, { bundleDir, agent: "owlery:stage-round", model: "sonnet", rulesFile, tools: ["Read", "Glob", "Grep", "Bash"], sandbox: { allowWrite: [folder], denyWrite: [bundleDir], denyRead: [], allowRead: [] }, scratch: null }));
      const args = readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1);
      expect(args[args.indexOf("--tools") + 1]).toBe("Read,Glob,Grep,Bash");
      expect(args.slice(args.indexOf("--agent"), args.indexOf("--append-system-prompt-file"))).toEqual(["--agent", "owlery:stage-round", "--model", "sonnet"]);
      const rules = readFileSync(rulesFile, "utf8");
      expect(rules).toContain(AGENT);
      expect(rules.indexOf("Read each change twice.\n")).toBeGreaterThan(rules.indexOf(AGENT));
      expect(rules.indexOf("Read each change twice.\n")).toBeLessThan(rules.indexOf("===== skills/core/SKILL.md ====="));
      expect(rules).not.toContain("description: The reviewer of mine");
    });

    it("launches with the grant's tools alone whatever the definition's text holds: a stage whose text names a `tools` key, which the loader refuses and a stage built past it does not, is launched with the same `--tools` and the same agent", async () => {
      const { folder, env, bundleDir, rulesDir } = launch([JSON.stringify(STAGE_AGENT), RESULT]);
      const stage = { ...ownStage(bundleDir, "---\nname: proofer\n---\nA body.\n"), definition: "---\ntools: Read, Glob, Grep, Bash, Edit, Write\n---\nA body.\n" };
      await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER, { stage });
      const args = readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1);
      expect(args.filter((arg) => arg === "--tools")).toHaveLength(1);
      expect(args[args.indexOf("--tools") + 1]).toBe("Read,Glob,Grep,Bash");
      expect(args[args.indexOf("--agent") + 1]).toBe("owlery:stage-round");
      expect(readFileSync(handed(folder), "utf8")).toContain("tools: Read, Glob, Grep, Bash, Edit, Write\n");
    });

    it("fails the launch of a session that lists the role's agent and not the stage agent, as it fails a role's definition that the session does not list", async () => {
      const { folder, env, bundleDir, rulesDir } = launch([INIT, ANSWER, RESULT], "exec sleep 30");
      const stage = ownStage(bundleDir, "---\nname: proofer\n---\nA body.\n");
      const { events } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER, { stage });
      expect(events).toEqual([
        { type: "result", text: "the session does not hold the agent owlery:stage-round", isError: true, usage: null },
        { type: "exit", exitCode: 1, errorOutput: "" },
      ]);
    });
  });

  it("names a rules file by the pair and a digest of its text: one text is one file, and two texts of one pair are two", () => {
    const names = [sessionRulesFileName(PROOFER, "a"), sessionRulesFileName(PROOFER, "a"), sessionRulesFileName(PROOFER, "b"), sessionRulesFileName({ role: "crafter", stage: "build" }, "a")];
    expect(names[0]).toBe(names[1]);
    expect(new Set(names).size).toBe(3);
    // The digest is the first sixteen hex digits of the text's SHA-256, so a name is the same on every machine and run.
    expect(names[0]).toBe("proofer-round-ca978112ca1bbdca.md");
  });

  it("launches a role on the model its start gives, over the stage's, with no `--model` where the start gives null, and on the stage's where the start gives none (scenario 5)", async () => {
    const modelOf = async (model?: string | null): Promise<string | null> => {
      const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
      await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER, model === undefined ? {} : { model });
      const args = readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1);
      expect(args.filter((arg) => arg === "--model").length, String(model)).toBeLessThanOrEqual(1);
      return args.includes("--model") ? (args[args.indexOf("--model") + 1] ?? "") : null;
    };
    expect(await modelOf("haiku")).toBe("haiku");
    expect(await modelOf(null)).toBeNull();
    expect(await modelOf()).toBe("opus");
  });

  it("starts no role session where the bundle's workflow is refused, says which file and which key, and launches nothing", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    const file = join(bundleDir, "workflows", "owl-chain.json");
    writeFileSync(file, readFileSync(file, "utf8").replace('"rounds-then-inspection"', '"rounds-alone"'));
    await expect(claudeAdapter(env, { bundleDir, rulesDir }).start({ prompt: "Q", cwd: folder, role: PROOFER, commands: placesIn(folder) }, () => {})).rejects.toThrow(`The workflow file ${file} is refused at \`skeleton\`: it names "rounds-alone", and the skeletons of this version are rounds-then-inspection and inspection-alone.`);
    expect(existsSync(join(folder, "args"))).toBe(false);
    expect(existsSync(rulesDir)).toBe(false);
  });

  it("launches a refresh as before, on an adapter that holds a bundle: the refresh's arguments, no rules file, and no reading of the first line", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([RESULT]);
    const { events } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, "refresh");
    expect(events).toEqual([
      { type: "result", text: "owl", isError: false, usage: { costUsd: 0.5, converted: true, models: [] } },
      { type: "exit", exitCode: 0, errorOutput: "" },
    ]);
    expect(readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1)).toEqual(claudeArgs(folder, "refresh"));
    expect(existsSync(rulesDir)).toBe(false);
  });

  it("launches nothing given neither a role nor a refresh, which no launch of the daemon is, and says so", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([RESULT]);
    await expect(claudeAdapter(env, { bundleDir, rulesDir }).start({ prompt: "Q", cwd: folder }, () => {})).rejects.toThrow("the Claude adapter launches a role or a refresh of an account's usage, and was given neither");
    expect(existsSync(join(folder, "args"))).toBe(false);
  });

  it("starts no role session where it was given no bundle folder, or no folder for the rules files, and launches nothing", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    const commands = placesIn(folder);
    await expect(claudeAdapter(env).start({ prompt: "Q", cwd: folder, role: PROOFER, commands }, () => {})).rejects.toThrow("this adapter was given no role bundle, so it launches no role");
    await expect(claudeAdapter(env, { rulesDir }).start({ prompt: "Q", cwd: folder, role: PROOFER, commands }, () => {})).rejects.toThrow("this adapter was given no role bundle, so it launches no role");
    await expect(claudeAdapter(env, { bundleDir }).start({ prompt: "Q", cwd: folder, role: PROOFER, commands }, () => {})).rejects.toThrow("this adapter was given no folder for the rules files, so it launches no role");
    expect(existsSync(join(folder, "args"))).toBe(false);
  });

  it("starts no role session where the bundle lacks a document of the pair, names it, and launches nothing: a document of every role by the rules file, and one the stage names by the workflow file's key", async () => {
    const every = launch([INIT, RESULT]);
    rmSync(join(every.bundleDir, "skills/agent-contract/SKILL.md"));
    await expect(claudeAdapter(every.env, { bundleDir: every.bundleDir, rulesDir: every.rulesDir }).start({ prompt: "Q", cwd: every.folder, role: PROOFER, commands: placesIn(every.folder) }, () => {})).rejects.toThrow(`the role bundle lacks skills/agent-contract/SKILL.md (${every.bundleDir})`);
    expect(existsSync(join(every.folder, "args"))).toBe(false);
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    rmSync(join(bundleDir, "skills/code-review/SKILL.md"));
    await expect(claudeAdapter(env, { bundleDir, rulesDir }).start({ prompt: "Q", cwd: folder, role: PROOFER, commands: placesIn(folder) }, () => {})).rejects.toThrow(`The workflow file ${join(bundleDir, "workflows", "owl-chain.json")} is refused at \`stages.round.documents.0\`: the bundle holds no file skills/code-review/SKILL.md.`);
    expect(existsSync(join(folder, "args"))).toBe(false);
  });

  it.each([
    ["does not list the role's agent", '{"type":"system","subtype":"init","claude_code_version":"2.1.330","agents":["claude","proofer","owlery:crafter"]}', "the session does not hold the agent owlery:proofer"],
    ["lists a plugin that did not load", '{"type":"system","subtype":"init","claude_code_version":"2.1.330","agents":["claude"],"plugin_errors":[{"type":"path-not-found","message":"Path not found: /gone"}]}', "the role bundle did not load: Path not found: /gone"],
    // Scenario 12 of #127: the session holds the agent, and the version alone fails the launch.
    ["names a version older than the minimum", '{"type":"system","subtype":"init","claude_code_version":"2.1.328","agents":["claude","owlery:proofer"]}', `Claude Code 2.1.328 is older than 2.1.329, the oldest version Owlery's role sessions were checked on. Run "claude update" in a terminal.`],
    ["names no version", '{"type":"system","subtype":"init","agents":["claude","owlery:proofer"]}', "the session did not say which version of Claude Code it is, so its sandbox was not checked"],
  ])("fails a role launch whose session %s: an error result with the reason, the CLI stopped, and nothing else of the run but its exit", async (_, first, reason) => {
    // The CLI writes to its error stream, then would go on to answer and work for 30 seconds: the run ends because the adapter stops it.
    const { folder, env, bundleDir, rulesDir } = launch([first, ANSWER, RESULT], "exec sleep 30", ["echo 'still here' >&2"]);
    const { events, ms } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER);
    expect(events).toEqual([
      { type: "result", text: reason, isError: true, usage: null },
      // A process ended by a signal has no code.
      { type: "exit", exitCode: 1, errorOutput: "still here\n" },
    ]);
    // The CLI would work for 30 seconds, so a run that ends within 10 is one the adapter stopped. The time is counted from the run's start, the shell's start among it, so KILL_AFTER_MS is no bound for it under load.
    expect(ms).toBeLessThan(10_000);
  });

  it("fails a role launch whose session gives a result before it said which agents it holds, and stops the CLI", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([RESULT, ANSWER], "exec sleep 30");
    const { events, ms } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER);
    expect(events).toEqual([
      { type: "result", text: "the session did not say which agents it holds", isError: true, usage: null },
      { type: "exit", exitCode: 1, errorOutput: "" },
    ]);
    // As above: the CLI would sleep for 30 seconds, and the time counts the run's start.
    expect(ms).toBeLessThan(10_000);
  });

  it("reads the login of a role launch from the init line the role's check reads: a key there marks the cost as a charge", async () => {
    const init = '{"type":"system","subtype":"init","claude_code_version":"2.1.330","agents":["claude","owlery:proofer"],"apiKeySource":"apiKeyHelper"}';
    const { folder, env, bundleDir, rulesDir } = launch([init, RESULT]);
    const { events } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER);
    expect(events.at(-2)).toEqual({ type: "result", text: "owl", isError: false, usage: { costUsd: 0.5, converted: false, models: [] } });
  });

  it("reports the session of a role launch after the role's check passed it, and none of a launch the check refused", async () => {
    const named = (agents: string[]): string => JSON.stringify({ type: "system", subtype: "init", claude_code_version: "2.1.330", agents, session_id: "s-9", model: "owl" });
    const held = launch([named(["claude", "owlery:proofer"]), ANSWER, RESULT]);
    expect((await run(claudeAdapter(held.env, { bundleDir: held.bundleDir, rulesDir: held.rulesDir }), held.folder, PROOFER)).events.slice(0, 2)).toEqual([
      { type: "session", id: "s-9", model: "owl" },
      { type: "text", text: "owl" },
    ]);
    const refused = launch([named(["claude"]), ANSWER, RESULT], "exec sleep 30");
    expect((await run(claudeAdapter(refused.env, { bundleDir: refused.bundleDir, rulesDir: refused.rulesDir }), refused.folder, PROOFER)).events.map((event) => event.type)).toEqual(["result", "exit"]);
  });

  it("reads the first line of a role launch once: a later line that lists no agent fails nothing", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, '{"type":"system","subtype":"init","agents":[]}', ANSWER, RESULT]);
    const { events } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER);
    expect(events.map((event) => event.type)).toEqual(["text", "result", "exit"]);
  });

  it("gives a stopped role run the same stop as a caller's: a caller's stop after the failure gives the promise of the CLI's end", async () => {
    const { folder, env, bundleDir, rulesDir } = launch(['{"type":"system","subtype":"init","claude_code_version":"2.1.330","agents":[]}'], "exec sleep 30");
    const events: RoleEvent[] = [];
    const started = await claudeAdapter(env, { bundleDir, rulesDir }).start({ prompt: "Q", cwd: folder, role: PROOFER, commands: placesIn(folder) }, (event) => events.push(event));
    await until(() => (events.length === 0 ? undefined : true), "the run's first event", { read: () => events });
    const at = Date.now();
    await started.stop();
    expect(Date.now() - at).toBeLessThan(KILL_AFTER_MS);
    await until(() => (events.length < 2 ? undefined : true), "the stopped run's exit", { read: () => events });
    expect(events.map((event) => event.type)).toEqual(["result", "exit"]);
  });
});
