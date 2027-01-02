// layer: process
// A stand-in a case has something run, made as a hard link to the run's
// wrapper with its text beside it (`test/stand-ins.ts`).
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { STAND_IN } from "../scripts/test-in-electron.mjs";
import { BODY, standIn, standInAsStarted, standInFrom } from "./stand-ins";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-stand-ins-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** The wrapper this run's launcher wrote. */
const wrapper = (): string => process.env.OWLERY_TEST_STAND_IN ?? "";

/** Runs `take` with `OWLERY_TEST_STAND_IN` naming `named`, or naming nothing where it is undefined. */
function withWrapper<T>(named: string | undefined, take: () => T): T {
  const kept = process.env.OWLERY_TEST_STAND_IN;
  if (named === undefined) delete process.env.OWLERY_TEST_STAND_IN;
  else process.env.OWLERY_TEST_STAND_IN = named;
  try {
    return take();
  } finally {
    if (kept === undefined) delete process.env.OWLERY_TEST_STAND_IN;
    else process.env.OWLERY_TEST_STAND_IN = kept;
  }
}

/** A body that prints `$0` and each argument, then `WORD`, each after a bar, and ends with 3. */
const PRINTS = `printf '%s|' "$0" "$@"\nprintf '%s' "$WORD"\nexit 3`;

describe("a stand-in", () => {
  it("is a hard link to the run's wrapper, with its text in a file beside it, and a run of it does what the text says, with its own path as $0, its arguments, its environment and its exit code", () => {
    const file = join(folder(), "prints");
    expect(standIn(file, PRINTS)).toBe(file);
    expect([statSync(file).ino, statSync(file).dev]).toEqual([statSync(wrapper()).ino, statSync(wrapper()).dev]);
    expect(readFileSync(`${file}${BODY}`, "utf8")).toBe(`${PRINTS}\n`);
    const ran = spawnSync(file, ["an owl", "two"], { encoding: "utf8", env: { ...process.env, WORD: "hoot" } });
    expect([ran.stdout, ran.status]).toEqual([`${file}|an owl|two|hoot`, 3]);
  });

  it("runs its text where it is started by its name alone in its folder, under `/bin/sh` and under a shell whose `.` looks for a name with no folder on PATH alone, `/bin/dash`", () => {
    const here = folder();
    standIn(join(here, "prints"), PRINTS);
    for (const shell of ["/bin/sh", "/bin/dash"]) {
      const ran = spawnSync(shell, ["prints", "one"], { cwd: here, encoding: "utf8", env: { ...process.env, WORD: "hoot" } });
      expect([ran.stdout, ran.status], shell).toEqual(["prints|one|hoot", 3]);
    }
  });

  it("named `git` runs its text in the folder that a leading `-C` names, without the two arguments and with the folder in `$TOLD`, and ends with 128 where there is none, which a program of another name and one made with `standInAsStarted` do not", () => {
    const [here, there] = [folder(), folder()];
    const tells = `printf '%s|' "$(pwd -P)" "$@"; printf '%s' "$TOLD"`;
    const run = (file: string, ...args: string[]) => {
      const ran = spawnSync(file, args, { cwd: here, encoding: "utf8" });
      return [ran.stdout, ran.status];
    };
    const named = standIn(join(here, "git"), tells);
    expect(run(named, "-C", there, "log", "-C")).toEqual([`${there}|log|-C|${there}`, 0]);
    expect(run(named, "log", "-C", there)).toEqual([`${here}|log|-C|${there}|`, 0]);
    expect(run(named, "-C", join(there, "none"), "log")).toEqual(["", 128]);
    expect(run(standIn(join(here, "gh"), tells), "-C", there)).toEqual([`${here}|-C|${there}|`, 0]);
    expect(run(standInAsStarted(named, tells), "-C", there, "log")).toEqual([`${here}|-C|${there}|log|`, 0]);
  });

  it("is made again over what stood at its path, a script written whole or another stand-in, and writes nothing into the wrapper", () => {
    const file = join(folder(), "again");
    writeFileSync(file, "#!/bin/sh\necho whole\n", { mode: 0o755 });
    standIn(file, "echo first");
    standIn(file, "echo second");
    expect(spawnSync(file, [], { encoding: "utf8" }).stdout).toBe("second\n");
    expect(statSync(file).ino).toBe(statSync(wrapper()).ino);
    expect(readFileSync(wrapper(), "utf8")).toBe(STAND_IN);
  });

  it("is a script written whole, with the mode 0o755 and no file beside it, where no wrapper is named", () => {
    const file = join(folder(), "whole");
    withWrapper(undefined, () => standIn(file, PRINTS));
    expect([readFileSync(file, "utf8"), statSync(file).mode & 0o777, statSync(file).nlink, existsSync(`${file}${BODY}`)]).toEqual([`#!/bin/sh\n${PRINTS}\n`, 0o755, 1, false]);
    const ran = spawnSync(file, ["one"], { encoding: "utf8", env: { ...process.env, WORD: "hoot" } });
    expect([ran.stdout, ran.status]).toEqual([`${file}|one|hoot`, 3]);
  });

  it("is made from a `/bin/sh` script the repository holds, which runs as the script does, and is refused for a file that is no such script", () => {
    const here = folder();
    const script = join(here, "held.sh");
    writeFileSync(script, `#!/bin/sh\n${PRINTS}\n`);
    const file = standInFrom(join(here, "from"), script);
    expect([statSync(file).ino, readFileSync(`${file}${BODY}`, "utf8")]).toEqual([statSync(wrapper()).ino, `${PRINTS}\n`]);
    expect(spawnSync(file, ["one"], { encoding: "utf8", env: { ...process.env, WORD: "hoot" } }).stdout).toBe(`${file}|one|hoot`);
    const node = join(here, "held.js");
    writeFileSync(node, "#!/usr/bin/env node\n");
    expect(() => standInFrom(join(here, "refused"), node)).toThrow(`${node} is no /bin/sh script, and a stand-in runs its text as one.`);
    expect(existsSync(join(here, "refused"))).toBe(false);
  });

  it("throws where the wrapper named is gone, and writes no script whole in its place", () => {
    const here = folder();
    const file = join(here, "nothing");
    expect(() => withWrapper(join(here, "no-such-wrapper"), () => standIn(file, "exit 0"))).toThrow(/ENOENT/u);
    expect(existsSync(file)).toBe(false);
  });
});
