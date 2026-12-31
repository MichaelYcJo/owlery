// layer: logic
import { describe, expect, it } from "vitest";
import { daemonControl } from "../src/main/daemon-control";
import { DaemonHeld } from "../src/main/held-daemon";

/** A promise a case settles by hand. */
function gate(): { promise: Promise<void>; open: () => void; fail: (error: Error) => void } {
  let open!: () => void;
  let fail!: (error: Error) => void;
  const promise = new Promise<void>((resolve, reject) => {
    open = resolve;
    fail = reject;
  });
  return { promise, open, fail };
}

/** A control whose start, stop, end by force and quit note each call, in order. Each stop waits on the gate the case gave it, in the order given. */
function recorded(stops: Promise<void>[] = []): { calls: string[]; control: ReturnType<typeof daemonControl<string>> } {
  const calls: string[] = [];
  const control = daemonControl({
    start: async () => {
      calls.push("start");
      return "found";
    },
    stop: async () => {
      calls.push("stop");
      await (stops.shift() ?? Promise.resolve());
      calls.push("stopped");
    },
    force: async (pid) => {
      calls.push(`force ${String(pid)}`);
      await (stops.shift() ?? Promise.resolve());
    },
    quit: () => void calls.push("quit"),
  });
  return { calls, control };
}

/** Lets every promise that is already settled run what waits on it. */
const turn = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

describe("daemonControl", () => {
  it("finds or starts the daemon at a request, and answers with what the start found", async () => {
    const { calls, control } = recorded();
    expect(await control.daemon()).toBe("found");
    expect(calls).toEqual(["start"]);
  });

  it("starts no daemon while a stop is under way: a request made then is served once the stop has ended", async () => {
    const stop = gate();
    const { calls, control } = recorded([stop.promise]);
    const ended = control.end("restart");
    const asked = control.daemon();
    await turn();
    expect(calls).toEqual(["stop"]);
    stop.open();
    expect(await ended).toBeNull();
    expect(await asked).toBe("found");
    expect(calls).toEqual(["stop", "stopped", "start"]);
  });

  it("stops no daemon while a start is under way: the stop waits for the daemon the start finds", async () => {
    const calls: string[] = [];
    const start = gate();
    const control = daemonControl({
      start: async () => {
        calls.push("start");
        await start.promise;
        calls.push("started");
        return "found";
      },
      stop: async () => void calls.push("stop"),
      force: async () => void calls.push("force"),
      quit: () => void calls.push("quit"),
    });
    const asked = control.daemon();
    const ended = control.end("restart");
    await turn();
    expect(calls).toEqual(["start"]);
    start.open();
    await asked;
    await ended;
    expect(calls).toEqual(["start", "started", "stop"]);
  });

  it("answers a restart whose stop failed with the stop's sentence, quits nothing, and serves the next request", async () => {
    const stop = gate();
    const { calls, control } = recorded([stop.promise]);
    const ended = control.end("restart");
    stop.fail(new Error("Owlery's background process did not stop. It is process 7."));
    expect(await ended).toBe("Owlery's background process did not stop. It is process 7.");
    expect(await control.daemon()).toBe("found");
    expect(calls).toEqual(["stop", "start"]);
  });

  it("refuses a request for the daemon from the moment a complete quit begins, starts none, and quits once after the stop", async () => {
    const stop = gate();
    const { calls, control } = recorded([stop.promise]);
    const ended = control.end("quit");
    await expect(control.daemon()).rejects.toThrow(new Error("Owlery is quitting."));
    expect(calls).toEqual(["stop"]);
    stop.open();
    expect(await ended).toBeNull();
    expect(calls).toEqual(["stop", "stopped", "quit"]);
    // The app is quitting still: its window's reload, a second later, starts no daemon.
    await expect(control.daemon()).rejects.toThrow(new Error("Owlery is quitting."));
    expect(await control.end("quit")).toBe("Owlery is quitting.");
    expect(await control.end("restart")).toBe("Owlery is quitting.");
    expect(calls).toEqual(["stop", "stopped", "quit"]);
  });

  it("does not quit where the stop of a complete quit failed: it answers with the stop's sentence, and serves the next request", async () => {
    const stop = gate();
    const { calls, control } = recorded([stop.promise]);
    const ended = control.end("quit");
    stop.fail(new Error("Owlery's background process did not stop. It is process 7."));
    expect(await ended).toBe("Owlery's background process did not stop. It is process 7.");
    expect(calls).toEqual(["stop"]);
    expect(await control.daemon()).toBe("found");
    expect(calls).toEqual(["stop", "start"]);
  });

  it.each([undefined, null, "", "stop", "Restart", 1, { then: "quit" }])("stops nothing and quits nothing at a request that names neither a restart nor a quit: %j", async (then) => {
    const { calls, control } = recorded();
    expect(await control.end(then)).toBe("Owlery was asked for neither a restart nor a quit.");
    expect(calls).toEqual([]);
  });

  it.each(["restart", "quit"])("answers a %s whose daemon did not hear it with that daemon's process, quits nothing, serves the next request, and ends that process by force once it is asked to with its id (S26, S27, S28)", async (then) => {
    const { calls, control } = recorded([Promise.reject(new DaemonHeld(7))]);
    expect(await control.end(then)).toEqual({ held: 7 });
    expect(await control.daemon()).toBe("found");
    expect(calls).toEqual(["stop", "start"]);
    expect(await control.end(then, 7)).toBeNull();
    expect(calls.slice(2)).toEqual(["force 7", ...(then === "quit" ? ["quit"] : [])]);
  });

  it.each(["restart", "quit"])("gives a %s asked for while a complete quit waits the answer of that quit, whose daemon did not hear it", async (then) => {
    const stop = gate();
    const { calls, control } = recorded([stop.promise]);
    const first = control.end("quit");
    const second = control.end(then);
    stop.fail(new DaemonHeld(7));
    expect([await first, await second]).toEqual([{ held: 7 }, { held: 7 }]);
    expect(calls).toEqual(["stop"]);
  });

  it("starts no daemon behind a complete quit asked for while a restart waited whose daemon did not hear it", async () => {
    const [first, second] = [gate(), gate()];
    const { calls, control } = recorded([first.promise, second.promise]);
    const restarted = control.end("restart");
    const ended = control.end("quit");
    first.fail(new DaemonHeld(7));
    expect(await restarted).toEqual({ held: 7 });
    const asked = control.daemon().catch((error: unknown) => error);
    second.open();
    expect(await ended).toBeNull();
    expect(await asked).toEqual(new Error("Owlery is quitting."));
    expect(calls.filter((call) => call === "start")).toEqual([]);
  });

  it("does not quit where the process outlived its end by force, and answers with the sentence of that (S32)", async () => {
    const { calls, control } = recorded([Promise.reject(new Error("macOS still holds it."))]);
    expect(await control.end("quit", 7)).toBe("macOS still holds it.");
    expect(await control.daemon()).toBe("found");
    expect(calls).toEqual(["force 7", "start"]);
  });

  it.each([null, 0, -7, 1.5, "7", { pid: 7 }])("ends nothing and quits nothing at a request to end by force what is no process: %j", async (held) => {
    const { calls, control } = recorded();
    expect(await control.end("quit", held)).toBe("Owlery was asked to end no process it had named.");
    expect(calls).toEqual([]);
  });
});
