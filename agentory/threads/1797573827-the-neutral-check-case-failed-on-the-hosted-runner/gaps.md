# Closing memo: 1797573827-the-neutral-check-case-failed-on-the-hosted-runner

## Not verified

| Item | Who must answer |
|---|---|
| closed S2 on the real path: the neutral check's case of `apps/desktop/test/pull-request-comments-view.test.ts` does not fail in the hosted `app` job, which runs only on the release's pull request into `main`; the case passed here at full speed and slowed, and the slowed run does not reach the failure (`frame/design.md` G8) | Answered by the orchestrator's read on the runner before the inspection, through draft pull request #1521 into `main` from this branch, closed unmerged: run 50254601552 of `check` took five `app` jobs in attempts 1 to 5 (each job ran, its start and end its own: 08:12:59Z, 08:31:17Z, 08:42:17Z, 08:54:09Z, 09:03:02Z), and `test/pull-request-comments-view.test.ts` passed its 8 cases in each, in 70.7 s, 65.2 s, 70.7 s, 45.2 s and 38.3 s. The first job failed in another file, `test/update-app.test.ts`, on `ENOTEMPTY` removing the app's temporary folder; the four after it passed every file. |
| closed The issue's second *Done when* item, that the case does not fail in repeated runs under the hosted runner's load: no hosted run was taken, and a local run on a loaded machine is no stand-in for it | Answered by the orchestrator's read on the runner before the inspection, through draft pull request #1521 into `main` from this branch, closed unmerged: run 50254601552 of `check` took five `app` jobs in attempts 1 to 5 (each job ran, its start and end its own: 08:12:59Z, 08:31:17Z, 08:42:17Z, 08:54:09Z, 09:03:02Z), and `test/pull-request-comments-view.test.ts` passed its 8 cases in each, in 70.7 s, 65.2 s, 70.7 s, 45.2 s and 38.3 s. The first job failed in another file, `test/update-app.test.ts`, on `ENOTEMPTY` removing the app's temporary folder; the four after it passed every file. |

## Not done

Nothing the frame names was left out. No run of the `Fast checks` key was taken, because `agentory/config.json` holds no such key.
