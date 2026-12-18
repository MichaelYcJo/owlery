# Phase 1: 1797542333-a-from-matching-a-line-start-places

## What this phase found

The frame holds, with its one correction row (the orchestrator's reading of the frame, which corrects no statement). Each coordinate read at the build matched `frame/design.md` G9: `apply_op`, `_cut`, `_last_row`, `tables` and `TABLES` stood in `pr-check/skills/settle/scripts/rule_changes.py` alone, and the search of the phase's *Verified by* cell printed nothing after the removal. No `chosen` row or handover was kept differently from its statement, and no gap of the frame was filled.

Choices taken from the `left to the build` row, judged against `frame/plan.md` *Alternatives considered*:

- H1 stands as a bullet of `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` *Rule changes*, after the framer's sentence on another design's `to`, which stays word for word because `role-bundle-frame.test.ts` pins it.
- The skill's sentence names the form and restates none of H1.
- The proofer's sentence is a bullet of the list of records a later step acts on, in `agents/proofer.md` *A round reads the records a later step acts on, for what their reader will do with them*. The proofer's stage carries `skills/code-review/SKILL.md` alone, so the bullet states the criterion whole and cites the form only for the placement rule; the form is a file of the bundle (`apps/desktop/role-bundle/README.md` *What the bundle leaves out*).
- The docstring of `pattern` named `settle`'s dry run as its caller; it now names `copies`, its one caller after the removal. The module's docstring says it places no operation and writes no file.

Two cases are new: "states in the rule-change form that an operation's to stands in place…" in `apps/desktop/test/role-bundle-review.test.ts`, and "holds no placement of an operation in the reader of `## Rule changes`…" in `apps/desktop/test/pr-check-records.test.ts`. Both were shown red against the four changed files as the commit before the change holds them:

```
agentic red --from 89c3b10e3 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-review.test.ts test/pr-check-records.test.ts -t 1146" apps/desktop/role-bundle/docs/forms/the-rule-changes.md apps/desktop/role-bundle/skills/implement/SKILL.md apps/desktop/role-bundle/agents/proofer.md pr-check/skills/settle/scripts/rule_changes.py
agentic red: red (exit 1 with the paths as 89c3b10e3 holds them, exit 0 at HEAD 469bf8801; 0 of 4 paths did not stand at 89c3b10e3, and 0 files of HEAD's were taken out; 267.8s)
```

The failing lines were `expected '# How a design states the rules it ch…' to contain 'An operation\'s `to` stands in place …'` and `apply_op: expected '#!/usr/bin/env python3\n"""rule_chang…' not to contain 'apply_op'`. The skill's `not.toContain("latest decision")` and the proofer's bullet sit in the first case behind the form's assertion, so that run's failing line names the form alone; those two sentences are pinned by the case at HEAD and not shown red apart.

The change adds no unit of code, so no `agentic mutate` run is owed. It removes a function nothing called, so no seam moved: the check's calls into `rule_changes.py` (`parse`, `pattern`, `section_lines`, `copies`, `pending`, `removed_by`) stand, and the cases of `pr-check-records.test.ts` and `pr-check-folder.test.ts` that load the module ran green.

Runs at HEAD `fe2671f4b` plus the records of this commit, in `apps/desktop`:

- `node scripts/test-in-electron.mjs <the 83 files `node scripts/tests-reading.mjs` printed for the changed paths>`: `Test Files  82 passed | 1 skipped (83)`, `Tests  1092 passed | 1 skipped (1093)`. Two files ran past their layer's budget (`test/pr-check-gate.test.ts`, 62.1 s, and `test/chain-command-stages.test.ts`, 60.7 s of 60.0 s), with 8 files at once.
- `pnpm run typecheck`: exit 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app`: `Test Files  52 passed | 7 skipped (59)`, `Tests  386 passed | 13 skipped (399)`.
- The search `git grep --no-color --no-line-number -F -e apply_op -e _last_row -e 'def _cut' -e 'def tables(' -e 'tables()' -e TABLES -- pr-check ':!agentory/threads/1797542333-a-from-matching-a-line-start-places'` exits 1 and prints nothing; the search `git grep -n -F -e 'Rule changes' -e rule_changes -- apps/desktop/src apps/desktop/scripts scripts` exits 1 and prints nothing.
- The second *Done when* item: `pnpm --filter @owlery/desktop run settle` ran in a `git clone --no-local` of the branch, exit 0 with "Kept no directory.", and `git status --porcelain` there printed nothing outside the symlinked `node_modules`.
- `agentory/config.json` holds no `Fast checks` key, so no run of that key was taken.

A commit of this phase took in a compiled bytecode file by mistake (`469bf8801`); `fe2671f4b` removes it, since the branch is never rewritten.

What the first *Done when* item's run must observe is in `gaps.md` `## Not verified`.
