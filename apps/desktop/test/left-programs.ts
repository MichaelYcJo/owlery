// The programs a run of the suite leaves at work where a signal ends it, as
// stand-ins: an app, the daemon the app started, which stands in a session of
// its own as Owlery's does, and a program of the system's the daemon started,
// of which the system shows no environment and whose arguments name nothing.
// The app and the daemon name the folder of their run in their environment
// alone. Each writes its id into the case's folder and ends once that folder
// is gone. The cases that read what ends them stand in
// `test/suite-ends.test.ts`, which hands the ending these processes, and in
// `test/suite-ended-runs.test.ts`, whose launchers end them. A launcher that
// asks for slots reads the machine for what killed launchers left, so a case
// that starts one loads `READS_OWN` into it, and neither what other runs left
// nor a break of the ending reaches past the case.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { until } from "./waits";

/** The app: it starts the daemon and then says that it is ready. At `SIGTERM` it ends, and with `RESTARTS` it first starts a daemon anew, as an app does whose daemon ended, which starts nothing. */
const APP = [
  'const { spawn } = require("node:child_process");',
  'const { existsSync, writeFileSync } = require("node:fs");',
  'const { join } = require("node:path");',
  "const out = process.env.LEFT;",
  'const daemon = (name) => spawn(process.execPath, [join(__dirname, "daemon.cjs"), name], { detached: true, stdio: "ignore" }).unref();',
  'process.on("SIGTERM", () => {',
  '  if (process.env.RESTARTS) daemon("again");',
  "  process.exit(0);",
  "});",
  'writeFileSync(join(out, "app.pid"), String(process.pid));',
  'daemon("daemon");',
  "setInterval(() => existsSync(out) || process.exit(0), 50);",
].join("\n");

/** The daemon, which its one argument names: the first one starts `/bin/sleep` with an empty environment. At `SIGTERM` it says so and ends after `ENDS_AFTER_MS`, at once where that is unset, and never where it is `never`. */
const DAEMON = [
  'const { spawn } = require("node:child_process");',
  'const { existsSync, writeFileSync } = require("node:fs");',
  'const { join } = require("node:path");',
  "const [, , name] = process.argv;",
  "const { LEFT: out, ENDS_AFTER_MS: after } = process.env;",
  'process.on("SIGTERM", () => {',
  '  if (existsSync(out)) writeFileSync(join(out, name + ".asked"), "");',
  '  if (after !== "never") setTimeout(() => process.exit(0), Number(after ?? 0));',
  "});",
  "writeFileSync(join(out, name + \".pid\"), String(process.pid));",
  'if (name === "daemon") writeFileSync(join(out, "system.pid"), String(spawn("/bin/sleep", ["300"], { detached: true, stdio: "ignore", env: {} }).pid));',
  "setInterval(() => existsSync(out) || process.exit(0), 50);",
].join("\n");

/** What stands of the programs once all of them run, by the names of their files in the case's folder. */
export const LEFT = ["app", "daemon", "system"];

/** Writes the programs into the case's folder `out`, and gives the shell command that starts the app beside the shell. It runs in an environment that names `out` in `LEFT`. */
export function leftPrograms(out: string): string {
  writeFileSync(join(out, "app.cjs"), APP);
  writeFileSync(join(out, "daemon.cjs"), DAEMON);
  return `ELECTRON_RUN_AS_NODE=1 "${process.execPath}" "$LEFT/app.cjs" > /dev/null 2>&1 &`;
}

/** The id of each program that has written one into `out`, by its name. */
export function idsIn(out: string): Record<string, number> {
  if (!existsSync(out)) return {};
  const written = readdirSync(out).filter((name) => name.endsWith(".pid")).map((name) => [name.slice(0, -".pid".length), Number(readFileSync(join(out, name), "utf8"))] as const);
  return Object.fromEntries(written.filter(([, pid]) => pid > 1));
}

/** Waits until the programs of `out` all run, and gives their ids. */
export function allRun(out: string): Promise<Record<string, number>> {
  return until(
    () => {
      const ids = idsIn(out);
      return LEFT.every((name) => ids[name] !== undefined) ? ids : undefined;
    },
    "the ids of the app, its daemon and the program the daemon started",
  );
}

/**
 * The text of a module loaded into a launcher first. The launcher's readings
 * of the machine then show the launcher itself and the processes whose ids
 * stand in files named `<name>.pid` in the folders the variables `LEFT`, `OUT`
 * and `READS` name, and no other, and it signals no other.
 */
export const READS_OWN = [
  "{",
  '  const { existsSync, readdirSync, readFileSync } = require("node:fs");',
  '  const children = require("node:child_process");',
  '  const { join } = require("node:path");',
  "  const { execFile } = children;",
  "  const kill = process.kill.bind(process);",
  "  const own = () => {",
  "    const folders = [process.env.LEFT, process.env.OUT, process.env.READS].filter((folder) => folder && existsSync(folder));",
  '    return new Set([String(process.pid), ...folders.flatMap((folder) => readdirSync(folder).filter((name) => name.endsWith(".pid")).map((name) => readFileSync(join(folder, name), "utf8").trim()))]);',
  "  };",
  "  children.execFile = (file, args, options, done) => {",
  '    if (file !== "/bin/ps") return execFile(file, args, options, done);',
  "    return execFile(file, args, options, (error, printed) => {",
  "      const ids = own();",
  '      done(error, printed.split("\\n").filter((line) => ids.has(/^\\s*(\\d+)/.exec(line)?.[1])).join("\\n"));',
  "    });",
  "  };",
  "  process.kill = (pid, signal) => {",
  '    if (signal !== 0 && !own().has(String(pid))) throw new Error("The launcher signals process " + pid + ", which is not the case\'s.");',
  "    return kill(pid, signal);",
  "  };",
  '  require("node:module").syncBuiltinESMExports();',
  "}",
].join("\n");

/** Whether a process runs: one that has exited and that its parent has not read yet does not. */
export function stillRuns(pid: number): boolean {
  try {
    return !execFileSync("/bin/ps", ["-o", "stat=", "-p", String(pid)], { encoding: "utf8" }).trim().startsWith("Z");
  } catch {
    // `/bin/ps` exits with 1 where no process holds the id.
    return false;
  }
}

/** The names of the programs of `out` that still run, in the order of the alphabet. */
export function stillIn(out: string): string[] {
  return Object.entries(idsIn(out)).filter(([, pid]) => stillRuns(pid)).map(([name]) => name).sort();
}

/** Ends each program of `out` that still runs, for a case that failed before they ended. */
export function endPrograms(out: string): void {
  for (const pid of Object.values(idsIn(out)))
    if (stillRuns(pid))
      try {
        process.kill(pid, "SIGKILL");
      } catch {
        // It ended meanwhile.
      }
}
