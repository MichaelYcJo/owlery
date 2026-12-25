// layer: daemon
// The files another program runs that a working stage's session is allowed
// to write with a file tool (#469), over the chain of a daemon: each is named
// on the stage before the daemon answers the call, a refused call names
// nothing, a call the agent says failed gives its name back, the name is
// gone once the stage ended, however it ended, and the
// names outlive a daemon that ends while the session runs. What
// a stage's reads of the worktree record at its end is
// `chain-run-files.test.ts`'s, which readings of a path name a file is
// `run-files.test.ts`'s, and what the line says of the names is
// `view-line.test.ts`'s. Each case runs a fix pass of a crafter on the fake
// adapter, which asks before each write as Claude Code asks, in a temporary
// repository with real git, and none starts an agent.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import type { FakeAdapterOptions, FakeAsk } from "../src/daemon/adapters/fake";
import { keepRunFiles, keptRunFiles } from "../src/daemon/run-files-kept";
import { type CrafterWork, fixes, roles } from "./chain-roles";
import { type Cleanups, write } from "./chain-work-item";
import { CUTS, cutStages, ended, recorded, under } from "./cut-stages";
import { client } from "./chain-run";
import { git } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo, cutAt } = cutStages(cleanups, []);
type Client = Awaited<ReturnType<typeof client>>;

/** Has git ignore `.vscode/` and `.claude/` in the worktree, by no file of the repository's own, so a file a stage leaves there holds up no commit of the chain. */
const ignores = (worktree: string): void => writeFileSync(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "info/exclude").trim(), ".vscode/\n.claude/\n");
const writing = (path: string): FakeAsk => ({ tool: "Write", action: "write", path, text: path });
/** What the newest stage of the work item's chain names, as the daemon sent it last. */
const named = (c: Client): readonly string[] | undefined => c.workItem(1)?.chain?.stages.at(-1)?.runFiles;
/** The decisions of the kind `local` the head's record holds, each by what it decided. */
const decided = (worktree: string): string[] => recorded(worktree).decisions.filter(({ kind }) => kind === "local").map(({ decided: says }) => says);

/** The roles of a chain whose crafter asks to write each path before its work, with each answer of the daemon held back until `release`: `answers` notes, as the daemon gives one, whether it allowed the call and what the daemon had stored as named on the stage by then. */
function asking(paths: readonly FakeAsk[], crafter: CrafterWork, more: FakeAdapterOptions = {}) {
  let release = (): void => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  const answers: [allowed: boolean, stored: string[]][] = [];
  let runDir = "";
  const stored = (): string[] => {
    const { repositories } = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { chain: { stages: { runFiles?: string[] }[] } }[] }[] };
    return repositories[0]?.workItems[0]?.chain.stages.at(-1)?.runFiles ?? [];
  };
  const inner = roles({ crafter }, { asks: (_prompt, role) => (role?.role === "crafter" ? [...paths] : []), ...more });
  const adapter: RoleAdapter = {
    ...inner,
    start: async (given, listener) => {
      const run = await inner.start(given, listener);
      return {
        ...run,
        answer: (id, answer) => {
          answers.push([answer.allow, stored()]);
          void held.then(() => run.answer(id, answer));
        },
      };
    },
  };
  return { adapter, answers, release: () => release(), at: (folder: string) => void (runDir = folder) };
}

describe("a file that another program runs, on the working stage that writes it (#469)", () => {
  it("names each file the session is allowed to write, once, before the daemon answers the call, and no file of a refused call or of another name (L1, L2), and names none once the stage finished, whose commit then names the file that stands and not the one put back (L3, L4)", async () => {
    const crafter = (cwd: string, prompt: string): string => {
      write(cwd, ".vscode/tasks.json", "{}\n");
      write(cwd, ".claude/settings.json", "{}\n");
      rmSync(join(cwd, ".claude"), { recursive: true });
      return fixes(cwd, prompt);
    };
    const asked = asking([writing("../outside/.vscode/tasks.json"), writing(".vscode/.git/config"), writing("feature.txt"), { tool: "Bash", action: "run", path: null, text: "touch .mcp.json" }, writing(".vscode/tasks.json"), writing(" .VSCode/tasks.json "), writing(".claude/settings.json")], crafter);
    const { c, worktree, runDir, starts } = await upTo(CUTS["fix-pass"], { before: ignores, options: { roleAdapter: asked.adapter } });
    asked.at(runDir);
    await starts();
    const both = [".vscode/tasks.json", ".claude/settings.json"];
    // The names reach a window while the agent still waits for each answer.
    await c.until(() => (named(c)?.length === 2 && asked.answers.length === 7 ? true : undefined));
    expect(c.workItem(1)?.chain?.stages.at(-1)).toMatchObject({ kind: "fix-pass", state: "working", runFiles: both });
    expect(asked.answers).toEqual([[false, []], [false, []], [true, []], [true, []], [true, both.slice(0, 1)], [true, both.slice(0, 1)], [true, both]]);
    asked.release();
    const chain = await ended(c);
    expect([chain.state, chain.stages.filter((stage) => "runFiles" in stage)]).toEqual(["rested", []]);
    expect(decided(worktree)).toEqual(["The fix pass of round 1 ended with `.vscode/tasks.json` made since Owlery read the worktree before it; git ignores it, so no commit carries it."]);
  });

  it("takes a name back where the agent says that each call that named the file failed, and keeps it where one of them did not (L8)", async () => {
    let go = (): void => {};
    const goes = new Promise<void>((resolve) => (go = resolve));
    const fails = (path: string): FakeAsk => ({ ...writing(path), fails: true });
    const asked = asking([fails(".vscode/tasks.json"), writing(".mcp.json"), fails(".mcp.json"), fails(".zshrc")], async (cwd, prompt) => {
      await goes;
      return fixes(cwd, prompt);
    });
    const { c, runDir, starts } = await upTo(CUTS["fix-pass"], { before: ignores, options: { roleAdapter: asked.adapter } });
    asked.at(runDir);
    await starts();
    await c.until(() => (named(c)?.length === 3 ? true : undefined));
    asked.release();
    await c.until(() => (named(c)?.length === 1 ? true : undefined));
    expect(named(c)).toEqual([".mcp.json"]);
    go();
    expect((await ended(c)).state).toBe("rested");
  });

  it("holds no name where the one call that gave it failed (L8)", async () => {
    let go = (): void => {};
    const goes = new Promise<void>((resolve) => (go = resolve));
    const asked = asking([{ ...writing(".vscode/tasks.json"), fails: true }], async (cwd, prompt) => {
      await goes;
      return fixes(cwd, prompt);
    });
    const { c, runDir, starts } = await upTo(CUTS["fix-pass"], { before: ignores, options: { roleAdapter: asked.adapter } });
    asked.at(runDir);
    await starts();
    await c.until(() => (named(c)?.length === 1 ? true : undefined));
    asked.release();
    await c.until(() => (named(c) === undefined ? true : undefined));
    expect(c.workItem(1)?.chain?.stages.at(-1)).toMatchObject({ kind: "fix-pass", state: "working" });
    go();
    expect((await ended(c)).state).toBe("rested");
  });

  it.each([
    ["the daemon refuses its answer", {}, "stopped"],
    ["the usage limit ends its session", { limitEnd: (_prompt: string, role?: { role: string }) => (role?.role === "crafter" ? { status: "reached" as const, used: 1, resetsAt: Date.now() + 3_600_000, window: "five_hour" } : null) }, "rested"],
    ["a person stops its session", null, "stopped"],
  ] as const)("names none once the stage failed, where %s (L3)", async (_how, more, state) => {
    const asked = asking([writing(".vscode/tasks.json")], () => "The pass is done.", (more ?? {}) as FakeAdapterOptions);
    const { c, runDir, starts } = await upTo(CUTS["fix-pass"], { options: { roleAdapter: asked.adapter } });
    asked.at(runDir);
    await starts();
    await c.until(() => (named(c)?.length === 1 ? true : undefined));
    if (more === null) {
      const id = c.workItem(1)?.chain?.stages.at(-1)?.headlessId ?? 0;
      expect(await c.asked({ type: "stopHeadless", requestId: 70, id })).toMatchObject({ type: "done" });
    } else asked.release();
    const chain = await ended(c);
    expect([chain.state, chain.stages.at(-1)?.state, chain.stages.filter((stage) => "runFiles" in stage)]).toEqual([state, "failed", []]);
  });

  it("keeps the names and the read before the session where the daemon ends while the session runs, so the next daemon sends the stage with its path, and the stage that runs again names from its start each file the cut one left, a command's among them, and its commit marks each (M8, L7)", async () => {
    let wrote = (): void => {};
    const written = new Promise<void>((resolve) => (wrote = resolve));
    // The first session writes one file it asked for and one no call showed, and runs on until the daemon ends.
    const cut = asking([writing(".vscode/tasks.json")], async (cwd) => {
      write(cwd, ".vscode/tasks.json", "{}\n");
      write(cwd, ".claude/settings.json", "{}\n");
      wrote();
      await new Promise(() => {});
    });
    const { c, d, worktree, runDir, item, starts, start } = await upTo(CUTS["fix-pass"], { before: ignores, options: { roleAdapter: cut.adapter } });
    cut.at(runDir);
    cut.release();
    await starts();
    await written;
    await c.until(() => (named(c)?.length === 1 ? true : undefined));
    await d.close();
    const of = { id: 1, createdAt: item.createdAt, worktree };
    expect([...(keptRunFiles(runDir, of)?.files.keys() ?? ["none kept"])]).toEqual([]);

    // The next daemon cannot start the chain again while the worktree stands on no branch.
    const branch = git(worktree, "branch", "--show-current").trim();
    git(worktree, "checkout", "--quiet", "--detach");
    let go = (): void => {};
    const goes = new Promise<void>((resolve) => (go = resolve));
    const again: CrafterWork = async (cwd, prompt) => {
      await goes;
      return fixes(cwd, prompt);
    };
    let sessions = 0;
    const next = await start({ roleAdapter: roles({ crafter: again }, { session: () => ({ id: `next-${String((sessions += 1))}`, model: "fake" }) }) });
    const n = await client(next, cleanups);
    const stopped = await n.chain(1, "stopped");
    expect(stopped.stages.at(-1)).toMatchObject({ kind: "fix-pass", state: "failed", runFiles: [".vscode/tasks.json"] });
    expect(stopped.stages.at(-1)).not.toHaveProperty("session");
    expect(stopped.stages.at(-1)).not.toHaveProperty("runFilesChanged");
    git(worktree, "checkout", "--quiet", branch);
    expect(await n.startChain(1)).toBe("done");
    const both = [".claude/settings.json", ".vscode/tasks.json"];
    const working = await n.until(() => {
      const newest = n.workItem(1)?.chain?.stages.at(-1);
      return newest?.state === "working" && newest.kind === "fix-pass" ? newest : undefined;
    });
    // Whoever changed them, the stage was allowed no write of its own yet.
    expect([working.runFilesChanged, working.runFiles]).toEqual([both, undefined]);
    go();
    const chain = await ended(n);
    expect([chain.state, chain.stages.filter((stage) => "runFiles" in stage || "runFilesChanged" in stage)]).toEqual(["rested", []]);
    expect(decided(worktree)).toEqual(["The fix pass of round 1 ended with `.claude/settings.json` made and `.vscode/tasks.json` made since Owlery read the worktree before it; git ignores them, so no commit carries them."]);
    expect(existsSync(join(runDir, "run-files", "1.json"))).toBe(false);
  });

  it("holds neither the files that changed nor those it was allowed to write once a stage that followed a cut one failed (H4, L7)", async () => {
    let wrote = (): void => {};
    const written = new Promise<void>((resolve) => (wrote = resolve));
    const cut = asking([writing(".vscode/tasks.json")], async (cwd) => {
      write(cwd, ".vscode/tasks.json", "{}\n");
      wrote();
      await new Promise(() => {});
    });
    const { d, runDir, starts, start } = await upTo(CUTS["fix-pass"], { before: ignores, options: { roleAdapter: cut.adapter } });
    cut.at(runDir);
    cut.release();
    await starts();
    await written;
    await d.close();
    let go = (): void => {};
    const goes = new Promise<void>((resolve) => (go = resolve));
    const again: CrafterWork = async () => {
      await goes;
      return "The pass is done.";
    };
    let sessions = 0;
    const n = await client(await start({ roleAdapter: roles({ crafter: again }, { session: () => ({ id: `next-${String((sessions += 1))}`, model: "fake" }) }) }), cleanups);
    await n.until(() => (n.workItem(1)?.chain?.stages.at(-1)?.runFilesChanged?.length === 1 ? true : undefined));
    go();
    const chain = await ended(n);
    expect([chain.state, chain.stages.at(-1)?.state]).toEqual(["stopped", "failed"]);
    expect(chain.stages.at(-1)).not.toHaveProperty("runFilesChanged");
    expect(chain.stages.at(-1)).not.toHaveProperty("runFiles");
  });

  it("leaves the kept read of a cut stage to the next stage whose grant writes, over a round and an inspection, which write nothing (M8)", async () => {
    const { c, worktree, runDir, item, starts } = await upTo(CUTS.round);
    const of = { id: 1, createdAt: item.createdAt, worktree };
    const read = { head: git(worktree, "rev-parse", "HEAD").trim(), merging: null, files: new Map(), staged: new Map() };
    keepRunFiles(runDir, of, read);
    await starts();
    const chain = await ended(c);
    expect([chain.state, chain.stages.map(({ kind }) => kind)]).toEqual(["rested", expect.arrayContaining(["round", "inspection"])]);
    expect(keptRunFiles(runDir, of)).toEqual(read);
  });

  it("marks a file once where the daemon ended during the commit that holds its decision, which the next daemon finishes and with which the kept read goes", async () => {
    const crafter = (cwd: string, prompt: string): string => {
      write(cwd, ".vscode/tasks.json", "{}\n");
      return fixes(cwd, prompt);
    };
    const { worktree, runDir, item, next } = await cutAt({ ...CUTS["fix-pass"], given: { crafter } }, { before: ignores });
    // The read as it stood before that stage's session, which a daemon that ends during the commit leaves.
    const of = { id: 1, createdAt: item.createdAt, worktree };
    keepRunFiles(runDir, of, { head: git(worktree, "rev-parse", "HEAD").trim(), merging: null, files: new Map(), staged: new Map() });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect([under(worktree, CUTS["fix-pass"].subject).length, started()]).toEqual([1, ["proofer", "inspector"]]);
    expect(decided(worktree)).toEqual(["The fix pass of round 1 ended with `.vscode/tasks.json` made since Owlery read the worktree before it; git ignores it, so no commit carries it."]);
    expect(keptRunFiles(runDir, of)).toBeNull();
  });
});
