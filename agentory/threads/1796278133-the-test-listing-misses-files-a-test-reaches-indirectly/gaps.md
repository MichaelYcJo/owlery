# Closing memo: 1796278133-the-test-listing-misses-files-a-test-reaches-indirectly

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite over phase 1's change of `apps/desktop/scripts/`, the suite's harness, beyond the files the listing names for the phase's paths | the orchestrator, at the broad gate it takes once the build and the rounds end (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |

## Not done

- Phase 1 leaves `FOLDERS` of `scripts/file-sizes.mjs` and `CASE_READS` of `apps/desktop/scripts/citations.mjs` where they stand, in the listing's own `OWN_WITHIN`, and joins neither to `PATH_READERS` (`frame/plan.md` A18). Nothing in phase 1 admits or refuses a read by those places, so the join has no reader until phase 2's guard needs it.
- `apps/desktop/test/suite-turn.test.ts` still copies `suite-turn.mjs` and `layers.mjs` from `apps/desktop/scripts/` by a path it builds itself. The listing names the file for both through the import closure of `apps/desktop/scripts/test-in-electron.mjs`, which the file declares, so phase 1's listing misses nothing there. The reads are G2's sample for phase 2, whose guard would count them as undeclared.
