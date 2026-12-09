# Design: #1062, R11 of `apps/desktop/test/suite-turn.test.ts` asserts which of two runs starts first

## Grounding

The tree as read at `c5433929`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The runs of a work item*, the rule that opens "A run of the launcher takes as many of the machine's slots as the files it runs at once", whose `check:` line names `apps/desktop/test/suite-turn.test.ts` | The order the launcher promises: "A run holds the turn's port only while it takes its slots, so a run that waits for many slots takes them before a later run takes one". It promises an order of taking slots and no order of starting vitest. *Scope* item 2 holds R11 to that order, and the `chosen` row of `plan.md` *Alternatives considered* keeps the launcher as it is, so no rule changes. |
| `docs/testing.md` *The runs of a work item*, the rule that opens "A phase that adds or changes a case of the layers `process`, `pty` and `app` runs its file slowed once before it hands back" | `suite-turn.test.ts` is a file of the layer `process`, so phase 1 runs it slowed once. The same rule asks a crafter who fixes a case that failed on the hosted runner to show it red first. G5 says why a slowed run cannot force R11's order, so the phase shows red by forcing the order (*User scenarios & acceptance*, the row *Either order of the starts passes*). |
| `docs/testing.md` *Waits*, the rule that opens "A case waits on a state it can read" | A wait added before R11 reads its fact would wait on a state R11 cannot read at the moment it matters (G1), so the `rejected` row for a wait or a retry stands on this rule as well as on the repository's rule that a wait answers a symptom. |

**G1. What decides which stand-in marks its start first** (read: `apps/desktop/scripts/suite-turn.mjs`, `apps/desktop/scripts/test-in-electron.mjs`, `apps/desktop/test/suite-turn.test.ts` *the launcher's slots*). The case starts three launcher runs. Run a holds `WHOLE` slots. Run b waits for `WHOLE` slots and holds the turn while it waits. Run c, of one file, waits for the turn. The case reads `c.after`, which c's stand-in writes only where `$OUT/b.started` already stands when c's stand-in reaches that line. In `suite-turn.mjs`, the function that takes the slots frees the turn's port once it holds what it asked, and returns. Only then does `test-in-electron.mjs` start vitest, here the stand-in. So once a ends, b binds its slots, frees the turn and starts its stand-in. Then c binds the turn and one free slot, frees the turn and starts its stand-in. From there two stand-in processes run side by side, and nothing of the launcher's orders b's write of `b.started` before c's test of it. The system's scheduling of those two processes decides it, and the case asserts one of its two outcomes. What produces the failure is the case's assertion, which stands in the repository. It is not the launcher, which keeps the order `docs/testing.md` promises.

**G2. A probe that forces the order each way reproduces the hosted failure** (executed). The command was `node test_tmp_r11_order.mjs <clone>/apps/desktop <scratch> 20`. It ran in the framer's scratch directory, against a `git clone --no-local` of the worktree at `c5433929` whose `node_modules` folders link the main checkout's installed ones. The probe starts the clone's real launcher three times as R11 does, with a stand-in for Electron that can sleep 1 s before its start mark, or before its test of `$OUT/b.started`. It ran on a machine of 12 cores, so `WHOLE` was 8. Its results:
- With b's start mark delayed, `c.after` was false and c said exactly the two sentences R11 expects. That is the hosted failure's value, `expected [ false, [ …(2) ] ] to deeply equal [ true, … ]`.
- With c's test delayed, `c.after` was true.
- Unforced, 20 runs gave `c.after` true in all 20.
- In all 22 runs, once both had started, b held 8 slots and c held 1, read from the holders' lines on the slot ports.

The probe's stand-in is not the case's own. It writes no `.turn` or `.wait` file, and it is written whole rather than linked to the launcher's wrapper.

**G3. Where R11 failed** (read: `gh issue view 1062 --comments`; executed: `gh run view`). On 2026-12-09 R11 failed in draft #1145's `unit (3)` job (run 48216226454 at `a2f543ed`, conclusion `failure`). It failed in #1077's `unit (2)` job in attempts 1 and 2 of run 48220434393, whose attempt 3 at `349e503f` concluded `success`. It failed in #1078's hosted run, which only the spawn prompt names. It also failed once in #1043's broad gate at `0e15d999` and passed alone. The issue records a first failure on #1030's branch on 2026-12-08.

**G4. The other cases that read one run's stand-in against another run's event are ordered by the launcher** (read: `apps/desktop/test/suite-turn.test.ts` and `apps/desktop/test/suite-turn-slots.test.ts` at `c5433929`). This is contract rule 12's class. The list was built by taking apart every read of a mark (`marked(...)`, `AFTER`) and every comparison of two runs' sentences in the two files:
- The case "ends vitest before the slots free, at a signal the launcher reads" hands b `AFTER: "a.ended"`. The launcher waits for a's vitest to exit before a's process ends and frees its slots, and b's stand-in starts only once b holds them, so `a.ended` comes first.
- Each read of a mark as absent reads a run that is blocked on a port or on its go file, which the case writes later. Such reads stand in R11, A4, R10, "starts when the holder is killed", and "leaves nothing where a waiting run is ended".
- "Of the runs started together" and "of the runs that wait, the one that holds the turn names the holder of the slots" read which run went first and accept either.
- R11 of `suite-turn-slots.test.ts` asserts the order `["second", "third"]` in one process. The second call resolves in the same turn of the event loop that frees the turn's port. The third call's bind of that port waits for an I/O event after it. That case holds the slot order at the level of the call.

So at `c5433929`, R11's read of `c.after` is the one member of the class that no code orders.

**G5. A slowed run does not reach the race** (read: `apps/desktop/test/suite-turn.test.ts`, its environment helper for the launcher runs). Every launcher run the case starts gets the case's environment with each variable that opens with `OWLERY_` taken out. So `OWLERY_TEST_SLOW=1` slows the process of the test file and neither launcher nor stand-in. The order of the two stand-ins is forced only by a delay inside one of them, as G2 does.

**G6. R11 runs on the hosted runner and on the owner's Mac** (read: `apps/desktop/scripts/layers.mjs`, the comments of its two counts; `apps/desktop/test/suite-turn.test.ts`, `ROOM`). R11 is skipped unless `WHOLE < CORES && 2 * WHOLE > CORES`. That holds on the hosted runner's 3 cores (`WHOLE` 2) and on 12 cores (`WHOLE` 8).

**G7. The size check the phase's commit meets** (executed: `wc -l`; read: `scripts/file-sizes.mjs`). `apps/desktop/test/suite-turn.test.ts` holds 593 lines, and the guide is 800 lines with a limit of 1000. A change of one case stays under both.

## Scope

1. In R11 of `apps/desktop/test/suite-turn.test.ts`, no assertion reads which of the two runs' vitest marked its start first. The run of one file no longer gets `AFTER: "b.started"`, and R11 no longer reads `c.after` (`## Removes`).
2. In their place R11 asserts the order the launcher fixes, as the row *The later run takes its slot only after the waiting run holds its slots* states. Its first claim, the row *The waiting run is not passed*, stays as it is.
3. No sentence of R11, its name among them, claims an order between the two runs' vitest starts. Today's name ends "and starts after it".
4. Out: `apps/desktop/scripts/suite-turn.mjs` and `apps/desktop/scripts/test-in-electron.mjs` do not change. The `chosen` row of `plan.md` *Alternatives considered* says why.
5. Out: the other cases of G4 and R11 of `apps/desktop/test/suite-turn-slots.test.ts` do not change, since the launcher orders what each of them reads. The stand-in's `AFTER` stays, because the case of G4's first item still reads it.
6. Out: telling, across work items, that one case fails in diffs that do not read it is not in this work. *What the daemon could do beyond the issue* proposes it for an issue of its own.

The work adds no subject, so it places no module.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| The waiting run is not passed | Given run a holds `WHOLE` slots and run b waits for `WHOLE` slots, when run c, of one file, starts while a free slot stands, then c's one sentence says it waits for the machine because `--project pty` holds the turn, b's one sentence says it waits for `WHOLE` slots, and c's vitest has not started. | R11 of `suite-turn.test.ts`, as today |
| The later run takes its slot only after the waiting run holds its slots | When a ends, both b and c start. Once c's vitest has started, b holds `WHOLE` slots and c holds one, read from the holders' lines on the slot ports. c's sentences are the wait for the turn and then "starts after … of waiting for the machine". This holds whichever vitest started first, because b takes its slots before it frees the turn and keeps them until its process ends. | R11 of `suite-turn.test.ts` |
| Either order of the starts passes | Given the order of the two stand-ins' start marks is forced each way, by delaying b's start mark 1 s and then c's start mark 1 s, the changed R11 passes both. The unchanged R11 fails under b's delay with the value `[ false, [ …(2) ] ]` of G3's hosted failures. | phase 1's forced-order runs, recorded in `trail/phases/phase-1.md` |
| Consecutive whole runs pass | The broad gate over the work item's head, and the pull request's hosted `check` runs, pass R11. The orchestrator records them on #1062, as the issue's *Done when* asks. | the orchestrator's broad gate and its reading of the hosted runs |

## Data & interfaces

The work has no handover. It changes one case, which no later phase, other program or person reads.

## What the daemon could do beyond the issue

R11 failed in four hosted runs across three pull requests and in two local broad gates, each time in a diff that did not read the case (G3). Each orchestrator and inspector reasoned that out again in its own records. The daemon sees every work item's gate records and every hosted check result on the machine. So it could keep, for each test case, the runs it failed in and whether the diff of each run reads the case's file (`node apps/desktop/scripts/tests-reading.mjs` answers that). Where one case fails in two work items whose diffs do not read it, the daemon could name it once as the case's own defect, beside the gate's record. #446 asks for part of this inside one gate: the load beside a failed case, and that the same tree passed next. Telling it across work items is wider, so the framer wrote a draft issue for the orchestrator to file. Nothing of it is cheap inside this issue's scope, since this work changes one case.

## Rule changes

- nothing
  why: `docs/testing.md` *The runs of a work item* promises the order of taking slots, which the launcher keeps and the changed R11 asserts. The work changes neither the launcher nor that rule.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| R11's assertion that the later run's stand-in found `b.started` at its start, and the `AFTER: "b.started"` it hands the later run | `apps/desktop/test/suite-turn.test.ts#R11`, the case "holds the turn while it waits for many slots, so a later run of one file waits until it has taken them, and starts after it (R11)" | No code orders the two vitest starts (G1), so the assertion pinned no promise. The order the launcher does promise lands in R11's new assertion (*Scope* item 2), and R11 of `suite-turn-slots.test.ts` holds it at the level of the call (G4). |

Framed 2026-12-09 by framer, before the build.
