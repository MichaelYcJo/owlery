// layer: daemon
// What a running daemon answers where a program git starts for the repository
// does not end while the daemon deletes a work item: the file system monitor
// `core.fsmonitor` names, which each `git status` asks. The removal of the
// worktree runs no hook (`git-hooks.test.ts`). A client sends the window's own
// messages, on real git with a real program. What the removal says of each
// state git can leave is `worktree-loss.test.ts`'s. No case starts a pane or
// an agent.
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cleanups, listedAfter, NONE_RUNNING } from "./daemon-run";
import { lossOf, repository, withWorkItem } from "./daemon-work-items-cases";
import { hangingProgram, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { git } from "./repositories";

/** The test of the program that holds where the work item's worktree is the one git reads. */
const HERE = 'case "$PWD" in */first-name) true ;; *) false ;; esac';
/** The test that holds where, further, `git worktree remove` started the git that runs the program. */
const REMOVING = `${HERE} && case "$(/bin/ps -o args= -p "$(/bin/ps -o ppid= -p $PPID | tr -d ' ')")" in *"worktree remove"*) true ;; *) false ;; esac`;

describe("a delete of a work item whose worktree's check does not end", () => {
  for (const [name, force, when, command] of [
    ["forced, at the read of what it would lose", true, HERE, "status"],
    ["not forced, at git's own check in the removal", false, REMOVING, "worktree remove"],
  ] as const) {
    it(`is refused with the command and the limit: ${name}; the folder, the branch and the work item stand whole, a creation queued behind it runs, and the delete is carried out once the program is gone (B1, B2)`, async () => {
      const made = repository();
      const { c, workItem } = await withWorkItem(made, { gitLimitMs: SHORT_LIMIT_MS }, null);
      const { stamp } = await lossOf(c, workItem.id);
      const program = join(made.base, "monitor");
      git(made.repo, "config", "core.fsmonitor", program);
      const { ended } = hangingProgram(cleanups, program, join(made.base, "hung.txt"), { when });
      const remove = (requestId: number): void => c.send({ type: "deleteWorkItem", requestId, id: workItem.id, stamp, force, running: NONE_RUNNING });
      remove(1);
      c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Behind it", cols: 80, rows: 24 });
      expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: notEnded(command) });
      expect((await c.message("workItemCreated", (m) => m.requestId === 2)).workItem.title).toBe("Behind it");
      const listed = await c.message("inbox", (m) => m.workItems.length === 2);
      expect(listed.workItems.find(({ id }) => id === workItem.id)).toMatchObject({ title: "First name", branch: workItem.branch });
      rmSync(program);
      git(made.repo, "config", "--unset", "core.fsmonitor");
      expect([git(workItem.worktree, "status", "--porcelain"), git(workItem.worktree, "symbolic-ref", "--short", "HEAD").trim()]).toEqual(["", workItem.branch]);
      expect(await ended()).toBeGreaterThanOrEqual(1);

      remove(3);
      expect((await listedAfter(c, 3)).workItems).toMatchObject([{ title: "Behind it" }]);
      expect([existsSync(workItem.worktree), git(made.repo, "branch", "--list", workItem.branch ?? "")]).toEqual([false, ""]);
    });
  }
});
