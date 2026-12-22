# Implementation Plan: a sentence about the code is read before the inspection

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The crafter reads the sentences its own commits add, at each stage, before the hand-back | The writer misreads its own sentence again, and the inspector withholds as today. | chosen: it changes what `frame/grounding.md` *Facts* names as the producer. The session still holds the code, so the read adds almost nothing to a stage, which the rate of release 0.17.0 asks for. |
| The prompt names the places and the commits, and lists no sentence | A crafter skims, since nothing counts what it read. | chosen: what a sentence says is meaning, and the daemon names only what it knows exactly. |
| The rule stands once, in the crafter's definition, and the prompt cites it | The two drift apart. | chosen: a case holds that the opening the prompt cites stands in the definition in the tree. |
| The structure that leaves a phase's range to the round is kept, but for the sentences | A defect of the phase's code waits for the round. | chosen over a whole read of each phase's range: the premise, that the round reads the phase's diff in its own context, was read in `apps/desktop/role-bundle/agents/proofer.md` and holds for the code. It fails only for the sentences, which no text asks the round to read. |
| The repair's bound reaches the pane's session as a key of its own beside `says` | A session reads `says` alone. | chosen: `says` stays the inspector's words unchanged, and the skill's row names both keys. |
| The exact words of H1's paragraph, of H2's sentence and of the rule in the definition | A word reads poorly. | left to the build: each is read as prose by an agent, no program matches it, and `frame/design.md` H1, H2 and S1 state what each says. |
| Any further text outside the policy root that says a phase reads nothing of its range in other words | A role reads two rules. | left to the build: the reader is the proofer, in `trail/phases/phase-1.md` under `## What this phase found`, which names each place found and changed. |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A crafter reads what it wrote about the code against that code before it hands back, and a session that repairs a withheld inspection is told to change only what the reason names. *Scope* items 1 to 5; H1 and H2; S1 to S8. | The narrow runs, files of `test:unit` and of `test:app`. For the first *Done when* item: cases over the four prompts as the daemon's code composes them, and a case that reads the rule in `apps/desktop/role-bundle/agents/crafter.md` in the tree. Its run on the real path spawns an agent, so the orchestrator takes it: a crafter session on the branch's bundle, given a build's prompt as the branch composes it, over a temporary repository whose one phase adds a function with a failure path, its docstring and `changelog.md`. The run reads in the session's transcript that the read came after the last commit and before the hand-back. For the second item, the build's run: the built chain command's `inspect`, in a temporary repository whose records owe an inspection, handed an answer whose verdict is `withheld`, prints the reason whole and `repair`. | ea41dd988 |

One phase holds both halves, since each is a few texts and their cases. Where the run has to cut it, *Scope* item 3 stands alone.

## The reading that shows the change acted

The orchestrator of a later release takes it at that release's settle, as this frame took it: the share of `withheld` verdicts that stand on a sentence the code contradicts, over the work items of the daemon's own chain. This repository's runs under the plugin do not load the bundle, so their verdicts do not show it. Where such verdicts go on, the next step is the proofer's read that `frame/grounding.md` *Alternatives dropped* names. Where a release holds none before and after, the paragraph of the prompt can go.

## Overlap with the release

Read on 2026-12-22: issues #1760, #1781, #1761 and #1739, the routing on #1760's branch, and #1739's branch, whose frame was being written. Neither branch held a build.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1760 with #1781 and #1761 | *Code runs the order, the orchestrator judges* of `docs/architecture.md` and its Korean twin, in other paragraphs. It may change the reading of a gate's note in `apps/desktop/role-bundle/agents/inspector.md` and that note's line in `apps/desktop/src/daemon/chain/prompts.ts`. This work leaves the definition alone and changes other functions of the module. | #1786 | It is the smaller of the two and likelier to clear first. Neither reads what the other changes. |
| #1739 | The same section of `docs/architecture.md` and its Korean twin, where each adds a rule | #1786 | Two rules added at one place conflict in text alone, and the later merge keeps both. |

## Operational impact

The work adds no migration, no environment variable, no configuration key and no dependency, and moves no version. No stored record changes its form. The chain command's `inspect` prints one more key where the verdict is `withheld`, and a session under an earlier build prints none. The issue's *Done when* and its item 2 have to read as Q1 of `frame/questions.md` gives them before the inspection, since the inspector reads the change against the issue.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-22 | What did the reading of the frame against the issue propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | The frame as the framer handed it back, in the commit that holds this row. Each item of the issue's *Done when* as narrowed that day has a place in *Scope*: the prompts in items 1, 2 and 4, the repair in item 3. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-22 | Which prefix the pull request's title takes: `feat:`, since a crafter's prompt and the chain command's answer say what neither said. | The issue's title | the titles merged into the release branch |
| 2026-12-22 | Do the commits of a cut session of the same pass belong to the read of the session that takes the pass up again? Yes, as S4 has it for a build. S3 and H1 of `frame/design.md` say so. | `trail/rounds/round-1.md` finding 3 | S4 of `frame/design.md` |
| 2026-12-22 | Do the numbers of the rule in `docs/architecture.md` hold? Yes: the framer's script, run again, gave 17 changes with 19 to 1,232 sentences and 231 at the middle, settles and version moves aside. | `trail/rounds/round-1.md`, *Not judged* | the history from `v0.15.0` to `ac8d619ef` |
