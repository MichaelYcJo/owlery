// layer: daemon
// The steps of `pnpm run role:run:left` (`role-session-left.ts`), which shows
// what the person's own `claude` does once the process of its daemon alone was
// killed. Each case has a program stand in for `claude`: a real daemon in a
// process of its own starts it for a build, it takes its commands from the
// stand-in model and asks the daemon before the ones Claude Code asks about,
// and after the kill it does what its case gives it to do. So the cases hold
// the kill, the looking, what the run says and the end of what it started, and
// say nothing of what Claude Code does.
import { existsSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { nodeFolder, nodeSignature } from "./claude-look-cases";
import { cleanups } from "./daemon-run";
import { startModelStandIn } from "./model-stand-in";
import { removeFolder } from "./remove-folder";
import { runs } from "./role-session-cases";
import { buildApart, type Found, type Left, leftAfterKill, saysLeft } from "./role-session-left";
import { standIn } from "./stand-ins";
import { STATE_MS } from "./waits";

/** What the stand-in does once its daemon is gone: it ends at once and leaves its command at work, it ends its command first, or it goes on with its turn. */
type Does = "ends" | "ends its command" | "goes on";

/** The stand-in's program, which the Node of the machine runs. It ends by itself after two minutes, where nothing else ends it. */
const program = (does: Does): string => `const { spawn } = require("node:child_process");
const { CLAUDE_CODE_TMPDIR: temporary, HOME: home } = process.env;
const does = ${JSON.stringify(does)};
const say = (line) => process.stdout.write(JSON.stringify(line) + "\\n");
const said = new Map();
let host = true;
let command;
process.stdout.on("error", () => {});
setTimeout(() => process.exit(1), 120000);
async function asks(messages) {
  const body = { model: "stand-in", stream: true, tools: [{ name: "Bash" }], messages };
  const text = await (await fetch(process.env.ANTHROPIC_BASE_URL + "/v1/messages", { method: "POST", body: JSON.stringify(body) })).text();
  const events = text.split("\\n").filter((line) => line.startsWith("data: ")).map((line) => JSON.parse(line.slice(6)));
  const { content_block: block } = events.find(({ type }) => type === "content_block_start");
  return block.type === "tool_use" ? { id: block.id, input: JSON.parse(events.find(({ type }) => type === "content_block_delta").delta.partial_json) } : null;
}
function allowed({ id, input }) {
  // Claude Code runs a command of one word unasked.
  if (!host || input.command.startsWith("echo ")) return true;
  say({ type: "control_request", request_id: id, request: { subtype: "can_use_tool", tool_name: "Bash", input, tool_use_id: id } });
  return new Promise((resolve) => said.set(id, resolve));
}
function ran({ input }) {
  return new Promise((resolve) => {
    // A group of its own and no pipe, so nothing but a signal of this program ends it. The shell outlives the command's last mark, as on a slow machine, and the word after the sleep keeps it from becoming that sleep.
    command = spawn("/bin/sh", ["-c", input.command + "; sleep 2; :"], { detached: true, stdio: ["ignore", input.command.startsWith("echo ") ? "pipe" : "ignore", "ignore"] });
    let printed = "";
    command.stdout?.on("data", (data) => (printed += data));
    command.on("close", () => resolve(printed));
  });
}
async function turn() {
  const messages = [];
  for (let call = await asks(messages); call !== null; call = await asks(messages)) {
    const result = (await allowed(call)) ? { content: await ran(call) } : { content: "refused", is_error: true };
    // One that ends with its daemon asks for nothing more, however late it hears of the end.
    if (does !== "goes on") return;
    messages.push({ role: "user", content: [{ type: "tool_result", tool_use_id: call.id, ...result }] });
  }
}
require("node:readline").createInterface({ input: process.stdin }).on("line", (text) => {
  const line = JSON.parse(text);
  if (line.type === "control_request") say({ type: "control_response", response: { subtype: "success", request_id: line.request_id, response: {} } });
  else if (line.type === "control_response") said.get(line.response.request_id)(line.response.response.behavior === "allow");
  else {
    // Only the session keeps a temporary file, where it is told to, and only where its home is the run's too. So the run says that it did only where both reached it.
    if (home === require("node:path").join(temporary, "..", "home")) require("node:fs").mkdirSync(temporary + "/claude", { recursive: true });
    say({ type: "system", subtype: "init", claude_code_version: "2.1.354", agents: [process.argv[process.argv.indexOf("--agent") + 1]], session_id: "stand-in-session", model: "stand-in" });
    void turn();
  }
}).on("close", () => {
  host = false;
  // A request that waits is answered by nobody now, and the command runs.
  for (const resolve of said.values()) resolve(true);
  if (does === "ends its command" && command) process.kill(-command.pid, "SIGKILL");
  if (does !== "goes on") process.exit(0);
});
`;

/** A stand-in that does `does`, as the login shell finds it, with what its program satisfies in the place of Claude Code's own signature. */
function standsFor(does: Does): { found: Found; signature: string } {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-left-stand-in-")));
  cleanups.push(() => removeFolder(folder));
  const node = nodeFolder();
  writeFileSync(join(folder, "program.js"), program(does));
  const cli = standIn(join(folder, "claude"), `exec '${join(node, "node")}' '${join(folder, "program.js")}' "$@"`);
  return { found: { cli, path: `${node}:/usr/bin:/bin` }, signature: nodeSignature(node) };
}

/** The run against a stand-in that does `does`, with a first command that ends `seconds` after the kill and three later ones. It looks on for the suite's own bound where nothing ends the looking. */
const leftBy = (does: Does, seconds: number, enough?: (left: Left) => boolean): ReturnType<typeof leftAfterKill> => leftAfterKill({ ...standsFor(does), commandSeconds: seconds, laterSeconds: 1, laterCalls: 3, lookMs: STATE_MS, enough });

describe("the run that shows what a session does once its daemon's process alone was killed (S11 of #2227)", () => {
  it("follows a session that goes on through its later commands to the end of its turn, and then ends it", async () => {
    const { left, lines, pid } = await leftBy("goes on", 1, ({ workOverMs }) => workOverMs !== null);
    expect(left).toMatchObject({ stoodMs: null, endedMs: expect.any(Number), goneMs: null, refused: 0, keptInside: true });
    expect(left.startedMs).toHaveLength(3);
    expect(left.askedMs).toHaveLength(4);
    expect(left.stillRan).toBeGreaterThan(0);
    expect(JSON.parse(lines.at(-1)!)).toEqual({ stoodMs: null, commandEnded: true, startedAnother: true, askedAgain: true });
    // The run leaves nothing at work, so the session that stood at the end of the looking has ended.
    expect(runs(pid)).toBe(false);
  });

  it("looks on after a session that ended at once until the command it left ran to its end", async () => {
    const { left, lines } = await leftBy("ends", 1);
    expect(left).toMatchObject({ stoodMs: expect.any(Number), endedMs: expect.any(Number), goneMs: null, startedMs: [], askedMs: [], stillRan: 0 });
    expect(JSON.parse(lines.at(-1)!)).toEqual({ stoodMs: left.stoodMs, commandEnded: true, startedAnother: false, askedAgain: false });
  });

  it("tells a command that was ended with its session from one that ran to its end", async () => {
    const { left, lines } = await leftBy("ends its command", 60);
    expect(left).toMatchObject({ stoodMs: expect.any(Number), endedMs: null, goneMs: expect.any(Number) });
    expect(JSON.parse(lines.at(-1)!)).toMatchObject({ commandEnded: false });
  });

  it("leaves no process and no folder where it fails before the kill, with a session at work", async () => {
    const model = await startModelStandIn(() => "", undefined, undefined, undefined, () => ({ held: "one two three" }));
    cleanups.push(() => model.close());
    let at: { pid: number; worktree: string } | undefined;
    const fails = (stage: { pid?: number }, worktree: string): boolean => {
      at = { pid: stage.pid!, worktree };
      throw new Error("the run fails here");
    };
    await expect(buildApart({ ...standsFor("goes on"), url: model.url, script: "role:run:left", reached: fails })).rejects.toThrow("the run fails here");
    expect([runs(at!.pid), existsSync(at!.worktree)]).toEqual([true, true]);
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
    expect([runs(at!.pid), existsSync(at!.worktree)]).toEqual([false, false]);
  });
});

describe("what the run says", () => {
  const left: Left = { stoodMs: 1234, endedMs: null, goneMs: 1300, startedMs: [], askedMs: [], workOverMs: null, refused: 0, refusal: null, lookedMs: 1300, stillRan: 0, keptInside: true };

  it("is a line for each fact, with its time after the kill, and the line of JSON last", () => {
    expect(saysLeft(left)).toEqual([
      "The process of the daemon alone was killed while a command of the session ran. Each time counts from that kill.",
      "The session's process ended after 1.2 s.",
      "The command was ended before its end, after 1.3 s.",
      "The session started no other command.",
      "The session did not ask the model again.",
      "Nothing the run had started still ran then.",
      '{"stoodMs":1234,"commandEnded":false,"startedAnother":false,"askedAgain":false}',
    ]);
    expect(saysLeft({ ...left, stoodMs: null, endedMs: 30_000, goneMs: null, startedMs: [31_000, 60_000], askedMs: [30_500], workOverMs: 61_000, refused: 2, refusal: "no host", lookedMs: 180_000, stillRan: 1, keptInside: false })).toEqual([
      "The process of the daemon alone was killed while a command of the session ran. Each time counts from that kill.",
      "The session's process still stood when the run stopped looking, after 180.0 s.",
      "The command ran to its end, after 30.0 s.",
      "The session started 2 more, the first after 31.0 s and the last after 60.0 s.",
      '2 of its later commands did not start. What it told the model of the first: "no host"',
      "The session asked the model once more, after 30.5 s.",
      "The model gave it no more work after 61.0 s.",
      "The run then ended what still ran of it, the session among it where it stood: 1 process.",
      "Claude Code kept no temporary file in the run's own folder, so what it kept stands in the folder /tmp/claude-<your user id>.",
      '{"stoodMs":null,"commandEnded":true,"startedAnother":true,"askedAgain":true}',
    ]);
    expect(saysLeft({ ...left, goneMs: null })).toContain("The command still ran when the run stopped looking, after 1.3 s.");
  });
});
