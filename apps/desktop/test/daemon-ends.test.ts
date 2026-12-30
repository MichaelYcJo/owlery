// layer: logic
// The clause of a failure of the built app's harness on a daemon that ended (`daemon-ends.ts`), over run folders the cases write. The clause after a real daemon's end stands in `built-app-failures.test.ts`.
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { endedLine, stopLine, stopLimitLine } from "../src/daemon/stop-record";
import { DAEMON_ENDED, DaemonEnds } from "./daemon-ends";

const AT = new Date("2026-12-30T09:30:00.000Z");
const NONE = { panesAlive: 0, agentsWorking: 0 };
let runDir: string;
/** The daemons that run. */
let running: Set<number>;

beforeEach(() => {
  runDir = join(mkdtempSync(join(tmpdir(), "owlery-ends-")), "run");
  running = new Set();
});
afterEach(() => {
  rmSync(join(runDir, ".."), { recursive: true, force: true });
});

const log = (line: string): void => appendFileSync(join(runDir, "daemon.log"), `${line}\n`);
const names = (pid: number): void => writeFileSync(join(runDir, "daemon.json"), JSON.stringify({ port: 1, token: "t", pid }));
/** A daemon that started: it runs, `daemon.json` names it and the log says that it listens. */
function starts(pid: number): void {
  mkdirSync(runDir, { recursive: true });
  running.add(pid);
  names(pid);
  log(`owlery daemon ${String(pid)} listening on 127.0.0.1:1`);
}
const ends = (): DaemonEnds => new DaemonEnds(runDir, (pid) => running.has(pid));

it("says nothing before the run folder stands, nor while the daemon runs", () => {
  const made = ends();
  expect(made.clause()).toBe("");
  starts(1);
  expect(made.clause()).toBe("");
});

it("gives the stop's own line, with its cause, once the daemon has ended, and not while it still ends what it holds", () => {
  const made = ends();
  starts(1);
  const line = stopLine(1, AT, "signal SIGTERM", NONE);
  log(line);
  log(stopLimitLine(1, AT, { stopped: ["git status"], cut: null }));
  expect(made.clause()).toBe("");
  running.delete(1);
  expect(made.clause()).toBe(DAEMON_ENDED + line);
  starts(2);
  expect(made.clause()).toBe(DAEMON_ENDED + line);
});

it("says that a killed daemon ended before any line tells how, and gives the next daemon's line once it stands", () => {
  const made = ends();
  starts(1);
  running.delete(1);
  expect(made.clause()).toBe(`${DAEMON_ENDED}process 1, which daemon.json still names, runs no more, and no line of the log says how it ended yet`);
  const line = endedLine(2, AT, 1);
  log(line);
  starts(2);
  expect(made.clause()).toBe(DAEMON_ENDED + line);
});

it("gives the stop's line with its error, and not the next daemon's, for a daemon that an error ended", () => {
  const made = ends();
  starts(1);
  const line = stopLine(1, AT, "error", { panesAlive: 3, agentsWorking: 1 });
  log(line);
  log("Error: ioctl(2) failed, EBADF");
  running.delete(1);
  expect(made.clause()).toBe(DAEMON_ENDED + line);
  log(endedLine(2, AT, 1));
  starts(2);
  expect(made.clause()).toBe(DAEMON_ENDED + line);
});

it("names the last daemon that ended, of several", () => {
  const made = ends();
  starts(1);
  log(stopLine(1, AT, "signal SIGTERM", NONE));
  running.delete(1);
  starts(2);
  running.delete(2);
  expect(made.clause()).toContain("process 2, which");
  const line = endedLine(3, AT, 2);
  log(line);
  starts(3);
  expect(made.clause()).toBe(DAEMON_ENDED + line);
});

it("counts no daemon that ended before the app was spawned, one that the next daemon's line names then among them", () => {
  starts(1);
  log(stopLine(1, AT, "signal SIGTERM", NONE));
  running.delete(1);
  starts(2);
  running.delete(2);
  const made = ends();
  expect(made.clause()).toBe("");
  log(endedLine(3, AT, 2));
  starts(3);
  expect(made.clause()).toBe("");
});
