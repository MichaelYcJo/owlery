# Review round 1: 1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner

```aicd
target: b2c54b215 against origin/release/next
```

This is the first round, so it carries no fact from an earlier round. Every answer below was reached at `b2c54b215`. The probes and breaks ran in a clone of the branch at that commit, made with `git clone --no-local` in the round's scratch directory, with the worktree's dependency directories copied in. That clone is written `<clone>` below.

## Findings

### 1. N4 and the settle judgment's A7/A13 case read the fake adapter's start before it has come, the cause the change names for N6

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/daemon-release-number.test.ts:186`, `apps/desktop/test/daemon-release-number.test.ts:188`, `apps/desktop/test/daemon-release-settle-judgment.test.ts:286`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_n4_late_start.test.ts` and `node scripts/test-in-electron.mjs test/test_tmp_a7_late_start.test.ts` in `<clone>/apps/desktop`, each probe written again from its row of `## Probes`; executed `git grep -n -w -F "starts" -- apps/desktop/test/daemon-release-number.test.ts apps/desktop/test/daemon-release-settle-judgment.test.ts apps/desktop/test/daemon-release-close.test.ts`; read `apps/desktop/src/daemon/adapters/fake.ts:93-94`, `apps/desktop/src/daemon/daemon-role-sessions.ts:508-513`, `apps/desktop/src/daemon/daemon-role-sessions.ts:629-655`, `apps/desktop/src/daemon/daemon-release-settle-judgment.ts:167-175`
```

Why it matters: the change names the cause correctly. The daemon calls the role adapter's `start` only after the session's own reads of git, `commandsOf` and `worktreeHead` (`apps/desktop/src/daemon/daemon-role-sessions.ts:508-513`). A slower machine stretches those reads past a read of the close. The fake adapter records a start in `starts` when `start` is called (`apps/desktop/src/daemon/adapters/fake.ts:94`), not when the daemon begins the session. The change fixes the first form of this cause: the `answer()` that came before `work` ran. It leaves a second form standing. A case reads `adapter.starts` after a count of reads, with nothing that shows the start has come.

- N4 waits for the proposing sentence and for two more reads of the close. Then it asserts `expect(adapter.starts).toHaveLength(1)` at `:186` and reads `adapter.starts[0]?.prompt` at `:188`.
- The A7/A13 case of `daemon-release-settle-judgment.test.ts` waits for the judgment's working sentence and for two `readsMore` calls. Then it asserts `expect(adapter.starts).toHaveLength(1)` at `:286`. Here the adapter's start also waits for the settle's worktree to be made (`apps/desktop/src/daemon/daemon-release-settle-judgment.ts:167-173`).

Both probes delayed the fake adapter's start by 1.5 s, as the crafter's probe did for N6. Each failed at that assertion with `expected [] to have a length of 1 but got +0`. In N4 the start had not come by the case's read of it, 1631 ms into the case. The same N4 case with a wait for the start before the assertion passed. These windows span two to four reads of the close, against N6's one read. Attempt 2 of run 50728804689 showed the hosted runner's start coming later than N6's window. How much later was not measured, so whether a hosted run reaches these wider windows is likely but not shown. `docs/testing.md` *Waits* asks that a case reading what the daemon did after an act waits for the daemon's sign first. The issue asks that the file pass in the `unit` jobs of the release's pull request, and the release's merge into `main` waits on that.

This finding also corrects two claims in the records. `frame/plan.md` *Judgments of the run*, row 2, says the search found the cause in N6, N4 and N13 alone. Its forms did not include a read of `adapter.starts`, and the row itself calls the search a sample. `changelog.md:1` says the cases "no longer race the daemon's session". The grep on `evidence:` lists every read of `starts` in the three files the spawn named. Read in context, the other reads come after the session ended or after a wait that the start came. N2 and N10 assert `[]` while no session is owed, and a late start only weakens what those assertions catch. Across the rest of `apps/desktop/test` the class was not enumerated (`## Not judged`).

The assertion that no second session began should count the sessions the daemon began, not the adapter's starts. A wrongly begun second session would start just as late as the first one. The daemon tells the client of a headless session when it begins it (`apps/desktop/src/daemon/daemon-role-sessions.ts:651-654`), so `told` from `daemon-role-sessions-cases.ts`, which N12 already reads, counts the begun sessions with no wait on the adapter.

```ts
// apps/desktop/test/daemon-release-number.test.ts, N4, after the wait for the proposing sentence
    await run.release((release) => release.id === 1 && release.close?.says === NUMBER_SAYS.proposing("0.8.0"));
    // The daemon starts the adapter only after its own reads of git (`daemon-role-sessions.ts#startHeadless`), so the case reads the start once it came (#1751).
    await run.c.until(() => (adapter.starts.length > 0 ? true : undefined));
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 2 ? true : undefined));
    // The other release's close was read while the session works, and the release's own reads kept the sentence and began no session.
    await run.release((release) => release.id === 2 && typeof release.close?.says === "string");
    // The sessions the daemon began, which it tells the client of at their begin and not at the adapter's start.
    expect(new Set(told(run.c).map(({ id }) => id)).size).toBe(1);
    expect(adapter.starts).toHaveLength(1);

// apps/desktop/test/daemon-release-settle-judgment.test.ts, the A7/A13 case, after the wait for the working sentence
    await run.release((release) => release.close?.says === judgmentSays.working("0.8.0", tip));
    // The daemon starts the adapter only after the settle's worktree and its own reads of git, so the case reads the start once it came (#1751).
    await run.c.until(() => (adapter.starts.length > 0 ? true : undefined));
    // ... the two turns of the setting and their reads as they stand, then:
    expect(new Set(told(run.c).map(({ id }) => id)).size).toBe(1); // NAME NOT IN THIS FILE: import `told` from "./daemon-role-sessions-cases"
    expect(adapter.starts).toHaveLength(1);
```

The fix pass also owes the statements of this fact in the records: the N4 sentences of `changelog.md:5` and `changelog.md:1`, and row 2 of `frame/plan.md` *Judgments of the run*, which lists what the search found. Each case is shown red as these probes showed it, with the adapter's start delayed, under contract rule 15.

```aicd
verdict: fixed eeadfcc2e
answer: The paste-ready fix was read against N4 and A7/A13 and applied: each case waits for the fake adapter's start (`adapter.starts.length > 0`) after the sentence that the session works, and counts the sessions begun as the distinct ids of the `headless` messages the daemon told the client (`told` from `daemon-role-sessions-cases.ts`, now imported by `daemon-release-settle-judgment.test.ts`) before it asserts the adapter's one start. The records that stated the search's reach were rewritten: row 2 of `frame/plan.md` *Judgments of the run* names this round's search of `adapter.starts` and the cases it found, phase 1's Delivers cell names both cases, and `changelog.md` gains the bullet of the start read once it came and says N4 had the same form without saying it failed. Shown red, then green, under a fake adapter whose start comes 1.5 s late: executed `node scripts/test-in-electron.mjs test/test_tmp_n4_late_start.test.ts test/test_tmp_a7_late_start.test.ts --reporter=verbose` in `apps/desktop`, the round's probes with A7's fixed form added, where N4 and A7 as the head held them failed and N4 with the wait for the start and A7 fixed passed; executed `pnpm run typecheck`, exit 0; executed `node scripts/test-in-electron.mjs test/daemon-release-number.test.ts test/daemon-release-settle-judgment.test.ts`, at speed and with `OWLERY_TEST_SLOW=1`, `Tests  28 passed (28)` each. The probes were removed from the tree after the run.
location: `apps/desktop/test/daemon-release-number.test.ts:183`, `apps/desktop/test/daemon-release-number.test.ts:188`, `apps/desktop/test/daemon-release-settle-judgment.test.ts:282`, `apps/desktop/test/daemon-release-settle-judgment.test.ts:290`
```

### 2. The later act the plan and the memo give the hosted run can be read as a re-run of the failed run, which tests the commit before the change

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/frame/plan.md:7`, `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/gaps.md:8`
evidence: read `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/frame/plan.md:7`, `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/gaps.md:8`, `.github/workflows/check.yml:29-36`, `.github/workflows/check.yml:112-114`; GitHub's re-run behaviour as GitHub documents it, not run
```

Why it matters: the *Verified by* cell of phase 1 says "the orchestrator runs the failed jobs of release 0.15.0's pull request #1750 again once this work item has merged". The memo's row says "the orchestrator's run of the `unit` jobs of release 0.15.0's pull request #1750". Read as a re-run of the failed jobs of run 50728804689, the act runs that run's own commit. GitHub runs a re-run of a workflow or of its failed jobs at the commit and ref of the original event. That commit is the merge of `6de507e1c`, and it does not hold this change. A pass there would be read as "the file passes there", which shows nothing about the change, and a fail would send the next work item after a cause already fixed. The run that tests the change is a different one. `check` starts on a pull request into `main` or `release/**` (`.github/workflows/check.yml:29-31`). Each push to #1750's head branch, `release/next`, starts a new run of `check` at that head. This work item's merge is such a push where the orchestrator merges with `gh` under the person's login. A newer push cancels the run still in progress (`:33-36`), so the run to read is the one at the head that holds the merge.

```text
frame/plan.md, phase 1's Verified by cell, in place of its last two sentences:

The run on GitHub's hosted macOS runner is a later act: the `unit` jobs of `.github/workflows/check.yml` run only on a pull request into `main`, so once this work item has merged into `release/next`, the orchestrator reads the `unit` jobs of the run of `check` on release 0.15.0's pull request #1750 at the head that holds the merge, and the file passes there. A re-run of the failed jobs of an earlier run runs that run's commit, which does not hold the change.

gaps.md, ## Not verified, the second row's answerer cell:

a later act, phase 1: the orchestrator's read of the `unit` jobs of the run of `check` on release 0.15.0's pull request #1750 at the head that holds this work item's merge, the jobs of `.github/workflows/check.yml` that run only on a pull request into `main`
```

```aicd
verdict: fixed eeadfcc2e
answer: The paste-ready text was applied as written: phase 1's *Verified by* cell in `frame/plan.md` and the second row of `gaps.md` now give the hosted run to the orchestrator's read of the `unit` jobs of the run of `check` on #1750 at the head that holds this work item's merge, and the cell says a re-run of an earlier run's failed jobs runs that run's commit. The memo's row also names `daemon-release-settle-judgment.test.ts`, whose case finding 1 changed.
location: `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/frame/plan.md:7`, `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/gaps.md:8`
```

## Confirmations

What matched: the named cause is what made both attempts' waits run out. Read from the logs of run 50728804689 against the code at `6de507e1c`, executed as greps of those logs. Attempt 2's N6 ran out at `:105`, the wait for version 0.9.0, with the release at `0.8.0`, its sentence the proposing one, and its session's answer empty. That is a session whose end was never called. Both attempts' N13 ran out at `:255` with the release at `0.9.0` and the sentence "Waits for the pull requests open into `release/next` to merge or close: #91 (chore: settle the records of release 0.9.0) and #1002 (feat: work that came later)." That is a settle opened by a read that listed the pull requests before #1002 opened. The crafter's probe outputs, read, show the same two last values as the tree held the cases and pass with the change. The issue's text puts attempt 1's `:255` at "the wait for the settle's sentence after `w.closePull(1002, true)`". At `6de507e1c`, `:255` is the wait for `WAITS_FOR_LATER`, before that call. `frame/plan.md` *Judgments of the run* row 1 states it rightly.

What matched: the change to N13 still holds what N13 and N14 of #1673's frame promise, and it does not just wait the race away. The case's session now ends only after a read of the close has listed the pull requests since #1002 opened. Reads run one at a time through `daemon-release-close.ts#queue` (`apps/desktop/src/daemon/daemon-release-close.ts:194-210`). `w.reads()` counts only the list that `openClose` makes once per read (`apps/desktop/src/daemon/release-close-github.ts:112`, the one caller of that list in a daemon that is closing a release). The stand-in notes a call before it answers it. So by the time the count moves, every read that listed before the opening has ended at its step while the judgment ran. Executed: with `numberOwed` given `false` in place of `release.numberTaken !== null`, which makes a second judgment owed, N13 failed at `:269`, so it still holds "takes no second number once it merged".

What matched: N6's change keeps its fact. The read held on its list began before the number was taken and is still held when the release takes 0.9.0. Executed: with `openClose` settling under the release as it was read (`asRead`) rather than as the store holds it, N6 failed at `:110`.

What matched: what worked before still works. The diff changes no shipped code: `git diff --stat origin/release/next...HEAD` lists `apps/desktop/test/daemon-release-number.test.ts` and the work item's records alone. It touches no seam of the code. The two breaks above were of the daemon units the changed cases hold, run to answer whether the cases can still fail.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so there is no file to judge. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so there is no case to judge.

What matched: the comments added to N6 and N4 each have one reading, and `apps/desktop/src/daemon/daemon-role-sessions.ts:508-513` bears out what they say of the adapter's start. One sentence of N13's comment at `apps/desktop/test/daemon-release-number.test.ts:257` claims more than the case holds: "so the read that lists after the opening is the one the case reads". The read that moves the count usually reaches its step while the judgment still runs and keeps the proposing sentence. The sentence the case waits for comes from the read that the session's end asks for, after it. What the queue gives is that every read which listed before the opening has ended by then.

The suite is `unverified` in this round: this round ran only the probe files and the two filtered runs of `apps/desktop/test/daemon-release-number.test.ts` under breaks, not the file whole at the target. The broad run answers it.

## Nits

| What differs | Location |
|---|---|
| The first bullet says N6 and N4 "called the end before the fake session had reached its work, so the call ended nothing". Row 2 of `frame/plan.md` *Judgments of the run* says the hosted runner did not meet N4's form in this run, and both attempts passed N4. | `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/changelog.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `apps/desktop/test/daemon-release-number.test.ts` passes on GitHub's hosted macOS runner, and how late the adapter's start comes there | `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/gaps.md:8` | the orchestrator, at the later act finding 2 words |
| The whole suite, the repository-wide lint and the typecheck at the audited commit, labelled `unverified` here under contract rule 2 | the whole tree | the orchestrator's broad run |
| Reads of a fake adapter's `starts`, or ends of a session, before a sign that the adapter's start came, in the files of `apps/desktop/test` beyond the three the spawn named. This round listed the reads only in those three files. | `apps/desktop/test` | the fix pass that closes finding 1, which owes the class by contract rule 12 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_n4_late_start.test.ts` in `<clone>/apps/desktop`: N4 as the head holds it, and the same with a wait for the start before its first read of `adapter.starts`, each under a fake adapter whose `start` is delayed 1500 ms | Exit 1. "N4 as the head holds it" failed at its `expect(adapter.starts).toHaveLength(1)` with `expected [] to have a length of 1 but got +0`, with 0 starts at that read. "N4 with a wait for the start" passed. |
| `node scripts/test-in-electron.mjs test/test_tmp_a7_late_start.test.ts` in `<clone>/apps/desktop`: the A7/A13 case of `daemon-release-settle-judgment.test.ts` as the head holds it, under the same delayed start | Exit 1. It failed at the assertion of `:286` with `expected [] to have a length of 1 but got +0`, with 0 starts at that read, 1152 ms into the case. |
| `node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t "N13, N14"` in `<clone>/apps/desktop`, with `apps/desktop/src/daemon/daemon-release-number.ts:152` given `false` in place of `release.numberTaken !== null`, then restored | Exit 1. N13 failed at `:269`, its wait for the settle's sentence after `w.closePull(1002, true)`, after 30 s. |
| `node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t "waited on GitHub"` in `<clone>/apps/desktop`, with `apps/desktop/src/daemon/daemon-release-close.ts:301` set to `const release = asRead;`, then restored | Exit 1. N6 failed at `:110` with `expected '' not to be ''`, so no settle branch of 0.9.0 stood. |
