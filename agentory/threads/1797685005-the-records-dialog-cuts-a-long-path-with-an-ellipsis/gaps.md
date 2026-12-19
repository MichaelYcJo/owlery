# Closing memo: 1797685005-the-records-dialog-cuts-a-long-path-with-an-ellipsis

## Not verified

| Item | Who must answer |
|---|---|
| closed S5 on GitHub: the run of `.github/workflows/owlery-inspection.yml` on a pull request of the release clones the check from `release/v0.12.0` while no tag `v0.12.0` stands. The opening of this work item's pull request into the release branch applies the moved workflow first; phase 1 ran `apps/desktop/test/records-place-workflow-text.test.ts`, which reads the workflow's text alone. | Answered, closed by the settle of release 0.12.0: the run of `owlery-inspection.yml` on #1625 at its head `d6061d617` (run 50499104009, 2026-12-19). Its clone of the tag `v0.12.0` failed with "Remote branch v0.12.0 not found in upstream origin", it then cloned `release/v0.12.0`, and its check `inspection` passed at 14:30:14Z. |
| closed The test files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json` printed, every test file of `apps/desktop/test` but the one phase 1 ran, since `apps/desktop/package.json` is a path of the suite's harness. Phase 1 ran `apps/desktop/test/records-place-workflow-text.test.ts` and the built-app files alone (`trail/phases/phase-1.md`). | Answered, closed by the settle of release 0.12.0: this work item's `trail/gate.md` records the broad gate at `5d8e654ed` against `8cf2f2bcc`, which ran the typecheck and every test file and passed. |

## Not done

nothing
