// layer: process
// The command `scripts/checks-wait.mjs`, which waits on one pull request's
// checks at one commit and ends at the first check that failed, at every check
// passed, where the head moves, or at the run's bound (#1371). Each case runs
// the command as a process, with the stand-in `gh` of `fixtures/checks-wait/`
// first on its PATH. The stand-in answers each call from the answers the case
// wrote, in turn where the case lists several, and notes every call, so a read
// the command should not make shows as a call the case can see. The checks are
// the shape `gh pr checks --json` printed for #1367, whose head failed
// `records` 13 s after it started while the run that waited on it sat 1 h 40 min.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
const VIEW = `pr view ${PR} --json headRefOid`;
const CHECKS = `pr checks ${PR} --json name,workflow,bucket,state,link,completedAt`;

/** The head of the pull request, as `gh pr view --json headRefOid` prints it. */
const headAt = (oid: string): Answer => ({ stdout: JSON.stringify({ headRefOid: oid }) });
/** The list `gh pr checks --json` prints. */
const listing = (...checks: Check[]): Answer => ({ stdout: JSON.stringify(checks) });
/** What gh answers for a head that has no check: exit 1 and a line on stderr. */
const NONE: Answer = { status: 1, stderr: "no checks reported on the 'test/328-the-chain-choice-cases-fail-on-the-hosted-runner' branch\n" };

/** The answers of a pull request whose head stays `oid`, and whose checks answer as `entry`. */
const reads = (entry: Entry, oid = HEAD): Record<string, Entry> => ({ [VIEW]: headAt(oid), [CHECKS]: entry });

type Ran = { status: number | null; lines: string[]; stdout: string; stderr: string; calls: string[] };

const folders: string[] = [];
afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

/** Runs the command with the stand-in's answers. The wait between two reads is 40 ms, and the environment holds nothing of the suite's own. */
function wait(args: string[], answers: Record<string, Entry>, values: Record<string, string> = {}, path = `${STAND_IN}:${process.env.PATH ?? ""}`): Ran {
  const folder = mkdtempSync(join(tmpdir(), "owlery-checks-wait-"));
  folders.push(folder);
  const calls = join(folder, "calls");
  writeFileSync(calls, "");
  writeFileSync(join(folder, "answers.json"), JSON.stringify(answers));
  const ran = spawnSync(process.execPath, [COMMAND, ...args], {
    encoding: "utf8",
    // A wait that measures time on purpose: a command that no longer ends where it should is ended here, so the case fails at once and not at the hour its bound names.
    timeout: 30_000,
    env: { PATH: path, ELECTRON_RUN_AS_NODE: "1", GH_STAND_IN_NODE: process.execPath, GH_STAND_IN_CALLS: calls, GH_STAND_IN_ANSWERS: join(folder, "answers.json"), CHECKS_WAIT_EVERY_MS: "40", ...values },
  });
  const called = readFileSync(calls, "utf8")
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => (JSON.parse(line) as string[]).join(" "));
  return { status: ran.status, lines: ran.stdout.split("\n").filter((line) => line !== ""), stdout: ran.stdout, stderr: ran.stderr, calls: called };
}

/** The arguments of a wait on #1367 at its head. */
const on = (until: string, ...more: string[]): string[] => [PR, HEAD, "--until", until, ...more];

describe("a wait that ends at a check that failed", () => {
  // The issue's third Done when. The pull request's head lists one failed check and two pending, and the bound is an hour away.
  it("ends at the first read, with the first line naming the failed check by its workflow and name and its link, while others are still pending", () => {
    const ran = wait(on(FAR()), reads(listing(check("pending", "check", ""), check("fail", "records", "2026-12-16T11:11:46Z", "inspection"), check("pending", "app", ""))));
    expect(ran.stderr).toBe("");
    expect(ran.status).toBe(1);
    expect(ran.calls).toEqual([VIEW, CHECKS, VIEW]);
    expect(ran.lines[0]).toMatch(/^checks-wait: 1367 at 426c4038f008142f3e47d3d486196063d026b87b, until \d{4}-.*: a check failed: inspection \/ records, fail https:\/\/github\.com\/MichaelYcJo\/owlery\/actions\/runs\/1\/job\/7\.$/);
    expect(ran.lines.slice(1)).toEqual(["  pending check / check", "  fail inspection / records concluded 2026-12-16T11:11:46Z", "  pending check / app"]);
  });

  it("ends at a failed check that comes at a later read, once the earlier reads held only pending checks", () => {
    const ran = wait(on(FAR()), reads([listing(check("pending", "check", "")), listing(check("pending", "check", "")), listing(check("fail", "check"))]));
    expect(ran.status).toBe(1);
    expect(ran.calls.filter((call) => call === CHECKS)).toHaveLength(3);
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
  // W7: gh lists the newest run of each check alone (frame G9), so the command reads that list and no rollup, whose read the stand-in does not answer.
  it("ends at 0 once at least one check is listed and each is a pass or skipped, naming each check, from gh's list alone", () => {
    const ran = wait(on(FAR()), reads(listing(check("pass", "changes"), check("skipping", "app"))));
    expect(ran.status).toBe(0);
    expect(ran.calls).toEqual([VIEW, CHECKS, VIEW]);
    expect(ran.lines[0]).toMatch(/: every check passed\.$/);
    expect(ran.lines.slice(1)).toEqual(["  pass check / changes concluded 2026-12-16T11:11:47Z", "  skipping check / app concluded 2026-12-16T11:11:47Z"]);
  });

  it("goes on while a check is pending, and ends at 0 at the read where the last one passes", () => {
    const ran = wait(on(FAR()), reads([listing(check("pass", "changes"), check("pending", "check", "")), listing(check("pass", "changes"), check("pass", "check"))]));
    expect(ran.status).toBe(0);
    expect(ran.calls.filter((call) => call === CHECKS)).toHaveLength(2);
  });
});

describe("a wait that runs to its bound", () => {
  it("ends at the bound with 3 and lists each check of its last read with its bucket, where a check stays pending", () => {
    // A wait that measures time on purpose: the bound is the case's fact. The second read's first call never answers, so the bound comes after one whole read on any machine, with that call still out. 3 s leaves the first read the room `docs/testing.md` *Waits* records.
    const ran = wait(on(new Date(Date.now() + 3_000).toISOString()), { [VIEW]: [headAt(HEAD), headAt(HEAD), { hang: true }], [CHECKS]: listing(check("pass", "changes"), check("pending", "app", "")) });
    expect(ran.status).toBe(3);
    expect(ran.lines[0]).toMatch(/: the bound came, a check was still running\.$/);
    expect(ran.lines.slice(1)).toEqual(["  pass check / changes concluded 2026-12-16T11:11:47Z", "  pending check / app"]);
    expect(ran.calls).toEqual([VIEW, CHECKS, VIEW, VIEW]);
  });

  it("ends at the bound, with a line that says no check was listed, where gh lists none, as on #329", () => {
    // A wait that measures time on purpose: as the case above.
    const ran = wait(on(new Date(Date.now() + 3_000).toISOString()), { [VIEW]: [headAt(HEAD), headAt(HEAD), { hang: true }], [CHECKS]: NONE });
    expect(ran.status).toBe(3);
    expect(ran.lines).toHaveLength(1);
    expect(ran.lines[0]).toMatch(/: the bound came, no check was listed on the commit\.$/);
    expect(ran.calls).toEqual([VIEW, CHECKS, VIEW, VIEW]);
  });

  it("reads again after a head with no check and ends at the checks that come, and not at 2", () => {
    const ran = wait(on(FAR()), reads([NONE, NONE, listing(check("fail", "check"))]));
    expect(ran.status).toBe(1);
    expect(ran.calls.filter((call) => call === CHECKS)).toHaveLength(3);
  });

  // A wait that measures time on purpose: the bound is 1.5 s away and the call to gh never answers, so the fact is that the wait ends at the bound with the call still out.
  it("ends at the bound with a call of gh still out, and says no read completed", () => {
    const ran = wait(on(new Date(Date.now() + 1_500).toISOString()), { [VIEW]: { hang: true } });
    expect(ran.status).toBe(3);
    expect(ran.lines).toEqual([expect.stringMatching(/: the bound came, no read completed\.$/)]);
  });

  it("reads once where the bound has already passed, and ends as that read decides", () => {
    const past = new Date(Date.now() - 60_000).toISOString();
    const failed = wait(on(past), reads(listing(check("fail", "check"))));
    expect(failed.status).toBe(1);
    expect(failed.calls).toEqual([VIEW, CHECKS, VIEW]);
    const pending = wait(on(past), reads(listing(check("pending", "check", ""))));
    expect(pending.status).toBe(3);
    expect(pending.calls).toEqual([VIEW, CHECKS, VIEW]);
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
    const ran = wait(on(FAR()), { [VIEW]: [headAt(HEAD), headAt(HEAD), headAt(NEWER)], [CHECKS]: listing(check("pending", "check", "")) });
    expect(ran.status).toBe(4);
    expect(ran.lines[0]).toContain(NEWER);
  });

  it("ends at 4 where the head moved between the calls of one read, though the checks it read are a pass", () => {
    const ran = wait(on(FAR()), { [VIEW]: [headAt(HEAD), headAt(NEWER)], [CHECKS]: listing(check("pass", "check")) });
    expect(ran.status).toBe(4);
    expect(ran.calls).toEqual([VIEW, CHECKS, VIEW]);
  });

  it("ends at 4 and not at 1 where a read holds a moved head and a failed check", () => {
    const ran = wait(on(FAR()), reads(listing(check("fail", "check")), NEWER));
    expect(ran.status).toBe(4);
  });

  it("takes the commit as a prefix of the head, in either case", () => {
    const ran = wait([PR, HEAD.slice(0, 7).toUpperCase(), "--until", FAR()], reads(listing(check("pass", "check"))));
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

  it("ends at 2 for an answer that does not read as JSON, and for a head with no id", () => {
    expect(wait(on(FAR()), reads({ stdout: "<html>" })).status).toBe(2);
    const noId = wait(on(FAR()), { [VIEW]: { stdout: "{}" }, [CHECKS]: listing(check("pass", "check")) });
    expect(noId.status).toBe(2);
    expect(noId.lines[0]).toContain("does not read");
  });

  it("ends at 2 for a bucket outside gh's five, naming the value, and never at a pass", () => {
    const ran = wait(on(FAR()), reads(listing(check("pass", "changes"), check("stuck", "check"))));
    expect(ran.status).toBe(2);
    expect(ran.lines[0]).toContain('the bucket "stuck"');
  });
});

describe("a pull request of another repository", () => {
  it("names the repository in each call of gh", () => {
    const answers = { [`${VIEW} --repo ${REPO}`]: headAt(HEAD), [`${CHECKS} --repo ${REPO}`]: listing(check("fail", "check")) };
    const ran = wait(on(FAR(), "--repo", REPO), answers);
    expect(ran.status).toBe(1);
    expect(ran.calls).toEqual([`${VIEW} --repo ${REPO}`, `${CHECKS} --repo ${REPO}`, `${VIEW} --repo ${REPO}`]);
  });
});
