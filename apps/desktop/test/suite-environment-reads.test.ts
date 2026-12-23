// layer: logic
// The environment the launcher `scripts/test-in-electron.mjs` gives vitest,
// read as values: the `PATH` it puts the real git first on where the `git`
// on it is Apple's shim, the configuration and template folder of the
// suite's git, the run's app folder, and what this run's git and stand-ins
// read. No case starts a
// process; the cases that run git, `xcrun`, the launcher or the wrapper
// stand in `apps/desktop/test/suite-environment.test.ts`.
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { STAND_IN, suiteEnvironment } from "../scripts/test-in-electron.mjs";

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
});

describe("the suite's git", () => {
  it("is given a global configuration of the run's own, no system configuration, and a template folder of the run's own, beside the caller's environment", () => {
    const home = folder();
    const env = suiteEnvironment({ PATH: "/bin", HOME: "/Users/someone", GIT_CONFIG_GLOBAL: "/Users/someone/.gitconfig" }, "linux", () => null, home);
    expect(env).toEqual({ PATH: "/bin", HOME: "/Users/someone", ELECTRON_RUN_AS_NODE: "1", GIT_CONFIG_GLOBAL: join(home, "gitconfig"), GIT_CONFIG_NOSYSTEM: "1", GIT_TEMPLATE_DIR: join(home, "template"), OWLERY_TEST_STAND_IN: join(home, "stand-in"), OWLERY_TEST_APP: join(home, "app"), OWLERY_TEST_TURN: "held" });
  });

  it("is what this run's git reads", () => {
    expect(process.env.GIT_CONFIG_NOSYSTEM).toBe("1");
    expect(readFileSync(process.env.GIT_CONFIG_GLOBAL ?? "", "utf8")).toContain("name = Owlery Test");
    expect(existsSync(process.env.GIT_TEMPLATE_DIR ?? "")).toBe(true);
  });
});

describe("the run's app folder", () => {
  it("is `app` in the run's folder, named by that folder's path with no link in it, so it is the path the run's apps give for their own folder", () => {
    const home = folder();
    const linked = join(folder(), "home");
    symlinkSync(home, linked);
    expect(suiteEnvironment({}, "linux", () => null, linked).OWLERY_TEST_APP).toBe(join(home, "app"));
  });

  it("is what this run's environment names, `app` in the run's folder, which holds this run's temporary folder `tmp` where the launcher was handed the person's shared one and stands inside the temporary folder it was handed otherwise, and outside the repository", () => {
    const named = process.env.OWLERY_TEST_APP ?? "";
    const run = dirname(named);
    const temporary = realpathSync(tmpdir());
    expect([basename(named), basename(run), temporary === join(run, "tmp") || dirname(run) === temporary, named.includes("/apps/desktop/")]).toEqual(["app", expect.stringMatching(/^owlery-suite-[1-9][0-9]*-[A-Za-z0-9]{6}$/u), true, false]);
  });
});

describe("the wrapper of the stand-ins", () => {
  it("is what this run's stand-ins link to: a file of the launcher's that holds the wrapper's text", () => {
    expect(readFileSync(process.env.OWLERY_TEST_STAND_IN ?? "", "utf8")).toBe(STAND_IN);
  });
});
