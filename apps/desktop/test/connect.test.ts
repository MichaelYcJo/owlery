// layer: logic
// The page's connection to the daemon (`src/renderer/connect.ts`), with the
// main process's answers, the connections and the clock stood in for: the one
// connection of a load, and the look after a start that failed. The look in the
// built app stands in `window-without-daemon-app.test.ts`.
import { describe, expect, it } from "vitest";
import { connect, LOAD_AGAIN_MS, LOOK_MS, SAME_ADDRESS_MS } from "../src/renderer/connect";
import type { DaemonConnection, DaemonFailure } from "../src/shared/ipc";

/** A connection the page opened: what it sent, and the daemon's side of it, which the case speaks. */
class Line extends EventTarget {
  readonly sent: unknown[] = [];
  open = true;
  constructor(readonly url: string) {
    super();
  }
  send(text: string): void {
    this.sent.push(JSON.parse(text));
  }
  close(): void {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event("close"));
  }
  taken(): void {
    this.dispatchEvent(new Event("open"));
  }
  says(data: string): void {
    // A page hears nothing more of a connection it closed.
    if (this.open) this.dispatchEvent(new MessageEvent("message", { data }));
  }
}

const READY = JSON.stringify({ type: "ready" });
const FAILED = "the daemon did not start";
const at = (port: number, otherBuild = false): DaemonConnection => ({ url: `ws://127.0.0.1:${String(port)}`, token: `token ${String(port)}`, otherBuild });

/** A page around the connection: `load` is what its load's start gives, and `answers.now` what each look is given. `did` is what a person or the rest of the window sees of it, in order. */
async function page(load: DaemonConnection | DaemonFailure) {
  const did: unknown[] = [];
  const lines: Line[] = [];
  const waits: { at: number; run: () => void }[] = [];
  const answers: { now: DaemonConnection | DaemonFailure | null } = { now: null };
  let clock = 0;
  let looks = 0;
  const turn = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));
  await connect({
    daemon: () => Promise.resolve(load),
    daemonAgain: () => {
      looks += 1;
      return Promise.resolve(answers.now);
    },
    open: (url) => {
      const line = new Line(url);
      lines.push(line);
      return line as unknown as WebSocket;
    },
    after: (ms, run) => void waits.push({ at: clock + ms, run }),
    now: () => clock,
    tell: (text) => did.push(["tells", text]),
    reached: (socket, otherBuild) => did.push(["reached", (socket as unknown as Line).url, otherBuild]),
    take: (message) => did.push(["takes", message.type]),
    closed: () => did.push("closed"),
    load: () => did.push("loads"),
  });
  await turn();
  return {
    did,
    lines,
    answers,
    looks: () => looks,
    /** Lets `ms` pass, with every wait that ends in it. */
    async passes(ms: number): Promise<void> {
      const until = clock + ms;
      for (;;) {
        const next = waits.filter((wait) => wait.at <= until).sort((one, other) => one.at - other.at)[0];
        if (next === undefined) break;
        waits.splice(waits.indexOf(next), 1);
        clock = next.at;
        next.run();
        await turn();
      }
      clock = until;
    },
  };
}

describe("the page's connection to the daemon", () => {
  it("is the one its load gives: it says hello once it is open, hands on what the daemon says, looks for no other, and has the page load again a second after its close (S13)", async () => {
    const { did, lines, passes, looks } = await page(at(1, true));
    expect(did).toEqual([["reached", "ws://127.0.0.1:1", true]]);
    expect(lines[0]?.sent).toEqual([]);
    lines[0]?.taken();
    expect(lines[0]?.sent).toEqual([{ type: "hello", token: "token 1" }]);
    lines[0]?.says(READY);
    await passes(10 * LOOK_MS);
    expect(looks()).toBe(0);
    lines[0]?.close();
    expect(did.splice(1)).toEqual([["tells", ""], ["takes", "ready"], ["tells", "Reconnecting to the daemon…"], "closed"]);
    await passes(LOAD_AGAIN_MS - 1);
    expect(did).toHaveLength(1);
    await passes(1);
    expect(did.slice(1)).toEqual(["loads"]);
    expect(lines).toHaveLength(1);
  });

  it("is looked for after a start that failed: one connection waits on a daemon that is held, the sentence stands until its ready, and the daemon is sent one hello (S7, S8, S9)", async () => {
    const { did, lines, answers, passes, looks } = await page({ error: FAILED });
    expect(did.splice(0)).toEqual([["tells", FAILED]]);
    await passes(20 * LOOK_MS);
    expect(lines).toEqual([]);
    answers.now = at(1);
    await passes(LOOK_MS);
    // Longer than an address that refused is left alone.
    await passes(3 * SAME_ADDRESS_MS);
    expect(lines).toHaveLength(1);
    expect(lines[0]?.sent).toEqual([]);
    lines[0]?.taken();
    // The daemon reads git before its first lists.
    await passes(3 * SAME_ADDRESS_MS);
    expect(did).toEqual([]);
    lines[0]?.says(READY);
    lines[0]?.says(JSON.stringify({ type: "inbox" }));
    expect(did.splice(0)).toEqual([["reached", "ws://127.0.0.1:1", false], ["tells", ""], ["takes", "ready"], ["takes", "inbox"]]);
    const asked = looks();
    await passes(20 * LOOK_MS);
    expect(looks()).toBe(asked);
    expect(lines.map(({ sent }) => sent)).toEqual([[{ type: "hello", token: "token 1" }]]);
    // From here on it is a connection as a load's.
    lines[0]?.close();
    await passes(LOAD_AGAIN_MS);
    expect(did).toEqual([["tells", "Reconnecting to the daemon…"], "closed", "loads"]);
  });

  it("says what is new of the daemon at a look, and goes on looking (S10, S11)", async () => {
    const { did, answers, passes, lines } = await page({ error: FAILED });
    answers.now = { error: "the process has ended" };
    await passes(LOOK_MS);
    answers.now = at(1);
    await passes(LOOK_MS);
    expect(did).toEqual([["tells", FAILED], ["tells", "the process has ended"]]);
    expect(lines).toHaveLength(1);
  });

  it.each([
    ["no JSON", "hello"],
    ["no object", "null"],
    ["a message of another kind", JSON.stringify({ type: "error" })],
  ])("goes on looking, and says nothing, where what takes the connection answers with %s, and tries it again at the next look (S12)", async (_what, first) => {
    const { did, lines, answers, passes } = await page({ error: FAILED });
    answers.now = at(1);
    await passes(LOOK_MS);
    lines[0]?.taken();
    lines[0]?.says(first);
    expect(lines[0]?.open).toBe(false);
    lines[0]?.says(READY);
    expect(did.splice(0)).toEqual([["tells", FAILED]]);
    await passes(LOOK_MS);
    expect(lines).toHaveLength(2);
    lines[1]?.taken();
    lines[1]?.says(READY);
    expect(did).toEqual([["reached", "ws://127.0.0.1:1", false], ["tells", ""], ["takes", "ready"]]);
  });

  it("leaves an address that refused alone for a while, and opens another one at the look that names it, where a daemon of another build is said to be one (S12)", async () => {
    const { did, lines, answers, passes } = await page({ error: FAILED });
    answers.now = at(1);
    await passes(LOOK_MS);
    lines[0]?.close();
    await passes(SAME_ADDRESS_MS - LOOK_MS);
    expect(lines).toHaveLength(1);
    await passes(LOOK_MS);
    expect(lines).toHaveLength(2);
    answers.now = at(2, true);
    await passes(LOOK_MS);
    expect(lines.map(({ url, open }) => [url, open])).toEqual([
      ["ws://127.0.0.1:1", false],
      ["ws://127.0.0.1:1", false],
      ["ws://127.0.0.1:2", true],
    ]);
    lines[2]?.taken();
    lines[2]?.says(READY);
    expect(did).toEqual([["tells", FAILED], ["reached", "ws://127.0.0.1:2", true], ["tells", ""], ["takes", "ready"]]);
  });
});
