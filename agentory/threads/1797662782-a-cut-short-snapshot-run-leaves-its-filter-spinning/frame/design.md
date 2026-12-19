# Design: a cut-short run of the snapshot's cases leaves its hanging filter spinning a core forever (#1603)

## Grounding

The tree as read at `42961237b`, `origin/release/v0.11.0`.

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Framing and research*, the rule opening **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | What produces the load is named in G1, and it stands in the repository's suite, so the work changes the filter script, and a wait or a kill of leftovers before each run is a `rejected` row of `frame/plan.md` *Alternatives considered*. |
| `docs/testing.md` *Waits*, the rule opening **A case waits on a state it can read** | The new case waits on the filter's end, which it reads by its id, and on no fixed time (*Scope* item 2). |
| `docs/testing.md` *The runs of a work item* | Phase 1's *Verified by* cell: the typecheck, the file the change is in, and one slowed run of it. |

**G1. What produces the load** (executed, `ps` on this Mac on 2026-12-19 at 15:22, and read, `apps/desktop/test/worktree-snapshot.test.ts#hangingFilter`).
- Ten processes `/bin/sh <tmp>/owlery-work-items-*/hanging-filter.sh` had run for 3 h to 4 h 40 min, each at 68 % to 79 % of a core. Each one's parent was a `git add --all` whose own parent was launchd.
- The filter script starts a process (`sleep 600`, or a `perl` that leaves git's group and sleeps 600 s) in the background, then runs `while :; do wait; done`. Once that process has ended, `wait` has no child and returns at once, so the loop spins.
- Only the cleanups of the file's `afterEach` end the filter. A run cut short before them, by a worker ended at its limit or a run stopped from outside, leaves the filter and its `git` to the machine. The `git` waits on the filter and the filter on nothing, so neither ends.
- With the 1-minute load near 190 on 10 cores, every broad gate of release 0.11.0 that ran beside these processes failed built-app files by a process left after stop (comments on #1587). Once they were ended, the next broad gate passed (`agentory/threads/1797646415-the-ledger-can-be-read-only-inside-the-app/trail/gate.md`, run at `de32134a0`).

**G2. The end the issue's first item names does not come** (read, G1). The issue's first *Done when* item asks that the filter end once the `git` that started it has exited. In every leaked case the `git` was alive, waiting on the filter, so that end never comes. The end that does come is the process the filter started: `sleep 600` and the `perl` each end within 600 s. The frame takes that end in place of the issue's.

**G3. What reads the filter** (executed, `git grep -n "hangingFilter(" apps/desktop/test` at `42961237b`): the five cases of `apps/desktop/test/worktree-snapshot.test.ts` that call `hangingFilter`, under the modes `plain`, `long-running`, `fsmonitor`, `trapped` and `escaped`. Each ends the filter by the snapshot's signal while the process it started still runs, so none waits for the filter's own end.

**G4. No other script of the suite spins** (executed, `grep -rn "while :\|while true" apps/desktop/test scripts apps/desktop/scripts` at `42961237b`). The four other loops that run forever sleep in each turn: `apps/desktop/test/chain-handover-cut.test.ts`, `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/fixtures/printer.sh`, and the stand-ins of `apps/desktop/test/daemon-resume-cases.ts` and `apps/desktop/test/daemon-panes-claude.test.ts`.

## Scope

In:

1. **The filter of `hangingFilter` waits only while the process it started runs, and ends once that process ended**, under each of the five modes. A run cut short before its cleanups leaves a filter and a `git` that end within the 600 s of the started process, and none that spins. Results: rows 1 and 2.
2. **One new case** holds row 2 under `trapped`, the mode that ignores SIGTERM, shown red against the filter at the base.
3. **The doc comment of `hangingFilter`** states the filter's end.

Out:

- The loops of G4, which sleep and cost no core.
- A sweep of leftover processes before or after a run: `frame/plan.md` *Alternatives considered*.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The snapshot's cases as at the base | Given each of the five modes, when the snapshot's signal aborts while the started process runs, then each case ends the filter and its process as at the base, at SIGTERM or at the SIGKILL after the grace. | The five existing cases of `apps/desktop/test/worktree-snapshot.test.ts`. |
| 2. A filter no cleanup reaches | Given a filter under `trapped` and its started process, when that process ends and neither the snapshot's signal nor a cleanup reaches the filter, then the filter ends on its own. | The new case (*Scope* item 2), red at the base by its wait's limit. |

## User flow

The work changes no flow a user follows: it changes one fixture of the suite.

## Data & interfaces

The work has no handover.

## What the daemon could do beyond the issue

- The daemon sees each run of the suite it launches, through the launcher's slots. At a run's end it could list the processes left under the run's temporary folders, so a leak is named at the run that made it, not hours later by its load. That is a new feature, so it is a feature proposal.

## Rule changes

- nothing
  why: the work changes one fixture, and adds no rule.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The filter's loop with no end, `while :; do wait; done` | `apps/desktop/test/worktree-snapshot.test.ts#hangingFilter` | A loop that ends once the process the filter started ended (*Scope* item 1). |

Framed 2026-12-19 by the orchestrator, before the build.
