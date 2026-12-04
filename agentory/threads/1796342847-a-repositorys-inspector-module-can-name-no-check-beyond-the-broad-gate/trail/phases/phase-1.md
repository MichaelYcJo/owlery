# Phase 1: 1796342847-a-repositorys-inspector-module-can-name-no-check-beyond-the-broad-gate

## What this phase found

**The frame held at the build's starting commit.** The frame was written before #348 merged, so its paths and units were checked against `373dddb7`, which holds #348 as `b092afeb`. Each path of `apps/desktop/` that `frame/design.md` and `frame/plan.md` name stands there (`executed`, a loop of `test -e` over each path the frame names). Each `<file>#<unit>` they name stands at `373dddb7` (`executed`, a loop of `git show 373dddb7:<file> | grep <unit>` over each such reference). No statement of the frame was found that the tree contradicts.

**The units phase 2 calls**, from the `left to the build` row on the names of exported units (`frame/plan.md` *Alternatives considered*):

- `apps/desktop/src/daemon/chain/step.ts`: `Standing.checks`, the module's checks at the head in its order; `Standing.beyond`, one `CheckStanding` per check but the broad gate, which holds `name`, `commit`, `holds` and `inputUnread`; `checkOwed`; and the gate step's `check`, the name of the check the step runs.
- `apps/desktop/src/daemon/chain/says.ts`: `gateName`, `gateRunningSays`, `gateWaitsSays`, `gateAgainSays`, `gateStoppedSays` and `gateNotRunSays`. Each takes the check's name and says "The broad gate" for the broad gate and "The check <name>" for another check, as in "The check lint is running."
- `apps/desktop/src/daemon/gate-checks.ts`: `checksAt`, `checkCommandOf`, `commandsOf`, `commandKeySays`, `checkInputOf`, `inputSince`, `checkChanges` and `configPathOf`.
- `apps/desktop/src/daemon/workflow.ts`: `checksForm` and `BROAD_GATE_CHECK`. `apps/desktop/src/daemon/inspection-records.ts`: `newestRunOf`, and `gateText`'s `check`.
- The chain command's `gate` output holds `check`, and its `owed` output for the gate holds `check` too.

**A chain stage of the kind `gate` holds no check's name yet.** H6 is phase 2's. In this phase the daemon's sentences name the check, and the stage holds the command as before. So the cases of acceptance row 11 on the window's line and the store stand with phase 2. The rest of row 11 is read and probed. The pull request check of `origin/main`, Owlery 0.3.4's, was run over the scratch repository of the real-path run below. It refused each `check: lint` line with "`check: lint` is no field of a run block, which takes `run:` and `plugin:`", and exited 1 (`executed`).

**Gaps of the frame that the build filled.** The proofer reads each of these.

- The record's heading `# Broad gate: <id>` and the commit subject `chore: record the broad gate's run` stay as they are for every check. The frame changes the run block alone (H3). The window's commit marks read the subject, and *Scope* item 13 leaves the marks of a check beyond the broad gate out.
- `CheckStanding.inputUnread` was added. The daemon's sentence about an unread input names the check's own entry of `Check inputs`, as it names the broad gate's (`docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph on `Check inputs`).
- `checksAt` gives the broad gate's check alone wherever the workflow, the module or its `checks` does not read. Each step under the module reads the module whole and stops with the module's sentence, so the standing does not stop first with another sentence.
- `gateOwed` reads the commands from the worktree's `config.json` after the existing check that the worktree holds no change outside the work item's directory, so it reads what the head holds.
- In both launches the turn on the machine is asked before the commands are read. So with no daemon the chain command says "No daemon of Owlery answered, so lint runs now without waiting its turn on the machine." before it refuses a missing command, and no command starts. The broad gate's path did the same before this work. Moving the ask after the read is not taken here; the hand-back names it as a follow-up.

**Decisions.**

- The chain command's cases of the two-check module stand in `apps/desktop/test/chain-command-workflows.test.ts`. That file holds the chain command's cases under a repository's module. `apps/desktop/test/chain-command-stages.test.ts` stood at 792 lines, and these two cases would take it past the guide of 800. Judged against `docs/architecture.md` *Overall layout* and `docs/testing.md`. This departs from the frame. The `check:` lines of the two `add` operations in `frame/design.md` `## Rule changes`, section *A workflow as data*, name `chain-command-stages.test.ts`, and H7 places a rule's cases in the files its `check:` line names. That file holds the broad gate's cases of the gate's step and none of a check beyond it. The frame's intent survives: each rule has its cases, and each file the lines name stands. The frame is not the builder's to edit, so `gaps.md` *Not done* names the line for the orchestrator.
- A module with several defects is refused at the first defect: the checks are read in the list's order, and each check's keys in the order of H1. This came from the `left to the build` row "Which key a module with more than one defect in its `checks` is refused at".
- `inspection-state.ts` and every other caller of the standing get `checks` and `beyond` through `standingOf`, so no caller reads the module a second way.

**The search for text that still says a module holds the broad gate alone**, from the `left to the build` row on further comments: `git grep -n -i -E 'one check before|runs one check|the one check|its one check|check other than the|broad gate alone|holds that check alone|newest run of .?trail/gate\.md' -- apps/desktop/src apps/desktop/test pr-check apps/desktop/role-bundle` at the phase's commit (`executed`). It printed:

- `apps/desktop/src/daemon/workflow.ts`, the Owl Chain's module and its refusal. Both hold, since the Owl Chain's module keeps the broad gate alone (acceptance row 10).
- This phase's own sentences in `chain/prompts.ts`, `chain/step.ts`, `inspection-records.test.ts` and `workflow.test.ts`.
- The role bundle's `agents/inspector.md`, `skills/core/SKILL.md` and `README.md`, and `role-bundle-review.test.ts`, which pins the inspector's text. *Scope* item 11 leaves these as they stand. The README's sentence names the Owl Chain's module, of which it holds.

The search did not catch the comments of `apps/desktop/src/daemon/daemon-gate.ts`, nor three of `apps/desktop/src/daemon/daemon.ts`. The read of the phase's range did: they called each run of the gate's stage "the broad gate". A second sample, `git grep -n -E "newest broad gate|run of a broad gate|the broad gate's stage|broad gates that|Stops the broad gate" -- apps/desktop/src pr-check`, found the three of `daemon.ts`. Its other lines stand in files this phase does not change: `gate.ts`, `machine-turns.ts`, `daemon-chain-stage.ts`, and the window's and the protocol's files that phase 2 changes (H6). They now say "a check" or "the gate", and so do the three `console.error` lines on a run's kept output. Two messages to the client stay as they are: "No broad gate of work item N is running." and "Owlery keeps no output of a broad gate of work item N." The daemon sends each only where no check runs or no output is kept, so neither is false, and cases of `chain-gate.test.ts` and `gate.test.ts` pin both.

**File sizes.** `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` named no file past the guide of 800 lines (`executed`). `apps/desktop/test/chain-gate.test.ts` stands at 719 lines.

**The runs.**

- The listing: `node apps/desktop/scripts/tests-reading.mjs` over the paths changed since `373dddb7` named 136 test files. Their run under `scripts/test-in-electron.mjs` failed 12 cases in 5 files (`executed`). Ten were existing cases that expected a gate step or a gate output without `check`. Two were this phase's: one compared a base commit the merge had changed, and one read the gate record of a work item whose directory the case had not created. The 5 files then passed (`executed`, 112 and 23 cases). No source file changed after that run.
- Red without the change: with `apps/desktop/src` and `pr-check` stashed and `gate-checks.ts` set aside, the changed test files failed 21 cases, and `gate-checks.test.ts` failed to load (`executed`).
- `pnpm run typecheck` passed after each commit (`executed`).
- The built-app suite, `OWLERY_BACKGROUND=1 pnpm run test:app`, at `841ed446`: 25 files passed and 3 were skipped, 279 cases passed and 11 were skipped (`executed`).
- `agentic mutate` ran over each unit that adds behaviour: `workflow.ts`, `chain/step.ts`, `gate-checks.ts`, `inspection-records.ts`, `chain/prompts.ts`, `chain_check.py`, `record-blocks.ts`, `fields.py`, `chain/standing.ts`, `stage-records.ts`, `chain-command-stages.ts`, `daemon-gate.ts` and `chain/says.ts` (`executed`). Ten mutants survived the first runs. A case was added for each of them in `841ed446`, and each mutant then went red. These are: the Owl Chain's module path in a repository; a change of an input that a later commit takes back; a target that shares no commit with the base; an unread input before any run; a closing record within a check's input; a check's run on the commit the inspection is owed on; a missing command of a check that is not owed; a check's command the branch changed; a stop before the command starts; and the turn's name in the chain command's sentence.
- One mutant is equivalent: removing `standing.inspected === null` from the gate step's condition in `chain/step.ts`. `inspected` is null only where `gateCommit` is null, and there the broad gate does not hold, so `checkOwed` already owes the gate. The condition stays because TypeScript needs it to narrow `inspected`.
- The real path of the *Verified by* cell. The built chain command, `node build.mjs` into the scratch directory, was run through a launcher that starts Electron as Node, as `owl-chain` does. The repository was made under the scratch directory with the module `m`, whose checks are `lint` and the broad gate (`executed`). Results:
  - `owed` named `lint`, and `gate` committed a block with `check: lint`.
  - `owed` then named the broad gate, and `gate` committed a block with no `check:` line.
  - `owed` handed the inspection. Its prompt named `lint` and the commit of its run, and `inspect` committed a cleared verdict.
  - The pull request check of this branch, started with `GITHUB_EVENT_PATH` as `apps/desktop/test/pr-check.test.ts` starts it, exited 0.
  - A commit to `lint`'s input alone first owed a review round, since the route takes rounds. After that round, `owed` named `lint` and not the broad gate.
  - With `lint` made to exit 1, `gate` ended refused: "The check lint failed: the command exited with code 1." followed by the command's output.
  - With the entry `lint` taken out of `Heavy commands`, `gate` ended refused, naming the check and the key, and no command ran.
  - After a commit that changed the `lint` entry, the inspection's prompt named the check, the key and both values.
- The daemon's half of the real path is the case of `apps/desktop/test/chain-gate.test.ts` that runs `lint` and the broad gate as two gate stages with a shell command and no stand-in, and stops naming `lint` where it fails (`executed`, layer `pty`).
- Acceptance row 9 names a stop at the time limit and the daemon's end for a check. These take the broad gate's path with the check's name, and no case of `lint` of their own runs them. `gaps.md` names the row.
