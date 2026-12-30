// layer: process
// The command `scripts/checks-wait.mjs`, which waits on one pull request's
// checks at one commit and ends at the first check that failed or workflow that
// ended without passing, once each check it was told to wait for is listed, every
// check passed and no workflow run of the commit has still to end (#2128), where
// the head moves, or at the run's bound (#1371). Each case runs the command as a process, with the stand-in `gh` of
// `fixtures/checks-wait/` first on its PATH. The stand-in answers each call
// from the answers the case wrote, in turn where the case lists several, and
// notes every call, so a read the command should not make shows as a call the
// case can see. The checks are the shape `gh pr checks --json` printed for
// #1367, whose head failed `records` 13 s after it started while the run that
// waited on it sat 1 h 40 min. The workflow runs are the shape `gh api` printed
// for #2177.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";

const COMMAND = ownPath("scripts/checks-wait.mjs", __filename);
const STAND_IN = join(__dirname, "fixtures", "checks-wait");

const HEAD = "426c4038f008142f3e47d3d486196063d026b87b";
const NEWER = "b08cf83850b46e3f09a7fc7b6659ec0d384c9163";
/** A bound an hour away, so a wait that ends here ended at its read and not at the bound. */
const FAR = (): string => new Date(Date.now() + 3_600_000).toISOString();

/** What the stand-in `gh` prints and the code it exits with, for one call, or a call that never answers. */
type Answer = { stdout?: string; stderr?: string; status?: number; hang?: boolean };
/** One call's answers: one, or a list that the calls take in turn. */
type Entry = Answer | Answer[];

type Check = { bucket: string; completedAt: string; link: string; name: string; startedAt: string; state: string; workflow: string };

/** The time gh prints for a check that has not started or concluded, as `gh pr checks --json` prints it. */
const NO_TIME = "0001-01-01T00:00:00Z";

/** A check as `gh pr checks --json` listed it for #1367; a completedAt of "" is a check with no conclusion, which carries gh's zero date. */
const check = (bucket: string, name: string, completedAt = "2026-12-16T11:11:47Z", workflow = "check"): Check => ({
  bucket,
  completedAt: completedAt === "" ? NO_TIME : completedAt,
  link: `https://github.com/MichaelYcJo/owlery/actions/runs/1/job/${name.length}`,
  name,
  startedAt: completedAt === "" ? NO_TIME : completedAt,
  state: bucket.toUpperCase(),
  workflow,
});

const PR = "1367";
const REPO = "MichaelYcJo/owlery";
const VIEW = `pr view ${PR} --json headRefOid,url`;
const RUNS = `api --hostname github.com repos/${REPO}/actions/runs?head_sha=${HEAD}&per_page=100`;
const CHECKS = `pr checks ${PR} --json name,workflow,bucket,state,link,completedAt`;

/** The calls of one whole read, in their order. */
const READ = [VIEW, RUNS, CHECKS, VIEW];

/** The head of the pull request, as `gh pr view --json headRefOid,url` prints it. */
const headAt = (oid: string, repository = `github.com/${REPO}`): Answer => ({ stdout: JSON.stringify({ headRefOid: oid, url: `https://${repository}/pull/${PR}` }) });
/** A workflow run as GitHub's list of the runs of a commit holds it, ended and passed where the case says nothing else. */
const run = (more: Partial<Record<"id" | "workflow_id", number> & Record<"name" | "event" | "status" | "run_started_at", string> & { conclusion: string | null }> = {}): Record<string, unknown> => {
  const id = more.id ?? 1;
  return { id, name: "check", workflow_id: 11, event: "pull_request", status: "completed", conclusion: "success", created_at: "2026-12-16T11:11:30Z", run_started_at: "2026-12-16T11:11:30Z", html_url: `https://github.com/${REPO}/actions/runs/${String(id)}`, ...more };
};
/** What `gh api` prints for the workflow runs of a commit. */
const ranAs = (...runs: Record<string, unknown>[]): Answer => ({ stdout: JSON.stringify({ total_count: runs.length, workflow_runs: runs }) });
/** The run of `check` while it goes on. */
const GOING = run({ status: "in_progress", conclusion: null });
/** The list `gh pr checks --json` prints. */
const listing = (...checks: Check[]): Answer => ({ stdout: JSON.stringify(checks) });
/** What gh answers for a head that has no check: exit 1 and a line on stderr. */
const NONE: Answer = { status: 1, stderr: "no checks reported on the 'test/328-the-chain-choice-cases-fail-on-the-hosted-runner' branch\n" };

/** The answers of a pull request whose head stays `oid`, whose checks answer as `entry`, and whose workflow runs answer as `runs`: one run, ended and passed, where the case says nothing else. */
const reads = (entry: Entry, oid = HEAD, runs: Entry = ranAs(run())): Record<string, Entry> => ({ [VIEW]: headAt(oid), [RUNS]: runs, [CHECKS]: entry });

type Ran = { status: number | null; lines: string[]; stdout: string; stderr: string; calls: string[] };

const folders: string[] = [];
afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

/** Writes the answers as the folder the stand-in reads, whose form `fixtures/checks-wait/gh` gives. */
function writeAnswers(folder: string, answers: Record<string, Entry>): void {
  mkdirSync(folder);
  writeFileSync(join(folder, "keys"), Object.keys(answers).map((key) => `${key}\n`).join(""));
  Object.values(answers).forEach((entry, at) => {
    [entry].flat().forEach((answer, turn) => {
      const into = join(folder, String(at + 1), String(turn));
      mkdirSync(into, { recursive: true });
      if (answer.hang === true) writeFileSync(join(into, "hang"), "");
      writeFileSync(join(into, "stdout"), answer.stdout ?? "");
      writeFileSync(join(into, "stderr"), answer.stderr ?? "");
      writeFileSync(join(into, "status"), `${String(answer.status ?? 0)}\n`);
    });
  });
}

/** Runs the command with the stand-in's answers. The wait between two reads is 40 ms, and the environment holds nothing of the suite's own. */
function wait(args: string[], answers: Record<string, Entry>, values: Record<string, string> = {}, path = `${STAND_IN}:${process.env.PATH ?? ""}`): Ran {
  const folder = mkdtempSync(join(tmpdir(), "owlery-checks-wait-"));
  folders.push(folder);
  const calls = join(folder, "calls");
  writeFileSync(calls, "");
  writeAnswers(join(folder, "answers"), answers);
  const ran = spawnSync(process.execPath, [COMMAND, ...args], {
    encoding: "utf8",
    // A wait that measures time on purpose: a command that no longer ends where it should is ended here, so the case fails at once and not at the hour its bound names.
    timeout: 30_000,
    env: { PATH: path, ELECTRON_RUN_AS_NODE: "1", GH_STAND_IN_CALLS: calls, GH_STAND_IN_ANSWERS: join(folder, "answers"), CHECKS_WAIT_EVERY_MS: "40", ...values },
  });
  const called = readFileSync(calls, "utf8")
    .split("\n")
    .filter((line) => line !== "");
  return { status: ran.status, lines: ran.stdout.split("\n").filter((line) => line !== ""), stdout: ran.stdout, stderr: ran.stderr, calls: called };
}

/** The arguments of a wait on #1367 at its head, which stands on the check `changes` and on each one `more` names. */
const on = (until: string, ...more: string[]): string[] => [PR, HEAD, "--until", until, "--check", "changes", ...more];

describe("a wait that ends at a check that failed", () => {
  // The issue's third Done when. The pull request's head lists one failed check and two pending, and the bound is an hour away.
  it("ends at the first read, with the first line naming the failed check by its workflow and name and its link, while others are still pending", () => {
    const ran = wait(on(FAR()), reads(listing(check("pending", "check", ""), check("fail", "records", "2026-12-16T11:11:46Z", "inspection"), check("pending", "app", "")), HEAD, ranAs(GOING)));
    expect(ran.stderr).toBe("");
    expect(ran.status).toBe(1);
    expect(ran.calls).toEqual(READ);
    expect(ran.lines[0]).toMatch(/^checks-wait: 1367 at 426c4038f008142f3e47d3d486196063d026b87b, until \d{4}-.*: a check failed: inspection \/ records, fail https:\/\/github\.com\/MichaelYcJo\/owlery\/actions\/runs\/1\/job\/7\.$/);
    expect(ran.lines.slice(1)).toEqual(["  pending check / check", "  fail inspection / records concluded 2026-12-16T11:11:46Z", "  pending check / app"]);
  });

  it("ends at a failed check that comes at a later read, once the earlier one held only a pending check", () => {
    const ran = wait(on(FAR()), reads([listing(check("pending", "check", "")), listing(check("fail", "check"))]));
    expect(ran.status).toBe(1);
    expect(ran.calls.filter((call) => call === CHECKS)).toHaveLength(2);
  });

  it("names the check that concluded first where several failed", () => {
    const ran = wait(on(FAR()), reads(listing(check("fail", "inspection", "2026-12-16T11:12:32Z"), check("fail", "records", "2026-12-16T11:11:46Z"))));
    expect(ran.status).toBe(1);
    expect(ran.lines[0]).toContain("check / records");
  });

  it("ends at a check that was cancelled, and says it was cancelled", () => {
    const ran = wait(on(FAR()), reads(listing(check("pass", "changes"), check("cancel", "unit (1)"), check("pending", "app", ""))));
    expect(ran.status).toBe(1);
    expect(ran.lines[0]).toContain("a check was cancelled: check / unit (1), cancel");
  });

});

describe("a wait that ends where every check passed", () => {
  // gh lists the newest run of each check alone, so the command reads that list and no rollup, whose read the stand-in does not answer.
  it("ends at 0 once at least one check is listed and each is a pass or skipped, naming each check, from gh's list alone", () => {
    const ran = wait(on(FAR()), reads(listing(check("pass", "changes"), check("skipping", "app"))));
    expect(ran.status).toBe(0);
    expect(ran.calls).toEqual(READ);
    expect(ran.lines[0]).toMatch(/: every check passed\.$/);
    expect(ran.lines.slice(1)).toEqual(["  pass check / changes concluded 2026-12-16T11:11:47Z", "  skipping check / app concluded 2026-12-16T11:11:47Z"]);
  });

  it("goes on while a check is pending, and ends at 0 at the read where the last one passes", () => {
    const ran = wait(on(FAR()), reads([listing(check("pass", "changes"), check("pending", "check", "")), listing(check("pass", "changes"), check("pass", "check"))]));
    expect(ran.status).toBe(0);
    expect(ran.calls.filter((call) => call === CHECKS)).toHaveLength(2);
  });
});

/** A bound a minute gone, so the wait takes one whole read, for which the command allows 20 s, and ends at 3 where that read decides nothing. No case that takes it races the bound. */
const PAST = (): string => new Date(Date.now() - 60_000).toISOString();
/** The checks GitHub lists of #2177 while its job `check`, which needs the others, is not made yet: each listed one passed or was skipped. */
const GREEN = listing(check("pass", "changes"), check("skipping", "unit"), check("pass", "records", "2026-12-16T11:11:46Z", "inspection"));

describe("a check the wait is told to wait for", () => {
  // The second Done when of #2128, in the shape of #1505: its base is no branch `check` runs for, so no run of that workflow is there to say that a check is missing.
  it("ends the wait at 3 at the bound while GitHub does not list it, though each listed check and workflow run passed, and the first line names it", () => {
    const ran = wait(on(PAST(), "--check", "check", "--check", "inspection"), reads(GREEN));
    expect(ran.status).toBe(3);
    expect(ran.lines[0]).toMatch(/: the bound came, GitHub did not list on the commit: check, inspection\.$/);
    expect(ran.lines).toHaveLength(4);
  });

  it("ends the wait at 0 at the read that lists it as passed", () => {
    const ran = wait(on(FAR(), "--check", "check"), reads([GREEN, listing(check("pass", "changes"), check("pass", "check"))]));
    expect(ran.status).toBe(0);
    expect(ran.calls).toEqual([...READ, ...READ]);
  });

  it("ends the wait at 1 where it was skipped, unless another check of its name passed", () => {
    const ran = wait(on(FAR(), "--check", "unit"), reads(GREEN));
    expect(ran.status).toBe(1);
    expect(ran.lines[0]).toContain(": a named check did not pass: check / unit, skipping https://github.com/");
    expect(wait(on(FAR()), reads(listing(check("skipping", "changes"), check("pass", "changes", "2026-12-16T11:11:46Z", "inspection")))).status).toBe(0);
  });
});

describe("a wait whose list is green while a workflow run is still to end", () => {
  // The third Done when of #2128.
  it("goes on while the run has not ended, and ends at 0 at the read that finds it ended, with the check that came late among its lines", () => {
    const ran = wait(on(FAR()), reads([GREEN, listing(check("pass", "changes"), check("pass", "check"))], HEAD, [ranAs(GOING), ranAs(run())]));
    expect(ran.stderr).toBe("");
    expect(ran.status).toBe(0);
    expect(ran.calls).toEqual([...READ, ...READ]);
    expect(ran.lines[0]).toMatch(/: every check passed\.$/);
    expect(ran.lines.slice(1)).toEqual(["  pass check / changes concluded 2026-12-16T11:11:47Z", "  pass check / check concluded 2026-12-16T11:11:47Z"]);
  });

  it("ends at 3 at the bound where runs stay queued and waiting, and its first line names each one's workflow, status and address, and no run that ended", () => {
    const ran = wait(on(PAST()), reads(GREEN, HEAD, ranAs(run({ id: 7, status: "queued", conclusion: null }), run({ id: 8, name: "inspection", workflow_id: 12 }), run({ id: 9, name: "package", workflow_id: 13, status: "waiting", conclusion: null }))));
    expect(ran.status).toBe(3);
    expect(ran.calls).toEqual(READ);
    expect(ran.lines[0]).toContain(`: the bound came, a workflow had not ended: check, queued https://github.com/${REPO}/actions/runs/7, package, waiting https://github.com/${REPO}/actions/runs/9.`);
    expect(ran.lines).toHaveLength(4);
  });

  it("ends at 3 at the bound where a run waits for an approval, by its conclusion or by its status, and its first line says so", () => {
    const ran = wait(on(PAST()), reads(GREEN, HEAD, ranAs(run({ id: 7, conclusion: "action_required" }), run({ id: 8, name: "package", workflow_id: 13, status: "action_required", conclusion: null }))));
    expect(ran.status).toBe(3);
    expect(ran.lines[0]).toContain(`: the bound came, a workflow waits for a person's approval on GitHub: check, action_required https://github.com/${REPO}/actions/runs/7, package, action_required https://github.com/${REPO}/actions/runs/8.`);
  });

  it("names a check that still runs and the workflow that had not ended together", () => {
    const ran = wait(on(PAST()), reads(listing(check("pass", "changes"), check("pending", "app", "")), HEAD, ranAs(GOING)));
    expect(ran.status).toBe(3);
    expect(ran.lines[0]).toContain(`: the bound came, a check was still running; a workflow had not ended: check, in_progress https://github.com/${REPO}/actions/runs/1.`);
  });
});

describe("a workflow run that ended without passing", () => {
  it("ends the wait at 1 where no listed check failed, naming each such run's workflow, conclusion and address, one with no conclusion among them", () => {
    const ran = wait(on(FAR()), reads(GREEN, HEAD, ranAs(run({ id: 7, conclusion: "cancelled" }), run({ id: 8, name: "package", workflow_id: 13, conclusion: null }))));
    expect(ran.status).toBe(1);
    expect(ran.lines[0]).toContain(`: a workflow ended without passing: check, cancelled https://github.com/${REPO}/actions/runs/7, package, completed https://github.com/${REPO}/actions/runs/8.`);
    expect(ran.lines).toHaveLength(4);
  });

  it("ends the wait at 1 where GitHub lists no check, as for a workflow it could not start", () => {
    const ran = wait(on(FAR()), reads(NONE, HEAD, ranAs(run({ conclusion: "startup_failure" }))));
    expect(ran.status).toBe(1);
    expect(ran.lines).toEqual([expect.stringContaining("a workflow ended without passing: check, startup_failure")]);
  });

  it("gives way to a listed check that failed, which the first line names", () => {
    const ran = wait(on(FAR()), reads(listing(check("fail", "records")), HEAD, ranAs(run({ conclusion: "failure" }))));
    expect(ran.status).toBe(1);
    expect(ran.lines[0]).toContain(": a check failed: check / records, fail");
  });

  it("is none that concluded neutral or skipped, beside which the wait ends at 0", () => {
    expect(wait(on(FAR()), reads(GREEN, HEAD, ranAs(run({ conclusion: "neutral" }), run({ workflow_id: 12, conclusion: "skipped" })))).status).toBe(0);
  });
});

describe("two runs of one workflow", () => {
  const early = { id: 5, run_started_at: "2026-12-16T11:11:30Z" };
  const late = { id: 6, run_started_at: "2026-12-16T11:12:30Z" };

  it("counts the newer one alone where both ended, whichever GitHub lists first", () => {
    const failed = run({ ...early, conclusion: "cancelled" });
    const passed = run(late);
    expect(wait(on(FAR()), reads(GREEN, HEAD, ranAs(failed, passed))).status).toBe(0);
    expect(wait(on(FAR()), reads(GREEN, HEAD, ranAs(passed, failed))).status).toBe(0);
  });

  it("goes on while the newer one runs, though the older one passed", () => {
    const ran = wait(on(PAST()), reads(GREEN, HEAD, ranAs(run(early), run({ ...late, status: "in_progress", conclusion: null }))));
    expect(ran.status).toBe(3);
    expect(ran.lines[0]).toContain("actions/runs/6");
  });

  // Two pull requests on one commit: the newer run is the other one's, and GitHub makes the job `check` of the older one only once its other jobs ended.
  it("goes on while the older one runs, though the newer one passed, and the first line names the older one alone", () => {
    const ran = wait(on(PAST()), reads(GREEN, HEAD, ranAs(run({ ...early, status: "in_progress", conclusion: null }), run(late))));
    expect(ran.status).toBe(3);
    expect(ran.lines[0]).toContain(`: the bound came, a workflow had not ended: check, in_progress https://github.com/${REPO}/actions/runs/5.`);
  });

  it("counts a rerun of the earlier run as the newer, by when its last attempt began, and the later id where two began together", () => {
    const again = wait(on(FAR()), reads(GREEN, HEAD, ranAs(run({ ...early, run_started_at: "2026-12-16T11:13:30Z" }), run({ ...late, conclusion: "failure" }))));
    expect(again.status).toBe(0);
    const together = wait(on(FAR()), reads(GREEN, HEAD, ranAs(run({ ...late, run_started_at: early.run_started_at }), run({ ...early, conclusion: "failure" }))));
    expect(together.status).toBe(0);
  });

  it("counts the runs of one workflow for two events apart, and those of two workflows", () => {
    for (const other of [{ event: "push" }, { workflow_id: 12 }]) {
      expect(wait(on(FAR()), reads(GREEN, HEAD, ranAs(run({ ...early, ...other, conclusion: "failure" }), run(late)))).status).toBe(1);
    }
  });
});

describe("a head with no workflow run", () => {
  it("ends at 0 where each listed check passed, and says that GitHub lists no workflow run", () => {
    const ran = wait(on(FAR()), reads(GREEN, HEAD, ranAs()));
    expect(ran.status).toBe(0);
    expect(ran.lines[0]).toMatch(/: every check passed, and GitHub lists no workflow run of the commit\.$/);
  });

});

describe("workflow runs that do not read", () => {
  it.each<[string, Answer, string]>([
    ["the call fails", { status: 1, stderr: "gh: Not Found (HTTP 404)\n" }, "exited 1: gh: Not Found (HTTP 404)"],
    ["the answer is no JSON", { stdout: "<html>" }, "does not read: <html>"],
    ["the answer holds no list", { stdout: '{"total_count":0}' }, 'does not read: {"total_count":0}'],
    ["the answer gives no count", { stdout: JSON.stringify({ workflow_runs: [run()] }) }, "does not read"],
    ["the answer gives fewer runs than GitHub counts", { stdout: JSON.stringify({ total_count: 2, workflow_runs: [run()] }) }, `GitHub counts 2 workflow runs of ${HEAD} and listed 1`],
    ["a run has no status", ranAs({ ...run(), status: undefined }), "a workflow run with no id, workflow, event, status or time"],
    ["a run has no time", ranAs({ ...run(), run_started_at: null, created_at: null }), "a workflow run with no id, workflow, event, status or time"],
  ])("ends at 2 where %s, says so, and never passes on the list alone", (_, answer, said) => {
    const ran = wait(on(FAR()), reads(GREEN, HEAD, answer));
    expect(ran.status).toBe(2);
    expect(ran.lines).toEqual([expect.stringContaining(said)]);
  });
});

describe("a wait that runs to its bound", () => {
  it("ends at the bound with 3 and lists each check of its last read with its bucket, where a check stays pending", () => {
    const ran = wait(on(PAST()), reads(listing(check("pass", "changes"), check("pending", "app", ""))));
    expect(ran.status).toBe(3);
    expect(ran.lines[0]).toMatch(/: the bound came, a check was still running\.$/);
    expect(ran.lines.slice(1)).toEqual(["  pass check / changes concluded 2026-12-16T11:11:47Z", "  pending check / app"]);
    expect(ran.calls).toEqual(READ);
  });

  it.each([
    ["no workflow run", ranAs()],
    ["a workflow run that passed", ranAs(run())],
  ])("ends at the bound, with a line that says no check was listed, where gh lists none beside %s, as on #329", (_, runs) => {
    const ran = wait(on(PAST()), reads(NONE, HEAD, runs));
    expect(ran.status).toBe(3);
    expect(ran.lines).toEqual([expect.stringMatching(/: the bound came, no check was listed on the commit\.$/)]);
    expect(ran.calls).toEqual(READ);
  });

  it("reads again after a head with no check and ends at the checks that come, and not at 2", () => {
    const ran = wait(on(FAR()), reads([NONE, listing(check("fail", "check"))]));
    expect(ran.status).toBe(1);
    expect(ran.calls.filter((call) => call === CHECKS)).toHaveLength(2);
  });

  // A wait that measures time on purpose: the bound is 1.5 s away and the call to gh never answers, so the fact is that the wait ends at the bound with the call still out.
  it("ends at the bound with a call of gh still out, and says no read completed", () => {
    const ran = wait(on(new Date(Date.now() + 1_500).toISOString()), { [VIEW]: { hang: true } });
    expect(ran.status).toBe(3);
    expect(ran.lines).toEqual([expect.stringMatching(/: the bound came, no read completed\.$/)]);
  });

  it("ends at the bound with the call of the workflow runs still out", () => {
    // A wait that measures time on purpose: as the case above. Where the call before that one answers late, the bound comes with that one still out, and the wait ends the same, so the case says only that no later call was made.
    const ran = wait(on(new Date(Date.now() + 3_000).toISOString()), { ...reads(GREEN), [RUNS]: { hang: true } });
    expect(ran.status).toBe(3);
    expect(ran.calls).not.toContain(CHECKS);
    expect(ran.lines).toEqual([expect.stringMatching(/: the bound came, no read completed\.$/)]);
  });

  it("reads once where the bound has already passed, and ends as that read decides", () => {
    const ran = wait(on(PAST()), reads(listing(check("fail", "check"))));
    expect(ran.status).toBe(1);
    expect(ran.calls).toEqual(READ);
  });
});

describe("a head that is not the commit named", () => {
  it("ends at 4 at the first read, names both commits, and reads no check of the newer head", () => {
    const ran = wait(on(FAR()), reads(listing(check("pass", "check")), NEWER));
    expect(ran.status).toBe(4);
    expect(ran.calls).toEqual([VIEW]);
    expect(ran.lines).toHaveLength(1);
    expect(ran.lines[0]).toContain(NEWER);
    expect(ran.lines[0]).toContain(HEAD);
  });

  it("ends at 4 where the head moves after the wait began", () => {
    const ran = wait(on(FAR()), { [VIEW]: [headAt(HEAD), headAt(HEAD), headAt(NEWER)], [RUNS]: ranAs(GOING), [CHECKS]: listing(check("pending", "check", "")) });
    expect(ran.status).toBe(4);
    expect(ran.lines[0]).toContain(NEWER);
  });

  it("ends at 4 where the head moved between the calls of one read, though the checks it read are a pass", () => {
    const ran = wait(on(FAR()), { [VIEW]: [headAt(HEAD), headAt(NEWER)], [RUNS]: ranAs(run()), [CHECKS]: listing(check("pass", "check")) });
    expect(ran.status).toBe(4);
    expect(ran.calls).toEqual(READ);
  });

  it("ends at 4 and not at 1 where a read holds a moved head and a failed check", () => {
    const ran = wait(on(FAR()), reads(listing(check("fail", "check")), NEWER));
    expect(ran.status).toBe(4);
  });

  it("takes the commit as a prefix of the head, in either case", () => {
    const ran = wait([PR, HEAD.slice(0, 7).toUpperCase(), "--until", FAR(), "--check", "check"], reads(listing(check("pass", "check"))));
    expect(ran.status).toBe(0);
  });
});

describe("a wait that cannot ask", () => {
  const ok = reads(listing(check("pass", "check")));

  it.each([
    ["no pull request and no commit", [], "takes a pull request and a commit"],
    ["a commit of six characters", [PR, HEAD.slice(0, 6), "--until", "2026-12-18T15:40:00Z"], "not 7 to 40 hexadecimal"],
    ["a commit that is no hexadecimal", [PR, "main-branch", "--until", "2026-12-18T15:40:00Z"], "not 7 to 40 hexadecimal"],
    ["no --until", [PR, HEAD], "--until is required"],
    ["an --until with no value", [PR, HEAD, "--until"], "--until needs a value"],
    ["an --until that is no date", [PR, HEAD, "--until", "soon"], "not an ISO 8601"],
    ["an --until with no zone", [PR, HEAD, "--until", "2026-12-18T15:40:00"], "not an ISO 8601"],
    ["an --until that is no real date", [PR, HEAD, "--until", "2026-13-45T15:40:00Z"], "not an ISO 8601"],
    ["no --check", [PR, HEAD, "--until", "2026-12-18T15:40:00Z"], "--check is required, once for each check the wait stands on"],
    ["a --check with no value", [PR, HEAD, "--check", "--until", "2026-12-18T15:40:00Z"], "--check needs a value"],
    ["an option it does not know", [PR, HEAD, "--until", "2026-12-18T15:40:00Z", "--watch"], "--watch is no option"],
  ])("ends at 2 for %s, and calls no gh", (_, args, said) => {
    const ran = wait(args, ok);
    expect(ran.status).toBe(2);
    expect(ran.stdout).toContain(said);
    expect(ran.calls).toEqual([]);
  });

  it("ends at 2 with no gh on the PATH, and says gh could not start", () => {
    const empty = mkdtempSync(join(tmpdir(), "owlery-checks-wait-path-"));
    folders.push(empty);
    const ran = wait(on(FAR()), ok, {}, empty);
    expect(ran.status).toBe(2);
    expect(ran.stdout).toContain("could not start");
  });

  it("ends at 2 for a gh that fails other than as gh answers for a head with no check, and prints what gh wrote", () => {
    const ran = wait(on(FAR()), reads({ status: 1, stderr: "HTTP 502: Bad Gateway\n" }));
    expect(ran.status).toBe(2);
    expect(ran.lines[0]).toContain("exited 1: HTTP 502: Bad Gateway");
  });

  it("ends at 2 for an answer that does not read as JSON, and for a head with no id or no address", () => {
    expect(wait(on(FAR()), reads({ stdout: "<html>" })).status).toBe(2);
    const noId = wait(on(FAR()), { ...reads(GREEN), [VIEW]: { stdout: "{}" } });
    expect(noId.status).toBe(2);
    expect(noId.lines[0]).toContain("does not read");
    const noAddress = wait(on(FAR()), { ...reads(GREEN), [VIEW]: { stdout: JSON.stringify({ headRefOid: HEAD }) } });
    expect(noAddress.status).toBe(2);
    expect(noAddress.lines[0]).toContain("does not read");
  });

  it("ends at 2 for a bucket outside gh's five, naming the value, and never at a pass", () => {
    const ran = wait(on(FAR()), reads(listing(check("pass", "changes"), check("stuck", "check"))));
    expect(ran.status).toBe(2);
    expect(ran.lines[0]).toContain('the bucket "stuck"');
  });
});

describe("a pull request of another repository", () => {
  it("names the repository in each call of gh", () => {
    const answers = { [`${VIEW} --repo ${REPO}`]: headAt(HEAD), [RUNS]: ranAs(run()), [`${CHECKS} --repo ${REPO}`]: listing(check("fail", "check")) };
    const ran = wait(on(FAR(), "--repo", REPO), answers);
    expect(ran.status).toBe(1);
    expect(ran.calls).toEqual([`${VIEW} --repo ${REPO}`, RUNS, `${CHECKS} --repo ${REPO}`, `${VIEW} --repo ${REPO}`]);
  });

  // The stand-in answers the runs of the other repository alone, on its own host, so a read of any other ends the wait at 2.
  it("reads the workflow runs of the repository in the pull request's address, where it is named by the address and no --repo", () => {
    const address = "https://git.example.com/someone/other/pull/5";
    const view = `pr view ${address} --json headRefOid,url`;
    const runs = `api --hostname git.example.com repos/someone/other/actions/runs?head_sha=${HEAD}&per_page=100`;
    const checks = `pr checks ${address} --json name,workflow,bucket,state,link,completedAt`;
    const ran = wait([address, HEAD, "--until", FAR(), "--check", "changes"], { [view]: headAt(HEAD, "git.example.com/someone/other"), [runs]: ranAs(run()), [checks]: GREEN });
    expect(ran.status).toBe(0);
    expect(ran.calls).toEqual([view, runs, checks, view]);
  });
});
