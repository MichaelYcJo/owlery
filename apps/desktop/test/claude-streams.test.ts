// layer: process
// What the Claude adapter reads of the CLI's streams and writes back
// (`src/daemon/adapters/claude.ts`): a permission request and its answer, and
// the output streams real runs of Claude Code printed, read line by line.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleEvent, RoleRun } from "../src/daemon/adapters/adapter";
import { claudeAdapter, eventsForLine, failedCallsOf, INITIALIZE_LINE, type OpenCalls, PERMISSION_CUT_MARK, PERMISSION_TEXT_CHARS, promptLine, roleCheck, sessionOf } from "../src/daemon/adapters/claude";
import { agentOf } from "../src/daemon/adapters/claude-roles";
import { composeBack, costText } from "../src/shared/inspection-sheet";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { ROLE_STAGES } from "../src/shared/protocol-roles";
import { cleanups, scratchBundle, script, stageOf, temporaryFolder } from "./claude-adapter-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("a permission request on the Claude adapter's streams", () => {
  /** One line the CLI prints to ask whether it may make a call. */
  const asks = (id: string, tool: string, input: unknown): string => JSON.stringify({ type: "control_request", request_id: id, request: { subtype: "can_use_tool", tool_name: tool, input, tool_use_id: "toolu_1" } });

  it("reads which calls a line says failed: those of its results that hold an error, by the ids of the calls", () => {
    const user = (...content: unknown[]): string => JSON.stringify({ type: "user", message: { role: "user", content } });
    const failed = { type: "tool_result", tool_use_id: "toolu_1", is_error: true, content: "<tool_use_error>String to replace not found in file.</tool_use_error>" };
    expect(failedCallsOf(user(failed, { type: "tool_result", tool_use_id: "toolu_2", content: "done" }, { ...failed, tool_use_id: "toolu_3" }, { ...failed, tool_use_id: 4 }, null))).toEqual(["toolu_1", "toolu_3"]);
    expect([JSON.stringify({ type: "assistant", message: { content: [failed] } }), user(), JSON.stringify({ type: "user", message: { content: "text" } }), JSON.stringify({ type: "user" }), "no JSON"].flatMap(failedCallsOf)).toEqual([]);
  });

  it("maps a request to a neutral event: the line's id, the tool's name, what the call does, the path where it names a file, and what a person reads of it", () => {
    expect(eventsForLine(asks("r1", "Edit", { file_path: "/w/src/a.ts", old_string: "a", new_string: "b" }))).toEqual([{ type: "permission", id: "r1", tool: "Edit", action: "write", path: "/w/src/a.ts", text: "/w/src/a.ts" }]);
    expect(eventsForLine(asks("r2", "Write", { file_path: "notes.md", content: "x" }))).toEqual([{ type: "permission", id: "r2", tool: "Write", action: "write", path: "notes.md", text: "notes.md" }]);
    expect(eventsForLine(asks("r3", "NotebookEdit", { notebook_path: "/w/a.ipynb", new_source: "x" }))).toEqual([{ type: "permission", id: "r3", tool: "NotebookEdit", action: "write", path: "/w/a.ipynb", text: "/w/a.ipynb" }]);
    expect(eventsForLine(asks("r4", "Read", { file_path: "/elsewhere/secret" }))).toEqual([{ type: "permission", id: "r4", tool: "Read", action: "read", path: "/elsewhere/secret", text: "/elsewhere/secret" }]);
    expect(eventsForLine(asks("r5", "Bash", { command: "printf x >> README.md", description: "Append" }))).toEqual([{ type: "permission", id: "r5", tool: "Bash", action: "run", path: null, text: "printf x >> README.md" }]);
    expect(eventsForLine(asks("r6", "WebFetch", { url: "https://example.com", prompt: "Read it" }))).toEqual([{ type: "permission", id: "r6", tool: "WebFetch", action: "other", path: null, text: '{"url":"https://example.com","prompt":"Read it"}' }]);
  });

  it("reads a call that names no path or no command by its whole input, and names no path for it", () => {
    expect(eventsForLine(asks("r1", "Write", { content: "x" }))).toEqual([{ type: "permission", id: "r1", tool: "Write", action: "write", path: null, text: '{"content":"x"}' }]);
    expect(eventsForLine(asks("r2", "Read", { file_path: 7 }))).toEqual([{ type: "permission", id: "r2", tool: "Read", action: "read", path: null, text: '{"file_path":7}' }]);
    expect(eventsForLine(asks("r3", "Bash", {}))).toEqual([{ type: "permission", id: "r3", tool: "Bash", action: "run", path: null, text: "{}" }]);
    // A file tool's `file_path` is no path of a notebook's edit, and a command is no path.
    expect(eventsForLine(asks("r4", "NotebookEdit", { file_path: "/w/a.ipynb" }))).toMatchObject([{ action: "write", path: null }]);
    expect(eventsForLine(asks("r5", "Bash", { command: "ls", file_path: "/w/a" }))).toMatchObject([{ action: "run", path: null, text: "ls" }]);
    // A `command` is what a person reads of a shell call alone: another tool's is read with the rest of its input.
    expect(eventsForLine(asks("r6", "Task", { command: "ls" }))).toMatchObject([{ action: "other", path: null, text: '{"command":"ls"}' }]);
  });

  it("takes the tools of a launch as the only ones whose calls it names: a request for any other is a call of another kind with no path, and a request for one of them, or of a launch that named no tools, is read by what the tool does", () => {
    const PROOFER = ["Read", "Glob", "Grep", "Bash"];
    const CRAFTER = [...PROOFER, "Edit", "Write"];
    expect(eventsForLine(asks("r1", "NotebookEdit", { notebook_path: "/w/a.ipynb" }), CRAFTER)).toEqual([{ type: "permission", id: "r1", tool: "NotebookEdit", action: "other", path: null, text: '{"notebook_path":"/w/a.ipynb"}' }]);
    expect(eventsForLine(asks("r2", "Edit", { file_path: "/w/a.ts" }), PROOFER)).toEqual([{ type: "permission", id: "r2", tool: "Edit", action: "other", path: null, text: '{"file_path":"/w/a.ts"}' }]);
    // A command of a tool the launch did not give is not read as the call's text either.
    expect(eventsForLine(asks("r3", "Bash", { command: "ls" }), [])).toEqual([{ type: "permission", id: "r3", tool: "Bash", action: "other", path: null, text: '{"command":"ls"}' }]);
    expect(eventsForLine(asks("r4", "Edit", { file_path: "/w/a.ts" }), CRAFTER)).toMatchObject([{ action: "write", path: "/w/a.ts" }]);
    expect(eventsForLine(asks("r5", "Bash", { command: "ls" }), PROOFER)).toMatchObject([{ action: "run", text: "ls" }]);
    expect(eventsForLine(asks("r6", "NotebookEdit", { notebook_path: "/w/a.ipynb" }))).toMatchObject([{ action: "write", path: "/w/a.ipynb" }]);
  });

  it("gives a person at most PERMISSION_TEXT_CHARS characters of a call, ends a text it cut with the mark that says so, and leaves no half of a character at the cut", () => {
    expect(PERMISSION_TEXT_CHARS).toBe(2000);
    expect(PERMISSION_CUT_MARK).toBe(" [cut: the call holds more than is shown]");
    const kept = PERMISSION_TEXT_CHARS - PERMISSION_CUT_MARK.length;
    const [long] = eventsForLine(asks("r1", "Bash", { command: "c".repeat(2500) }));
    expect(long).toMatchObject({ text: `${"c".repeat(kept)}${PERMISSION_CUT_MARK}` });
    expect((long as { text: string }).text).toHaveLength(2000);
    // A text of exactly the bound is whole, and carries no mark. One character more is cut.
    const [whole] = eventsForLine(asks("r2", "Bash", { command: "c".repeat(2000) }));
    expect(whole).toMatchObject({ text: "c".repeat(2000) });
    const [over] = eventsForLine(asks("r3", "Bash", { command: "c".repeat(2001) }));
    expect(over).toMatchObject({ text: `${"c".repeat(kept)}${PERMISSION_CUT_MARK}` });
    // An owl is two of a string's characters, so a cut after its first would leave half of it before the mark.
    const [owl] = eventsForLine(asks("r4", "Bash", { command: `${"c".repeat(kept - 1)}\u{1F989}${"c".repeat(100)}` }));
    expect(owl).toMatchObject({ text: `${"c".repeat(kept - 1)}${PERMISSION_CUT_MARK}` });
    // An owl that ends where the cut falls is kept whole.
    const [fits] = eventsForLine(asks("r5", "Bash", { command: `${"c".repeat(kept - 2)}\u{1F989}${"c".repeat(100)}` }));
    expect(fits).toMatchObject({ text: `${"c".repeat(kept - 2)}\u{1F989}${PERMISSION_CUT_MARK}` });
    // The path a rule reads is not cut.
    const [path] = eventsForLine(asks("r6", "Write", { file_path: `/w/${"d".repeat(2500)}` }));
    expect(path).toMatchObject({ path: `/w/${"d".repeat(2500)}`, text: `/w/${"d".repeat(kept - 3)}${PERMISSION_CUT_MARK}` });
  });

  it("maps a withdrawn request to an event with its id, and reports nothing for a control line of another kind", () => {
    expect(eventsForLine('{"type":"control_cancel_request","request_id":"r1"}')).toEqual([{ type: "permission-withdrawn", id: "r1" }]);
    expect(eventsForLine('{"type":"control_cancel_request"}')).toEqual([]);
    expect(eventsForLine('{"type":"control_response","response":{"subtype":"success","request_id":"owlery-initialize","response":{}}}')).toEqual([]);
    expect(eventsForLine('{"type":"control_request","request_id":"x1","request":{"subtype":"interrupt"}}')).toEqual([]);
    expect(eventsForLine('{"type":"control_request","request":{"subtype":"can_use_tool","tool_name":"Bash","input":{}}}')).toEqual([]);
    expect(eventsForLine('{"type":"control_request","request_id":"x2"}')).toEqual([]);
  });

  /** A shell that names `cli` as the CLI it found. */
  function shellFor(folder: string, cli: string): NodeJS.ProcessEnv {
    return { SHELL: script(folder, "shell", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${cli}' '/usr/bin:/bin'`), HOME: folder, USER: "person" };
  }

  /** Starts one run whose listener is also given the run, and gives its events once it has exited. */
  async function answered(env: NodeJS.ProcessEnv, cwd: string, onEvent: (event: RoleEvent, run: RoleRun) => void): Promise<RoleEvent[]> {
    const events: RoleEvent[] = [];
    await new Promise<void>((resolve, reject) => {
      // No event arrives before the promise of `start` has resolved, so the listener holds the run.
      const started = claudeAdapter(env).start({ prompt: "Q", cwd, refresh: true }, (event) => {
        events.push(event);
        void started.then((run) => onEvent(event, run));
        if (event.type === "exit") resolve();
      });
      started.catch(reject);
    });
    return events;
  }

  it("writes an allowance with the request's own input and a refusal with its reason, each on one line of the session's input, and nothing for an id it does not wait on, and reports the request whose call the stream says failed", async () => {
    const folder = temporaryFolder();
    const edit = { file_path: `${folder}/a.ts`, old_string: "a", new_string: "b" };
    // Stands for the CLI: it reads the handshake and the prompt, asks twice and reads each answer before it goes on, then gives its result and copies the rest of its input.
    const cli = script(
      folder,
      "cli",
      [
        "IFS= read -r handshake",
        "IFS= read -r prompt",
        `echo '${asks("r1", "Edit", edit)}'`,
        "IFS= read -r first",
        `printf '%s\\n' "$first" > '${folder}/answers'`,
        // The result of the first call says that it failed, and the result of a call no request named says nothing.
        `echo '${JSON.stringify({ type: "user", message: { role: "user", content: [{ type: "tool_result", tool_use_id: "toolu_1", is_error: true, content: "String to replace not found" }, { type: "tool_result", tool_use_id: "toolu_9", is_error: true, content: "no" }] } })}'`,
        `echo '${asks("r2", "Bash", { command: "ls" })}'`,
        "IFS= read -r second",
        `printf '%s\\n' "$second" >> '${folder}/answers'`,
        `echo '{"type":"result","is_error":false,"result":"done","total_cost_usd":0}'`,
        `cat >> '${folder}/answers'`,
        "exit 0",
      ].join("\n"),
    );
    const events = await answered(shellFor(folder, cli), folder, (event, run) => {
      if (event.type !== "permission") return;
      // An id the run does not wait on writes nothing, before the answer and after it.
      run.answer("r9", { allow: true });
      if (event.id === "r1") run.answer("r1", { allow: true });
      else run.answer("r2", { allow: false, reason: 'No: "ls" is refused.' });
      run.answer(event.id, { allow: true });
    });
    expect(events).toEqual([
      { type: "permission", id: "r1", tool: "Edit", action: "write", path: edit.file_path, text: edit.file_path },
      { type: "call-failed", id: "r1" },
      { type: "permission", id: "r2", tool: "Bash", action: "run", path: null, text: "ls" },
      { type: "result", text: "done", isError: false, usage: { costUsd: 0, converted: true, models: [] } },
      { type: "exit", exitCode: 0, errorOutput: "" },
    ]);
    const written = readFileSync(join(folder, "answers"), "utf8");
    expect(written.endsWith("\n")).toBe(true);
    expect(written.split("\n").slice(0, -1).map((line) => JSON.parse(line) as unknown)).toEqual([
      { type: "control_response", response: { subtype: "success", request_id: "r1", response: { behavior: "allow", updatedInput: edit } } },
      { type: "control_response", response: { subtype: "success", request_id: "r2", response: { behavior: "deny", message: 'No: "ls" is refused.' } } },
    ]);
  });

  it("reports a withdrawn request and waits on it no more, and answers a control request of another subtype with an error, reporting nothing of it", async () => {
    const folder = temporaryFolder();
    const cli = script(
      folder,
      "cli",
      [
        "IFS= read -r handshake",
        "IFS= read -r prompt",
        `echo '${asks("r1", "Bash", { command: "ls" })}'`,
        `echo '{"type":"control_cancel_request","request_id":"r1"}'`,
        `echo '{"type":"control_request","request_id":"x1","request":{"subtype":"no_such_subtype"}}'`,
        "IFS= read -r answer",
        `printf '%s\\n' "$answer" > '${folder}/answers'`,
        `echo '{"type":"result","is_error":false,"result":"done","total_cost_usd":0}'`,
        `cat >> '${folder}/answers'`,
        "exit 0",
      ].join("\n"),
    );
    const events = await answered(shellFor(folder, cli), folder, (event, run) => {
      // The answer to a request that was withdrawn is written nowhere.
      if (event.type === "permission-withdrawn") run.answer("r1", { allow: true });
    });
    expect(events).toEqual([
      { type: "permission", id: "r1", tool: "Bash", action: "run", path: null, text: "ls" },
      { type: "permission-withdrawn", id: "r1" },
      { type: "result", text: "done", isError: false, usage: { costUsd: 0, converted: true, models: [] } },
      { type: "exit", exitCode: 0, errorOutput: "" },
    ]);
    expect(readFileSync(join(folder, "answers"), "utf8").split("\n").slice(0, -1).map((line) => JSON.parse(line) as unknown)).toEqual([
      { type: "control_response", response: { subtype: "error", request_id: "x1", error: "Owlery answers no control request of the subtype no_such_subtype" } },
    ]);
  });

  it("writes no answer once the result has ended the session's input", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", [`echo '${asks("r1", "Bash", { command: "ls" })}'`, `echo '{"type":"result","is_error":false,"result":"done","total_cost_usd":0}'`, `cat > '${folder}/stdin'`, "exit 0"].join("\n"));
    const events = await answered(shellFor(folder, cli), folder, (event, run) => {
      if (event.type === "result") run.answer("r1", { allow: true });
    });
    expect(events.map((event) => event.type)).toEqual(["permission", "result", "exit"]);
    expect(readFileSync(join(folder, "stdin"), "utf8")).toBe(`${INITIALIZE_LINE}${promptLine("Q")}`);
  });
});

describe("the output stream of a role launch, as one real run of Claude Code 2.1.330 printed it", () => {
  // The proofer at a round, asked three questions on 2026-11-22 through `pnpm run role:run`; each id and each path of the machine is replaced.
  const fixture = join(__dirname, "fixtures", "claude-role-stream.jsonl");
  const lines = readFileSync(fixture, "utf8").split("\n").slice(0, -1);

  it("opens with an init line that lists the bundle as a plugin of the session and its three agents by the plugin's name", () => {
    const init = JSON.parse(lines[0]!) as { type: string; subtype: string; claude_code_version: string; agents: string[]; plugins: { name: string; source: string }[]; plugin_errors?: unknown };
    expect([init.type, init.subtype, init.claude_code_version]).toEqual(["system", "init", "2.1.330"]);
    expect(init.agents.filter((agent) => agent.startsWith("owlery:"))).toEqual(["owlery:crafter", "owlery:proofer", "owlery:inspector"]);
    expect(init.plugins).toContainEqual(expect.objectContaining({ name: "owlery", source: "owlery@inline" }));
    expect(init.plugin_errors ?? []).toEqual([]);
  });

  it("passes the check of the role it was launched as, and of no role the bundle does not hold", () => {
    // The run was recorded before the bundle held the orchestrator's, the framer's and the settler's definitions, so its session lists the three agents of that day.
    const recorded = ROLE_STAGES.filter((pair) => pair.role !== "orchestrator" && pair.role !== "framer" && pair.role !== "settler");
    expect(recorded).toEqual([
      { role: "crafter", stage: "build" },
      { role: "proofer", stage: "round" },
      { role: "crafter", stage: "fix-pass" },
      { role: "inspector", stage: "inspection" },
    ]);
    for (const pair of recorded) expect(roleCheck(lines[0]!, agentOf(stageOf(pair))), pair.role).toEqual({ seen: true, failure: null });
    for (const agent of ["owlery:orchestrator", "owlery:framer", "owlery:tracer"]) expect(roleCheck(lines[0]!, agent), agent).toEqual({ seen: true, failure: `the session does not hold the agent ${agent}` });
    expect(roleCheck(lines[0]!, "proofer")).toEqual({ seen: true, failure: "the session does not hold the agent proofer" });
  });

  it("gives the answer, which states a fact of the definition, one of the appended rules and the first line of a bundle file the session read", () => {
    const events = lines.flatMap((line) => eventsForLine(line));
    const last = events.at(-1);
    expect(last).toMatchObject({ type: "result", isError: false, usage: { costUsd: expect.any(Number) } });
    const answer = last?.type === "result" ? last.text : "";
    for (const fact of ["round-<n>/clone", "8, 16 and 20", "# Review round <N>"]) expect(answer, fact).toContain(fact);
    // The one tool the session used is the read of the bundle's file, in the folder the launch added.
    const used = lines.flatMap((line) => ((JSON.parse(line) as { message?: { content?: { type: string; name?: string; input?: { file_path?: string } }[] } }).message?.content ?? []).filter((block) => block.type === "tool_use"));
    expect(used.map((block) => [block.name, block.input?.file_path])).toEqual([["Read", "/app/dist/bundle/templates/records/sdd-round.md"]]);
  });

  it("names the session in its init line and in no other: the id and the model the recording's first line holds", () => {
    expect(lines.map((line) => sessionOf(line))).toEqual([{ id: "00000000-0000-4000-8000-000000000001", model: "claude-opus-5-5" }, ...lines.slice(1).map(() => undefined)]);
    // Every line of the recording holds the id, and only the init line is read for it.
    expect(lines.filter((line) => line.includes('"session_id":"00000000-0000-4000-8000-000000000001"')).length).toBeGreaterThan(1);
  });

  it("names with each recorded call how long the provider keeps what it wrote to its cache: an hour, as the counts of its usage say (S1)", () => {
    // The run was recorded without the stream's events. Each `assistant` line holds the usage its call opened with, which the call's `message_start` carries, and the lines of one call hold the same one.
    const usages = new Set(lines.flatMap((line) => {
      const { type, message } = JSON.parse(line) as { type: string; message?: { usage: object } };
      return type === "assistant" && message !== undefined ? [JSON.stringify(message.usage)] : [];
    }));
    const open: OpenCalls = new Map();
    const events = [...usages].flatMap((usage) => [
      ...eventsForLine(`{"type":"stream_event","event":{"type":"message_start","message":{"model":"owl","usage":${usage}}},"api_message_id":"msg_1"}`, undefined, false, open),
      ...eventsForLine('{"type":"stream_event","event":{"type":"message_delta","usage":{"output_tokens":1}},"api_message_id":"msg_1"}', undefined, false, open),
    ]);
    expect(events.map((event) => (event.type === "used" ? [event.usage.models[0]?.cacheReadTokens, event.usage.models[0]?.cacheWriteTokens, event.cacheMs] : event))).toEqual([
      [0, 33_249, 3_600_000],
      [33_249, 260, 3_600_000],
    ]);
  });

  it("reads an init line for the session: an id that is no string, or an empty one, names no session, and a model that is no string, or an empty one, is none", () => {
    const init = (fields: object): string => JSON.stringify({ type: "system", subtype: "init", ...fields });
    expect(sessionOf(init({ session_id: "s-1", model: "owl" }))).toEqual({ id: "s-1", model: "owl" });
    for (const model of [undefined, null, 7, ""]) expect(sessionOf(init({ session_id: "s-1", model })), String(model)).toEqual({ id: "s-1", model: null });
    for (const id of [undefined, null, 7, ""]) expect(sessionOf(init({ session_id: id, model: "owl" })), String(id)).toBeNull();
    for (const line of ["", "not json", "[]", '{"type":"system","subtype":"status","session_id":"s-1"}', '{"type":"assistant","session_id":"s-1"}', '{"type":"result","session_id":"s-1"}']) expect(sessionOf(line), line).toBeUndefined();
  });

  it("goes on as a role launch's run: the adapter reports the session first, with the id and the model of the init line, then its text and its result, and fails nothing; the result carries what the turn used, its cost marked as converted because the init line of the subscription login names no key", async () => {
    const folder = temporaryFolder();
    const cli = script(folder, "cli", `cat '${fixture}'`);
    const shell = script(folder, "shell", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${cli}' '/usr/bin:/bin'`);
    const events: RoleEvent[] = [];
    await new Promise<void>((resolve, reject) => {
      claudeAdapter({ SHELL: shell, HOME: folder }, { bundleDir: scratchBundle(folder), rulesDir: join(folder, "roles") })
        .start({ prompt: "Q", cwd: folder, role: { role: "proofer", stage: "round" }, commands: { write: [folder], refuse: [], unread: [], again: [], own: [] } }, (event) => {
          events.push(event);
          if (event.type === "exit") resolve();
        })
        .catch(reject);
    });
    expect(events).toEqual([{ type: "session", id: "00000000-0000-4000-8000-000000000001", model: "claude-opus-5-5" }, ...lines.flatMap((line) => eventsForLine(line)), { type: "exit", exitCode: 0, errorOutput: "" }]);
    expect(lines[0]).toContain('"apiKeySource":"none"');
    expect(events.at(-2)).toMatchObject({
      type: "result",
      isError: false,
      usage: { costUsd: 0.2807378, converted: true, models: [{ model: "claude-opus-5-5", inputTokens: 4, outputTokens: 300, cacheReadTokens: 33249, cacheWriteTokens: 33509, costUsd: 0.2807378 }] },
    });
  });
});

describe("the output stream of a run with no login, as Claude Code 2.1.330 printed it", () => {
  const lines = readFileSync(join(__dirname, "fixtures", "claude-not-logged-in.jsonl"), "utf8").split("\n").slice(0, -1);

  it("is a recording of the init line, the synthetic message and the error result", () => {
    expect(lines.map((line) => (JSON.parse(line) as { type: string }).type)).toEqual(["system", "assistant", "result"]);
  });

  it("gives the message's text, then a result that is an error with the same text and no cost", () => {
    expect(lines.flatMap((line) => eventsForLine(line))).toEqual([
      { type: "text", text: "Not logged in · Please run /login" },
      { type: "result", text: "Not logged in · Please run /login", isError: true, usage: { costUsd: 0, converted: true, models: [] } },
    ]);
  });
});

describe("the output stream, as one real run printed it", () => {
  const lines = readFileSync(join(__dirname, "fixtures", "claude-stream.jsonl"), "utf8").split("\n").slice(0, -1);
  const typeOf = (line: string) => (JSON.parse(line) as { type: string }).type;

  it("is a recording that holds an answer, a result, and lines that are neither", () => {
    const types = lines.map(typeOf);
    expect(types).toContain("assistant");
    expect(types.filter((type) => type === "result")).toHaveLength(1);
    expect(types).toContain("system");
    expect(types.some((type) => !["assistant", "result", "system"].includes(type))).toBe(true);
  });

  it("gives the answer's text, then the result with the whole answer and what the turn used", () => {
    const events = lines.flatMap((line) => eventsForLine(line));
    const texts = events.flatMap((event) => (event.type === "text" ? [event.text] : []));
    expect(texts.join("")).toMatch(/^owl\.?$/i);
    const last = events.at(-1);
    expect(last).toEqual({
      type: "result",
      text: texts.join(""),
      isError: false,
      usage: { costUsd: 0.0508754, converted: true, models: [{ model: "claude-opus-5-5", inputTokens: 2, outputTokens: 4, cacheReadTokens: 11617, cacheWriteTokens: 6058, costUsd: 0.0508754 }] },
    });
    // The answer's pieces, the one limit of the run's `rate_limit_event` line, and the result.
    expect(events).toHaveLength(texts.length + 2);
  });

  it("drops every line that is neither the answer's text, nor the limit, nor the result", () => {
    for (const line of lines) {
      const type = typeOf(line);
      if (type !== "assistant" && type !== "result" && type !== "rate_limit_event") expect(eventsForLine(line), type).toEqual([]);
    }
  });

  it("maps the run's `rate_limit_event` line, which a turn far from any limit printed, to one limit for each window of its `unifiedWindows`, named by the window, with a reset of 0 as none (scenario 15)", () => {
    const line = lines.find((recorded) => typeOf(recorded) === "rate_limit_event")!;
    expect(eventsForLine(line)).toEqual([{ type: "limit", status: "ok", used: 0, resetsAt: null, window: "seven_day" }]);
  });

  it("maps a limit line with no windows by its own values, named by `rateLimitType`, and gives null for each value the line holds in no form of the reference's (scenario 15)", () => {
    const limit = (info: object) => eventsForLine(JSON.stringify({ type: "rate_limit_event", rate_limit_info: info }));
    expect(limit({ status: "allowed_warning", utilization: 0.8, resetsAt: 1_800_000_000, rateLimitType: "five_hour" })).toEqual([{ type: "limit", status: "near", used: 0.8, resetsAt: 1_800_000_000_000, window: "five_hour" }]);
    // A reset too large for seconds is read as milliseconds.
    expect(limit({ status: "rejected", resetsAt: 1_800_000_000_000 })).toEqual([{ type: "limit", status: "reached", used: null, resetsAt: 1_800_000_000_000, window: null }]);
    expect(limit({ status: "throttled", utilization: 80, resetsAt: "soon", rateLimitType: "" })).toEqual([{ type: "limit", status: null, used: null, resetsAt: null, window: null }]);
    expect(limit({ unifiedWindows: { five_hour: { status: "allowed", utilization: 0.5, resetsAt: 1_800_000_000 }, seven_day: "full" } })).toEqual([{ type: "limit", status: "ok", used: 0.5, resetsAt: 1_800_000_000_000, window: "five_hour" }]);
    expect(eventsForLine('{"type":"rate_limit_event"}')).toEqual([]);
    expect(eventsForLine('{"type":"rate_limit_event","rate_limit_info":[]}')).toEqual([]);
  });

  it("drops a line that is not JSON, or is JSON of another shape", () => {
    for (const line of ["", "not json", "[]", "null", "7", '{"type":"assistant"}', '{"type":"assistant","message":{"content":"owl"}}']) expect(eventsForLine(line), line).toEqual([]);
  });

  it("maps a result that is an error, and one with neither a cost nor a model's tokens as no usage", () => {
    expect(eventsForLine('{"type":"result","is_error":true,"result":"Not logged in"}')).toEqual([{ type: "result", text: "Not logged in", isError: true, usage: null }]);
    expect(eventsForLine('{"type":"result","is_error":false}')).toEqual([{ type: "result", text: "", isError: false, usage: null }]);
    for (const extra of ['"total_cost_usd":"0.5"', '"modelUsage":[]', '"modelUsage":null', '"modelUsage":7', '"total_cost_usd":null,"modelUsage":"owl"']) {
      expect(eventsForLine(`{"type":"result","is_error":false,${extra}}`), extra).toEqual([{ type: "result", text: "", isError: false, usage: null }]);
    }
  });

  it("reads what the turn used into the neutral names: the cost, and each model in the line's order with its four counts and its cost, a value that is no number as null", () => {
    const line = JSON.stringify({
      type: "result",
      is_error: false,
      result: "owl",
      total_cost_usd: 1.5,
      modelUsage: {
        "owl-large": { inputTokens: 1, outputTokens: 2, cacheReadInputTokens: 3, cacheCreationInputTokens: 4, costUSD: 1, webSearchRequests: 0, costBasis: "list" },
        "owl-small": { inputTokens: "5", outputTokens: null, cacheReadInputTokens: 0, costUSD: 0.5 },
        "owl-odd": 7,
      },
    });
    expect(eventsForLine(line)).toEqual([
      {
        type: "result",
        text: "owl",
        isError: false,
        usage: {
          costUsd: 1.5,
          converted: true,
          models: [
            { model: "owl-large", inputTokens: 1, outputTokens: 2, cacheReadTokens: 3, cacheWriteTokens: 4, costUsd: 1 },
            { model: "owl-small", inputTokens: null, outputTokens: null, cacheReadTokens: 0, cacheWriteTokens: null, costUsd: 0.5 },
            { model: "owl-odd", inputTokens: null, outputTokens: null, cacheReadTokens: null, cacheWriteTokens: null, costUsd: null },
          ],
        },
      },
    ]);
    // A model's tokens with no cost of the turn, and a cost with no model.
    expect(eventsForLine('{"type":"result","modelUsage":{}}')).toEqual([{ type: "result", text: "", isError: false, usage: { costUsd: null, converted: true, models: [] } }]);
    expect(eventsForLine('{"type":"result","total_cost_usd":0}')).toEqual([{ type: "result", text: "", isError: false, usage: { costUsd: 0, converted: true, models: [] } }]);
  });

  it("marks the cost of a turn as a guess where the CLI names `unknown` as a model's price table, on the line Claude Code 2.1.356 printed for a model it does not know, and the sheet composed from it says so on the stage's line and in the sum (S1 of #141)", () => {
    // The line of a run against the suite's stand-in model on 2026-12-23, launched on a model of an invented name; its ids and its time are replaced.
    const line = readFileSync(join(__dirname, "fixtures", "claude-unpriced-result.jsonl"), "utf8").trimEnd();
    const [event] = eventsForLine(line);
    const usage = event?.type === "result" ? event.usage : null;
    expect(usage).toEqual({ costUsd: 0.058807399999999996, converted: true, guessed: true, models: [{ model: "owl-unknown", inputTokens: 2000, outputTokens: 1, cacheReadTokens: 11617, cacheWriteTokens: 6058, costUsd: 0.058807399999999996 }] });
    const entry: LedgerEntry = { workItemId: 1, repo: "/repos/project", branch: "feat/x", stage: { role: "proofer", stage: "round" }, chain: { kind: "round", round: 1 }, startedAt: 0, endedAt: 60_000, state: "finished", stopped: null, usage };
    const back = composeBack({ head: "a".repeat(40), record: null, lapsedBy: null, rounds: [], refusals: [], unreadRefusals: 0, left: [] }, [entry], 0);
    expect(back.rounds[0]?.stages.map(({ cost }) => costText(cost))).toEqual(["$0.06 converted (a guess)"]);
    expect(back.sums).toEqual(["The chain's stages cost $0.06 converted (a guess)."]);
  });

  it("marks a turn on two models as a guess where one of them has no known price, and none where every model names another price table or none, or where the turn reported no cost (S1 of #141)", () => {
    const guessed = (costs: Record<string, unknown>, total: number | null = 1): unknown => {
      const [event] = eventsForLine(JSON.stringify({ type: "result", is_error: false, total_cost_usd: total, modelUsage: costs }));
      return event?.type === "result" ? [event.usage !== null, event.usage !== null && "guessed" in event.usage ? event.usage.guessed : "absent"] : null;
    };
    expect(guessed({ "owl-large": { costUSD: 0.5, costBasis: "list" }, "owl-new": { costUSD: 0.5, costBasis: "unknown" } })).toEqual([true, true]);
    expect(guessed({ "owl-large": { costUSD: 0.5, costBasis: "list" }, "owl-small": { costUSD: 0.5, costBasis: "contract" } })).toEqual([true, "absent"]);
    expect(guessed({ "owl-large": { costUSD: 1 }, "owl-odd": 7 })).toEqual([true, "absent"]);
    expect(guessed({ "owl-new": { costBasis: "unknown" } }, null)).toEqual([true, "absent"]);
  });

  it("maps a result of the subtype the CLI prints at its dollar cap with `budget` set, an error as any, and a result of any other subtype, an error among them, with no `budget` (S14)", () => {
    const capped = JSON.stringify({ type: "result", subtype: "error_max_budget_usd", is_error: true, errors: ["Reached maximum budget ($0.01)"], total_cost_usd: 0.6, modelUsage: { owl: { inputTokens: 2, outputTokens: 3, cacheReadInputTokens: 0, cacheCreationInputTokens: 1, costUSD: 0.6 } } });
    expect(eventsForLine(capped, undefined, true)).toEqual([
      { type: "result", text: "", isError: true, budget: true, usage: { costUsd: 0.6, converted: false, models: [{ model: "owl", inputTokens: 2, outputTokens: 3, cacheReadTokens: 0, cacheWriteTokens: 1, costUsd: 0.6 }] } },
    ]);
    for (const subtype of ["success", "error_max_turns", "error_during_execution", "error_max_budget", 7, null]) {
      const [event] = eventsForLine(JSON.stringify({ type: "result", subtype, is_error: true }));
      expect(event, String(subtype)).toEqual({ type: "result", text: "", isError: true, usage: null });
      expect(event, String(subtype)).not.toHaveProperty("budget");
    }
  });

  it("maps each model call to one `used` event as the call ends: its model, input and cache counts from its `message_start`, its final output count from its `message_delta`, no cost, and the cost marked as converted unless the login names a key (S5)", () => {
    const start = (id: string, model: unknown, usage: unknown): string => JSON.stringify({ type: "stream_event", event: { type: "message_start", message: { id, model, usage } }, api_message_id: id });
    const delta = (id: string, usage: unknown): string => JSON.stringify({ type: "stream_event", event: { type: "message_delta", delta: { stop_reason: "tool_use" }, usage }, api_message_id: id });
    const open: OpenCalls = new Map();
    // The call's opening says nothing yet, and its counts wait.
    expect(eventsForLine(start("msg_1", "owl-large", { input_tokens: 1000, output_tokens: 1, cache_read_input_tokens: 20, cache_creation_input_tokens: 30 }), undefined, false, open)).toEqual([]);
    expect(open.size).toBe(1);
    // The calls are told apart by their ids, and each ends with its own final output count.
    expect(eventsForLine(start("msg_2", "owl-small", { input_tokens: 5, output_tokens: 1 }), undefined, true, open)).toEqual([]);
    expect(eventsForLine(delta("msg_1", { output_tokens: 777 }), undefined, false, open)).toEqual([
      { type: "used", usage: { costUsd: null, converted: true, models: [{ model: "owl-large", inputTokens: 1000, outputTokens: 777, cacheReadTokens: 20, cacheWriteTokens: 30, costUsd: null }] } },
    ]);
    expect(eventsForLine(delta("msg_2", { output_tokens: 5 }), undefined, true, open)).toEqual([
      { type: "used", usage: { costUsd: null, converted: false, models: [{ model: "owl-small", inputTokens: 5, outputTokens: 5, cacheReadTokens: null, cacheWriteTokens: null, costUsd: null }] } },
    ]);
    // A call that ended is reported once: its id is no longer open.
    expect(open.size).toBe(0);
    expect(eventsForLine(delta("msg_1", { output_tokens: 777 }), undefined, false, open)).toEqual([]);
    // A call whose opening was not seen, a count that is no number, and a call that names no model are not guessed at.
    expect(eventsForLine(delta("msg_9", { output_tokens: 3 }), undefined, false, open)).toEqual([]);
    eventsForLine(start("msg_3", "owl", { input_tokens: "7" }), undefined, false, open);
    expect(eventsForLine(delta("msg_3", {}), undefined, false, open)).toMatchObject([{ usage: { models: [{ model: "owl", inputTokens: null, outputTokens: null }] } }]);
    for (const model of [undefined, "", 7]) {
      eventsForLine(start("msg_4", model, { input_tokens: 1 }), undefined, false, open);
      expect(eventsForLine(delta("msg_4", { output_tokens: 1 }), undefined, false, open), String(model)).toEqual([]);
    }
  });

  it("names a call's cache lifetime by the counts its `message_start` gives each: the shorter where it wrote under both, and none where it wrote nothing or named no lifetime (S1)", () => {
    const cacheMs = (cache_creation: unknown): unknown => {
      const open: OpenCalls = new Map();
      eventsForLine(JSON.stringify({ type: "stream_event", event: { type: "message_start", message: { id: "msg_1", model: "owl", usage: { input_tokens: 1, cache_creation_input_tokens: 9, cache_creation } } }, api_message_id: "msg_1" }), undefined, false, open);
      const [event] = eventsForLine(JSON.stringify({ type: "stream_event", event: { type: "message_delta", usage: { output_tokens: 1 } }, api_message_id: "msg_1" }), undefined, false, open);
      return event?.type === "used" ? event.cacheMs : event;
    };
    expect(cacheMs({ ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 9 })).toBe(3_600_000);
    expect(cacheMs({ ephemeral_5m_input_tokens: 9, ephemeral_1h_input_tokens: 0 })).toBe(300_000);
    expect(cacheMs({ ephemeral_1h_input_tokens: 4, ephemeral_5m_input_tokens: 5 })).toBe(300_000);
    for (const none of [{ ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 0 }, {}, undefined, null, 9, { ephemeral_1h_input_tokens: "9" }, { ephemeral_24h_input_tokens: 9 }]) expect(cacheMs(none), JSON.stringify(none)).toBeUndefined();
  });

  it("reads no call's counts without a record of the open calls, from a stream event of another kind, from a line naming no call, or from an `assistant` line, whose output count is the call's as it opened", () => {
    const delta = JSON.stringify({ type: "stream_event", event: { type: "message_delta", usage: { output_tokens: 777 } }, api_message_id: "msg_1" });
    expect(eventsForLine(delta)).toEqual([]);
    const open: OpenCalls = new Map();
    // A call is open, and only its `message_delta` closes it.
    eventsForLine(JSON.stringify({ type: "stream_event", event: { type: "message_start", message: { model: "owl", usage: {} } }, api_message_id: "msg_1" }), undefined, false, open);
    for (const kind of ["content_block_delta", "message_stop", "content_block_start"]) expect(eventsForLine(JSON.stringify({ type: "stream_event", event: { type: kind, usage: { output_tokens: 1 } }, api_message_id: "msg_1" }), undefined, false, open), kind).toEqual([]);
    expect(open.size).toBe(1);
    // A line that names no call by `api_message_id` is read as none: neither its opening nor its end is kept or reported.
    expect(eventsForLine(JSON.stringify({ type: "stream_event", event: { type: "message_delta", usage: { output_tokens: 1 } } }), undefined, false, open)).toEqual([]);
    expect(eventsForLine(JSON.stringify({ type: "stream_event", event: { type: "message_start", message: { id: "msg_5", model: "owl", usage: {} } } }), undefined, false, open)).toEqual([]);
    expect(eventsForLine(JSON.stringify({ type: "stream_event", event: { type: "message_delta", usage: { output_tokens: 1 } }, api_message_id: 5 }), undefined, false, open)).toEqual([]);
    expect(open.size).toBe(1);
    expect(eventsForLine(JSON.stringify({ type: "stream_event" }), undefined, false, open)).toEqual([]);
    expect(eventsForLine(JSON.stringify({ type: "assistant", message: { id: "msg_1", model: "owl", usage: { input_tokens: 1, output_tokens: 1 }, content: [{ type: "text", text: "a" }] } }), undefined, false, open)).toEqual([{ type: "text", text: "a" }]);
  });

  it("maps each text block of a message, and no block of another kind", () => {
    const line = JSON.stringify({ type: "assistant", message: { content: [{ type: "thinking", thinking: "hm" }, { type: "text", text: "a" }, { type: "tool_use", name: "Bash" }, { type: "other", text: "not the answer" }, { type: "text", text: "b" }, { type: "text", text: "" }] } });
    expect(eventsForLine(line)).toEqual([
      { type: "text", text: "a" },
      { type: "text", text: "b" },
    ]);
  });
});
