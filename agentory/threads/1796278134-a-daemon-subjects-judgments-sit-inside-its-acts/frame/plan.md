# Implementation Plan: a daemon subject's judgments sit inside its acts (#566)

## Technical context

The tree as read at `0a59cd54`.

- `apps/desktop/src/daemon/daemon-gate.ts` and `apps/desktop/src/daemon/chain-command-stages.ts`: the two places that judge a gate run's outcome (`frame/design.md` *Grounding*, G3).
- `apps/desktop/src/daemon/daemon-word.ts` and `apps/desktop/src/daemon/daemon-route.ts`: the two subjects that judge the tries of an owed commit (G4). `daemon-route.ts` imports the retry's constants and the reason of a failed try from `daemon-word.ts` already.
- `apps/desktop/src/daemon/daemon-reads.ts`: the read of a branch (G5).
- `apps/desktop/src/daemon/chain/says.ts`: the sentences of a gate's earlier run and of a stop, which both gate places call and this work reads without changing.
- The cases that reach each judgment (G6), and the citations case `apps/desktop/test/citations.test.ts` (G8).
- `docs/testing.md` *The layers* and *The runs of a work item*: the layer of the new cases and the runs of a phase.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A1. Take out the three judgments of `frame/design.md` *Scope* items 1 to 3, and leave every other one with the reason its row of the table of what is left gives. | A judgment left here meets a defect later, and its fix still needs a daemon to start. | chosen: each of the three has a second place or a defect that reached a person or a round, with a coordinate (G3 to G5). The others are one condition before their act, a dispatch to acts, a judgment whose core is pure already, or arms already held one by one. The owner set the reach on 2026-12-01: "무조건하라는게아니라 필요한곳에 효율적으로 넣으면돼". |
| A2. Take out every judgment of more than one condition the readers listed (G2), about fifty methods. | Each move is a rewrite of a body, which a round reads as new code; most have neither a second place nor a defect, so the rounds pay for moves that #566's reasons do not ask, and arms whose reads interleave with acts would change what git the daemon runs. | rejected |
| A3. Each subject's pure functions stand in a module of their own beside the subject's module, named in *Scope* items 1 to 3. | A reader of a subject opens two files where it opened one. | chosen: the functional core beside the imperative shell is the structure #532 set (its issue's *Scope*, "a functional core and an imperative shell, per subject"), and `docs/architecture.md` *Overall layout* places a subject's judgment apart from its acts. A `logic` test file then imports a module that holds no class with acts. |
| A4. The pure functions stand in the subject's own file, outside its class. | The file keeps its acts' imports, which a `logic` file then loads, and a later judgment of the subject lands beside acts again. | rejected |
| A5. Before a move, each arm of the judgment as it stands in the method is pinned: an existing case that fails with the arm's outcome changed in the method, shown by that change and its run, or a case the phase adds at the lightest layer that reaches the arm, seen red the same way. The pins are committed before the move, and the same cases pass at the move's commit with their bodies unchanged. | An arm reached only through a `pty` case adds a `pty` case, which costs seconds of every later run. | chosen: a case run against the old body and the new is what shows the move changed no behaviour, and the `logic` cases of the new function cannot run against the old body. Most arms already have a case that asserts their outcome (G6), so few pins are added. A pin stays after the move, since it holds the method's wiring of inputs into the function, which no `logic` case reaches. |
| A6. The `logic` cases of the new function alone show the behaviour kept. | They are written from the new function, so an arm the move changed is written into its case as changed, and the case passes. | rejected |
| A7. The gate's outcome stands in a module both gate places call, `gate-outcome.ts`. | None found: both places pass the end of the command and a stop's sentence, and keep their own acts. | chosen: the daemon's stage and the pane's command are two subjects, and the module named for neither keeps the one judgment both read (G3). |
| A8. The gate's outcome goes into `chain/says.ts`, beside the sentences it reads. | `chain/says.ts` holds the chain's sentences; a judgment beside them is a second subject in that file, and #543 changes the chain's reading of rounds in `chain/`. | rejected |
| A9. The words' hold and wait keep their difference from the route's: no pane's stage and no gate, and their own sentences. | #503's defect stays until its issue fixes it. | chosen: a refactor keeps behaviour, and #566's *Done when* forbids a changed sentence. With one function that takes the kind of the owed commit, #503's fix changes one arm and its case. |
| A10. The words' hold takes the route's arms, so both wait for a pane's stage. | The daemon changes what it does with a person's words, against row S1, in work a review reads as a move. | rejected |
| A11. One work item with three phases, one for each judgment. | The diff spans five source files and three new modules in one review. | chosen: the list is three judgments, each in its own phase that leaves the tree whole, and no phase reads another's. A part of its own would pay a frame, a review chain and an inspection for one small move. |
| A12. A work item for each judgment, or for each group of subjects. | Three frames, three review chains and three inspections, each over one module and its cases. | rejected |
| Which functions each new module exports and how many, their names and signatures, and whether a judgment is one function or several. | Either way the cases of *Scope* item 4 hold each arm. | left to the build: no other phase, program or person reads the new modules, and the methods that call them are in the same phase. |
| Whether a method whose judgment moved, such as the waits of the owed commits, stays as a caller of the function or its callers call the function directly. | Removing a method a comment cites leaves that citation naming nothing. | left to the build: the reader is the phase's own run of `apps/desktop/test/citations.test.ts`, which the listing names for each changed path (G8), and the proofer, who reads each citation the phase re-points in `trail/phases/phase-N.md` under `## What this phase found`. No document under `docs/` cites such a method (G7). |
| Which test file a pin of *Scope* item 5 stands in, and whether it extends an existing case's file. | A pin in one file or another. | left to the build: no other phase reads the pins, and the phase record names each pin it added and each arm it pinned, in `trail/phases/phase-N.md` under `## What this phase found`, where the proofer reads them. |

## Phases

The runs every phase takes, from `docs/testing.md` *The runs of a work item*:

- **R1, the typecheck**: `pnpm run typecheck` in `apps/desktop`, once before the hand-back.
- **R2, the suite of the layers `logic`, `process` and `pty`** (`pnpm --filter @owlery/desktop run test:unit`): the files `node apps/desktop/scripts/tests-reading.mjs <the paths the phase changed>` prints from the repository's top, run as `node scripts/test-in-electron.mjs <files>` in `apps/desktop`, once at the pins' commit and once at the move's commit.
- **R3, the built-app suite**: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, once at the end of the phase, which changes paths under `apps/desktop/src/`.
- **R4, the pins hold**: the arms of the judgment as it stood in the method, each with the case that pins it, listed in the phase record; each pin shown red with its arm's outcome changed in the method, the change not committed; and `git diff <pins' commit>..<move's commit> -- apps/desktop/test/` printing no line of a test file that stood before the phase.
- **R5, the logic cases**: the new module's `logic` file passes under R2, and each of its cases is shown red with its arm's outcome changed in the function, the change not committed.

The whole suite and the broad gate are the orchestrator's, after the rounds settle. No run below spawns an agent or needs a platform the build's machine lacks.

The promises are #566's *Done when* items. The list of judgments is `frame/design.md` *Scope* and its table of what is left. Each judgment as a pure function that reads no field and runs no command: a read of the new module in the tree, and R5, whose run under the layer `logic` throws at any start of a process (`docs/testing.md` *The layers*). The cases that hold each branch, and the end-to-end cases that reached it still passing: R4 and R5, whose `pty` files start a `Daemon` with no stand-in for the subject that judges, and R3, which runs the built app. No sentence a person reads and no stored format changed: R4's diff, the cases of G6 that assert the sentences, and `git diff --stat` of the phase over `apps/desktop/src/shared/` printing nothing.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1. The gate run's outcome (mechanical) | nothing | *Scope* items 1, 4 and 5 for the gate | R1, R2, R3, R4, R5. `git grep -n -F 'ended the command`' -- apps/desktop/src/daemon/daemon-gate.ts apps/desktop/src/daemon/chain-command-stages.ts` from the repository's top prints nothing and exits 1. | a22d43a3 |
| 2. The tries of an owed commit (judging) | nothing | *Scope* items 2, 4 and 5 for the tries | R1, R2, R3, R4, R5. `git grep -n -F -e '2 ** (failures - 1)' -e 'now >= tried.due' -- apps/desktop/src/daemon/daemon-route.ts apps/desktop/src/daemon/daemon-word.ts` from the repository's top prints nothing and exits 1. R5 holds S4's difference between the two kinds with a case for each. | 97010d54 |
| 3. What a branch read changes (judging) | nothing | *Scope* items 3, 4 and 5 for the branch read | R1, R2, R3, R4, R5. R5 holds S5's two arms of the count, with a head that moved and with a head that stayed. | c39245c0 |

## Overlap with the release

Read at `origin/release/v0.3.4` `e71a17ad` and at each item's branch after `git fetch origin` on 2026-12-03, when #543 and #528 held their `routing.md` and no frame (`frame/design.md` *Grounding*, G10).

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #495 | No file both change: #495 changes `docs/design.md`, the version and the inspection workflow's pin. | #495 | The release merges #495 first, as it carries the version move. |
| #543 | No file its issue names: it names `apps/desktop/src/daemon/chain/prompts.ts`, the bundle's crafter text, and cases in `test/chain.test.ts` and `test/role-bundle.test.ts`, and this work changes none of them and nothing under `chain/` (A8). Both reach the daemon's chain. | #543 | #543 changes what a person meets in the chain's fix passes, and this work changes no behaviour, so whichever merges second merges the base; a refactor whose phases' runs list their own files takes that merge for less. Where #543's frame names a file of *Scope* items 1 to 3, this work merges the base after #543's merge and runs R2 over the files that merge touches. |
| #528 | No file both change: #528 changes the listing (`apps/desktop/scripts/tests-reading.mjs`, `scripts/suite-reads.mjs`) whose output R2 runs. | either | The listing names the files that read a path in either order, and #528 only adds readers it missed through scripts, folders and templates, none of which this work changes. |

## Operational impact

None: no migration, no environment variable, no dependency and no change a deployer meets. This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-03 | What did the reading of the frame against the issue propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject | The frame read at `0a712be3`. *Done when* 2's "beside its subject's class" is met by a module of its own for each judgment, which `docs/architecture.md` *Overall layout* asks of a new subject; no file of *Scope* items 1 to 3 is one #543's frame changes (#543's `frame/design.md` *Scope*, read at `b6ea3b4c`) | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-03 | Does phase 2's hand-back owe a fold before phase 3? One statement: *Grounding*'s row on the bound of a file's lines said no changed file nears the notice at 800 lines, and `daemon.ts`, which phase 2 changes by one import line, stood at 840 at the base; the row now names it. The two departures in the order of reads the phase record writes contradict no frame statement, as neither adds a write or changes which tries run | Phase 2's hand-back at `f71204e7` | `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, the paragraph opening **The framer writes a decision's fold** |
| 2026-12-03 | Does phase 3's hand-back owe a fold before the rounds? One statement: *Grounding*'s row on the bound of a file's lines said each file the work changes shrinks or gains only an import line, and the pins of phases 2 and 3 grow test files, so the row now says it of each source file; phase 3's two departures in the order of reads contradict no frame statement, as neither adds a write or changes what the read decides | Phase 3's hand-back at `48bfa918` | `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, the paragraph opening **The framer writes a decision's fold** |
| 2026-12-03 | The pull request's title takes the prefix `refactor`: the work moves judgments of the daemon's subjects into pure functions and changes no behaviour a person sees, no sentence and no stored format (`frame/plan.md` *Phases*, R4) | Issue #566's title and `frame/design.md` *Scope* | the plugin's `skills/commit-pr-convention/SKILL.md` |
