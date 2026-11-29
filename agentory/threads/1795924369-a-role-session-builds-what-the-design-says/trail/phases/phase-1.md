# Phase 1: 1795924369-a-role-session-builds-what-the-design-says

## What this phase found

### The frame read against HEAD `67e4632b`

The frame's statements of the tree are dated to `f3cb776b` and `01eb2313`. The merge `df80b29d` brought the release at `4750a1ca` with #453, #455, #463, #460, #457, #456 and #53. Each coordinate below moved, or HEAD contradicts it. The coordinates are those of HEAD before this phase's commit, read with `grep -n` on each file.

| Frame coordinate at `01eb2313` | At `67e4632b` |
|---|---|
| `chain.ts#Standing` `:363`, `#Step` `:485`, `#stepOwed` `:582`, `#standingOf` `:706` | `:376`, `:533`, `:639`, `:765` |
| `stepOwed`'s two arms of `route` in one `if` `:585`, and `frame` or `framed` `:586` | `:642` and `:643`, each still one `if` |
| `standingOf`'s read of `built` `:750` to `:752` | `:806` to `:811`, still read only where `left` stands or `planning` is `framer` |
| The comment of `Step`'s `framed` `:491`, `framedSays` `:1310`, `daemon.ts:4139` and `:4203`, `test/chain.test.ts:515` | `chain.ts:539`, `:1485`, `daemon.ts:4552` and `:4634`, `test/chain.test.ts:553` |
| `decision-record.ts` `PLANNING_ANSWERS` `:99`, `RouteRows` `:105`, `routingAnswer` `:153`, `routeRows` `:216` | `:117`, `:123`, `:171`, `:234` |
| `stage-records.ts#outsideFrame` `:300`, `#frameStage` `:316`, `#recordFrame` `:357`, `#recordVerdict` `:601` | `:486`, `:502`, `:551`, `:782`, and its `routingAnswer(routing ?? "", "Implementation")` at `:806` |
| `Daemon#whyNoChain` `:4071`, the `Broad gate` ask `:4087`, the refusal of a change no commit holds `:4092` | `:4389`, `:4405`, `:4411` |
| `Daemon#runChain` `:4158`, `#runStage` `:4300`, `#runFrame` `:4353`, `#runFixPass` `:4420`, `#runRuling` `:4493`, `HEADLESS_LIMIT_MS` `:220` | `:4579`, `:4731`, `:4784`, `:4851`, `:4926`, `:285` |
| `protocol.ts#CHAIN_STAGE_KINDS` `:636`, `ChainStage.round` `:656`, `ROLE_STAGES` `:777` | `:663`, `:684`, `:816` |
| `role-grants.ts#GRANTS` `:48`, `#verdictOn` `:165` | `GRANTS` at `:48`; #460's refusal of a `.git` or `.gitattributes` part stands in `verdictOn`, keyed by `grant.writes` (`:182`) |
| `view.ts#STAGES` `:559`, `#ROLE_STAGE_SAYS` `:1222` | `:660`, `:1489` |
| `chain-command.ts#FRAME_OWED` `:283`, `#FRAME_IN_A_PANE` `:286`, `#owes` `:292`, `stepHere`'s arm of the frame `:403` | `:286`, `:289`, `:295`, `:406` |
| `inspection-sheet.ts#STAGE_NAMES` `:87`, `#composeBack` `:259`, `inspection-state.ts#owedSays` `:43` | unmoved |

HEAD also contradicts a statement of the frame. *Grounding*, the section of `01eb2313`, row of `git log --first-parent`, says "#53 and #55 are not merged". At HEAD #53 stands, as `4750a1ca` (#486). So the clauses "Where #53 has merged first" of *Scope* item 10 hold: `Daemon#batchOwedBeforeBuild` and `stage-records.ts#recordNoBatch` (`:175`) stand, and `runChain` asks the first at `daemon.ts:4624`. #457's `chain.ts#TAKES_NO_UNMERGED_WORK` stands at `:502`, so *Scope* item 8's clause "Where #457 has merged first" holds too. #129 is not merged, so the clauses "Where #129 has merged first" of *Scope* items 1 and 3 and of the *Verified by* cell do not hold. That sentence is in a frame section this phase does not write, so the hand-back names it for the fold.

The census of the *Verified by* cell, at HEAD before the phase: `git grep -n -F 'seal mutate' HEAD -- . ':!agentory/threads/1795924369-a-role-session-builds-what-the-design-says'` printed the seven lines *Grounding* names, at the same coordinates (executed). After the phase the same search over the working tree prints nothing and exits 1 (executed).

### Departures from the frame, each with its grounds

1. **`workflow.ts#writeDefinitionModels` writes a definition that two stages share once, and refuses stages that share one and name two models.** *Scope* item 3 makes `build` and `fix-pass` the first two stages that share an agent's definition, `agents/crafter.md`. #129's branch at its tip sets every stage's model to `"opus"` in `owl-chain.json` (read with `git show origin/feat/129-a-stage-has-a-default-model-and-routing-recommends-one:apps/desktop/role-bundle/workflows/owl-chain.json`), and its `writeDefinitionModels` is the release's (read the same way). After #129 merges, the release's writer would write `agents/crafter.md` once for each stage, and `withModel` throws on the second write, because the definition then names a model of its own. So the build would stop. A refusal of two different models, a model and null among them, is the rule a pane's subagent needs, since it runs on the one model its definition names. This was judged against *Scope* item 3 and the row of #129 in *Overlap with the release*, and against `skills/core/SKILL.md` *The rule a mechanism is kept against*, which asks for the change a problem calls for.
2. **`skills/verify/SKILL.md` takes AgenticSeal 0.41.0's *Phase boundary* row and its paragraph *A suite is a command the repository runs test files with*.** *Scope* item 5 names only *A unit* and the row *Names or places only*. *Scope* item 4 has step 7 take 0.41.0's sentence, which runs the set "under the commands that row states". The bundle's row said "in one command", so step 7 would cite a row that contradicts it. The build stage's launch carries this skill, so a crafter would read both. This was judged against *Scope* item 4 and contract rule 19.
3. **`PairKey` and `pairKey` move from `role-grants.ts` to `shared/protocol.ts`, and `role-grants.ts` re-exports both.** *Scope* item 1 keys `view.ts#ROLE_STAGE_SAYS` by the pair, and no file of the renderer imports from `src/daemon/`. The type and the function are unchanged, so this is a move, proved by the existing cases at the new place: `test/daemon.test.ts`, `test/workflow.test.ts` and `test/claude-adapter.test.ts`, all green (executed). Census: `git grep -n 'export type PairKey\|export function pairKey'` prints `apps/desktop/src/shared/protocol.ts` alone (executed).
4. **The crafter's *Job* names a keep file's lines without the citation 0.41.0 gives them.** 0.41.0 cites `skills/verify/SKILL.md` *An absence claim is only as good as the search behind it*, and the bundle's copy of that section does not state keep files (read). The line names the files instead, `frame/keep-<N>.txt` or `frame/keep-<N>-paths.txt`. The bundle's `agents/framer.md` (`:34` and `:146`) cites the same section for the keep file. `gaps.md` *Not done* names that gap.
5. **The bundle's `README.md` last paragraph names the crafter at a build.** *Scope* item 5 names three other sections. That paragraph lists what each role does in the Owl Chain. Without the clause, it would name the crafter's fix pass alone (contract rule 19).
6. **The cases that pin a pair's places key the sessions by the pair.** The two cases of `test/daemon.test.ts` that start every pair (`gives each role's session the places…` and `ends the prompt…`) read the sessions from a map keyed by the role, which the crafter's two pairs would share. The ledger case's line with an unknown kind named `build`, which is a kind now, so the line names `deploy`.
7. **The pins of the crafter's and the skill's absence of AgenticSeal's mutation command are patterns, `/seal\s+mutate/u`.** The *Verified by* cell's census `git grep -n -F 'seal mutate'` covers `test/`. A pin written as the literal would make the census print its own line. This is a report under contract rule 18, and no code was bent: the pattern refuses the same text.

The step `skills/verify/SKILL.md` *A unit* gives a crafter the frame's by-hand break (*Scope* item 4). This phase broke its units with AgenticSeal's `agentic mutate`. The builder here is AgenticSeal's crafter, whose own definition has it run that command.

### Seen red, and each unit broken

The new and changed cases ran against the code at `67e4632b` with this phase's code, bundle and scripts stashed, and the cases left in place (executed, `git stash push -- apps/desktop/src apps/desktop/role-bundle apps/desktop/package.json`):

- In `node scripts/test-in-electron.mjs test/workflow.test.ts test/view.test.ts test/inspection-sheet.test.ts test/ledger.test.ts test/claude-adapter.test.ts`, 15 cases failed and 814 passed. Each new case of the five files failed, and each changed case whose list gained the build's pair failed too. The case of a shared definition failed on the loader's refusal of `stages.build`, which names another guard. Its own guard was shown red by the break *shared-check* below.
- In `node scripts/test-in-electron.mjs test/chain.test.ts -t build`, the two new cases failed. In `test/daemon.test.ts`, filtered to the four cases this phase touched, the four failed. In `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts -t "the role bundle"`, four failed: the crafter's new case, the notice, the roles of `ROLE_STAGES` and the workflow's models.

`agentic mutate` was run once for each unit, with the phase committed at `9771b389`, each break's cases under the machine's lock (executed):

| Unit | Break | Cases | Verdict |
|---|---|---|---|
| `chain.ts#stageName("build")` | "phase" read as "round" | `test/chain.test.ts -t 'build stage in a chain'` | red |
| `CHAIN_STAGE_KINDS`'s `build` | removed | `test/chain.test.ts -t 'build 2'` | red |
| `ROLE_STAGES`'s `crafter at build` | removed | `test/ledger.test.ts` | red |
| `WORKFLOW_PAIRS`'s `crafter at build` | removed | `test/workflow.test.ts -t 'reads from the bundle'` | red |
| `owl-chain.json`'s build documents | `skills/verify/SKILL.md` read as `fix-pass.md` | the same | red |
| `view.ts#STAGES.build` note | "Building" | `test/view.test.ts -t 'build stage runs'` | red |
| `view.ts#STAGES.build` short | "Crafter, build" | `test/view.test.ts -t 'second row, in short'` | red |
| `ROLE_STAGE_SAYS["crafter at build"]` | "Crafter, fix pass" | `test/view.test.ts -t 'by its pair'` | red |
| `inspection-sheet.ts#STAGE_NAMES.build` | "Crafter" | `test/inspection-sheet.test.ts -t 'Build of phase'` | red |
| `writeDefinitionModels`'s refusal of two models | `else if (false)` | `test/workflow.test.ts -t 'share'` | red |
| `writeDefinitionModels`'s one write of a shared definition | each stage again | the same | red |
| `GRANTS["crafter at build"]` | `writes: "nowhere"` | `test/claude-adapter.test.ts -t 'tools of its grant'` | red, on a second run bounded at 1800 s |

The first run of the grant's break timed out after 300 s on its run without the break, while it waited for the machine's lock, and gave no verdict.

The key `crafter-build` of `role-session.test.ts#REFUSED` has no break that turns a case red. A script whose key names no pair runs no case, and the run passes with three cases skipped. What shows the key was read is the run's own count, `1 passed | 2 skipped`, from `pnpm run role:refusal:crafter:build` (executed).

### For the merge of the base after #129 lands

This phase builds on the release and leaves #129's tables (the last row of `frame/plan.md` *Judgments of the run*). The merge after #129 owes each of these:

- `shared/stage-models.ts#STAGE_WORDS` gains `build` ("Builds"), and `daemon/stage-models.ts` reads the stage by its name `build`, as *Scope* item 1 and *Data & interfaces* state.
- `role-bundle/workflows/owl-chain.json`'s `build` stage takes the `model` the `fix-pass` stage holds, `"opus"` on #129's branch (*Scope* item 3). `writeDefinitionModels` refuses the bundle where the two differ (departure 1).
- The lists of each stage's model in `test/workflow.test.ts`, `test/role-bundle.test.ts` and `test/claude-adapter.test.ts` gain the crafter's build at #129's model.
- `node scripts/test-in-electron.mjs test/stage-models.test.ts`, which the *Verified by* cell names where #129 has merged first.

### For phase 2

- `workflow.ts#SKELETON`'s docstring names the order of the frame, the rounds and the inspection, and no build. *Scope* item 6 builds that order, so phase 2 rewrites the docstring.
- `composeBack` draws a build's line among the lines after the rounds. The new case of `test/inspection-sheet.test.ts` reads the line from `before` and `after` joined, so it holds whichever list *Scope* item 12 places it in.
- `docs/architecture.md` *Agent adapters*, the paragraph opening **A role session's commands run in the operating system's sandbox**, names the runs `role:refusal`, `role:refusal:inspector` and `role:refusal:crafter` as the ones that try the file tools' reads. `## Rule changes` names no operation on that sentence, and this phase changes no policy document.
