# Closing memo: 1797685005-the-records-dialog-cuts-a-long-path-with-an-ellipsis

## Not verified

| Item | Who must answer |
|---|---|
| S5 on GitHub: the run of `.github/workflows/owlery-inspection.yml` on a pull request of the release clones the check from `release/v0.12.0` while no tag `v0.12.0` stands. The opening of this work item's pull request into the release branch applies the moved workflow first; phase 1 ran `apps/desktop/test/records-place-workflow-text.test.ts`, which reads the workflow's text alone. | the run of `owlery-inspection.yml` on this work item's pull request into the release branch, which the orchestrator reads through `agentic pr-wait` once the pull request opens |
| The test files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json` printed, every test file of `apps/desktop/test` but the one phase 1 ran, since `apps/desktop/package.json` is a path of the suite's harness. Phase 1 ran `apps/desktop/test/records-place-workflow-text.test.ts` and the built-app files alone (`trail/phases/phase-1.md`). | the orchestrator's first broad gate, `node scripts/gate.mjs`, which runs every test file (`docs/testing.md` *The runs of a work item*) |

## Not done

nothing
