# Inspection: 1798580922-the-daemon-cases-hold-under-load

This inspection covers the work's first pull request, phases 1 and 2, for #1009. `<scratch>` is the inspector's folder outside the repository, and each run below stood in a clone there, of the audited commit where no other is named. The runs of test files took one turn of the launcher together, but for those of `reader-rows.test.ts`, whose layer `logic` takes none.

The second pull request, phases 3 and 4, for #1670 and #1644, was inspected as a first run is. Its rows open with "Second part". They stood in a clone of `f47945397`, in one turn of the launcher: a script wrote one break at a time, ran the named cases with vitest in `apps/desktop`, and put the file back. "At the base" is `f52412a1f`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The listing leaves out no module a test file loads: against vitest's own graph it lacks `pty-guard.ts` alone, which a setup file reaches | `trail/phases/phase-1.md` *The comparison of S1*, `trail/rounds/round-2.md` *Probes* | `node test_tmp_graph.mjs` in `apps/desktop`: for each test file, vitest's `getTestDependencies` against `importClosure` | holds: 963 test files, 184,038 pairs by vitest and 183,610 by the listing. The 428 between them are all `apps/desktop/test/pty-guard.ts`, and the listing names nothing vitest does not |
| A change of the maps lists 26 test files, no built-app file among them | `trail/phases/phase-2.md` *F15 and the saving* | `node apps/desktop/scripts/tests-reading.mjs scripts/suite-reads.mjs` | holds: 26 files, and 26 again at `f0b89e0bc` on 2026-12-30, the day `changelog.md:6` gives for them. With the import of the maps back in `own-repository.ts` it printed 963 |
| A start takes under a quarter of the processor time it took | `trail/phases/phase-1.md` *The two starts of S2* | One start at the base for `adapter.ts` and one at the audited commit for the maps, each under `time -p` | holds: 44.5 s of processor time at the base and 9.5 s now, at a 1-minute load above 20 |
| What a path loses, it reached by an import of types alone | `trail/phases/phase-1.md` *The comparison of S1* | The listing of `apps/desktop/src/daemon/adapters/adapter.ts` at the base and at the audited commit | holds: 113 files before and 3 now, and none now that was not there before. The graph's comparison above finds no import a run loads among the lost |
| A removed path is reached from what still names it | `trail/rounds/round-2.md` *Confirmations* | The listing for `scripts/version-alone.mjs` with that file gone, at both commits, and for `checks-wait.test.ts` with that file gone | holds: 3 files at the base, all readers of whole folders, and 9 now, `version-alone.test.ts` among them. The removed test file prints the 26 files of a change of the maps |
| The cases of `import-closure.test.ts` are red against the reading before the phase | `trail/phases/phase-1.md` *Runs* | `agentic red --from c16cef0a0` over `apps/desktop/scripts/import-closure.mjs`, with `test/import-closure.test.ts` | holds: the case of an import of types alone and the case of a regular expression with a quote in it fail there, and all pass now |
| The case of S3 is red with the import of the maps back | `trail/phases/phase-2.md` *Runs* | `agentic mutate apps/desktop/test/own-repository.ts`, with `-t "S3 of #2061"` | holds: red, with 100 built-app files listed |
| A row of the maps that goes fails `reader-rows.test.ts` | `trail/phases/phase-2.md` *Runs* | `agentic mutate scripts/suite-reads.mjs`: the row of a literal call, of a call through `runsTheCheck`, and of a module that computes its place | holds: 3 red |
| The listing names a project's files for its setup file, and ends the process it starts | `trail/phases/phase-1.md` *Runs* | `agentic mutate apps/desktop/scripts/tests-reading.mjs`: the files of a project left out, and `stop()` left out | holds: 2 red |
| Round 2's finding 1 is fixed: a listing that fails prints its reason alone, on one line, first | `trail/rounds/round-2.md` finding 1, `answer:` | The command with a computed `import()` in `remove-folder.ts`, with a module that does not parse, and with neither, each beside a path that names nothing, now and with the script of `c86896d7e` | holds: one line that names the module, exit code 1. The script of `c86896d7e` prints 18 lines, the path's own line first. A listing that succeeds says the path's line and exits with 0 |
| Its new case is red against the code before the fix, and against each of its breaks | `trail/rounds/round-2.md` finding 1, `answer:` | `agentic red --from c86896d7e` and `agentic mutate`, with `-t "prints alone, on one line"`: the error left to Node, the message on its several lines, the path's line first. The fourth break, esbuild's error alone left to Node, by the case's body in a script | holds: red at `c86896d7e`, 3 red, and the fourth fails. This is the first judged clause of a small change |
| The fix alters no format another program reads | `trail/rounds/round-2.md` finding 1, the second judged clause of a small change | Read `apps/desktop/src/daemon/build-stages.ts` and `scripts/gate-course.mjs` | holds: the daemon quotes the first line as text and reads the exit code, which stays 1. The gate calls `testsReading` and reads no output of the command |
| Second part. The daemon's sentence on a child left running, worded otherwise, fails both cases that now share `left-child.ts#aboveRunBlock` | `trail/phases/phase-4.md` *4e*, commit `06936b483` | `gate-leftovers.ts` with "left" worded "kept", over `chain-gate.test.ts` and `chain-command-stages.test.ts` with `-t "a child the command.s program left running names"` | holds: both red, and each failure opens with the whole sentence and why the process was not ended. With no paragraph handed to the record by `daemon-gate.ts` the daemon's case alone is red, and by `chain-command-stages.ts` the pane's alone, so neither stands for the other. Unbroken, both pass |
| Second part. The two waits that now use `untilWorktreesHold` still fail where the ready worktree is never removed | commit `5526449ed`, whose waits came after the breaks of `trail/phases/phase-4.md` *4b* | `ready-worktree.ts#attempt` asking git for no removal, over the two cases of `daemon-ready-worktree.test.ts` | holds: both red after 30 s, the last list of git named, the ready worktree in it |
| Second part. A list that met the going of a lock is read again, and any other failure is thrown | commit `5526449ed`, `changelog.md:30` | `repositories.ts` failing the first list of each repository's poll with git's words on `locked`, over the three files now and as they stood at the base; then `worktrees-listed.ts` with that sentence gone, with every failure passed over, and with git's last words not kept, over its own test file | holds: 45 pass now, and 7 of the 45 fail in the files of the base, one for each poll. The three breaks of the helper are red |
| Second part. The case #1670 names holds where one reading comes to nothing | `apps/desktop/test/ready-setup-run-pty.test.ts:116` | `heavy-runs.ts` with its first reading dropped, now and at the base, and with no reading kept, over the case "past its bound" | holds: passes now, fails at the base with no number for the memory, as the issue saw it, and fails where the daemon keeps no reading |
| Second part. The cases of the readings and of the words are red against the code before the phase | `trail/phases/phase-3.md` *Runs* | `heavy-runs.ts` and `machine.ts` of the base, over `heavy-run-memory.test.ts` and `view-machine.test.ts`; then the readings stopped at the first that finds the process, and a reading after `stop` | holds: 3 and 1 red, and the two breaks red. The base says "0 GB" for 0.25 and 1.6 MB |
| Second part. A two-second command that fills 300 MB is kept with its memory, where it was kept with next to none | `changelog.md:9`, `trail/phases/phase-3.md` | `watchMemory` of both commits over the same commands of the machine's shell | holds: 404 and 486 MB now, "less than 1 MB" twice at the base. `sleep 12` took 9 readings, and a command that ended at once says "not read" |
| Second part. The case #1644 names waits for the lists, and still fails where they are wrong or never come | `trail/phases/phase-4.md` *4a* | `daemon-accounts.ts` sending the lists 2 s late, now and with the test file of the base; never sending them; and naming the account by its folder | holds: passes late now, red late at the base with no account read, and red for both breaks now |
| Second part. The case of a decision's lists fails where they are not sent and where they are sent twice | `trail/phases/phase-4.md` *4c* | `daemon-record.ts#decided` without the send, and with two | holds: both red |
| Second part. The error of a removal names what was written | `trail/phases/phase-4.md` *4d* | `remove-folder.ts` comparing a path by its name alone, and passing over `ENOTEMPTY` | holds: both red |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: the case's time in a loaded whole run is measured, the load read before and after, and the case passes in it with its limit | `gaps.md` *Not verified* row 2, against the times the gate kept for its run at `f2d1bed89` and `uptime` around it | holds: the row's figures are the kept ones, the 0 ms of the case #1009 names among them. 1-minute load 36.08 at the gate's start, 12.05 when its test files started and 9.36 at the end, on 10 cores, with other test files beside it. The case passed under its limit of 60 s, and so did the whole file: 37.7 s, its longest case 9.6 s. In the seven whole runs kept before it the file took 98 to 130 s and its longest case 35 to 45 s |
| *Done when* 2: the case is red against the defect it guards, as before | `apps/desktop/test/tests-reading.test.ts:152`, with `agentic mutate` over `apps/desktop/scripts/tests-reading.mjs`, the readers of `WALK_READERS` left out | holds: red, since `index.html` then names no `file-sizes.test.ts` |
| *What to do*: find what the case spends its time on, and make it cost less or give it a measured limit | `apps/desktop/scripts/import-closure.mjs`, `apps/desktop/scripts/tests-reading.mjs` | holds: vitest's transform of each module for each project is gone, and no limit was raised |
| #1670, *Done when*: the run stores a peak in every run whose memory a reading was due for | `apps/desktop/src/daemon/heavy-runs.ts:123` | holds: up to six more readings in the first seconds, so a run of 3 s is read again after a reading that came to nothing. A command that ends before any reading keeps none, and `changelog.md` says so |
| #1670, *Done when*: the case no longer fails on a loaded runner | The case with its first reading dropped, and `trail/gate.md` at `f47945397` | holds: the cause the issue names passes now and fails at the base, and the case passed in the whole suite at a 1-minute load of 11.63 to 16.34 on 10 cores. |
| #1644, *Done when*: what the case waits on is named from a run | `trail/phases/phase-4.md` *4a*, run again above | holds: the lists the daemon sends after its answer `done` (`daemon-accounts.ts:269`) |
| #1644, *Done when*: the case no longer fails under the suite's own load | `apps/desktop/test/daemon-accounts.test.ts:376`, `trail/gate.md` at `f47945397` | holds: passes with the lists 2 s late, and passed in the whole suite. No limit was raised |
| The words and numbers the Machine dialog shows for this | `apps/desktop/src/shared/machine.ts:160`, `docs/design.md` *The Machine dialog*, `changelog.md` | holds: "less than 1 MB", whole MB under 1 GB as the dialog's own "MB an agent", and "1 GB" from there, with "not read" for no reading. The policy document names no unit, so it stays true |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` R3, the statements of what a removal's error names | `apps/desktop/test/built-app.ts:770` is one more, broken over two lines so the search missed it: the stop "fails where a file came into the folder during the removal, naming each path that did not stand before it". At HEAD the error also names a path that stood before and was written meanwhile. The work changed no line of that comment |

```aicd
target: 780e754e36a9b0d829bab9d7a37c0bc8fd8eece1 against 2be3e510097694919998ef542ad2549b9350a649
confirms: round-2#1
Verdict: withheld reason: `changelog.md:6`, which the orchestrator wrote, says that a change of `scripts/suite-reads.mjs` lists 26 test files "and not all 958", and the suite at the audited commit holds 963 test files (`git ls-files 'apps/desktop/test/*.test.ts'`, and the same count from vitest's projects); 958 was the count at `b29236626`, before the merges of the base, so the release note needs the right count, or none, and nothing else of the change is withheld on
```

```aicd
target: f0b89e0bcb1a8e42aac412d3ee82e432c046aa43 against 2be3e510097694919998ef542ad2549b9350a649
confirms: round-2#1
Verdict: cleared
```

```aicd
target: dfbeea079a3984c11ade24315b13930c6cf90425 against f52412a1f360c054ae1be3999e73fb68881b2073
Verdict: cleared
```
