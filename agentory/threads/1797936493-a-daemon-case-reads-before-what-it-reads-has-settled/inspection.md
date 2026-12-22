# Inspection: 1797936493-a-daemon-case-reads-before-what-it-reads-has-settled

`<t>` stands for `node scripts/test-in-electron.mjs`, typed in `apps/desktop` of a clone at the audited commit. Each break and each delay was made in that clone and restored after its run, and `git status --porcelain` then printed nothing. *Late adapter* is the fake adapter of `apps/desktop/src/daemon/adapters/fake.ts` starting each session 3 s late.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The new case of `release-merge.test.ts` is red against the merge as it stood | `trail/phases/phase-1.md` *Claims*, first command | `<t> test/release-merge.test.ts` with `src/daemon/release-merge.ts` of the base | holds: exit 1, the new case alone of 8 failed, at line 208, with "threw" and "the turn ended" while the held read's process still ran |
| The new group of `worlds.test.ts` is red against `world` as it stood | `trail/phases/phase-1.md` *Claims*, second command | `<t> test/worlds.test.ts` with `test/worlds.ts` of the base | holds: exit 1, `Hook timed out in 1000ms.` in the new group, the 8 other cases passed |
| The case of #1812 fails where a `readLists` makes no read of a pull request due | `trail/phases/phase-1.md` *Claims*, third command | `<t> test/daemon-pull-request.test.ts -t "has passed where gh has not answered"` with `daemon-clients.ts`'s call of `readOutside` replaced as the claim names | holds: exit 1 at line 888, the wait for the third call ran out after 30 s |
| The case of #1812 passes with a slow stand-in | `trail/phases/phase-1.md` *Ten runs of each case under a delay* | the same case with `sleep 1` at the start of the stand-in of `test/chain-run.ts`, run once with the case file of HEAD and once with the base's | holds: exit 0 with HEAD's, and exit 1 with the base's, 2 calls for 3, the failure the issue reports |
| An open pull request that begins another judgment fails the first case and A11 | `trail/phases/phase-1.md` *Claims*, S5, second break | `<t> test/daemon-release-settle-judgment.test.ts -t "A1, A3, A9\|A11"`, late adapter, `startSettle` beginning a judgment, with the sentence that a session works, where the pull request is open and the last judgment ended | holds: exit 1, both cases failed in `begunSessions`, 2 for 1 |
| The cases as they stood missed that break | `trail/phases/phase-1.md` *Claims*, the `SURVIVED` run | the same run with the case file of `651063a8b` | holds: exit 0, both cases passed |
| The setting turned off that still settles fails the failed-session case | `trail/phases/phase-1.md` *Claims*, S5, third break | `<t> test/daemon-release-settle-judgment.test.ts -t "A7, A8"`, late adapter, `if (settles \|\| asRead.id > 0) {` in `daemon-release-close.ts` | holds: exit 1 at line 328, 2 for 1 |
| A judgment that runs and begins another fails A7, A13 | `trail/phases/phase-1.md` *Claims*, S5, fourth break | `<t> test/daemon-release-settle-judgment.test.ts -t "A7, A13"`, late adapter, without `judgeSettle`'s return where a judgment runs | holds: exit 1 at line 354, 4 starts for 1 |
| A stopped judgment that begins another fails A6 and the failed-session case, before their count | `trail/phases/phase-1.md` *Claims*, S5, first break | `<t> test/daemon-release-settle-judgment.test.ts -t "A7, A8\|\(A6\)"`, late adapter, the break as the claim names it | holds: exit 1, both cases failed at their wait for the stopped sentence, lines 316 and 378 |
| The settle's cases pass with the late adapter and no break | `trail/phases/phase-1.md` *Ten runs of each case under a delay* | `<t> test/daemon-release-settle-judgment.test.ts`, late adapter, once | holds: exit 0, 13 of 13 |
| The recorded times behind the limit of a world's hook | `apps/desktop/test/worlds.ts`, the docstring of `world` | a script over the `beforeAll` times of the eight records of 2026-12-22 in the clone's shared git folder and of the `case-times-unit` artifacts of the runs 50739390406, 50746572785, 50811916012 and 51026821812 | holds: four builds cut in the run at loads 30.5 and 13.3, the longest passed under 10 s 9,910 ms, the longest with a limit of its own 12,733 ms |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1755: what wrote into the folder is named, read or measured | `apps/desktop/src/daemon/release-merge.ts:59` to `:61`, and `trail/phases/phase-1.md` *#1755's cause* | holds: the turn's other calls of `gh`, seen running after the throw against the base; that they wrote during the removal is read, which the item allows |
| #1755: `delegatedMerge` waits for the reads it began | `apps/desktop/src/daemon/release-merge.ts:61`, inside the `try` whose `finally` ends the turn | holds: the four promises are awaited settled before the throw, and the error stays the failure of `gh repo view` |
| #1755: a count of the file's runs in the hosted `unit` jobs starts from the change | the issue, which stays open for it, and `.github/workflows/check.yml`, which runs `unit` only into `main` | not due before the merge: no diff can deliver it, and `gaps.md` *Not done* names it with its keeper |
| #1815: the hook has a limit set from the recorded times under load, at the hook or beside `CASE_MS` | `apps/desktop/test/worlds.ts`, `world`'s `limitMs = CASE_MS` handed to `beforeAll`, with the times in its docstring | holds: 60 s stands above the longest recorded build, and `daemon-merge-leaves.test.ts` keeps its longer limit |
| #1815: what makes the load is weighed first | the docstring's loads, and `frame/design.md` *Scope*, *The load itself* | holds: other programs' share stands outside the repository, and the launcher's slots order the suite's own |
| #1753: each line named reads a sign that a second session would have begun before it reads `starts` | `apps/desktop/test/daemon-release-settle-judgment.test.ts:114`, called at `:199`, `:235`, `:321`, `:328`, `:332` and `:379` | holds: each line the issue names goes through `begunSessions`; A7, A13, which the issue gives as the example, stays |
| #1753: a delayed start with the guard broken fails each case that holds the fact | the runs above | holds |
| #1812: the case waits for the stand-in's third call, and still fails where the daemon asks `gh` nothing | `apps/desktop/test/daemon-pull-request.test.ts:888` | holds: the next timed read is 60 s off in this file's world, past the wait's 30 s |

## Notes

No note.

```aicd
target: 05f288fe999820051ab1d2fb6017b044960fc687 against 1865d6a605800500022ea7e42afccb44baaeebdd
Verdict: cleared
```
