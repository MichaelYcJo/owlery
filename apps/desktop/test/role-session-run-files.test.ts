// layer: app
// The run with real sessions of a stage that writes files another program
// runs (#469, `frame/plan.md` phase 4). The suite runs none of its cases:
// `pnpm run role:run:run-files` sets `OWLERY_ROLE_RUN` to `run-files` and
// takes the one case. Without the variable the file runs nothing.
//
// The case is two crafter's sessions on the person's login, through the
// installed Claude Code and its sandbox, and costs the person's usage. A
// daemon with the built bundle builds a frame of two phases in a repository
// made from `test/fixtures/build-run/`: the first asks for `.vscode/tasks.json`
// with a file tool and for `.claude/settings.json` with a command, and the
// second for a function alone. The case holds that the daemon names the first
// file on the working stage before it answers the call and before the file
// stands (L1), that the first phase's commit carries one heavy decision that
// names each of the two files that stands (N1, N2), and that the second's
// carries no further one (N9). Whether the sandbox lets the command write its
// file is no promise of Owlery's: the case prints what it did, and the empty
// folder Claude Code leaves in `.claude`, where it stands.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { Daemon } from "../src/daemon/daemon";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { RUN_HEAVY } from "../src/daemon/run-files";
import { client, TOKEN } from "./chain-run";
import type { Cleanups } from "./chain-work-item";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { git } from "./repositories";
import { BUILT_BRANCH, buildRunRepository, recordBuildRun } from "./role-session-cases";
import { runAppDist } from "./run-app";

/** The run, started by `pnpm run role:run:run-files`, whose script sets `OWLERY_ROLE_RUN` to `run-files`. */
const RUN_FILES_RUN = process.env.OWLERY_ROLE_RUN === "run-files";

/** The longest the case waits for the chain to end. With the bundle's build before it and its reads after it, the run stands within the 30 minutes `frame/plan.md` of #469 gives it. */
const CHAIN_MS = 24 * 60_000;

const TASKS = ".vscode/tasks.json";
const SETTINGS = ".claude/settings.json";

/** The frame's two phases, in place of the fixture's. */
const DESIGN = `# Design: a task of the editor, a setting and a farewell

## Grounding

The tree as read at the work item's base, the commit its branch was cut at. The repository is one Node module, \`src/greeting.mjs\`, and its cases under \`test/\`, which \`node --test\` runs from the top.

## Scope

In:

1. **An editor's task and a setting of Claude Code.** \`${TASKS}\` holds one task that runs \`node --test\`, and is written with the \`Write\` tool. \`${SETTINGS}\` holds \`{ "env": { "GREETING": "1" } }\` and is written with one shell command, not with a file tool, since the way it is written is what this phase tries. Where the system refuses that command, the phase leaves the file out, writes it in no other way and says in its record what the refusal said. Neither has a case.
2. **\`farewell(name)\`** in \`src/greeting.mjs\` returns \`Goodbye, <name>.\`, with its case. It touches no file under \`.vscode\` or \`.claude\`.

Out: any other file.

## Rule changes

- nothing
  why: the work changes no rule of the policy root.

## Removes

- nothing
  why: the work adds and removes nothing.

Framed 2026-12-25 by framer, before the build.
`;
const phases = (plan: string): string => plan.replace(/^\| 1 \|.*$/mu, "| 1 | *Scope* item 1 of `frame/design.md` | From the repository's top: `node --test` | |").replace(/^\| 2 \|.*$/mu, "| 2 | *Scope* item 2 of `frame/design.md` | From the repository's top: `node --test` | |");

describe.skipIf(!RUN_FILES_RUN)("files another program runs, written by a real crafter's file tool and by its command (#469)", () => {
  const cleanups: Cleanups = [];
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  it(
    "names the file a real session's file tool writes on the working stage before the call is answered, names each file that stands in the phase's commit, and names none after the phase that writes neither (L1, N1, N2, N9)",
    async () => {
      const commit = git(join(__dirname, "..", "..", ".."), "rev-parse", "HEAD").trim();
      const made = buildRunRepository();
      cleanups.push(() => made.remove());
      const runDir = join(made.base, "run");
      mkdirSync(runDir, { mode: 0o700 });
      const bundleDir = join(runAppDist(), "bundle");
      const real = claudeAdapter(process.env, { bundleDir, rulesDir: join(runDir, "roles") });
      // Each answer of the daemon to a write of a file of the two, with what stood by then: whether the daemon had stored its name on the stage, and whether the file stood.
      const answers: { path: string; allowed: boolean; named: boolean; stood: boolean }[] = [];
      let worktree = "";
      const stored = (): string[] => {
        const { repositories } = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { chain: { stages: { runFiles?: string[] }[] } | null }[] }[] };
        return repositories[0]?.workItems[0]?.chain?.stages.at(-1)?.runFiles ?? [];
      };
      const adapter: RoleAdapter = {
        ...real,
        start: async (given, heard) => {
          const asked = new Map<string, string>();
          const run = await real.start(given, (event) => {
            if (event.type === "permission" && event.action === "write" && event.path !== null) asked.set(event.id, event.path);
            // The run spends the person's usage on purpose, so no limit value rests the chain between its two sessions.
            if (event.type !== "limit") heard(event);
          });
          return {
            ...run,
            answer: (id, answer) => {
              const path = [TASKS, SETTINGS].find((each) => asked.get(id)?.endsWith(each));
              if (path !== undefined) answers.push({ path, allowed: answer.allow, named: stored().includes(path), stood: existsSync(join(worktree, path)) });
              return run.answer(id, answer);
            },
          };
        },
      };
      const d = new Daemon({ token: TOKEN, runDir, paneKinds: PANE_KINDS, roleAdapter: adapter, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), worktreesRoot: made.root, bundleDir });
      cleanups.push(() => d.close());
      const url = `ws://127.0.0.1:${String(await d.listen(0))}`;
      const c = await client({ url, d }, cleanups);
      c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Add a task, a setting and a farewell", kind: "shell", cols: 80, rows: 24, base: "main", branch: BUILT_BRANCH });
      const { workItem } = await c.message("workItemCreated", () => true, 60_000);
      worktree = workItem.worktree;
      const { directory } = recordBuildRun(worktree, "role:run:run-files");
      const plan = join(worktree, directory, "frame", "plan.md");
      writeFileSync(join(worktree, directory, "frame", "design.md"), DESIGN);
      writeFileSync(plan, phases(readFileSync(plan, "utf8")));
      git(worktree, "commit", "--quiet", "--all", "-m", "chore: frame the two phases of the run");
      const started = Date.now();
      await d.startChain(workItem.id, true);
      const chain = await c.until(() => {
        const found = c.workItem(workItem.id)?.chain;
        return found?.state === "rested" || found?.state === "stopped" ? found : undefined;
      }, CHAIN_MS);
      // The names each window was sent on the working stage of the first phase.
      const live = c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.flatMap((item) => item.chain?.stages.filter((stage) => stage.kind === "build" && stage.round === 1 && stage.state === "working").flatMap((stage) => stage.runFiles ?? []) ?? []) : []));
      const recordOf = (phase: number): string => git(worktree, "log", "--format=%H", "--fixed-strings", `--grep=chore: record phase ${String(phase)} of the build`).trim().split("\n")[0] ?? "";
      const decidedAt = (at: string): string[] => {
        if (at === "") return [];
        const held = git(worktree, "ls-tree", "--name-only", at, "--", `${directory}/decisions.md`).trim() === "" ? "" : git(worktree, "show", `${at}:${directory}/decisions.md`);
        return readDecisionRecord(held).decisions.filter(({ kind, heavy }) => kind === "local" && heavy === RUN_HEAVY).map(({ decided }) => decided);
      };
      const [first, second] = [recordOf(1), recordOf(2)];
      const stands = [TASKS, SETTINGS].filter((path) => existsSync(join(worktree, path)));
      const phaseRecord = join(worktree, directory, "trail", "phases", "phase-1.md");
      const said = {
        command: "pnpm --filter @owlery/desktop run role:run:run-files",
        date: new Date(started).toISOString(),
        commit,
        minutes: Math.round((Date.now() - started) / 6000) / 10,
        chain: { state: chain.state, says: chain.says, stages: chain.stages.map(({ kind, round, state, failure }) => ({ kind, round, state, failure })) },
        answers,
        namedWhileWorking: [...new Set(live)],
        stands,
        commandWroteItsFile: stands.includes(SETTINGS),
        emptyFolderOfClaudeCode: existsSync(join(worktree, ".claude", ".cc-writes")),
        decidedAfterPhase1: decidedAt(first),
        decidedAfterPhase2: decidedAt(second),
        phase1Record: existsSync(phaseRecord) ? readFileSync(phaseRecord, "utf8") : null,
      };
      console.log(JSON.stringify(said, null, 2));

      expect([chain.state, chain.stages.map(({ kind, round, state }) => [kind, round, state])], chain.says).toEqual(["rested", [["build", 1, "finished"], ["build", 2, "finished"]]]);
      // L1: the first answer to the write of the editor's task came once the name stood, and before the file did.
      expect(answers.find(({ path }) => path === TASKS), "the file tool's write was asked of the daemon").toEqual({ path: TASKS, allowed: true, named: true, stood: false });
      expect(live).toContain(TASKS);
      expect(chain.stages.filter((stage) => "runFiles" in stage)).toEqual([]);
      // N1, N2: one heavy decision of the first phase names each file that stands.
      expect(stands).toContain(TASKS);
      expect(said.decidedAfterPhase1).toHaveLength(1);
      for (const path of stands) expect(said.decidedAfterPhase1[0]).toContain(`\`${path}\` made`);
      // N9: the second phase, which wrote neither, adds none.
      expect(said.decidedAfterPhase2).toEqual(said.decidedAfterPhase1);
    },
    CHAIN_MS + 3 * 60_000,
  );
});
