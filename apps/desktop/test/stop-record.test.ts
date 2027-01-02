// layer: logic
// The daemon's log of how a daemon ended (`src/daemon/stop-record.ts`): the
// line of a stop and of a start after a daemon that ended without stopping,
// and the record that writes the stop's line once. Each case calls the
// functions with values and reads the lines they give; none starts a daemon.
import { EventEmitter } from "node:events";
import { describe, expect, it } from "vitest";
import { cutUnread, endedLine, heldStopLine, recordErrors, stoppedSince, stopLine, stopRecord } from "../src/daemon/stop-record";

describe("the daemon's log of how a daemon ended", () => {
  const AT = new Date(Date.UTC(2026, 10, 26, 9, 30));

  it("gives the line of a stop with the daemon's process id, the time, what stopped it and the two counts", () => {
    expect(stopLine(4242, AT, "idle", { panesAlive: 0, agentsWorking: 0 })).toBe("owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: idle, panes alive 0, agents working 0");
    expect(stopLine(4242, AT, "signal SIGTERM", { panesAlive: 3, agentsWorking: 2 })).toBe("owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: signal SIGTERM, panes alive 3, agents working 2");
    expect(stopLine(4242, AT, "wait limit", { panesAlive: 0, agentsWorking: 0 })).toBe("owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: wait limit, panes alive 0, agents working 0");
  });

  it("finds a stop's line of a process in a log by its id and from a time on, and no line of a start, of another process or from before", () => {
    const log = `not a line of a stop\n${stopLine(4242, AT, "signal SIGTERM", { panesAlive: 0, agentsWorking: 0 })}\n${endedLine(4100, AT, 4243)}\n`;
    const at = AT.getTime();
    expect([stoppedSince(log, 4242, at), stoppedSince(log, 4242, at - 0.5), stoppedSince(log, 4242, at + 0.5)]).toEqual([true, true, true]);
    expect([stoppedSince(log, 4242, at + 1), stoppedSince(log, 424, at), stoppedSince(log, 4100, at), stoppedSince("", 4242, at)]).toEqual([false, false, false, false]);
  });

  it("finds that a process was ended without what it had started in the last stop of its id alone", () => {
    const stop = (pid: number, ended: string[] | null): string => `${stopLine(pid, AT, "signal SIGTERM", { panesAlive: 0, agentsWorking: 0 })}\n${heldStopLine(pid, AT, { afterMs: 630_000, held: true, ended })}\n`;
    expect([cutUnread(stop(4242, null), 4242), cutUnread(stop(4242, null) + stop(4100, ["git"]), 4242)]).toEqual([true, true]);
    expect([cutUnread(stop(4242, ["claude"]) + stop(4100, null), 4242), cutUnread(stop(4242, null) + stop(4242, []), 4242), cutUnread("", 4242)]).toEqual([false, false, false]);
  });

  it("gives the line of a start on the daemon.json of a daemon that ended without stopping, with both process ids and the time", () => {
    expect(endedLine(4242, AT, 4100)).toBe("owlery daemon 4242 started at 2026-11-26T09:30:00.000Z after daemon 4100 ended without stopping");
  });

  it("writes the stop's line once, with the counts read at the first stop", () => {
    const lines: string[] = [];
    let counts = { panesAlive: 1, agentsWorking: 1 };
    const record = stopRecord((line) => lines.push(line), () => counts, 4242, () => AT);
    record("idle");
    counts = { panesAlive: 0, agentsWorking: 0 };
    record("signal SIGTERM");
    expect(lines).toEqual(["owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: idle, panes alive 1, agents working 1"]);
  });

  it("writes the stop's line with `error` where the process says an error of the daemon's own code ends it, and listens to nothing that changes how it ends", () => {
    const lines: string[] = [];
    const record = stopRecord((line) => lines.push(line), () => ({ panesAlive: 2, agentsWorking: 1 }), 4242, () => AT);
    const stand = new EventEmitter();
    recordErrors(stand, record);
    stand.emit("uncaughtExceptionMonitor", new Error("broken"), "uncaughtException");
    expect(lines).toEqual(["owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: error, panes alive 2, agents working 1"]);
    expect(stand.eventNames()).toEqual(["uncaughtExceptionMonitor"]);
  });

  it("writes nothing, and throws nothing, where the counts cannot be read, so a listener of the process's end never throws", () => {
    const lines: string[] = [];
    const record = stopRecord(
      (line) => lines.push(line),
      () => {
        throw new Error("the daemon is broken");
      },
      4242,
      () => AT,
    );
    expect(() => record("error")).not.toThrow();
    expect(lines).toEqual([]);
  });
});
