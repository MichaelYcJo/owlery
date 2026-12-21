# Review round 1: 1797838316-a-killed-gates-notes-and-failures-folders-stay

```aicd
target: b6708a355 against origin/release/next
```

This is the first round, so it carries no fact from an earlier round. Every answer below was reached at `b6708a355`, against `origin/release/next` at `0f12e4ff3`, which is also the merge base. The round read and probed in the branch's worktree, written `<root>` below. The one probe file stood there only while it ran.

## Findings

The round found no defect.

## Confirmations

What matched: the change does what #615 asks. The issue asks for a signal handler in the chain command and for a removal, at the next gate's start or the daemon's start, of the folders a killed run left. `apps/desktop/src/daemon/chain-command-stages.ts:566` holds the stop of the command's group and the folder's removal while the gate's command runs. `apps/desktop/src/daemon/chain-main.ts:31-36` sets the process's handlers through `chain-command-signals.ts#signalEnds`. `apps/desktop/src/daemon/daemon.ts:259`, `apps/desktop/src/daemon/daemon-gate.ts:347` and `apps/desktop/src/daemon/chain-command-stages.ts:563` begin the removal at the daemon's start and at each making of a run's folder. Read: `git grep -n "gateFolder("` lists those two makers and no other. The issue's failures folder is the one `scripts/gate-course.mjs:497` makes with `mkdtemp` under Node's temporary folder. Under every gate Owlery starts, that folder is the run's `TMPDIR`, which `gate-folder.ts` hands the command, so it goes with the run's folder. Read.

What matched: what worked before still works. Read: the only readers of the run folder's name are the cases this diff updated: `apps/desktop/test/left-child.ts:26`, `gate-folder.test.ts`, and the error messages that `chain-command-stages.test.ts:543` and `chain-gate.test.ts:552` assert. `git grep -n "owlery-gate-\|GATE_FOLDER_PREFIX"` printed no other reader in `apps/desktop/src` or `scripts`. A run's own folder is named for its live maker, so no removal touches it (`apps/desktop/src/daemon/gate-folders-left.ts:64`). A run given no `signals`, which is every case but the new ones, holds nothing and catches no signal.

What matched: the tests protect the change. Each new unit was seen red by the build's `agentic mutate` runs in `trail/phases/phase-1.md`, read as claims. The round read each mutant against the case that should fail on it, and no mutant stands where its case cannot reach it. This diff splits no module and narrows no case's assertion. So it touches no seam of the row in `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, and the round owes no break of one. The new wiring calls in `daemon.ts`, `daemon-gate.ts` and `chain-command-stages.ts` were each broken by the build, and the round read that the case each break names fails: each case waits on the removal's line through `until`, which times out without the call. The entry's wiring to the process in `chain-main.ts` is held by no case, as `frame/plan.md` *Alternatives considered* records in its `chosen` row on where the handlers are set. Run (b) on the real path in `trail/phases/phase-1.md` holds it: the chain command ended by `SIGTERM`, and its error output carried the signal's line and the refusal.

What matched: the security axis holds for names another user can make in the sticky `/tmp`. `lstat` follows no link (`gate-folders-left.ts:69`). The rename and the removal of another user's entry fail in a sticky folder, and that failure is logged. A crafted maker id that no `pid_t` holds is kept and does not throw. That last fact was executed: see `## Probes`.

The decision the crafter named for a round is a leftover folder in `/tmp` that another user made, whose maker has ended. Each removal logs a failure line for it, and the build does not filter by owner. The round judges that the decision stands. `frame/design.md` S7 and H2 decide it, and the issue leaves it open. The line is true. The folder's owner removes it at their own next daemon start or gate run, since the folder is theirs to rename. So the repeated line lasts only until that owner's next run on the same Mac.

`apps/desktop/test/chain-command-gate-folders.test.ts:103` takes its first reading of the listeners before the `gate` subcommand is called. So the case pins nothing of S9's "while it waits for its turn" in the wiring, though its name says "before the gate runs". Its second reading, at `:105`, holds the release of the hold. The logic case at `apps/desktop/test/chain-command-signals.test.ts:48` holds that no handler stands without a hold. The code keeps the order by construction, since the hold is taken only after `startGate` returns (`chain-command-stages.ts:566`). This is a gap in the case's name, and the round opens no finding for it.

The command `node scripts/file-sizes-notice.mjs --grew origin/release/next`, run from `<root>`, printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. So no file is owed a line.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, run from `<root>`, exited 0 and printed no line. So no case is owed a line.

Each new test was read against its group. `apps/desktop/test/gate-folders-left.test.ts:129` reads one maker as live and then as ended across two removals. It is the only case of `removeLeftFolders` that would fail if the unit kept its reading of a maker from one call to the next. Cases `:60` and `:69` each read one fresh id, so it stands. The logic cases of `chain-command-signals.test.ts` and the wiring cases of `chain-command-gate-folders.test.ts` hold different units, `signalEnds` and `gateRun`, so neither group repeats the other.

The suite's label is honest. `gaps.md` *Not verified* names the work item's first broad gate as the answerer for every test file beyond the phase's own, and the phase record labels its own runs. Nothing is left open in this round. What comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the refusal's sentence reaches the error output when a daemon answers the turn. The raise at `chain-command-signals.ts:69` waits for the stop and the folder's removal. It does not wait for `turn.end` in the `finally` of `chain-command-stages.ts#gateRun`, which may need a round trip to the daemon. Run (b) ran with no daemon, so `turn.end` answered at once. The signal's own line is said before the raise in either case, and the exit is by the signal. | `apps/desktop/src/daemon/chain-command-signals.ts:69` | the orchestrator, at its runs on the real path |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1_pids.test.ts` in `<root>/apps/desktop`. The probe made folders named `owlery-gate-<id>-aB3dE6` in a folder of its own, for the ids 99999999999999999999, 2147483648, 4294967297 and 4294967296. It read `makerOf` and `makerGone` for each, and then ran `removeLeftFolders` over that folder. | 1 passed. `makerGone` answered `false` for each id and threw nothing. The removal logged no line, and all four folders stood after it. The probe file was removed after its run. |
