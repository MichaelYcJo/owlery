// layer: logic
// The environment a broad gate's command starts with
// (`src/daemon/gate.ts#gateEnvironment`): a pane's, without what says a
// terminal stands and without what a pane of the chain or of a work item's
// ports sets. Each case calls the function with an environment and reads
// what it gives; none starts a process. The run of the command itself stands
// in `gate.test.ts`, and the daemon's run of a gate in `daemon-gate.test.ts`.
import { describe, expect, it } from "vitest";
import { gateEnvironment } from "../src/daemon/gate";
import { paneCommands, setupPaneCommand } from "../src/daemon/hooks";

describe("a broad gate's environment", () => {
  it("is a pane's without the two variables that say a terminal stands, with the path given, and with the daemon's own path where none is given", () => {
    const base = { PATH: "/own/bin:/project/node_modules/.bin", HOME: "/home/me", TERM: "xterm", COLORTERM: "truecolor", CLAUDECODE: "1", npm_config_prefix: "/x" };
    expect(gateEnvironment(base, "/login/bin:/usr/bin")).toEqual({ PATH: "/login/bin:/usr/bin", HOME: "/home/me", LANG: "en_US.UTF-8" });
    expect(gateEnvironment(base, null)).toEqual({ PATH: "/own/bin", HOME: "/home/me", LANG: "en_US.UTF-8" });
  });

  it("holds none of the chain's variables of the pane it was started from, and keeps the run folder and every other variable of Owlery's", () => {
    const pane = { PATH: "/own/bin", HOME: "/home/me", OWLERY_CHAIN: "/run/owl-chain", OWLERY_BASE: "release/v0.0.4", OWLERY_PANE_ID: "19", OWLERY_HOOK_SOCKET: "/run/hooks.sock", OWLERY_RUN_DIR: "/run", OWLERY_BACKGROUND: "1" };
    expect(gateEnvironment(pane, null)).toEqual({ PATH: "/own/bin", HOME: "/home/me", OWLERY_RUN_DIR: "/run", OWLERY_BACKGROUND: "1", LANG: "en_US.UTF-8" });
  });

  it("holds none of the ports of the work item whose pane the chain command was run in, and keeps a PORT of the person's own (S11)", () => {
    const pane = { PATH: "/own/bin", HOME: "/home/me", OWLERY_PANE_ID: "19", OWLERY_PORT: "41000", OWLERY_PORT_COUNT: "10" };
    expect(gateEnvironment({ ...pane, PORT: "41000" }, null)).toEqual({ PATH: "/own/bin", HOME: "/home/me", LANG: "en_US.UTF-8" });
    expect(gateEnvironment({ ...pane, PORT: "8080" }, null)).toEqual({ PATH: "/own/bin", HOME: "/home/me", PORT: "8080", LANG: "en_US.UTF-8" });
  });

  it("holds none of the pane variables that the command of a shell, of a Claude Code pane on the owl chain or off it, or of a worktree setup pane sets for that pane, the runner of heavy commands among them", () => {
    // Every key these pane commands set, read off what they return. Their starts name no account folder, so no command here sets `CLAUDE_CONFIG_DIR`, which the frame keeps out of the cut. The set is pinned below, so a variable a later change adds to a pane's command fails this case there, and that change decides whether the variable is a pane variable.
    const chain = { bundleDir: "/app/dist/bundle", headFile: "/run/pane-head.md", launcher: "/run/owl-chain", directHeadFile: "/run/pane-direct-head.md" };
    const commandFor = paneCommands({ SHELL: "/bin/zsh" }, "/run/hooks.json", "/run/hooks.sock", ({ folder }) => (folder === "/w/owl" ? chain : null), "/run/owl-run");
    const start = { continueLatest: false, base: "release/v0.0.4", accountDir: null, route: { route: "whole" as const, destination: "pull-request" as const, answered: "2026-11-29" } };
    const panes = [commandFor("shell", 1, { ...start, folder: "/w/other" }), commandFor("claude", 2, { ...start, folder: "/w/other" }), commandFor("claude", 3, { ...start, folder: "/w/owl" }), setupPaneCommand({ SHELL: "/bin/zsh" }, "pnpm install", 4, "/run/owl-run")];
    const set = panes.flatMap((pane) => Object.keys(pane.env));
    expect(new Set(set)).toEqual(new Set(["OWLERY_PANE_ID", "OWLERY_HOOK_SOCKET", "OWLERY_RUN", "OWLERY_CHAIN", "OWLERY_BASE", "OWLERY_ROUTE"]));
    for (const pane of panes) {
      const env = gateEnvironment({ PATH: "/own/bin", OWLERY_RUN_DIR: "/run", ...pane.env }, null);
      expect(Object.keys(env).filter((name) => set.includes(name))).toEqual([]);
      expect(env.OWLERY_RUN_DIR).toBe("/run");
    }
  });
});
