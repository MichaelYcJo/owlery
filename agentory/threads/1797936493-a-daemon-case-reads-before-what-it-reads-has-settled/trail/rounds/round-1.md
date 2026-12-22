# Review round 1: 1797936493-a-daemon-case-reads-before-what-it-reads-has-settled

```aicd
target: 2b6c82dab against release/next
```

## Findings

The round found no defect.

## Confirmations

What matched: the change does what the four issues ask. For #1755, `apps/desktop/src/daemon/release-merge.ts:59` to `:61` wait for each read the merge began before the throw leaves the `try`, so the turn ends after them. For #1815, `apps/desktop/test/worlds.ts:134` hands its `beforeAll` a limit, and the times its docstring names were read again in the records (*Probes*). For #1753, `begunSessions` of `apps/desktop/test/daemon-release-settle-judgment.test.ts:114` counts the sentence that a session works before it counts the starts. For #1812, `apps/desktop/test/daemon-pull-request.test.ts:888` waits for the third call.

What matched: what worked before still works. Of the four reads, `repositoryFacts` alone can throw: `readMergeReviews`, `readMergeMethod`, `readHeadRuns` and `readBaseTip` each turn a failed call into a hold. So the error a person reads stays the failure of `gh repo view`, whichever call failed first and also where the daemon's close ends the others. A read that hangs now holds the turn until its call's limit, and 2 s longer where `gh` ignores the first signal. A read that hangs beside no failure held the turn as long before the change. Both callers, `daemon-release-close.ts:432` and `daemon-release-settle.ts:272`, let the throw out as before.

What matched: the tests protect the change. The new case of `release-merge.test.ts` fails where the merge throws at the failure alone, since it reads that nothing was thrown and no turn ended while the held read's process runs. The wait added for #1812 has a bound of 30 s, under the next timed read at 60 s, so a daemon that asks nothing fails the case. That wait does not hide a late answer, since the least and the content of the answer are read apart from it. The waits added in the settle's cases read a count of sentences that a second judgment raises, and do not wait for the count they assert.

What `begunSessions` cannot see is a judgment begun by a read that keeps another sentence than the one that a session works. The probe below shows such a break passing. The tree holds no such path: `SettleJudgments.begin` has one caller, `daemon-release-settle.ts#judgeSettle`, which returns that sentence in its next statement. So it is no finding.

The comment at `release-merge.ts:60` says "`Promise.all` throws at the first read that fails". It holds for a read whose promise rejects. A read whose call of `gh` fails and gives a hold does not make it throw, as the docstring above the function already says of `gh repo view`. It is no finding. Where the line is touched again, "at the first read that throws" has one reading.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so there is no case to judge.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` holds the daemon's watch of an open pull request, when it reads, what it stores, what it answers and the body the watch rewrites, and the three lines added belong to a case of its `readLists`.

## Nits

| What differs | Location |
|---|---|
| "three parts of the desktop suite failed while the daemon was right" counts #1755 among them. There the daemon was wrong: it ended the merge's turn while its own `gh` ran, as the first item of the same list says. Two parts, #1815 and #1812, failed while the daemon was right. | `agentory/threads/1797936493-a-daemon-case-reads-before-what-it-reads-has-settled/changelog.md`:3 |
| "A slow build no longer fails every case of its file" holds up to the 60 s the item names. A build past that limit still fails them. | `agentory/threads/1797936493-a-daemon-case-reads-before-what-it-reads-has-settled/changelog.md`:6 |
| "The cases that hold that a release's settle begins no second settler's session count how often the daemon said it began one" leaves out the case of a second session beside one that works (A7, A13). That case still counts the starts alone, once more after the settle's sentence. | `agentory/threads/1797936493-a-daemon-case-reads-before-what-it-reads-has-settled/changelog.md`:7 |
| "fail on a loaded machine while the daemon is right" counts #1755's case, where the daemon left its own reads running. | `agentory/threads/1797936493-a-daemon-case-reads-before-what-it-reads-has-settled/frame/design.md` *Scope* |
| S2 says that of two reads that fail the merge throws the first in the order of time. Only `gh repo view` can throw, and where the read of the runs failed one second before it, the merge threw the failure of `gh repo view`. *Scope* item 1 says "throws at the first that fails" in the same sense. | `agentory/threads/1797936493-a-daemon-case-reads-before-what-it-reads-has-settled/frame/design.md` *User scenarios & acceptance* |
| The `chosen` row names a call's limit of 30 s. The daemon's is 60 s (`apps/desktop/src/daemon/github.ts:67`), and 30 s is the limit the stand-in's case gives. The read of the reviews can make several calls, one for each page. The row's "costs nothing a person sees" leaves out a person's press of "Merge" into the same base, which waits behind the turn. | `agentory/threads/1797936493-a-daemon-case-reads-before-what-it-reads-has-settled/frame/plan.md` *Alternatives considered* |
| "each file whose world `apps/desktop/test/worlds.ts` builds takes the new limit" leaves out `apps/desktop/test/daemon-merge-leaves.test.ts`, which hands `world` a limit of its own. | `agentory/threads/1797936493-a-daemon-case-reads-before-what-it-reads-has-settled/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the hosted failure of #1755 stays away. It was not reproduced on the hosted runner, by the build or by this round. | `apps/desktop/test/release-merge.test.ts` | the pull request checks, the jobs named `unit`, and the count the orchestrator keeps on #1755 |

## Probes

`<t>` stands for `node scripts/test-in-electron.mjs`, typed in `apps/desktop` of a clone at the target.

| Command | Result |
|---|---|
| `<t> test/test_tmp_merge.test.ts test/release-merge.test.ts`: `delegatedMerge` with a failing `gh repo view` beside a read of the runs that hangs past a limit of 3 s, one that hangs and ignores SIGTERM, one that fails 1 s before `gh repo view` does, and one the daemon's close ends | Exit 0. Each time the merge threw the failure of `gh repo view` and no process of the held read ran after it. The turn ended with the throw, after 3.0 s, 5.0 s, 1.0 s and 0.5 s. |
| `<t> test/daemon-release-settle-judgment.test.ts -t "A1, A3, A9\|A11"`, the fake adapter's start 3 s late, and `startSettle` beginning another judgment where the settle's pull request is open and the last judgment ended, with the sentence that a session works | Exit 1. Both cases failed at the count of sentences of `begunSessions`, 2 for 1. |
| The same break, begun with the settle's sentence kept in place of the one that a session works | Exit 0. No case failed. *Confirmations* says why this is no finding. |
| `<t> test/daemon-release-settle-judgment.test.ts` with the adapter's start 3 s late and no break | Exit 0, 13 of 13 cases passed. |
| `<t> test/test_tmp_ready.test.ts`: whether a client can miss the sentence that a session works where the session fails at once, 12 starts of the daemon with no delay | Exit 0. The client had `ready` after 43 to 62 ms, that sentence after 200 to 426 ms and the stopped one after 376 to 715 ms. |
| A script over the `beforeAll` times of the files that call `world`, in the eight records of 2026-12-22 the clone's shared git folder holds and in the `case-times-unit` artifacts of the runs 50739390406, 50746572785, 50811916012 and 51026821812 | The figures of the docstring of `world` hold: four builds cut in the run at loads of 30.5 and 13.3, the longest that passed under 10 s took 9,910 ms, and the longest with a limit of its own 12,733 ms. |
