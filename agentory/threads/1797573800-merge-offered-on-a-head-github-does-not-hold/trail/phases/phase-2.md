# Phase 2: 1797573800-merge-offered-on-a-head-github-does-not-hold

## What this phase found

The frame held for this phase. `frame/design.md` G7 read as the frame states it: the view `merge-hotfix` of `apps/desktop/test/screenshots-views.ts` moved the branch's head and not GitHub's, so the offer of phase 1 stands refused there until the daemon reads the pull request again, which the watch does after `PR_REST_POLL_MS`, 5 minutes, while the stored head equals `pushed`. No `chosen` row of `frame/plan.md` *Alternatives considered* and no handover of `frame/design.md` *Data & interfaces* needed to be kept otherwise.

Choice taken from the `left to the build` row "How the view `merge-hotfix` of the screenshot run brings GitHub's head, as the daemon stores it, to the branch's head, and back at its restore", judged against `frame/design.md` S9 and read by the proofer of the round that reads this phase: the view clicks `#refresh-lists` after it selects the work item, and its restore clicks it after the reset of the branch. The refresh makes the daemon read each followed pull request, the stand-in for `gh` answers with the worktree's head (`apps/desktop/test/fixtures/sample-gh/gh`), and the view `merge-conflict` already drives a read that way. The shot is the same as the run showed before.

Choice taken from the `left to the build` row "Each further view of the screenshot run that the new arm reaches, beyond `merge-hotfix`", read by the proofer of the round that reads this phase: no other view reaches the arm. The views whose work items the scene stores at their branch's head (the finished, stopped, unrewritten and merged ones) keep `head` equal to the branch's head, and `merge-lapsed` is a non-hotfix lapse, which the new arm does not reach. The screenshot run passed whole with the one change, 176 screenshots, which is the read of every view's wait.

The change is a test file alone, so no unit adds behaviour and no seam is touched, and no `agentic mutate` ran. The case that holds the change is the screenshot run, shown red against the old file of the view:

```
agentic red --from HEAD~1 --timeout 1500 --tests "env OWLERY_SCREENSHOTS=1 node scripts/test-in-electron.mjs test/screenshots.test.ts" test/screenshots-views.ts
agentic red: red (exit 1 with the paths as 3e6806d5a holds them, exit 0 at HEAD 207f950ec; 0 of 1 paths did not stand at 3e6806d5a, and 0 files of HEAD's were taken out; 574.7s)
```

The suite, run from `apps/desktop`: `pnpm run screenshots` (the `screenshots` command of `Heavy commands`) passed, 176 screenshots, at 207f950ec. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/screenshots-views.ts` printed `test/citations.test.ts`, `test/file-sizes.test.ts` and `test/screenshots.test.ts`; the first two passed with `node scripts/test-in-electron.mjs` (24 cases). `test/screenshots.test.ts` and `test/screenshot-command.test.ts` are layer `app` files, and the first is the screenshot run itself, which ran once at full speed and not under `OWLERY_TEST_SLOW=1`; the phase adds no file and changes the one `app` file's waits, which the run's pass reads. `pnpm run typecheck` passed. `test/screenshot-command.test.ts`, which the reading command did not print for this path, passed alone with `node scripts/test-in-electron.mjs` (8 cases). The work item commits no shot, and the run's folder `apps/desktop/screenshots/` is untracked output.

The `Fast checks` key is absent from `agentory/config.json`, so no command of that key ran.
