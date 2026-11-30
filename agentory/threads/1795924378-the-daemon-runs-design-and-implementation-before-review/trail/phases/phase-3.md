# Phase 3: 1795924378-the-daemon-runs-design-and-implementation-before-review

## What this phase found

### The frame read against the commit the phase began at

The phase began at `ae7e4d4b`, the judgment of the fold after phase 2. The coordinates *Scope* item 7 builds on hold there (read): `chain.ts#gateBefore` owed `none`, `judgment` or `ceiling` and read only the chain's stored stages and its run; `inspection-sheet.ts#STAGE_NAMES.frame` read "Framer" for every round and `composeBack` put every line of the kind `frame` in `Back.before`; `stage-records.ts#frameMarkOf` passed `Reframed` lines under the mark and `recordFrame` committed the frame under `FRAME_SUBJECT` alone; `DECISION_BLOCK` took the kinds `route`, `default`, `scope` and `answered`.

Four statements of the frame do not hold against what the phase built. None stands in a file this phase writes, so the hand-back names each for the fold:

1. *Data & interfaces* gives `foldOf(answer: string)`. The build reads `foldOf(answer, open)`: the answer names findings by number, and a fold of a finding the round does not leave open, or of one finding twice, would send the framer a finding no record holds open. It throws a `ChainStop` for either, and the stage fails as on any refused answer. Judged against *Scope* item 7, "the round's open findings", and *User scenarios* row 6, which lists what `foldOf` refuses.
2. *Data & interfaces* says "Gate gains "fold"". The build adds `reframe` too. A fold of `yes` is committed in its own stage before the framer runs, so a chain cut or stopped between the two holds the fold and no reframed frame. `gateBefore` owes `reframe` where the record's fold of the round folded findings and the design holds no `Reframed … after round <N>.` line, so the chain started again runs the reframe from the records and asks no second fold, which row 6 asks ("A chain started again asks no second fold for that round"). `recordFrame` refuses a reframe whose design holds no such line by `framer`, since the gate would owe that reframe again at the next step. Judged against `docs/architecture.md:337` ("The daemon keeps no position of its own") and row 6.
3. *User scenarios* row 1 lists the hand-over's stages as "round 1, a fix pass, round 2". Round 1 of that case leaves a finding open on a framed work item, so the fold now runs between round 1 and its fix pass; the fake orchestrator answers `fold: no`, and the case's chain, its roles and the body's table hold "Judgment after round 1" there. The row's list states the stages before this phase.
4. `frame/design.md` `## Rule changes` holds no operation on `docs/architecture.md` *Code runs the order, the orchestrator judges*'s sentence "The daemon asks the orchestrator agent for three judgments: the route of a work item the person left to it, whether the review rounds are converging, and what a stage's question is decided as." (`docs/architecture.md:322`, and its Korean edition). The bundle's orchestrator definition and README now hold four, the fold among them, so the settle would leave that sentence false.

`frame/plan.md` *Phases* row 3 names `test/chain-judgments.test.ts` for "calls of `foldOf` and `gateBefore`". The cases of `gateBefore`, `convergenceOf`, `stageName`, the prompts and `recordFrame` stand in `test/chain.test.ts`, so the new calls were added to those groups there (`skills/implement/SKILL.md` *A new test starts from its group*), and `test/chain-judgments.test.ts` ran as a run of the convergence paths through the changed gate. The cell names no command for `test/chain.test.ts`, `test/view.test.ts`, `test/settle.test.ts` and `test/last-look.test.ts`, each of which the phase added a case to; each ran under its suite's command (below).

### Decisions settled while building

- **The record's fold is read back from the sentence the daemon writes.** `chain.ts#foldDecided` writes "Round N's open findings change no design." or "Finding(s) … of round N change(s) the design, so the framer reframes it.", the sentences *The records* gives, and `chain.ts#foldsOf` takes a decision of the kind `fold` only where its `decided:` line is that sentence again, so the round and the findings come from the daemon's own form and no prose is guessed at. A fold of another sentence is none, and the gate asks the fold of its round again. `Standing` gains `folds` and `reframed`, read from the record of decisions and the design's foot at the head. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against* ("a line of the plugin's own forms in the one spelling the form gives it").
- **A fold of a round answers the judgment of convergence after it.** The fold is asked only after that judgment's `yes`, so where the record holds a fold of the round, `gateBefore` asks no judgment of convergence for it, as it asks none after this run's `yes`. Without it, a chain cut after the fold would ask the convergence again at its next start. Judged against *Scope* item 7 ("It comes after the judgment of convergence").
- **At the ceiling, the first step of a person's start asks the fold the round still owes**, since the person's word answers the stop and not the design. The chain command passes no frame to `gateBefore`, so a pane's session is asked no fold: the pane's session judges its own frame, as it judges the convergence. Judged against *Scope* item 7, which names `Daemon#runFold`, and `docs/architecture.md` *Code runs the order, the orchestrator judges*.
- **The fold is a stage of the kind `judgment` of its round, and the reframe one of the kind `frame` of its round.** *Scope* item 7 runs `orchestrator at judgment` for the fold, so its line reads "Judgment after round N" and stands with its round; the reframe's line reads "Reframe after round N" after it and before the fix pass. `stageName` names the reframe "The reframe after round N". The fold's commit carries the subject of the orchestrator's judgment after the round; the reframe's carries `chain.ts#reframeSubject`, "chore: record the reframe after round N", which `isRecordSubject` names.
- **The view names a decision of the kind `fold` "Fold judged".** *The words* gives none. `DecisionKind` gains `fold` in the protocol and the record's reader, the daemon's `decided` takes it, a look keeps it (`last-look.ts`), and the settle's list counts it after `answered`. Judged against *Scope* item 10, which adds `fold` to `DECISION_BLOCK`, and contract rule 12: each list of the kinds, enumerated by `git grep` on `route.{0,6}default.{0,6}scope.{0,10}answered` and by the type checker over `Record<DecisionKind, …>`.
- **`reframeStage` refuses a worktree whose change outside the `frame/` folder the reframe's commit would refuse**, before a session starts, as `frameStage` does for the frame.
- **The bundle's orchestrator definition holds the fold as its fourth judgment**, with the block and what a `yes` and a `no` start, and the framer's says how a reframe rewrites the frame and adds its line under the mark; its rule that the mark is the design's last line now passes the `Reframed` lines. The README counts four judgments, the fold one the daemon alone asks, without the words "the daemon's chain", which the bundle's case of both launches refuses.

### Seen red, and each unit broken

Each new case ran against the tree before its code (executed). The cases of `FOLD_BLOCK` and of a decision of the kind `fold` failed at `ae7e4d4b`, the first on `FOLD_BLOCK` not being exported, the second with the block refused and the refusal's list of kinds naming no `fold`. The new cases of `test/chain.test.ts` failed with each new unit missing (`foldOf is not a function`, `reframePrompt is not a function`, `frameFoot is not a function`, `foldDecided is not a function`), and the gate's two cases failed on the gate of `ae7e4d4b`, which read no frame. The sheet's case and the body's case failed at `6698b5f8` with "Framer" where "Reframe after round 1" was expected among round 1's stages. The four cases of `test/chain-handover.test.ts` failed at `01b867ed`, the daemon not yet wired: scenario 1's chain held no judgment after round 1, the fold's two cases no fold, and the case of a chain started again timed out with the chain at its end and no stop. The bundle's new case failed against the definitions of `ae7e4d4b`, and its case of the four judgments on "Your prompt asks one of four judgments". The cases of the view's label, the settle's count and a look's fold were shown red with `view.ts`, `settle.ts` and `last-look.ts` as they stood at `ae7e4d4b` and the rest of the change in place (label `undefined`; no `fold` line; 15 cases of the look failing). The case of the reframe's commit, the case of the check's frame arm and the case of `reframeStage` were written after their code; their red is the breaks below.

`agentic mutate` ran each break with the phase committed (executed):

| Unit | Break | Cases | Verdict |
|---|---|---|---|
| `chain.ts#gateBefore`, the fold | `none` in place of `fold` | `test/chain.test.ts -t 'before a fix pass\|fold\|reframe\|foot of a design\|framer \(#55'`, at `35a62ae3` | red |
| `gateBefore`, the reframe | `none` always | the same | red |
| `gateBefore`, a fold answers the convergence | the fold not read | the same | red |
| `gateBefore`, a framer's routing | not read | the same | red |
| `gateBefore`, the design at the head | not read | the same | red |
| `chain.ts#foldOf`, a finding named twice | not refused | the same | red |
| `foldOf`, a finding the round does not leave open | not refused | the same | red |
| `chain.ts#foldsOf`, the sentence spelled as `foldDecided` spells it | not compared | the same | survived |
| `chain.ts#frameFoot`, the `Reframed` lines | read as no such line | the same | red |
| `chain.ts#stageName`, the reframe | named "The frame stage" | the same | red |
| `stage-records.ts#recordFrame`, the reframe's line | not read | `test/chain.test.ts -t reframe` | red |
| `recordFrame`, the line by the framer | any party | the same | red |
| `recordFrame`, the reframe's subject | `FRAME_SUBJECT` | the same; and `test/pr-check.test.ts -t 'reframe Owlery committed'` | red, red |
| `stage-records.ts#reframeStage`, a change outside the frame folder | not refused | `test/chain.test.ts -t reframe` | red |
| `inspection-sheet.ts#STAGE_NAMES.frame` | "Framer" for every round | `test/inspection-sheet.test.ts test/pull-request.test.ts -t 'Reframe\|reframe'` | red |
| `composeBack`, the frame of round 0 alone before the rounds | every frame line before | the same | red |
| `ROUND_KINDS`, `frame` | removed | the same | red |
| `record-blocks.ts#FOLD_BLOCK`, `yes` with no findings | not refused | `test/record-blocks.test.ts test/decision-record.test.ts -t fold` | red |
| `FOLD_BLOCK`, `no` with findings | not refused | the same | red |
| `DECISION_BLOCK`, the kind `fold` | removed | the same | red |
| `daemon.ts#runChain`, the fold run | never run | `test/chain-handover.test.ts -t fold --testTimeout 40000`, at `35a62ae3` | red |
| `runChain`, the reframe run | never run | the same | red |
| `runChain`, the standing given to the gate | not given | the same | red |
| `runFold`, the decision's kind | `route` | the same | red |
| `runReframe`, the round given to `recordFrame` | not given | the same | red |
| `DECISION_KINDS`, `fold` | removed | the same | red |
| `chain.ts#standingOf`, the folds | none | the same | red |
| `standingOf`, the reframed rounds | none | the same | red |

The surviving mutant took a decision whose `decided:` line is near the daemon's sentence and not it, such as "Finding 2 and 3 of round 5 change the design, …", as a fold. `a9b320e9` adds that sentence to the case of `foldsOf`; the same mutant, run again against `-t 'records a fold as a decision'`, is red.

### The runs of the phase's set

Each by the command the *Verified by* cell names, from `apps/desktop` (executed). `a9b320e9` changed `test/chain.test.ts` alone after `7562d7a9`, and `35a62ae3` the same file alone, so the runs at `7562d7a9` ran the code of `a9b320e9`:

| Command | At | Result |
|---|---|---|
| `node scripts/test-in-electron.mjs test/chain-judgments.test.ts` | `7562d7a9` | 39 passed |
| `node scripts/test-in-electron.mjs test/chain-handover.test.ts` | `7562d7a9` | 16 passed |
| `node scripts/test-in-electron.mjs test/decision-record.test.ts test/record-blocks.test.ts` | `a9b320e9` | 253 passed |
| `node scripts/test-in-electron.mjs test/pr-check.test.ts` | `7562d7a9` | 36 passed |
| `node scripts/test-in-electron.mjs test/inspection-sheet.test.ts` | `a9b320e9` | 15 passed |
| `node scripts/test-in-electron.mjs test/pull-request.test.ts` | `a9b320e9` | 43 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts`, after `pnpm run build` | `7562d7a9` | 35 passed |
| `OWLERY_BACKGROUND=1 pnpm run test:app`, after `pnpm run build` | `a9b320e9` | 284 passed, 9 skipped, 20 files |

The phase added cases to four files the cell names no command for, and ran each under its suite's command at `a9b320e9`: `node scripts/test-in-electron.mjs test/chain.test.ts`, 197 passed; `node scripts/test-in-electron.mjs test/settle.test.ts test/last-look.test.ts`, 40 passed; `node scripts/test-in-electron.mjs test/view.test.ts`, 692 passed. The built-app runs took the shared lock and ran under `caffeinate -s -i` with the lid open. The files outside the cell that read a path the phase changed and that it did not run are named in `gaps.md` for the broad gate.
