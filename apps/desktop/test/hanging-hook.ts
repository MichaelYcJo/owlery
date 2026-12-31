// A program of a repository's that does not end, for the cases of the limits
// on git: a hook, a filter, a merge driver or a file system monitor that git
// starts and waits for (`hangingProgram`), and the `reference-transaction`
// hook of git's rename, removal and making of a branch
// (`src/daemon/config-turns.ts`), which git calls at each phase of each
// change of a ref, so a case picks the point git is ended at (`hangingHook`).
// A git of Owlery's in a linked worktree starts no file system monitor
// (`src/daemon/git-programs.ts`), so a case that holds one there names a
// filter (`hangingFilter`).
// Where Owlery takes back a worktree or a branch no hook runs, and neither does
// one at a git of Owlery's in a linked worktree (`src/daemon/git-hooks.ts`), so a `git` before the real one
// on the path refuses such a command or hangs after it (`gitThat`), and one
// stops the switch that makes a branch at the point a case picks
// (`switchThat`).
// Each program that hangs writes its process id, and its cleanup ends each
// that still runs, so a case that failed before git was ended leaves none.
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync } from "node:fs";
import { join } from "node:path";
import { git, runs } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** The limit the cases give a turn, in milliseconds: long enough that git ends by itself in it where no hook hangs, on a slow machine too. */
export const SHORT_LIMIT_MS = 2000;

/** The sentence a git command ended at `SHORT_LIMIT_MS` is told with. */
export const notEnded = (command: string): string => `git ${command} did not end in 2 seconds and was ended`;

/** That sentence for `git branch`. */
export const NOT_ENDED = notEnded("branch");

/** The programs of one file that hung: `hung` gives the process of each, and `ended` waits until none of them runs and gives how many hung, since the system can still name a process that was ended a moment ago. */
interface Hanging {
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

/**
 * Names a clean filter in the repository that hangs, as `hangingProgram`
 * states, at each git that reads what changed in the linked worktree, until
 * `gone` takes it out of the configuration. Git asks it of the worktree's
 * `README.md`, whose time this moves, so git has to read the file. The filter
 * starts in the main checkout, and does `body` in the worktree.
 */
export function hangingFilter(cleanups: (() => Promise<void> | void)[], { repo, base }: { repo: string; base: string }, worktree: string, { when = "true", body = "cat" } = {}): Hanging & { gone: () => void } {
  const file = join(base, "filter");
  const made = hangingProgram(cleanups, file, join(base, "hung.txt"), { when, body: `cd '${worktree}'; ${body}` });
  appendFileSync(join(repo, ".git", "info", "attributes"), "README.md filter=held\n");
  git(repo, "config", "filter.held.clean", file);
  utimesSync(join(worktree, "README.md"), 1, 1);
  return { ...made, gone: () => void git(repo, "config", "--remove-section", "filter.held") };
}

/**
 * Puts a `git` before the real one on the case's `PATH`, until its cleanup,
 * which runs the real one for each call and then, for a call `when` holds
 * for, a test of the shell over git's arguments, does `act`. An `act` of
 * `hang` does not end, and one of `refuse` runs no git and exits 1 with the
 * words `kept by the stand-in`; any other is a text of the shell.
 */
export function gitThat(cleanups: (() => Promise<void> | void)[], base: string, when: string, act: string): Hanging {
  const bin = join(base, "that-bin");
  const path = process.env.PATH ?? "";
  mkdirSync(bin);
  const real = `PATH='${path}' git "$@"`;
  const does = act === "refuse" ? 'echo "kept by the stand-in" >&2; exit 1' : act === "hang" ? real : `${real}\n${act}`;
  const made = hangingProgram(cleanups, join(bin, "git"), join(base, "hung-gits.txt"), { body: `if ${when}; then\n${does}\nelse PATH='${path}' exec git "$@"; fi` });
  process.env.PATH = `${bin}:${path}`;
  cleanups.push(() => {
    process.env.PATH = path;
  });
  return made;
}

/**
 * Puts a `git` before the real one on the case's `PATH`, until its cleanup or
 * the call of `gone`, which does a `git switch --quiet -c <name>` in the
 * worktree given as far as `point` names, with the real git (`real`): nothing
 * at `begun`, the branch alone at `made`, and the whole switch at `on`. It
 * then runs `body`, and refuses with the words `refused by the stand-in`, or
 * hangs. A switch `when` does not hold for, a test of the shell, and every
 * other call is the real git's.
 */
export function switchThat(cleanups: (() => Promise<void> | void)[], base: string, worktree: string, point: "begun" | "made" | "on", act: "refuse" | "hang", { when = "true", body = ":" } = {}): Hanging & { gone: () => void } {
  const bin = mkdtempSync(join(base, "switch-bin-"));
  const path = process.env.PATH ?? "";
  const does = { begun: ":", made: 'real branch --quiet "$4"', on: 'real "$@"' }[point];
  const here = `[ "$1" = switch ] && [ "$(pwd -P)" = "$(cd '${worktree}' && pwd -P)" ]`;
  const made = hangingProgram(cleanups, join(bin, "git"), join(bin, "hung.txt"), {
    body: `real() { PATH='${path}' git "$@"; }\nif ${here} && ${when}; then\n${does}\n${body}${act === "refuse" ? '\necho "refused by the stand-in" >&2; exit 3' : ""}\nelse PATH='${path}' exec git "$@"; fi`,
  });
  process.env.PATH = `${bin}:${path}`;
  cleanups.push(() => {
    process.env.PATH = path;
  });
  return { ...made, gone: () => rmSync(join(bin, "git")) };
}

/** The test `gitThat` is given for the removal of a branch. */
export const REMOVES_A_BRANCH = '[ "$1" = branch ] && case " $* " in *" -D "*) true ;; *) false ;; esac';

/** The test `hangingHook` is given to hang at the phase where git has taken, made or moved what `ref` names. */
export const at = (phase: "preparing" | "prepared" | "committed", ref: string): string => `[ "$1" = ${phase} ] && case "$refs" in *" ${ref}") true ;; *) false ;; esac`;
