// layer: process
// The order inside the stand-in for `gh` (`test/github-stand-in.ts`): a call
// takes its answer before it notes itself in `calls`, so the cases that wait
// for a note and then set the next answer (`daemon-drafts.test.ts`, F8) read
// each call's answer as the one set before its note. The case of the order
// holds the call at the first outside command it runs once its note stands
// (`held-after-note.ts`). A call that takes its
// answer while the case sets another, held inside its take by a `readlink` or
// a `cp` first on its `PATH`, answers with every part of one of the two.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { githubStandIn } from "./github-stand-in";
import { heldAfterNote } from "./held-after-note";
import { temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Runs the stand-in with the arguments, with `bin` first on its `PATH` where given, and gives what it printed on each stream and the code it exited with, once it ends. */
function printed(gh: string, args: string[], bin?: string): Promise<{ out: string; err: string; code: number | null }> {
  return new Promise((resolve, reject) => {
    const child = spawn(gh, args, { env: { PATH: `${bin === undefined ? "" : `${bin}:`}${process.env.PATH ?? "/usr/bin:/bin"}` } });
    let out = "";
    let err = "";
    child.stdout.on("data", (chunk: Buffer) => (out += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => (err += chunk.toString()));
    child.on("error", reject);
    child.on("close", (code) => resolve({ out, err, code }));
  });
}

describe("the stand-in for gh", () => {
  it("answers a call with what the case set before the call was noted, and the next call with what it set after", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = githubStandIn(made.base, made.repo);
    gh.answer("repo view", { out: "first", err: "warned", exit: 3 });
    const held = heldAfterNote(made.base, join(dirname(gh.gh[0]), "calls"), cleanups);
    const first = printed(gh.gh[0], ["repo", "view"], held.bin);
    await until(() => (held.arrived() && gh.calls().length === 1 ? true : undefined), "the first call noted and at its first outside command after its note", { read: () => gh.calls() });
    // The answer changes while the first call, noted, is held before it answers.
    gh.answer("repo view", { out: "second" });
    held.release();
    expect(await first).toEqual({ out: "first", err: "warned", code: 3 });
    expect(await printed(gh.gh[0], ["repo", "view"])).toEqual({ out: "second", err: "", code: 0 });
    expect(gh.calls()).toEqual(["repo view", "repo view"]);
  });

  it("answers a call that takes its answer while the case sets another with every part of one of the two", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = githubStandIn(made.base, made.repo);
    gh.answer("repo view", { out: "first", err: "warned", exit: 3 });
    // The call is held inside its take: at the `readlink` of its answer once it has read the link, or at the copy of an answer's output.
    const bin = join(made.base, "held-take");
    const [arrived, released] = [join(bin, "arrived"), join(bin, "released")];
    const waits = `/usr/bin/touch '${arrived}'; while [ ! -e '${released}' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done`;
    mkdirSync(bin);
    standIn(join(bin, "readlink"), `o=$(/usr/bin/readlink "$@"); s=$?; ${waits}; [ -z "$o" ] || printf '%s\\n' "$o"; exit $s`);
    standIn(join(bin, "cp"), `case "$*" in *.out" "*) ${waits} ;; esac\nexec /bin/cp "$@"`);
    cleanups.push(() => writeFileSync(released, ""));
    const first = printed(gh.gh[0], ["repo", "view"], bin);
    await until(() => (existsSync(arrived) ? true : undefined), "the call inside its take");
    gh.answer("repo view", { out: "second" });
    writeFileSync(released, "");
    const [before, after] = [{ out: "first", err: "warned", code: 3 }, { out: "second", err: "", code: 0 }];
    expect([before, after]).toContainEqual(await first);
    expect(await printed(gh.gh[0], ["repo", "view"])).toEqual(after);
  });
});
