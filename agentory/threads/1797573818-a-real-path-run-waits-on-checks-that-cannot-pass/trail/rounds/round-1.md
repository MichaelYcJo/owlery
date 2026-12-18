# Review round 1: 1797573818-a-real-path-run-waits-on-checks-that-cannot-pass

```iadd
target: 4be2725db against origin/release/v0.10.3
```

This is the first round of the work item, so no fact is carried from an earlier round. Every verdict below was reached at the target. The issue was read with `gh issue view 1371`. The code was read before the work item's records, as stage 1 asks.

## Findings

### 1. Two cases bound their own run time at 10 s, where the exit code already shows the fact

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/checks-wait.test.ts:100`, `apps/desktop/test/checks-wait.test.ts:172`, `apps/desktop/test/checks-wait.test.ts:59`, `apps/desktop/test/checks-wait.test.ts:73`, `apps/desktop/test/checks-wait.test.ts:80`
evidence: read `apps/desktop/test/checks-wait.test.ts:74-85`, `apps/desktop/test/checks-wait.test.ts:93-101`, `apps/desktop/test/checks-wait.test.ts:168-173`, `docs/testing.md` *Waits*, the paragraph that opens **A case that bounds a clock reading from above**
```

Why it matters: `docs/testing.md` *Waits* says that a case which bounds a clock reading from above bounds it at the least interval its other side waits, never at a number written between the two sides. It also says that where the other side shows as a state, such as an exit with no code, the case asserts the state and reads no clock for it. Both cases break that clause. In the case at `:93`, a command that waited for the pending checks would run until the spawn's 30 s timeout at `:77`, and `ran.status` would then be `null`. The case already asserts `status` 1 and the exact list of three calls at `:96-97`. In the case at `:168`, a command that did not end a call still out at the bound would also hang to the 30 s timeout, and the case already asserts `status` 3 at `:170`. The bound of 10 s at `:100` and `:172` stands between the two sides. A slow run of correct code can cross it, and it pins nothing the exit code does not. The field `took` is read nowhere else, so the fix removes it too.

```ts
// apps/desktop/test/checks-wait.test.ts
type Ran = { status: number | null; lines: string[]; stdout: string; stderr: string; calls: string[] };
// in wait(): remove `const started = Date.now();` and `const took = Date.now() - started;`, and return
  return { status: ran.status, lines: ran.stdout.split("\n").filter((line) => line !== ""), stdout: ran.stdout, stderr: ran.stderr, calls: called };
// remove the line `expect(ran.took).toBeLessThan(10_000);` from the case at :93 and from the case at :168
```

```iadd
verdict: fixed e6f675b78
answer: Removed the `took` field of `wait()` and both `expect(ran.took).toBeLessThan(10_000)` lines, as the record proposes; `took` was read nowhere else. The exit code and the exact call list hold the fact. Shown red: with the command's `child.kill("SIGKILL")` commented out, the three bound cases fail on `expected null to be 3` (the 30 s spawn timeout, status null) with no clock read in the cases.
```

### 2. A check still pending prints as `concluded 0001-01-01T00:00:00Z`, and the cases never give gh's real shape

```iadd
severity: should
kind: handover mismatch
location: `scripts/checks-wait.mjs:172`, `scripts/checks-wait.mjs:180`, `scripts/checks-wait.mjs:188`, `apps/desktop/test/checks-wait.test.ts:8-10`, `apps/desktop/test/checks-wait.test.ts:34-42`
evidence: executed `gh pr checks <N> --repo <owner>/<name> --json name,bucket,state,completedAt,startedAt` on open pull requests of public repositories with running checks; `node scripts/checks-wait.mjs <N> <head> --until <25 s later> --repo <owner>/<name>` from `<root>`; `git grep -n -F 'completedAt' -- scripts/checks-wait.mjs apps/desktop/test/checks-wait.test.ts`; read `frame/design.md` *Data & interfaces* H1
```

Why it matters: for a check that has not concluded, gh 2.92.0 prints `"completedAt":"0001-01-01T00:00:00Z"`, and not an empty string. Every pending check that the probe read printed that date. The command turns an empty `completedAt` into no time, at `scripts/checks-wait.mjs:180`, but it passes the zero date through unchanged at `:172`. So the real run printed lines such as `  pending Tests / macOS / build and test (macos-26-intel) concluded 0001-01-01T00:00:00Z`. Exit 3 prints exactly these lines, as `the bound came, a check was still running`. The new `CLAUDE.md` bullet then has the orchestrator copy what the wait read into the row of `gaps.md` it closes. That row would then say that a running check concluded in the year 1. H1 states "for a concluded check the time it concluded". The same date also sorts a failed check that has no conclusion time first at `:188`, ahead of a check that really concluded first. That happens only where gh gives a `fail` the zero date, which this round did not reach. The cases never meet any of this, because the helper at `apps/desktop/test/checks-wait.test.ts:34` gives a pending check `""`. The header at `:8-10` says that the checks have the shape gh printed for #1367. The repository's own reader of gh's checks already treats a date before 2000 as no date (`apps/desktop/src/daemon/pull-request-checks.ts#startedAt`). The `git grep` printed the statements of the field: lines 148, 156, 172, 180 and 188 of the command, and lines 31, 34, 36, 39 and 47 of the test file. The fix below reaches 172 (and through it 180 and 188) and 34. The others name the field and state no value of it. A search on the field's name is a sample, and a statement of the fact in other words would escape it.

```js
// scripts/checks-wait.mjs, beside `called`
/** The time a check concluded, or "" where it has not: gh prints the zero date `0001-01-01T00:00:00Z` for a check still running. @param {unknown} value */
const concludedAt = (value) => {
  const at = Date.parse(String(value ?? ""));
  return Number.isNaN(at) || at < Date.parse("2000-01-01T00:00:00Z") ? "" : String(value);
};
// in checks(), the mapped entry:
    return { bucket: entry.bucket, workflow: String(entry.workflow ?? ""), name: String(entry.name ?? ""), link: String(entry.link ?? ""), completedAt: concludedAt(entry.completedAt) };
```

```ts
// apps/desktop/test/checks-wait.test.ts, the helper: a check with no conclusion carries gh's zero date, as `gh pr checks --json` prints it
const check = (bucket: string, name: string, completedAt = "2026-12-16T11:11:47Z", workflow = "check"): Check => ({
  bucket,
  completedAt: completedAt === "" ? "0001-01-01T00:00:00Z" : completedAt,
  link: `https://github.com/MichaelYcJo/owlery/actions/runs/1/job/${name.length}`,
  name,
  startedAt: completedAt === "" ? "0001-01-01T00:00:00Z" : completedAt,
  state: bucket.toUpperCase(),
  workflow,
});
```

With the helper changed, the expectations at `:99` and `:149`, `"  pending check / check"` and `"  pending check / app"`, fail against the target and pass after the command's fix. That is the case's red.

```iadd
verdict: fixed e6f675b78
answer: Applied the record's `concludedAt` in `scripts/checks-wait.mjs` (a date before 2000 or no date reads as ""), used in `checks()`, which reaches `lineOf` and the sort of `decide` through the one field. The test helper now gives a check with no conclusion gh's zero date for `completedAt` and `startedAt`. Shown red: with the date check taken out of `concludedAt` (only NaN refused), two cases fail on the line `  pending check / app` printing `concluded 0001-01-01T00:00:00Z` (the case at the first read and the bound case). The `git grep` of the field still prints the typedef, the gh call's field list, `lineOf` and the sort in the command and the helper, type and call text in the test; each names the field and none states a value of it. Not done: no failed status context with the zero date was at hand to read; the fix covers it through the same field.
```

### 3. The two cases of a wait that runs to its bound count how many reads fit in 1 s or 1.5 s, which depends on the machine's load

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/checks-wait.test.ts:145-151`, `apps/desktop/test/checks-wait.test.ts:153-159`
evidence: executed `CHECKS_WAIT_EVERY_MS=40 node scripts/checks-wait.mjs 1367 <head> --until <1 s later>` three times from `<root>`, with the folder `apps/desktop/test/fixtures/checks-wait` first on the PATH and the case's answers of `:153`; read `docs/testing.md` *Waits*, the paragraphs that open **A case that bounds a clock reading from above** and **A limit or a bound of the suite stops a hang and names it**
```

Why it matters: both cases set the bound 1 s or 1.5 s after the case starts, and then assert two things. The first is that the bound came after a read completed, which the first line's wording shows. The second is that `gh pr checks` was called more than once (`:150`, `:158`). Each read starts three processes of the stand-in, and the command's own start comes out of the same second. On this machine at the target, a bound of 1 s held 7 calls of `gh pr checks`, about 140 ms a read. `docs/testing.md` *Waits* records a room of 8.57 between a member's longest time and its median in the hosted runner's records. At that room, one read takes about 1.2 s, which is longer than the case at `:153` gives the whole run. The hosted `check` job and a loaded broad gate would then fail the case on correct code. The fact that the command reads again is already held by state in the cases at `:137` and `:161`. The fix holds the second read's first call, so the bound always comes with that call still out after one read. The count of reads then no longer depends on speed. A bound of 3 s leaves the first read the room above.

```ts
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
    expect(ran.lines).toEqual([expect.stringMatching(/: the bound came, no check was listed on the commit\.$/)]);
    expect(ran.calls).toEqual([VIEW, CHECKS, VIEW, VIEW]);
  });
```

```iadd
verdict: fixed e6f675b78
answer: Both bound cases now give gh's second view call `hang: true` after two answers and a bound 3 s away, so the bound always comes after one whole read with that call out, and assert `[VIEW, CHECKS, VIEW, VIEW]` in place of a count of reads. Where the case with checks gives its checks answer by the listing, the case on #329 gives NONE. Shown red by the mutation of finding 1 (the call is no longer killed): both cases end at the 30 s timeout. Slowed run (OWLERY_TEST_SLOW=1) of the file passed 30 of 30; the two cases took about 3.0 s each.
```

### 4. The `CLAUDE.md` bullet reads as covering the wait on the work item's own pull request, which the frame keeps on `agentic pr-wait`

```iadd
severity: should
kind: decision changed
location: `CLAUDE.md:23`
evidence: read `CLAUDE.md:23`, `frame/plan.md` *Alternatives considered* A4, the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* step 2, the plugin's `skills/code-review/gate-to-pull-request.md` the paragraph that opens **The orchestrator runs `agentic pr-wait <N> --once`**; executed `git grep -n -F -e 'pr-wait' -e 'checks-wait' -- CLAUDE.md docs`
```

Why it matters: the bullet says "each wait of the run on a pull request's checks is `node scripts/checks-wait.mjs …`" for every "run on the real path". The plugin's order inside a ticket counts among the runs on the real path a run on a platform the orchestrator's machine lacks. The checks of the work item's own pull request take that run, and `agentic pr-wait` reads it once the pull request opens. For that run the bullet gives two readings. In the first, the orchestrator waits on its own pull request with `checks-wait` and a bound. That drops the plugin's hold for a job no runner took (`Rerun wait`) and the exit codes `agentic pr-merge` follows. In the second, `pr-wait` stays. The frame chose the second, in `frame/plan.md` A4 ("Keep `agentic pr-wait` for the work item's own pull request, and use A1 only for runs on the real path"). Every session reads `CLAUDE.md` and no session reads this frame, so the choice has to stand in the bullet. The `git grep` printed only `CLAUDE.md:23` and the rows of `docs/architecture.md` and `docs/architecture.ko.md` that name the plugin's wait. No other text of the repository draws the line. H2 (c) of `frame/design.md` has the same gap. That is the orchestrator's to correct by a correction row, and no fix of this finding owes it.

```md
Append to the bullet at `CLAUDE.md:23`, after the sentence on exit 2:
The work item's own pull request is no such wait: once it opens, `agentic pr-wait` reads its checks as the plugin's gate gives it, a run that a phase gives to those checks among them, and the run's end does not end that wait.
```

```iadd
verdict: fixed e6f675b78
answer: Appended the record's sentence to the bullet at `CLAUDE.md:23`, and the same sentence's fact to `changelog.md`'s second bullet. The `git grep -n -F -e 'pr-wait' -e 'checks-wait' -- CLAUDE.md docs` prints CLAUDE.md:23 and the rows of docs/architecture.md and docs/architecture.ko.md (lines 280, 296, 406) that name the plugin's wait, which state the plugin's gate and not this wait; they stand. H2 (c) of the frame is the orchestrator's correction row, committed before this pass.
```

### 5. The case of a check that ran again holds nothing the other cases of its group do not already hold

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/checks-wait.test.ts:121-126`, `apps/desktop/test/checks-wait.test.ts:130-135`
evidence: read `apps/desktop/test/checks-wait.test.ts:93-135`, `apps/desktop/test/checks-wait.test.ts:175-183`, `scripts/checks-wait.mjs:155-195`
```

Why it matters: the command has no logic for a check that ran again. It reads gh's list, which already holds only the newest run (`frame/design.md` G9, `scripts/checks-wait.mjs:24-26`). The case at `:122` gives the stand-in a list of two passes and asserts exit 0 and the three calls `[VIEW, CHECKS, VIEW]`. The case at `:130` already holds exit 0 for a list of passes. The cases at `:93` and `:175` already hold the exact three calls of one read. Its comment at `:121` says a read of the rollup would end the command at 2. That holds for every case of the file, since the stand-in answers no call a case did not arrange. So the case covers nothing its group does not, which is the `should` of the proofer's rule that each new test is read against its group. W7 is still held after the merge, because the case at `:130` then asserts the calls.

```ts
  // W7: gh lists the newest run of each check alone (frame G9), so the command reads that list and no rollup, whose read the stand-in does not answer.
  it("ends at 0 once at least one check is listed and each is a pass or skipped, naming each check, from gh's list alone", () => {
    const ran = wait(on(FAR()), reads(listing(check("pass", "changes"), check("skipping", "app"))));
    expect(ran.status).toBe(0);
    expect(ran.calls).toEqual([VIEW, CHECKS, VIEW]);
    expect(ran.lines[0]).toMatch(/: every check passed\.$/);
    expect(ran.lines.slice(1)).toEqual(["  pass check / changes concluded 2026-12-16T11:11:47Z", "  skipping check / app concluded 2026-12-16T11:11:47Z"]);
  });
// and remove the case at :121-126
```

```iadd
verdict: fixed e6f675b78
answer: Removed the case of a check that ran again and merged its W7 fact into the pass case, which now also asserts the three calls `[VIEW, CHECKS, VIEW]`, with the comment citing frame G9. Not shown red: the change removes a case and adds one assertion on the calls to a case that stands, and that assertion was not run against a command that reads one call more; the removed case asserted nothing the group's cases did not.
```

## Confirmations

What matched: whether the change does what the issue asks, for its second and third *Done when*. The command ended at its first read with exit 1 and named the failed check `check / inspection` on #1367's head (executed, `node scripts/checks-wait.mjs 1367 <head> --until <2 min later>`). On a public repository's pull request whose checks were still running, it ended at exit 1 at the first read that held a `fail`, naming the check that concluded first among the failed ones (executed). The case at `apps/desktop/test/checks-wait.test.ts:93` holds one failed check among pending ones, ending at that read with a bound an hour away (read). The first *Done when* is the orchestrator's run under the new bullet. Its row of `gaps.md` names the orchestrator, as phase 1's *Verified by* cell gives it, so the open row is no finding.

What matched: whether what worked before still works. The diff adds a command, its cases and stand-in, one `PATH_READERS` entry at `scripts/suite-reads.mjs:116` and one bullet, and changes no existing code path (read, `git diff origin/release/v0.10.3...HEAD`).

What matched: `gh pr checks --json` exits 0 for failed checks and for pending checks, and exits 1 with `no checks reported on the '<branch>' branch` for a head with none. So the command's refusal of a non-zero exit at `scripts/checks-wait.mjs:159-161` ends no wait on a failed or a pending check (executed, on #1367, #329 and a public pull request with running checks).

What matched: the seam of `ownPath` and `PATH_READERS`. Removing the entry `scripts/checks-wait.mjs` turned the test file red at load, with `ownPath`'s message naming the path (executed, see `## Probes`). The seam of the call of `gh` was read against the real gh in the probes, and that gave finding 2.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` named no file, so no file grew past the guide (executed).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case of the change is a `gated`, `unreached`, `unasserted` or `paired` candidate to judge (executed).

What matched: *Scope* item 1 places the wait in a module of its own, and the diff puts all of its logic in `scripts/checks-wait.mjs`. The one line elsewhere, the `PATH_READERS` entry, is wiring (read).

What matched: W12. The command writes no file, holds no lock and starts no process but `gh`, which it ends at the bound with `SIGKILL` (read, `scripts/checks-wait.mjs:95-119`).

The suite is handed over `unverified`. The row of `gaps.md` `## Not verified` names the orchestrator's broad gate, so the label is honest. The `cancel` of a job no runner took ends the wait at exit 1. `frame/plan.md` A8 and *Overlap with the release* give that to #1079, and this round writes no finding on it.

## Nits

| What differs | Location |
|---|---|
| H1 says every end but 2 adds one indented line for each check of the last read. The build prints no check line at exit 4, following W6, as the phase record says. The orchestrator acts on exit 4 by its code, so no reader breaks on the missing lines. | `agentory/threads/1797573818-a-real-path-run-waits-on-checks-that-cannot-pass/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the orchestrator's run under the new bullet sets the run's end from the 5-minute bound, ends at exit 1 on #1367 and at exit 3 on #329, and closes the row as H2 (e) states: the issue's first *Done when* | `agentory/threads/1797573818-a-real-path-run-waits-on-checks-that-cannot-pass/gaps.md` *Not verified* | the orchestrator |
| Whether gh gives a failed status context, as distinct from a check run, the zero date as its `completedAt`, which would make `scripts/checks-wait.mjs:188` name it first; no pull request this round read held one, and finding 2's fix covers it either way | `scripts/checks-wait.mjs:188` | the fix pass, by reading gh's output for a status context where one is at hand |
| The broad gate over the whole suite | `agentory/threads/1797573818-a-real-path-run-waits-on-checks-that-cannot-pass/gaps.md` *Not verified* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `gh pr checks <N> --json name,workflow,bucket,state,link,completedAt` for #1512, #1511, #1515 and #1367 | exit 0 for each; #1367 listed `check / inspection` and `inspection / records` in `fail`, still exit 0 |
| `gh pr checks 329 --json name,workflow,bucket,state,link,completedAt` | exit 1, stderr `no checks reported on the '<branch>' branch`, empty stdout |
| `gh pr checks <N> --repo <owner>/<name> --json name,bucket,state,completedAt,startedAt`, over open pull requests of public repositories | every check in `pending` carried `"completedAt":"0001-01-01T00:00:00Z"`; the same command with `--json bucket` on a pull request with pending checks exited 0 |
| `node scripts/checks-wait.mjs <N> <head> --until <25 s later> --repo <owner>/<name>`, on one of those pull requests | exit 1 at the first read, naming the failed check that concluded first; each pending line ended `concluded 0001-01-01T00:00:00Z` |
| `node scripts/checks-wait.mjs 1367 <head> --until <2 min later>` | exit 1 at the first read; first line `a check failed: check / inspection, fail` with its link, then seven check lines |
| `CHECKS_WAIT_EVERY_MS=40 node scripts/checks-wait.mjs 1367 <head> --until <1 s later>`, the stand-in folder first on the PATH, `gh pr checks` answering as for #329, three runs | exit 3 each, `the bound came, no check was listed on the commit`, 7 calls of `gh pr checks` each |
| Break: the entry `"scripts/checks-wait.mjs"` removed from `PATH_READERS` at `scripts/suite-reads.mjs:116` by an edit, then `node scripts/test-in-electron.mjs test/checks-wait.test.ts` in `apps/desktop`; the entry restored by an edit after the run | the file failed at load with `A case reaches scripts/checks-wait.mjs of this repository by its path, which PATH_READERS of scripts/suite-reads.mjs does not name.`; `git status --porcelain` printed nothing after the restore |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` | exit 0, no file named |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` | exit 0, no line printed |
