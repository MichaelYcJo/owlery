// layer: logic
// Which acts are under way in the daemon (`src/daemon/acts.ts`, #2049's S9),
// from messages and promises the case gives. No case runs a process. What a
// running daemon makes of an act stands in `daemon-stay-acts.test.ts`.
import type { WebSocket } from "ws";
import { describe, expect, it } from "vitest";
import { Acts, type ActsUses, Turns } from "../src/daemon/acts";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";

/** The acts of a daemon in which nothing is under way but what the case gives. */
const actsOf = (given: Partial<ActsUses> = {}): Acts => new Acts({ changes: () => undefined, worktrees: () => undefined, numberWords: () => undefined, watch: () => undefined, releaseCloses: () => undefined, ...given });
const socket = (): WebSocket => ({}) as WebSocket;
const asks = (type: string, requestId?: number): ClientMessage => ({ type, ...(requestId === undefined ? {} : { requestId }) }) as unknown as ClientMessage;
const answer = (type: ServerMessage["type"], requestId?: number): ServerMessage => ({ type, ...(requestId === undefined ? {} : { requestId }) }) as unknown as ServerMessage;
/** Lets every promise that waits on nothing outside the case settle. */
const settled = () => new Promise<void>((resolve) => setImmediate(resolve));
/** Whether what is under way has ended by now, read each time it is asked. */
const over = (under: Promise<unknown> | undefined): (() => boolean) => {
  let ended = false;
  void under?.then(() => (ended = true));
  return () => ended;
};

describe("the acts under way", () => {
  it.each(["createWorkItem", "answerQuestion", "saveUnsavedEdit", "a kind added later"])("hold a person's press of the kind `%s` from its message until the answer that carries its id, whichever answer that is", async (kind) => {
    const acts = actsOf();
    const window = socket();
    acts.pressed(window, asks(kind, 7));
    const ended = over(acts.changing());
    // Neither the lists, the answer to another press nor an answer to another client ends it.
    acts.answered(window, answer("inbox"));
    acts.answered(window, answer("done", 8));
    acts.answered(socket(), answer("done", 7));
    await settled();
    expect(ended()).toBe(false);
    acts.answered(window, answer("error", 7));
    await settled();
    expect([ended(), acts.changing()]).toEqual([true, undefined]);
  });

  it("hold the presses of two windows that chose one id, and each of one window's, until each is answered", async () => {
    const acts = actsOf();
    const [one, other] = [socket(), socket()];
    acts.pressed(one, asks("addRepository", 1));
    acts.pressed(one, asks("archiveWorkItem", 2));
    acts.pressed(other, asks("addRepository", 1));
    const ended = over(acts.changing());
    acts.answered(one, answer("done", 1));
    acts.answered(other, answer("done", 1));
    await settled();
    expect([ended(), acts.changing() === undefined]).toEqual([false, false]);
    acts.answered(one, answer("done", 2));
    await settled();
    expect([ended(), acts.changing()]).toEqual([true, undefined]);
  });

  it("hold no message whose work serves the window alone, none that carries no id, and none that the lists alone answer", () => {
    const acts = actsOf();
    for (const kind of ["readLists", "readPath", "listIssues", "planWorkItem", "answerReleaseMerge", "answerReleaseNumber"]) acts.pressed(socket(), asks(kind, 1));
    acts.pressed(socket(), asks("input"));
    expect(acts.changing()).toBeUndefined();
  });

  it.each(["changes", "worktrees", "numberWords"] as const)("hold what `%s` says is under way as a change, until it has ended", async (place) => {
    let end = (): void => undefined;
    const act = new Promise<void>((resolve) => (end = resolve));
    const acts = actsOf({ [place]: () => act });
    const ended = over(acts.changing());
    await settled();
    expect([ended(), acts.reading()]).toEqual([false, undefined]);
    end();
    await settled();
    expect(ended()).toBe(true);
  });

  it.each(["watch", "releaseCloses"] as const)("hold what `%s` says is under way as a read, which is no change", async (place) => {
    let end = (): void => undefined;
    const read = new Promise<void>((resolve) => (end = resolve));
    const acts = actsOf({ [place]: () => read });
    const ended = over(acts.reading());
    await settled();
    expect([ended(), acts.changing()]).toEqual([false, undefined]);
    end();
    await settled();
    expect(ended()).toBe(true);
  });
});

describe("the turns of the worktrees", () => {
  it("are under way until each act asked for has ended, one that failed and one that a later act took the place of among them, and give the last act of a place", async () => {
    const turns = new Turns();
    expect(turns.underWay()).toBeUndefined();
    let end = (): void => undefined;
    const first = new Promise<void>((resolve) => (end = resolve));
    const last = Promise.reject(new Error("refused"));
    turns.set("/work/one", first);
    turns.set("/work/one", last);
    turns.set("/work/two", Promise.resolve());
    expect(turns.get("/work/one")).toBe(last);
    const ended = over(turns.underWay());
    await settled();
    expect([ended(), turns.underWay() === undefined]).toEqual([false, false]);
    end();
    await settled();
    expect([ended(), turns.underWay()]).toEqual([true, undefined]);
  });
});
