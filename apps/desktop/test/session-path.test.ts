// layer: process
// The names a session of a linked worktree finds first on its `PATH`
// (`src/daemon/session-path.ts`, #2201), by which Claude Code starts programs
// of its own outside its sandbox: a `git` that starts in the main checkout
// for the folder it was called in, and macOS's own `security`. A session
// that stands in the main checkout is given none.
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, readlinkSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { namesIn, OF_MACOS } from "../src/daemon/session-path";
import { cleanups } from "./claude-adapter-cases";
import { commitFile, git, temporaryRepository } from "./repositories";
import { standInAsStarted } from "./stand-ins";
import { STATE_MS } from "./waits";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A repository whose path holds a quote, a linked worktree of it with a folder inside, and a `git` first on `PATH` that notes which folder picked it and how it was started before the system's runs. */
function shimmed() {
  const made = temporaryRepository("the person's project");
  cleanups.push(made.remove);
  const worktree = join(made.base, "worktree");
  writeFileSync(join(made.repo, ".picked"), "main\n");
  git(made.repo, "add", ".picked");
  commitFile(made.repo, "a.txt");
  git(made.repo, "worktree", "add", "--quiet", "-b", "work", worktree);
  writeFileSync(join(worktree, ".picked"), "worktree\n");
  mkdirSync(join(worktree, "a folder"));
  const shims = join(made.base, "shims");
  mkdirSync(shims);
  const noted = join(made.base, "noted");
  standInAsStarted(join(shims, "git"), `printf '%s\\n' "$(cat .picked)" "$PWD" "$PATH" "$@" > '${noted}'\nexec /usr/bin/git "$@"`);
  const folder = join(made.base, "run", "roles", "programs");
  return { ...made, worktree, shims, noted, folder };
}

describe("the names first on a session's `PATH`", () => {
  it("start git in the main checkout for the folder it was called in, with the rest of the `PATH`", () => {
    const { base, repo, worktree, shims, noted, folder } = shimmed();
    const names = namesIn(folder, repo);
    // A folder is no pattern, though one of its name could match another.
    const path = `${names}:${shims}:/usr/bin:/b*n:/bin`;
    const within = join(worktree, "a folder");
    const link = join(base, "link");
    symlinkSync(within, link);
    const ran = (...args: string[]): string => execFileSync("/bin/sh", ["-c", 'git "$@"', "sh", ...args], { cwd: link, env: { PATH: path, PWD: link }, encoding: "utf8", timeout: STATE_MS });
    expect(ran("rev-parse", "--show-toplevel", "--show-prefix")).toBe(`${worktree}\na folder/\n`);
    expect(readFileSync(noted, "utf8").split("\n")).toEqual(["main", repo, `${shims}:/usr/bin:/b*n:/bin`, "-C", within, "rev-parse", "--show-toplevel", "--show-prefix", ""]);
    // Its own folder is left out however it is spelled.
    const again = join(base, "again");
    symlinkSync(names, again);
    execFileSync(join(names, "git"), ["--version"], { cwd: link, env: { PATH: `${names}/:${again}:${shims}:/usr/bin:/bin` }, timeout: STATE_MS });
    expect(readFileSync(noted, "utf8").split("\n")[2]).toBe(`${shims}:/usr/bin:/bin`);
    // An argument that holds a space or a star stays one, and a git that fails says so by its exit code.
    expect(ran("rev-parse", "--sq-quote", "a  b", "*")).toBe(" 'a  b' '*'\n");
    expect(() => ran("rev-parse", "--verify", "--quiet", "nothing")).toThrow(expect.objectContaining({ status: 1 }) as Error);
  });

  it("are the system's own for a program of macOS", () => {
    const { repo, folder } = shimmed();
    const names = namesIn(folder, repo);
    expect(readdirSync(names).sort()).toEqual(["git", "security"]);
    expect(readlinkSync(join(names, "security"))).toBe("/usr/bin/security");
    for (const file of Object.values(OF_MACOS)) expect(existsSync(file)).toBe(true);
  });

  it("stand in a folder of each main checkout, are kept where they stand, and are written again where they do not", () => {
    const { base, repo, folder } = shimmed();
    const names = namesIn(folder, repo);
    expect(namesIn(folder, base)).not.toBe(names);
    const file = join(names, "git");
    const kept = readFileSync(file, "utf8");
    const stood = [statSync(file).ino, statSync(names).mode & 0o777];
    expect(namesIn(folder, repo)).toBe(names);
    expect([statSync(file).ino, stood[1]]).toEqual([stood[0], 0o700]);
    writeFileSync(file, "#!/bin/sh\nexit 3\n");
    rmSync(join(names, "security"));
    symlinkSync("/bin/ls", join(names, "security"));
    namesIn(folder, repo);
    expect([readFileSync(file, "utf8"), readlinkSync(join(names, "security"))]).toEqual([kept, "/usr/bin/security"]);
    chmodSync(file, 0o600);
    namesIn(folder, repo);
    expect(statSync(file).mode & 0o777).toBe(0o700);
    expect(readdirSync(names).sort()).toEqual(["git", "security"]);
  });
});
