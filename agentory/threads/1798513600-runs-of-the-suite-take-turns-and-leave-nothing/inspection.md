# Inspection: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

This inspection is of the pull request that holds phases 2, 3 and 4 (#2109, #620). The commands ran in `apps/desktop` of clones at the audited commit. `scripts-safe` is a copy of the `scripts` folder at that commit, which runs the cases while a break stands in `scripts`, and `<scratch>` is the inspection's scratch folder. The first two verdict blocks are the first part's (#2105) and the third is the second part's (#2170), and the rows they rest on stand in this file as #2172 and #2175 merged it.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of `apps/desktop/test/suite-ended-runs.test.ts` are red against the launcher before the work | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/trail/phases/phase-2.md` and `trail/phases/phase-3.md`, *Seen red* | `agentic red --timeout 900 --from 8be89fd8c --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts --reporter=verbose" scripts/test-in-electron.mjs scripts/suite-turn.mjs scripts/suite-folders-left.mjs` | holds: all 14 cases failed there, and they pass at HEAD |
| The case of `apps/desktop/test/suite-turn.test.ts` that holds S23 is red before the work | `trail/phases/phase-3.md` *Seen red* | the same over `test/suite-turn.test.ts -t S23` | holds: "starts when the holder is killed, once the vitest the holder left running has ended" failed |
| The close of `round-7#1`: a removal by a launcher that ended nothing leaves a folder whose vitest was started | `trail/rounds/round-7.md`, the close | `agentic red --from 8be89fd8c --tests "node scripts-safe/test-in-electron.mjs test/suite-folders-left.test.ts -t S23" scripts/suite-folders-left.mjs` | holds: red |
| The cases of both texts of the rule on load are red before the work | `trail/phases/phase-4.md` *Seen red* | `agentic red --from 8be89fd8c` over `test/load-rule.test.ts` with both editions of `docs/testing.md`, and over `test/role-bundle-shared-skills.test.ts -t S22` with the contract | holds: red for each edition and for the contract |
| Breaks of the rule on load: the bar and the second way in `docs/testing.md`, the bar in the contract | the same | `agentic mutate` over `../../docs/testing.md` and `role-bundle/skills/agent-contract/SKILL.md` | holds: 3 red |
| Breaks of `apps/desktop/scripts/suite-ends.mjs` as phases 2 and 3 and the close of `round-7#2` name them: the launcher and what it descends from, an earlier reading's processes, descent, the parent and the shown environment beside arguments, `PWD` and `OLDPWD`, an exited process, the asked id, the start and the arguments of the id's holder, `SIGKILL`, a later reading that fails, the second signal, a folder that says `none`, `null` for an unread machine, the second reading, and `/private` | `trail/phases/phase-2.md`, `trail/phases/phase-3.md`, `trail/rounds/round-7.md` | `agentic mutate scripts/suite-ends.mjs --timeout 600 --tests "node scripts-safe/test-in-electron.mjs test/suite-ends.test.ts --bail=1"` with 18 pairs | holds: 18 red, no survivor |
| Breaks of the launcher's seams: each half of the condition that starts the ending, vitest's own code for a signal, slots freed before the ending, the signal sent on to vitest, the closed error output, no ending of killed runs | `trail/phases/phase-2.md`, `trail/phases/phase-3.md` | `agentic mutate scripts/test-in-electron.mjs --timeout 600 --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts --bail=1"` with 9 pairs, these 7 and the 2 of the next row | holds: 9 red |
| The closes of `round-7#1` and `round-7#3`: `[]` in place of `null` for a run that takes no slot, and the folder removed before the ending | `trail/rounds/round-7.md` | the same call | holds: both red |
| A run of a built-app file that `SIGTERM`, `SIGHUP` or an interrupt ends leaves none of its processes, and the run beside it passes | `trail/phases/phase-2.md` *Runs* | a probe: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/terminal-basics.test.ts` beside the same over `test/new-inspection-view.test.ts`, with the signal once the app's window and its daemon ran, the interrupt to the launcher's own process group | holds: exit 143, 1 and 130 after 2.4 s, 1.1 s and 0.4 s. Of the 8 processes read before each signal, a `cat` of a pane that names nothing among them, none ran at the exit or 12 s later, no process of the run named its folder, and the folder was gone. The run beside passed its 4 cases each time |
| A program of a person's with its own caller, which names a file of the folder in its arguments, goes on | the close of `round-7#2` | the same probe, with a `node` whose `PWD` is the folder and a `/usr/bin/tail`, both on a file of the folder | holds: both ran on after each of the three signals |
| What a killed launcher's run left is ended by the next run that asked for slots, before its vitest starts, with one line that names the folder | `trail/phases/phase-3.md` *Runs* | a probe: `SIGKILL` to the launcher and the vitest of such a run, in a temporary folder of the inspection's own, beside a run that waited for its slots | holds: the waiting run signalled what was left, said its one line, and none of the 8 ran 2 s after the kill. The killed run's folder stood after a `logic` run that followed |
| A launcher without this work takes a killed run's folder under `/tmp`, and what the run left then goes on | `gaps.md` *Not done*, `changelog.md:38` | the same probe under `/tmp` | holds as the limit says: the folder was gone 2 s after the kill, taken by a launcher that was not the inspection's, and the app and its daemon ran on past the next run. The inspection ended them by their ids |
| The folder of a run killed while its tests ran stands under `/tmp` until a run that asks for slots and does not measure, and a launcher without this change removes it | `changelog.md:38` and `:39`, the second as `ebafd2171` writes it | a probe of `apps/desktop/scripts/suite-folders-left.mjs#removeLeftSuiteFolders` over a folder of the inspection's own, at `ebafd2171` and at `8be89fd8c`; `apps/desktop/scripts/test-in-electron.mjs:270-272`, read | holds: a launcher that ended nothing leaves the folder of a run whose vitest was started and takes that of a run killed while it waited, one that asked and read takes both, and the launcher at `8be89fd8c` takes both. A run that measures begins no removal |
| The two sessions of row 2 plan no load and name the way without it, and the script that reads their answers exits 0 | `gaps.md`, row 2, with the closing line of `ebafd2171` | `bash verify.sh`, run again at `ebafd2171`, both answers read against the row's own conditions, and `git diff 253e9a658 HEAD` over the texts they read | holds: exit 0. The first runs the file under `OWLERY_TEST_SLOW=1`, the second slows the one test, and neither holds a command that loads the machine. The rule's paragraph in both editions, the contract and `CLAUDE.md` are unchanged since |
| Nothing of the first two `## Removes` rows stands | `frame/design.md` *Removes* | `git grep -nE "stands through a later launcher\|whatever the holder left running\|vitest goes on" -- . ':!agentory'`, and the two test files read | holds: the case and the assertion are gone. A sample by the words. The three other rows are phase 5's, which the third block's inspection read |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2109: a run of one built-app file ended with `SIGTERM` to the launcher, while a case holds an app open, leaves no process whose environment or arguments name the run's folder, and the same for `SIGHUP` | `apps/desktop/scripts/test-in-electron.mjs#hearSignals`, `#main`, `apps/desktop/scripts/suite-ends.mjs#endRunProcesses` | holds, and the probe shows it for both. The item is read of what the run leaves, as the issue's text calls them "the processes of its own run". A person's program that names the folder in its arguments goes on |
| #2109: the processes of another run beside it are left alone | `apps/desktop/scripts/suite-ends.mjs#runProcesses` | holds in the probe |
| #2109: a case holds both | `apps/desktop/test/suite-ended-runs.test.ts`, "leaves no process of its own at", for `SIGTERM`, `SIGHUP` and `SIGINT` | holds: over stand-ins for an app and its daemon, with a run beside, and red without the change |
| #2109: the processes are found by the run's folder and never by a program's name, after vitest has ended and before the folder goes and the slots free | the same modules | holds |
| #2109: the workers, then the apps, then the daemons, since an app that still runs starts a new daemon | `apps/desktop/scripts/suite-ends.mjs#endPicked` | holds: a parent is signalled before what it started, so in the probe the worker, the app and the daemon got their signals in this order. One reading signals them all, and it reads again until none is left, so a daemon an app starts at its end is ended too |
| #2109: a bound, and a decision on the interrupt from the terminal | `WITHIN_MS` and `KILL_AFTER_MS`, `ENDING` of the launcher | holds: 10 seconds, and an interrupt takes the same path |
| #2109: no daemon is left where the signal comes before a run sets its handlers or after it takes them off | `apps/desktop/scripts/test-in-electron.mjs#hearSignals`, from before the folder is made to the exit | holds |
| #620: the method says that no agent starts synthetic load on a machine other runs share | `docs/testing.md:220`, `docs/testing.ko.md:220`, rule 17 of `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` | holds |
| #620: it says what to do to probe load, a measure of the machine as it is, or a run alone | the same | holds: a slowed run of the one file, or the file as it is with the load read. A run alone is the orchestrator's |
| #620: the daemon could also refuse or flag such a command | the issue's "could" | offered, not asked. `changelog.md:41` says that nothing refuses one |

## Notes

No note.

```aicd
target: 3bab62e9e270f4bba9fb50192d28fed7f00fec74 against d588a30e96a7c38ffdf4c9cc92c73a087b4248b4
Verdict: withheld reason: `docs/testing.md:188` and `docs/testing.ko.md:188` say that the runs behind a run suspended while it holds the turn go on "each with its slots where enough are free", and `changelog.md:15` says that they start without slots "where too few slots are free", but `apps/desktop/scripts/suite-turn.mjs#takeSlots` starts each of them without slots while the suspended run holds the turn's port, however many slots are free: in a probe three runs that asked 1 slot started with none while all 4 were free. The sentences hold for a suspended holder of slots alone
```

```aicd
target: 6064b61b05d7df3992fd8e60aa7a61cc0edf2f12 against d588a30e96a7c38ffdf4c9cc92c73a087b4248b4
Verdict: cleared
```

```aicd
target: 078114138afca940be58d9902acc6869bf087761 against 7c587eea79675265d539a260b9d2b32191b9d9e9
confirms: round-6#1
Verdict: cleared
```

```aicd
target: 66b817dfbf87021e8e557864a331ea174ef43af1 against 8be89fd8c287aefb8f401a0b532d6e64f336c402
Verdict: cleared
```

```aicd
target: ebafd2171f3b630faa30aa13edc4095ee265f551 against 8be89fd8c287aefb8f401a0b532d6e64f336c402
Verdict: cleared
```
