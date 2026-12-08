# Phase 1: 1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0

## What this phase found

The phase was built on `ca559c08` in the commits `a7329f69`, `f752d398`, `0c2f51bb`, `2a546e1c` and `96ab7486`. The last of these rewraps comments only.

**The frame holds, and the phase was built to it.** H1 was read against `apps/desktop/scripts/layers.mjs`, `apps/desktop/vitest.config.mts` and `apps/desktop/test/pty-guard.ts` at `ca559c08`. G3's structural assumption was confirmed by the phase's own runs. A daemon starts and serves clients in a project whose node-pty resolves to the guard: `daemon-reads-build-commits.test.ts` passes its 7 cases in the project `daemon`. A pane's start the daemon catches failed nothing before this phase: the fixture case "daemon: a creation whose setup runs a command" of `apps/desktop/test/layers.test.ts` passed with the guard's end of the case skipped for it. That run is listed under *Seen red* below.

**How the guard fails a case whose code or daemon caught its throw.** This was left to the build in `frame/plan.md` *Alternatives considered*. The phase made the following choice:
- `apps/desktop/test/pty-guard.ts`, the module node-pty resolves to, still throws the sentence. It also keeps each sentence it threw in a list held on `globalThis` under `Symbol.for("owlery.pty-guard")`. The list stands there because vitest can give the alias target and a setup file each its own instance of the module.
- The new setup file `apps/desktop/test/pty-guard-setup.ts` registers an `afterEach`. That hook throws each kept sentence that the case's failure does not already hold, once each.
- The projects `logic`, `process` and `daemon` load that setup file.

The setup file stands apart from the alias target for one reason. A hook registered by the alias target is registered wherever that module is imported, so the projects' setup entry decided nothing. Before the split, a mutation run showed it: removing the entry from `logic`, `process` or `daemon` survived. After the split, each of the three mutants is red. Judged against A2 and H1 of `frame/design.md`, and against `skills/implement/SKILL.md` *Mutation-test every unit that adds behaviour*.

**The guard's sentence names a pane or a pty, not a `Daemon`.** It now reads "A case of a `<layer>` file started a pty. A file whose cases start a pane or a pty opens with `// layer: pty`." A `daemon` file may start a `Daemon`, so the old words "a Daemon, a pane or a pty" would send the author of a `daemon` file to the wrong layer. H1 asks only that the sentence name the running file's layer and `// layer: pty`, which it does.

**The places that name the layers, past G5's list.** This was left to the build, and the proofer reads the list here. The build changed every place of G5 except `docs/testing.md` and `docs/testing.ko.md`, which the settle changes through `## Rule changes`. It also changed these places, which G5 does not name:
- `apps/desktop/test/pty-guard-setup.ts`, new, as above.
- `apps/desktop/test/reach-guard.test.ts`. Its case "loads the guard as a setup file of the project of each of the five layers" lists the projects by name.
- `apps/desktop/test/launcher-words.test.ts`. Its case on the scripts `test`, `test:unit` and `test:app` holds the words of `test:unit`, which now name `--project daemon`.
- `apps/desktop/test/layers.test.ts`, `test-times.test.ts`, `suite-turn.test.ts`, `slowed-process.test.ts` and `tests-reading.test.ts`, the files of the phase's *Verified by* cell.
- `apps/desktop/test/built-app.ts`. Only its comment changed: the built-app check is now "the guard of every layer but `app`".

These places name an old layer list and were left on purpose:
- `apps/desktop/test/fixtures/rerun-unstarted/github.json` holds "the three layers, shard N of 3". These are recorded GitHub payloads of earlier runs, and the case reads only their step `install`.
- `apps/desktop/measurements/suite-times.md` holds dated measurements.
- `docs/roadmap.md` has a row for release 0.2.2, which is history.
- `docs/product.md` says "three layers" about the inspection, which is another subject.

**The `check.yml` step is renamed "the layers before the built app, shard N of 3", and two of its comments read the same.** This avoids a count that the next layer would make false again (contract rule 19).

### `apps/desktop/test/daemon-reads-build-commits.test.ts`

The file's first line now reads `// layer: daemon`. Each case was read at its body. None of them sends `createWorkItem` or `start`, and none starts a pane. Under the guard, every case passes in the project `daemon` (executed, at `2a546e1c`).

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| counts none of a hand-over's two commits before its frame | running system | daemon | - | The one end-to-end case of the arm where the daemon finds the records' directory: it reads `buildCommits` as the daemon sends it to a client after a hand-over's commits, and it starts no pane. |
| counts a commit of code beside the records', the base's commit and the merge that brought it | function now | removed | `apps/desktop/src/daemon/branch-since-base.ts#buildCommits` | `branch-since-base.test.ts`'s case "counts the commits after the base that are not the records' alone, at the head it is given" holds the same facts as a call: a commit of code, the base's own commit and the merge that brings it are counted, and a records commit after them is not. The daemon's read of the count at a moved head stays in the case of scenario 8. A count sent only with the reading of its head stays in A8's first case. |
| gives every commit where the worktree holds no records root | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.builtOf` | The fact is `builtOf`'s arm that returns `newCommits` where no directory is found. A call of it needs a `ReadsSubject` without a daemon, and that is the split's work. The case starts no pane. |
| reads the count with no git process where the head stayed | running system | daemon | - | It counts the git processes of one `readLists` at a head that stayed and at one that moved, which only a running daemon shows. It starts no pane. |
| sends the count of a head that moved only with the reading of that head | running system | daemon | - | It holds git's log while a pin tells every client, which is the order of the daemon's sends. It starts no pane. |
| tells every client at once of a count of every commit | running system | daemon | - | It reads what every connected client receives at once. It starts no pane. |
| gives a null count where git cannot give the commits' paths | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.builtOf` | The fact is `builtOf`'s catch that gives `null` and logs why. A call of it needs the subject without a daemon. The case starts no pane. |
| gives a null count, and not the count of every commit | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.builtOf` | The same arm, where git counts the commits and refuses their paths. The case starts no pane. |

No case of this file started a pane before the phase. G3 ran all 8 cases under the guard of `process` and they passed, and the 7 kept cases pass under the guard of `daemon` (executed). No file was parted.

**A10 for the removed case (executed, each mutant red and each file restored by `agentic mutate`).**
- `src/daemon/branch-since-base.ts`, under `node scripts/test-in-electron.mjs test/branch-since-base.test.ts -t buildCommits`:
  - `--first-parent` added to the log of `buildCommits`: red.
  - `--diff-merges=first-parent` replaced by `--diff-merges=off`: red.
- The rule of `records-commits.ts`, replaced by `return commits.length;`: red at `branch-since-base.test.ts:437`, "expected 1 to be +0".
- `src/daemon/daemon-reads.ts`, with `buildCommits: built` replaced by `buildCommits: count`: red in the cases of scenario 1, scenario 8, A8 (both) and scenario 10.

**#1008's clears (Scope item 6).** `daemon-reads-build-commits.test.ts` holds no `messages.length = 0`, and G9 does not list it. Its helper `daemon-run.ts` holds clears, but this phase did not change that file.

**H4 (executed).** Each run was `node scripts/test-in-electron.mjs test/daemon-reads-build-commits.test.ts` in `apps/desktop`. Each time is the file time the run's reporter printed.
- The runs before were at `ca559c08`. The 1-minute load of `sysctl -n vm.loadavg` before each was 3.83 and 3.53, and the times were 2.2 s and 1.6 s.
- The runs after were at `2a546e1c`. The loads were 18.33 and 17.43, and the times were 2.1 s and 2.0 s.
- `96ab7486` changes comments only, so the times after stand for it.

| File | Before, s | After, s | Ratio |
|---|---|---|---|
| `apps/desktop/test/daemon-reads-build-commits.test.ts` | 1.9 | 2.05 | 1.08 |
| Sum | 1.9 | 2.05 | 1.08 |

Each figure is the mean of its two runs. The two runs before spread 0.6 s, and the mean after is 0.15 s above the mean before, inside that spread (A11). The removed case was one of 8, and the runs after stood under a load near five times the load before.

**Seen red, each guard removed alone (contract rule 15, executed).**
- The guard's end of a case removed: `layers.test.ts:218`, "logic: a pty whose throw its code catches: expected 'passed' to be 'failed'".
- The guard's end of a case skipped for the creation alone: `layers.test.ts:221`, "daemon: a creation whose setup runs a command: expected 'passed' to be 'failed'". This is G3's silent case.
- The filter of sentences the failure already shows removed: `layers.test.ts:213`, "logic: expected 2 to be 1". The case asserts one failure message for a throw the case did not catch.
- `slowedProcess` removed from the project `daemon`: `slowed-process.test.ts:195`, "daemon: expected ['daemon', false, null…] to equal ['daemon', true, true, 30, 10]". `tests-reading.test.ts:330` was red too.
- `daemon` removed from `SLOT_LAYERS`: `suite-turn.test.ts:264` and the case of the launcher's slots.
- `--project daemon` removed from `test:unit`: `launcher-words.test.ts:45`.

**Mutation runs (executed with `agentic mutate`, every file restored from its copy).**
- `test/pty-guard-setup.ts`: 3 of 3 red. The mutants removed the throw, the de-duplication of sentences and the filter of sentences already shown.
- `test/pty-guard.ts`: 2 of 2 red. One removed the push of the sentence, and one restored the old sentence.
- `vitest.config.mts`, the setup entry `ptyGuardSetup`: 3 of 3 red, one mutant for each of the projects `logic`, `process` and `daemon`.
- `vitest.config.mts`, the project `daemon`: 5 of 5 red.
  - `slowedProcess` removed.
  - The alias removed.
  - `OWLERY_TEST_LAYER` set to `pty`.
  - `maxWorkers` set to 1.
  - The project removed.
- `scripts/layers.mjs`: 3 of 3 red. The mutants removed `daemon` from `LAYERS`, set the budget of `daemon` to 600 s, and removed `daemon` from the regular expression of `layerOf`.
- `scripts/suite-turn.mjs`, `daemon` removed from `SLOT_LAYERS`: red.
- `package.json`, `--project daemon` removed from `test:unit`: red.
- The first run, before the setup file was split from the alias target, had three survivors. They are described above under the guard's design.

**Runs of the phase's set (executed).**
- The six files of the *Verified by* cell passed at `a7329f69`.
- `node apps/desktop/scripts/tests-reading.mjs` over the 14 changed paths that name only their readers lists 33 test files. The changed paths that name every file of a project are left out of that call, and are listed below. The 33 files passed in two runs, 351 tests in each: one on the tree `a7329f69` committed, before the commit, and one at `2a546e1c`. In each run the report printed the layer `daemon` with 1 file. That is A1's run on the real path.
- Five more files that import the daemon's modules passed: `terminal-env`, `daemon-text`, `worktree-archive`, `worktree-snapshot` and `agenticseal-changes`.
- `citations.test.ts` and `layers.test.ts` passed at `96ab7486`.
- Each changed test file was run once slowed with `OWLERY_TEST_SLOW=1` at `2a546e1c`, and each passed. The `daemon-reads-build-commits.test.ts` run took 3.2 s.
- `pnpm run typecheck` exited 0 at each build commit.
- The listing for every changed path names 363 files, which is the whole suite. The setup files, `vitest.config.mts` and `package.json` each name every file of their projects. That run is the broad gate's, and `gaps.md` *Not verified* gives it to the orchestrator.
