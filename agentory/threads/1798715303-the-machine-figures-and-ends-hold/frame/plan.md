# Implementation Plan: what Owlery does with the machine is told truly

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| One module starts `/bin/ps`, and gives why where macOS refuses it | An eighth place starts it by itself and throws again | `chosen`: the refusal is one cause with seven places (F1, F2). A case reads `apps/desktop/src` and finds the program's path in that module alone |
| `/usr/bin/footprint` reads the command and what it started | macOS changes what the program prints, and the figure is lost | `chosen`: it is the one source read that counts shared memory once (F4), and it starts in a sandbox. An answer that does not name the process asked for counts for nothing (F5), so a change reads "not read" and never a wrong figure |
| One reading at a time, and the next no sooner than 20 times as long after as the last one took, nor sooner than today's pauses allow | A peak between two readings is missed | `chosen`: a reading costs 0.3 to 0.5 s (F6), and a twentieth of the time bounds it whatever the tree's size. What bounds the numbers from outside: the time `footprint` takes for each process, which grows with the Mac's load, and the Mac's cores. A peak between two readings is missed today too |
| The figure stands under a new name in the runs' file, and the old name reads null | An older build shows "not read" for a new run | `chosen`: neither build then takes the other's figure for its own (S6), and a figure that is too high leaves the dialog |
| An end by force needs the list first: the press waits 10 s for it, and a held stop reads again until its latest time | The Mac gives no list for as long as the person tries, and the process stays until the Mac restarts | `chosen`: what produces #2227 is the kill without the list (F8). 10 s stands a hundred times over the longest reading (F7); what bounds it from outside is the Mac's load, which no number here holds down. The wait answers no slowness by itself: where it ends without a list, nothing is ended |
| Phase 4 is built whatever S11 shows | A session is found to end by itself at its next print, and the change guards little | `chosen`: a command under way still goes on until then (F9), the dialogs say that every session ends, and the change takes a clause out where another way adds a file of sessions |
| The gate takes from its limit what its command says it waited | A program writes waits it did not have, and its gate runs on | `chosen`: the command is the repository's own and can as well end with 0. A program that stops writing is held to the limit (S14). The figure of 30 s is three times the 10 s a program writes at, for a loaded Mac; what bounds it from outside is that load |
| The gate has no second limit over the waits | A line that never moves holds the gate, and its turn among the heavy commands | `chosen`: each run of the line belongs to a process that stands, the gate's line in the window shows that it runs, and the person can stop it. A second limit would end again a gate that did nothing |
| The names and arguments of the new modules' functions, and how long a reading of `footprint` or of each caller of `/bin/ps` may take beside the 10 s above | The build picks a limit that is short on a loaded Mac | `left to the build`: a reading that gives nothing is told as one, whatever its limit |
| The full words of S8's sentence and of S1's reason | They read badly | `left to the build`: no program reads them, and S8 states what they say. `docs/design.md` gives the form |
| How S11's run is built on the suite's stand-in model | The run does not reach the kill | `left to the build`: the orchestrator reads what the run printed, by H2, and phase 3's record, `trail/phases/phase-3.md` under `## What this phase found`, says how it was built |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A gate and every other reading go on where macOS refuses to list its programs. *Scope* item 1, H4, S1 to S3 | `pnpm --filter @owlery/desktop run test` with the new module's file and `test/chain-command-gate-leftovers.test.ts test/gate-leftovers.test.ts test/scratch-folders.test.ts test/heavy-run-memory.test.ts test/stop-limit.test.ts test/held-stop.test.ts test/held-daemon.test.ts test/held-daemon-guards.test.ts test/machine.test.ts test/daemon-machine.test.ts test/ready-setup-run.test.ts test/ready-setup-run-pty.test.ts`, with the files that hold `daemon-chain-start.ts`'s cut stage. The real path is S1's case, a gate under `/usr/bin/sandbox-exec` with the Mac's own `/bin/ps` | not started |
| 2 | nothing | "Most memory" in the Machine dialog is what the command really took, with shared memory counted once. *Scope* item 2, H1, R1, S4 to S6 | `pnpm --filter @owlery/desktop run test test/heavy-run-memory.test.ts test/heavy-run.test.ts test/heavy-run-command.test.ts test/ready-setup-run-pty.test.ts test/daemon-machine.test.ts test/view-machine.test.ts test/machine-dialog.test.ts test/chain-gate.test.ts`. The real path is S4's case on real processes with the Mac's own `footprint` | not started |
| 3 | nothing | A run that shows what a real Claude Code session does once the background process that started it is killed. *Scope* item 4, H2, S11 | `pnpm --filter @owlery/desktop run test test/role-session-stopped.test.ts` starts, and passes over its cases without the variable of the run. The real path is S11, the orchestrator's, since it starts Claude Code: `pnpm --filter @owlery/desktop run role:run:left`, run once the phase is committed and before phase 4 is spawned, bound 15 minutes. Its stages: the machine's slots, the build of the background process, the session's start, the kill, up to 3 minutes of looking, the end of what it started. What its time stands within outside the repository: the start of `claude` on a loaded Mac, and the runs that wait for the machine before it. The orchestrator writes what it printed as H5 | not started |
| 4 | H4, H5 | An end by force of a background process that does not answer leaves no agent at work unseen: without the list of what it had started, nothing is ended and the dialog says so. *Scope* items 3 and 4, R2, R4, S7 to S10, `user-flow.md` | `pnpm --filter @owlery/desktop run test test/stop-limit.test.ts test/held-stop.test.ts test/held-daemon.test.ts test/held-daemon-guards.test.ts test/held-daemon-app.test.ts test/held-dialogs.test.ts test/view-removal.test.ts`, `node scripts/documents-check.mjs`, and `pnpm --filter @owlery/desktop run screenshots`, whose shots of the dialog in both themes the phase commits. The real path of S8 is its case in the built app | not started |
| 5 | nothing | A gate whose command waited for the machine has its whole 60 minutes for its work. *Scope* item 5, H3, R3, S12 to S16 | `pnpm --filter @owlery/desktop run test` with the new module's files and `test/daemon-gate.test.ts test/gate.test.ts test/gate-folder.test.ts test/chain-gate-failures.test.ts test/chain-command-gate-leftovers.test.ts test/suite-turn.test.ts test/suite-environment.test.ts`, and `node scripts/documents-check.mjs`. The real path: a case where a gate whose command is the suite's own launcher waits behind a holder on a port of its own, past a short limit, and passes | not started |

Each phase is one spawn. Phases 1 and 2 change one file and go into one pull request. Phases 3 and 4 are a second, and phase 4 waits for the first's merge. Phase 5 is a third and waits for neither. An answer to Q1 or Q2 that takes another option than the default adds a phase by a fold, in a pull request of its own, and none of the five waits for it.

## Overlap with the release

Read on 2026-12-31. Nothing of release 0.25.0 merges before `v0.24.0` is tagged, so each work of release 0.24.0 below merges first, and this work takes it by merging the base. Release 0.23.0's settle reached `release/next` after the commit this frame reads, and changes documents this work changes too.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2223, #2221 | `docs/testing.md` *The runs of a work item*, both editions, and `scripts/suite-reads.mjs`. Q1's default stands on #2223's change of the launcher | #2223, #2221 | F11 holds for the launcher they leave. Phase 5 changes `apps/desktop/scripts/test-in-electron.mjs`, which neither does |
| #2200 | `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/src/daemon/turn-socket.ts`, `docs/architecture.md`, `docs/design.md` | #2200 | It is reviewed already, and phases 1, 2 and 5 change a few lines of the two files |
| #724 | `apps/desktop/src/daemon/gate-leftovers.ts`, `apps/desktop/src/daemon/chain-command-stages.ts`, `docs/architecture.md`, `docs/design.md`, `docs/testing.md` | #724 | The same |
| #2198, #2218 | `docs/architecture.md`, `docs/design.md` | #2198, #2218 | Other rules of the same documents |
| #2212 | `apps/desktop/src/daemon/daemon-gate.ts` and the rule on the gate in `docs/architecture.md` *Code runs the order, the orchestrator judges* | #2224 (phase 5) | Phase 5 is small, and #2212 waits for the person's answer. Its gate in a fresh checkout hands on the variables of the run's folder, `OWLERY_GATE_WAITS` among them |
| #2192 | The dialog and the status line of a background process that does not answer | #2227 (phase 4) | It changes what follows once the process answers again, and reads the dialog's words as phase 4 leaves them |
| #2099, #2104, #2080, #2082 | None of this work's files is known to meet; their frame held no plan yet when read | either | The documents alone can meet, at other rules |

## Operational impact

A gate's command has one more variable, `OWLERY_GATE_WAITS`. A command that does not read it runs as before. The runs' file `heavy-runs.jsonl` gains a field, and the runs an earlier build kept show their memory as "not read". No dependency and no migration. No pull request of this work moves the version: the release's settle does.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
