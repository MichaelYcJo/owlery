// What a daemon's process has started, read and ended from outside the thread
// its code runs on, for the end of a daemon whose thread a call holds
// (`held-stop.ts`). The list is what `/bin/ps` gives of the processes whose
// parent is the daemon's, so it holds each git, `gh`, pane and headless session
// alike, and nothing the daemon would have to say of them. A git that removes
// a worktree or makes one is left to end by itself, since one cut in the
// middle leaves a folder that no git command removes. A making counts
// whole, since nothing here tells one that takes back what it wrote.
import { execFile } from "node:child_process";
import { commandAt } from "./submodule-pointers";

/** How long, in milliseconds, `/bin/ps` may take to give the list. */
export const LIST_LIMIT_MS = 2000;

/** How long, in milliseconds, after the SIGHUP and the SIGTERM each process of the list is sent SIGKILL. */
export const CHILDREN_GRACE_MS = 1000;

/** How much `/bin/ps` may print: every process of the machine with its whole command line. */
const PRINTED_BYTES = 64 * 1024 * 1024;

/** One process a daemon's process started: its id; its parent's, which is the daemon's; whether it leads a process group; the name of its program alone, as the system keeps it; and whether it is a git that deletes a worktree's files. */
export interface DaemonChild {
  pid: number;
  parent: number;
  leads: boolean;
  name: string;
  deletes: boolean;
}

/** What one run of `/bin/ps` printed and its own id, or null where it gave nothing in the time. */
function ps(columns: string, limitMs: number): Promise<{ own: number | undefined; lines: string[] } | null> {
  return new Promise((resolve) => {
    const child = execFile("/bin/ps", ["-axww", "-o", columns], { encoding: "utf8", timeout: Math.max(1, Math.ceil(limitMs)), killSignal: "SIGKILL", maxBuffer: PRINTED_BYTES }, (error, stdout) => {
      resolve(error === null ? { own: child.pid, lines: stdout.split("\n") } : null);
    });
  });
}

/** The shells a `git` that is a script runs in, by the names the system keeps. */
const SHELLS = ["sh", "bash", "zsh", "dash"];

/**
 * Whether a process is a `git worktree remove` or a `git worktree add`, by the
 * name the system keeps of its program and its command line: git itself, or a
 * shell that runs a script of the name `git`, as a person's `PATH` can hold. A
 * program that only names such a command in its arguments is none. The words
 * are parted at spaces, so a command after an option whose value holds one is
 * not found, but for the `-C <folder>` that Owlery gives a git before its
 * other arguments (`worktree-starts.ts`). Where the folder's name ends is not
 * known there, so a git that names one of the two anywhere after it counts.
 */
export function deletesFiles(name: string, command: string): boolean {
  const args = name === "git" ? /^(?:.*?\/)??git (.*)$/su.exec(command)?.[1] : SHELLS.includes(name) ? /^\S+ (?!-)(?:.*?\/)??git (.*)$/su.exec(command)?.[1] : undefined;
  if (args === undefined) return false;
  const words = args.replace(/^-C \/.*? (?=worktree (?:remove|add)(?: |$))/su, "").split(" ");
  const at = commandAt(words);
  return words[at] === "worktree" && ["remove", "add"].includes(words[at + 1] ?? "");
}

/**
 * The processes that run now and whose parent is the process `parent`, in the
 * order of `/bin/ps`, without the readings' own, or null where `/bin/ps` gave
 * nothing within `limitMs`, `LIST_LIMIT_MS` where none is given.
 */
export async function childrenOf(parent: number, limitMs = LIST_LIMIT_MS): Promise<DaemonChild[] | null> {
  // A name can hold spaces, as a command line does, so each stands last in a reading of its own.
  const [listed, named] = await Promise.all([ps("pid=,ppid=,pgid=,stat=,command=", limitMs), ps("pid=,ucomm=", limitMs)]);
  if (listed === null || named === null) return null;
  const names = new Map(named.lines.flatMap((line) => {
    const [, pid = "", name = ""] = /^\s*(\d+)\s+(.*?)\s*$/u.exec(line) ?? [];
    return pid === "" ? [] : [[Number(pid), name] as const];
  }));
  return listed.lines.flatMap((line) => {
    const [, pid = "", ppid = "", group = "", state = "", command = ""] = /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\S+)\s*(.*)$/u.exec(line) ?? [];
    // A process that has exited stands in the list with the state `Z` until its parent asks for its end.
    if (Number(ppid) !== parent || state.startsWith("Z") || [listed.own, named.own].includes(Number(pid))) return [];
    // One that started between the two readings has no name here, and its end is the same.
    const name = names.get(Number(pid));
    return [{ pid: Number(pid), parent: Number(ppid), leads: pid === group, name: name ?? "a program", deletes: deletesFiles(name ?? "git", command) }];
  });
}

/** Sends a process of the list a signal, and its whole group where it leads one. */
function signals({ pid, leads }: DaemonChild, name: NodeJS.Signals): void {
  try {
    // The negative id names the group the process leads.
    process.kill(leads ? -pid : pid, name);
  } catch {
    // It has ended.
  }
}

/**
 * Ends the processes that the process `parent` started, as `childrenOf` lists
 * them, but the gits that delete: SIGHUP and then SIGTERM to each, to its
 * process group where it leads one, and `CHILDREN_GRACE_MS` later SIGKILL,
 * also to what `again` lists then. A pane's shell ignores SIGTERM, and at the
 * hangup it writes its history and ends the jobs it holds, as at a stop in
 * order. It gives the names of what it ended, each once.
 *
 * It throws and signals nothing where the list holds a process of another
 * parent, and passes over such a list of `again`, so a fault in the listing
 * ends no program that is not the daemon's.
 */
export async function endChildren(parent: number, children: readonly DaemonChild[], again: () => Promise<DaemonChild[] | null> = () => Promise.resolve(null)): Promise<string[]> {
  const its = (list: readonly DaemonChild[]): boolean => list.every((child) => child.parent === parent);
  if (!its(children)) throw new Error("the list of what a process started holds a process of another parent");
  const ended = children.filter(({ deletes }) => !deletes);
  for (const name of ["SIGHUP", "SIGTERM"] as const) for (const child of ended) signals(child, name);
  await new Promise((resolve) => setTimeout(resolve, CHILDREN_GRACE_MS));
  const later = (await again()) ?? [];
  ended.push(...(its(later) ? later : []).filter(({ pid, deletes }) => !deletes && !ended.some((one) => one.pid === pid)));
  for (const child of ended) signals(child, "SIGKILL");
  return [...new Set(ended.map(({ name }) => name))];
}
