# Phase 5: 1796100366-the-chain-and-its-cases-stand-in-two-huge-files

## What this phase found

### The frame read against the commit the phase began at

The phase began at `ac010e81`. `apps/desktop/test/chain-handover.test.ts` and `apps/desktop/test/role-bundle.test.ts` at `ac010e81` are byte for byte the files at `39d33ea2` (`cmp`, executed), so their groups are the base's groups. H3's rows for this phase hold as stated: `chain-handover.test.ts` holds nine top-level groups and `role-bundle.test.ts` four, under the titles H3 gives. The two files hold 38 and 40 cases, as G13 says, and the listing below counts the same. Every case that reads `apps/desktop/role-bundle/agents/framer.md` reads it under *the role bundle*. The one other line that names that file is in `role-bundle-app.test.ts`, the pair `["agents/framer.md", "opus"]` in the case on the built bundle, which reads the built bundle's file and not the tree's text. All of those cases stay in `role-bundle.test.ts` (H3).

### The further files, under row 22

*Alternatives considered* row 22 leaves to the build whether either file is cut once more than H3 states. The build cut both. Each new file takes H3's pattern for a further cut. The fold writes each into H3's table:

| File under `apps/desktop/test/` | Groups | Cut from |
|---|---|---|
| `chain-handover-pane.test.ts` | *a pane that works holds the next stage (#55, Scope item 6, scenario 5)* | `chain-handover.test.ts` |
| `role-bundle-review.test.ts` | of *the role bundle*: its eight cases on what the bundle tells the proofer and the inspector, which open *has the inspector queue and draw no stamp*, *names no command and no script in the inspector's definition…*, *describes the check's body arm and the pull request's body…*, *shapes a run's section as Owlery takes one…*, *tells the inspector what the Owl Chain does…*, *tells the inspector and the proofer that the issue's record…*, *tells the proofer and the inspector where their commands write…* and *tells the inspector how a run that follows a lapsed inspection judges…* | `role-bundle.test.ts` |

With these two files, H3's row for `chain-handover.test.ts` reads every group of the file at the base but the two above, and the row for `role-bundle.test.ts` reads *the role bundle*, without the eight cases above.

The grounds, each judged against `frame/design.md` S5, H3 and *Alternatives considered* row 22:

- **`role-bundle.test.ts` built as H3 states stands at 894 lines.** That is past 800, which S5 lets stand only when the phase record names it with one subject (`split4.py` with that assignment, executed). The eight cases on the proofer and the inspector are one subject and form one block of the group, from line 734 to 843 of the base, with one case at 873. With them out, the file stands at 767 lines.
- **`chain-handover.test.ts` built as H3 states stands at 799 lines** (executed, the same way). That is under 800, so S5 does not ask for a cut. The build cut the pane's group anyway, by the spawn's "files aim at about 500", and the group is a subject of its own (#55 *Scope* item 6). With it out, the three files stand at 582, 379 and 471 lines. The cost is one more `pty` file, which builds its own world under `docs/testing.md` *One world per file*. If the fold prefers H3 as stated, `chain-handover-pane.test.ts`'s group goes back to `chain-handover.test.ts` with no other change, at 799 lines.

*The role bundle* is divided between `role-bundle.test.ts` and `role-bundle-review.test.ts`. Each file repeats the group's opening line and its closing line, and the group-level `read` (*Scope* item 4). The group has no comment of its own and no options.

### The layer each file names

The layers are judged against `docs/testing.md` *The layers* and *Scope* item 5:

- `role-bundle.test.ts` changes from `// layer: app` to `// layer: process`. Its case *holds one hook and no other…* runs the hook's command through `spawnSync("/bin/sh", …)`, which the `logic` guard refuses, and none of its cases builds or starts the app. Its 27 cases passed under the `process` guard (the run below).
- `role-bundle-review.test.ts` names `// layer: logic`. Its cases read the bundle's files with `readFileSync` and call `sectionOf`, and start no process.
- `role-bundle-app.test.ts` names `// layer: app`. Its first case builds the app into a folder of its own (`buildInto`). Two cases start the built daemon `dist/daemon.js`, and two start the built app (`BuiltApp.start`).
- `chain-handover.test.ts`, `chain-handover-pane.test.ts` and `chain-handover-cut.test.ts` name `// layer: pty`. Each case starts a `Daemon` through `standing` of `test/chain-run.ts`, which the `process` layer does not allow.

### The choices left to the build

- **Row 15, the imports of the modules.** In the files that read the chain, the import of `../src/daemon/chain` gives way to imports of the modules by their own paths. Those files are `chain-handover.test.ts`, its two cut files and `role-bundle.test.ts`. `PARKED_SAYS`, `paneWorksSays` and `reviewedSays` come from `chain/says.ts`, and `RouteAnswer` from `chain/routing.ts`, as `import type`. `leftStepsOf` comes from `chain/answers.ts`, `routeJudgmentOf` and `rulingsOf` from `chain/judgments.ts`, and `TAKES_NO_UNMERGED_WORK` from `chain/prompts.ts`. Each module is the one that defines the name: a `grep` for its definition over `src/daemon/chain/*.ts` named one file for each.
- **Row 20, how the lines moved.** Phase 4's scripts did the move, copied to this phase's scratch directory, `phase-5/` under the work item's name. Two changes were made to them. `analyze4.cjs` now also tracks the name of a default import, `import WebSocket from "ws";` of `role-bundle.test.ts`. `split4.py` keeps a default import line where a file reads its name. Where a file takes the statements of a divided group, it keeps `describe` among the names it imports, since the group's opening line calls it and no statement inside the group reads it. `repoint.py` then re-points the chain's import line as row 15 says. The assignments are `assign-handover.json` and `assign-role-bundle.json`.
- **Row 21, what several files read.** Each file repeats the head lines its groups read, with their comments, and no helper file was written. `chain-handover-pane.test.ts` repeats `cleanups` with its `afterEach`, `otherWork`, `ISSUE`, `SECOND`, `issueGh`, `Frame`, `directoryOf`, `frames`, `Hands`, `handed`, `kinds` and `handing`. `chain-handover-cut.test.ts` repeats the same lines, with `buildsAndFixes` and `findsPart`. `cutBuild`, `groupRuns`, `crash` and `entriesOf` are read by the cut group alone, so they move to `chain-handover-cut.test.ts` and leave `chain-handover.test.ts`. `role-bundle-review.test.ts` repeats `APP_DIR` and `BUNDLE`, and `role-bundle-app.test.ts` repeats `APP_DIR`, `BUNDLE` and `filesOf`.
- **Row 23, the opening comments.** Each new file opens with a comment that names what it holds and how its cases reach what they test. The opening comments of `chain-handover.test.ts` and `role-bundle.test.ts` keep the base's text, with these changes. `chain-handover.test.ts`'s comment drops the clause on the cut build's stand-in, and names the two files that hold the rest. `role-bundle.test.ts`'s comment says what its cases run, and names the two files that hold the rest.

### Lines that name the old file for a moved case

These lines are read, and none is a line this phase may change:

- `apps/desktop/test/chain-start-stopped.test.ts` line 439, a comment inside a case, says that `chain-handover.test.ts` holds the case of a chain stored running that the next daemon starts again. That case now stands in `chain-handover-cut.test.ts`. The line is a line of a case's body, which S3 and *Scope* *Out* (no case's body) keep byte for byte, so it stands.
- `docs/testing.md` line 132, in *`check` on GitHub*, and the same line of `docs/testing.ko.md` say "The bundle case of `role-bundle.test.ts` made two builds…". That case now stands in `role-bundle-app.test.ts`, with its bound of 30 s. The sentence reports issue #376's run of release 0.2.2, when the case stood in `role-bundle.test.ts`. The policy root is not this work item's to write (`frame/design.md` *Rule changes*).
- The `check:` lines of `docs/` that name `chain-handover.test.ts` or `role-bundle.test.ts` (G11) each still name a file that stands. Re-pointing them is not this work item's, by *Alternatives considered* row 16.

### The proof of the move

The phase adds no behaviour: every case moved with its name, options and body unchanged. So, by the row *Names or places only* of the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, no case was written and no `agentic mutate` ran. Each old path keeps its name (H3), and the census of that row is the comparisons below (executed). The comparisons of S3 ran over the files `ede76dc1` commits. The listing of S2, like the runs further below, ran over the working tree just before that commit, whose six test files the commit took unchanged; `git status --short` printed nothing after it.

- **S3 for `chain-handover.test.ts`.** `compare_s3_4.py`, run over the base file and the three files cut from it, looks for each of the base's 31 top-level statements that are no import, with its comment, as one block of lines. It printed `statements 31, placed 31, departures 0`, and exit 0. Shown red on copies of the three files: with `{ timeout: 40_000 }` changed to `{ timeout: 30_000 }` in one case of `chain-handover-cut.test.ts`, it printed the cut group's statement as `found 0 times`, the group's lines as `OTHER`, and `statements 31, placed 30, departures 219`, and exit 1.
- **S3 for `role-bundle.test.ts`.** The same script, run over the base file and the three files cut from it, looks for the base's seven top-level statements that are no import and no divided group, and for the 36 statements inside *the role bundle*, each as one block. It allows each repeated opening line of the group, with its closing line. It printed `statements 43, placed 43, departures 0`, the lines `GROUP opening at 48 closing at 767 in role-bundle.test.ts` and `GROUP opening at 15 closing at 143 in role-bundle-review.test.ts`, and exit 0. Shown red on copies: with the group's title changed to `"the role bundles"` in `role-bundle-review.test.ts`, it printed that opening line and its closing line as `OTHER`, `departures 2`, and exit 1.
- **S2 for the whole suite.** The listing of `frame/questions.md` Q1, run in `apps/desktop`, gives 3,455 names in 117 test files. Sorted with `LC_ALL=C sort`, they are the 3,455 names of phase 1's listing of the base: `cmp` printed nothing, and both lists hash to `3e856ced4242024511e32c8a243f983da4243958c7c09f3edb9fdb25a04a0d6b` (`shasum -a 256`). The six files of this phase list 20 names in `chain-handover.test.ts`, 8 in `chain-handover-pane.test.ts`, 10 in `chain-handover-cut.test.ts`, 27 in `role-bundle.test.ts`, 8 in `role-bundle-review.test.ts` and 5 in `role-bundle-app.test.ts`.
- **S5, and the sizes of #532 *Done when*.** `wc -l` gives `chain.ts` 75 lines. The files of H2 stand at 108 (`pull-request.ts`), 157 (`record-names.ts`), 168 (`store.ts`), 223 (`says.ts`), 286 (`standing.ts`), 306 (`answers.ts`), 324 (`step.ts`), 382 (`routing.ts`), 406 (`prompts.ts`) and 447 (`judgments.ts`). The files of H3 stand at 143 (`role-bundle-review.test.ts`), 173 (`chain-store.test.ts`), 248 (`chain-answers.test.ts`), 252 (`chain-route-change.test.ts`), 297 (`role-bundle-app.test.ts`), 316 (`chain-frame.test.ts`), 356 (`chain-prompts.test.ts`), 379 (`chain-handover-pane.test.ts` and `chain-orchestrator.test.ts`), 381 (`chain-routing.test.ts`), 422 (`chain.test.ts`), 471 (`chain-handover-cut.test.ts`), 509 (`chain-build.test.ts`), 535 (`chain-start-stopped.test.ts`), 582 (`chain-handover.test.ts`), 735 (`chain-start.test.ts`) and 767 (`role-bundle.test.ts`). None stands past 800.
- **S1, the paths.** `git diff --stat 39d33ea2..HEAD` names `chain.ts`, the ten files of `chain/`, the seventeen test files above and this work item's records, and no other path. `chain-handover-pane.test.ts` and `role-bundle-review.test.ts` are not in H3's table yet (the further files above).

The runs of the phase's *Verified by* cell (executed):

- `pnpm run typecheck` in `apps/desktop`: exit 0.
- `node apps/desktop/scripts/tests-reading.mjs` over the six test files listed those six files and no other.
- `node scripts/test-in-electron.mjs` in `apps/desktop` on `chain-handover.test.ts`, its two cut files, `role-bundle.test.ts`, `role-bundle-review.test.ts` and `test/layers.test.ts`, in one command: `Test Files 6 passed (6)`, `Tests 79 passed (79)`, exit 0. `test/layers.test.ts` is the test file that reads the folder's layer lines through `scripts/layers.mjs`. The reporter put `chain-handover.test.ts` at 36.6 s, `chain-handover-cut.test.ts` at 18.1 s and `chain-handover-pane.test.ts` at 12.6 s, each of the `pty` layer's 60 s, `role-bundle.test.ts` at 0.1 s of the `process` layer's 60 s, and `role-bundle-review.test.ts` at 8 ms of the `logic` layer's 5 s.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-app.test.ts` in `apps/desktop`: `Test Files 1 passed (1)`, `Tests 5 passed (5)`, exit 0, at 4.2 s of the `app` layer's 100 s.

The phase changes no source file, so it owes no batch of the built-app files, and none ran (`docs/testing.md` *The runs of a work item*).
