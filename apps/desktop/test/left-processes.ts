// The commands that leave a process once a run of a check's command has
// ended, and the patterns the paragraph and the clause of what a run left
// name it by (#602), one that Owlery ends since it stands in the group of the
// command's shell and one that stands in a group of its own with a child
// (#1761); and a process an earlier run left, whose parent is
// process 1 and which spins, one whose run cannot be told and one whose run
// has ended and which Owlery ends (#1761), with the pattern of the words that
// name it in a run again (#603); each with one beside it that goes on at a
// `SIGTERM`. The cases of the daemon's chain and of the chain
// command's `gate` run them, and the machine's `ps` reads what they left.
// The child a program leaves in a group of its own is `left-child.ts`'s.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { GATE_FOLDER_PREFIX } from "../src/daemon/gate-folder";
import { makerGone } from "../src/daemon/run-makers";
import { endChild } from "./left-child";
import type { Cleanups } from "./chain-work-item";
import { until } from "./waits";

/** The program of a process a command leaves: it marks that it runs, then waits while the folder it is given stands, and forks nothing, so no child of its own joins the group. */
export const LEFT_PROGRAM = `open F, ">$ARGV[0]/$ARGV[1].on"; sleep 1 while -d $ARGV[0]`;

/** A command that leaves a Perl process named `name`, with the arguments `more` after its name, in the group of the command's shell, where it names no folder of the run; it writes the process's id into `$OUT/<name>.pid` and ends once the process runs, or once the folder `$OUT` names is gone. */
export const leaves = (name: string, more = ""): string => `/usr/bin/perl -e '${LEFT_PROGRAM}' "$OUT" ${name}${more} >/dev/null 2>&1 & echo $! > "$OUT/${name}.pid"; while [ ! -e "$OUT/${name}.on" ] && [ -d "$OUT" ]; do sleep 0.01; done`;

/** A text with each character a pattern reads as more escaped. */
export const escaped = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");

/** The program of a detached Node process: it holds one child, a Perl process of `LEFT_PROGRAM` named `child`, writes that child's id and its own into the folder it is given once the child runs, and ends once that folder is gone. */
const HELD_PROGRAM = [
  'const { spawn } = require("node:child_process");',
  'const { existsSync, writeFileSync } = require("node:fs");',
  'const { join } = require("node:path");',
  "const out = process.argv[2];",
  `const child = spawn("/usr/bin/perl", ["-e", ${JSON.stringify(LEFT_PROGRAM)}, out, "child"], { stdio: "ignore" });`,
  "let told = false;",
  "setInterval(() => {",
  "  if (!existsSync(out)) process.exit();",
  '  if (told || !existsSync(join(out, "child.on"))) return;',
  "  told = true;",
  '  writeFileSync(join(out, "child.pid"), `${child.pid}\\n`);',
  '  writeFileSync(join(out, "held.pid"), `${process.pid}\\n`);',
  '  writeFileSync(join(out, "held.on"), "");',
  "}, 20);",
  "",
].join("\n");

/** A command that leaves a Node process in a group of its own, with a child, whose arguments name the script it runs in the run's temporary folder, so the run's folder; its environment is the run's. It ends once the process and its child run, or once `out` is gone. The ids stand in `held.pid` and `child.pid` of `out`. */
export function leavesHeld(out: string): string {
  writeFileSync(join(out, "held.cjs"), HELD_PROGRAM);
  writeFileSync(join(out, "detach.cjs"), 'require("node:child_process").spawn(process.execPath, [`${process.env.TMPDIR}/held.cjs`, process.argv[2]], { detached: true, stdio: "ignore" }).unref();\n');
  return `cp "${out}/held.cjs" "$TMPDIR/held.cjs"; ELECTRON_RUN_AS_NODE=1 "${process.execPath}" "${out}/detach.cjs" "${out}"; while [ ! -e "${out}/held.on" ] && [ -d "${out}" ]; do sleep 0.01; done`;
}

/** The id the process `name` stands with in `out`, as a command wrote it. No case signals it: Owlery ended the process, or it ends once `out` is gone. */
export function leftPid(out: string, name: string): string {
  return readFileSync(join(out, `${name}.pid`), "utf8").trim();
}

/** The age and the CPU time `ps` prints. */
export const LEFT_AGES = "[0-9:-]+, [0-9:.]+ of CPU";

/** The age and the CPU time `ps` prints, and the end of the item of a process Owlery ended. */
export const LEFT_TIMES = `${LEFT_AGES}, ended by Owlery\\)`;

/** The pattern of the process a command `leaves` left in `out`, which Owlery ended, as a paragraph and a clause name it. */
export const leftNamed = (out: string, name: string): string => `${escaped(`\`/usr/bin/perl -e ${LEFT_PROGRAM} ${out} ${name}\` (pid ${leftPid(out, name)}, running for `)}${LEFT_TIMES}`;

/** The id of a process's parent as the machine's `ps` prints it, or null where no process holds the id. */
export function parentOf(pid: number): number | null {
  try {
    return Number(execFileSync("ps", ["-o", "ppid=", "-p", String(pid)], { encoding: "utf8" }).trim());
  } catch {
    return null;
  }
}

/**
 * Starts a process an earlier run left, as a run cut short leaves one: a
 * shell that spins while the case's folder `out` stands, started by a shell
 * that exits at once, so its parent is process 1, whose arguments name a
 * path inside the folder `owlery-gate-earlier` of `parent`, a run's folder by
 * its prefix that no run makes. It gives the process's id once its parent is
 * 1, and the case's cleanup ends it.
 */
export async function spinsLeft(cleanups: Cleanups, out: string, parent: string): Promise<number> {
  const inside = join(parent, `${GATE_FOLDER_PREFIX}earlier`, "tmp", "spin");
  const pid = Number(execFileSync("/bin/sh", ["-c", `/bin/sh -c 'while [ -d "$1" ]; do :; done' spin "$0" "$1" >/dev/null 2>&1 & echo $!`, out, inside], { encoding: "utf8" }).trim());
  cleanups.push(() => endChild(pid));
  await until(() => (parentOf(pid) === 1 ? true : undefined), "the parent of the spinning process to be process 1", { read: () => parentOf(pid) });
  return pid;
}

/** The id of a process that ran and has ended, which no process holds. */
export function endedId(): number {
  const { pid } = spawnSync("/bin/sh", ["-c", "exit 0"]);
  if (pid === undefined || !makerGone(pid)) throw new Error(`the ended process's id ${String(pid)} is held again`);
  return pid;
}

/**
 * Starts a process an earlier run left whose maker has ended: a Node process
 * that spins while the case's folder `out` stands, whose parent is process 1,
 * whose arguments name a path inside a run's folder of `parent` named for an
 * ended process, and whose environment gives that folder's `tmp` as its
 * `TMPDIR`, as the run's does. The folder is not made, as one whose removal
 * came first. It gives the process's id once its program runs and its parent
 * is 1, and the case's cleanup ends it. One that is `deaf` goes on at a
 * `SIGTERM`, and stands beside one that is not in the same `out`.
 */
export async function spinsEnded(cleanups: Cleanups, out: string, parent: string, deaf = false): Promise<number> {
  const tmp = join(parent, `${GATE_FOLDER_PREFIX}${String(endedId())}-aB3dE6`, "tmp");
  const mark = deaf ? "deaf.on" : "spins.on";
  const program = `const { existsSync, writeFileSync } = require("node:fs"); ${deaf ? 'process.on("SIGTERM", () => {}); ' : ""}writeFileSync(process.argv[1] + "/${mark}", ""); while (existsSync(process.argv[1]));`;
  const env = { ...process.env, ELECTRON_RUN_AS_NODE: "1", TMPDIR: tmp };
  const pid = Number(execFileSync("/bin/sh", ["-c", `"$0" -e "$1" "$2" "$3" >/dev/null 2>&1 & echo $!`, process.execPath, program, out, join(tmp, "spin")], { encoding: "utf8", env }).trim());
  cleanups.push(() => endChild(pid));
  await until(() => (existsSync(join(out, mark)) && parentOf(pid) === 1 ? true : undefined), "the spinning process to run with process 1 for its parent", { read: () => parentOf(pid) });
  return pid;
}

/** A command that leaves a Perl process named `deaf` in the group of its shell, which writes `deaf.told` into `$OUT` at a `SIGTERM` and goes on, and that waits until the process runs. */
export const LEAVES_DEAF = `/usr/bin/perl -e '$SIG{TERM} = sub { open T, ">$ARGV[0]/deaf.told"; close T }; ${LEFT_PROGRAM}' "$OUT" deaf >/dev/null 2>&1 & echo $! > "$OUT/deaf.pid"; while [ ! -e "$OUT/deaf.on" ] && [ -d "$OUT" ]; do sleep 0.01; done`;

/** The end of the item of a process that got Owlery's signal and still ran as Owlery itself ended. */
export const STILL_RAN = "not ended: it still ran after Owlery's signal, as Owlery itself ended";

/** The pattern of the words that name two processes earlier runs left, the process `ended`, which Owlery ended, and `stayed`, which got the signal and went on. */
export const oneOfTwoEnded = (ended: number, stayed: number): string => `2 processes left by earlier runs were running, using [0-9]+\\.[0-9] cores \\(pids (?:${String(ended)} and ${String(stayed)}|${String(stayed)} and ${String(ended)})\\), of which Owlery ended 1 \\(pid ${String(ended)}\\), and pid ${String(stayed)} did not end`;

/** The pattern of the words of a run again that name one process earlier runs left, the process `pid`, with the cores it used. */
export const spunNamed = (pid: number): string => `1 process left by earlier runs was running, using [0-9]+\\.[0-9] cores \\(pid ${String(pid)}\\)`;
