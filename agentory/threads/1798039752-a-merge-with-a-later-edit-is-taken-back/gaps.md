# Closing memo: 1798039752-a-merge-with-a-later-edit-is-taken-back

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole suite, with the files of the layers `daemon`, `pty` and `app` that `node apps/desktop/scripts/tests-reading.mjs` prints for phase 1's paths and phase 1 did not run | recorded in `trail/gate.md`: the broad run passed at `026a3da94` |
| closed The whole suite, with the files that `node apps/desktop/scripts/tests-reading.mjs` prints for phase 2's paths and phase 2 did not run, most of the built-app files among them | recorded in `trail/gate.md`: the broad run passed at `026a3da94` |
| closed A merge a real crafter makes on a handed conflict is still taken as made | ran `pnpm --filter @owlery/desktop run role:run:merge` at `e2c7fd1b4`: 1 case passed on 2026-12-24, the merge record was committed, no folder `taken-back` stood for the work item and no stage carried the clause |
| closed A merge a real crafter makes on a handed conflict is still taken as made after the fix pass over round 1 | ran `pnpm --filter @owlery/desktop run role:run:merge` at `55e12ce3c`: 1 case passed on 2026-12-24, after the merge of #1892, as it had at `8d060ad46`, the merge record was committed, and no copy was kept, since nothing would have been lost |

## Not done

nothing
