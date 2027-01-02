// Which program a `claude` is that a session starts in a linked worktree
// (#2201). The file the person's login shell names can be Claude Code itself,
// or a shim of a version manager, which asks the folder it starts in which
// Claude Code to run. In a worktree that would be a file a session wrote, and
// Claude Code starts outside the sandbox it gives its commands. So:
//
// - A file that macOS names as Claude Code's own by its signature starts as it
//   is.
// - Any other is started once in the repository's main checkout, or in the
//   person's home where Owlery knows none, and asked for nothing but the
//   handshake of a host. Claude Code answers that with no call of a model. The
//   program that took the launch's arguments is then read from the system, and
//   the session starts that one: with the arguments it had before and after
//   them, and with the names of the environment the shim added.
//
// Both ways end in one condition: what starts in the worktree is a file that
// macOS names as Claude Code's own. A shim can be written in any language,
// change the arguments, or load what it picked into itself, and no list of its
// processes shows that. So a program is no Claude Code for what it holds or
// answers, and each other one is refused.
//
// The same holds for a session in a repository that Owlery made from a main
// checkout, whose folder a shim does not know (`made-from.ts`). Any other
// session starts the file itself, since no session writes there
// (`worktree-starts.ts`).
import { execFile, spawn } from "node:child_process";
import { statSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline";
import { homeFolder } from "./credential-places";
import { fileOutside, startOf } from "./git-hooks";
import { runPs, wholeList } from "./process-list";

/** What a file that is Claude Code's own satisfies, as `codesign` reads it: a signature by the team of Anthropic, under Claude Code's name. */
export const OWN_SIGNATURE = 'anchor apple generic and identifier "com.anthropic.claude-code" and certificate leaf[subject.OU] = "Q6L2SF6YDW"';

/** How long a look may take, in milliseconds, from the start of the file to the answer of the handshake. A shim can install what a repository asks for first. */
export const LOOK_LIMIT_MS = 30_000;

/** How long the processes of a look are given to end, in milliseconds, before they are killed. */
const LOOK_GRACE_MS = 1000;

/** How long each read of the system's may take, in milliseconds. */
const READ_LIMIT_MS = 5000;

/** The program a session starts: its file, the name it is started by where that is another, its arguments before and after the launch's, what its environment gains, and the folders its `PATH` gains at its end. */
export interface Program {
  file: string;
  argv0?: string;
  before: readonly string[];
  after: readonly string[];
  env: Record<string, string>;
  path: readonly string[];
}

/** A file started as it is. */
const asItIs = (file: string): Program => ({ file, before: [], after: [], env: {}, path: [] });

/** One process as the system keeps it: the file of its program, its arguments with the name it was started by first, and its environment, which the system shows for no program of its own. */
export interface Process {
  file: string;
  args: string[];
  env: Record<string, string>;
}

/** Reads what `sysctl` gives for `KERN_PROCARGS2` of a process: the count of its arguments, the file, zeros up to the arguments, and the environment after them up to an empty text, which the system's own words to the program follow. Null where it holds less than it counts. */
export function processOf(kept: Buffer): Process | null {
  if (kept.length < 4) return null;
  const count = kept.readInt32LE(0);
  const end = kept.indexOf(0, 4);
  if (end < 0) return null;
  let at = end;
  while (at < kept.length && kept[at] === 0) at += 1;
  const texts = kept.subarray(at).toString("utf8").split("\0");
  if (count < 1 || texts.length <= count) return null;
  const env = texts.slice(count, texts.indexOf("", count)).flatMap((text): [string, string][] => (text.indexOf("=") > 0 ? [[text.slice(0, text.indexOf("=")), text.slice(text.indexOf("=") + 1)]] : []));
  return { file: kept.subarray(4, end).toString("utf8"), args: texts.slice(0, count), env: Object.fromEntries(env) };
}

/** Prints, for each process id given, the id and what `KERN_PROCARGS2` gives of the process, in hexadecimal. It is the system's Perl, since `/bin/ps` parts the arguments by spaces, which a path can hold. */
const PROCESS_SCRIPT = 'for my $pid (@ARGV) { my ($size, $kept) = (pack("Q", 1048576), "\\0" x 1048576); syscall(202, pack("iii", 1, 49, $pid + 0), 3, $kept, $size, 0, 0) == 0 and print "$pid ", unpack("H*", substr($kept, 0, unpack("Q", $size))), "\\n" }';

/** What `OWLERY_CLAUDE_SIGNATURE` holds in the place of `OWN_SIGNATURE`, or undefined where it holds none, and takes the variable out of `env`, so that no process started from it sees it. The suite's stand-ins for Claude Code are no files of Anthropic's. It is read from the environment the daemon was started with, which also names the login shell that names `claude`, and which no session writes. */
export function takeSignature(env: NodeJS.ProcessEnv): string | undefined {
  const signature = env.OWLERY_CLAUDE_SIGNATURE;
  delete env.OWLERY_CLAUDE_SIGNATURE;
  return signature ? signature : undefined;
}

/** What a program of the system's printed, or null where it failed or did not end in its time. */
function printed(program: string, args: readonly string[]): Promise<string | null> {
  return new Promise((done) => {
    execFile(program, args, { cwd: "/", env: { LC_ALL: "C" }, encoding: "utf8", timeout: READ_LIMIT_MS, killSignal: "SIGKILL", maxBuffer: 256 * 1024 * 1024 }, (error, stdout) => done(error === null ? stdout : null)).stdin?.end();
  });
}

/** The process `first` and every one it started that runs now, each with its parent's id, or null where the system gave no list. */
async function treeOf(first: number): Promise<Map<number, number> | null> {
  const listed = wholeList(await runPs(["-axo", "pid=,ppid="], { limitMs: READ_LIMIT_MS, env: { LC_ALL: "C" } }));
  if (listed === null) return null;
  const parents = new Map(listed.split("\n").map((line): [number, number] => line.trim().split(/\s+/).map(Number) as [number, number]));
  const tree = new Map([[first, parents.get(first) ?? 0]]);
  // A process can stand before the one that started it in the list, so it is gone through until it gives no other.
  for (let before = 0; before < tree.size; ) {
    before = tree.size;
    for (const [pid, parent] of parents) if (tree.has(parent)) tree.set(pid, parent);
  }
  return tree;
}

/** Where the launch's arguments stand among a process's, one after another, or -1. The first argument is the name it was started by. */
function launchAt(args: readonly string[], launch: readonly string[]): number {
  for (let at = 1; at + launch.length <= args.length; at += 1) if (launch.every((arg, index) => args[at + index] === arg)) return at;
  return -1;
}

/** The names a start by a shell adds or moves by itself, which say nothing of the program. */
const OF_A_SHELL = ["PWD", "OLDPWD", "SHLVL", "_", "PATH"];

/** Whether a path names a file. */
function isFile(path: string): boolean {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

/** Where the path in an argument begins: after the `=` of an option that holds its value, and at the start of any other. */
const pathIn = (arg: string): number => (arg.startsWith("-") ? arg.indexOf("=") + 1 : 0);

/** An argument a shim gave, with the file of the main checkout where it names one from the folder of the look, since it would name one of the worktree there. */
function ofMain(arg: string, main: string): string {
  const at = pathIn(arg);
  const file = resolve(main, arg.slice(at));
  return isFile(file) ? arg.slice(0, at) + file : arg;
}

/** The program that took the launch's arguments among the processes of a look: the one that holds them and none of whose children does. Null where none or more than one is so. `main` is the folder the look started in, and `given` its environment. */
export function programIn(tree: ReadonlyMap<number, number>, processes: ReadonlyMap<number, Process>, launch: readonly string[], main: string, given: Readonly<Record<string, string>>): Program | null {
  const held = [...processes].filter(([, { args }]) => launchAt(args, launch) >= 0);
  const last = held.filter(([pid]) => !held.some(([other]) => tree.get(other) === pid));
  if (last.length !== 1) return null;
  const [, { file, args, env }] = last[0]!;
  const at = launchAt(args, launch);
  const folders = (path: string | undefined): string[] => (path ?? "").split(":").filter((folder) => folder !== "");
  const before = folders(given.PATH);
  return {
    file: resolve(main, file),
    argv0: args[0]!,
    before: args.slice(1, at).map((arg) => ofMain(arg, main)),
    after: args.slice(at + launch.length).map((arg) => ofMain(arg, main)),
    env: Object.fromEntries(Object.entries(env).filter(([name]) => !(name in given) && !OF_A_SHELL.includes(name))),
    path: folders(env.PATH).filter((folder) => !before.includes(folder)).map((folder) => resolve(main, folder)),
  };
}

/** Ends every process of a look: each is asked to end, and what still runs after the grace is killed. Where the system gives no list of them, the group of the first one is ended. `ended` says whether the first one did already, whose id can then be another's. */
async function endLook(first: number, ended: boolean): Promise<void> {
  const tree = (await treeOf(first)) ?? new Map<number, number>();
  if (ended) tree.delete(first);
  const signalled = (signal: NodeJS.Signals | 0): boolean => {
    let any = false;
    for (const pid of [-first, ...tree.keys()]) {
      try {
        process.kill(pid, signal);
        any = true;
      } catch {
        // It ended.
      }
    }
    return any;
  };
  signalled("SIGTERM");
  for (const end = Date.now() + LOOK_GRACE_MS; Date.now() < end && signalled(0); ) await new Promise((done) => setTimeout(done, 20));
  signalled("SIGKILL");
}

/** What a look is given: the arguments of a launch that ask for no turn, the environment of a session, the line that opens its input, and which line of its output answers that one. */
export interface Look {
  args: readonly string[];
  env: Record<string, string>;
  opens: string;
  answers: (line: string) => boolean;
}

/** Why a look read no program. */
class NotRead extends Error {}

/** Starts the file in `main` and reads the program it became, once it answers. It throws a `NotRead` that says why it read none that macOS names by `signature`. */
async function look(file: string, main: string, { args, env, opens, answers }: Look, limitMs: number, signature: string): Promise<Program> {
  const child = spawn(file, args, { cwd: main, env, stdio: ["pipe", "pipe", "pipe"], detached: true });
  // A process that ended early closes its input; its exit says so.
  child.stdin.on("error", () => {});
  let said = "";
  child.stderr.setEncoding("utf8").on("data", (text: string) => (said = (said + text).slice(-2000)));
  let limit: NodeJS.Timeout | undefined;
  try {
    await new Promise<void>((done, refuse) => {
      const last = (): string => said.trim().split("\n").pop() ?? "";
      limit = setTimeout(() => refuse(new NotRead(`it gave no answer in ${String(limitMs / 1000)} seconds to the handshake that opens a session`)), limitMs);
      child.once("error", (error) => refuse(new NotRead(`it did not start: ${error.message}`)));
      // The streams have ended at a `close`, so the last line it wrote is read.
      child.once("close", () => refuse(new NotRead(`it ended before it answered${last() === "" ? "" : `: ${last()}`}`)));
      createInterface({ input: child.stdout }).on("line", (line) => {
        if (answers(line)) done();
      });
      child.stdin.write(opens);
    });
    const tree = await treeOf(child.pid!);
    if (tree === null) throw new NotRead("macOS gave no list of the processes it started");
    const processes = new Map<number, Process>();
    for (const line of ((await printed("/usr/bin/perl", ["-e", PROCESS_SCRIPT, ...[...tree.keys()].map(String)])) ?? "").split("\n")) {
      const [pid, kept] = line.split(" ");
      const is = kept === undefined ? null : processOf(Buffer.from(kept, "hex"));
      if (is !== null) processes.set(Number(pid), is);
    }
    const program = programIn(tree, processes, args, main, env);
    if (program === null) throw new NotRead("macOS shows no one program of it that took Owlery's arguments");
    // Its arguments and its answer are what a shim can hold too; its signature is not.
    if (!(await isClaudeCode(program.file, signature))) throw new NotRead(`macOS did not name ${program.file}, the program that took Owlery's arguments, as Claude Code's own`);
    for (const path of [program.file, ...[...program.before, ...program.after].map((arg) => arg.slice(pathIn(arg)))]) if (path.startsWith("/") && (await fileOutside(path)) !== path) throw new NotRead(`it leads to ${path}, which stands in a linked git worktree`);
    return program;
  } finally {
    clearTimeout(limit);
    if (child.pid !== undefined) await endLook(child.pid, child.exitCode !== null || child.signalCode !== null);
    child.stdin.destroy();
    child.stdout.destroy();
    child.stderr.destroy();
  }
}

/** Each file macOS named as Claude Code's own, by what the disk says of the file, so a file is checked again once it changed. One it did not name is asked about anew, since a check that did not end in its time says nothing of the file. */
const signed = new Set<string>();

/** Whether macOS names the file as Claude Code's own by its signature. */
export async function isClaudeCode(file: string, signature = OWN_SIGNATURE): Promise<boolean> {
  let key: string;
  try {
    const { dev, ino, size, mtimeNs, ctimeNs } = statSync(file, { bigint: true });
    key = [signature, dev, ino, size, mtimeNs, ctimeNs].join(" ");
  } catch {
    return false;
  }
  if (!signed.has(key) && (await printed("/usr/bin/codesign", ["--verify", `-R=${signature}`, file])) !== null) signed.add(key);
  return signed.has(key);
}

/** What a person is told of a `claude` Owlery starts only as Claude Code's own file, and of how they give it one. */
const WAY_ON = "Owlery starts a claude that is Claude Code's own file, or a link to it, as it stands: put one into a folder of the login shell's PATH before it, or, where that shell has an alias named claude, give the alias the path of one";

/** The folder a look starts in for a session in `cwd`: the main checkout of its repository, the person's home where Owlery knows none, or null where `cwd` stands in no linked worktree and in no repository that Owlery made from a main checkout, and the session needs no look. */
export async function lookedFrom(cwd: string, env: NodeJS.ProcessEnv): Promise<string | null> {
  const start = await startOf(cwd);
  if (start.first.length === 0) return null;
  return start.cwd === "/" ? homeFolder(env) : start.cwd;
}

/**
 * The program a session starts for the file the login shell names as `claude`,
 * by the rule at the head of this file, with `main` as `lookedFrom` gives it.
 * It throws a sentence that names the file, says why no program of it could be
 * read, and gives the way on.
 */
export async function programFor(file: string, main: string | null, asks: Look, { limitMs = LOOK_LIMIT_MS, signature = OWN_SIGNATURE }: { limitMs?: number; signature?: string } = {}): Promise<Program> {
  if (main === null || (await isClaudeCode(file, signature))) return asItIs(file);
  try {
    return await look(file, main, asks, limitMs, signature);
  } catch (error) {
    if (!(error instanceof NotRead)) throw error;
    throw new Error(`Owlery could not read which program ${file} starts, so it starts none in the worktree, where a file of the worktree could choose it: ${error.message}. ${WAY_ON}`);
  }
}

/**
 * The file Owlery starts for the one the login shell names as `claude`: the
 * file itself, or where the way to it comes to a linked worktree, the one at
 * its place in the main checkout of that worktree's repository. It throws a
 * sentence where no file stands there.
 */
export async function claudeFile(named: string): Promise<string> {
  const file = await fileOutside(named);
  if (file === named || (file !== null && isFile(file))) return file;
  throw new Error(`Owlery does not start ${named}, the claude of the login shell, since it leads into a linked git worktree and no claude stands at its place in the main checkout. ${WAY_ON}`);
}
