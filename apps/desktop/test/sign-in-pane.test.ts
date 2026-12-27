// layer: logic
// The output of the sign-in pane that comes while the answer that names the
// pane waits for the end of a press (src/renderer/sign-in-pane.ts), in the
// case's own process with no page: the terminal and the window's elements are
// stand-ins, and the terminal keeps what is written in it. The dialog in the
// built app is `theme-controls.test.ts`.
import { expect, it, vi } from "vitest";
import { askedSignIn, joinSignIn, takeSignInStarted, writeSignIn } from "../src/renderer/sign-in-pane";
import type { SessionInfo } from "../src/shared/protocol-sessions";

const terminal = vi.hoisted(() => ({ shows: [] as string[] }));
vi.mock("@xterm/xterm", () => ({
  Terminal: class {
    open(): void {}
    onData(): void {}
    focus(): void {}
    reset(): void {
      terminal.shows = [];
    }
    write(data: string): void {
      terminal.shows.push(data);
    }
  },
}));
vi.mock("../src/renderer/screens", () => ({ look: () => "", terminalColours: () => ({}) }));
vi.mock("../src/renderer/shared", () => ({ byId: () => ({}), held: { sessions: [{ id: 7, alive: true }, { id: 9, alive: true }], accounts: null }, send: () => undefined }));
vi.stubGlobal("document", { querySelectorAll: () => [] });

it("writes the pane's output whole and in order where part of it came before the answer that names the pane was taken, and no other pane's (#2072, S11)", () => {
  const signIn = (requestId: number, id: number): void => {
    askedSignIn(requestId, 1);
    joinSignIn(requestId, id);
    // Another pane this window starts meanwhile answers a request of its own.
    joinSignIn(requestId + 100, 8);
    writeSignIn(id, "first ");
    writeSignIn(8, "another pane's ");
    writeSignIn(id, "second ");
    expect(takeSignInStarted(requestId, { id, signsIn: 1 } as SessionInfo)).toBe(true);
    writeSignIn(id, "third");
    expect(terminal.shows).toEqual(["first ", "second ", "third"]);
  };
  signIn(1, 7);
  // A second sign-in shows nothing of the first.
  signIn(2, 9);
});
