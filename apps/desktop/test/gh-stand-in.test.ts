// layer: process
// The stand-in for `gh` the chain's cases make (`test/chain-run.ts#ghStandIn`).
// A call waits at its lock while another call holds it, and a case can end and
// remove its folder while a call of its daemon still waits there. Each case
// runs the stand-in as the daemon runs `gh pr view`, with a `sleep` first on
// its `PATH` that notes its first run: before it holds the lock, the stand-in
// runs `sleep` only in the lock's wait, so the note says the call waits there.
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { VIEW_FIELDS } from "../src/daemon/github";
import { ghStandIn, PULL_REQUEST_URL } from "./chain-run";
import { type Cleanups } from "./chain-work-item";
import { until } from "./waits";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** How a call of the stand-in ended: its exit code and what it printed on each stream. */
interface Ended {
  code: number | null;
  out: string;
  err: string;
}

/**
 * A stand-in for `gh` in a temporary repository with its lock standing, as a
 * call that holds it leaves it, and a call of `gh pr view` with the arguments
 * the daemon gives it (`src/daemon/github.ts`), which the case has read waits
 * at the lock. The case's cleanup stops the call by its process id, where it
 * still runs, and waits for it to end before anything is removed.
 */
async function waitingCall(): Promise<{ folder: string; repo: string; gh: ReturnType<typeof ghStandIn>; call: ChildProcess; ended: Promise<Ended> }> {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const gh = ghStandIn(cleanups, made.base);
  const folder = dirname(gh.gh[0]);
  mkdirSync(join(folder, "lock"));
  const bin = join(made.base, "bin");
  const waits = join(bin, "waits");
  mkdirSync(bin);
  standIn(join(bin, "sleep"), `touch '${waits}'\nexec /bin/sleep "$@"`);
  const call = spawn(gh.gh[0], ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS], { cwd: made.repo, env: { ...process.env, PATH: `${bin}:${process.env.PATH ?? ""}` } });
  let out = "";
  let err = "";
  call.stdout.on("data", (chunk: Buffer) => (out += chunk.toString()));
  call.stderr.on("data", (chunk: Buffer) => (err += chunk.toString()));
  const ended = new Promise<Ended>((resolve) => call.on("close", (code) => resolve({ code, out, err })));
  cleanups.push(async () => {
    if (call.exitCode === null && call.signalCode === null) {
      call.kill("SIGKILL");
      await ended;
    }
  });
  await until(() => (existsSync(waits) ? true : undefined), "the stand-in's mark that its call waits");
  return { folder, repo: made.repo, gh, call, ended };
}

describe("the stand-in for gh", { timeout: 30_000 }, () => {
  it("ends a call that waits at its lock within a second of its folder's removal, with an exit code other than 0 and nothing printed", async () => {
    const { folder, ended } = await waitingCall();
    // The folder goes in one step, its lock with it, so the call cannot take the lock between the removal of the lock and that of the folder.
    const gone = `${folder}-gone`;
    renameSync(folder, gone);
    removeFolder(gone);
    // A wait that measures time on purpose: the fact is that the call ends within one poll of the lock's wait, and a second holds a hundred polls of 0.01 s.
    const within = await Promise.race([ended, new Promise<"still running">((resolve) => setTimeout(() => resolve("still running"), 1000))]);
    expect(within).not.toBe("still running");
    const { code, out, err } = within as Ended;
    expect(code).not.toBe(0);
    expect(code).not.toBeNull();
    expect([out, err]).toEqual(["", ""]);
  });

  it("keeps a call waiting at its lock while its folder stands, noting no call, and the call then takes its number and answers `pr view` once the lock is gone", async () => {
    const { folder, repo, gh, call, ended } = await waitingCall();
    expect([call.exitCode, call.signalCode]).toEqual([null, null]);
    expect(gh.calls()).toEqual([]);
    rmSync(join(folder, "lock"), { recursive: true });
    const head = git(repo, "rev-parse", "HEAD").trim();
    expect(await ended).toEqual({
      code: 0,
      out: `{"number":1,"url":"${PULL_REQUEST_URL}","state":"OPEN","isDraft":false,"headRefOid":"${head}","baseRefName":"main","mergedAt":null,"statusCheckRollup":[]}\n`,
      err: "",
    });
    expect(gh.calls()).toEqual([["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS]]);
  });
});
