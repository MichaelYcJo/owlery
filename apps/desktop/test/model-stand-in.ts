// A stand-in for the model's API, on the loopback address, for a check that
// runs the real `claude` CLI: the CLI is pointed at it with
// `ANTHROPIC_BASE_URL` and a key that is no key, so the check spends no usage
// and needs no login. Its first answer to a session that holds `Bash` is one
// call of that tool with the command it was given, and each answer after it
// is the next of the later calls it was given, one a turn, so the calls the
// check is about are made by the stand-in and not by a model's turn. Every
// other streamed request to the messages endpoint, and each one after the
// last call, is answered with one line of text, each streamed answer with
// the headers it was given. A check whose sessions answer in turns of their
// own gives the answer to each request in place of these, one that opens and
// never ends among them. It answers only what a run
// showed the CLI asks, streamed messages
// requests: any other request, a messages request that is not streamed among
// it, is refused with 404 and its method and path, and the check prints every
// request the stand-in kept.
import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";

/** What the stand-in kept of one request: its method, its path with its query, and its body as JSON, or null where the body was none. */
export interface Received {
  method: string;
  path: string;
  body: Record<string, unknown> | null;
}

/** A call the stand-in makes after its first: the tool's name and the input it is called with. */
export interface StandInCall {
  name: string;
  input: Record<string, unknown>;
}

/** An answer the stand-in opens with this text and never ends, as a model's answer is that a stop of its session cuts. */
export interface StandInHeld {
  held: string;
}

/** A block of content the stand-in answers with: a call, or a line of text. */
type Block = { type: "tool_use"; id: string; name: string; input: Record<string, unknown> } | { type: "text"; text: string };

/** The line of text every answer but a call holds. */
export const STAND_IN_TEXT = "The stand-in model makes no other call.";

/** The tool results a request's messages hold, each as the CLI sent it. */
export function toolResults(body: Record<string, unknown> | null): Record<string, unknown>[] {
  const messages = Array.isArray(body?.messages) ? (body.messages as { content?: unknown }[]) : [];
  return messages.flatMap((message) => (Array.isArray(message.content) ? (message.content as Record<string, unknown>[]).filter((block) => block.type === "tool_result") : []));
}

/** What a call used as its answer opens, where a check gives the stand-in no other. */
const STAND_IN_USAGE: Record<string, unknown> = { input_tokens: 1, output_tokens: 1 };

/** An assistant message of the API, holding the blocks given and the reason it stopped, with what the call used as it opened, and an id of its own for each request, as the API gives one, by which the CLI and Owlery count a call once. */
function message(id: string, model: unknown, content: Block[], stop: "tool_use" | "end_turn" | null, usage: Record<string, unknown>): Record<string, unknown> {
  return { id, type: "message", role: "assistant", model, content, stop_reason: stop, stop_sequence: null, usage };
}

/** The answer as the server-sent events of a streamed message, in the order the API sends them, with `headers` beside its own and `usage` as what the call used as it opened. Where `open`, the answer stays open after its text. */
function streamed(response: ServerResponse, id: string, model: unknown, block: Block, stop: "tool_use" | "end_turn", headers: Record<string, string>, usage: Record<string, unknown>, open: boolean): void {
  const events = [
    { type: "message_start", message: message(id, model, [], null, usage) },
    { type: "content_block_start", index: 0, content_block: block.type === "tool_use" ? { ...block, input: {} } : { type: "text", text: "" } },
    { type: "content_block_delta", index: 0, delta: block.type === "tool_use" ? { type: "input_json_delta", partial_json: JSON.stringify(block.input) } : { type: "text_delta", text: block.text } },
    { type: "content_block_stop", index: 0 },
    { type: "message_delta", delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 1 } },
    { type: "message_stop" },
  ];
  response.writeHead(200, { ...headers, "content-type": "text/event-stream", "cache-control": "no-cache" });
  for (const event of open ? events.slice(0, 3) : events) response.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
  if (!open) response.end();
}

/**
 * Starts the stand-in at a port the system gives, and gives its address, the
 * requests it received in the order they came, and a function that closes
 * it. `command` gives the command of the `Bash` call it answers a session's
 * first request with: a request whose tools name `Bash` and whose messages
 * hold no tool result. It is called when that request arrives, so a command
 * can name a folder the session was given only when it started. `after`
 * gives the calls it makes after that one, in order: a request whose tools
 * name `Bash` and whose messages hold `n` tool results is answered with the
 * call at `n - 1`, or with the line of text where `after` holds none there.
 * It is called when such a request arrives, for the same reason. `headers`
 * gives the headers each streamed answer carries beside its own, such as the
 * usage limit headers a check reads through the CLI, and is called for each
 * answer. `usage` gives what each streamed answer says its call used as it
 * opened, by how many tool results the request holds and by the request's
 * body, such as the cache counts a check reads in the ledger. `answers`
 * gives the answer to a streamed request from its body, a line of text or a
 * call, a text the answer opens with and never ends, or null for the answer
 * the stand-in gives without it.
 */
export async function startModelStandIn(command: () => string, after: () => readonly StandInCall[] = () => [], headers: () => Record<string, string> = () => ({}), usage: (results: number, body: Record<string, unknown>) => Record<string, unknown> = () => STAND_IN_USAGE, answers: (body: Record<string, unknown>) => string | StandInCall | StandInHeld | null = () => null): Promise<{ url: string; received: Received[]; close: () => Promise<void> }> {
  const received: Received[] = [];
  const server = createServer((request, response) => {
    let text = "";
    request.setEncoding("utf8");
    request.on("data", (chunk: string) => {
      text += chunk;
    });
    request.on("end", () => {
      let body: Record<string, unknown> | null = null;
      try {
        const parsed: unknown = JSON.parse(text);
        if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) body = parsed as Record<string, unknown>;
      } catch {
        // A body that is no JSON is kept as none.
      }
      const path = request.url ?? "";
      received.push({ method: request.method ?? "", path, body });
      const pathname = new URL(path, "http://stand-in").pathname;
      if (request.method === "POST" && pathname === "/v1/messages" && body?.stream === true) {
        const tools = Array.isArray(body.tools) ? (body.tools as { name?: unknown }[]).map((tool) => tool.name) : [];
        const results = toolResults(body).length;
        const later = tools.includes("Bash") && results > 0 ? after()[results - 1] : undefined;
        const said = answers(body);
        const given: Block | null = said === null ? null : typeof said === "string" ? { type: "text", text: said } : "held" in said ? { type: "text", text: said.held } : { type: "tool_use", id: `toolu_stand_in_said_${String(received.length)}`, name: said.name, input: said.input };
        const block: Block =
          given ??
          (!tools.includes("Bash")
            ? { type: "text", text: STAND_IN_TEXT }
            : results === 0
              ? { type: "tool_use", id: "toolu_stand_in_1", name: "Bash", input: { command: command(), description: "The stand-in model's first call" } }
              : later === undefined
                ? { type: "text", text: STAND_IN_TEXT }
                : { type: "tool_use", id: `toolu_stand_in_${String(results + 1)}`, name: later.name, input: later.input });
        streamed(response, `msg_stand_in_${String(received.length)}`, body.model, block, block.type === "tool_use" ? "tool_use" : "end_turn", headers(), usage(results, body), said !== null && typeof said === "object" && "held" in said);
        return;
      }
      // No run showed the CLI ask anything else, a messages request that is not streamed among it, so it is refused by name and printed.
      response.writeHead(404, { "content-type": "application/json" });
      response.end(JSON.stringify({ type: "error", error: { type: "not_found_error", message: `The stand-in model answers no ${request.method ?? ""} ${pathname}${pathname === "/v1/messages" ? " that is not streamed" : ""}.` } }));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${String((server.address() as AddressInfo).port)}`,
    received,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}
