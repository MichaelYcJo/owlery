// layer: process
// How the harness of the built app ends a main process with its helpers, and ends processes at once, shown with plain processes in place of the app's.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { alive, endNow, endWithHelpers } from "./built-app";
import { recordReading } from "./recorded-times";
import { until } from "./waits";

describe("endWithHelpers", () => {
  it("waits for the helpers the main process had before the signal, kills each one still running at the bound with the main process, answers them all, and leaves none running", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-helpers-"));
    const noted = join(folder, "helper");
    // A main process that ignores the request to end, and a helper of it that is never asked to end: as an app's helpers are, which end with their main process. The shell replaces itself with a `sleep` that ignores the request, so only the kill ends it: a shell that rested on `wait` could see that builtin return and exit 0 on its own (#477).
    const main = spawn("sh", ["-c", `sleep 60 & echo $! > '${noted}'; trap "" TERM; exec sleep 60`], { stdio: "ignore" });
    let helper: number | undefined;
    try {
      helper = Number(await until(() => (existsSync(noted) && readFileSync(noted, "utf8").trim() !== "" ? readFileSync(noted, "utf8").trim() : undefined), "the helper's process id"));
      expect(alive(helper)).toBe(true);

      expect(await endWithHelpers(main.pid as number, [], 500)).toEqual([main.pid, helper]);
      expect([main.pid as number, helper].map(alive)).toEqual([false, false]);
    } finally {
      // A case that failed above leaves neither process running.
      for (const pid of [main.pid, helper]) if (pid !== undefined && alive(pid)) process.kill(pid, "SIGKILL");
      rmSync(folder, { recursive: true, force: true });
    }
  });
});

describe("endNow", () => {
  it("ends processes at once, one that its parent has not read yet among them, and kills one that stays", () => {
    const quits = spawn("sleep", ["60"], { stdio: "ignore" });
    // A shell that ignores the request to end and waits on its input.
    const stays = spawn("sh", ["-c", 'trap "" TERM; read line'], { stdio: ["pipe", "ignore", "ignore"] });
    const began = Date.now();
    expect(endNow([quits.pid!], 5_000)).toEqual([]);
    // The event loop had no turn, so the ended process is still listed: it is read as ended, and the call does not wait for its bound.
    const took = Date.now() - began;
    recordReading("the milliseconds endNow took over a process it read as ended", took);
    expect(took).toBeLessThan(2_000);
    expect(endNow([stays.pid!], 300)).toEqual([stays.pid]);
    expect(endNow([stays.pid!], 2_000)).toEqual([]);
  });
});
