# Phase 1: 1798507549-the-bundle-takes-what-agenticseal-learned

## What this phase found

**The frame holds, but for one command of its *Phases*.** `node scripts/file-sizes.mjs`, which the paragraph above the table gives each phase to run, checks nothing: the module holds the bound and runs no code of its own, so the command prints nothing and exits 0 whatever the tree holds. `apps/desktop/test/file-sizes.test.ts` is the check of the 1000 lines, and this phase ran it. Phases 2 and 3 run that file for it.

**Places outside the lists of R1 and R2 that state one of the two facts.** The row of `frame/plan.md` *Alternatives considered* on such places leaves them to the build.

- `apps/desktop/role-bundle/skills/implement/framing.md`, "A search you write into a cell is run before the cell states its result", sent a line the build changes to a *Scope* item. It now sends the line to `## Statements of a rewritten fact`, as `b58d7278` of AgenticSeal does.
- `apps/desktop/role-bundle/skills/implement/framing.md`, "A frame writes nothing for a fact the work does not meet", read against H1's no-change block. The sentence now excepts that block.
- `apps/desktop/test/role-bundle-frame.test.ts` pinned `## Removes` as the heading right after `## Rule changes` in the design's template. The pin now holds the new section between them.
- `apps/desktop/role-bundle/skills/verify/SKILL.md`, "names the lines a later phase changes or removes by that phase's *Scope* items", stands: the block of each fact names its *Scope* item, so the sentence still leads to the lines.

**Choices taken from the `left to the build` rows.** The new cases stand in a file of their own, `apps/desktop/test/changed-facts.test.ts`, named after the module, since both sides of the prompt and the rule it cites belong to one subject. `scripts/suite-reads.mjs` names it among the readers of the role bundle, which `ownPath` of the suite asks of each such file. The part of S5 that the daemon hands over, the commit the branch left the base at, is an assertion in the case of `apps/desktop/test/build-stages.test.ts` that builds the last of two phases.

**The search comes after the breaks of step 6 and before the runs of step 7 of `agents/crafter.md`.** H2 fixes the rule and not the step. A correction changes files that a test may read, so the runs have to come after it (`agents/crafter.md`, "A correction is a change of your work, so a run it owes comes after it").

**The prompt's paragraph stands above the one on the sentences a stage adds.** `apps/desktop/test/added-sentences.test.ts` holds that paragraph directly above the heavy runs for a last phase too, and the search comes first in the crafter's order.

**A statement in the policy root that a work item may not edit is left by the search, and named.** S6 says that the crafter corrects what it may write. In Owlery's own chain the settle writes the policy root from `## Rule changes`, so the rule names three kinds the crafter leaves: a statement of a past moment, one an operation rewrites, and any other in the policy root, which is a gap of the frame. It was judged against `apps/desktop/role-bundle/skills/implement/SKILL.md` *Document layout — two roots, three lifetimes*.

**A row that reads `rule change` is no finding of a round.** S8 has a listed statement that still states the old fact be one. The policy root still reads as it did until the settle, so without this sentence each rule change would have been a finding at every round. The round reads the row against its operation. It was judged against the same section.

**What phases 2 and 3 build on.** `apps/desktop/role-bundle/templates/records/sdd-design.md` holds `## Statements of a rewritten fact` between `## Rule changes` and `## Removes`, and H5 stands in `## Scope`, which this phase did not touch.

Each break of a unit or a seam was seen red. `<cases>` stands for `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/changed-facts.test.ts'`. The seams are the call of `changedFactsLine` in `apps/desktop/src/daemon/chain/prompts.ts#buildPrompt`, with its condition and the commit it is given:

```
agentic mutate apps/desktop/src/daemon/chain/prompts.ts --replace '...(given.last ? [changedFactsLine(given.fork), ""] : []),' '' --replace '...(given.last ? [changedFactsLine(given.fork), ""] : []),' 'changedFactsLine(given.fork), "",' --replace 'changedFactsLine(given.fork)' 'changedFactsLine(given.from)' --tests "<cases>"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (34.5s)
```

The seam of the commit that `apps/desktop/src/daemon/build-stages.ts#buildStage` hands over, held by the case of `apps/desktop/test/build-stages.test.ts` that opens "runs the command of `Tests reading paths` once in the worktree":

```
agentic mutate apps/desktop/src/daemon/build-stages.ts --replace 'from: before?.commit ?? fork, fork, issue,' 'from: before?.commit ?? fork, fork: before?.commit ?? fork, issue,' --timeout 3000 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/build-stages.test.ts'"
red: the cases failed against the mutation (exit 1) (78.6s)
```

The paragraph and the constant of `apps/desktop/src/daemon/chain/changed-facts.ts`:

```
agentic mutate apps/desktop/src/daemon/chain/changed-facts.ts --replace 'fact the work changed";' 'fact it changed";' --replace "every phase's among them, " '' --tests "<cases>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (24.3s)
```

The sentences of the bundle's texts were broken the same way, with the sentence cut or turned round: five in `agents/crafter.md`, three in `templates/records/sdd-design.md`, two in `skills/implement/framing.md`, two in `skills/code-review/SKILL.md` and one in `agents/proofer.md`. Each came back red. The call on `skills/code-review/SKILL.md`:

```
agentic mutate apps/desktop/role-bundle/skills/code-review/SKILL.md --replace 'A statement that still states the old fact there is a
   finding' 'A statement that still states the old fact there is a nit' --replace 'reads as it did and is no finding' 'reads as it did' --tests "<cases>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (18.2s)
```

The changed pins of `apps/desktop/test/role-bundle-frame.test.ts` and `apps/desktop/test/role-bundle-review.test.ts` were seen red against the bundle before the phase:

```
agentic red --from 3da554979 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts test/role-bundle-review.test.ts'" apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as 3da554979 holds them, exit 0 at HEAD 860e58acb; 0 of 1 paths did not stand at 3da554979, and 0 files of HEAD's were taken out; 4.1s)
```

**The test files run.** `node apps/desktop/scripts/tests-reading.mjs` over the phase's paths prints most of the suite, since the daemon imports `apps/desktop/src/daemon/chain/prompts.ts`. The phase ran, in `apps/desktop` with `node scripts/test-in-electron.mjs`, the files whose cases read a changed text, the prompt or the stage that builds it: `test/changed-facts.test.ts`, `test/chain-prompts.test.ts`, `test/added-sentences.test.ts`, `test/build-stages.test.ts`, `test/chain-build.test.ts`, `test/gate-failure-pass.test.ts`, `test/comment-stages.test.ts`, `test/claude-roles.test.ts`, each `test/role-bundle*.test.ts`, `test/citations.test.ts`, `test/file-sizes.test.ts`, `test/tests-reading.test.ts`, `test/reach-guard.test.ts` and `test/documents-check.test.ts`. The others are the broad run's.

Cases that drive another program: `none in` `apps/desktop/test/changed-facts.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/added-sentences.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts` and `apps/desktop/test/role-bundle-review.test.ts`, whose changed cases call functions and read files, and `none in` `apps/desktop/test/build-stages.test.ts`, whose changed case awaits the stage's own calls of git to their exit.
