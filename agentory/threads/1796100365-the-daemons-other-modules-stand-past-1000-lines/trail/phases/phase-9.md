# Phase 9: 1796100365-the-daemons-other-modules-stand-past-1000-lines

## What this phase found

**The frame holds against the tree.** At `4d14be24`, `apps/desktop/test/role-session.test.ts` stood at 1,184 lines, as `frame/design.md` *Grounding* gives it at `39d33ea2`. The merge of the release branch in `4d14be24` did not change it: `git diff --stat 39d33ea2 4d14be24 -- apps/desktop/test/role-session.test.ts` prints nothing. Of `apps/desktop/package.json`, that merge changed the version line alone, and each script whose name opens with `role:` still names `test/role-session.test.ts`. The file calls neither `ownFile` nor `ownScript`, so no list of `scripts/suite-reads.mjs` names it. The phase changes no path under `apps/desktop/src` and no path the `test:app` entry of `Check inputs` in `agentory/config.json` selects, so the runs it owes are the *Verified by* cell's C2, C4 and the run that collects the file.

**The phase's build is two commits.** `bf14fd40` cuts the file. `0e4e372c` corrects one line of the helper module's head comment, which named "the pairs" where the module holds one pair, `PROOFER`; the read of the range found it. The comparison, the listings and the runs below stand at `0e4e372c`, apart from the run of `test/layers.test.ts`, which stands at `bf14fd40`.

**The `role:` scripts: the cases stay at the path, and no script changes.** The spawn prompt offered two ways: keep at `test/role-session.test.ts` the cases each script selects, or point each script at the file that holds them after the cut. The phase took the first. `frame/plan.md` *Alternatives considered* chose that the file keeps its cases and the conditions that select them, and rejected the split by run, since no run of the suite shows a script that names the wrong file. `frame/design.md` S7 asks that `package.json` stays unchanged. `git diff 4d14be24 0e4e372c -- apps/desktop/package.json` prints nothing.

**What stays in the test file, from *Scope* item 8 and S7.** `role-session.test.ts` keeps its layer line, its head comment, the conditions that select each case, and the group with its six cases. The conditions are `RUN`, `FRAMER_RUN`, `CRAFTER_RUN`, `CUT_RUN`, `PROOFER_RUN`, `REFUSED` and `REFUSAL`, each with its doc comment and in its base order. `REFUSED` reads `PROOFER`, which the helper module exports. The group also keeps its `afterAll` and its three inner helpers `clientOf`, `bytes` and `launched`. Those three read the group's `made`, `daemon` and `socket`, so a move to the helper module would change their bodies, which *Scope* forbids. A paragraph of two lines was added at the end of the head comment, naming `role-session-cases.ts` as the place of what the cases read beside the conditions.

**What moves, from the plan's row on helpers several files share and from *Scope* item 8.** `apps/desktop/test/role-session-cases.ts` holds the rest of the base file's top level, in its base order:

- the runs' timeouts and fixtures: `FRAMER_RUN_MS`, `BUILD_RUN`, `BUILT_BRANCH`, `CRAFTER_RUN_MS`, `CUT_AFTER_MS`, `CUT_SAMPLES_MS`, `CUT_WAIT_MS`, `REVIEWED_BRANCH`, `SUMMED`, `PROOFER_RUN_MS` and `FILE_TOOLS`;
- the pair `PROOFER`, and the framer's work item: `FRAMED_BRANCH`, `FRAMED_DIRECTORY`, `DESIGN`, `SOURCE` and `frameIn`;
- what the sessions are given and must leave: `UNCHANGED`, `PROMPT`, `TOKEN`, `SETUP_RAN`, `SHELL_SETUP`, `runFolderIn` and `placeOf`;
- the stand-in model's command and calls for the refused write: `SOCKET_ANSWERED`, `OUTSIDE_SOCKET`, `socketsAndTerminal`, `linkIn`, `standInCommand`, `fileReads` and `refused`;
- the CLI and the reads of a run: `foundCli`, `copyingShell`, `versionOf`, `waitFor`, `chainIn`, `runs`, `groupOf`, `stateOf`, `ledgerIn`, `Tokens`, `conversationIn` and `scrubbed`;
- the build run's repository and records: `buildRunRepository` and `recordBuildRun`.

The module exports each name the test file reads. `BUILD_RUN`, `placeOf`, `socketsAndTerminal`, `linkIn` and `Tokens` stay unexported, since only the module's own helpers read them. The module's first line is no layer line, as with the other helper modules of `apps/desktop/test`: `apps/desktop/scripts/layers.mjs` reads a layer only from a file whose name ends in `.test.ts`. `BUILD_RUN` and `scrubbed` read `__dirname`, and the module stands in the same folder as the test file, so both name the same paths as at the base. No unit of the module calls `ownFile` or `ownScript`, so the case of phase 8 where `__filename` named the helper module does not come up here.

**The comments that moved with their units stay as at the base.** The doc comments of `CRAFTER_RUN` and `CUT_RUN` in the test file name `BUILD_RUN`, which now stands in the helper module. The doc comments of the moved helpers speak of "the case" and, for `standInCommand`, of "the second session", meaning the cases of `role-session.test.ts` and the second case its head comment describes. The helper module's head comment names `role-session.test.ts` as the file whose cases it serves, so each of those words still has one referent, and no comment was reworded.

**Scope item 9 in the two files.** Each import names the module that defines its unit, where an earlier phase of this part moved the unit. `withNoBatch` comes from `src/daemon/decision-record-text.ts`, which phase 1 made. From the modules phase 6 made, `Chain` comes from `protocol-chain.ts`, `HeadlessInfo` from `protocol-sessions.ts`, `LedgerEntry` from `protocol-ledger.ts`, `MARKER` and `ROOT` from `protocol-repository.ts`, and `RoleStage` from `protocol-roles.ts`. `RECORD_FILE` stands in `decision-record.ts` and `ServerMessage` in `protocol.ts`, the old paths, which define them. The imports of `framedSays`, `reviewedSays` and `routingText` from `src/daemon/chain.ts` stay at that path, and so do the imports of `Daemon` and `HEADLESS_LIMIT_MS` from `src/daemon/daemon.ts`. Those two files are other parts' of #532. The chain's part re-exports every name at `chain.ts`, as its `changelog.md` states, and *Scope* item 9 names what this part moves. `frame/plan.md` *Overlap with the release* names `role-session.test.ts` among the files whose imports from `daemon.ts` the daemon root's part points at its modules, at its merge of the base. The two citations of the head comment, `claude-accounts.ts#LINKED_NAMES` and `issues.ts#readPickedIssue`, name modules no phase of this part splits.

**How the files were made.** A script in the builder's scratch builds the two files from the committed text of `role-session.test.ts` at `4d14be24`. It asserts the first and the last line of every slice, the blank line at each seam, and that every line of the base file that is not blank lands in an output, the import lines aside. It adds `export` to each moved declaration whose name the test file's code reads. The head comments and the import lines are the script's own lines. `npx tsc --noEmit --noUnusedLocals -p .` in `apps/desktop` named no unused name in the two files. Over the project it exits 2, at `src/daemon/daemon.ts`, `test/daemon-inbox.test.ts`, `test/daemon.test.ts`, `test/decision-record.test.ts` and `test/machine-turns.test.ts`, files this phase does not change.

**H2, the lines the diff does not move.** The comparison over the phase's two commits, with the commands phase 1 gives, over `apps/desktop`:

```
git diff --no-color --no-renames -U0 4d14be24 0e4e372c -- apps/desktop | grep -E '^[+-]' | grep -vE '^(\+\+\+|---) ' > all
grep '^+' all | cut -c2- | LC_ALL=C sort > added
grep '^-' all | cut -c2- | LC_ALL=C sort > removed
LC_ALL=C comm -23 added removed > plus     # added and not removed
LC_ALL=C comm -13 added removed > minus    # removed and not added
```

It read 376 added lines and 340 removed lines, with 84 lines in `plus` and 48 in `minus`. No leading space differs: every moved line kept its indentation, since each helper stood at the base file's top level and stands at the helper module's.

The lines added and not removed, by kind:

| Kind | Lines |
|---|---|
| A head comment line of the helper module | 9 |
| A line added to the head comment of the test file, the `//` that opens its paragraph among them | 3 |
| An import line of either file | 30 |
| A moved declaration with `export` before it | 40 |
| A blank line: the two files hold two more than the base file held | 2 |

The lines removed and not added, by kind:

| Kind | Lines |
|---|---|
| The same 40 declarations without `export` | 40 |
| The old import lines whose names now stand in other lists of names or in the helper module | 8 |

`grep '^export ' plus | sed 's/^export //' | LC_ALL=C sort` and the declarations of `minus`, sorted, are the same 40 lines, and `diff` of the two exited 0. No line of a case and no line of a helper's body is in either set.

**S1, the same cases.** At `4d14be24`, before the cut, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-session.test.ts --reporter=json --outputFile=<scratch>/base.json` in `apps/desktop` exited 0. At `0e4e372c`, the same command wrote `<scratch>/head.json` and exited 0. Phase 1's command printed each report's cases as their status and full name, read with the file name `role-session.test.ts`. Both listings hold the same six lines, every case `skipped`, and `diff` of the two exited 0. Each run collected the file, held one file and six cases, and skipped each case, since neither `OWLERY_ROLE_RUN` nor `OWLERY_ROLE_REFUSAL` was set.

**S3, the size.** At `0e4e372c`, `wc -l` gives `role-session.test.ts` 863 lines and `role-session-cases.ts` 357. The test file stands past 800, as `frame/plan.md` *Alternatives considered* foresaw in the row it chose: "The file stays the longest of this part, near the guide." It holds one subject, the role sessions of the person's own `claude` that the `role:` scripts select. Its head comment of 137 lines, 134 of them as at the base, describes the six cases, and its group of 680 lines holds the cases with the three helpers that read the group's state.

**H4, the original path.** `apps/desktop/test/role-session.test.ts` stands at `0e4e372c` and holds all six cases. The `check:` line of `docs/architecture.md` and of its Korean edition that names it, and the head comment of `apps/desktop/test/cut-daemon.ts`, still name the file that holds every case.

**The census of a move.** No unit and no case changed its name. In the two files, `git grep -nE 'from "(\.\./src/(daemon|shared)/|\./)?(protocol|worktrees|stage-records|decision-record|chain-command)"'` prints the import of `RECORD_FILE` from `decision-record` and the two imports of `ServerMessage` from `protocol`, units that stand at those paths. `git grep -noE '[A-Za-z-]+\.(ts|mjs|py)#[A-Za-z_.]+'` prints `claude-accounts.ts#LINKED_NAMES` and `issues.ts#readPickedIssue`, as above.

**The runs.** No case was written new and no `agentic mutate` run is owed, since each case and each helper only moved (`skills/verify/SKILL.md`, the row on names or places only).

- The run that collects the file, at `0e4e372c`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-session.test.ts --reporter=json --outputFile=<scratch>/head.json` in `apps/desktop` exited 0, with one file and six cases skipped, as S1 above gives. It shows that the file and the helper module load and that each condition still skips its case. It runs no case, so it does not reach the moved helpers' bodies.
- The tree-wide file, at `bf14fd40`: `node apps/desktop/scripts/tests-reading.mjs` over the two paths printed `apps/desktop/test/role-session.test.ts` alone. The phase adds a file to the folder `apps/desktop/test`, which `test/layers.test.ts` reads, so `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/layers.test.ts` in `apps/desktop` ran beside it: 6 cases passed, with exit 0. `0e4e372c` changes one comment line of a file that is no test file, which that file does not read.
- C2, at `0e4e372c`: `pnpm run typecheck` in `apps/desktop` exited 0. It checks each name the test file imports from the helper module, and each type the moved helpers read.
- C3 is not owed: the phase changes no path the `test:app` entry of `Check inputs` in `agentory/config.json` selects.
- The run on the real path, `pnpm run role:refusal`, is the orchestrator's, since it starts the person's `claude`. It is a row of `gaps.md` *Not verified*.
