# Inspection: 1797996720-fixed-waits-whose-fact-is-an-arrival

## Claims re-run

Run in a clone of the audited commit, in `apps/desktop`, each break or delay alone and put back after it. *At the base* is the case's test file as `50a667508` holds it. Test files with no folder are under `apps/desktop/test`, and source files under `apps/desktop/src/daemon`.

| Claim | Source | Command | Result |
|---|---|---|---|
| Row 6: with the daemon's wait for the read under way taken out, the changed case fails | `trail/rounds/round-1.md` finding 4 | `node scripts/test-in-electron.mjs test/daemon-inbox-reads.test.ts -t "reads git again for a"` with `await this.readingCommits?.catch(() => undefined);` taken out of `daemon-clients.ts` | holds: failed, `expected [ 'inbox', 1 ] to deeply equal [ 'inbox', 2 ]` |
| Row 7: the case as it stood fails where the daemon handles each message 1 s late | `trail/phases/phase-1.md` table, row 7 | `node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts -t "reads the pull request again after the read under way"`, the dispatch of `daemon-clients.ts` 1 s late | holds: the case at the base failed with 3 calls for 2; the changed cases of rows 6 and 7 passed under it |
| Row 8: the hello's call of `gh` takes 5 s | `trail/phases/phase-1.md` table, row 8 | `node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts -t "stores a read of the pull request whose call of gh spans"`, the two answers of 2 s set to 5 s | holds: the case at the base failed, no draft in the store; the changed case passed |
| Row 11: an idle limit of 1 s | `trail/phases/phase-1.md` table, row 11 | `node scripts/test-in-electron.mjs test/daemon.test.ts -t "asks to exit once no session is alive"`, `idleExitMs` set to 1000 | holds: the case at the base failed, 0 asks for 1; the changed case passed |
| Rows 15, 18 and 22: the old wait taken out | `trail/phases/phase-2.md` table, rows 15, 18 and 22 | `node scripts/test-in-electron.mjs test/daemon-panes-agent-state.test.ts -t "leaves a session working where its session log never stands\|watches a session log again at the next"` and `node scripts/test-in-electron.mjs test/session-log.test.ts -t "reads a log that stands only after"`, at the base with each arming wait taken out | holds: all three failed, one log line for two, no `waiting` listed, and no line handed on |
| Rows 16, 20 and 21: the watch's reads begin 1 s late | `trail/phases/phase-2.md` table, rows 16, 20 and 21 | the cases of rows 16 and 21 and the replay's case of `chain-pane.test.ts`, the read of `session-log.ts` 1 s late | holds: the case of row 16 at the base failed, one log line for two; the changed cases passed. The states asserted after the old waits of rows 20 and 21 were not run again |
| Rows 26 and 27: the removal takes its turn 1 s late | `trail/phases/phase-2.md` table, rows 26 and 27 | `node scripts/test-in-electron.mjs test/daemon-repositories-panes.test.ts -t "refuses a removal where a pane\|starts no pane in a work item of a repository whose removal"`, `removeRepository` 1 s late | holds: both cases at the base failed, the removal not refused and the pane started; both changed cases passed |
| Row 39: the stand-in looks at its lock every 2 s | `trail/phases/phase-1.md` table, row 39 | `node scripts/test-in-electron.mjs test/gh-stand-in.test.ts -t "ends a call that waits at its lock"`, `sleep 0.01` set to `sleep 2` in `chain-run.ts` | holds: the case at the base failed, `still running`; the changed case passed |
| Row 40: the tell's own wait is 6 s | `trail/phases/phase-1.md` table, row 40 | `node scripts/test-in-electron.mjs test/heavy-run-command.test.ts -t "settles a stage line"`, the 300 ms set to 6000 | holds: the case at the base failed, the tell unsettled; the changed case passed |
| Mutation: `?.pushes === true)` to ` !== undefined)` in `daemon-drafts.ts`, the case of row 1 | `trail/phases/phase-1.md` mutation claims | `node scripts/test-in-electron.mjs test/daemon-drafts.test.ts -t "reads again each repository whose last read"` | holds: failed, 14 calls for 9 |
| Mutation: `exited \|\| ` taken out in `worktree-bases.ts`, the case of row 42 | `trail/phases/phase-1.md` mutation claims | `node scripts/test-in-electron.mjs test/worktree-bases.test.ts -t "signals no process group where"` | holds: failed, a `SIGTERM` to the group |
| Mutation: a late run is not stopped in `daemon-role-sessions.ts`, the cases of rows 31 to 33 | `trail/phases/phase-1.md` mutation claims | the three cases, the line `if (this.closed ...) void run.stop();` made `if (false)` | holds: the three failed |
| Mutation: no limit in `turn-socket.ts`, the case of row 40 | `trail/phases/phase-1.md` mutation claims | `node scripts/test-in-electron.mjs test/heavy-run-command.test.ts -t "settles a stage line"` | holds: failed at the changed wait |
| Mutation: `turn.end();` taken out in `release-merge.ts`, row 41 | `trail/phases/phase-1.md` mutation claims | `node scripts/test-in-electron.mjs test/release-merge.test.ts --bail 1` | holds: failed at the changed wait |
| Mutations of `daemon-panes.ts`, five, the cases of rows 25, 23, 24, 12 and 17 | `trail/phases/phase-2.md` mutation claims | each break alone, with its own case | holds: each of the five cases failed |
| Mutation: no end of the logs at the daemon's close in `daemon.ts`, the case of row 19 | `trail/phases/phase-2.md` mutation claims | `node scripts/test-in-electron.mjs test/daemon-panes-agent-state.test.ts -t "reads no session log after the daemon closed"` | holds: failed |
| Mutation: a line's start is not kept in `session-log.ts`, the case of row 21 | `trail/phases/phase-2.md` mutation claims | `node scripts/test-in-electron.mjs test/session-log.test.ts -t "hands on each line appended"` | holds: failed, the first line handed on as `1}` |
| Mutation: what runs is not read again in `daemon-work-items.ts`, the case of row 26 | `trail/phases/phase-2.md` mutation claims | `node scripts/test-in-electron.mjs test/daemon-repositories-panes.test.ts -t "refuses a removal where a pane"` | holds: failed |
| Mutation: a merged pull request drops no change in `route-change.ts`, the case of row 43 | `trail/phases/phase-2.md` mutation claims | `node scripts/test-in-electron.mjs test/chain-pane.test.ts -t "commits nothing of a change stored"` | holds: failed |
| Mutations of the two waits of `session-log-watch.ts`, `turn < 0` and `at >` | `trail/phases/phase-2.md` mutation claims | `node scripts/test-in-electron.mjs test/session-log.test.ts test/daemon-panes-agent-state.test.ts`, each break alone | holds: cases failed under each |
| The removal of the first of two waits in `daemon-drafts.test.ts`, and of the old sentence on 2026-11-28 in both editions of *Waits* | `frame/design.md` *Removes* and *Rule changes* | `git grep` for the old sentences, and `daemon-drafts.test.ts` read at the case | holds: neither stands |
| `apps/desktop/test/watch-merge.test.ts` failed in the broad run's first run at the audited commit and passed in its second | `trail/gate.md` | the imports of the file followed through `apps/desktop/test`, against `git diff --name-only`; the kept failure of the run read | holds as no failure of this work: the diff changes neither the file nor a file it imports, and no file under `apps/desktop/src`. The case that failed is A10 of the hold of a release that closes |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: each wait is judged against what its case asserts, and each whose fact is an arrival waits on a state | each call of `pause` at HEAD, listed with its comment, its reason and the lines around it; the diff of the changed waits | holds, with two left out in words: the waits for a composed syllable at `editor-typed.test.ts:58` and `korean-file-edit.ts:259` stand for a state, and issue #1230 holds their change, since only a person's typed run shows it. The nine waits on a real Claude Code session have no state a case can read that the inspection could show. No other kept wait was found to stand for an arrival |
| *Done when* 1: the count of waits | `git grep 'pause('` at the base and at HEAD | holds: 275 fixed waits at the base and 236 at HEAD, which are the 232 kept and the four that rows 8, 10, 11 and 43 leave behind |
| *Done when* 2: the judgment of each kept wait is its comment | the comment above each call at HEAD | holds: each wait opens with "A wait that measures time on purpose". The call at `waits.test.ts:65` is text that a case writes and runs, and has its reason alone |
| The waits the re-reading of 2026-12-23 lists as arrivals | the diff at each | holds: each is changed, except the `pane-session` waits, the one of `daemon-machine-awake-panes.test.ts:160` and the one of `session-log.test.ts:96`. The last two give time to something that must not come |
| The rule in `docs/testing.md` *Waits* | both editions, against `daemon-run.ts#settled`, `waits.ts` and the kept waits | holds, and `node scripts/documents-check.mjs` exits 0 |
| `changelog.md` against HEAD and the issue | the diff, the counts above and the phase records | holds; one count is a note below |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `changelog.md:3`, and the same count in `docs/testing.md:90` with its Korean edition and `frame/design.md:5` | 43 waits were changed, and 42 of them gave something time to arrive. The wait of row 1 gave nothing time to come, which `changelog.md` says itself in its second bullet. No later step acts on the difference |

```aicd
target: b5acce2fbcb22fc20f72ae351e9ed1a7108a4519 against 50a6675082ef11746efa429528bae0e62387b658
Verdict: cleared
```
