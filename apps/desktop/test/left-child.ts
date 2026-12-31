// A check's command that runs a Node program, which writes where its
// temporary folder and its notes file stand and leaves a child running past
// the run, as a case of a suite cut short leaves one (#604). The cases of the
// daemon's chain and of the chain command that read the run's folder run it,
// and read the child's arguments as the machine's `ps` prints them.
import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** The program: it writes a script into its temporary folder and starts it detached, in a group of its own, so no stop of the run's group reaches it, and with an empty environment, so nothing shows that the run started it on any machine: macOS hides the environment of `/bin/sh` only where System Integrity Protection is on (#1848). The child waits while the case's folder stands, so it never outlives the case. The program waits, for 30 s at most, until the child has read its script and written `started` into the case's folder, so a run that removes its folder as soon as the command ends cannot remove the script before the child has opened it, as a loaded machine let it. */
const PROGRAM = [
  'const { spawn } = require("node:child_process");',
  'const { existsSync, writeFileSync } = require("node:fs");',
  'const { tmpdir } = require("node:os");',
  'const { join } = require("node:path");',
  "const out = process.argv[2];",
  'const script = join(tmpdir(), "left.sh");',
  "writeFileSync(script, ': > \"$1/started\"; while [ -d \"$1\" ]; do sleep 0.05; done\\n');",
  'const child = spawn("/bin/sh", [script, out], { detached: true, stdio: "ignore", env: {} });',
  "child.unref();",
  'const started = join(out, "started");',
  "const until = Date.now() + 30000;",
  "while (!existsSync(started) && Date.now() < until) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10);",
  'writeFileSync(join(out, "left.json"), JSON.stringify({ tmp: tmpdir(), notes: process.env.OWLERY_GATE_NOTES, child: child.pid }));',
  "",
].join("\n");

/** The temporary folder a run of a check's command is handed: the folder `tmp` of a run's folder under `/tmp`, by its real path, named `owlery-gate-`, the id of the case's own process, which made it as the daemon or the chain command the case runs, a hyphen and the six characters the system picks (H1, S6 of #604, H1 of #615). */
export const RUN_TMP = new RegExp(`^${realpathSync("/tmp")}/owlery-gate-${String(process.pid)}-[A-Za-z0-9]{6}/tmp$`, "u");

/** Writes the program into the case's folder `out` and gives the command that runs it in Electron's Node, whose child waits while `out` stands. */
export function leavingCommand(out: string): string {
  const program = join(out, "leaves.cjs");
  writeFileSync(program, PROGRAM);
  return `ELECTRON_RUN_AS_NODE=1 "${process.execPath}" "${program}" "${out}"`;
}

/** What the program wrote into `out`: its temporary folder, the file `OWLERY_GATE_NOTES` named, and its child's id. */
export function leftIn(out: string): { tmp: string; notes: string; child: number } {
  return JSON.parse(readFileSync(join(out, "left.json"), "utf8")) as { tmp: string; notes: string; child: number };
}

/** The command line and arguments of a process as the machine's `ps` prints them. */
export function commandLine(pid: number): string {
  return execFileSync("ps", ["-o", "command=", "-p", String(pid)], { encoding: "utf8" }).trim();
}

/** The paragraph above the run block of a gate's record that says what the run left running: the one above the paragraph of where the check ran, which stands directly above the block. A case compares it by itself and hands it to `expect` as the message too, so a failure's first line holds it whole, and whatever keeps that line keeps what the record says. */
export function aboveRunBlock(record: string): string | undefined {
  const paragraphs = record.split("\n\n");
  return paragraphs[paragraphs.findIndex((paragraph) => paragraph.startsWith("```aicd\nrun: ")) - 2];
}

/** Ends the child by its id, where it still runs. */
export function endChild(pid: number): void {
  try {
    process.kill(pid);
  } catch {
    // It has ended already.
  }
}
