# Implementation Plan: fixed waits whose fact is an arrival

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| What decides whether a wait changes: what it gives time to, which what follows it in its case shows (*The criterion* of `frame/design.md`) | A wait read by its comment alone is judged by words, and the comments of the 43 name an arrival as openly as a good one names an absence | chosen: it can be read at the wait itself, and the run with every wait ended at once agreed with it but for one wait, row 43, which the reading had missed (`frame/grounding.md` *Facts*) |
| The case is given an order with what it needs: it waits on the state, or holds the stand-in until it has read what comes first | Each longer wait moves the point at which a loaded machine passes it, and costs every run that time | chosen: what produces the failure is the case's own span standing in for an order, so the change is made there (`frame/grounding.md` *Facts*, the first row) |
| A state no message tells is read from the daemon's own field, by its name | A field that is renamed breaks the case. The typecheck names the place, and no case can pass on a field that is gone | chosen: `daemon-inbox-reads.test.ts` does so for #291. A message added to the daemon for a case's sake would ship to every person |
| The armed watch of a session log is two turns of the event loop, in a module of its own with the read to the log's end | An append before the watch is armed is reported to nobody, so the case waits out its bound. One turn is too few | chosen: the watch gives no sign of being armed, and the probe failed with no turn and with one, and passed with two. A log's watch is a subject of its own that three files share, and neither `waits.ts` nor `daemon-run.ts` answers for it |
| The waits on a real Claude Code session stand (`frame/questions.md` row 1) | One of them comes short, and the person who started the run starts it again | chosen: no run of the suite takes them, no agent can see them fail, and the CLI's screen promises no text a case could wait on |
| No check is added against a new wait of the wrong kind | A new one comes in, and a round misses it | chosen: `pause` asks for a reason already, and whether that reason is an arrival is meaning. The one fact a script can read is a case's verdict with its waits ended at once. That costs a second run of every file that holds such a wait, finds none of the 13 waits of harm `P`, and names cases that are right. The rule in `docs/testing.md` gives a round the question to ask. The measure can be taken by hand again, as `frame/grounding.md` says |
| One pull request, in two phases | The work meets each work item that touches a test file while it waits | chosen: no branch in flight changes one of the 26 files. Where the run has to cut it, phase 1 merges first with nothing of phase 2, and phase 2 becomes the second pull request |
| How each delay of S1 and S2 is put in | A delay in the wrong place shows a failure for another reason | left to the build: no delay is committed, and no other person, program or later phase reads how it was made. What each showed is written in the phase record |
| The names in `session-log-watch.ts`, and whether a state is waited on by `until` or by the client's own wait | None: the typecheck reads the names, and both waits take `STATE_MS` and name the state | left to the build: no other person or program calls them, and phase 2 both writes and uses the module |
| A row of *The waits that change* whose state turns out not to be readable as the row says | The build finds that the state holds too early, or that the changed case passes with the delay and without the state | left to the build: the crafter takes another state that shows the same thing in the row, and never a longer wait. The proofer stands on what was taken and reads it in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 and 3 for the files that test no pane's own behaviour, no session log and no window: rows 1 to 11, 31 to 36 and 39 to 42 of *The waits that change*, and the comments of `daemon-machine.test.ts` and `waits-calls.test.ts` | Each changed file, one at a time, by `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. S1 or S2 for each row, with what it showed in the phase record as one line a row | `ceaa89d53` |
| 2 | nothing of phase 1 but the count in *Rule changes*, which holds once both are built | *Scope* items 1, 2 and 3 for the panes, the session log and the built app: rows 12 to 30, 37, 38 and 43, H1, and the three other comments. *Scope* item 4 | As phase 1, and the files that call the replay of `interrupted-turn.ts`: `chain-pane`, `daemon-machine-awake-panes`, `daemon-panes-claude`, `daemon-panes-agent-state` and `daemon-word-panes`. `find-bar.test.ts` runs on the built app. `node scripts/documents-check.mjs` for the two documents | `52637ad61` |

Phase 1 changes 21 waits and phase 2 changes 22. The three files of the real Claude Code session, one of which phase 2 gives a comment, are started by nobody in this work.

## Overlap with the release

Read on 2026-12-23 with `git diff --name-only origin/release/next...origin/<branch>`. No branch changes one of the 26 test files, nor a file whose comment changes. The work ships in release 0.19.0, so it merges after the tag of 0.18.0.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #139 (0.18.0) | nothing. It changes `github-stand-in.ts`, which `daemon-drafts.test.ts` imports | #139 | It is in the release before |
| #581 (0.18.0) | `docs/testing.md` and its Korean edition: #581 in the sections on the launcher and the gate, this work in *Waits* | #581 | It is in the release before. Different paragraphs change |
| #350 (0.19.0) | nothing | either | Its test files are the workflow's, the inspector module's and the screenshots' |
| #141 (0.19.0) | nothing | either | Its test files are the ledger's, the inspection sheet's, the session's resume and the screenshots' |
| #1209 (0.19.0) | `docs/testing.md` and its Korean edition: #1209 adds a paragraph after the one on the times of cases, this work changes the first of *Waits* | either | The later one takes the base and keeps both. `screenshots.test.ts` is #1209's alone |

## Operational impact

None: the work changes test files and `docs/testing.md` with its Korean edition, and nothing of the app that ships.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | Which prefix the pull request's title takes: `test:`. | The change touches test files, the rule of the testing document and the work item's records, and no file the app ships. | `docs/roadmap.md` *Releases and the tracker*; AgenticSeal's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-23 | What did the reading of the frame against the issue propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | The frame as the framer handed it back, in the commit that holds this row. Each of the 275 waits is judged, the 43 that stand for an arrival change, and the comments of the ones that stand are read | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-23 | Do the nine waits on a real Claude Code session stand? Yes, the default of question 1 | The owner asked on 2026-12-23 that the run go to its end with no stop, and these files start only at a person's command | `frame/questions.md` row 1 |
| 2026-12-23 | Which facts of phase 1's build does the frame take in? The delays that show the old cases of rows 2 to 4 fail, the harm of row 7, which is `F`, and the assertion that went with the race of row 39 | Phase 1's crafter ran each row's old and changed case under one delay, `trail/phases/phase-1.md` | *The waits that change* and `## Removes` of `frame/design.md` |
| 2026-12-23 | Which facts of phase 2's build does the frame take in? Rows 20 and 21 are harm `P`, since a late read takes several batches at once and in order, and row 26 is `F` under its delay of 1 s. Row 24 waits for what the daemon holds, and the delay of rows 37 and 38 starts at the third match. The panes of rows 26 to 30 end at a line the case sends, where they ended by themselves after 0.6 to 1.5 s | Phase 2's crafter ran each row's old and changed case under one delay, `trail/phases/phase-2.md` | *The waits that change* of `frame/design.md` |
| 2026-12-23 | What does round 1 change in the frame? The criterion asks what a wait gives time to, since a limit that passes and an absence read after a release stand before an act too. `settled` ends once a message is taken and not once it is done. The stand-in for git of row 6 reads before it holds. Two waits for a composed syllable are named out, with a row a person can answer | Round 1, findings 1 to 4 | *The criterion*, *The waits that change*, *The waits that stand* and *Rule changes* of `frame/design.md`, `frame/questions.md` row 2 |
