# Phase 2: 1797542315-a-failed-body-rewrite-is-only-logged

## What this phase found

**The frame held for this phase.** Each coordinate of *Scope* item 6, S9 and G7 to G12 read as the frame states them at HEAD, and the `from` of each operation of `## Rule changes` on `docs/design.md` and `docs/design.ko.md` stood once in its section, so each `to` was written as the design states it.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- The outcome of G3 the scene's work item reaches: GitHub lists no open pull request of the branch, so the sentence ends "GitHub lists no open pull request of the branch, and Owlery rewrites the body only where it lists one." The scene stores the pull request open with its `pushed` at the first of two commits and the cleared inspection at the head, so the daemon's first read of it owes the rewrite and its own `gh pr list` call reaches the stand-in, which already answers that call with none. The stand-in answers the same and only its head comment says so now (`apps/desktop/test/fixtures/sample-gh/gh`). Judged against `frame/plan.md` *Alternatives considered*, the row that chose the least change of the stand-in, and `docs/design.md` *A pull request that changes the window carries its screenshots*. The orchestrator reads this, since it commits and compares the shots.
- The view's name: `rewrite-failed`, in `apps/desktop/test/screenshots.ts`, after `merge-stopped`. Its shots are `agentory/threads/1797542315-a-failed-body-rewrite-is-only-logged/screenshots/night-watch-dark-rewrite-failed.png` and `night-watch-light-rewrite-failed.png`, the two files the default theme gives the view and the only shots the work item commits. The orchestrator reads this.

**Decisions settled while writing the code.**

- The view reads the head's seven characters out of both sentences, as the words before and after them, since the run's worktree decides the head: it builds the expected words from `rewriteFailureSays` and `bodyStaleSays` with a placeholder head. So the view waits on the sentence the daemon's words give, and a change of those words fails the run.
- The view `resume` scrolls the queued work item's line into sight before it clicks it. The sixteenth work item lengthens the sidebar's list, and the view before `resume` leaves the list scrolled past that line, so the first run failed on the click ("at its middle stands h2.caption saying \"Repositories\""). The other views that click a line far down the list scroll first, as this one now does.
- `apps/desktop/test/screenshots.test.ts` allows the call `pr list --head ` among the reads the stand-in notes, and the new pull request's `pr view` and comments read, and asserts that `pr edit` was never called, which a rewrite that went would have called.
- `apps/desktop/test/screenshot-command.test.ts` names the two files of the view and counts 528 files for the three themes, six more than before.
- The scene's count in `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshots-views.ts` and `docs/design.md` and `docs/design.ko.md` is twenty-six. `git grep -n -i "twenty-five\|스물다섯" -- apps docs scripts` prints nothing after the change.

**Runs, at `b91f09608`, in `apps/desktop`.** `node apps/desktop/scripts/tests-reading.mjs` over the phase's changed paths printed six files: `test/citations.test.ts`, `test/file-sizes.test.ts`, `test/screenshot-command.test.ts`, `test/screenshots.test.ts`, `test/tests-reading.test.ts` and `test/themes.test.ts`. They ran under `node scripts/test-in-electron.mjs`, with a first run that failed `test/screenshot-command.test.ts` on its count of 522, which the change to 528 repaired, and `test/screenshot-command.test.ts` alone ran again and printed `Tests  8 passed (8)`. The other four ran in the first run and passed; `test/screenshots.test.ts` skips without `OWLERY_SCREENSHOTS`, so its slowed run under `OWLERY_TEST_SLOW=1` printed `Tests  1 skipped (1)`, and the file ran in earnest under the screenshot run below. `pnpm run typecheck` exited 0. `agentory/config.json` declares no `Fast checks` key, so no run of one stands here.

The screenshot run, `pnpm run screenshots` with `OWLERY_SCREENSHOT_DIR` in a scratch folder, started the built app and ran the file in earnest: `Test Files  1 passed (1)`, 194.7 s, with the view `rewrite-failed` among the 88 views in each of the two appearances of `night-watch`. I read the dark shot: the sentence "Owlery did not rewrite the pull request's body for its head on GitHub, `d986be1`, so the body does not carry the inspection cleared there: GitHub lists no open pull request of the branch, and Owlery rewrites the body only where it lists one." stands under the pull request's two checks, in `--state-failed`, above the sentence of #1463's refusal and "Merge" disabled. S9 holds on that run.

**Mutation claims.** Each was run after the commit that holds the code, as typed in `apps/desktop`, with `<scratch>` the crafter's scratch directory of this phase. The scene's units are test code whose behaviour is the run itself, so the two seams the phase adds were broken under the screenshot run: the commit the pull request stores as its `pushed`, and the stand-in's answer to `gh pr list`.

```
agentic mutate test/screenshots-app.ts --timeout 900 --replace 'pushed: unrewrittenSent, checks' 'pushed: unrewrittenHead, checks' --tests "env OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<scratch>/mshots node scripts/test-in-electron.mjs test/screenshots.test.ts" --out "<scratch>/mutants-app"
red: the cases failed against the mutation (exit 1) (313.4s)
```

```
agentic mutate test/fixtures/sample-gh/gh --timeout 900 --replace '  "pr list")\n    printf '"'"'[]\n'"'"'' '<the answer with one open pull request of number 15>' --tests "env OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<scratch>/mshots2 node scripts/test-in-electron.mjs test/screenshots.test.ts" --out "<scratch>/mutants-gh"
red: the cases failed against the mutation (exit 1) (310.3s)
```

The first failed on the view's wait for the sentence, since no rewrite was owed at a `pushed` equal to the head. The second failed on "the window never showed the view of Send the export's changelog" (read: the stand-in's one listed pull request makes the watch call `gh pr edit`, which the stand-in refuses, so the sentence differs from the one the view waits on). The first command of each pair was run once with the form `OWLERY_SCREENSHOTS=1 node ...` and `agentic mutate` refused to start it ("could not start"), so the commands above are the second runs with `env`. The second command's two `--replace` strings are written here in short form, with the stand-in's line and the one-item list; the typed form holds them in full.

**Files past the guide.** `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` names `apps/desktop/test/screenshots-views.ts`, 905 lines, 13 more than the merge base. It holds the views of the screenshot run, one subject, and the 1,000 limit stands 95 lines away. The proofer judges it as `CLAUDE.md` *Review* asks.
