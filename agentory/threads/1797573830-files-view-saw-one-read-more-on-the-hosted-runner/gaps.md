# Closing memo: 1797573830-files-view-saw-one-read-more-on-the-hosted-runner

## Not verified

| Item | Who must answer |
|---|---|
| closed The first case of `apps/desktop/test/files-view.test.ts` passes on the hosted runner, in the `app` job of `check` on the release's pull request into `main` (S4 of `frame/design.md`): the file's runs off the hosted runner passed, and the hosted runner's timing was not reached. | Answered by the orchestrator's read on the runner before the inspection, through draft pull request #1519 into `main` from this branch, closed unmerged: run 50251110532 of `check`, its `app` job run in eight attempts. A runner took it in attempts 1, 2, 4, 6 and 7 (each with its own start, end and runner), and `test/files-view.test.ts` passed its 9 cases in each, in 20.7 s, 12.7 s, 15.7 s, 21.5 s and 18.1 s. No runner took it in attempts 3, 5 and 8, which GitHub cancelled after 15 minutes with no step run, so those ran no case. Attempt 1 failed in three other files (`machine-dialog.test.ts` scenario 14, `draft-releases-view.test.ts`, `slowed-page.test.ts`), and the four other jobs a runner took passed every file. |

## Not done

nothing
