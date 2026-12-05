// The fake roles in the built app: a stand-in for the user's Claude Code CLI
// that the daemon of a built app starts for a role session, and that answers
// the sessions it starts in one worktree as `chain-roles.ts#roles` answers
// them with its defaults, through the case. The built app runs the Claude
// adapter, so the stand-in speaks the CLI's stream-json: it reads the
// handshake and the prompt's line, leaves the prompt's line in a file of its
// folder, waits for the case's answer beside it, and prints the `init` line
// that names the agent it was launched as and a version the adapter checks,
// then the answer's `result` line. The case reads each prompt the moment it
// stands and writes the answer: a proofer's round with no finding, an
// inspector's section that clears and confirms what it owes, and an
// orchestrator's judgment as `chain-roles.ts#judges` gives it. While the case
// holds the answers, a prompt is read and its answer waits until the case
// lets the answers go. Every other
// call fails, as the plain stand-in of a built-app case does: a session in
// another folder, a refresh of an account's usage, which names no agent, and
// a session the case has not answered in a minute.
import { mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { clean, givenInspection, givenRound, judges, runSection } from "./chain-roles";
import { standIn } from "./stand-ins";

/** The stand-in: the CLI's path, the prompts it was given in their order, the hold of the answers and their release, and the stop of the case's reading. */
export interface RoleStandIn {
  cli: string;
  prompts: string[];
  hold: () => void;
  release: () => void;
  stop: () => void;
}

/** The answer of the fake role a prompt is for, read from the prompt as `chain-roles.ts` reads it. */
function answerOf(prompt: string): string {
  const inspection = givenInspection(prompt);
  if (inspection.heading !== "") return runSection(inspection, "cleared", inspection.owed);
  const round = givenRound(prompt);
  if (round.heading !== "") return clean(round);
  return judges(prompt);
}

/** Makes the stand-in in `folder`, answering the sessions started in `worktree`, and starts reading its prompts. */
export function roleStandIn(folder: string, worktree: string): RoleStandIn {
  const asks = join(folder, "asks");
  mkdirSync(asks, { recursive: true });
  const cli = standIn(
    join(folder, "cli"),
    [
      `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi`,
      `[ "$(pwd -P)" = '${realpathSync(worktree)}' ] || exit 1`,
      `agent=""; previous=""`,
      `for each in "$@"; do [ "$previous" = "--agent" ] && agent="$each"; previous="$each"; done`,
      `[ -n "$agent" ] || exit 1`,
      `asked='${asks}'/$$`,
      `IFS= read -r handshake`,
      `IFS= read -r prompt`,
      `printf '%s\\n' "$prompt" > "$asked.tmp" && mv "$asked.tmp" "$asked.prompt"`,
      `waited=0`,
      `while [ ! -f "$asked.answer" ]; do [ "$waited" -lt 600 ] || exit 1; sleep 0.1; waited=$((waited + 1)); done`,
      `printf '{"type":"system","subtype":"init","claude_code_version":"2.1.330","agents":["%s"],"session_id":"stand-in-%s","model":"stand-in"}\\n' "$agent" "$$"`,
      `cat "$asked.answer"`,
      `cat > /dev/null`,
    ].join("\n"),
  );
  const prompts: string[] = [];
  // Each prompt read, by its file's name, and whether it was answered.
  const read = new Map<string, { prompt: string; answered: boolean }>();
  let holding = false;
  const reading = setInterval(() => {
    for (const name of readdirSync(asks)) {
      if (!name.endsWith(".prompt")) continue;
      let ask = read.get(name);
      if (ask === undefined) {
        const line = JSON.parse(readFileSync(join(asks, name), "utf8")) as { message: { content: { text: string }[] } };
        ask = { prompt: line.message.content.map(({ text }) => text).join(""), answered: false };
        read.set(name, ask);
        prompts.push(ask.prompt);
      }
      if (ask.answered || holding) continue;
      ask.answered = true;
      const answer = join(asks, name.replace(/\.prompt$/u, ".answer"));
      writeFileSync(`${answer}.tmp`, `${JSON.stringify({ type: "result", subtype: "success", is_error: false, result: answerOf(ask.prompt) })}\n`);
      renameSync(`${answer}.tmp`, answer);
    }
  }, 100);
  return { cli, prompts, hold: () => (holding = true), release: () => (holding = false), stop: () => clearInterval(reading) };
}
