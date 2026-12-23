# Review round 4: 1798039752-a-merge-with-a-later-edit-is-taken-back

```aicd
target: 467e644f7, fixes 155b61a68..467e644f7
```

The range holds the pass over the first inspection (`0d41bf1d0`, `2283d7914`, `eb1295991`), the orchestrator's folds and records, and the merge of the base `467e644f7`, whose tree is what git makes of the two sides by itself.

`<run>` below is `node scripts/test-in-electron.mjs`, run in `apps/desktop` of the round's clone. Probe C and probe D are scratch test files there, and `## Probes` says what their cases do.

A delete that leaves the copies, since the daemon cannot read one of their folders, leaves them with no work item, and the daemon's log alone says so then. That is no finding: no text is lost, the person chose the force over that folder, and `docs/product.md` says that the copies stay. A later work item of the same id does not meet them: its creation sets the folder aside as `taken-back/<id>-earlier-1`, also where nobody can read it, and its own copies and its delete's list hold its own texts alone.

The delete is not refused for good: with the force it runs, and the stamp of the loss is the same at each read while the folder stays as it is.

The chains of findings, as the `recurs:`, `reopens:` and `regression:` lines link them: finding 1 is the second of the chain that round 1's finding 7 opened, on the statements of the rule. No chain holds a third finding. The first inspection's reasons 3, 5 and 6 are of the same kind and stand in no round's record, so no line links them. With that withhold counted as a link, finding 1 would be the third.

## Findings

### 1. Sentences the pass wrote or left on the take-back and the delete's list are false in one case each

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:589`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md:82`, `docs/architecture.ko.md:589`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md:72`, `docs/architecture.md:592`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md:86`, `docs/architecture.ko.md:592`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md:76`, `docs/product.md:242`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md:97`, `docs/product.ko.md:242`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md:92`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/changelog.md:8`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/changelog.md:16`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/pr.md:5`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/pr.md:9`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md:16`, `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md:44`, `apps/desktop/src/daemon/daemon-chain-start.ts:305`, `apps/desktop/src/daemon/taken-back-copies.ts:90`
evidence: executed `<run> test/test_tmp_copies.test.ts` (probe C) and `git grep -n -E "names (that|the) folder|further try would not mend|keeps writing in the merge|the next one goes on" -- docs apps/desktop/src agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/changelog.md agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/pr.md agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md`
recurs: round-1#7
```

Why it matters: a person reads the changelog, the pull request and the product document, and a later change is held to the rule in `docs/architecture.md`. Each sentence states a case the code does not keep. The code itself loses no text in any of them, so only words change.

- *The dialog names the folder it cannot read.* The copies' entries come last among the untracked files (`apps/desktop/src/daemon/worktree-loss.ts#readLoss`), and the list holds 500. With 500 untracked files in the worktree, the loss counted 501, listed 500 and did not hold the folder. The delete still asked for the force and left the copies. Where the folder `taken-back` itself cannot be searched, `keptTexts` gives nothing, so the dialog holds no folder and asks for no force, and the copies stay.
- *Git fails for a reason that a further try would not mend.* The loop ends where `git merge --abort` failed and nothing was written since, whatever the reason: a lock another git took after the staging is one a further try could mend.
- *Where something keeps writing in the merge, it stays.* A take-back still goes through where one of its tries falls between two writes. What decides is whether the five tries are used up.
- *A sentence names the copy.* The list leaves out a start whose take-back failed with a copy standing and no failed pass to name it on, which is refused with that sentence too (`apps/desktop/src/daemon/daemon-chain-start.ts:316`). The comment above that unit says that the next start goes on, which such a start does not promise.
- *Once the pass ends while the daemon runs, Owlery reads the branch.* It does not where the work item left the lists by then (`runMergePass`, `uses.left`), as *H2* of the frame says.

The search is a sample, since a sentence in other words escapes it; the round also read each sentence the pass changed in both editions. The snippet covers each place the search printed that states these facts, with the frame's quotations in *Rule changes*, *Scope* 6 and A11.

```diff
in docs/architecture.md and agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md
- Once the pass ends while the daemon runs, however its session ended, Owlery reads the branch.
+ Once the pass ends while the daemon runs and still lists the work item, however its session ended, Owlery reads the branch.

in docs/architecture.ko.md and agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md
- 데몬이 도는 동안 패스가 끝나면 세션이 어떻게 끝났든 Owlery는 브랜치를 읽습니다.
+ 데몬이 돌고 작업이 아직 목록에 있는 동안 패스가 끝나면 세션이 어떻게 끝났든 Owlery는 브랜치를 읽습니다.

in docs/architecture.md and agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md
- Where five tries do not end it, or git fails for a reason that a further try would not mend, the merge stays under way.
+ Where five tries do not end it, or git refuses the take-back itself and nothing was written meanwhile, the merge stays under way.

in docs/architecture.ko.md and agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md
- 다섯 번 시도하고도 끝나지 않거나, 다시 시도해도 나아지지 않을 까닭으로 git이 실패하면 머지는 진행 중인 채로 남습니다.
+ 다섯 번 시도하고도 끝나지 않거나, 그사이에 쓰인 것이 없는데도 git이 되돌리기를 거절하면 머지는 진행 중인 채로 남습니다.

in docs/architecture.md and agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md
- or, where a later start of the chain takes the merge back and its newest stage is no failed pass, the one that start is refused with. The merge no longer stands in the way of the next start.
+ or, where a later start of the chain took the merge back or could not, and its newest stage is no failed pass, the one that start is refused with. A merge that was taken back no longer stands in the way of the next start.

in docs/architecture.ko.md and agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md
- 체인의 나중 시작이 머지를 되돌렸는데 가장 새 단계가 실패한 패스가 아니면, 그 시작이 사본을 밝히는 문장과 함께 거절됩니다. 그 머지는 더는 다음 시작을 막지 않습니다.
+ 체인의 나중 시작이 머지를 되돌렸거나 되돌리지 못했는데 가장 새 단계가 실패한 패스가 아니면, 그 시작이 사본을 밝히는 문장과 함께 거절됩니다. 되돌린 머지는 더는 다음 시작을 막지 않습니다.

in docs/architecture.md and agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md
- Where the daemon cannot read a folder of the copies, the dialog names that folder, and the delete leaves every copy of the work item where it stands.
+ Where the daemon cannot read a folder of the work item's copies, that folder counts among those files in the place of its texts, and the delete leaves every copy of the work item where it stands.

in docs/architecture.ko.md and agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md
- 데몬이 사본의 어떤 폴더를 읽지 못하면 대화 상자는 그 폴더를 이름으로 보여 주고, 삭제는 그 작업의 사본을 모두 그대로 둡니다.
+ 데몬이 그 작업의 사본에 든 어떤 폴더를 읽지 못하면 거기 담긴 글 대신 그 폴더를 그 파일들 가운데 하나로 세고, 삭제는 그 작업의 사본을 모두 그대로 둡니다.

in docs/product.md and agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md
- Where the daemon cannot read a folder of those copies, the dialog names the folder, and the delete leaves the copies on disk.
+ Where the daemon cannot read a folder of those copies, the folder counts among those files in the place of its texts, and the delete leaves the copies on disk.

in docs/product.ko.md and agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md
- 데몬이 그 사본의 어떤 폴더를 읽지 못하면 대화 상자는 그 폴더를 이름으로 보여 주고, 삭제는 사본을 디스크에 그대로 둡니다.
+ 데몬이 그 사본의 어떤 폴더를 읽지 못하면 거기 담긴 글 대신 그 폴더를 추적하지 않는 파일 가운데 하나로 세고, 삭제는 사본을 디스크에 그대로 둡니다.

in agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/changelog.md
- If Owlery cannot make a copy, or something keeps writing in the merge, it leaves the merge under way.
+ If Owlery cannot make a copy, or something is still writing in the merge when its five tries are used up, it leaves the merge under way.

in agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/changelog.md
- If Owlery cannot read a folder of the copies, the dialog names that folder, and the delete leaves the copies on disk.
+ If Owlery cannot read a folder of the copies, it counts the folder among those files in the place of its texts, and the delete leaves the copies on disk.

in agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/pr.md
- Where something keeps writing in the merge, or a copy cannot be made, the merge stays under way.
+ Where something is still writing in the merge when Owlery's five tries are used up, or a copy cannot be made, the merge stays under way.

in agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/pr.md
- Where Owlery cannot read a folder of the copies, the dialog names that folder and the copies stay on disk.
+ Where Owlery cannot read a folder of the copies, it counts the folder among those files in the place of its texts, and the copies stay on disk.

in agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md
- A folder of the copies the daemon cannot read is named in their place, and no copy is removed then.
+ A folder of the copies the daemon cannot read counts among those files in the place of its texts, and no copy is removed then.

in agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md
- Where the daemon cannot read a folder of the copies, the dialog names the folder, the delete asks for the force, and every copy stays
+ Where the daemon cannot read a folder of the work item's copies, the folder counts among those files in the place of its texts, the delete asks for the force, and every copy stays

in apps/desktop/src/daemon/daemon-chain-start.ts
- where it is not, it throws the sentence that names the copy, so the start is refused and the next one goes on. It throws why where the merge could not be taken back.
+ where it is not, it throws the sentence that names the copy, so the start is refused, and a merge that was taken back does not hold back the next one. It throws why where the merge could not be taken back.

in apps/desktop/src/daemon/taken-back-copies.ts
-  * removal began. None for a daemon with no run folder, and none where
-  * something else stands in the place of the work item's folder, such as a
-  * link, which `dropCopies` then leaves too.
+ * removal began. None for a daemon with no run folder, none where something
+ * else stands in the place of the work item's folder, such as a link, and
+ * none where the folder that holds every work item's copies cannot be
+ * searched. `dropCopies` then leaves the copies too.
```

```aicd
verdict: fixed 8a9c0b5d3
answer: each replacement of the snippet was applied as it stands
```

## Confirmations

What matched: `keptTexts` and `dropCopies` read one list. In seven states of folders nobody can read, search or write, probe C found no text of a whole copy that was removed and not named: where a folder could not be read, no copy went, and where a removal failed on a folder nobody can write in, what went had been named. A delete on a daemon with such a folder was refused without the force, ran with it, and left each copy.

What matched: each of the four changed waits is for the act its case judges. With the start of a chain the daemon's end cut held back by 2.5 s, which is what the inspection used to show the race, the whole file passed. The wait of the refused start is for a sentence other than the one the store's load gives, and with the refusal taken out the case failed. The delete's case waits for the stage's session id, and its longer delay outlasts the delete it spans.

What matched: a copy comes through an archive that removes the folder and through its restore unchanged. A delete after the restore, and one while the work item is archived, each listed its texts, asked for the force and removed them. An archive does not remove a folder in which a merge is under way (`apps/desktop/src/daemon/worktree-archive.ts:262`), so it meets no take-back, and #1878's copy of the records stands in the archive's own store.

What matched: `role:run:merge` is not owed again for this pass. The pass changes what a delete lists and removes, and comments. The base's part of the range changes how an archived work item, one whose folder is gone and a person's word are read, and the window. Neither touches the run of a chain, its stage, the merge pass or the take-back.

What matched: each `to:` text of the frame's *Rule changes* stands in its document at the target, and each `from:` text in the base's.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it holds the run of a work item's chain, and the change adds three lines that hand the folder of copies to the merge pass.

One subject: `apps/desktop/test/chain.test.ts` it holds the cases of the chain's order from its records, and the change adds the expectations on `failedPass`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the target: the gate's record names a failed run at an earlier commit | `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/trail/gate.md` | the orchestrator, with the broad run |

## Probes

| Command | Result |
|---|---|
| probe C, seven states of a folder of the copies or of `taken-back` with its mode changed, a second work item of the same id, and a loss with 500 untracked files beside a folder that cannot be read | as finding 1 and the confirmations say |
| probe D, a daemon whose take-back left a copy: an archive that removes the folder, then a restore and a delete; the same archive and a delete; and a delete with a folder nobody can read | the copies stood after the archive and the restore; each delete was refused without the force and ran with it; the last left both texts on disk |
| `<run> test/daemon-merge-pass-left.test.ts`, with `resumeCut` held back by 2.5 s | 11 cases passed |
| the same file, the case "refuses the start that took a merge back", with that refusal taken out | failed, on the wait for the refusal |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | named the two files the `One subject:` lines answer |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
| `node scripts/documents-check.mjs` | passed |
