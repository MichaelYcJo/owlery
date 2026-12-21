# Review round 2: 1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner

```aicd
target: 7708bcf20, fixes bfdae014e..7708bcf20
```

This is the verifying round over the fix pass of round 1. The fix diff is `eeadfcc2e`, which changes `apps/desktop/test/daemon-release-number.test.ts`, `apps/desktop/test/daemon-release-settle-judgment.test.ts` and the work item's `frame/plan.md`, `gaps.md` and `changelog.md`, and `7708bcf20`, which writes the close blocks into round 1's record. No shipped code changes.

Carried from round 1 as coordinates, not re-established: where the daemon calls the role adapter's `start` (`apps/desktop/src/daemon/daemon-role-sessions.ts`, after `commandsOf` and `worktreeHead`), what `w.reads()` counts (`apps/desktop/test/release-settle-world.ts:267`), the reading of run 50728804689's logs, and the triggers of `.github/workflows/check.yml`. Every verdict below was reached at `7708bcf20`. The probes and breaks ran in a clone of the branch at that commit, made with `git clone --no-local` in the round's scratch directory, with the worktree's two `node_modules` directories copied in. That clone is written `<clone>` below. Each edit made there for a probe was restored, and `git status --porcelain` in the clone printed nothing after the last one.

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: N4 (`apps/desktop/test/daemon-release-number.test.ts:183`) and A7/A13 (`apps/desktop/test/daemon-release-settle-judgment.test.ts:282`) now wait for the fake adapter's start before they read `adapter.starts`. Executed: under a fake adapter whose `start` comes 1500 ms late, made in `<clone>` by wrapping each file's adapter helper, N4 and A7/A13 at the target both passed. Round 1's probes of the same cases as `b2c54b215` held them failed at their first read of `starts` under the same delay. This re-runs round 1's two `evidence: executed` probes against the fixed cases.

The count of the distinct ids of `told(run.c)` holds "no second session began" in N4. The number's judgment begins its session inside the read of the close, with no wait. `daemon-release-number.ts#step` calls `beginForRepository`, which calls `beginHeadless`, and that sends the `headless` message (`headlessChanged`) before `start()` runs the adapter's start (`apps/desktop/src/daemon/daemon-role-sessions.ts`, `beginHeadless`). That message is sent in the queued branch too. Reads of a release run one at a time (`daemon-release-close.ts#queue`), so once `w.reads()` has moved by two, the read before has ended, and so has any session it began. Executed: with the guard `this.judging.has(releaseId)` at `apps/desktop/src/daemon/daemon-release-number.ts:151` turned off and the fake's start 1500 ms late, N4 failed at its `told` line (`:188` at the target) with `expected 10 to be 1`. One ordering is read and not run. The `headless` message travels over the client's socket, while `w.reads()` reads the stand-in's file of calls, so nothing guarantees that the message has arrived before the case reads the count. The read that moves the count spawns the stand-in `gh` after the message was sent, which leaves the socket that spawn's time. A miss there would let a wrong second session pass, and it would never fail a correct daemon.

In A7/A13 the count does not hold it. A second judgment of the settle begins its session only after `clear` and `makeSettleWorktree` (`apps/desktop/src/daemon/daemon-release-settle-judgment.ts:167-173`), outside the read that began it (`SettleJudgments.begin` leaves `run` to finish later). So the `headless` message of a wrongly begun second session can come after the case's count. Executed: with `forget` at `daemon-release-settle-judgment.ts:95` deleting a judgment that still runs, A7/A13 at speed passed its `told` line (`:290`) and the `starts` line after it. It failed only at `:293`, the last `expect(adapter.starts).toHaveLength(1)` after the settle's sentence `WAITS`, with `expected [ { …(5) }, { …(5) } ] to have a length of 1 but got 2`. So the case still holds A7, by its last line. The comment at `daemon-release-settle-judgment.test.ts:289` says the told sessions "count each one it began", and that claims more than the line pins, since a judgment begun at the last read has not yet begun its session. That case holds no fact this work item's records state, so the gap takes no finding by `skills/code-review/SKILL.md` *The record*. The fix that would match the code is to drop the `told` line and its comment from A7/A13, or to word the comment as a count of the sessions told so far.

The class that round 1 left unenumerated across `apps/desktop/test` was not in the close's `answer:`. This round listed it. Executed `git grep -n -P "\.starts(?![A-Za-z_])" -- test` in `apps/desktop`, which printed 107 lines in 18 files, and read each line in its case. Outside N4 and A7/A13, each read of a fake adapter's `starts` comes in one of four places. Some come after a sign that the start came: a session no longer `working` or `finished`, a chain `rested` or `stopped` after its stage ran, a wait on `starts.length`, or an effect of the fake's `work`. Some assert `[]` or a count where no session is owed, or after a refusal that throws before any session begins. Some read in a case's own `work` after the start pushed its entry. The rest are no fake's `starts`: `chain-turn.test.ts` reads an act's `starts`, `inspection-state.test.ts` counts git's starts, `daemon-status-lines.test.ts` reads a `Map`, `menu-dialogs.test.ts` reads a page's script, and `fake-adapter.test.ts` calls `start` directly. Executed `git grep -n -P "\bwork: " -- test`, which printed 55 lines. Each fake `work` either returns a promise the case made before the session began (`held`, `open`, `answered`), or sets what the case then waits on inside `work` (`chain-route-change.test.ts`, `holding`), or does work whose effect the case waits for. No other case can fail a correct daemon by the race of round 1's finding. One weaker form stands outside the fix diff. The settle judgment's cases that say later reads start no second session, at `daemon-release-settle-judgment.test.ts:170`, `:208`, `:255`, `:263` and `:317`, read `starts` two reads after the session ended. A wrongly begun second session would start there only after its worktree was made, so on a slow machine these lines can pass a wrong daemon, and they never fail a correct one. The grep lists every read written `.starts` in the folder. A read that reaches the array through another name, such as a destructured `starts`, escapes it, so the list is a sample by contract rule 12.

```aicd
confirms: round-1#2
```
What holds: phase 1's *Verified by* cell in `frame/plan.md` and the second row of `gaps.md` `## Not verified` now give the hosted run to the orchestrator's read of the `unit` jobs of the run of `check` on #1750 at the head that holds this work item's merge, and the cell says that a re-run of an earlier run's failed jobs runs that run's commit. Read at the target. The row's opening `a later act, phase 1`, its act and its party match the cell. The row now also names `daemon-release-settle-judgment.test.ts`, which the fix changed.

What matched: what worked before still works. Executed `git diff --stat b2c54b215 7708bcf20`, which lists the two test files and the work item's records, and no file under `apps/desktop/src`. The fix's one import, `told` from `./daemon-role-sessions-cases` into `daemon-release-settle-judgment.test.ts`, is the helper `daemon-release-number.test.ts` already imported before the change. The cases the change touches still fail on the daemon defects they name, as the two breaks above show.

What matched: the fix diff touches no seam of shipped code, so it owes no break of one. The two breaks above were of the daemon units the changed cases hold, run to answer whether the cases can still fail.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, so there is no file to judge. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so there is no case to judge.

The suite is `unverified` in this round. The round ran only the filtered runs of the two files under its probes and breaks, not either file whole at the target. The broad run answers it.

## Nits

| What differs | Location |
|---|---|
| Row 3 says "The change is to three cases of one test file", and its grounds name "the diff, `apps/desktop/test/daemon-release-number.test.ts` alone". At the target the diff changes N6, N4 and N13 there and A7/A13 of `apps/desktop/test/daemon-release-settle-judgment.test.ts`. The prefix `test:` still holds. | `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/frame/plan.md` *Judgments of the run* |
| Phase 1's *Verified by* cell names `node scripts/test-in-electron.mjs test/daemon-release-number.test.ts` alone, while its Delivers cell now names A7/A13 of `daemon-release-settle-judgment.test.ts`. Round 1's close names the run of both files. | `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/frame/plan.md` *Phases* |
| Row 2 and the changelog's second bullet say that N4 and A7/A13 count the sessions begun by the `headless` messages the daemon tells at each begin. In A7/A13 a second judgment of the settle tells of its session only after it has made its worktree, so the count at `daemon-release-settle-judgment.test.ts:290` missed a second session under a break, and the case caught it at `:293` (`## Probes`). | `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/frame/plan.md` *Judgments of the run*, `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/changelog.md:6` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `apps/desktop/test/daemon-release-number.test.ts` and `apps/desktop/test/daemon-release-settle-judgment.test.ts` pass on GitHub's hosted macOS runner | `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/gaps.md:8` | the orchestrator, at the later act the row names |
| The whole suite, the repository-wide lint and the typecheck at the audited commit, labelled `unverified` here under contract rule 2 | the whole tree | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t "N4\)"` in `<clone>/apps/desktop`, with the file's `answering` helper wrapped so the fake's `start` waits 1500 ms, then restored | Exit 0. N4 passed, with the other case whose name the filter matched. |
| `node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t "begins no second session at the reads"` in `<clone>/apps/desktop`, with the same late start and `apps/desktop/src/daemon/daemon-release-number.ts:151` given `&& false` after `this.judging.has(releaseId)`, then both restored | Exit 1. N4 failed at its `told` line, `:188` at the target, with `expected 10 to be 1`. |
| `node scripts/test-in-electron.mjs test/daemon-release-settle-judgment.test.ts -t "A7, A13"` in `<clone>/apps/desktop`, with `apps/desktop/src/daemon/daemon-release-settle-judgment.ts:95` deleting the release's judgment whether or not it has ended, then restored | Exit 1. The `told` line `:290` and the `starts` line `:291` passed, and the case failed at `:293`, after `WAITS`, with `expected [ { …(5) }, { …(5) } ] to have a length of 1 but got 2`. |
| `node scripts/test-in-electron.mjs test/daemon-release-settle-judgment.test.ts -t "A7, A13"` in `<clone>/apps/desktop`, with the file's `settler` helper wrapped so the fake's `start` waits 1500 ms, then restored | Exit 0. A7/A13 passed. |
