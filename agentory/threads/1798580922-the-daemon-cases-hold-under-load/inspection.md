# Inspection: 1798580922-the-daemon-cases-hold-under-load

This inspection covers the work's first pull request, phases 1 and 2, for #1009. `<scratch>` is the inspector's folder outside the repository, and each run below stood in a clone there, of the audited commit where no other is named. The runs of test files took one turn of the launcher together, but for those of `reader-rows.test.ts`, whose layer `logic` takes none.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The listing leaves out no module a test file loads: against vitest's own graph it lacks `pty-guard.ts` alone, which a setup file reaches | `trail/phases/phase-1.md` *The comparison of S1*, `trail/rounds/round-2.md` *Probes* | `node test_tmp_graph.mjs` in `apps/desktop`: for each test file, vitest's `getTestDependencies` against `importClosure` | holds: 963 test files, 184,038 pairs by vitest and 183,610 by the listing. The 428 between them are all `apps/desktop/test/pty-guard.ts`, and the listing names nothing vitest does not |
| A change of the maps lists 26 test files, no built-app file among them | `trail/phases/phase-2.md` *F15 and the saving* | `node apps/desktop/scripts/tests-reading.mjs scripts/suite-reads.mjs` | holds: 26 files. With the import of the maps back in `own-repository.ts` it prints 963 |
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

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: the case's time in a loaded whole run is measured, the load read before and after, and the case passes in it with its limit | `gaps.md` *Not verified* row 2, against the times the gate kept for its run at `f2d1bed89` and `uptime` around it | holds: 1-minute load 36.08 at the gate's start, 12.05 when its test files started and 9.36 at the end, on 10 cores, with other test files beside it. The case passed under its limit of 60 s, and so did the whole file: 37.7 s, its longest case 9.6 s. In the seven whole runs kept before it the file took 98 to 130 s and its longest case 35 to 45 s |
| *Done when* 2: the case is red against the defect it guards, as before | `apps/desktop/test/tests-reading.test.ts:152`, with `agentic mutate` over `apps/desktop/scripts/tests-reading.mjs`, the readers of `WALK_READERS` left out | holds: red, since `index.html` then names no `file-sizes.test.ts` |
| *What to do*: find what the case spends its time on, and make it cost less or give it a measured limit | `apps/desktop/scripts/import-closure.mjs`, `apps/desktop/scripts/tests-reading.mjs` | holds: vitest's transform of each module for each project is gone, and no limit was raised |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md` *Not verified* row 2: the case `#1009` names took 1.6 s | The kept times give that case, "names the case of the bound on a file's size", 0 ms, since it reads the listing an earlier case of the file started, which took 5.2 s. The 1.6 s are those of another case whose name also ends with S7 of #532, "loads no test module while it lists". Run alone, the case took 1.7 s |
| `changelog.md:5`: "The files that an import of types alone reaches are listed no more, since no test loads them" | The command lists test files, and a module such as `adapter.ts` was never on its list. What goes is a test file that reached the changed path by an import of types alone |

```aicd
target: 780e754e36a9b0d829bab9d7a37c0bc8fd8eece1 against 2be3e510097694919998ef542ad2549b9350a649
confirms: round-2#1
Verdict: withheld reason: `changelog.md:6`, which the orchestrator wrote, says that a change of `scripts/suite-reads.mjs` lists 26 test files "and not all 958", and the suite at the audited commit holds 963 test files (`git ls-files 'apps/desktop/test/*.test.ts'`, and the same count from vitest's projects); 958 was the count at `b29236626`, before the merges of the base, so the release note needs the right count, or none, and nothing else of the change is withheld on
```
