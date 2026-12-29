# Phase 2: 1798507549-the-bundle-takes-what-agenticseal-learned

## What this phase found

**The plan's paragraph above the *Phases* table is corrected.** It named `node scripts/file-sizes.mjs` as a check, and that module runs nothing. It now names `apps/desktop/test/file-sizes.test.ts`, and so does the row of *Alternatives considered* on the test files. The orchestrator handed this phase the correction.

**The rule on when the builder opens the document stands in `apps/desktop/role-bundle/skills/implement/SKILL.md` *2. Implement test-first, and let each rule name its test* too, which `Scope` item 4 does not name.** A pane's session that builds by itself reads that section and never `agents/crafter.md`, and S9 says "a build". Step 5 of the crafter and the fix pass's document each name the file at the step that writes the case.

**The gap of H4: where a pass states a case when its hand-back holds no `answer:`.** A pass on a failed check closes with `case:` lines, and one that repairs a `withheld` verdict may hand back no close block. The statement then stands in `gaps.md` `## Not done`, which is where `agents/crafter.md` *Before a fix pass hands back, its range and the work item's records are read whole against HEAD* already sends such an account. The round reads it there as a claim.

**A missing statement is no finding.** `frame/plan.md` *Alternatives considered* accepts that a round passes over one in silence. The document says so, and says that the round reads each such case itself.

**The paragraph in `apps/desktop/role-bundle/skills/implement/fix-pass.md` has no bold opening.** A case of `apps/desktop/test/role-bundle-review.test.ts` holds the bold openings of that section to three, the ones the fix pass's prompt sends it there for.

**A place outside the lists of R3 and R4.** `apps/desktop/role-bundle/skills/implement/SKILL.md` gives a break's claim as a command and its last line. A run that several breaks share prints one last line for all of them, so the sentence that introduces the block now names each break with the case that failed for it.

Each break came back red. `<cases>` stands for `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/role-bundle-review.test.ts'`. The calls on `agents/crafter.md`, `skills/implement/SKILL.md`, `skills/implement/fix-pass.md` and `templates/records/sdd-phase.md` of the bundle took the same form as the two below.

```
agentic mutate apps/desktop/role-bundle/skills/code-review/when-a-case-acts.md --replace 'The party that builds,' 'A' --replace '## The statement of a case' '## A statement' --replace 'stands on <the state>, shown' 'shown' --replace 'under `## What this phase found`. A fix pass' 'A fix pass' --tests "<cases>"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (21.5s)
```

```
agentic mutate apps/desktop/role-bundle/skills/verify/SKILL.md --replace 'The run on the committed file carries none.' '' --replace 'only where none of those cases runs the code of another break' 'always' --replace 'counts only where its own case failed' 'counts' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/role-bundle-opens.test.ts'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.2s)
```

The new cases and the changed pin were seen red against the bundle before the phase:

```
agentic red --from ef4ecd239 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts test/role-bundle-opens.test.ts test/role-bundle-review.test.ts'" apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as ef4ecd239 holds them, exit 0 at HEAD 875a4e947; 0 of 1 paths did not stand at ef4ecd239, and 0 files of HEAD's were taken out; 4.7s)
```

**The test files run.** `node apps/desktop/scripts/tests-reading.mjs` over the phase's paths prints each file that starts a daemon or a chain with the bundle. The phase ran, in `apps/desktop` with `node scripts/test-in-electron.mjs`, the files whose cases read a text of the bundle: each `test/role-bundle*.test.ts`, `test/changed-facts.test.ts`, `test/chain-prompts.test.ts`, `test/added-sentences.test.ts`, `test/claude-roles.test.ts`, `test/citations.test.ts`, `test/file-sizes.test.ts` and `test/documents-check.test.ts`. The others are the broad run's.

Cases that drive another program: `none in` `apps/desktop/test/role-bundle-opens.test.ts`, `apps/desktop/test/role-bundle-review.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`, whose changed cases read files.
