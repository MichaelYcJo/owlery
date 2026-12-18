# Closing memo: 1797542345-a-merge-press-case-counts-a-watch-read

## Not verified

| Item | Who must answer |
|---|---|
| closed The wide run under load of the issue's second *Done when* item, and A4: that `daemon-merge-pull-request.test.ts` does not fail in the release's later broad gates | Answered by the release's gate records. This work item's `trail/gate.md`: the run at `abb027464`, which began at a 1-minute load of 133.69 on 12 cores, ran 286 test files, `daemon-merge-pull-request.test.ts` among them, and failed only in `machine-dialog.test.ts`, which passed when run again; the run at `8493b0a1b`, at the merge of the release branch, ran every test file and passed. #1387's `trail/gate.md`: the run at `95cdf1219`, against `846b17557`, which holds this work's merge (#1537), ran 234 test files, `daemon-merge-pull-request.test.ts` among them (`apps/desktop/scripts/tests-reading.mjs` over the paths that run's change held), and passed. No gate record of the release names the file as failed. The settle of release 0.10.3. |

## Not done

Nothing. The change is the one helper's three options and its comment.
