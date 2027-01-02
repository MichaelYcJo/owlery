// layer: logic
// What runs of a check's command left on the machine
// (`src/daemon/gate-leftovers.ts`): which processes of a reading are the
// run's, and the paragraph and the clause that name them with what became of
// each; and which are
// earlier runs', with the words that name them inside a sentence of a run
// again (#603), and the sentence of the architecture document that says which
// they are. Each other case gives the module a listing of processes, or a
// reading's end, and reads what it answers; none starts a process. The
// reading of the machine's own processes at a gate's end stands in
// `chain-gate.test.ts` and `chain-gate-leftovers.test.ts`.
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { describe, expect, it } from "vitest";
import { GATE_FOLDER_PREFIX, HEAVY_FOLDER_PREFIX } from "../src/daemon/gate-folder";
import { type EndedLeftover, type Leftover, type LeftoverEnd, type MachineProcess, PROCESSES_ARGS, type ProcessesRead, earlierLeftWords, earlierLeftoversOf, leftItems, leftParagraph, leftoversOf, processesOf, processesRead, readerEnvironment, runLeftovers, sendingSays, withEarlierClause, withEnvironments, withLeftClause } from "../src/daemon/gate-leftovers";
import { gateText, readGate } from "../src/daemon/inspection-records";
import { PS_LATE } from "../src/daemon/process-list";
import type { RunState } from "../src/daemon/run-makers";
import { ownFile } from "./own-repository";

const FOLDER = "/private/tmp/owlery-gate-AbC123";
const RUN = { group: 500, folder: FOLDER };
const HEAD = "0123abc0123abc0123abc0123abc0123abc01234";
const BASE = "89abcde89abcde89abcde89abcde89abcde89abc";

/** When the processes of a reading started, as `/bin/ps` prints it in the locale `C`. */
const START = "Tue Dec  2 09:05:01 2026";
/** A process of a reading, with the values a case names. */
const listed = (pid: number, more: Partial<MachineProcess> = {}): MachineProcess => ({ pid, parent: 300, group: pid, state: "S", age: "00:05", cpu: "0:00.01", percent: 0, start: START, environment: "", command: `/bin/sleep ${String(pid)}`, ...more });
/** A leftover as a reading gives it. */
const left = (pid: number, command = `/bin/sleep ${String(pid)}`): Leftover => ({ pid, command, age: "00:05", cpu: "0:00.01" });
/** A leftover as a paragraph names it, one Owlery ended where the case names no other end. */
const ended = (pid: number, command?: string, end: LeftoverEnd = { ended: "SIGTERM" }): EndedLeftover => ({ ...left(pid, command), end });

describe("the processes of a reading", () => {
  it("reads each line `/bin/ps` prints with the arguments the module gives it, and leaves out a line that does not read as a process", () => {
    expect(PROCESSES_ARGS).toEqual(["-axww", "-o", "pid=,ppid=,pgid=,stat=,etime=,time=,%cpu=,lstart=,command="]);
    // A command line's spaces at its ends are no part of it, and a share of a core written with a comma, as a locale writes it, reads as the share with a point.
    const text = ["  501     1   500 S        01:02   0:00.03  99.5 Tue Dec  2 09:05:01 2026     /bin/sh /private/tmp/owlery-gate-AbC123/tmp/left.sh /x", "  77    76    77 Ss   1-02:03:04  12:00.00 127,6 Mon Dec 21 23:59:59 2026  /usr/sbin/a daemon  ", "no process here", "  12    1    12 S  00:01 0:00.00 high Tue Dec  2 09:05:01 2026 /bin/a", "  13    1    13 S  00:01 0:00.00 0.0 /bin/a", "", "  9   1   9 Z  00:01 0:00.00 0.0 Tue Dec  2 09:05:01 2026"].join("\n");
    expect(processesOf(text)).toEqual([
      { pid: 501, parent: 1, group: 500, state: "S", age: "01:02", cpu: "0:00.03", percent: 99.5, start: START, environment: "", command: "/bin/sh /private/tmp/owlery-gate-AbC123/tmp/left.sh /x" },
      { pid: 77, parent: 76, group: 77, state: "Ss", age: "1-02:03:04", cpu: "12:00.00", percent: 127.6, start: "Mon Dec 21 23:59:59 2026", environment: "", command: "/usr/sbin/a daemon" },
      { pid: 9, parent: 1, group: 9, state: "Z", age: "00:01", cpu: "0:00.00", percent: 0, start: START, environment: "", command: "" },
    ]);
  });

  it("gives why the processes were not read where `/bin/ps` did not start, as where macOS refuses it, exited with another code, was ended by a signal, passed its limit, printed more than the bound or printed no line that reads, and the processes otherwise (S8)", () => {
    const failed = (more: Record<string, unknown>, message = "Command failed"): Error & { code?: unknown; signal?: unknown } => Object.assign(new Error(message), more);
    expect(processesRead(failed({ code: "ENOENT" }, "spawn /bin/ps ENOENT."), "")).toEqual({ unread: "`/bin/ps` did not start: spawn /bin/ps ENOENT" });
    expect(processesRead(failed({ code: "EACCES" }, "a `quoted`\nword"), "")).toEqual({ unread: "`/bin/ps` did not start: a 'quoted' word" });
    expect(processesRead(failed({ code: "EPERM" }, "spawn EPERM"), "")).toEqual({ unread: "`/bin/ps` did not start, since macOS refuses it, as it does inside a sandbox: spawn EPERM" });
    expect(processesRead(failed({ code: PS_LATE }, "`/bin/ps` gave no whole answer within 10 seconds"), "")).toEqual({ unread: "`/bin/ps` gave no whole answer within 10 seconds" });
    expect(processesRead(failed({ code: 1 }), "  1 0 1 S 00:01 0:00.00 0.3 Tue Dec  2 09:05:01 2026 /sbin/launchd")).toEqual({ unread: "`/bin/ps` exited with code 1" });
    expect(processesRead(failed({ code: null, signal: "SIGTERM" }), "")).toEqual({ unread: "the signal SIGTERM ended `/bin/ps`" });
    expect(processesRead(failed({ code: "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" }), "")).toEqual({ unread: "`/bin/ps` printed more than Owlery reads" });
    expect(processesRead(null, "")).toEqual({ unread: "`/bin/ps` printed no line that reads as a process" });
    expect(processesRead(null, "nothing\n")).toEqual({ unread: "`/bin/ps` printed no line that reads as a process" });
    expect(processesRead(null, "  1 0 1 S 00:01 0:00.00 0.3 Tue Dec  2 09:05:01 2026 /sbin/launchd\n")).toEqual({ processes: [{ pid: 1, parent: 0, group: 1, state: "S", age: "00:01", cpu: "0:00.00", percent: 0.3, start: START, environment: "", command: "/sbin/launchd" }] });
  });
});

describe("the environments of a reading", () => {
  it("are what follows a process's command line on the line of its id and its start, so words of its own arguments are no environment, and none is read for one that has another start or another command line by then, or that the system shows none of (H2 of #1761)", () => {
    const text = [`  501 ${START}     node a.js TMPDIR=/arg HOME=/h TMPDIR=/env `, `  502 ${START} node b.js A=1`, `  503 ${START} node c.js x A=1`, `  504 Tue Dec  2 09:05:02 2026 node d.js A=1`, `  505 ${START} /bin/sh e.sh`, "no process here"].join("\n");
    const processes = [listed(501, { command: "node a.js TMPDIR=/arg" }), listed(502, { command: "node b" }), listed(503, { command: "node c.js y" }), listed(504, { command: "node d.js" }), listed(505, { command: "/bin/sh e.sh" }), listed(506), listed(507, { command: "" })];
    expect(withEnvironments(processes, text).map(({ environment }) => environment)).toEqual([" HOME=/h TMPDIR=/env", "", "", "", "", "", ""]);
  });

  it("are read under the locale of times `C`, with the locale of characters the person's own (H2 of #1761)", () => {
    expect(readerEnvironment({ A: "1", LANG: "ko_KR.UTF-8" })).toEqual({ A: "1", LANG: "ko_KR.UTF-8", LC_ALL: "", LC_CTYPE: "ko_KR.UTF-8", LC_TIME: "C" });
    expect(readerEnvironment({ LANG: "C", LC_ALL: "fr_FR.UTF-8", LC_CTYPE: "de_DE.UTF-8" })).toMatchObject({ LC_ALL: "", LC_CTYPE: "fr_FR.UTF-8", LC_TIME: "C" });
    expect(readerEnvironment({ LC_CTYPE: "de_DE.UTF-8", LANG: "C" }).LC_CTYPE).toBe("de_DE.UTF-8");
  });
});

describe("the leftovers of a run", () => {
  it("are the processes in the group the command's shell led, one that names no folder among them, and those whose arguments name the run's folder by its real path or with its leading `/private` taken off, followed by `/`, a space or the line's end, in the reading's order (H1, S2)", () => {
    const processes = [
      listed(10),
      // In the shell's group, naming no folder: a background `sleep`.
      listed(501, { group: 500 }),
      listed(502, { command: `/bin/sh ${FOLDER}/tmp/left.sh /x` }),
      listed(503, { command: "/bin/sh /tmp/owlery-gate-AbC123/tmp/a.sh" }),
      listed(504, { command: `/usr/bin/tail -f ${FOLDER}` }),
      listed(505, { command: `/usr/bin/a --dir=/tmp/owlery-gate-AbC123 --other` }),
      listed(506, { command: `/usr/bin/a ${FOLDER}\tnext` }),
      // The folder's path after a longer name that begins with it.
      listed(507, { command: "/usr/bin/a /tmp/owlery-gate-AbC123x /tmp/owlery-gate-AbC123/tmp/b" }),
    ];
    expect(leftoversOf(processes, RUN).map(({ pid }) => pid)).toEqual([501, 502, 503, 504, 505, 506, 507]);
    expect(leftoversOf(processes, RUN)[0]).toEqual({ pid: 501, command: "/bin/sleep 501", age: "00:05", cpu: "0:00.01" });
  });

  it("leave out a process that has exited, a process of another run's group or folder, and a folder whose name begins with the run's folder's name, so two runs at once each name only their own (S7)", () => {
    const other = { group: 600, folder: "/private/tmp/owlery-gate-XyZ789" };
    const processes = [
      listed(501, { group: 500, state: "Z" }),
      listed(502, { group: 500, state: "Z+" }),
      listed(601, { group: 600 }),
      listed(602, { command: `/bin/sh ${other.folder}/tmp/left.sh` }),
      listed(603, { command: `/bin/sh ${FOLDER}x/tmp/left.sh` }),
      listed(604, { command: `/bin/sh /tmp/owlery-gate-AbC1234/tmp/left.sh` }),
      listed(505, { group: 500 }),
    ];
    expect(leftoversOf(processes, RUN).map(({ pid }) => pid)).toEqual([505]);
    expect(leftoversOf(processes, other).map(({ pid }) => pid)).toEqual([601, 602]);
    // A folder outside `/private` is matched by its path alone.
    expect(leftoversOf([listed(700, { command: "/bin/sh /var/run/owlery-gate-Q/tmp/a.sh" }), listed(701, { command: "/bin/sh /private/var/run/owlery-gate-Q/tmp/a.sh" })], { group: 1, folder: "/var/run/owlery-gate-Q" }).map(({ pid }) => pid)).toEqual([700, 701]);
  });

  it("are read once, with the reading the caller gives, and none are read for a command that did not start, whose shell led no group; a reading that failed gives why (H1, S8)", async () => {
    let reads = 0;
    const reading =
      (got: ProcessesRead) =>
      (): Promise<ProcessesRead> => {
        reads += 1;
        return Promise.resolve(got);
      };
    expect((await runLeftovers({ group: undefined, folder: FOLDER }, reading({ processes: [listed(501, { group: 500 })] }))).left).toEqual({ left: [] });
    expect(reads).toBe(0);
    expect((await runLeftovers(RUN, reading({ processes: [listed(10), listed(501, { group: 500 })] }))).left).toEqual({ left: [left(501)] });
    expect(reads).toBe(1);
    expect((await runLeftovers(RUN, reading({ unread: "`/bin/ps` exited with code 1" }))).left).toEqual({ unread: "`/bin/ps` exited with code 1" });
  });
});

describe("the words that name the leftovers", () => {
  it("are a paragraph of one line for the run below and for the earlier run, with `process` for one and `processes` for more, and none where the run left nothing (H2)", () => {
    expect(leftParagraph({ left: [ended(501)] }, "below")).toBe("Once its command had ended, the run below left 1 process running: `/bin/sleep 501` (pid 501, running for 00:05, 0:00.01 of CPU, ended by Owlery).");
    expect(leftParagraph({ left: [ended(501), ended(502)] }, "earlier")).toBe("Once its command had ended, the earlier run left 2 processes running: `/bin/sleep 501` (pid 501, running for 00:05, 0:00.01 of CPU, ended by Owlery); `/bin/sleep 502` (pid 502, running for 00:05, 0:00.01 of CPU, ended by Owlery).");
    expect([leftParagraph({ left: [] }, "below"), leftParagraph({ left: [] }, "earlier")]).toEqual([null, null]);
  });

  it("are, before what became of them is known, a line that says which processes Owlery sends `SIGTERM` and which run left them, the first ten by their command lines and every other by its id (S7c of #1773)", () => {
    const item = (pid: number): string => `\`/bin/sleep ${String(pid)}\` (pid ${String(pid)}, running for 00:05, 0:00.01 of CPU)`;
    const left = (count: number): Leftover[] => Array.from({ length: count }, (_, index) => ended(index + 1));
    expect(sendingSays(left(1), "earlier runs")).toBe(`Owlery sends SIGTERM to 1 process earlier runs left: ${item(1)}.`);
    const ten = left(10).map(({ pid }) => item(pid)).join("; ");
    expect(sendingSays(left(10), "the run")).toBe(`Owlery sends SIGTERM to 10 processes the run left: ${ten}.`);
    expect(sendingSays(left(11), "the run")).toBe(`Owlery sends SIGTERM to 11 processes the run left: ${ten}; and pid 11.`);
    expect(sendingSays(left(12), "the run")).toBe(`Owlery sends SIGTERM to 12 processes the run left: ${ten}; and pids 11 and 12.`);
    expect(sendingSays([ended(1, "/Users/x/a")], "the run", "/Users/x")).toContain("`~/a`");
  });

  it("say of each leftover what became of it: ended by Owlery, ended with SIGKILL, or not ended and why (H3 of #1761)", () => {
    const why = ["nothing shows that the run started it", "it belongs to a run that still runs", "a run that still runs stands on it", "the processes were not read again", "the system refused the signal", "it still ran after SIGKILL", "it still ran after Owlery's signal, as Owlery itself ended"] as const;
    const said = leftItems([ended(1), ended(2, undefined, { ended: "SIGKILL" }), ...why.map((not, index) => ended(index + 3, undefined, { not }))]);
    expect(said.split("; ").map((item) => /0:00\.01 of CPU, (.*)\)$/u.exec(item)?.[1])).toEqual(["ended by Owlery", "ended by Owlery with SIGKILL", ...why.map((not) => `not ended: ${not}`)]);
  });

  it("are a clause after the failure of a run that left a process, and the failure alone where it left none (H3)", () => {
    expect(withLeftClause("the command exited with code 3", { left: [ended(501)] })).toBe("the command exited with code 3, and once its command had ended it left 1 process running: `/bin/sleep 501` (pid 501, running for 00:05, 0:00.01 of CPU, ended by Owlery)");
    expect(withLeftClause("the command exited with code 3", { left: [ended(501), ended(502)] })).toMatch(/^the command exited with code 3, and once its command had ended it left 2 processes running: `\/bin\/sleep 501` .*; `\/bin\/sleep 502` /u);
    expect(withLeftClause("the command exited with code 3", { left: [] })).toBe("the command exited with code 3");
  });

  it("say that the processes were not read, and why, where the reading failed (S8)", () => {
    const unread = { unread: "`/bin/ps` exited with code 1" };
    expect(leftParagraph(unread, "below")).toBe("Once its command had ended, the processes the run below left were not read: `/bin/ps` exited with code 1.");
    expect(leftParagraph(unread, "earlier")).toBe("Once its command had ended, the processes the earlier run left were not read: `/bin/ps` exited with code 1.");
    expect(withLeftClause("the command exited with code 3", unread)).toBe("the command exited with code 3, and the processes it left once its command had ended were not read: `/bin/ps` exited with code 1");
  });

  it("name the first ten leftovers and the count of the rest (S6)", () => {
    const many = Array.from({ length: 12 }, (_, index) => ended(index + 1));
    const items = leftItems(many);
    expect(items.split("; ")).toHaveLength(11);
    expect(items).toContain("`/bin/sleep 10` (pid 10, ");
    expect(items).not.toContain("`/bin/sleep 11`");
    // The rest are counted, with the id of each Owlery ended among them.
    expect(items.endsWith("0:00.01 of CPU, ended by Owlery); and 2 more (Owlery ended pids 11 and 12)")).toBe(true);
    const mixed = many.map((each) => (each.pid === 3 || each.pid === 11 ? ended(each.pid, undefined, { not: "the system refused the signal" }) : each));
    expect(leftItems(mixed).endsWith("; and 2 more (Owlery ended pid 12)")).toBe(true);
    expect(leftItems(many.map(({ pid }) => ended(pid, undefined, { not: "the system refused the signal" }))).endsWith("; and 2 more")).toBe(true);
    expect(leftItems(many.slice(0, 10)).endsWith("0:00.01 of CPU, ended by Owlery)")).toBe(true);
    expect(leftParagraph({ left: many }, "below")).toMatch(/^Once its command had ended, the run below left 12 processes running: .*; and 2 more \(Owlery ended pids 11 and 12\)\.$/u);
  });

  it("name a command whose arguments hold a backtick, a fence of three, a line break, a tab or a comment's opener by a text that holds none of the first four, cut to its first 200 characters, and the record's reader reads the paragraph as prose (S5)", () => {
    const command = "/bin/sh -c loop x `a` ``` l1\nl2\tt <!-- y";
    const paragraph = leftParagraph({ left: [ended(501, command)] }, "below") ?? "";
    expect(paragraph).toBe("Once its command had ended, the run below left 1 process running: `/bin/sh -c loop x 'a' ''' l1 l2 t <!-- y` (pid 501, running for 00:05, 0:00.01 of CPU, ended by Owlery).");
    expect(paragraph.split("`")).toHaveLength(3);
    const long = `/bin/${"a".repeat(300)}`;
    expect(leftItems([ended(1, long)])).toBe(`\`${long.slice(0, 200)}…\` (pid 1, running for 00:05, 0:00.01 of CPU, ended by Owlery)`);
    expect(leftItems([ended(1, long.slice(0, 200))])).toBe(`\`${long.slice(0, 200)}\` (pid 1, running for 00:05, 0:00.01 of CPU, ended by Owlery)`);
    // The record holds the paragraph as prose: the reader refuses no line, and reads one run.
    const text = gateText(null, "1-x", { head: HEAD, base: BASE }, null, null, paragraph);
    expect(readGate(text).refusals).toEqual([]);
    expect(readGate(text).runs).toHaveLength(1);
    expect(text.split("\n").some((line) => line.startsWith("The gate at ") || line.startsWith("The run at"))).toBe(false);
  });

  it("name a command line with the home folder, with any `/` at its end taken off, written `~` wherever no letter, digit, `.`, `_` or `-` follows it, before the cut, and leave a folder whose name begins with the home folder's name as it stands; the paragraph and the clause write the home folder of the process that writes them so (round-1#1, round-2#1)", () => {
    expect(leftItems([ended(1, "/Users/x/.owlery/worktrees/r/b/node_modules/.bin/esbuild --service /Users/xy/a /Users/x.bak /Users/x-old /Users/x")], "/Users/x")).toBe("`~/.owlery/worktrees/r/b/node_modules/.bin/esbuild --service /Users/xy/a /Users/x.bak /Users/x-old ~` (pid 1, running for 00:05, 0:00.01 of CPU, ended by Owlery)");
    expect(leftItems([ended(1, "/usr/bin/find /Users/x -name a --path=/Users/x:/bin '/Users/x'")], "/Users/x/")).toBe("`/usr/bin/find ~ -name a --path=~:/bin '~'` (pid 1, running for 00:05, 0:00.01 of CPU, ended by Owlery)");
    // A home folder whose name holds characters a pattern reads as more is matched as the characters it holds.
    expect(leftItems([ended(1, "/Users/a.b+c/x /Users/aXbbc/y")], "/Users/a.b+c")).toBe("`~/x /Users/aXbbc/y` (pid 1, running for 00:05, 0:00.01 of CPU, ended by Owlery)");
    expect(leftItems([ended(1, "/Users/a(b/x")], "/Users/a(b")).toBe("`~/x` (pid 1, running for 00:05, 0:00.01 of CPU, ended by Owlery)");
    // The home folder is written `~` before the cut, so the cut counts the characters the record holds.
    const long = `/Users/x/${"a".repeat(300)}`;
    expect(leftItems([ended(1, long)], "/Users/x")).toBe(`\`~/${"a".repeat(198)}…\` (pid 1, running for 00:05, 0:00.01 of CPU, ended by Owlery)`);
    for (const none of ["", "/"]) expect(leftItems([ended(1, "/Users/x/a")], none)).toBe("`/Users/x/a` (pid 1, running for 00:05, 0:00.01 of CPU, ended by Owlery)");
    const mine = ended(1, `${homedir()}/.owlery/worktrees/r/b/run.sh`);
    expect(leftParagraph({ left: [mine] }, "below")).toContain("`~/.owlery/worktrees/r/b/run.sh` (pid 1, ");
    expect(withLeftClause("the command exited with code 3", { left: [mine] })).toContain("`~/.owlery/worktrees/r/b/run.sh` (pid 1, ");
    expect(leftParagraph({ left: [ended(1, `/usr/bin/find ${homedir()} -name a`)] }, "below")).not.toContain(homedir());
  });
});

describe("the leftovers of earlier runs", () => {
  /** A process with parent 1 whose arguments name `command`. */
  const orphan = (pid: number, command: string, more: Partial<MachineProcess> = {}): MachineProcess => listed(pid, { parent: 1, command, ...more });

  it("are the processes with parent 1 whose arguments name a path inside a run's folder, a check's or a heavy command's, in the folder that holds the run's, by its real path or with its leading `/private` taken off, and each process that descends from one whatever its arguments, the one that used the most of a core first and the lower id first between two equal (Scope item 1, H1)", () => {
    const processes = [
      orphan(801, "/bin/sh /private/tmp/owlery-gate-123-aaaaaa/tmp/spin.sh", { percent: 50 }),
      orphan(802, "/usr/bin/perl /tmp/owlery-gate-x/tmp/a", { percent: 99.5 }),
      listed(803, { parent: 802, command: "/bin/sleep 9" }),
      listed(804, { parent: 803, command: "/bin/cat", percent: 50 }),
      orphan(805, "/usr/bin/a --dir=/tmp/owlery-gate-y/tmp"),
      // A heavy command's run the runner made, here a launcher run inside it: its folder counts beside a check's.
      orphan(806, "/bin/sh /tmp/owlery-heavy-123-bbbbbb/tmp/owlery-suite-9/tmp/gh", { percent: 25 }),
    ];
    expect(earlierLeftoversOf(processes, RUN)).toEqual([
      { pid: 802, percent: 99.5 },
      { pid: 801, percent: 50 },
      { pid: 804, percent: 50 },
      { pid: 806, percent: 25 },
      { pid: 803, percent: 0 },
      { pid: 805, percent: 0 },
    ]);
  });

  it("are told in both editions of the architecture document by the two kinds of folder the code counts, a check's run's and a heavy command's, by the names the code makes them with (#1781)", () => {
    const rule = (path: string): string => readFileSync(ownFile(path, __filename), "utf8");
    expect(rule("docs/architecture.md")).toContain(`whose arguments name a path inside a run's folder, a check's run's folder \`${GATE_FOLDER_PREFIX}\` or the folder \`${HEAVY_FOLDER_PREFIX}\` the runner makes for a heavy command, `);
    expect(rule("docs/architecture.ko.md")).toContain(`인자가 어떤 실행의 폴더, 곧 검사의 실행 폴더 \`${GATE_FOLDER_PREFIX}\`나 실행기가 무거운 명령마다 만드는 폴더 \`${HEAVY_FOLDER_PREFIX}\` 안의 경로를 밝히는 프로세스`);
  });

  it("leave out a process whose parent is not 1 and that descends from no leftover, one that names a folder under another parent or of another prefix, the launcher's `owlery-suite-` among them, one that names a run's folder itself and no path inside it, one with parent 1 that names no run's folder, one that has exited, and what the run that just failed left, with what descends from it (A7)", () => {
    const processes = [
      // A run beside: its process still has its parent.
      listed(901, { command: "/bin/sh /tmp/owlery-gate-q/tmp/a" }),
      orphan(902, "/bin/sh /var/tmp/owlery-gate-q/a"),
      orphan(903, "/bin/sh /private/var/folders/x/owlery-gate-q/a"),
      orphan(904, "/bin/sh /tmp/owlery-gatex/a /tmp/owlery-other/b"),
      // A launcher run handed the shared temporary folder, whose folder's name is the Owlery repository's suite's own.
      orphan(913, "/bin/sh /tmp/owlery-suite-77-cccccc/tmp/a /private/tmp/owlery-heavyx/a"),
      orphan(905, "/usr/libexec/a daemon"),
      orphan(912, "/usr/bin/tail -f /tmp/owlery-gate-q /tmp/owlery-gate-r"),
      orphan(906, "/bin/sh /tmp/owlery-gate-q/a", { state: "Z" }),
      orphan(907, "/bin/sh /tmp/owlery-gate-q/b"),
      listed(908, { parent: 907, state: "Z+" }),
      // The run that just failed left these: one names its folder, and one stands in its group.
      orphan(909, `/bin/sh ${FOLDER}/tmp/c`),
      orphan(910, "/bin/sh /tmp/owlery-gate-z/tmp/x", { group: 500 }),
      listed(911, { parent: 909 }),
    ];
    expect(earlierLeftoversOf(processes, RUN)).toEqual([{ pid: 907, percent: 0 }]);
    // A parent whose path holds characters a pattern reads as more is matched as the characters it holds.
    expect(earlierLeftoversOf([orphan(1, "/bin/sh /x/aXb/owlery-gate-k/z"), orphan(2, "/bin/sh /x/a.b/owlery-gate-k/z")], { group: 9, folder: "/x/a.b/owlery-gate-1-q" }).map(({ pid }) => pid)).toEqual([2]);
  });

  it("leave out a process that names a path in the folder of a run that runs, with what descends from it, whatever its parent is and whatever other run's folder it names, and count one whose run has ended or cannot be told, the state asked by the folder's path as the arguments name it (S1, S2, S3 of #1760)", () => {
    const states: Record<string, RunState> = { "/tmp/owlery-gate-1-live": "runs", "/private/tmp/owlery-heavy-2-live": "runs", "/tmp/owlery-gate-3-over": "ended", "/tmp/owlery-gate-lost": "untold" };
    const stateOf = (folder: string): RunState => states[folder] ?? "untold";
    const processes = [
      orphan(1001, "/bin/sh /tmp/owlery-gate-1-live/tmp/a"),
      listed(1002, { parent: 1001 }),
      orphan(1003, "/bin/sh /private/tmp/owlery-heavy-2-live/tmp/a"),
      // One that names an ended run's folder and a live run's, in either order, is the live run's.
      orphan(1004, "/bin/sh /tmp/owlery-gate-3-over/tmp/a /tmp/owlery-gate-1-live/tmp/b"),
      orphan(1010, "/bin/sh /tmp/owlery-gate-1-live/tmp/b /tmp/owlery-gate-3-over/tmp/a"),
      orphan(1005, "/bin/sh /tmp/owlery-gate-3-over/tmp/a"),
      listed(1006, { parent: 1005 }),
      // A process of a live run that an ended run's leftover started, and what descends from it.
      listed(1007, { parent: 1005, command: "/bin/sh /tmp/owlery-gate-1-live/tmp/c" }),
      listed(1008, { parent: 1007 }),
      orphan(1009, "/bin/sh /tmp/owlery-gate-lost/tmp/a"),
    ];
    expect(earlierLeftoversOf(processes, RUN, stateOf).map(({ pid }) => pid)).toEqual([1005, 1006, 1009]);
  });

  it("leave out what the maker of a run that still runs started, that run's shell and what stands below it, though they name no folder, and count the maker, where an ended run's command left it (S1 of #1760)", () => {
    const stateOf = (folder: string): RunState => (folder === "/tmp/owlery-gate-601-live" ? "runs" : "ended");
    const processes = [orphan(601, "node /tmp/owlery-gate-3-over/tmp/daemon.js"), listed(602, { parent: 601, command: "/bin/sh -c pnpm test" }), listed(603, { parent: 602, command: "node runner.js", environment: " TMPDIR=/tmp/owlery-gate-601-live/tmp" }), listed(604, { parent: 603, command: "/bin/sh /tmp/owlery-gate-601-live/tmp/a" }), orphan(605, "/bin/sh /tmp/owlery-gate-3-over/tmp/b"), listed(606, { parent: 605 })];
    expect(earlierLeftoversOf(processes, RUN, stateOf, new Set([601])).map(({ pid }) => pid)).toEqual([601, 605, 606]);
  });

  it("are read with the makers of the runs that still run, asked for by the folder that holds the run's, and count as not read where that folder was not read, while the run's own are still named (S1 of #1760)", async () => {
    const asked: string[] = [];
    const processes = [orphan(601, "node /tmp/owlery-gate-q/a"), listed(602, { parent: 601 }), listed(501, { group: 500 })];
    const read = (makers: ReadonlySet<number> | null): ReturnType<typeof runLeftovers> => runLeftovers(RUN, () => Promise.resolve({ processes }), (parent) => Promise.resolve(asked.push(parent) > 0 ? makers : null));
    expect((await read(new Set([601]))).earlier()).toEqual({ left: [{ pid: 601, percent: 0 }] });
    const unread = await read(null);
    expect(unread.earlier()).toEqual({ unread: "the folder that holds the runs' folders was not read" });
    expect(unread.left).toEqual({ left: [left(501)] });
    expect(asked).toEqual(["/private/tmp", "/private/tmp"]);
  });

  it("are taken from the one reading at the run's end, and only where they are asked for, so a run that does not run once more reads nothing more; a reading that failed gives why, and a command that did not start reads nothing (A13, A6)", async () => {
    let reads = 0;
    const reading =
      (got: ProcessesRead) =>
      (): Promise<ProcessesRead> => {
        reads += 1;
        return Promise.resolve(got);
      };
    const read = await runLeftovers(RUN, reading({ processes: [orphan(10, "/bin/sh /tmp/owlery-gate-q/a", { percent: 12.5 }), listed(501, { group: 500 })] }), () => Promise.resolve(new Set()));
    expect(reads).toBe(1);
    expect(read.earlier()).toEqual({ left: [{ pid: 10, percent: 12.5 }] });
    expect(reads).toBe(1);
    expect((await runLeftovers(RUN, reading({ unread: "`/bin/ps` exited with code 1" }))).earlier()).toEqual({ unread: "`/bin/ps` exited with code 1" });
    expect("unread" in (await runLeftovers({ group: undefined, folder: FOLDER }, reading({ processes: [] }))).earlier()).toBe(true);
    expect(reads).toBe(2);
  });

  it("are named by how many ran, the cores they used together to one decimal and their ids, `process` and `pid` for one, or by saying that none ran, or that they were not read, with no path and no command (A5, A6, A12, H1)", () => {
    expect(earlierLeftWords({ left: [] })).toBe("no process left by an earlier run was running");
    expect(earlierLeftWords({ unread: "`/bin/ps` exited with code 1" })).toBe("the processes left by earlier runs were not read");
    expect(earlierLeftWords({ left: [{ pid: 802, percent: 99.5 }] })).toBe("1 process left by earlier runs was running, using 1.0 cores (pid 802)");
    expect(earlierLeftWords({ left: [{ pid: 9, percent: 120 }, { pid: 8, percent: 0.4 }] })).toBe("2 processes left by earlier runs were running, using 1.2 cores (pids 9 and 8)");
  });

  it("say after the ids which of them Owlery ended, every one of them by its id beyond the five too, and then which did not end, and say nothing more of one that was not signalled (H4 of #1761)", () => {
    const of = (...became: ("ended" | "stayed" | undefined)[]): string => earlierLeftWords({ left: became.map((each, index) => ({ pid: index + 1, percent: 50, ...(each === undefined ? {} : { became: each }) })) });
    expect(of("ended")).toBe("1 process left by earlier runs was running, using 0.5 cores (pid 1), which Owlery ended");
    expect(of("stayed")).toBe("1 process left by earlier runs was running, using 0.5 cores (pid 1), and pid 1 did not end");
    expect(of("ended", undefined)).toBe("2 processes left by earlier runs were running, using 1.0 cores (pids 1 and 2), of which Owlery ended 1 (pid 1)");
    expect(of("ended", "stayed", undefined, "stayed", undefined, "ended")).toBe("6 processes left by earlier runs were running, using 3.0 cores (pids 1, 2, 3, 4 and 5 used the most), of which Owlery ended 2 (pids 1 and 6), and pids 2 and 4 did not end");
  });

  it("follow the failure of a first run's stage where one was signalled, and leave it alone otherwise (S10 of #1761)", () => {
    const why = "the command exited with code 3";
    const ran = { pid: 1, percent: 50 };
    expect([{ left: [] }, { left: [ran] }, { unread: "no" }].map((earlier) => withEarlierClause(why, earlier))).toEqual([why, why, why]);
    expect(withEarlierClause(why, { left: [{ ...ran, became: "ended" }] })).toBe(`${why}, and 1 process left by earlier runs was running, using 0.5 cores (pid 1), which Owlery ended`);
    expect(withEarlierClause(why, { left: [{ ...ran, became: "stayed" }] })).toBe(`${why}, and 1 process left by earlier runs was running, using 0.5 cores (pid 1), and pid 1 did not end`);
  });

  it("name seven by their count and the cores all seven used, and by the ids of the five that used the most, the lower id first between two equal (A8)", () => {
    const shares: [number, number][] = [
      [21, 10],
      [22, 30],
      [23, 30],
      [24, 5],
      [25, 70],
      [26, 0],
      [27, 0.4],
    ];
    const earlier = earlierLeftoversOf(
      shares.map(([pid, percent]) => orphan(pid, `/bin/sh /tmp/owlery-gate-${String(pid)}/a`, { percent })),
      RUN,
    );
    expect(earlierLeftWords({ left: earlier })).toBe("7 processes left by earlier runs were running, using 1.5 cores (pids 25, 22, 23, 21 and 24 used the most)");
  });
});
