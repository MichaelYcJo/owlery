# Design: fixed waits whose fact is an arrival

The tree as read at `fa41ef4ba`.

A fixed wait is a call of `pause` of `apps/desktop/test/waits.ts`, which ends after a set time and reads nothing. The suite holds 275 of them in 98 files. In 43 of them, in 26 files, the case waits for something that has to have happened before its next step. A loaded machine can move that past the wait. The case then fails, or it passes without having held what its title says. This work gives those 43 a state to wait on, and leaves the other 232: 221 that measure time, nine that give a real Claude Code session time to get ready, and two that wait for a syllable a person's input source composes (`questions.md` row 2).

## Scope

In:

1. The 43 waits of the table *The waits that change*. Each waits on the state its row names, or goes where the row says so.
2. A new helper module, `apps/desktop/test/session-log-watch.ts`, which holds what a case waits on of the daemon's watch of a session log: that the watch is armed, and that it has read the log to its end. The cases of `session-log.test.ts` and `daemon-panes-agent-state.test.ts` and the helper `interrupted-turn.ts` take both from there.
3. The comments of five waits that stand, which are missing or name the wrong fact: the table *The comments that change*.
4. The criterion that tells the two kinds apart, in `docs/testing.md` and its Korean edition (*Rule changes*).

Out:

- The 232 waits that stand, counted by kind and file in *The waits that stand*. Nine of them wait on a real Claude Code session, which only a person's command starts (`questions.md` row 1). Two wait for a syllable a person's input source composes (`questions.md` row 2), and #1230 takes them.
- `apps/desktop/test/screenshots.test.ts`, whose one wait spans the layout's motion. #1209 rewrites that file, and a change of it owes the screenshot run.
- The daemon's code. No case needs a change of it: each state is one the daemon already holds, or one the case's own stand-in gives.
- The hosted jobs #1757 and #1755 count.
- A check that refuses a new wait of the wrong kind (`plan.md` *Alternatives considered*).

### The criterion

What the wait gives time to decides, and what follows it shows which it is. A wait that gives something time to come, because the case's next act needs it or its next read asserts it, stands for a state, and changes. A wait that gives something time to come that must not come stands, since only the time shows it, also where the case releases what it holds before it reads. So does a wait whose length is itself the fact: a limit or an interval that passes, a stand-in's late end, the time of a sample.

### The waits that change

*Harm* says what a late arrival does to the case as it stands. `F`: the case fails. `P`: the case passes, and what its title says was not held. *Delay* is what the crafter puts in, uncommitted, to see the case fail (S1 and S2). The table names each case by its file and the opening of its title. Paths are under `apps/desktop/test`.

| # | File and case | What the wait stood for | The state it waits on instead | Harm | Delay |
|---|---|---|---|---|---|
| 1 | `daemon-drafts.test.ts`, "reads again each repository whose last read…" | nothing: the longer wait after it holds the claim | the wait goes, and the count of calls is taken directly before the wait that stays | none | none |
| 2 | `daemon-drafts.test.ts`, "reads on the timer only while a client is connected…" | the read under way at the leaving ends | the daemon holds no client, and then the last read its drafts subject queued has ended | F | each call of the stand-in for `gh` notes itself 0.4 s late |
| 3 | `daemon-drafts.test.ts`, "stops the timed reads of a repository that was removed…" | the read under way at the removal ends | after the removal's `done`, the last read the drafts subject queued has ended | F | as 2 |
| 4 | `daemon-release-milestones.test.ts`, "reads each open release again on the timer…" | the read under way at the leaving ends | as 2, of the subject of the releases' milestones | F | as 2, and the daemon takes the client's leaving 1 s late |
| 5 | `daemon-failing-cases.test.ts`, "lists the kept folders on the timer only while…" | more than two timed listings | more than two listings are arranged | F | each listing of the daemon takes 1 s longer |
| 6 | `daemon-inbox-reads.test.ts`, "reads git again for a `readLists`…" | the daemon has the `readLists` | `settled` of `daemon-run.ts`, sent after it by the same client, while the stand-in for git holds back an answer it has read already, so the read under way holds no commit made since | P | the daemon handles each message 1 s late, in order |
| 7 | `daemon-pull-request.test.ts`, "reads the pull request again after the read under way…" | the daemon has the `readLists` | as 6 | F | as 6 |
| 8 | `daemon-pull-request.test.ts`, "stores a read of the pull request whose call of gh spans…" | the hello's read is stored, and no other read follows | the store holds that read's own mark, the draft or the failure; then a fixed wait of 500 ms for a further read, which stands as an absence | F | the hello's call of `gh` takes 5 s |
| 9 | `daemon-line-comments.test.ts`, "commits a send that waits in the worktree's turn…" | the send has queued behind the word's commit | the daemon's queue of the worktree's commits holds another tail than it held before the send's read was let go | F | the batch's commit asks for its turn 1 s late |
| 10 | `daemon-machine-awake.test.ts`, "holds under `always` with no session…" | the first ask to exit | one ask has come; then a fixed wait of 300 ms for a second, which stands as an absence | F | an idle limit of 1 s |
| 11 | `daemon.test.ts`, "asks to exit once no session is alive…" | as 10 | as 10 | F | as 10 |
| 12 | `daemon-panes-agent-state.test.ts`, "reads no session log of a pane whose turn ended on an API error…" | the watch of the log is armed | the watch is armed (*Scope* 2) | P | none can be put in: S2 |
| 13 | `daemon-panes-agent-state.test.ts`, "leaves a session working where its session log never stands…", first wait | the watch gave up on the missing log | the daemon's log holds the line that names that log | F | a wait for the log of 2 s |
| 14 | the same case, second wait | the second watch gave up | the pane's watch, read as open after the second event, is no longer open | P | as 13 |
| 15 | the same case, third wait | the watch is armed | as 12 | F | the wait taken out |
| 16 | the same case, fourth wait | the watch met the removed log | the daemon's log holds the line of the removed log | F | the watch's reads begin 1 s late |
| 17 | `daemon-panes-agent-state.test.ts`, "watches a session log again at the next working event…", first wait | the watch gave up | as 13, from the lines the case's `logged()` gives | P | as 13 |
| 18 | the same case, second wait | the watch is armed | as 12 | F | the wait taken out |
| 19 | `daemon-panes-agent-state.test.ts`, "reads no session log after the daemon closed…" | the watch is armed | as 12 | P | S2 |
| 20 | `interrupted-turn.ts`, the replay of a recording | the daemon read the batch before the next | the watch is armed before each batch is written, and after it the pane's watch, where the pane has an open one, has read to the log's size | P | as 16 |
| 21 | `session-log.test.ts`, "hands on each line appended after it began…" | the write before was read | the watch is armed before the first write, and after each write it has read to the log's size | P | as 16 |
| 22 | `session-log.test.ts`, "reads a log that stands only after it began…", the wait named "the watch armed" | the watch is armed | as 12 | F | the wait taken out |
| 23 | `daemon-panes-claude.test.ts`, "starts no process for a change whose account was removed…", the wait before the close | the change has begun to end the process | as 6 | P | as 6 |
| 24 | `daemon-panes-sessions.test.ts`, "sends a reconnecting client each line once…" | lines printed between the `ready` and the attach | the pane prints in three parts. It starts the second at a file the case writes after the second client's `ready`, and the case waits until the daemon holds that part's last line before the attach, since a line the pane printed is not yet one the daemon has read. It starts the third at a file the case writes after the `replay`. The case asserts that the replay holds a line of the second part and that an `output` holds the last line | P | the second part is printed 1 s late |
| 25 | `daemon-panes-setup.test.ts`, "leaves a setup that runs as the daemon stops…" | the killed pane's exit has reached the closed daemon | the closed daemon's session of the setup pane is no longer alive | P | the setup command ignores the hangup and ends 1 s later |
| 26 | `daemon-repositories-panes.test.ts`, "refuses a removal where a pane's process has not exited…" | the removal has read the sessions | the daemon holds the pane's session as ended | F | the removal takes its turn 1 s late |
| 27 | `daemon-repositories-panes.test.ts`, "starts no pane in a work item of a repository whose removal…" | the delete is under way | the daemon's set of the work items a delete runs for holds the work item | F | as 26 |
| 28 | `daemon-work-items-archive-panes.test.ts`, "archives a work item though a pane of it outlives…" | the archive is under way | the daemon's set of the work items an archive runs for holds the work item | F | the archive takes its turn 1 s late |
| 29 | `daemon-work-items-archive-panes.test.ts`, "refuses a delete where a pane's process has not exited…" | the delete is under way | as 27 | F | the delete takes its turn 1 s late |
| 30 | `daemon-work-items-archive-panes.test.ts`, "refuses a delete of a work item while an archive of it…" | the archive is under way | as 28 | F | as 28 |
| 31 | `daemon-repositories.test.ts`, "stops the run of a headless session a removal ended…" | the adapter starts after the removal | the stand-in's start waits on a promise the case settles after it read that nothing was stopped | F | the case reads that 1 s late |
| 32 | `daemon-role-sessions-end.test.ts`, "stops a run whose adapter was asked to start…" | the adapter starts after the close | as 31 | F | as 31 |
| 33 | `daemon-role-sessions-end.test.ts`, "stops at its limit a session whose adapter…" | the adapter starts after the limit | as 31, for the prompt "Slow to start?" alone | F | as 31 |
| 34 | `daemon-word.test.ts`, "rewrites the `Branch` row of the work item's `routing.md`…" | a read by the new name | a read of the counts the daemon began after this point has ended | P | an interval of the reads of 1 s |
| 35 | `daemon-work-items.test.ts`, "gives a work item with no branch yet one branch…", first wait | a read's turn is queued behind the rename | the daemon's queue of changes holds another tail than it held before the commit was made | P | as 34 |
| 36 | `daemon-work-items.test.ts`, "makes no branch for a work item archived…", first wait | a read's turn is queued behind the creation | as 35 | P | as 34 |
| 37 | `find-bar.test.ts`, "counts the matches the pane printed after the search…", first wait | the terminal holds the printed match | the terminal's answer (`ESC[0n`) to a status query (`ESC[5n`) the case prints after the match, read in the file of the bytes the pane's process is handed | F | the daemon sends a pane's output 2 s late from the third match on, since a delay of the whole output makes the window draw lines twice |
| 38 | the same case, second wait | the terminal holds the fourth match | as 37, a second answer | F | as 37 |
| 39 | `gh-stand-in.test.ts`, "ends a call that waits at its lock within a second…" | the call ends | the call has ended, by `until`; the title says "once its folder is removed" in place of "within a second of its folder's removal" | F | the stand-in looks at its lock every 2 s |
| 40 | `heavy-run-command.test.ts`, "settles a stage line's tell at its wait…" | the tell settles | the tell has settled, by `until` | F | the tell's own wait is 6 s |
| 41 | `release-merge.test.ts`, the helper that says whether a turn of `main` ended, which five reads call | the turn taken now may start | the turn is ready, by `until` | F | the merge gives its turn back 2 s late |
| 42 | `worktree-bases.test.ts`, "signals no process group where a fetch is ended after git has exited…" | git has exited | the process id of the fetch's git, which a `git` put before the real one on the path writes before it becomes git, names no process | F | that `git` runs the real one as a child and exits 1 s after it |
| 43 | `chain-pane.test.ts`, "commits nothing of a change stored before its pull request merged…" | the stored change of the route is dropped, and nothing is committed | the store on disk holds no change of the route for the work item; then the fixed wait as it stands, for the absence of a commit and of a chain | F | the store's write of the dropped change comes 2 s late |

Where a row reads a field of the daemon, the case reads it by its name, as `daemon-inbox-reads.test.ts` does already, so the typecheck reads it.

### The comments that change

| File and case | What its comment says after the work, under the opening "A wait that measures time on purpose" |
|---|---|
| `daemon-machine.test.ts`, "measures at its start each standing worktree that has no size…", the wait named "the store's write after a measure with no size" | a size kept for the measure that gave none would stand in the store within it |
| `editor-measurement.ts`, the memory read a set time after the collection | the set time is the measure's own |
| `korean-pane.test.ts`, "changes the bar while a line is typed…" | a look of the bar after the line's end would have come within it |
| `pane-status-line.test.ts`, the wait between a text and its Enter | the two have to reach the CLI apart, and the CLI gives no sign a case can read |
| `waits-calls.test.ts`, "lets the span pass, and refuses a span that names no reason" | the span is what the case asserts |

### The waits that stand

| Kind | Waits | Files |
|---|---|---|
| Nothing comes within the time | 197 | `chain-command-setup` 1, `chain-command-stages` 1, `chain-gate` 1, `chain-handover` 2, `chain-handover-cut` 2, `chain-handover-pane` 2, `chain-inspection` 1, `chain-pull-request` 3, `chain-route-change` 3, `chain-start` 6, `claude-adapter` 2, `daemon` 5, `daemon-accounts-panes` 1, `daemon-client` 2, `daemon-diffs` 2, `daemon-drafts` 6, `daemon-failing-cases` 2, `daemon-hand-git` 1, `daemon-inbox` 1, `daemon-inbox-reads` 6, `daemon-machine` 5, `daemon-machine-awake-panes` 2, `daemon-machine-queue` 7, `daemon-made-accounts` 1, `daemon-merge-pull-request` 1, `daemon-panes-agent-state` 12, `daemon-panes-alive` 1, `daemon-panes-claude` 5, `daemon-panes-sessions` 1, `daemon-prerequisites` 1, `daemon-publish-draft` 1, `daemon-pull-request` 15, `daemon-pull-request-comments` 2, `daemon-reads-branches` 2, `daemon-reads-record-file` 1, `daemon-record-reads` 2, `daemon-release-close` 1, `daemon-release-milestones` 2, `daemon-release-number` 2, `daemon-release-settle` 1, `daemon-restart` 3, `daemon-resume` 1, `daemon-role-sessions` 4, `daemon-role-sessions-end` 10, `daemon-route-commit-panes` 1, `daemon-word` 3, `daemon-word-panes` 1, `daemon-word-questions` 1, `daemon-work-items` 4, `daemon-work-items-archive` 2, `fake-adapter` 5, `find-bar` 2, `hand-git-view` 3, `heavy-run` 2, `hooks` 1, `keep-awake-hold` 3, `korean-pane` 1, `korean-pane.ts` 2, `pane-links` 1, `pane-menu` 2, `pane-tabs` 2, `pull-request-comments-view` 1, `question-screen` 1, `release-merge` 2, `screenshots-folder` 1, `session-log` 4, `terminal-basics` 8, `turn-bounds-path` 3, `unsaved-edit-kept` 3, `watch-merge` 3, `work-item-form` 1, `worktree-bases` 1 |
| The time is the fact: a limit or an interval passes, a stand-in ends late, a sample is taken at its time, a person's typing has its pace | 24 | `built-app-presses` 1, `chain-gate` 1, `chain-run-bounds` 1, `daemon-machine-awake-panes` 1, `daemon-machine-queue` 1, `daemon-pull-request-comments` 1, `daemon-role-sessions-end` 1, `daemon-route-commit` 1, `daemon-word` 1, `daemon-work-items-archive` 1, `editor-measurement.ts` 1, `editor-typed` 1, `korean-pane.ts` 1, `launch.ts` 1, `memory.ts` 1, `role-session` 2, `screenshots` 1, `screenshots-folder` 1, `session-log` 1, `waits` 1, `waits-calls` 2, `worlds` 1 |
| A real Claude Code session gets ready, with no sign a case can read | 9 | `pane-memory` 4, `pane-session` 4, `pane-status-line` 1 |
| The input source composes a syllable after a person's last key, in a run only a person at a Korean input source can see (`questions.md` row 2) | 2 | `editor-typed` 1, `korean-file-edit.ts` 1 |

A name with no ending is a `.test.ts` file. Rows 8, 10, 11 and 43 of *The waits that change* each leave a wait of the first kind behind, which this table does not count.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 | Given a row of harm `F` / when what it waits for comes later than the old fixed wait / then the case as it stood fails, and the changed case passes | The crafter puts the row's delay in, runs the case as it stood and as changed, and takes the delay out |
| S2 | Given a row of harm `P` / when what it waits for comes later than the old fixed wait / then the state does not hold where the old wait ended, and holds where the changed case goes on | As S1, with an assertion of the state, uncommitted, directly after the old wait: it fails there. For rows 12 and 19 the assertion is that the watch hands on a line appended there, and the old wait is taken out in place of a delay |
| S3 | Given the changed case / when the state never comes / then the wait fails at `STATE_MS` and names the state | Read in the diff: each new wait goes through `until`, a client's own wait or `settled`. The two turns of the event loop wait on nothing outside the process |
| S4 | Given the suite after the work / when each call of `pause` is read against *The criterion* / then none stands for a state a case can read outside *Out*, and each carries the comment, but for the one inside the text of a file that a case of `apps/desktop/test/waits.test.ts` writes and runs, which has its reason alone | The proofer reads `git grep -n 'pause(' -- apps/desktop/test` |

## User flow

The work changes no flow a user follows: it changes cases, helpers and two editions of one document.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/test/session-log-watch.ts` exports two waits. One takes nothing and ends after two turns of `setImmediate`, after which a watch begun before the call is armed. The other takes a log's path and a way to read the watch that reads it, and ends once that watch has read as many bytes as the log holds, or at once where there is no watch or it is no longer open. It goes through `until`, so it fails under `STATE_MS` with the log's path | the cases and the helper of *Scope* 2, and later cases of a session log |

## Rule changes

- change
  file: docs/testing.md
  section: Waits
  from: On 2026-11-28 the chain's and the daemon's files held no fixed wait of the second kind, and each of their fixed waits carries that comment.
  to: What the wait gives time to tells the two apart, and what follows it shows which it is. A wait that gives something time to come, because the case's next act needs it or its next read asserts it, stands for a state, and the case waits on that state. A wait that gives something time to come that must not come holds the time itself, also where the case first releases what it holds and reads after that. So does a wait whose length is the fact: a limit or an interval that passes, or the gap that keeps two messages in their order. Where no message tells of the state, the case reads it elsewhere: `apps/desktop/test/daemon-run.ts#settled` ends once the daemon has taken what the same client sent before, though what a message asked for can still be under way, a field of the daemon is read by its name, and a terminal answers a status query printed after a line once it holds that line. On 2026-12-23, 43 of the suite's 275 fixed waits stood for a state a case could read and were changed, under comments that named an arrival (issue #1479).
- change
  file: docs/testing.ko.md
  section: 기다림
  from: 2026-11-28에 체인과 데몬의 파일에는 뒤의 것을 기다리는 고정 대기가 하나도 없었고, 그 파일들의 고정 대기는 모두 그 주석을 달고 있습니다.
  to: 둘은 그 기다림이 무엇에 시간을 주는지로 가르고, 기다림 다음에 오는 것이 그것을 보여 줍니다. 테스트의 다음 동작에 필요하거나 다음 읽기가 왔다고 단언하는 것에 올 시간을 주는 기다림은 상태를 대신하는 것이므로, 테스트는 그 상태를 기다립니다. 오면 안 되는 것에 올 시간을 주는 기다림은 시간 자체를 재며, 테스트가 붙잡고 있던 것을 먼저 놓아주고 그 뒤에 읽을 때도 같습니다. 길이 자체가 사실인 기다림도 시간을 잽니다. 제한이나 간격이 지나는 것, 두 메시지의 순서를 지키는 간격이 그렇습니다. 상태를 알리는 메시지가 없으면 테스트는 다른 곳에서 상태를 읽습니다. `apps/desktop/test/daemon-run.ts#settled`는 같은 클라이언트가 앞서 보낸 것을 데몬이 받으면 끝나지만, 그 메시지가 시킨 일은 아직 끝나지 않았을 수 있고, 데몬의 필드는 이름으로 읽으며, 터미널은 어떤 줄 뒤에 출력된 상태 질의에 그 줄을 받은 다음 답합니다. 2026-12-23에 이 테스트 모음의 고정 대기 275개 가운데 43개가 테스트가 읽을 수 있는 상태를 대신하고 있어서 바꾸었고, 그 주석은 도착하는 것을 까닭으로 적고 있었습니다(이슈 #1479).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The first of two fixed waits in a row | `apps/desktop/test/daemon-drafts.test.ts`, the case "reads again each repository whose last read that succeeded gave a permission that pushes every interval…" | Nothing is under way there: the case has already read the store of the timed read that is the last. The longer wait after it holds the claim |

No case is removed. One assertion goes: the case of row 39 asserted that its race did not give `"still running"`, and the wait on the state fails in its place.

## What the daemon could do beyond the issue

- The daemon runs each work item's broad gate, and so could run the test files a change touched once more with every fixed wait ended at once, and name the cases whose verdict turned. Such a case leans on the length of a wait. `grounding.md` *Facts* says what this read of the suite gave: it is a measure and no gate, since it names a limit that passes as well and misses each wait of harm `P`. It is outside this work, because the daemon would have to know one repository's helper.
- The daemon could keep each case's failures across runs, which tells a case that fails under load from one that broke. #485 holds that already.

Framed 2026-12-23 by framer, before the build.
