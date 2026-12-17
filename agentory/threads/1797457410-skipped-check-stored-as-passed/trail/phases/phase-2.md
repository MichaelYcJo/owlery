# Phase 2: 1797457410-skipped-check-stored-as-passed

## What this phase found

**The frame holds, with one departure.** `frame/design.md` G1 to G7 read true at HEAD, and `frame/plan.md` *Judgments of the run* holds no correction row. The departure is in `frame/plan.md` *Phases*, phase 2, run (b): the case reads the view's result "Checks passed, 1 skipped" and the rows, and not the line's second row, because a cleared work item's line says "Cleared" (`gaps.md`, the row of the line's words). The `logic` case of `apps/desktop/test/view-line.test.ts` holds the line's words (S6). Judged against `frame/design.md` S5 and S6.

**The choice of `frame/plan.md` *Alternatives considered*, the row opening "Whether the line's second row and the view's result take their words from one function or from two", was taken as one function**, `checksPassedSays` in `apps/desktop/src/renderer/view/line.ts`, which `apps/desktop/src/renderer/view/facts.ts` already imports from. No reader beyond the two callers depends on it.

**The `check:` line of `docs/architecture.md` *Code runs the order, the orchestrator judges* gained `apps/desktop/test/view-line.test.ts`**, as the frame's third operation states, and the same in the Korean edition. The eight operations of `## Rule changes` were each applied to a text that held its `from` once.

**A skipped check's row takes the mark `no-agent` and shows no "Show output" and no pick.** `apps/desktop/src/renderer/view/facts.ts#CHECK_SAYS` gives the state its mark, and the app case reads the row's class and that no box or button stands in it. The reader of a stored pull request, `apps/desktop/src/daemon/github.ts#isCheck`, takes the fourth state, and a store of an earlier build is read as written (S8).

**No `Fast checks` key stands in `agentory/config.json`, so no command ran over the tree for it.** `pnpm run typecheck` in `apps/desktop` and `node scripts/documents-check.mjs` passed.

**Suites.** The test files `node apps/desktop/scripts/tests-reading.mjs` prints for the ten changed source and test paths, 265 files, ran as one `node scripts/test-in-electron.mjs <files>` in `apps/desktop`: 257 files passed, 7 skipped, and `test/pull-request-comments-view.test.ts` failed one case, "scrolls the Changes tab to the first line of a comment on a file longer than the tab (C7)", which waited 30 s for the window. That file ran again alone twice, normal and as `OWLERY_TEST_SLOW=1`, and passed 6 of 6 each time, so it is a file failing in one run of three, under the load of other worktrees' runs. `test/chain-pull-request.test.ts` and `test/daemon-work-items-archive-panes.test.ts`, which phase 1 saw fail once, passed in this run. The screenshot run, `OWLERY_SCREENSHOTS=1 node scripts/test-in-electron.mjs test/screenshots.test.ts`, failed once at the view `summary` ("the window never showed the summary") while other worktrees held the machine, and passed the second time, and it compares no shot of this work (`frame/design.md` G11). `apps/desktop/test/view-line.test.ts` stands at 875 lines, past the guide of 800 and 858 at the merge base, for the proofer's judgment of `node scripts/file-sizes-notice.mjs --grew`.

**Seen red.** The new cases are shown red by `agentic mutate` of the units the change adds, run after the commit, each in one call per file. Each mutant went red and none survived: three of `apps/desktop/src/daemon/pull-request-checks.ts` (the `SKIPPED` branch removed, the order of skipped and passed swapped, a skipped check read as failing in the result), three of `apps/desktop/src/renderer/view/line.ts` (the `Checks skipped` bound, the `Checks passed` return where none is skipped, the line's words given by "Checks passed" alone), two of `apps/desktop/src/renderer/view/facts.ts` (the row of a skipped check given the words and mark of a passed one, the view's result given by "Checks passed" alone) and one of `apps/desktop/src/daemon/github.ts#isCheck` (the state `skipped` left out of the reader).

```
agentic mutate src/daemon/pull-request-checks.ts --replace 'entry.conclusion === "SKIPPED" ? "skipped" : ' '' --replace '{ failed: 0, pending: 1, skipped: 2, passed: 3 }' '{ failed: 0, pending: 1, skipped: 3, passed: 2 }' --replace 'has("pending") ? "pending" : "passed"' 'has("pending") ? "pending" : has("skipped") ? "failed" : "passed"' --tests "env -u CLAUDECODE node scripts/test-in-electron.mjs test/pull-request-checks.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.0s)
```

```
agentic mutate src/renderer/view/line.ts --replace 'return skipped === list.length ? "Checks skipped"' 'return skipped === list.length + 1 ? "Checks skipped"' --replace 'if (skipped === 0) return "Checks passed";' '' --replace 'return pullRequest.checks === "passed" ? checksPassedSays(pullRequest.list) :' 'return pullRequest.checks === "passed" ? "Checks passed" :' --tests "env -u CLAUDECODE node scripts/test-in-electron.mjs test/view-line.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.5s)
```

```
agentic mutate src/renderer/view/facts.ts --replace 'skipped: { mark: "no-agent", words: "Skipped" }' 'skipped: { mark: "finished", words: "Passed" }' --replace 'passed: checksPassedSays(pullRequest.list)' 'passed: "Checks passed"' --tests "env -u CLAUDECODE node scripts/test-in-electron.mjs test/view-line.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.4s)
```

```
agentic mutate src/daemon/github.ts --replace '["pending", "passed", "failed", "skipped"].includes(value.state as string)' '["pending", "passed", "failed"].includes(value.state as string)' --tests "env -u CLAUDECODE node scripts/test-in-electron.mjs test/repositories.test.ts"
red: the cases failed against the mutation (exit 1)
```

**The seam of the result to the merge**, `apps/desktop/src/daemon/pull-request-checks.ts#checksOf` to `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed`: a break of `mergeOwed` that holds a pull request whose list holds a skipped check went red in the case "owes the merge with a skipped check in the list" of `apps/desktop/test/pull-request-owed.test.ts`, and a break of `checksOf` that reads a skipped check as failing went red in the case of the result in `apps/desktop/test/pull-request-checks.test.ts`. `apps/desktop/src/daemon/release-close.ts` reads the same `checks` value and holds no case that lists a skipped check, since its reading of `checks` stays as it was.

```
agentic mutate src/daemon/chain/pull-request.ts --replace 'if (pullRequest.checks !== "passed" || !pullRequest.inspected)' 'if (pullRequest.checks !== "passed" || pullRequest.list.some((check) => check.state === "skipped") || !pullRequest.inspected)' --tests "env -u CLAUDECODE node scripts/test-in-electron.mjs test/pull-request-owed.test.ts"
red: the cases failed against the mutation (exit 1)
```

**The cases are seen red against the code before the change.** The five source paths of the change were written as `91f1bbab9` holds them, and the new cases of the four files failed there: the reading of `SKIPPED` and the order of the kept checks in `apps/desktop/test/pull-request-checks.test.ts`, the words of the line and the view in `apps/desktop/test/view-line.test.ts`, the stored `skipped` in `apps/desktop/test/repositories.test.ts` and the built app's case in `apps/desktop/test/pull-request-comments-view.test.ts`. The case of the delegated merge in `apps/desktop/test/pull-request-owed.test.ts` passes there, since the result was always `passed`, and is held by the mutant above.

```
agentic red --from 91f1bbab9 --timeout 580 --tests "<the five files, run in apps/desktop>" <the five source paths>
agentic red: red (exit 1 with the paths as 91f1bbab9 holds them, exit 0 at HEAD be742fea2; 0 of 5 paths did not stand at 91f1bbab9, and 0 files of HEAD's were taken out; 88.3s)
```

**The run on the real path of S7** is closed in `gaps.md`.
