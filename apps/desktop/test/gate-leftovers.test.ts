// layer: logic
// What one run of a check's command left on the machine
// (`src/daemon/gate-leftovers.ts`): which processes of a reading are the
// run's, and the paragraph and the clause that name them. Each case gives the
// module a listing of processes, or a reading's end, and reads what it
// answers; none starts a process. The reading of the machine's own processes
// at a gate's end stands in `chain-gate.test.ts` and
// `chain-gate-leftovers.test.ts`.
import { homedir } from "node:os";
import { describe, expect, it } from "vitest";
import { type Leftover, type MachineProcess, PROCESSES_ARGS, type ProcessesRead, leftItems, leftParagraph, leftoversOf, processesOf, processesRead, runLeftovers, withLeftClause } from "../src/daemon/gate-leftovers";
import { gateText, readGate } from "../src/daemon/inspection-records";

const FOLDER = "/private/tmp/owlery-gate-AbC123";
const RUN = { group: 500, folder: FOLDER };
const HEAD = "0123abc0123abc0123abc0123abc0123abc01234";
const BASE = "89abcde89abcde89abcde89abcde89abcde89abc";

/** A process of a reading, with the values a case names. */
const listed = (pid: number, more: Partial<MachineProcess> = {}): MachineProcess => ({ pid, group: pid, state: "S", age: "00:05", cpu: "0:00.01", command: `/bin/sleep ${String(pid)}`, ...more });
/** A process as a paragraph names it. */
const left = (pid: number, command = `/bin/sleep ${String(pid)}`): Leftover => ({ pid, command, age: "00:05", cpu: "0:00.01" });

describe("the processes of a reading", () => {
  it("reads each line `/bin/ps` prints with the arguments the module gives it, and leaves out a line that does not read as a process", () => {
    expect(PROCESSES_ARGS).toEqual(["-axww", "-o", "pid=,pgid=,stat=,etime=,time=,command="]);
    // A command line's spaces at its ends are no part of it.
    const text = ["  501   500 S        01:02   0:00.03 /bin/sh /private/tmp/owlery-gate-AbC123/tmp/left.sh /x", "  77     77 Ss   1-02:03:04  12:00.00  /usr/sbin/a daemon  ", "no process here", "", "  9   9 Z  00:01 0:00.00"].join("\n");
    expect(processesOf(text)).toEqual([
      { pid: 501, group: 500, state: "S", age: "01:02", cpu: "0:00.03", command: "/bin/sh /private/tmp/owlery-gate-AbC123/tmp/left.sh /x" },
      { pid: 77, group: 77, state: "Ss", age: "1-02:03:04", cpu: "12:00.00", command: "/usr/sbin/a daemon" },
      { pid: 9, group: 9, state: "Z", age: "00:01", cpu: "0:00.00", command: "" },
    ]);
  });

  it("gives why the processes were not read where `/bin/ps` did not start, exited with another code, was ended by a signal, printed more than the bound or printed no line that reads, and the processes otherwise (S8)", () => {
    const failed = (more: Record<string, unknown>, message = "Command failed"): Error & { code?: unknown; signal?: unknown } => Object.assign(new Error(message), more);
    expect(processesRead(failed({ code: "ENOENT" }, "spawn /bin/ps ENOENT."), "")).toEqual({ unread: "`/bin/ps` did not start: spawn /bin/ps ENOENT" });
    expect(processesRead(failed({ code: "EACCES" }, "a `quoted`\nword"), "")).toEqual({ unread: "`/bin/ps` did not start: a 'quoted' word" });
    expect(processesRead(failed({ code: 1 }), "  1 1 S 00:01 0:00.00 /sbin/launchd")).toEqual({ unread: "`/bin/ps` exited with code 1" });
    expect(processesRead(failed({ code: null, signal: "SIGTERM" }), "")).toEqual({ unread: "the signal SIGTERM ended `/bin/ps`" });
    expect(processesRead(failed({ code: "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" }), "")).toEqual({ unread: "`/bin/ps` printed more than Owlery reads" });
    expect(processesRead(null, "")).toEqual({ unread: "`/bin/ps` printed no line that reads as a process" });
    expect(processesRead(null, "nothing\n")).toEqual({ unread: "`/bin/ps` printed no line that reads as a process" });
    expect(processesRead(null, "  1 1 S 00:01 0:00.00 /sbin/launchd\n")).toEqual({ processes: [{ pid: 1, group: 1, state: "S", age: "00:01", cpu: "0:00.00", command: "/sbin/launchd" }] });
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
    expect(await runLeftovers({ group: undefined, folder: FOLDER }, reading({ processes: [listed(501, { group: 500 })] }))).toEqual({ left: [] });
    expect(reads).toBe(0);
    expect(await runLeftovers(RUN, reading({ processes: [listed(10), listed(501, { group: 500 })] }))).toEqual({ left: [left(501)] });
    expect(reads).toBe(1);
    expect(await runLeftovers(RUN, reading({ unread: "`/bin/ps` exited with code 1" }))).toEqual({ unread: "`/bin/ps` exited with code 1" });
  });
});

describe("the words that name the leftovers", () => {
  it("are a paragraph of one line for the run below and for the earlier run, with `process` for one and `processes` for more, and none where the run left nothing (H2)", () => {
    expect(leftParagraph({ left: [left(501)] }, "below")).toBe("Once its command had ended, the run below left 1 process running: `/bin/sleep 501` (pid 501, running for 00:05, 0:00.01 of CPU).");
    expect(leftParagraph({ left: [left(501), left(502)] }, "earlier")).toBe("Once its command had ended, the earlier run left 2 processes running: `/bin/sleep 501` (pid 501, running for 00:05, 0:00.01 of CPU); `/bin/sleep 502` (pid 502, running for 00:05, 0:00.01 of CPU).");
    expect([leftParagraph({ left: [] }, "below"), leftParagraph({ left: [] }, "earlier")]).toEqual([null, null]);
  });

  it("are a clause after the failure of a run that left a process, and the failure alone where it left none (H3)", () => {
    expect(withLeftClause("the command exited with code 3", { left: [left(501)] })).toBe("the command exited with code 3, and once its command had ended it left 1 process running: `/bin/sleep 501` (pid 501, running for 00:05, 0:00.01 of CPU)");
    expect(withLeftClause("the command exited with code 3", { left: [left(501), left(502)] })).toMatch(/^the command exited with code 3, and once its command had ended it left 2 processes running: `\/bin\/sleep 501` .*; `\/bin\/sleep 502` /u);
    expect(withLeftClause("the command exited with code 3", { left: [] })).toBe("the command exited with code 3");
  });

  it("say that the processes were not read, and why, where the reading failed (S8)", () => {
    const unread = { unread: "`/bin/ps` exited with code 1" };
    expect(leftParagraph(unread, "below")).toBe("Once its command had ended, the processes the run below left were not read: `/bin/ps` exited with code 1.");
    expect(leftParagraph(unread, "earlier")).toBe("Once its command had ended, the processes the earlier run left were not read: `/bin/ps` exited with code 1.");
    expect(withLeftClause("the command exited with code 3", unread)).toBe("the command exited with code 3, and the processes it left once its command had ended were not read: `/bin/ps` exited with code 1");
  });

  it("name the first ten leftovers and the count of the rest (S6)", () => {
    const many = Array.from({ length: 12 }, (_, index) => left(index + 1));
    const items = leftItems(many);
    expect(items.split("; ")).toHaveLength(11);
    expect(items).toContain("`/bin/sleep 10` (pid 10, ");
    expect(items).not.toContain("`/bin/sleep 11`");
    expect(items.endsWith("0:00.01 of CPU); and 2 more")).toBe(true);
    expect(leftItems(many.slice(0, 10)).endsWith("0:00.01 of CPU)")).toBe(true);
    expect(leftParagraph({ left: many }, "below")).toMatch(/^Once its command had ended, the run below left 12 processes running: .*; and 2 more\.$/u);
  });

  it("name a command whose arguments hold a backtick, a fence of three, a line break, a tab or a comment's opener by a text that holds none of the first four, cut to its first 200 characters, and the record's reader reads the paragraph as prose (S5)", () => {
    const command = "/bin/sh -c loop x `a` ``` l1\nl2\tt <!-- y";
    const paragraph = leftParagraph({ left: [left(501, command)] }, "below") ?? "";
    expect(paragraph).toBe("Once its command had ended, the run below left 1 process running: `/bin/sh -c loop x 'a' ''' l1 l2 t <!-- y` (pid 501, running for 00:05, 0:00.01 of CPU).");
    expect(paragraph.split("`")).toHaveLength(3);
    const long = `/bin/${"a".repeat(300)}`;
    expect(leftItems([left(1, long)])).toBe(`\`${long.slice(0, 200)}…\` (pid 1, running for 00:05, 0:00.01 of CPU)`);
    expect(leftItems([left(1, long.slice(0, 200))])).toBe(`\`${long.slice(0, 200)}\` (pid 1, running for 00:05, 0:00.01 of CPU)`);
    // The record holds the paragraph as prose: the reader refuses no line, and reads one run.
    const text = gateText(null, "1-x", { head: HEAD, base: BASE }, null, null, paragraph);
    expect(readGate(text).refusals).toEqual([]);
    expect(readGate(text).runs).toHaveLength(1);
    expect(text.split("\n").some((line) => line.startsWith("The gate at ") || line.startsWith("The run at"))).toBe(false);
  });

  it("name a command line with the home folder, with any `/` at its end taken off, written `~` wherever no letter, digit, `.`, `_` or `-` follows it, before the cut, and leave a folder whose name begins with the home folder's name as it stands; the paragraph and the clause write the home folder of the process that writes them so (round-1#1, round-2#1)", () => {
    expect(leftItems([left(1, "/Users/x/.owlery/worktrees/r/b/node_modules/.bin/esbuild --service /Users/xy/a /Users/x.bak /Users/x-old /Users/x")], "/Users/x")).toBe("`~/.owlery/worktrees/r/b/node_modules/.bin/esbuild --service /Users/xy/a /Users/x.bak /Users/x-old ~` (pid 1, running for 00:05, 0:00.01 of CPU)");
    expect(leftItems([left(1, "/usr/bin/find /Users/x -name a --path=/Users/x:/bin '/Users/x'")], "/Users/x/")).toBe("`/usr/bin/find ~ -name a --path=~:/bin '~'` (pid 1, running for 00:05, 0:00.01 of CPU)");
    // A home folder whose name holds characters a pattern reads as more is matched as the characters it holds.
    expect(leftItems([left(1, "/Users/a.b+c/x /Users/aXbbc/y")], "/Users/a.b+c")).toBe("`~/x /Users/aXbbc/y` (pid 1, running for 00:05, 0:00.01 of CPU)");
    expect(leftItems([left(1, "/Users/a(b/x")], "/Users/a(b")).toBe("`~/x` (pid 1, running for 00:05, 0:00.01 of CPU)");
    // The home folder is written `~` before the cut, so the cut counts the characters the record holds.
    const long = `/Users/x/${"a".repeat(300)}`;
    expect(leftItems([left(1, long)], "/Users/x")).toBe(`\`~/${"a".repeat(198)}…\` (pid 1, running for 00:05, 0:00.01 of CPU)`);
    for (const none of ["", "/"]) expect(leftItems([left(1, "/Users/x/a")], none)).toBe("`/Users/x/a` (pid 1, running for 00:05, 0:00.01 of CPU)");
    const mine = left(1, `${homedir()}/.owlery/worktrees/r/b/run.sh`);
    expect(leftParagraph({ left: [mine] }, "below")).toContain("`~/.owlery/worktrees/r/b/run.sh` (pid 1, ");
    expect(withLeftClause("the command exited with code 3", { left: [mine] })).toContain("`~/.owlery/worktrees/r/b/run.sh` (pid 1, ");
    expect(leftParagraph({ left: [left(1, `/usr/bin/find ${homedir()} -name a`)] }, "below")).not.toContain(homedir());
  });
});
