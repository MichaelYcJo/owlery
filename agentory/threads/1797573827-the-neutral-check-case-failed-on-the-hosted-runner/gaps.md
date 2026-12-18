# Closing memo: 1797573827-the-neutral-check-case-failed-on-the-hosted-runner

## Not verified

| Item | Who must answer |
|---|---|
| S2 on the real path: the neutral check's case of `apps/desktop/test/pull-request-comments-view.test.ts` does not fail in the hosted `app` job, which runs only on the release's pull request into `main`; the case passed here at full speed and slowed, and the slowed run does not reach the failure (`frame/design.md` G8) | the orchestrator, who opens the release's pull request into `main` and reads its `app` job, by `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| The issue's second *Done when* item, that the case does not fail in repeated runs under the hosted runner's load: no hosted run was taken, and a local run on a loaded machine is no stand-in for it | the orchestrator, with the same hosted run |

## Not done

Nothing the frame names was left out. No run of the `Fast checks` key was taken, because `agentory/config.json` holds no such key.
