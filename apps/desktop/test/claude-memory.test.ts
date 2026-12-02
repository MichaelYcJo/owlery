// layer: logic
// Where Claude Code keeps a config folder's auto-memory
// (`src/daemon/adapters/claude-memory.ts`): the folder a pane's launch names
// for a config folder whose `projects` is a link, and each condition under
// which it names none (#533, design H1). Every folder is a temporary one of
// the case's own.
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { linkOwn } from "../src/daemon/adapters/claude-accounts";
import { MEMORY_DIR_VARIABLE, memoryFolderOf } from "../src/daemon/adapters/claude-memory";

const made: string[] = [];
afterEach(() => {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** A temporary folder of the case's own, by the path the system gave, which on macOS stands behind the link `/var`. */
function base(): string {
  const dir = mkdtempSync(join(tmpdir(), "owlery-memory-"));
  made.push(dir);
  return dir;
}

/** An empty folder of the case's own that a pane opens in, so nothing stands at its `.claude/agent-memory-local`. */
function opened(): string {
  return base();
}

/** The person's own config folder under `root`, with a real `projects`, and the config folder `C` beside it whose `projects` is a link to it. */
function linked(root: string): { own: string; config: string } {
  const own = join(root, "own");
  mkdirSync(join(own, "projects"), { recursive: true });
  const config = join(root, "account");
  mkdirSync(config);
  symlinkSync(join(own, "projects"), join(config, "projects"));
  return { own, config };
}

describe("memoryFolderOf", () => {
  it("names the variable Claude Code reads as the folder that stands in the config folder's place when it builds the memory's path", () => {
    expect(MEMORY_DIR_VARIABLE).toBe("CLAUDE_CODE_REMOTE_MEMORY_DIR");
  });

  it("names the real folder that holds the real projects where the config folder's projects is a link of its own to a folder named projects, nothing stands at its agent-memory, and nothing stands at .claude/agent-memory-local of the folder the pane opens in (S1, S2)", () => {
    const { own, config } = linked(base());
    expect(memoryFolderOf(config, opened())).toEqual({ folder: realpathSync(own) });
  });

  it("names the folder by its real path, absolute, where the config folder is reached through a link above it", () => {
    const root = base();
    const { own } = linked(root);
    const through = join(base(), "through");
    symlinkSync(root, through);
    const answer = memoryFolderOf(join(through, "account"), opened());
    expect(answer).toEqual({ folder: realpathSync(own) });
    expect(answer.folder?.startsWith("/")).toBe(true);
  });

  it("names the person's own folder for an account folder Owlery made, whose projects and agent-memory linkOwn links into it (S1, S7)", () => {
    const root = base();
    const own = join(root, "own");
    mkdirSync(join(own, "projects"), { recursive: true });
    mkdirSync(join(own, "agent-memory"));
    const account = join(root, "accounts", "2");
    mkdirSync(account, { recursive: true });
    expect(linkOwn(account, own)).toEqual(["agent-memory", "projects"]);
    expect(memoryFolderOf(account, opened())).toEqual({ folder: realpathSync(own) });
  });

  it("names none while the config folder is not known (S6, condition a)", () => {
    expect(memoryFolderOf(null, opened())).toEqual({ folder: null, because: "unknown" });
  });

  it("names none where the config folder holds no projects, or a projects link that leads nowhere (S6, condition b)", () => {
    const root = base();
    const bare = join(root, "bare");
    mkdirSync(bare);
    expect(memoryFolderOf(bare, opened())).toEqual({ folder: null, because: "no projects" });
    const dangling = join(root, "dangling");
    mkdirSync(dangling);
    symlinkSync(join(root, "gone", "projects"), join(dangling, "projects"));
    expect(memoryFolderOf(dangling, opened())).toEqual({ folder: null, because: "no projects" });
    expect(memoryFolderOf(join(root, "absent"), opened())).toEqual({ folder: null, because: "no projects" });
  });

  it("names none where projects is a real folder, or where the config folder is itself a link to a folder whose projects is real, so such a pane's command is the command of today (S3, condition c)", () => {
    const root = base();
    const own = join(root, "own");
    mkdirSync(join(own, "projects"), { recursive: true });
    expect(memoryFolderOf(own, opened())).toEqual({ folder: null, because: "own projects" });
    const link = join(root, "link-to-own");
    symlinkSync(own, link);
    expect(memoryFolderOf(link, opened())).toEqual({ folder: null, because: "own projects" });
  });

  it("names none where the projects link leads to a folder of another name (S6, condition d)", () => {
    const root = base();
    mkdirSync(join(root, "elsewhere", "conversations"), { recursive: true });
    const config = join(root, "account");
    mkdirSync(config);
    symlinkSync(join(root, "elsewhere", "conversations"), join(config, "projects"));
    expect(memoryFolderOf(config, opened())).toEqual({ folder: null, because: "projects named otherwise" });
  });

  it("names the folder where the config folder's agent-memory is a link to the real folder's, and where only the real folder holds one (S7, condition e)", () => {
    const root = base();
    const { own, config } = linked(root);
    mkdirSync(join(own, "agent-memory"));
    expect(memoryFolderOf(config, opened())).toEqual({ folder: realpathSync(own) });
    symlinkSync(join(own, "agent-memory"), join(config, "agent-memory"));
    expect(memoryFolderOf(config, opened())).toEqual({ folder: realpathSync(own) });
  });

  it("names none where the config folder keeps an agent-memory of its own, beside the real folder's or with none there, or a link of it that leads nowhere, since the variable would move a subagent's user-scope memory (S6, S7, condition e)", () => {
    const beside = linked(base());
    mkdirSync(join(beside.own, "agent-memory"));
    mkdirSync(join(beside.config, "agent-memory"));
    expect(memoryFolderOf(beside.config, opened())).toEqual({ folder: null, because: "agent-memory apart" });

    const alone = linked(base());
    mkdirSync(join(alone.config, "agent-memory"));
    expect(memoryFolderOf(alone.config, opened())).toEqual({ folder: null, because: "agent-memory apart" });

    const root = base();
    const dangling = linked(root);
    symlinkSync(join(root, "gone"), join(dangling.config, "agent-memory"));
    expect(memoryFolderOf(dangling.config, opened())).toEqual({ folder: null, because: "agent-memory apart" });
  });

  it("names the folder where the folder the pane opens in keeps a .claude with a subagent's project-scope agent-memory and no agent-memory-local, since the variable moves no project-scope memory (S7, condition f)", () => {
    const { own, config } = linked(base());
    const folder = opened();
    mkdirSync(join(folder, ".claude", "agent-memory"), { recursive: true });
    expect(memoryFolderOf(config, folder)).toEqual({ folder: realpathSync(own) });
  });

  it("names none where the folder the pane opens in holds .claude/agent-memory-local, a folder of a subagent's local-scope notes or a link of it that leads nowhere, since the variable would move that memory out of the working copy (S6, S7, condition f)", () => {
    const { config } = linked(base());
    const kept = opened();
    mkdirSync(join(kept, ".claude", "agent-memory-local", "reviewer"), { recursive: true });
    expect(memoryFolderOf(config, kept)).toEqual({ folder: null, because: "agent-memory-local kept" });

    const dangling = opened();
    mkdirSync(join(dangling, ".claude"));
    symlinkSync(join(dangling, "gone"), join(dangling, ".claude", "agent-memory-local"));
    expect(memoryFolderOf(config, dangling)).toEqual({ folder: null, because: "agent-memory-local kept" });
  });
});
