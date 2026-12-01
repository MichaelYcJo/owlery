# Phase 7: 1796100365-the-daemons-other-modules-stand-past-1000-lines

## What this phase found

**The frame holds against the tree.** At `63da3e4a`, `apps/desktop/test/claude-adapter.test.ts` stood at 1,509 lines and `apps/desktop/test/accounts.test.ts` at 1,407, as `frame/design.md` *Grounding* gives them at `39d33ea2`. Neither file calls `ownFile` or `ownScript`, and `git grep -n 'claude-adapter\.test\|accounts\.test' -- apps scripts .github pr-check ':!apps/desktop/measurements'` prints nothing, so no list of `scripts/suite-reads.mjs`, no script and no workflow names either path. The phase changes no file under `apps/desktop/src`, so the *Verified by* cell's C1, C2 and C4 are the runs it owes, and C3 is not owed.

**The spawn prompt's claim on *Judgments of the run*, measured there.** The prompt says one row of `frame/plan.md` *Judgments of the run* gives each phase the re-pointing of the files this part made. At `63da3e4a` that table holds two rows, and the second gives that re-pointing to phase 5 alone, for seven files under `apps/desktop/src/daemon`. This phase took its re-pointing from `frame/design.md` *Scope* item 9 itself, which names each import inside the files this part splits or creates, and read it as phase 6 read it (`trail/phases/phase-6.md`). In the eleven files this phase writes, each import of a name that phase 6 moved out of `protocol.ts` names the module that now defines it: `protocol-accounts.ts` for `Account`, `accountFor` and `SYSTEM_DEFAULT_ID`, `protocol-sessions.ts` for `HeadlessInfo` and `SessionInfo`, and `protocol-roles.ts` for `ROLE_STAGES` and `RoleStage`. `ServerMessage` stands at `protocol.ts`, and three files import it from there. The two files import no unit that phases 1 to 4 moved.

**The cut of `claude-adapter.test.ts`, from the `left to the build` rows on which cases stay at the original test path and on the names of new files.** The cases read two source modules, `src/daemon/adapters/claude.ts` and `src/daemon/adapters/claude-roles.ts`. Most read `claude.ts`, so *Scope* item 7 has the cut follow the part of that module's work each group holds:

- `apps/desktop/test/claude-adapter.test.ts`, 506 lines, at the old path: the groups *finding the user's CLI* and *the Claude adapter's run*, with its nested group *the notice of an old CLI*. These cases find the CLI through the login shell and run it without a role.
- `apps/desktop/test/claude-launch.test.ts`, 138 lines: the group *the Claude adapter's launch*, which reads `claudeArgs`, `claudeEnv` and `promptLine`. These are the flags, the environment and the prompt line a launch is given.
- `apps/desktop/test/claude-roles.test.ts`, 126 lines: the group *a role's rules file*, the cases that read `claude-roles.ts`.
- `apps/desktop/test/claude-role-launch.test.ts`, 380 lines: the groups *the first line of a role launch*, whose cases read `roleCheck`, and *the Claude adapter's role launch*.
- `apps/desktop/test/claude-streams.test.ts`, 385 lines: the group *a permission request on the Claude adapter's streams* and the three groups *the output stream …*. These read what the adapter takes from the CLI's streams and writes back to them.

The launch group stands in a file of its own, apart from the run, so that the file at the old path stays near the 500 lines the files aim at. The launch's cases call pure functions and start no process, while every other group of `claude.ts` runs the CLI or reads its stream. The first line of a role launch stands with the role launch, because its group's title and its unit, the check of a role session's `init` line, belong to that launch.

**The cut of `accounts.test.ts`, from the same rows.** The cases read four source modules:

- `apps/desktop/test/accounts.test.ts`, 365 lines, at the old path: the groups *the account a new session takes*, which reads `protocol-accounts.ts#accountFor`, and *AccountStore*, which reads `src/daemon/accounts.ts`.
- `apps/desktop/test/claude-accounts.test.ts`, 100 lines: the group *Claude Code's part of the accounts*, which reads `src/daemon/adapters/claude-accounts.ts`.
- `apps/desktop/test/daemon-accounts.test.ts`, 407 lines: the groups *the daemon's accounts* and *a refresh of an account's usage*, which start a `Daemon`.
- `apps/desktop/test/daemon-made-accounts.test.ts`, 432 lines: the group *the accounts Owlery makes*, which also starts a `Daemon`. Together with the previous file's two groups it would stand at about 800 lines, so it stands alone, named for its group.

The two files whose cases read `daemon.ts` are named `daemon-<subject>.test.ts`, as `daemon-word.test.ts` and `daemon-inbox.test.ts` are. The others are named for the source module their cases read, the tree's convention that `frame/plan.md` *Alternatives considered* names. No new name is `protocol.test.ts`. Each group moved whole and kept its base order inside its file.

**The shared helpers, from the plan's row on helpers several new test files share.** `apps/desktop/test/claude-adapter-cases.ts`, 43 lines, holds `stageOf`, `cleanups`, `temporaryFolder`, `script` and `scratchBundle`, which two or more of the five claude test files read, together with `BUNDLE`, which only `stageOf` and `scratchBundle` read and which stays unexported. `apps/desktop/test/accounts-cases.ts`, 167 lines, holds `SYSTEM_DEFAULT`, `cleanups`, `folder`, `handedFolder`, `linksIn`, `ownFolder`, `authStandIn`, `loginsOf`, `contents`, `client`, `Client`, `daemon`, `workItemIn`, `PROOFER`, `ended` and `added`, each read by two or more of the four accounts test files, together with `TOKEN`, which only `client` and `daemon` read. Helpers that one file reads stay in that file: `withoutScratch` and `noted` in `daemon-accounts.test.ts`, and `firstListing` and `NO_LOGIN` in `daemon-made-accounts.test.ts`. Each test file that pushes to `cleanups`, directly or through a helper, has its own `afterEach` that drains it, as the base files did and as phase 5's files do. `claude-launch.test.ts` pushes to no cleanup and has none. The helper module of the accounts imports `daemon.ts`, as `accounts.test.ts` did at the base. So `node apps/desktop/scripts/tests-reading.mjs` still lists `accounts.test.ts` and `claude-accounts.test.ts` as reading `daemon.ts`, which the daemon root's part of #532 meets at its merge of the base (`frame/plan.md` *Overlap with the release*).

**Each new file opens with the layer line of the file its cases came from** (`frame/design.md` *Grounding*, the row on `docs/testing.md` *The layers*). That is `// layer: process` for the claude files and `// layer: pty` for the accounts files. Whether a new file could name a lighter layer was not judged, since the design takes the origin's line and a heavier line fails nothing (`docs/testing.md` *The layers*).

**How the files were made.** A script in the builder's scratch builds the eleven files from the committed text of the two files at `63da3e4a`. It asserts the first and the last line of every slice and that every line of either base file that is not blank lands in an output. The head comments, the import lines and the `export` before each shared helper are the script's own lines. `npx tsc --noEmit --noUnusedLocals -p .` in `apps/desktop` named three unused import names in the first output: `dirname` in `claude-adapter.test.ts`, and `Account` and `folder` in `daemon-made-accounts.test.ts`. The script's import lines were corrected and the files written again. The same command then named no unused name in the eleven files. Over the project it exits 2, at `test/daemon.test.ts(317,8)`, a file this phase does not change.

**H2, the lines the diff does not move.** The comparison over the phase's commit, with the commands phase 1 gives:

```
git diff --no-color --no-renames -U0 63da3e4a a507d36b -- apps/desktop | grep -E '^[+-]' | grep -vE '^(\+\+\+|---) ' > all
grep '^+' all | cut -c2- | LC_ALL=C sort > added
grep '^-' all | cut -c2- | LC_ALL=C sort > removed
LC_ALL=C comm -23 added removed    # added and not removed
LC_ALL=C comm -13 added removed    # removed and not added
```

It read 2,192 added lines and 2,060 removed lines. The lines added and not removed, by kind:

| Kind | Lines |
|---|---|
| A head comment line of each new file and of the two files at the old paths, which held none at the base | 37 |
| A layer line opening each new test file, the line of the file its cases came from | 7 |
| An import line | 70 |
| A shared helper's declaration with `export` before it | 21 |
| The `afterEach` that drains `cleanups`, its opening, its body line and its closing `});`, in each new test file that pushes to `cleanups` | 18 |
| A blank line: the eleven files hold eight more than the two old files held | 8 |

The lines removed and not added, by kind:

| Kind | Lines |
|---|---|
| The same 21 helper declarations without `export` | 21 |
| The old import lines whose names now stand in other lists of names | 8 |

With `export ` taken off the 21 added declarations, `diff` of their sorted lines against the 21 removed ones exited 0. No line of a case is in either set, and no line of a helper's body is either.

**S1, the same cases.** At `63da3e4a`, before the split, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/claude-adapter.test.ts test/accounts.test.ts --reporter=json --outputFile=<scratch>/base.json` in `apps/desktop` exited 0. At `a507d36b`, C1's run below wrote its JSON report. Phase 1's command printed each report's cases as their status and full name. The base report was read with the file names `claude-adapter.test.ts accounts.test.ts`. The head report was read with the nine test files of the split: `accounts.test.ts claude-accounts.test.ts claude-adapter.test.ts claude-launch.test.ts claude-role-launch.test.ts claude-roles.test.ts claude-streams.test.ts daemon-accounts.test.ts daemon-made-accounts.test.ts`. Both listings hold the same 163 lines, every case `passed`, and `diff` of the two exited 0.

**S3, the size.** At `a507d36b`, `wc -l` gives the files the sizes in the lists above, 3,049 lines in all. The largest is `claude-adapter.test.ts` at 506, and no file stands past 800.

**H4, the original paths.** `apps/desktop/test/claude-adapter.test.ts` and `apps/desktop/test/accounts.test.ts` stand at `a507d36b` and hold 39 and 21 cases in C1's report. Each `check:` line that names either file still names a file that holds cases. `gaps.md` *Not done* says where the cases of the other rules moved.

**The census of a move.** No unit and no case changed its name. In the eleven files, `git grep -nE 'from "(\.\./)+(src/)?shared/protocol"'` prints the three imports of `ServerMessage` alone, a type that stands at `protocol.ts`. `git grep -noE '[a-z-]+\.ts#[A-Za-z_.]+'` prints `stand-ins.ts#standInFrom`, a unit that stands in that module, and the two citations of the head comment of `accounts.test.ts`, each naming the module that defines its unit. The comment `// As above` in `claude-role-launch.test.ts` refers to a case of its own group, which moved whole beside it.

**The runs, at `a507d36b`.** No case was written new and no `agentic mutate` run is owed, since each case and each helper only moved (`skills/verify/SKILL.md`, the row on names or places only).

- C1: `node apps/desktop/scripts/tests-reading.mjs` over the eleven paths the phase changed printed the nine test files, none of the layer `app`. With `test/layers.test.ts` they ran as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <10 files> --reporter=json` in `apps/desktop`. The run waited 67 s for the machine's turn, held by another worktree's run. Then 10 files and 169 cases passed, with exit 0. The cases hold the real path the moved cases always ran on: stand-in CLIs and login shells as real processes, real daemons on a run folder with a WebSocket client, and real folders and links on disk.
- C2: `pnpm run typecheck` in `apps/desktop` exited 0.
- C3 is not owed: the phase changes no path the `test:app` entry of `Check inputs` in `agentory/config.json` selects.
