// layer: process
// The one place that starts `/bin/ps` (`src/daemon/process-list.ts`): what a
// run gives where it answers, where macOS refuses the start as inside a
// sandbox (#402), and where it does not end in its time; and what the reading
// of a run's leftovers, that of a process's children and that of an agent's
// memory give then. A gate under a real sandbox stands in
// `chain-command-gate-leftovers.test.ts`, the end of a cut stage in
// `chain-handover-cut.test.ts`, that of a ready worktree's setup in
// `ready-setup-run-pty.test.ts`, that of a held process in
// `held-daemon-guards.test.ts`, and the scratch folders in
// `scratch-folders.test.ts`. No case signals a process but a stand-in it
// started, through its handle.
import type { ChildProcess } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { childrenOf } from "../src/daemon/daemon-children";
import { readProcesses } from "../src/daemon/gate-leftovers";
import { readMachine } from "../src/daemon/machine";
import { PS_LATE, PS_LIMIT_MS, runPs } from "../src/daemon/process-list";
import { ownPath } from "./own-repository";
import { REFUSED, psStandsIn } from "./ps-stand-in";
import { runs } from "./repositories";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const OWN = ["-o", "pid=", "-p", String(process.pid)];

describe("a run of `/bin/ps`", () => {
  it("is started by one module of the app alone, so no other place meets a refusal by itself", () => {
    const folder = ownPath("apps/desktop/src", __filename);
    const starts = (readdirSync(folder, { recursive: true }) as string[]).filter((name) => name.endsWith(".ts") && /["'](?:\/bin\/)?ps["']/u.test(readFileSync(join(folder, name), "utf8")));
    expect(starts).toEqual([join("daemon", "process-list.ts")]);
  });

  it("gives what the program printed and its own id, and the exit code of one that found no such process", async () => {
    const run = await runPs(OWN);
    expect([run.printed.trim(), run.error]).toEqual([String(process.pid), null]);
    expect(run.own).toBeGreaterThan(1);
    // No process holds an id this large.
    expect(await runPs(["-o", "pid=", "-p", "999999999"])).toMatchObject({ printed: "", error: { code: 1 } });
  });

  it("gives why where macOS refuses the start, and does not throw or reject (S1, S2)", async () => {
    const asked = psStandsIn(cleanups, () => REFUSED);
    expect(await runPs(OWN)).toEqual({ own: undefined, printed: "", error: REFUSED });
    expect(asked()).toBe(1);
  });

  it("gives nothing of a list that a signal or the bound on its length cut", async () => {
    psStandsIn(cleanups, (nth) => (nth === 1 ? "echo 1; kill -INT $$" : "exec /usr/bin/head -c 70000000 /dev/zero"));
    expect(await runPs(OWN)).toMatchObject({ printed: "", error: { signal: "SIGINT" } });
    expect(await runPs(OWN)).toMatchObject({ printed: "", error: { code: "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" } });
  });

  it("ends at its limit with nothing of what it had printed, and the program with it, though the program ignores SIGTERM (S3)", async () => {
    psStandsIn(cleanups, () => "trap '' TERM; echo 1; exec sleep 120");
    // The limit is the case's fact, and nothing the case reads needs the stand-in to have come far.
    const run = await runPs(OWN, { limitMs: 300 });
    expect(run).toMatchObject({ printed: "", error: { code: PS_LATE, message: "`/bin/ps` gave no whole answer within 0.3 seconds" } });
    await until(() => (runs(run.own!) ? undefined : true), "the end of the program that hung");
  });

  it("settles at its limit where the system does not end the program either (S3)", async () => {
    const started: ChildProcess[] = [];
    psStandsIn(cleanups, () => "exec sleep 30", (child) => {
      child.kill = () => true;
      started.push(child);
    });
    expect((await runPs(OWN, { limitMs: 300 })).error).toMatchObject({ code: PS_LATE });
    expect(started.map(({ exitCode, signalCode }) => [exitCode, signalCode])).toEqual([[null, null]]);
  });
});

describe("a reader of the processes", () => {
  it("says that a run's leftovers were not read, and why, where macOS refuses `/bin/ps` (S1)", async () => {
    psStandsIn(cleanups, () => REFUSED);
    for (const environments of [false, true]) expect(await readProcesses(environments)).toEqual({ unread: "`/bin/ps` did not start, since macOS refuses it, as it does inside a sandbox: spawn EPERM" });
  });

  it("reads the processes where the person's locale prints a date in another language", async () => {
    vi.stubEnv("LC_ALL", "ko_KR.UTF-8");
    cleanups.push(() => void vi.unstubAllEnvs());
    for (const environments of [false, true]) expect(await readProcesses(environments)).toEqual({ processes: expect.any(Array) });
  });

  it("has no list of what a process started, where macOS refuses `/bin/ps`, and none either where the list is empty, cut or does not come (S2, S3)", async () => {
    // This process's own id as the parent: a reader that took the list for whole would give an empty one.
    for (const answers of [REFUSED, ":", "echo '    1     0     1 Ss   /sbin/launchd'", "exec sleep 30"]) {
      const asked = psStandsIn(cleanups, () => answers);
      expect(await childrenOf(process.pid, answers === "exec sleep 30" ? 300 : undefined), String(answers)).toBeNull();
      expect(asked()).toBe(2);
      cleanups.pop()?.();
    }
    expect(await childrenOf(process.pid, PS_LIMIT_MS)).not.toBeNull();
  });

  it("measures no memory of an agent where macOS refuses `/bin/ps` (S2)", async () => {
    expect([...(await readMachine({}).memoryOf([process.pid])).keys()]).toEqual([process.pid]);
    psStandsIn(cleanups, () => REFUSED);
    expect(await readMachine({}).memoryOf([process.pid])).toEqual(new Map());
  });
});
