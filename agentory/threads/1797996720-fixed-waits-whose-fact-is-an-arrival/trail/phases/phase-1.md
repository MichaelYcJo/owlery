# Phase 1: 1797996720-fixed-waits-whose-fact-is-an-arrival

## What this phase found

S1 and S2, seen red, one line a row of *The waits that change* in `frame/design.md`. Each case ran alone in `apps/desktop`, as it stood at `2d2a18ccc` and as changed at `ceaa89d53`, with the same delay in, by the command under the table. The changed case passed in every line. No delay is committed.

| Row | Delay put in | The case as it stood |
|---|---|---|
| 1 | none | no red is owed: nothing arrives in the wait that went. The mutation claim below shows the case still able to fail |
| 2 | each call of the stand-in for `gh` notes itself 0.4 s late | failed: 4 calls where 3 were counted |
| 3 | as row 2 | failed: 4 calls where 3 were counted |
| 4 | the daemon takes the leaving of a client 1 s late, and each call notes itself 0.4 s late | failed: 4 calls where 3 were counted |
| 5 | each listing takes 1 s longer | failed: not more than two listings |
| 6 | the daemon handles each message 1 s late, in order | passed. With the state asserted after its old wait it failed: the messages handled held no `readLists` |
| 7 | as row 6 | failed: 3 calls in place of 2. With the state asserted after its old wait it failed there: the messages handled held no `readLists` |
| 8 | the hello's call of `gh` takes 5 s | failed: the store held no draft |
| 9 | the batch's commit asks for its turn 1 s late | failed: the send was refused, because the chain ran |
| 10 | an idle limit of 1 s | failed: no ask to exit |
| 11 | as row 10 | failed: no ask to exit |
| 31 | the case reads that nothing was stopped 1 s late | failed: one run was stopped by then |
| 32 | as row 31 | failed: one run was stopped by then |
| 33 | as row 31 | failed: one run was stopped by then |
| 34 | the reads of the counts are 1 s apart | passed. With the state asserted after its old wait it failed: no read had begun |
| 35 | as row 34 | passed. With the state asserted after its old wait it failed: the queue of changes held the same tail |
| 36 | as row 34 | passed. With the state asserted after its old wait it failed: the queue of changes held the same tail |
| 39 | the stand-in looks at its lock every 2 s | failed: the call was still running |
| 40 | the tell's own wait is 6 s | failed: the tell was unsettled |
| 41 | the merge gives its turn back 2 s late | failed: the five cases that call the helper read `false` |
| 42 | the fetch's `git` runs the real one as a child and exits 1 s after it | failed: the fetch gave another result than git's exit |

```
node scripts/test-in-electron.mjs test/<file>.test.ts -t "<the opening of the row's title>"
```

Where the frame did not hold, for its reader and the round:

- **Rows 2 and 3 pass as they stood with the frame's delay of 1 s in the answer.** The next call then notes itself after the count has been compared, and a read of a removed repository makes no second call. A call that notes itself 0.4 s late falls between the count and its comparison.
- **Row 4 passes as it stood with the delay of row 2.** Its reads make one call each, and that call is noted before the client leaves. The case fails where the daemon learns late that the client left, which is the other half of the state the row names.
- **Row 7 is of harm `F` with its delay, where the frame says `P`.** By 1 s the watch's own timed read has made the second call, and the late `readLists` makes a third.
- **One assertion went, where `## Removes` says none does.** Row 39's case asserted that the race gave no `"still running"`. The race is gone, and `until` fails in its place where the call never ends.

Choices from the `left to the build` rows of `frame/plan.md` *Alternatives considered*, and what the build settled beside the frame, judged against `docs/testing.md` *Waits* and S3:

- Rows 2 to 4 read that the subject's map of reads under way or waiting (`reading`) is empty, and not the promise of the last one. An awaited promise has no bound, and S3 asks for one. The last read queued has ended exactly where the map is empty.
- Row 34 waits until two reads of the counts have begun after its point. One read runs at a time, so the start of the second says that the first has ended. The gap between two reads can be shorter than a poll, so a wait for no read under way could miss it.
- Rows 10 and 11 wait until the daemon has asked at least once, so a second ask that came early fails the assertion of one and not the wait.
- Rows 31 to 33 also let the start go at the case's cleanup, so a case that fails before it lets it go leaves no daemon waiting at its close.
- Row 42 no longer waits for the moved ref: git writes it before it exits, and the result the case asserts names the commit.
- Rows 35 and 36 need the daemon, so `daemonWithoutBranch` of `apps/desktop/test/daemon-run.ts` gives it as `d`.
- The wait of `daemon-machine.test.ts` that the frame names "the store's write after a measure with no size" now gives the reason "no size kept for a measure that gave none", since the old one named an arrival.

Mutation claims: the case of row 1; the case of row 42, by a signal sent after git's exit; the cases of rows 31 to 33, by a late run that is not stopped; the case of row 40; and the first case that calls the helper of row 41. `<out>` is a folder of the phase's scratch directory.

```
agentic mutate apps/desktop/src/daemon/daemon-drafts.ts --replace "?.pushes === true)" " !== undefined)" --tests "node scripts/test-in-electron.mjs test/daemon-drafts.test.ts -t 'reads again each repository whose last read'" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (7.3s)
agentic mutate apps/desktop/src/daemon/worktree-bases.ts --replace "if (exited || givenUp" "if (givenUp" --tests "node scripts/test-in-electron.mjs test/worktree-bases.test.ts -t 'signals no process group where'" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (4.1s)
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --replace "if (this.closed || info.state !== \"working\") void run.stop();" "if (false) void run.stop();" --tests "node scripts/test-in-electron.mjs test/daemon-role-sessions-end.test.ts test/daemon-repositories.test.ts -t 'starts only after it|whose adapter is still starting|while its adapter was still'" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (71.2s)
agentic mutate apps/desktop/src/daemon/turn-socket.ts --replace "limit = setTimeout(settle, waitMs);" "" --tests "node scripts/test-in-electron.mjs test/heavy-run-command.test.ts -t 'settles a stage line'" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (33.2s)
agentic mutate apps/desktop/src/daemon/release-merge.ts --replace "    turn.end();" "" --tests "node scripts/test-in-electron.mjs test/release-merge.test.ts --bail 1" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (34.3s)
```

Each changed test file, `daemon-machine.test.ts` and `waits-calls.test.ts` among them, exited 0 on the tree of `ceaa89d53` by `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, one at a time, and once more with `OWLERY_TEST_SLOW=1`. The other test files that import `daemon-run.ts` did not run here.
