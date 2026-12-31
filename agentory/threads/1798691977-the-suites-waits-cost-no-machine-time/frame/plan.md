# Implementation Plan: the suite's waits cost no machine time

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The client's wait counts its bound anew at each step of a chain (*Scope* item 1) | A chain that takes steps for ever, or a wait for something the chain never brings while it takes them, no longer runs out at 30 s | `chosen`: what fails today is the one bound over the whole chain (F1), and one function holds it. A step that does not come still fails after 30 s, and the case's limit of 60 s ends a chain that takes steps for ever and names the wait |
| The step of any chain in the newest lists counts, and not that of one work item | A case with two chains waits on for one while the other moves | `chosen`: `c.until` and `c.message` name no work item, and a second chain's stages take the machine from the first |
| A bound that the caller names holds the whole wait | A caller who names 30 s for a chain has the old wait | `chosen`: a named bound is a fact of the case, and `chain-run-bounds.test.ts` holds it. No call of `c.chain` names one but there (F3) |
| The rest after a read is at least four times the time it held the thread (*Scope* item 3) | A state that a costly read could have shown is seen up to four reads' time later | `chosen`: it makes a wait take at most a fifth of the thread; at 1 time the work beside it stayed about half as long again in the reads of 13 gits, at 4 no slowing showed (F6). Limits outside the repository that bound the number: how long the machine takes to start a git, 25 ms here under load, and so 100 ms of rest for one git and 1.4 s for 13; the hosted runner's three cores, on which both grow alike; and the 30 s bound, in which a wait of 13 gits a read still reads over 15 times |
| Only the part of a read that holds the thread counts | An async find that keeps another process busy is not slowed down | `chosen`: what is mended is the thread the daemon under test shares. The built app's reads have an interval of their own, `PAGE_POLL_MS` |
| The holder of the turn names the slots it does not need (*Scope* item 4, H1, H2) | A run that asks every slot, or more than are spare, is passed by nobody and passes nobody: *Cases left out* | `chosen`: it saves nearly all of the small runs' waits and none of the wide run's bound (F10 to F12), with no estimate of a run's time and no new process. Both halves of #2223's second *Done when* hold wherever a slot is spare |
| The holder keeps first the slots of the runs that hold the most | A holder of many slots that runs longest makes the wide run wait for it | `chosen`: the wide run can start only as the wide holder ends in any case, and small runs' slots stay out of its way. Whichever are kept, S9's bound holds |
| A run that got only some of the spare slots frees them and tries again | Two such runs can keep each other from the slots for a reading or more | `chosen`: a run that keeps a part holds slots while it waits, which is what this work ends. The turn still comes to each in its order, so none waits without end |
| How the message names the last step (S2), and what the run that passes says (H2) | A reader of the output finds other words | `left to the build`: no program reads either. `chain-run-bounds.test.ts` holds the words that stand today |
| Whether the loop over steps polls in one `until` or in one after another | None | `left to the build`: both give S1 to S4, and nothing outside `chain-stages.ts` and `chain-run.ts` sees which |
| Whether a run that waits is told of new spare slots or reads them at its next reading | A run waits up to 10 s more | `left to the build`: H2 states the most it may wait, and both hold it |
| What the before and the after gave (*Scope* item 6) | The pull request states a saving nobody measured | `left to the build`: the orchestrator writes it into the pull request's first part and reads it in `trail/phases/phase-3.md` |

## Phases

Pull request 1 (#2221) is phases 1 and 2, and pull request 2 (#2223) is phase 3. Phase 3 stands on nothing of the first two, so either pull request can merge alone. Each phase is one crafter's spawn.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A case that waits for a chain's end gives 30 s to each step of the chain and not to the whole, and a wait that runs out names the step after which nothing came. *Scope* items 1 and 2, R1, S1 to S4 | `pnpm --filter @owlery/desktop run test test/chain-run.test.ts test/chain-run-bounds.test.ts test/chain-stage-refused.test.ts` and the file of the new cases, each new case seen red against the client as it stands; then, for #2221's first promise on real chains, `test/chain-stage-questions.test.ts test/chain-handover-cut.test.ts test/daemon-prerequisites.test.ts` | |
| 2 | nothing | A wait whose read starts a git leaves the thread to the daemon it waits for. *Scope* item 3, R2, S5 to S7 | `pnpm --filter @owlery/desktop run test test/waits.test.ts test/waits-calls.test.ts` and the five files of #2221's item 3. For #2221's third promise the orchestrator takes one slowed run over phases 1 and 2 together: `OWLERY_TEST_SLOW=1 OWLERY_TEST_AT_ONCE=3,1 node scripts/test-in-electron.mjs --reporter=verbose <files>` in `apps/desktop`, over the files `git grep -lF '.chain(' -- 'apps/desktop/test/*.test.ts'` prints and the five, in parts of about twelve files, so other runs go between two parts. The files of that search hold the 48, whose list was never recorded. Bound: 150 minutes in all, 20 for a part, the wait for slots not counted; stages: the parts, then each failed file once more alone. Limits outside the repository: the Mac's 10 cores and what other sessions run on them. A part that ends at its bound is named in `gaps.md` | |
| 3 | nothing | A run of one test file starts beside a wide run that waits, on a slot the wide run does not need, and the wide run starts no later for it than its bound. *Scope* items 4 to 6, H1, H2, R3, S8 to S14 | `pnpm --filter @owlery/desktop run test test/suite-spare.test.ts test/suite-turn.test.ts test/suite-turn-slots.test.ts test/suite-line.test.ts test/suite-ended-runs.test.ts test/installed-electron.test.ts test/reader-rows.test.ts`. The before and after of *Scope* item 6: processes that call `takeSlots` of the base's module, from `git show`, and of the branch's, on ports of their own, in one mix with a wide run that holds, a wide run that waits and small runs, with the waits of each written into `trail/phases/phase-3.md`; under 5 minutes. On the real path the orchestrator starts, with the branch's launcher on the machine's own ports, a run that asks 7 slots, a second that asks 7 and a run of one file, and reads that the third starts before the second. Bound: 30 minutes; stages: the wait for the first run's slots, the three starts, their ends. Limits outside the repository: the 10 cores, and the runs of other sessions, whose older launchers name no spare slot | |

## Overlap with the release

Read 2026-12-31, each at its branch or its worktree.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #724 (worktrees `path`, `path-pr`) | `docs/testing.md` and `docs/testing.ko.md`, in another rule, the one opening "A run of the gate that fails in test files"; `chain-ignored-files.test.ts` and `chain-pull-request.test.ts`, which wait through what this work changes and which it does not edit | #2221 | Its cases then get the new waits by merging the base, and no line meets |
| #2198 (`acts-2`) | No file. Its `daemon-branch-name.test.ts` and other cases of the daemon read git inside a wait, which *Scope* item 3 governs | #2221 | Its new cases run under the new rest from their first gate on |
| #2194 and #2200 (`acts`, `acts-2`) | Nothing met | #2221 | The order of the release; no cost either way |

#2223's pull request meets none of them in a file but `docs/testing.md` and its Korean edition, in a rule no other item changes, and merges after #2221's because the issue it cites as its neighbour is the more frequent failure of a gate.

**#2224** (release 0.25.0) reads what #2223 builds. It gets easier: a set of one-file runs can hold one spare slot for all its runs and hold no wide run up by it, and where a slot is spare each wait for the machine is short, so the limit that counts it runs out less. It gets harder in one point: a set that holds a slot which the wide run keeps, or any slot while a run that asks all of them waits, is one of the runs S9 waits for, so the longest time a set may hold its slot becomes the longest time it can add to a wide run's wait.

## Operational impact

No migration, no variable, no dependency. The tests' launcher in a worktree follows the new order once that worktree has merged the base; until then it waits as before, beside launchers of the new build. This pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
