# Phase 2: 1796100366-the-chain-and-its-cases-stand-in-two-huge-files

## What this phase found

### The frame read against the commit the phase began at

The phase began at `d529f028`. `git diff --stat aeec0b71 d529f028 -- apps docs scripts` prints nothing (executed), so the code phase 1 left is the code this phase built on. The frame holds for this phase. H2 places every unit of the banners *The routing a first start writes*, *The prompts*, *The reading of a stage's answer* and *The calls a role's rule refused* that its rows name, and the units no row names are the build's (*Alternatives considered* row 19), placed in the table below. Three points of the frame stand as the build met them:

- `fixedCommitsHeld` is `async` and reads the worktree's commits through `worktrees.ts`. H2 gives "a fix pass's record" to `answers.ts`, so it stands there with the units it reads (`ClosedFinding`, `underPlace`). The rule that the pure functions stand apart from the reads of a worktree is *Alternatives considered* row 6, which the plan states for the order alone (`step.ts` and `standing.ts`), and this phase applies it to no other module.
- `routing.ts` imports the type `OrchestratorRoute` from `judgments.ts` (`JUDGED_ROWS` and `judgedRoutingText` name it), and `judgments.ts` imports the value `afterBatch` from `routing.ts`. The first import is `import type`, which the bundle and vitest erase, so no module of `chain/` imports another in a cycle when the app runs. S7's search names imports of `chain.ts` alone and says nothing of this.
- After this phase, a runtime cycle would have stood between `standing.ts`, `judgments.ts` and `prompts.ts`: `standing.ts` reads `foldsOf` in `judgments.ts`, `judgments.ts` reads `diffGiven`, `openingLine`, `issueRecordPath` and `StagePrompt` in `prompts.ts`, and `prompts.ts` read `TAKES_NO_UNMERGED_WORK`, which phase 1 placed in `standing.ts`. No top-level line of the three reads an import of that cycle, so it would have loaded (read, and not run), but a later change that read one at load would fail. So this phase moved `TAKES_NO_UNMERGED_WORK` to `prompts.ts`, its one reader in the tree's source: at `0a04142a`, `git grep -n TAKES_NO_UNMERGED_WORK -- apps/desktop/src` names lines of `prompts.ts` and `chain.ts`'s re-export line, and no other file (executed). The constant is a unit phase 1 placed under row 19, so its move departs from phase 1's record and from no row of the frame.

### Where the units H2 does not place stand

Each unit of this phase's banners that no row of H2 names, and its module (*Alternatives considered* row 19):

| Unit | Module | Grounds |
|---|---|---|
| `PROMPT_DIFF_CHARS` | `prompts.ts` | `diffGiven` alone reads it, as phase 1's record says. |
| `issueRecordPath` | `prompts.ts` | `buildPrompt` in `prompts.ts` and `routePrompt` in `judgments.ts` read it, and `judgments.ts` already imports `prompts.ts`. |
| `TAKES_NO_UNMERGED_WORK` | `prompts.ts`, moved from `standing.ts` | The section above. |
| `framedSays`, `paneWorksSays`, `unplannedSays` | `says.ts` | Each is the sentence of where a chain rests or waits, which is the subject of `says.ts` (H2's row for `says.ts`), and no prompt. They stood under the banner *The prompts* at the base, so H2's row for `says.ts`, which opens "From the head", no longer names every source of what the file holds. |
| `ORCHESTRATOR` | `judgments.ts` | It is the role the orchestrator's prompts are launched as, and `judgments.ts` holds those prompts. |
| `FROM_SAYS`, `modelsShown` | `judgments.ts` | `routePrompt` alone reads them. |
| `Ruling` | `judgments.ts` | It is the reading of the orchestrator's answer to a stage's questions, which `rulingsOf` returns. |
| `convergenceDecided` | `judgments.ts` | It is the sentence the daemon records of the judgment of convergence, beside `foldDecided`. |
| `JUDGED_SAYS`, `routeJudgedSays`, `LOOK_DOES`, `lookStep` | `judgments.ts` | H2 gives `judgments.ts` "the sentences of what was judged". |
| `blocksOf` | `answers.ts`, now with `export` | `asksOf` and `leftStepsOf` in `answers.ts` read it, and so do the readings of the orchestrator's answers in `judgments.ts`, so it gained the word `export` before its definition, as S4 allows. |

Three more units gained `export` the same way: `afterBatch` in `routing.ts`, which `modelsShown` and `recommendationsOf` in `judgments.ts` read, and `diffGiven` and `openingLine` in `prompts.ts`, which the orchestrator's prompts in `judgments.ts` read. `chain.ts` does not export any of the four, so H1's list of names is the base's.

### The choices left to the build

- **Row 18, how `chain.ts` re-exports.** As in phase 1: one line `export { … } from "./chain/<module>";` for each module, with `type` before each interface and type alias.
- **Row 20, how the lines moved.** By phase 1's scripts, `split.py` over the base's `chain.ts`, with an assignment of every one of the 216 units to its module. The assignment keeps each of phase 1's placements but `TAKES_NO_UNMERGED_WORK`. The scripts' output for `record-names.ts`, `pull-request.ts`, `step.ts` and `store.ts` is byte for byte the file phase 1 committed (`diff` printed nothing, executed). The assignment and the opening comments stand in this phase's scratch directory, `phase-2/` under the work item's name, as `assign-2.json` and `comments-2.json`.
- **Row 23, the opening comments.** `routing.ts` and `answers.ts` open with a comment that names what each holds. The comments of `prompts.ts` and `judgments.ts` are rewritten to name what each holds now. The comment of `says.ts` adds where a chain rests, for the three sentences above. In `chain.ts`, the paragraph phase 1 added is rewritten to name each module of `chain/` with its subject and to say that the file holds no definition. Three sentences of the opening comment said that this file holds and reads what the modules now hold, and are rewritten to say that the chain's modules hold it, that the chain reads whether the gate holds, and that the chain command reads the order through this file.

### The proof of the move

The phase adds no behaviour: every unit moved with its body, signature and comment unchanged. So, by the row *Names or places only* of the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, no case was written and no `agentic mutate` ran. The old path keeps every name (H1), so no old spelling leaves the tree, and the census of that row is the comparisons below. Each ran at `0a04142a` (executed):

- **S4, the comparison of the whole of `chain.ts`.** `compare_s4.py` over the base's 216 units printed `units 216, placed 216, departures 0`, the seven lines `EXPORT ADDED` for `listed`, `listedWords`, `firstRefusal`, `afterBatch`, `diffGiven`, `openingLine` and `blocksOf`, and exit 0. It places 25 units in `answers.ts`, 28 in `judgments.ts`, 19 in `prompts.ts`, 25 in `routing.ts`, 40 in `says.ts` and 10 in `standing.ts`, and none in `chain.ts`. Shown red: on a copy of `chain.ts` and `chain/` with the pattern of `ANSWERED` in `routing.ts` changed, it printed `UNIT ['ANSWERED'] found 0 times` and that unit's two lines as other lines, and exit 1.
- **H1, the exports of `chain.ts`.** `exports_h1.cjs` printed `base exports 173, head exports 173, departures 0`, and exit 0.
- **S6.** From the repository's top, the first search of `frame/design.md` *User scenarios & acceptance* printed nothing, and exit 1. At `aeec0b71` the same pattern counts 95 definition lines in `chain.ts` (`git show aeec0b71:apps/desktop/src/daemon/chain.ts | grep -cE` with the pattern).
- **S7.** The second search printed nothing, and exit 1, over the ten files of `chain/`. On the copy above, with the line `import { a } from "../chain";` added to `answers.ts`, the same pattern printed that line.
- **S5.** `wc -l` gives `chain.ts` 75 lines, `answers.ts` 306, `judgments.ts` 447, `prompts.ts` 406, `pull-request.ts` 108, `record-names.ts` 157, `routing.ts` 382, `says.ts` 223, `standing.ts` 286, `step.ts` 324 and `store.ts` 168. No file stands past 800 lines.
- **S1, the paths so far.** `git diff --stat 39d33ea2..HEAD` names `chain.ts`, the ten files of `chain/` and this work item's records, and no other path.

The runs of the phase's *Verified by* cell, at `0a04142a` (executed):

- `pnpm run typecheck` in `apps/desktop`: exit 0.
- `node apps/desktop/scripts/tests-reading.mjs` over `chain.ts` and the ten files of `chain/` listed the same 34 test files as phase 1: 2 of the layer `logic`, 9 of `process`, 14 of `pty` and 9 of `app`.
- `node scripts/test-in-electron.mjs` on the 25 files of the layers `logic`, `process` and `pty` among them, in one command: `Test Files 25 passed (25)`, `Tests 1490 passed (1490)`, exit 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app`, the run on the real path for S8, which built `dist/` with the daemon and the chain command bundled from the modules: `Test Files 18 passed | 2 skipped (20)`, `Tests 292 passed | 11 skipped (303)`, exit 0. As in phase 1, the cases of `test/role-session.test.ts`, one of the 34, each skip unless an environment variable names a real `claude` run; `gaps.md` names it for this phase.

### What the next phase needs

- `chain.ts` holds its opening comment and one re-export line for each module of `chain/`. The module that holds each name is on those lines.
- The test files phases 3 to 5 write import the modules by their own paths (*Alternatives considered* row 15). `framedSays` and `unplannedSays`, which the group *a stage's prompt* of `chain.test.ts` reads, stand in `says.ts` and not in `prompts.ts`, as does `paneWorksSays`, which the group *a chain as the store reads it* reads. `TAKES_NO_UNMERGED_WORK` stands in `prompts.ts`.
