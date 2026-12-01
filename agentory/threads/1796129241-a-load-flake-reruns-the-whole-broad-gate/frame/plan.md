# Implementation Plan: a load flake reruns the whole broad gate (#535)

## Technical context

The tree as read at `977ea3ad`.

- `scripts/gate.mjs`: the broad gate, the `Broad gate` of `agentory/config.json`. What it runs, how it finds the work item and which change it reads: `frame/design.md` G1.
- `apps/desktop/scripts/test-in-electron.mjs`, `apps/desktop/vitest.config.mts`, `apps/desktop/scripts/test-times.mjs`: the launcher, the reporters and the precedent of a reporter writing to a file a variable names (G4, G5, G6).
- `apps/desktop/scripts/tests-reading.mjs` and `scripts/suite-reads.mjs`: the listing S3 reads and the map of scripts a case runs by path (G7, G8).
- `apps/desktop/src/daemon/daemon-gate.ts`, `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/src/daemon/stage-records.ts`, `apps/desktop/src/daemon/inspection-records.ts`, `apps/desktop/src/daemon/gate.ts`: the two runners of the command and the record of a passing run (G3).
- The plugin's `agentic gate` and its writer of `trail/gate.md` (G2).

G14's run: `python3 -I <scratch>/test_tmp_rule_changes.py <plugin root> <worktree> <this design>`, a probe that loads the plugin's `skills/settle/scripts/rule_changes.py`, parses `## Rule changes` with the policy root `docs`, and applies each operation to its document as the tree holds it. It printed no error and applied each of the six.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A1 The reruns are a step of the repository's own command, `scripts/gate.mjs`, in `scripts/gate-reruns.mjs` | A runner that does not run this command, such as CI, gets no reruns; CI runs the suite directly and its rule is a rerun of the job (G9). | chosen: the command is the one place that knows the suite is vitest and how a file runs alone, and both runners of the gate, the plugin's `agentic gate` and the daemon, run it, so one step serves a session outside the daemon, which the issue says has none. |
| A2 The reruns in the daemon | The daemon runs the `Broad gate` command of any repository and cannot name a failing file or run one alone; a session outside the daemon still has no step. | rejected |
| A3 A failing file that passes alone passes the gate, with nothing more | A work that edits a case so that it misses a wait under load passes, since that case passes alone; AgenticSeal#1716 names this (G11). | rejected |
| A4 A failing file passes the gate where it passes alone and the change since the nearest base holds neither the file, nor a path under `apps/desktop/test/` it reads, nor a harness path (S1, S3) | A work that changes product code so that a case it reaches misses a wait under load passes over that case. The note names the case beside the diff, and A18 gives that reading to the inspector. | chosen: what the gate can read exactly is whether the work changed the case, the cases' helpers it reads or the harness every case runs under. Each of G10's cases failed in a branch that changed none of those. |
| A5 A failing file blocks wherever the work's change reaches what it reads, product code included, by the listing over every changed path | A built-app file reads the whole built app (G7), and the daemon's cases import most of the daemon, so nearly every work item reaches every case of G10, and the gate passes over none of them. The issue's cost stays. | rejected |
| A6 Compare with a whole run at the base, as the plugin's gate does for pytest | A second whole run of about five minutes, at a load that differs from the head's run, so a load-dependent case can pass at the base and still read as the work's (G11). | rejected |
| A7 The rule in force: run the whole gate again after the load falls | About five minutes for each failure of one file, close to half of a session's sixteen gates on 2026-11-30 (issue #535). | rejected |
| A8 A list, kept in the repository, of the cases known to be unsteady | It is kept beside the tree and goes stale as cases are fixed, and a new unsteady case still fails the gate until someone lists it. | rejected |
| A9 Wait for the plugin's gate (AgenticSeal#1716) | The plugin places failures through pytest alone (G2), and a session in the daemon would still have nothing. | rejected |
| A10 The gate reads the failing files from a reporter's record, H1 | A run that wrote no record, as after a type error, gives the gate nothing to place; S4 fails such a run. | chosen: the record is what vitest itself returns at the run's end (G5), not text read for a pattern. |
| A11 Read the failing files from what vitest printed | A changed reporter line or a case name that looks like a file line misplaces a failure. | rejected |
| A12 Ask for vitest's JSON reporter on the command line | A `--reporter` on the command line replaces the configured reporters (`apps/desktop/vitest.config.mts`), and the gate's `pnpm -r run check` passes no argument to the test run. | rejected |
| A13 The reporter is a module of its own, `apps/desktop/scripts/test-failures.mjs` | A change of vitest's reporter interface reaches two reporters of the suite in place of one. | chosen: which files failed is another subject than the times of the layers. |
| A14 Add the failing files to `apps/desktop/scripts/test-times.mjs`'s output | A reader of the times reads failures it does not ask for, and the times reporter's rule that it blocks nothing would hold a record the gate decides on. | rejected |
| A15 Each failing file runs alone once, whole; the reruns stop at the first file that fails alone; a file S3 holds does not run alone | A work that broke two files, the first of them unsteady and the second failing alone, learns of the second only at its own run alone; the gate still fails, and the whole run's output names both. | chosen: the file is the unit the issue names and the unit a case's state lives in (#512's cases fail on what the case before them left), and a run whose verdict cannot change is not taken. |
| A16 Run only the failing cases of a file, by name | A case that fails on state an earlier case of its file leaves passes alone only because that case did not run. | rejected |
| A17 Run each failing file alone several times | Each extra run costs a file's time and tells nothing A3 lacks: G10's cases passed every run alone. | rejected |
| A18 A file the gate passed over does not send the work back, and whether its failure came from the work's product code is the inspector's reading of the note and the diff | An inspector that does not read the note clears a work whose change made a case unsteady; the note stands above the run block the inspector reads for the gate (G2, G3). | chosen: whether a failure under load in code the work reached is the work's is meaning, which no script reads exactly (`frame/design.md` *Grounding*, the plugin's first value). |
| A19 A file runs alone at once, with the load read and written in the note | A file that fails alone only because the machine is still loaded fails the gate. | chosen: a file alone takes the launcher's turn where it is a `pty` or built-app file (`docs/testing.md` *The runs of a work item*), G10's cases passed alone right after the failing run, and a wait for the load would need a limit of its own inside the daemon's time limit for the whole command. |
| A20 The daemon's own rerun of a gate that failed over the load stays | For this repository, a gate that failed on a file failing alone under load runs whole once more under the daemon. | chosen: the premise that keeps it, checked: the daemon runs the command of any repository and cannot place a failure (`docs/architecture.md` *Code runs the order, the orchestrator judges*), so for another repository the rerun is the only one. *What the daemon could do beyond the issue* item 3 names how it could stop early. |
| A21 Remove the daemon's rerun, since this repository's command now reruns | Every other repository's gate loses its one rerun over the load. | rejected |
| A22 The note goes to the file the daemon names (H3) where a runner gives one, and otherwise into `trail/gate.md` on disk, where the plugin appends its run block below it (S6) | An older daemon gives no file and writes over the worktree's copy (S11). | chosen: each writer keeps its own rule. The plugin appends to the file on disk (G2), and the daemon commits only what it builds on HEAD's copy (G3). |
| A23 The gate always writes into the worktree's `trail/gate.md`, and the daemon keeps what the command added there | The daemon would commit lines a command left in the worktree, which its record of a passing gate is built to refuse (G3). | rejected |
| A24 The note only in what the gate prints | The plugin keeps a command's output in a scratch folder and the daemon in its run folder; neither is committed, and the inspector reads `trail/gate.md`. | rejected |
| A25 A file of its own beside the gate's record, such as `trail/unsteady.md` | No writer of the daemon commits it, and the plugin's inspector reads `trail/gate.md`. | rejected |
| A26 Fix each case the issue names in this work | Each issue asks for a cause read from a failing run, and #441 is another work item's of this release; the gate would still fail on the next unsteady case. | rejected |
| A27 A failure the record places on no file fails the gate with no rerun (S4) | A run that failed on an unhandled error from a case that passes alone fails the gate. | chosen: an unhandled error or a type error names no file to run alone, and a run with no record can say nothing of its failures. |
| A28 Where the gate cannot read or do exactly what a pass stands on, it passes over no file and keeps the whole run's code (S13) | A gate on a machine whose listing fails, or whose configuration lacks the `install` entry, reruns nothing and costs a whole run again, as before this work. | chosen: a pass stands on A4's evidence and on H2 reaching the record, and a gate that cannot establish either has no ground to pass; A27 holds the same for the record. |
| The units of `scripts/gate-reruns.mjs` and of the reporter, and how `scripts/gate.mjs` calls the step | | left to the build: no other program reads them; H1 and H2 are what crosses. |
| The wording of the note and of the gate's lines for S2 to S5 | | left to the build: H2 fixes what the note holds, and a person reads the lines. |
| The heading the gate writes where the work item's `trail/gate.md` does not stand | | left to the build: neither reader reads a heading (G2, G3). |
| The command a file runs alone through, `pnpm --filter @owlery/desktop run test <file>` or the launcher by path | | left to the build: either is the launcher, which takes the turn; a stand-in `pnpm` of `apps/desktop/test/repository-gate.test.ts` sees the first. |
| How a run a case starts is kept from writing the gate's record (S7) | | left to the build: S7 is what the gate reads. |
| Where in the daemon the variable of H3 is set and its folder made | | left to the build: H3 is what the command and the record see. |
| The order in which failing files run alone | | left to the build: A15 stops at the first that fails alone, and the gate fails then whatever the order. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 and 2; H1 | In `apps/desktop`: `node scripts/test-in-electron.mjs` over the test files `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints, `test/test-failures.test.ts` among them, and `pnpm run typecheck`. On the real path, for H1 and S7: in `apps/desktop`, `OWLERY_TEST_FAILURES=<scratch>/record.json node scripts/test-in-electron.mjs` over a passing `logic` file and a `test_tmp_` probe file with one failing case; the record holds the probe and its case alone, and the probe is gone after. | 138a8302 |
| 2 | nothing | *Scope* item 4; H3 | In `apps/desktop`: `node scripts/test-in-electron.mjs` over the files the listing prints for the phase's paths, `test/chain-gate.test.ts` and `test/chain-command-stages.test.ts` among them; `OWLERY_BACKGROUND=1 pnpm run test:app`, since the phase changes `apps/desktop/src/` (`agentory/config.json` `Check inputs`); `pnpm run typecheck`. On the real path, for S8: a case of each of the two files starts the daemon's chain, or the chain command's `gate`, on a repository whose `Broad gate` command is a script that writes a line to `$OWLERY_GATE_NOTES` and exits 0, and reads the committed `trail/gate.md`. | fc6ddf31 |
| 3 | H1, H3 | *Scope* items 3 and 5; H2 | In `apps/desktop`: `node scripts/test-in-electron.mjs` over the files the listing prints for the phase's paths, `test/gate-reruns.test.ts`, `test/repository-gate.test.ts` and `test/tests-reading.test.ts` among them, and `pnpm run typecheck`. On the real path, for the issue's *Done when* items: in a `git clone --no-local` of the worktree under the crafter's scratch, with `node_modules` linked from a checkout that has them, a commit on top of this work's change cuts `apps/desktop/test/` to one passing `logic` file, the guards `apps/desktop/vitest.config.mts` loads, and a `test_tmp_` probe that fails on its first run and passes on its second, by a marker under the scratch, and that commit is made the clone's `origin/release/` ref, so this work's harness paths stand in the base and not in the change (S3). `node scripts/gate.mjs` at the clone's top exits 0 and appends H2 to the clone's work item `trail/gate.md` (*Done when* 1, and 3, since the step is the same for any case); with a product path changed in the clone's working tree and the probe failing every run, it exits non-zero naming the probe as failing alone, and with the probe itself in the change it exits non-zero with S3's line (*Done when* 2). The suite of that run is two files, so it is no broad gate and contract rule 2 does not withhold it. No run can make a case of G10 fail on demand, so the orchestrator's broad gates after the merge show *Done when* 3 for them. | 19d1b011 |

## Overlap with the release

Read on 2026-12-01: #564's branch at `50ce3ad9` and #570's at `9a244f98` hold frames and a first phase; #496's at `81e6dbf8` and #491's at `fb9d6fc9` hold frames; each other branch read held its routing alone.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #564 | Its re-pointing of every import reaches `apps/desktop/src/daemon/daemon-gate.ts` and `apps/desktop/src/daemon/chain-command-stages.ts`, which phase 2 edits. It changes `apps/desktop/scripts/tests-reading.mjs`, whose listing S3 reads, and its citation case reads each `path#unit` citation this work's comments write. | #564 | It is in progress and ordered before this work; this work's build then merges the base once, inside a round it spends anyway, and writes its citations against the declaring modules #564 leaves. |
| #496 | Its frame, read at `81e6dbf8`, changes `apps/desktop/test/built-app.ts` and `apps/desktop/test/app-build.ts`, which every built-app file reads and S3 reads in its gate, and, only where its *Scope* item 6 is built, the launcher `apps/desktop/scripts/test-in-electron.mjs`, a harness path whose environment phase 1 may also touch (S7). It leaves `scripts/gate.mjs` unchanged. | #535 | Its frame reads no overlap; where both touch the launcher, the later item merges the base inside a round it spends anyway, and with this work merged #496's own gate holds its change to every built-app file's helpers to S3, which such a change owes. |
| #441, #443, #444, #448 | They change the unsteady cases' files, which S3 reads in their own gate. | #535 | Their gates then rerun a failing file alone and pass over one they did not change, and a case they changed that still fails under load fails their gate, which is what their work answers for. |
| #491 | Its frame, read at `fb9d6fc9`, changes the `gh` stand-in among the suite's helpers under `apps/desktop/test/`, `chain-run.ts` among them, which S3 reads for each file that reads it. | #535 | The same grounds as the row above. |
| #572 | It splits test files and helpers under `apps/desktop/test/`, which S3 reads. | #535 | It comes after #564 and after this work by the milestone's order, and its gate holds the files it moves to S3. |

#570, #546, #553 and #529/#541 change no file this work changes, and no check or rule either reads of the other's change. #546 changes the pull request check's reading of `kind:` and `recurs:` lines, not of prose in `trail/gate.md`.

## Operational impact

- Two new variables: `OWLERY_TEST_FAILURES` (H1), which the gate gives its suite, and `OWLERY_GATE_NOTES` (H3), which the daemon and the chain command give any repository's gate command. Neither is a person's to set.
- No new dependency.
- This work's own broad gate passes over no file: its change holds harness paths (S3).
- A daemon of an earlier build that runs this repository's gate keeps a note in its kept output and not in `trail/gate.md` (S11).
- This work carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-01 | What did the reading at the spawn propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject. The rerun of a failed file alone with A4's evidence rule holds the issue's first and second *Done when* items, and H2's note with the mechanism's reach over every case holds its third, shown on the real cases by the orchestrator's gate after the merge. | The frame at `a058e47a`, read against `gh issue view 535` on 2026-12-01 | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*, of the AgenticSeal plugin 0.45.0 |
