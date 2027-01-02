// layer: process
// A role's launch on the Claude adapter (`src/daemon/adapters/claude.ts`): a
// role's run on a stand-in CLI with its rules file, its tools, its places,
// its model and its stop, and the run the check of its first line fails. The
// check of a first line given as text, the name of a rules file and the
// refusals of a launch that starts nothing are
// `claude-role-decisions.test.ts`'s.
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleEvent, RoleStart } from "../src/daemon/adapters/adapter";
import { claudeAdapter, claudeArgs, KILL_AFTER_MS } from "../src/daemon/adapters/claude";
import { TEMPLATE_SAYS, agentOf, rulesDigest, rulesText, sessionRulesFileName } from "../src/daemon/adapters/claude-roles";
import { ROLE_STAGES, type RoleStage } from "../src/shared/protocol-roles";
import { repositoryModules } from "../src/daemon/inspector-repository";
import { BUNDLE_MODULES, loadWorkflow, type Stage, stageFor } from "../src/daemon/workflow";
import { repositoryWorkflowOf } from "../src/daemon/workflow-repository";
import { namesIn } from "../src/daemon/session-path";
import { cleanups, scratchBundle, script, stageOf, temporaryFolder } from "./claude-adapter-cases";
import { ANSWERS_A_LOOK, SHELL_SIGNATURE } from "./claude-look-cases";
import { recordReading } from "./recorded-times";
import { git, temporaryRepository } from "./repositories";
import { STATE_MS, until } from "./waits";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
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

  /** The places a case's role launch is given for its commands, where they are not what it tests: the folder alone, nothing refused, unread or read again, and no folder of its own. */
  const placesIn = (cwd: string) => ({ write: [cwd], refuse: [], unread: [], again: [], own: [] });

  /** The reads a launch adds for Claude Code's own places where the home is `folder`, the shell names no config folder and the session is given no account: `.claude.json` and `.claude` of the home, less its shell snapshots. */
  const ownReads = (folder: string) => ({ denyRead: [join(folder, ".claude.json"), join(folder, ".claude")], allowRead: [join(folder, ".claude", "shell-snapshots")] });

  /** The reads the last launch of a folder's script CLI refused and gave back. */
  const readsOf = (folder: string): { denyRead: string[]; allowRead: string[] } => {
    const args = readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1);
    return (JSON.parse(args[args.indexOf("--settings") + 1]!) as { sandbox: { filesystem: { denyRead: string[]; allowRead: string[] } } }).sandbox.filesystem;
  };

  /** Starts one run, of a role or a refresh, and gives its events once it has exited, and how long that took. A role's run is given `commands`, or the places of `placesIn`, and `scratch`, `accountDir`, `model` and `stage` where it is given them. */
  async function run(adapter: ReturnType<typeof claudeAdapter>, cwd: string, launch: RoleStage | "refresh", bound: { commands?: NonNullable<RoleStart["commands"]>; scratch?: string; accountDir?: string; model?: string | null; stage?: Stage; budgetUsd?: number; resume?: RoleStart["resume"] } = {}): Promise<{ events: RoleEvent[] }> {
    const events: RoleEvent[] = [];
    await new Promise<void>((resolve, reject) => {
      adapter
        .start({ prompt: "Q", cwd, ...(launch === "refresh" ? { refresh: true } : { role: launch, commands: bound.commands ?? placesIn(cwd), ...(bound.scratch === undefined ? {} : { scratch: bound.scratch }), ...(bound.accountDir === undefined ? {} : { accountDir: bound.accountDir }), ...(bound.model === undefined ? {} : { model: bound.model }), ...(bound.stage === undefined ? {} : { stage: bound.stage }), ...(bound.budgetUsd === undefined ? {} : { budgetUsd: bound.budgetUsd }), ...(bound.resume === undefined ? {} : { resume: bound.resume }) }) }, (event) => {
          events.push(event);
          if (event.type === "exit") resolve();
        })
        .catch(reject);
    });
    return { events };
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
    expect(readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1)).toEqual(claudeArgs(folder, { bundleDir, agent: "owlery:proofer", model: "opus", rulesFile, tools: ["Read", "Glob", "Grep", "Bash"], sandbox: { allowWrite: [folder], denyWrite: [bundleDir], ...ownReads(folder) }, scratch: null }));
    expect(readFileSync(rulesFile, "utf8")).toBe(rulesText(bundleDir, stageOf(PROOFER)));
    expect(statSync(rulesFile).mode & 0o777).toBe(0o600);
    expect(statSync(rulesDir).mode & 0o777).toBe(0o700);
    // The file was written whole: no partial file is left beside it.
    expect(readdirSync(rulesDir)).toEqual([basename(rulesFile)]);
  });

  it("names on a role's run the digest of the rules file it launched with, the definition its stage runs, the bundle's file or the repository's own, and the version it was given, and none on a refresh (S1)", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    const adapter = claudeAdapter(env, { bundleDir, rulesDir, version: "0.17.0" });
    const rulesOf = async (start: Parameters<typeof adapter.start>[0], given = adapter): Promise<string | undefined> => {
      const events: RoleEvent[] = [];
      const started = await given.start(start, (event) => events.push(event));
      await until(() => (events.some((event) => event.type === "exit") ? true : undefined), "the run's exit", { read: () => events });
      return started.rules;
    };
    const bundled = stageOf(PROOFER);
    const own: Stage = { ...bundled, definition: "The repository's own proofer.\n" };
    const role = { prompt: "Q", cwd: folder, role: PROOFER, commands: placesIn(folder) };
    expect(await rulesOf({ ...role, stage: bundled })).toBe(rulesDigest(rulesText(bundleDir, bundled), readFileSync(join(bundleDir, "agents/proofer.md"), "utf8"), "0.17.0"));
    expect(await rulesOf({ ...role, stage: own })).toBe(rulesDigest(rulesText(bundleDir, own), "The repository's own proofer.\n", "0.17.0"));
    expect(await rulesOf({ prompt: "Q", cwd: folder, refresh: true })).toBeUndefined();
    // The adapter names the same digest before a start, and none where it cannot read the rules (H4 of #1794).
    expect([adapter.rulesOf!(PROOFER, bundled), adapter.rulesOf!(PROOFER, own), adapter.rulesOf!(PROOFER)]).toEqual([await rulesOf({ ...role, stage: bundled }), await rulesOf({ ...role, stage: own }), await rulesOf(role)]);
    // With no version, which stands for the documents of the bundle a step opens later, it names none before a start or on its run.
    const unversioned = claudeAdapter(env, { bundleDir, rulesDir });
    expect(unversioned.rulesOf!(PROOFER, bundled)).toBeNull();
    expect(await rulesOf({ ...role, stage: bundled }, unversioned)).toBeUndefined();
    expect([claudeAdapter(env, {}).rulesOf!(PROOFER), claudeAdapter(env, { bundleDir: join(folder, "gone"), rulesDir }).rulesOf!(PROOFER)]).toEqual([null, null]);
  });

  it("launches a role with the start's dollar cap as `--max-budget-usd` and with `--include-partial-messages`, and reports each model call's counts as the call ends and the turn the CLI ended at the cap as a result with `budget`, its cost marked as billed where the init line names a key (H1, H2, H3)", async () => {
    const keyed = INIT.replace('"claude_code_version"', '"apiKeySource":"ANTHROPIC_API_KEY","claude_code_version"');
    const opened = '{"type":"stream_event","event":{"type":"message_start","message":{"id":"msg_1","model":"owl-large","usage":{"input_tokens":1000,"output_tokens":1,"cache_read_input_tokens":20,"cache_creation_input_tokens":30}}},"api_message_id":"msg_1"}';
    const closed = '{"type":"stream_event","event":{"type":"message_delta","delta":{"stop_reason":"tool_use"},"usage":{"output_tokens":777}},"api_message_id":"msg_1"}';
    const capped = '{"type":"result","subtype":"error_max_budget_usd","is_error":true,"errors":["Reached maximum budget ($1.25)"],"total_cost_usd":1.5,"modelUsage":{"owl-large":{"inputTokens":1000,"outputTokens":777,"cacheReadInputTokens":20,"cacheCreationInputTokens":30,"costUSD":1.5}}}';
    const { folder, env, bundleDir, rulesDir } = launch([keyed, opened, closed, capped], "exit 1");
    const { events } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER, { budgetUsd: 1.25 });
    const args = readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1);
    expect(args.slice(args.indexOf("--include-partial-messages"), args.indexOf("--add-dir"))).toEqual(["--include-partial-messages", "--max-budget-usd", "1.25"]);
    expect(events).toEqual([
      { type: "used", usage: { costUsd: null, converted: false, models: [{ model: "owl-large", inputTokens: 1000, outputTokens: 777, cacheReadTokens: 20, cacheWriteTokens: 30, costUsd: null }] } },
      { type: "result", text: "", isError: true, budget: true, usage: { costUsd: 1.5, converted: false, models: [{ model: "owl-large", inputTokens: 1000, outputTokens: 777, cacheReadTokens: 20, cacheWriteTokens: 30, costUsd: 1.5 }] } },
      { type: "exit", exitCode: 1, errorOutput: "" },
    ]);
    // A start with no cap launches with no option for it.
    const plain = launch([INIT, RESULT]);
    await run(claudeAdapter(plain.env, { bundleDir: plain.bundleDir, rulesDir: plain.rulesDir }), plain.folder, PROOFER);
    expect(readFileSync(join(plain.folder, "args"), "utf8")).not.toContain("--max-budget-usd");
    // A refresh is given neither option, a cap among them.
    const refreshed = launch([INIT, RESULT]);
    await run(claudeAdapter(refreshed.env, { bundleDir: refreshed.bundleDir, rulesDir: refreshed.rulesDir }), refreshed.folder, "refresh", { budgetUsd: 1.25 });
    expect(readFileSync(join(refreshed.folder, "args"), "utf8")).not.toContain("--max-budget-usd");
    expect(readFileSync(join(refreshed.folder, "args"), "utf8")).not.toContain("--include-partial-messages");
  });

  it("goes on with the conversation a start names, under its own id and beside no second one, and reports of the cost and the tokens the CLI gives for the whole conversation what this start used alone (S3)", async () => {
    const whole = '{"type":"result","is_error":false,"result":"owl","total_cost_usd":0.75,"modelUsage":{"owl-large":{"inputTokens":50,"outputTokens":7,"cacheReadInputTokens":900,"cacheCreationInputTokens":30,"costUSD":0.75}}}';
    const used = { costUsd: 0.5, converted: true, models: [{ model: "owl-large", inputTokens: 40, outputTokens: 5, cacheReadTokens: 300, cacheWriteTokens: 30, costUsd: 0.5 }] };
    const { folder, env, bundleDir, rulesDir } = launch([INIT, whole]);
    const { events } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER, { resume: { conversation: "s-1", used } });
    const args = readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1);
    expect(args.slice(args.indexOf("--resume"), args.indexOf("--add-dir"))).toEqual(["--resume", "s-1"]);
    expect(args).not.toContain("--fork-session");
    expect(events[0]).toEqual({ type: "result", text: "owl", isError: false, usage: { costUsd: 0.25, converted: true, models: [{ model: "owl-large", inputTokens: 10, outputTokens: 2, cacheReadTokens: 600, cacheWriteTokens: 0, costUsd: 0.25 }] } });
    // A start on a new conversation names none.
    const plain = launch([INIT, RESULT]);
    await run(claudeAdapter(plain.env, { bundleDir: plain.bundleDir, rulesDir: plain.rulesDir }), plain.folder, PROOFER);
    expect(readFileSync(join(plain.folder, "args"), "utf8")).not.toContain("--resume");
  });

  it("launches each role with the tools of its grant alone, as one value after --tools: a proofer, an inspector and the orchestrator with none that writes a file, a framer, a crafter and a settler with Edit and Write", async () => {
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
      ["settler", "Read,Glob,Grep,Bash,Edit,Write"],
    ]);
  });

  it("gives each role's launch the settings that turn git's signing off, each `false`, the variables by which git reads each object as it was made, but for a crafter the one that hides a graft, which its own cleaning has to see, and none of the daemon's own git settings (S1 of #2008, S54 of #2086)", async () => {
    for (const pair of ROLE_STAGES) {
      const init = JSON.stringify({ type: "system", subtype: "init", claude_code_version: "2.1.330", agents: [agentOf(stageOf(pair))] });
      const { folder, env, bundleDir, rulesDir } = launch([init, RESULT], "exit 0", ['env | grep "^GIT" | sort > "$HOME/git-env"']);
      await run(claudeAdapter({ ...env, GIT_CONFIG_COUNT: "4", GIT_CONFIG_KEY_3: "commit.gpgsign", GIT_CONFIG_VALUE_3: "true" }, { bundleDir, rulesDir }), folder, pair);
      expect(readFileSync(join(folder, "git-env"), "utf8").trimEnd().split("\n"), `${pair.role} ${pair.stage}`).toEqual(["GIT_CONFIG_COUNT=3", "GIT_CONFIG_KEY_0=commit.gpgsign", "GIT_CONFIG_KEY_1=tag.gpgsign", "GIT_CONFIG_KEY_2=tag.forceSignAnnotated", "GIT_CONFIG_VALUE_0=false", "GIT_CONFIG_VALUE_1=false", "GIT_CONFIG_VALUE_2=false", ...(pair.role === "crafter" ? [] : ["GIT_GRAFT_FILE=/dev/null/grafts"]), "GIT_NO_REPLACE_OBJECTS=1"]);
    }
  });

  it("gives the crafter's launches alone the filter of its records, for the git of its worktree, in a folder its commands read, and starts a crafter without one where its folder cannot be made (S43 of #2163)", async () => {
    const script = join(temporaryFolder(), "record-filter.js");
    writeFileSync(script, "");
    /** The names of a pair's launch that give git a setting after the signing's, and the places its commands read again beyond its own. */
    const given = async (pair: RoleStage, before: (folder: string) => void = () => undefined): Promise<{ filter: string[]; reads: string[]; records: string; ended: unknown }> => {
      const init = JSON.stringify({ type: "system", subtype: "init", claude_code_version: "2.1.330", agents: [agentOf(stageOf(pair))] });
      const { folder, env, bundleDir, rulesDir } = launch([init, RESULT], "exit 0", ['env | grep "^GIT_CONFIG_[A-Z]*_3=" | sort > "$HOME/git-env" || true']);
      git(folder, "init", "--quiet");
      before(rulesDir);
      const { events } = await run(claudeAdapter(env, { bundleDir, rulesDir, recordFilter: { node: process.execPath, script } }), folder, pair);
      return { filter: readFileSync(join(folder, "git-env"), "utf8").split("\n").slice(0, -1), reads: readsOf(folder).allowRead.filter((path) => !ownReads(folder).allowRead.includes(path)), records: join(rulesDir, "records"), ended: events.at(-1) };
    };
    for (const pair of ROLE_STAGES) {
      const { filter, reads, records } = await given(pair);
      const made = pair.role !== "crafter" ? [] : readdirSync(records).map((name) => join(records, name));
      expect([filter.length, reads], `${pair.role} ${pair.stage}`).toEqual([pair.role === "crafter" ? 2 : 0, made]);
      if (pair.role !== "crafter") continue;
      expect([made.length, filter]).toEqual([1, [expect.stringMatching(/^GIT_CONFIG_KEY_3=includeIf\.gitdir:.*\.git\.path$/u), `GIT_CONFIG_VALUE_3=${join(made[0]!, "config")}`]]);
    }
    const refused = await given({ role: "crafter", stage: "build" }, (rulesDir) => {
      mkdirSync(rulesDir, { recursive: true });
      writeFileSync(join(rulesDir, "records"), "a file where the folder stands");
    });
    expect([refused.filter, refused.reads, refused.ended]).toEqual([[], [], { type: "exit", exitCode: 0, errorOutput: "" }]);
  });

  it("has Claude Code read no `git status` at each role's start, by the setting and by the variable it documents for it, and says neither to a refresh of an account's usage (S49 of #314)", async () => {
    /** What the last launch of a folder's script CLI was told of git's instructions, in its settings and in its environment. */
    const toldIn = (folder: string): unknown => {
      const args = readFileSync(join(folder, "args"), "utf8").split("\n");
      return [(JSON.parse(args[args.indexOf("--settings") + 1]!) as { includeGitInstructions?: unknown }).includeGitInstructions, readFileSync(join(folder, "told"), "utf8")];
    };
    const tells = ['printf "%s" "${CLAUDE_CODE_DISABLE_GIT_INSTRUCTIONS-none}" > "$HOME/told"'];
    for (const pair of ROLE_STAGES) {
      const { folder, env, bundleDir, rulesDir } = launch([INIT.replace("owlery:proofer", agentOf(stageOf(pair))), RESULT], "exit 0", tells);
      await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, pair);
      expect(toldIn(folder), `${pair.role} ${pair.stage}`).toEqual([false, "1"]);
    }
    const { folder, env, bundleDir, rulesDir } = launch([RESULT], "exit 0", tells);
    await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, "refresh");
    expect(toldIn(folder)).toEqual([undefined, "none"]);
  });

  it("gives a role's session each folder the login shell's `PATH` names relatively as the main checkout's, and one that opens with `~/` as the home's, so no program a stage wrote in the worktree is found by it, whatever git reads of its configuration (S42 of #314, #2207)", async () => {
    const { base, repo, remove } = temporaryRepository();
    cleanups.push(remove);
    const worktree = join(base, "item");
    git(repo, "worktree", "add", "--quiet", "--detach", worktree);
    // Git reads no configuration of the repository from here on.
    appendFileSync(join(repo, ".git", "config"), "[broken\n");
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT], "exit 0", ['printf "%s" "$PATH" > "$HOME/path"', ANSWERS_A_LOOK]);
    const shell = script(folder, "shell-with-relative-folders", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${join(folder, "cli")}' './bin:/usr/bin::~/bin:/bin'`);
    await run(claudeAdapter({ ...env, SHELL: shell }, { bundleDir, rulesDir, signature: SHELL_SIGNATURE }), worktree, PROOFER);
    expect(readFileSync(join(folder, "path"), "utf8")).toBe([namesIn(join(rulesDir, "programs"), repo), join(repo, "bin"), "/usr/bin", repo, join(env.HOME ?? "", "bin"), "/bin"].join(":"));
  });

  it("bounds each role's commands to the places it was given: they write where `write` names, are refused what `refuse` names and the bundle's folder, read nothing of what `unread` names nor of Claude Code's own places, `.claude.json` and `.claude` of the home and an account's folder, but of the scratch folder, of what `again` names, of each config folder's `shell-snapshots` and of a git folder a refused place holds (C1 and C4 of #285, S9 of #2011), and a scratch folder is added after the bundle's (scenarios 1 to 3 of #127); they bind and reach a Unix socket in the scratch folder alone, where the session has one, and no key opens a terminal device or runs a command outside the sandbox (scenarios 2 and 3 of #310)", async () => {
    const unread = ["/run", "/home/.ssh", "/home/**/.env"];
    // The session's own `.env` files, which the daemon names in the sandbox's patterns.
    const again = ["/w/tree/**/.env"];
    // The worktree stands in no refused place, and the repository's git folder in one.
    const own = ["/w/tree", "/home/.ssh/repo/.git"];
    const given = {
      framer: { commands: { write: ["/run/scratch/4"], refuse: ["/w/tree", "/repo/.git"], unread, again, own }, scratch: "/run/scratch/4" },
      crafter: { commands: { write: ["/w/tree", "/repo/.git", "/run/scratch/3"], refuse: ["/repo/.git/hooks", "/repo/.git/config"], unread, again, own }, scratch: "/run/scratch/3", account: true },
      proofer: { commands: { write: ["/run/scratch/1"], refuse: ["/w/tree"], unread, again, own }, scratch: "/run/scratch/1", account: true },
      inspector: { commands: { write: ["/run/scratch/2"], refuse: ["/w/tree"], unread, again, own }, scratch: "/run/scratch/2" },
      orchestrator: { commands: { write: [], refuse: ["/w/tree"], unread, again, own } },
      settler: { commands: { write: ["/run/scratch/5"], refuse: ["/w/tree", "/repo/.git"], unread, again, own }, scratch: "/run/scratch/5" },
    };
    for (const pair of ROLE_STAGES) {
      const init = JSON.stringify({ type: "system", subtype: "init", claude_code_version: "2.1.330", agents: [agentOf(stageOf(pair))] });
      const { folder, env, bundleDir, rulesDir } = launch([init, RESULT]);
      const { account, ...places }: { commands: NonNullable<RoleStart["commands"]>; scratch?: string; account?: boolean } = given[pair.role];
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
        filesystem: { allowWrite: bound.commands.write, denyWrite: [...bound.commands.refuse, bundleDir], denyRead: [...bound.commands.unread, ...ownReads(folder).denyRead, ...(accountDir === undefined ? [] : [accountDir])], allowRead: [...(bound.scratch === undefined ? [] : [bound.scratch]), ...bound.commands.again, ...ownReads(folder).allowRead, ...(accountDir === undefined ? [] : [join(accountDir, "shell-snapshots")]), "/home/.ssh/repo/.git"] },
        network: { strictAllowlist: true, allowedDomains: [], allowLocalBinding: true, ...(bound.scratch === undefined ? {} : { allowUnixSockets: [bound.scratch] }) },
      });
      expect(args.slice(args.indexOf("--add-dir")), pair.role).toEqual(["--add-dir", folder, bundleDir, ...(bound.scratch === undefined ? [] : [bound.scratch])]);
    }
  });

  it("refuses the commands of a session under an account the config folder the person's login shell names beside the account's own, less the shell snapshots of each (H1 of #285)", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    const shell = script(folder, "shell-that-names", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${join(folder, "cli")}' '/usr/bin:/bin' '${join(folder, "of-the-shell")}'`);
    await run(claudeAdapter({ ...env, SHELL: shell }, { bundleDir, rulesDir }), folder, PROOFER, { accountDir: join(folder, "account") });
    const filesystem = readsOf(folder);
    expect(filesystem.denyRead).toEqual([...ownReads(folder).denyRead, join(folder, "of-the-shell"), join(folder, "account")]);
    expect(filesystem.allowRead).toEqual([...ownReads(folder).allowRead, join(folder, "of-the-shell", "shell-snapshots"), join(folder, "account", "shell-snapshots")]);
  });

  it("refuses a role's commands the sign-in files of Codex in the folder that `CODEX_HOME` names where a real zsh's profile alone sets it, and starts without that place where no profile does (S3 of #2011)", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    script(folder, "claude", `exec '${join(folder, "cli")}' "$@"`);
    const zsh = { ...env, SHELL: "/bin/zsh", PATH: "/usr/bin:/bin" };
    writeFileSync(join(folder, ".zshrc"), `PATH='${folder}':$PATH\nunset HISTFILE\n`);
    // The bound of the shell's answer is the suite's own for a state, since a real shell starts slower on a loaded machine.
    const options = { bundleDir, rulesDir, lookupTimeoutMs: STATE_MS };
    await run(claudeAdapter(zsh, options), folder, PROOFER);
    expect(readsOf(folder).denyRead).toEqual(ownReads(folder).denyRead);
    writeFileSync(join(folder, ".zshrc"), `PATH='${folder}':$PATH\nunset HISTFILE\nexport CODEX_HOME='${join(folder, "codex")}'\n`);
    await run(claudeAdapter(zsh, options), folder, PROOFER);
    expect(readsOf(folder).denyRead).toEqual([join(folder, "codex", "auth.json"), join(folder, "codex", ".credentials.json"), ...ownReads(folder).denyRead]);
  });

  it("refuses a role's commands what each name of the login shell gives beside the places the launch was given, a place both give once and none for a history kept nowhere, and gives back the worktree such a place holds (S4, S5 and S7 of #2011)", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    const names = { CODEX_HOME: join(folder, "shell"), KUBECONFIG: `${join(folder, "both")}:${join(folder, "k")}`, GNUPGHOME: join(folder, "keys"), HISTFILE: "/dev/null" };
    const shell = script(folder, "shell-with-names", [`printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=\\n' '${join(folder, "cli")}' '/usr/bin:/bin'`, ...Object.entries(names).map(([name, value]) => `echo '__owlery_env_${name}=${value}'`)].join("\n"));
    const given = [join(folder, "daemon", "auth.json"), join(folder, "both")];
    const own = [join(folder, "keys", "w"), join(folder, "repo", ".git")];
    await run(claudeAdapter({ ...env, SHELL: shell }, { bundleDir, rulesDir }), folder, PROOFER, { commands: { write: [folder], refuse: [], unread: given, again: [], own } });
    const { denyRead, allowRead } = readsOf(folder);
    expect(denyRead).toEqual([...given, join(folder, "keys"), join(folder, "k"), join(folder, "shell", "auth.json"), join(folder, "shell", ".credentials.json"), ...ownReads(folder).denyRead]);
    expect(allowRead).toEqual([...ownReads(folder).allowRead, own[0]]);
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
      ["settler", "opus"],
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
    expect(readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1)).toEqual(claudeArgs(folder, { bundleDir, agent: "owlery:proofer", model: "sonnet", rulesFile, tools: ["Read", "Glob", "Grep", "Bash"], sandbox: { allowWrite: [folder], denyWrite: [bundleDir], ...ownReads(folder) }, scratch: null }));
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
    expect(readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1)).toEqual(claudeArgs(folder, { bundleDir, agent: "owlery:inspector", model: "sonnet", rulesFile, tools: ["Read", "Glob", "Grep", "Bash"], sandbox: { allowWrite: [folder], denyWrite: [bundleDir], ...ownReads(folder) }, scratch: null }));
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
      expect(readFileSync(join(folder, "args"), "utf8").split("\n").slice(0, -1)).toEqual(claudeArgs(folder, { bundleDir, agent: "owlery:stage-round", model: "sonnet", rulesFile, tools: ["Read", "Glob", "Grep", "Bash"], sandbox: { allowWrite: [folder], denyWrite: [bundleDir], ...ownReads(folder) }, scratch: null }));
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
        { type: "exit", exitCode: null, signal: "SIGTERM", errorOutput: "" },
      ]);
    });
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

  it.each([
    ["does not list the role's agent", '{"type":"system","subtype":"init","claude_code_version":"2.1.330","agents":["claude","proofer","owlery:crafter"]}', "the session does not hold the agent owlery:proofer"],
    ["lists a plugin that did not load", '{"type":"system","subtype":"init","claude_code_version":"2.1.330","agents":["claude"],"plugin_errors":[{"type":"path-not-found","message":"Path not found: /gone"}]}', "the role bundle did not load: Path not found: /gone"],
    // Scenario 12 of #127: the session holds the agent, and the version alone fails the launch.
    ["names a version older than the minimum", '{"type":"system","subtype":"init","claude_code_version":"2.1.328","agents":["claude","owlery:proofer"]}', `Claude Code 2.1.328 is older than 2.1.329, the oldest version Owlery's role sessions were checked on. Run "claude update" in a terminal.`],
    ["names no version", '{"type":"system","subtype":"init","agents":["claude","owlery:proofer"]}', "the session did not say which version of Claude Code it is, so its sandbox was not checked"],
  ])("fails a role launch whose session %s: an error result with the reason, the CLI stopped, and nothing else of the run but its exit", async (_, first, reason) => {
    // The CLI writes to its error stream, then would go on to answer and work for 30 seconds: the run ends because the adapter stops it.
    const { folder, env, bundleDir, rulesDir } = launch([first, ANSWER, RESULT], "exec sleep 30", ["echo 'still here' >&2"]);
    const { events } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER);
    expect(events).toEqual([
      { type: "result", text: reason, isError: true, usage: null },
      // The adapter's signal ended the CLI, and one it left alone would end its sleep with 0.
      { type: "exit", exitCode: null, signal: "SIGTERM", errorOutput: "still here\n" },
    ]);
  });

  it("fails a role launch whose session gives a result before it said which agents it holds, and stops the CLI", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([RESULT, ANSWER], "exec sleep 30");
    const { events } = await run(claudeAdapter(env, { bundleDir, rulesDir }), folder, PROOFER);
    expect(events).toEqual([
      { type: "result", text: "the session did not say which agents it holds", isError: true, usage: null },
      // As above.
      { type: "exit", exitCode: null, signal: "SIGTERM", errorOutput: "" },
    ]);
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
    // The adapter's own stop at the failure starts the kill's timer, before the caller's stop is read: a CLI the signal did not end would be killed KILL_AFTER_MS after this reading at the soonest, and sooner than that after the caller's call.
    const began = Date.now();
    const started = await claudeAdapter(env, { bundleDir, rulesDir }).start({ prompt: "Q", cwd: folder, role: PROOFER, commands: placesIn(folder) }, (event) => events.push(event));
    await until(() => (events.length === 0 ? undefined : true), "the run's first event", { read: () => events });
    const at = Date.now();
    await started.stop();
    const ended = Date.now();
    recordReading("the milliseconds a caller's stop took after the run's failure", ended - at);
    expect(ended - began).toBeLessThan(KILL_AFTER_MS);
    await until(() => (events.length < 2 ? undefined : true), "the stopped run's exit", { read: () => events });
    expect(events.map((event) => event.type)).toEqual(["result", "exit"]);
  });
});
