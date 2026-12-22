// The entry the build bundles into `dist/chain.js`: the chain command, run in
// the folder it is started in, with the arguments after the script's name.
// A pane's session starts it through the launcher `OWLERY_CHAIN` names, with
// Electron's Node. The role bundle is the folder the build put beside this
// script, as the daemon finds it beside its own. The command's input is read
// where a subcommand asks for it, which `ask` alone does, so no other
// subcommand waits on a terminal, and `run` hands it whole to the command it
// runs. A line the command says while it runs, as a wait for the machine,
// reaches the error output at once. The process's handlers of an interrupt,
// `SIGTERM` and `SIGHUP` stand while a run of `gate` stands
// (`chain-command-signals.ts#signalEnds`), and the command ends by the signal
// once what the run holds has ended and what it left is said, whether or not
// anyone still reads the error output. They stand too while `run` holds its
// heavy command's folder, which keeps them as its own rule states
// (`chain-command-own-ends.ts#run`). While neither does, a signal ends the
// command by the system's default action.
import { dirname, join } from "node:path";
import { chainCommand } from "./chain-command";
import { type SignalTarget, signalEnds } from "./chain-command-signals";

/** The version `package.json` holds, which the build writes in place of this name (build.mjs). */
declare const OWLERY_VERSION: string;

/** Writes one line to the error output at once. */
const say = (line: string): void => void process.stderr.write(`${line}\n`);

/** The process, as the signal ends of `gate` and the runner's kept signals read it. */
const signalTarget: SignalTarget = {
  on: (signal, listener) => process.on(signal, listener),
  off: (signal, listener) => process.off(signal, listener),
  // The signal is sent once what the error output holds has been written, since a write to a pipe on macOS ends later than its call.
  raise: (signal) => process.stderr.write("", () => process.kill(process.pid, signal)),
};

/** Writes the line of the first signal that ends a run of `gate`. From then on a failed write of an output ends nothing, since the reader can be gone, as a closed pane's is, and what the signal ends is still to end. */
const sayAtSignal = (line: string): void => {
  for (const stream of [process.stdout, process.stderr]) stream.on("error", () => undefined);
  say(line);
};

// Node opens the standard output at its first use, and the open of a terminal that has closed can wait for ever, with no timer or signal handler of this process running meanwhile. So it is opened here, before a handler of `SIGHUP` stands: until then the hang-up ends the command by the system's default action. The error output needs no such line, since Electron's Node has it open before this script runs.
void process.stdout;

chainCommand(process.argv.slice(2), {
  cwd: process.cwd(),
  env: process.env,
  bundleDir: process.argv[1] === undefined ? undefined : join(dirname(process.argv[1]), "bundle"),
  version: OWLERY_VERSION,
  now: Date.now,
  say,
  signals: signalEnds(signalTarget, sayAtSignal),
  signalTarget,
  input: async () => {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
    return Buffer.concat(chunks).toString("utf8");
  },
}).then(
  (end) => {
    process.stdout.write(end.out);
    process.stderr.write(end.err);
    process.exitCode = end.code;
  },
  (error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  },
);
