# Review round 3: 1797457429-failed-package-run-tag

```iadd
target: 6dc875389 against origin/release/v0.10.0
```

This is a verifying round over one merge's resolution. Its target is the merge commit `6dc875389`, whose first parent is the branch at `6fce4c884` and whose second parent is `origin/release/v0.10.0`. Carried from rounds 1 and 2, not re-established: that both closed with nothing open, and the judgments of the code and the cases the merge did not touch. Re-derived at `6dc875389`: the resolution of the paragraph of `docs/architecture.md` and `docs/architecture.ko.md` that names what the daemon calls `gh` for, and the `check:` line below it, which the merge conflicted on.

## Findings

No finding of this round.

## Confirmations

Resolution holds, in both editions. What was read: the paragraph and its `check:` line (lines 435 and 436 of each file) at the merge base `77ade5581`, at both parents and at the merge, split into words and merged three ways with `git merge-file`. The result is the merge's text word for word, with no conflict, in `docs/architecture.md` and in `docs/architecture.ko.md`. A merge of the whole file by lines conflicts only at these two lines and leaves the rest of each file equal to the merge, so the resolution touched nothing else of the two files.

The branch's side stands whole: the clause that the daemon reads the newest tags with the check suites of their commits, whose failed runs at a tag's push the inbox shows, with its link, is in the paragraph of both editions (`newest tags`, `최신 태그와 그 커밋의 체크 스위트`), and the `check:` line holds the tests the branch added.

The release's side stands whole: the clause that the work item's line says how many checks GitHub skipped, the sentence that the view writes "Skipped" on the row of each and never "Passed" with its reason and `(#1375)`, `apps/desktop/test/view-line.test.ts` on the `check:` line, and "passed" turned to "passed or was skipped" (`통과했거나 GitHub가 건너뛰었고` in the Korean edition) all stand, each once.

Nothing duplicated and nothing lost: `git diff HEAD^2 HEAD -- docs/architecture.md docs/architecture.ko.md` shows one added line each, the branch's clause, and `git diff HEAD^1 HEAD` shows the release's additions on the paragraph and the `check:` line only, both editions alike. The other two files of the merge's `docs/` diff against the first parent, `docs/iadd.md` and `docs/iadd.ko.md`, change one line each, the same line the release changed from the merge base; the merge alters neither.

File lengths: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` names `apps/desktop/src/daemon/daemon-pull-request.ts` (806 lines) and `apps/desktop/src/renderer/index.html` (1970 lines), the two files rounds 1 and 2 judged; the merge's resolution changes neither, and their judgments of one subject stand.

Cases: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` prints the same kinds of line as round 1, over the cases of `tag-runs`, `daemon-drafts` and `github-stand-in`. The resolution changes no test file, so round 1's judgment of each line stands.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The code and tests the release's side brought into the merge (14 files under `apps/desktop/src` and `apps/desktop/test` against the first parent), by the task's own bound. | the merge's diff outside `docs/` | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `git merge-file -p` over the words of lines 435 and 436 of each edition, branch, merge base and release | equal to the merge, exit 0, both editions |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` | exit 0, two files, as above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` | exit 0, lines as round 1 |
