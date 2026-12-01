# Closing memo: 1796100368-nothing-stops-a-file-from-growing-past-1000-lines

## Not verified

| Item | Who must answer |
|---|---|
| the broad gate, `node scripts/gate.mjs`: the whole suite, the lint and the typecheck over the work item's tree, the size case of `apps/desktop/test/file-sizes.test.ts` among the suite's files | the orchestrator's broad run, once, after the review rounds settle (contract rule 2) |

## Not done

The sentence of `docs/testing.md` *The runs of a work item* that says what the listing of the test files that read given paths names, and the same sentence in `docs/testing.ko.md`, do not name the size case, which the listing names for each path under the folders since phase 1. Phase 1 writes no document under `docs/`, and `frame/design.md` *Rule changes* holds no operation on that section, so the frame's owner decides that text (`trail/phases/phase-1.md`).

Sentences outside the `check:` lines still name a test file that lost the cases they mean: the sentence of `docs/testing.md` *The runs of a work item* that names `claude-adapter.test.ts` as the file a release of macOS would put above its budget, at line 60, and its Korean twin at line 60; the sentence of `pr-check/README.md` at line 19 that names `apps/desktop/test/pr-check.test.ts`; and the comment of `apps/desktop/test/inspection-records.test.ts` at line 5 that names `test/pr-check.test.ts`. `frame/design.md` *Scope* item 12 re-points `check:` lines and changes no sentence, so phase 4 left them; the orchestrator decides whether a follow-up takes them (`trail/phases/phase-4.md`).
