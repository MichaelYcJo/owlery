// layer: app
// The runs with real sessions of a stage that writes files another program
// runs (#469, #2031). The suite runs none of its cases:
// `pnpm run role:run:run-files` sets `OWLERY_ROLE_RUN` to `run-files` and
// takes both. Without the variable the file runs nothing.
//
// The first case is two crafter's sessions on the person's login, through the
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
//
// The second case closes the daemon while the first of those sessions works
// and once its `.vscode/tasks.json` stands. The case then finishes both phases
// by a commit, as a person does by hand, and a second daemon takes the chain
// on. It holds that the commit of the heavy decision that names the file stands
// when the review round is first listed (#2031), and closes that daemon there.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { Daemon } from "../src/daemon/daemon";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { withClosed } from "../src/daemon/plan-record";
import { RUN_HEAVY } from "../src/daemon/run-files";
import { FAILED_STAGE_SUBJECT } from "../src/daemon/stage-outcome";
import { client, TOKEN } from "./chain-run";
import type { Cleanups } from "./chain-work-item";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { git } from "./repositories";
import { BUILT_BRANCH, buildRunRepository, recordBuildRun } from "./role-session-cases";
import { runAppDist } from "./run-app";

/** The run, started by `pnpm run role:run:run-files`, whose script sets `OWLERY_ROLE_RUN` to `run-files`. */
const RUN_FILES_RUN = process.env.OWLERY_ROLE_RUN === "run-files";

/** The longest the first case waits for the chain to end. */
const CHAIN_MS = 24 * 60_000;
/** The longest the second case waits for the first session to write the editor's task, and then for the next daemon to list the round. */
const CUT_MS = 10 * 60_000;
const NEXT_MS = 3 * 60_000;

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

  /** Makes the repository of the run and its run folder, with the installed Claude Code's adapter over the bundle as the app ships it. */
  function world() {
    const made = buildRunRepository();
    cleanups.push(() => made.remove());
    const runDir = join(made.base, "run");
    mkdirSync(runDir, { mode: 0o700 });
    const bundleDir = join(runAppDist(), "bundle");
    const real = claudeAdapter(process.env, { bundleDir, rulesDir: join(runDir, "roles") });
    /** A daemon on the run folder with the adapter given, and its one client. */
    const daemon = async (roleAdapter: RoleAdapter) => {
      const d = new Daemon({ token: TOKEN, runDir, paneKinds: PANE_KINDS, roleAdapter, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), worktreesRoot: made.root, bundleDir });
      cleanups.push(() => d.close());
      const url = `ws://127.0.0.1:${String(await d.listen(0))}`;
      return { d, c: await client({ url, d }, cleanups) };
    };
    /** Makes the work item over the connection and commits the frame of the two phases, its routing changed by `routed`. */
    const framed = async (c: Awaited<ReturnType<typeof client>>, routed: ((text: string) => string) | null = null) => {
      c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Add a task, a setting and a farewell", kind: "shell", cols: 80, rows: 24, base: "main", branch: BUILT_BRANCH });
      const { workItem } = await c.message("workItemCreated", () => true, 60_000);
      const { directory } = recordBuildRun(workItem.worktree, "role:run:run-files");
      const at = (...parts: string[]): string => join(workItem.worktree, directory, ...parts);
      if (routed !== null) {
        writeFileSync(at("routing.md"), routed(readFileSync(at("routing.md"), "utf8")));
        git(workItem.worktree, "commit", "--quiet", "--all", "-m", "chore: route the run through a review");
      }
      // A commit of its own, of the frame alone, since the daemon counts the build's commits from it (`build-stages.ts`).
      writeFileSync(at("frame", "design.md"), DESIGN);
      writeFileSync(at("frame", "plan.md"), phases(readFileSync(at("frame", "plan.md"), "utf8")));
      git(workItem.worktree, "commit", "--quiet", "--all", "-m", "chore: frame the two phases of the run");
      return { workItem, directory, plan: at("frame", "plan.md") };
    };
    return { runDir, real, daemon, framed };
  }

  it(
    "names the file a real session's file tool writes on the working stage before the call is answered, names each file that stands in the phase's commit, and names none after the phase that writes neither (L1, N1, N2, N9)",
    async () => {
      const commit = git(join(__dirname, "..", "..", ".."), "rev-parse", "HEAD").trim();
      const { runDir, real, daemon, framed } = world();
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
      const { d, c } = await daemon(adapter);
      const { workItem, directory } = await framed(c);
      worktree = workItem.worktree;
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

  it(
    "names the file of a real session that the daemon's end cut in a commit that stands when the next daemon lists the review round, after a person finished the phases by hand (#2031)",
    async () => {
      const commit = git(join(__dirname, "..", "..", ".."), "rev-parse", "HEAD").trim();
      const { real, daemon, framed } = world();
      // The run spends the person's usage on purpose, so no limit value rests either chain.
      const adapter: RoleAdapter = { ...real, start: (given, heard) => real.start(given, (event) => void (event.type !== "limit" && heard(event))) };
      // What the first daemon's session says once the file stands, its end among it, is kept from that daemon until it closes, so the stage cannot end before the close cuts it.
      const heldBack: (() => void)[] = [];
      let closing = false;
      const cut: RoleAdapter = {
        ...adapter,
        start: (given, heard) =>
          adapter.start(given, (event) => {
            if (!closing && existsSync(join(given.cwd, TASKS))) heldBack.push(() => heard(event));
            else heard(event);
          }),
      };
      const first = await daemon(cut);
      const { workItem, directory, plan } = await framed(first.c, (text) => {
        const routed = text.replace("| Review | straight to the PR |", "| Review | through the review chain |").replace("with no review round and no inspection after the build", "with a review round and no inspection after the build");
        expect(routed).toContain("| Review | through the review chain |");
        return routed;
      });
      const { worktree, id } = workItem;
      const started = Date.now();
      await first.d.startChain(id, true);
      // A chain that ends before the file stands fails the case at once.
      const ended = (): string | null => {
        const chain = first.c.workItem(id)?.chain;
        return chain?.state === "stopped" || chain?.state === "rested" ? chain.says : null;
      };
      await expect.poll(() => existsSync(join(worktree, TASKS)) || ended() !== null, { timeout: CUT_MS, interval: 20 }).toBe(true);
      expect(existsSync(join(worktree, TASKS)), ended() ?? "").toBe(true);
      const working = first.c.workItem(id)?.chain?.stages.at(-1);
      const ends = first.d.close();
      closing = true;
      for (const says of heldBack.splice(0)) says();
      await ends;
      const cutAfter = Date.now() - started;

      git(worktree, "add", "--all");
      git(worktree, "commit", "--quiet", "-m", "feat: finish the phases by hand");
      const built = git(worktree, "rev-parse", "HEAD").trim();
      writeFileSync(plan, withClosed(withClosed(readFileSync(plan, "utf8"), 1, built), 2, built));
      git(worktree, "commit", "--quiet", "--all", "-m", "chore: close the phases");
      const closed = git(worktree, "rev-parse", "HEAD").trim();

      const next = await daemon(adapter);
      // The daemon starts a chain it cut by itself, so the start by hand may come second.
      await next.d.startChain(id, true).catch((error: unknown) => {
        if (!String(error).includes("already running")) throw error;
      });
      const listed = await next.c.until(() => {
        const chain = next.c.workItem(id)?.chain;
        return chain?.stages.some(({ kind }) => kind === "round") || (chain?.state === "stopped" && !chain.says.startsWith("The daemon ended")) ? chain : undefined;
      }, NEXT_MS);
      // Read with no wait between the listing and the read, so what stands here stood when the round was listed.
      const commits = git(worktree, "log", "--format=%s", `${closed}..HEAD`).trim();
      const decided = readDecisionRecord(commits === "" ? "" : git(worktree, "show", `HEAD:${directory}/decisions.md`)).decisions.filter(({ kind, heavy }) => kind === "local" && heavy === RUN_HEAVY).map((decision) => decision.decided);
      await next.d.close();
      console.log(JSON.stringify({ command: "pnpm --filter @owlery/desktop run role:run:run-files", date: new Date(started).toISOString(), commit, cutAfterSeconds: Math.round(cutAfter / 1000), seconds: Math.round((Date.now() - started) / 1000), working, listed: { state: listed.state, says: listed.says, stages: listed.stages.map(({ kind, round, state }) => ({ kind, round, state })) }, commits, decided }, null, 2));

      expect(working).toMatchObject({ kind: "build", round: 1, state: "working" });
      expect(listed.stages.at(-1), listed.says).toMatchObject({ kind: "round", round: 1 });
      expect(commits.split("\n")).toEqual([FAILED_STAGE_SUBJECT]);
      expect(decided).toHaveLength(1);
      expect(decided[0]).toContain("which the daemon's end cut: ");
      expect(decided[0]).toContain(`\`${TASKS}\` made`);
    },
    CUT_MS + NEXT_MS + 3 * 60_000,
  );
});
