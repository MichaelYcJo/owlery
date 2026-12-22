// The commands that leave a process once a run of a check's command has
// ended, and the patterns the paragraph and the clause of what a run left
// name it by (#602); and a process an earlier run left, whose parent is
// process 1 and which spins, with the pattern of the words that name it in a
// run again (#603). The cases of the daemon's chain and of the chain
// command's `gate` run them, and the machine's `ps` reads what they left.
// The child a program leaves in a group of its own is `left-child.ts`'s.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { GATE_FOLDER_PREFIX } from "../src/daemon/gate-folder";
import { endChild } from "./left-child";
import type { Cleanups } from "./chain-work-item";
import { until } from "./waits";

/** The program of a process a command leaves: it marks that it runs, then waits while the folder it is given stands, and forks nothing, so no child of its own joins the group. */
export const LEFT_PROGRAM = `open F, ">$ARGV[0]/$ARGV[1].on"; sleep 1 while -d $ARGV[0]`;

/** A command that leaves a Perl process named `name`, with the arguments `more` after its name, in the group of the command's shell, where it names no folder of the run; it writes the process's id into `$OUT/<name>.pid` and ends once the process runs, or once the folder `$OUT` names is gone. */
export const leaves = (name: string, more = ""): string => `/usr/bin/perl -e '${LEFT_PROGRAM}' "$OUT" ${name}${more} >/dev/null 2>&1 & echo $! > "$OUT/${name}.pid"; while [ ! -e "$OUT/${name}.on" ] && [ -d "$OUT" ]; do sleep 0.01; done`;

/** A text with each character a pattern reads as more escaped. */
export const escaped = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");

/** The id `leaves` wrote into `out` for the process `name`, which the case's cleanup ends. */
export function leftPid(cleanups: Cleanups, out: string, name: string): string {
  const pid = readFileSync(join(out, `${name}.pid`), "utf8").trim();
  cleanups.push(() => endChild(Number(pid)));
  return pid;
}

/** The age and the CPU time `ps` prints, and the end of the item. */
export const LEFT_TIMES = "[0-9:-]+, [0-9:.]+ of CPU\\)";

/** The pattern of the process a command `leaves` left in `out`, as a paragraph and a clause name it. */
export const leftNamed = (cleanups: Cleanups, out: string, name: string): string => `${escaped(`\`/usr/bin/perl -e ${LEFT_PROGRAM} ${out} ${name}\` (pid ${leftPid(cleanups, out, name)}, running for `)}${LEFT_TIMES}`;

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

/** The pattern of the words of a run again that name one process earlier runs left, the process `pid`, with the cores it used. */
export const spunNamed = (pid: number): string => `1 process left by earlier runs was running, using [0-9]+\\.[0-9] cores \\(pid ${String(pid)}\\)`;
