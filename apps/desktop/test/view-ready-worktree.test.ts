// layer: logic
import { describe, expect, it } from "vitest";
import { keepReadyField, READY_NO_SETUP_SAYS, READY_OFF_SAYS, readyRow } from "../src/renderer/view/ready-worktree";
import type { ReadyWorktree } from "../src/shared/protocol-repository";

/** A plan of a repository whose `.worktreesetup` holds `pnpm install` and which holds no `.worktreeinclude`. */
const PLAN = { branch: "owlery/x", worktree: "/w/project/x", localBases: ["main"], remoteBases: [], held: [], defaultBase: "main", setupCommand: "pnpm install\n", includes: false, disk: null, owl: false, defaultBranch: "main", personMerges: ["~DEFAULT_BRANCH"] };
/** A ready worktree kept with that command, waiting since 1000. */
const WAITING: ReadyWorktree = { command: "pnpm install\n", state: "waiting", commit: null, why: null, since: 1000 };
const NOW = 1000 + 3 * 60_000;

describe("readyRow", () => {
  it("stands for no repository of a daemon of an earlier build, which sends no ready worktree", () => {
    expect(readyRow({}, PLAN, NOW).shown).toBe(false);
    expect(readyRow({ readyWorktree: null }, PLAN, NOW).shown).toBe(true);
  });

  it("offers keeping, off, once the plan names a setup, with the command it read and what keeping does", () => {
    expect(readyRow({ readyWorktree: null }, PLAN, NOW)).toEqual({ shown: true, on: false, enabled: true, command: "The repository's setup command: pnpm install", says: READY_OFF_SAYS });
    // A `.worktreeinclude` alone is a setup to run ahead too, with no command.
    expect(readyRow({ readyWorktree: null }, { ...PLAN, setupCommand: null, includes: true }, NOW)).toMatchObject({ enabled: true, command: "", says: READY_OFF_SAYS });
  });

  it("takes no tick while the plan is asked or refused, nor where a new worktree gets no setup, and says why in the last case", () => {
    expect(readyRow({ readyWorktree: null }, null, NOW)).toEqual({ shown: true, on: false, enabled: false, command: "", says: "" });
    expect(readyRow({ readyWorktree: null }, { error: "/r/project is not inside a git repository" }, NOW)).toMatchObject({ enabled: false, says: "" });
    expect(readyRow({ readyWorktree: null }, { ...PLAN, setupCommand: null, includes: false }, NOW)).toMatchObject({ enabled: false, says: READY_NO_SETUP_SAYS });
  });

  it("stands ticked while keeping is on, and says each state of the ready worktree with since when", () => {
    expect(readyRow({ readyWorktree: WAITING }, PLAN, NOW)).toEqual({ shown: true, on: true, enabled: true, command: "The repository's setup command: pnpm install", says: "Waiting to be set up, for 3 min." });
    expect(readyRow({ readyWorktree: { ...WAITING, state: "setting up" } }, PLAN, NOW).says).toBe("Being set up, for 3 min.");
    expect(readyRow({ readyWorktree: { ...WAITING, state: "ready", commit: "44bb55f74aa0" } }, PLAN, NOW).says).toBe("Ready at 44bb55f, for 3 min.");
    expect(readyRow({ readyWorktree: { ...WAITING, state: "held", why: "A ready worktree would be worktree 2 of a cap of 1." } }, PLAN, NOW).says).toBe("Held. A ready worktree would be worktree 2 of a cap of 1.");
  });

  it("says a failure with the daemon's sentence and that Save sets it up again", () => {
    expect(readyRow({ readyWorktree: { ...WAITING, state: "failed", why: "The setup command exited with 1." } }, PLAN, NOW).says).toBe("The setup failed. The setup command exited with 1. Save sets it up again.");
  });

  it("shows the command a new worktree runs now where it changed, and says that Save keeps it, and shows the kept one until the plan answers", () => {
    const held = { ...WAITING, state: "held" as const, why: "The command changed." };
    expect(readyRow({ readyWorktree: held }, { ...PLAN, setupCommand: "make setup\n" }, NOW)).toMatchObject({ command: "The repository's setup command: make setup", says: "Held. The command changed. Save keeps it with the command shown." });
    expect(readyRow({ readyWorktree: held }, null, NOW)).toMatchObject({ command: "Setup command: pnpm install", says: "Held. The command changed." });
  });

  it("offers no Save where the plan names no setup, as where the main checkout could not be read, nor while the plan is asked, since a Save then sends no switch", () => {
    const unread = { ...WAITING, state: "held" as const, why: "The main checkout could not be read for the ready worktree: EACCES: permission denied, open '/r/project/.worktreesetup'." };
    expect(readyRow({ readyWorktree: unread }, { ...PLAN, setupCommand: null, includes: false }, NOW)).toMatchObject({ command: "", says: `Held. ${unread.why}` });
    const failed = { ...WAITING, state: "failed" as const, why: "The setup command exited with 1." };
    expect([readyRow({ readyWorktree: failed }, { ...PLAN, setupCommand: null, includes: false }, NOW).says, readyRow({ readyWorktree: failed }, null, NOW).says]).toEqual(["The setup failed. The setup command exited with 1.", "The setup failed. The setup command exited with 1."]);
  });
});

describe("keepReadyField", () => {
  it("sends nothing to a daemon of an earlier build, and nothing where the box changes nothing", () => {
    expect(keepReadyField({}, true, PLAN)).toEqual({});
    expect(keepReadyField({ readyWorktree: null }, false, PLAN)).toEqual({});
    expect(keepReadyField({ readyWorktree: WAITING }, true, PLAN)).toEqual({});
  });

  it("turns keeping on with the command the plan read, and off with null", () => {
    expect(keepReadyField({ readyWorktree: null }, true, PLAN)).toEqual({ keepReady: { setupCommand: "pnpm install\n" } });
    expect(keepReadyField({ readyWorktree: null }, true, { ...PLAN, setupCommand: null, includes: true })).toEqual({ keepReady: { setupCommand: null } });
    expect(keepReadyField({ readyWorktree: WAITING }, false, PLAN)).toEqual({ keepReady: null });
  });

  it("turns nothing on until the plan answers, since it sends only a command the window showed", () => {
    expect(keepReadyField({ readyWorktree: null }, true, null)).toEqual({});
    expect(keepReadyField({ readyWorktree: null }, true, { error: "refused" })).toEqual({});
  });

  it("sends the switch again with the command shown where that command changed, and where the setup failed", () => {
    expect(keepReadyField({ readyWorktree: WAITING }, true, { ...PLAN, setupCommand: "make setup\n" })).toEqual({ keepReady: { setupCommand: "make setup\n" } });
    expect(keepReadyField({ readyWorktree: { ...WAITING, state: "failed", why: "The setup command exited with 1." } }, true, PLAN)).toEqual({ keepReady: { setupCommand: "pnpm install\n" } });
  });

  it("sends no switch where the plan names no setup, as where the main checkout could not be read, so keeping stays as it is and never keeps no command", () => {
    const nothing = { ...PLAN, setupCommand: null, includes: false };
    expect([keepReadyField({ readyWorktree: { ...WAITING, state: "held", why: "The main checkout could not be read." } }, true, nothing), keepReadyField({ readyWorktree: { ...WAITING, state: "failed", why: "The setup command exited with 1." } }, true, nothing), keepReadyField({ readyWorktree: null }, true, nothing)]).toEqual([{}, {}, {}]);
  });
});
