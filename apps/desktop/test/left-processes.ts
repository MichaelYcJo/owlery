// The commands that leave a process once a run of a check's command has
// ended, and the patterns the paragraph and the clause of what a run left
// name it by (#602). The cases of the daemon's chain and of the chain
// command's `gate` run them, and the machine's `ps` reads what they left.
// The child a program leaves in a group of its own is `left-child.ts`'s.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { endChild } from "./left-child";
import type { Cleanups } from "./chain-work-item";

/** The program of a process a command leaves: it marks that it runs, then waits while the folder it is given stands, and forks nothing, so no child of its own joins the group. */
export const LEFT_PROGRAM = `open F, ">$ARGV[0]/$ARGV[1].on"; sleep 1 while -d $ARGV[0]`;

/** A command that leaves a Perl process named `name`, with the arguments `more` after its name, in the group of the command's shell, where it names no folder of the run; it writes the process's id into `$OUT/<name>.pid` and ends once the process runs. */
export const leaves = (name: string, more = ""): string => `/usr/bin/perl -e '${LEFT_PROGRAM}' "$OUT" ${name}${more} >/dev/null 2>&1 & echo $! > "$OUT/${name}.pid"; while [ ! -e "$OUT/${name}.on" ]; do sleep 0.01; done`;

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
