# Phase 1: 1797573827-the-neutral-check-case-failed-on-the-hosted-runner

## What this phase found

The frame held against the tree; no `chosen` row or handover was departed from, and no statement of `routing.md` or of the frame is contradicted by HEAD.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*:**

- The module's functions: `pressRefresh(app, by)` with `by` `"mouse"` or `"page"`. It reads the button's `aria-busy`, which `src/renderer/refresh.ts` sets from the press that sends a request to its end, and not the page's socket. Grounds: the mark stands from the press's handling to the daemon's answer or the window's own end, which is all the module needs; judged against `frame/design.md` *Scope* item 1.
- The case of *Scope* item 5 holds the earlier refresh under way with the stand-in's `seconds: 2` answer, and changes GitHub's answer only once `gh.calls()` lists two more `view` calls than before the press, since each of the two work items' pull requests takes the answer standing when its call starts. Grounds: a first version changed the answer at once after the button read busy, and its mutant with the wait removed survived because the calls had not started and took the new answer. The case reads the view's result once, with no wait, after the press returned, since the answer's `inbox` precedes its `done`; a version that waited for the result also let the mutant with the first wait removed pass, its case taking 32 s against the 2 s of a case that waits.
- The failure text of *Scope* item 6: a local helper `checksSay` in `apps/desktop/test/pull-request-comments-view.test.ts`, on `waits.ts#until` with `fails`, and no change to `apps/desktop/test/built-app.ts`, which stays at 790 lines.

**Gaps of the frame filled:** none. The Fast checks key is absent from `agentory/config.json`, so no such run was taken.

**Seen red.** The wait before the press and the wait after it each removed in one `agentic mutate` call, over `apps/desktop/test/pull-request-comments-view.test.ts` run by `node scripts/test-in-electron.mjs`:

```
agentic mutate test/refresh-press.ts --cwd . --replace <the wait before the press> '' --replace <the wait after the press> '' --timeout 1800 --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts'" --out <scratch>/mutants5
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (155.4s)
```

Mutant 1 failed at `expected 'Checks passed, 1 skipped' to be 'Checks passed'`, the dropped press. Mutant 2 failed at `expected true to be false`, the button still busy when the press returned.

**S3**, the wait's text changed to `Checks passed, 9 neutral` once and taken back: `Error: the window never showed the view's result counting the neutral check; #pull-request-checks held "Checks passed, 1 neutral"`.

**Seams.** The seam the diff touches is the case's call of `pressRefresh` into the window's `refresher`; both mutants above break it, and each is red.

**Suites.** In `apps/desktop`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the files `node apps/desktop/scripts/tests-reading.mjs` printed for the paths the phase changes (`citations`, `draft-releases-view`, `file-sizes`, `pull-request-comments-view`, `screenshots`): 4 files passed, 1 skipped (`screenshots.test.ts`, which runs under the screenshot command), 38 tests passed. `pull-request-comments-view.test.ts` and `draft-releases-view.test.ts` slowed with `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1`: 8 of 8 and 6 of 6 passed. `npx tsc --noEmit` in `apps/desktop` printed nothing and exited 0.

**Screenshot run.** `pnpm --filter @owlery/desktop run screenshots` passed (1 test, 176 screenshots); the work item commits no shot, so none was opened or compared. `pull-request-comments-view.test.ts` passed in three full-speed runs (one at the first build, one in the set above, one after the screenshot run) and once slowed, on a machine other worktrees were running on.

**Not taken in this phase:** the hosted `app` job of the release's pull request into `main`, which is the orchestrator's (`gaps.md`).
