# Implementation Plan: the suite tests nearly everything through a running daemon or app (#1011)

## Technical context

The tree as read at `b2f41bde`.

- `scripts/gate.mjs`, `scripts/gate-reruns.mjs` and `scripts/gate-slowed.mjs`: the broad gate, its runs alone of a failed file and its slowed runs. What they read of the load today is `frame/design.md` G10.
- `apps/desktop/test/repository-gate.test.ts`, `apps/desktop/test/gate-reruns.test.ts` and `apps/desktop/test/gate-slowed.test.ts`: the `process` files that run the gate's scripts on stand-in repositories.
- `apps/desktop/measurements/suite-times.md`: the measured runs, whose table under *The runs* gives H2 its columns.
- `docs/testing.md` and `docs/testing.ko.md`, with the operations of #970's and #977's designs: the policy the operations of `frame/design.md` *Rule changes* change, placed in memory by G15.
- The ground of the cut, which the later work items build on: G1 to G9 of `frame/design.md`.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The issue is cut into six work items, each a pull request that merges alone, in this order: (1) the gate's load, the rules, the measured runs before and the sorting's form, which is this work item; (2) the chain's `pty` files, sorted and moved, with no source change; (3) the daemon's `pty` files, the work items with no pane and #1008's clears; (4) the splits of `frame/design.md` G6, with their cases; (5) the `process` and built-app files, with #1009's case; (6) the dead and useless cases, the measured run after, #630 and #650. Each later one is framed when it starts, from G1 to G9 | A later work item is never started, and the issue stays open with its first part alone done. | chosen: one pull request over more than a hundred test files and five units of the daemon gives its rounds more than they converge on, and its gate would run slowed every file it touches, as #977's ran 171 (read: the gate's output of G1, its line "reaches 171 files of the layers process and pty"). The order puts first what costs least for what it saves: (1) is three files of scripts and lowers each later gate's chance of a failure under load; (2) changes no source and by G3 and G8 holds the most seconds. #1011 stays open until (6) merges, and `frame/questions.md` Q1 puts the cut and each one's release to the owner. |
| One work item builds all six parts on this branch | The branch lives across releases, merges the base at each, and every merge that touches code runs its gate again. | rejected: `CLAUDE.md` *A heavy check runs where its input changed* is written against that cost. |
| The pane-less work item comes first | It is built first and the suite's time barely moves: a pane costs 22 ms and a creation 100 ms more than a world's copy (G4), under 20 s of the `pty` layer's 1,716 s. | rejected as the first: it stays in work item (3), where it also makes a pane something a case asks for. |
| The gate keeps reading no load, and the daemon's runner alone orders the machine | A session outside a pane has no runner, so its gate starts into any load, as #977's did (G10). | rejected |
| The gate's wait stands in `scripts/gate.mjs`, before the whole run and before each slowed run, at the daemon's own figures: the load at or under the cores, read every 5 seconds, for 10 minutes at most | The 1-minute load falls slowly after another run ends, so a gate that starts just after one waits up to about a minute though the machine is free. | chosen: a minute's wait costs less than one failed gate of about 20 minutes, and the figures are the ones `apps/desktop/src/daemon/machine-turns.ts` already holds a second run to, so a person meets one rule in a pane and outside one. |
| The wait stands in the launcher's turn, `apps/desktop/scripts/suite-turn.mjs`, so each agent's narrow run waits too | A phase's run of one file waits up to 10 minutes on a machine that other sessions keep loaded, in every phase and fix pass. | rejected: a narrow run of a few files takes few cores, and its failure costs a rerun of those files. |
| The gate lowers Vitest's workers where the machine is loaded | Fewer workers lengthen the run under the same load, and a case that waits on a state still shares the cores. | rejected: no measurement shows it passes where the wait does not, and the run would no longer be the one `check` runs. |
| The gate's reading of the load stands in a module of its own, `scripts/gate-load.mjs` | - | chosen: the reading is one subject, the gate's script is the root that orders its runs, and `scripts/gate-reruns.mjs` answers for the runs alone. `gate-reruns.mjs` exports the load for its note today and `scripts/gate.mjs` imports it there (read), so that export moves to the new module and both read it there. |
| The reading is added to `scripts/gate-reruns.mjs`, which holds `load` now | That file would answer for two subjects, the runs alone and the machine's load, and `scripts/gate.mjs` would import the wait from the reruns. | rejected |
| The whole verification keeps a figure, raised to today's run | The suite grows past it again, and passing it says nothing of whether the growth is warranted, which is the owner's point (issue #1011, *The owner's words*, 2026-12-07). | rejected |
| The whole verification has no fixed figure, and a work item that grows a file past its budget says what the growth checks | With no figure, nothing names a suite that doubles in small steps. | chosen: the reporter still names each file past its layer's budget in every run, each release's measured run stands beside the last in `suite-times.md` (H2), and the rule asks the grounds at the change that adds the seconds, where review reads them. The other rows of *The budget* stay: each is read from one whole run, and this work item changes none of what they measure. |
| The whole run stays in the local gate, and `check` stays as it is | The owner's machine pays each whole run. | chosen as the default of `frame/questions.md` Q2, where the owner decides: G11's hosted runs failed in 12 of 110 that ended and took 705 s at the median, a failure there comes after the inspection and sends the work item back to a round, and a change of the daemon's code reaches nearly every `pty` file, so "what the change reaches" is nearly the whole run until the later work items narrow what a case imports. |
| The slowed runs are dropped, since the gate records hold one catch (G10) | A case that acts before the daemon or the window is ready reaches the hosted runner again, after the inspection. | rejected for now: the runs stand since 2026-12-06 and cost nothing where a change touches no test file. `frame/questions.md` Q3 counts their catches over the next release. |
| A fifth layer, `daemon`, between `process` and `pty`, whose cases may start a `Daemon` and no pane | Each sentence of `docs/testing.md` that lists or counts the layers changes, with the launcher's turn, the slowed runs, `check`'s shards and the sandbox's rule. | chosen for work item (3), and not built here: the issue's *Done when* asks that the `pty` layer hold only what needs a terminal or a pane, and the guard that already refuses a pane in `process` then holds it for every daemon case. Its frame writes the operations against the documents as they stand then. |
| The daemon's cases join `process`, with no new layer | A run of daemon files then takes no turn on the machine, and a role session's sandbox, which refuses a daemon's port, would be handed them as files it runs. | rejected for work item (3): two rules read a file's layer to know whether it starts a daemon. |
| The sorting of every case is one phase, before anything moves | A record of some 2,700 sites is written from titles, and each work item reads the bodies again before it moves a case. | rejected: G8 is that reading for twelve files, and it took the frame to the point where a body decides. Each work item writes the record of the files it moves (H3). |
| The work on dead, useless and duplicated cases takes #977's methods (G12): the pinned files from each `check:` line, the dead cases from exact searches, a useless case as one that stays green with its subject broken, a duplicate as a pair through the same path | A case that still compiles and holds a behaviour the code no longer has is found by no search. | chosen for work items (2) to (6), and not built here: a duplicate of a lighter case is removed where its file is sorted, and the rest in (6). |
| How the cases of rows A1 to A6 give the gate a load and shorten its wait | - | left to the build: no person and no other program reads it, and the lines a person reads are H1's. |
| Whether the gate samples the load during a run | - | left to the build: H1 states the lines before and after a run, which are what the inspector reads a failure against, and a sample between them changes no line of H1. |
| The words of the sentence that opens H2's section, and the order of its tables after the first | - | left to the build: H2 states the heading and what the section holds, which is what the rule's citation and the last work item read. |
| Each further place that cites `scripts/gate-reruns.mjs`'s `load` | - | left to the build: `apps/desktop/test/citations.test.ts` fails the phase at each comment that still cites the unit where it stood, and the proofer reads what the phase took in `trail/phases/phase-1.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The broad gate waits for a calm machine before its whole run and before each slowed run, and says the load before and after each. *Scope* item 1; rows A1 to A8; H1. It moves the load's reading out of `scripts/gate-reruns.mjs` and re-points that file's note and each citation of it. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/repository-gate.test.ts test/gate-slowed.test.ts test/gate-reruns.test.ts`, with each file `node apps/desktop/scripts/tests-reading.mjs` names for the changed paths, and `pnpm run typecheck`. On the real path, for part 6 of the issue and its last *Done when* item: this work item's own broad gate, `node scripts/gate.mjs`, prints H1's lines before and after its whole run; the orchestrator takes it, since the broad gate is the orchestrator's. | |
| 2 | nothing | The measured runs before the work stand in `apps/desktop/measurements/suite-times.md`: the whole suite alone at `76a3fcb1` and at this work item's base, each with the load before and after, its layers and its files past their budget. *Scope* item 2; row A9; H2. | `node scripts/documents-check.mjs` from the repository's top. On the real path, for the issue's *Done when* item on the measured runs: the two whole runs, each `OWLERY_TEST_TIMES=<file> pnpm --filter @owlery/desktop run test` alone on the machine with `sysctl -n vm.loadavg` before and after; the orchestrator takes them before the phase, since `docs/testing.md` *How a run is measured* gives a run that measures to the orchestrator, and names their reports in the phase's prompt (`frame/questions.md` Q4). The run after the work is the last work item's. | |

The issue's last *Done when* item, what `docs/testing.md` states, is a promise a later act first applies. Before the merge, the round that reads the operations of `frame/design.md` *Rule changes* holds it, with G15's placing of them. The settle after the release that carries this work writes them into `docs/testing.md` and `docs/testing.ko.md`, and the settling session takes that act. *Scope* items 3 and 4 are those operations and H3, which no phase builds.

## Overlap with the release

The spawn names #869, #619 and #67, and the issue names #1008, #1009 and #1010. Read on 2026-12-07 by `git diff --name-only origin/release/v0.5.0...<branch>` over the gate's scripts, their three test files, `apps/desktop/measurements/` and `docs/testing.md`: the branches of #869 at `50567f78`, #67 at `6e284cc9` and #619 at `ade0309b` change none of them, and #1010's branch holds its routing alone. So none meets this work item. They meet the later work items of the cut:

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #869 | `apps/desktop/src/daemon/build-stages.ts`, `daemon-chain-run.ts` and `chain/step.ts`, which work item (4) of the cut splits | #869 | It is under way, and a split made first would have its fix pass's change rebuilt on moved units. |
| #67 | `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/test/chain-run.ts`, which work items (4) and (2) change | #67 | The same. |
| #1009 | `apps/desktop/test/tests-reading.test.ts`, which work item (5) reads | work item (5) takes it in | One listing for the file's paths answers #1009's case and the file's time together (G8). |
| #1010 | `scripts/gate-reruns.mjs`, where phase 1 moves the load's reading | this work item | #1010 is stopped and holds no frame; its frame reads the module as phase 1 leaves it. |

## Operational impact

No migration, no new dependency and no new variable a person sets. A broad gate may now wait up to 10 minutes before each of its runs on a loaded machine, and prints one line that says so and one line of the load before and after each run. Nothing changes for `check` on GitHub.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
