# Closing memo: 1796252739-the-slow-reload-case-runs-past-its-timeout-on-the-hosted-runner

## Scope confirmation

The case "reloads a page that is slow…" of `apps/desktop/test/built-app-navigation.test.ts` ends within its group's timeout on a loaded runner, and a run of it that times out leaves no reload and no slowed page to the hooks and cases after it, as issue #671's *Done when* asks; no other file changes.

## Not verified

| Item | Who must answer |
|---|---|
| closed the issue's second *Done when*: ten hosted `app` jobs in a row that pass `test/built-app-navigation.test.ts`, the case ending within its timeout there. They need GitHub's hosted runner under its load, which the build's machine lacks; a page slowed 100 times stood in for it (`trail/phases/phase-1.md`) | the orchestrator, on the pull request once it opens (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) Closed by the settle of release 0.3.3, re-homed to #671, whose second *Done when* item asks this count. |
| closed the broad gate, `node scripts/gate.mjs`: the whole suite and the typecheck over the tree | the orchestrator (contract rule 2) Closed by the settle of release 0.3.3, answered: the broad gate's passed run at `9695f8f6` against `652d060a`, in `trail/gate.md`. |

## Not done

**Other built-app cases keep the same property of Vitest: a case that times out keeps running under the hooks and cases after it.** This work guards one case, the one whose loop grows with the runner's load. A guard in the harness for every case would need to know, at each call of `BuiltApp`, which case made it, and a call carries no such mark. The method, the cases it listed and what each listed loop is bounded by are in `trail/phases/phase-1.md`, in the paragraph on other cases of the same class. Of the listed loops, only a measurement a person runs grows with the load as this case's did.
