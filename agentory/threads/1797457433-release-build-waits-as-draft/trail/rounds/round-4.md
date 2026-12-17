# Review round 4: 1797457433-release-build-waits-as-draft

```iadd
target: 32e314022 against origin/release/v0.10.0
```

This round judged one merge's resolution and nothing else. The merge `32e314022` takes `origin/release/v0.10.0` at `42fc84549` (#1260's squash, pull request #1404) into the branch at `fd48b30e1`. Two things are in scope. The first is the conflict a crafter resolved in `apps/desktop/test/draft-releases-view.test.ts`: the head comment, the imports, and each side's added case, with the shared setup merged by git. The second is the two files git merged by itself that both sides changed, `docs/architecture.md` and `docs/architecture.ko.md`. Round 3 closed nothing (it held no finding), so this round answers no closed finding. It carried round 3's coordinates and no verdict. The inspection's clearing of `8077c730b` stands as the earlier read of the work item's own code and sentences, and this round did not re-review them.

## Findings

No finding. Each side's cases stand whole, unchanged, and passing against the merged setup. Each side's words stand once in both editions of the documents.

## Confirmations

What matched: the resolution keeps each side's case unchanged. `git diff HEAD^1 HEAD -- apps/desktop/test/draft-releases-view.test.ts` shows only #1260's lines entering the work item's side: the head comment's sentence on the failed tags, `FAILED_TAG_OPENS` beside `DRAFT_OPENS` in one import, `suiteNode`, `tagNode` and `tagsText` in the stand-in import, the `answer` keys `project.tags` and `second.tags`, the two `tagsText([], [])` answers of the setup, the stand-in's `case "$*" in *refPrefix*` line, and #1260's case as it stands on the release branch. `git diff HEAD^2 HEAD` over the same file shows only the work item's lines entering #1260's side: its sentence of the head comment, the imports of `RELEASES_FILE`, `DRAFT_OPENS`, `RELEASE_DRAFT_OPENS`, `RELEASE_DRAFT_SAYS` and `MARKER`, the records root's commit in the first repository, the closed release written to `releases.json`, and the work item's case as round 3's target held it. No line of either case differs from its own side. Executed.

What matched: the merged setup serves both cases. The stand-in `gh` keys its answer by the folder it runs in, and adds `.tags` where the query holds `refPrefix`. Only `TAGS_QUERY` of `apps/desktop/src/daemon/tag-runs.ts:36` holds that word, so the work item's drafts answers (`project`, `second`) and #1260's tags answers (`project.tags`, `second.tags`) never meet. The closed release 0.7.0 in `releases.json` is Owlery's own record. The read of the runs at the tags drops a tag only by GitHub's releases in the same answer (`tag-runs.ts:109-113`), so the closed release cannot hide or add a failed tag's row. The records root commit (`MARKER`) stands in the first repository before the stored worktree is added at line 106, so every case meets it from the start. #1260's case asserts nothing that this changes. The work item's renderer reads `Repository.drafts`, whose type #1260 left as it was; #1260 sends its rows in the new fields `failedTags`, `failedTagsReadAt` and `failedTagsFailure` (`git diff 77ade5581 42fc84549 -- apps/desktop/src/shared/protocol-repository.ts`). Read.

What matched: no case's start state is broken by its neighbour's end state. #1260's case runs fifth and starts where the fourth case ends: the drafts answer of `project` holds the one draft v0.7.0, and the tags answers report no failed tag. It expects one failed tag and two drafts (`failed-tag,draft,draft`, "Draft releases3"), which that state gives. It ends with `project.tags` answering a release of v0.9.0, with no failed tag's row and no sentence in the group. The work item's case runs sixth. It needs the drafts read of `project` to hold the draft of v0.7.0, which the fourth case left and #1260's case does not change. It waits for exactly one `.draft-note` after it fails the drafts read. That one appears because #1260's case left the read of the runs succeeding; a read of the runs left failing would have made two sentences, and the wait would not hold. The work item's case runs last, so no case starts from its end state, with the dialog closed and the second repository holding a draft of v0.7.0. Read, and shown by the run below.

What matched: the file passes whole at the merge. `node scripts/test-in-electron.mjs test/draft-releases-view.test.ts`, run in `apps/desktop` with the session's variables stripped as `docs/testing.md` gives the `app` layer, passed 6 of 6 cases in the file's own order, #1260's case fifth and the work item's sixth. Executed.

What matched: the merged head comment reads as one comment. It names the drafts' cases (#811), the failed tags' rows (#1260) and the stand-in that answers both reads apart by the query. The work item's closing sentence on the closed release 0.7.0 and the dialog "Open a release" (#1261) follows, with both sides' wording unchanged. Read.

What matched: each side's words stand once in both editions of the documents. Git merged the two editions with no conflict because the sides changed different paragraphs. #1260 changed the paragraph opening "After a cleared inspection the daemon pushes the commit". The work item changed the paragraph opening "Once every work item of a release that is not archived has merged", and their Korean counterparts. `grep -o -F` counts each added phrase once in each file. #1260's phrases are "whose failed runs at a tag's push the inbox shows" and "태그의 push 때 실패한 실행을 보이도록". The work item's phrases are "build waits as a draft on GitHub to be published", "A release that has not closed says nothing of a draft", "초안으로 공개를 기다린다고도" and "닫히지 않은 릴리스는 제 태그의 초안을 말하지 않습니다". `git diff HEAD^1 HEAD` and `git diff HEAD^2 HEAD` over `docs/` change no other paragraph of the two files, and in each edition one side's paragraph says nothing against the other's. `docs/iadd.md` and its Korean edition are the same on both parents. The other documents #1260 changed (`docs/design.md`, `docs/product.md` and their Korean editions) came from one side only, so they are not this resolution's. Executed.

What matched: the merge touches no seam of the work item's code. The resolution changes one test file, and the work item's units in `apps/desktop/src/renderer/release-dialog.ts` and `apps/desktop/src/renderer/view/release.ts` read `Repository.drafts`, which #1260 did not change. No break is owed. Read.

The two commands `proofer-common.md` names printed nothing to judge. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` said that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line and exited 0. Executed.

## Nits

| What differs | Location |
|---|---|
| The `#1260` row says `#1261` merges first and that #1260 "then meets the join when it merges the base". At the target, #1260 merged into the release branch first (`42fc84549`), and this branch took it by the merge `32e314022`. The join the row guards against still holds, since #1260 put its rows in `failedTags` and not in `Repository.drafts`. So no reader acting on the row would do anything wrong, and the row predicted an order outside the branch that the merge has now settled the other way. | `agentory/threads/1797457433-release-build-waits-as-draft/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate after the merge: the whole suite, the repository-wide lint, the typecheck and the documents' leg, which no round runs (contract rule 2). The run of the one test file above is no part of it, and the suite stays `unverified`. | `node scripts/gate.mjs` | the orchestrator |
| The screenshot run after the merge. The merge's diff against the work item's side changes `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/fixtures/sample-gh/gh` and renderer files (`git diff --stat HEAD^1 HEAD`). The work item commits shots of the dialog "Open a release". Whether those paths reach this work item's shots is the orchestrator's reading by `CLAUDE.md` and the `screenshots` entry of `Check inputs`. | `agentory/config.json` `Check inputs` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/draft-releases-view.test.ts`, in `apps/desktop` under the stripped environment of `proofer-common.md` | after 366 s of waiting for the machine's slots, 1 file and 6 cases passed in 3.7 s, #1260's case fifth and the work item's case sixth |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` | exit 0, no file past the guide grew |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` | exit 0, no line printed |
