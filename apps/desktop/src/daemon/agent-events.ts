import type { AgentEvent, AskedQuestion } from "../shared/protocol-sessions";

// The Claude Code hooks Owlery listens to, as the neutral events its protocol
// carries. Another agent's adapter maps its own events onto the same values.
const CLAUDE_CODE: Record<string, AgentEvent> = {
  SessionStart: "session-start",
  UserPromptSubmit: "prompt",
  PreToolUse: "tool-start",
  PostToolUse: "tool-end",
  PostToolUseFailure: "tool-failed",
  PermissionRequest: "permission",
  Notification: "notification",
  Stop: "turn-end",
  StopFailure: "turn-failed",
};

/**
 * The neutral event of a Claude Code hook. A `StopFailure` whose input names an `agent_id` fired inside a
 * subagent: it ends the subagent's turn and not the session's, and the agent the person asked works on, so it
 * maps to no event.
 */
export function agentEventFor(hookName: string, payload: Record<string, unknown> = {}): AgentEvent | undefined {
  if (hookName === "StopFailure" && agentOf(payload) !== null) return undefined;
  return Object.hasOwn(CLAUDE_CODE, hookName) ? CLAUDE_CODE[hookName] : undefined;
}

/** The field of a Claude Code hook's input that holds what a person reads of the event: a text, or the name of a tool. */
const CLAUDE_CODE_SAID: Record<string, { text?: string; tool?: string } | undefined> = {
  PermissionRequest: { tool: "tool_name" },
  Notification: { text: "message" },
  Stop: { text: "last_assistant_message" },
  StopFailure: { text: "last_assistant_message" },
};

/**
 * The tool through which Claude Code's agent asks the person questions in its
 * own pane, and the hooks whose input holds a call of it before the person
 * answers. The call's `tool_input.questions` holds each question as
 * `question`, `header`, `options` and `multiSelect`, and each option as
 * `label`, `description` and `preview`.
 */
const CLAUDE_CODE_ASKS = { tool: "AskUserQuestion", hooks: ["PreToolUse", "PermissionRequest"] };

/** How many questions of one call, and how many choices of one question, the reader keeps: more than the question tool lets its agent ask. */
const MOST_QUESTIONS = 8;
const MOST_CHOICES = 8;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

/**
 * The id of the agent a Claude Code hook fired inside, which its input names
 * as `agent_id`, or null for an event of the session's own. A version of
 * Claude Code that names no agent sends an agent's events as the session's
 * own, and they are read as such.
 */
export function agentOf(payload: Record<string, unknown>): string | null {
  return isText(payload.agent_id) ? payload.agent_id : null;
}

/** How the prompt of a turn the session starts by itself opens: with the report of an agent it left in the background, or with the news that one ended (`test/fixtures/claude-background-agents.json`). */
const CLAUDE_CODE_OWN_PROMPTS = ["<agent-message", "<task-notification"];

/** Whether the input of a `UserPromptSubmit` holds a prompt the session gave itself, which a person did not type. A prompt that opens in no form known here is read as the person's. */
export function promptsItself(payload: Record<string, unknown>): boolean {
  const { prompt } = payload;
  return typeof prompt === "string" && CLAUDE_CODE_OWN_PROMPTS.some((opens) => prompt.startsWith(opens));
}

/** The texts of the entry Claude Code writes into its session log when the person interrupts a turn: of a reply, and of a tool call. No hook event says so. */
const CLAUDE_CODE_INTERRUPTED = ["[Request interrupted by user]", "[Request interrupted by user for tool use]"];

/**
 * Whether one line of a Claude Code session log is the entry of an
 * interrupted turn: a person's entry, of no subagent, whose content holds a
 * text block whose text, without the white space at its ends, is one of the
 * two texts. An entry a message of the person's wrote when it cut the turn is
 * none, because the agent works on that message at once. A line that does
 * not parse is none.
 */
export function isInterruptionEntry(line: string): boolean {
  let entry: unknown;
  try {
    entry = JSON.parse(line);
  } catch {
    return false;
  }
  if (!isRecord(entry) || entry.type !== "user" || entry.isSidechain === true || entry.interruptedBySendNow === true) return false;
  const content = isRecord(entry.message) ? entry.message.content : undefined;
  return Array.isArray(content) && content.some((block) => isRecord(block) && block.type === "text" && typeof block.text === "string" && CLAUDE_CODE_INTERRUPTED.includes(block.text.trim()));
}

/**
 * What an event tells of the agents a session started itself: one started,
 * one ended, one goes on, one asks the person, or one goes on whatever
 * becomes of the turn; the session's turn ended and these still run, `idle`
 * naming the ones that stay with the session between their turns; or the
 * session began anew. An agent is named by its id.
 */
export type AgentsTold = { is: "started" | "ended" | "goes-on" | "asks" | "outlives-turn"; agent: string } | { is: "turn-ended"; running: string[]; idle: string[] } | { is: "anew" };

/** The kinds of an entry of a `Stop`'s `background_tasks` that are an agent at work, and the kind that is listed for as long as it stays with the session, at work or not. A shell, a monitor and a cloud session are neither. */
const CLAUDE_CODE_AGENTS = ["subagent", "workflow"];
const CLAUDE_CODE_STAYS = "teammate";

/** The tools a session starts an agent of its own through: `Agent`, which an earlier Claude Code names `Task`, and a skill, which can run in an agent. A call of each can ask the person first. */
const CLAUDE_CODE_STARTS = ["Agent", "Task", "Skill"];

/** Whether a call of the tool can be what starts an agent, so that the start of one answers an ask to use it. */
export function startsAgent(tool: string | null): boolean {
  return tool !== null && CLAUDE_CODE_STARTS.includes(tool);
}

/** The hook of an agent's own that shows it goes on. The end of a tool call shows none: it can close a call that began before the person cut the turn. */
const CLAUDE_CODE_GOES_ON = "PreToolUse";

/** The `source` values of a `SessionStart` at which a session takes the place of the one the pane held. A compaction and a fork leave the pane's session as it is. */
const CLAUDE_CODE_ANEW = ["startup", "resume", "clear"];

/**
 * What a Claude Code hook tells of the agents the session started, or
 * undefined where it tells nothing of them. A `SubagentStop` still lists its
 * own agent as running, so its id alone is read. A `StopFailure` that names
 * an `agent_id` is that agent's end on an API error. An agent asks the
 * person where it requests a permission or calls the question tool. A `Stop` whose input
 * holds no list says nothing. The answer of a call that left its agent in
 * the background names the agent as one the turn's end does not end. The
 * recording `test/fixtures/claude-background-agents.json` holds the events
 * of a real session.
 */
export function agentsTold(hookName: string, payload: Record<string, unknown>): AgentsTold | undefined {
  const agent = agentOf(payload);
  if (agent !== null) {
    if (hookName === "SubagentStart") return { is: "started", agent };
    if (hookName === "SubagentStop" || hookName === "StopFailure") return { is: "ended", agent };
    if (hookName === "PermissionRequest" || questionsOf(hookName, payload) !== null) return { is: "asks", agent };
    return hookName === CLAUDE_CODE_GOES_ON ? { is: "goes-on", agent } : undefined;
  }
  if (hookName === "SessionStart") return CLAUDE_CODE_ANEW.includes(payload.source as string) ? { is: "anew" } : undefined;
  if (hookName === "PostToolUse") {
    const answer = payload.tool_response;
    return isRecord(answer) && answer.isAsync === true && isText(answer.agentId) ? { is: "outlives-turn", agent: answer.agentId } : undefined;
  }
  if (hookName !== "Stop" || !Array.isArray(payload.background_tasks)) return undefined;
  const listed = payload.background_tasks.filter(isRecord).flatMap(({ id, type, status }) => (isText(id) && status === "running" ? [{ id, type }] : []));
  return { is: "turn-ended", running: listed.filter(({ type }) => CLAUDE_CODE_AGENTS.includes(type as string)).map(({ id }) => id), idle: listed.filter(({ type }) => type === CLAUDE_CODE_STAYS).map(({ id }) => id) };
}

/** The choices of one question: each option whose label is text, with its description as what it leads to, or the empty text where the description is no text. */
function choicesOf(options: unknown): AskedQuestion["options"] {
  const entries = Array.isArray(options) ? options : [];
  return entries.flatMap((option) => (isRecord(option) && isText(option.label) ? [{ label: option.label, implies: typeof option.description === "string" ? option.description : "" }] : [])).slice(0, MOST_CHOICES);
}

/** The questions a call of the question tool asks, in the call's order: each entry whose question is text, with its choices. Null where the event is no such call or the call holds no question. A question's header and an option's preview are not read. */
function questionsOf(hookName: string, payload: Record<string, unknown>): AskedQuestion[] | null {
  if (!CLAUDE_CODE_ASKS.hooks.includes(hookName) || payload.tool_name !== CLAUDE_CODE_ASKS.tool) return null;
  const input = payload.tool_input;
  const entries = isRecord(input) && Array.isArray(input.questions) ? input.questions : [];
  const questions = entries.flatMap((entry) => (isRecord(entry) && isText(entry.question) ? [{ asks: entry.question, options: choicesOf(entry.options), multiple: entry.multiSelect === true }] : [])).slice(0, MOST_QUESTIONS);
  return questions.length > 0 ? questions : null;
}

/**
 * What an agent's own event says to a person: its text, the tool it asks
 * for, and the questions it asks the person with the choices it offers.
 * The text and the tool are each null where the event carries none, carries
 * one that is not text, or carries one with nothing to read in it, and the
 * questions are null where the event asks none. Where it asks one, the text
 * is the first question's. An event that is not in the map says none of the
 * three.
 */
export function agentSaid(hookName: string, payload: Record<string, unknown>): { text: string | null; tool: string | null; questions: AskedQuestion[] | null } {
  const fields = CLAUDE_CODE_SAID[hookName];
  const read = (field: string | undefined): string | null => {
    const value = field === undefined ? undefined : payload[field];
    return isText(value) ? value : null;
  };
  const questions = questionsOf(hookName, payload);
  return { text: questions?.[0]?.asks ?? read(fields?.text), tool: read(fields?.tool), questions };
}
