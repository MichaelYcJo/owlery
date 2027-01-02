// The fake roles in the built app: a stand-in for the user's Claude Code CLI
// that the daemon of a built app starts for a role session, and that answers
// the sessions it starts in the worktrees named as `chain-roles.ts#roles` answers
// them with its defaults, through the case. The built app runs the Claude
// adapter, so the stand-in speaks the CLI's stream-json: it reads the
// handshake and the prompt's line, leaves the prompt's line in a file of its
// folder, waits for the case's answer beside it, and prints the `init` line
// that names the agent it was launched as and a version the adapter checks,
// then the answer's `result` line. The case reads each prompt the moment it
// stands and writes the answer: a proofer's round with no finding, an
// inspector's section that clears and confirms what it owes, and an
// orchestrator's judgment as `chain-roles.ts#judges` gives it. It also
// answers the look the adapter takes at it before a session of a linked
// worktree (`claude-look-cases.ts#ANSWERS_A_LOOK`). A case that reads what
// stands while a session works keeps the answers back (`hold`), and one that
// ends the daemon under a session has every later one fail (`refuse`). Every other
// call fails, as the plain stand-in of a built-app case does: a session in
// another folder, a refresh of an account's usage, which names no agent, and
// a session the case has not answered in a minute.
import { mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { clean, givenInspection, givenRound, judges, runSection } from "./chain-roles";
import { ANSWERS_A_LOOK } from "./claude-look-cases";
import { standIn } from "./stand-ins";

/** The stand-in: the CLI's path, the prompts it was given in their order, and the stop of the case's reading. */
export interface RoleStandIn {
  cli: string;
  prompts: string[];
  /** Keeps back the answer of each session that asks from now on, or answers each that waits. */
  hold: (keeps: boolean) => void;
  /** Has each session that starts from now on fail before it reads its prompt. */
  refuse: () => void;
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

/** The line a session ends with, holding the answer of the fake role its prompt is for. */
const resultOf = (prompt: string): string => `${JSON.stringify({ type: "result", subtype: "success", is_error: false, result: answerOf(prompt) })}\n`;

/** Makes the stand-in in `folder`, answering the sessions started in each of `worktrees`, and starts reading its prompts. */
export function roleStandIn(folder: string, ...worktrees: string[]): RoleStandIn {
  const asks = join(folder, "asks");
  mkdirSync(asks, { recursive: true });
  const cli = standIn(
    join(folder, "cli"),
    [
      `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi`,
      // A look starts in the main checkout.
      ANSWERS_A_LOOK,
      `case "$(pwd -P)" in ${worktrees.map((each) => `'${realpathSync(each)}'`).join("|")}) ;; *) exit 1 ;; esac`,
      `agent=""; previous=""`,
      `for each in "$@"; do [ "$previous" = "--agent" ] && agent="$each"; previous="$each"; done`,
      `[ -n "$agent" ] || exit 1`,
      `[ ! -f '${asks}/refuse' ] || exit 1`,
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
  const answered = new Set<string>();
  /** The prompts whose answers are kept back, each by the file its answer goes to. */
  const kept = new Map<string, string>();
  let holds = false;
  const give = (file: string, said: string): void => {
    writeFileSync(`${file}.tmp`, said);
    renameSync(`${file}.tmp`, file);
  };
  const reading = setInterval(() => {
    for (const name of readdirSync(asks)) {
      if (!name.endsWith(".prompt") || answered.has(name)) continue;
      answered.add(name);
      const line = JSON.parse(readFileSync(join(asks, name), "utf8")) as { message: { content: { text: string }[] } };
      const prompt = line.message.content.map(({ text }) => text).join("");
      prompts.push(prompt);
      const answer = join(asks, name.replace(/\.prompt$/u, ".answer"));
      if (holds) kept.set(answer, prompt);
      else give(answer, resultOf(prompt));
    }
  }, 100);
  const hold = (keeps: boolean): void => {
    holds = keeps;
    if (keeps) return;
    for (const [file, prompt] of kept) give(file, resultOf(prompt));
    kept.clear();
  };
  return { cli, prompts, hold, refuse: () => writeFileSync(join(asks, "refuse"), ""), stop: () => clearInterval(reading) };
}
