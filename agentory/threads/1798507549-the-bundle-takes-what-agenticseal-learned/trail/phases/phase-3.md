# Phase 3: 1798507549-the-bundle-takes-what-agenticseal-learned

## What this phase found

**S17 has the round read each listed case as it reads the change against the issue, and the round may not have opened the frame by then.** `apps/desktop/role-bundle/agents/proofer.md` *Order of work* has each answer of stage 1 reached before the first record is opened. So stage 1 has the round list the cases the issue's words cover from the code, and read each at the target. Stage 2 takes each row of `### Cases left out` that stage 1 did not reach, and reads it the same way. The rule stands once, in the paragraph "A case is out only by the issue's words or the person's answer" of `apps/desktop/role-bundle/skills/code-review/SKILL.md`, which the first question of stage 1 cites. It was judged against `apps/desktop/role-bundle/skills/core/SKILL.md` *Each agent judges its own target, independently of the others*.

**The issue's own words can leave a case out too.** S13 and S18 name the person's answer alone. An issue that says "not on Windows" has left that case out already, so the framer's rule, the round's and the rule in `docs/architecture.md` each give both grounds. The inspector's sentence covers it by "where the issue's words cover the case".

**One sentence outside *Scope* item 7 changed.** `apps/desktop/role-bundle/agents/proofer.md` *The implementer's account is a claim* took behaviour called deliberate as grounds where the frame says so, which contradicts S17. It now has the exception for a case the issue's words cover.

**Choices taken from the `left to the build` rows.** The new cases stand in a file of their own, `apps/desktop/test/cases-left-out.test.ts`, which `scripts/suite-reads.mjs` names among the readers of the role bundle. The method, how a case is found and what an "as today" owes, stands in `apps/desktop/role-bundle/skills/implement/framing.md`. What the frame does with each case stands in `apps/desktop/role-bundle/agents/framer.md`, since a reframe reads that file whole.

**S19.** `node scripts/agenticseal-changes.mjs --repo <clone of AgenticSeal> --to 0.69.7` exits 0, prints "Nothing to weigh up to 0.69.7." under each text, and under the added files "None stands."

**The statements of a rewritten fact, searched for once more over the work item's commits.** The searches ran from the repository's top.

```
git grep -l -i -E 'no read of its range' -- . ':!agentory/threads'
git grep -l -i -E 'further place|say in `## Grounding` why' -- . ':!agentory/threads'
git grep -l -i -E 'when-a-case-acts|drives a window or a process|acts before its state' -- . ':!agentory/threads'
git grep -l -i -E 'one break at|break by hand|stops at the first' -- . ':!agentory/threads'
git grep -l -i -E '0\.(58\.2|67\.0)' -- . ':!agentory/threads'
git grep -l -i -E 'does what the issue asks|out of scope|what is out' -- . ':!agentory/threads'
git grep -l -i -E 'build.s prompt|prompt of a build|prompt names the phase' -- . ':!agentory/threads'
git grep -l -i -E 'Removes`' -- . ':!agentory/threads'
git grep -l -i -E 'What this phase found' -- . ':!agentory/threads'
git grep -l -i -E 'scope.s edges' -- . ':!agentory/threads'
```

Each place they print states the new fact, or states another one, but for these, which stand:

- `docs/aicd.md`, `docs/aicd.ko.md`, `docs/roadmap.md` and `docs/roadmap.ko.md`, the releases 0.67.0 and 0.59.0 to 0.67.0: each says what an earlier work item weighed.
- `apps/desktop/role-bundle/agents/crafter.md` *Order of work* step 4, which lists what a build's prompt names and not the commit a last phase's prompt adds: the rule on the last phase says in the same file that the prompt names it.
- `docs/architecture.md`, "names the section of the fix pass's document that holds its three rules": the section also sends the pass to the document on a case that acts too early now. The three rules it means still stand there, and the prompt names the section for them alone.

The search is a sample.

Each break came back red. `<cases>` stands for `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/cases-left-out.test.ts'`. The calls on `agents/framer.md`, `skills/implement/framing.md`, `templates/records/sdd-design.md`, `agents/proofer.md` and `agents/inspector.md` of the bundle took the same form as this one:

```
agentic mutate apps/desktop/role-bundle/skills/code-review/SKILL.md --replace 'or where the target gives otherwise than its row' 'or its row' --replace 'No row of the frame, no test' 'No test' --replace ', in each case its words' ', in its words' --tests "<cases>"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.6s)
```

The new cases and the changed pin were seen red against the bundle before the phase:

```
agentic red --from 8a4759bbc --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/cases-left-out.test.ts test/role-bundle-review.test.ts'" apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as 8a4759bbc holds them, exit 0 at HEAD 788061fb5; 0 of 1 paths did not stand at 8a4759bbc, and 0 files of HEAD's were taken out; 7.1s)
```

**The test files run.** The phase ran, in `apps/desktop` with `node scripts/test-in-electron.mjs`, the files whose cases read a text of the bundle or the list of its readers: `test/cases-left-out.test.ts`, each `test/role-bundle*.test.ts`, `test/changed-facts.test.ts`, `test/chain-prompts.test.ts`, `test/added-sentences.test.ts`, `test/claude-roles.test.ts`, `test/citations.test.ts`, `test/file-sizes.test.ts`, `test/documents-check.test.ts`, `test/tests-reading.test.ts` and `test/reach-guard.test.ts`. The others that `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths are the broad run's.

Cases that drive another program: `none in` `apps/desktop/test/cases-left-out.test.ts` and `apps/desktop/test/role-bundle-review.test.ts`, whose changed cases read files.
