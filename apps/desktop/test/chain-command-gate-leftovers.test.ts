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
// run for what earlier runs left, and ends no more once a signal ends the
// command (#1761). Each command leaves a real process,
// and a case starts a real spinning process with parent 1
// (`left-processes.ts`), which the command reads with the machine's `ps`.
// Each case calls the subcommands in a temporary repository, in the case's
// own process, and no case starts an agent. The child a program
// leaves in a group of its own stands in `chain-command-stages.test.ts`.
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { signalEnds } from "../src/daemon/chain-command-signals";
import { NOTES_ABOVE_LINE, NOTE_RULE_LEAD } from "../src/daemon/chain/prompts";
import { earlierRunSays, gateAgainSays, twiceFailedWhy } from "../src/daemon/chain/says";
import { BROAD_GATE } from "../src/shared/protocol-chain";
import { alive } from "./built-app";
import { earlierLeftWords } from "../src/daemon/gate-leftovers";
import { GATE_LIMIT_SAYS } from "../src/daemon/gate-outcome";
import { MachineTurns } from "../src/daemon/machine-turns";
import { TURN_SOCKET, TurnServer, turnGiver } from "../src/daemon/turn-socket";
import { clean, givenRound } from "./chain-roles";
import { head } from "./chain-work-item";
import { commandOn } from "./chain-command-run";
import { DIRECTORY, cleanups, read } from "./chain-command-cases";
import { commandLine, endChild, leavingCommand, leftIn } from "./left-child";
import { LEAVES_DEAF, LEFT_AGES, STILL_RAN, escaped, leaves, leftNamed, leftPid, oneOfTwoEnded, parentOf, spinsEnded, spinsLeft, spunNamed } from "./left-processes";
import { git } from "./repositories";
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
const exited3 = (item: string): string => `${escaped("the command exited with code 3, and once its command had ended it left 1 process running: ")}${item}`;

describe("the processes a run of the chain command's `gate` left", () => {
  it("are named in the record a pass commits, directly above its run block, and the inspection's prompt then names the inspector's paragraph on the text above a run block (S9, S10)", async () => {
    const out = outside();
    const on = await toGate(leaves("passed"), out);
    const before = head(on.repo);
    expect(await on.said(["gate"])).toEqual({ recorded: "gate", round: 1, check: "broad gate", commit: before });
    expect(git(on.repo, "show", `HEAD:${GATE_PATH}`)).toMatch(new RegExp(`\\n\\nOnce its command had ended, the run below left 1 process running: ${leftNamed(out, "passed")}\\.\\n\\n\`\`\`aicd\\nrun: ${before} against `, "u"));
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection" });
    expect(read(inspection.prompt).split("\n")).toContain(`- ${NOTES_ABOVE_LINE} ${NOTE_RULE_LEAD}`);
  });

  it("are named in the refusal of a run that failed, after its failure and before what the command printed, and nothing is committed (S9)", async () => {
    const out = outside();
    const on = await toGate(`${leaves("failed")}; echo the suite is red; exit 3`, out);
    const before = head(on.repo);
    const end = await on.run(["gate"]);
    expect([end.code, end.out]).toEqual([1, ""]);
    expect(end.err).toMatch(new RegExp(`^The broad gate failed: ${exited3(leftNamed(out, "failed"))}\\.\\nthe suite is red\\n$`, "u"));
    expect(head(on.repo)).toBe(before);
    expect(existsSync(join(on.repo, GATE_PATH))).toBe(false);
  });

  it("are named in the refusal of a pass whose record the reader refused, after the reader's sentence, since no paragraph was committed (S9)", async () => {
    const out = outside();
    const on = await toGate(`${leaves("refused")}; echo '<!-- hidden -->' > "$OWLERY_GATE_NOTES"`, out);
    const before = head(on.repo);
    const end = await on.run(["gate"]);
    expect([end.code, end.out]).toEqual([1, ""]);
    const reader = "the notes the broad gate's command left hold a line Owlery cannot read, line 1: the line begins with `<!--`, and a record carries no HTML comment: the check reads one as text, so delete the comment";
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
    expect(record).toMatch(new RegExp(`\\n\\n${earlier}\\n\\nOnce its command had ended, the earlier run left 1 process running: ${leftNamed(outPassed, "first")}\\.\\n\\nOnce its command had ended, the run below left 1 process running: ${leftNamed(outPassed, "second")}\\.\\n\\n\`\`\`aicd\\nrun: `, "u"));

    const outFailed = outside();
    const twice = await toGate(`if [ -e "$OUT/first.pid" ]; then ${leaves("second")}; exit 3; fi; ${leaves("first")}; exit 3`, outFailed);
    await overLoad(twice);
    const before = head(twice.repo);
    const refused = await twice.run(["gate"]);
    expect(refused.code).toBe(1);
    const why = escaped(twiceFailedWhy("FIRST", "SECOND", none)).replace("FIRST", () => exited3(leftNamed(outFailed, "first"))).replace("SECOND", () => exited3(leftNamed(outFailed, "second")));
    expect(refused.err).toMatch(new RegExp(`^The broad gate failed: ${why}\\.\\n`, "u"));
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
    expect(record).toMatch(new RegExp(`\\n\\n${earlier}\\n\\n\`\`\`aicd\\nrun: `, "u"));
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
    expect(refused.err).toMatch(new RegExp(`^The broad gate failed: ${why}\\.\\nthe suite is red\\n$`, "u"));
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
    expect(record).toMatch(new RegExp(`\\n\\n${earlier}\\n\\n\`\`\`aicd\\nrun: `, "u"));

    const outFailed = outside();
    const failing = await toGate("echo the suite is red; exit 3", outFailed);
    const left = await spinsEnded(cleanups, outFailed, runsOf(outFailed));
    await overLoad(failing);
    const refused = await failing.run(["gate"]);
    expect(refused.code).toBe(1);
    const why = escaped(twiceFailedWhy("the command exited with code 3", "the command exited with code 3", "LEFT")).replace("LEFT", () => words(left));
    expect(refused.err).toMatch(new RegExp(`^The broad gate failed: ${why}\\.\\nthe suite is red\\n$`, "u"));
    expect(failing.told.filter((line) => againSaid(left).test(line))).toHaveLength(1);
    expect(alive(left)).toBe(false);
  });

  it("are ended with `SIGKILL` where they take `SIGTERM` and go on, at the end of a run its time limit stopped, and the refusal says so (S4, S6 of #1761)", async () => {
    const out = outside();
    const on = await toGate(`${LEAVES_DEAF}; while [ -d "$OUT" ]; do sleep 0.05; done`, out, runsOf(out), { gateLimitMs: 3_000 });
    const end = await on.run(["gate"]);
    expect(end.code).toBe(1);
    const pid = leftPid(out, "deaf");
    expect(end.err).toMatch(new RegExp(`^${escaped(`The broad gate failed: ${GATE_LIMIT_SAYS}, and once its command had ended it left 1 process running: `)}\`/usr/bin/perl [^\`]*\` \\(pid ${pid}, running for ${LEFT_AGES}, ended by Owlery with SIGKILL\\)\\.\\n`, "u"));
    await until(() => (alive(Number(pid)) ? undefined : true), "the end of the process that goes on at `SIGTERM`");
  });

  /** The signals of a command a case sends one to with no real one: the lines on the signal the command had said on its error output when the signal was raised, or null while none was. */
  function driven(told: () => readonly string[]): { signals: ReturnType<typeof signalEnds>; send: () => void; raisedAt: () => readonly string[] | null } {
    const listeners = new Map<string, () => void>();
    let raised: readonly string[] | null = null;
    return {
      signals: signalEnds({ on: (each, listener) => void listeners.set(each, listener), off: (each) => void listeners.delete(each), raise: () => void (raised = told().filter((line) => line.startsWith("The chain command got SIGTERM"))) }, () => undefined),
      send: () => listeners.get("SIGTERM")?.(),
      raisedAt: () => raised,
    };
  }

  it("get no further signal once a signal ends the command while it ends them, which commits nothing, refuses with the signal and says what became of each before it raises the signal (S10 of #1761)", async () => {
    const out = outside();
    let told: () => readonly string[] = () => [];
    const command = driven(() => told());
    const on = await toGate(`${leaves("gone")}; ${LEAVES_DEAF}`, out, runsOf(out), { signals: command.signals });
    told = () => on.told;
    const before = head(on.repo);
    const ran = on.run(["gate"]);
    // The process tells that `SIGTERM` reached it, so the command waits for its end, and `SIGKILL` is still to come.
    await until(() => (existsSync(join(out, "deaf.told")) && !alive(Number(leftPid(out, "gone"))) ? true : undefined), "the `SIGTERM` of the processes the run left");
    command.send();
    const end = await ran;
    expect([end.code, end.err]).toEqual([1, "The broad gate failed: the chain command got SIGTERM, which ended the command.\n"]);
    expect(alive(Number(leftPid(out, "deaf")))).toBe(true);
    expect(head(on.repo)).toBe(before);
    const said = await until(() => command.raisedAt() ?? undefined, "the signal raised again");
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^The chain command got SIGTERM before the run of the check broad gate was recorded, and once its command had ended it left 2 processes running: .*\.$/u);
    expect(said[0]).toMatch(new RegExp(leftNamed(out, "gone"), "u"));
    expect(said[0]).toMatch(new RegExp(`\\(pid ${leftPid(out, "deaf")}, running for ${LEFT_AGES}, ${escaped(STILL_RAN)}\\)`, "u"));
  });

  it("of earlier runs that Owlery ended are named too where a signal ends the command while it ends them, before the signal is raised (S10 of #1761)", async () => {
    const out = outside();
    let told: () => readonly string[] = () => [];
    const command = driven(() => told());
    const on = await toGate("exit 3", out, runsOf(out), { signals: command.signals });
    told = () => on.told;
    const gone = await spinsEnded(cleanups, out, runsOf(out));
    const deaf = await spinsEnded(cleanups, out, runsOf(out), true);
    await overLoad(on);
    const ran = on.run(["gate"]);
    await until(() => (alive(gone) ? undefined : true), "the end of the process an earlier run left");
    command.send();
    expect((await ran).code).toBe(1);
    expect(alive(deaf)).toBe(true);
    const said = await until(() => command.raisedAt() ?? undefined, "the signal raised again");
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(new RegExp(`^The chain command got SIGTERM before the run of the check broad gate was recorded, and ${oneOfTwoEnded(gone, deaf)}\\.$`, "u"));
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
