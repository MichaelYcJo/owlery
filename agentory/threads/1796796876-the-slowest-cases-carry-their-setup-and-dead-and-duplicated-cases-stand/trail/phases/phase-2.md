# Phase 2: 1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand

## What this phase found

### The class

The files past their layer's budget in H1's two runs are what this command prints over H1's records, `<scratchpad>/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/h1/test-times-1.json` and `test-times-2.json` (executed):

```
python3 -c "import json,sys; [print(n, f['file'], f['layer'], f['ms']) for n in (1, 2) for f in json.load(open(sys.argv[1] + '/test-times-%d.json' % n))['files'] if f['over']]" <h1 folder>
```

It printed, for both runs, `test/chain-judgments.test.ts` (`daemon`, 84,857 ms and 86,585 ms), `test/chain-pull-request.test.ts` (`daemon`, 80,738 ms and 82,741 ms) and `test/pr-check-gate.test.ts` (`process`, 61,526 ms and 61,250 ms). With G8's named files, #1030's `pr-check-gate.test.ts`, `chain-command-stages.test.ts`, `line-comments-view.test.ts` and `built-app-navigation.test.ts`, and #630's and #650's `chain-pull-request.test.ts`, `chain-start.test.ts`, `chain-judgments.test.ts`, `chain-handover.test.ts`, `chain-inspection.test.ts`, `chain-gate.test.ts` and `daemon-word.test.ts`, the class is eleven files. Each file's first line names its layer: seven are of the layer `daemon`, which this phase reads, and none of `pty`: `chain-judgments`, `chain-pull-request`, `chain-start`, `chain-handover`, `chain-inspection`, `chain-gate` and `daemon-word`. `pr-check-gate` and `chain-command-stages` are of `process`, and `line-comments-view` and `built-app-navigation` of `app`, for phase 3.

### The frame, judged before the build

The frame holds, and phase 2 built to it, with these findings, each judged against `frame/design.md` *Scope* item 4 and `frame/plan.md`:

- **Most of the class's time is in cases whose stages before their fact are their fact or their own roles' answers, so little of it is setup that cases share.** `chain-judgments.test.ts`'s cases each run their chain under a proofer, crafter or orchestrator their body defines, and the judgment each asserts follows those roles' own rounds and passes. `chain-start.test.ts`'s facts are the start of a chain and its stages from round 1. `chain-handover.test.ts`'s are the hand-over of issues through the daemon. `chain-inspection.test.ts` already starts from `gatedWork`, and `daemon-word.test.ts` starts no chain. The rows below give each case's grounds.
- **A case whose assertions list the stages its setup runs keeps its setup**, since *Scope* item 4 has a moved case assert each value it asserted, and a world takes those stages out of its chain's list. `chain-gate.test.ts`'s cases that assert round 1 with `kinds(...)` or `TO_ROUND_1` are such cases. That reading leaves `chain-gate.test.ts` three cases to move, and the frame may weigh whether such an assertion is the case's fact.
- **A world shared by five cases measured as a loss, and the build took it back.** `chain-pull-request.test.ts`'s five cases that `delegated` gives the merge route ran the same round 1, gate and inspection under `roles({ proofer: clean })` before their pull request stage. `a412dcb9` gave `stageWorld` a `prepare` and built that point once (`chain-delegated.ts#delegatedWorld`); in the file's run alone there its `beforeAll` took 928 ms, and the five cases gave up 86 ms of their bodies in all (1,762, 5,782, 1,114, 2,870 and 2,471 ms before against 1,571, 5,919, 1,183, 2,734 and 2,507 after). On this machine a stage on the fake adapter takes a tenth of a second or so, and those cases' time is their watch's waits. `3b525b46` took the world, the `prepare` and the helper's change back; its message says 85 ms, where the records' sum is 86. *Scope* item 4 names three grounds for setup that stays, and a world that costs more than it saves is none of them: the crafter names it for the framer to fold.
- **`daemon-word.test.ts`'s `storedWorlds` builds one world for each list of titles, seventeen lists, and each but `First name`, which three cases copy, serves one case.** Those cases call no `standing`, so phase 1's class did not hold them; the crafter's hand-back names them.
- **No limit, bound or timeout moved** (*Scope* item 5): `git diff baf1cd1f 3b525b46` changes four `world:` options of `chain-gate.test.ts` and nothing else (executed).

### H3, the files of `daemon` and `pty`, case by case

Each `Before, ms` is the case's `ms` in the `OWLERY_CASE_TIMES` record of its file's run alone at `baf1cd1f`, and each `After, ms` in its run alone at `a412dcb9`, but `chain-pull-request.test.ts`'s, at `3b525b46`. Each run is `OWLERY_CASE_TIMES=<file> OWLERY_TEST_TIMES=<file> node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, one file after another, with `sysctl -n vm.loadavg` read before each. The records stand in `<scratchpad>/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/phase-2/before/`, `after/` and `after2/` (executed). Two readings bound what the pairs compare: the runs before of `chain-start.test.ts` to `daemon-word.test.ts` ran after the crafter had given `stageWorld` its `prepare`, which no caller of those files passed, and the runs after at `a412dcb9` held that `prepare` and `delegatedWorld`, which no file but `chain-pull-request.test.ts` imports (read). A file's time alone moves by more than a second between two runs with no change of its code, as `chain-judgments.test.ts`, `chain-start.test.ts` and `chain-handover.test.ts` show below, so a case's change under a few hundred milliseconds is no reading of the move.

#### `apps/desktop/test/chain-judgments.test.ts`

| Case | Before, ms | After, ms | What left the case | Grounds |
|---|---|---|---|---|
| is not written where its target is another than ... | 194 | 190 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| commits nothing where the answer closes one finding twice, ... | 1649 | 1716 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| writes the round record back as committed where the ... | 2128 | 1997 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| stops the chain where the crafter left a finding ... | 830 | 821 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| stops the chain where a second fix pass on ... | 546 | 528 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| asks the orchestrator before the second fix pass and ... | 2031 | 1982 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| follows the orchestrator's no with its settlement of the ... | 2545 | 2606 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| fails the settlement whose answer the reader refuses, with ... | 2069 | 2067 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| asks the orchestrator again before each later fix pass, ... | 2473 | 2433 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| settles the round at the ceiling with every value ... | 2158 | 2210 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| has a crafter's two questions ruled on once the ... | 1733 | 1706 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| has a build's question ruled on where its stage ... | 657 | 668 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| goes on after a ruling during the build that ... | 746 | 743 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| has a proofer's question ruled on before the fix ... | 2042 | 2138 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| fails the stage whose asks block the reader refuses, ... | 687 | 705 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| stops a parked chain that cannot go on once ... | 1879 | 1722 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| takes in a decision the person reversed: a start ... | 3355 | 3121 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| keeps each call a role's rule refused with its ... | 1598 | 1437 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| is taken out of the record of decisions with ... | 2181 | 2288 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| stays in the record where it is the ruling ... | 2445 | 2302 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| is taken out of the record likewise where it ... | 2605 | 2537 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| asks the judgment at a chain's second finding and ... | 2650 | 2598 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| starts no orchestrator session where the settled round leaves ... | 1437 | 1526 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |
| settles the round at the next start without asking ... | 5752 | 5586 | Nothing. | Its chain runs from round 1 under roles its own body defines, a proofer, crafter or orchestrator that answers as the case's fact needs, so the stages before its judgment are those roles' answers and no other case of the file runs them the same way. |

#### `apps/desktop/test/chain-pull-request.test.ts`

| Case | Before, ms | After, ms | What left the case | Grounds |
|---|---|---|---|---|
| pushes the head the stage checked, by its id, ... | 806 | 871 | Nothing. | It starts from `clearedWork`, built once, and runs the pull request stage first. |
| follows the base round 1's record names, whatever base ... | 876 | 938 | Nothing. | Its fact is a round 1 record the case writes by hand against `release/x` before the start. |
| pushes the cleared branch to its remote and opens ... | 766 | 696 | Nothing. | It starts from `clearedWork`, built once. |
| writes the back of the inspection below the inspection ... | 1607 | 1590 | Nothing. | Its fact is the back composed from each round's records and the ledger's entries of its own chain, with the usage its roles give. |
| updates the open pull request of a branch cleared ... | 2380 | 2061 | Nothing. | It starts from `clearedWork`, built once; the change after its first pull request is its fact. |
| stores the checks its read of the pull request ... | 1649 | 1591 | Nothing. | It starts from `clearedWork`, built once. |
| runs no stage and calls no gh where the ... | 952 | 889 | Nothing. | It starts from `clearedWork`, built once. |
| opens no pull request and pushes nothing where the ... | 2066 | 2037 | Nothing. | Each of its four starts copies a world at the stage its arm needs: `givenWork`, `gatedWork` twice and `builtWork`, the last for a routing the case writes before round 1. |
| pushes nothing more and calls gh no more where ... | 4574 | 4355 | Nothing. | It starts from `clearedFailingLater`, built once. |
| stops the chain where the stage fails, with a ... | 477 | 469 | Nothing. | It starts from `clearedWork` through `failing`, built once. |
| stops the chain where gh fails at the list ... | 1859 | 1766 | Nothing. | It starts from `clearedWork` through `failing`, built once. |
| stops the stage, pushes nothing and calls no gh ... | 656 | 621 | Nothing. | It starts from `clearedWork`, built once. |
| merges, with no client connected, the cleared pull request ... | 1762 | 1672 | Nothing. | Its setup, round 1, the broad gate and the inspection on the merge route `delegated` gives, is the one four other cases of the file run before their pull request stage. A world that held it, `chain-delegated.ts#delegatedWorld` at `a412dcb9`, took 928 ms in its `beforeAll` in the file's run alone there, and the five cases gave up 86 ms of their bodies in all, so `3b525b46` took the world back, and the case builds its chain again. Its After is that commit's run. |
| merges nothing the person delegated while the commit of ... | 5782 | 6085 | Nothing. | Its setup, round 1, the broad gate and the inspection on the merge route `delegated` gives, is the one four other cases of the file run before their pull request stage. A world that held it, `chain-delegated.ts#delegatedWorld` at `a412dcb9`, took 928 ms in its `beforeAll` in the file's run alone there, and the five cases gave up 86 ms of their bodies in all, so `3b525b46` took the world back, and the case builds its chain again. Its After is that commit's run. |
| makes no merge where git cannot name the base ... | 1114 | 1244 | Nothing. | Its setup, round 1, the broad gate and the inspection on the merge route `delegated` gives, is the one four other cases of the file run before their pull request stage. A world that held it, `chain-delegated.ts#delegatedWorld` at `a412dcb9`, took 928 ms in its `beforeAll` in the file's run alone there, and the five cases gave up 86 ms of their bodies in all, so `3b525b46` took the world back, and the case builds its chain again. Its After is that commit's run. |
| keeps on the pull request the hold of a ... | 2870 | 2809 | Nothing. | Its setup, round 1, the broad gate and the inspection on the merge route `delegated` gives, is the one four other cases of the file run before their pull request stage. A world that held it, `chain-delegated.ts#delegatedWorld` at `a412dcb9`, took 928 ms in its `beforeAll` in the file's run alone there, and the five cases gave up 86 ms of their bodies in all, so `3b525b46` took the world back, and the case builds its chain again. Its After is that commit's run. |
| merges nothing from the person's change away from the ... | 2471 | 2396 | Nothing. | Its setup, round 1, the broad gate and the inspection on the merge route `delegated` gives, is the one four other cases of the file run before their pull request stage. A world that held it, `chain-delegated.ts#delegatedWorld` at `a412dcb9`, took 928 ms in its `beforeAll` in the file's run alone there, and the five cases gave up 86 ms of their bodies in all, so `3b525b46` took the world back, and the case builds its chain again. Its After is that commit's run. |
| starts no chain again where the watch stores the ... | 2644 | 2734 | Nothing. | Its destination is the pull request, not the merge `delegatedCleared` holds, and its `noted` roles count the sessions from round 1. |
| commits at once the person's change in the work ... | 2232 | 2059 | Nothing. | Its inspector answers its second inspection when the case lets it, so its chain runs under roles of its own from round 1. |
| sends no merge while the person's change of the ... | 4216 | 4256 | Nothing. | Its inspector is the case's own, as the case above. |
| sends no merge from a read of the watch ... | 2798 | 2719 | Nothing. | Its inspector counts its inspections from the first, under the case's own roles. |
| holds the merge the person chose in the form ... | 385 | 605 | Nothing. | Its route is `left`, which the orchestrator's judgment answers under the case's own roles, and its assertions list the stages from the judgment. |
| finds gh on the PATH of the broad gate's ... | 822 | 814 | Nothing. | It starts from `clearedWork`, built once. |

#### `apps/desktop/test/chain-start.test.ts`

| Case | Before, ms | After, ms | What left the case | Grounds |
|---|---|---|---|---|
| runs two rounds, one fix pass, the broad gate ... | 1878 | 1769 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| stops before a stage where the committed `Models` row ... | 445 | 453 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| reads the branch again once the chain rests, and ... | 2017 | 1881 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| starts the sessions that wait for the machine in ... | 1803 | 1736 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| goes on with no client connected: the chain is ... | 1542 | 1606 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| ends each stage's process before the next stage starts: ... | 1603 | 1571 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| lists a stage's session with its prompt and no ... | 1408 | 1301 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| commits no person's word by itself while the chain ... | 1972 | 1965 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| starts no stage where the worktree left the work ... | 371 | 378 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| reads round 1 against the commit the branch was ... | 1396 | 1323 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| reads round 1 against the commit the branch was ... | 1593 | 1465 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| starts only once a commit of a person's word ... | 2052 | 1942 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| sends every client the lists that carry the chain ... | 1332 | 1231 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| reads where the worktree stands with one git process ... | 1243 | 1213 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| starts only once a rename of the branch that ... | 2551 | 2497 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| starts no stage in a work item that was ... | 452 | 477 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| starts a chain stored running again at the daemon's ... | 4155 | 3960 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| parks a running chain where the record holds an ... | 469 | 442 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |
| keeps the newest stages of a chain, as many ... | 3028 | 2934 | Nothing. | Its fact is the start of a chain on a built work item and what each stage from round 1 does, so round 1 is the fact and no setup. |

#### `apps/desktop/test/chain-handover.test.ts`

| Case | Before, ms | After, ms | What left the case | Grounds |
|---|---|---|---|---|
| runs the frame, the build of its one phase, ... | 1139 | 1123 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| runs the judgment of a route left to the ... | 1565 | 1512 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| names the framer and the crafter in its routing, ... | 2373 | 2271 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| rests the first work item after its frame while ... | 1502 | 1489 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| stops both chains of a hand-over of two issues ... | 896 | 810 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| starts a parked chain once where the request is ... | 1676 | 1638 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| starts the work item that rested on the hold ... | 2001 | 1883 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| stops a chain the batch's answer cannot start, with ... | 516 | 574 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| commits the orchestrator's choice easiest to undo with its ... | 1139 | 1066 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| leaves each action a build's answer prepares as a ... | 3066 | 3097 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| marks an edit of an ignored `.env` file a ... | 1054 | 1032 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| marks an edit of an ignored `.env` file by ... | 632 | 544 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| marks once the edit of an ignored `.env` file ... | 1011 | 983 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| stops the chain of the hand-over whose build fails, ... | 1090 | 1026 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| commits a fold of the kind `fold`, runs the ... | 2201 | 2199 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| commits a fold of no finding and runs the ... | 1733 | 1790 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| asks no second fold for the round where a ... | 2123 | 2025 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| ends at the daemon's close a wait that a ... | 442 | 419 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |
| starts the next stage at once when a headless ... | 1161 | 988 | Nothing. | Its setup is the hand-over of the issues through the daemon under its own roles, the first act its assertions read. |

#### `apps/desktop/test/chain-inspection.test.ts`

| Case | Before, ms | After, ms | What left the case | Grounds |
|---|---|---|---|---|
| stops the chain where the inspector withholds: the inspection ... | 1424 | 1366 | Nothing. | It starts from its file's world, `gatedWork` or `pairWork`, built once, and its chain's first stage is the act it asserts. |
| writes no verdict of an answer it cannot take, ... | 1007 | 933 | Nothing. | It starts from its file's world, `gatedWork` or `pairWork`, built once, and its chain's first stage is the act it asserts. |
| writes no verdict where the daemon was given no ... | 343 | 319 | Nothing. | It starts from its file's world, `gatedWork` or `pairWork`, built once, and its chain's first stage is the act it asserts. |
| refuses an inspector's write by the inspector's grant and ... | 987 | 1026 | Nothing. | It starts from its file's world, `gatedWork` or `pairWork`, built once, and its chain's first stage is the act it asserts. |
| has the question of an undecided verdict ruled on ... | 1263 | 1216 | Nothing. | It starts from its file's world, `gatedWork` or `pairWork`, built once, and its chain's first stage is the act it asserts. |
| leaves the step the orchestrator rules on an inspector's ... | 1256 | 1162 | Nothing. | It starts from its file's world, `gatedWork` or `pairWork`, built once, and its chain's first stage is the act it asserts. |
| rules on the first two undecided verdicts of an ... | 2089 | 2175 | Nothing. | It starts from its file's world, `gatedWork` or `pairWork`, built once, and its chain's first stage is the act it asserts. |
| fails the stage of an inspector that answers `undecided` ... | 2455 | 2342 | Nothing. | It starts from its file's world, `gatedWork` or `pairWork`, built once, and its chain's first stage is the act it asserts. |
| reads a chain an earlier build stored as reviewed ... | 790 | 767 | Nothing. | It writes by hand on `pairWork`, built once, the records of a chain an earlier build stored, which is its fact. |
| sends the inspection its stages committed once the chain ... | 966 | 951 | Nothing. | It starts from its file's world, `gatedWork` or `pairWork`, built once, and its chain's first stage is the act it asserts. |

#### `apps/desktop/test/chain-gate.test.ts`

| Case | Before, ms | After, ms | What left the case | Grounds |
|---|---|---|---|---|
| runs the repository's command once the rounds settle and ... | 4105 | 4045 | Nothing. | It starts from `settledWork`, built once, and runs the gate first. |
| stops the chain where the command exits with another ... | 1687 | 1672 | Nothing. | Its world is its own, phase 1's H2 row: it asserts its command's text in the stage; and its assertions list round 1 among the stages. |
| ends the command at a client's stopGate: the shell ... | 570 | 539 | Nothing. | Its world is its own, phase 1's H2 row: it asserts its command's text in the stage. |
| runs one broad gate at a time across repositories: ... | 1775 | 1637 | Nothing. | Its world is its own, phase 1's H2 row: it asserts its command's text and reads `apart`; its assertions list round 1 among the stages. |
| runs a broad gate that failed while the machine ... | 1462 | 1382 | Nothing. | Its world is its own, phase 1's H2 row: it asserts its command's text; its assertions list round 1 among the stages. |
| stops the chain as before where the gate failed ... | 763 | 607 | Nothing. | Its assertions list round 1 among the stages (`kinds(once)`), and its world `givenApart` holds two repositories apart, which no settled world of the file does. |
| ends the ask of a gate that waits and ... | 2086 | 1983 | Nothing. | Its world is its own, phase 1's H2 row; its assertions list round 1 among the subjects and stages. |
| ends the command at its time limit, and records ... | 1710 | 1472 | Nothing. | Its world is its own, phase 1's H2 row: it asserts its command's text. |
| keeps what first stopped a command as what ended ... | 2833 | 2532 | Round 1 under the proofer that finds nothing: the case copies `givenSettled` in place of `givenWork`. | Its assertions read the gate's stage, its output, the ledger's gate entries and the processes, and no stage before the gate; the round under `roles({ proofer: clean })` is `stageWorld`'s `settled`. |
| refuses a start where the worktree's config.json names no ... | 168 | 160 | Nothing. | Its world is its own, phase 1's H2 row, and it starts no stage. |
| starts no command where the key lost its command ... | 699 | 665 | Nothing. | Its fact is the crafter's fix pass that takes the key out, so round 1, the pass and round 2 are its fact. |
| starts no command where the head moved, or a ... | 1167 | 1071 | Nothing. | Its assertions list round 1 among the stages (`kinds(chain)`). |
| keeps what the newest run printed in place of ... | 2400 | 2272 | Nothing. | Its assertions list round 1 among the stages, and its third run follows a round 2 its own change owes. |
| gives the command `OWLERY_GATE_NOTES`, a file that does not ... | 1198 | 1118 | Nothing. | Its assertions list round 1 among the stages and the subjects (`TO_ROUND_1`). |
| keeps the last characters of a longer output, as ... | 323 | 199 | Round 1 under the proofer that finds nothing: the case copies `givenSettled` in place of `givenWork`. | Its assertions read the gate's stage, its output, the ledger's gate entries and the processes, and no stage before the gate; the round under `roles({ proofer: clean })` is `stageWorld`'s `settled`. |
| ends a running command where the daemon closes: the ... | 591 | 555 | Nothing. | Its world is its own, phase 1's H2 row; its assertions read the round in the stored chain's stages. |
| ends a running command where the work item is ... | 773 | 521 | Round 1 under the proofer that finds nothing, in each of its two starts: the case copies `givenSettled` in place of `givenWork`. | Its assertions read the gate's stage, its output, the ledger's gate entries and the processes, and no stage before the gate; the round under `roles({ proofer: clean })` is `stageWorld`'s `settled`. |
| runs, on a copy of a world whose rounds ... | 1745 | 1755 | Nothing. | It starts from `givenSettled`, built once: the helpers' own case of phase 1. |
| runs `lint` and then the broad gate as two ... | 2165 | 2135 | Nothing. | Its case merges a module onto the branch after the build, so round 1 reads a head no world of the file holds, and its assertions list round 1 among the stages. |
| stops the chain with a sentence that names `lint` ... | 2260 | 2311 | Nothing. | As the case above: a module merged after the build, and round 1 among the asserted stages. |

#### `apps/desktop/test/daemon-word.test.ts`

| Case | Before, ms | After, ms | What left the case | Grounds |
|---|---|---|---|---|
| commits a reversal where no session of the work ... | 260 | 259 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| commits a step the person marked taken as their ... | 163 | 163 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| rewrites the `Branch` row of the work item's `routing.md` ... | 371 | 371 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| waits at its close for a rename of the ... | 518 | 527 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| refuses a rename of the branch while the work ... | 768 | 763 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| refuses a reversal and an answer where the worktree ... | 218 | 243 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| refuses a reversal and an answer for a work ... | 114 | 115 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| commits nothing where the worktree leaves its branch after ... | 228 | 224 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| takes the words of one worktree in the order ... | 166 | 166 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| waits at its close for a word whose worktree ... | 108 | 106 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| leaves the record written and not committed while the ... | 1104 | 1092 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| makes the commits of one worktree one after another, ... | 254 | 259 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| says in the log why a record that git ... | 96 | 96 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| answers `done` and keeps the record written where the ... | 1030 | 1066 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| commits the routing a batch's answer rewrote with the ... | 623 | 519 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| says a word waits for nothing while its first ... | 193 | 342 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| ends a commit whose `pre-commit` hook never ends at ... | 2420 | 2397 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| ends at its close a commit under way whose ... | 759 | 731 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| commits at a daemon's start a word whose commit ... | 369 | 256 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |
| commits nothing for the blocks a stage wrote: a ... | 1082 | 1172 | Nothing. | It starts no chain: its setup is the stored work items of `stored([...])` or `noBranch`, its file's worlds built once, and its fact begins at its first word. |

#### The class's files alone, before and after

| File | Before, s | After, s | Bodies before, s | Bodies after, s | Hooks before, s | Hooks after, s | Load |
|---|---|---|---|---|---|---|---|
| `chain-judgments.test.ts` | 51.8 | 50.6 | 46.4 | 45.6 | 4.8 | 4.4 | 2.56, 5.08 |
| `chain-pull-request.test.ts` | 50.6 | 49.9 | 45.8 | 45.3 | 4.3 | 4.1 | 2.78, 2.80 |
| `chain-start.test.ts` | 34.6 | 33.2 | 31.3 | 30.1 | 2.7 | 2.6 | 3.04, 3.29 |
| `chain-handover.test.ts` | 30.5 | 29.5 | 27.3 | 26.5 | 2.6 | 2.5 | 3.02, 2.88 |
| `chain-inspection.test.ts` | 15.5 | 14.9 | 12.6 | 12.3 | 2.3 | 2.2 | 3.15, 2.65 |
| `chain-gate.test.ts` | 34.8 | 32.6 | 30.5 | 28.6 | 3.7 | 3.4 | 3.26, 2.71 |
| `daemon-word.test.ts` | 12.7 | 12.7 | 10.8 | 10.9 | 1.3 | 1.3 | 3.38, 2.83 |

`chain-gate.test.ts`'s three moved cases gave up 677 ms of their bodies in all (2,833, 323 and 773 ms before against 2,532, 199 and 521 after), and they copy `givenSettled`, which phase 1 built for the file, so the file builds no world more. No file of phase 2's part of the class stands past its layer's budget of 60 s alone, before or after.

### Each `beforeAll`, measured (A4)

Phase 2 adds no world that stands at its last commit. The `beforeAll` entries of the class's files in their runs alone after, by the worlds each file declares in order, in milliseconds (executed): `chain-judgments`: `builtWork` 105, `gatedWork` 611. `chain-pull-request`: `builtWork` 103, `clearedWork` 948, `gatedWork` 586, `clearedFailingLater` 933, `givenWork` 99, `mergedWork` 106. `chain-start`: `builtWork` 104, `givenWork` 97, `pairWork` 148. `chain-handover`: `otherWork` 127, `noGate` 105. `chain-inspection`: `gatedWork` 712, `pairWork` 151. `chain-gate`: `builtWork` 103, `settledWork` 417, `pairWork` 149, `givenWork` 96, `givenSettled` 426, `givenApart` 194. `daemon-word`: eighteen entries from 55 ms to 94 ms, its `storedWorlds` and `noBranch`. The world taken back, `delegatedWorld`, took 928 ms. Each stands under the default hook limit of 10 s on this machine; the hosted runner's figures are the orchestrator's, as A4 states.

### What each move keeps, and the mutants

The three cases of `chain-gate.test.ts` change only their `world:` option, from `givenWork` to `givenSettled`, two worlds that phase 1 built with the same `gate: GATE_GIVEN` and that differ by round 1 under `roles({ proofer: clean })`, the roles each case gives. Read against their bodies: "keeps what first stopped a command ..." asserts the chain's sentence, the newest stage's kind, state and exit code, the ledger's gate entries and the processes; "keeps the last characters ..." the kept output; "ends a running command where the work item is archived ..." the sentence, the processes, the kept output, the loss and the delete. None reads round 1, its record or a stage's count (read). A move of a world adds no behaviour, so no mutant is owed for it.

The world taken back was mutated at `a412dcb9`, before it went, through `agentic mutate` with each run's output kept (executed): `delegatedWorld` built with no `delegate` (`return stageWorld("cleared", ["Merged work"]);`) turned four of its five cases red, and the `prepare` call of `stageWorld` taken out did the same. "makes no merge where git cannot name the base ..." stayed green under both: it asserts that no merge is made and the pull request's base, which `delegated` writes in the case whatever its world's route holds.

### The phase's runs

Each run below is the crafter's, in `apps/desktop`, and each passed (executed).

- **The listing.** From the top, `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-gate.test.ts`, the one path `git diff --name-only baf1cd1f 3b525b46` prints, printed `chain-gate.test.ts`, `citations.test.ts` and `file-sizes.test.ts`; at `3b525b46` the three ran as `node scripts/test-in-electron.mjs <files>`: `3 passed`, `44 passed`.
- **One case alone.** `node scripts/test-in-electron.mjs test/chain-gate.test.ts '--testNamePattern=keeps the last characters of a longer output'` at `3b525b46`: `1 passed`.
- **Slowed.** `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-gate.test.ts` at `3b525b46`: `20 passed`.
- **The typecheck.** `pnpm run typecheck` before each commit, last at `3b525b46`.
- **The class alone, before and after**, the runs H3's tables read; every exit 0. `chain-gate.test.ts`'s run after at `a412dcb9` ran the code `3b525b46` holds for it, since `3b525b46` changed only `chain-run.ts`'s unused `prepare`, `chain-delegated.ts` and `chain-pull-request.test.ts` (read).
- **Not run:** the broad gate, which contract rule 2 gives the orchestrator; `gaps.md` `## Not verified` names it.
