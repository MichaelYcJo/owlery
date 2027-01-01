// layer: daemon
// The answer to a `readRecordFile`, the text a work item's branch head holds
// in its directory (`src/daemon/daemon-reads.ts`). Each work item is created
// with no kind of pane, so no case starts one. Every daemon runs on the fake
// adapter, on a temporary repository, and no case starts an agent.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type ServerMessage } from "../src/shared/protocol";
import { git } from "./repositories";
import { cleanups, client, watchedGit, heldGit } from "./daemon-run";
import { withWorkItem, FRAMED_BRANCH, withFramedWorkItem } from "./daemon-role-sessions-cases";
import { pause, until } from "./waits";

describe("headless sessions", () => {
  describe("the record a stage left", () => {
    let nextRequest = 2000;
    /** What a client is answered to a `readRecordFile` of the path in the work item's directory: the text and whether it is cut, or the error's sentence. */
    async function recordOf(c: Awaited<ReturnType<typeof client>>, workItemId: unknown, path: unknown): Promise<unknown> {
      const requestId = nextRequest++;
      c.send({ type: "readRecordFile", requestId, workItemId, path } as unknown as Parameters<typeof c.send>[0]);
      type Answer = Extract<ServerMessage, { type: "recordFile" | "error" }>;
      const answer = await c.until(() => c.messages.find((m): m is Answer => (m.type === "recordFile" || m.type === "error") && m.requestId === requestId));
      return answer.type === "recordFile" ? { workItemId: answer.workItemId, path: answer.path, text: answer.text, cut: answer.cut } : answer.message;
    }

    it("answers a `readRecordFile` with the text the branch's head commit holds at the path in the work item's directory, and not the worktree's, cut at the bound the gate's output is cut at with whether it was cut, and refuses a path outside the directory, one with a `..` part, one the head holds no file at, and a work item it lists none under or whose worktree holds no directory of its own (scenario 4)", async () => {
      const { c, workItem, directory } = await withFramedWorkItem({ gateOutputChars: 40 });
      const long = `${"A round record of more than forty characters.".padEnd(60, ".")}\n`;
      mkdirSync(join(directory, "frame"), { recursive: true });
      writeFileSync(join(directory, "frame", "design.md"), "The design.\n");
      mkdirSync(join(directory, "trail", "rounds"), { recursive: true });
      writeFileSync(join(directory, "trail", "rounds", "round-1.md"), long);
      git(workItem.worktree, "add", "-A");
      git(workItem.worktree, "commit", "--quiet", "-m", "chore: record the frame and round 1");
      const head = git(workItem.worktree, "rev-parse", "HEAD").trim();
      // What the worktree holds and no commit does says nothing.
      writeFileSync(join(directory, "frame", "design.md"), "The design, edited and not committed.\n");
      writeFileSync(join(directory, "frame", "plan.md"), "The plan, not committed.\n");
      expect(await recordOf(c, workItem.id, "frame/design.md")).toEqual({ workItemId: workItem.id, path: "frame/design.md", text: "The design.\n", cut: false });
      expect(await recordOf(c, workItem.id, "trail/rounds/round-1.md")).toEqual({ workItemId: workItem.id, path: "trail/rounds/round-1.md", text: long.slice(0, 40), cut: true });
      const noFile = (path: string) => `The head \`${head.slice(0, 7)}\` holds no file at \`${path}\` in the work item's directory.`;
      expect(await recordOf(c, workItem.id, "frame/plan.md")).toBe(noFile("frame/plan.md"));
      // A folder is no file.
      expect(await recordOf(c, workItem.id, "frame")).toBe(noFile("frame"));
      const outside = (path: string) => `Owlery reads a record only inside the work item's directory, and \`${path}\` is not inside it.`;
      for (const path of ["../../../README.md", "frame/../routing.md", "/etc/passwd", ""]) expect(await recordOf(c, workItem.id, path), path).toBe(outside(path));
      expect(await recordOf(c, workItem.id, 7)).toBe(outside("7"));
      expect(await recordOf(c, 42, "frame/design.md")).toBe("no work item 42");
      // A work item whose worktree holds no directory of its own.
      const bare = await withWorkItem();
      expect(await recordOf(bare.c, bare.workItem.id, "frame/design.md")).toBe(`The worktree of work item ${String(bare.workItem.id)} holds no directory of its own, so it holds no record.`);
    });

    it("reads no record's text for a `readRecordFile` whose head git was still reading when the daemon closed (#513)", async () => {
      const { daemon: d, c, workItem } = await withFramedWorkItem();
      const base = mkdtempSync(join(tmpdir(), "owlery-held-"));
      cleanups.push(() => rmSync(base, { recursive: true, force: true }));
      const noted = watchedGit(base);
      const held = heldGit(base, `[ "$1" = rev-parse ] && [ "$4" = refs/heads/${FRAMED_BRANCH} ]`);
      c.send({ type: "readRecordFile", requestId: nextRequest++, workItemId: workItem.id, path: "frame/design.md" });
      await until(() => (held.waiting() ? true : undefined), "the held read of the branch's head");
      const closing = d.close();
      held.release();
      await closing;
      // A wait that measures time on purpose: a git the read started after the close would have run within it.
      await pause(400, "no git after the close");
      expect(noted.noted().filter((line) => line.startsWith("cat-file blob") || line.startsWith("ls-tree -r -t"))).toEqual([]);
    });
  });
});
