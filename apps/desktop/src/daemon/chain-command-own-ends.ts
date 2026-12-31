// The chain command's subcommands that end with an exit code of their own
// and print no JSON: `ask`, which the bundle's hook on `AskUserQuestion`
// runs, and `run`, the runner of heavy commands, with the turn on the
// machine the runner and `gate` take (`inTurn`) and what each says while it
// waits. What each reads of where it runs is `chain-command-here.ts`'s.
import { type ChildProcess, spawn } from "node:child_process";
import { constants } from "node:os";
import { basename, join, relative } from "node:path";
import { roundNumber } from "./chain/record-names";
import { watchMemory } from "./command-memory";
import { ROUTING_FILE, workItemDirectories } from "./decision-record";
import { routingAnswer } from "./routing-declaration";
import { shellQuote } from "./hooks";
import type { TurnPlace } from "./machine-turns";
import { listed } from "./record-blocks";
import { ROOT } from "../shared/protocol-repository";
import { heavyCommandsOf } from "./records-migration";
import { repositoryFileText } from "./repository-file";
import { type Ran, type RunEnd, type TurnRequest, takeTurn } from "./turn-socket";
import { type CommandContext, type CommandEnd, USAGE, gitSays, parsed, turnSocket } from "./chain-command-here";
import { routeStanding } from "./chain-command-setup";
import { END_SIGNALS, type EndSignal, type SignalTarget } from "./chain-command-signals";
import { type HeavyFolder, heavyFolder } from "./gate-folder";
import { removeLeftFolders } from "./gate-folders-left";

/** The words a question opens with to pass `ask` under `Automation` `yes`, with the reason after them. It is the one form `ask` reads. */
export const NO_DEFAULT = "No default can be taken: ";

/** The text of each question an `AskUserQuestion` call asks, from the JSON a `PreToolUse` hook's command is handed on its input, or null where the input is no such event: no JSON object, one whose `tool_input.questions` is no list, or a list with an entry that holds no text under `question`. */
function questionsAsked(input: string): string[] | null {
  let event: unknown;
  try {
    event = JSON.parse(input);
  } catch {
    return null;
  }
  const questions = (event as { tool_input?: { questions?: unknown } } | null)?.tool_input?.questions;
  if (!Array.isArray(questions)) return null;
  const texts = questions.map((entry) => (entry as { question?: unknown } | null)?.question);
  return texts.every((text): text is string => typeof text === "string") ? texts : null;
}

/**
 * Answers the bundle's hook on an `AskUserQuestion` call, by its exit code
 * as Claude Code reads a hook's command: 0 lets the call through, and 2
 * refuses it and hands the session what the command wrote to its error
 * output. It refuses where the `routing.md` of the one directory that names
 * the worktree's branch answers `Automation` `yes`, unless a question of the
 * call opens with `NO_DEFAULT` and a reason. Where HEAD names no branch,
 * and where no directory or more than one names the branch, it reads the
 * route that stands as `start` does (`chain-command-setup.ts#routeStanding`), and refuses the same
 * way under a route left to the orchestrator, with a sentence that says
 * where the question's row goes once `start` has made the directory. It
 * lets every other call through: outside a worktree, where no route stands
 * there, the route question itself among them, under another route, where
 * no daemon answers, and where the routing holds no such row or another
 * answer. An input it cannot read as the call's event is named as not read,
 * with exit code 1, which refuses nothing. It does not judge whether a
 * question is the person's to answer: the form makes the session write why
 * no default can be taken.
 */
export async function ask(context: CommandContext, args: readonly string[]): Promise<CommandEnd> {
  parsed(args, []);
  const through: CommandEnd = { code: 0, out: "", err: "" };
  const worktree = await gitSays(context.cwd, ["rev-parse", "--show-toplevel"]);
  if (worktree === null || worktree === "") return through;
  const branch = await gitSays(worktree, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  const directories = branch === null || branch === "" ? [] : workItemDirectories(worktree, branch);
  const [directory] = directories;
  let why: string;
  if (directory !== undefined && directories.length === 1) {
    if (routingAnswer(repositoryFileText(join(directory, ROUTING_FILE)) ?? "", "Automation") !== "yes") return through;
    const inside = relative(worktree, directory);
    why = `${inside}/${ROUTING_FILE} answers \`Automation\` \`yes\`, so this run does not stop for a question. Go on with the question's default, and write the question with that default as a row of ${inside}/frame/questions.md.`;
  } else {
    const standing = await routeStanding(context, worktree);
    if (standing.is !== "stands" || standing.answer === "direct" || standing.answer.route !== "left") return through;
    why = "The person left this work item's route to the orchestrator, so this run does not stop for a question. Go on with the question's default, and once `start` has made the work item's directory, write the question with that default as a row of its frame/questions.md.";
  }
  const questions = questionsAsked(context.input === undefined ? "" : await context.input());
  if (questions === null) return { code: 1, out: "", err: "The input of `ask` is not the event of an `AskUserQuestion` call, a JSON object whose `tool_input.questions` holds each question's text, so `ask` decides nothing on it.\n" };
  if (questions.some((question) => question.startsWith(NO_DEFAULT) && question.slice(NO_DEFAULT.length).trim() !== "")) return through;
  return { code: 2, out: "", err: `${why} Where no default can be taken, ask again with the question opening \`${NO_DEFAULT}\` and the reason after those words.\n` };
}

/** The exit code of a refusal of the runner's, which runs no command: a run with no name, words not after `--`, a folder in no worktree, and a name the repository does not hold. 64 is the code of a usage error, so it is told apart from a command's own failure. */
export const RUN_REFUSED = 64;

/** What the runner and `gate` say while a command waits for its turn on the machine. */
export function waitingSays(name: string, ahead: number): string {
  return `${name} waits for the machine (${String(ahead)} ahead).`;
}

/** What the runner and `gate` say where no daemon answers the ask for a turn. */
export function noDaemonSays(name: string): string {
  return `No daemon of Owlery answered, so ${name} runs now without waiting its turn on the machine.`;
}

/** What the runner and `gate` say where the daemon ended while the command waited for its turn. */
export function daemonEndedSays(name: string): string {
  return `Owlery's daemon ended while ${name} waited, so it runs now without waiting its turn on the machine.`;
}

/**
 * Takes a turn on the machine for a command, saying how many go before it
 * each time the daemon says so, and gives what ends the turn. Where no
 * daemon answers, and where the daemon ends before the turn comes, it says
 * so in one sentence and gives a turn of nothing: the command runs at once.
 */
export async function inTurn(context: CommandContext, request: TurnRequest): Promise<{ load: number | null; end: (run?: RunEnd) => Promise<Ran | null> }> {
  const taken = await takeTurn(turnSocket(context), request, (ahead) => context.say(waitingSays(request.name, ahead)));
  if (taken.held) return taken;
  context.say(taken.why === "no daemon" ? noDaemonSays(request.name) : daemonEndedSays(request.name));
  return { load: null, end: () => Promise.resolve(null) };
}

/**
 * The place a command of the worktree waits in, as its committed records
 * give it: `review` where the one directory that names the branch holds a
 * review round's record at HEAD, `build` where it holds none, and
 * `outside` where HEAD names no branch, or no directory or more than one
 * names it.
 */
async function turnPlace(worktree: string): Promise<TurnPlace> {
  const branch = await gitSays(worktree, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  if (branch === null || branch === "") return "outside";
  const directories = workItemDirectories(worktree, branch);
  const [directory] = directories;
  if (directory === undefined || directories.length > 1) return "outside";
  const rounds = await gitSays(worktree, ["ls-tree", "--name-only", "HEAD", "--", `${relative(worktree, directory)}/trail/rounds/`]);
  return (rounds ?? "").split("\n").some((path) => roundNumber(basename(path)) !== null) ? "review" : "build";
}

/** Runs a command line with `/bin/sh -c` in the folder, with this process's input and output, hands its process to `started` once it is spawned, and gives its exit code, 128 and the signal's number where a signal ended it, and 127 where it did not start, with the peak memory of its process and its descendants (`command-memory.ts#watchMemory`). */
function runLine(command: string, cwd: string, env: NodeJS.ProcessEnv, memoryRead: ((bytes: number) => void) | undefined, started: (child: ChildProcess) => void): Promise<{ code: number; peakFootprint: number | null }> {
  return new Promise((done) => {
    const child = spawn("/bin/sh", ["-c", command], { cwd, env, stdio: "inherit" });
    started(child);
    const memory = watchMemory(child.pid, { onRead: memoryRead });
    child.once("error", () => done({ code: 127, peakFootprint: memory.stop() }));
    child.once("close", (code, signal) => done({ code: code ?? 128 + (signal === null ? 0 : constants.signals[signal]), peakFootprint: memory.stop() }));
  });
}

/** What the runner says where the folder of its command's run was not made, `why` being the second half of the sentence (`gate-folder.ts#heavyFolder`). */
export function heavyFolderNotMadeSays(name: string, why: string): string {
  return `${name} did not run and asked for no turn on the machine: ${why}.`;
}

/** The signals the runner keeps while it holds its command's folder (`keptSignals`). */
interface KeptSignals {
  /** Hands the kept signals the command's process once it is spawned. */
  started(child: ChildProcess): void;
  /** The signal that ended the run before its command started, or null where none came. */
  left(): EndSignal | null;
  /** Takes the handlers off. */
  off(): void;
}

/**
 * Keeps an interrupt, `SIGTERM` and `SIGHUP` over `target`, the process in
 * the entry, from the making of the command's folder until `off`. Until the
 * command's process is spawned, the first of them takes the handlers off,
 * removes the folder and then ends the runner by the same signal, as the
 * suite's launcher does before vitest starts, and `left` gives the signal.
 * Once it is spawned, an interrupt, which a terminal sends the command too,
 * is kept, so the runner waits for the command, and a `SIGTERM` or a `SIGHUP`
 * is sent on to the command's process, as the launcher sends them on to
 * vitest. A run given no target keeps no signal.
 */
function keptSignals(target: SignalTarget | undefined, folder: HeavyFolder): KeptSignals {
  let child: ChildProcess | null = null;
  let left: EndSignal | null = null;
  const listeners = new Map<EndSignal, () => void>();
  const off = (): void => {
    for (const [signal, listener] of listeners) target?.off(signal, listener);
    listeners.clear();
  };
  for (const signal of target === undefined ? [] : END_SIGNALS) {
    const listener = (): void => {
      if (child === null) {
        left = signal;
        off();
        void folder.remove().then(() => target?.raise(signal));
      } else if (signal !== "SIGINT") child.kill(signal);
    };
    listeners.set(signal, listener);
    target?.on(signal, listener);
  }
  return {
    started: (spawned) => {
      child = spawned;
    },
    left: () => left,
    off,
  };
}

/**
 * The runner of heavy commands: `run <name> [-- <words>]`. It looks the name
 * up in the worktree's `Heavy commands`, those of a root in the earlier form
 * where the worktree holds no records root (`records-migration.ts#heavyCommandsOf`),
 * makes the folder of the command's run (`gate-folder.ts#heavyFolder`),
 * takes a turn on the machine in the place the worktree's committed records
 * give (`turnPlace`), and runs the command line at the worktree's top, with
 * each word after `--` added as one word, with the session's own input and
 * output, and with the session's environment, in which `TMPDIR` names the
 * folder `tmp` of the run's folder. The folder's making begins the removal of
 * the folders earlier runs left in the same place, which neither the ask for
 * the turn nor the command waits for and which says each folder it removed,
 * and each it could not remove, on the error output
 * (`gate-folders-left.ts#removeLeftFolders`); the runner's process ends once
 * that removal has. The folder's file `command` says from the making on
 * whether the command was started and under which id
 * (`gate-folder.ts#COMMAND_FILE`), so a later removal keeps the folder of a
 * killed runner while its command goes on. From the folder's making to its
 * removal it keeps the signals `keptSignals` names. Once the command's process has
 * ended, whatever ended it, it ends the turn, then removes the folder with
 * all it holds, and exits with the command's exit code. It exits with
 * `RUN_REFUSED` and a sentence, making no folder and running nothing, for a
 * run it refuses, and with 1 and `heavyFolderNotMadeSays`, running nothing
 * and asking for no turn, where the folder was not made.
 */
export async function run(context: CommandContext, args: readonly string[]): Promise<CommandEnd> {
  const refused = (why: string): CommandEnd => ({ code: RUN_REFUSED, out: "", err: `${why.replace(/\n+$/u, "")}\n` });
  const [name = "", next, ...words] = args;
  if (name === "") return refused(`\`run\` takes the name of a heavy command the repository names.\n${USAGE}`);
  if (next !== undefined && next !== "--") return refused(`\`run\` takes the words it adds to the command after \`--\`.\n${USAGE}`);
  const worktree = await gitSays(context.cwd, ["rev-parse", "--show-toplevel"]);
  if (worktree === null || worktree === "") return refused(`${context.cwd} is in no worktree of a repository, and a heavy command runs at the top of the worktree whose records name it.`);
  const { root, commands } = heavyCommandsOf(worktree);
  const line = commands[name];
  const names = Object.keys(commands);
  if (line === undefined) return refused(`The repository names no heavy command "${name}" under "Heavy commands" of ${root ?? ROOT}/config.json. It names ${names.length === 0 ? "none" : listed(names)}.`);
  let folder: HeavyFolder;
  try {
    folder = heavyFolder(context.gateFolderParent);
  } catch (error) {
    return { code: 1, out: "", err: `${heavyFolderNotMadeSays(name, error instanceof Error ? error.message : String(error))}\n` };
  }
  const kept = keptSignals(context.signalTarget, folder);
  void removeLeftFolders(context.gateFolderParent, context.say);
  try {
    const turn = await inTurn(context, { folder: worktree, name, place: await turnPlace(worktree), alone: false });
    // The launcher sets ELECTRON_RUN_AS_NODE for the Node it runs this script with (`pane-chain.ts`). The command runs in the session's environment, which a pane gives without it (`pty.ts#terminalEnv`), so an Electron program it starts runs as Electron, and with the run's folder's `TMPDIR` in place of the session's.
    const env: NodeJS.ProcessEnv = { ...context.env, ...folder.variables };
    delete env.ELECTRON_RUN_AS_NODE;
    let ran: { code: number; peakFootprint: number | null } | undefined;
    try {
      // A signal that came while the command waited has removed the folder and ends the runner, which runs nothing then.
      const left = kept.left();
      if (left !== null) return { code: 128 + constants.signals[left], out: "", err: "" };
      folder.starting();
      ran = await runLine([line, ...words.map(shellQuote)].join(" "), worktree, env, context.memoryRead, (child) => {
        if (child.pid !== undefined) folder.started(child.pid);
        kept.started(child);
      });
      return { code: ran.code, out: "", err: "" };
    } finally {
      await turn.end(ran === undefined ? undefined : { exitCode: ran.code, peakFootprint: ran.peakFootprint });
    }
  } finally {
    await folder.remove();
    kept.off();
  }
}
