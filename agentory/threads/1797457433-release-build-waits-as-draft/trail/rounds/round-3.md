# Review round 3: 1797457433-release-build-waits-as-draft

```iadd
target: 8204e8523 against origin/release/v0.10.0
```

This round judged one merge's resolution and nothing else: the paragraph of `docs/architecture.md` and of `docs/architecture.ko.md` that opens with the release's close ("Once every work item of a release that is not archived has merged" / the Korean edition's matching paragraph), which both sides changed. It carried round 2's coordinates and no verdict, and the inspection's clearing of `3cb3f4d37` stands as the earlier read of the work item's own sentences.

## Findings

No finding. The resolution keeps each side's words whole and unchanged, in both editions, with no sentence lost and none repeated.

## Confirmations

What matched: the work item's side is whole. `git diff --word-diff 8204e8523^1 8204e8523` over `docs/architecture.md` and `docs/architecture.ko.md` changes this paragraph by one phrase only: `passed,` becomes `passed or was skipped,`, and in the Korean edition `통과하고,` becomes `통과했거나 GitHub가 건너뛰었고,`. Both sentences on the closed release's draft, the one that gives the row its line and press and the one that says a release not yet closed says nothing of a draft, are in the merged text with the words the work item wrote. Executed.

What matched: the release branch's side is whole. `git diff --word-diff 8204e8523^2 8204e8523` over the same two files shows the work item's two draft sentences as the only addition to that paragraph in each edition, so #1375's words ("has passed or was skipped", `통과했거나 GitHub가 건너뛰었고`) stand as the release branch wrote them, and the paragraph's other sentences are unchanged from it. Executed.

What matched: nothing is duplicated. `grep -o` over each file finds the draft sentence once (`build waits as a draft`; `초안으로 공개를 기다린다`) and #1375's condition once (`passed or was skipped`; `통과했거나 GitHub가 건너뛰었고`) in the paragraph. The two draft sentences keep their place before the sentence that opens "The release reads `closed`", where the work item put them. Executed.

What matched: the two editions say the same. The English and Korean paragraphs carry the same two additions at the same place, and the condition's words in the Korean paragraph are #1375's own. Read.

The other lines of the merge's diff against the work item's side (the `view-line.test.ts` entry of a `check:` line, the sentence on skipped checks in the paragraph on a failed check, `docs/iadd.md` and `docs/iadd.ko.md` invariant 7) came from the release branch without a conflict and hold the work item's text out of them, so they are not this resolution's. Read.

The two commands the spawn prompt names printed nothing to judge. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` said that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate after the merge: the whole suite, the repository-wide lint and the typecheck, which no round runs. | `node scripts/gate.mjs` | the orchestrator |
