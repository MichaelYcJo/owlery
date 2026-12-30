# Review round 9: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: 2d5f6e225ab668d0f4c4f9a009d565eb73835ed8, fixes 21d847a8e..2d5f6e225
```

This round answers the two findings of round 8. Both closes hold. The search for more files of the class was tried once more by a run: on the Escape path no editor of a file and no form left open fails a later case. The run showed one sentence of `docs/testing.md` that two files do not follow, which is the one finding here, a matter of words.

## Findings

### 1. `docs/testing.md` says that a case which moves a folder puts it back in a `finally`, and three cases do not

```aicd
severity: should
kind: promise not shown
location: `docs/testing.md:50`, `docs/testing.ko.md:50`, `apps/desktop/test/changes-place.test.ts:446`, `apps/desktop/test/changes-place.test.ts:477`, `apps/desktop/test/diff-view.test.ts:279`
evidence: executed `node scripts/test-in-electron.mjs` over `changes-place.test.ts` in a clone, with "draws the list once the work item's folder came back" failed on purpose while the folder is away: each of the five cases after it failed, the last four with `ENOENT` on the worktree's file. With the case after it failed at the same point instead, each of the four after that failed so; read `apps/desktop/test/diff-view.test.ts:279`, which moves the folder and moves it back at line 285 with four waits and reads between
```

Why it matters: the sentence came with this work, and it reads as what the tree does. `file-edit`, `workflow-edit`, `work-item-menu` and `setup-approval-window` do it. In the three cases a failure leaves the folder away, and a reader of such a run who trusts the sentence looks for the cause elsewhere. Round 6's second finding was the same shape in the sentence before.

The words are enough, and no case has to change here. In `docs/testing.md`, in place of "A case that changes what neither a new page nor the act puts back, such as a folder's name or whether the window is hidden, puts it back itself in a `finally`.":

```text
A new case that changes what neither a new page nor the act puts back, such as a folder's name or whether the window is hidden, puts it back itself in a `finally`. Some older cases, such as two of `changes-place.test.ts` that move the work item's folder away, do not yet, and fail the ones after them.
```

In `docs/testing.ko.md`, in place of "폴더 이름이나 창을 숨긴 상태처럼 새 페이지도 넘긴 일도 되돌리지 않는 것을 바꾸는 테스트는 `finally`에서 스스로 되돌립니다.":

```text
폴더 이름이나 창을 숨긴 상태처럼 새 페이지도 넘긴 일도 되돌리지 않는 것을 바꾸는 새 테스트는 `finally`에서 스스로 되돌립니다. 작업 항목의 폴더를 옮기는 `changes-place.test.ts`의 두 테스트처럼 예전에 쓴 몇몇은 아직 그러지 않아서, 실패하면 뒤의 테스트도 실패하게 합니다.
```

```aicd
verdict: fixed cf25804a6
answer: the cases and not the words: the three move the folder back in a `finally` now, so the sentence of `docs/testing.md` and its twin stands. A search of the built-app files for `renameSync`, `chmodSync` and a hidden window found no other case that moves a work item's folder and leaves it away at a failure. Failed on purpose while the folder was away, the three failed alone, both rows of the one in `diff-view.test.ts` among them. Beside it, the hook on the Escape path empties the search above the sidebar: with the case K5 of `keyboard-place.test.ts` failed on purpose with a letter in it, that case failed alone, and without the new line two others failed after it. The case of the hook in `work-item-form.test.ts` holds it and was seen red without it. Cases that drive another program: `apps/desktop/test/changes-place.test.ts` "draws the list once the work item's folder came back": each move back stands on nothing where the try failed, and it is the act that puts the folder back; `apps/desktop/test/changes-place.test.ts` "reads again the lines of each file that were refused": the same; `apps/desktop/test/diff-view.test.ts` "reads again, once the work item's folder is back": the same; `apps/desktop/test/work-item-form.test.ts` "is left at rest by the hook of a file that goes on in the same page": its hook stands on the search that leaves no line, shown reached by the wait at line 727, on the list open, by line 734, and on the field with no list, by line 740
```

## Confirmations

```aicd
confirms: round-8#1
```

What holds: the act and the start's use of it are the ones round 8 ran, where the case failed on purpose failed alone. The hook's act has six bounds, as many as `openFile` waits, and the case of the hook's limit in `built-app.test.ts` gives its stand-in the same six. `setup-approval-window.test.ts` has its page loaded anew too. Its cases failed on purpose still take others with them, three in each half of this round's run, and each of those reads the approval, the command or the lines an earlier case was to store. No send held by a failed case was among the causes. *Scope* 10 and the changelog say so.

```aicd
confirms: round-8#2
```

What holds: the change is the one round 8 ran, but that the calls still out are walked by a loop, and the case is the one round 8 saw red without it. The sentence in `docs/testing.md` and its twin say the same, and it is what the code does. The changelog's new bullet holds.

What matched: the builder's search for files of the class. It listed each built-app file that opens the Files tab or the form, and it holds as a list of those. This round took eight files, with every second case failed on purpose in one copy and every other one in a second copy, each right after its last typing or hold where it has one and three fifths of the way through where it has none. What fails later cases there:

- `pane-tabs.test.ts`: none failed but the 17 at their probe, the case that leaves an unsaved edit in `README.md` among them. The tree holds no other file, so the hook ran out after 30 s at "a file of the tree beside the one whose unsaved edit a failed case left", and the case after it passed.
- `files-view.test.ts`: one, the walk of the tree by keyboard, which goes on from the folders the first case opens. The claim said one or two.
- `keyboard-place.test.ts`: no editor and no form, but the search field above the sidebar. Where a case fails with a letter in it, the lines and the lists stay filtered, and eight of the ten cases after it failed before their own probe or with none. In the other copy one case failed, which goes on from the accounts the case before it puts in front. The case that puts the keyboard into an open file types nothing there, so it leaves no unsaved edit.
- `changes-place.test.ts`: the folder left away, finding 1, and one case that counts the page's reads and met three more after a case failed among its reads. A composer of a line comment left open took no case with it.
- `line-comments-view.test.ts`, `pull-request-comments-view.test.ts`, `question-screen.test.ts`: cases that go on from the comments, the batch or the answer an earlier case was to make, which `docs/testing.md` says of older cases and the changelog of other files.

What matched: the fold of *Scope* 10 and S10 names the six files and the seventh as they are.

What matched: does the range do nothing else. `apps/desktop/src` did not change in it, and the merge `21d847a8e` resolved nothing by hand.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the four lines of round 8, one `paired` and three `unasserted`. The range changed none of those cases, and each stands for the reason given there.

One subject: `apps/desktop/test/built-app.ts` It gained the two refusals of a call whose connection has closed, in the class whose calls they are.

One subject: `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/unsaved-edit-kept.test.ts`, `apps/desktop/test/work-item-form.test.ts`, `apps/desktop/test/workflow-edit.test.ts` The range did not change them, and round 8 judged each.

Cases that drive another program:

- `apps/desktop/test/built-app-stop.test.ts` "fails a call the window had not answered as the app ended": the kill stands on the app started, shown reached by the start it awaits; the second call on the connection closed, shown reached by the first call's refusal it awaits
- `apps/desktop/test/built-app.test.ts`, `apps/desktop/test/korean-file-edit.test.ts`, `apps/desktop/test/setup-approval-window.test.ts`: none in the cases, which did not change but for the time a stand-in's act takes

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `unverified` | `gaps.md` row 6 | the orchestrator, by the broad gate |
| The other files on the Escape path, which this round neither failed on purpose nor read whole | the files that spread `atRestAfterFailure` with no act | nobody is owed it: the sentence of `docs/testing.md` on what the hook leaves covers them |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` in a clone over two copies each of `files-view`, `line-comments-view`, `changes-place`, `pull-request-comments-view`, `question-screen`, `keyboard-place`, `pane-tabs` and `setup-approval-window`, with the cases failed as above | Exit 1, `Tests  105 failed \| 57 passed (162)`. What failed beside the probes is listed above |
| `node scripts/documents-check.mjs`, `npx --no-install tsc --noEmit` | Exit 0 |
