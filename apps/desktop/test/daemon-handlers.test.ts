// layer: logic
import type { WebSocket } from "ws";
import { describe, expect, it } from "vitest";
import { type Handlers, dispatch } from "../src/daemon/daemon-handlers";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";

const socket = {} as WebSocket;

/** A table whose one handler notes each message it is given, and the messages the dispatch sent the client. */
function noted(): { table: Handlers; handled: unknown[]; sent: ServerMessage[] } {
  const handled: unknown[] = [];
  const sent: ServerMessage[] = [];
  return { table: { readMachine: (_socket, message) => handled.push(message) } as Partial<Handlers> as Handlers, handled, sent };
}

/** The refusal of a kind the daemon does not know, as the client is sent it. */
const unknownKind = (requestId: number, type: string): ServerMessage => ({ type: "error", requestId, unknown: true, message: `This daemon does not know the request "${type}".` });

describe("the table of handlers", () => {
  it("refuses a kind every object holds a property of, as `constructor` and `toString`, as a kind the table lacks", () => {
    const { table, handled, sent } = noted();
    const messages = [{ type: "constructor", requestId: 1 }, { type: "toString", requestId: 2 }, { type: "hasOwnProperty", requestId: 3 }] as unknown as ClientMessage[];
    for (const message of messages) dispatch(table, socket, message, (_socket, message) => sent.push(message));
    expect(sent).toEqual([unknownKind(1, "constructor"), unknownKind(2, "toString"), unknownKind(3, "hasOwnProperty")]);
    expect(handled).toEqual([]);
  });

  it("refuses a kind that is no text, though its text names a kind the table holds", () => {
    const { table, handled, sent } = noted();
    const message = { type: ["readMachine"], requestId: 1 } as unknown as ClientMessage;
    dispatch(table, socket, message, (_socket, message) => sent.push(message));
    expect(sent).toEqual([unknownKind(1, "readMachine")]);
    expect(handled).toEqual([]);
  });
});
