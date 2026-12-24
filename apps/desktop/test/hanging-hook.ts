// A `reference-transaction` hook that does not end, for the cases of the
// limit on git's rename, removal and making of a branch
// (`src/daemon/config-turns.ts`): git calls the hook at each phase of each
// change of a ref, so a case picks the point git is ended at. Each hook that
// hangs writes its process id, and its cleanup ends each that still runs, so
// a case that failed before the daemon ended git leaves none.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { runs } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** The limit the cases give a turn, in milliseconds: long enough that git ends by itself in it where no hook hangs, on a slow machine too. */
export const SHORT_LIMIT_MS = 2000;

/** The sentence a git ended at `SHORT_LIMIT_MS` is told with. */
export const NOT_ENDED = "git branch did not end in 2 seconds and was ended";

/**
 * Makes the hook in the repository, whose `.git` is a folder. It hangs at each
 * call `when` holds for, a test of the shell where `$1` is the phase and
 * `$refs` the lines git gives of the refs it changes, and does `body` at
 * every call before that. `hung` gives the process of each call that hangs, and
 * `ended` waits until none of them runs and gives how many hung: the system
 * can still name a process that was ended a moment ago.
 */
export function hangingHook(cleanups: (() => Promise<void> | void)[], repo: string, when: string, body = ":"): { hung: () => number[]; ended: () => Promise<number> } {
  const pids = join(repo, ".git", "hung-hooks.txt");
  const hung = (): number[] => (existsSync(pids) ? readFileSync(pids, "utf8").trim().split("\n").map(Number) : []);
  // The process that sleeps is the one that wrote its id, so the id's end is the hook's.
  standIn(join(repo, ".git", "hooks", "reference-transaction"), `refs=$(cat)\n${body}\nif ${when}; then echo $$ >> '${pids}'; exec sleep 120; fi\nexit 0`);
  cleanups.push(() => {
    for (const pid of hung()) if (runs(pid)) process.kill(pid, "SIGKILL");
  });
  return { hung, ended: async () => (await until(() => (hung().some(runs) ? undefined : true), "the end of each hook that hung", { read: () => hung().filter(runs) }), hung().length) };
}

/** The test `hangingHook` is given to hang at the phase where git has taken, made or moved what `ref` names. */
export const at = (phase: "preparing" | "prepared" | "committed", ref: string): string => `[ "$1" = ${phase} ] && case "$refs" in *" ${ref}") true ;; *) false ;; esac`;
