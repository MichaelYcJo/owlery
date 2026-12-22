# Phase 1: 1797897092-the-records-and-the-bundle-name-the-method-aicd

## What this phase found

Choice taken from the `left to the build` row of `frame/plan.md` on the case of S5 and on S2: the case of S5 stands in `apps/desktop/test/role-bundle-shared-skills.test.ts`, which holds what the four shared texts say, and S2 is a case of its own in `apps/desktop/test/records-place-workflow-text.test.ts`, so that its failing line is apart from S1's. Judged against `frame/design.md` S2 and S5.

Choice taken from the `left to the build` row on further places that state this repository's root opens with the IADD line, or cite the sentences H3 replaces: the two places found are rewritten by *Scope* items 1 and 2, the sentence of `agentory/README.md` on the marker and the constant and comment of `OWN_ROOT_MARKER`, and no other was found. `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` rule 19 and the case of `role-bundle-shared-skills.test.ts` on the core's table of invariants cite the heading *The rule a mechanism is kept against* and none of the replaced sentences, so both stay. The list is a sample, from these searches by wording:

```
git grep -n -E "IADD keeps|IADD line|IADD process|What IADD" -- . ':!agentory/threads' ':!docs/experiments'
git grep -n -i -E "own root|repository's (own )?(records )?root|every session of this repository" -- . ':!agentory/threads'
git grep -n -E "rule a mechanism is kept against|carries a list|a list of the spellings|MARKER\` holds|optin\.py#MARKER\b" -- . ':!agentory/threads'
```

S1 and S2 seen red against `agentory/README.md` as the base holds it, both cases failing:

```
agentic red --from 7edcd2443 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts" agentory/README.md
agentic red: red (exit 1 with the paths as 7edcd2443 holds them, exit 0 at HEAD 3afd35fce; 0 of 1 paths did not stand at 7edcd2443, and 0 files of HEAD's were taken out; 10.0s)
```

S5 seen red against the core as the base holds it:

```
agentic red --from 7edcd2443 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-shared-skills.test.ts" apps/desktop/role-bundle/skills/core/SKILL.md
agentic red: red (exit 1 with the paths as 7edcd2443 holds them, exit 0 at HEAD 3afd35fce; 0 of 1 paths did not stand at 7edcd2443, and 0 files of HEAD's were taken out; 5.3s)
```

The work adds no unit and touches no seam, so no `agentic mutate` run was taken (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*). S3 and S4 stand in cases that start agents and were not run; S3 is a row of `gaps.md`, and S4 is held by the typecheck, as `frame/design.md` S4 says.

The files `node apps/desktop/scripts/tests-reading.mjs` prints for the five changed paths were run in `apps/desktop` with `node scripts/test-in-electron.mjs`, those of the layers below `app` in one run and those of the layer `app` in another with `OWLERY_BACKGROUND=1`, at commit `3afd35fce`, without `OWLERY_ROLE_RUN`, `OWLERY_ROLE_REFUSAL` or `OWLERY_ROLE_KEEP`. The run below `app` exited 0 with 69 test files and 887 cases passed. The run of the layer `app` exited 0 with 4 test files passed and 2 skipped, 11 cases passed and 7 skipped.

S6, on the real path: `agentic mode` of AgenticSeal 0.67.0, run in the worktree at commit `b0842a250`, printed `folder: shared agentory/`, `key:    shared agentory/config.json` and `They agree.`, and exited 0. S4: `pnpm --filter @owlery/desktop run typecheck` at commit `b0842a250` ran `tsc --noEmit` and exited 0.
