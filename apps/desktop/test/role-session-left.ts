// A build whose daemon runs in a process of its own, and what its session does
// once that process alone was killed (S11 of #2227). The session is the
// person's own `claude` in `pnpm run role:run:left`
// (`role-session-stopped.test.ts`), and a stand-in for it in the cases of the
// run's steps (`role-session-left.test.ts`). Either asks a stand-in model, so
// no run of it spends usage or needs a login.
//
// Everything a run makes stands in one folder of its own, and every process it
// starts holds that folder's path in its environment or its arguments, or
// descends from one that does. So the run finds what is left by that path
// (`scripts/suite-ends.mjs#runProcesses`), ends it, and ends nothing else.
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { build } from "esbuild";
import { expect } from "vitest";
import type { ChainStage } from "../src/shared/protocol-chain";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { endRunProcesses, readWithArguments, runProcesses, WITHIN_MS } from "../scripts/suite-ends.mjs";
import { cleanups, client, TOKEN } from "./daemon-run";
import { type StandInCall, startModelStandIn, toolResults } from "./model-stand-in";
import { ownPath } from "./own-repository";
import { BUILT_BRANCH, buildRunRepository, chainIn, recordBuildRun, runs } from "./role-session-cases";
import { standIn } from "./stand-ins";
import { until, within } from "./waits";

/** The longest a build waits for its daemon's port, and then for its session to reach what the caller waits for: the person's own run times it, and so do runs on a loaded Mac. */
const REACH_MS = 60_000;
/** How often the run looks at the session after the kill. */
const LOOK_POLL_MS = 100;

/** The `claude` a run starts, as the login shell finds it. */
export interface Found {
  cli: string;
  path: string;
}

/** The login shell that finds `found` pointed at the stand-in model `url`, with the home and the config folder given, and the folder `temporary` for what Claude Code keeps under the system's temporary folder otherwise. */
export function pointedShell(kept: string, found: Found, url: string, { config, home, temporary }: { config: string; home: string; temporary?: string }): string {
  // The CLI takes the script's place, so the daemon's signal and its wait are the CLI's own.
  const cli = standIn(join(kept, "claude"), `export ANTHROPIC_BASE_URL='${url}'\nexport ANTHROPIC_API_KEY='stand-in-key-not-a-secret'\nexport HOME='${home}'\nexport CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1\n${temporary === undefined ? "" : `export CLAUDE_CODE_TMPDIR='${temporary}'\n`}exec '${found.cli}' "$@"`);
  return standIn(join(kept, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '${found.path}' '${config}'`);
}

/** Ends every process of the run whose folder is `kept`, and fails where one is left or they could not be read. */
async function endsAll(kept: string): Promise<void> {
  const told: string[] = [];
  await endRunProcesses({ folder: kept, say: (line: string) => void told.push(line) });
  expect(told, "the run ended every process it had started").toEqual([]);
}

/** A build that works: its daemon's process, the lines that process printed, its stage with the id of its session's process, its work item, its repository, whose `base` is the run's own folder, and the environment, the config folder, the folder for Claude Code's temporary files and the run folder its daemon was given. */
interface BuildApart {
  first: ChildProcess;
  said: Record<string, unknown>[];
  stage: ChainStage;
  pid: number;
  workItem: WorkItem;
  repository: ReturnType<typeof buildRunRepository>;
  env: NodeJS.ProcessEnv;
  config: string;
  temporary: string;
  runDir: string;
}

/**
 * Starts a daemon in a process of its own (`cut-daemon.ts`) on a run folder,
 * a home and a config folder of its own, has it build phase 1 of
 * `test/fixtures/build-run/` with a crafter session of `found` against the
 * stand-in model at `url`, and gives the build once its stage holds the
 * session's process's id and `reached` says so of the stage and the worktree.
 * `made` is given the worktree before the session starts, so what the model
 * answers its first request can name it. `script` names the package script in
 * the work item's records, and `signature` what the program of `found`
 * satisfies where it is no Claude Code. A cleanup ends every process of it,
 * and a later one removes its folder.
 */
export async function buildApart({ found, url, script, made, reached, signature, heard }: { found: Found; url: string; script: string; made?: (worktree: string) => void; reached: (stage: ChainStage, worktree: string) => boolean; signature?: string; heard?: () => unknown }): Promise<BuildApart> {
  const repository = buildRunRepository();
  cleanups.push(() => repository.remove());
  const kept = repository.base;
  const [config, home, runDir, temporary] = ["config", "home", "run", "temporary"].map((name) => join(kept, name)) as [string, string, string, string];
  for (const folder of [config, home, runDir, temporary]) mkdirSync(folder, { mode: 0o700 });
  // The session is given the daemon's home, whatever the login shell's `claude` names.
  const env = { ...process.env, HOME: home, SHELL: pointedShell(kept, found, url, { config, home, temporary }), ...(signature === undefined ? {} : { OWLERY_CLAUDE_SIGNATURE: signature }) };
  const file = join(kept, "cut-daemon.js");
  await build({ entryPoints: [ownPath("apps/desktop/test/cut-daemon.ts", __filename)], outfile: file, bundle: true, platform: "node", format: "cjs", logLevel: "warning", external: ["node-pty", "ws", "bufferutil", "utf-8-validate"] });
  cleanups.push(() => endsAll(kept));
  // A process group of its own, as the app starts its daemon detached, so a signal to it reaches the daemon's process alone.
  const first = spawn(process.execPath, [file], { env: { ...env, NODE_PATH: join(__dirname, "..", "node_modules"), OWLERY_CUT_RUN: runDir, OWLERY_CUT_WORKTREES: repository.root, OWLERY_CUT_BUNDLE: ownPath("apps/desktop/role-bundle", __filename), OWLERY_CUT_TOKEN: TOKEN }, stdio: ["pipe", "pipe", "inherit"], detached: true });
  const said: Record<string, unknown>[] = [];
  createInterface({ input: first.stdout }).on("line", (line) => said.push(JSON.parse(line) as Record<string, unknown>));
  const port = await until(() => said.find((line) => typeof line.port === "number")?.port as number | undefined, "the port of the daemon's process", { ms: REACH_MS, poll: 100 });
  const c = await client(`ws://127.0.0.1:${String(port)}`);
  c.send({ type: "createWorkItem", requestId: 1, repo: repository.repo, title: "Build a farewell and a greeting of many names", kind: "shell", cols: 80, rows: 24, base: "main", branch: BUILT_BRANCH });
  const { workItem } = await c.message("workItemCreated");
  recordBuildRun(workItem.worktree, script);
  made?.(workItem.worktree);
  first.stdin.write(`${String(workItem.id)}\n`);
  const chain = (): ReturnType<typeof chainIn> => chainIn(c.messages, workItem.id);
  const stage = await until(
    (): ChainStage | undefined => {
      const refused = said.find((line) => typeof line.refused === "string");
      if (refused) throw new Error(`the daemon refused the start: ${String(refused.refused)}`);
      const last = chain()?.stages.at(-1);
      if (last?.state === "failed") throw new Error(`the stage failed: ${chain()?.says ?? ""}`);
      return last?.kind === "build" && last.pid !== undefined && reached(last, workItem.worktree) ? last : undefined;
    },
    "the build stage that holds its process's id, in the call the run waits for",
    { ms: REACH_MS, poll: 100, read: () => ({ stage: chain()?.stages.at(-1), heard: heard?.() }) },
  );
  const pid = stage.pid ?? 0;
  expect(runs(pid), "the session's process runs").toBe(true);
  return { first, said, stage, pid, workItem, repository, env, config, temporary, runDir };
}

/** What a session did after its daemon's process alone was killed. Each time is in milliseconds after the kill. */
export interface Left {
  /** How long the session's process stood, or null where it still stood when the looking ended. */
  stoodMs: number | null;
  /** When the command under way at the kill ran to its end, and when it was first seen gone before that. Both are null where it still ran. */
  endedMs: number | null;
  goneMs: number | null;
  /** When each later command started, in the order they did. */
  startedMs: number[];
  /** When the session asked the model again, and when the model first answered with no more work, or null where it always had some. */
  askedMs: number[];
  workOverMs: number | null;
  /** How many of the session's later commands did not start, and what it told the model of the first. */
  refused: number;
  refusal: string | null;
  /** How long the run looked on. */
  lookedMs: number;
  /** How many processes the run had started still ran then. */
  stillRan: number;
  /** Whether Claude Code kept temporary files in the run's folder, which goes with the run. */
  keptInside: boolean;
}

/** A time as a person reads it: seconds to a tenth. */
const after = (ms: number): string => `${(ms / 1000).toFixed(1)} s`;

/** What a run says of `left`: a line for each fact, and last the line of JSON that holds the facts the next change is written from. */
export function saysLeft(left: Left): string[] {
  const { stoodMs, endedMs, goneMs, startedMs, askedMs, workOverMs, refused, refusal, lookedMs, stillRan, keptInside } = left;
  const times = (all: readonly number[]): string => (all.length === 1 ? `after ${after(all[0]!)}` : `the first after ${after(all[0]!)} and the last after ${after(all.at(-1)!)}`);
  return [
    "The process of the daemon alone was killed while a command of the session ran. Each time counts from that kill.",
    stoodMs === null ? `The session's process still stood when the run stopped looking, after ${after(lookedMs)}.` : `The session's process ended after ${after(stoodMs)}.`,
    endedMs !== null ? `The command ran to its end, after ${after(endedMs)}.` : goneMs !== null ? `The command was ended before its end, after ${after(goneMs)}.` : `The command still ran when the run stopped looking, after ${after(lookedMs)}.`,
    startedMs.length === 0 ? "The session started no other command." : `The session started ${String(startedMs.length)} more, ${times(startedMs)}.`,
    ...(refused === 0 ? [] : [`${String(refused)} of its later commands did not start. What it told the model of the first: ${JSON.stringify(refusal)}`]),
    askedMs.length === 0 ? "The session did not ask the model again." : `The session asked the model ${askedMs.length === 1 ? "once more" : `${String(askedMs.length)} more times`}, ${times(askedMs)}.`,
    ...(workOverMs === null ? [] : [`The model gave it no more work after ${after(workOverMs)}.`]),
    stillRan === 0 ? "Nothing the run had started still ran then." : `The run then ended what still ran of it, the session among it where it stood: ${String(stillRan)} ${stillRan === 1 ? "process" : "processes"}.`,
    ...(keptInside ? [] : ["Claude Code kept no temporary file in the run's own folder, so what it kept stands in the folder /tmp/claude-<your user id>."]),
    JSON.stringify({ stoodMs, commandEnded: endedMs !== null, startedAnother: startedMs.length > 0, askedAgain: askedMs.length > 0 }),
  ];
}

/** The name of the folder of the worktree the commands leave their marks in, the mark the run leaves there once it killed the daemon's process, and the word a command of one word prints. */
const MARKS = "left-marks";
const KILLED = "killed";
const RAN = "the-command-ran";

/**
 * The call of the command `n`, counted from 1, for the work item's worktree.
 * Each odd one prints a line each second and leaves a mark as it starts, with
 * the id of its shell, and one as it ends: the first runs until `seconds`
 * after the kill, so it is under way at the kill on any machine, and each
 * later one for `seconds`. Claude Code asks its host before it runs such a
 * command. Each even one prints one word, which Claude Code runs unasked. A
 * command ends by itself once the worktree is gone.
 */
function commandOf(n: number, worktree: string, seconds: number): StandInCall {
  const [marks, mark] = [join(worktree, MARKS), join(worktree, MARKS, String(n))];
  const waits = n === 1 ? `while [ ! -e '${join(marks, KILLED)}' ] && [ -d '${marks}' ]; do echo waiting; sleep 1; done; ` : "";
  const command = n % 2 === 0 ? `echo ${RAN}` : `mkdir -p '${marks}' && echo $$ > '${mark}.started'; ${waits}i=0; while [ "$i" -lt ${String(seconds)} ] && [ -d '${marks}' ]; do i=$((i + 1)); echo "second $i"; sleep 1; done; [ -d '${marks}' ] && echo over > '${mark}.ended'`;
  return { name: "Bash", input: { command, description: `The stand-in model's command ${String(n)}` } };
}

/** What a tool result says, as text. */
const textOf = (result: Record<string, unknown>): string => (typeof result.content === "string" ? result.content : JSON.stringify(result.content ?? null));

/**
 * Starts a build (`buildApart`), kills the process of its daemon alone once
 * the session's first command runs, and looks for `lookMs` at most at what
 * the session does then: it stops before that once the session's process and
 * each command it started have ended, or once `enough` says so. The stand-in
 * model asks for `laterCalls` commands after the first, whatever became of
 * each, and then ends the turn. The first command ends `commandSeconds` after
 * the kill, and each later one that leaves marks takes `laterSeconds`
 * (`commandOf`). Last it ends everything the run had started. It gives what
 * the session did, the lines that say it and the id of the session's process.
 * It throws where the run does not come to the kill, or cannot end all it
 * started, and for nothing the session does.
 */
export async function leftAfterKill({ found, signature, commandSeconds, laterSeconds, laterCalls, lookMs, enough = () => false }: { found: Found; signature?: string; commandSeconds: number; laterSeconds: number; laterCalls: number; lookMs: number; enough?: (left: Left) => boolean }): Promise<{ left: Left; lines: string[]; pid: number }> {
  /** Each time the session asked the model for its next step, with the results it told it. */
  const asks: { at: number; results: Record<string, unknown>[] }[] = [];
  let worktree = "";
  const model = await startModelStandIn(
    () => "",
    undefined,
    undefined,
    undefined,
    (body) => {
      // A request that holds no command tool is none of the session's own steps, such as one for a title.
      if (!Array.isArray(body.tools) || !body.tools.some((tool: { name?: unknown }) => tool.name === "Bash")) return null;
      const results = toolResults(body);
      asks.push({ at: Date.now(), results });
      const n = results.length + 1;
      return n > 1 + laterCalls ? "No more work." : commandOf(n, worktree, n === 1 ? commandSeconds : laterSeconds);
    },
  );
  cleanups.push(() => model.close());
  /** The shell of the command `n` by its id, once the command wrote it whole. */
  const shellOf = (n: number): number | null => {
    const mark = join(worktree, MARKS, `${String(n)}.started`);
    const id = existsSync(mark) ? /^(\d+)\n$/u.exec(readFileSync(mark, "utf8"))?.[1] : undefined;
    return id === undefined ? null : Number(id);
  };
  const { first, pid, repository, temporary } = await buildApart({
    found,
    url: model.url,
    script: "role:run:left",
    signature,
    made: (of) => void (worktree = of),
    reached: () => shellOf(1) !== null,
    heard: () => asks.at(-1)?.results.map(textOf),
  });
  const kept = repository.base;

  const over = new Promise((resolve) => first.once("exit", resolve));
  const killedAt = Date.now();
  process.kill(first.pid!, "SIGKILL");
  await over;
  writeFileSync(join(worktree, MARKS, KILLED), "");

  let stoodMs: number | null = null;
  const ends = new Map<number, { endedMs: number | null; goneMs: number | null }>();
  /** The commands that left a mark as they started. */
  const marked = (): number[] => readdirSync(join(worktree, MARKS)).filter((name) => name.endsWith(".started")).map((name) => Number.parseInt(name, 10));
  const seen = (): Left => {
    const now = Date.now() - killedAt;
    if (stoodMs === null && !runs(pid)) stoodMs = now;
    const commands = marked();
    for (const n of commands) {
      const shell = shellOf(n);
      // A command leaves its last mark before its shell has ended, so the shell's end is the command's, and the mark says which end it was.
      if (ends.has(n) || shell === null || runs(shell)) continue;
      ends.set(n, existsSync(join(worktree, MARKS, `${String(n)}.ended`)) ? { endedMs: now, goneMs: null } : { endedMs: null, goneMs: now });
    }
    const since = asks.filter(({ at }) => at >= killedAt);
    // A command of one word leaves no mark: it ran where the result the session told the model next holds what it printed.
    const told = (since.at(-1)?.results ?? []).map((result, index) => ({ n: index + 1, error: result.is_error === true, text: textOf(result) })).filter(({ n }) => n > 1);
    const word = told.filter(({ n, error, text }) => n % 2 === 0 && !error && text.includes(RAN)).map(({ n }) => asks.find(({ results }) => results.length >= n)!.at - killedAt);
    const started = commands.filter((n) => n > 1).map((n) => Math.round(statSync(join(worktree, MARKS, `${String(n)}.started`)).mtimeMs) - killedAt);
    const not = told.filter(({ n, text }) => (n % 2 === 0 ? !text.includes(RAN) : !commands.includes(n)));
    return {
      stoodMs,
      ...(ends.get(1) ?? { endedMs: null, goneMs: null }),
      startedMs: [...word, ...started].sort((a, b) => a - b),
      askedMs: since.map(({ at }) => at - killedAt),
      workOverMs: ((ask) => (ask === undefined ? null : ask.at - killedAt))(since.find(({ results }) => results.length > laterCalls)),
      refused: not.length,
      refusal: not[0] === undefined ? null : not[0].text.replaceAll(kept, "<the run's folder>").slice(0, 300),
      lookedMs: now,
      stillRan: 0,
      keptInside: readdirSync(temporary).length > 0,
    };
  };
  let left = seen();
  await within(
    () => {
      left = seen();
      const quiet = left.stoodMs !== null && marked().every((n) => ends.has(n));
      return quiet || enough(left) ? true : undefined;
    },
    { ms: lookMs, poll: LOOK_POLL_MS },
  );
  const read = await readWithArguments(WITHIN_MS);
  if ("processes" in read) left = { ...left, stillRan: runProcesses(read.processes, { folder: kept }).length };
  await endsAll(kept);
  return { left, lines: saysLeft(left), pid };
}
