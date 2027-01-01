// layer: process
// Whether the Mac's screen is locked, as the launcher reads it before it runs
// a built-app file (`scripts/screen-lock.mjs`, issue #496). No case locks the
// screen of the Mac it runs on or reads whether it is: each reads the text
// `ioreg` prints for a state, handed to the reading or printed by a stand-in
// for `ioreg` that stands first on PATH. The cases of the launcher start it in
// a process of its own, on a turn of the case's own, with a stand-in for
// Electron that says when vitest would start.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { filesByLayer } from "../scripts/layers.mjs";
import { LOCKED_SAYS, lockedIn, screenLocked } from "../scripts/screen-lock.mjs";
import { electronAt } from "./electron-stand-in";
import { READS_OWN, stillRuns } from "./left-programs";
import { ownPath } from "./own-repository";
import { standIn } from "./stand-ins";
import { APP_DIR, cleanups, CORES, freePorts, until } from "./suite-ports";

const LAUNCHER = realpathSync(ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename));

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-screen-lock-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** One session as `ioreg` prints it, with `keys` before the ones every session holds. */
const session = (keys: string): string => `{${keys}"kSCSecuritySessionID"=100023,"kCGSSessionSystemSafeBoot"=No,"kCGSSessionIDKey"=257,"kCGSSessionUserNameKey"="person","CGSSessionUniqueSessionUUID"="8B43A05A-0000-0000-0000-000000000000"}`;
/** The keys of a session that stands on the console with its login done. */
const ON_CONSOLE = '"kCGSSessionOnConsoleKey"=Yes,"kCGSessionLoginDoneKey"=Yes,';
/** What a session says of itself while its screen is locked. */
const IS_LOCKED = '"CGSSessionScreenIsLocked"=Yes,';
/** What `ioreg` prints of the registry's root, where the console is locked or not, with the sessions given. */
const printed = (locked: "Yes" | "No", sessions: string[]): string =>
  ["+-o Root  <class IORegistryEntry, id 0x100000100, retain 35>", "    {", '      "IOKitBuildVersion" = "Darwin Kernel Version 25.6.0"', '      "IOConsoleUsersSeed" = <0200000000000000>', `      "IOConsoleLocked" = ${locked}`, `      "IOConsoleUsers" = (${sessions.join(",")})`, '      "IOKitDiagnostics" = {"Instance allocation"=15503040,"Classes"={"IOService"=1}}', "    }", "", ""].join("\n");

const LOCKED = printed("Yes", [session(`${IS_LOCKED}"CGSSessionScreenLockedTime"=1798660000,${ON_CONSOLE}`)]);
const UNLOCKED = printed("No", [session(ON_CONSOLE)]);

describe("the reading of the lock", () => {
  it("says locked for the text of a locked screen, and for no other", () => {
    expect(lockedIn(LOCKED)).toBe(true);
    // A second person is logged in, and the one on the console locked the screen.
    expect(lockedIn(printed("Yes", [session(`${IS_LOCKED}"kCGSSessionOnConsoleKey"=No,"kCGSessionLoginDoneKey"=Yes,`), session(`${IS_LOCKED}${ON_CONSOLE}`)]))).toBe(true);
    const others = {
      unlocked: UNLOCKED,
      "the login window, with no session": printed("Yes", []),
      "the login window, in a session whose login is not done": printed("Yes", [session('"kCGSSessionOnConsoleKey"=Yes,"kCGSessionLoginDoneKey"=No,')]),
      "a session whose login is not done, though it says that its screen is locked": printed("Yes", [session(`${IS_LOCKED}"kCGSSessionOnConsoleKey"=Yes,"kCGSessionLoginDoneKey"=No,`)]),
      "the login window, over the session of a person who is off the console": printed("Yes", [session('"kCGSSessionOnConsoleKey"=Yes,"kCGSessionLoginDoneKey"=No,'), session('"kCGSSessionOnConsoleKey"=No,"kCGSessionLoginDoneKey"=Yes,')]),
      "an open screen, beside the session of a person off the console whose screen is locked": printed("Yes", [session(`${IS_LOCKED}"kCGSSessionOnConsoleKey"=No,"kCGSessionLoginDoneKey"=Yes,`), session(ON_CONSOLE)]),
      "an open screen as the system goes to sleep": printed("Yes", [session(ON_CONSOLE)]),
      "a lock whose time has not come": printed("No", [session(`${IS_LOCKED}${ON_CONSOLE}`)]),
      "a system that lists neither": '+-o Root  <class IORegistryEntry>\n    {\n      "IOKitBuildVersion" = "Darwin"\n    }\n',
      nothing: "",
    };
    expect(Object.entries(others).filter(([, text]) => lockedIn(text))).toEqual([]);
  });

  it("reads the text of the first `ioreg` on PATH, and is false where it fails, is missing or does not answer in time, and starts none on another system", async () => {
    const at = folder();
    const reads = (body: string, on: Parameters<typeof screenLocked>[0] = {}): Promise<boolean> => {
      standIn(join(at, "ioreg"), body);
      return screenLocked({ env: { ...process.env, PATH: `${at}:/usr/bin:/bin`, OUT: at }, ...on });
    };
    writeFileSync(join(at, "locked"), LOCKED);
    writeFileSync(join(at, "unlocked"), UNLOCKED);
    expect(await reads('printf "%s\\n" "$@" > "$OUT/asked"; cat "$OUT/locked"')).toBe(true);
    // The root of the registry alone, each property on one line.
    expect(readFileSync(join(at, "asked"), "utf8").trim().split("\n")).toEqual(["-r", "-n", "Root", "-d", "1", "-w", "0"]);
    expect(await reads('cat "$OUT/unlocked"')).toBe(false);
    expect(await reads('cat "$OUT/locked"; exit 1')).toBe(false);
    expect(await reads(': > "$OUT/started"; cat "$OUT/locked"', { platform: "linux" })).toBe(false);
    expect(existsSync(join(at, "started"))).toBe(false);
    expect(await screenLocked({ program: join(at, "missing") })).toBe(false);
    // It printed the text of a lock and never ends, and a program it started holds its output open after it was ended. Its limit is the fact.
    expect(await reads('echo $$ > "$OUT/hung"; cat "$OUT/locked"; (while [ -d "$OUT" ]; do sleep 0.05; done) & wait', { ms: 500 })).toBe(false);
    await until(() => (existsSync(join(at, "hung")) && stillRuns(Number(readFileSync(join(at, "hung"), "utf8"))) ? undefined : true));
  });
});

/** The line of the stand-in for Electron, which stands where vitest would start. */
const STARTS = "vitest starts";

/** What the launcher and vitest's stand-in say, in their order, and the launcher's exit code, for a run of `words` on a Mac whose `ioreg` does `body`. */
async function launched(words: string[], body: string, more: NodeJS.ProcessEnv = {}): Promise<{ code: number | null; said: string[] }> {
  const out = folder();
  const bin = folder();
  standIn(join(bin, "ioreg"), body);
  writeFileSync(join(out, "locked"), LOCKED);
  writeFileSync(join(out, "unlocked"), UNLOCKED);
  const hook = join(folder(), "reads-own.cjs");
  writeFileSync(hook, READS_OWN);
  const dist = electronAt(folder(), `echo "${STARTS}" >&2\nexit 5`);
  const plain = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("OWLERY_")));
  const child = spawn(process.execPath, ["--require", hook, LAUNCHER, ...words], {
    cwd: APP_DIR,
    env: { ...plain, PATH: `${bin}:${process.env.PATH ?? ""}`, ELECTRON_RUN_AS_NODE: "1", ELECTRON_OVERRIDE_DIST_PATH: dist, OWLERY_TEST_TURN_PORT: String(await freePorts(CORES)), TMPDIR: folder(), OUT: out, ...more },
    stdio: ["ignore", "ignore", "pipe"],
  });
  let said = "";
  child.stderr.setEncoding("utf8").on("data", (chunk: string) => (said += chunk));
  const code = await new Promise<number | null>((resolve) => child.on("close", resolve));
  return { code, said: said.split("\n").filter((line) => line !== "") };
}

describe("the launcher on a locked Mac", () => {
  const files = filesByLayer(APP_DIR);
  const [app = "", process = ""] = [files.app[0], files.process[0]];
  const locked = 'cat "$OUT/locked"';

  it("says the lock in one line before vitest starts, and runs on, where its run holds a built-app file (S14, H3)", async () => {
    expect(LOCKED_SAYS).toMatch(/^This Mac's screen is locked.*issue #496/u);
    for (const words of [[app], [process, app], ["--project", "app", "--all"], ["--all"]]) expect([words, await launched(words, locked)]).toEqual([words, { code: 5, said: [LOCKED_SAYS, STARTS] }]);
  });

  it("says nothing where no built-app file runs, where the screen is not locked, where a case of a run started it, and where the reading hangs or fails (S14, H3)", async () => {
    const quiet: Record<string, [string[], string, NodeJS.ProcessEnv?]> = {
      "no built-app file": [[process], locked],
      "not locked": [[app], 'cat "$OUT/unlocked"'],
      "a case of a run started it": [[app], locked, { OWLERY_TEST_TURN: "held" }],
      "the reading hangs": [[app], 'cat "$OUT/locked"; while [ -d "$OUT" ]; do sleep 0.05; done'],
      "the reading fails": [[app], "exit 1"],
    };
    for (const [state, [words, body, more]] of Object.entries(quiet)) expect([state, await launched(words, body, more)]).toEqual([state, { code: 5, said: [STARTS] }]);
  });
});
