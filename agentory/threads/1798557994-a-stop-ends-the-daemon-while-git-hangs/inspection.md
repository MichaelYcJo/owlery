# Inspection: 1798557994-a-stop-ends-the-daemon-while-git-hangs

`<clone>` is a clone of the audited commit in this inspection's scratch folder, `<run>` is `node scripts/test-in-electron.mjs` in its `apps/desktop`, and each break is made by `agentic mutate` in the clone. The gate's run at the audited commit passed (`trail/gate.md`).

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The three cases of the built daemon are red without this work | `trail/phases/phase-1.md`, "The new cases seen red" | `OWLERY_BACKGROUND=1 <run> test/daemon-stop-hangs.test.ts` with `apps/desktop/src` at the base `e55956324` | holds: 3 failed, two with "Owlery's background process did not stop", one with "does not answer" and "Force Quit" |
| The limit waits for a git that deletes, names what it ended, and kills the process over a file request | `trail/phases/phase-1.md`, "The mutants" | `apps/desktop/src/daemon/stop-limit.ts` with `deleted === null ? 0 : deletedWaitMs - deleted` to `0`, `stopped.length > 0 \|\| cutAfterMs` to `cutAfterMs`, and `if (filesAtWork()) kill();` to `if (false) kill();`; `<run> test/stop-limit.test.ts --bail 1` | holds: 3 red, each in the case that names the fact |
| The end of the reads spares a git that deletes and notes what it ended | `trail/phases/phase-1.md`, "The mutants" | `apps/desktop/src/daemon/under-way.ts` without `one.deletes()` in `endReads`, and without `stopped.add(one.name)`; the same cases | holds: 2 red |
| The end of the reads at the close is held by the settle's case | `trail/phases/phase-1.md`, run E | `apps/desktop/src/daemon/daemon.ts`, `setTimeout(endReads, ` to `setTimeout(() => {}, `; `<run> test/daemon-stop-reads.test.ts -t "commits nothing of a settle"` | holds: red, the close never ended |
| `round-1#1`: the case hangs the records' own `git add`, and holds the undo | `trail/rounds/round-1.md`, finding 1 | `apps/desktop/src/daemon/daemon-creation.ts`, the undo's call of `removeBranch` to `null`; `<run> test/daemon-stop-reads.test.ts -t "takes a creation from an issue back"` | holds: red, a branch beside `main` stands |
| `round-1#2`: a clone that starts once the reads are over is ended, and a case opens that window | `trail/rounds/round-1.md`, finding 2 | `apps/desktop/src/daemon/worktree-setup.ts`, `cloned` without its look at `ended.aborted`; `<run> test/stop-reads.test.ts -t "starts as the reads are ended"` | holds: red, the copy never ended |
| `round-1#3`: a git that has to answer has the suite's bound, and the clock is read before the removal ends | `trail/rounds/round-1.md`, finding 3 | `<run> test/daemon-stop-reads.test.ts test/stop-reads.test.ts -t "commits nothing of a settle\|is ended with the sentence that says why"`, with `sleep 2.5` before each git that `test/hanging-hook.ts#gitThat` passes on after the one that hung; `apps/desktop/test/stop-limit.test.ts:91` read | holds: 2 passed, where each git took longer than the 2 seconds that failed them |
| `round-1#4`, the removal of a settle's worktree | `trail/rounds/round-1.md`, finding 4 | `apps/desktop/src/daemon/github.ts`, `deletes` to `() => false`; `<run> test/stop-reads.test.ts -t "settle worktree to its own limit"` | holds: red, the removal was killed |
| `round-1#4`, the fetch | `trail/rounds/round-1.md`, finding 4 | `apps/desktop/src/daemon/worktree-bases.ts`, `kill` to `() => {}`; `<run> test/worktree-bases.test.ts -t "is killed at the bound"` | holds: red |
| `round-1#5` and `round-1#6`, fixes of the records | `trail/rounds/round-1.md`, findings 5 and 6 | read: `frame/design.md` *Cases left out*, `frame/plan.md` phases 2 and 4, `gaps.md`, `changelog.md` | holds: the row reads built by the second pull request, and both sentences stand as the round wrote them |
| *A small change*, the first judged clause, over the commits after round 1 | `frame/plan.md` *Judgments of the run* | the row of `round-1#2` | holds: the one changed behaviour has a case that is red without it |
| *A small change*, the second judged clause | `frame/plan.md` *Judgments of the run* | read: `git diff dab044561..HEAD -- apps` | holds: no message, stored file or field changes |
| Where git removes no worktree, a stop ends sooner than the 15 seconds the app waits | `docs/architecture.md:104`, `docs/architecture.ko.md:104` | a probe of the built daemon in `<clone>`: a person's settle whose plan is read again at the press, `stopDaemon` once its first awaited read runs, and then a `git rev-parse --verify` of `apps/desktop/src/daemon/settle.ts#git` that does not end | does not hold: `stopDaemon` gave "Owlery's background process did not stop" after 15.0 s, the process was alive with that git as its only child, and no git removed a worktree |
| A close that is not cut leaves no git of the daemon's at work, and ends the ones that hang | `docs/architecture.md:65`, `docs/architecture.ko.md:65` | a probe of the built daemon in `<clone>`: `planSettle`, whose first git, `git rev-parse --is-inside-work-tree` through `apps/desktop/src/daemon/bounded-git.ts`, hangs, and `stopDaemon` then | does not hold: the daemon was gone after 0.1 s with no line of what it ended, and that git still ran 5 s later, with nothing left that would end it |

The first row of *Removes* in `frame/design.md` is gone from both editions of `docs/architecture.md`. The second row is phase 3's.

## The change against the issue

This is the first of two pull requests and closes no issue. The cut is a row of 2026-12-30 in `frame/plan.md` *Judgments of the run*, by `CLAUDE.md` *Work items across sessions and machines*, and `changelog.md` *What to know* names what is left.

| Item of the issue | Read against | Result |
|---|---|---|
| A stop the person asks for ends the daemon within a bound, also while a git read of an act hangs | `apps/desktop/src/daemon/stop-limit.ts` `stopWithin`, `apps/desktop/src/daemon/daemon.ts` `close`; `apps/desktop/test/daemon-stop-hangs.test.ts` | holds for the read the issue ran, a push's `git check-ignore`, and for each read that does not hold the daemon's thread. A read of a settle's plan and of a release that closes is left to the second pull request |
| The next daemon opens on the run folder | the same cases | holds in the same reads: the next daemon answers, and the push goes through |
| Whatever asks it to end: the two menu items, an update, the idle exit | `apps/desktop/src/daemon/main.ts` `stop`, which every cause passes; `apps/desktop/test/daemon-stop-reads.test.ts` (S2, S3) | holds |
| "as on a network folder that is gone" | `changelog.md` *What to know*, `gaps.md` *Not done* | left to the second pull request, with #2173, where the folder does not answer the daemon itself |
| A case holds it with a git that hangs | `apps/desktop/test/daemon-stop-hangs.test.ts` | holds: the real git on a named pipe, red at the base |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` *Rule changes*, the fifth row, "which is longer than a stop takes where git removes no worktree" | the same sentence as the one this verdict names, and false in the same case. `trail/phases/phase-1.md` *Departures from the frame* says that this row was changed for a call that holds the thread, and it was not |
| `trail/rounds/round-1.md`, the closes of findings 1 to 4 | the fix changed four test files, and no `answer:` holds the line `Cases that drive another program:`. The changed cases were read here, and each act waits for its state |

```aicd
target: f6560c58073153032dfa801dc9b74e21a146a4b2 against e55956324e6f41f95d992bf748c3430af18df681
confirms: round-1#1
confirms: round-1#2
confirms: round-1#3
confirms: round-1#4
confirms: round-1#5
confirms: round-1#6
Verdict: withheld reason: ground (b), sentences of the diff that HEAD contradicts, written by the build. (1) `docs/architecture.md:104` says that the app's 15 seconds are "longer than a stop takes where git removes no worktree", and `docs/architecture.ko.md:104` that the daemon ends before them "git이 워크트리를 지우는 중이 아니면"; a stop during a person's settle whose plan's git hangs (`apps/desktop/src/daemon/settle.ts:111`) removes no worktree and outlasted the 15 seconds in the probe, as line 34 of both editions says of a call that holds the daemon's thread, so both sentences owe that second exception. (2) `docs/architecture.md:65` and `docs/architecture.ko.md:65` say that the close leaves no git at work and ends the ones that hang, and that a close that is not cut waits until each process has exited; `apps/desktop/src/daemon/daemon.ts#Daemon.close` waits for no plan of a settle (`apps/desktop/src/daemon/daemon-settle.ts#planSettle`), and `apps/desktop/src/daemon/stop-limit.ts#stopWithin` ends the process without a look at what `under-way.ts` still lists, so the probe's hung git of a plan outlived the daemon: either the stop ends what is still listed before it exits, or the sentences and the header of `apps/desktop/src/daemon/under-way.ts` name what is left
```
