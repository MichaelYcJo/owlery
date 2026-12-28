// layer: logic
// What a role's launch on the Claude adapter (`src/daemon/adapters/claude.ts`)
// decides before or without a CLI: the check of the first line the CLI
// prints, given as text, the name of a rules file, and each refusal of a
// launch that starts nothing. Each case calls the function with values or
// with a scratch bundle it writes under a temporary folder, and starts no
// process; the cases of a role's run on a stand-in CLI are
// `claude-role-launch.test.ts`'s.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { claudeAdapter, roleCheck } from "../src/daemon/adapters/claude";
import { rulesDigest, sessionRulesFileName } from "../src/daemon/adapters/claude-roles";
import type { RoleStage } from "../src/shared/protocol-roles";
import { cleanups, scratchBundle, script, temporaryFolder } from "./claude-adapter-cases";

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

  it("fails with the errors a result names where no init line came first, as a session that finds no conversation to go on with ends, and with its own sentence where they name none (S5)", () => {
    const ended = (more: object): string => JSON.stringify({ type: "result", subtype: "error_during_execution", is_error: true, ...more });
    const none = "the session did not say which agents it holds";
    expect(roleCheck(ended({ errors: ["No conversation found with session ID: s-1"] }), "owlery:proofer")).toEqual({ seen: true, failure: "No conversation found with session ID: s-1" });
    expect(roleCheck(ended({ errors: ["one", "", 7, "two"] }), "owlery:proofer").failure).toBe("one; two");
    for (const more of [{ errors: [] }, { errors: "one" }, { errors: ["one"], is_error: false }]) expect(roleCheck(ended(more), "owlery:proofer").failure, JSON.stringify(more)).toBe(none);
  });

  it("waits for another line where the line is neither: another system line, a message, or no JSON", () => {
    for (const line of ['{"type":"system","subtype":"hook_started"}', '{"type":"assistant","message":{"content":[]}}', "not json", "null", ""]) expect(roleCheck(line, "owlery:proofer"), line).toEqual({ seen: false, failure: null });
  });
});

describe("rulesDigest", () => {
  it("gives one digest for the same rules, and another where the rules text, the agent's definition or Owlery's version differs, or where text moves from one of them to the next (S1)", () => {
    const digest = rulesDigest("rules", "definition", "0.17.0");
    expect(rulesDigest("rules", "definition", "0.17.0")).toBe(digest);
    const others = [rulesDigest("rules.", "definition", "0.17.0"), rulesDigest("rules", "definition.", "0.17.0"), rulesDigest("rules", "definition", "0.17.1"), rulesDigest("rulesd", "efinition", "0.17.0")];
    expect(new Set([digest, ...others]).size).toBe(5);
  });
});

describe("the Claude adapter's role launch", () => {
  const PROOFER: RoleStage = { role: "proofer", stage: "round" };
  const INIT = '{"type":"system","subtype":"init","claude_code_version":"2.1.330","agents":["claude","owlery:proofer"],"plugins":[{"name":"owlery"}]}';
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

  /** The places a case's role launch is given for its commands, where they are not what it tests: the folder alone, and nothing refused, unread or its own. */
  const placesIn = (cwd: string) => ({ write: [cwd], refuse: [], unread: [], again: [], own: [] });

  it("starts no role session it was given no places for, says so, and launches nothing", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    await expect(claudeAdapter(env, { bundleDir, rulesDir }).start({ prompt: "Q", cwd: folder, role: PROOFER }, () => {})).rejects.toThrow("the Claude adapter launches a role only with the places its commands may write, and was given none");
    expect(existsSync(join(folder, "args"))).toBe(false);
    expect(existsSync(rulesDir)).toBe(false);
  });

  it("names a rules file by the pair and a digest of its text: one text is one file, and two texts of one pair are two", () => {
    const names = [sessionRulesFileName(PROOFER, "a"), sessionRulesFileName(PROOFER, "a"), sessionRulesFileName(PROOFER, "b"), sessionRulesFileName({ role: "crafter", stage: "build" }, "a")];
    expect(names[0]).toBe(names[1]);
    expect(new Set(names).size).toBe(3);
    // The digest is the first sixteen hex digits of the text's SHA-256, so a name is the same on every machine and run.
    expect(names[0]).toBe("proofer-round-ca978112ca1bbdca.md");
  });

  it("starts no role session where the bundle's workflow is refused, says which file and which key, and launches nothing", async () => {
    const { folder, env, bundleDir, rulesDir } = launch([INIT, RESULT]);
    const file = join(bundleDir, "workflows", "owl-chain.json");
    writeFileSync(file, readFileSync(file, "utf8").replace('"rounds-then-inspection"', '"rounds-alone"'));
    await expect(claudeAdapter(env, { bundleDir, rulesDir }).start({ prompt: "Q", cwd: folder, role: PROOFER, commands: placesIn(folder) }, () => {})).rejects.toThrow(`The workflow file ${file} is refused at \`skeleton\`: it names "rounds-alone", and the skeletons of this version are rounds-then-inspection and inspection-alone.`);
    expect(existsSync(join(folder, "args"))).toBe(false);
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
});
