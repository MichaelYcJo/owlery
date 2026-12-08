// layer: process
// The environment the launcher `scripts/test-in-electron.mjs` starts vitest
// with: the real git first on `PATH` where the `git` on it is Apple's shim,
// in a folder that holds it alone, a git that reads no person's
// configuration, and the wrapper every stand-in links to. And the identity a
// repository of the suite's helpers holds in its own configuration, which
// costs no process.
import { execFileSync, spawnSync } from "node:child_process";
import { accessSync, chmodSync, constants, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire, syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { STAND_IN, suiteEnvironment, writeGitHome, writeStandIn } from "../scripts/test-in-electron.mjs";
import { ownPath } from "./own-repository";
import { git, temporaryClone, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-suite-environment-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** A stand-in for `xcrun -f git` that counts its calls and answers with `answer`. */
function realGitGiving(answer: string | null): { realGit: () => string | null; calls: () => number } {
  let calls = 0;
  return { realGit: () => (calls++, answer), calls: () => calls };
}

/** The first program of the name, `git` where none is given, a search of `PATH` finds, as a shell's would. */
function firstGit(path: string, name = "git"): string | undefined {
  return path
    .split(":")
    .map((dir) => join(dir, name))
    .find((candidate) => {
      try {
        accessSync(candidate, constants.X_OK);
        return true;
      } catch {
        return false;
      }
    });
}

const XCODE_GIT = "/Library/Developer/CommandLineTools/usr/bin/git";

describe("the launcher's PATH", () => {
  it.runIf(process.platform === "darwin")("puts on macOS a folder of the run's own first, which holds one link, `git`, to the git `xcrun -f git` names, where the first git on PATH is /usr/bin/git, and not the folder of that git, which holds Xcode's other tools, and links beside it the folders of git's own programs and files that stand beside that folder", () => {
    // A git's folder as Xcode's tools lay it out: its `bin`, with `libexec` and `share` beside it, and no `etc`.
    const prefix = join(folder(), "usr");
    for (const made of ["bin", "libexec", "share"]) mkdirSync(join(prefix, made), { recursive: true });
    const real = join(prefix, "bin", "git");
    const given = realGitGiving(real);
    const home = folder();
    const env = suiteEnvironment({ PATH: "/usr/bin:/bin:/usr/sbin" }, "darwin", given.realGit, home);
    expect(env.PATH).toBe(`${join(home, "git", "bin")}:/usr/bin:/bin:/usr/sbin`);
    expect([readdirSync(join(home, "git", "bin")), readlinkSync(join(home, "git", "bin", "git"))]).toEqual([["git"], real]);
    expect(readdirSync(join(home, "git")).map((name) => (name === "bin" ? name : `${name} -> ${readlinkSync(join(home, "git", name))}`))).toEqual(["bin", `libexec -> ${join(prefix, "libexec")}`, `share -> ${join(prefix, "share")}`]);
    expect(given.calls()).toBe(1);
    // A file named git that cannot run, before it, is no git a search finds.
    const unrunnable = folder();
    writeFileSync(join(unrunnable, "git"), "");
    const other = folder();
    expect(suiteEnvironment({ PATH: `${unrunnable}:/usr/bin` }, "darwin", realGitGiving(XCODE_GIT).realGit, other).PATH).toBe(`${join(other, "git", "bin")}:${unrunnable}:/usr/bin`);
  });

  it("leaves PATH as it is, and asks no xcrun, where the first git on it is another, where the platform is not macOS, or where xcrun names none", () => {
    const own = folder();
    writeFileSync(join(own, "git"), "#!/bin/sh\n");
    chmodSync(join(own, "git"), 0o755);
    const another = realGitGiving(XCODE_GIT);
    const homes: string[] = [];
    const home = (): string => (homes.push(folder()), homes.at(-1) ?? "");
    expect(suiteEnvironment({ PATH: `${own}:/usr/bin` }, "darwin", another.realGit, home()).PATH).toBe(`${own}:/usr/bin`);
    expect(another.calls()).toBe(0);
    const linux = realGitGiving(XCODE_GIT);
    expect(suiteEnvironment({ PATH: "/usr/bin:/bin" }, "linux", linux.realGit, home()).PATH).toBe("/usr/bin:/bin");
    expect(linux.calls()).toBe(0);
    for (const answer of [null, "", "/usr/bin/git"]) expect(suiteEnvironment({ PATH: "/usr/bin:/bin" }, "darwin", realGitGiving(answer).realGit, home()).PATH).toBe("/usr/bin:/bin");
    // Where PATH stays, no folder of git is made either.
    expect(homes.filter((made) => existsSync(join(made, "git")))).toEqual([]);
  });

  it.runIf(process.platform === "darwin")("gives, with the git xcrun names, a PATH whose first git is no longer the shim where the shim was first, in a first folder that holds that git alone, so `python3` is the one the folders after it give, and a git that finds its own programs; leaves a PATH whose first git is another as it is, that git finding its own; and, as the launcher's own run started with a PATH whose first git is the shim, gives vitest's Electron that PATH behind a first folder whose git links to the git xcrun names", () => {
    const named = spawnSync("xcrun", ["-f", "git"], { encoding: "utf8" });
    if (named.status !== 0) return;
    const real = named.stdout.trim();
    // `git submodule` is a program of git's own folder and no part of its binary.
    const findsItsOwnPrograms = (gitPath: string | undefined, env: NodeJS.ProcessEnv): boolean => existsSync(join(execFileSync(gitPath ?? "", ["--exec-path"], { encoding: "utf8", env }).trim(), "git-submodule"));
    // The shim first, as on a Mac with no git of its own.
    const rest = "/usr/bin:/bin:/usr/sbin:/sbin";
    const home = folder();
    const shimFirst = suiteEnvironment({ PATH: rest }, "darwin", () => real, home);
    const first = shimFirst.PATH?.split(":")[0] ?? "";
    expect(firstGit(rest)).toBe("/usr/bin/git");
    expect(firstGit(shimFirst.PATH ?? "")).toBe(join(home, "git", "bin", "git"));
    expect([first, readdirSync(first)]).toEqual([join(home, "git", "bin"), ["git"]]);
    expect(firstGit(shimFirst.PATH ?? "", "python3")).toBe(firstGit(rest, "python3"));
    expect(findsItsOwnPrograms(firstGit(shimFirst.PATH ?? ""), shimFirst)).toBe(true);
    // Another git first, as GitHub's runner had at run 46172049317 of `check`.
    const anotherFirst = `${join(real, "..")}:/usr/bin:/bin`;
    const asked = realGitGiving(real);
    const kept = folder();
    const otherFirst = suiteEnvironment({ PATH: anotherFirst }, "darwin", asked.realGit, kept);
    expect([otherFirst.PATH, asked.calls(), existsSync(join(kept, "git"))]).toEqual([anotherFirst, 0, false]);
    expect(findsItsOwnPrograms(firstGit(otherFirst.PATH ?? ""), otherFirst)).toBe(true);
    // The launcher's own run, started with a PATH the case makes, whose first git is the shim, behind a folder of no git that no other PATH holds. Its Electron is a stand-in that writes the PATH it was given and what that PATH's first folder's git links to, while the launcher's folder still stands. The name is the one `require("electron")` gives under ELECTRON_OVERRIDE_DIST_PATH: the package's path.txt where that stands, and `electron` where it does not.
    const started = `${folder()}:${rest}`;
    const dist = folder();
    const pathFile = join(dirname(createRequire(import.meta.url).resolve("electron")), "path.txt");
    const electron = join(dist, existsSync(pathFile) ? readFileSync(pathFile, "utf8") : "electron");
    mkdirSync(dirname(electron), { recursive: true });
    const given = join(folder(), "given");
    standIn(electron, `printf '%s\\n%s\\n' "$PATH" "$(/usr/bin/readlink "\${PATH%%:*}/git")" > '${given}'`);
    const launched = spawnSync(process.execPath, [ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename), "none"], { encoding: "utf8", env: { ...process.env, PATH: started, ELECTRON_OVERRIDE_DIST_PATH: dist, ELECTRON_RUN_AS_NODE: "1" } });
    const [launchedPath = "", launchedGit = ""] = readFileSync(given, "utf8").split("\n");
    expect([launched.status, launchedPath.replace(/^[^:]*\/git\/bin:/u, "<the launcher's folder>:"), launchedGit]).toEqual([0, `<the launcher's folder>:${started}`, real]);
  });
});

describe("the suite's git", () => {
  it("is given a global configuration of the run's own, no system configuration, and a template folder of the run's own, beside the caller's environment", () => {
    const home = folder();
    const env = suiteEnvironment({ PATH: "/bin", HOME: "/Users/someone", GIT_CONFIG_GLOBAL: "/Users/someone/.gitconfig" }, "linux", () => null, home);
    expect(env).toEqual({ PATH: "/bin", HOME: "/Users/someone", ELECTRON_RUN_AS_NODE: "1", GIT_CONFIG_GLOBAL: join(home, "gitconfig"), GIT_CONFIG_NOSYSTEM: "1", GIT_TEMPLATE_DIR: join(home, "template"), OWLERY_TEST_STAND_IN: join(home, "stand-in"), OWLERY_TEST_WORLDS: join(home, "worlds"), OWLERY_TEST_TURN: "held" });
  });

  it("reads from that configuration the identity, no signing, `main` for a new repository and no maintenance", () => {
    const home = folder();
    writeGitHome(home);
    const listed = execFileSync("git", ["config", "--file", join(home, "gitconfig"), "--list"], { encoding: "utf8" });
    expect(listed.split("\n").filter((line) => line !== "")).toEqual(["user.name=Owlery Test", "user.email=test@owlery.invalid", "commit.gpgsign=false", "init.defaultbranch=main", "maintenance.auto=false", "gc.auto=0"]);
  });

  it("makes from the template folder a repository, and a bare one, with the folders `hooks` and `info` that git's own template gives, and no file in them", () => {
    const home = folder();
    writeGitHome(home);
    const env = suiteEnvironment({ PATH: process.env.PATH ?? "", HOME: folder() }, process.platform, () => null, home);
    const made = folder();
    execFileSync("git", ["init", "--quiet", join(made, "work")], { env });
    execFileSync("git", ["init", "--quiet", "--bare", join(made, "bare.git")], { env });
    for (const gitDir of [join(made, "work", ".git"), join(made, "bare.git")]) {
      expect(existsSync(join(gitDir, "hooks")), `${gitDir}/hooks`).toBe(true);
      expect(readdirSync(join(gitDir, "hooks"))).toEqual([]);
      expect(existsSync(join(gitDir, "info")), `${gitDir}/info`).toBe(true);
      expect(readdirSync(join(gitDir, "info"))).toEqual([]);
    }
  });

  it("is what this run's git reads", () => {
    expect(process.env.GIT_CONFIG_NOSYSTEM).toBe("1");
    expect(readFileSync(process.env.GIT_CONFIG_GLOBAL ?? "", "utf8")).toContain("name = Owlery Test");
    expect(existsSync(process.env.GIT_TEMPLATE_DIR ?? "")).toBe(true);
  });
});

describe("the wrapper of the stand-ins", () => {
  it("is written in the run's folder, as the environment names it, with its own body beside it, can be read and run and not written, and sources the file of its own path with `.body` after it", () => {
    const home = folder();
    const wrapper = writeStandIn(home);
    expect(wrapper).toBe(suiteEnvironment({}, "linux", () => null, home).OWLERY_TEST_STAND_IN);
    expect([readFileSync(wrapper, "utf8"), statSync(wrapper).mode & 0o777, readFileSync(`${wrapper}.body`, "utf8")]).toEqual([STAND_IN, 0o555, ":\n"]);
    expect(() => writeFileSync(wrapper, "#!/bin/sh\n")).toThrow(/EACCES/u);
    writeFileSync(`${wrapper}.body`, 'printf \'%s\' "$0 $*"\n');
    expect(execFileSync(wrapper, ["an", "owl"], { encoding: "utf8" })).toBe(`${wrapper} an owl`);
  });

  it("is what this run's stand-ins link to: a file of the launcher's that holds the wrapper's text", () => {
    expect(readFileSync(process.env.OWLERY_TEST_STAND_IN ?? "", "utf8")).toBe(STAND_IN);
  });
});

describe("a repository's identity", () => {
  it("stands in the repository's own configuration, made with no `git config` process, so a command given an environment of its own commits under it", () => {
    const childProcess = createRequire(import.meta.url)("node:child_process") as { execFileSync: (...args: unknown[]) => unknown };
    const real = childProcess.execFileSync;
    const configs: unknown[][] = [];
    childProcess.execFileSync = (...args: unknown[]) => {
      if (Array.isArray(args[1]) && args[1][0] === "config") configs.push(args[1]);
      return real(...args);
    };
    syncBuiltinESMExports();
    let made!: ReturnType<typeof temporaryClone>;
    let repository!: ReturnType<typeof temporaryRepository>;
    try {
      repository = temporaryRepository();
      made = temporaryClone();
    } finally {
      childProcess.execFileSync = real;
      syncBuiltinESMExports();
    }
    cleanups.push(repository.remove, made.remove);
    expect(configs).toEqual([]);
    const empty = folder();
    mkdirSync(join(empty, "home"));
    const own = { PATH: process.env.PATH ?? "", HOME: join(empty, "home"), GIT_CONFIG_NOSYSTEM: "1" };
    for (const repo of [repository.repo, made.repo]) {
      expect(git(repo, "config", "--local", "--get-regexp", "^(user|commit)\\.").split("\n").filter((line) => line !== "")).toEqual(["user.name Owlery Test", "user.email test@owlery.invalid", "commit.gpgsign false"]);
      writeFileSync(join(repo, "more.txt"), "more\n");
      execFileSync("git", ["add", "more.txt"], { cwd: repo, env: own });
      execFileSync("git", ["commit", "--quiet", "-m", "more"], { cwd: repo, env: own });
      expect(execFileSync("git", ["log", "-1", "--format=%an <%ae>"], { cwd: repo, env: own, encoding: "utf8" })).toBe("Owlery Test <test@owlery.invalid>\n");
    }
  });
});
