# Closing memo: the release merge answer says every check must pass

## Not verified

| Item | Who must answer |
|---|---|
| closed the built-app run on the real path for the issue's two *Done when* items | `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` at 8697078d5 ended 0 with 52 files passed and 7 skipped; `test/release-dialog.test.ts` passed its 3 tests, among them the dialog's menu holding H1's words and the open release kept with the words of releases 0.9.0 and 0.10.0 listed with no asked sentence and no button. `pnpm --filter @owlery/desktop run screenshots` ended 0 at the same commit, and the view `release` shows H1's words in Owlery's answer. The skipped files are other views and measurements, which the run does not reach |
| closed The `Fast checks` key's command: `agentory/config.json` holds no such key, so no run was taken | `git grep -n 'Fast checks' HEAD -- agentory/config.json`, run by the orchestrator at `4c10798ac`, printed no line and exited 1: the repository names no `Fast checks` command, so none stands to run |

## Not done

Scenario *A daemon of an earlier build* has no case and no run: the frame states it as read from the reading in `apps/desktop/src/shared/protocol-release.ts` at `59a1f079e`, which this work cannot change, and writes no case for it. Nothing else the frame names was left out. The beyond-the-scope parts of *What the daemon could do beyond the issue* were not built, as the frame marks them.
