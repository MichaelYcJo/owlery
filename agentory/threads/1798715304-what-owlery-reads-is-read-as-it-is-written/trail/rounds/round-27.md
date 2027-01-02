# Review round 27: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 51e3fd432, fixes aced25f53..51e3fd432
```

This round reads the merge of release 0.24.0 into the branch of phase 3, issue #2080, whose resolution changed four files outside the records. Its number was 6 on its own branch, because other parts of this work item ran on branches of their own and used the numbers up to 5. Round 26 left no finding to answer. Before the merge, the range holds commits of the records alone.

## Findings

### 1. The list of the screenshot run's views in `docs/design.md` leaves out the view this work adds

```aicd
severity: must
kind: unforeseen defect
location: `docs/design.md:624`, `docs/design.ko.md:624`
evidence: executed `git grep -n -F "adds a view to the run adds it to this list" -- docs`, `git grep -n -F -e "matches no branch and is named" -e "settings-merges" -- docs`
```

Why it matters: the paragraph that opens "A pull request that changes the window" lists every view of the run, and ends with the rule "The pull request that adds a view to the run adds it to this list, in both editions of this document". `apps/desktop/test/screenshots.ts` gains `settings-merges`, and the branch adds to neither edition's list. The second search prints line 664 alone in each edition, the paragraph on the scene, which does name the view.

The gap stood before the merge, and rounds 25 and 26 did not name it. The merge makes it plain: the settle of release 0.24.0 put its own views into this list, `settings-setup` among them, so the list now goes from that view to the Accounts dialog, and the run draws `settings-merges` between the two. A review reads the shots of a later change by this list. No check reads it, so nothing else tells of the gap. The paragraph on line 664 stays as it is, and no other statement of the documents counts or lists the views.

```text
docs/design.md, line 624. Between
  "... and a typed command whose last character has no width, "
and "the Accounts dialog, the Accounts dialog while the login", insert:
  those settings at their top with a stored pattern of "Branches you merge" that matches no branch, named under the field,

docs/design.ko.md, line 624. Between
  "... 마지막 글자에 너비가 없는 입력한 명령이 있는 그 설정, "
and "Accounts 대화 상자, "Add an account"로", insert:
  어느 브랜치와도 맞지 않는 저장된 "Branches you merge" 패턴이 칸 아래에 밝혀진 그 설정의 맨 위,
```

```aicd
verdict: fixed ff25fc079
answer: Both editions name the view, in the round's words and at its place.
```

## Confirmations

What matched: whether the four resolutions keep both sides.

- `apps/desktop/src/renderer/dialog.ts` holds the base's `roomOfEnds` and the branch's `waiting` with its comment.
- `apps/desktop/src/shared/protocol.ts`: the comment of `done` holds each case of `said` of both sides. Its end is the branch's, "or in a repository's settings where they are open and wait on it", which is what `apps/desktop/src/renderer/renderer.ts:674` does.
- `apps/desktop/test/screenshots.ts`: against each parent, the list and its comment differ by the other side's views alone, `settings-merges` on one side and `rename-waits`, `path`, `path-every`, `path-waits` and `board` on the other.
- `apps/desktop/test/screenshot-command.test.ts`: 122 views, each once, in two appearances of three themes give 732 shots. The three views of a release's proposal come after the other 119, so the last of those is shot 713 and the proposals start at 714.

What matched: whether the change still does what the issue asks in the merged tree. `basesOf`, `matchesBranch`, `branchOf` and the merge's judgment in `apps/desktop/src/daemon/chain/pull-request.ts:260` are unchanged by the base, and the Save's answer stands in the base's `setRepository`, which the base did not change. So what the documents, `changelog.md` and `gaps.md` say of the patterns holds.

What matched: whether what worked before still works, read and run for the seams where the two sides meet:

- The base's three waiting objects, of a removal, an archive and a delete, and the one of a rename are each the one object of their dialog, and none asks under a copy. So `waiting` answers for them by dialog as it did by object. `opened` still forgets a closed dialog's request, so a dialog opened again is not held off by it.
- The settings have no `waits` and no place at their foot, so none of `closedSays`, `.ends` and `--ends` reaches them. Their answer stands above the foot, and `refusalsInSight` still watches it, since it leaves out the places in a foot alone.
- The taking back of the words in `done` runs only where a dialog stays open at its answer. A removal, which now says what is left of each release, and a delete or an archive, which now says what was pushed, close at theirs, so the status line keeps those words. Where the person closed such a dialog and has the settings open as the answer comes, `answered` gives false and the words stay too.
- The board's new dialog of a step's record opens over no other dialog, so it does not stand open behind such an answer.

What matched: whether the tests protect the change. With `waiting` comparing the objects again, as the base has it, the case of #2080 fails in the merged tree.

The screenshot run was taken over the merged tree, as its input changed. Both shots of `settings-merges` were opened. The dialog is the one of the committed shots. What differs stands behind it: the sidebar's new entry "Board" and the ages of the scene. So the committed shots still show what the work changed.

The line `case-candidates.mjs` prints: `unreached export apps/desktop/test/screenshots.ts:13 VIEWS`. It stands, as in round 25: `screenshot-command.test.ts` holds the count and the order of the shots, and the run draws each view.

Cases that drive another program: none in `apps/desktop/test/screenshot-command.test.ts`: a function called; `apps/desktop/test/screenshots.ts`: the table of views

The files `file-sizes-notice.mjs` names grew by the branch's own commits, which rounds 25 and 26 judged, and the resolution adds no subject to them.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the repository's checks over the merged tree | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/menu-dialogs.test.ts test/setup-approval-window.test.ts test/branch-owed-window.test.ts test/dialog-wait-app.test.ts`, the cases of both sides over the merged dialogs | exit 0, 40 passed |
| `node scripts/test-in-electron.mjs test/menu-dialogs.test.ts test/dialog-wait-app.test.ts`, `waiting` comparing the objects again | exit 1, 1 failed of 29: the case of #2080 in `menu-dialogs.test.ts`, with the pattern named under the field and in the answer at once |
| `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOTS=1 node scripts/test-in-electron.mjs test/screenshots.test.ts`, with `OWLERY_SCREENSHOT_DIR` naming a scratch folder | exit 0, 244 shots: each of the 122 views in both appearances of Night watch |
