// layer: process
// How a line is handed to the person's login shell
// (`src/daemon/login-shell.ts`): as it stands to a POSIX shell, and through
// `/bin/sh` from any other, with the Mac's own tcsh and csh under a home of
// the case's own and stand-ins for the shells this Mac lacks; and the `PATH`
// a shell prints, with what a person is told where it prints none. No case
// asks the person's own login shell or reads its files.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";
import { afterEach, describe, expect, it } from "vitest";
import { askShell, inLoginShell, LINE_VARIABLE, loginPath, PATH_SCRIPT, printedPath, SHELL_CHARS, ShellPath } from "../src/daemon/login-shell";
import { recordReading } from "./recorded-times";
import { ownPath } from "./own-repository";
import { removeFolder } from "./remove-folder";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const folders: string[] = [];
/** What ends the programs a case started that no lookup ends. */
const ends: (() => void)[] = [];
afterEach(() => {
  for (const end of ends.splice(0)) end();
  for (const folder of folders.splice(0)) removeFolder(folder);
});

/** A temporary folder, by its real path. */
function folder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-shell-")));
  folders.push(made);
  return made;
}

/** A stand-in for the login shell (`stand-ins.ts#standIn`), under the name of a shell the daemon hands a line to as it stands. */
const shell = (body: string): string => standIn(join(folder(), "zsh"), body);

/**
 * A stand-in for a shell that is no POSIX shell and refuses `${`, as fish
 * does: it sets a name its configuration would set, and hands its own last
 * words to `/bin/sh`, which reads them as fish, tcsh and nushell do.
 */
const refusing = (): string => standIn(join(folder(), "fish"), `case "$4" in *'\${'*) echo "fish: \\\${ is not a valid variable in fish." >&2; exit 127 ;; esac\nexport FROM_CONFIG=yes\neval "exec /bin/sh\${4#*exec /bin/sh}"`);

/** A line that prints each word it was given on a line of its own, the process that runs it, the name its shell's configuration set and what it holds of the carrying variable. */
const words = ["it's \"quoted\" $HOME `date` \\ back!", "two\nlines", "한글 {a,b} *", ""];
const quoted = (value: string): string => `'${value.replace(/'/g, `'\\''`)}'`;
const LINE = `exec /bin/sh -c 'printf "[%s]\\n" "$@"; echo "$$ \${FROM_CONFIG:-} \${${LINE_VARIABLE}-unset}"' sh ${words.map(quoted).join(" ")}`;

/** Runs a line in a shell, in a home of its own, and gives what it printed and the id of the process it was started as. */
function ran(env: Record<string, string>, line = LINE): { printed: string; pid: number } {
  const start = inLoginShell(env, line);
  // The launch writes its own id first, and is then replaced by the shell, as a pane's process is.
  const printed = execFileSync("/bin/sh", ["-c", 'echo "$$"; exec "$@"', "sh", start.command, ...start.args], { env: { HOME: folder(), PATH: "/usr/bin:/bin", ...env, ...start.env }, encoding: "utf8", input: "", stdio: ["pipe", "pipe", "ignore"] });
  const [pid] = printed.split("\n");
  return { printed: printed.slice(pid!.length + 1), pid: Number(pid) };
}

describe("a line in the person's login shell", () => {
  it("is handed as it stands to a shell known as POSIX, and to /bin/zsh where none is named", () => {
    for (const kind of ["zsh", "bash", "sh", "ksh", "dash", "mksh", "yash"]) expect(inLoginShell({ SHELL: `/opt/${kind}` }, "a 'line'", "asked; ")).toEqual({ command: `/opt/${kind}`, args: ["-l", "-i", "-c", "a 'line'"], env: {} });
    expect(inLoginShell({}, "true").command).toBe("/bin/zsh");
  });

  it("reaches any other shell in a variable, which its last words, with no ', no !, no backslash and no line end inside their quotes, hand to /bin/sh (H1 of #2099)", () => {
    const start = inLoginShell({ SHELL: "/opt/fish" }, "a 'line'\nof two!", "asked; ");
    expect(start).toMatchObject({ command: "/opt/fish", env: { [LINE_VARIABLE]: "a 'line'\nof two!" } });
    expect(start.args.slice(0, 3)).toEqual(["-l", "-i", "-c"]);
    expect(start.args[3]).toMatch(/^asked; exec \/bin\/sh -c '[^'!\\\n]+'$/);
    // tcsh and csh take no -l beside another option.
    for (const kind of ["tcsh", "csh"]) expect(inLoginShell({ SHELL: `/bin/${kind}` }, "x").args.slice(-3)).toEqual([`-${kind}`, `/bin/${kind}`, start.args[3]!.slice("asked; ".length)]);
  });

  it("runs unchanged, in the process the shell was started as, with what the shell's configuration set and without the variable that carried it, in the Mac's own tcsh and csh and in a shell that refuses POSIX words (S2 and S3 of #2099)", () => {
    const home = folder();
    writeFileSync(join(home, ".login"), "setenv FROM_CONFIG yes\necho hello\n");
    for (const env of [{ SHELL: "/bin/tcsh", HOME: home }, { SHELL: "/bin/csh", HOME: home }, { SHELL: refusing(), HOME: home }]) {
      const { printed, pid } = ran(env);
      expect(printed.slice(printed.indexOf("[")), env.SHELL).toBe(`${words.map((word) => `[${word}]\n`).join("")}${String(pid)} yes unset\n`);
    }
  });
});

/** How long a case's read of a shell that answers may take, over what the shells took on a loaded machine. */
const LOOKUP_MS = 30_000;

/** Whether a process a case started still runs. */
function runs(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** Asks with a limit twice as long each time, from a second to `LOOKUP_MS` and past it once, until the answer is of a shell that came as far as the case needs before its limit. */
async function longer<T>(ask: (limitMs: number) => Promise<T>, reached: (answer: T) => boolean): Promise<T> {
  for (let limitMs = 1000; ; limitMs *= 2) {
    const answer = await ask(limitMs);
    if (reached(answer) || limitMs > LOOKUP_MS) return answer;
  }
}

describe("the login shell's PATH", () => {
  it("asks the login shell for its path as an interactive login shell, with the script that prints it, and reads the marked line whatever else the profile prints and whatever the shell exits with", async () => {
    const asked = shell(`echo "a profile's greeting"; printf '%s\\n' "$1 $2 $3" "\${CLAUDECODE:-unset} \${TERM:-unset}" "$4" > "$0.asked"; printf '\\n__owlery_path=%s\\n' '/login/bin:/usr/bin'; exit 7`);
    expect(await loginPath({ SHELL: asked, PATH: "/usr/bin:/bin", CLAUDECODE: "1" }, LOOKUP_MS)).toBe("/login/bin:/usr/bin");
    // The shell is started as a pane's is: with a terminal's type, and without what the process that started the app gave it.
    expect(readFileSync(`${asked}.asked`, "utf8")).toBe(`-l -i -c\nunset xterm-256color\n${PATH_SCRIPT}\n`);
    // The script itself, run by a shell, prints the shell's own path on the marked line.
    expect(await loginPath({ SHELL: shell(`PATH=/from/profile:/usr/bin:/bin; shift 3; eval "$1"`), PATH: "/usr/bin:/bin" }, LOOKUP_MS)).toBe("/from/profile:/usr/bin:/bin");
  });

  it("asks the login shell in the home folder, so no file of the folder the app was started in takes part (S6 of #2201)", async () => {
    const home = folder();
    const at = (): string => shell(`printf '\\n__owlery_path=%s\\n' "$(pwd -P)"`);
    expect(await loginPath({ SHELL: at(), HOME: home, PATH: "/usr/bin:/bin" }, LOOKUP_MS)).toBe(home);
    // Where no home stands, it is the top folder.
    expect(await loginPath({ SHELL: at(), HOME: join(home, "gone"), PATH: "/usr/bin:/bin" }, LOOKUP_MS)).toBe("/");
  });

  it("reads the PATH of the Mac's own tcsh, set in its .tcshrc (S2 of #2099)", async () => {
    const home = folder();
    writeFileSync(join(home, ".tcshrc"), "setenv PATH /of/tcshrc:/usr/bin:/bin\n");
    expect(await loginPath({ SHELL: "/bin/tcsh", HOME: home, PATH: "/usr/bin:/bin" }, LOOKUP_MS)).toBe("/of/tcshrc:/usr/bin:/bin");
  });

  it("gives no path where the shell prints no marked line, where the line is empty or holds the words $PATH, and where the shell does not answer within the wait (S7 of #2099)", async () => {
    expect(await loginPath({ SHELL: shell("echo nothing marked"), PATH: "/usr/bin:/bin" }, LOOKUP_MS)).toBeNull();
    expect(await loginPath({ SHELL: shell("printf '\\n__owlery_path=\\n'"), PATH: "/usr/bin:/bin" }, LOOKUP_MS)).toBeNull();
    expect(await loginPath({ SHELL: shell("printf '\\n__owlery_path=$PATH\\n'"), PATH: "/usr/bin:/bin" }, LOOKUP_MS)).toBeNull();
    // A lookup that waited for the shell would end only after the shell's sleep.
    const sleepMs = 5000;
    const WAIT_MS = 200;
    const before = Date.now();
    expect(await loginPath({ SHELL: shell(`exec sleep ${String(sleepMs / 1000)}`), PATH: "/usr/bin:/bin" }, WAIT_MS)).toBeNull();
    const took = Date.now() - before;
    recordReading("the milliseconds loginPath took with a shell that sleeps past its limit of 200 ms", took);
    // The lookup gives up at the wait it was handed, and not later: a wait that ran its length twice would still end before the shell's sleep.
    expect(took).toBeLessThan(2 * WAIT_MS);
  });

  it("ends with the shell a program its files wait for, and lets one that left for a session of its own go on, and takes nothing the shell prints once it goes on without that program (S7 of #2099)", async () => {
    const home = folder();
    mkdirSync(join(home, "away"));
    // The first leaves for a session of its own, as an agent that serves the person's terminals does, and holds the shell's output. The shell waits for the second.
    writeFileSync(join(home, ".zshrc"), [`/usr/bin/perl -MPOSIX -e 'exit if fork; POSIX::setsid(); open F, ">$ENV{HOME}/part.$$"; print F $$; close F; rename "$ENV{HOME}/part.$$", "$ENV{HOME}/away/$$"; sleep 600'`, `until [ -n "$(ls "$HOME/away")" ]; do sleep 0.05; done`, "sleep 600 &", 'echo $! > "$HOME/waited"', "wait", ""].join("\n"));
    const away = (): number[] => readdirSync(join(home, "away")).map(Number);
    ends.push(() => away().filter(runs).forEach((pid) => process.kill(pid, "SIGKILL")));
    const env = { SHELL: "/bin/zsh", HOME: home, PATH: "/usr/bin:/bin" };
    const end = await longer((limitMs) => askShell(inLoginShell(env, PATH_SCRIPT), env, limitMs), () => existsSync(join(home, "waited")));
    expect([end.overdue, printedPath(end.stdout)]).toEqual([true, null]);
    const waited = Number(readFileSync(join(home, "waited"), "utf8"));
    await until(() => (runs(waited) ? undefined : true), "the end of the program the shell waited for");
    expect(away().filter(runs)).toEqual(away());
  });

  it("signals nothing where the shell has ended, so a program it left behind goes on, and reads the PATH the shell printed though that program holds its output (S7 of #2099)", async () => {
    const left = shell(`sleep 600 &\necho $! > "$0.left"\necho __owlery_path=/login/bin`);
    ends.push(() => runs(Number(readFileSync(`${left}.left`, "utf8"))) && process.kill(Number(readFileSync(`${left}.left`, "utf8")), "SIGKILL"));
    const env = { SHELL: left, PATH: "/usr/bin:/bin" };
    const end = await longer((limitMs) => askShell(inLoginShell(env, PATH_SCRIPT), env, limitMs), ({ overdue }) => !overdue);
    expect(end).toMatchObject({ code: 0, signal: null, overdue: false, unstarted: null });
    expect(printedPath(end.stdout)).toBe("/login/bin");
    expect(runs(Number(readFileSync(`${left}.left`, "utf8")))).toBe(true);
  });

  it("reads the PATH of a shell that printed it and then does not end (S7 of #2099)", async () => {
    const hanging = shell("echo __owlery_path=/login/bin\nexec sleep 600");
    expect(await longer((limitMs) => loginPath({ SHELL: hanging, PATH: "/usr/bin:/bin" }, limitMs), (path) => path !== null)).toBe("/login/bin");
  });

  it("reads the PATH after more than a megabyte of the shell's output and of its errors, and keeps no more than the end of it (S7 of #2099)", async () => {
    const loud = shell(`head -c 5000000 /dev/zero | tr '\\0' x\nhead -c 5000000 /dev/zero | tr '\\0' x >&2\nprintf '\\n__owlery_path=/login/bin\\n'`);
    const env = { SHELL: loud, PATH: "/usr/bin:/bin" };
    const { stdout } = await askShell(inLoginShell(env, PATH_SCRIPT), env, LOOKUP_MS);
    expect(printedPath(stdout)).toBe("/login/bin");
    expect(stdout.length).toBeLessThanOrEqual(2 * SHELL_CHARS);
  });

  it("says that no shell started, and the process goes on, where the process has no file descriptor left to start one with (S7 of #2099)", async () => {
    const script = join(folder(), "full.cjs");
    await build({ entryPoints: [ownPath("apps/desktop/test/full-process-shell.ts", __filename)], outfile: script, bundle: true, platform: "node", format: "cjs", external: ["node-pty"], logLevel: "error" });
    const env = { ...process.env, ELECTRON_RUN_AS_NODE: "1", NODE_PATH: join(__dirname, "..", "node_modules") };
    expect(execFileSync("/bin/sh", ["-c", 'ulimit -n 200; exec "$0" "$1"', process.execPath, script], { env, encoding: "utf8" })).toBe("unstarted: spawn /bin/sh EMFILE\n");
  });

  it("asks a shell that gave no PATH again once a minute has passed, and not before, keeps the PATH it then gives, and says of a gh that is not found what the last answer was (S7 of #2099)", async () => {
    const mending = shell(`echo x >> "$0.asked"; [ -e "$0.mended" ] || exit 1; echo __owlery_path=/login/bin`);
    let now = 1000;
    const path = new ShellPath({ SHELL: mending, PATH: "/usr/bin:/bin" }, LOOKUP_MS, () => now);
    const asked = (): number => readFileSync(`${mending}.asked`, "utf8").split("\n").length - 1;
    const lacks = "gave Owlery no PATH";
    expect(await path.read()).toBeNull();
    writeFileSync(`${mending}.mended`, "");
    now += 59_999;
    expect([await path.read(), asked()]).toEqual([null, 1]);
    now += 1;
    const again = path.read();
    // While the shell is asked again, what the last answer was still holds.
    expect(path.noGhSays("/login/bin", "read the pull request")).toContain(lacks);
    expect([await again, asked()]).toEqual(["/login/bin", 2]);
    expect(path.noGhSays("/login/bin", "read the pull request")).not.toContain(lacks);
    now += 600_000;
    expect([await path.read(), asked()]).toEqual(["/login/bin", 2]);
  });

  it("asks a shell that answers once, and says of a gh that is not found that the shell gave no PATH where it gave none, and that no gh stands on it otherwise (S7 of #2099)", async () => {
    const counting = shell(`echo x >> "$0.asked"; echo __owlery_path=/login/bin`);
    const given = new ShellPath({ SHELL: counting, PATH: "/usr/bin:/bin" }, LOOKUP_MS);
    expect([await given.read(), await given.read()]).toEqual(["/login/bin", "/login/bin"]);
    expect(readFileSync(`${counting}.asked`, "utf8")).toBe("x\n");
    expect(given.noGhSays("/login/bin", "open the pull request")).toBe("no gh stands on the PATH of the login shell, so Owlery cannot open the pull request; GitHub's CLI is at https://cli.github.com");
    const silent = shell("exit 1");
    const none = new ShellPath({ SHELL: silent, PATH: "/usr/bin:/bin" }, LOOKUP_MS);
    expect(await none.read()).toBeNull();
    expect(none.noGhSays("/login/bin", "open the pull request")).toBe(`the login shell (${silent}) gave Owlery no PATH, and no gh stands on the PATH Owlery was started with, so Owlery cannot open the pull request`);
  });
});
