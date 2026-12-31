// layer: app
// The choice of keeping the Mac awake in the built app, against the daemon the
// app starts. `keep-awake-wants.test.ts` holds when the daemon wants the Mac
// awake, and `keep-awake-hold.test.ts` the hold itself.
import { execFileSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";
import { BuiltApp, START_STOP_MS } from "./built-app";
import { childrenHolding, end, runs } from "./keep-awake-holds";
import { CASE_MS, until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The ids of the children of `parent`, this process where none is named, that run `caffeinate` for the watched process, each ended after the case by its id. */
function holdsOf(watchedPid: number, parent = process.pid): number[] {
  const pids = childrenHolding(watchedPid, parent);
  for (const pid of pids) cleanups.push(() => end(pid));
  return pids;
}

// The window's control and its status line against the daemon the app starts, which holds through the real program. The case starts and stops an app of its own.
describe.skipIf(process.platform !== "darwin")("keeping the Mac awake in the built app", { timeout: CASE_MS + START_STOP_MS }, () => {
  it("offers the three choices in the sidebar's foot, shows the daemon's, and says in the status line that the daemon holds while its one `caffeinate` child runs", async () => {
    // No work item and no pane: the app starts once, in the background, with a user data folder of its own.
    // `SHELL` is a program that prints nothing, so the daemon's lookup at its start finds no `claude`, and the status line does not depend on the person's Claude Code.
    const app = await BuiltApp.start({ SHELL: "/usr/bin/true" });
    let child: number | undefined;
    let left: number[];
    try {
      const shown = (): Promise<{ hidden: boolean; value: string; title: string }> =>
        app.evaluate(`(() => { const control = document.getElementById("keep-awake-control"); return { hidden: control.hidden, value: document.getElementById("keep-awake").value, title: control.title }; })()`);
      /** A person's choice in the control. */
      const choose = (choice: string): Promise<void> =>
        app.evaluate(`(() => { const choices = document.getElementById("keep-awake"); choices.value = ${JSON.stringify(choice)}; choices.dispatchEvent(new Event("change", { bubbles: true })); })()`);
      await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent"`, "the daemon's state in the status line");
      const daemon = app.daemonPid();
      if (daemon === undefined) throw new Error("the daemon wrote no process id");

      expect(await app.evaluate<string[]>(`[...document.getElementById("keep-awake").options].map((option) => option.textContent)`)).toEqual(["While an agent works", "Always", "Never"]);
      expect(await app.evaluate<string | null>(`document.getElementById("keep-awake").getAttribute("aria-label")`)).toBe("Keep awake");
      expect(await shown()).toEqual({ hidden: false, value: "working", title: "Keep awake: While an agent works" });
      expect(holdsOf(daemon, daemon)).toEqual([]);

      await choose("always");
      await app.until(`document.getElementById("status").textContent === "Daemon running, no agent, keeping the Mac awake"`, "that the daemon keeps the Mac awake");
      const [held, ...others] = holdsOf(daemon, daemon);
      child = held;
      expect(others).toEqual([]);
      expect(execFileSync("ps", ["-o", "args=", "-p", String(child)], { encoding: "utf8" }).trim()).toBe(`/usr/bin/caffeinate -i -w ${String(daemon)}`);
      expect(await shown()).toEqual({ hidden: false, value: "always", title: "Keep awake: Always" });

      // A page loaded again holds nothing of the page before it, so what it shows is what the daemon's `ready` said.
      await app.evaluate(`window.__beforeReload = true`);
      await app.cdp("Page.reload");
      await until(async () => ((await app.evaluate<boolean>(`window.__beforeReload === undefined && document.getElementById("status")?.textContent === "Daemon running, no agent, keeping the Mac awake"`).catch(() => false)) ? true : undefined), "the reloaded page's sentence that the daemon keeps the Mac awake");
      expect(await shown()).toEqual({ hidden: false, value: "always", title: "Keep awake: Always" });
      expect(holdsOf(daemon, daemon)).toEqual([child]);

      await choose("never");
      await app.until(`document.getElementById("status").textContent === "Daemon running, no agent"`, "that the daemon holds no longer");
      await until(() => (runs(child!) ? undefined : true), "the hold's `caffeinate` child ended");
      expect(holdsOf(daemon, daemon)).toEqual([]);
      expect(await shown()).toEqual({ hidden: false, value: "never", title: "Keep awake: Never" });
    } finally {
      // The app and its daemon end here whatever failed above, and the daemon's end ends a child it still had.
      left = await app.stop();
    }
    expect(left).toEqual([]);
    expect(runs(child!)).toBe(false);
  });
});
