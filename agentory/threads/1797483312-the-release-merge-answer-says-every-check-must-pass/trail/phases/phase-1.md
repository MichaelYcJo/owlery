# Phase 1: 1797483312-the-release-merge-answer-says-every-check-must-pass

## What this phase found

The frame held as written (G1 to G9 and every `chosen` row), and no gap was filled and no choice taken from a `left to the build` row beyond the one below. Judged against `frame/design.md` and `docs/architecture.md` *Code runs the order, the orchestrator judges*.

- **The `left to the build` row, further places that state the words or the reading:** a search for `releaseMergeWords`, `releaseMergeOf` and `every check of its pull request` over `apps/desktop` and `docs` at the build's start found only the places G1 lists. The one further place, the docstring of `AnswerReleaseMerge` in `apps/desktop/src/shared/protocol-release.ts`, names `releaseMergeOf` and `releaseMergeWords` and states nothing the change makes false, so it stands. This is a sample by words, as G1's search is.
- **The reading is a function, `grantingWords(into)`,** exported beside `releaseMergeWords` in `apps/desktop/src/shared/protocol-release.ts`, listing the 0.9.0 and 0.10.0 words first and H1 second. `releaseMergeOf` tests membership. The frame's H2 names the sets and leaves the shape to the build.
- **Cases:** `test/view-release.test.ts` (the reading, the branch case, the dialog rows, H1's text), `test/daemon-release-close.test.ts` (a close that merges and tags a release kept with the 0.10.0 words), `test/daemon-releases.test.ts` (a refusal of a new answer for such a release), `test/release-dialog.test.ts` (built app: H1 in the dialog's menu; a release with those words listed with no asked sentence and no button).
- **Seen red by mutation:** the mutants were run against the committed unit over `test/view-release.test.ts` and `test/daemon-release-close.test.ts`.

```
agentic mutate apps/desktop/src/shared/protocol-release.ts --replace <drop the 0.9.0 and 0.10.0 words from grantingWords> --replace <read by a prefix of the words> --replace <H1's text back to the earlier words> --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-release.test.ts test/daemon-release-close.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (138.0s)
```

- **Runs:** `pnpm run typecheck` in `apps/desktop` exit 0. `node apps/desktop/scripts/tests-reading.mjs` over the changed paths listed 215 files; the 156 that are not of the layer `app` ran in one `node scripts/test-in-electron.mjs <files>` and ended 0, the two daemon files changed also ran with `OWLERY_TEST_SLOW=1` (2 files, 27 tests passed). `OWLERY_BACKGROUND=1 pnpm run test:app`: 52 files passed, 7 skipped, 383 tests passed, 13 skipped, among them `test/release-dialog.test.ts` (3 tests). `pnpm --filter @owlery/desktop run screenshots` ended 0, and the view `release` is committed again in the work item's `screenshots/`.
- **Census of the places the change touched:** `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` named no file.
