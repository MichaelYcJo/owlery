# Phase 2: 1797996720-fixed-waits-whose-fact-is-an-arrival

## What this phase found

S1 and S2, seen red, one line a row of *The waits that change* in `frame/design.md`. Each case ran alone in `apps/desktop`, as it stood at `0e886d357` and as changed, with the same delay in, by the command under the table. The changed cases of rows 26 to 30 are those of `52637ad61`, and the others stand in both commits as `30e97e0f8` left them. The changed case passed in every line. No delay is committed.

| Row | Delay put in | The case as it stood |
|---|---|---|
| 12 | none: the old wait taken out, and an interruption entry appended there | failed: no interruption was told. With the changed wait in, it was told |
| 13 | a wait for the log of 2 s | failed: the daemon's log held one line in place of two |
| 14 | as row 13, with the first wait changed | passed. With the state asserted after its old wait it failed: the second watch was open |
| 15 | the old wait taken out | failed: the daemon's log held one line in place of two |
| 16 | the watch's reads begin 1 s late | failed: the daemon's log held one line in place of two |
| 17 | as row 13 | passed. With the state asserted after its old wait it failed: the daemon's log said nothing of the log |
| 18 | the old wait taken out | failed: the session was never listed as waiting |
| 19 | as row 12 | failed: no interruption was told. With the changed wait in, it was told |
| 20 | as row 16 | passed, in the cases of all five files that call the replay. With the state asserted after its old wait it failed: the watch had read 7885 of the log's 8979 bytes |
| 21 | as row 16 | passed. With the state asserted after its old wait it failed: the watch had read nothing of the first write |
| 22 | the old wait taken out | failed: no line was handed on |
| 23 | the daemon handles each message 1 s late, in order | passed. With the state asserted after its old wait it failed: no change was under way |
| 24 | the lines after the first burst are printed 1 s late | passed. With the state asserted after its old wait it failed: the daemon held no more output than at the `ready` |
| 25 | the setup command ends 1 s after the hangup | passed. With the state asserted after its old wait it failed: the pane was alive |
| 26 | the second removal of the case takes its turn 1 s late, and once more 0.3 s late | failed at 1 s: the removal was not refused. Passed at 0.3 s. With the state asserted after its old wait it failed at both: the pane was not ended |
| 27 | the removal takes its turn 1 s late | failed: the pane started |
| 28 | the archive takes its turn 1 s late | failed: the pane started |
| 29 | the delete takes its turn 1 s late | failed: the pane started |
| 30 | as row 28 | failed: the delete and the removal were answered otherwise |
| 37 | the daemon sends a pane's output 2 s late, from the third match on | failed: the count never read `1 of 3` |
| 38 | as row 37, with the first wait changed | failed: the count never read `3 of 4` |
| 43 | the store's write of the dropped change comes 2 s late | failed: the store held the change |

```
node scripts/test-in-electron.mjs test/<file>.test.ts -t "<the opening of the row's title>"
```

Where the frame did not hold, for its reader and the round:

- **Rows 20 and 21 are of harm `P`, where the frame says `F`.** A late read takes several batches at once, and the entries still come in their order, so each case passes without the reads its text names.
- **Row 26 is of harm `F` with its delay, where the frame says `P`.** The case's pane ran 0.6 s, so a removal 1 s late found no pane to end and went through.
- **Rows 26 and 29 as the frame gives them still fail with their delay.** The pane's process ended by itself after a set time, 0.6 s to 1.5 s, and an act that began late found it gone or ending. The state never held, or the act was not refused. The panes of rows 26 to 30 now exit at a line the case sends, or stand until the daemon and its case are gone, as other cases of the suite do with `read line`. This is a gap of the frame, filled by the second row of `frame/plan.md` *Alternatives considered*: the case holds the stand-in until it has read what comes first. The panes of rows 27, 28 and 30 had the same end and passed at 1 s with less than half a second to spare.
- **The delay of rows 37 and 38 applies from the third match on.** Applied to the whole pane's output, the window drew the first lines twice, from the replay and then from the late output, and counted five matches in place of three. That comes from the delay and not from the daemon.

Choices from the `left to the build` rows of `frame/plan.md` *Alternatives considered*, judged against `docs/testing.md` *Waits* and S3:

- Row 24 waits until the daemon holds the last line of the second part, and not for a file the pane writes after printing. A line printed is not yet a line the daemon has read, so the file can stand before the replay would hold it. The replay's assertion then rests on what the replay is made of.
- H1's module exports `watchArmed`, which takes nothing, and `logRead`, which takes the log's path and a way to read its watch.
- Row 20's cases run with the pane's own watch, `d["sessions"].get(paneId)?.log`, read at each poll, because the daemon lets the watch go at the interruption.

Mutation claims: the cases of rows 25, 23, 24, 12 and 17, in that order; of row 19; of row 21; of row 26; of row 43; and the two waits of `apps/desktop/test/session-log-watch.ts`, by the cases of a session log. `<out>` is a folder of the phase's scratch directory.

```
agentic mutate apps/desktop/src/daemon/daemon-panes.ts --replace "    if (this.closed) return false;
    const setup" "    const setup" --replace "ended: () => this.closed || session.ended" "ended: () => session.ended" --replace "data: session.output.text() });" "data: \"\" });" --replace "    else this.endLog(session);" "" --replace "if (session.log?.open && session.log.path === path) return;" "if (session.log?.path === path) return;" --tests "node scripts/test-in-electron.mjs test/daemon-panes-setup.test.ts test/daemon-panes-claude.test.ts test/daemon-panes-sessions.test.ts test/daemon-panes-agent-state.test.ts -t 'leaves a setup that runs as the daemon stops|starts no process for a change whose account was removed|sends a reconnecting client each line once|whose turn ended on an API error|watches a session log again at the next working event'" --cwd apps/desktop --out <out>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (51.4s)
agentic mutate apps/desktop/src/daemon/daemon.ts --replace "      this.parts.panes.endLog(session);" "" --tests "node scripts/test-in-electron.mjs test/daemon-panes-agent-state.test.ts -t 'reads no session log after the daemon closed'" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (5.0s)
agentic mutate apps/desktop/src/daemon/session-log.ts --replace "} else this.held = Buffer.concat([this.held, rest]);" "}" --tests "node scripts/test-in-electron.mjs test/session-log.test.ts -t 'hands on each line appended'" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (2.0s)
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace "throw new Error(late);
    this.runningTold(workItemIds, told);" "throw new Error(late);" --tests "node scripts/test-in-electron.mjs test/daemon-repositories-panes.test.ts -t 'refuses a removal where a pane'" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (35.2s)
agentic mutate apps/desktop/src/daemon/route-change.ts --replace "if (item.pullRequest?.state === \"merged\") return { is: \"dropped\", at: change.at };" "" --tests "node scripts/test-in-electron.mjs test/chain-pane.test.ts -t 'commits nothing of a change stored'" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (11.5s)
agentic mutate apps/desktop/test/session-log-watch.ts --replace "turn < 2" "turn < 0" --replace "at >= statSync(log).size" "at > statSync(log).size" --tests "node scripts/test-in-electron.mjs test/session-log.test.ts test/daemon-panes-agent-state.test.ts --bail 1" --cwd apps/desktop --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (72.1s)
```

A `logRead` that ended at once would pass every case of a machine that is not loaded, as rows 20 and 21 show. The state asserted under those rows' delay is what shows it.

Each changed test file, and `daemon-machine-awake-panes` and `daemon-word-panes`, which call the replay, exited 0 by `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, one at a time. Each exited 0 once more on the tree of `52637ad61` with `OWLERY_TEST_SLOW=1`. `find-bar.test.ts` ran with `OWLERY_BACKGROUND=1` both times. `editor-measurement.ts` and `pane-status-line.test.ts` gained a comment alone and did not run: a person's command starts them.
