# Phase 1: 1797491844-owlery-reads-only-the-iadd-spellings

## What this phase found

The frame held. Each coordinate of `frame/design.md` G2 and G3 matched the tree: the four daemon readers of a trailer, the four deciders of a block's opener, and the module `commit-reads.ts` that takes its keys from its caller. No `chosen` row and no handover was built differently, and no gap of the frame was filled.

**What was built.** `chain/record-names.ts` holds `ROUTING_TRAILERS_READ` and `BUILT_BY_TRAILERS_READ`, each spelt as its own literals, apart from `ROUTING_TRAILER` and `BUILT_BY_TRAILER`, which are the keys Owlery writes. The four readers take those lists, and the earlier-key constants are gone. `chain_check.py#TRAILERS`, `record-blocks.ts#OPENERS_READ` and `INFOS_READ`, `fields.py#OPENERS` and `INFOS`, and the run-block scan of `scripts/gate-course.mjs` take the second spelling the same way. Every writer is untouched.

**One reading of S8, for the proofer.** S8 says the move from the earlier form carries a fence opened by `aicd` as no block and "refuses nothing it did not refuse before". The move refuses a fence opened by `iadd` (its sentence "since a fence the earlier form read as no block would open one"), so the two clauses cannot both follow the `iadd` precedent. I took the clause on refusals: `records-migration.ts#fencesMoved` writes an `aicd` opener as a fence of no info in the moved text, so the plan is not blocked and the moved record reads no block there, as the earlier form read it. The cost is that the info word `aicd` of such a fence in prose is dropped, in a record of an earlier form that cannot have held one on purpose. Judged against `docs/architecture.md` *Where Owlery started*, the rule on the move, and `frame/design.md` S8. The case is the one of `apps/desktop/test/records-migration.test.ts` opening "moves a record in the earlier form that holds a fence opened by `aicd`".

**Places that state the fact, beyond G10's sample** (the *left to the build* row of `frame/plan.md`). Read from `git grep -n -E 'Seal-Routing|Seal-Built-By|neither routing|iadd.{0,6}alone'` over `apps/desktop/src`, `apps/desktop/role-bundle`, `pr-check`, `scripts`, `.github`, `docs` and `CLAUDE.md`, a sample. The sentences found and changed: the docstring of `inspection-sheet-records.ts` (its "neither routing trailer"), the comments of `protocol-back-records.ts` and `protocol-chain.ts`, the docstrings of `stage-records.ts` and `daemon-chain-run.ts`, the opening comment and docstring of `gate-course.mjs`, the module docstring of `fields.py` and of `chain_check.py`, the rule of `role-bundle/docs/forms/the-round-record.md`, and the four sections of `docs/` named by `## Rule changes`. The sentences naming the form an `iadd` block, and `role-bundle/skills/code-review/SKILL.md`, which tells a role what to write, hold as they stand.

**The case of `commit-reads.test.ts` stays green without the change**, since `takenWork` takes its keys from its caller; the case there pins the module's reading of an `AICD-Routing:` commit and of two keys on one, and the callers' lists are pinned by `daemon-reads-records.test.ts` and `inspection-sheet-records.test.ts`.

**The suite files whose listing is the broad run's.** `node apps/desktop/scripts/tests-reading.mjs` over the changed paths printed 356 files. They belong to the suite `pnpm run test`, which the `Broad gate` key runs, so by `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* they are the broad run's, and this phase ran the nine files it changed and the `app` suite.

`seen red`: the new cases, against the paths of `apps/desktop/src`, `pr-check` and `scripts/gate-course.mjs` as `f37de9761` holds them. Ten cases failed, the case of `commit-reads.test.ts` among those that stayed green, as the paragraph above says.

```
agentic red --from f37de9761 --timeout 900 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pr-check-records.test.ts test/record-blocks.test.ts test/gate-course.test.ts test/records-migration.test.ts test/commit-reads.test.ts test/stage-records.test.ts test/inspection-sheet-records.test.ts test/daemon-reads-records.test.ts test/settle.test.ts'" apps/desktop/src pr-check scripts/gate-course.mjs
agentic red: red (exit 1 with the paths as f37de9761 holds them, exit 0 at HEAD c1a731a9c; 0 of 3 paths did not stand at f37de9761, and 0 files of HEAD's were taken out; 278.1s)
```

Mutation claims. Each break below was run against the cases of the named test files, and a case failed on each. The breaks: `record-names.ts` without `AICD-Routing` in `ROUTING_TRAILERS_READ` and without `AICD-Built-By` in `BUILT_BY_TRAILERS_READ` (`test/daemon-reads-records.test.ts`, `test/stage-records.test.ts`, `test/inspection-sheet-records.test.ts`); `record-blocks.ts` without the `aicd` opener and without the `aicd` info (`test/record-blocks.test.ts`); `fields.py` without the `aicd` opener and without the `aicd` info (`test/record-blocks.test.ts`, `test/pr-check-records.test.ts`); `chain_check.py#TRAILERS` without `AICD-Routing` (`test/pr-check-records.test.ts`, the cases opening "reads the routing trailer of the pull request's own commits in its three spellings" and "judges each of two routing trailers on one commit"); `gate-course.mjs` without the `aicd` opener (`test/gate-course.test.ts`, the case opening "reads its last run from the run line of the record's last block"); `records-migration.ts#fencesMoved` without the `aicd` branch (`test/records-migration.test.ts`, the case opening "moves a record in the earlier form that holds a fence opened by `aicd`").

```
agentic mutate apps/desktop/src/daemon/chain/record-names.ts --replace '["IADD-Routing", "AICD-Routing", "Seal-Routing"]' '["IADD-Routing", "Seal-Routing"]' --replace '["IADD-Built-By", "AICD-Built-By", "Seal-Built-By"]' '["IADD-Built-By", "Seal-Built-By"]' --tests "<the three files>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (92.6s)
agentic mutate apps/desktop/src/daemon/record-blocks.ts --replace '["```iadd", "```aicd"]' '["```iadd"]' --replace '["iadd", "aicd"]' '["iadd"]' --tests "<test/record-blocks.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.6s)
agentic mutate pr-check/lib/fields.py --replace 'OPENERS = (FENCE + "iadd", FENCE + "aicd")' 'OPENERS = (FENCE + "iadd",)' --replace 'INFOS = ("iadd", "aicd")' 'INFOS = ("iadd",)' --tests "<test/record-blocks.test.ts and test/pr-check-records.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (76.0s)
```

The other three breaks ran as single mutants, each ended `red: the cases failed against the mutation (exit 1)`, and the runner printed no summary line for a single mutant.

Suite runs of the phase's *Verified by* cell, from `apps/desktop`: `pnpm run typecheck` exit 0; the nine changed test files under `node scripts/test-in-electron.mjs`, exit 0, and again with `OWLERY_TEST_SLOW=1`, exit 0 (157 passed); `OWLERY_BACKGROUND=1 pnpm run test:app`, exit 0 (384 passed, 13 skipped); from the top, `node scripts/documents-check.mjs`, exit 0. `agentory/config.json` holds no `Fast checks` key, so that run was not owed.
