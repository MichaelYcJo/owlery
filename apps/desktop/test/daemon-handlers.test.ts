// layer: logic
import type { WebSocket } from "ws";
import { describe, expect, it } from "vitest";
import { type Handlers, dispatch } from "../src/daemon/daemon-handlers";
import type { ClientMessage } from "../src/shared/protocol";

const socket = {} as WebSocket;

/** A table whose one handler notes each message it is given, and the messages that went to `otherwise`. */
function noted(): { table: Handlers; handled: unknown[]; fell: unknown[] } {
  const handled: unknown[] = [];
  const fell: unknown[] = [];
  return { table: { readMachine: (_socket, message) => handled.push(message) }, handled, fell };
}

describe("the table of handlers", () => {
  it("sends a kind every object holds a property of, as `constructor` and `toString`, to the switch, as a kind the table lacks", () => {
    const { table, handled, fell } = noted();
    const messages = [{ type: "constructor", requestId: 1 }, { type: "toString", requestId: 2 }, { type: "hasOwnProperty", requestId: 3 }] as unknown as ClientMessage[];
    for (const message of messages) dispatch(table, socket, message, (_socket, message) => fell.push(message));
    expect(fell).toEqual(messages);
    expect(handled).toEqual([]);
  });

  it("sends a kind that is no text to the switch, though its text names a kind the table holds", () => {
    const { table, handled, fell } = noted();
    const message = { type: ["readMachine"], requestId: 1 } as unknown as ClientMessage;
    dispatch(table, socket, message, (_socket, message) => fell.push(message));
    expect(fell).toEqual([message]);
    expect(handled).toEqual([]);
  });
});
