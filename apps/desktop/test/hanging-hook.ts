// A program of a repository's that does not end, for the cases of the limits
// on git: a hook, a filter, a merge driver or a file system monitor that git
// starts and waits for (`hangingProgram`), and the `reference-transaction`
// hook of git's rename, removal and making of a branch
// (`src/daemon/config-turns.ts`), which git calls at each phase of each
// change of a ref, so a case picks the point git is ended at (`hangingHook`).
// Each program that hangs writes its process id, and its cleanup ends each
// that still runs, so a case that failed before git was ended leaves none.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { runs } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** The limit the cases give a turn, in milliseconds: long enough that git ends by itself in it where no hook hangs, on a slow machine too. */
export const SHORT_LIMIT_MS = 2000;

/** The sentence a git command ended at `SHORT_LIMIT_MS` is told with. */
export const notEnded = (command: string): string => `git ${command} did not end in 2 seconds and was ended`;

/** That sentence for `git branch`. */
export const NOT_ENDED = notEnded("branch");

/** The programs of one file that hung: `hung` gives the process of each, and `ended` waits until none of them runs and gives how many hung, since the system can still name a process that was ended a moment ago. */
export interface Hanging {
  hung: () => number[];
  ended: () => Promise<number>;
}

/**
 * Makes a program at `file` that hangs at each call `when` holds for, a test
 * of the shell, and does `body` at every call before that. It notes the
 * process of each call that hangs in the file `pids`. One that is `deaf`
 * ignores SIGTERM and holds none of git's pipes.
 */
export function hangingProgram(cleanups: (() => Promise<void> | void)[], file: string, pids: string, { when = "true", body = ":", deaf = false } = {}): Hanging {
  const hung = (): number[] => (existsSync(pids) ? readFileSync(pids, "utf8").trim().split("\n").map(Number) : []);
  // The process that sleeps is the one that wrote its id, so the id's end is the program's. What is ignored stays ignored in it.
  standIn(file, `${body}\nif ${when}; then echo $$ >> '${pids}'; ${deaf ? "trap '' TERM; exec < /dev/null > /dev/null 2>&1; " : ""}exec sleep 120; fi\nexit 0`);
  cleanups.push(() => {
    for (const pid of hung()) if (runs(pid)) process.kill(pid, "SIGKILL");
  });
  return { hung, ended: async () => (await until(() => (hung().some(runs) ? undefined : true), "the end of each program that hung", { read: () => hung().filter(runs) }), hung().length) };
}

/**
 * Makes the hook in the repository, whose `.git` is a folder, as
 * `hangingProgram` states, where `$1` is the phase and `$refs` the lines git
 * gives of the refs it changes.
 */
export function hangingHook(cleanups: (() => Promise<void> | void)[], repo: string, when: string, body = ":"): Hanging {
  return hangingProgram(cleanups, join(repo, ".git", "hooks", "reference-transaction"), join(repo, ".git", "hung-hooks.txt"), { when, body: `refs=$(cat)\n${body}` });
}

/** The test `hangingHook` is given to hang at the phase where git has taken, made or moved what `ref` names. */
export const at = (phase: "preparing" | "prepared" | "committed", ref: string): string => `[ "$1" = ${phase} ] && case "$refs" in *" ${ref}") true ;; *) false ;; esac`;
