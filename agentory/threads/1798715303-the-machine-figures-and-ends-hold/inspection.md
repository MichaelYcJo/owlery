# Inspection: 1798715303-the-machine-figures-and-ends-hold

This inspection covers phases 3 and 4, for #2227. Phases 1, 2 and 5 were inspected before, in the first four verdict blocks below, and are merged. `<scratch>` is the inspector's scratch directory, and `suite.sh` starts the suite's launcher in a clone there. The runs were made at `c3c63fd95`, but for the rows that name another commit. What follows `c3c63fd95` outside the work item's records is `7519795bd`, one sentence of `docs/architecture.md` in both editions, and two merges of the base. Neither changes `held-stop.ts`, `held-daemon.ts`, `daemon-look.ts`, `stop-record.ts` or the cases that watch them.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of S8, S9 and S10 are red against the code before the part | `trail/phases/phase-4.md`, *Seen red* | with `apps/desktop/src` as `de0ca23b4` holds it, `<scratch>/suite.sh test/stop-limit.test.ts test/daemon-look.test.ts` and `<scratch>/suite.sh test/held-daemon-guards.test.ts test/view-removal.test.ts` | holds: 10 cases failed, each on what it names, and all 105 pass at `c3c63fd95` |
| The case of S8 in the built app is red where the press ends the process without the list | `trail/phases/phase-4.md`, *Seen red* | `<scratch>/suite.sh test/held-daemon-app.test.ts -t "S8 of #2227"`, with `apps/desktop/src` as `de0ca23b4` holds it, and at `c3c63fd95` and `7a99fd81b` | holds: red there, where the process ended and the page loaded anew, and green at both commits |
| The cases watch the end at a person's press | `trail/phases/phase-4.md`, *Seen red*; `trail/rounds/round-8.md`, the close of finding 1 | `agentic mutate apps/desktop/src/main/held-daemon.ts` with eight breaks: the refusal without a list, the look at the hold before it, each limit of 10 seconds, a reading that says nothing, the process the sentence is given for, the list asked for a process nobody could name, the words of `outlived`; `--tests "<scratch>/suite.sh test/held-daemon-guards.test.ts test/daemon-look.test.ts --bail 1"` | holds: 8 of 8 red |
| The cases watch the held stop | `trail/phases/phase-4.md`, *Seen red*; `trail/rounds/round-8.md`, the close of finding 2 | `agentic mutate apps/desktop/src/daemon/held-stop.ts` with five breaks: the longer limit after a reading that gave nothing, what is left of it after the end, the reading again, the end at the latest time, an end before it; `--tests "<scratch>/suite.sh test/stop-limit.test.ts --bail 1"` | holds: 5 of 5 red |
| A window that waits tells of a process that was ended alone, and of no other | `trail/rounds/round-8.md`, the close of finding 1 | `agentic mutate` on `apps/desktop/src/main/daemon-look.ts` with two breaks and on `apps/desktop/src/daemon/stop-record.ts` with three; `--tests "<scratch>/suite.sh test/stop-record.test.ts test/daemon-look.test.ts --bail 1"` | holds: 5 of 5 red |
| A command counts as ended once its shell has ended, and a case shows the fault on any machine | `trail/rounds/round-8.md`, the close of finding 3; `trail/rounds/round-10.md`, *Confirmations* | the old count put back in `apps/desktop/test/role-session-left.ts`, `<scratch>/suite.sh test/role-session-left.test.ts -t "looks on after"`; at HEAD the same break by `agentic mutate` | holds since `7519795bd`. Before it the case failed in 5 of 10 runs, since the first command could be built before the worktree was known. At `7a99fd81b` it failed in 6 of 6, and at HEAD once of once, each with `stillRan` 2 |
| The cases watch the steps of `role:run:left` | `trail/phases/phase-3.md`, *Seen red* | `agentic mutate apps/desktop/test/role-session-left.ts` with three breaks: a kill that takes the session too, the run's own home, the last end of what the run started; `--tests "<scratch>/suite.sh test/role-session-left.test.ts --bail 1"` | holds: 3 of 3 red |
| After "Cancel" nobody is told before a held stop ends the process alone | `docs/architecture.md`, the rule on a stop that leaves no git or `gh` at work | a probe with the suite's stand-in for a held process: the ask for a stop, the offer, the stop begun once the thread came free, and the log's line of an end alone, which the probe wrote | holds since `9711bdbe4`: no sentence shown names an agent that can go on, and the look of a window that was connected gives nothing |
| The first merge of the base drops nothing of either side | `trail/rounds/round-11.md`, *Confirmations* | `git show --remerge-diff fc9314fa3`; the views of `apps/desktop/test/screenshots.ts` on each side compared; at `7a99fd81b`, `<scratch>/suite.sh test/role-session-left.test.ts test/screenshot-command.test.ts` | holds: two files were resolved by hand, each side's one new view stands once in the other's order, and 27 cases passed |
| The second merge of the base was git's alone | the message of `bc8993ed6` names no resolution | `git show --remerge-diff --stat bc8993ed6` | holds: no path is named |

No claim is made of a run on Claude Code here: the two runs of `role:run:left` in rows 5 and 9 of `gaps.md` are the orchestrator's, and were read.

*Removes* of `frame/design.md`, its two rows of phase 4: both are gone. No file under `apps`, `docs` or `scripts` holds the dialog's clause on a Mac too busy to list its programs, or the case that ended the process at the first reading that gave nothing. A search for the rule in other words found no statement of it, and is a sample.

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| "That run is recorded." | `gaps.md` rows 5 and 9; `docs/architecture.md` *What a session survives*, both editions; `apps/desktop/test/role-session-left.ts` | holds: the process alone was killed while a command of a real session ran, and what the session did after is recorded with its date and version |
| "Where a session goes on, either it is ended or found again at the next start, or the person is told that something may still run and what to do.", the end a person presses | `apps/desktop/src/main/held-daemon.ts#endHeldDaemon`, `#unlistedSays` | holds: without the list nothing is ended, and the dialog says why and what to do |
| The same, the end a held stop comes to | `apps/desktop/src/daemon/held-stop.ts#endHeld`, `held-daemon.ts#outlived`, `daemon-look.ts#endedSays` | holds: it reads on for the list, and a person whose press the process heard is told after 15 seconds, before any end alone, that an agent can go on and that a restart of the Mac ends it. Who is not told stands in `gaps.md` *Not done* and in `docs/architecture.md` |
| The comment on the ordinary quit and restart | `held-daemon.ts#outlived`, which each of them shows | holds |
| The comment on a crash of the background process | issue #2291, which is open; the changelog's last bullet | holds: it is left out, and both say so |
| The release note | `changelog.md`, the section on #2227, read against HEAD and the issue | holds: no sentence is contradicted |
| The documents the diff changes | `docs/architecture.md` and `docs/design.md`, both editions, and the comments of the changed modules, read against the code | holds |
| The four shots | `screenshots/`, opened, against `view/removal.ts#daemonSilent` and `held-daemon.ts#unlistedSays` | holds: each sentence stands whole, and no button is covered |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-4.md`, *Choices the frame left open*, "A held stop keeps 2 seconds for each reading" | Since `3e83acae4` the first reading has 2 seconds, and each one after a reading that gave nothing has 10, as the close of finding 2 in `trail/rounds/round-8.md` says |

```aicd
target: 305bdbb4ded25167b70d14894e73e7b3e41ae5ad against 3be446e8ee7124181d544bbf73133ddf621df424
Verdict: cleared
```

```aicd
target: ce27860e20b030558a690099cece8a8e479d44f8 against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: withheld reason: no broad run at HEAD: the newest run of `trail/gate.md` is of 2e5cb0823, and 42a9c04c4 after it touches `apps/desktop/src/daemon/chain-command-stages.ts`; and two cases of `apps/desktop/test/chain-handover-cut.test.ts` act before their state: the kill of the group's leader at line 477 and the one at line 518 stand on the second shell of the stand-in `cutBuild`, which line 213 starts after the `echo set` that the case waits for, so with that shell started late both cases failed, at lines 485 and 528, and the claim of `trail/rounds/round-2.md:109` and `trail/rounds/round-3.md:47` does not hold for them
```

```aicd
target: ada99b6d2bf753ecd26608b8e0afea67d618b907 against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: cleared
```

```aicd
target: 17516609610f365f112c8427d9201799716d2c35 against 3b45e66fd376aa58e48fbae4a3f5c2327e7a0008
Verdict: cleared
```

```aicd
target: 9d97796a53d0618a89fad58870ab9e571b58c410 against 31bf4cdff462c7444c9c2fecfb16bcc32f2ab3ee
Verdict: cleared
```
