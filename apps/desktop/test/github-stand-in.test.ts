// layer: process
// The order inside the stand-in for `gh` (`test/github-stand-in.ts`): a call
// takes its answer before it notes itself in `calls`, so the cases that wait
// for a note and then set the next answer (`daemon-drafts.test.ts`, F8) read
// each call's answer as the one set before its note.
import { spawn } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";
import { githubStandIn } from "./github-stand-in";
import { temporaryRepository } from "./repositories";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Runs the stand-in with the arguments and gives what it printed on each stream once it ends. */
function printed(gh: string, args: string[]): Promise<{ out: string; err: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(gh, args, { env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
    let out = "";
    let err = "";
    child.stdout.on("data", (chunk: Buffer) => (out += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => (err += chunk.toString()));
    child.on("error", reject);
    child.on("close", () => resolve({ out, err }));
  });
}

describe("the stand-in for gh", () => {
  it("answers a call with what the case set before the call was noted, and the next call with what it set after", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = githubStandIn(made.base, made.repo);
    gh.answer("repo view", { out: "first", err: "warned", sleep: 1 });
    const first = printed(gh.gh[0], ["repo", "view"]);
    await until(() => (gh.calls().length === 1 ? true : undefined), "the note of the first call", { read: () => gh.calls() });
    // The answer changes while the first call, noted, is still waiting to answer.
    gh.answer("repo view", { out: "second" });
    expect(await first).toEqual({ out: "first", err: "warned" });
    expect(await printed(gh.gh[0], ["repo", "view"])).toEqual({ out: "second", err: "" });
    expect(gh.calls()).toEqual(["repo view", "repo view"]);
  });
});
