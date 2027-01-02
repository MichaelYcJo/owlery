// What the cases of a session's `claude` in a linked worktree share
// (`claude-program.test.ts`): a program that stands for Claude Code, which
// answers the handshake of a host, notes how each run of it was started, and
// takes one turn; and what a shell stand-in for it does first, so that the
// look Owlery takes at it (`src/daemon/claude-program.ts`) ends at once.
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

/** One start of the program: its id, the folder it started in, its arguments, its environment, and whether a turn was asked of it. */
export interface Started {
  pid: number;
  cwd: string;
  args: string[];
  env: Record<string, string>;
  turn: boolean;
}

/** The folder of a Node for a `PATH`: the one the package manager runs on, or the first of this run's `PATH` where no package manager started it. The cases themselves run on Electron's. */
export const nodeFolder = (): string => dirname(process.env.npm_node_execpath ?? execFileSync("/usr/bin/which", ["node"], { encoding: "utf8" }).trim());

/** What a program that the Node of `folder` runs satisfies, in the place of Claude Code's own signature: it is that Node. */
export const nodeSignature = (folder: string): string => `identifier "${/^Identifier=(.+)$/mu.exec(spawnSync("/usr/bin/codesign", ["-dv", join(folder, "node")], { encoding: "utf8" }).stderr)?.[1] ?? ""}"`;

/** How long the program runs where nothing ends it, in milliseconds, longer than any case waits: a run that breaks the end of a look leaves it behind. */
const OWN_END_MS = 120_000;

/** Writes the program at `file`. Each run adds a line to `log` when it starts and one when a turn is asked of it. */
export function claudeProgram(file: string, log: string, name: string): string {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(
    file,
    `#!/usr/bin/env node
const { appendFileSync } = require("node:fs");
const noted = (turn) => appendFileSync(${JSON.stringify(log)}, JSON.stringify({ pid: process.pid, cwd: process.cwd(), args: [${JSON.stringify(name)}, ...process.argv.slice(2)], env: process.env, turn }) + "\\n");
const say = (line) => process.stdout.write(JSON.stringify(line) + "\\n");
// It ends by no request and by no end of its input, as a program that is busy does. Where nothing kills it, it ends by itself.
process.on("SIGTERM", () => {});
setTimeout(() => process.exit(1), ${String(OWN_END_MS)});
noted(false);
require("node:readline").createInterface({ input: process.stdin }).on("line", (line) => {
  const asked = JSON.parse(line);
  if (asked.type === "control_request") return say({ type: "control_response", response: { subtype: "success", request_id: asked.request_id, response: {} } });
  noted(true);
  say({ type: "system", subtype: "init", claude_code_version: "2.1.330", agents: ["claude", "owlery:proofer"], plugins: [{ name: "owlery" }] });
  say({ type: "result", is_error: false, result: "owl", total_cost_usd: 0 });
  process.exit(0);
});
`,
  );
  chmodSync(file, 0o755);
  return file;
}

/** The lines the program noted. */
export const startsIn = (log: string): Started[] =>
  existsSync(log)
    ? readFileSync(log, "utf8")
        .split("\n")
        .filter((line) => line !== "")
        .map((line) => JSON.parse(line) as Started)
    : [];

/**
 * What a shell stand-in for `claude` does before its own text where its
 * session runs in a linked worktree: at a look, which is the one launch with
 * no transcript and no role, it answers the handshake and waits to be ended, with no program
 * of its own, so the look reads the stand-in as the program. Its daemon or its
 * adapter is given `SHELL_SIGNATURE`.
 */
export const ANSWERS_A_LOOK = `case " $* " in *" --no-session-persistence "*) if read -r asked; then printf '%s\\n' '{"type":"control_response","response":{"subtype":"success","request_id":"owlery-initialize","response":{}}}'; while read -r asked; do :; done; fi; exit 0 ;; esac`;

/** What the program of a shell stand-in satisfies, in the place of Claude Code's own signature: it is macOS's shell. */
export const SHELL_SIGNATURE = "anchor apple";
