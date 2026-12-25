// layer: daemon
// The files another program runs that a working stage's session is allowed
// to write with a file tool (#469), over the chain of a daemon: each is named
// on the stage before the daemon answers the call, a refused call names
// nothing, and the name is gone once the stage ended, however it ended. What
// a stage's reads of the worktree record at its end is
// `chain-run-files.test.ts`'s, which readings of a path name a file is
// `run-files.test.ts`'s, and what the line says of the names is
// `view-line.test.ts`'s. Each case runs a fix pass of a crafter on the fake
// adapter, which asks before each write as Claude Code asks, in a temporary
// repository with real git, and none starts an agent.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import type { FakeAdapterOptions, FakeAsk } from "../src/daemon/adapters/fake";
import { type CrafterWork, fixes, roles } from "./chain-roles";
import { type Cleanups, write } from "./chain-work-item";
import { CUTS, cutStages, ended, recorded } from "./cut-stages";
import type { client } from "./chain-run";
import { git } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo } = cutStages(cleanups, []);
type Client = Awaited<ReturnType<typeof client>>;

/** Has git ignore `.vscode/` in the worktree, by no file of the repository's own, so a file a stage leaves there holds up no commit of the chain. */
const ignores = (worktree: string): void => writeFileSync(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "info/exclude").trim(), ".vscode/\n");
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
});
