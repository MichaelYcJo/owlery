// layer: process
// The processes a run of the chain command's `gate` left once its command
// had ended (S9 of #602): the record a pass commits names them above its run
// block, and the inspection's prompt then names the inspector's paragraph
// that reads them; the refusal of a run that failed, and of a pass whose
// record was refused, names them; and a gate run again for the load names
// the earlier run's below that run's sentence; and the processes earlier
// runs left, which the line the command says before its second run asks
// for its turn, the sentence above a run again's block and the refusal
// where both runs failed name (#603), and which leave out what a run that
// still runs detached (#1760). Owlery ends each that is shown to come from
// its run, at the end of a run its time limit stopped too and before a second
// run for what earlier runs left (#1761). A signal that ends the command has
// what the run left ended and said before the command ends, whether it comes
// while the check's command runs, while the daemon's answer is awaited, while
// they are being ended or while their record is committed (#1773); it is
// driven through the context's target, which stands in for the process. Each
// command leaves a real process,
// and a case starts a real spinning process with parent 1
// (`left-processes.ts`), which the command reads with the machine's `ps`.
// Each case calls the subcommands in a temporary repository, in the case's
// own process, but the one of a sandbox, which runs the command's own entry
// in it (#402), and no case starts an agent. The child a program
// leaves in a group of its own stands in `chain-command-stages.test.ts`.
import { execFile } from "node:child_process";
import { createServer } from "node:net";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { build } from "esbuild";
import { afterEach, describe, expect, it } from "vitest";
import { signalEnds } from "../src/daemon/chain-command-signals";
import { NOTES_ABOVE_LINE, NOTE_RULE_LEAD } from "../src/daemon/chain/prompts";
import { earlierRunSays, gateAgainSays, twiceFailedWhy } from "../src/daemon/chain/says";
import { BROAD_GATE } from "../src/shared/protocol-chain";
import { alive } from "./built-app";
import { earlierLeftWords } from "../src/daemon/gate-leftovers";
import { GATE_LIMIT_SAYS } from "../src/daemon/gate-outcome";
import { FAILED_IN_WORKTREE, RAN_IN_WORKTREE } from "../src/daemon/gate-where";
import { MachineTurns } from "../src/daemon/machine-turns";
import { TURN_SOCKET, TurnServer, turnGiver } from "../src/daemon/turn-socket";
import { clean, givenRound } from "./chain-roles";
import { head } from "./chain-work-item";
import { bundleCopy, commandOn } from "./chain-command-run";
import { DIRECTORY, cleanups, read } from "./chain-command-cases";
import { commandLine, endChild, leavingCommand, leftIn } from "./left-child";
import { LEAVES_DEAF, LEFT_AGES, escaped, leaves, leftNamed, leftPid, parentOf, spinsEnded, spinsLeft, spunNamed } from "./left-processes";
import { ownPath } from "./own-repository";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const GATE_PATH = `${DIRECTORY}/trail/gate.md`;

/** A folder outside every repository, by its real path, which a command writes into and whose removal ends the processes it left. */
function outside(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-command-case-")));
  cleanups.push(() => rmSync(made, { recursive: true, force: true }));
  return made;
}

/** The folder of `out` each run's folder is made in, so only the processes a case leaves count among the leftovers of earlier runs. */
const runsOf = (out: string): string => join(out, "runs");

/** Runs the chain through the command to its gate, the routing and a round 1 with no finding, in a repository whose broad gate is `gate`, given `OUT` the folder `out`, whose folder `runs` holds each run's folder where `parent` names no other, with the time limit and the signals of `more`. */
async function toGate(gate: string, out: string, parent = runsOf(out), more: Pick<NonNullable<Parameters<typeof commandOn>[1]>, "gateLimitMs" | "signals"> = {}): Promise<Awaited<ReturnType<typeof commandOn>>> {
  mkdirSync(runsOf(out), { recursive: true });
  const on = await commandOn(cleanups, { gate, env: { OUT: out }, gateFolderParent: parent, ...more });
  await on.said(["start"]);
  const round = await on.said(["owed"]);
  await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
  return on;
}

/** Answers the command's turns as a daemon that reads the machine over its load, 9 on 4 cores, so a run that fails runs once more, alone. */
async function overLoad(on: Awaited<ReturnType<typeof commandOn>>): Promise<void> {
  const turns = new MachineTurns({ limit: 1, load: () => 9 });
  const server = await TurnServer.listen(join(on.runDir, TURN_SOCKET), turnGiver(turns, { cores: 4 }));
  cleanups.push(() => server.close());
}

/** The pattern of a failure whose command exited with code 3 and left the process `item` names. */
const exited3 = (item: string, where = ""): string => `${escaped(`the command exited with code 3${where}, and once its command had ended it left 1 process running: `)}${item}`;

describe("the processes a run of the chain command's `gate` left", () => {
  it("are named in the record a pass commits, above the paragraph of where the check ran and its run block, and the inspection's prompt then names the inspector's paragraph on the text above a run block (S9, S10)", async () => {
    const out = outside();
    const on = await toGate(leaves("passed"), out);
    const before = head(on.repo);
    expect(await on.said(["gate"])).toEqual({ recorded: "gate", round: 1, check: "broad gate", commit: before });
    expect(git(on.repo, "show", `HEAD:${GATE_PATH}`)).toMatch(new RegExp(`\\n\\nOnce its command had ended, the run below left 1 process running: ${leftNamed(out, "passed")}\\.\\n\\n${RAN_IN_WORKTREE}\\n\\n\`\`\`aicd\\nrun: ${before} against `, "u"));
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection" });
    expect(read(inspection.prompt).split("\n")).toContain(`- ${NOTES_ABOVE_LINE} ${NOTE_RULE_LEAD}`);
  });

  it("are not ended, and the record says that they were not read and why, where the command runs in a sandbox that lets no program with another user's rights start, as `/bin/ps`, though it forbids nothing else (S1 of #402)", async () => {
    const out = outside();
    const on = await toGate(leaves("kept"), out);
    // The command finds the role bundle beside its script, as in the build.
    const script = join(dirname(bundleCopy(cleanups)), "chain.js");
    await build({ entryPoints: [ownPath("apps/desktop/src/daemon/chain-main.ts", __filename)], outfile: script, bundle: true, platform: "node", format: "cjs", logLevel: "error", define: { OWLERY_VERSION: '"0.0.0"' }, external: ["node-pty"] });
    const env = { PATH: process.env.PATH, HOME: on.folder, ELECTRON_RUN_AS_NODE: "1", NODE_PATH: join(__dirname, "..", "node_modules"), OWLERY_RUN_DIR: on.runDir, OWLERY_BASE: "main", OUT: out };
    const before = head(on.repo);
    const end = await new Promise<{ failed: Error | null; said: string }>((resolve) => {
      execFile("/usr/bin/sandbox-exec", ["-p", "(version 1)(allow default)", process.execPath, script, "gate"], { cwd: on.repo, env }, (failed, said, errors) => resolve({ failed, said: `${said}${errors}` }));
    });
    expect([end.failed, end.said]).toEqual([null, expect.stringContaining(`"recorded":"gate","round":1,"check":"broad gate","commit":"${before}"`)]);
    expect(git(on.repo, "show", `HEAD:${GATE_PATH}`)).toContain(`\n\nOnce its command had ended, the processes the run below left were not read: \`/bin/ps\` did not start, since macOS refuses it, as it does inside a sandbox: spawn EPERM.\n\n${RAN_IN_WORKTREE}\n\n\`\`\`aicd\nrun: ${before} against `);
    expect(alive(Number(leftPid(out, "kept")))).toBe(true);
  });

  it("are named in the refusal of a run that failed, after its failure and before what the command printed, and nothing is committed (S9)", async () => {
    const out = outside();
    const on = await toGate(`${leaves("failed")}; echo the suite is red; exit 3`, out);
    const before = head(on.repo);
    const end = await on.run(["gate"]);
    expect([end.code, end.out]).toEqual([1, ""]);
    expect(end.err).toMatch(new RegExp(`^The broad gate failed: ${exited3(leftNamed(out, "failed"), FAILED_IN_WORKTREE)}\\.\\nthe suite is red\\n$`, "u"));
    expect(head(on.repo)).toBe(before);
    expect(existsSync(join(on.repo, GATE_PATH))).toBe(false);
  });

  it("are named in the refusal of a pass whose record the reader refused, after the reader's sentence, since no paragraph was committed (S9)", async () => {
    const out = outside();
    const on = await toGate(`${leaves("refused")}; echo '\`\`\`aicd' > "$OWLERY_GATE_NOTES"`, out);
    const before = head(on.repo);
    const end = await on.run(["gate"]);
    expect([end.code, end.out]).toEqual([1, ""]);
    const reader = "the notes the broad gate's command left hold a line Owlery cannot read, line 1: the block opened here has no closing line above the next block or the end of the file: end it with a line of three backticks";
    expect(end.err).toMatch(new RegExp(`^The broad gate failed: ${escaped(`${reader}, and once its command had ended it left 1 process running: `)}${leftNamed(out, "refused")}\\.\\n$`, "u"));
    expect(head(on.repo)).toBe(before);
  });

  it("are named for each run of a gate run again for the load: the earlier run's below its sentence and the run below's above the run block, each naming only its own, and where both runs fail, the refusal names each run's in its failure (S7, S9)", async () => {
    const outPassed = outside();
    // The first run leaves `first` and fails, and the second leaves `second` and passes.
    const again = await toGate(`if [ -e "$OUT/first.pid" ]; then ${leaves("second")}; exit 0; fi; ${leaves("first")}; exit 3`, outPassed);
    await overLoad(again);
    const end = await again.run(["gate"]);
    expect(end.code, end.err).toBe(0);
    const record = git(again.repo, "show", `HEAD:${GATE_PATH}`);
    const commit = /run: ([0-9a-f]+) against/u.exec(record)?.[1] ?? "";
    const none = earlierLeftWords({ left: [] });
    const earlier = escaped(earlierRunSays({ commit, ended: "exit code 3", load: 9, cores: 4, beside: 0, left: none }));
    expect(record).toMatch(new RegExp(`\\n\\n${earlier}\\n\\nOnce its command had ended, the earlier run left 1 process running: ${leftNamed(outPassed, "first")}\\.\\n\\nOnce its command had ended, the run below left 1 process running: ${leftNamed(outPassed, "second")}\\.\\n\\n${RAN_IN_WORKTREE}\\n\\n\`\`\`aicd\\nrun: `, "u"));

    const outFailed = outside();
    const twice = await toGate(`if [ -e "$OUT/first.pid" ]; then ${leaves("second")}; exit 3; fi; ${leaves("first")}; exit 3`, outFailed);
    await overLoad(twice);
    const before = head(twice.repo);
    const refused = await twice.run(["gate"]);
    expect(refused.code).toBe(1);
    const why = escaped(twiceFailedWhy("FIRST", "SECOND", none)).replace("FIRST", () => exited3(leftNamed(outFailed, "first"))).replace("SECOND", () => exited3(leftNamed(outFailed, "second")));
    expect(refused.err).toMatch(new RegExp(`^The broad gate failed: ${why}, both${FAILED_IN_WORKTREE}\\.\\n`, "u"));
    expect(head(twice.repo)).toBe(before);
  });

  it("are named, where earlier runs left them, in the line said before the second run asks for its turn, in the sentence above the run block of a run again that passed and in the refusal where both runs failed, each with how many, the cores and their ids, as the daemon's chain names them (A4, Scope item 3)", async () => {
    const outPassed = outside();
    const passing = await toGate(`if [ -e "$OUT/first" ]; then exit 0; fi; touch "$OUT/first"; exit 3`, outPassed);
    const spun = await spinsLeft(cleanups, outPassed, runsOf(outPassed));
    await overLoad(passing);
    const end = await passing.run(["gate"]);
    expect(end.code, end.err).toBe(0);
    const record = git(passing.repo, "show", `HEAD:${GATE_PATH}`);
    const commit = /run: ([0-9a-f]+) against/u.exec(record)?.[1] ?? "";
    const earlier = escaped(earlierRunSays({ commit, ended: "exit code 3", load: 9, cores: 4, beside: 0, left: "LEFT" })).replace("LEFT", () => spunNamed(spun));
    expect(record).toMatch(new RegExp(`\\n\\n${earlier}\\n\\n${RAN_IN_WORKTREE}\\n\\n\`\`\`aicd\\nrun: `, "u"));
    /** The pattern of the line of the run again, which names the process `pid`. */
    const againSaid = (pid: number): RegExp => new RegExp(`^${escaped(gateAgainSays(BROAD_GATE, "LEFT")).replace("LEFT", () => spunNamed(pid))}$`, "u");
    expect(passing.told.filter((line) => againSaid(spun).test(line))).toHaveLength(1);

    const outFailed = outside();
    const failing = await toGate("echo the suite is red; exit 3", outFailed);
    const left = await spinsLeft(cleanups, outFailed, runsOf(outFailed));
    await overLoad(failing);
    const before = head(failing.repo);
    const refused = await failing.run(["gate"]);
    expect(refused.code).toBe(1);
    const why = escaped(twiceFailedWhy("the command exited with code 3", "the command exited with code 3", "LEFT")).replace("LEFT", () => spunNamed(left));
    expect(refused.err).toMatch(new RegExp(`^The broad gate failed: ${why}, both${FAILED_IN_WORKTREE}\\.\\nthe suite is red\\n$`, "u"));
    expect(failing.told.filter((line) => againSaid(left).test(line))).toHaveLength(1);
    expect(head(failing.repo)).toBe(before);
  });

  it("of earlier runs are ended before the second run asks for its turn where their run has ended and their environment shows it, and the line said then, the sentence above the run block and the refusal where both runs failed name each as ended (S9 of #1761)", async () => {
    const outPassed = outside();
    const passing = await toGate(`if [ -e "$OUT/first" ]; then exit 0; fi; touch "$OUT/first"; exit 3`, outPassed);
    const spun = await spinsEnded(cleanups, outPassed, runsOf(outPassed));
    await overLoad(passing);
    /** The pattern of the words that name the one process as ended. */
    const words = (pid: number): string => `${spunNamed(pid)}, which Owlery ended`;
    const againSaid = (pid: number): RegExp => new RegExp(`^${escaped(gateAgainSays(BROAD_GATE, "LEFT")).replace("LEFT", () => words(pid))}$`, "u");
    const end = await passing.run(["gate"]);
    expect(end.code, end.err).toBe(0);
    expect(alive(spun)).toBe(false);
    expect(passing.told.filter((line) => againSaid(spun).test(line))).toHaveLength(1);
    const record = git(passing.repo, "show", `HEAD:${GATE_PATH}`);
    const commit = /run: ([0-9a-f]+) against/u.exec(record)?.[1] ?? "";
    const earlier = escaped(earlierRunSays({ commit, ended: "exit code 3", load: 9, cores: 4, beside: 0, left: "LEFT" })).replace("LEFT", () => words(spun));
    expect(record).toMatch(new RegExp(`\\n\\n${earlier}\\n\\n${RAN_IN_WORKTREE}\\n\\n\`\`\`aicd\\nrun: `, "u"));

    const outFailed = outside();
    const failing = await toGate("echo the suite is red; exit 3", outFailed);
    const left = await spinsEnded(cleanups, outFailed, runsOf(outFailed));
    await overLoad(failing);
    const refused = await failing.run(["gate"]);
    expect(refused.code).toBe(1);
    const why = escaped(twiceFailedWhy("the command exited with code 3", "the command exited with code 3", "LEFT")).replace("LEFT", () => words(left));
    expect(refused.err).toMatch(new RegExp(`^The broad gate failed: ${why}, both${FAILED_IN_WORKTREE}\\.\\nthe suite is red\\n$`, "u"));
    expect(failing.told.filter((line) => againSaid(left).test(line))).toHaveLength(1);
    expect(alive(left)).toBe(false);
  });

  it("are ended with `SIGKILL` where they take `SIGTERM` and go on, at the end of a run its time limit stopped, and the refusal says so (S4, S6 of #1761)", async () => {
    const out = outside();
    const on = await toGate(`${LEAVES_DEAF}; while [ -d "$OUT" ]; do sleep 0.05; done`, out, runsOf(out), { gateLimitMs: 3_000 });
    const end = await on.run(["gate"]);
    expect(end.code).toBe(1);
    const pid = leftPid(out, "deaf");
    expect(end.err).toMatch(new RegExp(`^${escaped(`The broad gate failed: ${GATE_LIMIT_SAYS}${FAILED_IN_WORKTREE}, and once its command had ended it left 1 process running: `)}\`/usr/bin/perl [^\`]*\` \\(pid ${pid}, running for ${LEFT_AGES}, ended by Owlery with SIGKILL\\)\\.\\n`, "u"));
    await until(() => (alive(Number(pid)) ? undefined : true), "the end of the process that goes on at `SIGTERM`");
  });

  /** The signals of a command a case sends one to with no real one: `raisedAt` gives the lines on processes a run left that the command had said on its error output when the signal was raised, or null while none was. */
  function driven(): { signals: ReturnType<typeof signalEnds>; send: () => void; saidOf: (told: readonly string[]) => void; raisedAt: () => readonly string[] | null } {
    const listeners = new Map<string, () => void>();
    let raised: readonly string[] | null = null;
    let told: readonly string[] = [];
    return {
      signals: signalEnds({ on: (each, listener) => void listeners.set(each, listener), off: (each) => void listeners.delete(each), raise: () => void (raised = told.filter((line) => / left(?: |: )/u.test(line))) }, () => undefined),
      send: () => listeners.get("SIGTERM")?.(),
      saidOf: (lines) => void (told = lines),
      raisedAt: () => raised,
    };
  }

  /** Runs the chain to its gate as `toGate` does, with the signals of `driven`. */
  async function toSignalledGate(gate: string, out: string): Promise<{ on: Awaited<ReturnType<typeof commandOn>>; send: () => void; raised: () => Promise<readonly string[]> }> {
    const command = driven();
    const on = await toGate(gate, out, runsOf(out), { signals: command.signals });
    command.saidOf(on.told);
    return { on, send: command.send, raised: () => until(() => command.raisedAt() ?? undefined, "the signal raised again", { read: () => on.told }) };
  }

  /** The refusal of a run that a signal ended. */
  const SIGNALLED = { code: 1, out: "", err: "The broad gate failed: the chain command got SIGTERM, which ended the command.\n" };
  /** The pattern of the process `LEAVES_DEAF` left in `out`, ended with `SIGKILL`. */
  const deafKilled = (out: string): string => `\`/usr/bin/perl [^\`]*\` \\(pid ${leftPid(out, "deaf")}, running for ${LEFT_AGES}, ended by Owlery with SIGKILL\\)`;
  /** Matches one line that holds each of the patterns between its lead and its end, in whatever order the machine's reading gives them. */
  const holds = (lead: string, ...patterns: string[]): RegExp => new RegExp(`^${escaped(lead)}${patterns.map((pattern) => `(?=.*${pattern})`).join("")}.*\\.$`, "u");

  it("are ended at a signal that ends the command while the check's command runs, by the rule of a run's own end, and each is said with what became of it before the signal is raised, one that nothing shows to come from the run left running with why (S4 of #1773)", async () => {
    const out = outside();
    const { on, send, raised } = await toSignalledGate(`${LEAVES_DEAF}; ${leavingCommand(out)}; while [ -d "$OUT" ]; do sleep 0.05; done`, out);
    const before = head(on.repo);
    const ran = on.run(["gate"]);
    const { child } = await until(() => (existsSync(join(out, "left.json")) && read(join(out, "left.json")).endsWith("}") ? leftIn(out) : undefined), "the child the check's command detached");
    cleanups.push(() => endChild(child));
    send();
    expect(await raised()).toEqual([
      expect.stringMatching(new RegExp(`^Owlery sends SIGTERM to 1 process the run left: \`/usr/bin/perl [^\`]*\` \\(pid ${leftPid(out, "deaf")}, running for ${LEFT_AGES}\\)\\.$`, "u")),
      expect.stringMatching(holds("Once its command had ended, the run left 2 processes running: ", deafKilled(out), `\`/bin/sh [^\`]*\` \\(pid ${String(child)}, running for ${LEFT_AGES}, not ended: nothing shows that the run started it\\)`)),
    ]);
    expect([alive(Number(leftPid(out, "deaf"))), alive(child)]).toEqual([false, true]);
    expect(await ran).toEqual(SIGNALLED);
    expect(head(on.repo)).toBe(before);
  });

  it("are ended to the end where a signal ends the command while its own end ends them: no second ending starts, those already sent `SIGTERM` are said at once and what became of each before the signal is raised, and what earlier runs left is neither ended nor said, since no second run follows (S7, S7c of #1773)", async () => {
    const out = outside();
    const { on, send, raised } = await toSignalledGate(`${leaves("gone")}; ${LEAVES_DEAF}; exit 3`, out);
    const earlier = await spinsEnded(cleanups, out, runsOf(out));
    await overLoad(on);
    const ran = on.run(["gate"]);
    // The process tells that `SIGTERM` reached it, so the command waits for its end, and `SIGKILL` is still to come.
    await until(() => (existsSync(join(out, "deaf.told")) && !alive(Number(leftPid(out, "gone"))) ? true : undefined), "the `SIGTERM` of the processes the run left");
    const quiet = on.told.length;
    send();
    const sending = holds("Owlery sends SIGTERM to 2 processes the run left: ", `\\(pid ${leftPid(out, "gone")}, `, `\\(pid ${leftPid(out, "deaf")}, `);
    expect(on.told.slice(quiet)).toEqual([expect.stringMatching(sending)]);
    expect(await ran).toEqual(SIGNALLED);
    expect(await raised()).toEqual([expect.stringMatching(sending), expect.stringMatching(holds("Once its command had ended, the run left 2 processes running: ", leftNamed(out, "gone"), deafKilled(out)))]);
    expect([alive(Number(leftPid(out, "deaf"))), alive(earlier)]).toEqual([false, true]);
  });

  it("of earlier runs that Owlery was ending are ended to the end and said too where a signal ends the command meanwhile, before the signal is raised, and no second run starts (S10 of #1761, S7 of #1773)", async () => {
    const out = outside();
    const { on, send, raised } = await toSignalledGate('echo run >> "$OUT/runs.txt"; exit 3', out);
    const gone = await spinsEnded(cleanups, out, runsOf(out));
    const deaf = await spinsEnded(cleanups, out, runsOf(out), true);
    await overLoad(on);
    const ran = on.run(["gate"]);
    await until(() => (alive(gone) ? undefined : true), "the end of the process an earlier run left");
    send();
    expect(await ran).toEqual(SIGNALLED);
    const both = `pids (?:${String(gone)} and ${String(deaf)}|${String(deaf)} and ${String(gone)})`;
    expect(await raised()).toEqual([
      expect.stringMatching(holds("Owlery sends SIGTERM to 2 processes earlier runs left: ", `\\(pid ${String(gone)}, `, `\\(pid ${String(deaf)}, `)),
      expect.stringMatching(new RegExp(`^2 processes left by earlier runs were running, using [0-9]+\\.[0-9] cores \\(${both}\\), of which Owlery ended 2 \\(${both}\\)\\.$`, "u")),
    ]);
    expect(alive(deaf)).toBe(false);
    expect(read(join(out, "runs.txt"))).toBe("run\n");
  });

  it("are said where a signal ends the command while git commits the record of the run that passed, before the signal is raised (S7b of #1773)", async () => {
    const out = outside();
    const { on, send, raised } = await toSignalledGate(leaves("gone"), out);
    // The hook holds the commit until the case lets it go.
    standIn(resolve(on.repo, git(on.repo, "rev-parse", "--git-path", "hooks/pre-commit").trim()), `touch '${out}/held'\nwhile [ -d '${out}' ] && [ ! -e '${out}/go' ]; do sleep 0.05; done`);
    const before = head(on.repo);
    const ran = on.run(["gate"]);
    await until(() => (existsSync(join(out, "held")) ? true : undefined), "the commit the hook holds");
    send();
    expect(await raised()).toEqual([expect.stringMatching(new RegExp(`^Once its command had ended, the run left 1 process running: ${leftNamed(out, "gone")}\\.$`, "u"))]);
    expect(head(on.repo)).toBe(before);
    writeFileSync(join(out, "go"), "");
    await ran;
  });

  it("are ended and said at a signal while the daemon holds the turn's connection open and answers nothing at the turn's end, and the run, which passed, is not recorded (S8 of #1773)", async () => {
    const out = outside();
    const { on, send, raised } = await toSignalledGate(LEAVES_DEAF, out);
    const before = head(on.repo);
    let ended = false;
    // It says that no route is stored and gives the turn at once, and answers the run's end with nothing.
    const silent = createServer((socket) => {
      socket.setEncoding("utf8").on("data", (text: string) => {
        if (text.includes('"is":"route"')) socket.end(`${JSON.stringify({ is: "route", stands: null })}\n`);
        if (text.includes('"is":"ask"')) socket.write(`${JSON.stringify({ is: "turn", load: null })}\n`);
        if (text.includes('"is":"ended"')) ended = true;
      });
      closes.push(() => socket.destroy());
    });
    const closes: (() => void)[] = [];
    await new Promise<void>((listening) => void silent.listen(join(on.runDir, TURN_SOCKET), listening));
    const close = (): void => {
      for (const each of closes.splice(0)) each();
      silent.close();
    };
    cleanups.push(close);
    const ran = on.run(["gate"]);
    await until(() => (ended ? true : undefined), "the end of the turn the command tells");
    send();
    expect((await raised())[1]).toMatch(holds("Once its command had ended, the run left 1 process running: ", deafKilled(out)));
    expect(readdirSync(runsOf(out))).toEqual([]);
    close();
    expect(await ran).toEqual(SIGNALLED);
    expect(head(on.repo)).toBe(before);
  });

  it("are named before the second run asks for its turn, so the pane reads what became of each where that run is refused before its command starts (S4 of #1761)", async () => {
    const out = outside();
    const on = await toGate(`${leaves("first")}; echo left > left-by-the-suite.txt; exit 3`, out);
    await overLoad(on);
    const before = head(on.repo);
    const end = await on.run(["gate"]);
    expect(end.code).toBe(1);
    expect(end.err).toMatch(/^The broad gate did not run: .*left-by-the-suite\.txt/u);
    expect(on.told).toEqual([gateAgainSays(BROAD_GATE, earlierLeftWords({ left: [] })), expect.stringMatching(new RegExp(`^Once its command had ended, the earlier run left 1 process running: ${leftNamed(out, "first")}\\.$`, "u"))]);
    expect(head(on.repo)).toBe(before);
  });

  it("leave out a process that a `gate` which still runs detached, whose parent is process 1 and whose arguments name a path in that run's folder, and name it once that run has ended (S1, S2 of #1760)", async () => {
    // The run beside leaves a child in a group of its own and goes on until the case lets it go.
    const beside = outside();
    const parent = runsOf(beside);
    const going = await toGate(`${leavingCommand(beside)}; while [ -d "$OUT" ] && [ ! -e "$OUT/go" ]; do sleep 0.05; done`, beside);
    const ran = going.run(["gate"]);
    const { child, tmp } = await until(() => (existsSync(join(beside, "left.json")) && read(join(beside, "left.json")).endsWith("}") ? leftIn(beside) : undefined), "the child the run beside detached");
    cleanups.push(() => endChild(child));
    await until(() => (parentOf(child) === 1 ? true : undefined), "the parent of the detached child to be process 1", { read: () => parentOf(child) });
    expect([commandLine(child), dirname(dirname(tmp))]).toEqual([`/bin/sh ${join(tmp, "left.sh")} ${beside}`, parent]);

    /** The line of the run again that a `gate` which fails under load says, its runs' folders made beside the other run's. */
    const againSays = async (): Promise<string | undefined> => {
      const out = outside();
      const failing = await toGate("exit 3", out, parent);
      await overLoad(failing);
      expect((await failing.run(["gate"])).code).toBe(1);
      return failing.told.find((line) => line.startsWith(gateAgainSays(BROAD_GATE, "LEFT").split("LEFT")[0] ?? ""));
    };
    expect(await againSays()).toBe(gateAgainSays(BROAD_GATE, earlierLeftWords({ left: [] })));
    writeFileSync(join(beside, "go"), "");
    expect((await ran).code).toBe(0);
    expect(await againSays()).toMatch(new RegExp(`^${escaped(gateAgainSays(BROAD_GATE, "LEFT")).replace("LEFT", () => `[1-9][0-9]* process.* left by earlier runs .*pids? .*${String(child)}.*`)}$`, "u"));
  });
});
